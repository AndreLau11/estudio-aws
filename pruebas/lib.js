// Utilidades de prueba: carga la app (app/index.html) en jsdom y ayudas para simular dias, horas y clics
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const http = require('http'),
  fs = require('fs');
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
// red simulada (pruebas t25): pedidos = archivos pedidos; bloqueados = responden 503; retardo = { archivo: ms }
exports.red = { pedidos: [], bloqueados: new Set(), retardo: {} };
exports.real = false; // true: arranque real, sin cargar todos los examenes (las demas pruebas si los cargan)
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  const rel = p === '/' ? 'index.html' : p.slice(1);
  exports.red.pedidos.push(rel);
  if (exports.red.bloqueados.has(rel)) {
    r.statusCode = 503;
    return r.end();
  }
  const sirve = () => {
    const f = RAIZ + rel;
    fs.readFile(f, (e, d) => {
      if (e) {
        r.statusCode = 404;
        return r.end();
      }
      r.setHeader('Content-Type', (MIME[path.extname(f)] || 'text/plain') + '; charset=utf-8');
      r.end(d);
    });
  };
  if (exports.red.retardo[rel]) setTimeout(sirve, exports.red.retardo[rel]);
  else sirve();
});

const RAIZ = path.join(__dirname, '..', 'app') + path.sep;

let errores = [];
exports.errores = () => errores;

exports.boot = opts =>
  new Promise((res, rej) =>
    (srv.listening ? f => f() : f => srv.listen(0, f))(() => {
      const vc = new VirtualConsole();
      vc.on('jsdomError', e => {
        if (!/Not implemented/.test(String(e.message))) errores.push('jsdomError: ' + e.message);
      });
      vc.on('error', e => errores.push('console.error: ' + e));
      JSDOM.fromURL('http://localhost:' + srv.address().port + '/', {
        runScripts: 'dangerously',
        resources: 'usable',
        pretendToBeVisual: true,
        virtualConsole: vc,
        beforeParse(w) {
          if (opts && opts.antes) opts.antes(w);
        }
      })
        .then(dom => {
          const w = dom.window;
          w.addEventListener('error', ev => errores.push('window.error: ' + ev.message + ' @' + ev.filename + ':' + ev.lineno));
          w.addEventListener('load', async () => {
            w.scrollTo = () => {};
            w.Element.prototype.scrollIntoView = function () {};
            const EA = w.EA;
            EA.confetti = () => {};
            Object.keys(EA.SND).forEach(k => {
              if (typeof EA.SND[k] === 'function') EA.SND[k] = () => {};
            });
            EA.confirmar = () => Promise.resolve(true);
            if (!exports.real && !(opts && opts.real) && EA.cargarTodo) {
              try {
                await EA.cargarTodo();
              } catch (e) {
                return rej(e);
              }
            }
            res({ dom, w, EA, doc: w.document });
          });
        })
        .catch(rej);
    })
  );

// simula fecha y hora
exports.dia = (A, fecha, hora) => {
  const [y, m, d] = fecha.split('-').map(Number);
  A.EA.hoy = () => fecha;
  A.EA.ahora = () => new A.w.Date(y, m - 1, d, hora == null ? 10 : hora, 0, 0);
};

exports.entrar = (A, nombre) => {
  const EA = A.EA;
  EA.crearPerfil(nombre, '🙂');
  EA.entrar(nombre);
  EA.P.guia = EA.hoy(); // no abrir la guia sola
  EA.setExamen('SCS');
  return EA.P;
};

const norm = s => String(s).replace(/\s+/g, '');
exports.norm = norm;
exports.$ = (A, s) => A.doc.querySelector(s);
exports.$$ = (A, s) => Array.from(A.doc.querySelectorAll(s));
exports.clic = (A, s) => {
  const e = A.doc.querySelector(s);
  if (!e) throw new Error('no existe ' + s);
  if (e.disabled) throw new Error('deshabilitado ' + s);
  e.click();
};
exports.texto = A => A.doc.getElementById('app').textContent.replace(/\s+/g, ' ');

// pregunta con opciones en pantalla (modo practica de Quiz.iniciar): encuentra su definicion por el enunciado
exports.preguntaActual = A => {
  const q = A.doc.querySelector('#qc .q');
  if (!q) return null;
  const tx = norm(q.textContent);
  return A.EA.todasQ.concat(A.EA.medQ || []).find(x => norm(A.EA.sinCod(x.enun)) === tx) || null;
};
// responde la pregunta en pantalla. ok = acierta o no; conf = 'seguro' | 'dudo' | 'no se'. Deja la pantalla en la explicacion (sin pulsar Siguiente).
exports.responder = (A, ok, conf) => {
  const q = exports.preguntaActual(A);
  if (!q) throw new Error('no hay pregunta en pantalla');
  const claves = Object.keys(q.op);
  let sel;
  if (ok) sel = q.cor.slice();
  else {
    const mal = claves.filter(k => !q.cor.includes(k));
    sel = mal.slice(0, q.n);
  }
  if (conf && conf !== 'seguro') A.doc.querySelector('.cf[data-c="dudo"]').click();
  sel.forEach(k => A.doc.querySelector('.opt[data-k="' + k + '"]').click());
  if (!ok) {
    // bloque de reconsolidacion
    const why = A.doc.querySelector('.why');
    why.value = 'porque si';
    why.dispatchEvent(new A.w.Event('input'));
    A.doc.querySelector('.te').click();
    A.doc.querySelector('.rev').click();
  }
  return q;
};
exports.siguiente = A => A.doc.getElementById('next').click();
