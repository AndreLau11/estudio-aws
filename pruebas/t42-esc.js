// Tecla Esc = atrás: sale como el botón de cada pantalla, cierra ventanas y no saca mientras se escribe
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-28', 10, 'esc'),
    EA = A.EA,
    $ = s => L.$(A, s),
    espera = () => new Promise(r => setTimeout(r, 20));
  const esc = async () => {
    const e = new A.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    (A.doc.activeElement || A.doc.body).dispatchEvent(e);
    await espera();
  };
  const enInicio = () => !!$('#bSeguir');
  EA.ir('inicio');
  await esc();
  H.ok(EA.P && enInicio(), 'en el inicio no hace nada');
  for (const p of ['perfil', 'buscar', 'frases', 'examen', 'guia']) {
    EA.setExamen('SCS');
    EA.ir(p);
    H.ok(!enInicio(), p + ' abierto');
    await esc();
    H.ok(enInicio(), p + ': vuelve al inicio');
  }
  // leccion
  EA.Lesson.abrir(H.mods(A)[0]);
  H.ok(!!$('#bVolver'), 'leccion abierta');
  await esc();
  H.ok(!$('#bVolver') && !enInicio(), 'leccion: vuelve al recorrido');
  // ventana del tema
  L.clic(A, '#app button[data-m]');
  H.ok(!!$('.modal-bg #mC'), 'ventana del tema abierta');
  await esc();
  H.ok(!$('.modal-bg') && !enInicio(), 'cierra la ventana y se queda en el recorrido');
  // pregunta: confirma, se puede cancelar y no saca mientras se escribe
  const qs = EA.todasQ.filter(q => q.op && q.n === 1).slice(0, 3);
  EA.Quiz.iniciar({ titulo: 'x', items: qs, modo: 'practica', tipo: 'repaso', salir: () => EA.ir('inicio') });
  let avisos = 0,
    si = false; // lo que se contesta en la confirmación
  EA.confirmar = async () => {
    avisos++;
    return si;
  };
  await esc();
  H.ok(avisos === 1 && $('#qc'), 'pregunta: pide confirmar, y si cancelas sigue ahí');
  const bg = A.doc.createElement('div');
  bg.className = 'modal-bg';
  A.doc.body.append(bg);
  await esc();
  H.ok(avisos === 1, 'con una ventana abierta no toca la pantalla de atrás');
  bg.remove();
  const mala = Object.keys(qs[0].op).find(k => !qs[0].cor.includes(k));
  L.clic(A, '.opt[data-k="' + mala + '"]');
  $('.why').focus();
  $('.why').value = 'pensé que era otra';
  await esc();
  H.ok(avisos === 1 && $('.why').value === 'pensé que era otra', 'escribiendo: el primer Esc no saca ni borra');
  si = true;
  await esc();
  H.ok(avisos === 2 && enInicio(), 'al confirmar, sale');
  si = false;
  // simulacro: respeta su aviso
  EA.Quiz.iniciar({ titulo: 's', items: qs, modo: 'examen', minutos: 10, salir: () => EA.ir('inicio') });
  H.ok(!!EA.bloqueo, 'simulacro en curso');
  await esc();
  H.ok(avisos === 3 && EA.bloqueo, 'simulacro: avisa antes de salir y se puede cancelar');
  H.eq(L.errores(), [], 'sin errores de consola');
  H.fin();
})();
