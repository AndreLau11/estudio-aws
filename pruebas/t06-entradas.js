// Otras entradas a las colas: practica libre, Repaso de hoy, relampago, medicion (simulacro frio), examen directo; CLF no usa colas
const H = require('./h.js'),
  L = H.L;
const tick = () => new Promise(r => setTimeout(r, 50));
(async () => {
  const A = await H.arranca('2026-12-14', 10);
  const EA = A.EA,
    C = EA.EX.SCS,
    hoy = '2026-12-14',
    X = H.ex(A),
    m = H.mods(A);
  // practica libre: "No me acuerdo" -> entra a las colas
  const Ls = C.D.lecciones[m[0]];
  const idx = Ls.tarjetas
    .reduce(
      (a, tj) =>
        a.concat(
          [{ k: 't' }],
          Ls.practica.filter(p => p.despues_de === tj.id).map(p => ({ k: 'p', p }))
        ),
      []
    )
    .findIndex(x => x.k === 'p');
  const ms = EA.msDe(m[0]);
  ms.calHecho = true;
  ms.paso = 'tarj';
  ms.max = 1;
  ms.pos = idx;
  EA.guardar();
  EA.ir('inicio');
  EA.Lesson.abrir(m[0]);
  L.clic(A, '#go');
  H.ok(/Sin opciones/.test(L.texto(A)), 'practica libre en pantalla');
  const pid = Object.keys(C.PR).find(id => L.norm(C.PR[id].preg) === L.norm(L.$(A, '#qc .q').textContent));
  L.clic(A, '#nome');
  L.clic(A, '#noL');
  H.ok(
    pid && X.falladas[pid] && X.falladas[pid].noc === hoy && X.falladas[pid].fallos === 1,
    'practica libre fallada entra a las colas (' + pid + ')'
  );
  H.ok(Object.keys(X.reglas).length === 0, 'practica libre no mete reglas');
  // Repaso de hoy: pregunta vencida acertada con "Dudo" entra; "seguro" no
  const ids = Object.keys(C.Q)
    .filter(id => !C.Q[id].fuera && !C.Q[id].med)
    .slice(0, 3);
  ids.forEach(id => {
    EA.P.items[id] = {
      vistas: 1,
      aciertos: 1,
      nivel: 1,
      prox: '2026-12-13',
      ultimo: 'ok',
      tipo_error: null,
      razon: '',
      fecha: '2026-12-10',
      conf: null
    };
  });
  EA.guardar();
  EA.ir('inicio');
  EA.Repaso.iniciar(10, 'SCS');
  const visto = [];
  for (let i = 0; i < 3; i++) {
    const q = L.preguntaActual(A);
    visto.push(q.id);
    L.responder(A, true, i === 0 ? 'dudo' : 'seguro');
    L.siguiente(A);
  }
  H.ok(X.falladas[visto[0]] && X.falladas[visto[0]].noc === hoy, 'Repaso de hoy: acertada con Dudo entra');
  H.ok(!X.falladas[visto[1]] && !X.falladas[visto[2]], 'Repaso de hoy: acertadas seguras no entran');
  // Repaso de hoy fallada
  EA.P.items[ids[1]].prox = '2026-12-13';
  EA.guardar();
  EA.ir('inicio');
  EA.Repaso.iniciar(10, 'SCS');
  const q = L.preguntaActual(A);
  L.responder(A, false, 'seguro');
  L.siguiente(A);
  H.ok(X.falladas[q.id] && X.falladas[q.id].fallos >= 1, 'Repaso de hoy: fallada entra');
  // relampago (regreso tras 3 dias con falladas)
  EA.P.ultimaVisita = '2026-12-10';
  EA.P.relampago = null;
  EA.P.ultimoExamen = 'SCS';
  EA.guardar();
  const antes = JSON.stringify(Object.keys(X.falladas).sort());
  const fl = EA.SRS.fallados()
    .slice(0, 3)
    .map(x => x.id);
  EA.Repaso.relampago();
  H.ok(/relámpago/i.test(L.texto(A)), 'relampago en pantalla');
  const f0 = X.falladas[L.preguntaActual(A).id],
    n0 = f0 ? f0.fallos : 0;
  const q2 = L.preguntaActual(A);
  L.responder(A, false, 'seguro');
  L.siguiente(A);
  H.ok(X.falladas[q2.id] && X.falladas[q2.id].fallos === n0 + 1, 'relampago: fallada suma fallo');
  // medicion en frio: preguntas reservadas (med) falladas entran
  const med = EA.medQ.slice(0, 5);
  H.ok(med.length >= 5 && med.every(x => C.Q[x.id]), 'medicion: las reservadas estan en C.Q (' + med.length + ')');
  EA.ir('examen');
  EA.Quiz.iniciar({
    titulo: 'Medicion',
    items: med,
    modo: 'examen',
    minutos: 5,
    nota: true,
    tipo: 'sim',
    salir: () => EA.ir('inicio'),
    alTerminar: () => {}
  });
  L.clic(A, '#bFin2');
  await tick();
  await tick();
  H.ok(
    med.every(x => X.falladas[x.id] && X.falladas[x.id].noc === hoy),
    'medicion/simulacro: reservadas falladas entran'
  );
  // CLF: no se usan colas
  EA.setExamen('CLF');
  const q3 = EA.todasQ.find(x => !x.fuera && !x.med);
  EA.SRS.reg(q3.id, false, {});
  H.ok(
    Object.keys(EA.P.ex.CLF.falladas || {}).length === 0 && Object.keys(X.falladas).indexOf(q3.id) < 0,
    'CLF: fallar una pregunta no crea colas'
  );
  H.ok(L.errores().length === 0, 'sin errores de consola: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
