// ¿Cuál es cuál?, buscador y resumen de la semana
const L = require('./lib.js'),
  H = require('./h.js');
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-24', 10);
  L.entrar(A, 'her');
  const EA = A.EA,
    $ = s => L.$(A, s),
    $$ = s => L.$$(A, s);
  // datos de los duelos
  const gs = A.w.DATA_SCS_DUELOS;
  H.eq(gs.length, 15, '15 grupos');
  H.ok(
    new Set(gs.map(g => g.id)).size === 15 &&
      gs.every(g => g.op.length >= 2 && g.q.length >= 3 && g.q.every(q => q.length === 3 && g.op[q[1]])),
    'grupos bien formados'
  );
  H.eq(
    gs.filter(g => g.op.some((o, i) => !g.q.some(q => q[1] === i))).map(g => g.id),
    [],
    'cada servicio es la respuesta al menos una vez'
  );
  // comparador
  EA.setExamen('SCS');
  EA.ui.tab = 'comp';
  EA.ir('examen');
  H.ok($$('[data-du]').length === 15 && $$('.det2').length === 23, 'pestana con 15 grupos y los pares de las 23 lecciones');
  const jugar = bien => {
    let n = 0;
    while ($('#qc .opt')) {
      const tx = $('#qc .q').textContent,
        g = gs.find(x => x.q.some(q => L.norm(q[0]) === L.norm(tx))),
        q = g.q.find(q => L.norm(q[0]) === L.norm(tx));
      const k = bien ? q[1] : (q[1] + 1) % g.op.length;
      L.clic(A, '.opt[data-k="' + k + '"]');
      H.ok($('.opt.ok').dataset.k === String(q[1]), null);
      L.clic(A, '#dSig');
      n++;
      if (n > 30) break;
    }
    return n;
  };
  const it0 = Object.keys(EA.P.items).length,
    r0 = EA.P.dia.preg;
  L.clic(A, '[data-du="0"]');
  H.eq(jugar(false), 4, 'ronda completa fallando');
  H.eq(EA.P.duelos['SCS:detectar'].mejor, 0, 'guarda 0 %');
  L.clic(A, '#dOtra');
  jugar(true);
  H.eq(EA.P.duelos['SCS:detectar'].mejor, 100, 'guarda 100 %');
  L.clic(A, '#dFin');
  H.ok(L.texto(A).includes('Dominas 1 de 15'), 'cuenta el grupo dominado');
  L.clic(A, '#dMix');
  H.eq(jugar(true), 10, 'mezcla de 10');
  H.eq([Object.keys(EA.P.items).length, EA.P.dia.preg - r0], [it0, 18], 'no entra al repaso y si suma a la meta');
  EA.ids.forEach(id => {
    EA.setExamen(id);
    EA.ui.tab = 'comp';
    EA.ir('examen');
    H.ok($$('.det2').length > 0, 'pares en ' + id);
  });
  // buscador
  EA.setExamen('SCS');
  const b = t => EA.Buscar.buscar(t),
    n = r => Object.values(r).reduce((a, x) => a + x.length, 0);
  H.eq(b('  a '), null, 'busqueda vacia');
  H.ok(n(b('KMS')) > 20 && n(b('kms')) === n(b('KMS')), 'KMS encuentra y no distingue mayusculas');
  H.ok(n(b('política')) === n(b('politica')) && n(b('politica')) > 0, 'no distingue tildes');
  H.eq(n(b('zzqx')), 0, 'sin resultados');
  H.ok(b('guardduty inspector').par.length > 0, 'dos palabras: deben estar las dos');
  H.ok(b('cognito').lec[0].id === 'cognito', 'la leccion con el nombre va primero');
  H.eq([b('KMS').regla[0].id, EA.Q[b('KMS').preg[0].id].mods[0]], ['cifrado', 'cifrado'], 'reglas y preguntas de esa leccion primero');
  const med = new Set(EA.medQ.map(q => q.id));
  H.ok(
    EA.Buscar.datos().every(x => x.tipo !== 'preg' || !med.has(x.id)),
    'la medicion en frio no aparece'
  );
  ['(', '[a', '.*', '\\', '<img src=x onerror=alert(1)>'].forEach(t => {
    EA.Buscar.abrir(t);
  });
  H.ok(!$('#app img'), 'texto raro no rompe ni inyecta');
  EA.ir('inicio');
  $('#qBus').value = 'KMS';
  $('#fBus').dispatchEvent(new A.w.Event('submit', { cancelable: true }));
  H.ok(L.texto(A).includes('Reglas para el examen') && $('[data-bq]'), 'buscar desde el inicio');
  const antes = $$('[data-bq]').length;
  L.clic(A, '[data-bm="preg"]');
  H.ok($$('[data-bq]').length > antes, 'Ver más');
  L.clic(A, '[data-bq]');
  H.ok(L.texto(A).includes('Buscada 1/1'), 'responder una pregunta');
  EA.ir('buscar');
  H.eq($('#qBus').value, 'KMS', 'al volver conserva la busqueda');
  L.clic(A, '[data-bl]');
  H.ok(!$('#qBus'), 'abre la leccion');
  const t0 = Date.now();
  EA.setExamen('SAA');
  b('s3 cifrado');
  console.log('buscar en SAA ' + (Date.now() - t0) + ' ms');
  // semana
  EA.crearPerfil('sem', '🙂');
  EA.entrar('sem');
  EA.P.guia = EA.hoy();
  EA.setExamen('SCS');
  EA.P.ultimoExamen = 'SCS';
  const q = EA.todasQ.filter(x => x.dominio === EA.todasQ[0].dominio).slice(0, 10),
    otro = EA.todasQ.filter(x => x.dominio !== q[0].dominio);
  const q2 = otro.filter(x => x.dominio === otro[0].dominio).slice(0, 4);
  q.slice(0, 4).forEach((x, i) => EA.SRS.reg(x.id, i < 2, {}));
  q2.forEach(x => EA.SRS.reg(x.id, true, {}));
  L.dia(A, '2026-12-28', 10);
  EA.ir('inicio');
  H.eq([EA.P.semana.lunes, EA.P.semana.ex.SCS.resp], ['2026-12-28', 8], 'foto al empezar la semana');
  H.ok(!$('#semana'), 'lunes: sin resumen en el inicio');
  L.dia(A, '2026-12-30', 10);
  q.slice(4, 10).forEach(x => EA.SRS.reg(x.id, true, {}));
  EA.SRS.reg(q2[0].id, false, {});
  EA.SRS.anotar(q2[0].id, 'par', 'x');
  EA.ir('inicio');
  H.eq(EA.P.semana.desde, '2026-12-28', 'la foto no se repite entre semana');
  let c = EA.Semana.calc('SCS');
  H.eq(
    [c.resp, c.pct, c.sube[0].antes, c.sube[0].p, c.baja[0].antes, c.baja[0].p, c.err.k],
    [7, 86, 50, 80, 100, 75, 'par'],
    'mejora, baja y error de la semana'
  );
  L.dia(A, '2027-01-03', 10);
  EA.ir('inicio');
  H.ok(
    $('#semana').textContent.includes('Mejoraste') &&
      $('#semana').textContent.includes('Bajaste') &&
      $('#semana').textContent.includes('desde el lunes'.replace('d', 'D')),
    'domingo: resumen en el inicio'
  );
  EA.guardar();
  EA.entrar('sem');
  c = EA.Semana.calc('SCS');
  H.eq([c.resp, c.sube.length], [7, 1], 'sobrevive a recargar');
  L.dia(A, '2027-01-04', 10);
  EA.ir('inicio');
  H.eq([EA.Semana.calc('SCS').resp, !!$('#semana')], [0, false], 'lunes: empieza de cero');
  EA.setExamen('SCS');
  EA.ui.tab = 'est';
  EA.ir('examen');
  H.ok($('#semana').textContent.includes('Aún no respondes'), 'Estadisticas: semana en cualquier dia');
  const v = JSON.parse(JSON.stringify(EA.P));
  delete v.duelos;
  delete v.semana;
  v.nombre = 'viejo2';
  EA.importarPerfil(v);
  EA.entrar('viejo2');
  H.eq([EA.P.duelos, EA.P.semana], [{}, null], 'perfil viejo');
  H.eq(L.errores(), [], 'sin errores de JavaScript');
  H.fin ? H.fin() : null;
})().catch(e => {
  console.log('FALLA', e);
  process.exit(1);
});
