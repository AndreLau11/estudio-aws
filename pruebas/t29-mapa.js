// Mapa ilustrado de Security: dibujo propio por tema, estados, calles por zona, y los 12 examenes con su ambiente
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-24', 10, 'mapa'),
    EA = A.EA,
    $ = s => L.$(A, s),
    $$ = s => L.$$(A, s);
  const ver = id => {
    EA.setExamen(id);
    EA.ui.tab = 'rec';
    EA.ui.mapa = true;
    EA.ir('examen');
  };
  const ms = EA.EX.SCS.D.modulos.filter(m => m.tiene_leccion),
    n = ms.length;
  H.ok(
    ms.every(m => typeof EA.Mapa.EDIF[m.id] === 'function'),
    'los ' + n + ' temas de Security tienen su edificio'
  );
  H.eq(new Set(ms.map(m => EA.Mapa.EDIF[m.id]())).size, n, 'todos los dibujos son distintos');
  H.ok(
    ms.every(m => !/NaN|undefined/.test(EA.Mapa.EDIF[m.id]())),
    'dibujos sin valores rotos'
  );
  ver('SCS');
  const antes = JSON.stringify(EA.P);
  H.eq($$('.ed:not(.adorno)').length, n, 'salen todos los edificios');
  H.eq($$('.calle').length, EA.D.examen.dominios.length, 'una calle por zona del examen');
  H.ok(
    $('#edActual').dataset.m === ms[0].id && /Vas aquí/.test($('#edActual').textContent) && $$('.ed.on').length === 0,
    'vacio: solo marca donde vas'
  );
  H.ok(
    $$('.ed.oculto').every(
      x =>
        x.tagName === 'DIV' &&
        !x.dataset.m &&
        x.querySelector('.ed-n').textContent === '?' &&
        x.getAttribute('aria-label') === 'Edificio por descubrir' &&
        x.querySelector('svg').getAttribute('aria-hidden') === 'true'
    ),
    'lo no descubierto no dice su nombre ni se toca'
  );
  ms.slice(0, 6).forEach(m => Object.assign(EA.msDe(m.id), { estado: 'dominado', dominado: '2026-12-20', mejor: 100, intentos: 1 }));
  ver('SCS');
  H.ok(
    $$('.ed.on').length === 6 && $('#edActual').dataset.m === ms[6].id && /6 de 23 edificios encendidos/.test($('.mapa-n').textContent),
    'con 6 ganados: 6 encendidos y el siguiente es donde vas'
  );
  H.ok(/Detección/.test(L.texto(A)) && /analítica/.test($('#edActual').textContent), 'nombres con tilde');
  H.ok($$('.calle.lista').length === 2 && /2 de 2 · vale 20 %/.test(L.texto(A)), 'las zonas completas se marcan');
  L.clic(A, '#edActual');
  H.ok($('.modal-bg #mGo'), 'tocar un edificio abre su ficha');
  $('#mC').click();
  L.clic(A, '#mapaIr');
  H.ok(A.doc.activeElement.id === 'edActual', 'Llevame a donde voy enfoca el edificio');
  L.clic(A, '#bVolverMapa');
  H.ok($('.tramos') && !$('.mapa'), 'Volver regresa al recorrido');
  ms.forEach(m => Object.assign(EA.msDe(m.id), { estado: 'dominado', dominado: '2026-12-20', mejor: 100, intentos: 1 }));
  ver('SCS');
  H.ok($$('.ed.on').length === n && !$('#edActual') && !$('#mapaIr'), 'todo ganado: todo encendido');
  const clases = new Set(),
    titulos = new Set();
  EA.ids.forEach(id => {
    ver(id);
    const t = EA.D.modulos.filter(m => m.tiene_leccion),
      z = new Set(t.map(m => EA.D.lecciones[m.id].dominios[0]));
    H.eq(
      t.filter(m => !EA.Mapa.EDIF[m.id]).map(m => m.id),
      [],
      id + ': cada tema tiene su dibujo'
    );
    H.eq(new Set(t.map(m => EA.Mapa.EDIF[m.id]())).size, t.length, id + ': dibujos distintos');
    H.ok(!/NaN|undefined|null/.test($('.mapa').innerHTML), id + ': sin valores rotos');
    H.eq(
      [$$('.ed:not(.adorno)').length, $$('.calle').length],
      [t.length, z.size],
      id + ': todos los edificios y una calle por zona con temas'
    );
    H.ok($('.mapa-astro svg') && $('.mapa-n').textContent.includes('de ' + t.length), id + ': cabecera propia');
    clases.add($('.mapa').className);
    titulos.add($('.mapa h2').textContent);
    if (id !== 'SCS') {
      L.clic(A, '#edActual');
      H.ok($('.modal-bg #mGo'), id + ': el edificio abre su ficha');
      $('#mC').click();
    }
    L.clic(A, '#bVolverMapa');
    H.ok($('.tramos'), id + ': vuelve al recorrido');
  });
  H.eq([clases.size, titulos.size], [EA.ids.length, EA.ids.length], 'un ambiente distinto por examen');
  H.ok(antes.length > 0 && !/mapa/i.test(Object.keys(EA.P).join()), 'el mapa no agrega nada al avance');
  H.eq(EA.VozTexto.tildes('Deteccion y politicas de IAM, si'), 'Detección y políticas de IAM, si', 'tildes en pantalla');
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA', e.stack);
  process.exit(1);
});
