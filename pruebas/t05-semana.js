// Pruebas 5, 6 y 7: martes antes de la hora; domingo (semanal); lunes siguiente cerrada
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-15', 10); // martes 10:00
  const EA = A.EA,
    C = EA.EX.SCS,
    X = H.ex(A),
    m = H.mods(A);
  // estado sembrado: 25 preguntas con sem (distintas fechas), 20 reglas con sem, 15 reglas dominadas
  const qids = Object.keys(C.Q)
    .filter(id => !C.Q[id].fuera)
    .slice(0, 25);
  qids.forEach((id, i) => {
    X.falladas[id] = {
      noc: null,
      sem: '2026-12-' + String(1 + (i % 12)).padStart(2, '0'),
      fallos: 1,
      falloSemana: i % 3 === 0 ? '2026-12-18' : '2026-12-02'
    };
  });
  const rk = [];
  m.forEach(mm => C.D.lecciones[mm].reglas.forEach((r, i) => rk.push(mm + ':' + i)));
  rk.slice(0, 20).forEach((k, i) => {
    X.reglas[k] = { noc: null, sem: '2026-12-' + String(1 + (i % 12)).padStart(2, '0'), dom: null, fallos: 0, falloSemana: null };
  });
  rk.slice(20, 35).forEach(k => {
    X.reglas[k] = { noc: null, sem: null, dom: '2026-12-10', fallos: 0, falloSemana: null };
  });
  EA.guardar();
  // ---- prueba 5: martes antes de la hora ----
  EA.ir('inicio');
  let tx = L.texto(A);
  H.ok(
    /Repaso nocturno · 0 preguntas \+ 0 reglas/.test(tx) && /Se activa desde las 19:00/.test(tx),
    '5 martes 10:00: noche apagada con conteo y "Se activa desde las 19:00"'
  );
  H.ok(L.$$(A, '.rut-i.apagada').length >= 2, '5 filas apagadas (noche y semanal)');
  H.ok(
    /Repaso semanal · cerrado/.test(tx) && /faltan 5 días/.test(tx) && /🔒/.test(L.$$(A, '.rut-i')[3].textContent),
    '5 martes: semanal 🔒 cerrada, faltan 5 días'
  );
  H.ok(!L.$(A, '[data-rut="semanal"]') && !L.$(A, '[data-rut="noche"]'), '5 sin botones de empezar');
  H.dia(A, '2026-12-19', 10);
  EA.ir('inicio'); // sabado
  H.ok(/falta 1 día/.test(L.texto(A)), '5 sabado: "falta 1 día"');
  // ---- prueba 6: domingo ----
  H.dia(A, '2026-12-20', 10);
  EA.ir('inicio');
  tx = L.texto(A);
  H.ok(
    /Repaso semanal · 25 preguntas \+ 5 reglas \+ 10 dominadas/.test(tx),
    '6 domingo: 25 preguntas + 5 reglas + 10 dominadas (tope 30 + 10)'
  );
  H.ok(!!L.$(A, '[data-rut="semanal"]'), '6 boton Empezar semanal');
  // seleccion con tope: 11 falladas extra (sem tardia, antiguas) deben quedar fuera; las de esta semana entran primero
  const extra = Object.keys(C.Q)
    .filter(id => !C.Q[id].fuera && !X.falladas[id])
    .slice(0, 11);
  extra.forEach(id => {
    X.falladas[id] = { noc: null, sem: '2026-12-13', fallos: 1, falloSemana: '2026-12-02' };
  });
  const sel = EA.Cola.armarSem('SCS')
    .tokens.filter(t => t.charAt(0) === 'q')
    .map(t => t.slice(2));
  const recientes = Object.keys(X.falladas).filter(id => X.falladas[id].falloSemana === '2026-12-18');
  H.eq(sel.length, 30, '6 tope 30 de preguntas+reglas');
  H.ok(
    recientes.every(id => sel.includes(id)),
    '6 las falladas de esta semana (' + recientes.length + ') entran todas primero'
  );
  const viejas = Object.keys(X.falladas).filter(id => !extra.includes(id) && X.falladas[id].falloSemana !== '2026-12-18');
  H.ok(
    viejas.every(id => sel.includes(id)) && extra.filter(id => sel.includes(id)).length === 5,
    '6 luego las de sem mas vieja (16) y solo 5 de las 11 tardias (tope 30)'
  );
  extra.forEach(id => {
    delete X.falladas[id];
  });
  EA.ir('inicio');
  L.clic(A, '[data-rut="semanal"]');
  const lista = X.tanda.sem.lista.slice();
  H.eq(lista.length, 40, '6 tanda guardada = 40');
  const tipos = lista.map(t => t.charAt(0)).join('');
  H.ok(/^q{25}r{5}d{10}$/.test(tipos), '6 orden: preguntas, reglas, dominadas');
  // preguntas: recientes (falloSemana 12-18) primero, ordenadas por sem; luego antiguas
  const xp0 = EA.P.xp;
  // califica: q0 ✅, q1 ❌, regla0 ✅, regla1 ❌, dominada0 ✅, dominada1 ❌, el resto ✅
  const R = lista.map(t => ({ t, ok: !(t === lista[1] || t === lista[25] || t === lista[31]) }));
  const antes = {};
  lista.forEach(t => {
    const o = t.charAt(0) === 'q' ? X.falladas[t.slice(2)] : X.reglas[t.slice(2)];
    antes[t] = JSON.parse(JSON.stringify(o));
  });
  R.forEach(x => H.cola(A, x.ok));
  H.ok(/Repaso semanal terminado/.test(L.texto(A)), '6 termina la tanda');
  const g = t => (t.charAt(0) === 'q' ? X.falladas[t.slice(2)] : X.reglas[t.slice(2)]);
  H.ok(g(lista[0]).sem === null && g(lista[0]).noc === null, '6 pregunta ✅ sale de las dos colas');
  const f1 = g(lista[1]);
  H.ok(
    f1.sem !== null && f1.noc === '2026-12-20' && f1.fallos === antes[lista[1]].fallos + 1 && f1.falloSemana === '2026-12-20',
    '6 pregunta ❌ vuelve a la noche y sigue en semanal'
  );
  H.ok(EA.P.items[lista[1].slice(2)] && EA.P.items[lista[1].slice(2)].ultimo === 'fail', '6 pregunta ❌ registra fallo en Repaso de hoy');
  const r0 = g(lista[25]),
    r1 = g(lista[26]);
  H.ok(r0.noc === '2026-12-20' && r0.sem !== null && r0.fallos === 1 && !r0.dom, '6 regla ❌: noc=hoy, sem queda, fallos+1');
  H.ok(r1.sem === null && r1.noc === null && r1.dom === '2026-12-20', '6 regla ✅: sale y queda dominada (dom=hoy)');
  const d0 = g(lista[30]),
    d1 = g(lista[31]);
  H.ok(d0.dom === antes[lista[30]].dom && d0.sem === null && d0.noc === null, '6 dominada ✅ no cambia');
  H.ok(d1.dom === null && d1.noc === '2026-12-20' && d1.sem === '2026-12-20', '6 dominada ❌: dom=null, noc=sem=hoy');
  H.eq(EA.P.xp - xp0, EA.Rutina.XP_SEMANAL, '6 XP semanal ' + (EA.P.xp - xp0));
  H.ok(EA.P.rut.semanal === '2026-12-14', '6 marcado por semana (lunes ' + EA.P.rut.semanal + ')');
  // Cheat-sheet: ⭐ para la regla dominada, 🌙 para la que fallo
  EA.ui.tab = 'cheat';
  EA.ui.filtroCheat = 'dominada';
  EA.ir('examen');
  H.ok(
    /#dominada/.test(L.texto(A)) && L.$$(A, '.rgl-et.dominada').length > 0,
    '6 Cheat-sheet: filtro #dominada muestra reglas ⭐ (' + L.$$(A, '.rgl-et.dominada').length + ')'
  );
  L.clic(A, '[data-f="nocturno"]');
  H.ok(
    L.$$(A, '.rgl-et.nocturno').length >= 2 && L.$$(A, '.rgl-et.dominada').length === 0,
    '6 filtro #nocturno muestra solo 🌙 (' + L.$$(A, '.rgl-et.nocturno').length + ')'
  );
  // ---- prueba 7: lunes siguiente ----
  H.dia(A, '2026-12-21', 10);
  EA.ui.filtroCheat = 'todas';
  EA.ir('inicio');
  tx = L.texto(A);
  H.ok(/Repaso semanal · cerrado/.test(tx) && /faltan 6 días/.test(tx), '7 lunes siguiente: semanal cerrada otra vez (faltan 6 días)');
  H.ok(L.errores().length === 0, 'sin errores de consola: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
