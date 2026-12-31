/* EstudioAWS - preguntar a una IA gratis (ChatGPT), reportar preguntas, puntos debiles y plan con fecha de examen */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND;
  const X = (EA.Extra = {});

  // ---------- 1. Preguntar a ChatGPT ----------
  // La app NO se conecta a ninguna IA: abre chatgpt.com en otra pestana con el texto ya escrito (?q=) y ademas lo copia,
  // por si el enlace no lo rellena o se quiere usar otra IA. Solo viaja la pregunta y lo que se respondio; nunca el perfil.
  const IA = (X.IA = { URL: 'https://chatgpt.com/?q=', MAX: 6000 });
  const ERR = { lectura: 'no vi una condición del enunciado', concepto: 'no conocía el tema', par: 'confundí dos servicios' };
  const corta = (s, n) => {
    s = EA.sinCod(s).replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  };
  // Una ruta práctica no es una certificación: no se le dice así a la IA
  const estudio = () => {
    const e = EA.D.examen;
    return EA.esRuta()
      ? 'Estoy aprendiendo ' + EA.sinMarca(e.nombre) + ' para usarlo en mi trabajo. '
      : 'Estoy estudiando para la certificación ' + e.nombre + ' (' + e.codigo + '). ';
  };
  // Pregunta sin opciones (practica libre o regla): { tipo: 'p', preg, resp, nucleo }
  const textoLibre = (p, info) => {
    const razon = corta(info.razon, 600);
    return (
      estudio() +
      'Eres mi tutor: respóndeme en español, muy fácil, como si empezara de cero.\n\n' +
      'PREGUNTA:\n' +
      p.preg +
      '\n\n' +
      (razon ? 'LO QUE RESPONDÍ DE MEMORIA: «' + razon + '»\n\n' : '') +
      'RESPUESTA MODELO:\n' +
      p.resp +
      '\n' +
      (p.nucleo ? 'LO MÍNIMO PARA CONTAR COMO CORRECTA: ' + p.nucleo + '\n' : '') +
      '\n' +
      (razon
        ? 'Dime:\n1. Si mi respuesta está bien, y qué le faltó o qué está mal.\n2. La explicación paso a paso, con un ejemplo de la vida diaria.\n3. Una regla corta para recordarlo.\n'
        : 'No me acordé. Explícamelo paso a paso, con un ejemplo de la vida diaria, y dame una regla corta para recordarlo.\n') +
      'Después hazme una pregunta corta para comprobar que lo entendí. Si crees que la respuesta modelo está mal, dímelo.'
    );
  };
  // info: { sel, razon, te, ok }
  IA.texto = (q, v, info) => EA.tx(textoIA(q, v, info));
  const textoIA = (q, v, info) => {
    info = info || {};
    if (q.tipo === 'p') return textoLibre(q, info);
    if (q.tipo === 'duda') return Duda.texto(q, info);
    const op = k => (v.mapa[k] || k) + ') ' + q.op[k],
      sel = info.sel || [],
      razon = corta(info.razon, 600);
    const falle = sel.length && !info.ok;
    let s =
      estudio() +
      'Eres mi tutor: respóndeme en español, muy fácil, como si empezara de cero.\n\n' +
      'PREGUNTA:\n' +
      q.enun +
      '\n\nOPCIONES:\n' +
      v.ord.map(op).join('\n') +
      '\n\n';
    if (sel.length) s += 'YO ELEGÍ: ' + sel.map(k => v.mapa[k] || k).join(' y ') + (info.ok ? ' (acerté)' : '') + '\n';
    if (razon) s += (sel.length ? 'POR QUÉ LO PENSÉ: ' : 'LO QUE RESPONDÍ DE MEMORIA: ') + '«' + razon + '»\n';
    if (info.te && ERR[info.te]) s += 'CREO QUE MI ERROR FUE: ' + ERR[info.te] + '\n';
    s +=
      'RESPUESTA CORRECTA: ' +
      v.ord
        .filter(k => q.cor.includes(k))
        .map(k => v.mapa[k] || k)
        .join(' y ') +
      '\n\n';
    s += falle
      ? 'Dime:\n1. ' +
        (razon ? 'Qué parte de mi razonamiento está bien y en qué punto exacto falla.' : 'Por qué mi opción no cumple.') +
        '\n2. Por qué gana la correcta, paso a paso y con un ejemplo de la vida diaria.\n3. Qué palabra del enunciado debí notar.\n4. Una regla corta para no volver a caer.\nDespués hazme una pregunta corta para comprobar que lo entendí.'
      : 'Explícame paso a paso por qué gana la correcta, con un ejemplo de la vida diaria, y por qué no las demás.' +
        (razon ? ' Dime también si lo que respondí está bien.' : '') +
        ' Después hazme una pregunta corta para comprobar que lo entendí.';
    return s + ' Si crees que la respuesta marcada como correcta está mal, dímelo.';
  };
  // Un enlace demasiado largo puede fallar: ahi se abre ChatGPT vacio y se pega lo copiado
  IA.enlace = tx => {
    const u = IA.URL + encodeURIComponent(tx);
    return u.length <= IA.MAX ? u : 'https://chatgpt.com/';
  };
  X.copiar = async tx => {
    // primero la via clasica: es sincrona y funciona aunque el navegador cambie de pestana
    try {
      const ta = document.createElement('textarea');
      ta.value = tx;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (ok) return true;
    } catch (e) {
      /* sigue */
    }
    try {
      await navigator.clipboard.writeText(tx);
      return true;
    } catch (e) {
      return false;
    }
  };
  IA.html = tx =>
    '<a class="abtn ia" target="_blank" rel="noopener noreferrer">' +
    (tx || '🤖 Pregúntale a ChatGPT') +
    '</a><button type="button" class="btn ghost iac" title="Para pegarlo en Gemini, Copilot u otra IA">📋 Copiar</button>';
  // getInfo se lee al hacer clic: asi viaja lo ultimo que se escribio. listo() = false bloquea los botones.
  IA.wire = (root, q, v, getInfo, listo) => {
    const a = EA.$('.ia', root),
      c = EA.$('.iac', root);
    if (!a) return;
    const upd = () => {
      const ok = !listo || listo();
      a.classList.toggle('off', !ok);
      if (ok) {
        a.removeAttribute('aria-disabled');
        a.href = IA.enlace(IA.texto(q, v, getInfo()));
      } else {
        a.setAttribute('aria-disabled', 'true');
        a.removeAttribute('href');
      }
      c.disabled = !ok;
    };
    const copia = async abre => {
      const tx = IA.texto(q, v, getInfo()),
        largo = IA.enlace(tx) === 'https://chatgpt.com/',
        ok = await X.copiar(tx);
      if (ok)
        EA.toast(
          abre
            ? largo
              ? '📋 Copiado: pégalo en el chat'
              : '🤖 Si el chat sale vacío, pega: ya está copiado'
            : '📋 Copiado: pégalo en la IA que quieras'
        );
      else if (!EA.$('.iatx', root)) {
        // sin permiso para copiar: se muestra el texto para copiarlo a mano
        a.parentNode.insertAdjacentHTML(
          'afterend',
          '<div class="hint">Si el chat sale vacío, copia este texto:</div><textarea class="iatx" readonly></textarea>'
        );
        EA.$('.iatx', root).value = tx;
      }
    };
    a.addEventListener('click', e => {
      upd();
      if (!a.getAttribute('href')) {
        e.preventDefault();
        return;
      }
      SND.tap();
      copia(true);
    });
    c.onclick = () => {
      SND.tap();
      copia(false);
    };
    upd();
    return upd;
  };

  // Boton flotante "¿Dudas?": en cualquier pantalla abre el chat con la duda y lo que se esta estudiando.
  // No sale en simulacros ni en la medicion en frio. En inicio, perfil y estadisticas viaja solo la duda (nada personal).
  const Duda = (X.Duda = {});
  const BLOQUE = /^(DIV|P|LI|UL|OL|H[1-6]|BUTTON|SUMMARY|DETAILS|TR|TABLE|SECTION)$/;
  const textoDe = el => {
    if (el.nodeType === 3) return el.nodeValue.replace(/\s+/g, ' ');
    if (
      el.nodeType !== 1 ||
      el.hidden ||
      /^(TEXTAREA|INPUT|SELECT|LABEL|FORM|SCRIPT|SVG)$/i.test(el.tagName) ||
      el.matches('.steps,.xtra,.timer,.iatx') ||
      (el.tagName === 'BUTTON' && !el.classList.contains('opt'))
    )
      return '';
    const hijos = el.tagName === 'DETAILS' && !el.open ? [...el.children].filter(x => x.tagName === 'SUMMARY') : [...el.childNodes];
    const s = hijos.map(textoDe).join(el.classList.contains('opt') ? ' ' : '');
    if (el.classList.contains('opt'))
      return (
        '\n- ' + s.trim() + (el.classList.contains('ok') ? ' (correcta)' : el.classList.contains('bad') ? ' (la que elegí)' : '') + '\n'
      );
    return BLOQUE.test(el.tagName) || el.tagName === 'BR' ? '\n' + s + '\n' : s;
  };
  // { tx: contenido de estudio en pantalla ('' si no hay), pend: hay una pregunta sin resolver }
  Duda.contexto = () => {
    const m = EA.main(),
      qc = EA.$('#qc', m),
      tab = EA.$('.tabs .tab.on', m);
    let els = [];
    if (qc) els = [qc];
    else if (EA.$('.steps', m)) els = [...m.children];
    else if (EA.$('#exBus', m) || (tab && tab.dataset.tab !== 'est'))
      els = EA.$$('.card', m).filter(c => {
        const r = c.getBoundingClientRect();
        return r.bottom >= 0 && r.top <= window.innerHeight;
      }); // listas: solo lo que se ve
    const tx = els
      .map(textoDe)
      .join('\n')
      .split('\n')
      .map(x => x.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join('\n');
    return { tx, pend: !!qc && !EA.$('.xtra,.opt.ok', qc) };
  };
  Duda.texto = (d, info) => {
    const duda = corta(info.duda, 800),
      arma = c =>
        estudio() +
        'Eres mi tutor: respóndeme en español, muy fácil, como si empezara de cero.\n\n' +
        (c ? 'ESTO ES LO QUE ESTOY VIENDO:\n' + c + '\n\n' : '') +
        'MI DUDA: ' +
        (duda || (d.pend ? 'Dame una pista para pensar esta pregunta.' : 'Explícame esto paso a paso.')) +
        '\n\n' +
        (d.pend
          ? 'IMPORTANTE: todavía no he respondido esta pregunta. No me digas cuál es la correcta ni descartes opciones: aclárame los conceptos y dame una pista.'
          : 'Explícamelo paso a paso, con un ejemplo de la vida diaria, y termina con una regla corta para recordarlo. Si algo de lo que te pasé está mal, dímelo.');
    // se recorta lo de la pantalla hasta que quepa en el enlace
    let n = 3000,
      c = d.tx.slice(0, n),
      r = arma(c);
    while (c && n > 400 && (IA.URL + encodeURIComponent(r.toWellFormed ? r.toWellFormed() : r)).length > IA.MAX) {
      n -= 200;
      c = d.tx.slice(0, n);
      if (c.length < d.tx.length) c += '…';
      r = arma(c);
    }
    return r.toWellFormed ? r.toWellFormed() : r;
  };
  Duda.abrir = () => {
    const d = Object.assign({ tipo: 'duda' }, Duda.contexto()),
      foco = document.activeElement;
    const rap = d.pend
      ? ['Dame una pista', 'Explícame los términos']
      : d.tx
        ? [
            'Explícamelo más fácil',
            'Dame un ejemplo real',
            '¿Cuándo se usa y cuándo no?',
            EA.esRuta() ? '¿Cómo lo uso en el trabajo?' : '¿Cómo lo preguntan en el examen?'
          ]
        : [];
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.id = 'mDuda';
    bg.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true" aria-label="Pregunta tu duda"><div class="row sp" style="margin-top:0"><h3 style="margin:0">🤖 ¿Qué duda tienes?</h3><button type="button" class="btn ghost sm" id="duX" aria-label="Cerrar">✕</button></div>' +
      '<p class="hint">' +
      (d.pend
        ? 'Aún no respondes esta pregunta: pediré una pista, no la respuesta.'
        : d.tx
          ? 'Tu duda va junto con lo que estás viendo en la pantalla.'
          : 'Escribe tu duda. Aquí no se manda nada de la pantalla.') +
      '</p>' +
      (rap.length
        ? '<div class="chips">' +
          rap.map(x => '<button type="button" class="btn ghost sm" data-dr="' + esc(x) + '">' + esc(x) + '</button>').join('') +
          '</div>'
        : '') +
      '<textarea id="duTx" maxlength="800" aria-label="Tu duda" placeholder="Por ejemplo: ¿qué es una partición?"></textarea><div class="row">' +
      IA.html() +
      '</div></div>';
    document.body.appendChild(bg);
    const ta = EA.$('#duTx', bg),
      upd = IA.wire(
        bg,
        d,
        null,
        () => ({ duda: ta.value }),
        () => !!(d.tx || ta.value.trim())
      );
    const fin = () => {
      document.removeEventListener('keydown', tecla);
      bg.remove();
      if (foco && foco.isConnected) foco.focus();
    };
    const tecla = e => {
      if (e.key === 'Escape') fin();
    };
    document.addEventListener('keydown', tecla);
    bg.onclick = e => {
      if (e.target === bg) fin();
    };
    EA.$('#duX', bg).onclick = fin;
    ta.oninput = upd;
    EA.$$('[data-dr]', bg).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          ta.value = b.dataset.dr;
          upd();
        })
    );
    ta.focus();
  };
  Duda.iniciar = () => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'bDuda';
    b.className = 'btn';
    b.textContent = '🤖 ¿Dudas?';
    b.hidden = true;
    b.onclick = () => {
      SND.tap();
      if (!EA.$('#mDuda')) Duda.abrir();
    };
    document.body.appendChild(b);
    const ver = () => {
      const no = !EA.P || !!EA.bloqueo || document.getElementById('hud').hidden;
      if (b.hidden !== no) b.hidden = no;
    };
    new MutationObserver(ver).observe(EA.main(), { childList: true, subtree: true });
    ver();
  };

  // ---------- 2. Reportar una pregunta ----------
  // P.reportes: [{ ex, id, tipo, nota, fecha }] (viaja con el perfil). Una pregunta = un reporte (el ultimo gana).
  const TIPOS = (X.TIPOS = { mal: 'Está mal', dificil: 'No la entendí', otro: 'Otra cosa' });
  X.reportar = (id, tipo, nota) => {
    const P = EA.P;
    if (!P || !TIPOS[tipo]) return;
    P.reportes = (P.reportes || []).filter(r => !(r.ex === EA.exId && r.id === id));
    P.reportes.unshift({
      ex: EA.exId,
      id,
      tipo,
      nota: String(nota || '')
        .trim()
        .slice(0, 300),
      fecha: EA.hoy()
    });
    P.reportes = P.reportes.slice(0, 200);
    EA.guardar();
  };
  X.htmlReportes = () => {
    const rs = (EA.P && EA.P.reportes) || [];
    return (
      '<div class="card" id="reportes"><h3>🚩 Preguntas que reportaste (' +
      rs.length +
      ')</h3>' +
      (rs.length
        ? '<ul class="rep">' +
          rs
            .map((r, i) => {
              const C = EA.EX[r.ex],
                q = C && (C.Q[r.id] || C.PR[r.id]);
              return (
                '<li><div><b>' +
                esc(r.ex) +
                ' · ' +
                TIPOS[r.tipo] +
                '</b> <span class="hint small">' +
                esc(r.id) +
                ' · ' +
                esc(r.fecha) +
                '</span><div class="hint' +
                (C && C.ligero
                  ? ' rep-carga">Cargando el texto…'
                  : '">' + esc(corta(q ? q.enun || q.preg : 'Pregunta ya no disponible', 110))) +
                '</div>' +
                (r.nota ? '<div>«' + esc(r.nota) + '»</div>' : '') +
                '</div><button class="btn ghost sm" data-qr="' +
                i +
                '">Quitar</button></li>'
              );
            })
            .join('') +
          '</ul><div class="row"><button class="btn ghost" id="repc">📋 Copiar la lista</button></div>'
        : '<div class="hint">Cuando una pregunta esté mal o no se entienda, toca 🚩 Reportar en su explicación y quedará aquí.</div>') +
      '</div>'
    );
  };
  X.wireReportes = volver => {
    const c = EA.$('#reportes');
    if (!c) return;
    EA.$$('[data-qr]', c).forEach(
      b =>
        (b.onclick = async () => {
          if (!(await EA.confirmar('¿Quitar este reporte de la lista?'))) return;
          EA.P.reportes.splice(+b.dataset.qr, 1);
          EA.guardar();
          volver();
        })
    );
    if (EA.$('#repc'))
      EA.$('#repc').onclick = async () =>
        EA.toast(
          (await X.copiar(EA.P.reportes.map(r => r.ex + ' ' + r.id + ' · ' + TIPOS[r.tipo] + (r.nota ? ' · ' + r.nota : '')).join('\n')))
            ? '📋 Lista copiada'
            : 'No se pudo copiar'
        );
  };

  // Fila que va debajo de cada explicacion: IA + reportar
  X.html = () =>
    '<div class="xtra"><div class="row">' + IA.html() + '<button type="button" class="btn ghost rpt">🚩 Reportar</button></div></div>';
  X.wire = (card, q, v, info) => {
    const all = EA.$$('.xtra', card),
      root = all[all.length - 1];
    if (!root) return;
    IA.wire(root, q, v, () => info || {});
    const b = EA.$('.rpt', root);
    if (!q.id) {
      b.remove();
      return;
    } // las reglas no tienen id de pregunta: solo IA
    b.onclick = () => {
      SND.tap();
      if (EA.$('.rptf', root)) {
        EA.$('.rptf', root).remove();
        return;
      }
      root.insertAdjacentHTML(
        'beforeend',
        '<div class="rptf"><input type="text" maxlength="300" placeholder="¿Qué viste? (opcional)" aria-label="¿Qué viste?"><div class="row">' +
          Object.keys(TIPOS)
            .map(k => '<button type="button" class="btn ghost sm" data-rt="' + k + '">' + TIPOS[k] + '</button>')
            .join('') +
          '</div></div>'
      );
      EA.$$('[data-rt]', root).forEach(
        x =>
          (x.onclick = () => {
            X.reportar(q.id, x.dataset.rt, EA.$('.rptf input', root).value);
            EA.$('.rptf', root).remove();
            b.textContent = '🚩 Reportada';
            b.disabled = true;
            EA.toast('🚩 Anotada en Perfil y datos');
          })
      );
    };
  };

  // ---------- 3. Puntos debiles ----------
  // 10 preguntas del examen actual que mas conviene practicar: lo fallado, el tipo de error que mas se repite, y los dominios y temas
  // con menor %. Lo nunca visto solo entra si es de un tema que ya se empezo. [] si aun no hay respuestas.
  const Fl = (X.Flojos = {});
  Fl.armar = n => {
    const P = EA.P,
      sd = EA.statsDominios(),
      sm = EA.statsModulos(),
      e = P.errores;
    const top = ['lectura', 'concepto', 'par'].sort((a, b) => e[b] - e[a])[0],
      te = e[top] ? top : null;
    const flojo = s => (s && s.vistos ? 100 - EA.pct(s.ok, s.vistos) : 0);
    const visto = m => (sm[m] && sm[m].vistos) || (P.mods[m] && P.mods[m].intentos);
    const c = EA.todasQ
      .filter(q => !q.fuera)
      .map(q => {
        const it = P.items[q.id],
          v = it && it.vistas;
        if (!v && !(q.mods || []).some(visto)) return null;
        let s = flojo(sd[q.dominio]) * 0.4 + Math.max(0, ...(q.mods || []).map(m => flojo(sm[m]))) * 0.4 + Math.random() * 6;
        if (v) {
          if (it.ultimo === 'fail') s += 50;
          else s -= 40;
          if (it.tipo_error) s += te === it.tipo_error ? 20 : 8;
        }
        return { q, s };
      })
      .filter(Boolean)
      .sort((a, b) => b.s - a.s)
      .slice(0, n || 10)
      .map(x => x.q);
    return c.length ? EA.SRS.intercalar(c) : [];
  };
  // Texto corto de lo que se va a practicar: dominio mas bajo y error mas repetido
  Fl.resumen = () => {
    const sd = EA.statsDominios(),
      e = EA.P.errores;
    const d = Object.keys(sd)
      .filter(k => sd[k].vistos && EA.dom[k])
      .map(k => ({ n: EA.dom[k].nombre, p: EA.pct(sd[k].ok, sd[k].vistos) }))
      .sort((a, b) => a.p - b.p)[0];
    const top = ['lectura', 'concepto', 'par'].sort((a, b) => e[b] - e[a])[0];
    return !d
      ? ''
      : (d.p < 100 ? 'Tu dominio más bajo: ' + d.n + ' (' + d.p + ' %).' : 'Vas al 100 % en lo que has visto.') +
          (e[top]
            ? ' Tu error más repetido: ' +
              { lectura: 'no ver la condición', concepto: 'no conocer el tema', par: 'confundir dos servicios' }[top] +
              '.'
            : '');
  };
  Fl.iniciar = (id, salir) => {
    if (id && !EA.setExamen(id)) return;
    const items = Fl.armar(10);
    if (!items.length) {
      EA.toast('Primero responde algunas preguntas de ' + EA.D.examen.codigo);
      return;
    }
    EA.Quiz.iniciar({
      titulo: 'Puntos débiles',
      items,
      modo: 'practica',
      tipo: 'repaso',
      salir: salir || (() => EA.ir('inicio')),
      pomo: EA.Pomo.FLO,
      alTerminar: res => {
        EA.marcaDia('flojos');
        EA.Pomo.finTanda(EA.Pomo.FLO, () => {
          EA.Quiz.resumenGenerico(res, { salir });
          EA.Pomo.fuera();
        });
      }
    });
  };

  // ---------- 4. Plan con fecha de examen ----------
  // P.plan = { ex, fecha, inicio, pend } (pend = lecciones que faltaban al crearlo). Los ultimos dias (hasta 7, un cuarto del plazo) son para simulacros.
  const Pl = (X.Plan = {});
  const pend = id => EA.conExamen(id, () => EA.disponibles.filter(m => (EA.P.mods[m.id] || {}).estado !== 'dominado').length);
  const finales = dias => Math.min(7, Math.floor(dias / 4));
  const fmt = f => {
    const [y, m, d] = f.split('-').map(Number);
    return (
      d +
      ' de ' +
      ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m - 1] +
      ' de ' +
      y
    );
  };
  Pl.guardar = (ex, fecha) => {
    if (!EA.EX[ex] || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) || EA.diasEntre(EA.hoy(), fecha) < 1) return false;
    EA.P.plan = { ex, fecha, inicio: EA.hoy(), pend: pend(ex) };
    EA.guardar();
    return true;
  };
  // Examen del plan vigente (o null): la rutina del inicio lo usa como examen base
  Pl.examen = () => {
    const p = EA.P && EA.P.plan;
    return p && EA.EX[p.ex] && EA.diasEntre(EA.hoy(), p.fecha) >= 0 ? p.ex : null;
  };
  Pl.calc = () => {
    const p = EA.P.plan,
      h = EA.hoy();
    if (!p || !EA.EX[p.ex]) return null;
    const dias = EA.diasEntre(h, p.fecha),
      faltan = pend(p.ex);
    const hoyHechas = EA.conExamen(
      p.ex,
      () =>
        EA.disponibles.filter(m => {
          const x = EA.P.mods[m.id];
          return x && x.estado === 'dominado' && x.dominado === h;
        }).length
    );
    const total = EA.diasEntre(p.inicio, p.fecha),
      diasLec = Math.max(1, total - finales(total)),
      van = Math.max(0, EA.diasEntre(p.inicio, h));
    const quedan = Math.max(1, diasLec - van); // dias de leccion que quedan, contando hoy
    const cuota = dias < 1 ? 0 : Math.ceil((faltan + hoyHechas) / quedan);
    const esperado = Math.floor((p.pend * Math.min(van, diasLec)) / diasLec),
      hechas = Math.max(0, p.pend - faltan);
    return {
      ex: p.ex,
      fecha: p.fecha,
      dias,
      faltan,
      hoyHechas,
      cuota,
      atraso: Math.max(0, esperado - hechas),
      final: van >= diasLec,
      sim: EA.conExamen(p.ex, () => EA.simDesbloqueado()),
      listo: EA.conExamen(p.ex, () => EA.Sim.listo()),
      venc: EA.conExamen(p.ex, () => EA.SRS.vencidos().length)
    };
  };
  const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  Pl.form = () => {
    const p = EA.P.plan,
      base = p ? p.ex : EA.Rutina.examenBase(),
      man = EA.sumaDias(EA.hoy(), 1);
    return (
      '<div class="plf"><label>Examen <select id="plEx">' +
      EA.ids
        .map(id => '<option value="' + id + '"' + (id === base ? ' selected' : '') + '>' + esc(EA.EX[id].D.examen.nombre) + '</option>')
        .join('') +
      '</select></label>' +
      '<label>Fecha <input type="date" id="plF" min="' +
      man +
      '" value="' +
      (p && p.fecha >= man ? p.fecha : '') +
      '"></label><button class="btn" id="plOk">Armar mi plan</button>' +
      (p ? '<button class="btn ghost" id="plNo">Quitar plan</button>' : '') +
      '</div>'
    );
  };
  // Partes que R.html (rutina del inicio) mete en su unica tarjeta: cab = examen, fecha y estado (o el formulario);
  // lec = fila de lecciones; mas = simulacros y puntos debiles. Sin plan vigente lec es null y la rutina usa su fila de siempre.
  Pl.partes = () => {
    const c = Pl.calc(),
      caja = t => '<div id="plan" class="plan">' + t + '</div>',
      form = ver => '<div id="plForm"' + (ver ? '' : ' hidden') + '>' + Pl.form() + '</div>';
    const ed = t => '<button class="btn ghost sm" id="plEd">' + t + '</button>',
      fila = (t, b) => '<div class="row sp" style="margin-top:0"><div>' + t + '</div>' + b + '</div>';
    if (!c)
      return {
        cab: caja(
          fila(
            '<b>🎯 ¿Cuándo es tu examen?</b><div class="hint">Con la fecha, tu rutina dice cuántas lecciones tocan cada día.</div>',
            ed('Poner fecha')
          ) + form(false)
        ),
        lec: null,
        mas: ''
      };
    const nom = esc(EA.EX[c.ex].D.examen.nombre);
    if (c.dias < 0)
      return {
        cab: caja(
          '<b>🎯 ' +
            nom +
            '</b><div class="hint">Tu fecha (' +
            fmt(c.fecha) +
            ') ya pasó. Elige otra fecha o el siguiente examen.</div>' +
            form(true)
        ),
        lec: null,
        mas: ''
      };
    const li = (ok, t, h, b) =>
      '<li class="rut-i' +
      (ok ? ' hecho' : '') +
      '"><span class="rut-chk" aria-hidden="true">' +
      (ok ? '✅' : '⬜') +
      '</span><div class="rut-t"><b>' +
      t +
      '</b><span class="sr"> (' +
      (ok ? 'hecho' : 'pendiente') +
      ')</span>' +
      (h ? '<div class="hint">' + h + '</div>' : '') +
      '</div>' +
      (b ? '<div class="rut-b">' + b + '</div>' : '') +
      '</li>';
    const b = (id, t, dis) => '<button class="btn sm" data-pl="' + id + '"' + (dis ? ' disabled' : '') + '>' + t + '</button>';
    let cab =
      fila(
        '<b>🎯 ' +
          nom +
          ' · ' +
          (c.dias === 0 ? '¡es hoy!' : c.dias === 1 ? 'falta 1 día' : 'faltan ' + c.dias + ' días') +
          '</b><div class="hint">' +
          fmt(c.fecha) +
          ' · ' +
          (c.faltan ? pl(c.faltan, 'lección por conquistar', 'lecciones por conquistar') : 'todas las lecciones conquistadas') +
          (c.dias && c.cuota <= 3 && !c.atraso ? ' · ✅ vas al día' : '') +
          '</div>',
        ed('Cambiar')
      ) + form(false);
    if (c.dias === 0)
      return {
        cab: caja(cab + '<div class="rut-aviso">Hoy nada nuevo: mira tu Cheat-sheet 10 minutos y a rendirlo. ¡Éxito!</div>'),
        lec: '',
        mas: ''
      };
    if (c.cuota > 3)
      cab += '<div class="rut-aviso" role="status">⚠️ Tocan ' + c.cuota + ' lecciones al día: es mucho. Conviene mover la fecha.</div>';
    else if (c.atraso)
      cab +=
        '<div class="rut-aviso" role="status">⏰ Vas ' +
        pl(c.atraso, 'lección', 'lecciones') +
        ' atrás. Ya repartí lo que falta entre los días que quedan.</div>';
    const lec =
      c.faltan || c.hoyHechas
        ? li(
            c.hoyHechas >= c.cuota,
            'Lecciones de hoy: ' + c.hoyHechas + ' de ' + c.cuota,
            'De 15 a 20 min, con su mini examen de 5 al final y sin mirar notas. Cuenta al pasarlo con 80 %.' +
              (EA.Cola.activo(c.ex) ? ' Lo que falles y sus reglas entran solos a tu repaso nocturno.' : ''),
            b('lec', 'Estudiar')
          )
        : '';
    let mas = '';
    if (c.final || !c.faltan)
      mas += li(
        c.listo,
        c.listo ? 'Medición en frío aprobada' : 'Simulacros',
        c.listo
          ? 'Ya estás listo para rendirlo.'
          : c.sim
            ? 'Última etapa: sube los escalones hasta la medición en frío.'
            : 'Se abren al conquistar el 70 % de los temas.',
        c.sim ? b('sim', 'Ir a simulacros') : ''
      );
    const r = EA.conExamen(c.ex, () => Fl.resumen());
    mas += li(
      EA.P.rut.flojos === EA.hoy(),
      'Atacar mis puntos débiles (10)',
      r ? esc(r) : 'Se activa cuando respondas tus primeras preguntas.',
      b('flo', 'Empezar', !r)
    );
    return { cab: caja(cab), lec, mas };
  };
  Pl.wire = () => {
    const c = EA.$('#rutina'),
      re = () => EA.ir('inicio');
    if (!c) return;
    const ex = EA.P.plan && EA.P.plan.ex;
    if (EA.$('#plEd'))
      EA.$('#plEd').onclick = () => {
        SND.tap();
        const f = EA.$('#plForm');
        f.hidden = !f.hidden;
      };
    EA.$('#plOk') &&
      (EA.$('#plOk').onclick = () => {
        if (Pl.guardar(EA.$('#plEx').value, EA.$('#plF').value)) {
          SND.ok();
          EA.toast('🎯 Plan listo');
          re();
        } else EA.toast('Elige una fecha a partir de mañana');
      });
    if (EA.$('#plNo'))
      EA.$('#plNo').onclick = async () => {
        if (!(await EA.confirmar('¿Quitar el plan? Tu avance no cambia.'))) return;
        EA.P.plan = null;
        EA.guardar();
        re();
      };
    const acc = {
      lec: () => {
        EA.setExamen(ex);
        EA.ui.tab = 'rec';
        EA.ir('examen');
      },
      sim: () => {
        EA.setExamen(ex);
        EA.ui.tab = 'sim';
        EA.ir('examen');
      },
      flo: () => Fl.iniciar(ex)
    };
    EA.$$('[data-pl]', c).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          acc[b.dataset.pl]();
        })
    );
  };
})();
