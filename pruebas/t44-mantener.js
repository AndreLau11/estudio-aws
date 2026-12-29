// Mantenimiento (js/mantener.js): mezcla las certificaciones ganadas, dice examen y tecnologia solo al responder y no toca el avance
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-29', 10, 'mant'),
    EA = A.EA,
    M = EA.Mant,
    $ = s => L.$(A, s);
  const TRES = ['CLF', 'SAA', 'DVA'];
  EA.P.ultimoExamen = 'SCS';

  // ---- 1. se marca en Perfil
  EA.ir('inicio');
  H.ok(/Ya ganaste una certificación/.test($('#mantCfg').textContent) && !$('#mantIr'), 'sin certificaciones: solo la invitacion');
  L.clic(A, '#mantCfg');
  H.ok($('#mantYa').hidden, 'en Perfil, sin marcar no hay boton Empezar');
  TRES.forEach(id => L.clic(A, '[data-cert="' + id + '"]'));
  L.clic(A, '[data-cert="SAP"]');
  L.clic(A, '[data-cert="SAP"]');
  H.eq(EA.P.mant.certs, TRES, 'quedan las tres marcadas y una se puede quitar');
  EA.entrar('mant');
  H.eq(EA.P.mant.certs, TRES, 'sigue marcado al volver a entrar');

  EA.ir('inicio');
  const tarj = id => $('#ex-' + id);
  H.ok(
    TRES.every(
      id =>
        /Certificado/.test(tarj(id).textContent) &&
        /^★★★$/.test(tarj(id).querySelector('.est').textContent) &&
        !tarj(id).querySelector('.est i').textContent
    ),
    'ganadas: 3 estrellas doradas y sello'
  );
  H.ok(!/Certificado/.test(tarj('SAP').textContent) && /0\/\d+/.test(tarj('SAP').textContent), 'las demas siguen con su avance');
  EA.entrarExamen('CLF');
  H.ok(
    /Ya ganaste esta certificación/.test(L.texto(A)) && /0 temas conquistados/.test(L.texto(A)),
    'dentro: aviso, y los temas siguen sin conquistar'
  );
  EA.P.mant.certs = ['SAA', 'DVA'];
  EA.ir('inicio');
  H.ok(!/Certificado/.test(tarj('CLF').textContent), 'al desmarcar vuelve a como estaba');
  EA.P.mant.certs = TRES.slice();

  // ---- 2. que preguntas elige
  let raras = 0,
    repes = 0,
    dificiles = 0;
  const cuenta = { CLF: 0, SAA: 0, DVA: 0 };
  for (let i = 0; i < 40; i++) {
    const s = M.elegir(10);
    if (s.length !== 10) raras++;
    if (new Set(s.map(q => q.id)).size !== s.length) repes++;
    s.forEach(q => {
      cuenta[q.exs[0]]++;
      if (!/🏠|🔑/.test(q.exp)) dificiles++;
      if (q.med || q.fuera || !q.exs.every(id => TRES.includes(id) && EA.EX[id].Q[q.id])) raras++;
    });
  }
  H.ok(!raras && !repes, '10 preguntas, sin repetir y solo de los tres examenes');
  H.ok(!dificiles, 'todas con explicacion facil');
  H.ok(
    Object.values(cuenta).every(n => n >= 120),
    'parejo entre examenes: ' + JSON.stringify(cuenta)
  );

  const sv = x => M.servicios({ cor: ['A'], op: { A: x } });
  H.eq(
    [
      'Use AWS X-Ray to trace',
      'Amazon Route 53 and Amazon S3',
      'AWS Identity and Access Management (IAM)',
      'Amazon FSx for Lustre',
      'In another AWS Region'
    ].map(sv),
    [['AWS X-Ray'], ['Amazon Route 53', 'Amazon S3'], ['AWS Identity and Access Management'], ['Amazon FSx for Lustre'], []],
    'nombra el servicio de la respuesta correcta'
  );

  // ---- 3. la sesion
  EA.setExamen('SCS');
  const antes = JSON.stringify(EA.P.ex),
    xp = EA.P.xp;
  EA.ir('inicio');
  L.clic(A, '#mantIr');
  let mal = null;
  const vistas = [];
  const una = ok => {
    const q = L.preguntaActual(A);
    vistas.push(q.id);
    const nombres = (q.mods || []).map(m => EA.EX[EA.exId].modById[m].nombre);
    const chips = $('#qc .chips').textContent;
    H.ok(
      /^Mantenimiento/.test(chips) && !$('.origen') && !nombres.some(n => chips.includes(n)),
      'antes de responder no dice examen ni tema'
    );
    H.ok($('#ops').hidden && !$('.recuerdo'), 'opciones tapadas hasta pedirlas');
    L.clic(A, '#verOps');
    const malas = Object.keys(q.op).filter(k => !q.cor.includes(k));
    (ok ? q.cor : malas.slice(0, q.n)).forEach(k => L.clic(A, '.opt[data-k="' + k + '"]'));
    const o = $('.origen').textContent;
    H.ok(o.includes(EA.D.examen.codigo) && nombres.every(n => o.includes(n)), 'al responder: ' + o.replace(/\s+/g, ' ').slice(0, 90));
    H.ok(!!$('.analog'), 'con la explicacion');
    if (!ok) mal = q.id;
    L.clic(A, '#next');
  };
  una(true);
  una(false);
  una(true);
  L.clic(A, '#qSalir');
  await new Promise(r => setTimeout(r, 30));
  H.ok(/Llevas 3 de 10/.test($('.mant').textContent) && $('#mantIr').textContent === 'Continuar', 'al salir guarda lo del dia');
  L.clic(A, '#mantIr');
  while ($('.opt')) una(true);
  H.ok(vistas.length === 10 && new Set(vistas).size === 10, 'al continuar completa las 10 sin repetir');
  H.ok(/Mantenimiento de hoy: 7\/7/.test(L.texto(A)), 'resultado');
  L.clic(A, '#mantVv');
  H.ok(/Listo por hoy: 9 de 10/.test($('.mant').textContent), 'inicio: listo por hoy');

  // ---- 4. nada de los examenes cambia
  H.ok(JSON.stringify(EA.P.ex) === antes, 'el avance de los examenes queda igual');
  H.ok(EA.P.ultimoExamen === 'SCS' && EA.exId === 'SCS', 'su examen sigue siendo Security');
  H.ok(EA.P.xp > xp && EA.P.dia.preg === 10 && EA.P.racha.ultimo === '2026-12-29', 'si cuenta para XP, meta y racha');

  // ---- 5. al dia siguiente vuelve la fallada; las acertadas no
  L.dia(A, '2026-12-30', 10);
  const ids = M.elegir(10).map(q => q.id);
  H.ok(ids.includes(mal) && !vistas.some(i => i !== mal && ids.includes(i)), 'mañana vuelve solo la fallada');
  H.ok(M.hechas() === 0, 'el contador empieza de cero');

  // ---- 6. un perfil dañado no rompe nada
  const P = JSON.parse(JSON.stringify(EA.P));
  P.nombre = 'roto';
  P.mant = { certs: ['CLF', 'XXX', 7], dia: 'x', v: { 'a<b': '2026-01-01|1', bien: '2026-01-01|2', mal: '<b>' } };
  H.eq(EA.importarPerfil(P).mant, { certs: ['CLF'], dia: { f: null, n: 0, ok: 0 }, v: { bien: '2026-01-01|2' } }, 'se limpia al importar');
  H.eq(L.errores(), [], 'sin errores de consola');
  H.fin();
})();
