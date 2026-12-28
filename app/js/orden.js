/* EstudioAWS - preguntas de ordenar pasos y relacionar columnas (los otros dos formatos del examen de Security) */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND,
    $ = EA.$,
    $$ = EA.$$;
  // Datos: window.DATA_<EXAMEN>_ORDEN (por ahora solo SCS). El resultado va en P.duelos["<EXAMEN>:<id>"] = { mejor: 100 | 0, fecha }.
  // mejor es el ÚLTIMO resultado, para que una fallada vuelva a salir. No entra en los simulacros ni en el repaso espaciado.
  const O = (EA.Orden = {});
  O.RONDA = 5;
  O.todas = () => window['DATA_' + EA.exId + '_ORDEN'] || [];
  O.marca = q => (EA.P.duelos || {})[EA.exId + ':' + q.id] || null;
  O.bien = () => O.todas().filter(q => (O.marca(q) || {}).mejor === 100).length;
  O.tipos = { orden: '🔢 Ordenar pasos', pares: '🔗 Relacionar' };

  // Primero lo fallado, luego lo no visto y al final lo ya acertado (lo más viejo antes); los dos formatos salen mezclados
  O.ronda = n => {
    const p = q => {
      const m = O.marca(q);
      return !m ? 1 : m.mejor === 100 ? 2 : 0;
    };
    return EA.barajar(
      EA.barajar(O.todas())
        .sort((a, b) => p(a) - p(b) || (p(a) === 2 ? O.marca(a).fecha.localeCompare(O.marca(b).fecha) : 0))
        .slice(0, n || O.RONDA)
    );
  };

  // ---------- entradas ----------
  O.tarjeta = () => {
    const n = O.todas().length;
    if (!n) return '';
    return (
      '<div class="card" id="ordC"><h3>🧩 Ordenar y relacionar</h3><p>El examen también trae preguntas de poner pasos en orden y de unir columnas. Valen solo si todo está bien.</p><p class="hint">Bien en el último intento: ' +
      O.bien() +
      ' de ' +
      n +
      '.</p><div class="row"><button class="btn" id="ordGo">Practicar ' +
      Math.min(O.RONDA, n) +
      '</button></div></div>'
    );
  };
  const wire = body => {
    const b = $('#ordGo', body);
    if (b)
      b.onclick = () => {
        SND.tap();
        O.jugar(O.ronda(), EA.ui.tab);
      };
  };
  O.enTab = body => {
    const h = $('h2', body),
      t = O.tarjeta();
    if (!t) return;
    (h.nextElementSibling || h).insertAdjacentHTML('afterend', t);
    wire(body);
  };
  O.enlace = body => {
    const t = O.tarjeta();
    if (!t) return;
    body.insertAdjacentHTML('beforeend', t);
    wire(body);
  };

  // Texto para el botón de IA
  O.paraIA = q => ({
    tipo: 'p',
    preg:
      q.q +
      '\n' +
      (q.tipo === 'orden'
        ? q.pasos
            .map(p => '- ' + p[0])
            .sort()
            .join('\n')
        : 'Opciones: ' + q.ops.map(o => o[0]).join(', ') + '\n' + q.filas.map(f => '- ' + f[0]).join('\n')),
    resp:
      (q.tipo === 'orden' ? q.pasos.map((p, i) => i + 1 + '. ' + p[0]) : q.filas.map(f => f[0] + ' → ' + q.ops[f[2]][0])).join('\n') +
      '\nRegla: ' +
      q.regla
  });

  // ---------- práctica ----------
  O.jugar = (items, tab) => {
    EA.limpiar();
    const volver = () => {
      EA.ui.tab = tab || 'comp';
      EA.ir('examen');
    };
    let i = 0;
    const mal = [];
    const fin = () => {
      const ok = items.length - mal.length;
      EA.main().innerHTML =
        '<div class="card"><div class="verdict ' +
        (mal.length ? '' : 'ok') +
        '">🧩 ' +
        ok +
        ' de ' +
        items.length +
        ' completas</div>' +
        (mal.length
          ? '<p>Repasa estas reglas; saldrán primero en la próxima ronda:</p>' +
            mal.map(q => '<div class="key"><b>' + esc(q.t) + '</b><br>' + esc(q.regla) + '</div>').join('')
          : '<p>Todas bien, sin un solo error.</p>') +
        '<div class="row"><button class="btn" id="ordOtra">Otras ' +
        items.length +
        '</button><button class="btn ghost" id="ordFin">Volver</button></div></div>';
      $('#ordOtra').onclick = () => {
        SND.tap();
        O.jugar(O.ronda(items.length), tab);
      };
      $('#ordFin').onclick = volver;
    };
    const una = () => {
      window.scrollTo(0, 0);
      if (i >= items.length) return fin();
      const q = items[i],
        ord = q.tipo === 'orden',
        lista = ord ? q.pasos : q.filas,
        n = lista.length;
      let es = EA.aj.idioma === 'es' && !EA.Ingles.activo,
        hecho = false;
      let az = lista.map((x, k) => k);
      do az = EA.barajar(az);
      while (ord && az.every((k, j) => k === j)); // nunca sale ya ordenada
      const azOp = ord ? [] : EA.barajar(q.ops.map((x, k) => k));
      let sel = []; // orden: pasos tocados, en orden
      const L = () => (es ? 1 : 0);
      EA.main().innerHTML =
        '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><div class="chips" style="margin:0"><span class="chip">' +
        O.tipos[q.tipo] +
        ' ' +
        (i + 1) +
        '/' +
        items.length +
        '</span></div><div class="row" style="margin:0"><button class="btn ghost sm" id="ordIdi"></button><button class="btn ghost sm" id="ordSal">✕ Salir</button></div></div>' +
        '<div class="q" id="ordQ" style="margin-top:10px"></div><p class="hint" id="ordAy">' +
        (ord
          ? 'Toca los pasos en orden, del primero al último. Si te equivocas, toca el paso otra vez para quitarlo.'
          : q.repite
            ? 'Elige una opción en cada fila. Se pueden repetir.'
            : 'Elige una opción en cada fila. No se repiten.') +
        '</p>' +
        '<div id="ordL">' +
        az
          .map(k =>
            ord
              ? '<button class="opt paso" data-k="' +
                k +
                '" aria-pressed="false"><span class="num" aria-hidden="true"></span><span class="ot"></span></button>'
              : '<div class="ordf" data-k="' +
                k +
                '"><label for="ordF' +
                k +
                '"></label><select id="ordF' +
                k +
                '"><option value="">Elige…</option>' +
                azOp.map(o => '<option value="' + o + '"></option>').join('') +
                '</select></div>'
          )
          .join('') +
        '</div>' +
        '<div class="row acciones" id="ordA"><button class="btn" id="ordRev" disabled>Revisar</button></div></div>';
      const card = $('#qc'),
        rev = $('#ordRev');
      const textos = () => {
        $('#ordQ').textContent = es ? q.qes : q.q;
        $('#ordQ').lang = es ? 'es' : 'en';
        const b = $('#ordIdi'),
          tt = es ? 'Ver en inglés' : 'Ver en español';
        b.textContent = es ? '🇺🇸' : '🇪🇸';
        b.title = tt;
        b.setAttribute('aria-label', tt);
        $$('#ordL [data-k]', card).forEach(x => {
          $(ord ? '.ot' : 'label', x).textContent = lista[+x.dataset.k][L()];
          if (!ord)
            $$('option', x).forEach(o => {
              if (o.value) o.textContent = q.ops[+o.value][L()];
            });
        });
      };
      const listo = () => (ord ? sel.length === n : $$('select', card).every(s => s.value !== ''));
      const pinta = () => {
        if (ord)
          $$('.paso', card).forEach(b => {
            const p = sel.indexOf(+b.dataset.k);
            b.classList.toggle('sel', p >= 0);
            b.setAttribute('aria-pressed', p >= 0);
            $('.num', b).textContent = p >= 0 ? p + 1 : '';
            b.setAttribute('aria-label', (p >= 0 ? 'Paso ' + (p + 1) + ': ' : '') + lista[+b.dataset.k][L()]);
          });
        rev.disabled = !listo();
      };
      textos();
      pinta();
      $('#ordIdi').onclick = () => {
        SND.tap();
        es = !es;
        textos();
        if (hecho) detalle();
        else pinta();
      };
      $('#ordSal').onclick = volver;
      if (ord)
        $$('.paso', card).forEach(b => {
          b.onclick = () => {
            if (hecho) return;
            SND.tap();
            const k = +b.dataset.k;
            sel = sel.includes(k) ? sel.filter(x => x !== k) : sel.concat(k);
            pinta();
          };
        });
      else
        $$('select', card).forEach(s => {
          s.onchange = () => {
            SND.tap();
            pinta();
          };
        });
      const bienFila = k => (ord ? sel[k] === k : +$('#ordF' + k).value === q.filas[k][2]);
      // El desglose va en el orden correcto y dice qué puso cada fila
      const detalle = () => {
        $('#ordD').innerHTML = lista
          .map((x, k) => {
            const ok = bienFila(k);
            return (
              '<li>' +
              (ok ? '✅ ' : '❌ ') +
              (ord
                ? '<b>' +
                  esc(x[L()]) +
                  '</b>' +
                  (ok ? '' : '<br><span class="hint">Lo pusiste en el lugar ' + (sel.indexOf(k) + 1) + '.</span>')
                : esc(x[L()]) +
                  ' → <b>' +
                  esc(q.ops[x[2]][L()]) +
                  '</b>' +
                  (ok ? '' : '<br><span class="hint">Elegiste ' + esc(q.ops[+$('#ordF' + k).value][L()]) + '.</span>')) +
              '<br>' +
              esc(x[ord ? 2 : 3]) +
              '</li>'
            );
          })
          .join('');
      };
      rev.onclick = () => {
        if (hecho || !listo()) return;
        hecho = true;
        const buenas = lista.filter((x, k) => bienFila(k)).length,
          todo = buenas === n;
        $$('#ordL [data-k]', card).forEach(x => {
          const k = +x.dataset.k;
          x.classList.remove('sel');
          x.classList.add(bienFila(k) ? 'ok' : 'bad');
          if (ord) x.disabled = true;
          else $('select', x).disabled = true;
        });
        EA.P.duelos[EA.exId + ':' + q.id] = { mejor: todo ? 100 : 0, fecha: EA.hoy() };
        EA.tocar();
        if (todo) {
          SND.ok();
          EA.xp(5, rev);
        } else {
          SND.bad();
          mal.push(q);
        }
        EA.contarPregunta(1);
        EA.guardar();
        $('#ordA').remove();
        $('#ordAy').remove();
        card.insertAdjacentHTML(
          'beforeend',
          '<div id="ordR" style="margin-top:14px"><div class="verdict ' +
            (todo ? 'ok' : 'bad') +
            '">' +
            (todo ? '✅ Todo bien' : '❌ ' + buenas + ' de ' + n + ' bien: en el examen no suma') +
            '</div>' +
            '<h3>' +
            (ord ? 'El orden correcto, paso a paso' : 'Las parejas correctas') +
            '</h3><' +
            (ord ? 'ol' : 'ul') +
            ' class="ordres" id="ordD"></' +
            (ord ? 'ol' : 'ul') +
            '><div class="key">' +
            esc(q.regla) +
            '</div><p class="hint"><a href="' +
            esc(q.ref) +
            '" target="_blank" rel="noopener">Documentación de AWS</a></p>' +
            EA.Extra.html() +
            '<div class="row"><button class="btn" id="ordSig">' +
            (i + 1 < items.length ? 'Siguiente' : 'Ver resultado') +
            '</button></div></div>'
        );
        detalle();
        EA.Extra.wire(card, O.paraIA(q), null, null);
        $('#ordSig').onclick = () => {
          SND.tap();
          i++;
          una();
        };
        EA.enfocar($('#ordR'));
      };
    };
    una();
  };
})();
