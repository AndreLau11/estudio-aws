// Boton flotante "¿Dudas?"
const L = require('./lib.js'),
  H = require('./h.js');
const esp = () => new Promise(r => setTimeout(r, 30));
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-24', 10);
  const EA = A.EA,
    D = A.w.document,
    $ = s => D.querySelector(s);
  await esp();
  H.ok($('#bDuda') && $('#bDuda').hidden, 'sin perfil no sale');
  L.entrar(A, 'Zutano');
  EA.P.guia = EA.hoy();
  EA.setExamen('SCS');
  EA.ir('inicio');
  await esp();
  H.ok(!$('#bDuda').hidden, 'sale en el inicio');
  const pide = t => {
    $('#bDuda').click();
    if (t != null) {
      $('#duTx').value = t;
      $('#duTx').dispatchEvent(new A.w.Event('input'));
    }
    const a = $('#mDuda .ia'),
      h = a.getAttribute('href');
    const r = h && decodeURIComponent(h.split('?q=')[1] || 'LARGO');
    $('#duX').click();
    return r;
  };
  H.eq(pide(), null, 'inicio: sin duda escrita no se puede enviar');
  let x = pide('que es una particion');
  H.ok(x.includes('MI DUDA: que es una particion') && !x.includes('VIENDO') && !x.includes('Zutano'), 'inicio: solo la duda');
  EA.ir('perfil');
  x = pide('hola');
  H.ok(!x.includes('VIENDO') && !x.includes('Zutano'), 'perfil: nada personal');
  EA.ui.tab = 'est';
  EA.ir('examen');
  H.ok(!pide('hola').includes('VIENDO'), 'estadisticas: solo la duda');
  // tarjeta de leccion
  const mod = EA.D.modulos.find(m => EA.D.lecciones[m.id]).id,
    T = EA.D.lecciones[mod].tarjetas[0],
    ms0 = L.norm;
  EA.Lesson.abrir(mod);
  EA.SRS;
  D.querySelector('#go').click(); // calentamiento
  await esp();
  x = pide('no entiendo');
  H.ok(
    x.includes('No me digas cuál es la correcta') && x.includes('VIENDO') && !x.includes('(correcta)'),
    'pregunta sin responder: pide pista'
  );
  let n = 0;
  while (!D.body.textContent.includes('Tarjeta 1/') && n++ < 60) {
    const o = [...D.querySelectorAll('#app .opt:not([disabled])')];
    const btn = D.querySelector('#app #go');
    if (btn) btn.click();
    else {
      if (o[0]) o[0].click();
      const cf = D.querySelector('#app .cf:not([disabled])');
      if (cf) cf.click();
      const b = [...D.querySelectorAll('#app .btn:not([disabled])')].filter(z => !/Salir|Copiar|Reportar|ChatGPT/.test(z.textContent));
      if (b.length) b[b.length - 1].click();
    }
  }
  const enTarj = D.body.textContent.includes('Tarjeta 1/');
  H.ok(enTarj, 'llega a la tarjeta');
  x = pide();
  H.ok(
    ms0(x).includes(ms0(T.titulo)) &&
      !Object.values(T.tecnico)
        .flat()
        .some(p => ms0(x).includes(ms0(p))),
    'tarjeta: el concepto oculto no viaja'
  );
  $('#ver').click();
  x = pide('y en varias particiones?');
  H.ok(
    Object.values(T.tecnico)
      .flat()
      .every(p => ms0(x).includes(ms0(p))) &&
      x.includes('MI DUDA: y en varias particiones?') &&
      !x.includes('Siguiente') &&
      !x.includes('undefined'),
    'tarjeta: concepto y duda'
  );
  $('#bDuda').click();
  $('[data-dr]').click();
  H.eq($('#duTx').value, 'Explícamelo más fácil', 'dudas rapidas');
  D.dispatchEvent(new A.w.KeyboardEvent('keydown', { key: 'Escape' }));
  H.ok(!$('#mDuda'), 'Escape cierra');
  // todas las tarjetas y preguntas: el enlace cabe
  let larg = 0,
    tot = 0;
  EA.ids.forEach(id => {
    EA.setExamen(id);
    EA.D.modulos.forEach(m =>
      ((EA.D.lecciones[m.id] || {}).tarjetas || []).forEach(t => {
        tot++;
        if (
          EA.Extra.IA.enlace(
            EA.Extra.IA.texto({ tipo: 'duda', tx: t.titulo + t.analogia + t.concepto + t.clave_examen }, null, { duda: 'ñ'.repeat(200) })
          ) === 'https://chatgpt.com/'
        )
          larg++;
      })
    );
  });
  H.eq(larg, 0, 'caben en el enlace las ' + tot + ' tarjetas');
  // otras pestanas
  EA.setExamen('SCS');
  for (const t of ['rec', 'sim', 'rep', 'comp', 'cheat']) {
    EA.ui.tab = t;
    EA.ir('examen');
    await esp();
    H.ok(!$('#bDuda').hidden && pide('x').length > 50, 'pestana ' + t);
  }
  const g = EA.Duelos.grupos()[0];
  EA.Duelos.jugar(
    g.t,
    g.q.map(q => ({ g, q })),
    g.id
  );
  H.ok(pide().includes('No me digas'), 'cual es cual sin responder: pista');
  $('#app .opt').click();
  H.ok(pide().includes('(correcta)'), 'cual es cual respondida');
  // simulacro
  EA.Quiz.iniciar({ titulo: 'S', items: EA.todasQ.slice(0, 3), modo: 'examen', minutos: 5 });
  await esp();
  H.ok(!!EA.bloqueo && $('#bDuda').hidden, 'en simulacro no sale');
  EA.ir('inicio');
  await esp();
  H.ok(!$('#bDuda').hidden, 'al salir del simulacro vuelve');
  H.eq(L.errores(), [], 'sin errores de JavaScript');
  H.fin();
})().catch(e => {
  console.log('FALLA', e);
  process.exit(1);
});
