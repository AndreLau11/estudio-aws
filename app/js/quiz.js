/* EstudioAWS - motor de preguntas: modo practica (muestra.html), modo examen (simulacros), practica libre, revision */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    t = EA.t,
    SND = EA.SND;
  const Quiz = (EA.Quiz = {});

  const igual = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const imgsDe = q => (q.mods || []).map(m => EA.modNombre(m)).join(' · ');
  const main = () => EA.main();
  const salirDef = () => EA.ir('inicio');
  const FALLO = [
    ['lectura', '👀 No vi la condición'],
    ['concepto', '📖 No conocía el tema'],
    ['par', '🔀 Confundí dos servicios']
  ];

  // ---------- barajado de opciones (logica pura, probada con node en tmp/shuffle) ----------
  // Al mostrar una pregunta se baraja el orden de las opciones; la clave original (A, B, C...) es el id estable de la opcion:
  // data-k, seleccion, calificacion, correctas, distractores y lo guardado usan SIEMPRE la clave original. Solo la letra
  // VISIBLE cambia (A, B, C... segun la posicion mostrada), y las letras que nombran explicaciones/distractores/reglas se reescriben.
  /*SHUF-INI*/
  const LETRAS = 'ABCDEFGH';
  // Opciones que no se mueven (quedan al final): "All/None of the above", "Todas/Ninguna de las anteriores", etc.
  const OP_FIJA =
    /^\s*(?:(?:all|none|both)(?: of)? (?:the )?(?:above|these|them)\b|(?:all|none) (?:of )?the (?:given|listed) (?:options|choices|answers)|(?:todas|ninguna|ambas)(?: de)?(?: las)? anteriores|todas las (?:opciones|respuestas) (?:dadas|anteriores)|ninguna de (?:las|los) (?:opciones|anteriores)|ninguna es correcta|todas son correctas)/i;
  // Verdadero o falso: siempre en ese orden, como en el examen
  const VF = q => Object.values(q.op).join('|') === 'True|False';
  // Orden de claves originales para mostrar: Fisher-Yates sobre las movibles; las fijas van al final en su orden original.
  function ordenarOpciones(q, rnd) {
    const ks = Object.keys(q.op).sort();
    if (VF(q)) return ks;
    const fija = k => OP_FIJA.test(q.op[k]) || !!(q.opes && q.opes[k] && OP_FIJA.test(q.opes[k]));
    const mov = ks.filter(k => !fija(k)),
      fin = ks.filter(fija);
    for (let i = mov.length - 1; i > 0; i--) {
      const j = Math.floor((rnd || Math.random)() * (i + 1));
      const x = mov[i];
      mov[i] = mov[j];
      mov[j] = x;
    }
    return mov.concat(fin);
  }
  // clave original -> letra mostrada
  function mapaLetras(ord) {
    const m = {};
    ord.forEach((k, i) => {
      m[k] = LETRAS[i] || k;
    });
    return m;
  }
  // Reescribe SOLO patrones claros de letra de opcion (con la letra original) a la letra mostrada. Una sola pasada con marcas
  // (\u0001X\u0002) para no reemplazar dos veces. Solo cambia letras que son claves de la pregunta.
  function reescribirLetras(txt, mapa) {
    if (!txt || typeof txt !== 'string') return txt || '';
    const sw = l => (mapa[l] ? '\u0001' + mapa[l] + '\u0002' : l);
    const lista = s => s.replace(/\b[A-H]\b/g, sw);
    let s = txt;
    // opcion B / opciones A y D / option C / respuestas A, B y C
    s = s.replace(
      /\b((?:[Oo]pci[oó]n(?:es)?|[Oo]ptions?|[Rr]espuestas?|[Aa]lternativas?|[Aa]nswers?|[Ll]etras?|[Cc]hoices?|[Dd]istractor(?:es)?)\s+\(?)([A-H]\b\)?(?:\s*(?:,|y|o|e|u|and|or|&|\/)\s*[A-H]\b\)?)*)/g,
      (m, a, b) => a + lista(b)
    );
    // Por eso gana: B y E: B une... y E guarda... (en inglés, Why it wins). Después de eso se tocan las letras ya nombradas y
    // las que abren otra parte ("..., y D impide"). La A puede ser palabra ("A los 30 s", "A role"): se pide más contexto
    s = s.replace(
      /((?:[Gg]anan?|[Ww]ins?): |(?:Resultado|Result) → (?=[A-H] (?:y|and) [A-H]\b))([A-H]\b(?:\s*(?:,|y|and)\s*[A-H]\b)*)([^]*)$/,
      (m, a, b, c) => {
        const nom = b.match(/\b[A-H]\b/g);
        const otra = c.replace(/(?<![\w\u0001+\-\/.])([A-H])(?![\w\u0002+\-\/'.]|\.\d)/g, (x, l, i) => {
          const antes = c.slice(0, i);
          const abre = /(?:[:,;]| y| and) $/.test(antes);
          if (nom.includes(l)) return l !== 'A' || abre ? sw(l) : x;
          return (l === 'A' ? / y $/ : /(?:[,;]| y| and) $/).test(antes) && /^ [a-záéíóúñ]/.test(c.slice(i + 1)) ? sw(l) : x;
        });
        return a + lista(b) + otra;
      }
    );
    // (A) (B)
    s = s.replace(/\(([A-H])\)/g, (m, l) => '(' + sw(l) + ')');
    // Igual que A / Mismo problema que B
    s = s.replace(
      /\b((?:[Ii]gual|[Mm]ismo (?:problema|error|fallo)|[Ll]o mismo|[Ii]d[eé]ntic[oa]) que )([A-H])\b(?![\w+\-\/.])/g,
      (m, a, l) => a + sw(l)
    );
    // la correcta A / incorrecta B
    s = s.replace(/\b((?:in)?[Cc]orrectas? )([A-H])\b(?![\w+\-\/.])/g, (m, a, l) => a + sw(l));
    // la D / por eso A
    s = s.replace(/\b([Ll]a |[Pp]or eso )([A-H])\b(?![\w+\-\/.])/g, (m, a, l) => a + sw(l));
    // Entre B y C: B exige..., C exige... -> en ese texto, las letras sueltas tambien son opciones
    const par = s.match(/\b[Ee]ntre ([A-H]) y ([A-H])\b/);
    if (par)
      s = s.replace(/(?<![\w\u0001+\-\/.])([A-H])(?![\w\u0002+\-\/'.]|\.\d)/g, (m, l, i) =>
        (l === par[1] || l === par[2]) && !/plan $/i.test(s.slice(Math.max(0, i - 5), i)) ? sw(l) : l
      );
    return s.replace(/\u0001/g, '').replace(/\u0002/g, '');
  }
  /*SHUF-FIN*/
  Quiz.barajar = { ordenarOpciones, mapaLetras, reescribirLetras, OP_FIJA };
  // Contexto de visualizacion de una pregunta: orden mostrado + mapa de letras (ord se puede pasar para repetir un orden ya usado)
  const vista = (q, ord) => {
    ord = ord && ord.length === Object.keys(q.op).length ? ord : ordenarOpciones(q);
    return { ord, mapa: mapaLetras(ord) };
  };

  function chipsQ(cfg, q, pos, total) {
    return (
      '<div class="chips"><span class="chip">' +
      esc(cfg.titulo || 'Pregunta') +
      ' ' +
      pos +
      '/' +
      total +
      '</span>' +
      (cfg.aparte ? [] : q.mods || []).map(m => '<span class="chip">' + esc(EA.modNombre(m)) + '</span>').join('') +
      (q.upd ? '<span class="chip warn">' + esc(q.upd) + '</span>' : '') +
      '</div>'
    );
  }
  // v = vista(q): se pintan en el orden barajado; data-k lleva la clave ORIGINAL, la letra visible es la nueva
  function htmlOpciones(q, v) {
    return v.ord
      .map(
        k =>
          '<button class="opt" data-k="' + esc(k) + '"><b>' + esc(v.mapa[k]) + '</b><span class="ot">' + esc(q.op[k]) + '</span></button>'
      )
      .join('');
  }
  // Enunciado + boton opcional para verlo (y sus opciones) en espanol. Solo aparece si la pregunta tiene traduccion.
  function htmlEnun(q, estilo) {
    return (
      '<div class="qh"' +
      (estilo ? ' style="' + estilo + '"' : '') +
      '><div class="q">' +
      t(q.enun) +
      '</div>' +
      (q.enes && !EA.Ingles.activo
        ? '<button type="button" class="esbtn" title="Ver en español" aria-label="Ver en español" aria-pressed="false">🇪🇸</button>'
        : '') +
      '</div>'
    );
  }
  // Alterna enunciado y opciones entre ingles y espanol sin tocar la seleccion (las claves no cambian). Arranca en el idioma elegido (ingles si no se elige).
  function activarES(card, q) {
    const bt = EA.$('.esbtn', card);
    if (!bt) return;
    let es = false;
    const pinta = (card.pintaIdioma = () => {
      EA.$('.q', card).innerHTML = t(es ? q.enes : q.enun);
      EA.$$('.opt', card).forEach(b => {
        const k = b.dataset.k;
        EA.$('.ot', b).textContent = es && q.opes && q.opes[k] ? q.opes[k] : q.op[k];
      });
      bt.setAttribute('aria-pressed', es ? 'true' : 'false');
      const tt = es ? 'Ver en inglés' : 'Ver en español';
      bt.title = tt;
      bt.setAttribute('aria-label', tt);
      bt.classList.toggle('on', es);
      bt.textContent = es ? '🇺🇸' : '🇪🇸';
    });
    bt.onclick = () => {
      SND.tap();
      es = !es;
      pinta();
    };
    if (EA.aj.idioma === 'es' && !EA.Ingles.activo) {
      es = true;
      pinta();
    } // «Español primero» (Perfil): el boton pasa a ingles
  }
  // Texto de una opcion en el idioma elegido para las preguntas
  const opTx = (q, k) => (EA.aj.idioma === 'es' && !EA.Ingles.activo && q.opes && q.opes[k]) || q.op[k];
  // sel: opciones que eligio el usuario; si fallo, sus distractores salen primero y destacados ("Por que tu opcion no era")
  function htmlExplica(q, imagen, sel, v) {
    const rl = x => reescribirLetras(x, v.mapa);
    const li = k => '<li><b>' + esc(v.mapa[k] || k) + ')</b> ' + esc(rl(q.dis[k])) + '</li>';
    const pos = k => (v.ord.indexOf(k) < 0 ? 99 : v.ord.indexOf(k));
    const propios = (sel || []).filter(k => q.dis && q.dis[k] && !q.cor.includes(k)).sort((a, b) => pos(a) - pos(b));
    const resto = Object.keys(q.dis || {})
      .filter(k => !propios.includes(k))
      .sort((a, b) => pos(a) - pos(b));
    const dis =
      (propios.length
        ? '<div class="mio"><h4>Por qué tu opción no era</h4><ul class="dis">' + propios.map(li).join('') + '</ul></div>'
        : '') + (resto.length ? '<ul class="dis">' + resto.map(li).join('') + '</ul>' : '');
    return (
      (q.pal ? '<div class="key">Palabra decisiva: <b>' + esc(q.pal) + '</b></div>' : '') +
      '<div class="analog"><h4>🏙️ ' +
      esc(imagen || imgsDe(q) || 'Explicación') +
      '</h4>' +
      t(rl(q.exp)) +
      '</div>' +
      dis +
      (q.regla ? '<div class="rule">📌 ' + esc(rl(q.regla)) + '</div>' : '') +
      // Explicacion anterior (mas larga) guardada al pasar la pregunta al formato facil: plegada, para quien quiera mas detalle
      (q.det
        ? '<details class="det"><summary>📖 Más detalle</summary>' +
          t(rl(q.det)) +
          (q.disd
            ? '<ul class="dis">' +
              Object.keys(q.disd)
                .sort((a, b) => pos(a) - pos(b))
                .map(k => '<li><b>' + esc(v.mapa[k] || k) + ')</b> ' + esc(rl(q.disd[k])) + '</li>')
                .join('') +
              '</ul>'
            : '') +
          '</details>'
        : '') +
      (q.fuente && /^https?:/.test(q.fuente)
        ? '<div class="hint small fte">Fuente: <a href="' +
          esc(q.fuente) +
          '" target="_blank" rel="noopener">' +
          esc(q.fuente) +
          '</a></div>'
        : '')
    );
  }
  // Recuadro discreto con lo que pensaste la ultima vez que fallaste esta pregunta (solo si hay razonamiento guardado)
  function htmlRecuerdo(q, v) {
    const it = EA.P && EA.P.items && EA.P.items[q.id];
    if (!it || !it.razon || it.ultimo !== 'fail') return '';
    const ks = String(it.elegida || '')
      .split(',')
      .filter(k => q.op && q.op[k]);
    const eleg = ks.length ? 'elegiste <b>' + ks.map(k => esc(v.mapa[k] || k) + ') ' + esc(opTx(q, k))).join(' + ') + '</b> y ' : '';
    return (
      '<div class="recuerdo">La última vez ' +
      eleg +
      'pensaste: «' +
      esc(it.razon) +
      '»' +
      (it.tipo_error ? ' (error de ' + esc(it.tipo_error) + ')' : '') +
      '. ¿Sigues pensando igual?</div>'
    );
  }
  function marcar(card, q, sel) {
    EA.$$('.opt', card).forEach(b => {
      b.disabled = true;
      b.classList.remove('sel');
      const k = b.dataset.k;
      if (q.cor.includes(k)) b.classList.add('ok');
      else if (sel.includes(k)) b.classList.add('bad');
    });
  }
  // Bloque de reconsolidacion (obligatorio al fallar): razonamiento escrito + tipo de error
  function bloqueRecons(card, q, sel, alRevelar, v, alAparecer) {
    const elig = sel.length ? sel.map(k => (v.mapa[k] || k) + ') ' + opTx(q, k)).join(' + ') : '(sin responder)';
    card.insertAdjacentHTML(
      'beforeend',
      '<div class="recons" style="margin-top:14px"><div class="verdict bad">❌ Incorrecta</div>' +
        '<div>Antes de ver la correcta: <b>¿por qué elegiste ' +
        esc(elig) +
        '?</b></div>' +
        '<textarea class="why" placeholder="Escribe tu razonamiento..."></textarea>' +
        '<div class="hint">¿Qué tipo de error fue?</div><div class="row">' +
        FALLO.map(([k, tx]) => '<button class="btn ghost te" data-t="' + k + '">' + tx + '</button>').join('') +
        '</div><div class="row"><button class="btn rev" disabled>Ver la correcta</button>' +
        EA.Extra.IA.html('🤖 Que ChatGPT me diga en qué fallé') +
        '</div><div class="hint">Se abre en otra pestaña con la pregunta y lo que escribiste (y te dirá la correcta).</div></div>'
    );
    if (alAparecer) EA.enfocar(EA.$('.recons', card));
    let te = null;
    const why = EA.$('.why', card),
      rev = EA.$('.rev', card);
    // El chat tambien exige escribir antes el razonamiento: es lo que va a corregir
    const ia = EA.Extra.IA.wire(
      EA.$('.recons', card),
      q,
      v,
      () => ({ sel, razon: why.value, te }),
      () => why.value.trim().length > 3
    );
    const upd = () => {
      rev.disabled = !(te && why.value.trim().length > 3);
      ia();
    };
    why.oninput = upd;
    EA.$$('.te', card).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          te = b.dataset.t;
          EA.$$('.te', card).forEach(x => {
            x.style.outline = x === b ? '2px solid var(--acc)' : '';
          });
          upd();
        })
    );
    rev.onclick = e => {
      rev.disabled = true;
      why.disabled = true;
      EA.$$('.te', card).forEach(b => {
        b.disabled = true;
      });
      EA.xp(5, e.target);
      alRevelar(te, why.value.trim());
    };
  }

  // ---------- resumen de resultados ----------
  Quiz.resumir = (det, seg, auto) => {
    const ok = det.filter(d => d.ok).length,
      total = det.length;
    const porDominio = {},
      porModulo = {};
    det.forEach(d => {
      const pd = porDominio[d.dominio] || (porDominio[d.dominio] = { ok: 0, total: 0 });
      pd.total++;
      if (d.ok) pd.ok++;
      (d.mods || []).forEach(m => {
        const pm = porModulo[m] || (porModulo[m] = { ok: 0, total: 0 });
        pm.total++;
        if (d.ok) pm.ok++;
      });
    });
    return {
      det,
      ok,
      total,
      pct: EA.pct(ok, total),
      porDominio,
      porModulo,
      seg: seg || 0,
      auto: !!auto,
      ponderado: EA.ponderado(porDominio)
    };
  };

  // ---------- modo practica (explicacion inmediata) ----------
  Quiz.iniciar = cfg => {
    EA.limpiar();
    if (cfg.modo === 'examen') return examen(cfg);
    const S = { cfg, items: cfg.items, pos: 0, res: [] };
    if (!S.items.length) {
      main().innerHTML =
        '<div class="card"><p>No hay preguntas para esta sesión.</p><div class="row"><button class="btn" id="vv">Volver</button></div></div>';
      EA.$('#vv').onclick = cfg.salir || salirDef;
      return;
    }
    paso(S);
  };

  function paso(S) {
    if (S.pos >= S.items.length) return fin(S);
    const po = S.cfg.pomo;
    if (po && EA.Pomo.paso(po, () => pintaPaso(S))) return; // descanso entre preguntas, nunca a la mitad de una
    pintaPaso(S);
  }
  function pintaPaso(S) {
    const it = S.items[S.pos];
    if (S.cfg.antes) S.cfg.antes(it);
    window.scrollTo(0, 0);
    if (it.tipo === 'p')
      return Quiz.libre(it, {
        titulo: S.cfg.titulo || 'Práctica libre',
        pos: S.pos + 1,
        total: S.items.length,
        nota: S.cfg.nota !== false,
        salir: S.cfg.salir || salirDef,
        alTerminar: ok => {
          S.res.push({ id: it.id, ok, mods: it.mods, dominio: null, libre: true });
          S.pos++;
          paso(S);
        }
      });
    pregunta(S, it);
  }

  function pregunta(S, q) {
    const cfg = S.cfg,
      nota = cfg.nota !== false;
    let sel = [],
      conf = null,
      lastBtn = null;
    const tapar = ['mini', 'repaso', 'relampago'].includes(cfg.tipo); // mini examen y repasos: primero piensas la respuesta, luego ves las opciones
    const v = vista(q); // orden barajado fijo mientras la pregunta esta en pantalla (el boton ES no lo cambia)
    main().innerHTML =
      '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><span></span>' +
      (cfg.pomo ? EA.Pomo.boton() : '') +
      '<button class="btn ghost sm" id="qSalir">✕ Salir</button></div>' +
      chipsQ(cfg, q, S.pos + 1, S.items.length) +
      (cfg.ayuda && S.pos === 0 ? '<div class="hint ayuda">' + esc(cfg.ayuda) + '</div>' : '') +
      (tapar || cfg.aparte ? '' : htmlRecuerdo(q, v)) +
      htmlEnun(q) +
      (q.med ? '' : EA.Frases.html(q)) +
      (tapar
        ? '<div id="tapadas"><p class="hint">Piensa primero tu respuesta. Después mira las opciones.</p><div class="row acciones"><button class="btn" id="verOps">Ver opciones</button></div></div>'
        : '') +
      '<div id="ops"' +
      (tapar ? ' hidden' : '') +
      '>' +
      (tapar && !cfg.aparte ? htmlRecuerdo(q, v) : '') +
      htmlOpciones(q, v) +
      '<div class="hint" id="cfhint" style="margin-top:10px">' +
      (q.n > 1 ? 'Elige ' + q.n + ' opciones' : 'Elige una opción') +
      ': se califica al momento. Si dudas, marca antes «Dudo».</div>' +
      '<div class="row acciones" id="cfs"><button type="button" class="btn ghost cf" data-c="dudo" aria-pressed="false">🤔 Dudo</button></div></div></div>';
    const card = document.getElementById('qc');
    if (tapar)
      EA.$('#verOps').onclick = () => {
        SND.tap();
        EA.$('#tapadas').remove();
        EA.$('#ops').hidden = false;
        EA.$('.opt', card).focus({ preventScroll: true });
      };
    activarES(card, q);
    if (cfg.pomo) EA.Pomo.wireBoton(cfg.pomo);
    EA.$('#qSalir').onclick = async () => {
      if (await EA.confirmar('¿Salir? Lo ya respondido queda guardado.')) (cfg.salir || salirDef)();
    };
    // con la ultima opcion elegida se califica sola; "Dudo" se marca antes y vale como respuesta insegura
    const chk = b => {
      if (sel.length === q.n) {
        conf = EA.$('.cf', card).getAttribute('aria-pressed') === 'true' ? 'dudo' : 'seguro';
        lastBtn = b;
        return responder();
      }
      if (q.n > 1) document.getElementById('cfhint').textContent = 'Elige ' + q.n + ' opciones (' + sel.length + '/' + q.n + ')';
    };
    EA.$$('.opt', card).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          const k = b.dataset.k;
          if (sel.includes(k)) sel = sel.filter(x => x !== k);
          else if (q.n === 1) sel = [k];
          else if (sel.length < q.n) sel.push(k);
          EA.$$('.opt', card).forEach(x => x.classList.toggle('sel', sel.includes(x.dataset.k)));
          chk(b);
        })
    );
    EA.$$('.cf', card).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          const si = b.getAttribute('aria-pressed') !== 'true';
          b.setAttribute('aria-pressed', si);
          b.classList.toggle('ghost', !si);
        })
    );

    function responder() {
      const ok = igual(sel, q.cor);
      EA.$$('.opt,.cf', card).forEach(b => {
        b.disabled = true;
      });
      if (nota) EA.tocar(cfg.aparte);
      if (!ok) {
        SND.bad();
        card.classList.add('shake');
        if (nota) {
          EA.combo = 0;
          EA.hud();
          if (cfg.aparte) revelar(false, null, '');
          else bloqueRecons(card, q, sel, (te, razon) => revelar(false, te, razon), v, true);
        } else revelar(false, null, '');
      } else {
        SND.ok();
        card.classList.add('pop');
        if (nota) {
          EA.combo++;
          const m = EA.multCombo();
          const xp = Math.round((10 + (conf === 'seguro' ? 5 : 0)) * m);
          if (EA.combo === 3 || EA.combo === 5) {
            setTimeout(() => SND.combo(EA.combo), 200);
            EA.toast('⚡ Combo x' + m);
          }
          EA.xp(xp, lastBtn);
        }
        revelar(true, null, '');
      }
      document.getElementById('cfs').hidden = true; // ya respondió: ese lugar queda para "Siguiente" (después de calcular el XP flotante)
    }
    function revelar(ok, te, razon) {
      marcar(card, q, sel);
      if (cfg.registra) {
        cfg.registra(q.id, ok, conf === 'dudo');
        EA.contarPregunta(1);
        EA.guardar();
      } else if (nota) {
        EA.SRS.reg(q.id, ok, { conf, dudoso: ok && (conf === 'no se' || conf === 'dudo') }); // acertada con "Dudo" o "No se" = insegura: vuelve en 1 dia
        if (!ok) {
          EA.SRS.anotar(q.id, te, razon, sel);
          if (te === 'par') EA.SRS.agendarPar(q);
        }
        EA.contarPregunta(1);
        EA.guardar();
      }
      S.res.push({ id: q.id, ok, conf, te, mods: q.mods, dominio: q.dominio });
      const ultima = S.pos + 1 >= S.items.length;
      card.insertAdjacentHTML(
        'beforeend',
        '<div style="margin-top:14px">' +
          (ok
            ? '<div class="verdict ok">✅ Correcta</div>'
            : cfg.aparte
              ? '<div class="verdict bad">❌ Incorrecta</div>'
              : nota
                ? ''
                : '<div class="verdict bad">❌ Todavía no, y está bien: es calentamiento</div>') +
          (cfg.origen ? cfg.origen(q) : '') +
          htmlExplica(q, cfg.imagen, ok ? [] : sel, v) +
          EA.Extra.html() +
          '<div class="row acciones"><button class="btn" id="next">' +
          (ultima ? 'Ver resultado' : 'Siguiente →') +
          '</button></div></div>'
      );
      EA.Extra.wire(card, q, v, { sel, razon, te, ok });
      EA.hud();
      const nx = document.getElementById('next');
      nx.onclick = () => {
        SND.tap();
        if (nota && cfg.cofre !== false && Math.random() < 0.25) cofre();
        S.pos++;
        paso(S);
      };
      EA.enfocar(card.lastElementChild);
    }
  }
  function cofre() {
    const n = [15, 20, 30, 50][Math.floor(Math.random() * 4)];
    SND.chest();
    EA.confetti(60);
    EA.toast('🎁 ¡Cofre sorpresa! +' + n + ' XP');
    EA.xp(n);
  }

  function fin(S) {
    const cfg = S.cfg;
    const res = Quiz.resumir(S.res, 0, false);
    if (cfg.alTerminar) return cfg.alTerminar(res);
    Quiz.resumenGenerico(res, cfg);
  }
  Quiz.resumenGenerico = (res, cfg) => {
    const mp = EA.metaProgreso();
    main().innerHTML =
      '<div class="card"><div class="verdict">Sesión terminada: ' +
      res.ok +
      '/' +
      res.total +
      '</div><p>' +
      (res.ok === res.total ? 'Perfecta. ' : 'Te faltaron ' + (res.total - res.ok) + ': esas vuelven mañana al repaso. ') +
      (mp.frac >= 1 ? 'Meta del día cumplida. ' : 'Llevas ' + mp.txt + ' de la meta del día. ') +
      '</p>' +
      '<div class="row"><button class="btn" id="otra">Una ronda más (2 min)</button><button class="btn ghost" id="vv">Volver</button></div></div>';
    EA.$('#otra').onclick = () => {
      const it = EA.SRS.ronda(4);
      Quiz.iniciar({ titulo: 'Una ronda más', items: it, modo: 'practica', tipo: 'repaso', salir: cfg.salir });
    };
    EA.$('#vv').onclick = cfg.salir || salirDef;
  };

  // ---------- practica libre (recordar escribiendo, autocalificar) ----------
  Quiz.libre = (p, o) => {
    o = o || {};
    const nota = o.nota !== false;
    main().innerHTML =
      '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><div class="chips"><span class="chip">' +
      esc(o.titulo || 'Práctica libre') +
      (o.total ? ' ' + o.pos + '/' + o.total : '') +
      '</span>' +
      (p.mods || []).map(m => '<span class="chip">' + esc(EA.modNombre(m)) + '</span>').join('') +
      '<span class="chip warn">Sin opciones: respondes tú</span></div>' +
      (o.salir ? '<button class="btn ghost sm" id="qSalir">✕ Salir</button>' : '') +
      '</div>' +
      '<div class="q">' +
      t(p.preg) +
      '</div><textarea id="resp" placeholder="Escribe tu respuesta con tus palabras, sin mirar..."></textarea>' +
      '<div class="row acciones" id="libre-acc"><button class="btn" id="revelar" disabled>Revelar la respuesta modelo</button><button class="btn ghost" id="nome">No me acuerdo</button></div></div>';
    const card = document.getElementById('qc'),
      ta = EA.$('#resp');
    if (o.salir)
      EA.$('#qSalir').onclick = async () => {
        if (await EA.confirmar('¿Salir? Lo ya respondido queda guardado.')) o.salir();
      };
    ta.oninput = () => {
      EA.$('#revelar').disabled = ta.value.trim().length < 3;
    };
    const revelar = () => {
      SND.tap();
      const texto = ta.value.trim();
      ta.disabled = true;
      EA.$('#revelar').disabled = true;
      EA.$('#nome').disabled = true;
      EA.$('#libre-acc').hidden = true;
      card.insertAdjacentHTML(
        'beforeend',
        '<div style="margin-top:14px"><div class="modelo"><div class="hint">Respuesta modelo</div>' +
          t(p.resp) +
          '</div>' +
          (p.nucleo ? '<div class="key">Lo mínimo para contar como correcta: <b>' + esc(p.nucleo) + '</b></div>' : '') +
          EA.Extra.html() +
          '<div><b>¿Con esto habrías elegido la opción correcta?</b></div><div class="row acciones" id="libre-cal"><button class="btn ok" id="siL">✅ Sí</button><button class="btn bad" id="noL">❌ No</button></div></div>'
      );
      EA.Extra.wire(card, p, null, { razon: texto });
      const calif = ok => {
        EA.$$('#siL,#noL').forEach(b => {
          b.disabled = true;
        });
        if (ok) SND.ok();
        else SND.bad();
        if (nota) {
          EA.tocar();
          EA.xp(5, ok ? EA.$('#siL') : EA.$('#noL'));
          EA.SRS.reg(p.id, ok, {});
          EA.SRS.anotar(p.id, null, texto);
          EA.contarPregunta(1);
          EA.guardar();
        }
        if (nota) EA.toast(ok ? 'Anotado: vuelve a repasarse en unos días.' : 'Anotado: vuelve mañana al repaso.');
        o.alTerminar(ok); // sin paso extra: calificarse ya lleva a lo siguiente
      };
      EA.$('#siL').onclick = () => calif(true);
      EA.$('#noL').onclick = () => calif(false);
      EA.enfocar(card.lastElementChild);
    };
    EA.$('#revelar').onclick = revelar;
    EA.$('#nome').onclick = revelar;
  };

  // ---------- repaso nocturno y semanal (colas automaticas) ----------
  // Cada elemento (pregunta fallada, regla o regla dominada) se muestra SIN opciones: respondes de memoria, "Ver respuesta" y te calificas
  // (✅ La sabía / ❌ No la sabía). Las preguntas con opciones traen ademas "Ver opciones" (en otro orden): eliges y la app califica sola.
  // o: { titulo, items: [elementos de EA.Cola.item], califica(it, ok), alTerminar({ok, mal}), salir, pomo (EA.Pomo.SEM: descansos entre preguntas) }
  const CHIP_COLA = { q: 'Pregunta fallada', r: 'Regla', d: 'Regla dominada' };
  Quiz.colas = o => {
    const items = o.items,
      res = { ok: 0, mal: 0 };
    let pos = 0;
    const paso = () => {
      if (pos >= items.length) return o.alTerminar(res);
      const it = items[pos],
        q = it.t === 'q' && it.def.tipo === 'q' ? it.def : null,
        v = q ? vista(q) : null;
      let hecho = false;
      window.scrollTo(0, 0);
      const enun = q
        ? htmlEnun(q) + EA.Frases.html(q)
        : '<div class="q">' + t(it.t === 'q' ? it.def.preg : it.preg || 'Recuerda la regla de este tema.') + '</div>';
      main().innerHTML =
        '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><div class="chips" style="margin-bottom:0"><span class="chip">' +
        esc(o.titulo) +
        ' ' +
        (pos + 1) +
        '/' +
        items.length +
        '</span><span class="chip warn">' +
        CHIP_COLA[it.t] +
        '</span>' +
        it.mods.map(m => '<span class="chip">' + esc(EA.modNombre(m)) + '</span>').join('') +
        '</div>' +
        (o.pomo ? EA.Pomo.boton() : '') +
        '<button class="btn ghost sm" id="qSalir">✕ Salir</button></div>' +
        enun +
        '<div id="zona"><textarea id="resp" placeholder="Escribe tu respuesta o piénsala, sin mirar..."></textarea><div class="row acciones"><button class="btn" id="ver">' +
        (q ? 'Ver opciones' : 'Ver respuesta') +
        '</button></div></div></div>';
      const card = document.getElementById('qc');
      if (q) activarES(card, q);
      if (o.pomo) EA.Pomo.wireBoton(o.pomo);
      EA.$('#qSalir').onclick = async () => {
        if (await EA.confirmar('¿Salir? Lo ya calificado queda guardado.')) (o.salir || salirDef)();
      };
      const calif = ok => {
        // un solo resultado por elemento
        if (hecho) return false;
        hecho = true;
        EA.tocar();
        o.califica(it, ok);
        if (ok) {
          res.ok++;
          SND.ok();
        } else {
          res.mal++;
          SND.bad();
        }
        return true;
      };
      const siguiente = () => {
        SND.tap();
        pos++;
        avanza();
      };
      const cierraZona = () => {
        const z = document.getElementById('zona');
        if (z) z.remove();
      };
      let memoria = '';
      const escrito = () => (memoria.trim() ? '<div class="recuerdo">Lo que escribiste: «' + esc(memoria.trim()) + '»</div>' : '');
      const verRespuesta = () => {
        let h = '<div style="margin-top:14px">' + escrito();
        if (it.t === 'q')
          h +=
            '<div class="modelo"><div class="hint">Respuesta modelo</div>' +
            t(it.def.resp) +
            '</div>' +
            (it.def.nucleo ? '<div class="key">Lo mínimo para contar como correcta: <b>' + esc(it.def.nucleo) + '</b></div>' : '');
        else h += '<div class="rule">📌 ' + esc(it.txt) + '</div>';
        if (!q) h += EA.Extra.html();
        h +=
          '<div class="row acciones"><button class="btn ok" id="siC">✅ La sabía</button><button class="btn bad" id="noC">❌ No la sabía</button></div>' +
          '<div class="hint">Cuenta como ✅ si con tu respuesta habrías elegido la opción correcta en el examen.</div></div>';
        card.insertAdjacentHTML('beforeend', h);
        EA.Extra.wire(card, it.t === 'q' ? it.def : { tipo: 'p', preg: it.preg || 'Recuerda la regla de este tema.', resp: it.txt }, null, {
          razon: memoria
        });
        EA.$('#siC').onclick = () => {
          if (calif(true)) siguiente();
        };
        EA.$('#noC').onclick = () => {
          if (calif(false)) siguiente();
        };
        EA.enfocar(card.lastElementChild);
      };
      // con opciones: se ve lo que escribiste y las opciones sin marcar, y eliges de nuevo
      const verOpciones = () => {
        let sel = [];
        card.insertAdjacentHTML(
          'beforeend',
          '<div id="opc">' + escrito() + htmlOpciones(q, v) + '<div class="hint" id="cfhint" style="margin-top:10px"></div></div>'
        );
        const hint = () => {
          document.getElementById('cfhint').textContent =
            (q.n > 1 ? 'Elige ' + q.n + ' opciones (' + sel.length + '/' + q.n + '): ' : 'Elige una opción: ') + 'la app califica sola.';
        };
        if (card.pintaIdioma) card.pintaIdioma();
        hint();
        EA.enfocar(EA.$('#opc'), 'nearest');
        EA.$$('.opt', card).forEach(
          b =>
            (b.onclick = () => {
              if (hecho) return;
              SND.tap();
              const k = b.dataset.k;
              if (sel.includes(k)) sel = sel.filter(x => x !== k);
              else if (q.n === 1) sel = [k];
              else if (sel.length < q.n) sel.push(k);
              EA.$$('.opt', card).forEach(x => x.classList.toggle('sel', sel.includes(x.dataset.k)));
              hint();
              if (sel.length !== q.n) return;
              const ok = igual(sel, q.cor);
              calif(ok);
              marcar(card, q, sel);
              const ultima = pos + 1 >= items.length;
              card.insertAdjacentHTML(
                'beforeend',
                '<div style="margin-top:14px"><div class="verdict ' +
                  (ok ? 'ok' : 'bad') +
                  '">' +
                  (ok ? '✅ Correcta' : '❌ Incorrecta: vuelve a la noche') +
                  '</div>' +
                  htmlExplica(q, null, ok ? [] : sel, v) +
                  EA.Extra.html() +
                  '<div class="row acciones"><button class="btn" id="next">' +
                  (ultima ? 'Terminar' : 'Siguiente →') +
                  '</button></div></div>'
              );
              EA.Extra.wire(card, q, v, { sel, ok, razon: memoria });
              EA.$('#next').onclick = siguiente;
              EA.enfocar(card.lastElementChild);
            })
        );
      };
      EA.$('#ver').onclick = () => {
        memoria = document.getElementById('resp').value;
        SND.tap();
        cierraZona();
        if (q) verOpciones();
        else verRespuesta();
      };
    };
    // el descanso nunca corta una pregunta: solo entra al pasar a la siguiente
    const avanza = () => {
      if (o.pomo && pos < items.length && EA.Pomo.paso(o.pomo, paso)) return;
      paso();
    };
    avanza();
  };

  // Arranca (o reanuda) la tanda de la noche (k = 'noc') o la del domingo (k = 'sem') del examen id, o una ronda mas de la noche (k = 'ronda').
  const Cola = EA.Cola;
  const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  Cola.iniciar = (k, id) => {
    id = id || EA.exId;
    if (!Cola.activo(id)) return;
    EA.setExamen(id);
    EA.limpiar();
    const sub = k === 'ronda' ? 'noc' : k,
      volver = () => EA.ir('inicio');
    let tokens;
    if (k === 'ronda') {
      const t = Cola.tanda('noc', id);
      tokens = Cola.armarNoche(id, Cola.RONDA, t ? t.hechas : []).tokens;
      if (!tokens.length) {
        EA.toast('No quedan más en la noche');
        return volver();
      }
      Cola.abrirTanda('noc', id, tokens, true);
    } else {
      const pl = Cola.plan(sub, id);
      if (!pl.tokens.length) {
        EA.toast(sub === 'noc' ? 'No hay nada en tu repaso nocturno' : 'No hay nada en tu repaso semanal');
        return volver();
      }
      tokens = pl.tokens;
      if (!pl.enCurso) Cola.abrirTanda(sub, id, tokens, false);
    }
    const items = tokens.map(x => Cola.item(x, id)).filter(Boolean);
    Quiz.colas({
      titulo: sub === 'noc' ? '🌙 Repaso nocturno' : '📅 Repaso semanal',
      items,
      salir: volver,
      pomo: sub === 'sem' ? EA.Pomo.SEM : null,
      califica: (it, ok) => Cola.resolver(sub, it, ok, id),
      alTerminar: res => {
        if (sub === 'sem') EA.Pomo.cerrar();
        finColas(sub, id, res, volver);
      }
    });
  };
  function finColas(k, id, res, volver) {
    const R = EA.Rutina,
      xp = k === 'noc' ? R.cerrar('noche') : R.cerrar('semanal');
    const t = Cola.tanda(k, id),
      mas = k === 'noc' ? Cola.armarNoche(id, Cola.RONDA, t ? t.hechas : []) : null,
      q = Cola.cuenta(k, id);
    window.scrollTo(0, 0);
    main().innerHTML =
      '<div class="card"><div class="verdict ok">' +
      (k === 'noc' ? '🌙 Repaso nocturno terminado' : '📅 Repaso semanal terminado') +
      '</div>' +
      '<p>✅ ' +
      res.ok +
      ' · ❌ ' +
      res.mal +
      (xp ? ' · <span class="combo">+' + xp + ' XP</span>' : '') +
      '</p>' +
      '<p class="hint">' +
      (k === 'noc'
        ? 'Lo que supiste espera al domingo; lo que no, vuelve mañana primero.'
        : 'Lo que supiste ya es #dominada; lo que no, vuelve a la noche y sigue en el semanal.') +
      (q.p + q.r ? ' En cola ahora: ' + plural(q.p, 'pregunta', 'preguntas') + ' y ' + plural(q.r, 'regla', 'reglas') + '.' : '') +
      '</p>' +
      '<div class="row">' +
      (mas && mas.tokens.length ? '<button class="btn" id="mas">Una ronda más (' + mas.tokens.length + ')</button>' : '') +
      '<button class="btn ghost" id="vv">Volver al inicio</button></div></div>';
    if (EA.$('#mas')) EA.$('#mas').onclick = () => Cola.iniciar('ronda', id);
    EA.$('#vv').onclick = volver;
  }

  // ---------- modo examen (simulacros): sin explicaciones hasta el final, con cronometro ----------
  function examen(cfg) {
    const items = cfg.items,
      N = items.length;
    const S = {
      i: 0,
      vistas: items.map(() => null),
      resp: items.map(() => []),
      flag: items.map(() => false),
      t0: Date.now(),
      dur: Math.round((cfg.minutos || 90) * 60),
      fin: false
    };
    const resta = () => S.dur - Math.floor((Date.now() - S.t0) / 1000);
    const pintaTimer = () => {
      const el = document.getElementById('timer');
      if (!el) return;
      const r = resta();
      el.textContent = '⏱ ' + EA.mmss(r);
      el.classList.toggle('late', r <= 600);
      if (r <= 0) terminar(true);
    };
    EA.timers.push(setInterval(pintaTimer, 1000));
    EA.bloqueo = 'Hay un simulacro en curso. Si sales, este intento no se guarda. ¿Salir?';

    function render() {
      const q = items[S.i];
      const v = S.vistas[S.i] || (S.vistas[S.i] = vista(q)); // se baraja al mostrarla por primera vez y se conserva al volver a ella
      window.scrollTo(0, 0);
      main().innerHTML =
        '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><span class="timer" id="timer">⏱ ' +
        EA.mmss(resta()) +
        '</span>' +
        '<span class="chip">' +
        esc(cfg.titulo || 'Simulacro') +
        ' · ' +
        (S.i + 1) +
        '/' +
        N +
        '</span><button class="btn ghost sm" id="bFlag"></button></div>' +
        '<div class="hint">Modo examen: sin explicaciones hasta el final. Puedes volver a cualquier pregunta.</div>' +
        (q.upd ? '<div class="chips" style="margin-top:8px"><span class="chip warn">' + esc(q.upd) + '</span></div>' : '') +
        htmlEnun(q, 'margin-top:10px') +
        htmlOpciones(q, v) +
        '<div class="hint" id="cfhint">' +
        (q.n > 1 ? 'Elige ' + q.n + ' opciones' : 'Elige una opción') +
        '</div>' +
        '<div class="row sp acciones"><button class="btn ghost" id="bPrev"' +
        (S.i === 0 ? ' disabled' : '') +
        '>← Anterior</button>' +
        (S.i < N - 1 ? '<button class="btn" id="bNext">Siguiente →</button>' : '<button class="btn ok" id="bFin">Finalizar</button>') +
        '</div>' +
        '<div class="navq" id="navq"></div><div class="row"><button class="btn ghost sm" id="bFin2">Finalizar simulacro</button><button class="btn ghost sm" id="bSal">✕ Salir sin terminar</button></div></div>';
      const card = document.getElementById('qc');
      activarES(card, q);
      pintaTimer();
      const pintaSel = () => {
        EA.$$('.opt', card).forEach(x => x.classList.toggle('sel', S.resp[S.i].includes(x.dataset.k)));
        const n = S.resp[S.i].length;
        document.getElementById('cfhint').textContent = q.n > 1 ? 'Elige ' + q.n + ' opciones (' + n + '/' + q.n + ')' : 'Elige una opción';
        EA.$('#bFlag').textContent = S.flag[S.i] ? '🚩 Marcada' : '⚑ Marcar';
        document.getElementById('navq').innerHTML = items
          .map(
            (_, j) =>
              '<button data-j="' +
              j +
              '" class="' +
              (S.resp[j].length ? 'done ' : '') +
              (S.flag[j] ? 'flag ' : '') +
              (j === S.i ? 'cur' : '') +
              '">' +
              (j + 1) +
              '</button>'
          )
          .join('');
        EA.$$('#navq button').forEach(
          b =>
            (b.onclick = () => {
              S.i = +b.dataset.j;
              render();
            })
        );
      };
      pintaSel();
      EA.$$('.opt', card).forEach(
        b =>
          (b.onclick = () => {
            SND.tap();
            const k = b.dataset.k,
              r = S.resp[S.i];
            if (r.includes(k)) S.resp[S.i] = r.filter(x => x !== k);
            else if (q.n === 1) S.resp[S.i] = [k];
            else if (r.length < q.n) r.push(k);
            pintaSel();
          })
      );
      EA.$('#bFlag').onclick = () => {
        S.flag[S.i] = !S.flag[S.i];
        pintaSel();
      };
      EA.$('#bPrev').onclick = () => {
        S.i--;
        render();
      };
      const nx = EA.$('#bNext');
      if (nx)
        nx.onclick = () => {
          S.i++;
          render();
        };
      const fn = async () => {
        const u = S.resp.filter(r => !r.length).length;
        if (await EA.confirmar(u ? 'Tienes ' + u + ' sin responder. ¿Finalizar de todos modos?' : '¿Terminar el simulacro?'))
          terminar(false);
      };
      if (EA.$('#bFin')) EA.$('#bFin').onclick = fn;
      EA.$('#bFin2').onclick = fn;
      EA.$('#bSal').onclick = async () => {
        if (await EA.confirmar('¿Salir sin terminar? Este intento no se guarda.')) {
          EA.limpiar();
          (cfg.salir || salirDef)();
        }
      };
    }
    function terminar(auto) {
      if (S.fin) return;
      S.fin = true;
      EA.limpiar();
      const seg = Math.min(S.dur, Math.round((Date.now() - S.t0) / 1000));
      const det = items.map((q, i) => ({
        id: q.id,
        ok: igual(S.resp[i], q.cor),
        sel: S.resp[i].slice(),
        ord: (S.vistas[i] || (S.vistas[i] = vista(q))).ord,
        mods: q.mods,
        dominio: q.dominio,
        resp: S.resp[i].length > 0
      }));
      EA.tocar();
      det.forEach(d => EA.SRS.reg(d.id, d.ok, {}));
      EA.contarPregunta(N);
      EA.guardar();
      if (auto) EA.toast('⏰ Se acabó el tiempo');
      cfg.alTerminar(Quiz.resumir(det, seg, auto));
    }
    render();
  }

  const REGLA_DECISION = pct =>
    pct >= 80
      ? { t: '✅ 80 % o más: agenda el examen real.', c: 'ok' }
      : pct >= 70
        ? { t: '🟡 Entre 70 y 80 %: una semana más de repaso dirigido a tus módulos más flojos y vuelve a medirte.', c: 'warn' }
        : { t: '🔴 Menos de 70 %: repaso dirigido a los módulos más flojos y un nuevo diagnóstico.', c: 'bad' };
  Quiz.reglaDecision = REGLA_DECISION;

  Quiz.flojos = res =>
    Object.keys(res.porModulo)
      .map(m => ({ m, ok: res.porModulo[m].ok, total: res.porModulo[m].total, pct: EA.pct(res.porModulo[m].ok, res.porModulo[m].total) }))
      .filter(x => x.pct < 100)
      .sort((a, b) => a.pct - b.pct || b.total - a.total)
      .slice(0, 3);

  // Pantalla de resultado de un simulacro. o: {titulo, meta, aprobado, volver, extra, decision}
  Quiz.pantallaExamen = (res, o) => {
    const dom = Object.keys(res.porDominio)
      .sort()
      .map(d => {
        const s = res.porDominio[d],
          p = EA.pct(s.ok, s.total),
          n = EA.dom[d] ? EA.dom[d].nombre : d,
          peso = EA.dom[d] ? EA.dom[d].peso : '';
        return (
          '<div class="mini"><span>' +
          esc(n) +
          ' <span class="hint">(' +
          peso +
          ' %)</span></span><div class="bar ' +
          (p >= 70 ? 'ok' : 'bad') +
          '"><i style="width:' +
          p +
          '%"></i></div><span>' +
          p +
          ' %</span></div>'
        );
      })
      .join('');
    const dec = REGLA_DECISION(res.pct),
      flojos = Quiz.flojos(res),
      nF = res.total - res.ok;
    main().innerHTML =
      '<div class="card"><div class="verdict ' +
      (o.aprobado ? 'ok' : 'bad') +
      '">' +
      (o.aprobado ? '✅ Escalón aprobado' : '❌ Aún no llegas a la meta') +
      ' · ' +
      res.ok +
      '/' +
      res.total +
      ' (' +
      res.pct +
      ' %)</div>' +
      '<div class="hint">' +
      esc(o.titulo) +
      ' · meta ' +
      o.meta +
      ' % · tiempo ' +
      EA.mmss(res.seg) +
      (res.auto ? ' (se acabó el tiempo)' : '') +
      '</div>' +
      (o.extra || '') +
      '<h3 style="margin-top:14px">Por dominio</h3>' +
      dom +
      (res.ponderado != null ? '<div class="key">Nota ponderada por el peso de cada dominio: <b>' + res.ponderado + ' %</b></div>' : '') +
      '<div class="analog"><h4>Regla de decisión</h4>' +
      esc(dec.t) +
      '</div>' +
      (flojos.length
        ? '<div class="hint">Módulos más flojos en este intento: ' +
          flojos.map(f => '<b>' + esc(EA.modNombre(f.m)) + '</b> (' + f.ok + '/' + f.total + ')').join(', ') +
          '</div>'
        : '') +
      '<div class="row">' +
      (nF ? '<button class="btn" id="rvw">Revisar mis ' + nF + ' falladas</button>' : '') +
      (nF && res.pct < 80 ? '<button class="btn ghost" id="dir">Repaso dirigido</button>' : '') +
      '<button class="btn ghost" id="vv">Volver</button></div></div>';
    if (EA.$('#rvw')) EA.$('#rvw').onclick = () => Quiz.revision(res, () => Quiz.pantallaExamen(res, o), o.volver);
    if (EA.$('#dir'))
      EA.$('#dir').onclick = () =>
        Quiz.repasoDirigido(
          flojos.map(f => f.m),
          () => Quiz.pantallaExamen(res, o)
        );
    EA.$('#vv').onclick = o.volver;
  };

  // Revision de falladas con reconsolidacion
  Quiz.revision = (res, alFinal, salir) => {
    const fall = res.det.filter(d => !d.ok);
    let i = 0;
    const paso1 = () => {
      if (i >= fall.length) return alFinal();
      window.scrollTo(0, 0);
      const d = fall[i],
        q = EA.Q[d.id],
        v = vista(q, d.ord); // mismo orden con el que se respondio el simulacro
      main().innerHTML =
        '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><div class="chips"><span class="chip">Revisión ' +
        (i + 1) +
        '/' +
        fall.length +
        '</span>' +
        (q.mods || []).map(m => '<span class="chip">' + esc(EA.modNombre(m)) + '</span>').join('') +
        '</div>' +
        '<button class="btn ghost sm" id="qSalir">Terminar revisión</button></div>' +
        htmlEnun(q) +
        htmlOpciones(q, v) +
        '</div>';
      const card = document.getElementById('qc');
      activarES(card, q);
      EA.$$('.opt', card).forEach(b => {
        b.disabled = true;
        b.classList.toggle('sel', d.sel.includes(b.dataset.k));
      });
      EA.$('#qSalir').onclick = () => alFinal();
      bloqueRecons(
        card,
        q,
        d.sel,
        (te, razon) => {
          marcar(card, q, d.sel);
          EA.SRS.anotar(q.id, te, razon, d.sel);
          if (te === 'par') EA.SRS.agendarPar(q);
          EA.guardar();
          card.insertAdjacentHTML(
            'beforeend',
            '<div style="margin-top:14px">' +
              htmlExplica(q, null, d.sel, v) +
              EA.Extra.html() +
              '<div class="row acciones"><button class="btn" id="next">' +
              (i + 1 >= fall.length ? 'Terminar revisión' : 'Siguiente →') +
              '</button></div></div>'
          );
          EA.Extra.wire(card, q, v, { sel: d.sel, razon, te });
          EA.$('#next').onclick = () => {
            SND.tap();
            i++;
            paso1();
          };
          EA.enfocar(card.lastElementChild);
        },
        v
      );
    };
    paso1();
  };

  // Repaso dirigido: falladas de esos modulos; si no hay, preguntas de esos modulos
  Quiz.repasoDirigido = (mods, volver) => {
    let base = EA.SRS.fallados().filter(q => q.mods.some(m => mods.includes(m)));
    if (base.length < 6)
      base = base.concat(EA.barajar(EA.todasQ.filter(q => !q.fuera && q.mods.some(m => mods.includes(m)) && !base.includes(q))));
    const items = EA.SRS.intercalar(base.slice(0, 10));
    Quiz.iniciar({
      titulo: 'Repaso dirigido',
      items,
      modo: 'practica',
      tipo: 'repaso',
      salir: volver,
      alTerminar: res => Quiz.resumenGenerico(res, { salir: volver })
    });
  };
})();
