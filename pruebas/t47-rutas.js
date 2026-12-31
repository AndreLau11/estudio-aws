// Rutas prácticas (Linux, Git, Python, IA): abre todas las lecciones, los bloques de código se ven como codigo y no salen datos de AWS inventados
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-30', 10, 'lnx'),
    EA = A.EA;
  const RUTAS = { LNX: 18, GIT: 5, PY: 8, IA: 7, WIN: 10, K8S: 10, GHA: 5, OBS: 5, COS: 4 };
  const D = EA.EX.LNX.D;
  for (const id in RUTAS) {
    EA.setExamen(id);
    H.eq(EA.D.modulos.filter(m => m.tiene_leccion).length, RUTAS[id], '1a ' + id + ' con todas sus lecciones');
    H.ok(EA.esRuta(id) && EA.D.examen.aprobacion === null, '1b ' + id + ' es ruta: no inventa nota para aprobar');
  }
  const malas = [];
  let bloques = 0;
  for (const id in RUTAS) {
    EA.setExamen(id);
    for (const m of EA.D.modulos) {
      EA.ir('inicio');
      EA.Lesson.abrir(m.id);
      if (/```/.test(L.texto(A))) malas.push(m.id + ': portada');
      const l = EA.D.lecciones[m.id];
      const textos = l.calentamiento
        .map(c => c.pregunta)
        .concat(
          l.tarjetas.map(t => t.concepto),
          l.practica.map(p => p.pregunta_libre),
          l.mini_examen.map(q => q.enunciado)
        );
      textos.forEach((s, i) => {
        const caja = A.doc.createElement('div');
        caja.innerHTML = EA.t(s);
        bloques += caja.querySelectorAll('pre.cod').length;
        if (/```/.test(caja.textContent)) malas.push(m.id + ': marca suelta ' + i);
      });
    }
  }
  EA.setExamen('LNX');
  H.eq(malas, [], '2a ninguna marca de codigo a la vista');
  H.ok(bloques > 200, '2b los bloques de terminal salen como codigo (' + bloques + ')');

  // recorrido real de un mini examen
  const m = D.modulos[0];
  EA.ir('inicio');
  EA.Lesson.abrir(m.id);
  L.clic(A, '#dir');
  let pre = 0;
  for (let i = 0; i < 5; i++) {
    pre += A.doc.querySelectorAll('#app pre.cod').length;
    if (/```/.test(L.texto(A))) malas.push('mini ' + i);
    L.responder(A, true, 'seguro');
    if (/```/.test(L.texto(A))) malas.push('mini respondida ' + i);
    L.siguiente(A);
  }
  H.ok(pre >= 2 && !malas.length, '3 el mini examen muestra la terminal, antes y despues de responder');
  // es una ruta para el trabajo: no se habla de examen
  EA.ir('inicio');
  H.ok(/Tu ruta/.test(L.$(A, '#ex-LNX').textContent) && !L.$(A, '#diaFecha'), '4a el inicio dice «Tu ruta» y no pide fecha de examen');
  H.ok(EA.esRuta('LNX') && !EA.esRuta('SCS') && !EA.esRuta('TFA'), '4b solo las rutas prácticas');
  D.modulos.forEach(m => (EA.P.ex.LNX.mods[m.id] = { estado: 'dominado' }));
  const sim = EA.Sim.html();
  H.ok(
    /Tres escalones/.test(sim) && /Simulacro completo/.test(sim) && !/Listo para agendar/.test(sim),
    '4c los simulacros terminan en el completo'
  );
  H.eq(L.errores(), [], 'sin errores de consola');
  H.fin();
})();
