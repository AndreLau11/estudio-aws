/* EstudioAWS - pantalla Hoy (inicio) y lista de examenes por nivel */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND,
    P0 = EA.pantallas;
  const { main, metaTxt, pillsMeta, ligarMeta, recuerdaSecciones, seccion } = EA.UI;
  const R = EA.Rutina,
    Seguir = EA.Seguir,
    Dia = EA.Dia;

  // Examenes del inicio: un grupo por nivel (color propio) y, dentro, un boton compacto por examen con sus estrellas de avance.
  const NIVELES = [
    ['pra', 'Practitioner', /practitioner/i],
    ['neg', 'Business', /strategist/i],
    ['aso', 'Associate', /associate/i],
    ['pro', 'Professional', /professional/i],
    ['esp', 'Specialty', /specialty/i],
    ['has', 'HashiCorp', /^HashiCorp/],
    ['rut', 'Rutas prácticas', /^Ruta práctica/],
    ['otr', 'Otros', /./]
  ];
  const nivelDe = e => (/^HashiCorp/.test(e.nombre) ? 'has' : /^Ruta/.test(e.nombre) ? 'rut' : NIVELES.find(n => n[2].test(e.nombre))[0]);
  const nombreCorto = e => EA.sinMarca(e.nombre).replace(/ - (Associate|Professional|Specialty)$/, '');
  // 0 = sin empezar, 1 = ya empezaste, 2 = la mitad de los temas, 3 = todos
  const estrellasDe = (n, total) => (!n || !total ? 0 : n >= total ? 3 : n * 2 >= total ? 2 : 1);
  const botonExamen = e => {
    if (!EA.EX[e.id])
      return (
        '<button class="exb" disabled title="Próximamente"><span class="est">🔒</span><b>' +
        esc(nombreCorto(e)) +
        '</b><small>' +
        esc(e.codigo) +
        '</small></button>'
      );
    const lg = EA.conExamen(e.id, EA.logros),
      listo = EA.conExamen(e.id, EA.Sim.listo),
      total = EA.EX[e.id].D.modulos.filter(m => m.tiene_leccion).length,
      ganada = EA.Mant.ganada(e.id),
      n = ganada ? 3 : estrellasDe(lg.temas, total);
    const det =
      (ganada ? 'Certificación ganada · ' : '') +
      lg.temas +
      ' de ' +
      total +
      ' temas conquistados · ' +
      lg.resp +
      ' preguntas respondidas' +
      (listo ? ' · Listo para agendar' : '');
    return (
      '<button class="exb' +
      (ganada ? ' ganada' : '') +
      '" id="ex-' +
      e.id +
      '" data-ex="' +
      e.id +
      '" title="' +
      esc(det) +
      '" aria-label="' +
      esc(e.nombre + ' (' + e.codigo + '): ' + det) +
      '"><span class="est" aria-hidden="true">' +
      '★'.repeat(n) +
      '<i>' +
      '★'.repeat(3 - n) +
      '</i></span><b>' +
      esc(nombreCorto(e)) +
      '</b><small>' +
      esc(e.codigo) +
      (ganada ? '' : ' · ' + lg.temas + '/' + total + (listo ? ' 🎓' : '')) +
      '</small>' +
      (ganada ? EA.Mant.sello : '') +
      '</button>'
    );
  };
  // La lista de los demás exámenes sale abierta; si la cierras, se recuerda mientras uses la app
  const examenesPorNivel = (ex, mio) => {
    const otros = ex.filter(e => e.id !== mio);
    return (
      '<details class="card masex" id="masex"' +
      (!mio || EA.ui.masex !== false ? ' open' : '') +
      '><summary>' +
      (mio ? 'Más exámenes (' + otros.length + ')' : '¿Qué examen quieres estudiar?') +
      '</summary><div class="hint">Toca uno para entrar a su recorrido. ★ empezaste · ★★ la mitad de los temas · ★★★ todos.</div>' +
      NIVELES.map(n => {
        const es = otros.filter(e => nivelDe(e) === n[0]);
        return es.length
          ? '<section class="niv niv-' +
              n[0] +
              '"><h4>' +
              n[1] +
              ' <span>' +
              es.length +
              '</span></h4><div class="exs">' +
              es.map(botonExamen).join('') +
              '</div></section>'
          : '';
      }).join('') +
      '</details>'
    );
  };
  // Tarjeta de su examen: días que faltan (si hay fecha), avance de temas y entrada a su recorrido (toda la tarjeta se toca)
  const miExamenHtml = id => {
    const e = EA.EX[id].D.examen,
      lg = EA.conExamen(id, EA.logros),
      total = EA.EX[id].D.modulos.filter(m => m.tiene_leccion).length,
      n = EA.Mant.ganada(id) ? 3 : estrellasDe(lg.temas, total);
    const p = EA.P.plan,
      d = p && p.ex === id ? EA.diasEntre(EA.hoy(), p.fecha) : -1;
    const dias = d < 0 ? '' : d === 0 ? '¡Tu examen es hoy!' : d === 1 ? 'Falta 1 día' : 'Faltan ' + d + ' días';
    return (
      '<button class="card miex" id="ex-' +
      id +
      '" data-ex="' +
      id +
      '">' +
      '<span class="miex-top">' +
      (EA.Mant.ganada(id) ? EA.Mant.sello : '<span class="chip">' + (EA.esRuta(id) ? '🎯 Tu ruta' : '🎯 Tu examen') + '</span>') +
      '<span class="est" aria-hidden="true">' +
      '★'.repeat(n) +
      '<i>' +
      '★'.repeat(3 - n) +
      '</i></span></span>' +
      '<span class="miex-n">' +
      esc(nombreCorto(e)) +
      ' <small>' +
      esc(e.codigo) +
      '</small></span>' +
      (dias ? '<span class="miex-d">' + dias + '</span>' : '') +
      '<span class="bar ok"><i style="width:' +
      EA.pct(lg.temas, total) +
      '%"></i></span><span class="hint">' +
      lg.temas +
      ' de ' +
      total +
      ' temas conquistados' +
      (EA.conExamen(id, EA.Sim.listo) ? ' · 🎓 Listo para agendar' : '') +
      '</span>' +
      '<span class="miex-go">Ver mi recorrido →</span></button>'
    );
  };

  // ---------- 2. Inicio (dashboard principal) ----------
  P0.inicio = () => {
    const P = EA.P;
    if (!P) return EA.ir('perfiles');
    if (EA.guiaPendiente()) {
      EA.ui.desde = 'inicio';
      return EA.ir('guia');
    } // primera vez de este perfil: se abre la guia (una sola vez)
    EA.ui.desde = 'inicio';
    // El inicio no depende del examen abierto: cada cifra se calcula con el examen que toca (EA.conExamen).
    const venc = {};
    let vencTotal = 0;
    EA.ids.forEach(id => {
      venc[id] = EA.conExamen(id, () => EA.SRS.vencidos().length);
      vencTotal += venc[id];
    });
    const ex = window.DATA_EXAMENES ? window.DATA_EXAMENES.examenes : EA.ids.map(id => EA.EX[id].D.examen);
    const rv = EA.rachaVisible();
    let h = '<h2 class="hola">Hola, ' + esc(P.emoji) + ' ' + esc(P.nombre) + '</h2>';
    EA.Semana.tomar();
    const est = R.estado(),
      seg = Seguir.calc(est),
      mio = R.miExamen();
    // domingo: el repaso semanal tiene su propia entrada arriba de todo (si el boton grande ya es ese, no se repite)
    if (est.scs && est.domingo && !est.semanalOk && seg.k !== 'semanal')
      h +=
        '<div class="domingo"><span class="domingo-ico" aria-hidden="true">📅</span><div class="domingo-tx"><b>Hoy es domingo: repaso semanal</b><span>' +
        (est.cs.p + est.cs.r + est.cs.d) +
        ' repasos · solo hasta medianoche</span></div><button type="button" class="btn" id="bDomingo">' +
        (est.cs.enCurso ? 'Continuar' : 'Empezar') +
        '</button></div>';
    h += Seguir.html(seg);
    if (mio) h += '<button class="btn ghost cinco" id="cinco">⏱ Solo tengo 5 minutos</button>';
    if (EA.rachaEnRiesgo())
      h +=
        '<div class="streakwarn">🔥 Tu racha de ' +
        rv +
        ' días se pierde hoy si no estudias algo. ' +
        (P.racha.congelador ? '(Tienes ❄️ un congelador por si falla un día)' : '') +
        '</div>';
    if (mio) h += Dia.html(est) + miExamenHtml(mio);
    else h += examenesPorNivel(ex, mio);
    h += EA.Carreras.inicio() + EA.Mant.inicio();
    if (EA.Repaso.relampagoPendiente())
      h +=
        '<div class="card" style="border-color:var(--gold)"><h3>⚡ Regreso relámpago</h3><p>Llevas ' +
        EA.diasEntre(P.ultimaVisita, EA.hoy()) +
        ' días sin entrar. Calienta con 3 preguntas que habías fallado.</p><div class="row"><button class="btn" id="rel">Empezar (2 min)</button></div></div>';
    let x = '<div id="goat-inicio"></div>';
    if (EA.diaSemana(EA.hoy()) === 0) x += EA.Semana.html(R.examenBase()); // resumen: domingos aqui, cualquier dia en Estadisticas
    h += '<h3 class="mas-t">Cuando quieras</h3>' + seccion('listo', '🎯 ¿Estoy listo para el examen?', x);
    x = R.html(est);
    const varios = EA.ids.length > 1;
    // Con pendientes en un solo examen basta la fila de la rutina; esta tarjeta sale cuando hay que elegir entre varios
    const conV = EA.ids.filter(id => venc[id]);
    if (conV.length > 1)
      x +=
        '<div class="card"><div class="row sp" style="margin-top:0"><div><h3 style="margin:0">🔁 Repaso de hoy (' +
        vencTotal +
        ')</h3><div class="hint">' +
        (vencTotal
          ? 'Preguntas que toca repasar hoy' +
            (varios ? ': ' + conV.map(id => esc(EA.EX[id].D.examen.codigo) + ' ' + venc[id]).join(' · ') : '') +
            '.'
          : 'Nada pendiente hoy. Lo que respondas hoy volverá más adelante.') +
        '</div></div><div class="row" style="margin-top:0">' +
        conV
          .map(
            id =>
              '<button class="btn" id="rep-' +
              id +
              '" data-rep="' +
              id +
              '"' +
              (venc[id] ? '' : ' disabled') +
              '>Repasar' +
              (varios ? ' ' + esc(EA.EX[id].D.examen.codigo) + ' (' + venc[id] + ')' : '') +
              '</button>'
          )
          .join('') +
        '</div></div></div>';
    h += seccion('rutina', '📋 Detalle y fecha del examen', x) + seccion('buscar', '🔍 Buscar un servicio o tema', EA.Buscar.tarjeta());
    if (mio) h += examenesPorNivel(ex, mio);
    x = '';
    x +=
      '<div class="card"><h3>🎯 Meta del día</h3><div class="hint">Elige cuánto quieres estudiar cada día: <b>' +
      metaTxt(P.meta) +
      '</b>. Llevas ' +
      EA.metaProgreso().txt +
      '.</div>' +
      pillsMeta() +
      '</div>';
    x +=
      '<div class="card"><h3>🏅 Insignias</h3>' +
      EA.INSIGNIAS.map(
        i => '<span class="badge' + (P.insignias[i.id] ? '' : ' off') + '" title="' + esc(i.d) + '">' + i.ico + ' ' + esc(i.n) + '</span>'
      ).join('') +
      '</div>';
    h += seccion('logros', '🏅 Meta, insignias y ranking', x);
    h +=
      '<div class="row"><button class="btn ghost" id="datos">🙂 Perfil y datos</button><button class="btn ghost" id="cambiar">Cambiar de perfil</button></div>';
    main().innerHTML = h;
    if (EA.Goat) EA.Goat.inicio(EA.$('#goat-inicio'));
    EA.$('#bSeguir').onclick = () => {
      SND.tap();
      seg.ir();
    };
    const det = EA.$('#masex');
    if (mio)
      det.addEventListener('toggle', () => {
        EA.ui.masex = det.open;
      }); // recuerda si la dejó abierta
    recuerdaSecciones(main());
    if (EA.$('#diaFecha'))
      EA.$('#diaFecha').onclick = () => {
        SND.tap();
        const d = EA.$('[data-sec="rutina"]'),
          f = EA.$('#plForm');
        d.open = true;
        if (f) f.hidden = false;
        EA.enfocar(d);
      };
    if (EA.$('#cinco'))
      EA.$('#cinco').onclick = () => {
        SND.tap();
        EA.Goat.cinco();
      };
    R.wire(EA.$('#rutina'));
    EA.Extra.Plan.wire();
    EA.Buscar.wire();
    EA.Carreras.wireInicio();
    EA.Mant.wireInicio();
    EA.$$('#bDomingo, #diaSem').forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          EA.Cola.iniciar('sem', est.base);
        })
    );
    if (EA.$('#rel')) EA.$('#rel').onclick = () => EA.Repaso.relampago();
    EA.$$('[data-rep]').forEach(b => (b.onclick = () => EA.Repaso.iniciar(10, b.dataset.rep)));
    EA.$$('[data-ex]').forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          if (!mio) {
            EA.P.ultimoExamen = b.dataset.ex;
            EA.guardar();
          } // perfil nuevo: el que elige pasa a ser su examen
          EA.entrarExamen(b.dataset.ex);
        })
    );
    ligarMeta(main(), () => EA.ir('inicio'));
    EA.$('#datos').onclick = () => EA.ir('perfil');
    EA.$('#cambiar').onclick = () => EA.ir('perfiles');
  };
})();
