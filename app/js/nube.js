/* EstudioAWS - Avance completo en la nube: solo dentro del artifact de claude.ai (capacidades db + user).
   Guarda el perfil entero de cada usuario en SU zona privada (data/users/<id>/) de la base del artifact y lo recupera
   en otro navegador o equipo. localStorage sigue siendo la copia local y el respaldo sin conexion: la app funciona igual
   que antes si no hay runtime, no hay db, no hay usuario o no hay red. Cargado DESPUES de compartido.js.

   Documentos (por perfil; el id sale del nombre en hexadecimal):
     data/users/<uid>/p_<hex>               raiz: { version, actualizado (ms), nombre, hashes, partes:{<EXAMEN>:ms}, p:{perfil sin ex} }
     data/users/<uid>/p_<hex>/ex/<EXAMEN>   una parte por examen: { version, actualizado, nombre, examen, d:{avance del examen} }
                                            si pasa de ~200 KB (el limite es 256 KiB): { ..., n } + trozos <EXAMEN>.s1..sN con { s:'<json ASCII>' }
     data/users/<uid>/c_<hex>               turno para escribir: solo un equipo sube a la vez (ver conTurno)
   Reglas: si solo cambio un lado, gana ese; si cambiaron los dos, se juntan (mezcla). Se compara con el estado de la ultima sincronizacion (meta local) para saber si
   cambio la nube, lo local o ambos; solo se da por "vacia" una nube cuando la lectura NO viene de cache. */
