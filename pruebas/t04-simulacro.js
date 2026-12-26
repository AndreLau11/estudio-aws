// Prueba 4: simulacro con muchos errores llena la noche con preguntas, las reglas esperan, el resto queda para la noche siguiente
const H = require('./h.js'),
  L = H.L;
const tick = () => new Promise(r => setTimeout(r, 50));
(async () => {
  const A = await H.arranca('2026-12-14', 10);
  const EA = A.EA,
    hoy = '2026-12-14',
    m = H.mods(A);
  const ok = { ok: true, conf: 'seguro' };
  H.mini(A, m[0], [ok, ok, ok, ok, ok]); // 7 reglas con noc=hoy, sin falladas
  const X = H.ex(A);
  H.eq(Object.keys(X.falladas).length, 0, 'preparacion: sin falladas');
  // simulacro medio sin responder nada: todas cuentan como falladas
  EA.ir('examen');
  EA.Sim.iniciar('medio');
  const N = L.$$(A, '#navq button').length;
  H.ok(N >= 30, '4 simulacro armado con ' + N + ' preguntas');
  L.clic(A, '#bFin2');
  await tick();
  await tick();
  const nF = Object.keys(X.falladas).length;
  H.eq(nF, N, '4 todas las del simulacro quedaron falladas en cola (' + nF + ')');
  H.ok(
    Object.values(X.falladas).every(f => f.noc === hoy && f.sem === hoy && f.fallos === 1),
    '4 con noc=sem=hoy fallos=1'
  );
  H.dia(A, hoy, 19);
  const p = EA.Cola.plan('noc', 'SCS');
  H.eq(p.tokens.length, 15, '4 la noche trae 15');
  H.ok(
    p.tokens.every(t => t.charAt(0) === 'q'),
    '4 todas son preguntas (las reglas esperan)'
  );
  H.eq(p.total, nF + 7, '4 en cola total = ' + (nF + 7));
  EA.ir('inicio');
  H.ok(new RegExp('Repaso nocturno · 15 preguntas \\+ 0 reglas').test(L.texto(A)), '4 inicio: 15 preguntas + 0 reglas');
  H.ok(
    nF + 7 > 30 ? !!L.$(A, '#rut-pend') : true,
    '4 aviso de cola > 30: ' + (L.$(A, '#rut-pend') ? 'visible' : 'no visible') + ' (' + (nF + 7) + ' en cola)'
  );
  // hacer la noche todo ✅
  L.clic(A, '[data-rut="noche"]');
  for (let i = 0; i < 15; i++) H.cola(A, true);
  H.ok(/Repaso nocturno terminado/.test(L.texto(A)), '4 termina la noche 1');
  H.eq(Object.values(X.falladas).filter(f => f.noc).length, nF - 15, '4 sobran ' + (nF - 15) + ' en la noche (no se pierden)');
  H.ok(
    Object.values(X.reglas).every(r => r.noc === hoy),
    '4 las reglas siguen esperando'
  );
  // noche siguiente
  H.dia(A, '2026-12-15', 19);
  EA.ir('inicio');
  const p2 = EA.Cola.plan('noc', 'SCS');
  const sob = nF - 15,
    esp = Math.min(15, sob);
  H.eq(p2.tokens.length, 15, '4 martes: otra tanda de 15');
  H.eq(p2.tokens.filter(t => t.charAt(0) === 'q').length, esp, '4 martes: preguntas ' + esp + ' primero');
  H.eq(p2.tokens.filter(t => t.charAt(0) === 'r').length, 15 - esp, '4 martes: el resto reglas');
  H.ok(L.errores().length === 0, 'sin errores de consola: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
