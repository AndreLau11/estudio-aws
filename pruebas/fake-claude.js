// window.claude falso para las pruebas de la nube: db en memoria con la forma de db.d.ts (doc/collection/get/set/update/delete/onSnapshot,
// snapshots con id/exists/data()/metadata.fromCache) y user (id). Un "servidor" (srv) se comparte entre varios equipos (varios JSDOM).
const L = require('./lib.js');

exports.servidor = () => ({ docs: new Map(), writes: [], deletes: [], turnos: new Map() });

const clon = v => JSON.parse(JSON.stringify(v));
const congela = v => {
  if (v && typeof v === 'object') {
    Object.values(v).forEach(congela);
    Object.freeze(v);
  }
  return v;
};
const bytes = s => Buffer.byteLength(s, 'utf8');
const dormir = ms => new Promise(r => setTimeout(r, ms));
const SEG = /^[A-Za-z0-9_\-.~:@+]{1,200}$/;
function ruta(p, par) {
  const s = String(p).split('/');
  if (s.some(x => !SEG.test(x) || x === '.' || x === '..')) throw new TypeError('segmento invalido en ' + p);
  if ((s.length % 2 === 0) !== par)
    throw new TypeError(
      (par ? 'un documento' : 'una coleccion') + ' necesita ' + (par ? 'numero par' : 'numero impar') + ' de segmentos: ' + p
    );
  return s.join('/');
}

// opciones: { uid, sinDb, sinUser, gate (true = use() espera a ctl.abrir()) }
// ctl.modo = { leer: 'ok'|'cuelga'|'error'|'cache', escribir: 'ok'|'error'|'invalid', retardoEsc: ms }
exports.fake = (srv, opts) => {
  opts = opts || {};
  const ctl = { modo: { leer: 'ok', escribir: 'ok', retardoEsc: 0 }, lecturas: [], intentos: 0 };
  let abrir;
  const puerta = new Promise(r => {
    abrir = r;
  });
  ctl.abrir = () => abrir();
  const snap = (id, data, fromCache) => ({
    id,
    exists: data !== undefined,
    data: () => (data === undefined ? undefined : congela(clon(data))),
    metadata: { fromCache: !!fromCache, hasPendingWrites: false }
  });
  const hijos = prefijo =>
    Array.from(srv.docs.keys())
      .filter(k => k.startsWith(prefijo + '/') && !k.slice(prefijo.length + 1).includes('/'))
      .sort();
  const lee = (ref, real, vacio) => {
    ctl.lecturas.push(ref.path);
    const m = ctl.modo.leer;
    if (m === 'cuelga') return new Promise(() => {});
    if (m === 'error') return Promise.reject({ code: 'unavailable', message: 'sin red' });
    if (m === 'cache') return Promise.resolve(vacio);
    return Promise.resolve().then(real);
  };
  function doc(p) {
    p = ruta(p, true);
    const id = p.split('/').pop();
    const ref = { id, path: p };
    ref.get = () => lee(ref, () => snap(id, srv.docs.get(p)), snap(id, undefined, true));
    ref.set = async data => {
      ctl.intentos++;
      if (ctl.modo.escribir === 'error') throw { code: 'unavailable', message: 'sin red' };
      if (ctl.modo.escribir === 'invalid') throw { code: 'invalid_argument', message: 'sin permiso' };
      if (ctl.modo.retardoEsc) await dormir(ctl.modo.retardoEsc);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw { code: 'invalid_argument', message: 'cuerpo no es objeto' };
      const s = JSON.stringify(data);
      if (bytes(s) > 256 * 1024) throw { code: 'invalid_argument', message: 'documento de mas de 256 KiB (' + bytes(s) + ')' };
      srv.docs.set(p, JSON.parse(s));
      srv.writes.push({ path: p, bytes: bytes(s), data: JSON.parse(s), uid: opts.uid });
    };
    ref.update = async data => {
      if (!srv.docs.has(p)) throw { code: 'invalid_argument', message: 'no existe' };
      await ref.set(Object.assign({}, srv.docs.get(p), data));
    };
    ref.delete = async () => {
      srv.docs.delete(p);
      srv.deletes.push(p);
    };
    ref.acquire = async ({ holder, ttlMs }) => {
      if (ctl.modo.escribir === 'error') throw { code: 'unavailable', message: 'sin red' };
      const x = srv.turnos.get(p),
        ahora = Date.now();
      if (x && x.hasta > ahora && x.holder !== holder) return { acquired: false };
      srv.turnos.set(p, { holder, hasta: ahora + (ttlMs || 30000) });
      return { acquired: true, holder };
    };
    ref.onSnapshot = (next, error) => {
      let vivo = true;
      const m = ctl.modo.leer;
      if (m === 'cuelga') return () => {};
      setTimeout(() => {
        if (!vivo) return;
        if (m === 'error') error && error({ code: 'unavailable' });
        else next(m === 'cache' ? snap(id, undefined, true) : snap(id, srv.docs.get(p)));
      }, 0);
      return () => {
        vivo = false;
      };
    };
    ref.collection = c => col(p + '/' + c);
    return ref;
  }
  function col(p) {
    p = ruta(p, false);
    const q = { path: p };
    const todos = fc => hijos(p).map(k => snap(k.split('/').pop(), srv.docs.get(k), fc));
    const qs = fc => {
      const docs = todos(fc);
      return {
        docs,
        size: docs.length,
        empty: !docs.length,
        docChanges: () => docs.map((d, i) => ({ type: 'added', doc: d, oldIndex: -1, newIndex: i })),
        metadata: { fromCache: !!fc, hasPendingWrites: false }
      };
    };
    q.get = () => lee(q, () => qs(false), qs(true));
    q.onSnapshot = (next, error) => {
      let vivo = true;
      const m = ctl.modo.leer;
      if (m === 'cuelga') return () => {};
      setTimeout(() => {
        if (!vivo) return;
        if (m === 'error') error && error({ code: 'unavailable' });
        else next(qs(m === 'cache'));
      }, 0);
      return () => {
        vivo = false;
      };
    };
    q.doc = id => doc(p + '/' + (id || 'auto' + Math.random().toString(36).slice(2)));
    q.add = async data => {
      const r = q.doc();
      await r.set(data);
      return r;
    };
    q.where = () => q;
    q.orderBy = () => q;
    q.limit = () => q;
    return q;
  }
  const db = { doc, collection: col };
  const user = { id: async () => opts.uid || 'u_test', isOwner: async () => true, canEdit: async () => true, can: async () => true };
  ctl.instala = w => {
    w.claude = {
      use: async name => {
        if (opts.gate) await puerta;
        if (name === 'db') return opts.sinDb ? null : db;
        if (name === 'user') return opts.sinUser ? null : user;
        return null;
      }
    };
  };
  return ctl;
};