(function () {
  'use strict';
  const EA = window.EA;
  if (!EA || !window.claude || typeof window.claude.use !== 'function') return;

  const VERSION = 1;
  const SEGURAS = ['perfiles', 'inicio', 'perfil']; // pantallas donde se puede reemplazar el perfil sin romper algo a medias
  const TERMINALES = [
    'invalid_argument',
    'quota_exceeded',
    'revoked',
    'not_granted',
    'capability_disabled',
    'capability_removed',
    'transform_error'
  ];
  const cfg = {
    debounce: 4000,
    maxWait: 30000,
    leerMs: 10000,
    parteMax: 200000,
    trozo: 90000,
    resync: 60000,
    turnoMs: 30000, // cuanto dura el turno de escritura si el equipo se apaga a medias
    soltarMs: 1000, // al terminar se acorta a esto (lo minimo que acepta la db)
    turnoCada: 700,
    backoff: 15000,
    backoffMax: 300000
  };
  const G = (EA.Nube = {
    cfg,
    db: null,
    uid: null,
    act: false,
    off: false,
    muerto: false,
    inicial: true,
    ocupado: 0,
    pend: false,
    timer: null,
    tRe: null,
    nf: 0,
    ult: 0,
    pantalla: 'perfiles',
    sucios: new Set(),
    borrando: new Set(),
    borrarPend: new Set(),
    reintentar: false,
    cambio: false,
    mod: 0
  });

  // ---------- utilidades ----------
  const clon = v => JSON.parse(JSON.stringify(v));
  function canon(v) {
    // JSON con llaves ordenadas: el mismo contenido da el mismo texto en cualquier equipo
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object')
      return (
        '{' +
        Object.keys(v)
          .sort()
          .map(k => JSON.stringify(k) + ':' + canon(v[k]))
          .join(',') +
        '}'
      );
    const s = JSON.stringify(v);
    return s === undefined ? 'null' : s;
  }
  function hash(s) {
    // cyrb53
    let h1 = 0xdeadbeef,
      h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const H = v => hash(canon(v));
  const utf8 = s => {
    try {
      return unescape(encodeURIComponent(s));
    } catch (e) {
      return s;
    }
  };
  const bytes = s => utf8(s).length;
  const hex = s => {
    const u = utf8(s);
    let r = '';
    for (let i = 0; i < u.length; i++) r += ('0' + (u.charCodeAt(i) & 255).toString(16)).slice(-2);
    return r;
  };
  const idRaiz = nombre => 'p_' + hex(nombre);
  const noConf = () => ({ code: 'unavailable', message: 'lectura sin confirmar' });
  const esperar = (p, ms) =>
    new Promise((res, rej) => {
      const t = setTimeout(() => rej({ code: 'timeout' }), ms);
      p.then(
        v => {
          clearTimeout(t);
          res(v);
        },
        e => {
          clearTimeout(t);
          rej(e);
        }
      );
    });
  const terminal = e => !!e && TERMINALES.includes(e.code);

  // ---------- rutas ----------
  const rutaUser = () => 'data/users/' + G.uid;
  const docRaiz = nombre => G.db.collection(rutaUser()).doc(idRaiz(nombre));
  const rutaTurno = nombre => rutaUser() + '/c_' + idRaiz(nombre).slice(2);
  const colPartes = nombre => docRaiz(nombre).collection('ex');

  // ---------- meta local (estado de la ultima sincronizacion de cada perfil, por usuario) ----------
  const kMeta = n => 'estudioaws:nube:' + G.uidh + ':' + n;
  const meta = n => {
    const m = EA.Store.get(kMeta(n));
    return m && typeof m === 'object' ? m : {};
  };
  const guardaMeta = (n, m) => EA.Store.set(kMeta(n), m);
  // Copia de lo ultimo sincronizado: con ella se sabe que cambio cada equipo y se pueden juntar los dos avances
  const kBase = n => 'estudioaws:nube-base:' + G.uidh + ':' + n;
  const guardaBase = (n, foto) => {
    try {
      localStorage.setItem(kBase(n), JSON.stringify(foto));
    } catch (e) {
      EA.Store.remove(kBase(n)); // sin espacio: en un conflicto gana lo mas reciente
    }
  };
  const fotoDe = L => clon({ r: L.raiz, e: L.ex });

  // Junta dos versiones que salieron de la misma base. Si algo cambio en un solo lado, se queda ese cambio.
  // Si cambio en los dos: el XP se suma, las listas que solo crecieron se unen y en lo demas gana lo mas reciente.
  function mezcla(b, l, n, gana, clave, padre) {
    const cb = canon(b),
      cl = canon(l),
      cn = canon(n);
    if (cl === cn || cn === cb) return l;
    if (cl === cb) return n;
    const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
    if (obj(l) && obj(n) && padre !== 'items') {
      // el estado de una pregunta («items») no se parte: va completo de un lado
      const r = {},
        b0 = obj(b) ? b : {};
      new Set([...Object.keys(n), ...Object.keys(l)]).forEach(k => {
        const v = mezcla(b0[k], l[k], n[k], gana, k, clave);
        if (v !== undefined) r[k] = v;
      });
      return r;
    }
    if (Array.isArray(l) && Array.isArray(n) && Array.isArray(b)) {
      const crecio = v => v.length >= b.length && canon(v.slice(0, b.length)) === cb;
      if (crecio(l) && crecio(n)) {
        const [a, z] = gana === 'local' ? [n, l] : [l, n];
        return a.concat(z.slice(b.length));
      }
    }
    if (clave === 'xp' && Number.isFinite(l) && Number.isFinite(n)) return l + n - (Number.isFinite(b) ? b : 0);
    return gana === 'local' ? l : n;
  }
  G.mezcla = mezcla;

  // ---------- estado e indicador ----------
  const TXT = {
    ok: ['☁️', 'Guardado', 'Guardado en la nube'],
    trab: ['⏳', 'Guardando…', 'Guardando en la nube'],
    off: [
      '📴',
      'Sin conexión: guardado local',
      'No se pudo hablar con la nube: tu avance queda guardado en este navegador y se sube solo cuando vuelva'
    ]
  };
  function estado() {
    if (G.muerto || G.off || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 'off';
    if (G.ocupado > 0 || G.timer || G.pend) return 'trab';
    return 'ok';
  }
  G.estado = estado;
  function pintaEstado() {
    try {
      if (!G.act) return;
      const e = estado(),
        t = TXT[e],
        texto = e === 'trab' && G.inicial ? 'Sincronizando…' : t[1];
      let c = document.getElementById('nube-est');
      if (!c) {
        const hud = document.getElementById('hud');
        if (!hud) return;
        c = document.createElement('span');
        c.id = 'nube-est';
        c.setAttribute('role', 'status');
        c.setAttribute('aria-live', 'polite');
        c.innerHTML = '<span class="ni"></span><span class="nt"></span>';
        hud.insertBefore(c, document.getElementById('mute') || null);
      }
      c.className = 'nube ' + e;
      c.title = t[2];
      c.setAttribute('aria-label', texto);
      c.firstChild.textContent = t[0];
      c.lastChild.textContent = texto;
      const p = document.getElementById('nube-p');
      if (p) p.textContent = pistaPerfiles(e);
    } catch (err) {
      /* el indicador nunca rompe la app */
    }
  }
  function pistaPerfiles(e) {
    if (G.inicial && e !== 'off') return '⏳ Buscando tu avance en la nube…';
    if (e === 'off') return '📴 Sin conexión: se usan los perfiles de este navegador.';
    return '☁️ Tu avance también se guarda en la nube: lo recuperas en cualquier navegador o equipo.';
  }

  // ---------- cola (una operacion a la vez) y reintentos ----------
  let cola = Promise.resolve();
  function encolar(fn) {
    G.ocupado++;
    pintaEstado();
    const p = cola
      .then(fn)
      .catch(e => {
        fallo(e);
      })
      .then(() => {
        G.ocupado--;
        pintaEstado();
      });
    cola = p;
    return p;
  }
  function fallo(e) {
    if (terminal(e)) {
      G.muerto = true;
      G.ultimoError = e;
      pintaEstado();
      return;
    }
    if (G.muerto) return;
    G.off = true;
    G.nf++;
    G.ultimoError = e;
    if (G.tRe) clearTimeout(G.tRe);
    G.tRe = setTimeout(
      () => {
        G.tRe = null;
        encolar(sincronizarTodo);
      },
      Math.min(cfg.backoffMax, cfg.backoff * Math.pow(2, G.nf - 1))
    );
    pintaEstado();
  }
  function exito() {
    G.off = false;
    G.nf = 0;
  }
  function reprogramar(ms) {
    if (G.tRe) return;
    G.tRe = setTimeout(() => {
      G.tRe = null;
      encolar(sincronizarTodo);
    }, ms);
  }

  // ---------- lectura confirmada y escritura ----------
  // Devuelve el snapshot SOLO si la nube lo confirma (no viene de cache); si no responde a tiempo o falla, null.
  async function leer(ref) {
    const ms = cfg.leerMs;
    try {
      const s = await esperar(ref.get(), ms);
      if (!s.metadata || !s.metadata.fromCache) return s;
    } catch (e) {
      if (terminal(e)) {
        fallo(e);
        return null;
      }
    }
    return new Promise(res => {
      let un = null,
        fin = false,
        t = null;
      const cierra = v => {
        if (fin) return;
        fin = true;
        clearTimeout(t);
        try {
          if (un) un();
        } catch (e) {
          /* nada */
        }
        res(v);
      };
      t = setTimeout(() => cierra(null), ms);
      try {
        un = ref.onSnapshot(
          s => {
            if (!s.metadata || !s.metadata.fromCache) cierra(s);
          },
          () => cierra(null)
        );
        if (fin) un();
      } catch (e) {
        cierra(null);
      }
    });
  }
  async function escribir(ref, data) {
    await renovarTurno();
    try {
      await esperar(ref.set(data), cfg.leerMs * 2);
    } catch (e) {
      if (terminal(e)) {
        fallo(e);
      }
      throw e;
    }
  }

  // ---------- turno: un equipo escribe a la vez ----------
  // Sin esto, dos equipos que leen y escriben a la vez se pisan y se pierde lo del primero.
  const YO = Math.random().toString(36).slice(2) + Date.now().toString(36); // esta pestaña
  let turno = null; // { ref, t }
  const pedirTurno = (ref, ttlMs) => esperar(ref.acquire({ holder: YO, ttlMs }), cfg.leerMs);
  async function renovarTurno() {
    if (!turno || Date.now() - turno.t < cfg.turnoMs / 4) return;
    const t = Date.now(),
      r = await pedirTurno(turno.ref, cfg.turnoMs);
    if (!r.acquired) throw noConf(); // lo tomo otro equipo: se deja de escribir y se reintenta con lo nuevo
    turno.t = t;
  }
  async function conTurno(nombre, fn) {
    const ref = G.db.doc(rutaTurno(nombre));
    if (typeof ref.acquire !== 'function') return fn();
    const fin = Date.now() + cfg.turnoMs + 5000;
    for (;;) {
      const t = Date.now();
      let r;
      try {
        r = await pedirTurno(ref, cfg.turnoMs);
      } catch (e) {
        if (e && e.code === 'invalid_argument') return fn(); // esta db no da turnos: como antes
        throw e;
      }
      if (r.acquired) {
        turno = { ref, t };
        break;
      }
      if (Date.now() > fin) throw noConf();
      await new Promise(res => setTimeout(res, cfg.turnoCada * (0.6 + Math.random() * 0.8)));
    }
    try {
      return await fn();
    } finally {
      turno = null;
      pedirTurno(ref, cfg.soltarMs).catch(() => {}); // si falla, vence solo
    }
  }

  // ---------- datos locales ----------
  function datosLocal(nombre) {
    const act = !!(EA.P && EA.P.nombre === nombre);
    const P = act ? EA.P : EA.perfiles().find(p => p.nombre === nombre) || null;
    if (!P) return null;
    if (!P.ex || typeof P.ex !== 'object') return 'v1'; // perfil viejo: se sincroniza cuando se abra y la app lo migre
    const raiz = {};
    Object.keys(P).forEach(k => {
      if (k !== 'ex') raiz[k] = P[k];
    });
    return { raiz, ex: P.ex, act };
  }
  function hashes(L) {
    const e = {};
    Object.keys(L.ex).forEach(id => {
      e[id] = H(L.ex[id]);
    });
    return { r: H(L.raiz), e };
  }
  function iguales(a, b) {
    if (!a || !b || !a.e || !b.e || a.r !== b.r) return false;
    const ka = Object.keys(a.e),
      kb = Object.keys(b.e);
    return ka.length === kb.length && ka.every(k => a.e[k] === b.e[k]);
  }
  function respaldo(nombre) {
    // copia del perfil local que se va a reemplazar en un conflicto
    try {
      const P = EA.P && EA.P.nombre === nombre ? EA.P : EA.perfiles().find(p => p.nombre === nombre);
      if (P) localStorage.setItem('estudioaws:nube-respaldo:' + nombre, JSON.stringify({ guardado: Date.now(), perfil: P }));
    } catch (e) {
      /* sin espacio: no pasa nada */
    }
  }
  function valida(d, nombre) {
    if (!d || typeof d !== 'object' || !(d.version >= 1)) return null;
    if (d.version > VERSION) return 'futura'; // la escribio una version mas nueva de la app: no se toca
    if (
      d.nombre !== nombre ||
      !Number.isFinite(d.actualizado) ||
      !d.p ||
      typeof d.p !== 'object' ||
      d.p.nombre !== nombre ||
      !d.partes ||
      typeof d.partes !== 'object'
    )
      return null;
    return d;
  }
  const puedeAplicar = nombre => !(EA.P && EA.P.nombre === nombre) || SEGURAS.includes(G.pantalla);

  // ---------- partes por examen ----------
  async function escribirParte(col, id, d, t, nombre) {
    const s = JSON.stringify(d);
    if (bytes(s) <= cfg.parteMax) {
      await escribir(col.doc(id), { version: VERSION, actualizado: t, nombre, examen: id, d });
      return;
    }
    const a = s.replace(/[\u007f-￿]/g, c => '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4)); // ASCII puro: caracteres = bytes
    const n = Math.ceil(a.length / cfg.trozo);
    for (let i = 0; i < n; i++)
      await escribir(col.doc(id + '.s' + (i + 1)), {
        version: VERSION,
        actualizado: t,
        i: i + 1,
        s: a.slice(i * cfg.trozo, (i + 1) * cfg.trozo)
      });
    await escribir(col.doc(id), { version: VERSION, actualizado: t, nombre, examen: id, n });
  }
  async function leerParte(col, id, t) {
    // null = incompleta o de otra subida (se reintenta mas tarde)
    const s = await leer(col.doc(id));
    if (!s) throw noConf();
    if (!s.exists) return null;
    const v = s.data();
    if (!v || v.actualizado !== t) return null;
    if (v.d && typeof v.d === 'object') return v.d;
    if (Number.isInteger(v.n) && v.n > 0 && v.n < 200) {
      let a = '';
      for (let i = 1; i <= v.n; i++) {
        const q = await leer(col.doc(id + '.s' + i));
        if (!q) throw noConf();
        const x = q.exists && q.data();
        if (!x || x.actualizado !== t || typeof x.s !== 'string') return null;
        a += x.s;
      }
      try {
        const d = JSON.parse(a);
        return d && typeof d === 'object' ? d : null;
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // ---------- subir / bajar un perfil ----------
  async function subirYa(nombre, L, h, M, todo, C) {
    const t = Math.max(Date.now(), (C ? C.actualizado : 0) + 1, (M && M.base ? M.base : 0) + 1);
    const col = colPartes(nombre),
      raiz = clon(L.raiz);
    const partes = Object.assign({}, (!todo && M && M.pt) || {});
    Object.keys(partes).forEach(id => {
      if (!L.ex[id]) delete partes[id];
    });
    const cambia = id => todo || !M || !M.pt || !M.pt[id] || !M.hs || !M.hs.e || M.hs.e[id] !== h.e[id];
    const cuerpos = {},
      foto = fotoDe(L);
    Object.keys(L.ex).forEach(id => {
      if (cambia(id)) cuerpos[id] = clon(L.ex[id]);
    }); // copia del momento: lo que cambie despues se sube en la siguiente vuelta
    for (const id of Object.keys(cuerpos)) {
      await escribirParte(col, id, cuerpos[id], t, nombre);
      partes[id] = t;
    }
    await escribir(docRaiz(nombre), { version: VERSION, actualizado: t, nombre, hashes: h, partes, p: raiz });
    const m = meta(nombre);
    m.hs = h;
    m.base = t;
    m.pt = partes;
    guardaMeta(nombre, m);
    guardaBase(nombre, foto);
    exito();
  }
  async function bajar(nombre, C, L, conflicto) {
    if (!puedeAplicar(nombre)) {
      G.reintentar = true;
      return;
    }
    const ex = await leerPartes(nombre, C);
    if (!ex) return;
    if (!puedeAplicar(nombre)) {
      G.reintentar = true;
      return;
    }
    if (L && conflicto) respaldo(nombre);
    aplicar(nombre, Object.assign(clon(C.p), { ex }));
    const L2 = datosLocal(nombre);
    const m = meta(nombre);
    m.hs = L2 && L2 !== 'v1' ? hashes(L2) : null;
    m.base = C.actualizado;
    m.pt = clon(C.partes);
    m.mod = C.actualizado;
    guardaMeta(nombre, m);
    if (m.hs) guardaBase(nombre, fotoDe(L2));
    G.cambio = true;
    exito();
  }
  function aplicar(nombre, P) {
    const act = !!(EA.P && EA.P.nombre === nombre);
    EA.importarPerfil(P);
    if (act) EA.entrar(nombre);
  }
  async function leerPartes(nombre, C) {
    const col = colPartes(nombre),
      ex = {};
    for (const id of Object.keys(C.partes)) {
      if (!/^[A-Za-z0-9_-]{1,12}$/.test(id)) continue;
      const d = await leerParte(col, id, C.partes[id]);
      if (!d) {
        G.incompleto = true;
        reprogramar(20000);
        return null;
      } // subida a medias de otro equipo: se reintenta
      ex[id] = clon(d);
    }
    return ex;
  }
  // Los dos equipos avanzaron desde la ultima sincronizacion: se juntan y se sube el resultado
  async function fusionar(nombre, C, B) {
    if (!puedeAplicar(nombre)) {
      G.reintentar = true; // a mitad de una pregunta no se toca: se junta al volver al inicio
      return;
    }
    const ex = await leerPartes(nombre, C);
    if (!ex) return;
    if (!puedeAplicar(nombre)) {
      G.reintentar = true;
      return;
    }
    const L = datosLocal(nombre); // despues de esperar: puede haber cambiado
    if (!L || L === 'v1') return;
    respaldo(nombre);
    const gana = (meta(nombre).mod || 0) >= C.actualizado ? 'local' : 'nube';
    const r = mezcla(B.r, L.raiz, C.p, gana),
      e = mezcla(B.e, L.ex, ex, gana, 'ex');
    aplicar(nombre, clon(Object.assign({}, r, { ex: e })));
    G.cambio = true;
    // desde aqui la base es lo que hay en la nube: si la subida falla, se reintenta subir y no se vuelve a juntar
    const m = meta(nombre);
    Object.assign(m, { hs: C.hashes, base: C.actualizado, pt: clon(C.partes), mod: Date.now() });
    guardaMeta(nombre, m);
    guardaBase(nombre, { r: C.p, e: ex });
    const L2 = datosLocal(nombre);
    return subirYa(nombre, L2, hashes(L2), m, false, C); // solo los examenes que quedaron distintos
  }

  // Decide para un perfil: C = documento raiz de la nube (confirmado) o null si la nube CONFIRMADA no lo tiene
  // Lo que escribe en la nube pide turno, vuelve a leer y decide otra vez con lo mas reciente (conT = ya tiene el turno).
  async function sincPerfil(nombre, C, conT) {
    if (G.borrando.has(nombre) || C === 'futura') return;
    const L = datosLocal(nombre);
    if (L === 'v1' || (!L && !C)) return;
    if (!L) return bajar(nombre, C, null, false);
    const M = meta(nombre),
      sinc = !!M.hs,
      h = hashes(L);
    const subir = (...a) => (conT ? subirYa(...a) : tomarTurno(nombre));
    if (!C) return subir(nombre, L, h, sinc ? M : null, true, null); // primera migracion o nube vacia confirmada
    if (sinc && M.base === C.actualizado) {
      // la nube no cambio desde la ultima vez
      if (!iguales(h, M.hs)) return subir(nombre, L, h, M, false, C);
      exito();
      return;
    }
    if (sinc) {
      // la nube cambio por otro equipo
      if (iguales(h, M.hs)) return bajar(nombre, C, L, false); // lo local no cambio: gana la nube
      // cambiaron las dos: se juntan; sin copia de la base, gana lo mas reciente
      const B = EA.Store.get(kBase(nombre));
      if (B && B.r && B.e) return conT ? fusionar(nombre, C, B) : tomarTurno(nombre);
      if ((M.mod || 0) >= C.actualizado) return subir(nombre, L, h, M, true, C);
      return bajar(nombre, C, L, true);
    }
    // nunca sincronizado en este navegador, y la nube ya lo tiene
    if (iguales(h, C.hashes)) {
      guardaMeta(nombre, { hs: h, base: C.actualizado, pt: clon(C.partes), mod: C.actualizado });
      guardaBase(nombre, fotoDe(L));
      exito();
      return;
    }
    const lv = String(L.raiz.ultimaVisita || ''),
      cv = String((C.p && C.p.ultimaVisita) || '');
    const localGana = lv !== cv ? lv > cv : (+L.raiz.xp || 0) >= (+(C.p && C.p.xp) || 0);
    if (localGana) return subir(nombre, L, h, null, true, C);
    return bajar(nombre, C, L, true);
  }

  const tomarTurno = nombre =>
    conTurno(nombre, async () => {
      const s = await leer(docRaiz(nombre));
      if (!s) throw noConf();
      return sincPerfil(nombre, s.exists ? valida(s.data(), nombre) : null, true);
    });

  // ---------- sincronizar ----------
  async function sincronizarTodo() {
    if (G.muerto) return;
    if (G.borrarPend.size) await pendientesBorrar();
    const s = await leer(G.db.collection(rutaUser()));
    if (!s) {
      fallo(noConf());
      return;
    }
    exito();
    const nubes = new Map();
    s.docs.forEach(d => {
      if (!/^p_[0-9a-f]+$/.test(d.id)) return;
      const v = d.data(),
        nom = v && typeof v.nombre === 'string' ? v.nombre : '';
      if (!nom || idRaiz(nom) !== d.id) return;
      const C = valida(v, nom);
      if (C) nubes.set(nom, C);
    });
    const nombres = new Set(nubes.keys());
    EA.perfiles().forEach(p => nombres.add(p.nombre));
    let bien = true;
    for (const nom of nombres) {
      try {
        await sincPerfil(nom, nubes.get(nom) || null);
      } catch (e) {
        fallo(e);
        bien = false;
        break;
      }
    }
    G.ult = Date.now();
    if (bien) G.inicial = false;
    if (G.cambio) {
      G.cambio = false;
      repintar();
    }
  }
  async function flushActivo() {
    G.pend = false;
    const nombres = Array.from(G.sucios);
    G.sucios.clear();
    if (G.muerto || !nombres.length) return;
    for (const nom of nombres) {
      try {
        const s = await leer(docRaiz(nom));
        if (!s) throw noConf();
        exito();
        await sincPerfil(nom, s.exists ? valida(s.data(), nom) : null);
      } catch (e) {
        G.sucios.add(nom);
        fallo(e);
        return;
      }
    }
    if (G.cambio) {
      // guardado de rutina (cada 30 s): lo que llego de otro equipo ya esta aplicado, pero la pantalla no se redibuja
      // mientras la persona la mira; se ve al cambiar de pantalla. Solo la lista de perfiles se actualiza sola.
      G.cambio = false;
      if (G.pantalla === 'perfiles') repintar();
      else EA.hud();
    }
  }
  G.sincronizar = () => encolar(sincronizarTodo);
  G.espera = async () => {
    for (let i = 0; i < 2000; i++) {
      await cola;
      if (!G.ocupado && !G.timer) return;
      await new Promise(r => setTimeout(r, 10));
    }
  };

  function repintar() {
    try {
      const p = G.pantalla;
      if (p === 'perfiles') {
        const el = document.getElementById('pn'),
          v = el ? el.value : '';
        EA.ir('perfiles');
        const e2 = document.getElementById('pn');
        if (e2 && v) e2.value = v;
      } else if (p === 'inicio' || p === 'perfil') {
        // al abrir o volver a la app: se actualiza sin perder el lugar ni cerrar lo que estaba abierto
        const y = window.scrollY,
          abiertos = EA.$$('details[id][open]').map(d => d.id);
        EA.ir(p);
        abiertos.forEach(id => {
          const d = document.getElementById(id);
          if (d) d.open = true;
        });
        window.scrollTo(0, y);
      }
    } catch (e) {
      /* nada */
    }
  }

  // ---------- guardado con pausa ----------
  function marcar() {
    const P = EA.P;
    if (!G.act || !P) return;
    const now = Date.now();
    G.mod = now;
    G.sucios.add(P.nombre);
    // la marca de "ultimo cambio local" se guarda en CADA guardado (sin limitar la frecuencia): si quedara mas vieja que
    // el cambio real, un conflicto con la nube daria la razon a la nube y se perderia lo local sin subir.
    {
      const m = meta(P.nombre);
      m.mod = now;
      guardaMeta(P.nombre, m);
    }
    G.pend = true;
    if (!G.t0) G.t0 = now;
    if (G.timer) clearTimeout(G.timer);
    G.timer = setTimeout(disparar, Math.max(0, Math.min(cfg.debounce, cfg.maxWait - (now - G.t0))));
    pintaEstado();
  }
  function disparar() {
    if (G.timer) {
      clearTimeout(G.timer);
      G.timer = null;
    }
    G.t0 = 0;
    if (G.muerto) {
      pintaEstado();
      return;
    }
    if (G.pend || G.sucios.size) encolar(flushActivo);
    pintaEstado();
  }

  // ---------- borrar de la nube (solo con confirmacion explicita) ----------
  async function borrarNube(nombre) {
    const col = colPartes(nombre),
      s = await leer(col);
    if (!s) throw noConf();
    for (const d of s.docs) await esperar(col.doc(d.id).delete(), cfg.leerMs * 2);
    await esperar(docRaiz(nombre).delete(), cfg.leerMs * 2);
    await esperar(G.db.doc(rutaTurno(nombre)).delete(), cfg.leerMs * 2);
    exito();
  }

  async function pendientesBorrar() {
    for (const n of Array.from(G.borrarPend)) {
      await borrarNube(n);
      G.borrarPend.delete(n);
      G.borrando.delete(n);
    }
  }

  // ---------- arranque ----------
  function iniciar() {
    const g0 = EA.guardar;
    EA.guardar = function () {
      const r = g0.apply(this, arguments);
      try {
        marcar();
      } catch (e) {
        /* nada */
      }
      return r;
    };

    const ir0 = EA.ir;
    EA.ir = function (nombre) {
      G.pantalla = nombre;
      if (G.reintentar && SEGURAS.includes(nombre)) {
        G.reintentar = false;
        setTimeout(() => {
          encolar(sincronizarTodo);
        }, 200);
      }
      const r = ir0.apply(this, arguments);
      try {
        if (nombre === 'perfiles') {
          const m = EA.main(),
            p = document.createElement('p');
          p.className = 'hint nube-p';
          p.id = 'nube-p';
          if (m) m.appendChild(p);
        }
        pintaEstado();
      } catch (e) {
        /* nada */
      }
      return r;
    };

    // Eliminar perfil: la app borra solo lo local; la copia en la nube se borra unicamente si el usuario lo confirma aparte
    const e0 = EA.eliminarPerfil;
    EA.eliminarPerfil = function (nombre) {
      const r = e0.apply(this, arguments);
      try {
        EA.Store.remove(kMeta(nombre));
        EA.Store.remove(kBase(nombre));
        G.sucios.delete(nombre);
        G.borrando.add(nombre);
        EA.confirmar(
          '¿Borrar también la copia de «' +
            nombre +
            '» en la nube? Si dices Sí, se borra de todos tus equipos y no se puede deshacer. Si cancelas, queda en la nube y volverá a aparecer aquí al sincronizar.'
        ).then(
          si => {
            if (si) {
              G.borrarPend.add(nombre);
              encolar(pendientesBorrar);
            } // si falla, se reintenta junto con la sincronizacion
            else {
              G.borrando.delete(nombre);
              encolar(sincronizarTodo);
            }
          },
          () => {
            G.borrando.delete(nombre);
          }
        );
      } catch (e) {
        G.borrando.delete(nombre);
      }
      return r;
    };

    const ocultar = () => {
      if (G.timer || G.pend || G.sucios.size) disparar();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ocultar();
      else if (Date.now() - G.ult > cfg.resync && !G.muerto) encolar(sincronizarTodo);
    });
    window.addEventListener('pagehide', ocultar);
    window.addEventListener('online', () => {
      G.off = false;
      pintaEstado();
      if (!G.muerto) encolar(sincronizarTodo);
    });
    window.addEventListener('offline', () => {
      pintaEstado();
    });

    G.pantalla = EA.P ? 'otra' : 'perfiles';
    G.listo = encolar(sincronizarTodo);
    pintaEstado();
  }

  (async () => {
    try {
      const db = await window.claude.use('db');
      if (!db) return;
      let uid = null;
      try {
        const u = await window.claude.use('user');
        uid = u ? await u.id() : null;
      } catch (e) {
        uid = null;
      }
      if (!uid) return; // sin identidad no hay zona privada: la app sigue solo con lo local
      G.db = db;
      G.uid = uid;
      G.uidh = hash(String(uid));
      G.act = true;
      iniciar();
    } catch (e) {
      /* sin runtime: no pasa nada */
    }
  })();
})();
