/* EstudioAWS - leccion por modulo: portada -> ¿Que sabes? -> tarjetas + practica libre -> pares -> mini examen -> avance */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    t = EA.t,
    SND = EA.SND;
  const Lesson = (EA.Lesson = {});
  const PASOS = [
    ['cal', '1 ¿Qué sabes?'],
    ['tarj', '2 Tarjetas'],
    ['pares', '3 Pares'],
    ['mini', '4 Mini examen'],
    ['fin', '5 Avance']
  ];
  const main = () => EA.main();
  const volver = () => EA.ir('examen');

  function seqDe(L) {
    const seq = [];
    L.tarjetas.forEach(tj => {
      seq.push({ k: 't', tj });
      L.practica.filter(p => p.despues_de === tj.id).forEach(p => seq.push({ k: 'p', p }));
    });
    return seq;
  }
  function nuevoS(id, via) {
    const L = EA.D.lecciones[id];
    if (!L) return null;
    return { id, L, ms: EA.msDe(id), via: via || 'leccion', seq: seqDe(L) };
  }
  function stepper(S, actual) {
    const ai = PASOS.findIndex(p => p[0] === actual);
    return (
      '<div class="steps">' +
      PASOS.map(
        ([k, lb], i) =>
          '<button class="step ' +
          (i === ai ? 'on' : i <= S.ms.max ? 'done' : '') +
          '" data-paso="' +
          k +
          '"' +
          (i <= S.ms.max && i !== ai ? '' : ' disabled') +
          '>' +
          lb +
          '</button>'
      ).join('') +
      '</div>'
    );
  }
  function cabecera(S, actual, pomo) {
    return (
      '<div class="row sp" style="margin-top:0"><div class="chips"><span class="chip">' +
      esc(S.L.titulo) +
      '</span><span class="chip">🏙️ ' +
      esc(S.L.imagen) +
      '</span></div><div class="row cab-b">' +
      (pomo ? EA.Pomo.boton() : '') +
      '<button class="btn ghost sm" id="bVolver">← Recorrido</button></div></div>' +
      stepper(S, actual)
    );
  }
  function ligar(S) {
    const bv = EA.$('#bVolver');
    if (bv) bv.onclick = volver;
    EA.Pomo.wireBoton(S);
    EA.$$('.step.done').forEach(b => (b.onclick = () => ir(S, b.dataset.paso)));
  }
  function marca(S, paso) {
    const i = PASOS.findIndex(p => p[0] === paso);
    S.ms.paso = paso;
    S.ms.max = Math.max(S.ms.max || 0, i);
    EA.guardar();
  }
  function ir(S, paso, pos) {
    if (EA.Pomo.paso(S, () => irYa(S, paso, pos))) return;
    irYa(S, paso, pos);
  }
  function irYa(S, paso, pos) {
    window.scrollTo(0, 0);
    if (paso === 'cal') return cal(S);
    if (paso === 'tarj') {
      if (pos != null) S.ms.pos = pos;
      return tarj(S);
    }
    if (paso === 'pares') return pares(S);
    if (paso === 'mini') return mini(S);
    return fin(S);
  }

  // ---------- entrada ----------
  Lesson.abrir = id => {
    EA.limpiar();
    const S = nuevoS(id, 'leccion');
    if (!S) {
      EA.toast('Este módulo aún está en preparación');
      return EA.ir('examen');
    }
    portada(S);
  };
  Lesson.examenDirecto = id => {
    EA.limpiar();
    const S = nuevoS(id, 'directo');
    if (!S) return EA.ir('examen');
    window.scrollTo(0, 0);
    main().innerHTML =
      '<div class="card"><h2>Examen directo: ' +
      esc(S.L.titulo) +
      '</h2><p>Son 5 preguntas del módulo <b>' +
      esc(S.L.imagen) +
      '</b>. Con 4 aciertos (80 %) dominas el módulo sin pasar por la lección. Si no llegas, puedes hacer la lección y reintentar.</p>' +
      '<div class="row"><button class="btn" id="go">Empezar el examen</button><button class="btn ghost" id="vv">Volver</button></div></div>';
    EA.$('#go').onclick = () => mini(S);
    EA.$('#vv').onclick = volver;
  };
  function portada(S) {
    const L = S.L,
      ms = S.ms;
    const dom = ms.estado === 'dominado';
    const continuar = !dom && (ms.calHecho || ms.pos > 0 || Object.keys(ms.leidas || {}).length);
    window.scrollTo(0, 0);
    main().innerHTML =
      '<div class="card">' +
      cabecera(S, ms.paso || 'cal') +
      '<h2>' +
      esc(L.titulo) +
      (dom ? ' ✅' : '') +
      '</h2>' +
      EA.Ingles.aviso(EA.exId, L.modulo) +
      '<div class="analog"><h4>🏙️ En la ciudad</h4><b>' +
      esc(L.imagen) +
      '</b></div>' +
      '<p><b>Al terminar podrás:</b> ' +
      esc(L.objetivo) +
      '</p>' +
      (L.tareas_guia && L.tareas_guia.length
        ? '<details><summary class="hint">Qué cubre de la guía oficial</summary><ul class="small">' +
          L.tareas_guia.map(x => '<li>' + esc(x) + '</li>').join('') +
          '</ul></details>'
        : '') +
      EA.Pomo.opcion() +
      '<div class="row"><button class="btn" id="go">' +
      (dom ? 'Repasar la lección' : continuar ? 'Continuar la lección' : 'Empezar la lección') +
      '</button>' +
      (dom ? '' : '<button class="btn ghost" id="dir">Ya lo sé: examen directo</button>') +
      '</div>' +
      (ms.mejor ? '<p class="hint">Mejor mini examen: ' + ms.mejor + ' %</p>' : '') +
      '</div>';
    ligar(S);
    EA.Pomo.wireOpcion();
    EA.$('#go').onclick = () => {
      if (dom) return ir(S, 'tarj', 0);
      reanudar(S);
    };
    if (EA.$('#dir')) EA.$('#dir').onclick = () => mini(Object.assign(S, { via: 'directo' }));
  }

  // Sigue justo donde quedó (lo usa el botón "Seguir" del inicio); una lección sin empezar abre su portada
  Lesson.seguir = id => {
    EA.limpiar();
    const S = nuevoS(id, 'leccion');
    if (!S) return Lesson.abrir(id);
    const ms = S.ms;
    if (!(ms.calHecho || ms.pos > 0 || ms.max > 0 || Object.keys(ms.leidas || {}).length)) return portada(S);
    reanudar(S);
  };
  function reanudar(S) {
    const ms = S.ms;
    let p = ms.paso && ms.max > 0 ? ms.paso : 'cal';
    if (p === 'cal' && ms.calHecho) p = 'tarj';
    ir(S, p === 'fin' ? 'tarj' : p);
  }

  // ---------- 1. ¿Que sabes? ----------
  function cal(S) {
    marca(S, 'cal');
    const L = S.L;
    const items = L.calentamiento.map(c =>
      EA.normQ({ id: c.id, enunciado: c.pregunta, opciones: c.opciones, correctas: c.correctas, explicacion: c.explicacion }, 'calent', [
        L.modulo
      ])
    );
    EA.Quiz.iniciar({
      titulo: '¿Qué sabes?',
      items,
      modo: 'practica',
      nota: false,
      imagen: L.imagen,
      salir: volver,
      alTerminar: res => {
        S.ms.calHecho = true;
        EA.guardar();
        window.scrollTo(0, 0);
        main().innerHTML =
          '<div class="card">' +
          cabecera(S, 'cal') +
          '<div class="verdict">Calentamiento listo: ' +
          res.ok +
          '/' +
          res.total +
          '</div>' +
          '<p>Esto no cuenta como nota: sirve para que tu cerebro se prepare y notes qué ya sabes y qué no. Ahora vienen las tarjetas, una idea por pantalla.</p>' +
          '<div class="row"><button class="btn" id="go">Ir a las tarjetas →</button></div></div>';
        ligar(S);
        EA.$('#go').onclick = () => ir(S, 'tarj', S.ms.pos || 0);
      }
    });
  }

  // Parte tecnica: con `tecnico` va separada en lo que va si o si, lo opcional y los detalles; sin el, el parrafo `concepto`
  const TEC = [
    ['orden', 'ol', '🔒 Va sí o sí, en este orden'],
    ['base', 'ul', '🔒 Va sí o sí'],
    ['opcional', 'ul', '➕ Opcional: tú decides'],
    ['detalle', 'ul', '🔎 Detalle']
  ];
  const punto = s => {
    const i = s.indexOf(' → ');
    return '<li>' + (i > 0 ? '<b>' + esc(s.slice(0, i)) + '</b> → ' + esc(s.slice(i + 3)) : esc(s)) + '</li>';
  };
  const tecnico = tj =>
    !tj.tecnico
      ? '<div class="concepto"><b>Ahora lo técnico</b><br>' + t(tj.concepto) + '</div>'
      : TEC.filter(x => (tj.tecnico[x[0]] || []).length)
          .map(
            ([k, tag, tit]) =>
              '<div class="concepto tec-' +
              k +
              '"><b>' +
              tit +
              '</b><' +
              tag +
              '>' +
              tj.tecnico[k].map(punto).join('') +
              '</' +
              tag +
              '></div>'
          )
          .join('');

  // ---------- 2. Tarjetas y practica libre ----------
  function tarj(S) {
    const ms = S.ms,
      seq = S.seq;
    if (ms.pos >= seq.length || ms.pos < 0) ms.pos = ms.pos < 0 ? 0 : seq.length;
    if (ms.pos >= seq.length) return ir(S, 'pares');
    marca(S, 'tarj');
    const it = seq[ms.pos];
    if (it.k === 'p') {
      const p = EA.PR[it.p.id];
      return EA.Quiz.libre(p, {
        titulo: 'Práctica libre',
        salir: volver,
        alTerminar: () => {
          ms.pos++;
          EA.guardar();
          ir(S, 'tarj');
        }
      });
    }
    const tj = it.tj,
      L = S.L;
    const nT = L.tarjetas.length,
      iT = L.tarjetas.findIndex(x => x.id === tj.id) + 1;
    const leida = !!ms.leidas[tj.id];
    main().innerHTML =
      '<div class="card">' +
      cabecera(S, 'tarj', true) +
      '<div class="chips"><span class="chip">Tarjeta ' +
      iT +
      '/' +
      nT +
      '</span></div>' +
      '<h2>' +
      esc(tj.titulo) +
      '</h2>' +
      '<div class="analog"><h4>🏙️ Primero, la ciudad: ' +
      esc(L.imagen) +
      '</h4>' +
      t(tj.analogia) +
      '</div>' +
      '<div id="conc"' +
      (leida ? '' : ' hidden') +
      '>' +
      tecnico(tj) +
      (tj.clave_examen
        ? '<div class="key senal">' +
          (EA.esRuta() ? '🎯 Recuerda: ' : tj.tecnico ? '🎯 Señal de examen: ' : 'Señal de examen: ') +
          esc(tj.clave_examen) +
          '</div>'
        : '') +
      (tj.fuente && /^https?:/.test(tj.fuente)
        ? '<div class="hint small">Fuente: <a href="' + esc(tj.fuente) + '" target="_blank" rel="noopener">' + esc(tj.fuente) + '</a></div>'
        : '') +
      '</div>' +
      '<div class="row acciones acc-tarj"><button class="btn ghost" id="ant"' +
      (ms.pos === 0 ? ' disabled' : '') +
      '>← Anterior</button>' +
      '<button class="btn" id="ver"' +
      (leida ? ' hidden' : '') +
      '>Ver el concepto técnico</button>' +
      '<button class="btn" id="sig"' +
      (leida ? '' : ' hidden') +
      '>Siguiente →</button><span id="goat-voz"></span></div></div>';
    ligar(S);
    if (EA.Goat) EA.Goat.voz(EA.$('#goat-voz'), S, tj);
    EA.$('#ant').onclick = () => {
      ms.pos--;
      EA.guardar();
      ir(S, 'tarj');
    };
    EA.$('#ver').onclick = e => {
      SND.tap();
      EA.$('#conc').hidden = false;
      EA.$('#ver').hidden = true;
      EA.$('#sig').hidden = false;
      if (!ms.leidas[tj.id]) {
        ms.leidas[tj.id] = 1;
        EA.tocar();
        EA.xp(2, e.target);
        EA.guardar();
      }
      EA.enfocar(EA.$('#conc'));
    };
    EA.$('#sig').onclick = () => {
      SND.tap();
      EA.Pomo.vio(S, tj);
      ms.pos++;
      EA.guardar();
      ir(S, 'tarj');
    };
  }

  // ---------- 3. Pares ----------
  function pares(S) {
    marca(S, 'pares');
    EA.marcaDia('leccion'); // rutina: terminar las tarjetas cuenta como leccion del dia
    const L = S.L;
    main().innerHTML =
      '<div class="card">' +
      cabecera(S, 'pares', true) +
      '<h2>Pares que se confunden</h2><p class="hint">En el examen suelen ofrecerte dos opciones parecidas. Mira en qué se distinguen.</p>' +
      L.pares
        .map(
          p =>
            '<div class="analog"><div class="pair"><div><b>' +
            esc(p.a) +
            '</b>' +
            esc(p.a_es) +
            '</div><div><b>' +
            esc(p.b) +
            '</b>' +
            esc(p.b_es) +
            '</div></div><div class="key">' +
            esc(p.como_distinguir) +
            '</div></div>'
        )
        .join('') +
      '<div class="row"><button class="btn ghost" id="ant">← Tarjetas</button><button class="btn" id="go">Ir al mini examen →</button></div></div>';
    ligar(S);
    EA.$('#ant').onclick = () => {
      S.ms.pos = Math.max(0, S.seq.length - 1);
      ir(S, 'tarj');
    };
    EA.$('#go').onclick = () => ir(S, 'mini');
  }

  // ---------- 4. Mini examen ----------
  function mini(S) {
    window.scrollTo(0, 0);
    if (S.via !== 'directo') marca(S, 'mini');
    const L = S.L;
    const items = EA.SRS.intercalar(L.mini_examen.map(q => EA.Q[q.id]));
    EA.Quiz.iniciar({
      titulo: 'Mini examen',
      items,
      modo: 'practica',
      tipo: 'mini',
      ayuda: items.length + ' preguntas, de una vez; 80 % conquista el tema.',
      imagen: L.imagen,
      salir: volver,
      alTerminar: res => resultadoMini(S, res)
    });
  }
  function resultadoMini(S, res) {
    const ms = S.ms,
      L = S.L;
    ms.intentos = (ms.intentos || 0) + 1;
    ms.mejor = Math.max(ms.mejor || 0, res.pct);
    EA.Cola.entrarLeccion(S.id); // colas (solo SCS): las reglas de la leccion entran a la noche y a la semana, apruebe o no (tambien con examen directo)
    EA.Pomo.finMini();
    EA.marcaDia('leccion'); // rutina: un mini examen terminado cuenta como leccion del dia (guarda)
    window.scrollTo(0, 0);
    if (res.pct >= 80) return dominado(S, res);
    main().innerHTML =
      '<div class="card"><div class="verdict bad">Mini examen: ' +
      res.ok +
      '/' +
      res.total +
      ' (' +
      res.pct +
      ' %)</div>' +
      '<p>Necesitas 80 % (4 de 5) para encender el edificio de <b>' +
      esc(L.imagen) +
      '</b>. No pasa nada: repasa las tarjetas y vuelve a intentar. Las que fallaste ya quedaron en tu repaso de mañana.</p>' +
      '<div class="row"><button class="btn" id="rep">Repasar las tarjetas</button><button class="btn ghost" id="re">Reintentar el mini examen</button><button class="btn ghost" id="vv">Volver al recorrido</button></div></div>';
    EA.$('#rep').onclick = () => {
      S.via = 'leccion';
      ir(S, 'tarj', 0);
    };
    EA.$('#re').onclick = () => mini(S);
    EA.$('#vv').onclick = volver;
  }
  function dominado(S, res) {
    const ms = S.ms,
      L = S.L;
    const nuevo = ms.estado !== 'dominado';
    const zAntes = nuevo ? EA.zonasCompletas() : [];
    let zonas = [];
    let xp1 = 0,
      xp2 = 0;
    if (nuevo) {
      ms.estado = 'dominado';
      ms.dominado = EA.hoy();
      xp1 = 50;
    }
    if (S.via === 'leccion' && !ms.leccionOk) {
      ms.leccionOk = true;
      xp2 = 30;
    }
    EA.tocar();
    if (nuevo) {
      SND.lvl();
      EA.confetti(200);
      EA.dar('primer-modulo');
      if (EA.dominados() * 2 >= EA.disponibles.length) EA.dar('mapa-50');
      zonas = EA.zonasNuevas(zAntes); // hito de zona: una sola vez (queda marcada en el perfil)
      if (zonas.length)
        setTimeout(() => {
          SND.lvl();
          if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) EA.confetti(260);
          EA.toast('🏆 ¡Zona ' + zonas[0].nombre + ' completa!');
        }, 1500);
    }
    if (xp2) setTimeout(() => EA.xp(xp2), 400);
    if (xp1) setTimeout(() => EA.xp(xp1), 1000);
    EA.guardar();
    main().innerHTML =
      '<div class="card"><div class="verdict ok">' +
      (nuevo ? '🏢 ¡Edificio encendido!' : '✅ Aprobado de nuevo') +
      ' · ' +
      res.ok +
      '/' +
      res.total +
      ' (' +
      res.pct +
      ' %)</div>' +
      zonas.map(z => '<div class="zona-hito" role="status">🏆 ¡Zona ' + esc(z.nombre) + ' completa!</div>').join('') +
      '<p>Dominaste <b>' +
      esc(L.imagen) +
      '</b>.' +
      (nuevo ? ' <span class="combo">+' + (xp1 + xp2) + ' XP</span> (' + (xp2 ? 'lección completada 30 + ' : '') + 'edificio 50).' : '') +
      '</p>' +
      '<div class="analog"><h4>📌 Estas reglas ya están en tu cheat-sheet</h4>' +
      L.reglas.map(r => '<div class="rule">' + esc(r) + '</div>').join('') +
      '</div>' +
      '<div class="row"><button class="btn" id="av">Ver el avance del siguiente módulo →</button><button class="btn ghost" id="vv">Volver al recorrido</button></div></div>';
    EA.$('#av').onclick = () => {
      marca(S, 'fin');
      fin(S);
    };
    EA.$('#vv').onclick = volver;
    if (EA.Goat) EA.Goat.celebra(S, res);
  }

  // ---------- 5. Avance del siguiente ----------
  function fin(S) {
    window.scrollTo(0, 0);
    const L = S.L,
      av = L.avance_siguiente;
    const sigDef = av && EA.modById[av.modulo];
    const sigLec = EA.siguienteConLeccion(S.id);
    let html = '<div class="card"><h2>🎬 Avance del siguiente módulo</h2>';
    if (av && sigDef) {
      html +=
        '<p><b>' +
        esc(sigDef.nombre) +
        '</b> · ' +
        esc(sigDef.imagen) +
        (sigDef.tiene_leccion ? '' : ' <span class="chip warn">En preparación</span>') +
        '</p>' +
        '<div class="analog"><h4>La pregunta que se responde allí</h4>' +
        t(av.pregunta) +
        '</div>';
    } else {
      html +=
        '<p>¡Terminaste el recorrido por la ciudad! Ahora viene la <b>Parte 2: Simulacros</b>, donde mides todo en formato examen.</p>';
    }
    html +=
      '<div class="row">' +
      (sigLec
        ? '<button class="btn" id="goN">Ir a ' + esc(sigLec.nombre) + '</button>'
        : av
          ? ''
          : '<button class="btn" id="goS">Ir a los simulacros</button>') +
      '<button class="btn ghost" id="vv">Volver al recorrido</button></div></div>';
    main().innerHTML = html;
    if (EA.$('#goN'))
      EA.$('#goN').onclick = () => {
        if (EA.estados()[sigLec.id] === 'bloq') {
          EA.toast('Ese módulo se desbloquea al dominar el anterior');
          EA.ir('examen');
        } else Lesson.abrir(sigLec.id);
      };
    if (EA.$('#goS'))
      EA.$('#goS').onclick = () => {
        EA.ui.tab = 'sim';
        EA.ir('examen');
      };
    EA.$('#vv').onclick = volver;
  }
})();
