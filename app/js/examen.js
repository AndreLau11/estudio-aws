/* EstudioAWS - pantalla de un examen: Recorrido, Simulacros, Repaso, Cual es cual, Cheat-sheet y Estadisticas */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND,
    P0 = EA.pantallas;
  const { main, emo, SEM, recuerdaSecciones, seccion } = EA.UI;

  // ---------- 3. Dashboard del examen (el actual: CLF o SAA) ----------
  // Abre el dashboard de un examen (desde el inicio); al cambiar de examen vuelve a la pestana Recorrido.
  EA.entrarExamen = id => {
    if (EA.exId !== id) {
      EA.ui.tab = 'rec';
      EA.ui.filtroCheat = 'todas';
    }
    if (!EA.setExamen(id)) return;
    EA.ir('examen');
  };
  const TABS = [
    ['rec', '🗺️ Recorrido'],
    ['sim', '📝 Simulacros'],
    ['rep', '🔁 Repaso'],
    ['comp', '⚖️ ¿Cuál es cuál?'],
    ['cheat', '📌 Cheat-sheet'],
    ['est', '📊 Estadísticas']
  ];
  P0.examen = () => {
    const P = EA.P;
    if (!P) return EA.ir('perfiles');
    EA.ui.desde = 'examen';
    const tab = EA.ui.tab || 'rec';
    const lg = EA.logros(),
      venc = EA.SRS.vencidos().length;
    main().innerHTML =
      '<div class="row sp cab-ex" style="margin-top:0"><div><h2 style="margin:0">' +
      esc(EA.D.examen.nombre) +
      '</h2><div class="hint">' +
      esc(EA.D.examen.codigo) +
      ' · ⭐ ' +
      lg.temas +
      ' temas conquistados · ' +
      lg.resp +
      ' preguntas respondidas</div></div><button class="btn ghost sm" id="bIni">← Inicio</button></div>' +
      (EA.Mant.ganada(EA.exId) ? '<div class="ya-ganada">🎓 ¡Ya ganaste esta certificación!</div>' : '') +
      EA.Ingles.aviso(EA.exId) +
      '<div style="margin:8px 0 12px"></div>' +
      '<div class="tabs">' +
      TABS.map(
        ([k, lb]) =>
          '<button class="tab' +
          (k === tab ? ' on' : '') +
          '" data-tab="' +
          k +
          '">' +
          lb +
          (k === 'rep' && venc ? ' (' + venc + ')' : '') +
          '</button>'
      ).join('') +
      '</div><div id="tabBody"></div>';
    EA.$('#bIni').onclick = () => {
      EA.ui.mapa = false;
      EA.ir('inicio');
    };
    EA.$$('.tab').forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          EA.ui.tab = b.dataset.tab;
          EA.ui.mapa = false;
          P0.examen();
        })
    );
    const body = EA.$('#tabBody');
    ({ rec: tabRecorrido, sim: tabSim, rep: tabRepaso, comp: EA.Duelos.tab, cheat: tabCheat, est: tabStats })[tab](body);
  };

  function bloqueador(est) {
    return EA.D.modulos.find(m => m.tiene_leccion && est[m.id] !== 'dom');
  }

  function modalMod(id) {
    const m = EA.modById[id],
      est = EA.estados(),
      e = est[id],
      ms = EA.P.mods[id];
    const L = EA.D.lecciones[id];
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    const chip = {
      prep: '<span class="chip warn">En preparación</span>',
      bloq: '<span class="chip">🔒 Bloqueado</span>',
      disp: '<span class="chip">Disponible</span>',
      curso: '<span class="chip">En curso</span>',
      dom: '<span class="chip ok">✅ Dominado</span>'
    }[e];
    let cuerpo = '';
    if (e === 'prep')
      cuerpo =
        '<p>Este módulo aún no tiene lección: está en preparación. No bloquea el recorrido: puedes seguir con los demás.</p><div class="row"><button class="btn ghost" id="mC">Cerrar</button></div>';
    else {
      const bl = bloqueador(est);
      cuerpo =
        '<p class="hint">' +
        esc(L.objetivo) +
        '</p>' +
        (e === 'bloq'
          ? '<p>Se desbloquea al dominar el módulo anterior (<b>' +
            esc(bl ? bl.nombre : '') +
            '</b>). Si ya lo sabes, puedes saltar con examen directo.</p>'
          : '') +
        (ms && ms.mejor ? '<p class="hint">Mejor mini examen: ' + ms.mejor + ' %</p>' : '') +
        '<div class="row">' +
        (e === 'bloq'
          ? ''
          : '<button class="btn" id="mGo">' +
            (e === 'dom' ? 'Repasar la lección' : e === 'curso' ? 'Continuar la lección' : 'Empezar la lección') +
            '</button>') +
        '<button class="btn ghost" id="mDir">' +
        (e === 'dom' ? 'Repetir el mini examen' : 'Ya lo sé: examen directo') +
        '</button><button class="btn ghost" id="mC">Cerrar</button></div>' +
        // reglas del cheat-sheet del modulo (solo si ya lo trabajaste: en curso o dominado)
        ((e === 'dom' || e === 'curso') && L.reglas && L.reglas.length
          ? '<div class="analog" style="margin-top:12px"><h4>📌 Reglas del cheat-sheet</h4>' +
            L.reglas.map(r => '<div class="rule">' + esc(r) + '</div>').join('') +
            '</div>'
          : '');
    }
    bg.innerHTML =
      '<div class="modal"><div class="chips">' +
      chip +
      '</div><h3>' +
      emo(id) +
      ' ' +
      esc(m.nombre) +
      '</h3><p><b>' +
      esc(m.imagen) +
      '</b></p>' +
      cuerpo +
      '</div>';
    document.body.appendChild(bg);
    const cerrar = () => bg.remove();
    bg.onclick = ev => {
      if (ev.target === bg) cerrar();
    };
    EA.$('#mC', bg).onclick = cerrar;
    if (EA.$('#mGo', bg))
      EA.$('#mGo', bg).onclick = () => {
        cerrar();
        EA.Lesson.abrir(id);
      };
    if (EA.$('#mDir', bg))
      EA.$('#mDir', bg).onclick = () => {
        cerrar();
        EA.Lesson.examenDirecto(id);
      };
  }

  // Mapa de la ciudad por barrios: un barrio por zona del examen; cada modulo en su sitio fijo (orden de EA.D.modulos)
  function tabMapa(body) {
    const est = EA.estados(),
      nb = EA.niebla(est);
    body.innerHTML = EA.Mapa.html(est, nb.ids, zonaDe);
    EA.Mapa.wire(body, modalMod, () => {
      EA.ui.mapa = false;
      window.scrollTo(0, 0);
      tabRecorrido(body);
    });
  }
  // Zona (barrio) de un modulo: la primera de sus dominios. Asi cada modulo cae en un solo barrio.
  const zonaDe = id => ((EA.D.lecciones[id] || {}).dominios || [])[0];
  // Donde quedo el usuario en la leccion de un modulo, en palabras
  function pasoTxt(id) {
    const L = EA.D.lecciones[id],
      ms = EA.P.mods[id];
    if (!L || !ms || (ms.paso === 'cal' && !ms.calHecho) || !(ms.calHecho || ms.pos > 0 || ms.max > 0 || ms.paso))
      return 'Empieza la lección';
    if (ms.paso === 'pares') return 'Vas en: Pares que se confunden';
    if (ms.paso === 'mini' || ms.paso === 'fin') return 'Te falta el mini examen';
    // tarjetas: numero de tarjeta (sin contar practicas) segun la posicion guardada
    const nT = L.tarjetas.length,
      seq = [];
    L.tarjetas.forEach(tj => {
      seq.push(1);
      L.practica.filter(p => p.despues_de === tj.id).forEach(() => seq.push(0));
    });
    const pos = Math.max(0, Math.min(ms.pos || 0, seq.length - 1));
    const iT = Math.max(
      1,
      seq.slice(0, pos + 1).reduce((a, b) => a + b, 0)
    );
    return 'Vas en: Tarjetas ' + Math.min(iT, nT) + '/' + nT;
  }
  // Tarjeta "Continua aqui": el modulo actual con su paso y un boton grande; si todo esta conquistado, el cierre
  function continuaHtml(est) {
    const act = EA.D.modulos.find(m => est[m.id] === 'curso' || est[m.id] === 'disp');
    if (act)
      return (
        '<div class="card continua"><div class="chips"><span class="chip">▶️ Continúa aquí</span></div><div class="cont-row"><span class="cont-em" aria-hidden="true">' +
        emo(act.id) +
        '</span><div><h3>' +
        esc(act.nombre) +
        '</h3><div class="hint">🏙️ ' +
        esc(act.imagen) +
        '</div><div class="cont-paso">' +
        esc(pasoTxt(act.id)) +
        '</div></div></div><div class="row"><button class="btn" id="bCont" data-id="' +
        act.id +
        '">Continuar</button></div></div>'
      );
    if (EA.disponibles.length && EA.dominados() >= EA.disponibles.length)
      return '<div class="card continua"><h3>🎉 Recorrido completo</h3><p class="hint">Conquistaste todos los temas de la ciudad. Ahora pon a prueba todo junto.</p><div class="row"><button class="btn" id="bSim">Ir a Simulacros</button></div></div>';
    return '';
  }
  // Linea plegable con lo conquistado, agrupado por zona (cada tema es tocable)
  function conquistadosHtml(est) {
    const dom = EA.D.modulos.filter(m => est[m.id] === 'dom');
    if (!dom.length) return '';
    const tot = {};
    EA.disponibles.forEach(m => {
      const z = zonaDe(m.id);
      tot[z] = (tot[z] || 0) + 1;
    });
    const grupos = (EA.D.examen.dominios || [])
      .map(d => {
        const ms = dom.filter(m => zonaDe(m.id) === d.id);
        if (!ms.length) return '';
        return (
          '<div class="conq-z"><b>' +
          esc(d.nombre) +
          '</b> <span class="hint">' +
          ms.length +
          '/' +
          (tot[d.id] || ms.length) +
          '</span><div class="conq-l">' +
          ms
            .map(m => '<button class="chip ok" data-m="' + m.id + '">' + emo(m.id) + ' ' + esc(m.nombre.split(':')[0]) + '</button>')
            .join('') +
          '</div></div>'
        );
      })
      .join('');
    return '<details class="conq"><summary>✅ ' + dom.length + ' temas conquistados</summary>' + grupos + '</details>';
  }
  // Recorrido corto: el último conquistado, el actual (con su botón) y el siguiente, rayado. El resto va en «Ver todo mi camino»
  function tramoHtml(est) {
    const ms = EA.D.modulos.filter(m => m.tiene_leccion),
      i = ms.findIndex(m => est[m.id] === 'curso' || est[m.id] === 'disp');
    const fecha = m => (EA.P.mods[m.id] || {}).dominado || '';
    const dom = ms.filter(m => est[m.id] === 'dom'),
      ult = dom.reduce((a, m) => (!a || fecha(m) >= fecha(a) ? m : a), null);
    const sig = i < 0 ? null : ms.slice(i + 1).find(m => est[m.id] === 'bloq');
    const fila = (m, cls, ico, tag) =>
      '<button class="tramo ' +
      cls +
      '" data-m="' +
      m.id +
      '"><span class="tramo-i" aria-hidden="true">' +
      ico +
      '</span><span><small>' +
      tag +
      '</small><b>' +
      esc(m.nombre.split(':')[0]) +
      '</b></span></button>';
    return (
      '<div class="tramos">' +
      (ult ? fila(ult, 'gano', '✅', 'Último conquistado') : '') +
      continuaHtml(est) +
      (sig ? fila(sig, 'sigue', '🔒', 'Después sigue') : '') +
      '</div>'
    );
  }
  // Mapa con niebla: se ve lo conquistado, el modulo actual y 1-2 mas; el resto son nodos de niebla (sin nombre, numero ni total)
  const NIEBLA_VISTA = 3; // nodos de niebla que se dibujan como maximo (no dicen cuanto camino queda)
  function tabRecorrido(body) {
    if (EA.ui.mapa) return tabMapa(body);
    const est = EA.estados(),
      nb = EA.niebla(est),
      lg = EA.logros();
    const OFF = [0, 40, 60, 40, 0, -40, -60, -40];
    const stIco = { prep: '🚧', bloq: '🔒', dom: '✅' };
    // los que aparecen ahora y no estaban en el dibujo anterior de esta sesion: la niebla se corre con una animacion corta
    const antes = (EA.ui.vistos || {})[EA.exId];
    const nuevos = antes ? nb.ids.filter(id => !antes.includes(id)) : [];
    (EA.ui.vistos || (EA.ui.vistos = {}))[EA.exId] = nb.ids;
    const nFog = Math.min(nb.niebla, NIEBLA_VISTA);
    // del camino solo se dibujan los 2 ultimos conquistados (el resto esta en la linea plegable)
    const ocultos = nb.visibles.filter(m => est[m.id] === 'dom').slice(0, -2);
    const vis = nb.visibles.filter(m => !ocultos.includes(m));
    const nodes =
      vis
        .map((m, k) => {
          const e = est[m.id],
            i = EA.D.modulos.indexOf(m);
          return (
            '<button class="node ' +
            e +
            (nuevos.includes(m.id) ? ' revela' : '') +
            '" data-m="' +
            m.id +
            '" style="transform:translateX(' +
            OFF[k % 8] +
            'px)"><span class="dot">' +
            (stIco[e] || emo(m.id)) +
            '</span><span class="lbl">' +
            (i + 1) +
            '. ' +
            esc(m.nombre.split(':')[0]) +
            '</span><span class="sub">' +
            esc(m.imagen) +
            (e === 'prep' ? ' · en preparación' : '') +
            '</span></button>' +
            (k < vis.length - 1 || nFog ? '<span class="sep"></span>' : '')
          );
        })
        .join('') +
      Array.from(
        { length: nFog },
        (_, j) =>
          '<div class="node niebla" aria-hidden="true" style="transform:translateX(' +
          OFF[(vis.length + j) % 8] +
          'px)"><span class="dot">☁️</span><span class="lbl">&nbsp;</span></div>' +
          (j < nFog - 1 ? '<span class="sep"></span>' : '')
      ).join('');
    const zc = EA.zonasCompletas()
      .map(id => EA.dom[id])
      .filter(Boolean);
    body.innerHTML =
      '<h2 class="sr">Recorrido por la ciudad</h2>' +
      tramoHtml(est) +
      '<div class="row"><button class="btn ghost" id="bMapa">🗺️ Ver el mapa de la ciudad</button></div>' +
      seccion(
        'camino',
        '👣 Ver todo mi camino',
        '<div class="logro" role="status">⭐ ' +
          lg.temas +
          ' temas conquistados · ' +
          lg.resp +
          ' preguntas respondidas</div>' +
          (zc.length
            ? '<div class="zonas">' + zc.map(d => '<span class="chip ok">🏆 Zona ' + esc(d.nombre) + '</span>').join(' ') + '</div>'
            : '') +
          conquistadosHtml(est) +
          '<div class="card"><div class="path">' +
          nodes +
          '</div>' +
          (nFog ? '<p class="hint niebla-txt">☁️ Más camino por descubrir…</p>' : '') +
          '</div>' +
          '<p class="hint">Domina cada módulo con su mini examen (80 %) para encender su edificio y despejar la niebla del siguiente. ' +
          (EA.D.modulos.length - EA.disponibles.length
            ? 'Los módulos «en preparación» todavía no tienen lección y no bloquean el camino.'
            : '') +
          '</p>'
      );
    recuerdaSecciones(body);
    EA.$$('button[data-m]', body).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          modalMod(b.dataset.m);
        })
    );
    EA.$('#bMapa', body).onclick = () => {
      SND.tap();
      EA.ui.mapa = true;
      window.scrollTo(0, 0);
      tabRecorrido(body);
    };
    const bc = EA.$('#bCont', body),
      bs = EA.$('#bSim', body);
    if (bc) {
      bc.onclick = () => {
        SND.tap();
        EA.Lesson.abrir(bc.dataset.id);
      };
      // la tarjeta ya esta arriba; solo se asegura que el boton Continuar quede a la vista (sin saltos si prefiere menos movimiento)
      const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      bc.scrollIntoView({ block: 'nearest', behavior: rm ? 'auto' : 'smooth' });
    }
    if (bs)
      bs.onclick = () => {
        SND.tap();
        EA.ui.tab = 'sim';
        EA.ir('examen');
      };
  }

  function tabSim(body) {
    body.innerHTML = EA.Sim.html();
    EA.Sim.wire(body);
    EA.Orden.enlace(body);
  }

  function tabRepaso(body) {
    const P = EA.P,
      due = EA.SRS.vencidos(),
      prox = EA.SRS.proximos(14);
    const porMod = {};
    due.forEach(d => {
      const k = (d.mods && d.mods[0]) || '?';
      porMod[k] = (porMod[k] || 0) + 1;
    });
    const dias = Object.keys(prox)
      .map(Number)
      .sort((a, b) => a - b);
    body.innerHTML =
      '<h2>Repaso de hoy</h2><p class="hint">Es tu único repaso: hazlo cada día, primero. Al acertar, la pregunta vuelve cada vez más tarde, según cuánto te cuesta; si fallas o dudas, vuelve mañana.</p><div class="card"><div class="row sp" style="margin-top:0"><div><div class="big">' +
      due.length +
      '</div><div class="hint">pendientes hoy</div></div><button class="btn" id="go"' +
      (due.length ? '' : ' disabled') +
      '>Repasar ahora</button></div>' +
      (due.length
        ? '<div class="hint" style="margin-top:8px">' +
          Object.keys(porMod)
            .map(k => esc(EA.modNombre(k)) + ': ' + porMod[k])
            .join(' · ') +
          '</div>'
        : '<p class="hint">Cuando respondas preguntas, las que toque repasar aparecerán aquí: 1, 3, 7, 14 y 30 días después. Si fallas una, vuelve a 1 día.</p>') +
      '</div>' +
      thCard() +
      '<div class="card"><h3>Lo que viene</h3>' +
      (dias.length
        ? dias.map(d => '<div class="hint">' + (d === 1 ? 'Mañana' : 'En ' + d + ' días') + ': <b>' + prox[d] + '</b></div>').join('')
        : '<div class="hint">Nada programado en los próximos 14 días.</div>') +
      '</div>' +
      '<div class="card"><h3>Items en el motor de repaso</h3><div class="hint">' +
      Object.keys(P.items).length +
      ' registrados · escalera 1 → 3 → 7 → 14 → 30 días</div></div>';
    EA.$('#go').onclick = () => EA.Repaso.iniciar(10);
    const th = EA.$('#thAdd');
    if (th)
      th.onclick = async () => {
        const p = EA.fallosTHPend().length;
        if (
          !p ||
          !(await EA.confirmar(
            'Agregar al repaso ' +
              p +
              ' preguntas que fallaste en Tutorials Dojo? Quedarán como falladas (vencen hoy y vuelven a 1 día si fallas de nuevo). Solo se aplica a este perfil y a este examen.'
          ))
        )
          return;
        const n = EA.agregarFallosTH();
        EA.toast(n + ' preguntas agregadas al repaso');
        P0.examen();
      };
  }
  // Boton opcional: fallos de Tutorials Dojo -> repaso del perfil actual (nada si el examen no trae fallos)
  function thCard() {
    const todos = EA.fallosTH().length;
    if (!todos) return '';
    const p = EA.fallosTHPend().length,
      ya = EA.P.ex[EA.exId].th;
    if (!p)
      return (
        '<div class="card"><h3>Mis fallos de Tutorials Dojo</h3><div class="hint" id="thEstado">Ya agregados al repaso' +
        (ya ? ' (' + esc(ya) + ')' : '') +
        ': ' +
        todos +
        ' preguntas en total.</div></div>'
      );
    return (
      '<div class="card"><h3>Mis fallos de Tutorials Dojo</h3><div class="hint">Opcional: pasa al repaso las preguntas que fallaste en los practice tests de Tutorials Dojo.</div><div class="row"><button class="btn ghost" id="thAdd">Agregar mis fallos de Tutorials Dojo al repaso (' +
      p +
      ')</button></div></div>'
    );
  }

  const ESTADOS_REGLA = [
    ['nocturno', '#nocturno'],
    ['ok', '✓'],
    ['dominada', '#dominada']
  ];
  // Cheat-sheet de los examenes con colas automaticas (hoy SCS): muestra las reglas de toda leccion que ya entro; el estado lo pone la app (sin botones de marcar)
  const ETIQ_COLA = { nocturno: '🌙 #nocturno', ok: '✓ esperando el domingo', dominada: '⭐ #dominada' };
  function tabCheatCola(body) {
    const rg = EA.P.reglas;
    const filtro = ['todas', 'nocturno', 'ok', 'dominada'].includes(EA.ui.filtroCheat) ? EA.ui.filtroCheat : 'todas';
    const pills = [
      ['todas', 'Todas'],
      ['nocturno', '#nocturno'],
      ['ok', '✓'],
      ['dominada', '#dominada']
    ];
    const intro =
      '<h2>Cheat-sheet</h2><p class="hint">Las reglas entran solas al ver cada lección. Salen de la noche cuando las respondes bien; el domingo se vuelven #dominada.</p>';
    let total = 0,
      n = 0;
    const cuerpo = EA.D.modulos
      .filter(m => EA.D.lecciones[m.id])
      .map(m => {
        const rs = (EA.D.lecciones[m.id].reglas || [])
          .map((r, i) => ({ r, e: rg[m.id + ':' + i] }))
          .filter(x => x.e)
          .map(x => Object.assign(x, { s: EA.Cola.marca(x.e) }));
        total += rs.length;
        const vis = rs.filter(x => filtro === 'todas' || x.s === filtro);
        if (!vis.length) return '';
        n += vis.length;
        return (
          '<div class="card"><h3>' +
          emo(m.id) +
          ' ' +
          esc(m.imagen) +
          '</h3>' +
          vis
            .map(
              x =>
                '<div class="regla"><div class="txt">' +
                esc(x.r) +
                '</div><span class="rgl-et ' +
                esc(x.s) +
                '">' +
                esc(ETIQ_COLA[x.s] || '—') +
                '</span></div>'
            )
            .join('') +
          '</div>'
        );
      })
      .join('');
    if (!total) {
      body.innerHTML =
        intro +
        '<div class="card"><p>Aún está vacío. Cuando termines una lección (con su mini examen), sus reglas aparecen aquí como <b>#nocturno</b> y entran a tu repaso nocturno.</p></div>';
      return;
    }
    body.innerHTML =
      intro +
      '<div class="pills">' +
      pills.map(([k, lb]) => '<button class="pill' + (k === filtro ? ' on' : '') + '" data-f="' + k + '">' + lb + '</button>').join('') +
      '</div>' +
      (n ? cuerpo : '<div class="card"><p class="hint">No hay reglas con ese filtro.</p></div>');
    EA.$$('[data-f]', body).forEach(
      b =>
        (b.onclick = () => {
          EA.ui.filtroCheat = b.dataset.f;
          tabCheatCola(body);
        })
    );
  }
  function tabCheat(body) {
    if (EA.Cola.activo()) return tabCheatCola(body);
    const P = EA.P,
      est = EA.estados();
    const filtro = EA.ui.filtroCheat || 'todas';
    const mods = EA.D.modulos.filter(m => est[m.id] === 'dom' && EA.D.lecciones[m.id]);
    if (!mods.length) {
      body.innerHTML =
        '<h2>Cheat-sheet</h2><div class="card"><p>Aún está vacío. Cuando domines un módulo (mini examen 80 %), sus reglas de examen aparecen aquí, y las marcas como <b>#nocturno</b> (repasar antes de dormir), <b>✓</b> o <b>#dominada</b>.</p></div>';
      return;
    }
    const pills = [
      ['todas', 'Todas'],
      ['nocturno', '#nocturno'],
      ['ok', '✓'],
      ['dominada', '#dominada'],
      ['sin', 'Sin marcar']
    ];
    let n = 0;
    const cuerpo = mods
      .map(m => {
        const L = EA.D.lecciones[m.id];
        const rs = L.reglas
          .map((r, i) => ({ r, i, k: m.id + ':' + i, s: P.reglas[m.id + ':' + i] || '' }))
          .filter(x => filtro === 'todas' || (filtro === 'sin' ? !x.s : x.s === filtro));
        if (!rs.length) return '';
        n += rs.length;
        return (
          '<div class="card"><h3>' +
          emo(m.id) +
          ' ' +
          esc(m.imagen) +
          '</h3>' +
          rs
            .map(
              x =>
                '<div class="regla"><div class="txt">' +
                esc(x.r) +
                '</div><div class="row" style="margin-top:0">' +
                ESTADOS_REGLA.map(
                  ([k, lb]) =>
                    '<button class="rglbtn' +
                    (x.s === k ? ' on' : '') +
                    '" data-k="' +
                    esc(x.k) +
                    '" data-s="' +
                    k +
                    '">' +
                    lb +
                    '</button>'
                ).join('') +
                '</div></div>'
            )
            .join('') +
          '</div>'
        );
      })
      .join('');
    body.innerHTML =
      '<h2>Cheat-sheet</h2><p class="hint">Reglas de los temas conquistados. Marca <b>#nocturno</b> las que quieras releer antes de dormir, <b>✓</b> las que ya sabes y <b>#dominada</b> las firmes.</p><div class="pills">' +
      pills.map(([k, lb]) => '<button class="pill' + (k === filtro ? ' on' : '') + '" data-f="' + k + '">' + lb + '</button>').join('') +
      '</div>' +
      (n ? cuerpo : '<div class="card"><p class="hint">No hay reglas con ese filtro.</p></div>');
    EA.$$('[data-f]', body).forEach(
      b =>
        (b.onclick = () => {
          EA.ui.filtroCheat = b.dataset.f;
          tabCheat(body);
        })
    );
    EA.$$('.rglbtn', body).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          const k = b.dataset.k;
          if (P.reglas[k] === b.dataset.s) delete P.reglas[k];
          else P.reglas[k] = b.dataset.s;
          EA.guardar();
          tabCheat(body);
        })
    );
  }

  function tabStats(body) {
    const P = EA.P,
      sd = EA.statsDominios(),
      sm = EA.statsModulos(),
      est = EA.estados();
    const pond = EA.ponderado(sd);
    const doms = EA.D.examen.dominios
      .map(d => {
        const s = sd[d.id],
          p = s.vistos ? EA.pct(s.ok, s.vistos) : 0;
        return (
          '<div class="mini"><span>' +
          esc(d.nombre) +
          ' <span class="hint">(' +
          d.peso +
          ' %)</span></span><div class="bar ' +
          (s.vistos ? (p >= 80 ? 'ok' : p < 60 ? 'bad' : 'gold') : '') +
          '"><i style="width:' +
          p +
          '%"></i></div><span>' +
          (s.vistos ? p + ' %' : '—') +
          '</span></div>'
        );
      })
      .join('');
    const et = P.errores,
      totE = et.lectura + et.concepto + et.par;
    const tipos = [
      ['lectura', '👀 No vi la condición'],
      ['concepto', '📖 No conocía el tema'],
      ['par', '🔀 Confundí dos servicios']
    ]
      .map(
        ([k, lb]) =>
          '<div class="mini"><span>' +
          lb +
          '</span><div class="bar bad"><i style="width:' +
          EA.pct(et[k], totE) +
          '%"></i></div><span>' +
          et[k] +
          '</span></div>'
      )
      .join('');
    const sem = EA.D.modulos
      .filter(m => m.tiene_leccion)
      .map(m => {
        const s = sm[m.id],
          p = s ? EA.pct(s.ok, s.vistos) : null;
        return (
          '<tr><td><span class="sem ' +
          (p == null ? '' : SEM(p)) +
          '"></span>' +
          esc(m.imagen) +
          '</td><td>' +
          (est[m.id] === 'dom' ? '✅' : '') +
          '</td><td>' +
          (s ? s.ok + '/' + s.vistos + ' (' + p + ' %)' : 'sin datos') +
          '</td></tr>'
        );
      })
      .join('');
    const tot = P.total;
    body.innerHTML =
      '<h2>Estadísticas</h2>' +
      EA.Semana.html(EA.exId) +
      '<div class="card"><h3>Por dominio</h3>' +
      doms +
      '<div class="key">Nota ponderada por el peso de cada dominio: <b>' +
      (pond == null ? 'sin datos todavía' : pond + ' %') +
      '</b></div><div class="hint">Cuenta el último resultado de cada pregunta que ya viste.</div></div>' +
      '<div class="card"><h3>Errores por tipo</h3>' +
      (totE ? tipos : '<div class="hint">Aún no has fallado ninguna con reconsolidacion.</div>') +
      '<div class="row"><button class="btn" id="flo"' +
      (tot.resp ? '' : ' disabled') +
      '>💪 Atacar mis puntos débiles (10)</button></div></div>' +
      '<div class="card"><h3>Semáforo por módulo</h3><div class="hint"><span class="sem g"></span>80 % o más <span class="sem y"></span>60-79 % <span class="sem r"></span>menos de 60 %</div><table class="t">' +
      sem +
      '</table></div>' +
      '<div class="card"><h3>Totales</h3><div class="hint">Respuestas: <b>' +
      tot.resp +
      '</b> · aciertos: <b>' +
      tot.ok +
      '</b> (' +
      EA.pct(tot.ok, tot.resp) +
      ' %) · racha: <b>' +
      EA.rachaVisible() +
      '</b> días · XP: <b>' +
      P.xp +
      '</b></div></div>';
    EA.$('#flo').onclick = () =>
      EA.Extra.Flojos.iniciar(null, () => {
        EA.ui.tab = 'est';
        EA.ir('examen');
      });
  }

  EA.UI.pasoTxt = pasoTxt;
})();
