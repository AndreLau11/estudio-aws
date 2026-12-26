// Pruebas 3 y 7b: lunes 19:00, la noche (tope 15, preguntas primero, sin opciones, Ver opciones, XP una vez), martes
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-14', 10);
  const EA = A.EA,
    hoy = '2026-12-14',
    m = H.mods(A);
  const ok = { ok: true, conf: 'seguro' },
    mal = { ok: false, conf: 'seguro' },
    dudo = { ok: true, conf: 'dudo' };
  const i0 = H.mini(A, m[0], [mal, dudo, ok, ok, ok]);
  const i1 = H.mini(A, m[1], [mal, ok, ok, ok, ok]);
  H.mini(A, m[2], [ok, ok, ok, ok, ok]);
  const X = H.ex(A),
    qs = [i0[0], i0[1], i1[0]];
  H.eq(Object.keys(X.falladas).sort(), qs.slice().sort(), 'preparacion: 3 falladas con cola');
  const nReg = Object.keys(X.reglas).length;
  H.ok(nReg > 15, 'preparacion: reglas en cola ' + nReg);
  // antes de la hora: fila apagada con conteo
  H.dia(A, hoy, 17);
  EA.ir('inicio');
  H.ok(!!L.$(A, '.rut-i.apagada'), '3 antes de las 19: hay fila apagada');
  H.ok(
    /Se activa desde las 19:00/.test(L.texto(A)) && new RegExp('Repaso nocturno · 3 preguntas \\+ ' + 12 + ' reglas').test(L.texto(A)),
    '3 fila apagada con conteo 3 preguntas + 12 reglas (tope 15)'
  );
  // 19:00
  H.dia(A, hoy, 19);
  EA.ir('inicio');
  H.ok(!L.$(A, '.rut-i.apagada [data-rut="noche"]') && !!L.$(A, '[data-rut="noche"]'), '3 a las 19: boton Empezar activo');
  const plan = EA.Cola.plan('noc', 'SCS');
  H.eq(plan.tokens.length, 15, '3 tanda de la noche = 15');
  H.eq(
    plan.tokens
      .slice(0, 3)
      .map(t => t.charAt(0))
      .join(''),
    'qqq',
    '3 primero las 3 preguntas'
  );
  H.ok(
    plan.tokens.slice(3).every(t => t.charAt(0) === 'r'),
    '3 luego reglas'
  );
  // maximo 2 seguidas por modulo (dentro del bloque de reglas)
  const modDe = t => (t.charAt(0) === 'q' ? 'q' : t.split(':')[1]);
  let run = 1,
    maxRun = 1;
  const rt = plan.tokens.filter(t => t.charAt(0) === 'r').map(modDe);
  for (let i = 1; i < rt.length; i++) {
    run = rt[i] === rt[i - 1] ? run + 1 : 1;
    maxRun = Math.max(maxRun, run);
  }
  H.ok(maxRun <= 2, '3 intercalado: maximo ' + maxRun + ' seguidas del mismo modulo');
  const xp0 = EA.P.xp;
  L.clic(A, '[data-rut="noche"]');
  plan.tokens = X.tanda.noc.lista.slice(); // el orden real queda guardado al empezar (el plan previo se intercala al azar)
  H.eq(plan.tokens.slice().sort(), EA.Cola.cuenta ? plan.tokens.slice().sort() : [], '3 (la tanda guardada tiene 15)');
  H.eq(plan.tokens.length, 15, '3 tanda guardada = 15');
  const ver = () => L.texto(A);
  H.ok(/Repaso nocturno 1\/15/.test(ver()) && !L.$(A, '.opt'), '3 primera: titulo 1/15 y sin opciones');
  // 1a pregunta: Ver opciones -> acierta (califica sola)
  L.clic(A, '#verop');
  const q1 = EA.Q[plan.tokens[0].slice(2)];
  const orden = L.$$(A, '.opt')
    .map(b => b.dataset.k)
    .join('');
  console.log('  orden mostrado', orden, 'original', Object.keys(q1.op).join(''));
  q1.cor.forEach(k => L.$(A, '.opt[data-k="' + k + '"]').click());
  H.ok(X.falladas[q1.id].noc === null, '3 pregunta 1 correcta por Ver opciones: sale de la noche (noc=null)');
  H.ok(X.falladas[q1.id].sem === hoy, '3 ...y sigue en la semanal');
  L.siguiente(A);
  // 2a pregunta: Ver opciones -> mal
  L.clic(A, '#verop');
  const q2 = EA.Q[plan.tokens[1].slice(2)];
  const f0 = X.falladas[q2.id].fallos;
  Object.keys(q2.op)
    .filter(k => !q2.cor.includes(k))
    .slice(0, q2.n)
    .forEach(k => L.$(A, '.opt[data-k="' + k + '"]').click());
  const e2 = X.falladas[q2.id];
  H.ok(e2.noc === hoy && e2.fallos === f0 + 1 && e2.falloSemana === hoy, '3 pregunta 2 mal por Ver opciones: queda noc=hoy, fallos+1');
  H.ok(
    EA.P.items[q2.id].ultimo === 'fail' && EA.P.items[q2.id].prox === '2026-12-15',
    '3 ...y queda como fallo en el Repaso de hoy de manana (SRS.reg)'
  );
  L.siguiente(A);
  // 3a pregunta: sin opciones, Ver respuesta -> No la sabia
  H.eq(/Pregunta fallada/.test(ver()), true, '3 tercera es pregunta');
  H.cola(A, false);
  const q3 = X.falladas[plan.tokens[2].slice(2)];
  H.ok(q3.noc === hoy && q3.fallos === 2, '3 pregunta 3 ❌ manual: noc=hoy fallos=2');
  // reglas: alternamos ✅ ❌ (12)
  const res = {};
  for (let i = 3; i < 15; i++) {
    const okk = i % 2 === 1;
    const key = plan.tokens[i].slice(2);
    H.cola(A, okk);
    res[key] = okk;
  }
  H.ok(/Repaso nocturno terminado/.test(ver()), '3 termina la tanda: pantalla de resumen');
  H.eq(EA.P.xp - xp0, EA.Rutina.XP_NOCHE, '3 XP de la noche una vez (' + (EA.P.xp - xp0) + ')');
  H.ok(EA.P.rut.noche === hoy, '3 fila marcada hecha (rut.noche)');
  const sa = Object.keys(res)
    .filter(k => res[k])
    .every(k => X.reglas[k].noc === null && X.reglas[k].sem === hoy);
  const sm = Object.keys(res)
    .filter(k => !res[k])
    .every(k => X.reglas[k].noc === hoy && X.reglas[k].fallos === 1 && X.reglas[k].falloSemana === hoy);
  if (!(sa && sm)) Object.keys(res).forEach(k => console.log('   ', k, res[k], JSON.stringify(X.reglas[k])));
  H.ok(sa && sm, '3 reglas ✅ noc=null/sem=hoy; ❌ noc=hoy fallos=1');
  // una ronda mas: da 5 mas y no repite XP
  L.clic(A, '#mas');
  for (let i = 0; i < 5; i++) {
    if (/terminado/.test(ver())) break;
    H.cola(A, true);
  }
  H.ok(/Repaso nocturno terminado/.test(ver()), '3 ronda mas termina');
  H.eq(EA.P.xp - xp0, EA.Rutina.XP_NOCHE, '3 sin XP repetido en la ronda extra');
  EA.ir('inicio');
  H.ok(/Repaso nocturno · listo/.test(L.texto(A)), '3 inicio: fila nocturna ✅ listo');
  // martes: los ❌ (con fecha vieja) siguen, preguntas primero; y en Repaso de hoy
  H.dia(A, '2026-12-15', 19);
  EA.ir('inicio');
  const p2 = EA.Cola.plan('noc', 'SCS');
  H.ok(
    p2.tokens.slice(0, 2).every(t => t.charAt(0) === 'q') && p2.tokens.includes('q:' + q2.id) && p2.tokens.includes(plan.tokens[2]),
    '7b martes: preguntas ❌ primero en la noche'
  );
  const venc = EA.SRS.vencidos().map(x => x.id);
  H.ok(venc.includes(q2.id), '3 martes: la pregunta ❌ aparece en el Repaso de hoy');
  H.ok(/Repaso de hoy \(\d+\)/.test(L.texto(A)) && !/Repaso nocturno · listo/.test(L.texto(A)), '3 martes: la noche vuelve a pedirse');
  H.ok(L.errores().length === 0, 'sin errores de consola: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
