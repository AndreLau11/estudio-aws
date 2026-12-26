// Recorrido corto en los 10 examenes: ultimo conquistado, actual y siguiente rayado; el resto, en una seccion cerrada
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-24', 10, 'rec'),
    EA = A.EA,
    $ = s => L.$(A, s),
    $$ = s => L.$$(A, s);
  for (const id of EA.ids) {
    EA.setExamen(id);
    EA.ui.tab = 'rec';
    EA.ui.sec = {};
    EA.ir('examen');
    const ms = EA.D.modulos.filter(m => m.tiene_leccion),
      dom = (m, f) => Object.assign(EA.msDe(m.id), { estado: 'dominado', dominado: f, mejor: 100, intentos: 1 });
    H.ok(
      !$('.tramo.gano') && $('.tramos .continua #bCont').dataset.id === ms[0].id && $('.tramo.sigue').dataset.m === ms[1].id,
      id + ' vacio: actual y siguiente'
    );
    dom(ms[0], '2026-12-20');
    dom(ms[1], '2026-12-23');
    EA.ir('examen');
    H.eq(
      [$('.tramo.gano').dataset.m, $('#bCont').dataset.id, $('.tramo.sigue').dataset.m],
      [ms[1].id, ms[2].id, ms[3].id],
      id + ': ultimo, actual y siguiente'
    );
    H.ok(
      !$('[data-sec="camino"]').open && $('[data-sec="camino"] .path') && $('[data-sec="camino"] .conq') && $('#bMapa'),
      id + ': el resto, cerrado; el mapa sigue a la mano'
    );
    ms.forEach(m => dom(m, '2026-12-24'));
    EA.ir('examen');
    H.ok($('.tramo.gano') && !$('.tramo.sigue') && $('#bSim'), id + ' completo: ofrece simulacros');
  }
  EA.setExamen('SCS');
  EA.ir('examen');
  $('[data-sec="camino"]').open = true;
  await new Promise(r => A.w.setTimeout(r, 20));
  EA.ir('examen');
  H.ok($('[data-sec="camino"]').open, 'recuerda si lo dejaste abierto');
  L.clic(A, '#bMapa');
  H.ok($('.barrios'), 'abre el mapa');
  H.eq(L.errores(), [], 'sin errores');
  L.red.bloqueados.add('data/indice.js');
  const B = await L.boot({ real: true });
  H.ok(
    /revisa tu conexión/.test(L.texto(B)) && B.doc.getElementById('reAbrir') && !/build/.test(L.texto(B)),
    'sin indice: mensaje claro y Reintentar'
  );
  H.fin();
})().catch(e => {
  console.log('FALLA', e.stack);
  process.exit(1);
});
