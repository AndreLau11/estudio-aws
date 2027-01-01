/* EstudioAWS - que toca hoy: la rutina, la guia del metodo, el boton Seguir y los pasos del dia */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND,
    P0 = EA.pantallas,
    main = EA.UI.main;

  // ---------- Rutina (tarjeta del inicio) y guia del metodo ----------
  // Marcas por perfil en P.rut (fechas AAAA-MM-DD; semanal guarda el lunes de la semana) y P.guia (fecha en que se abrio la guia).
  // La hora local se lee con EA.ahora() y el dia con EA.hoy() (asi se pueden simular en pruebas).
  const R = (EA.Rutina = { HORA_NOCHE: 19, XP_NOCHE: 5, XP_SEMANAL: 20 });
  // Su examen: el del plan con fecha; si no, el último que estudió; si no, en el que tenga más avance (null = perfil nuevo)
  R.miExamen = () => {
    const P = EA.P,
      pe = EA.Extra.Plan.examen();
    if (pe) return pe;
    if (P.ultimoExamen && EA.EX[P.ultimoExamen]) return P.ultimoExamen;
    const peso = id => {
      const x = P.ex[id];
      return x ? x.total.resp + Object.keys(x.mods).filter(m => x.mods[m].estado === 'dominado').length : 0;
    };
    return EA.ids.filter(peso).sort((a, b) => peso(b) - peso(a))[0] || null;
  };
  R.examenBase = () => R.miExamen() || (EA.exId && EA.EX[EA.exId] ? EA.exId : EA.ids[0]);
  // Examen con mas reglas #nocturno marcadas (si no hay ninguna, el base)
  R.cheatExamen = () => {
    let mejor = R.examenBase(),
      n0 = 0,
      total = 0;
    EA.ids.forEach(id => {
      const rg = EA.P.ex[id].reglas,
        n = Object.keys(rg).filter(k => rg[k] === 'nocturno').length;
      total += n;
      if (n > n0) {
        n0 = n;
        mejor = id;
      }
    });
    return { id: mejor, n: total };
  };
  // Zona mas debil = dominio con menor % en Estadisticas (EA.statsDominios, el mismo calculo); solo dominios con simulacro armable
  R.zonaDebil = id =>
    EA.conExamen(id, () => {
      const sd = EA.statsDominios(),
        act = EA.Sim.dominiosActivos();
      let best = null;
      act.forEach(d => {
        if (!sd[d] || !sd[d].vistos) return;
        const p = EA.pct(sd[d].ok, sd[d].vistos);
        if (!best || p < best.pct) best = { id: d, nombre: EA.dom[d].nombre, pct: p };
      });
      if (!best && act.length) best = { id: act[0], nombre: EA.dom[act[0]].nombre, pct: null };
      return best;
    });
  // Tema con peor resultado en el mini examen (menor "mejor mini" entre los que ya intentaste)
  R.peorMini = id =>
    EA.conExamen(id, () => {
      let best = null;
      EA.D.modulos.forEach(m => {
        const ms = EA.P.mods[m.id];
        if (!m.tiene_leccion || !ms || !ms.intentos) return;
        if (!best || ms.mejor < best.mejor) best = { id: m.id, imagen: m.imagen, mejor: ms.mejor };
      });
      return best;
    });
  R.estado = () => {
    const P = EA.P,
      hoy = EA.hoy(),
      semana = EA.lunesDe(hoy);
    let venc = 0,
      mayor = null,
      mayorN = 0;
    EA.ids.forEach(id => {
      const n = EA.conExamen(id, () => EA.SRS.vencidos().length);
      venc += n;
      if (n > mayorN) {
        mayorN = n;
        mayor = id;
      }
    });
    const base = R.examenBase(),
      cheat = R.cheatExamen();
    const e = {
      hoy,
      semana,
      venc,
      repasoExamen: mayor,
      base,
      cheat,
      noche: EA.ahora().getHours() >= R.HORA_NOCHE,
      domingo: EA.diaSemana(hoy) === 0,
      repasoOk: venc === 0 || P.rut.repaso === hoy,
      leccionOk: P.rut.leccion === hoy,
      nocheOk: P.rut.noche === hoy,
      semanalOk: P.rut.semanal === semana,
      scs: EA.Cola.activo(base) // el examen base lleva colas automaticas (hoy SCS): filas de noche y semana nuevas
    };
    if (e.scs) {
      // cn/cs = lo que toca hacer (esta noche / este domingo, con sus topes); cq/cqs = todo lo que hay en cada cola
      e.cn = EA.Cola.plan('noc', base);
      e.cq = EA.Cola.cuenta('noc', base);
      e.cs = EA.Cola.plan('sem', base);
      e.cqs = EA.Cola.cuenta('sem', base);
      e.faltan = (7 - EA.diaSemana(hoy)) % 7; // dias que faltan para el domingo
      if (e.noche && !e.nocheOk && !e.cn.tokens.length) e.nocheOk = true; // sin nada en la cola: queda hecha, sin XP
      if (e.domingo && !e.semanalOk && !e.cs.tokens.length) e.semanalOk = true;
    }
    if (e.domingo) {
      e.simAbierto = EA.conExamen(base, () => EA.simDesbloqueado());
      if (e.simAbierto) e.zona = R.zonaDebil(base);
      else e.mini = R.peorMini(base);
    }
    return e;
  };
  // "Hecho" de la noche (una vez por dia) o del domingo (una vez por semana): marca y da XP una sola vez.
  // Devuelve los XP dados (0 si ya estaba marcado o no toca).
  R.hecho = k => {
    const e = R.estado();
    if (k === 'noche') {
      if (!e.noche || e.nocheOk) return 0;
      EA.marcaDia('noche', e.hoy);
      EA.xp(R.XP_NOCHE);
      return R.XP_NOCHE;
    }
    if (k === 'semanal') {
      if (!e.domingo || e.semanalOk) return 0;
      EA.marcaDia('semanal', e.semana);
      EA.xp(R.XP_SEMANAL);
      return R.XP_SEMANAL;
    }
    return 0;
  };
  // Cierre de la tanda de la noche o del domingo (repaso automatico de las colas): marca la fila y da el XP una sola vez
  // (noche: una vez por dia; semanal: una vez por semana). Devuelve los XP dados (0 si ya estaba marcado).
  R.cerrar = k => {
    const hoy = EA.hoy(),
      semana = EA.lunesDe(hoy),
      P = EA.P;
    if (k === 'noche') {
      if (P.rut.noche === hoy) return 0;
      EA.marcaDia('noche', hoy);
      EA.xp(R.XP_NOCHE);
      return R.XP_NOCHE;
    }
    if (P.rut.semanal === semana) return 0;
    EA.marcaDia('semanal', semana);
    EA.xp(R.XP_SEMANAL);
    return R.XP_SEMANAL;
  };
  const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  R.html = e => {
    const cod = id => esc(EA.EX[id].D.examen.codigo);
    // ico/sr: icono y texto para lectores de pantalla (por defecto ✅/⬜ y hecho/pendiente)
    const fila = (ok, txt, ayuda, btns, apagada, ico, sr) =>
      '<li class="rut-i' +
      (ok ? ' hecho' : '') +
      (apagada ? ' apagada' : '') +
      '"><span class="rut-chk" aria-hidden="true">' +
      (ico || (ok ? '✅' : '⬜')) +
      '</span>' +
      '<div class="rut-t"><b>' +
      txt +
      '</b><span class="sr"> (' +
      (sr || (ok ? 'hecho' : 'pendiente')) +
      ')</span>' +
      (ayuda ? '<div class="hint">' + ayuda + '</div>' : '') +
      '</div>' +
      (btns ? '<div class="rut-b">' + btns + '</div>' : '') +
      '</li>';
    const b = (id, tx, cls, dis) =>
      '<button class="btn sm' + (cls ? ' ' + cls : '') + '" data-rut="' + id + '"' + (dis ? ' disabled' : '') + '>' + tx + '</button>';
    // aviso arriba de la rutina: mas de 30 pendientes en la noche (solo informa, no bloquea nada)
    let h =
      e.scs && e.cq.p + e.cq.r > EA.Cola.AVISO
        ? '<div class="aviso info" role="status" id="rut-pend">Tienes ' +
          (e.cq.p + e.cq.r) +
          ' repasos guardados para la noche. Salen solos, hasta ' +
          EA.Cola.NOCHE_MAX +
          ' por noche. Por hoy no sumes más lecciones.</div>'
        : '';
    h +=
      '<div class="card rutina" id="rutina"><div class="row sp" style="margin-top:0"><h3 style="margin:0">📋 Tu rutina de hoy</h3><button class="btn ghost sm" data-rut="guia">❓ Cómo estudiar</button></div>';
    const plan = EA.Extra.Plan.partes(); // examen y fecha van en esta misma tarjeta
    h += plan.cab;
    if (e.domingo && !e.semanalOk) h += '<div class="rut-aviso" role="status">📅 Hoy es domingo: toca tu repaso semanal.</div>';
    if (e.noche && !e.nocheOk)
      h +=
        '<div class="rut-aviso" role="status">' +
        (e.scs
          ? '🌙 Es de noche: tu repaso nocturno tiene ' + pl(e.cn.p, 'pregunta', 'preguntas') + ' y ' + pl(e.cn.r, 'regla', 'reglas') + '.'
          : '🌙 Es de noche: 5 min de Cheat-sheet #nocturno y a dormir.') +
        '</div>';
    h += '<ul class="rut">';
    h += fila(
      e.repasoOk,
      'Repaso de hoy (' + e.venc + ')',
      e.venc
        ? e.repasoOk
          ? 'Ya hiciste una tanda; te ' +
            (e.venc === 1 ? 'queda 1 pregunta' : 'quedan ' + e.venc + ' preguntas') +
            ' por si quieres terminar.'
          : 'Hazlo primero: son las preguntas que toca repasar hoy.'
        : 'Nada pendiente hoy.',
      b('repaso', 'Repasar', '', !e.venc)
    );
    h +=
      plan.lec !== null
        ? plan.lec
        : fila(
            e.leccionOk,
            '1 lección (15-20 min)',
            e.scs
              ? 'Con su mini examen de 5 al final, de una vez y sin mirar notas. Lo que falles y las reglas de la lección entran solos a tu repaso nocturno.'
              : 'Con su mini examen de 5 al final, de una vez.',
            b('leccion', 'Ir al recorrido')
          );
    h += plan.mas;
    if (e.scs) {
      // Noche: fila apagada antes de la hora; desde la hora, boton Empezar; queda ✅ sola al terminar la tanda (o si no hay nada en cola)
      const cn = e.cn,
        enCola = e.cq.p + e.cq.r;
      if (e.nocheOk) {
        h += fila(
          true,
          'Repaso nocturno · listo',
          enCola ? 'Quedan ' + enCola + ' en la cola para otra noche.' : 'No queda nada en la cola.',
          ''
        );
      } else {
        const tit = 'Repaso nocturno · ' + pl(cn.p, 'pregunta', 'preguntas') + ' + ' + pl(cn.r, 'regla', 'reglas');
        if (!e.noche) h += fila(false, tit, 'Se activa desde las ' + R.HORA_NOCHE + ':00.', '', true);
        else
          h += fila(
            false,
            tit,
            'Primero lo que fallaste o dudaste y, para completar, reglas de lo que viste.' +
              (enCola > cn.p + cn.r ? ' En cola: ' + enCola + ' (hoy hasta ' + EA.Cola.NOCHE_MAX + ').' : ''),
            b('noche', cn.enCurso ? 'Continuar' : 'Empezar')
          );
      }
    } else if (e.noche) {
      h += fila(
        e.nocheOk,
        '5 min de Cheat-sheet #nocturno',
        e.cheat.n
          ? 'Tienes ' + e.cheat.n + ' regla(s) marcadas #nocturno.'
          : 'Aún no marcas ninguna: márcalas con #nocturno en el Cheat-sheet.',
        b('cheat', 'Abrir Cheat-sheet', 'ghost') + b('hnoche', e.nocheOk ? 'Hecho ✓' : 'Hecho (+' + R.XP_NOCHE + ' XP)', '', e.nocheOk)
      );
    } else {
      h += fila(false, '5 min de Cheat-sheet #nocturno', 'Se activa desde las ' + R.HORA_NOCHE + ':00.', '', true);
    }
    if (e.scs) {
      const cs = e.cs,
        q = e.cqs;
      if (!e.domingo) {
        // lunes a sabado: cerrada, sin botones; los dias que faltan salen de EA.diaSemana(hoy)
        h += fila(
          false,
          'Repaso semanal · cerrado',
          'Se desbloquea el domingo (' +
            (e.faltan === 1 ? 'falta 1 día' : 'faltan ' + e.faltan + ' días') +
            ') · ' +
            pl(q.p, 'pregunta', 'preguntas') +
            ' y ' +
            pl(q.r, 'regla', 'reglas') +
            ' esperando',
          '',
          true,
          '🔒',
          'cerrado hasta el domingo'
        );
      } else {
        // domingo: Empezar + (extra opcional, no obligatorio) los botones de siempre: simulacro de la zona debil o mini del peor tema
        let extra = '';
        if (e.simAbierto) {
          const z = e.zona;
          extra = z
            ? '<div class="hint">Extra opcional: simulacro por dominio de tu zona más débil en ' +
              cod(e.base) +
              ': <b>' +
              esc(z.nombre) +
              '</b>' +
              (z.pct == null ? ' (aún sin datos)' : ' (' + z.pct + ' %)') +
              '.</div>'
            : '';
        } else {
          const m = e.mini;
          extra = m
            ? '<div class="hint">Extra opcional: mini del tema con peor resultado en ' +
              cod(e.base) +
              ': <b>' +
              esc(m.imagen) +
              '</b> (mejor mini: ' +
              m.mejor +
              ' %). Los simulacros se abren al conquistar más temas.</div>'
            : '';
        }
        const xb = e.simAbierto
          ? e.zona
            ? b('sim', 'Simulacro de esa zona', 'ghost')
            : ''
          : e.mini
            ? b('mini', 'Mini de ese tema', 'ghost')
            : '';
        const tit = e.semanalOk
          ? 'Repaso semanal · listo'
          : 'Repaso semanal · ' +
            pl(cs.p, 'pregunta', 'preguntas') +
            ' + ' +
            pl(cs.r, 'regla', 'reglas') +
            ' + ' +
            pl(cs.d, 'dominada', 'dominadas');
        h += fila(
          e.semanalOk,
          tit,
          (e.semanalOk ? '' : 'Primero las preguntas que fallaste en la semana, después reglas, y 10 dominadas al azar.') + extra,
          (e.semanalOk ? '' : b('semanal', cs.enCurso ? 'Continuar' : 'Empezar')) + xb
        );
      }
    } else if (e.domingo) {
      const hc = b('hsem', e.semanalOk ? 'Hecho ✓' : 'Hecho (+' + R.XP_SEMANAL + ' XP)', '', e.semanalOk);
      if (e.simAbierto) {
        const z = e.zona;
        h += fila(
          e.semanalOk,
          'Repaso semanal: simulacro por dominio de tu zona más débil + revisa el semáforo en Estadísticas',
          z
            ? 'Tu zona más débil en ' +
                cod(e.base) +
                ': <b>' +
                esc(z.nombre) +
                '</b>' +
                (z.pct == null ? ' (aún sin datos: empieza por ahí)' : ' (' + z.pct + ' %)') +
                '.'
            : 'Aún no hay un dominio con simulacro armable.',
          (z ? b('sim', 'Simulacro de esa zona') : '') + b('est', 'Ver semáforo', 'ghost') + hc
        );
      } else {
        const m = e.mini;
        h += fila(
          e.semanalOk,
          'Repaso semanal: Repaso de hoy completo + vuelve a hacer el mini del tema con peor resultado',
          m
            ? 'Tema con peor resultado en ' +
                cod(e.base) +
                ': <b>' +
                esc(m.imagen) +
                '</b> (mejor mini: ' +
                m.mejor +
                ' %). Los simulacros se abren al conquistar más temas.'
            : 'Aún no has hecho ningún mini examen. Los simulacros se abren al conquistar más temas.',
          (m ? b('mini', 'Mini de ese tema') : '') + hc
        );
      }
    }
    h += '</ul>' + (e.domingo || e.scs ? '' : '<div class="hint">Los domingos se suma el repaso semanal.</div>') + '</div>';
    return h;
  };
  R.wire = root => {
    const e = R.estado(),
      refrescar = () => EA.ir('inicio');
    const acc = {
      guia: () => EA.ir('guia'),
      repaso: () => EA.Repaso.iniciar(10, e.repasoExamen),
      leccion: () => EA.entrarExamen(e.base),
      cheat: () => {
        EA.setExamen(e.cheat.id);
        EA.ui.tab = 'cheat';
        EA.ui.filtroCheat = 'nocturno';
        EA.ir('examen');
      },
      sim: () => {
        EA.setExamen(e.base);
        EA.ui.tab = 'sim';
        EA.Sim.iniciar('dom', e.zona.id);
      },
      est: () => {
        EA.setExamen(e.base);
        EA.ui.tab = 'est';
        EA.ir('examen');
      },
      mini: () => {
        EA.setExamen(e.base);
        EA.ui.tab = 'rec';
        EA.Lesson.examenDirecto(e.mini.id);
      },
      noche: () => EA.Cola.iniciar('noc', e.base), // repaso nocturno automatico (examenes con colas)
      semanal: () => EA.Cola.iniciar('sem', e.base), // repaso semanal automatico (domingo)
      hnoche: () => {
        if (R.hecho('noche')) {
          SND.ok();
          EA.toast('🌙 ¡Listo por hoy! +' + R.XP_NOCHE + ' XP');
        }
        refrescar();
      },
      hsem: () => {
        if (R.hecho('semanal')) {
          SND.ok();
          EA.toast('📅 ¡Repaso semanal hecho! +' + R.XP_SEMANAL + ' XP');
        }
        refrescar();
      }
    };
    EA.$$('[data-rut]', root).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          const f = acc[b.dataset.rut];
          if (f) f();
        })
    );
  };

  // La guia se abre sola la primera vez que un perfil entra al inicio (P.guia vacio); despues solo con el boton ❓
  EA.guiaPendiente = () => !!EA.P && !EA.P.guia;
  P0.guia = () => {
    const P = EA.P;
    if (!P) return EA.ir('perfiles');
    if (!P.guia) {
      P.guia = EA.hoy();
      EA.guardar();
    }
    const C = EA.Sim.CFG;
    const paso = (n, tit, lineas) =>
      '<div class="card paso"><h3><span class="chip">' +
      n +
      '</span> ' +
      tit +
      '</h3><ul class="gl">' +
      lineas.map(x => '<li>' + x + '</li>').join('') +
      '</ul></div>';
    main().innerHTML =
      '<div class="row sp" style="margin-top:0"><h2 style="margin:0">❓ Cómo estudiar</h2><button class="btn ghost sm" id="gOk1">Entendido</button></div>' +
      '<p class="hint">Un método corto: avanzas por temas, repasas cada día y te mides al final.</p>' +
      '<div class="card rutina"><h3>📋 Tu rutina</h3><h4>Cada día</h4><div class="tscroll"><table class="t"><tr><th>Momento</th><th>Qué haces</th><th>Tiempo</th></tr>' +
      '<tr><td>Mañana, primero</td><td>🔁 <b>Repaso de hoy</b>: las preguntas que te tocan hoy</td><td>5-10 min</td></tr>' +
      '<tr><td>Mañana</td><td>🗺️ <b>1 lección</b> del recorrido. Al final, el mini examen de 5 de una vez y sin mirar notas; después repasa solo lo que fallaste o dudaste</td><td>15-20 min</td></tr>' +
      '<tr><td>Tarde (opcional)</td><td>Una 2.ª lección si tienes energía. Material nuevo nunca justo antes de dormir</td><td>15-20 min</td></tr>' +
      '<tr><td>Noche (desde las ' +
      R.HORA_NOCHE +
      ':00)</td><td>🌙 <b>Repaso nocturno</b>: hasta 15. Primero las preguntas que fallaste o dudaste, y se completa con reglas de lo que viste. Cada una sale solo cuando la respondes bien</td><td>10-15 min</td></tr>' +
      '</table></div><h4>Fin de semana</h4><div class="tscroll"><table class="t"><tr><th>Día</th><th>Qué haces</th></tr>' +
      '<tr><td>Sábado</td><td>Igual que entre semana</td></tr>' +
      '<tr><td>Domingo</td><td>Lo de cada día + 📅 <b>repaso semanal</b>: hasta 30, primero las preguntas que fallaste en la semana y después reglas, más 10 reglas dominadas al azar. Extra si hay tiempo: simulacro por dominio de tu zona más débil, o el mini del tema con peor resultado si los simulacros están cerrados</td></tr>' +
      '</table></div><p class="hint">En el inicio, el repaso semanal aparece 🔒 cerrado de lunes a sábado y se abre solo el domingo. No tienes que marcar nada: la app llena las colas sola y te marca ✅ lo que ya hiciste.</p></div>' +
      paso(1, 'Lección', [
        'Cada tema: <b>analogía</b> → <b>tarjetas</b> → <b>práctica</b> → <b>mini examen de 5 preguntas</b>, que se hace <b>de una vez</b> al final.',
        'Con <b>80 %</b> (4 de 5) el tema queda <b>conquistado</b>: se enciende su edificio y se despeja el camino siguiente.',
        'Si no llegas: repasa las tarjetas y reintenta. Las que fallaste vuelven mañana a tu repaso. Si ya lo sabes, usa «Examen directo».',
        'Si sales a mitad de las tarjetas, vuelves justo donde ibas («Continuar la lección»). Si sales a mitad del mini examen o de «¿Qué sabes?», ese bloque empieza de nuevo (las respuestas del mini ya dadas sí cuentan en tu repaso).'
      ]) +
      paso(2, 'Repaso de hoy', [
        'Es <b>tu único repaso</b>: ahí vuelven las preguntas que ya respondiste, justo cuando toca.',
        'Repetición espaciada: al acertar vuelve cerca de los <b>1, 3, 7, 14 y 30 días</b>: más tarde si nunca la fallas y vas seguro, antes si te cuesta. Si fallas, o aciertas habiendo marcado «Dudo», vuelve <b>mañana</b>. Con fecha de examen, todo te toca antes de ese día. Además, esa pregunta entra a tu repaso nocturno y al semanal.',
        'Hazlo <b>cada día, primero</b>. Cada tanda trae hasta 10 preguntas.'
      ]) +
      paso(3, 'Cheat-sheet', [
        'Las reglas de examen de cada lección entran solas cuando la ves: no tienes que marcar nada. Cada regla lleva su etiqueta: <b>#nocturno</b>, <b>✓</b> (esperando el domingo) o <b>#dominada</b>.',
        'De noche, ✅ la pasa a esperar el domingo y ❌ vuelve mañana primero. El domingo, ✅ la vuelve <b>#dominada</b> y ❌ regresa a la noche y sigue en el semanal. Cada domingo vuelven 10 dominadas al azar para que no se te olviden.'
      ]) +
      paso(4, 'Simulacros', [
        'Se abren al conquistar el <b>70 %</b> de los temas con lección.',
        'Por escalones, cada uno se abre al aprobar el anterior: <b>por dominio</b> (meta ' +
          C.dom.meta +
          ' %) → <b>medio</b> (' +
          C.medio.meta +
          ' %) → <b>completo</b> (' +
          C.completo.meta +
          ' %).',
        'Con cronómetro y sin explicaciones hasta el final. Si sales a mitad, ese intento no se guarda.'
      ]) +
      paso(5, 'Medición en frío', [
        'Es el último escalón: preguntas <b>que nunca has visto</b>, así que mide lo que de verdad sabes. Hazla al final, no para practicar.',
        '<b>80 % o más:</b> agenda el examen. <b>70-80 %:</b> una semana más de repaso dirigido a tus temas más flojos. <b>Menos de 70 %:</b> repaso dirigido y un nuevo diagnóstico.'
      ]) +
      '<div class="row"><button class="btn" id="gOk">Entendido</button></div>';
    const salir = () => EA.ir(EA.ui.desde && EA.pantallas[EA.ui.desde] && EA.ui.desde !== 'guia' ? EA.ui.desde : 'inicio');
    EA.$('#gOk').onclick = salir;
    EA.$('#gOk1').onclick = salir;
  };

  // ---------- Botón "Seguir": una sola acción, la que toca ahora ----------
  // Orden: repaso de hoy → lección a medias → siguiente lección → repaso nocturno (desde las 19:00) → semanal (domingo) → algo opcional.
  // Usa lo que ya calcula la rutina (R.estado), las colas, el plan con fecha y la posición guardada en la lección.
  const Seguir = (EA.Seguir = {});
  const minPreg = n => Math.max(1, Math.ceil(n * 0.75)); // unos 45 s por pregunta
  // "8 preguntas + 3 reglas · ~9 min" (sin las partes en cero)
  const tanda = (p, r) =>
    [p ? pl(p, 'pregunta', 'preguntas') : '', r ? pl(r, 'regla', 'reglas') : ''].filter(Boolean).join(' + ') +
    ' · ~' +
    minPreg(p + r) +
    ' min';
  // Módulo en el que va (el primero sin dominar) del examen id, o null si ya conquistó todos
  function leccionDe(id) {
    return EA.conExamen(id, () => {
      const est = EA.estados(),
        m = EA.D.modulos.find(x => est[x.id] === 'curso' || est[x.id] === 'disp');
      if (!m) return null;
      const ms = EA.P.mods[m.id],
        L = EA.D.lecciones[m.id],
        medias = est[m.id] === 'curso';
      let min = 18;
      if (medias && (ms.paso === 'mini' || ms.paso === 'fin')) min = 5;
      else if (medias && ms.paso === 'pares') min = 7;
      else if (medias && L) {
        const tot = L.tarjetas.length + L.practica.length;
        min = 6 + Math.round((12 * Math.max(0, tot - (ms.pos || 0))) / Math.max(1, tot));
      }
      return {
        id: m.id,
        nombre: m.nombre.split(':')[0],
        medias,
        intentos: medias ? ms.intentos || 0 : 0,
        paso: EA.UI.pasoTxt(m.id).replace(/^Vas en: /, ''),
        min
      };
    });
  }
  // e = R.estado(). Devuelve { k, titulo, det, ayuda, ir, felicita }
  Seguir.calc = e => {
    const base = e.base,
      cod = id => EA.EX[id].D.examen.codigo;
    const r = (k, titulo, det, ir, ayuda, felicita) => ({ k, titulo, det, ir, ayuda: ayuda || '', felicita: felicita || '' });
    if (!R.miExamen())
      return r('elegir', 'Elige tu examen', '¿Cuál quieres estudiar?', () => {
        const d = EA.$('#masex');
        if (d) {
          d.open = true;
          EA.enfocar(d);
        }
      });
    if (!e.repasoOk) {
      const n = Math.min(
        10,
        EA.conExamen(e.repasoExamen, () => EA.SRS.vencidos().length)
      );
      return r(
        'repaso',
        'Seguir: repaso de hoy',
        pl(n, 'pregunta', 'preguntas') + ' · ~' + minPreg(n) + ' min' + (e.repasoExamen === base ? '' : ' · ' + cod(e.repasoExamen)),
        () => EA.Repaso.iniciar(10, e.repasoExamen)
      );
    }
    const plan = EA.Extra.Plan.examen() ? EA.Extra.Plan.calc() : null;
    const hecha = plan ? plan.hoyHechas >= plan.cuota : e.leccionOk; // la lección de hoy (con plan: la cuota del día)
    const lec = leccionDe(base);
    const abrirLec = () => {
      EA.setExamen(base);
      EA.ui.tab = 'rec';
      EA.ui.mapa = false;
      EA.Lesson.seguir(lec.id);
    };
    // a medias: se ofrece aunque ya haya hecho la de hoy, salvo que su mini examen ya se haya intentado
    if (lec && lec.medias && !(hecha && lec.intentos))
      return r('medias', 'Seguir: tu lección', lec.paso + ' · ~' + lec.min + ' min', abrirLec, lec.nombre);
    if (lec && !hecha) return r('leccion', 'Seguir: lección nueva', lec.nombre + ' · ~' + lec.min + ' min', abrirLec);
    if (e.noche && !e.nocheOk) {
      if (e.scs)
        return r(
          'noche',
          'Seguir: repaso nocturno',
          tanda(e.cn.p, e.cn.r),
          () => EA.Cola.iniciar('noc', base),
          'Lo último antes de dormir.'
        );
      if (e.cheat.n)
        return r(
          'noche',
          'Seguir: repaso nocturno',
          pl(e.cheat.n, 'regla', 'reglas') + ' #nocturno · ~5 min',
          () => {
            EA.setExamen(e.cheat.id);
            EA.ui.tab = 'cheat';
            EA.ui.filtroCheat = 'nocturno';
            EA.ir('examen');
          },
          'Al terminar, toca «Hecho» en tu rutina.'
        );
    }
    if (e.domingo && !e.semanalOk) {
      const tit = 'Seguir: repaso semanal';
      if (e.scs) return r('semanal', tit, tanda(e.cs.p, e.cs.r + e.cs.d), () => EA.Cola.iniciar('sem', base));
      if (e.simAbierto && e.zona)
        return r(
          'semanal',
          tit,
          'Simulacro de tu zona floja · ~' + EA.conExamen(base, () => EA.Sim.CFG.dom.min) + ' min',
          () => {
            EA.setExamen(base);
            EA.ui.tab = 'sim';
            EA.Sim.iniciar('dom', e.zona.id);
          },
          'Al terminar, toca «Hecho» en tu rutina.'
        );
      if (e.mini)
        return r(
          'semanal',
          tit,
          'Mini de tu tema más flojo · ~5 min',
          () => {
            EA.setExamen(base);
            EA.ui.tab = 'rec';
            EA.Lesson.examenDirecto(e.mini.id);
          },
          'Al terminar, toca «Hecho» en tu rutina.'
        );
    }
    // todo hecho: felicita y ofrece algo opcional
    const luego = !e.noche && !e.nocheOk && (e.scs ? e.cq.p + e.cq.r > 0 : e.cheat.n > 0);
    const fel = luego ? '¡Listo por ahora! 🎉' : '¡Todo hecho por hoy! 🎉';
    const ay = luego
      ? 'Ya puedes cerrar la app. Vuelve a las ' + R.HORA_NOCHE + ':00 para tu repaso nocturno.'
      : 'Ya puedes cerrar la app. Mañana seguimos.';
    if (e.venc) {
      const n = Math.min(
        10,
        EA.conExamen(e.repasoExamen, () => EA.SRS.vencidos().length)
      );
      return r(
        'listo',
        'Opcional: terminar tu repaso',
        pl(n, 'pregunta', 'preguntas') + ' · ~' + minPreg(n) + ' min',
        () => EA.Repaso.iniciar(10, e.repasoExamen),
        ay,
        fel
      );
    }
    const llena = e.scs && e.cq.p + e.cq.r > EA.Cola.AVISO;
    if (EA.P.rut.flojos !== e.hoy && EA.conExamen(base, () => EA.Extra.Flojos.resumen()))
      return r('listo', 'Opcional: tus puntos débiles', '10 preguntas · ~8 min', () => EA.Extra.Flojos.iniciar(base), ay, fel);
    if (lec && !llena) return r('listo', 'Opcional: otra lección', lec.nombre + ' · ~' + lec.min + ' min', abrirLec, ay, fel);
    const sim = EA.conExamen(base, () => EA.simDesbloqueado());
    return r(
      'listo',
      sim ? 'Opcional: un simulacro' : 'Opcional: ver tu recorrido',
      cod(base),
      () => {
        EA.setExamen(base);
        EA.ui.tab = sim ? 'sim' : 'rec';
        EA.ir('examen');
      },
      ay,
      fel
    );
  };
  // Tu día en pasos numerados (sin botones: la acción siempre es el botón grande de arriba)
  const Dia = (EA.Dia = {});
  Dia.pasos = e => {
    const plan = EA.Extra.Plan.examen() ? EA.Extra.Plan.calc() : null,
      lec = leccionDe(e.base),
      out = [];
    const paso = (k, ok, t, d) => out.push({ k, ok: !!ok, t, d });
    paso(
      'repaso',
      e.repasoOk,
      'Repaso de hoy',
      e.repasoOk ? '' : pl(Math.min(10, e.venc), 'pregunta', 'preguntas') + ' · ~' + minPreg(Math.min(10, e.venc)) + ' min'
    );
    const cuota = plan ? plan.cuota : 1,
      hechas = plan ? plan.hoyHechas : e.leccionOk ? 1 : 0;
    if (lec || hechas)
      paso(
        'leccion',
        hechas >= cuota,
        cuota > 1 ? 'Lecciones (' + Math.min(hechas, cuota) + ' de ' + cuota + ')' : 'Una lección',
        hechas >= cuota || !lec ? '' : lec.nombre + ' · ~' + lec.min + ' min'
      );
    const cuando = e.noche ? '' : 'Desde las ' + R.HORA_NOCHE + ':00 · ';
    if (e.scs) {
      const n = e.cn.p + e.cn.r;
      paso(
        'noche',
        e.nocheOk,
        'Repaso nocturno',
        e.nocheOk ? '' : cuando + (n ? pl(n, 'repaso', 'repasos') + ' · ~' + minPreg(n) + ' min' : 'lo que falles hoy')
      );
    } else paso('noche', e.nocheOk, 'Repaso nocturno', e.nocheOk ? '' : cuando + '~5 min');
    if (e.domingo)
      paso('semanal', e.semanalOk, 'Repaso semanal', e.semanalOk ? '' : e.scs ? tanda(e.cs.p, e.cs.r + e.cs.d) : 'Hoy, porque es domingo');
    return out;
  };
  // boton = k del boton grande: ese paso ya esta arriba y no se repite a la vista
  Dia.html = (e, boton) => {
    const arriba = boton === 'medias' ? 'leccion' : boton;
    const ps = Dia.pasos(e),
      n = ps.filter(x => x.ok).length,
      act = ps.findIndex(x => !x.ok);
    return (
      '<div class="card dia" id="dia"><div class="dia-top"><h3>Tu día</h3><span class="hint">' +
      n +
      ' de ' +
      ps.length +
      ' listo</span></div><ol>' +
      ps
        .map(
          (x, i) =>
            '<li class="' +
            (x.ok ? 'ok' : i === act ? 'ahora' : '') +
            (!x.ok && x.k === arriba ? ' arriba' : '') +
            '" data-k="' +
            x.k +
            '"><span class="dia-n" aria-hidden="true">' +
            (x.ok ? '✓' : i + 1) +
            '</span><div><b>' +
            x.t +
            '</b><span class="sr"> (' +
            (x.ok ? 'hecho' : 'pendiente') +
            ')</span>' +
            (x.d ? '<div class="hint">' + esc(x.d) + '</div>' : '') +
            '</div>' +
            // el semanal no espera a los demas pasos: solo toca un dia y se puede hacer a cualquier hora
            (x.k === 'semanal' && !x.ok && e.scs ? '<button type="button" class="btn ghost sm" id="diaSem">Hacer ahora</button>' : '') +
            '</li>'
        )
        .join('') +
      '</ol>' +
      (EA.P.plan || EA.esRuta() ? '' : '<button class="btn ghost sm" id="diaFecha">📅 Poner la fecha de mi examen</button>') +
      '</div>'
    );
  };
  // Todo lo que no hace falta para estudiar hoy va en secciones cerradas; se recuerda cuál dejaste abierta
  const recuerdaSecciones = el =>
    EA.$$('details.sec', el).forEach(d =>
      d.addEventListener('toggle', () => {
        (EA.ui.sec = EA.ui.sec || {})[d.dataset.sec] = d.open;
      })
    );
  const seccion = (k, tit, dentro) =>
    '<details class="sec" data-sec="' +
    k +
    '"' +
    ((EA.ui.sec || {})[k] ? ' open' : '') +
    '><summary>' +
    tit +
    '</summary>' +
    dentro +
    '</details>';
  Seguir.html = s =>
    '<div class="seguir-caja">' +
    (s.felicita ? '<h3 class="seg-fel">' + s.felicita + '</h3>' + (s.ayuda ? '<div class="seg-a">' + esc(s.ayuda) + '</div>' : '') : '') +
    '<button class="btn seguir' +
    (s.k === 'listo' ? ' opc' : '') +
    '" id="bSeguir" data-k="' +
    s.k +
    '"><span class="seg-tx"><span class="seg-t">' +
    esc(s.titulo) +
    '</span><span class="seg-d">' +
    esc(s.det) +
    '</span></span><span class="seg-f" aria-hidden="true">→</span></button>' +
    (s.ayuda && !s.felicita ? '<div class="hint seg-a">' + esc(s.ayuda) + '</div>' : '') +
    '</div>';

  Object.assign(EA.UI, { recuerdaSecciones, seccion });
})();
