/* EstudioAWS - "¿Qué quiero ser?": rutas de carrera que ordenan los exámenes y rutas de la app.
   No guarda avance propio: lo lee de cada examen (temas conquistados) y de las certificaciones ganadas (js/mantener.js). */
(function () {
  'use strict';
  const EA = window.EA,
    esc = EA.esc,
    SND = EA.SND;
  const C = (EA.Carreras = {});

  // Lo que todavía no tiene lecciones. Cuando exista un examen con ese id, la app usa el de verdad
  const PRONTO = {
    LNX: 'Linux y redes',
    ISO: 'ISO 27001',
    IA: 'Trabajar con IA',
    GIT: 'Git',
    PY: 'Python para automatizar',
    K8S: 'Kubernetes',
    SQL: 'Bases de datos y SQL',
    API: 'APIs',
    WEB: 'HTML, CSS y JavaScript',
    REACT: 'React',
    MOV: 'Apps móviles'
  };
  // [id, para qué sirve en esa carrera], en el orden recomendado
  C.LISTA = [
    {
      id: 'infra',
      ico: '🛡️',
      n: 'Infraestructura y seguridad',
      d: 'Mantienes los servidores y la red funcionando, y decides cómo protegerlos.',
      base: [
        ['LNX', 'Entender qué pasa dentro de un servidor y por qué no llega la red'],
        ['WIN', 'Mantener servidores Windows y arreglar un 500 o un 503'],
        ['CLF', 'Conocer los servicios de AWS'],
        ['GIT', 'Guardar y revisar cada cambio'],
        ['PY', 'Automatizar lo que se repite']
      ],
      esp: [
        ['SAA', 'Diseñar sistemas que aguanten fallas'],
        ['SCS', 'Proteger cuentas, datos y accesos'],
        ['TFA', 'Dejar la infraestructura escrita y revisable'],
        ['GHA', 'Que Terraform se revise y se aplique solo'],
        ['ISO', 'Ordenar los controles y pasar auditorías']
      ],
      mas: [
        ['K8S', 'Operar aplicaciones en contenedores'],
        ['OBS', 'Enterarte de una falla antes que el cliente'],
        ['TFP', 'Llevar Terraform a varios equipos y a producción'],
        ['COS', 'Saber qué se gasta y qué se puede reducir'],
        ['IA', 'Usar IA para avanzar más rápido sin filtrar datos'],
        ['SAP', 'Diseñar para empresas con muchas cuentas']
      ]
    },
    {
      id: 'devops',
      ico: '♾️',
      n: 'DevOps',
      d: 'Llevas los cambios a producción de forma automática y sin sustos.',
      base: [
        ['LNX', 'Casi todo lo que vas a desplegar corre en Linux'],
        ['GIT', 'Guardar y revisar cada cambio'],
        ['CLF', 'Conocer los servicios de AWS'],
        ['PY', 'Automatizar lo que se repite']
      ],
      esp: [
        ['DVA', 'Entender las aplicaciones que despliegas'],
        ['TFA', 'Crear la infraestructura con código'],
        ['GHA', 'Probar y desplegar cada cambio en automático'],
        ['K8S', 'Operar aplicaciones en contenedores'],
        ['SOA', 'Vigilar, recuperar y mantener en marcha']
      ],
      mas: [
        ['OBS', 'Enterarte de una falla antes que el cliente'],
        ['IA', 'Revisar lo que la IA escribe antes de desplegarlo'],
        ['DOP', 'Automatizar entregas grandes de punta a punta']
      ]
    },
    {
      id: 'datos',
      ico: '🧠',
      n: 'Datos e IA',
      d: 'Preparas los datos y construyes soluciones con inteligencia artificial.',
      base: [
        ['CLF', 'Conocer los servicios de AWS'],
        ['PY', 'El lenguaje más usado para trabajar con datos'],
        ['SQL', 'Pedirle a una base de datos justo lo que necesitas']
      ],
      esp: [
        ['AIF', 'Entender qué puede y qué no puede hacer la IA'],
        ['DEA', 'Mover y ordenar datos a gran escala'],
        ['MLA', 'Entrenar modelos y ponerlos a trabajar']
      ],
      mas: [
        ['AIP', 'Construir aplicaciones con IA generativa'],
        ['AIB', 'Explicar el valor de la IA a un negocio']
      ]
    },
    {
      id: 'backend',
      ico: '⚙️',
      n: 'Backend',
      d: 'Construyes la parte que no se ve: reglas, datos y conexiones entre sistemas.',
      base: [
        ['LNX', 'Saber dónde corre tu programa'],
        ['GIT', 'Guardar y revisar cada cambio'],
        ['PY', 'Aprender a programar con un lenguaje claro']
      ],
      esp: [
        ['SQL', 'Guardar y consultar datos'],
        ['API', 'Conectar sistemas entre sí'],
        ['CLF', 'Conocer los servicios de AWS'],
        ['DVA', 'Construir y desplegar aplicaciones en AWS']
      ],
      mas: [
        ['K8S', 'Operar aplicaciones en contenedores'],
        ['IA', 'Revisar el código que la IA propone']
      ]
    },
    {
      id: 'frontend',
      ico: '📱',
      n: 'Frontend y móviles',
      d: 'Construyes lo que la gente ve y toca, en la web y en el teléfono.',
      base: [
        ['WEB', 'La base de toda página'],
        ['GIT', 'Guardar y revisar cada cambio']
      ],
      esp: [
        ['REACT', 'Armar pantallas por piezas'],
        ['MOV', 'Llevar tu app al teléfono']
      ],
      mas: [['IA', 'Revisar el código que la IA propone']]
    }
  ];
  const TRAMOS = [
    ['base', 'Primero, la base'],
    ['esp', 'Tu especialidad'],
    ['mas', 'Para destacar']
  ];
  C.ids = C.LISTA.map(c => c.id);
  const de = id => C.LISTA.find(c => c.id === id);

  const nombre = id =>
    EA.EX[id] ? EA.sinMarca(EA.EX[id].D.examen.nombre).replace(/ - (Associate|Professional|Specialty)$/, '') : PRONTO[id] || id;
  // Estado de un paso: pronto (sin lecciones) · ganada · hecho (todos los temas) · va (empezado) · falta
  C.paso = id => {
    if (!EA.EX[id]) return { id, k: 'pronto' };
    const total = EA.EX[id].D.modulos.filter(m => m.tiene_leccion).length,
      temas = EA.conExamen(id, EA.logros).temas;
    const k = EA.Mant.ganada(id) ? 'ganada' : total && temas >= total ? 'hecho' : temas ? 'va' : 'falta';
    return { id, k, temas, total };
  };
  // Lo que sigue: el examen con fecha si es de esta carrera; si no, el primero disponible sin terminar
  C.calc = c => {
    const pasos = TRAMOS.flatMap(t => c[t[0]]).map(p => C.paso(p[0])),
      listo = p => p.k === 'ganada' || p.k === 'hecho',
      abiertos = pasos.filter(p => p.k === 'va' || p.k === 'falta'),
      pl = EA.P.plan;
    const conFecha = pl && EA.diasEntre(EA.hoy(), pl.fecha) >= 0 && abiertos.find(p => p.id === pl.ex);
    return { pasos, hechos: pasos.filter(listo).length, total: pasos.length, sigue: conFecha || abiertos[0] || null };
  };

  const MARCA = { ganada: '🎓', hecho: '✅', pronto: '🔒' };
  const estado = p =>
    p.k === 'ganada'
      ? 'Certificación ganada'
      : p.k === 'hecho'
        ? 'Todos los temas listos'
        : p.k === 'pronto'
          ? 'Próximamente'
          : p.temas + ' de ' + p.total + ' temas';
  const pasoHtml = (p, para, n, sigue) =>
    '<li><button type="button" class="cp cp-' +
    p.k +
    (sigue ? ' cp-sigue' : '') +
    '"' +
    (p.k === 'pronto' ? ' disabled' : ' data-paso="' + p.id + '"') +
    '><span class="cp-n" aria-hidden="true">' +
    (MARCA[p.k] || n) +
    '</span><span class="cp-tx">' +
    (sigue ? '<span class="cp-ya">Sigue este</span>' : '') +
    '<b>' +
    esc(nombre(p.id)) +
    '</b><span class="cp-para">' +
    esc(para) +
    '</span></span><span class="cp-e">' +
    estado(p) +
    '</span></button></li>';

  EA.pantallas.carrera = () => {
    if (!EA.P) return EA.ir('perfiles');
    const c = de(EA.ui.carrera) || de(EA.P.carrera) || C.LISTA[0],
      r = C.calc(c),
      mia = EA.P.carrera === c.id;
    let n = 0;
    EA.main().innerHTML =
      '<div class="row" style="margin-top:0"><button class="btn ghost sm" id="crVolver">← Volver</button></div>' +
      '<h2 style="margin-bottom:4px">🧭 ¿Qué quiero ser?</h2><p class="hint" style="margin-top:0">Elige una carrera y mira qué estudiar y en qué orden.</p>' +
      '<div class="crs" role="group" aria-label="Carreras">' +
      C.LISTA.map(
        x =>
          '<button type="button" class="cr' +
          (x === c ? ' on' : '') +
          '" data-carrera="' +
          x.id +
          '" aria-pressed="' +
          (x === c) +
          '"><span aria-hidden="true" class="noexp">' +
          x.ico +
          '</span><b>' +
          esc(x.n) +
          '</b>' +
          (EA.P.carrera === x.id ? '<small>Tu carrera</small>' : '') +
          '</button>'
      ).join('') +
      '</div><div class="card" id="crDet"><h3 style="margin-top:0">' +
      esc(c.n) +
      '</h3><p style="margin-top:0">' +
      esc(c.d) +
      '</p><div class="bar ok" aria-hidden="true"><i style="width:' +
      EA.pct(r.hechos, r.total) +
      '%"></i></div><div class="hint">' +
      r.hechos +
      ' de ' +
      r.total +
      ' pasos listos</div>' +
      (mia
        ? '<div class="key">Esta es tu carrera. El siguiente paso sale en el inicio.</div>'
        : '<div class="row"><button class="btn" id="crMia">Quiero ser esto</button></div>') +
      TRAMOS.map(
        t =>
          '<h4 class="cp-t">' +
          t[1] +
          '</h4><ol class="cps">' +
          c[t[0]].map(p => pasoHtml(r.pasos[n++], p[1], n, r.sigue && r.sigue.id === p[0])).join('') +
          '</ol>'
      ).join('') +
      (r.pasos.some(p => p.k === 'pronto')
        ? '<p class="hint small">Lo que dice «Próximamente» aún no tiene lecciones. Puedes avanzar con lo demás.</p>'
        : '') +
      '</div>';
    EA.$('#crVolver').onclick = () => EA.ir('inicio');
    EA.$$('[data-carrera]').forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          EA.ui.carrera = b.dataset.carrera;
          EA.ir('carrera');
          EA.$('[data-carrera="' + b.dataset.carrera + '"]').focus();
        })
    );
    if (EA.$('#crMia'))
      EA.$('#crMia').onclick = () => {
        SND.tap();
        EA.P.carrera = c.id;
        EA.guardar();
        EA.ir('carrera');
      };
    EA.$$('[data-paso]').forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          EA.entrarExamen(b.dataset.paso);
        })
    );
  };

  // Tarjeta del inicio: invitación si no eligió; si ya eligió, cuánto lleva y qué sigue
  C.inicio = () => {
    const c = de(EA.P.carrera);
    if (!c) return '<button class="btn ghost cinco" id="crIr">🧭 ¿Qué quiero ser? Elige tu carrera</button>';
    const r = C.calc(c);
    return (
      '<button type="button" class="card crmia" id="crIr"><span class="chip">🧭 Tu carrera</span><span class="crmia-n">' +
      esc(c.n) +
      '</span><span class="bar ok"><i style="width:' +
      EA.pct(r.hechos, r.total) +
      '%"></i></span><span class="hint">' +
      r.hechos +
      ' de ' +
      r.total +
      ' pasos listos</span>' +
      (r.sigue ? '<span class="crmia-s"><span>Sigue:</span> <b>' + esc(nombre(r.sigue.id)) + '</b></span>' : '') +
      '</button>'
    );
  };
  C.wireInicio = () => {
    EA.$('#crIr').onclick = () => {
      SND.tap();
      EA.ui.carrera = null;
      EA.ir('carrera');
    };
  };
})();
