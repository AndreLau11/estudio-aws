/* EstudioAWS - pomodoro de la lección: 20 min de estudio, 3 preguntas de lo que acabas de ver (5 min) y 5 min de descanso.
   Nunca corta una tarjeta: al sonar, espera al siguiente cambio de pantalla de la lección. Fuera de la lección el tiempo se detiene.
   En el repaso semanal y en los puntos débiles es otro ritmo: 25 min, espera a que termines la pregunta y 5 min de descanso, sin preguntas extra. */
(function () {
  'use strict';
  const EA = window.EA,
    esc = EA.esc,
    t = EA.t,
    SND = EA.SND;
  const MIN = 60000,
    K = 'estudioaws:pomo';
  const Po = (EA.Pomo = { ESTUDIO: 20, SEMANAL: 25, PREG: 5, DESC: 5, LARGO: 15, CADA: 4, N: 3, ahora: () => Date.now(), st: null });
  // st = { perfil, ex, lec, rep (true: entre preguntas, 25 min), aj (ajuste que lo enciende), dia, fase: estudio|aviso|preguntas|descanso, fin, resto (en pausa), manual, fuera, ronda, vistas: [[leccion, tarjeta]], mini, listo }
  let reloj = null,
    cont = null,
    clave = '';
  // lo que en la lección es S; el semanal viene encendido y el de puntos débiles se activa con 🍅
  Po.SEM = { id: 'semanal', rep: true, aj: 'pomoSem' };
  Po.FLO = { id: 'flojos', rep: true, aj: 'pomoFlo' };
  const activo = S => (S && S.aj === 'pomoSem' ? EA.aj.pomoSem !== false : EA.aj[(S && S.aj) || 'pomo'] === true);
  const minutos = s => (s.rep ? Po.SEMANAL : Po.ESTUDIO);
  const guardar = () => {
    try {
      if (Po.st) localStorage.setItem(K, JSON.stringify(Po.st));
      else localStorage.removeItem(K);
    } catch (e) {
      /* sin almacenamiento sigue en memoria */
    }
  };
  function cargar(S) {
    let s = null;
    try {
      s = JSON.parse(localStorage.getItem(K));
    } catch (e) {
      return null;
    }
    if (!s || !Array.isArray(s.vistas) || s.perfil !== EA.P.nombre || s.ex !== EA.exId || s.lec !== S.id || s.dia !== EA.hoy()) return null;
    if (s.fase === 'preguntas') s.fase = 'aviso';
    return s.resto != null || s.fase === 'aviso' || s.fin > Po.ahora() - 10 * MIN ? s : null; // la app se cerró hace rato: ronda nueva
  }
  const nueva = (S, ronda) => ({
    perfil: EA.P.nombre,
    ex: EA.exId,
    lec: S.id,
    rep: !!S.rep,
    aj: S.aj,
    dia: EA.hoy(),
    fase: 'estudio',
    fin: Po.ahora() + minutos(S) * MIN,
    resto: null,
    ronda: ronda || 1,
    vistas: []
  });
  const falta = () => {
    const s = Po.st;
    return Math.max(0, s.resto != null ? s.resto : s.fin - Po.ahora());
  };
  const mmss = ms => {
    const x = Math.ceil(ms / 1000);
    return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0');
  };
  function alarma() {
    SND.lvl();
    setTimeout(() => SND.lvl(), 900);
    try {
      if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
    } catch (e) {
      /* sin vibración */
    }
  }

  // ---------- barra ----------
  function pintar() {
    const s = Po.st;
    let el = document.getElementById('pomo');
    if (!s || s.fuera || s.fase === 'descanso') {
      if (el) el.remove();
      clave = '';
    } else {
      const k = [s.fase, s.resto != null, s.mini].join();
      if (!el || k !== clave) {
        if (!el) {
          el = document.createElement('div');
          el.id = 'pomo';
          EA.main().before(el);
        }
        clave = k;
        const tx =
          s.fase === 'aviso'
            ? s.mini
              ? '⏰ Ya hiciste el mini examen'
              : s.rep
                ? '⏰ Termina esta pregunta y descansa'
                : '⏰ Termina esto y vienen ' + Po.N + ' preguntas'
            : s.fase === 'preguntas'
              ? '🧠 Responde'
              : s.resto != null
                ? '⏸ En pausa'
                : '🍅 Estudia';
        el.className = s.fase;
        el.innerHTML =
          '<b>' +
          tx +
          '</b>' +
          (s.fase === 'aviso' ? '' : '<span class="pomo-t" role="timer"></span>') +
          '<span class="pomo-b">' +
          (s.mini ? '<button type="button" class="btn sm" id="pomoDesc">Descansar</button>' : '') +
          (s.fase === 'estudio'
            ? '<button type="button" class="btn ghost sm" id="pomoPausa" aria-label="' +
              (s.resto != null ? 'Seguir el tiempo' : 'Pausar el tiempo') +
              '">' +
              (s.resto != null ? '▶' : '⏸') +
              '</button>'
            : '') +
          '<button type="button" class="btn ghost sm" id="pomoNo" aria-label="Apagar el pomodoro">✕</button></span>';
        EA.$('#pomoNo', el).onclick = () => {
          Po.apagar();
          EA.toast(
            s.aj === 'pomoFlo'
              ? 'Pomodoro apagado. Vuelve a activarlo con 🍅 en tus puntos débiles.'
              : s.rep
                ? 'Pomodoro apagado. Vuelve a activarlo con 🍅 en el repaso.'
                : 'Pomodoro apagado. Vuelve a activarlo con 🍅 en la lección.'
          );
        };
        if (EA.$('#pomoPausa', el))
          EA.$('#pomoPausa', el).onclick = () => {
            SND.tap();
            if (s.resto != null) {
              s.fin = Po.ahora() + s.resto;
              s.resto = null;
              s.manual = false;
            } else {
              s.resto = falta();
              s.manual = true;
            }
            guardar();
            pintar();
          };
        if (EA.$('#pomoDesc', el)) EA.$('#pomoDesc', el).onclick = () => descansar(null);
      }
      const r = EA.$('.pomo-t', el);
      if (r) r.textContent = mmss(falta());
    }
    EA.$$('.b-pomo').forEach(b => {
      b.hidden = !!s && !s.fuera;
    });
  }
  Po.tic = () => {
    const s = Po.st;
    if (!s) return;
    if (s.resto == null && !s.fuera && s.fin <= Po.ahora()) {
      if (s.fase === 'estudio') {
        s.fase = 'aviso';
        guardar();
        alarma();
        EA.toast('⏰ ¡' + minutos(s) + ' minutos! Termina lo que estás viendo.');
      } else if (s.fase === 'preguntas') {
        alarma();
        descansar(cont);
      } // se acabaron los 5 minutos: a descansar
      else if (s.fase === 'descanso' && !s.listo) {
        s.listo = true;
        guardar();
        alarma();
        pantallaDescanso();
      }
    }
    pintar();
    const d = document.getElementById('pomoT');
    if (d) d.textContent = mmss(falta());
  };
  const andar = () => {
    if (!reloj) reloj = setInterval(Po.tic, 1000);
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) Po.tic();
  }); // el teléfono frena el reloj con la app escondida

  // ---------- entradas desde la lección ----------
  // Antes de cada pantalla de la lección. true = primero van las preguntas o el descanso; después se llama a `seguir`.
  Po.paso = (S, seguir) => {
    if (!activo(S) || !EA.P) return false;
    let s = Po.st;
    if (s && (s.perfil !== EA.P.nombre || !!s.rep !== !!S.rep || (s.rep && s.lec !== S.id))) s = null; // la lección y cada repaso llevan rondas distintas
    if (!s) {
      s = Po.st = cargar(S);
      if (!s) {
        s = Po.st = nueva(S);
        EA.toast('🍅 Empezamos: ' + minutos(S) + ' minutos' + (EA.aj.mute ? '. 🔇 Sonido apagado: el aviso solo se verá' : ''));
      }
    }
    s.fuera = false;
    if (s.resto != null && !s.manual) {
      s.fin = Po.ahora() + s.resto;
      s.resto = null;
    }
    if (s.ex !== EA.exId) {
      s.ex = EA.exId;
      s.vistas = [];
    }
    s.lec = S.id;
    guardar();
    andar();
    Po.tic();
    if (s.fase === 'aviso') {
      if (s.mini || s.rep) descansar(seguir);
      else preguntas(S, seguir);
      return true;
    }
    if (s.fase === 'descanso') {
      cont = seguir;
      pantallaDescanso();
      return true;
    }
    return false;
  };
  Po.vio = (S, tj) => {
    const s = Po.st;
    if (s && !s.vistas.some(x => x[0] === S.id && x[1] === tj.id)) {
      s.vistas.push([S.id, tj.id]);
      guardar();
    }
  };
  Po.finMini = () => {
    const s = Po.st;
    if (s && s.fase === 'aviso') {
      s.mini = true;
      guardar();
      pintar();
    }
  }; // el mini examen ya preguntó: sigue el descanso
  Po.fuera = () => {
    const s = Po.st;
    if (!s || s.fuera || s.fase === 'descanso') return; // el descanso sigue contando y avisa en cualquier pantalla
    if (s.fase === 'preguntas') s.fase = 'aviso';
    if (s.fase === 'estudio' && s.resto == null) s.resto = falta();
    s.fuera = true;
    guardar();
    pintar();
  };
  // Se terminó la tanda de puntos débiles: si ya sonó, primero el descanso; si no, el tiempo queda en pausa para la siguiente
  Po.finTanda = (S, seguir) => {
    const s = Po.st;
    if (s && s.lec === S.id && s.fase === 'aviso') return descansar(seguir);
    seguir();
  };
  // Se terminó el repaso: se quita el reloj sin cambiar la elección
  Po.cerrar = () => {
    Po.st = null;
    cont = null;
    clearInterval(reloj);
    reloj = null;
    guardar();
    pintar();
  };
  Po.apagar = () => {
    EA.aj[Po.st && Po.st.rep ? Po.st.aj || 'pomoSem' : 'pomo'] = false;
    EA.guardarAjustes();
    Po.cerrar();
    const d = document.getElementById('pomoDes');
    if (d) d.remove();
  };
  Po.activar = S => {
    EA.aj[(S && S.aj) || 'pomo'] = true;
    EA.guardarAjustes();
    if (S) Po.paso(S, null);
  };
  Po.opcion = () =>
    '<label class="pomo-op"><input type="checkbox" id="pomoOn"' +
    (activo(null) ? ' checked' : '') +
    '><span><b>🍅 Estudiar con pomodoro</b><span class="hint">' +
    Po.ESTUDIO +
    ' min de estudio, ' +
    Po.N +
    ' preguntas de lo que viste y ' +
    Po.DESC +
    ' min de descanso.</span></span></label>';
  Po.wireOpcion = () => {
    const c = EA.$('#pomoOn');
    if (c)
      c.onchange = () => {
        SND.tap();
        if (c.checked) Po.activar(null);
        else Po.apagar();
      };
  };
  Po.boton = () =>
    '<button type="button" class="btn ghost sm b-pomo" aria-label="Activar el pomodoro" title="Activar el pomodoro"' +
    (Po.st && !Po.st.fuera ? ' hidden' : '') +
    '>🍅</button>';
  Po.wireBoton = S =>
    EA.$$('.b-pomo').forEach(b => {
      b.onclick = () => {
        SND.tap();
        Po.activar(S);
      };
    });

  // ---------- 3 preguntas de lo que acabas de ver ----------
  // La señal de examen de la tarjeta: «pista → respuesta» se pregunta por la pista; si no tiene esa forma, por la idea de la tarjeta
  Po.pregunta = tj => {
    const k = String(tj.clave_examen || ''),
      p = k.split(/ (?:→|->|=>) /);
    return p.length === 2 && p[0].length >= 12
      ? { q: p[0].replace(/^Si el enunciado (?:dice|pide|habla de) /i, 'El enunciado dice: '), sub: '¿Qué respuesta buscas?' }
      : { q: tj.titulo, sub: 'Explícalo con tus palabras.' };
  };
  function preguntas(S, seguir) {
    const s = Po.st,
      D = EA.D.lecciones;
    const busca = ([l, id]) => D[l] && D[l].tarjetas.find(x => x.id === id);
    let ts = EA.barajar(s.vistas).map(busca).filter(Boolean);
    if (ts.length < Po.N) ts = ts.concat(EA.barajar(S.L.tarjetas.filter(x => S.ms.leidas[x.id] && !ts.includes(x)))); // pocas nuevas: otras ya vistas de la lección
    ts = ts.slice(0, Po.N);
    if (!ts.length) return descansar(seguir);
    s.fase = 'preguntas';
    s.fin = Po.ahora() + Po.PREG * MIN;
    guardar();
    Po.tic();
    cont = seguir;
    const mal = [];
    let i = 0;
    const una = () => {
      window.scrollTo(0, 0);
      if (i >= ts.length) {
        EA.main().innerHTML =
          '<div class="card"><div class="verdict ok">🧠 Recordaste ' +
          (ts.length - mal.length) +
          ' de ' +
          ts.length +
          '</div>' +
          (mal.length
            ? '<p>Dale otra mirada a: ' + mal.map(x => '<b>' + esc(x.titulo) + '</b>').join(' · ') + '</p>'
            : '<p>Todo sigue fresco.</p>') +
          '<div class="row acciones"><button class="btn" id="pomoFin">Descansar</button></div></div>';
        EA.$('#pomoFin').onclick = () => {
          SND.tap();
          descansar(seguir);
        };
        return;
      }
      const tj = ts[i],
        p = Po.pregunta(tj);
      EA.main().innerHTML =
        '<div class="card" id="pomoQ"><div class="chips"><span class="chip">🧠 Lo que acabas de ver ' +
        (i + 1) +
        '/' +
        ts.length +
        '</span></div><h2>' +
        esc(p.q) +
        '</h2><p>' +
        p.sub +
        ' Dilo en voz alta o piénsalo antes de ver la respuesta.</p>' +
        '<div id="pomoR" hidden><div class="key senal">🎯 ' +
        esc(tj.clave_examen || tj.titulo) +
        '</div><div class="analog">' +
        t(tj.analogia) +
        '</div></div>' +
        '<div class="row acciones" id="pomoA"><button class="btn" id="pomoVer">Ver la respuesta</button><button class="btn ghost" id="pomoSaltar">Saltar y descansar</button></div></div>';
      EA.$('#pomoSaltar').onclick = () => descansar(seguir);
      EA.$('#pomoVer').onclick = () => {
        SND.tap();
        EA.$('#pomoR').hidden = false;
        EA.$('#pomoA').innerHTML =
          '<button class="btn" id="pomoSi">✅ La recordé</button><button class="btn ghost" id="pomoMal">❌ No la recordé</button>';
        EA.$('#pomoSi').onclick = e => {
          SND.ok();
          EA.tocar();
          EA.xp(2, e.target);
          EA.guardar();
          i++;
          una();
        };
        EA.$('#pomoMal').onclick = () => {
          SND.tap();
          EA.tocar();
          EA.guardar();
          mal.push(tj);
          i++;
          una();
        };
      };
    };
    una();
  }

  // ---------- descanso ----------
  function descansar(seguir) {
    const s = Po.st;
    if (!s) return seguir && seguir();
    cont = seguir;
    s.largo = !s.rep && s.ronda % Po.CADA === 0;
    s.fase = 'descanso';
    s.mini = false;
    s.listo = false;
    s.resto = null;
    s.fin = Po.ahora() + (s.largo ? Po.LARGO : Po.DESC) * MIN;
    guardar();
    pintar();
    pantallaDescanso();
  }
  function pantallaDescanso() {
    const s = Po.st;
    let d = document.getElementById('pomoDes');
    if (!d) {
      d = document.createElement('div');
      d.id = 'pomoDes';
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-label', 'Descanso');
      document.body.appendChild(d);
    }
    d.innerHTML =
      '<div class="card">' +
      (s.listo
        ? '<div class="pomo-e">🔔</div><h2>¡Listo, a seguir!</h2><p>Vienen otros ' + minutos(s) + ' minutos.</p>'
        : '<div class="pomo-e">☕</div><h2>Descansa ' +
          (s.largo ? Po.LARGO : Po.DESC) +
          ' minutos</h2><div id="pomoT" role="timer">' +
          mmss(falta()) +
          '</div><p>Levántate, toma agua y mira lejos. Deja la app abierta y te aviso con un sonido.</p>') +
      '<button type="button" class="btn' +
      (s.listo ? '' : ' ghost') +
      '" id="pomoSeguir">' +
      (s.listo ? '▶ Seguir estudiando' : 'Seguir ya') +
      '</button>' +
      '<button type="button" class="btn ghost" id="pomoBasta">Terminar por hoy</button></div>';
    const cerrar = () => {
      d.remove();
      const f = cont;
      cont = null;
      return f;
    };
    EA.$('#pomoSeguir', d).onclick = () => {
      SND.tap();
      const f = cerrar();
      Po.st = nueva({ id: s.lec, rep: s.rep, aj: s.aj }, s.ronda + 1);
      guardar();
      Po.tic();
      if (f) f();
    };
    EA.$('#pomoBasta', d).onclick = () => {
      cerrar();
      Po.st = null;
      clearInterval(reloj);
      reloj = null;
      guardar();
      EA.ir('inicio');
    };
    EA.$('#pomoSeguir', d).focus({ preventScroll: true });
  }
})();
