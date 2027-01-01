// Inicio: "Tu dia" en pasos, un solo opcional que no contradice la cola de la noche, y el resto en secciones cerradas
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-24', 10, 'dia'),
    EA = A.EA,
    $ = s => L.$(A, s),
    $$ = s => L.$$(A, s),
    P = EA.P;
  const ini = () => EA.ir('inicio');
  const pasos = () => $$('#dia li').map(x => x.dataset.k + ':' + (x.className || '-'));
  ini();
  H.ok(!$('#dia') && $('#masex'), 'perfil nuevo: primero elige examen');
  P.ultimoExamen = 'SCS';
  ini();
  H.eq(pasos(), ['repaso:ok', 'leccion:ahora arriba', 'noche:-'], 'jueves: tres pasos; la leccion es el boton grande y no se repite');
  H.ok(!$('#dia li button') && $('#diaFecha'), 'los pasos no son botones; sin fecha ofrece ponerla');
  H.ok($$('details.sec').length === 3 && $$('details.sec').every(d => !d.open), 'lo demas en secciones cerradas');
  H.ok(!$('[data-idioma]') && !$('#frPrac') && !$('#bDomingo'), 'idioma e ingles no salen en el inicio; jueves sin tarjeta de domingo');
  L.clic(A, '#diaFecha');
  H.ok($('[data-sec="rutina"]').open && !$('#plForm').hidden, 'poner fecha abre el formulario');
  EA.Extra.Plan.guardar('SCS', '2027-02-01');

  // leccion hecha, 4 repasos sueltos y 34 en la cola
  const qs = EA.todasQ.filter(q => !q.fuera);
  const it = prox => ({
    vistas: 1,
    aciertos: 0,
    nivel: 0,
    prox,
    ultimo: 'fail',
    tipo_error: 'lectura',
    razon: '',
    elegida: '',
    fecha: '2026-12-23',
    conf: null
  });
  qs.slice(0, 4).forEach(q => {
    P.items[q.id] = it('2026-12-24');
  });
  P.rut.repaso = P.rut.leccion = '2026-12-24';
  const m = H.mods(A)[0];
  Object.assign(EA.msDe(m), { estado: 'dominado', dominado: '2026-12-24', mejor: 100, intentos: 1 });
  const F = P.ex.SCS.falladas;
  qs.slice(10, 44).forEach(q => {
    P.items[q.id] = it('2026-12-30');
    F[q.id] = { noc: '2026-12-24', sem: '2026-12-24', fallos: 1, falloSemana: '2026-12-24' };
  });
  ini();
  const cola = EA.Cola.cuenta('noc', 'SCS');
  H.ok(cola.p + cola.r > 30, 'cola llena: ' + (cola.p + cola.r));
  H.eq(pasos(), ['repaso:ok', 'leccion:ok', 'noche:ahora'], 'dos de tres listos');
  H.ok(
    /2 de 3 listo/.test($('#dia').textContent) && /Desde las 19:00 · 15 repasos/.test($('#dia').textContent),
    'dice cuando y cuanto: ' + $('#dia').textContent
  );
  H.ok(
    /cerrar la app. Vuelve a las 19:00/.test($('.seguir-caja').textContent) &&
      /terminar tu repaso.*4 preguntas/.test($('#bSeguir').textContent),
    'opcional 1: terminar el repaso'
  );
  H.ok(/hasta 15 por noche/.test($('#rut-pend').textContent) && !/vacíalas/.test(L.texto(A)), 'el aviso ya no pide vaciar la cola');
  qs.slice(0, 4).forEach(q => {
    P.items[q.id].prox = '2026-12-30';
  });
  ini();
  H.ok(/puntos débiles/.test($('#bSeguir').textContent), 'opcional 2: puntos debiles');
  P.rut.flojos = '2026-12-24';
  ini();
  H.ok(!/lección/.test($('#bSeguir').textContent), 'con la cola llena no ofrece otra leccion: ' + $('#bSeguir').textContent);
  Object.keys(F).forEach(k => delete F[k]);
  ini();
  H.ok(/otra lección/.test($('#bSeguir').textContent), 'con la cola corta si la ofrece');
  // noche y domingo
  H.dia(A, '2026-12-24', 20);
  ini();
  H.ok(!/Desde las/.test($('#dia').textContent), 'de noche ya no dice la hora');
  P.rut.noche = '2026-12-24';
  ini();
  H.ok(
    /3 de 3 listo/.test($('#dia').textContent) && /Mañana seguimos/.test($('.seguir-caja').textContent),
    'todo hecho: manda a descansar'
  );
  H.dia(A, '2026-12-27', 10);
  ini();
  H.ok(pasos().length === 4 && pasos()[3].startsWith('semanal'), 'domingo: se suma el semanal');
  $('[data-sec="buscar"]').open = true;
  await new Promise(r => A.w.setTimeout(r, 20));
  ini();
  H.ok($('[data-sec="buscar"]').open, 'recuerda la seccion abierta');
  F[qs[10].id] = { noc: '2026-12-30', sem: '2026-12-24', fallos: 1, falloSemana: '2026-12-24' };
  ini();
  H.ok($('#bDomingo') && $('#diaSem'), 'domingo: entrada al semanal arriba y en Tu dia');
  L.clic(A, '#bDomingo');
  H.ok(/Repaso semanal/.test($('#qc').textContent), 'la tarjeta abre el repaso semanal');
  EA.ir('perfil');
  H.ok($('[data-idioma]') && $('#frPrac') && $('#frVer'), 'idioma e ingles del examen en Perfil');
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA', e.stack);
  process.exit(1);
});
