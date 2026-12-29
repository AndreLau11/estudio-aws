// Pomodoro en «Puntos débiles»: apagado de inicio, se activa con 🍅, 25 min + 5, y el tiempo sigue en la siguiente tanda
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-28', 10, 'pomoflo'),
    EA = A.EA,
    P = EA.Pomo,
    $ = s => L.$(A, s);
  let ya = 1e12;
  P.ahora = () => ya;
  const min = m => {
    ya += m * 60000;
    P.tic();
  };
  EA.setExamen('SCS');
  Object.values(EA.EX.SCS.Q)
    .filter(q => q.op && !q.med && !q.fuera)
    .slice(0, 12)
    .forEach(q => EA.SRS.reg(q.id, false, { conf: 'seguro' }));
  const ir = () => EA.Extra.Flojos.iniciar('SCS');
  const resp = () => {
    const q = L.preguntaActual(A);
    q.cor.forEach(k => L.clic(A, '.opt[data-k="' + k + '"]'));
    L.clic(A, '#next');
  };
  const num = () => +/débiles (\d+)\//.exec($('#qc').textContent)[1];
  ir();
  H.ok(!$('#pomo') && $('.b-pomo') && !$('.b-pomo').hidden, 'de inicio apagado, con el boton 🍅 a la vista');
  resp();
  H.ok(num() === 2 && !$('#pomo'), 'apagado no molesta');
  L.clic(A, '.b-pomo');
  H.ok(/25:00/.test($('#pomo').textContent) && $('.b-pomo').hidden, 'se activa: 25 minutos');
  H.ok(EA.aj.pomoFlo === true && EA.aj.pomo !== true && EA.aj.pomoSem === undefined, 'no cambia el de la leccion ni el semanal');
  min(25);
  H.ok(num() === 2 && !$('#pomoDes') && /Termina esta pregunta/.test($('#pomo').textContent), 'al sonar no corta la pregunta');
  resp();
  H.ok(/Descansa 5/.test($('#pomoDes').textContent), 'al pasar a la siguiente: descanso de 5');
  min(5);
  L.clic(A, '#pomoSeguir');
  H.ok(num() === 3 && /25:00/.test($('#pomo').textContent), 'sigue en la pregunta 3 con otros 25');
  min(10);
  while ($('.opt')) resp();
  H.ok(/Sesión terminada/.test(L.texto(A)) && !$('#pomo'), 'al terminar: resultado, sin reloj');
  min(30);
  ir();
  H.ok(/15:00/.test($('#pomo').textContent), 'la siguiente tanda sigue donde iba: ' + $('#pomo').textContent);
  for (let i = 0; i < 9; i++) resp();
  min(15);
  resp();
  H.ok($('#pomoDes') && !/Sesión terminada/.test(L.texto(A)), 'si suena en la ultima: primero descansa');
  L.clic(A, '#pomoSeguir');
  H.ok(/Sesión terminada/.test(L.texto(A)) && !$('#pomo'), 'y despues el resultado');
  ir();
  L.clic(A, '#pomoNo');
  H.ok(EA.aj.pomoFlo === false && EA.aj.pomoSem === undefined && !$('.b-pomo').hidden, 'se apaga solo aqui');
  H.eq(L.errores(), [], 'sin errores de consola');
  H.fin();
})();
