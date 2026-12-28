// Pomodoro del repaso semanal: 25 min, espera a que termines la pregunta, 5 de descanso, y otra vez
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-27', 10, 'pomosem'),
    EA = A.EA,
    P = EA.Pomo,
    $ = s => L.$(A, s);
  let ya = 1e12,
    suena = 0;
  P.ahora = () => ya;
  const min = m => {
    ya += m * 60000;
    P.tic();
  };
  EA.SND.lvl = () => {
    suena++;
  };
  const F = EA.EX.SCS && EA.P.ex.SCS.falladas,
    qs = Object.values(EA.EX.SCS.Q).slice(0, 6);
  qs.forEach(q => {
    F[q.id] = { noc: '2026-12-26', sem: '2026-12-24', fallos: 1, falloSemana: '2026-12-24' };
  });
  const num = () => +/semanal (\d+)\//.exec($('#qc').textContent)[1];
  EA.Cola.iniciar('sem', 'SCS');
  H.ok(num() === 1 && /Estudia25:00/.test($('#pomo').textContent), 'el semanal arranca con 25 minutos: ' + $('#pomo').textContent);
  H.cola(A, true);
  H.ok(num() === 2 && !$('#pomoDes'), 'antes de los 25 pasa a la siguiente sin parar');
  min(24);
  H.ok(suena === 0 && /1:00/.test($('#pomo').textContent), 'a los 24 no avisa');
  const txt = $('#qc').textContent;
  min(3);
  H.ok(suena === 1 && $('#qc').textContent === txt && !$('#pomoDes'), 'a los 25 suena y NO corta la pregunta');
  H.ok(/Termina esta pregunta y descansa/.test($('#pomo').textContent), 'la barra dice que la termines');
  L.clic(A, '#ver');
  H.ok(!$('#pomoDes'), 'al ver las opciones sigue sin cortar');
  const q = L.preguntaActual(A);
  q.cor.forEach(k => L.clic(A, '.opt[data-k="' + k + '"]'));
  H.ok(!$('#pomoDes') && $('#next'), 'ya respondida, deja leer la explicacion');
  L.clic(A, '#next');
  H.ok(
    /Descansa 5/.test($('#pomoDes').textContent) && $('#pomoT').textContent === '5:00' && !$('#pomoQ'),
    'al pasar: descanso de 5, sin preguntas extra'
  );
  min(5);
  H.ok(suena === 2 && /otros 25 minutos/.test($('#pomoDes').textContent), 'avisa y anuncia otros 25');
  L.clic(A, '#pomoSeguir');
  H.ok(num() === 3 && /25:00/.test($('#pomo').textContent) && P.st.ronda === 2, 'sigue en la pregunta 3, ronda 2');
  // cuarta ronda: tambien 5 minutos
  P.st.ronda = 4;
  min(25);
  H.cola(A, false);
  H.ok(/Descansa 5/.test($('#pomoDes').textContent), 'siempre 5 minutos, tambien en la cuarta ronda');
  L.clic(A, '#pomoSeguir');
  // salir y volver: conserva el tiempo y la pregunta
  min(10);
  EA.ir('inicio');
  H.ok(!$('#pomo'), 'al salir se detiene');
  min(8);
  EA.Cola.iniciar('sem', 'SCS');
  H.ok(/15:00/.test($('#pomo').textContent), 'al volver sigue donde iba: ' + $('#pomo').textContent);
  // apagar y encender
  L.clic(A, '#pomoNo');
  H.ok(
    !$('#pomo') && EA.aj.pomoSem === false && EA.aj.pomo !== true && !$('.b-pomo').hidden,
    'se apaga solo aqui y queda el boton para volver'
  );
  H.cola(A, true);
  H.ok(!$('#pomo') && !$('#pomoDes'), 'apagado no molesta');
  L.clic(A, '.b-pomo');
  H.ok(/25:00/.test($('#pomo').textContent) && EA.aj.pomoSem === true, 'se vuelve a encender');
  // si suena en la ultima, termina el repaso y no manda a descansar
  min(25);
  while ($('#ver')) {
    H.cola(A, true);
    if ($('#pomoDes')) {
      L.clic(A, '#pomoSeguir');
      min(25);
    }
  }
  H.ok(/semanal terminado/.test(L.texto(A)) && !$('#pomoDes') && !$('#pomo'), 'al terminar se quita el reloj');
  // la leccion y la noche no cambian
  H.ok(P.ESTUDIO === 20 && EA.aj.pomo !== true, 'el de las lecciones sigue igual');
  EA.Quiz.colas({
    titulo: 'N',
    items: [{ t: 'q', def: qs[0], mods: qs[0].mods }],
    califica: () => {},
    alTerminar: () => {}
  });
  H.ok(!$('#pomo') && !$('.b-pomo'), 'el repaso nocturno no lleva pomodoro');
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA excepcion ' + e.stack);
  process.exit(1);
});
