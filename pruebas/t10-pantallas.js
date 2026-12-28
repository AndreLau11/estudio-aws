// Arranque y pantallas: perfiles, inicio, examen SCS (Recorrido, Cheat-sheet vacio y lleno), guia; reanudar tanda a medias
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await L.boot();
  const EA = A.EA,
    hoy = '2026-12-14';
  L.dia(A, hoy, 10);
  EA.ir('perfiles');
  H.ok(/EstudioAWS/.test(L.texto(A)), 'pantalla perfiles');
  EA.crearPerfil('luz', '🙂');
  EA.entrar('luz');
  EA.setExamen('SCS');
  EA.ir('inicio');
  H.ok(/Tu rutina de hoy|Cómo estudiar/.test(L.texto(A)), 'inicio (perfil nuevo: abre la guia sola, por diseno)');
  EA.ir('guia');
  let tx = L.texto(A);
  H.ok(/Cómo estudiar/.test(tx) && /Repaso nocturno/.test(tx) && /semanal/i.test(tx), 'guia con cuadros nocturno y semanal');
  H.ok(/hasta 15/.test(tx) && /30/.test(tx), 'guia menciona topes 15 y 30');
  H.ok(L.$$(A, '.tscroll table').length >= 2, 'guia: tablas en .tscroll (' + L.$$(A, '.tscroll table').length + ')');
  EA.P.guia = hoy;
  EA.ir('inicio');
  EA.ui.tab = 'rec';
  EA.ir('examen');
  H.ok(/Recorrido|ciudad|lecci/i.test(L.texto(A)), 'examen SCS: Recorrido');
  EA.ui.tab = 'cheat';
  EA.ir('examen');
  tx = L.texto(A);
  H.ok(/Aún está vacío/.test(tx) && !L.$(A, '.pill'), 'Cheat-sheet SCS vacio: mensaje y sin filtros');
  EA.ui.tab = 'sim';
  EA.ir('examen');
  H.ok(true, 'pestana simulacros abre');
  EA.ui.tab = 'est';
  EA.ir('examen');
  H.ok(true, 'pestana estadisticas abre');
  // Cheat-sheet lleno
  const m = H.mods(A),
    ok = { ok: true, conf: 'seguro' };
  H.mini(A, m[0], [ok, ok, ok, ok, ok]);
  H.mini(A, m[1], [ok, ok, ok, ok, ok]);
  EA.ui.tab = 'cheat';
  EA.ui.filtroCheat = 'todas';
  EA.ir('examen');
  H.ok(
    L.$$(A, '.regla').length === EA.EX.SCS.D.lecciones[m[0]].reglas.length + EA.EX.SCS.D.lecciones[m[1]].reglas.length,
    'Cheat-sheet: reglas de las 2 lecciones (' + L.$$(A, '.regla').length + ')'
  );
  L.clic(A, '[data-f="dominada"]');
  H.ok(/No hay reglas con ese filtro/.test(L.texto(A)), 'filtro #dominada vacio: aviso');
  L.clic(A, '[data-f="ok"]');
  H.ok(/No hay reglas con ese filtro/.test(L.texto(A)), 'filtro ✓ vacio: aviso');
  L.clic(A, '[data-f="todas"]');
  H.ok(!L.$(A, '.rglbtn'), 'sin botones de marcar');
  // reanudar tanda a medias: salir en la 3a y volver
  H.dia(A, hoy, 19);
  EA.ir('inicio');
  L.clic(A, '[data-rut="noche"]');
  const lista = H.ex(A).tanda.noc.lista.slice();
  H.cola(A, true);
  H.cola(A, false); // 2 hechas
  L.clic(A, '#qSalir');
  await new Promise(r => setTimeout(r, 50));
  H.ok(/Tu rutina de hoy/.test(L.texto(A)), 'Salir vuelve al inicio');
  const t = EA.Cola.plan('noc', 'SCS');
  H.ok(
    t.enCurso && t.tokens.length === lista.length - 2 && t.tokens[0] === lista[2],
    'Continuar: quedan ' + t.tokens.length + ' y empieza en la 3a'
  );
  H.ok(/Continuar/.test(L.$(A, '[data-rut="noche"]') ? L.$(A, '[data-rut="noche"]').textContent : ''), 'boton dice Continuar');
  L.clic(A, '[data-rut="noche"]');
  H.ok(new RegExp('Repaso nocturno 1/' + (lista.length - 2)).test(L.texto(A)), 'reanuda 1/' + (lista.length - 2) + ' sin repetir');
  H.ok(H.ex(A).tanda.noc.lista.length === lista.length, 'la tanda guardada no cambia al reanudar');
  // domingo sin nada en cola: semanal marcada sin XP
  const B = await L.boot();
  L.dia(B, '2026-12-20', 10);
  L.entrar(B, 'vacia');
  B.EA.ir('inicio');
  const xp = B.EA.P.xp;
  H.ok(/Repaso semanal · listo/.test(L.texto(B)) && B.EA.P.xp === xp, 'domingo sin nada en cola: semanal listo sin XP');
  H.ok(L.errores().length === 0, 'sin errores de consola: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
