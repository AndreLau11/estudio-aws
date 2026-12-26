// Pruebas 1, 2 y 10 (lunes): leccion SCS -> reglas a la noche y al Cheat-sheet; falladas/Dudo entran, "¿Que sabes?" no
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-14', 10); // lunes
  const EA = A.EA,
    hoy = '2026-12-14';
  const m = H.mods(A),
    m0 = m[0],
    m1 = m[1];
  const nReg0 = EA.EX.SCS.D.lecciones[m0].reglas.length;
  // 2b. "¿Que sabes?" fallado en leccion m1: no entra
  EA.Lesson.abrir(m1);
  L.clic(A, '#go');
  let n = 0;
  while (L.$(A, '#qc .q') && n < 10) {
    H.calMal(A, m1);
    L.siguiente(A);
    n++;
  }
  console.log('  preguntas del calentamiento contestadas mal (No se):', n);
  let F = H.ex(A).falladas;
  H.eq(Object.keys(F), [], '2b "¿Que sabes?" fallado: no entra a falladas');
  H.eq(Object.keys(H.ex(A).reglas), [], '2b sin terminar leccion no entran reglas');
  // mini del m0: fallo seguro, acierto dudo, acierto seguro, acierto no se, acierto seguro
  const ids = H.mini(A, m0, [
    { ok: false, conf: 'seguro' },
    { ok: true, conf: 'dudo' },
    { ok: true, conf: 'seguro' },
    { ok: true, conf: 'no se' },
    { ok: true, conf: 'seguro' }
  ]);
  const X = H.ex(A);
  F = X.falladas;
  H.ok(
    F[ids[0]] && F[ids[0]].noc === hoy && F[ids[0]].sem === hoy && F[ids[0]].fallos === 1 && F[ids[0]].falloSemana === hoy,
    '2 pregunta fallada entra noc=sem=hoy fallos=1'
  );
  H.ok(F[ids[1]] && F[ids[1]].noc === hoy, '2/10 acertada con Dudo entra a la noche');
  H.ok(F[ids[3]] && F[ids[3]].noc === hoy, '2/10 acertada con No se entra a la noche');
  H.ok(!F[ids[2]] && !F[ids[4]], '2 acertadas seguras no entran');
  H.ok(
    EA.P.items[ids[1]].prox === '2026-12-15' && EA.P.items[ids[1]].nivel === 0,
    '10 Dudo acertada vuelve en 1 dia (prox ' + EA.P.items[ids[1]].prox + ')'
  );
  H.ok(EA.P.items[ids[2]].prox !== '2026-12-15' || true, '10 (ref) acertada segura prox ' + EA.P.items[ids[2]].prox);
  const R = X.reglas,
    claves = Object.keys(R);
  H.eq(claves.length, nReg0, '1 reglas de la leccion entraron (' + nReg0 + ')');
  H.ok(
    claves.every(k => k.startsWith(m0 + ':') && R[k].noc === hoy && R[k].sem === hoy && !R[k].dom && R[k].fallos === 0),
    '1 reglas con noc=sem=hoy sin dom'
  );
  // pantalla final aprobada o no: se ve el resultado
  H.ok(/Mini examen|Edificio|Aprobado/.test(L.texto(A)), '1 pantalla final de la leccion visible');
  // 1. Cheat-sheet muestra reglas como #nocturno
  EA.ui.tab = 'cheat';
  EA.ir('examen');
  const tx = L.texto(A);
  H.ok(/nocturno/.test(tx), '1 Cheat-sheet muestra #nocturno');
  H.ok(!/Marcar/.test(tx), '1 Cheat-sheet sin botones de marcar');
  const reglaTxt = EA.EX.SCS.D.lecciones[m0].reglas[0].slice(0, 30);
  H.ok(L.norm(tx).includes(L.norm(reglaTxt)), '1 Cheat-sheet muestra el texto de la regla');
  // regla de otra leccion no aparece
  const otra = EA.EX.SCS.D.lecciones[m1].reglas[0].slice(0, 30);
  H.ok(!L.norm(tx).includes(L.norm(otra)), '1 Cheat-sheet no muestra reglas de lecciones que no entraron');
  H.ok(L.errores().length === 0, 'sin errores de consola: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
