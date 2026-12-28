// ChatGPT, reportes, puntos debiles y plan con fecha
const L = require('./lib.js'),
  H = require('./h.js');
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-24', 10);
  L.entrar(A, 'ext');
  const EA = A.EA,
    $ = s => L.$(A, s),
    X = EA.Extra;
  const q = EA.Q['cognito-m4'],
    otra = Object.keys(q.op).find(k => !q.cor.includes(k));
  const abrir = () => EA.Quiz.iniciar({ titulo: 'T', items: [q], modo: 'practica', cofre: false, salir: () => EA.ir('inicio') });
  const url = a => new A.w.URL(a.href).searchParams.get('q');
  // fallada: el chat pide escribir antes el razonamiento
  abrir();
  L.clic(A, '.opt[data-k="' + otra + '"]');
  L.clic(A, '.cf[data-c="seguro"]');
  let ia = $('.recons .ia');
  H.ok(!ia.getAttribute('href') && $('.recons .iac').disabled, 'sin razonamiento: chat bloqueado');
  const why = $('.why');
  why.value = 'Pensé que Cognito & el MFA eran lo mismo #1';
  why.dispatchEvent(new A.w.Event('input'));
  H.ok(ia.href.startsWith('https://chatgpt.com/?q=') && ia.target === '_blank', 'con razonamiento: enlace a ChatGPT en otra pestana');
  let tx = url(ia);
  H.ok(tx.includes('Pensé que Cognito & el MFA eran lo mismo #1') && tx.includes(q.enun), 'lleva razonamiento y pregunta completos');
  const letra = k => $('.opt[data-k="' + k + '"] b').textContent;
  H.ok(
    tx.includes('YO ELEGÍ: ' + letra(otra)) && tx.includes('RESPUESTA CORRECTA: ' + letra(q.cor[0]) + '\n'),
    'letras iguales a las de la pantalla'
  );
  H.ok(!tx.includes('ext\n') && !/undefined|null/.test(tx), 'sin datos del perfil ni huecos');
  L.clic(A, '.te[data-t="concepto"]');
  H.ok(!$('.rev').disabled, 'Ver la correcta sigue funcionando');
  L.clic(A, '.rev');
  tx = url($('.xtra .ia'));
  H.ok(
    tx.includes('no conocía el tema') && tx.includes('en qué punto exacto falla'),
    'debajo de la explicacion: chat con el tipo de error'
  );
  let cop = '';
  A.doc.execCommand = () => {
    cop = A.doc.activeElement.value || [...A.doc.querySelectorAll('textarea')].pop().value;
    return true;
  };
  L.clic(A, '.xtra .iac');
  await new Promise(r => setTimeout(r, 20));
  H.ok(cop.includes('RESPUESTA CORRECTA'), 'Copiar copia el texto');
  A.doc.execCommand = () => false;
  L.clic(A, '.xtra .iac');
  await new Promise(r => setTimeout(r, 20));
  H.ok($('.iatx') && $('.iatx').value.includes('RESPUESTA CORRECTA'), 'sin permiso de copiar: muestra el texto');
  // reporte
  L.clic(A, '.rpt');
  $('.rptf input').value = '<b>raro</b>';
  L.clic(A, '[data-rt="mal"]');
  H.eq([EA.P.reportes.length, EA.P.reportes[0].id, EA.P.reportes[0].tipo], [1, 'cognito-m4', 'mal'], 'reporte guardado');
  EA.ir('perfil');
  H.ok($('#reportes').textContent.includes('<b>raro</b>') && !$('#reportes li > div > div b'), 'lista en Perfil, nota escapada');
  EA.entrar('ext');
  H.eq(EA.P.reportes.length, 1, 'el reporte sobrevive a recargar');
  // acertada
  EA.setExamen('SCS');
  abrir();
  q.cor.forEach(k => L.clic(A, '.opt[data-k="' + k + '"]'));
  L.clic(A, '.cf[data-c="seguro"]');
  H.ok(url($('.xtra .ia')).includes('(acerté)') && !$('.recons'), 'acertada: tambien se puede preguntar');
  // largo maximo: todas las preguntas de todos los examenes
  let largas = 0,
    n = 0;
  EA.ids.forEach(id =>
    EA.conExamen(id, () =>
      EA.todasQ.forEach(p => {
        const v = { ord: Object.keys(p.op).sort(), mapa: {} };
        const t = X.IA.texto(p, v, { sel: [v.ord[0]], razon: 'x'.repeat(200) });
        n++;
        if (/undefined/.test(t)) H.ok(false, 'texto roto ' + p.id);
        if (X.IA.enlace(t) === 'https://chatgpt.com/') largas++;
      })
    )
  );
  console.log('preguntas ' + n + ', se pasan del largo del enlace ' + largas);
  H.ok(largas / n < 0.1, 'casi todas caben en el enlace');
  // puntos debiles
  EA.setExamen('DVA');
  H.eq(X.Flojos.armar(10).length, 0, 'sin respuestas no hay puntos debiles');
  EA.setExamen('SCS');
  ['iam-m1', 'iam-m2', 'kms-m1'].forEach(id => EA.Q[id] && (EA.SRS.reg(id, false, {}), EA.SRS.anotar(id, 'par', 'x')));
  const fl = X.Flojos.armar(10);
  H.ok(fl.length === 10 && fl.some(x => x.id === 'iam-m1') && fl.some(x => x.id === 'iam-m2'), 'incluye lo fallado');
  H.ok(
    fl.every(x => x.mods.some(m => EA.P.items[x.id] || EA.statsModulos()[m])),
    'nada de temas sin empezar'
  );
  H.ok(!fl.some(x => x.med), 'no gasta la medicion en frio');
  // plan
  EA.P.plan = null;
  EA.ir('inicio');
  H.ok($('#plan').textContent.includes('¿Cuándo es tu examen?'), 'sin plan: pide la fecha');
  $('#plF').value = '2026-12-24';
  L.clic(A, '#plOk');
  H.eq(EA.P.plan, null, 'no acepta hoy');
  $('#plEx').value = 'SCS';
  $('#plF').value = '2027-01-21';
  L.clic(A, '#plOk');
  const tot = EA.conExamen('SCS', () => EA.disponibles.length);
  let c = X.Plan.calc();
  H.eq(
    [c.dias, c.faltan, c.cuota, c.atraso, c.final],
    [28, tot, Math.ceil(tot / 21), 0, false],
    '28 dias: 21 de lecciones y 7 de simulacros'
  );
  const dom = (k, f) =>
    EA.EX.SCS.D.modulos
      .filter(m => m.tiene_leccion)
      .slice(0, k)
      .forEach(m => {
        EA.P.ex.SCS.mods[m.id] = Object.assign({ intentos: 1, mejor: 100 }, EA.P.ex.SCS.mods[m.id], { estado: 'dominado', dominado: f });
      });
  dom(c.cuota, '2026-12-24');
  const c2 = X.Plan.calc();
  H.eq([c2.hoyHechas, c2.cuota], [c.cuota, c.cuota], 'la cuota de hoy no se mueve al cumplirla');
  EA.ir('inicio');
  H.ok($('[data-pl="lec"]').closest('.rut-i').classList.contains('hecho'), 'lecciones de hoy hechas');
  L.dia(A, '2027-01-04', 10);
  c = X.Plan.calc();
  H.ok(c.atraso > 0, 'sin avanzar: atrasado ' + c.atraso);
  EA.ir('inicio');
  H.ok($('#plan').textContent.includes('atrás'), 'avisa el atraso');
  L.dia(A, '2027-01-15', 10);
  dom(99, '2027-01-10');
  c = X.Plan.calc();
  EA.ir('inicio');
  H.ok(c.final && c.sim && $('[data-pl="sim"]'), 'ultima semana: simulacros');
  L.clic(A, '[data-pl="sim"]');
  H.eq([EA.exId, EA.ui.tab], ['SCS', 'sim'], 'boton de simulacros');
  EA.setExamen('CLF');
  EA.P.ultimoExamen = 'CLF';
  H.eq(EA.Rutina.examenBase(), 'SCS', 'la rutina sigue el examen del plan');
  L.dia(A, '2027-01-21', 10);
  EA.ir('inicio');
  H.ok($('#plan').textContent.includes('¡es hoy!'), 'dia del examen');
  L.dia(A, '2027-01-22', 10);
  EA.ir('inicio');
  H.ok($('#plan').textContent.includes('ya pasó') && EA.Rutina.examenBase() === 'CLF', 'fecha pasada');
  EA.entrar('ext');
  H.eq(EA.P.plan.ex, 'SCS', 'el plan sobrevive a recargar');
  const viejo = JSON.parse(JSON.stringify(EA.P));
  delete viejo.plan;
  delete viejo.reportes;
  viejo.nombre = 'viejo';
  EA.importarPerfil(viejo);
  EA.entrar('viejo');
  H.eq([EA.P.plan, EA.P.reportes], [null, []], 'perfil viejo sin plan ni reportes');
  EA.setExamen('SCS');
  EA.ui.tab = 'est';
  EA.ir('examen');
  L.clic(A, '#flo');
  H.ok(L.texto(A).includes('Puntos débiles 1/10'), 'boton en Estadisticas');
  EA.setExamen('SCS');
  EA.P.plan = null;
  L.dia(A, '2027-01-25', 10);
  EA.ir('inicio');
  H.ok($('[data-rut="leccion"]') && !$('[data-pl="lec"]'), 'sin plan: la fila de leccion de siempre');
  X.Plan.guardar('SCS', '2027-03-01');
  EA.ir('inicio');
  H.ok(
    L.$$(A, '.rutina').length === 1 && $('#rutina #plan') && !$('[data-rut="leccion"]'),
    'con plan: una sola tarjeta y sin fila de leccion repetida'
  );
  // sin opciones: practica libre y reglas del repaso
  EA.setExamen('SCS');
  const pr = Object.values(EA.PR)[0];
  EA.Quiz.iniciar({ titulo: 'T', items: [pr], modo: 'practica' });
  $('#resp').value = 'hay que activar los eventos de datos';
  $('#resp').dispatchEvent(new A.w.Event('input'));
  H.ok(!$('.ia'), 'practica libre: el chat no sale antes de revelar');
  L.clic(A, '#revelar');
  tx = url($('.xtra .ia'));
  H.ok(
    tx.includes(pr.preg) && tx.includes(pr.resp) && tx.includes('«hay que activar los eventos de datos»') && !/undefined|null/.test(tx),
    'practica libre: pregunta, tu respuesta y la modelo'
  );
  L.clic(A, '.rpt');
  L.clic(A, '[data-rt="dificil"]');
  H.eq(EA.P.reportes[0].id, pr.id, 'practica libre: se puede reportar');
  L.clic(A, '#siL');
  H.ok($('#seguir'), 'practica libre: calificar sigue igual');
  EA.ir('perfil');
  H.ok(!$('#reportes').textContent.includes('ya no disponible'), 'el reporte muestra la pregunta');
  EA.Quiz.iniciar({ titulo: 'T', items: [pr], modo: 'practica' });
  L.clic(A, '#nome');
  H.ok(url($('.xtra .ia')).includes('No me acordé'), 'No me acuerdo: pide la explicacion');
  EA.Quiz.colas({
    titulo: 'N',
    items: [{ t: 'r', txt: 'Regla X -> Y', preg: 'What is X?', mods: ['iam'] }],
    califica: () => {},
    alTerminar: () => {}
  });
  L.clic(A, '#ver');
  tx = url($('.xtra .ia'));
  H.ok(tx.includes('What is X?') && tx.includes('Regla X -> Y') && !$('.rpt'), 'reglas del repaso: tambien tienen chat');
  H.eq(L.errores(), [], 'sin errores de JavaScript');
  H.fin ? H.fin() : null;
})().catch(e => {
  console.log('FALLA', e);
  process.exit(1);
});
