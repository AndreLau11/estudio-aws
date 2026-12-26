// Idioma de las preguntas (ingles / español primero) y frases clave del examen
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-25', 10, 'idi'),
    EA = A.EA,
    $ = s => L.$(A, s),
    F = EA.Frases;
  const m = H.mods(A)[0],
    q0 = EA.EX.SCS.D.lecciones[m].mini_examen.map(x => EA.Q[x.id]);
  const mini = () => {
    EA.ir('inicio');
    EA.Lesson.examenDirecto(m);
    L.clic(A, '#go');
    const e = L.norm($('#qc .q').textContent);
    return q0.find(q => L.norm(q.enun) === e || L.norm(q.enes) === e);
  };
  const ops = (q, es) =>
    L.$$(A, '.opt').every(b => b.querySelector('.ot').textContent.includes((es ? q.opes : q.op)[b.dataset.k].slice(0, 12)));
  let q = mini();
  H.ok(L.norm($('#qc .q').textContent) === L.norm(q.enun) && ops(q, false), 'sin elegir nada: en ingles');
  EA.ir('perfil');
  H.ok($('[data-idioma="en"]').classList.contains('on'), 'Perfil muestra ingles');
  L.clic(A, '[data-idioma="es"]');
  H.ok(
    $('[data-idioma="es"]').classList.contains('on') && EA.Store.get('estudioaws:ajustes').idioma === 'es',
    'elegir español queda guardado'
  );
  q = mini();
  H.ok(L.norm($('#qc .q').textContent) === L.norm(q.enes) && ops(q, true), 'mini examen: pregunta y opciones en español');
  L.clic(A, '.esbtn');
  H.ok(
    L.norm($('#qc .q').textContent) === L.norm(q.enun) && ops(q, false) && $('.esbtn').title === 'Ver en español',
    'un toque la pasa a ingles'
  );
  L.clic(A, '.esbtn');
  L.clic(A, '#verOps');
  Object.keys(q.op)
    .filter(k => !q.cor.includes(k))
    .slice(0, q.n)
    .forEach(k => $('.opt[data-k="' + k + '"]').click());
  L.clic(A, '.cf[data-c="dudo"]');
  const mal = Object.keys(q.op).filter(k => !q.cor.includes(k))[0];
  H.ok($('.recons').textContent.includes(q.opes[mal].slice(0, 12)), 'al fallar cita tu opcion en español');
  // cola nocturna: las opciones salen en el idioma que se esta viendo
  const def = q0[1],
    it = { t: 'q', id: def.id, def, mods: def.mods },
    cola = () => EA.Quiz.colas({ titulo: 'x', items: [it], califica: () => {}, alTerminar: () => {}, salir: () => {} });
  cola();
  H.eq(L.norm($('#qc .q').textContent), L.norm(def.enes), 'cola en español');
  L.clic(A, '#verop');
  H.ok(ops(def, true), 'cola: opciones en español');
  cola();
  L.clic(A, '.esbtn');
  L.clic(A, '#ver');
  H.ok(ops(def, false), 'cola: si la pasas a ingles, las opciones tambien');
  EA.ir('inicio');
  L.clic(A, '[data-idioma="en"]');
  H.eq(EA.aj.idioma, 'en', 'tambien se cambia desde el inicio');
  // frases
  const todas = [].concat(...EA.ids.map(id => Object.values(EA.EX[id].Q)));
  const vacias = F.todas.filter(f => !(f.marca === 'guia' || todas.some(x => F.cita(f, x)))).map(f => f.id);
  H.eq(vacias, [], 'toda frase aparece en alguna pregunta');
  H.ok(F.de({ enun: 'Deploy to eu-central-1.' }).length === 0, 'eu-central-1 no es «central»');
  H.ok(
    todas.every(x => F.de(x).length <= F.MAX),
    'como mucho ' + F.MAX + ' por pregunta'
  );
  // solo cuentan donde piden algo: un caso reportado y otros parecidos
  const ids = e => F.de({ enun: e }).map(x => x.f.id),
    ath = todas.find(x => /Athena using a table without partitions/.test(x.enun));
  H.eq(
    [ids(ath.enun), F.de(ath)[0].cita[1]],
    [['sin'], 'without moving'],
    'Athena sin particiones: sale «without moving», no «across all accounts»'
  );
  [
    ['The attacker rotates source IP addresses every minute. What should the team do?', 'rotar'],
    ['A fleet uses only a small fraction of its CPU. What is the best change?', 'solo'],
    ['It uses AWS Organizations for central management of its accounts. Which service helps?', 'central'],
    ['Some of the EC2 instances suddenly powered down. What should be done?', 'impredecible'],
    ['The team must update an existing SageMaker real-time endpoint. It works.', 'casireal'],
    ['The app must run. What is the best option?', 'debe']
  ].forEach(([e, id]) => H.ok(!ids(e).includes(id), 'no sale ' + id + ': ' + e.slice(0, 50)));
  H.ok(ids('Logs from all accounts must be stored centrally. What should be done?').includes('central'), 'si lo piden, central si sale');
  H.ok(
    todas.every(x => F.de(x).every(y => L.norm(x.enun).includes(L.norm(y.cita.join('').replace(/…/g, ''))))),
    'la cita es texto de esa pregunta'
  );
  const con = EA.todasQ.find(x => F.de(x).length >= 2);
  EA.Quiz.iniciar({ titulo: 'x', items: [con], modo: 'practica' });
  H.ok($('.frases') && !$('.frases').open, 'practica: plegadas bajo el enunciado');
  H.eq(L.$$(A, '.frases .frase').length, F.de(con).length, 'las suyas');
  EA.Quiz.iniciar({ titulo: 'x', items: [Object.assign({}, con, { med: 1 })], modo: 'practica' });
  H.ok(!$('.frases'), 'medicion: sin frases');
  EA.Quiz.iniciar({ titulo: 'x', items: [con], modo: 'examen', min: 10, minutos: 10 });
  H.ok($('.opt') && !$('.frases'), 'simulacro: sin frases');
  EA.limpiar();
  EA.ir('frases');
  H.eq(L.$$(A, '.frase').length, F.todas.length, 'pantalla con todas');
  L.clic(A, '#frPrac');
  L.clic(A, '#frRes');
  L.clic(A, '#frNo');
  let n = 0;
  while ($('#frRes') && n < 20) {
    n++;
    L.clic(A, '#frRes');
    L.clic(A, '#frSi');
  }
  H.ok(n === 8 && /7 de 8 a la primera/.test(L.texto(A)), 'practica: la fallada vuelve al final');
  EA.ir('inicio');
  H.ok(/Ya sabes 7 de/.test(L.texto(A)), 'el inicio lleva la cuenta');
  H.ok(L.errores().length === 0, 'cero errores: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
