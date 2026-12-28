// Ordenar pasos y relacionar columnas (js/orden.js, data/scs-orden.js)
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-26', 10, 'ord'),
    EA = A.EA,
    $ = s => L.$(A, s),
    O = EA.Orden;
  const W = EA.main().ownerDocument.defaultView;
  const T = O.todas();
  H.eq(T.length, 25, 'preguntas');
  H.eq(new Set(T.map(q => q.id)).size, 25, 'ids unicos');
  const dom = {};
  T.forEach(q => {
    dom[q.dom] = (dom[q.dom] || 0) + 1;
  });
  H.eq(dom, { 'SCS-1': 4, 'SCS-2': 5, 'SCS-3': 4, 'SCS-4': 4, 'SCS-5': 5, 'SCS-6': 3 }, 'por dominio');
  const lleno = a => a.every(x => typeof x === 'number' || (typeof x === 'string' && x.trim().length > 1));
  H.ok(
    T.every(q => lleno([q.t, q.q, q.qes, q.regla]) && q.ref.startsWith('https://docs.aws.amazon.com/')),
    'textos y fuente oficial'
  );
  H.ok(
    T.filter(q => q.tipo === 'orden').every(
      q => q.pasos.length >= 3 && q.pasos.length <= 5 && q.pasos.every(p => p.length === 3 && lleno(p))
    ),
    'orden: 3 a 5 pasos'
  );
  H.ok(
    T.filter(q => q.tipo === 'pares').every(
      q =>
        q.filas.length >= 3 &&
        q.filas.length <= 7 &&
        q.filas.every(f => f.length === 4 && lleno(f) && q.ops[f[2]]) &&
        new Set(q.filas.map(f => f[2])).size === q.ops.length &&
        (q.repite ? q.filas.length > q.ops.length : q.filas.length === q.ops.length)
    ),
    'pares: 3 a 7 filas y toda opcion se usa'
  );

  // entradas
  EA.ui.tab = 'comp';
  EA.ir('examen');
  H.ok($('#ordGo') && $('#dMix'), 'esta en Cual es cual junto a los grupos');
  EA.ui.tab = 'sim';
  EA.ir('examen');
  H.ok($('#ordGo'), 'esta en Simulacros');
  L.clic(A, '#ordGo');
  H.ok($('#ordRev') && $('#ordRev').disabled, 'abre la ronda; no deja revisar vacio');
  L.clic(A, '#ordSal');
  H.eq(EA.ui.tab, 'sim', 'Salir vuelve a donde estaba');

  // ordenar
  const o = T.find(q => q.id === 'ord-01'),
    paso = k => $('.paso[data-k="' + k + '"]').click(),
    xp0 = EA.P.xp;
  let yaLista = 0;
  for (let i = 0; i < 30; i++) {
    O.jugar([o]);
    if (L.$$(A, '.paso').every((b, j) => +b.dataset.k === j)) yaLista++;
  }
  H.eq(yaLista, 0, 'nunca sale ya ordenada');
  H.ok(!$('#ordD'), 'no muestra la respuesta antes');
  paso(1);
  paso(0);
  H.eq($('.paso[data-k="0"] .num').textContent, '2', 'numera al tocar');
  paso(1);
  H.eq($('.paso[data-k="0"] .num').textContent, '1', 'tocar otra vez lo quita y renumera');
  paso(1);
  paso(2);
  H.ok($('#ordRev').disabled, 'falta uno: no revisa');
  paso(3);
  paso(1);
  paso(2);
  paso(3);
  paso(1);
  paso(2);
  paso(3);
  L.clic(A, '#ordRev');
  H.ok(
    $('#ordR .verdict').classList.contains('ok') && EA.P.duelos['SCS:ord-01'].mejor === 100 && EA.P.xp > xp0,
    'bien: guarda y da puntos'
  );
  H.eq(L.$$(A, '#ordD li').length, 4, 'explica paso a paso');
  H.ok(!$('.rpt') && $('.xtra'), 'boton de IA, sin reportar');
  L.clic(A, '#ordSig');
  H.ok(L.texto(A).includes('1 de 1 completas'), 'cierre');
  O.jugar([o]);
  [1, 0, 2, 3].forEach(paso);
  L.clic(A, '#ordRev');
  H.ok(L.texto(A).includes('2 de 4 bien: en el examen no suma') && EA.P.duelos['SCS:ord-01'].mejor === 0, 'todo o nada');
  H.ok(L.texto(A).includes('Lo pusiste en el lugar 2'), 'dice donde lo puso');
  L.clic(A, '#ordSig');
  H.ok(L.texto(A).includes(o.regla.slice(0, 20)), 'cierre con la regla de la fallada');

  // relacionar
  const p = T.find(q => q.id === 'par-13');
  const elige = (k, v) => {
    const s = $('#ordF' + k);
    s.value = String(v);
    s.dispatchEvent(new W.Event('change', { bubbles: true }));
  };
  O.jugar([p]);
  H.ok(L.texto(A).includes('Se pueden repetir'), 'avisa que se repiten');
  p.filas.slice(0, 3).forEach((f, k) => elige(k, f[2]));
  H.ok($('#ordRev').disabled, 'falta una fila');
  elige(3, 1);
  L.clic(A, '#ordIdi');
  H.ok(
    $('#ordQ').textContent === p.qes && $('#ordF3').value === '1' && $('#ordF3').selectedOptions[0].textContent === 'Detectivo',
    'cambiar idioma conserva lo elegido'
  );
  L.clic(A, '#ordRev');
  H.ok(L.texto(A).includes('3 de 4 bien') && L.texto(A).includes('Elegiste Detectivo'), 'dice que elegiste');
  L.clic(A, '#ordIdi');
  H.ok(L.texto(A).includes('Elegiste Detective.'), 'el detalle cambia de idioma');
  O.jugar([p]);
  p.filas.forEach((f, k) => elige(k, f[2]));
  L.clic(A, '#ordRev');
  H.eq(EA.P.duelos['SCS:par-13'].mejor, 100, 'todas bien');
  EA.aj.idioma = 'es';
  O.jugar([o]);
  H.eq($('#ordQ').textContent, o.qes, 'respeta Español primero');
  EA.aj.idioma = 'en';
  O.jugar([o]);
  H.eq($('#ordQ').textContent, o.q, 'e ingles');

  // prioridad y permanencia
  H.ok(
    [1, 2, 3, 4, 5].every(() => {
      const r = O.ronda(5).map(q => q.id);
      return r.length === 5 && r.includes('ord-01') && !r.includes('par-13');
    }),
    'primero la fallada; la acertada espera'
  );
  EA.guardar();
  H.eq(Object.keys(EA.P.duelos).sort(), ['SCS:ord-01', 'SCS:par-13'], 'solo guarda lo respondido');
  EA.setExamen('CLF');
  EA.ui.tab = 'comp';
  EA.ir('examen');
  H.ok(!$('#ordGo'), 'otros examenes: sin tarjeta');
  EA.ui.tab = 'sim';
  EA.ir('examen');
  H.ok(!$('#ordGo'), 'ni en Simulacros');
  H.fin();
})().catch(e => {
  console.log('FALLA excepcion ' + e.stack);
  process.exit(1);
});
