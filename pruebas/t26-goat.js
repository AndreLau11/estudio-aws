// goat: "¿Estoy listo?" (cuentas a mano), sesion de 5 minutos, modo escuchar (speechSynthesis simulado y sin el) y celebracion una sola vez
const L = require('./lib.js'),
  H = require('./h.js');
const HOY = '2026-12-24';
const tick = () => new Promise(r => setTimeout(r, 20));
const nuevo = async (nombre, antes) => {
  const A = await L.boot(antes ? { antes } : undefined);
  L.dia(A, HOY, 10);
  L.entrar(A, nombre);
  return A;
};
const item = o =>
  Object.assign(
    {
      vistas: 1,
      aciertos: 1,
      nivel: 0,
      prox: '2026-12-30',
      ultimo: 'ok',
      tipo_error: null,
      razon: '',
      fecha: '2026-12-20',
      conf: null,
      rep: false
    },
    o
  );
const tema = (A, id, o) => Object.assign(A.EA.msDe(id), o);
const delDom = (A, d) => A.EA.todasQ.filter(q => !q.fuera && q.dominio === d);
const pone = (A, d, n, o, desde) =>
  delDom(A, d)
    .slice(desde || 0, (desde || 0) + n)
    .forEach(q => {
      A.EA.P.items[q.id] = item(o);
    });
const dom = (r, id) => r.dominios.find(d => d.id === id);

function voz(voces) {
  return w => {
    w.SpeechSynthesisUtterance = class {
      constructor(t) {
        this.text = t;
      }
    };
    w.speechSynthesis = {
      voces,
      dichos: [],
      cortes: 0,
      oyentes: [],
      getVoices() {
        return this.voces;
      },
      speak(u) {
        this.dichos.push(u);
      },
      cancel() {
        this.cortes++;
      },
      addEventListener(e, f) {
        this.oyentes.push(f);
      }
    };
  };
}
const VOCES = [
  { name: 'en', lang: 'en-US' },
  { name: 'es', lang: 'es-ES' },
  { name: 'us', lang: 'es_US' },
  { name: 'mx', lang: 'es-MX' }
];
const tarjeta = (A, mod, pos) => {
  A.EA.Lesson.abrir(mod);
  tema(A, mod, { calHecho: true, paso: 'tarj', max: 1, pos: pos || 0, leidas: {} });
  A.EA.Lesson.abrir(mod);
  L.clic(A, '#go');
};

