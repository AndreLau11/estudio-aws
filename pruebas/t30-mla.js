// Prueba X5: Machine Learning Engineer - Associate (MLA) en la app: Recorrido de 25 modulos, leccion 1 completa, avance al siguiente, mapa, Simulacros sin banco, cambio de examen
const H = require('./h.js'),
  L = H.L;
const ORDEN = [
  's3',
  'analitica',
  'transformacion-datos',
  'caracteristicas-ml',
  'calidad-datos-ml',
  'ia-ml',
  'algoritmos-ml',
  'entrenamiento-ml',
  'ciclo-vida-ml',
  'vigilancia-modelos',
  'seleccion-modelos',
  'entrenar-ajustar-fm',
  'almacen-vectorial',
  'rag-conocimiento',
  'evaluacion-fm',
  'despliegue-inferencia',
  'escalado-balanceo',
  'orquestacion',
  'cicd',
  'agentes-ia',
  'monitoreo',
  'costo-rendimiento-genai',
  'iam',
  'vpc',
  'seguridad-ia'
];
(async () => {
  const A = await L.boot();
  const EA = A.EA;
  L.dia(A, '2026-12-23', 10);
  EA.crearPerfil('sap', '🙂');
  EA.entrar('sap');
  EA.P.guia = EA.hoy();
  H.ok(EA.ids.includes('MLA'), 'MLA esta entre los examenes activos: ' + EA.ids.join(','));
  EA.ir('inicio');
  H.ok(/MLA-C02|Machine Learning Engineer/.test(L.texto(A)), 'inicio muestra el examen MLA');
  EA.setExamen('MLA');
  H.ok(EA.exId === 'MLA', 'EA.setExamen("MLA")');
  EA.ui.tab = 'rec';
  EA.ui.mapa = false;
  EA.ir('examen');
  // Recorrido: 25 modulos en orden, "Continua aqui" en s3
  H.eq(
    EA.D.modulos.map(m => m.id),
    ORDEN,
    'Recorrido: 25 modulos en el orden de la especificacion'
  );
  H.ok(
    EA.D.modulos.every(m => m.tiene_leccion),
    'los 25 modulos tienen leccion'
  );
  const tx0 = L.texto(A);
  H.ok(/Continúa aquí/.test(tx0), 'Recorrido muestra "Continua aqui"');
  const bc = L.$(A, '#bCont');
  H.ok(bc && bc.dataset.id === 's3', 'Continua aqui apunta a s3 (' + (bc && bc.dataset.id) + ')');
  H.ok(/1\. /.test(tx0) && /2\. /.test(tx0), 'lista numerada de modulos (1. Organizations, 2. ...)');
  // Leccion 1: calentamiento
  L.clic(A, '#bCont');
  H.ok(L.texto(A).includes('Dónde guardar los datos de ML y cómo los lee el entrenamiento'), 'portada de la leccion 1');
  L.clic(A, '#go');
  const Lec = EA.EX.MLA.D.lecciones['s3'];
  const norm = L.norm;
  for (let i = 0; i < Lec.calentamiento.length; i++) {
    const q = A.doc.querySelector('#qc .q');
    H.ok(!!q, 'calentamiento ' + (i + 1) + ' en pantalla');
    if (!q) break;
    const c = Lec.calentamiento.find(x => norm(x.pregunta) === norm(q.textContent));
    H.ok(!!c, '  pregunta del calentamiento reconocida');
    c.correctas.forEach(k => A.doc.querySelector('.opt[data-k="' + k + '"]').click());
    A.doc.querySelector('.cf[data-c="seguro"]').click();
    if (i === 0) H.ok(/Imagínalo/.test(L.texto(A)), '  la explicacion muestra "🏠 Imagínalo" (con tilde)');
    L.siguiente(A);
  }
  H.ok(/Calentamiento listo: 4\/4/.test(L.texto(A)), 'calentamiento terminado 4/4');
  L.clic(A, '#go');
  // Tarjetas y practica libre
  let vistoCasa = false,
    n = 0,
    tarjetas = 0,
    libres = 0;
  while (n++ < 40) {
    if (A.doc.querySelector('#ver')) {
      // tarjeta
      tarjetas++;
      if (/🏠/.test(L.texto(A)) && /Imagínalo/.test(L.texto(A))) vistoCasa = true;
      L.clic(A, '#ver');
      L.clic(A, '#sig');
    } else if (A.doc.querySelector('#resp')) {
      // practica libre
      libres++;
      const ta = A.doc.querySelector('#resp');
      ta.value = 'mi respuesta de prueba';
      ta.dispatchEvent(new A.w.Event('input'));
      L.clic(A, '#revelar');
      L.clic(A, '#siL');
      L.clic(A, '#seguir');
    } else break;
  }
  H.eq(
    [tarjetas, libres],
    [Lec.tarjetas.length, Lec.practica.length],
    'tarjetas (' + Lec.tarjetas.length + ') y practicas libres (' + Lec.practica.length + ') recorridas'
  );
  H.ok(vistoCasa, 'las tarjetas muestran "🏠 Imagínalo" en pantalla');
  // Pares
  H.ok(/Pares que se confunden/.test(L.texto(A)), 'pantalla de pares');
  H.ok(L.norm(L.texto(A)).includes(L.norm(EA.fmt ? Lec.pares[0].a : Lec.pares[0].a)), 'los pares de la leccion 1 se ven');
  L.clic(A, '#go');
  // Mini examen: 5 preguntas, todas bien
  for (let i = 0; i < 5; i++) {
    L.responder(A, true, 'seguro');
    L.siguiente(A);
  }
  H.ok(/Edificio encendido|Aprobado/.test(L.texto(A)), 'mini examen aprobado: edificio encendido');
  H.ok(EA.P.ex.MLA.mods['s3'] && EA.P.ex.MLA.mods['s3'].estado === 'dominado', 'modulo 1 dominado en el perfil de MLA');
  // Avance al siguiente
  L.clic(A, '#av');
  H.ok(
    /Imagínalo|¿/.test(L.texto(A)) && /Planta procesadora con cinta transportadora/i.test(L.texto(A)),
    'avance muestra el siguiente modulo (analitica)'
  );
  EA.ui.tab = 'rec';
  EA.ui.mapa = false;
  EA.ir('examen');
  const bc2 = L.$(A, '#bCont');
  H.ok(bc2 && bc2.dataset.id === 'analitica', 'ahora "Continua aqui" apunta a ia-ml (' + (bc2 && bc2.dataset.id) + ')');
  const est = EA.estados();
  H.ok(
    est['s3'] === 'dom' && est['analitica'] !== 'bloq',
    'estados: 1 dominado, 2 desbloqueado (' + est['s3'] + ',' + est['analitica'] + ')'
  );
  // Mapa de la ciudad
  L.clic(A, '#bMapa');
  H.ok(L.$(A, '.mapa h2') && L.$$(A, '.ed.on').length === 1 && L.$(A, '#edActual'), 'mapa de la ciudad abre: 1 encendido y donde vas');
  L.clic(A, '#bVolverMapa');
  H.ok(/Recorrido por la ciudad/.test(L.texto(A)), 'volver del mapa al recorrido');
  // Simulacros sin banco
  EA.ui.tab = 'sim';
  EA.ir('examen');
  let tx = L.texto(A);
  H.ok(/Simulacros/.test(tx) && /(Se desbloquea|Se abren|abrir)/.test(tx), 'Simulacros: bloqueados con aviso (poca conquista)');
  H.eq([EA.EX.MLA.D.banco.length, EA.EX.MLA.D.medicion.length], [0, 0], 'MLA sin banco y sin medicion (aun)');
  // Se conquistan los 25 modulos por examen directo y se abre Simulacros: no debe fallar y debe avisar que no hay preguntas suficientes
  for (const id of ORDEN) {
    if (EA.P.ex.MLA.mods[id] && EA.P.ex.MLA.mods[id].estado === 'dominado') continue;
    EA.ir('inicio');
    EA.Lesson.abrir(id);
    L.clic(A, '#dir');
    for (let i = 0; i < 5; i++) {
      L.responder(A, true, 'seguro');
      L.siguiente(A);
    }
  }
  H.eq(EA.dominados(), 25, 'los 25 modulos se pueden dominar por examen directo');
  EA.ui.tab = 'sim';
  EA.ir('examen');
  tx = L.texto(A);
  H.ok(/Parte 2 — Simulacros/.test(tx) && !/🔒Se desbloquea/.test(tx), 'Simulacros: se abren tras conquistar el recorrido');
  H.ok(/Medición en frío/.test(tx) && /Faltan|nunca vistas/.test(tx), 'Simulacros muestra la medicion en frio (sin banco reservado)');
  // la medicion en frio avisa que faltan preguntas (toast) y no rompe
  let toast = '';
  const toast0 = EA.toast;
  EA.toast = m => {
    toast = m;
  };
  EA.Sim.iniciar('frio');
  H.ok(/Faltan \d+ preguntas nuevas/.test(toast), 'medicion en frio avisa: "' + toast + '"');
  EA.toast = toast0;
  H.ok(/Simulacros/.test(L.texto(A)), 'sigue en Simulacros tras el aviso');
  // los simulacros con las 65 preguntas de los mini examenes arrancan sin errores (dominio y medio)
  let t2 = '';
  const toast1 = EA.toast;
  EA.toast = m => {
    t2 = m;
  };
  EA.Sim.iniciar('dom', 'MLA-1');
  const arranco = !!L.$(A, '#qc .q');
  console.log('  (simulacro por dominio MLA-1 con solo mini examenes: ' + (arranco ? 'arranca' : 'aviso "' + t2 + '"') + ')');
  H.ok(arranco, 'simulacro por dominio: arranca o avisa que no hay suficientes preguntas, sin error');
  if (arranco) {
    EA.ui.tab = 'sim';
    EA.ir('examen');
  }
  EA.Sim.iniciar('medio');
  const arranco2 = !!L.$(A, '#qc .q');
  console.log('  (simulacro medio: ' + (arranco2 ? 'arranca' : 'aviso "' + t2 + '"') + ')');
  H.ok(arranco2, 'simulacro medio: arranca o avisa, sin error');
  if (arranco2) {
    EA.ui.tab = 'sim';
    EA.ir('examen');
  }
  EA.toast = toast1;
  EA.ui.tab = 'sim';
  EA.ir('examen');
  // Otras pestañas de MLA abren
  for (const t of ['rep', 'cheat', 'est']) {
    EA.ui.tab = t;
    EA.ir('examen');
    H.ok(L.texto(A).length > 100, 'pestana ' + t + ' de MLA abre');
  }
  // cambiar a SCS y volver a MLA
  EA.setExamen('SCS');
  EA.ui.tab = 'rec';
  EA.ir('examen');
  H.ok(/AWS Certified Security|SCS-C0/.test(L.texto(A)), 'cambio a SCS');
  EA.setExamen('MLA');
  EA.ui.tab = 'rec';
  EA.ir('examen');
  H.ok(/MLA-C02/.test(L.texto(A)), 'vuelta a MLA');
  H.ok(
    EA.P.ex.MLA.mods['s3'].estado === 'dominado' && EA.P.ex.SCS.mods && Object.keys(EA.P.ex.SCS.mods).length === 0,
    'el avance de MLA y el de SCS no se mezclan'
  );
  EA.ir('inicio');
  H.ok(/MLA-C02|Machine Learning Engineer/.test(L.texto(A)), 'inicio con MLA avanzado sin errores');
  H.ok(L.errores().length === 0, 'cero errores de consola: ' + L.errores().slice(0, 4).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
