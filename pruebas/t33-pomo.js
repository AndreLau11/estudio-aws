// Pomodoro de la leccion (20 estudio, 3 preguntas, 5 descanso) y opciones tapadas en el mini examen
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-24', 10, 'pomo'),
    EA = A.EA,
    P = EA.Pomo,
    $ = s => L.$(A, s);
  let ya = 1e12;
  P.ahora = () => ya;
  const min = m => {
    ya += m * 60000;
    P.tic();
  };
  let suena = 0;
  EA.SND.lvl = () => {
    suena++;
  };
  const m = H.mods(A)[0],
    ms = EA.msDe(m),
    Lec = EA.EX.SCS.D.lecciones[m];
  const abre = () => {
    EA.ir('inicio');
    EA.Lesson.abrir(m);
  };
  const tarjeta = () => {
    if ($('#ver') && !$('#ver').hidden) L.clic(A, '#ver');
    L.clic(A, '#sig');
  };
  ms.calHecho = true;
  abre();
  H.ok($('#pomoOn') && !$('#pomoOn').checked, 'la portada ofrece el pomodoro, apagado');
  L.clic(A, '#go');
  H.ok(!$('#pomo') && $('.b-pomo') && !$('.b-pomo').hidden, 'apagado: sin barra, con boton para activarlo');
  abre();
  L.clic(A, '#pomoOn');
  L.clic(A, '#go');
  H.ok(/Estudia20:00/.test($('#pomo').textContent), 'arranca solo con la leccion: ' + $('#pomo').textContent);
  tarjeta();
  min(5);
  H.ok(/15:00/.test($('#pomo').textContent), 'corre');
  L.clic(A, '#pomoPausa');
  min(30);
  H.ok(/pausa15:00/.test($('#pomo').textContent), 'pausa');
  L.clic(A, '#pomoPausa');
  EA.ir('inicio');
  H.ok(!$('#pomo'), 'fuera de la leccion no hay barra');
  min(60);
  abre();
  H.eq($('#pomoOn').checked, true, 'recuerda la eleccion');
  L.clic(A, '#go');
  H.ok(/15:00/.test($('#pomo').textContent), 'al volver sigue donde iba');
  while (P.st.vistas.length < 4) {
    if ($('#resp')) {
      const ta = $('#resp');
      ta.value = 'mi respuesta de prueba';
      ta.dispatchEvent(new A.w.Event('input'));
      L.clic(A, '#revelar');
      L.clic(A, '#siL');
      L.clic(A, '#seguir');
    } else tarjeta();
  }
  while ($('#resp')) {
    const ta = $('#resp');
    ta.value = 'mi respuesta de prueba';
    ta.dispatchEvent(new A.w.Event('input'));
    L.clic(A, '#revelar');
    L.clic(A, '#siL');
    L.clic(A, '#seguir');
  }
  const antes = $('h2').textContent;
  min(15);
  H.ok(suena === 1 && $('h2').textContent === antes && /3 preguntas/.test($('#pomo').textContent), 'a los 20 suena y no corta la tarjeta');
  const vistas = P.st.vistas.map(x => x[1]),
    pos = ms.pos;
  tarjeta();
  H.ok($('#pomoQ') && /5:00/.test($('#pomo').textContent), 'al pasar de tarjeta salen las preguntas, 5 minutos');
  for (let i = 0; i < 3; i++) {
    H.ok($('#pomoR').hidden, 'pregunta ' + (i + 1) + ': ' + $('#pomoQ h2').textContent.slice(0, 70));
    L.clic(A, '#pomoVer');
    H.ok(!$('#pomoR').hidden, '  respuesta');
    L.clic(A, i ? '#pomoSi' : '#pomoMal');
  }
  H.ok(/Recordaste 2 de 3/.test(L.texto(A)) && /otra mirada/.test(L.texto(A)), 'resumen con lo que toca mirar');
  L.clic(A, '#pomoFin');
  H.ok(/Descansa 5/.test($('#pomoDes').textContent) && $('#pomoT').textContent === '5:00', 'descanso de 5');
  min(5);
  H.ok(suena === 2 && /a seguir/.test($('#pomoDes').textContent), 'avisa al terminar el descanso');
  L.clic(A, '#pomoSeguir');
  H.ok(
    !$('#pomoDes') && ms.pos === pos + 1 && /20:00/.test($('#pomo').textContent) && P.st.ronda === 2,
    'sigue en la tarjeta siguiente, ronda 2'
  );
  // cuarta ronda: descanso largo; recarga a mitad
  P.st.ronda = 4;
  ya += 20 * 60000;
  P.tic();
  P.st = null;
  abre();
  L.clic(A, '#go');
  H.ok($('#pomoQ'), 'al recargar no pierde el turno de preguntas');
  L.clic(A, '#pomoSaltar');
  H.ok(/Descansa 15/.test($('#pomoDes').textContent), 'cada 4 rondas, 15 minutos');
  L.clic(A, '#pomoBasta');
  H.ok(!$('#pomoDes') && !P.st && EA.aj.pomo, 'terminar por hoy vuelve al inicio');
  // se acaban los 5 minutos de preguntas: pasa solo al descanso
  abre();
  ms.pos = 0;
  L.clic(A, '#go');
  min(20);
  tarjeta();
  H.ok($('#pomoQ'), 'otra ronda de preguntas');
  min(5);
  H.ok(/Descansa 5/.test($('#pomoDes').textContent), 'a los 5 minutos pasa solo al descanso');
  EA.ir('inicio');
  const b4 = suena;
  min(5);
  H.ok(suena === b4 + 1 && /a seguir/.test($('#pomoDes').textContent), 'el descanso avisa aunque cambie la pantalla');
  L.clic(A, '#pomoBasta');
  // mini examen: opciones tapadas y, si sono, al final toca descansar
  abre();
  ms.pos = 999;
  L.clic(A, '#go');
  L.clic(A, '#go');
  H.ok($('#ops').hidden && $('#verOps') && $('#qc .q'), 'mini examen: se ve la pregunta y las opciones no');
  L.clic(A, '#verOps');
  H.ok(!$('#ops').hidden && !$('#verOps') && L.$$(A, '#ops .opt').length >= 4, 'Ver opciones las muestra');
  min(20);
  for (let i = 0; i < 5; i++) {
    L.responder(A, true, 'seguro');
    L.siguiente(A);
  }
  H.ok(/Ya hiciste el mini/.test($('#pomo').textContent) && !$('#pomoQ'), 'tras el mini no repite preguntas');
  L.clic(A, '#pomoDesc');
  H.ok($('#pomoDes'), 'descansa');
  L.clic(A, '#pomoSeguir');
  H.ok(/Dominaste|Edificio/.test(L.texto(A)), 'y el resultado sigue ahi');
  L.clic(A, '#pomoNo');
  H.ok(!$('#pomo') && EA.aj.pomo === false, 'se apaga con un toque');
  // otros cuestionarios no se tapan
  EA.Goat.cinco();
  H.ok(!$('#verOps') && (!$('#ops') || !$('#ops').hidden), 'el repaso muestra las opciones de una vez');
  // toda tarjeta de todos los examenes da una pregunta con texto
  let n = 0,
    pista = 0,
    malas = 0;
  EA.ids.forEach(id =>
    Object.values(EA.EX[id].D.lecciones).forEach(l =>
      l.tarjetas.forEach(tj => {
        const p = P.pregunta(tj);
        n++;
        if (/respuesta buscas/.test(p.sub)) pista++;
        if (!p.q || p.q.length < 4 || p.q.length > 400) malas++;
      })
    )
  );
  H.ok(malas === 0, n + ' tarjetas, ' + pista + ' con pista, ' + malas + ' malas');
  H.ok(L.errores().length === 0, 'cero errores: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
