const H = require('./h.js'),
  L = H.L,
  ok = H.ok;
(async () => {
  const t0 = Date.now();
  const A = await L.boot();
  console.log('boot ms', Date.now() - t0);
  const EA = A.EA;
  L.dia(A, '2026-12-14', 10);
  ok(L.errores().length === 0, 'sin errores al cargar: ' + L.errores().slice(0, 3).join(' | '));
  ok(!!EA.Cola && !!EA.Rutina && !!EA.SRS, 'EA.Cola/Rutina/SRS existen');
  ok(!!A.w.DATA_SCS_REGLAS, 'DATA_SCS_REGLAS cargado: ' + Object.keys(A.w.DATA_SCS_REGLAS || {}).length);
  console.log('pantalla perfiles:', L.texto(A).slice(0, 120));
  L.entrar(A, 'ana');
  EA.ir('inicio');
  ok(L.errores().length === 0, 'inicio sin errores: ' + L.errores().slice(0, 3).join(' | '));
  console.log(L.texto(A).slice(0, 400));
  console.log(
    'tabs:',
    L.$$(A, '.tab, [data-tab]')
      .map(e => e.textContent.trim() + '/' + (e.dataset.tab || ''))
      .join(',')
  );
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
