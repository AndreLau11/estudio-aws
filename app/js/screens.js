/* EstudioAWS - pantallas: perfiles, perfil y datos, barra de abajo y menu de la cabecera.
   Lo que comparten las pantallas queda en EA.UI (lo usan rutina.js, inicio.js y examen.js, que se cargan despues) */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND;
  const P0 = (EA.pantallas = {});
  const main = () => EA.main();

  const EMO = {
    'conceptos-nube': '🏢',
    'infra-global': '🗺️',
    iam: '🛂',
    organizations: '🏛️',
    vpc: '🏘️',
    ec2: '🚗',
    'escalado-balanceo': '🍽️',
    lambda: '🚕',
    contenedores: '🚢',
    s3: '🗄️',
    'almacenamiento-archivos': '📚',
    rds: '🗃️',
    dynamodb: '🔢',
    cache: '📝',
    mensajeria: '📮',
    orquestacion: '👷',
    analitica: '🏭',
    'api-gateway': '🪟',
    cognito: '🎫',
    'entrega-contenido': '🏪',
    cifrado: '🔑',
    'servicios-seguridad': '👮',
    monitoreo: '🖥️',
    cicd: '🛠️',
    'iac-plataforma': '📐',
    migracion: '🚚',
    'costos-soporte': '💰',
    'ia-ml': '🤖',
    'servicios-negocio': '🛍️',
    'recuperacion-desastres': '🧯',
    'lago-datos': '📦',
    'transformacion-datos': '🎁',
    'almacen-datos': '🏬',
    'consulta-analitica': '🔎',
    'pruebas-pipeline': '🎭',
    'respuesta-incidentes': '🚑',
    'defensa-perimetral': '🏰',
    'endurecimiento-computo': '🥼',
    'cumplimiento-auditoria': '📜',
    'sdk-cli-apis': '🧰',
    'desarrollo-asistido-ia': '✈️',
    'seguridad-ia': '🛃',
    'fundamentos-ia-ml': '🐕',
    'ciclo-vida-ml': '🌱',
    'conceptos-genai': '✍️',
    'seleccion-modelos': '🎬',
    'ingenieria-prompts': '🧵',
    'almacen-vectorial': '🛒',
    'rag-conocimiento': '📖',
    'agentes-ia': '🤵',
    'entrenar-ajustar-fm': '🎓',
    'evaluacion-fm': '🏆',
    'costo-rendimiento-genai': '🖨️',
    'ia-responsable': '⚖️',
    'systems-manager': '🔧',
    'caracteristicas-ml': '🍳',
    'calidad-datos-ml': '🧺',
    'algoritmos-ml': '💊',
    'entrenamiento-ml': '🏋️',
    'despliegue-inferencia': '🚉',
    'vigilancia-modelos': '⛅',
    'estrategia-ia': '🏦',
    'ventaja-competitiva': '🍎',
    'preparacion-ia': '🛫',
    'cambio-personas': '🤝',
    'escalar-ia': '🚇',
    'tf-iac': '📐',
    'tf-proveedores': '👷',
    'tf-preparar-obra': '🧰',
    'tf-plan-apply': '🏗️',
    'tf-estado': '📒',
    'tf-recursos': '🧱',
    'tf-variables': '📋',
    'tf-expresiones': '🧮',
    'tf-controles-secretos': '🔐',
    'tf-modulos': '🏘️',
    'tf-deriva-importar': '🔎',
    'tf-hcp-flujo': '🏢',
    'tf-hcp-equipos': '🤝',
    'tf-entornos': '🏡',
    'tf-pruebas': '🧪',
    'tf-automatizar': '🤖',
    'tf-identidades': '🎫',
    'tf-asistente-ia': '💡',
    'tf-averias': '🔧',
    'lnx-inicio': '🛎️',
    'lnx-archivos': '🗂️',
    'lnx-permisos': '🗝️',
    'lnx-texto': '🍳',
    'lnx-red-base': '📨',
    'lnx-paquetes': '📦',
    'lnx-servicios': '🧑‍🍳',
    'lnx-logs': '📓',
    'lnx-acceso': '🔑',
    'lnx-disco': '🗄️',
    'lnx-ip': '☎️',
    'lnx-rutas': '🪧',
    'lnx-dns': '📇',
    'lnx-puertos': '🪟',
    'lnx-scripts': '📝',
    'lnx-rendimiento': '⏱️',
    'lnx-web': '💌',
    'lnx-punta-a-punta': '🧭',
    'git-inicio': '🎙️',
    'git-historial': '⏪',
    'git-ramas': '🎚️',
    'git-remoto': '💿',
    'git-equipo': '🎧',
    'py-inicio': '🫙',
    'py-decidir': '🍞',
    'py-repetir': '🥖',
    'py-funciones': '📖',
    'py-datos': '🗂️',
    'py-archivos': '📓',
    'py-errores': '🔥',
    'py-automatizar': '⏰',
    'iat-inicio': '🤖',
    'iat-pedir': '📝',
    'iat-verificar': '🔎',
    'iat-privacidad': '🔐',
    'iat-documentos': '📄',
    'iat-codigo': '💻',
    'iat-agentes': '🗝️',
    'win-inicio': '🛎️',
    'win-objetos': '🧳',
    'win-scripts': '📝',
    'win-remoto': '📡',
    'win-servicios': '🛂',
    'win-eventos': '📒',
    'win-rendimiento': '⏱️',
    'iis-sitios': '🚪',
    'iis-fallas': '🚧',
    'win-punta-a-punta': '🧭',
    'k8s-contenedor': '📦',
    'k8s-imagen': '📐',
    'k8s-compose': '🧩',
    'k8s-cluster': '⚓',
    'k8s-deploy': '🏗️',
    'k8s-red': '🪧',
    'k8s-config': '🔐',
    'k8s-salud': '🩺',
    'k8s-fallas': '🚨',
    'k8s-produccion': '🚢',
    'gha-inicio': '📰',
    'gha-pruebas': '✅',
    'gha-seguridad': '🗝️',
    'gha-aws': '🎫',
    'gha-despliegue': '🚚',
    'obs-inicio': '🌡️',
    'obs-prometheus': '🛰️',
    'obs-promql': '📈',
    'obs-grafana': '🗺️',
    'obs-alertas': '🔔',
    'cos-factura': '🧾',
    'cos-ver': '🔎',
    'cos-reducir': '⚖️',
    'cos-compromisos': '🤝'
  };
  const emo = id => EMO[id] || '🏙️';
  const EMOJIS = ['🙂', '😎', '🤓', '🦊', '🐼', '🦉', '🚀', '🌟', '🐙', '🦄'];
  const META_OPC = [
    { tipo: 'min', valor: 10 },
    { tipo: 'min', valor: 20 },
    { tipo: 'min', valor: 30 },
    { tipo: 'preg', valor: 5 },
    { tipo: 'preg', valor: 10 },
    { tipo: 'preg', valor: 20 }
  ];
  const metaTxt = m => m.valor + (m.tipo === 'min' ? ' min' : ' preguntas');
  const SEM = pct => (pct >= 80 ? 'g' : pct >= 60 ? 'y' : 'r');

  // En el artifact de claude.ai la descarga directa esta bloqueada: se usa la capacidad "downloads"; en local, el enlace de siempre
  async function descargar(nombre, obj) {
    const txt = JSON.stringify(obj, null, 2);
    const cl = window.claude && typeof window.claude.use === 'function' ? window.claude : null;
    if (cl) {
      const dl = await cl.use('downloads').catch(() => null);
      if (!dl) throw new Error('Este visor no permite descargar archivos.');
      try {
        await dl.save({ filename: nombre, data: txt });
        return true;
      } catch (e) {
        if (e && e.code === 'declined') return false;
        throw new Error((e && e.message) || 'No se pudo descargar');
      }
    }
    const blob = new Blob([txt], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
    return true;
  }
  function leerArchivo(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result));
      fr.onerror = () => rej(fr.error);
      fr.readAsText(file);
    });
  }
  // Lee un archivo de «Exportar avance» y entra con ese perfil (desde Perfil o desde la pantalla de perfiles)
  async function importarAvance(input, msg) {
    const f = input.files[0];
    if (!f) return;
    try {
      const o = JSON.parse(await leerArchivo(f));
      const op = o && o.perfil,
        v2 = op && op.ex && typeof op.ex === 'object',
        v1 = op && op.items && typeof op.items === 'object' && op.mods && typeof op.mods === 'object'; // v2: avance por examen (ex); v1: solo CLF
      if (!o || o.tipo !== 'estudioaws-avance' || !op || typeof op.nombre !== 'string' || !(v2 || v1))
        throw new Error('No es un archivo de avance de EstudioAWS');
      const nombre = op.nombre.trim().slice(0, 24);
      if (!nombre) throw new Error('El archivo no trae nombre de perfil');
      op.nombre = nombre;
      if (
        EA.existePerfil(nombre) &&
        !(await EA.confirmar('Ya existe un perfil «' + nombre + '». ¿Reemplazar su avance con el del archivo?'))
      ) {
        msg('Importación cancelada.');
        input.value = '';
        return;
      }
      EA.importarPerfil(op);
      EA.entrar(nombre);
      EA.toast('Avance importado: ' + nombre);
      EA.ir('perfil');
    } catch (e) {
      msg('No se pudo importar: ' + e.message);
    }
    input.value = '';
  }
  function pillsMeta() {
    const m = EA.P.meta;
    return (
      '<div class="pills">' +
      META_OPC.map(
        (o, i) =>
          '<button class="pill' +
          (o.tipo === m.tipo && o.valor === m.valor ? ' on' : '') +
          '" data-meta="' +
          i +
          '">' +
          metaTxt(o) +
          '</button>'
      ).join('') +
      '</div>'
    );
  }
  function ligarMeta(root, refrescar) {
    EA.$$('[data-meta]', root).forEach(
      b =>
        (b.onclick = () => {
          EA.P.meta = Object.assign({}, META_OPC[+b.dataset.meta]);
          EA.guardar();
          EA.hud();
          SND.tap();
          refrescar();
        })
    );
  }

  // ---------- 1. Perfiles ----------
  P0.perfiles = () => {
    if (EA.P) EA.guardar();
    EA.P = null;
    EA.hud();
    const ult = EA.Store.get('estudioaws:ultimo');
    const ps = EA.perfiles().sort((a, b) => (b.nombre === ult) - (a.nombre === ult));
    let emoji = EMOJIS[0];
    main().innerHTML =
      '<div class="card"><h2>🏙️ EstudioAWS</h2><p class="hint">Prepara tus exámenes de certificación (' +
      EA.ids.map(id => esc(EA.EX[id].D.examen.codigo)).join(', ') +
      ') con una ciudad como mapa. Cada persona tiene su perfil y su avance.</p>' +
      EA.Ingles.pastillas() +
      '</div>' +
      (ps.length
        ? '<div class="card"><h3>¿Quién estudia hoy?</h3><div class="prof">' +
          ps
            .map(
              p =>
                '<button data-n="' +
                esc(p.nombre) +
                '"' +
                (p.nombre === ult ? ' autofocus' : '') +
                '><span class="em">' +
                esc(p.emoji || '🙂') +
                '</span><b>' +
                esc(p.nombre) +
                '</b><span class="hint">nivel ' +
                EA.nivel(p.xp || 0) +
                ' · ' +
                (p.xp || 0) +
                ' XP' +
                (p.nombre === ult ? ' · último' : '') +
                '</span></button>'
            )
            .join('') +
          '</div></div>'
        : '') +
      '<div class="card"><h3>Crear perfil</h3><input type="text" id="pn" maxlength="24" placeholder="Tu nombre" autocomplete="off"><div class="emojis" id="emojis">' +
      EMOJIS.map((e, i) => '<button data-e="' + e + '" class="' + (i === 0 ? 'on' : '') + '">' + e + '</button>').join('') +
      '</div><div class="row"><button class="btn" id="crear">Crear y entrar</button><button class="btn ghost" id="impP">Importar avance</button><input type="file" id="impPf" accept=".json,application/json" hidden></div><div id="msgP" class="hint" role="status"></div></div>' +
      EA.Instalar.html();
    EA.$$('.prof button').forEach(
      b =>
        (b.onclick = () => {
          if (EA.entrar(b.dataset.n)) {
            SND.tap();
            EA.ir('inicio');
          } else EA.toast('No se pudo abrir ese perfil');
        })
    );
    EA.$$('#emojis button').forEach(
      b =>
        (b.onclick = () => {
          emoji = b.dataset.e;
          EA.$$('#emojis button').forEach(x => x.classList.toggle('on', x === b));
        })
    );
    const crear = () => {
      const n = EA.$('#pn').value.trim();
      if (!n) {
        EA.toast('Escribe un nombre');
        return;
      }
      if (EA.existePerfil(n)) {
        EA.toast('Ya existe un perfil con ese nombre');
        return;
      }
      EA.crearPerfil(n, emoji);
      EA.entrar(n.slice(0, 24));
      SND.ok();
      EA.ir('inicio');
    };
    EA.$('#crear').onclick = crear;
    EA.Ingles.wire(() => EA.ir('perfiles'));
    EA.Instalar.wire();
    EA.$('#impP').onclick = () => EA.$('#impPf').click();
    EA.$('#impPf').onchange = ev =>
      importarAvance(ev.target, t => {
        EA.$('#msgP').textContent = t;
      });
    EA.$('#pn').onkeydown = e => {
      if (e.key === 'Enter') crear();
    };
  };

  // ---------- Compartido con las demas pantallas ----------
  EA.UI = { main, emo, SEM, metaTxt, pillsMeta, ligarMeta };

  // ---------- 4. Perfil y datos ----------
  // Tarjeta de progreso: lo global + un bloque por examen (examenes.<ID>). Los campos de siempre (modulos, pctCLF,
  // ponderado, mejorSim, listo) siguen siendo los de CLF para que las tarjetas viejas y nuevas se mezclen en el ranking.
  function tarjetaDe(P) {
    const l = EA.nivel(P.xp),
      exs = {};
    EA.ids.forEach(id =>
      EA.conExamen(id, () => {
        const av = EA.avance();
        exs[id] = {
          pct: av.pct,
          dominados: av.dom,
          disponibles: av.disp,
          total: av.total,
          ponderado: EA.ponderado(EA.statsDominios()),
          mejorSim: { medio: EA.Sim.reg('medio').mejor, completo: EA.Sim.reg('completo').mejor, frio: EA.Sim.reg('frio').mejor },
          listo: EA.Sim.listo()
        };
      })
    );
    const c = exs.CLF || exs[EA.ids[0]];
    return {
      tipo: 'estudioaws-tarjeta',
      v: 2,
      nombre: P.nombre,
      emoji: P.emoji,
      fecha: EA.hoy(),
      xp: P.xp,
      nivel: l,
      rango: EA.rango(l),
      racha: EA.rachaVisible(),
      modulos: { dominados: c.dominados, disponibles: c.disponibles, total: c.total },
      pctCLF: c.pct,
      ponderado: c.ponderado,
      mejorSim: c.mejorSim,
      listo: Object.keys(exs).some(id => exs[id].listo),
      insignias: Object.keys(P.insignias).length,
      examenes: exs
    };
  }
  // % de un examen en una tarjeta (nueva o vieja, que solo traia pctCLF); null si la tarjeta no lo tiene
  const pctDe = (c, id) =>
    c.examenes && c.examenes[id]
      ? { pct: +c.examenes[id].pct || 0, listo: !!c.examenes[id].listo }
      : id === 'CLF' && c.pctCLF !== undefined
        ? { pct: +c.pctCLF || 0, listo: !!c.listo }
        : null;
  EA.tarjetaDe = tarjetaDe; // lo usa js/compartido.js (Avance del grupo)
  P0.perfil = () => {
    const P = EA.P;
    if (!P) return EA.ir('perfiles');
    const l = EA.nivel(P.xp);
    const tarjetas = EA.Store.get('estudioaws:tarjetas') || {};
    const mia = tarjetaDe(P);
    const todas = Object.keys(tarjetas)
      .filter(k => k !== P.nombre)
      .map(k => tarjetas[k])
      .concat([mia])
      .sort((a, b) => (+b.xp || 0) - (+a.xp || 0));
    main().innerHTML =
      '<div class="row sp" style="margin-top:0"><h2 style="margin:0">' +
      esc(P.emoji) +
      ' ' +
      esc(P.nombre) +
      ' <small class="hint">nivel ' +
      l +
      ' · ' +
      EA.rango(l) +
      ' · ' +
      P.xp +
      ' XP</small></h2><button class="btn ghost sm" id="bIni">← Inicio</button></div>' +
      '<div class="card"><h3>💾 Mi avance</h3><p class="hint">Se guarda solo en este navegador. Para pasarlo a otra PC o hacer copia, expórtalo.</p><div class="row"><button class="btn" id="exp">Exportar avance (.json)</button><button class="btn ghost" id="impB">Importar avance</button><input type="file" id="imp" accept=".json,application/json" hidden></div><div id="msg" class="hint"></div></div>' +
      EA.Carreras.inicio() +
      EA.Mant.perfil() +
      EA.Instalar.html() +
      '<div class="card"><h3>🏆 Tarjeta de progreso y ranking local</h3><p class="hint">Exporta tu tarjeta, pásasela a tus hermanos e importa las suyas. No necesita internet.</p><div class="row"><button class="btn" id="expT">Exportar mi tarjeta</button><button class="btn ghost" id="impTB">Importar tarjetas</button><input type="file" id="impT" accept=".json,application/json" multiple hidden></div>' +
      '<div class="tscroll"><table class="t" style="margin-top:10px"><tr><th>#</th><th>Perfil</th><th>XP</th><th>Nivel</th>' +
      EA.ids.map(id => '<th>' + esc(id) + '</th>').join('') +
      '<th>Racha</th></tr>' +
      todas
        .map(
          (c, i) =>
            '<tr><td>' +
            (i + 1) +
            '</td><td>' +
            esc(c.emoji || '') +
            ' ' +
            esc(c.nombre) +
            (c.nombre === P.nombre ? ' (tú)' : '') +
            '<div class="hint small">' +
            esc(c.fecha || '') +
            '</div></td><td>' +
            (+c.xp || 0) +
            '</td><td>' +
            (+c.nivel || 0) +
            ' ' +
            esc(c.rango) +
            '</td>' +
            EA.ids
              .map(id => {
                const x = pctDe(c, id);
                return '<td>' + (x ? x.pct + ' %' + (x.listo ? ' 🎓' : '') : '—') + '</td>';
              })
              .join('') +
            '<td>' +
            (+c.racha || 0) +
            '</td></tr>'
        )
        .join('') +
      '</table></div></div>' +
      EA.Extra.htmlReportes() +
      '<div class="card"><h3>🎯 Meta del día</h3>' +
      pillsMeta() +
      '</div>' +
      EA.Ingles.html() +
      EA.Frases.tarjeta().replace('<div class="card">', '<div class="card"><h3>🔑 El inglés del examen</h3>') +
      EA.Frases.idioma() +
      '<div class="card"><h3>🎨 Tema</h3><div class="pills">' +
      [
        ['auto', 'Automático'],
        ['light', 'Claro'],
        ['dark', 'Oscuro']
      ]
        .map(([k, lb]) => '<button class="pill' + (EA.aj.tema === k ? ' on' : '') + '" data-tema="' + k + '">' + lb + '</button>')
        .join('') +
      '</div></div>' +
      '<div class="card"><h3>🏅 Insignias</h3>' +
      EA.INSIGNIAS.map(
        i =>
          '<span class="badge' +
          (P.insignias[i.id] ? '' : ' off') +
          '">' +
          i.ico +
          ' ' +
          esc(i.n) +
          (P.insignias[i.id]
            ? ' <span class="hint small">' + esc(P.insignias[i.id]) + '</span>'
            : '<span class="hint small"> · ' + esc(i.d) + '</span>') +
          '</span>'
      ).join('') +
      '</div>' +
      '<div class="row"><button class="btn ghost" id="cambiar">Cambiar de perfil</button><button class="btn ghost" id="borrar">Eliminar este perfil</button></div>';
    EA.$('#bIni').onclick = () => EA.ir('inicio');
    EA.$('#cambiar').onclick = () => EA.ir('perfiles');
    ligarMeta(main(), () => EA.ir('perfil'));
    EA.Extra.wireReportes(() => EA.ir('perfil'));
    EA.Frases.wire();
    EA.Frases.wireIdioma();
    EA.Ingles.wire(() => EA.ir('perfil'));
    EA.Carreras.wireInicio();
    EA.Mant.wirePerfil();
    EA.Instalar.wire();
    EA.$$('[data-tema]').forEach(
      b =>
        (b.onclick = () => {
          EA.aj.tema = b.dataset.tema;
          EA.guardarAjustes();
          EA.aplicarTema();
          EA.ir('perfil');
        })
    );
    const msg = t => {
      EA.$('#msg').textContent = t;
    };
    EA.$('#exp').onclick = async () => {
      EA.guardar();
      try {
        const ok = await descargar('estudioaws-avance-' + P.nombre.replace(/[^\w-]+/g, '_') + '-' + EA.hoy() + '.json', {
          tipo: 'estudioaws-avance',
          version: 2,
          exportado: new Date().toISOString(),
          perfil: EA.P
        });
        msg(ok ? 'Listo: se descargó el archivo de avance.' : 'Descarga cancelada.');
      } catch (e) {
        msg('No se pudo exportar: ' + e.message);
      }
    };
    EA.$('#impB').onclick = () => EA.$('#imp').click();
    EA.$('#imp').onchange = ev => importarAvance(ev.target, msg);
    EA.$('#expT').onclick = async () => {
      try {
        const ok = await descargar('estudioaws-tarjeta-' + P.nombre.replace(/[^\w-]+/g, '_') + '.json', mia);
        msg(ok ? 'Listo: se descargó tu tarjeta.' : 'Descarga cancelada.');
      } catch (e) {
        msg('No se pudo exportar: ' + e.message);
      }
    };
    EA.$('#impTB').onclick = () => EA.$('#impT').click();
    EA.$('#impT').onchange = async ev => {
      let n = 0,
        mal = 0;
      const cur = EA.Store.get('estudioaws:tarjetas') || {};
      for (const f of Array.from(ev.target.files)) {
        try {
          const o = JSON.parse(await leerArchivo(f));
          if (!o || o.tipo !== 'estudioaws-tarjeta' || typeof o.nombre !== 'string' || typeof o.xp !== 'number') throw new Error('formato');
          cur[o.nombre] = o;
          n++;
        } catch (e) {
          mal++;
        }
      }
      EA.Store.set('estudioaws:tarjetas', cur);
      EA.toast('Tarjetas importadas: ' + n + (mal ? ' (' + mal + ' inválidas)' : ''));
      ev.target.value = '';
      EA.ir('perfil');
    };
    EA.$('#borrar').onclick = async () => {
      if (
        !(await EA.confirmar(
          '¿Eliminar el perfil «' + P.nombre + '» y todo su avance de este navegador? (Exporta antes si quieres conservarlo.)'
        ))
      )
        return;
      EA.eliminarPerfil(P.nombre);
      EA.ir('perfiles');
    };
  };

  // ---------- 5. Barra fija de abajo y menú de la cabecera ----------
  // La barra se esconde en el simulacro y mientras hay una pregunta o una fila de botones fija (ahí abajo mandan esos botones);
  // entonces la cabecera queda pegada arriba con 🏠, así siempre hay salida.
  const Barra = (EA.Barra = {});
  const nav = document.getElementById('barra'),
    hud = document.getElementById('hud');
  Barra.pintar = () => {
    if (!nav || !hud) return;
    const m = main(),
      enAccion = !!EA.P && (!!EA.bloqueo || !!EA.$('#qc,.acciones', m));
    const ver = !!EA.P && !hud.hidden && !enAccion;
    if (nav.hidden === ver) nav.hidden = !ver;
    const cl = document.documentElement.classList;
    cl.toggle('con-barra', ver);
    cl.toggle('en-accion', enAccion);
    const tab = EA.$('.tabs .tab.on', m);
    const act = EA.$('#bSeguir', m)
      ? 'hoy'
      : tab
        ? tab.dataset.tab === 'rep'
          ? 'rep'
          : 'rec'
        : EA.$('.steps', m)
          ? 'rec'
          : EA.$('#reportes', m)
            ? 'perfil'
            : '';
    EA.$$('[data-nav]', nav).forEach(b => {
      if (b.dataset.nav === act) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  };
  const DESTINO = {
    hoy: () => EA.ir('inicio'),
    rec: () => {
      const id = EA.Rutina.miExamen();
      if (!id) return EA.ir('inicio');
      EA.ui.tab = 'rec';
      EA.ui.mapa = false;
      EA.entrarExamen(id);
    },
    rep: () => {
      // el examen propio; si no tiene nada vencido, el que sí tenga
      const e = EA.Rutina.estado(),
        mio = EA.Rutina.examenBase(),
        n = EA.conExamen(mio, () => EA.SRS.vencidos().length);
      EA.setExamen(n || !e.repasoExamen ? mio : e.repasoExamen);
      EA.ui.tab = 'rep';
      EA.ui.mapa = false;
      EA.ir('examen');
    },
    perfil: () => EA.ir('perfil')
  };
  if (nav && hud) {
    EA.$$('[data-nav]', nav).forEach(
      b =>
        (b.onclick = async () => {
          if (EA.bloqueo && !(await EA.confirmar(EA.bloqueo))) return;
          if (!EA.P) return EA.ir('perfiles');
          SND.tap();
          DESTINO[b.dataset.nav]();
        })
    );
    const mas = document.getElementById('bMas');
    const menu = abrir => {
      hud.classList.toggle('menu', abrir);
      mas.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    };
    mas.onclick = () => menu(!hud.classList.contains('menu'));
    // se cierra al elegir una pantalla o al tocar fuera (el sonido deja el menú abierto para ver el cambio)
    document.addEventListener(
      'click',
      ev => {
        if (hud.classList.contains('menu') && (!hud.contains(ev.target) || ev.target.closest('#bGuia,#bPerfil,#bHome,#nube-est')))
          menu(false);
      },
      true
    );
    new MutationObserver(Barra.pintar).observe(main(), { childList: true, subtree: true });
  }
})();
