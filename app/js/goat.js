/* EstudioAWS - "¿Estoy listo?", sesión de 5 minutos, modo escuchar y celebración al conquistar un tema.
   Solo lee lo que la app ya guarda; no agrega campos al perfil (velocidad y "Seguir solo" van en EA.aj, del dispositivo). */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND;
  const G = (EA.Goat = {});
  const quieto = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- 1. ¿Estoy listo? ----------
  G.MIN_PREG = 8; // con menos preguntas distintas respondidas, un dominio no lleva número
  G.MIN_PESO = 50; // el número general sale solo si los dominios con datos pesan al menos esto del examen
  const temasDe = d => EA.disponibles.filter(m => ((EA.D.lecciones[m.id] || {}).dominios || []).includes(d));
  const dominado = id => (EA.P.mods[id] || {}).estado === 'dominado';

  // Datos puros (sin tocar la pantalla). Por dominio:
  //   temas   = suma de la mejor nota de cada tema conquistado / temas del dominio
  //   preguntas = promedio de las respondidas: acertada 80 + 5 por nivel de repaso (hasta 100); fallada 0
  //   sim     = mejor nota del simulacro de ese dominio (si lo hiciste)
  //   pct     = sin simulacro (temas + preguntas) / 2; con simulacro 40 % temas + 30 % preguntas + 30 % simulacro
  function estimar() {
    const P = EA.P,
      sd = EA.statsDominios(),
      niv = {};
    Object.keys(P.items).forEach(id => {
      const q = EA.Q[id],
        it = P.items[id];
      if (!q || q.fuera || !it.vistas) return;
      niv[q.dominio] = (niv[q.dominio] || 0) + (it.ultimo === 'ok' ? 80 + 5 * (it.nivel || 0) : 0);
    });
    const dominios = (EA.D.examen.dominios || []).map(d => {
      const ms = temasDe(d.id),
        hechos = ms.filter(m => dominado(m.id));
      const s = sd[d.id] || { ok: 0, vistos: 0 };
      const temas = ms.length ? Math.round(hechos.reduce((a, m) => a + Math.max(80, P.mods[m.id].mejor || 0), 0) / ms.length) : null;
      const preg = s.vistos ? Math.round((niv[d.id] || 0) / s.vistos) : 0;
      const r = P.sim['dom:' + d.id],
        sim = r && r.intentos ? r.mejor : null;
      const partes = [
        [temas, sim == null ? 50 : 40],
        [preg, sim == null ? 50 : 30],
        [sim, 30]
      ].filter(x => x[0] != null);
      const crudo = Math.round(partes.reduce((a, x) => a + x[0] * x[1], 0) / partes.reduce((a, x) => a + x[1], 0));
      return {
        id: d.id,
        nombre: d.nombre,
        peso: d.peso,
        pct: s.vistos >= G.MIN_PREG ? crudo : null,
        crudo,
        temas: ms.length,
        temasDom: hechos.length,
        notaTemas: temas,
        vistas: s.vistos,
        aciertos: s.vistos ? EA.pct(s.ok, s.vistos) : null,
        notaPreg: s.vistos ? preg : null,
        sim
      };
    });
    return dominios;
  }
  // El tema que más conviene hoy: uno ya conquistado donde fallas mucho; si no, el que toca en el recorrido; si ya están todos, el más flojo.
  function recomendar(dominios) {
    const est = EA.estados(),
      sm = EA.statsModulos();
    const pctDe = id => (sm[id] && sm[id].vistos ? EA.pct(sm[id].ok, sm[id].vistos) : null);
    const de = (m, motivo) => ({ id: m.id, nombre: m.nombre, imagen: m.imagen, motivo });
    const flojo = EA.disponibles
      .filter(m => est[m.id] === 'dom' && sm[m.id] && sm[m.id].vistos >= 5 && pctDe(m.id) < 70)
      .sort((a, b) => pctDe(a.id) - pctDe(b.id))[0];
    if (flojo) return de(flojo, 'Ya lo conquistaste, pero vas en ' + pctDe(flojo.id) + ' % de aciertos: repásalo.');
    const actual = EA.disponibles.find(m => est[m.id] === 'curso' || est[m.id] === 'disp');
    if (actual) {
      const ds = (EA.D.lecciones[actual.id] || {}).dominios || [],
        d = dominios.filter(x => ds.includes(x.id)).sort((a, b) => b.peso - a.peso)[0];
      return de(actual, 'Es tu siguiente tema del recorrido' + (d ? ' y suma a «' + d.nombre + '» (' + d.peso + ' % del examen).' : '.'));
    }
    const peor = EA.disponibles
      .slice()
      .sort((a, b) => (pctDe(a.id) == null ? 101 : pctDe(a.id)) - (pctDe(b.id) == null ? 101 : pctDe(b.id)))[0];
    if (!peor) return null;
    return de(
      peor,
      pctDe(peor.id) == null || pctDe(peor.id) === 100
        ? 'Ya conquistaste todo: repásalo para no olvidarlo.'
        : 'Ya conquistaste todo; aquí es donde menos aciertas (' + pctDe(peor.id) + ' %).'
    );
  }
  G.listo = exId => {
    if (!EA.P || !EA.EX || !EA.EX[exId]) return null;
    return EA.conExamen(exId, () => {
      const dominios = estimar(),
        con = dominios.filter(d => d.pct != null);
      const peso = con.reduce((a, d) => a + d.peso, 0),
        total = dominios.reduce((a, d) => a + d.peso, 0);
      const pct = peso && peso * 100 >= G.MIN_PESO * total ? Math.round(con.reduce((a, d) => a + d.peso * d.pct, 0) / peso) : null;
      return {
        ex: exId,
        codigo: EA.D.examen.codigo,
        nombre: EA.D.examen.nombre,
        pct,
        pesoConDatos: total ? Math.round((peso * 100) / total) : 0,
        conDatos: con.length,
        total: dominios.length,
        faltan: dominios.filter(d => d.pct == null).map(d => d.nombre),
        dominios,
        frio: EA.Sim.listo(),
        recomendacion: recomendar(dominios)
      };
    });
  };

  const color = p => (p >= 80 ? 'ok' : p >= 60 ? 'gold' : 'bad'); // los mismos cortes del semáforo de Estadísticas
  function htmlDom(d) {
    const det =
      d.pct == null
        ? 'Aún no hay datos suficientes (' + d.vistas + ' de ' + G.MIN_PREG + ' preguntas)'
        : (d.temas ? 'Temas ' + d.temasDom + ' de ' + d.temas + ' · ' : '') +
          'aciertos ' +
          d.aciertos +
          ' %' +
          (d.sim != null ? ' · simulacro ' + d.sim + ' %' : '');
    return (
      '<li class="goat-dom" data-dom="' +
      esc(d.id) +
      '"><div class="goat-dn"><span>' +
      esc(d.nombre) +
      ' <span class="hint">(' +
      d.peso +
      ' %)</span></span><b>' +
      (d.pct == null ? '—' : d.pct + ' %') +
      '</b></div>' +
      '<div class="bar ' +
      (d.pct == null ? '' : color(d.pct)) +
      '" aria-hidden="true"><i style="width:' +
      (d.pct || 0) +
      '%"></i></div><div class="hint small">' +
      det +
      '</div></li>'
    );
  }
  const sinNota = r => EA.EX[r.ex].D.examen.aprobacion == null;
  function htmlListo(r) {
    const rec = r.recomendacion;
    const gen =
      r.pct == null
        ? '<div class="goat-gen sin"><b>Aún no hay datos suficientes</b><div class="hint">Sale un número cuando tengas datos en dominios que sumen al menos la mitad del examen (hoy: ' +
          r.pesoConDatos +
          ' %).</div></div>'
        : '<div class="goat-gen"><span class="goat-num">' +
          r.pct +
          ' %</span><div><b>Estimación de la app</b><div class="hint">No es una predicción oficial.' +
          (r.conDatos < r.total ? ' Cuenta ' + r.conDatos + ' de ' + r.total + ' dominios (' + r.pesoConDatos + ' % del examen).' : '') +
          '</div></div></div>';
    return (
      '<div class="card goat" id="goat-card"><div class="row sp" style="margin-top:0"><h3 style="margin:0">🎯 ¿Estoy listo?</h3><span class="chip">' +
      esc(r.codigo) +
      '</span></div>' +
      gen +
      (r.frio ? '<div class="key">🎓 Ya aprobaste la medición en frío: esa es la señal más fuerte para agendar.</div>' : '') +
      '<ul class="goat-doms">' +
      r.dominios.map(htmlDom).join('') +
      '</ul>' +
      (rec
        ? '<div class="key goat-rec"><div>Lo que más te ayuda después: <b>' +
          esc(rec.nombre) +
          '</b></div><div class="hint">' +
          esc(rec.motivo) +
          '</div></div>'
        : '') +
      '<div class="row">' +
      (rec ? '<button class="btn" id="goatTema">Abrir el tema</button>' : '') +
      '<button class="btn ghost" id="goat5">⏱ Sesión de 5 minutos</button></div>' +
      '<details class="goat-como"><summary>¿Cómo se calcula?</summary><ul class="small">' +
      '<li><b>Temas:</b> cada tema conquistado suma su mejor nota; uno sin conquistar suma 0.</li>' +
      '<li><b>Preguntas:</b> una acertada vale 80 y sube 5 cada vez que la vuelves a acertar en su fecha de repaso (hasta 100). Una fallada vale 0.</li>' +
      '<li><b>Cada dominio:</b> mitad temas y mitad preguntas. Si hiciste su simulacro: 40 % temas, 30 % preguntas y 30 % simulacro.</li>' +
      '<li><b>General:</b> se juntan los dominios según lo que pesa cada uno en el examen.</li>' +
      '<li>Un dominio con menos de ' +
      G.MIN_PREG +
      ' preguntas respondidas no lleva número: no se inventa.</li>' +
      '<li>Puede salir más baja que la nota de Estadísticas, que solo mira aciertos. Para decidir si agendas, manda la medición en frío.</li>' +
      '<li>El examen real se califica con otro método: esto solo te orienta.</li>' +
      (sinNota(r) ? '<li>Quien da este examen no publica la nota para aprobar.</li>' : '') +
      '</ul></details></div>'
    );
  }
  G.inicio = el => {
    // solo cuenta: le basta el indice liviano, no espera a la red
    if (!el || !EA.P) return;
    const id = EA.Rutina.examenBase();
    const r = G.listo(id);
    if (!r) return;
    el.innerHTML = htmlListo(r);
    const t = EA.$('#goatTema', el),
      c = EA.$('#goat5', el);
    if (t)
      t.onclick = () => {
        SND.tap();
        if (EA.setExamen(id)) {
          EA.ui.tab = 'rec';
          EA.Lesson.abrir(r.recomendacion.id);
        }
      };
    c.onclick = () => {
      SND.tap();
      G.cinco();
    };
  };

  // ---------- 2. Sesión de 5 minutos ----------
  G.N = 5;
  const temaVisto = id => {
    const m = EA.P.mods[id];
    return !!(m && (m.estado === 'dominado' || m.calHecho || m.intentos || Object.keys(m.leidas || {}).length));
  };
  // Las preguntas de la sesión (hasta n), en orden de prioridad: falladas o dudadas, vencidas, y del dominio más flojo entre temas vistos.
  // Nunca salen las de medición en frío, las fuera de alcance ni las de temas que aún no ves.
  G.elegir = (exId, n) => {
    n = n || G.N;
    if (!EA.P || !EA.EX || !EA.EX[exId]) return [];
    return EA.conExamen(exId, () => {
      const P = EA.P,
        sel = [],
        ya = new Set();
      const sirve = q => !!q && q.tipo === 'q' && !q.fuera && !q.med && (q.mods || []).some(temaVisto);
      const suma = q => {
        if (sel.length < n && sirve(q) && !ya.has(q.id)) {
          ya.add(q.id);
          sel.push(q);
        }
      };
      const mala = it => it.vistas > 0 && (it.ultimo === 'fail' || it.conf === 'dudo' || it.conf === 'no se');
      Object.keys(P.items)
        .filter(id => mala(P.items[id]))
        .sort((a, b) => String(P.items[b].fecha).localeCompare(String(P.items[a].fecha)) || a.localeCompare(b))
        .forEach(id => suma(EA.Q[id]));
      EA.SRS.vencidos().forEach(suma);
      if (sel.length < n) {
        // nuevas o menos recientes: todos los temas de la pregunta vistos y, si es del mini examen, ese mini ya hecho
        const libre = q =>
          (q.mods || []).every(temaVisto) && (q.origen !== 'leccion' || q.mods.every(m => (P.mods[m] || {}).intentos || dominado(m)));
        const resto = EA.todasQ.filter(q => !ya.has(q.id) && sirve(q) && libre(q));
        const clave = q => {
          const it = P.items[q.id];
          return it && it.vistas ? String(it.fecha) : '';
        }; // '' = nunca respondida: va primero
        estimar()
          .sort((a, b) => a.crudo - b.crudo || b.peso - a.peso)
          .forEach(d => {
            EA.barajar(resto.filter(q => q.dominio === d.id))
              .sort((a, b) => clave(a).localeCompare(clave(b)))
              .forEach(suma);
          });
      }
      return sel;
    });
  };
  G.cinco = () => EA.P && EA.conDatos(EA.Rutina.examenBase(), cinco); // con «Cargando…» y Reintentar si hace falta
  function cinco() {
    if (!EA.P) return;
    const id = EA.Rutina.examenBase();
    if (!EA.P || !EA.setExamen(id)) return;
    const items = G.elegir(id),
      volver = () => EA.ir('inicio');
    if (items.length < G.N) return pocas(items.length, volver);
    EA.Quiz.iniciar({
      titulo: '5 minutos',
      items: EA.SRS.intercalar(items),
      modo: 'practica',
      tipo: 'repaso',
      salir: volver,
      alTerminar: res => {
        window.scrollTo(0, 0);
        EA.main().innerHTML =
          '<div class="card"><div class="verdict ok">⏱ Sesión lista: ' +
          res.ok +
          '/' +
          res.total +
          '</div><p>' +
          (res.ok === res.total ? 'Las 5 correctas.' : 'Las que fallaste vuelven mañana a tu repaso.') +
          '</p>' +
          '<div class="row"><button class="btn" id="goatOtra">Otros 5 minutos</button><button class="btn ghost" id="goatVv">Volver al inicio</button></div></div>';
        EA.$('#goatOtra').onclick = () => G.cinco();
        EA.$('#goatVv').onclick = volver;
      }
    });
  }
  function pocas(hay, volver) {
    const est = EA.estados(),
      m = EA.disponibles.find(x => est[x.id] === 'curso' || est[x.id] === 'disp');
    EA.limpiar();
    window.scrollTo(0, 0);
    EA.main().innerHTML =
      '<div class="card" id="goat-pocas"><h2>⏱ Sesión de 5 minutos</h2><p>Todavía no hay ' +
      G.N +
      ' preguntas de temas que ya viste (hay ' +
      hay +
      ').</p>' +
      (m ? '<p>Haz primero tu siguiente lección: <b>' + esc(m.nombre) + '</b>.</p>' : '') +
      '<div class="row">' +
      (m ? '<button class="btn" id="goatLec">Ir a la lección</button>' : '') +
      '<button class="btn ghost" id="goatVv">Volver al inicio</button></div></div>';
    if (m)
      EA.$('#goatLec').onclick = () => {
        SND.tap();
        EA.Lesson.abrir(m.id);
      };
    EA.$('#goatVv').onclick = volver;
  }

  // ---------- 3. Modo escuchar ----------
  const VELS = [0.7, 0.8, 0.9, 1, 1.2];
  G.PAUSA = 260; // ms de silencio entre ideas
  const synth = () => (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null);
  const lang = v =>
    String(v.lang || '')
      .replace('_', '-')
      .toLowerCase();
  // Cuánto promete sonar natural una voz. El teléfono no lo dice: se deduce del nombre.
  // Eddy, Flo, Rocko... son las voces robóticas de iPhone y Mac; espeak, la de algunos Android y Linux.
  const calidad = v => {
    const n = v.name + ' ' + v.voiceURI,
      l = lang(v);
    return (
      (/^(eddy|flo|grandma|grandpa|abuela|abuelo|reed|rocko|sandy|shelley)\b/i.test(v.name) || /espeak|eloquence/i.test(n) ? -100 : 0) +
      (/natural|neural|premium|enhanced|mejorad|multiling|siri/i.test(n) ? 40 : 0) +
      (/google|online|network/i.test(n) ? 20 : 0) +
      (/compact/i.test(n) ? -5 : 0) +
      ({ 'es-mx': 6, 'es-us': 5, 'es-419': 4, 'es-es': 0, 'en-us': 3 }[l] || (/^es-/.test(l) ? 2 : 0))
    );
  };
  G.voces = (voces, idioma) =>
    (voces || [])
      .filter(v => new RegExp('^' + (idioma || 'es') + '(-|$)').test(lang(v)))
      .map((v, i) => ({ v, i, c: calidad(v) }))
      .sort((a, b) => b.c - a.c || a.i - b.i)
      .map(x => x.v);
  const idVoz = v => v.voiceURI || v.name;
  const enIngles = () => EA.Ingles.listo(EA.exId);
  const lengua = () => (enIngles() ? 'en' : 'es');
  const claveVoz = () => (enIngles() ? 'vozEn' : 'voz'); // cada idioma recuerda su voz
  G.elegirVoz = voces => {
    const es = G.voces(voces, lengua());
    return es.find(v => idVoz(v) === EA.aj[claveVoz()]) || es[0] || null;
  };
  // Texto para leer en voz alta: las flechas son una pausa y no se leen emojis ni comillas
  G.limpiarTexto = s =>
    String(s || '')
      .replace(/\s*[\u2190-\u21FF\u2794\u279C\u27F5-\u27FF]\s*/g, ', ')
      .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}«»*_`#]/gu, '')
      .replace(/\s+/g, ' ')
      .replace(/ ([,.;:!?])/g, '$1')
      .replace(/([,.;:!?]),/g, '$1')
      .trim();
  // Frases cortas: Chrome corta una lectura larga a los 15 s
  const MAX = 160;
  function partir(s) {
    const out = [];
    String(s || '')
      .split(/\n+/)
      .forEach(linea =>
        G.limpiarTexto(linea)
          .split(/(?<=[.!?;:])\s+/)
          .forEach(f => {
            while (f.length > MAX) {
              let i = f.lastIndexOf(', ', MAX);
              if (i < 40) i = f.lastIndexOf(' ', MAX);
              if (i < 1) i = MAX;
              out.push(f.slice(0, i + 1).trim());
              f = f.slice(i + 1).trim();
            }
            if (/[\p{L}\p{N}]/u.test(f)) out.push(f);
          })
      );
    return out;
  }
  const PARTES = [
    ['orden', 'Va sí o sí, en este orden.'],
    ['base', 'Va sí o sí.'],
    ['opcional', 'Opcional.'],
    ['detalle', 'Detalle.']
  ];
  G.guion = tj => {
    const r = [];
    const di = s => r.push(...partir(s));
    const punto = s => di(/[.!?]$/.test(s) ? s : s + '.');
    punto(tj.titulo || '');
    if (tj.analogia) {
      di('En la ciudad.');
      di(tj.analogia);
    }
    if (tj.tecnico)
      PARTES.forEach(([k, tit]) => {
        const l = tj.tecnico[k] || [];
        if (l.length) {
          di(tit);
          l.forEach(punto);
        }
      });
    else di(String(tj.concepto || '').replace(/```[^]*?```\n*/g, 'Mira el código en la pantalla. '));
    if (tj.clave_examen) {
      di(EA.esRuta() ? 'Recuerda.' : 'Señal de examen.');
      di(tj.clave_examen);
    }
    return r;
  };

  const V = (G.Voz = {
    el: null,
    S: null,
    tj: null,
    voz: null,
    ingles: null,
    frases: [],
    i: 0,
    estado: 'parado',
    gen: 0,
    seguir: false,
    u: null,
    oyendo: false
  });
  const vel = () => (VELS.includes(EA.aj.vel) ? EA.aj.vel : 0.9);
  const apagado = () => EA.toast('🔇 El sonido está apagado: enciéndelo arriba, en el menú ⋮, para poder escuchar.');
  function callar() {
    V.gen++;
    if (V.estado !== 'parado') {
      const s = synth();
      if (s) s.cancel();
    }
    V.estado = 'parado';
  }
  function pintar() {
    if (!V.el) return;
    const b = EA.$('#vozBtn', V.el);
    if (!b) return;
    const [tx, lb] =
      V.estado === 'hablando'
        ? ['⏸ Pausa', 'Pausar la lectura']
        : V.estado === 'pausa'
          ? ['▶ Seguir', 'Seguir la lectura']
          : ['🔊 Escuchar', 'Escuchar la tarjeta'];
    b.textContent = tx;
    b.setAttribute('aria-label', lb);
    if (V.estado !== 'parado') {
      EA.$('.voz-op', V.el).hidden = false;
      V.el.classList.add('abierto');
    }
  }
  // Escuchar cuenta como ver la tarjeta: mismo camino que "Ver el concepto tecnico"
  function marcarVista() {
    const ms = V.S.ms,
      v = EA.$('#ver');
    if (v && !v.hidden) v.click();
    if (ms.leidas[V.tj.id]) return;
    // al avanzar solo, la tarjeta recién pintada puede no tener aún la acción del botón: se hace lo mismo aquí
    ms.leidas[V.tj.id] = 1;
    EA.tocar();
    EA.xp(2);
    EA.guardar();
    ['#conc', '#sig'].forEach(x => {
      const e = EA.$(x);
      if (e) e.hidden = false;
    });
    if (v) v.hidden = true;
  }
  function frase(t, voz) {
    const u = new window.SpeechSynthesisUtterance(t);
    u.voice = voz;
    u.lang = voz.lang;
    u.rate = vel();
    return u;
  }
  function hablar() {
    const s = synth();
    if (!s || !V.el || !V.el.isConnected) return callar();
    if (EA.aj.mute) {
      callar();
      pintar();
      return apagado();
    }
    if (V.i >= V.frases.length) return acabar();
    const f = V.frases[V.i],
      g = ++V.gen,
      u = frase(f.t, f.en ? V.ingles : V.voz);
    u.onend = () => {
      if (g !== V.gen) return;
      V.i++;
      if (G.PAUSA)
        setTimeout(() => {
          if (g === V.gen) hablar();
        }, G.PAUSA);
      else hablar();
    };
    u.onerror = () => {
      if (g !== V.gen) return;
      callar();
      pintar();
      EA.toast('No se pudo leer con esa voz. Prueba otra en 🎙️ Voz.');
    };
    V.u = u;
    V.estado = 'hablando';
    pintar(); // V.u: sin referencia, Chrome puede perder el aviso de fin
    s.speak(u);
  }
  function iniciar() {
    if (EA.aj.mute) return apagado();
    marcarVista();
    V.frases = enIngles() ? G.guion(V.tj).map(f => ({ t: EA.tx(f), en: true })) : EA.VozTexto.leer(G.guion(V.tj), !!V.ingles);
    if (enIngles()) V.ingles = V.voz;
    V.i = 0;
    synth().cancel();
    hablar();
  }
  function acabar() {
    V.estado = 'parado';
    pintar();
    if (!EA.aj.seguirSolo) return;
    const sig = EA.$('#sig');
    if (!sig || sig.hidden || sig.disabled) return;
    V.seguir = true; // la tarjeta que se pinte al avanzar empieza sola; la práctica y los pares no llaman a voz()
    sig.click();
    V.seguir = false;
  }
  function montar() {
    const el = V.el;
    if (!el || !el.isConnected || el.firstChild) return false;
    const voces = synth().getVoices();
    V.voz = G.elegirVoz(voces);
    V.ingles = G.voces(voces, 'en').filter(v => calidad(v) >= 0)[0] || null;
    if (!V.voz) return false;
    el.innerHTML =
      '<button type="button" class="btn ghost" id="vozBtn" aria-label="Escuchar la tarjeta">🔊 Escuchar</button><span class="voz-op" hidden>' +
      '<button type="button" class="btn ghost" id="vozCual">🎙️ Voz</button>' +
      '<label><input type="checkbox" id="vozAuto"' +
      (EA.aj.seguirSolo ? ' checked' : '') +
      '> Seguir solo</label></span>';
    EA.$('#vozBtn', el).onclick = () => {
      if (V.estado === 'hablando') {
        callar();
        V.estado = 'pausa';
        return pintar();
      } // pause() falla en Android: se corta y se retoma la frase
      if (V.estado === 'pausa') return hablar();
      iniciar();
    };
    EA.$('#vozCual', el).onclick = panel;
    EA.$('#vozAuto', el).onchange = e => {
      EA.aj.seguirSolo = e.target.checked;
      EA.guardarAjustes();
    };
    return true;
  }
  // Elegir la voz: las que trae el dispositivo, de la más natural a la más robótica; al tocar una se oye
  G.MUESTRA = 'Con CloudTrail ves quién usó la llave de KMS, y GuardDuty te avisa si algo es raro.';
  G.MUESTRA_EN = 'CloudTrail shows you who used the KMS key, and GuardDuty warns you if something looks odd.';
  function panel() {
    const s = synth(),
      es = G.voces(s.getVoices(), lengua());
    if (!es.length || EA.$('#vozPanel')) return;
    if (V.estado === 'hablando') {
      callar();
      V.estado = 'pausa';
      pintar();
    }
    const bg = document.createElement('div'),
      vistos = {};
    const nombre = v => {
      const t = v.name.replace(/^Microsoft /, '').replace(/ - .*$/, '') + ' · ' + String(v.lang).replace('_', '-');
      vistos[t] = (vistos[t] || 0) + 1;
      return t + (vistos[t] > 1 ? ' (' + vistos[t] + ')' : '');
    };
    bg.id = 'vozPanel';
    bg.setAttribute('role', 'dialog');
    bg.setAttribute('aria-modal', 'true');
    bg.setAttribute('aria-label', 'Elegir la voz');
    bg.innerHTML =
      '<div class="card voz-caja"><h3>🎙️ Elige la voz</h3><div class="hint">Toca una para oírla. La app recuerda la que dejes marcada en este dispositivo.</div><div class="voz-lista">' +
      es
        .map(
          (v, i) =>
            '<label><input type="radio" name="vozSel" value="' +
            i +
            '"' +
            (idVoz(v) === idVoz(V.voz) ? ' checked' : '') +
            '> <span>' +
            esc(nombre(v)) +
            (i === 0 && calidad(v) >= 20 ? ' <span class="chip">Sugerida</span>' : '') +
            (calidad(v) < -50 ? ' <span class="hint">robótica</span>' : '') +
            '</span></label>'
        )
        .join('') +
      '</div>' +
      '<label class="voz-vel">Velocidad <select id="vozVel">' +
      VELS.map(v => '<option value="' + v + '"' + (v === vel() ? ' selected' : '') + '>' + v + '×</option>').join('') +
      '</select></label>' +
      '<details class="goat-como"><summary>¿Todas suenan mal? Baja una mejor, es gratis</summary><div class="small"><p><b>iPhone:</b> Ajustes → Accesibilidad → Leer y hablar (o Contenido leído) → Voces → Español. Baja una que diga «Mejorada» o «Premium».</p><p><b>Android:</b> en Ajustes busca «Texto a voz» → motor de Google → Instalar datos de voz → Español.</p><p>Después cierra la app y ábrela de nuevo. Algunos navegadores no muestran todas las voces del teléfono.</p></div></details>' +
      '<div class="row"><button type="button" class="btn ghost" id="vozProbar">🔊 Probar</button><button type="button" class="btn" id="vozListo">Listo</button></div></div>';
    const probar = () => {
      s.cancel();
      V.u = frase(enIngles() ? G.MUESTRA_EN : EA.VozTexto.leer([G.MUESTRA], false)[0].t, V.voz);
      s.speak(V.u);
    };
    const tecla = e => {
      if (e.key === 'Escape') cerrar();
    };
    const cerrar = () => {
      s.cancel();
      document.removeEventListener('keydown', tecla);
      bg.remove();
      const b = EA.$('#vozCual');
      if (b) b.focus({ preventScroll: true });
    };
    EA.$$('[name=vozSel]', bg).forEach(x => {
      x.onchange = () => {
        V.voz = es[+x.value];
        EA.aj[claveVoz()] = idVoz(V.voz);
        EA.guardarAjustes();
        probar();
      };
    });
    EA.$('#vozVel', bg).onchange = e => {
      EA.aj.vel = +e.target.value;
      EA.guardarAjustes();
      probar();
    };
    EA.$('#vozProbar', bg).onclick = probar;
    EA.$('#vozListo', bg).onclick = cerrar;
    bg.onclick = e => {
      if (e.target === bg) cerrar();
    };
    document.addEventListener('keydown', tecla);
    document.body.appendChild(bg);
    EA.$('#vozListo', bg).focus({ preventScroll: true });
  }
  function escuchas() {
    if (V.oyendo) return;
    V.oyendo = true;
    const s = synth(),
      voces = () => {
        if (montar() && V.pendiente) {
          V.pendiente = false;
          iniciar();
        }
      };
    if (s.addEventListener) s.addEventListener('voiceschanged', voces);
    else s.onvoiceschanged = voces;
    // al salir de la pantalla (el control ya no está) se calla
    new window.MutationObserver(() => {
      if (V.el && !V.el.isConnected) {
        callar();
        V.el = null;
      }
    }).observe(EA.main(), { childList: true, subtree: true });
    window.addEventListener('pagehide', callar);
    document.addEventListener('click', e => {
      if (EA.aj.mute && e.target.closest && e.target.closest('#mute') && V.estado !== 'parado') {
        callar();
        pintar();
        apagado();
      }
    });
  }
  G.voz = (el, S, tj) => {
    const seguir = V.seguir;
    V.seguir = false;
    callar();
    V.el = null;
    V.pendiente = false;
    if (!el || !synth() || !S || !tj) return;
    V.el = el;
    V.S = S;
    V.tj = tj;
    escuchas();
    if (montar()) {
      if (seguir) iniciar();
    } else V.pendiente = seguir;
  };

  // ---------- 4. Celebración al conquistar un tema ----------
  G.DURA = 2800;
  const CEL = 'estudioaws:celebrado:'; // { "<EXAMEN>:<tema>": fecha } por perfil; fuera del avance guardado
  function escena() {
    let h =
      '<svg viewBox="0 0 320 180" aria-hidden="true" focusable="false"><defs><radialGradient id="goatLuz"><stop offset="0" style="stop-color:var(--gold);stop-opacity:.75"/><stop offset="1" style="stop-color:var(--gold);stop-opacity:0"/></radialGradient></defs>';
    h += '<circle class="g-halo" cx="160" cy="92" r="88" fill="url(#goatLuz)"/>';
    [
      [12, 108],
      [50, 82],
      [88, 120],
      [206, 114],
      [244, 76],
      [282, 100]
    ].forEach(([x, y]) => {
      h += '<rect class="g-vecino" x="' + x + '" y="' + y + '" width="28" height="' + (170 - y) + '" rx="3"/>';
    });
    h +=
      '<rect class="g-torre" x="126" y="44" width="68" height="126" rx="4"/><rect class="g-prende" x="126" y="44" width="68" height="126" rx="4"/><path class="g-torre" d="M160 44V24"/>';
    for (let f = 0; f < 5; f++)
      for (let c = 0; c < 3; c++) {
        const x = 135 + c * 19,
          y = 56 + f * 20,
          d = 'style="animation-delay:' + (0.25 + (4 - f) * 0.14 + c * 0.04).toFixed(2) + 's"';
        h +=
          '<rect class="g-apagada" x="' +
          x +
          '" y="' +
          y +
          '" width="12" height="11" rx="2"/><rect class="g-vent" ' +
          d +
          ' x="' +
          x +
          '" y="' +
          y +
          '" width="12" height="11" rx="2"/>';
      }
    h += '<circle class="g-faro" cx="160" cy="21" r="5"/>';
    [
      [70, 40],
      [104, 22],
      [232, 30],
      [268, 52],
      [40, 60]
    ].forEach(([x, y], i) => {
      h +=
        '<path class="g-chispa" style="animation-delay:' +
        (0.9 + i * 0.12).toFixed(2) +
        's" d="M' +
        x +
        ' ' +
        (y - 6) +
        'l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z"/>';
    });
    return h + '<path class="g-suelo" d="M0 170H320"/></svg>';
  }
  // Lo que se abre al conquistar el tema S.id (solo lo que cambió por él)
  function desbloqueo(id) {
    const out = [],
      est = EA.estados();
    const primeroAntes = EA.disponibles.find(m => m.id === id || !dominado(m.id));
    const sig = EA.disponibles.find(m => est[m.id] === 'curso' || est[m.id] === 'disp');
    if (primeroAntes && primeroAntes.id === id && sig) out.push('🔓 Se abrió: ' + sig.nombre);
    if (EA.dominados() === EA.umbralSim()) out.push('🔓 Se abrieron los simulacros');
    if (!sig) out.push('🌆 ¡Toda la ciudad está encendida!');
    return out;
  }
  G.celebra = S => {
    const P = EA.P,
      ms = S && S.ms;
    if (!P || !ms || ms.estado !== 'dominado' || ms.dominado !== EA.hoy()) return false; // conquistado otro día: no se repite
    const hechas = EA.Store.get(CEL + P.nombre) || {},
      k = EA.exId + ':' + S.id;
    if (hechas[k] === ms.dominado) return false;
    hechas[k] = ms.dominado;
    EA.Store.set(CEL + P.nombre, hechas);
    const m = EA.modById[S.id] || { nombre: S.L.titulo, imagen: S.L.imagen };
    const bg = document.createElement('div');
    bg.id = 'goat-fiesta';
    bg.className = quieto() ? 'quieta' : '';
    bg.setAttribute('role', 'dialog');
    bg.setAttribute('aria-modal', 'true');
    bg.setAttribute('aria-label', 'Edificio encendido: ' + m.nombre);
    bg.innerHTML =
      '<div class="g-caja">' +
      escena() +
      '<div class="g-tit">¡Edificio encendido!</div><div class="g-nom">' +
      esc(m.nombre) +
      '</div><div class="hint">🏙️ ' +
      esc(m.imagen) +
      '</div>' +
      '<div class="g-cuenta">⭐ ' +
      EA.dominados() +
      ' de ' +
      EA.disponibles.length +
      ' temas conquistados</div>' +
      desbloqueo(S.id)
        .map(x => '<div class="g-abre">' + esc(x) + '</div>')
        .join('') +
      '<button type="button" class="btn" id="goatSeguir">Continuar</button></div>';
    let t = null,
      obs = null;
    const cerrar = () => {
      clearTimeout(t);
      document.removeEventListener('keydown', tecla);
      if (obs) obs.disconnect();
      bg.remove();
      document.body.classList.remove('goat-hay-fiesta');
    };
    const tecla = e => {
      if (e.key === 'Escape') cerrar();
    };
    bg.onclick = cerrar;
    document.addEventListener('keydown', tecla);
    document.body.classList.add('goat-hay-fiesta');
    document.body.appendChild(bg);
    EA.$('#goatSeguir', bg).focus({ preventScroll: true });
    t = setTimeout(cerrar, G.DURA);
    // si la pantalla cambia mientras tanto, la escena se va con ella
    if (window.MutationObserver) {
      obs = new window.MutationObserver(cerrar);
      obs.observe(EA.main(), { childList: true });
    }
    return true;
  };
})();
