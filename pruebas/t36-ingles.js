// Version en ingles (js/ingles.js, data/en/): cambio en caliente, menus sin español, leccion traducida, voz, ChatGPT y vuelta atras
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-27', 21, 'eng'),
    EA = A.EA,
    W = EA.main().ownerDocument.defaultView,
    D = W.document,
    $ = s => L.$(A, s);
  const pausa = () => new Promise(r => setTimeout(r, 30));
  const espera = async f => {
    for (let i = 0; i < 100 && !f(); i++) await pausa();
    return !!f();
  };
  H.ok(!W.DATA_EN && !L.red.pedidos.some(x => x.includes('data/en/')), 'en español no se baja nada del ingles');
  H.mini(A, H.mods(A)[0], Array(5).fill({ ok: true, conf: 'seguro' }));
  await new Promise(r => setTimeout(r, 1200)); // los XP extra del mini llegan un segundo despues
  const avance = JSON.stringify(EA.P.ex.SCS),
    xp = EA.P.xp;

  EA.ir('perfil');
  const hoyEs = D.querySelector('nav').textContent;
  L.clic(A, '[data-lengua="en"]');
  H.ok(await espera(() => $('[data-lengua="en"].on')), 'el boton de Perfil cambia a English');
  H.ok(D.documentElement.lang === 'en' && EA.Store.get('estudioaws:ajustes').lengua === 'en', 'queda guardado');
  H.ok(JSON.stringify(EA.P.ex.SCS) === avance && EA.P.xp === xp, 'el avance no se toca');
  H.ok(!$('#idioma'), 'sin la tarjeta de idioma de las preguntas');
  await EA.cargarExamen('SCS');
  EA.setExamen('SCS');
  H.eq(EA.modById.iam.nombre, 'IAM and identity', 'nombres de temas');
  H.eq(EA.dom['SCS-1'].nombre, 'Detection', 'nombres de dominios');

  // ninguna pantalla deja español en los menus (lo que aun no se traduce del contenido no cuenta)
  const ESP =
    /[¿¡ñáéíóú]|\b(el|los|las|una|que|para|con|por|del|esta|son|pero|cuando|lecciones|repaso|preguntas|respuesta|hoy|siguiente|ver|tu|tus|sin|bien|cada|ya)\b/i;
  const plano = x => x.replace(/\s+/g, ' ');
  let contenido = '';
  const anota = o => {
    if (typeof o === 'string') contenido += '\n' + plano(o);
    else if (o && typeof o === 'object') Object.values(o).forEach(anota);
  };
  Object.keys(W)
    .filter(k => k.startsWith('DATA_SCS'))
    .forEach(k => anota(W[k]));
  const sobra = new Set();
  const mira = () => {
    const w = D.createTreeWalker(D.body, 5);
    const ve = t => {
      t = plano(t).trim();
      if (ESP.test(t) && !contenido.includes(t.replace(/^(→ |· )/, '').replace(/\.$/, ''))) sobra.add(t.slice(0, 90));
    };
    while (w.nextNode()) {
      const n = w.currentNode,
        e = n.nodeType === 3 ? n.parentElement : n;
      if (e.closest('script,style,textarea,.noen')) continue;
      if (n.nodeType === 3) ve(n.nodeValue);
      else ['title', 'aria-label', 'placeholder'].forEach(a => ve(n.getAttribute(a) || ''));
    }
  };
  for (const s of ['inicio', 'perfil', 'guia', 'frases', 'perfiles']) {
    const p = EA.P.nombre;
    EA.ir(s);
    await pausa();
    mira();
    if (!EA.P) EA.entrar(p);
  }
  EA.setExamen('SCS');
  for (const t of ['rec', 'sim', 'rep', 'comp', 'cheat', 'est']) {
    EA.ui.tab = t;
    EA.ir('examen');
    await pausa();
    mira();
  }
  H.ok($('#en-aviso') || !W.DATA_EN.parcial.SCS, 'avisa si el examen va a medias');
  EA.Lesson.abrir('iam');
  await pausa();
  mira();
  H.ok(L.texto(A).includes('Office building with access control') && !$('#en-aviso'), 'leccion en ingles, sin aviso');
  EA.Lesson.examenDirecto('iam');
  L.clic(A, '#go');
  await pausa();
  H.ok(!$('.esbtn'), 'pregunta sin boton de español');
  mira();
  const q = L.responder(A, false, 'no se');
  await pausa();
  mira();
  H.ok(L.texto(A).includes('Picture this') && !L.texto(A).includes('Imagínalo'), 'explicacion en ingles');
  H.eq([...sobra], [], 'no queda español en los menus');

  const v = { ord: Object.keys(q.op), mapa: {} };
  const tx = EA.Extra.IA.texto(q, v, { sel: [Object.keys(q.op)[0]], razon: 'the policy allows it', ok: false });
  H.ok(!ESP.test(tx.replace(/«[^»]*»/g, '')) && /step by step/i.test(tx), 'el mensaje para ChatGPT sale en ingles');
  // los demas examenes ya traducidos: mismas pantallas, una leccion y una pregunta de cada uno
  for (const id of W.DATA_EN.listos.filter(x => x !== 'SCS')) {
    sobra.clear();
    await EA.cargarExamen(id);
    EA.setExamen(id);
    Object.keys(W)
      .filter(k => k.startsWith('DATA_' + id))
      .forEach(k => anota(W[k]));
    for (const t of ['rec', 'sim', 'rep', 'comp', 'cheat', 'est']) {
      EA.ui.tab = t;
      EA.ir('examen');
      await pausa();
      mira();
    }
    const m = Object.keys(EA.D.lecciones)[0];
    EA.Lesson.abrir(m);
    await pausa();
    mira();
    H.ok(!$('#en-aviso'), id + ': leccion sin aviso de pendiente');
    EA.Lesson.examenDirecto(m);
    L.clic(A, '#go');
    await pausa();
    L.responder(A, false, 'no se');
    await pausa();
    mira();
    H.ok(L.texto(A).includes('Picture this'), id + ': explicacion en ingles');
    H.eq([...sobra], [], id + ': no queda español en los menus');
    // ni un texto en español dentro del contenido
    const malos = [];
    const busca = o => {
      if (typeof o === 'string') {
        if (/[¿¡]|\b(una|que|para|cuando|porque|también|está|más)\b/i.test(o)) malos.push(o.slice(0, 90));
      } else if (o && typeof o === 'object') Object.values(o).forEach(busca);
    };
    busca(
      Object.values(EA.D.lecciones).map(l => [l.titulo, l.objetivo, l.tarjetas.map(x => [x.titulo, x.concepto, x.analogia, x.tecnico])])
    );
    H.eq(malos, [], id + ': lecciones sin español');
  }
  H.ok(
    ['CLF', 'AIF', 'SCS'].every(x => W.DATA_EN.listos.includes(x)),
    'listos en ingles: ' + W.DATA_EN.listos.join(' ')
  );
  const voz = (n, l) => ({ name: n, lang: l, voiceURI: n });
  H.eq(EA.Goat.elegirVoz([voz('Paulina', 'es-MX'), voz('Samantha', 'en-US')]).name, 'Samantha', 'voz inglesa');

  // examen sin traducir: sigue abriendo, con aviso
  const otro = EA.ids.find(id => !W.DATA_EN.listos.includes(id) && !W.DATA_EN.parcial[id]);
  if (otro) {
    await EA.cargarExamen(otro);
    EA.setExamen(otro);
    EA.ui.tab = 'rec';
    EA.ir('examen');
    H.ok($('#en-aviso').textContent.includes('coming soon'), otro + ' avisa que viene pronto');
  }
  await EA.Ingles.poner('es');
  EA.ir('inicio');
  await pausa();
  H.ok(D.documentElement.lang === 'es' && D.querySelector('nav').textContent === hoyEs, 'volver a español deja todo como estaba');
  await EA.cargarExamen('SCS');
  EA.setExamen('SCS');
  H.eq(EA.modById.iam.nombre, 'IAM e identidad', 'nombres otra vez en español');
  H.ok(L.texto(A).includes('Hoy') || L.texto(A).includes('Hola'), 'inicio en español');

  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA excepcion ' + e.stack);
  process.exit(1);
});
