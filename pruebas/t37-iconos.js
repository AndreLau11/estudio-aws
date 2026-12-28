// Iconos de linea (js/iconos.js): botones, pestañas y titulos sin emoji; lo que debe conservarlo, lo conserva
const H = require('./h.js'),
  L = H.L;
const pausa = () => new Promise(r => setTimeout(r, 20));
(async () => {
  const A = await H.arranca('2026-12-24', 10, 'ico'),
    EA = A.EA,
    D = A.doc,
    $ = s => L.$(A, s);
  const EMO = /^\s*\p{Extended_Pictographic}/u;
  await pausa();
  H.ok(L.$$(A, '#barra .ic').length === 4 && !EMO.test($('#barra').textContent), 'barra de abajo con iconos y sin emojis');
  for (const t of ['rec', 'sim', 'rep', 'comp', 'cheat', 'est']) {
    EA.ui.tab = t;
    EA.ir('examen');
    await pausa();
    H.eq(
      L.$$(A, 'button.btn,.tab,summary,h2,h3')
        .filter(b => !b.closest('.cf,.noic') && EMO.test(b.textContent))
        .map(b => b.textContent.trim().slice(0, 40)),
      [],
      t + ': botones, pestañas y titulos sin emoji'
    );
  }
  const b = D.createElement('button');
  b.className = 'btn';
  b.textContent = '⏸ Pausa';
  EA.main().appendChild(b);
  await pausa();
  H.ok(b.querySelector('.ic') && b.textContent === 'Pausa', 'boton nuevo: icono y texto limpio');
  b.textContent = '▶ Seguir';
  await pausa();
  H.ok(b.querySelectorAll('.ic').length === 1 && b.textContent === 'Seguir', 'si cambia el texto, cambia el icono');
  EA.ir('perfil');
  await pausa();
  H.ok($('h2').textContent.includes(EA.P.emoji), 'el emoji del perfil se queda');
  EA.ir('perfiles');
  await pausa();
  H.ok(
    L.$$(A, '#emojis button').every(x => EMO.test(x.textContent)),
    'elegir emoji sigue con emojis'
  );
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA excepcion ' + e.stack);
  process.exit(1);
});