// Arranca un "equipo": JSDOM con claude falso. opts: { uid, local (copia de localStorage), cfg (para EA.Nube.cfg), modo, sinDb, sinUser, sinClaude }
exports.equipo = async (srv, opts) => {
  opts = opts || {};
  const ctl = exports.fake(srv, Object.assign({ gate: true }, opts));
  Object.assign(ctl.modo, opts.modo || {});
  const A = await L.boot({
    antes: w => {
      if (opts.local) Object.keys(opts.local).forEach(k => w.localStorage.setItem(k, opts.local[k]));
      if (!opts.sinClaude) ctl.instala(w);
    }
  });
  A.ctl = ctl;
  if (!opts.sinClaude) {
    for (let i = 0; i < 200 && !A.EA.Nube; i++) await dormir(5);
    if (opts.cfg !== false)
      Object.assign(
        A.EA.Nube.cfg,
        { debounce: 40, maxWait: 400, leerMs: 300, backoff: 100, backoffMax: 400, resync: 50, soltarMs: 1, turnoCada: 15 },
        opts.cfg || {}
      );
    ctl.abrir();
    if (opts.esperarInicio !== false) {
      for (let i = 0; i < 400 && !A.EA.Nube.listo; i++) await dormir(5);
      if (A.EA.Nube.listo) await A.EA.Nube.listo;
      await A.EA.Nube.espera();
    }
  }
  return A;
};
exports.volcar = A => {
  const o = {},
    ls = A.w.localStorage;
  for (let i = 0; i < ls.length; i++) {
    const k = ls.key(i);
    o[k] = ls.getItem(k);
  }
  return o;
};
exports.dormir = dormir;
