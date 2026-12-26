// Prueba X5: Generative AI Developer - Professional (AIP) en la app: Recorrido de 20 modulos, leccion 1 completa, avance al siguiente, mapa, Simulacros sin banco, cambio de examen
const H = require('./h.js'),
  L = H.L;
const ORDEN = [
  'conceptos-genai',
  'ia-ml',
  'seleccion-modelos',
  'entrenar-ajustar-fm',
  'ingenieria-prompts',
  'analitica',
  'almacen-vectorial',
  'rag-conocimiento',
  'agentes-ia',
  'orquestacion',
  'lambda',
  'api-gateway',
  'cicd',
  'desarrollo-asistido-ia',
  'seguridad-ia',
  'evaluacion-fm',
  'ia-responsable',
  'cumplimiento-auditoria',
  'costo-rendimiento-genai',
  'monitoreo'
];
(async () => {
  const A = await L.boot();
  const EA = A.EA;
  L.dia(A, '2026-12-23', 10);
  EA.crearPerfil('sap', '🙂');
  EA.entrar('sap');
  EA.P.guia = EA.hoy();
  H.ok(EA.ids.includes('AIP'), 'AIP esta entre los examenes activos: ' + EA.ids.join(','));
  EA.ir('inicio');
  H.ok(/AIP-C01|Generative AI Developer - Professional/.test(L.texto(A)), 'inicio muestra el examen AIP');
  EA.setExamen('AIP');
  H.ok(EA.exId === 'AIP', 'EA.setExamen("AIP")');
  EA.ui.tab = 'rec';
  EA.ui.mapa = false;
  EA.ir('examen');
  // Recorrido: 20 modulos en orden, "Continua aqui" en conceptos-genai
  H.eq(
    EA.D.modulos.map(m => m.id),
    ORDEN,
    'Recorrido: 20 modulos en el orden de la especificacion'
  );
  H.ok(
    EA.D.modulos.every(m => m.tiene_leccion),
    'los 20 modulos tienen leccion'
  );
  const tx0 = L.texto(A);
  H.ok(/Continúa aquí/.test(tx0), 'Recorrido muestra "Continua aqui"');
  const bc = L.$(A, '#bCont');
  H.ok(bc && bc.dataset.id === 'conceptos-genai', 'Continua aqui apunta a conceptos-genai (' + (bc && bc.dataset.id) + ')');
  H.ok(/1\. /.test(tx0) && /2\. /.test(tx0), 'lista numerada de modulos (1. Organizations, 2. ...)');
  // Leccion 1: calentamiento
  L.clic(A, '#bCont');
  H.ok(L.texto(A).includes('Llamar al modelo: formato, tokens, parámetros y ventana de contexto'), 'portada de la leccion 1');
  L.clic(A, '#go');
  const Lec = EA.EX.AIP.D.lecciones['conceptos-genai'];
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
  H.ok(/maxTokens/.test(L.texto(A)), 'los pares de la leccion 1 se ven');
  L.clic(A, '#go');
  // Mini examen: 5 preguntas, todas bien
  for (let i = 0; i < 5; i++) {
    L.responder(A, true, 'seguro');
    L.siguiente(A);
  }
  H.ok(/Edificio encendido|Aprobado/.test(L.texto(A)), 'mini examen aprobado: edificio encendido');
  H.ok(
    EA.P.ex.AIP.mods['conceptos-genai'] && EA.P.ex.AIP.mods['conceptos-genai'].estado === 'dominado',
    'modulo 1 dominado en el perfil de AIP'
  );
  // Avance al siguiente
  L.clic(A, '#av');
  H.ok(/Imagínalo|¿/.test(L.texto(A)) && /Agencia de int[eé]rpretes/i.test(L.texto(A)), 'avance muestra el siguiente modulo (ia-ml)');
  EA.ui.tab = 'rec';
  EA.ui.mapa = false;
  EA.ir('examen');
  const bc2 = L.$(A, '#bCont');
  H.ok(bc2 && bc2.dataset.id === 'ia-ml', 'ahora "Continua aqui" apunta a ia-ml (' + (bc2 && bc2.dataset.id) + ')');
  const est = EA.estados();
  H.ok(
    est['conceptos-genai'] === 'dom' && est['ia-ml'] !== 'bloq',
    'estados: 1 dominado, 2 desbloqueado (' + est['conceptos-genai'] + ',' + est['ia-ml'] + ')'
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
  H.eq([EA.EX.AIP.D.banco.length, EA.EX.AIP.D.medicion.length], [0, 0], 'AIP sin banco y sin medicion (aun)');
  // Se conquistan los 20 modulos por examen directo y se abre Simulacros: no debe fallar y debe avisar que no hay preguntas suficientes
  for (const id of ORDEN) {
    if (EA.P.ex.AIP.mods[id] && EA.P.ex.AIP.mods[id].estado === 'dominado') continue;
    EA.ir('inicio');
    EA.Lesson.abrir(id);
    L.clic(A, '#dir');
    for (let i = 0; i < 5; i++) {
      L.responder(A, true, 'seguro');
      L.siguiente(A);
    }
  }
  H.eq(EA.dominados(), 20, 'los 20 modulos se pueden dominar por examen directo');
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
  EA.Sim.iniciar('dom', 'AIP-1');
  const arranco = !!L.$(A, '#qc .q');
  console.log('  (simulacro por dominio AIP-1 con solo mini examenes: ' + (arranco ? 'arranca' : 'aviso "' + t2 + '"') + ')');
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
  // Otras pestañas de AIP abren
  for (const t of ['rep', 'cheat', 'est']) {
    EA.ui.tab = t;
    EA.ir('examen');
    H.ok(L.texto(A).length > 100, 'pestana ' + t + ' de AIP abre');
  }
  // cambiar a SCS y volver a AIP
  EA.setExamen('SCS');
  EA.ui.tab = 'rec';
  EA.ir('examen');
  H.ok(/AWS Certified Security|SCS-C0/.test(L.texto(A)), 'cambio a SCS');
  EA.setExamen('AIP');
  EA.ui.tab = 'rec';
  EA.ir('examen');
  H.ok(/AIP-C01/.test(L.texto(A)), 'vuelta a AIP');
  H.ok(
    EA.P.ex.AIP.mods['conceptos-genai'].estado === 'dominado' && EA.P.ex.SCS.mods && Object.keys(EA.P.ex.SCS.mods).length === 0,
    'el avance de AIP y el de SCS no se mezclan'
  );
  EA.ir('inicio');
  H.ok(/AIP-C01|Generative AI Developer - Professional/.test(L.texto(A)), 'inicio con AIP avanzado sin errores');
  H.ok(L.errores().length === 0, 'cero errores de consola: ' + L.errores().slice(0, 4).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