(async () => {
  // ---------- ¿Estoy listo? ----------
  let A = await nuevo('vacio');
  let EA = A.EA,
    $ = s => L.$(A, s);
  let r = EA.Goat.listo('SCS');
  H.eq([r.pct, r.conDatos, r.total, r.pesoConDatos], [null, 0, 6, 0], 'vacio: sin numero general');
  H.ok(
    r.dominios.every(d => d.pct === null && d.vistas === 0),
    'vacio: ningun dominio lleva numero'
  );
  H.eq(r.recomendacion.id, EA.disponibles[0].id, 'vacio: recomienda el primer tema');
  EA.ir('inicio');
  H.ok($('#goat-card') && $('#goat-inicio').closest('details.sec'), 'la tarjeta va en su seccion cerrada');
  H.ok(
    /Aún no hay datos suficientes/.test($('#goat-card').textContent) && !$('.goat-num'),
    'vacio: dice que no hay datos, sin numero inventado'
  );
  H.eq(L.$$(A, '.goat-dom').length, 6, 'una barra por dominio');
  $('#goatTema').click();
  H.ok(L.texto(A).includes(EA.D.lecciones[r.recomendacion.id].titulo) && $('#go'), 'el boton abre el tema recomendado');

  // a medias: iam conquistado con 80; en SCS-4 8 acertadas (nivel 0) y 2 falladas
  A = await nuevo('medias');
  EA = A.EA;
  $ = s => L.$(A, s);
  tema(A, 'iam', { estado: 'dominado', mejor: 80, intentos: 1, dominado: HOY });
  pone(A, 'SCS-4', 8, {});
  pone(A, 'SCS-4', 2, { ultimo: 'fail' }, 8);
  r = EA.Goat.listo('SCS');
  let d = dom(r, 'SCS-4');
  H.eq(
    [d.temas, d.temasDom, d.notaTemas, d.notaPreg, d.aciertos, d.pct],
    [7, 1, 11, 64, 80, 38],
    'a medias: temas 80/7=11, preguntas 640/10=64, dominio (11+64)/2=38'
  );
  H.eq(
    d.aciertos,
    EA.conExamen('SCS', () => EA.pct(EA.statsDominios()['SCS-4'].ok, EA.statsDominios()['SCS-4'].vistos)),
    'aciertos = los de Estadisticas'
  );
  H.eq([r.pct, r.pesoConDatos], [null, 20], 'un solo dominio (20 %) no alcanza para el general');
  pone(A, 'SCS-1', 7, {});
  H.eq(dom(EA.Goat.listo('SCS'), 'SCS-1').pct, null, '7 preguntas: todavia sin numero');
  pone(A, 'SCS-1', 8, {});
  pone(A, 'SCS-3', 8, {});
  r = EA.Goat.listo('SCS');
  const esp = Math.round((20 * 38 + 16 * dom(r, 'SCS-1').pct + 18 * dom(r, 'SCS-3').pct) / 54);
  H.eq([r.pct, r.pesoConDatos], [esp, 54], 'con 54 % del examen: general ponderado');

  // tema conquistado flojo -> se recomienda repasarlo
  pone(A, 'SCS-4', 0, {});
  EA.todasQ
    .filter(q => q.mods.includes('iam'))
    .slice(0, 12)
    .forEach(q => {
      EA.P.items[q.id] = item({ ultimo: 'fail' });
    });
  r = EA.Goat.listo('SCS');
  H.ok(r.recomendacion.id === 'iam' && /conquistaste/.test(r.recomendacion.motivo), 'tema conquistado con pocos aciertos: repasarlo');

  // avanzado: todo conquistado con 80; calculado a mano
  A = await nuevo('avanzado');
  EA = A.EA;
  $ = s => L.$(A, s);
  EA.disponibles.forEach(m => tema(A, m.id, { estado: 'dominado', mejor: 80, intentos: 1, dominado: '2026-12-01' }));
  pone(A, 'SCS-1', 10, { nivel: 2 });
  pone(A, 'SCS-2', 8, { nivel: 4 });
  pone(A, 'SCS-3', 5, {});
  pone(A, 'SCS-3', 5, { ultimo: 'fail' }, 5);
  pone(A, 'SCS-4', 10, { nivel: 4 });
  EA.P.sim['dom:SCS-4'] = { mejor: 70, aprobado: true, intentos: 1, fecha: HOY };
  pone(A, 'SCS-5', 9, {});
  pone(A, 'SCS-6', 7, { nivel: 4 });
  r = EA.Goat.listo('SCS');
  H.eq(
    r.dominios.map(x => x.pct),
    [85, 90, 60, 83, 80, null],
    'avanzado: porcentaje por dominio'
  );
  H.eq([r.pct, r.conDatos, r.pesoConDatos], [79, 5, 86], 'avanzado: general 6800/86 = 79');
  EA.ir('inicio');
  H.eq($('.goat-num').textContent, '79 %', 'pinta el general');
  H.ok(
    /Estimación de la app/.test($('#goat-card').textContent) &&
      /Cuenta 5 de 6 dominios/.test($('#goat-card').textContent) &&
      $('.goat-como'),
    'dice que es estimacion, cuantos dominios cuenta y como se calcula'
  );

  // ---------- sesion de 5 minutos ----------
  A = await nuevo('cinco');
  EA = A.EA;
  $ = s => L.$(A, s);
  H.eq(EA.Goat.elegir('SCS'), [], 'sin temas vistos no hay preguntas');
  EA.ir('inicio');
  L.clic(A, '#goat5');
  H.ok($('#goat-pocas') && /hay 0/.test(L.texto(A)) && $('#goatLec'), 'pocas: lo dice y ofrece la leccion');
  L.clic(A, '#goatLec');
  H.ok($('#go') && /Empezar la lecci[oó]n/.test(L.texto(A)), 'abre la siguiente leccion');
  tema(A, 'iam', { estado: 'dominado', mejor: 80, intentos: 1, dominado: '2026-12-01' });
  tema(A, 's3', { calHecho: true });
  const visto = m => ['iam', 's3'].includes(m);
  const solo = EA.todasQ.filter(q => !q.fuera && q.n === 1 && q.mods.every(visto));
  const [fa, du, ve, lejos] = solo;
  const ajena = EA.todasQ.find(q => !q.mods.some(visto)),
    med = EA.medQ.find(q => q.mods.some(visto));
  EA.P.items[fa.id] = item({ ultimo: 'fail', fecha: '2026-12-23', prox: HOY });
  EA.P.items[du.id] = item({ conf: 'dudo', nivel: 1, fecha: '2026-12-22', prox: '2026-12-27' });
  EA.P.items[ve.id] = item({ prox: '2026-12-21' });
  EA.P.items[lejos.id] = item({ fecha: '2026-12-23' });
  EA.P.items[ajena.id] = item({ ultimo: 'fail', prox: HOY });
  EA.P.items[med.id] = item({ ultimo: 'fail', prox: HOY, rep: true });
  let sel = EA.Goat.elegir('SCS');
  H.eq(
    sel.slice(0, 3).map(q => q.id),
    [fa.id, du.id, ve.id],
    'orden: falladas y dudadas, luego vencidas'
  );
  H.eq(sel.length, 5, 'son 5');
  H.ok(
    sel.every(q => !q.med && !q.fuera && q.tipo === 'q' && q.mods.some(visto)),
    'sin medicion en frio ni temas no vistos'
  );
  H.ok(
    sel.slice(3).every(q => q.mods.every(visto) && !EA.P.items[q.id]),
    'completa con preguntas nuevas de temas vistos'
  );
  H.ok(
    sel.slice(3).every(q => q.origen !== 'leccion' || q.mods[0] === 'iam'),
    'no destapa el mini examen que aun no hiciste'
  );
  const flojos = EA.Goat.listo('SCS')
    .dominios.slice()
    .sort((a, b) => a.crudo - b.crudo || b.peso - a.peso)
    .map(x => x.id)
    .filter(id => EA.todasQ.some(q => q.dominio === id && q.mods.every(visto)));
  H.eq(sel[3].dominio, flojos[0], 'las nuevas salen del dominio mas flojo');
  const antes = JSON.stringify([EA.P.items[du.id].prox, EA.P.items[du.id].nivel]),
    resp = EA.P.total.resp;
  EA.ir('inicio');
  L.clic(A, '#goat5');
  H.ok(/5 minutos 1\/5/.test(L.texto(A)), 'arranca la sesion');
  const ids = [];
  for (let i = 0; i < 5; i++) {
    ids.push(L.responder(A, true, 'seguro').id);
    L.siguiente(A);
  }
  H.ok(
    [fa, du, ve].every(q => ids.includes(q.id)),
    'respondio las prioritarias'
  );
  H.eq(EA.P.total.resp, resp + 5, 'cuentan como cualquier respuesta');
  H.eq(JSON.stringify([EA.P.items[du.id].prox, EA.P.items[du.id].nivel]), antes, 'la que no vencia no adelanta su fecha');
  H.eq([EA.P.items[ve.id].nivel, EA.P.items[ve.id].prox], [1, '2026-12-29'], 'la vencida avanza (5 dias: nunca fallada y seguro)');
  H.ok($('#goatOtra') && /Sesión lista: 5\/5/.test(L.texto(A)), 'resultado propio');

  // ---------- modo escuchar ----------
  A = await nuevo('oye', voz(VOCES));
  EA = A.EA;
  $ = s => L.$(A, s);
  const sy = A.w.speechSynthesis,
    ult = () => sy.dichos[sy.dichos.length - 1];
  const hastaFin = () => {
    let n = 0;
    const t = $('#app h2') && $('#app h2').textContent;
    while (EA.Goat.Voz.estado === 'hablando' && n++ < 80) {
      ult().onend();
      if (($('#app h2') && $('#app h2').textContent) !== t) break;
    }
  };
  const L1 = EA.D.lecciones.iam,
    dicho = f => EA.VozTexto.leer([f], true)[0].t;
  EA.Goat.PAUSA = 0;
  tarjeta(A, 'iam');
  H.ok($('#vozBtn') && $('#vozBtn').closest('.row').querySelector('#sig'), 'boton Escuchar en la fila de botones');
  const xp = EA.P.xp;
  L.clic(A, '#vozBtn');
  H.eq([ult().voice.name, ult().lang, ult().rate], ['mx', 'es-MX', 0.9], 'prefiere es-MX, a 0.9');
  H.eq(EA.Goat.elegirVoz([VOCES[0], VOCES[1], VOCES[2]]).name, 'us', 'si no hay es-MX, es-US');
  H.ok(EA.P.mods.iam.leidas[L1.tarjetas[0].id] === 1 && EA.P.xp === xp + 2 && !$('#sig').hidden, 'escuchar cuenta la tarjeta como vista');
  H.ok(ult().text === dicho(EA.Goat.guion(L1.tarjetas[0])[0]), 'empieza por el titulo');
  const todo = L1.tarjetas.map(t => EA.Goat.guion(t));
  const junto = todo[0].join(' | ');
  H.ok(
    /En la ciudad\./.test(junto) && /Va sí o sí/.test(junto) && /Detalle\./.test(junto) && /Señal de examen\./.test(junto),
    'lee titulo, analogia, tecnico y senal'
  );
  H.ok(
    todo.flat().every(f => f.length <= 161 && !/[\u2190-\u21FF]|\p{Extended_Pictographic}/u.test(f)),
    'frases cortas, sin flechas ni emojis'
  );
  H.eq(EA.Goat.limpiarTexto('AWS → seguridad DE la nube 🔒 «ya».'), 'AWS, seguridad DE la nube ya.', 'la flecha se lee como pausa');
  const u1 = ult();
  u1.onend();
  const u2 = ult();
  H.ok(u2 !== u1 && $('#vozBtn').textContent.includes('Pausa'), 'encadena las frases');
  const cortes = sy.cortes;
  L.clic(A, '#vozBtn');
  H.ok(sy.cortes === cortes + 1 && $('#vozBtn').textContent.includes('Seguir'), 'pausa');
  const n = sy.dichos.length;
  u2.onend();
  H.eq(sy.dichos.length, n, 'el fin de la frase cortada no avanza');
  L.clic(A, '#vozBtn');
  H.eq(ult().text, u2.text, 'seguir retoma la misma frase');
  L.clic(A, '#vozCual');
  H.eq(
    [L.$$(A, '#vozPanel [name=vozSel]').length, EA.Goat.Voz.estado],
    [3, 'pausa'],
    'el panel lista solo las voces en espanol y pausa la lectura'
  );
  const otra = L.$$(A, '#vozPanel [name=vozSel]')[2];
  otra.checked = true;
  otra.dispatchEvent(new A.w.Event('change'));
  H.eq(
    [ult().voice.name, EA.aj.voz, JSON.parse(A.w.localStorage.getItem('estudioaws:ajustes')).voz, /claud tréil/.test(ult().text)],
    ['es', 'es', 'es', true],
    'tocar una voz la guarda y la prueba'
  );
  H.eq(EA.Goat.elegirVoz(VOCES).name, 'es', 'manda la voz elegida');
  const vs = $('#vozVel');
  vs.value = '1.2';
  vs.dispatchEvent(new A.w.Event('change'));
  H.eq(
    [EA.aj.vel, ult().rate, JSON.parse(A.w.localStorage.getItem('estudioaws:ajustes')).vel],
    [1.2, 1.2, 1.2],
    'velocidad guardada y aplicada'
  );
  L.clic(A, '#vozListo');
  H.ok(!$('#vozPanel'), 'Listo cierra el panel');
  L.clic(A, '#vozBtn');
  H.eq([ult().text, ult().voice.name], [u2.text, 'es'], 'sigue en la misma frase con la voz nueva');
  const dic = t => EA.VozTexto.espanol(t);
  H.eq(
    [dic('configuracion de la politica'), dic('GuardDuty y KMS'), dic('S3 -> IMDSv2'), dic('Region de la base')],
    ['configuración de la política', 'gard diúti y ka eme ese', 'ese tres, i eme de ese versión dos', 'Región de la base'],
    'tildes, siglas y nombres'
  );
  H.eq(
    EA.VozTexto.leer(["'Query VPC flow logs in S3 with the least effort' -> usa Athena"], true).map(x => x.en),
    [true, false],
    'la cita en ingles va con voz en ingles'
  );
  H.eq(
    EA.Goat.voces([
      { name: 'Eddy (español (México))', lang: 'es-MX' },
      { name: 'Paulina', lang: 'es-MX' },
      { name: 'Google español', lang: 'es-ES' },
      { name: 'Mónica (mejorada)', lang: 'es-ES' }
    ]).map(v => v.name.split(' ')[0]),
    ['Mónica', 'Google', 'Paulina', 'Eddy'],
    'primero las naturales, al final las robóticas'
  );
  const au = $('#vozAuto');
  au.checked = true;
  au.dispatchEvent(new A.w.Event('change'));
  hastaFin();
  H.ok(
    EA.P.mods.iam.pos > 0 &&
      EA.Goat.Voz.estado === 'hablando' &&
      ult().text === dicho(todo[1][0]) &&
      EA.P.mods.iam.leidas[L1.tarjetas[1].id] === 1 &&
      !$('#conc').hidden &&
      !$('#sig').hidden,
    'Seguir solo: pasa a la siguiente tarjeta y la lee'
  );
  let vueltas = 0;
  while (EA.Goat.Voz.estado === 'hablando' && $('#vozBtn') && vueltas++ < 30) hastaFin();
  await tick();
  H.ok($('#resp') && EA.Goat.Voz.estado === 'parado', 'se detiene en la practica');
  const m = sy.dichos.length;
  ult().onend();
  H.eq(sy.dichos.length, m, 'en la practica no lee nada mas');
  tarjeta(A, 'iam');
  L.clic(A, '#vozBtn');
  let c = sy.cortes;
  EA.ir('inicio');
  await tick();
  H.ok(sy.cortes > c && EA.Goat.Voz.estado === 'parado', 'se calla al salir de la pantalla');
  tarjeta(A, 'iam');
  L.clic(A, '#vozBtn');
  c = sy.cortes;
  L.clic(A, '#mute');
  H.ok(sy.cortes > c && /sonido está apagado/.test(A.doc.body.textContent), 'apagar el sonido la calla y avisa');
  tarjeta(A, 'iam');
  const k = sy.dichos.length;
  L.clic(A, '#vozBtn');
  H.ok(sy.dichos.length === k && !EA.P.mods.iam.leidas[L1.tarjetas[0].id], 'con sonido apagado no lee ni marca la tarjeta');
  H.eq(L.errores(), [], 'sin errores');

  A = await nuevo('mudo');
  tarjeta(A, 'iam');
  H.ok(L.$(A, '#goat-voz') && !L.$(A, '#vozBtn'), 'sin speechSynthesis no hay boton');
  A = await nuevo('ingles', voz([VOCES[0]]));
  tarjeta(A, 'iam');
  H.ok(!L.$(A, '#vozBtn'), 'sin voces en espanol no hay boton');
  A = await nuevo('tarde', voz([]));
  tarjeta(A, 'iam');
  H.ok(!L.$(A, '#vozBtn'), 'sin voces no hay boton');
  A.w.speechSynthesis.voces = VOCES;
  A.w.speechSynthesis.oyentes.forEach(f => f());
  H.ok(L.$(A, '#vozBtn'), 'aparece cuando las voces cargan');

  // ---------- celebracion ----------
  A = await nuevo('fiesta');
  EA = A.EA;
  $ = s => L.$(A, s);
  const plan = ok => Array.from({ length: 5 }, () => ({ ok }));
  H.mini(A, 'iam', plan(false));
  H.ok(!$('#goat-fiesta'), 'mini reprobado: sin celebracion');
  H.mini(A, 'iam', plan(true));
  let f = $('#goat-fiesta');
  H.ok(
    f && f.textContent.includes(EA.modById.iam.nombre) && /1 de 23 temas conquistados/.test(f.textContent) && f.querySelector('svg'),
    'conquista: escena con el tema y la cuenta'
  );
  H.ok(!f.classList.contains('quieta') && A.doc.querySelectorAll('#goat-fiesta').length === 1, 'una sola escena, animada');
  f.click();
  H.ok(!$('#goat-fiesta') && /Edificio encendido/.test(L.texto(A)), 'un toque la salta y queda el resultado');
  EA.Lesson.examenDirecto('iam');
  L.clic(A, '#go');
  for (let i = 0; i < 5; i++) {
    L.responder(A, true);
    L.siguiente(A);
  }
  H.ok(!$('#goat-fiesta') && /Aprobado de nuevo/.test(L.texto(A)), 'aprobar otra vez no la repite');
  H.eq(EA.Goat.celebra({ id: 'iam', ms: EA.P.mods.iam, L: EA.D.lecciones.iam }), false, 'tampoco si se vuelve a llamar');
  A.w.matchMedia = () => ({ matches: true });
  EA.Goat.DURA = 30;
  const sig = EA.disponibles.find(x => x.id !== 'iam').id;
  H.mini(A, sig, plan(true));
  f = $('#goat-fiesta');
  H.ok(f && f.classList.contains('quieta'), 'menos movimiento: version quieta');
  H.ok(/Se abrió/.test(f.textContent), 'dice que se desbloqueo');
  await new Promise(res => setTimeout(res, 80));
  H.ok(!$('#goat-fiesta') && !A.doc.body.classList.contains('goat-hay-fiesta'), 'se cierra sola');
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA', (e && e.stack) || e);
  process.exit(1);
});
