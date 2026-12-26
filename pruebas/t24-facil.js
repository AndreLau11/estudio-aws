// UX facil: boton Seguir (orden de prioridad), tarjeta "Tu examen", barra de abajo, menu de la cabecera, botones fijos y enganches de goat
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-23', 10, 'ux'),
    EA = A.EA,
    $ = s => L.$(A, s),
    $$ = s => L.$$(A, s);
  const esp = () => new Promise(r => A.w.setTimeout(r, 15));
  const ini = async () => {
    EA.ir('inicio');
    await esp();
  };
  const seg = () => [$('#bSeguir').dataset.k, $('#bSeguir').textContent];
  const llamadas = [];
  EA.Goat = {
    inicio: el => llamadas.push(['inicio', el && el.id]),
    voz: (el, S, tj) => llamadas.push(['voz', el && el.id, S.id, !!tj]),
    celebra: (S, res) => llamadas.push(['celebra', S.id, res.pct])
  };

  // perfil nuevo
  await ini();
  H.ok(
    seg()[0] === 'elegir' && $('#masex').open && /¿Qué examen quieres estudiar/.test($('#masex summary').textContent) && !$('.miex'),
    'perfil nuevo: pide elegir y la lista sale abierta'
  );
  H.eq($$('#masex .exb').length, EA.ids.length, 'perfil nuevo: estan todos los examenes');
  H.ok(
    $('#goat-inicio').closest('details.sec') && llamadas.some(x => x[0] === 'inicio' && x[1] === 'goat-inicio'),
    'enganche goat en el inicio, en su seccion cerrada'
  );
  L.clic(A, '#ex-SCS');
  H.eq(EA.P.ultimoExamen, 'SCS', 'al elegir queda como su examen');
  await ini();
  H.ok($('.miex') && $('.miex').dataset.ex === 'SCS' && $('#masex').open, 'ya con examen: tarjeta propia y lista abierta');
  H.eq($$('#masex .exb').length, EA.ids.length - 1, 'los otros en "Ver mas examenes"');
  H.ok(/0 de \d+ temas conquistados/.test($('.miex').textContent), 'avance de temas');
  EA.Extra.Plan.guardar('SCS', '2027-02-01');
  await ini();
  H.ok(/Faltan 40 días/.test($('.miex').textContent), 'dias que faltan en su tarjeta');
  EA.P.plan = null;

  // 1) repaso de hoy
  EA.todasQ.slice(0, 8).forEach(q => {
    EA.P.items[q.id] = {
      vistas: 1,
      aciertos: 0,
      nivel: 0,
      prox: '2026-12-22',
      ultimo: 'fail',
      tipo_error: null,
      razon: '',
      elegida: '',
      fecha: '2026-12-21',
      conf: null
    };
  });
  await ini();
  H.ok(seg()[0] === 'repaso' && /repaso de hoy.*8 preguntas · ~6 min/.test(seg()[1]), 'primero el repaso: ' + seg()[1]);
  L.clic(A, '#bSeguir');
  await esp();
  H.ok($('#qc') && /Repaso de hoy 1\/8/.test(L.texto(A)), 'el boton abre el repaso');
  H.ok(
    $('#barra').hidden && !$('#hud').hidden && A.doc.documentElement.classList.contains('en-accion'),
    'respondiendo: sin barra, con cabecera'
  );
  H.ok(
    $('#cfs').classList.contains('acciones') && $$('#cfs .cf').length === 3 && !$('#cfs').hidden,
    'Seguro / Dudo / No se en la fila fija'
  );
  L.responder(A, true, 'seguro');
  H.ok($('#cfs').hidden && $('#next').closest('.acciones'), 'tras responder, Siguiente ocupa su lugar');

  // 2) leccion a medias
  EA.P.rut.repaso = '2026-12-23';
  const m = H.mods(A),
    id = m[0];
  Object.assign(EA.msDe(id), { calHecho: true, paso: 'tarj', max: 1, pos: 0 });
  await ini();
  H.ok(seg()[0] === 'medias' && /tu lección.*Tarjetas 1\/\d+ · ~\d+ min/.test(seg()[1]), 'leccion a medias: ' + seg()[1]);
  L.clic(A, '#bSeguir');
  await esp();
  H.ok(
    $('#ver') && $('#ver').closest('.acciones') && $('#goat-voz').closest('.acciones') && $('#barra').hidden,
    'abre directo la tarjeta, con su fila fija'
  );
  H.ok(
    llamadas.some(x => x[0] === 'voz' && x[1] === 'goat-voz' && x[2] === id && x[3]),
    'enganche goat en la tarjeta'
  );
  // 3) siguiente leccion
  EA.P.mods[id] = undefined;
  await ini();
  H.ok(seg()[0] === 'leccion' && /lección nueva.*~18 min/.test(seg()[1]), 'siguiente leccion: ' + seg()[1]);
  L.clic(A, '#bSeguir');
  await esp();
  H.ok($('#go') && $('#barra').hidden === false, 'abre la portada de la leccion');
  // mini examen aprobado: celebra
  H.mini(
    A,
    id,
    [1, 2, 3, 4, 5].map(() => ({ ok: true, conf: 'seguro' }))
  );
  H.ok(
    llamadas.some(x => x[0] === 'celebra' && x[1] === id && x[2] === 100),
    'enganche goat al dominar'
  );
  // ya hizo la leccion del dia, de dia: felicita y ofrece algo opcional
  EA.P.rut.leccion = '2026-12-23';
  await ini();
  H.ok(
    seg()[0] === 'listo' && /¡Listo por ahora!/.test($('.seg-fel').textContent) && /19:00/.test($('.seguir-caja').textContent),
    'de dia, todo hecho: avisa del nocturno y ofrece opcional (' + seg()[1] + ')'
  );
  // una segunda leccion a medias cuyo mini ya intento hoy no tapa lo demas
  Object.assign(EA.msDe(m[1]), { calHecho: true, paso: 'mini', max: 3, intentos: 1 });
  await ini();
  H.ok(seg()[0] === 'listo', 'mini ya intentado y leccion del dia hecha: no insiste');
  EA.P.mods[m[1]] = undefined;
  // 4) nocturno desde las 19:00
  H.dia(A, '2026-12-23', 20);
  EA.P.rut.repaso = '2026-12-23';
  await ini();
  H.ok(seg()[0] === 'noche' && /repaso nocturno.*\d+ (preguntas?|reglas?).* · ~\d+ min/.test(seg()[1]), 'de noche: ' + seg()[1]);
  L.clic(A, '#bSeguir');
  await esp();
  H.ok(/Repaso nocturno 1\//.test(L.texto(A)) && $('#ver').closest('.acciones'), 'abre el repaso nocturno');
  // 5) domingo
  H.dia(A, '2026-12-27', 10);
  EA.P.rut.repaso = '2026-12-27';
  EA.P.rut.leccion = '2026-12-27';
  await ini();
  H.ok(seg()[0] === 'semanal' && /repaso semanal/.test(seg()[1]), 'domingo: ' + seg()[1]);
  EA.P.rut.semanal = EA.lunesDe('2026-12-27');
  await ini();
  H.ok(seg()[0] === 'listo' && /Opcional/.test(seg()[1]), 'domingo todo hecho: opcional');

  // barra de abajo
  const act = () => {
    const b = $('#barra [aria-current="page"]');
    return b ? b.dataset.nav : '';
  };
  H.ok(!$('#barra').hidden && $$('#barra button').length === 4 && act() === 'hoy', 'barra con 4 botones, activo Hoy');
  L.clic(A, '[data-nav="rec"]');
  await esp();
  H.ok(act() === 'rec' && $('.tab.on').dataset.tab === 'rec' && EA.exId === 'SCS', 'Recorrido de su examen');
  L.clic(A, '[data-nav="rep"]');
  await esp();
  H.ok(act() === 'rep' && $('.tab.on').dataset.tab === 'rep', 'Repasar');
  L.clic(A, '[data-nav="perfil"]');
  await esp();
  H.ok(act() === 'perfil' && $('#reportes'), 'Perfil');
  L.clic(A, '[data-nav="hoy"]');
  await esp();
  H.ok(act() === 'hoy' && $('#bSeguir'), 'Hoy');
  EA.Quiz.iniciar({ titulo: 'S', items: EA.todasQ.slice(0, 3), modo: 'examen', minutos: 5 });
  await esp();
  H.ok($('#barra').hidden && !!EA.bloqueo && $('#bNext').closest('.acciones'), 'simulacro: sin barra, Anterior/Siguiente en la fila fija');
  let preguntas = 0;
  EA.confirmar = () => {
    preguntas++;
    return Promise.resolve(false);
  };
  $('#bHome').click();
  await esp();
  H.ok(preguntas === 1 && $('#timer'), 'simulacro: el boton Inicio pide confirmar (bloqueo)');
  EA.confirmar = () => Promise.resolve(true);
  $('#bHome').click();
  await esp();
  H.ok($('#bSeguir') && !$('#barra').hidden, 'al salir vuelve la barra');

  // cabecera: menu con sonido, guia y perfil
  H.ok(
    ['mute', 'bGuia', 'bPerfil', 'bHome'].every(i => A.doc.getElementById(i).parentNode.id === 'hud'),
    'se conservan los ids en la cabecera'
  );
  $('#bMas').click();
  H.ok($('#hud').classList.contains('menu') && $('#bMas').getAttribute('aria-expanded') === 'true', 'menu abre');
  const antes = EA.aj.mute;
  $('#mute').click();
  H.ok(EA.aj.mute !== antes && $('#hud').classList.contains('menu') && $('#mute').getAttribute('aria-label'), 'sonido desde el menu');
  $('#mute').click();
  $('#bGuia').click();
  await esp();
  H.ok(!$('#hud').classList.contains('menu') && /Cómo estudiar/.test(L.texto(A)), 'guia desde el menu y se cierra');
  EA.ir('perfiles');
  await esp();
  H.ok($('#barra').hidden, 'en la pantalla de perfiles no hay barra');
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA', e.stack);
  process.exit(1);
});
