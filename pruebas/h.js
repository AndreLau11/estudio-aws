// Ayudas comunes de las pruebas (sobre lib.js): informe PASA/FALLA, modulos SCS, mini examen por examen directo
const L = require('./lib.js');
exports.L = L;
let fallas = 0;
exports.ok = (c, m) => {
  if (!c) fallas++;
  console.log((c ? 'PASA ' : 'FALLA ') + m);
  return !!c;
};
exports.fin = () => {
  console.log(fallas ? 'RESUMEN: ' + fallas + ' FALLA(S)' : 'RESUMEN: todo PASA');
  process.exit(fallas ? 1 : 0);
};
exports.eq = (a, b, m) =>
  exports.ok(
    JSON.stringify(a) === JSON.stringify(b),
    m + (JSON.stringify(a) === JSON.stringify(b) ? '' : ' | obtuve ' + JSON.stringify(a) + ' esperaba ' + JSON.stringify(b))
  );
exports.mods = A => A.EA.EX.SCS.D.modulos.filter(m => m.tiene_leccion).map(m => m.id);
exports.arranca = async (fecha, hora, nombre) => {
  const A = await L.boot();
  L.dia(A, fecha, hora);
  L.entrar(A, nombre || 'ana');
  return A;
};
exports.dia = (A, fecha, hora) => L.dia(A, fecha, hora);
exports.ex = A => A.EA.P.ex.SCS;
// Mini examen por "examen directo" del modulo mod. plan = [{ok, conf}] por pregunta (5). Devuelve los ids de preguntas en orden de aparicion.
exports.mini = (A, mod, plan) => {
  A.EA.ir('inicio');
  A.EA.Lesson.abrir(mod);
  L.clic(A, '#dir');
  const ids = [];
  plan.forEach((p, i) => {
    const q = L.responder(A, p.ok, p.conf);
    ids.push(q.id);
    L.siguiente(A);
  });
  return ids;
};
// Pregunta del "¿Que sabes?" en pantalla (no esta en EA.todasQ): se contesta mal con opciones no correctas
exports.calMal = (A, mod) => {
  const q = A.doc.querySelector('#qc .q'),
    tx = L.norm(q.textContent);
  const c = A.EA.EX.SCS.D.lecciones[mod].calentamiento.find(x => L.norm(x.pregunta) === tx);
  if (!c) throw new Error('no halle la pregunta del calentamiento');
  A.doc.querySelector('.cf[data-c="dudo"]').click();
  Object.keys(c.opciones)
    .filter(k => !c.correctas.includes(k))
    .slice(0, c.correctas.length)
    .forEach(k => A.doc.querySelector('.opt[data-k="' + k + '"]').click());
  return c;
};
// responde en pantalla de cola (sin opciones): "Ver respuesta" y califica
exports.cola = (A, ok) => {
  L.clic(A, '#ver');
  if (!A.doc.querySelector('.opt')) return L.clic(A, ok ? '#siC' : '#noC');
  const q = L.preguntaActual(A),
    mal = Object.keys(q.op).filter(k => !q.cor.includes(k));
  (ok ? q.cor : mal.slice(0, q.n)).forEach(k => A.doc.querySelector('.opt[data-k="' + k + '"]').click());
  L.clic(A, '#next');
};
