// Prueba 9: la rutina del inicio sale, sin errores, con un examen base que no es SCS, en distintos dias y horas
const H = require('./h.js'),
  L = H.L;
(async () => {
  const out = {};
  for (const base of ['CLF', 'SAA', 'DVA']) {
    const A = await L.boot();
    L.dia(A, '2026-12-15', 10);
    L.entrar(A, 'u' + base);
    const EA = A.EA;
    EA.setExamen(base);
    EA.P.ultimoExamen = base;
    // un poco de avance: reglas marcadas a mano y un item vencido
    const mods = EA.D.modulos.filter(m => m.tiene_leccion).map(m => m.id);
    if (mods.length) {
      EA.P.reglas[mods[0] + ':0'] = 'nocturno';
      EA.P.reglas[mods[0] + ':1'] = 'ok';
    }
    const q = EA.todasQ.find(x => !x.fuera);
    EA.P.items[q.id] = {
      vistas: 1,
      aciertos: 0,
      nivel: 0,
      prox: '2026-12-14',
      ultimo: 'fail',
      tipo_error: null,
      razon: '',
      fecha: '2026-12-13',
      conf: null
    };
    EA.guardar();
    for (const [f, h] of [
      ['2026-12-15', 10],
      ['2026-12-15', 20],
      ['2026-12-20', 10],
      ['2026-12-20', 21],
      ['2026-12-19', 19]
    ]) {
      L.dia(A, f, h);
      EA.ir('inicio');
      const r = A.doc.getElementById('rutina');
      out[base + ' ' + f + ' ' + h] = r ? r.outerHTML : 'SIN RUTINA';
    }
    out[base + ' errores'] = L.errores().join('|');
    A.dom.window.close();
  }
  Object.keys(out).forEach(k =>
    /errores$/.test(k) ? H.eq(out[k], '', k) : H.ok(/^<\w+ [^>]*id="rutina"/.test(out[k]) && out[k].length > 300, k + ': sale la rutina')
  );
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
