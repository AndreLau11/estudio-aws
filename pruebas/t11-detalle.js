// Prueba: una pregunta del piloto muestra la explicacion facil y el desplegable "Mas detalle" con la explicacion anterior;
// una pregunta sin piloto no muestra el desplegable.
const L = require('./lib');
const ok = (c, m) => {
  console.log((c ? 'PASA ' : 'FALLA ') + m);
  if (!c) process.exitCode = 1;
};
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-23');
  L.entrar(A, 'Det');
  const EA = A.EA;
  const q1 = EA.todasQ.find(q => q.id === 'SCS-T4-63'),
    q2 = (EA.medQ || []).concat(EA.todasQ).find(q => !q.det && q.id.startsWith('SCS'));
  ok(q1 && q1.det && q1.disd, 'SCS-T4-63 trae det y disd');
  EA.Quiz.iniciar({ titulo: 'x', items: [q1, q2], modo: 'practica', tipo: 'repaso', salir: () => {} });
  L.responder(A, false, 'seguro');
  const app = A.doc.getElementById('app');
  ok(/🏠 Imaginalo/.test(app.textContent) || /🏠 Imagínalo/.test(app.textContent), 'explicacion facil visible');
  const det = app.querySelector('details.det');
  ok(!!det, 'hay desplegable Mas detalle');
  ok(det && !det.open, 'desplegable cerrado por defecto');
  ok(det && det.querySelectorAll('ul.dis li').length === Object.keys(q1.disd).length, 'detalle trae los distractores anteriores');
  ok(det && det.textContent.includes(q1.det.slice(0, 40)), 'detalle trae la explicacion anterior');
  L.siguiente(A);
  L.responder(A, true, 'seguro');
  ok(!app.querySelector('details.det'), 'pregunta sin piloto: sin desplegable');
  ok(L.errores().length === 0, 'sin errores de consola: ' + L.errores().join(' | '));
  console.log(process.exitCode ? 'RESUMEN: HAY FALLAS' : 'RESUMEN: todo PASA');
  process.exit();
})();
