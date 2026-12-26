// Tarjetas con lo que va si o si, lo opcional y el detalle
const L = require('./lib.js'),
  H = require('./h.js');
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-24', 10);
  L.entrar(A, 'tec');
  const EA = A.EA,
    $ = s => L.$(A, s),
    $$ = s => L.$$(A, s);
  EA.setExamen('SCS');
  const ver = (mod, i) => {
    EA.Lesson.abrir(mod);
    const seq = EA.D.lecciones[mod].tarjetas,
      m = EA.P.ex.SCS.mods[mod];
    Object.assign(m, { calHecho: true, paso: 'tarj', max: 1, pos: 0 });
    m.leidas = {};
    EA.Lesson.abrir(mod);
    $('#go').click();
    let n = 0;
    while (!L.texto(A).includes('Tarjeta ' + (i + 1) + '/') && n++ < 30) {
      if ($('#ver')) {
        if (!$('#ver').hidden) $('#ver').click();
        $('#sig').click();
      } else if ($('#nome')) {
        $('#nome').click();
        $('#siL').click();
        ($('#seguir') || $('#sig')).click();
      }
    }
    return seq[i];
  };
  const ts = EA.D.lecciones.monitoreo.tarjetas;
  H.ok(ts.length === 10 && ts.every(t => t.tecnico && t.concepto), 'las 10 tarjetas con las dos divisiones y el texto original');
  for (let i = 0; i < 10; i++) {
    const t = ver('monitoreo', i);
    H.ok($('#conc').hidden, 'tarjeta ' + (i + 1) + ': oculta hasta pedirla');
    $('#ver').click();
    const c = t.tecnico;
    H.eq(
      [$$('#conc li').length, !!$('#conc ol'), !!$('.tec-opcional'), !!$('.tec-detalle')],
      [Object.values(c).flat().length, !!c.orden, !!c.opcional, !!c.detalle],
      'tarjeta ' + (i + 1) + ': puntos completos'
    );
  }
  {
    const todas = EA.D.modulos.flatMap(m => (EA.D.lecciones[m.id] || { tarjetas: [] }).tarjetas);
    H.eq([todas.length, todas.filter(t => t.tecnico).length], [231, 231], 'las 231 de Security');
    ver('iam', 0);
    $('#ver').click();
    H.ok($$('#conc li').length > 2, 'IAM dividida');
    EA.setExamen('SAA');
    H.ok(
      EA.D.modulos.flatMap(m => (EA.D.lecciones[m.id] || { tarjetas: [] }).tarjetas).every(t => t.tecnico),
      'todas las de Solutions Architect'
    );
    for (const ex of ['SCS', 'AIF', 'CLF', 'SAA', 'DVA', 'SOA', 'DOP', 'AIP', 'SAP', 'DEA']) {
      EA.setExamen(ex);
      const ts = EA.D.modulos.flatMap(m => (EA.D.lecciones[m.id] || { tarjetas: [] }).tarjetas);
      H.ok(ts.length > 0 && ts.every(t => t.tecnico), 'todas las tarjetas de ' + ex);
    }
    EA.setExamen('SCS');
  }
  H.ok(EA.Buscar.buscar('region de respaldo').tarj.length > 0, 'el buscador encuentra el texto nuevo');
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA', e);
  process.exit(1);
});
