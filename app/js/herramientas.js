/* EstudioAWS - "¿Cuál es cuál?" (servicios que se confunden), buscador y resumen de la semana */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND,
    P0 = EA.pantallas;
  const main = () => EA.main();
  const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const plano = s =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  // ---------- 1. ¿Cuál es cuál? ----------
  // Grupos con preguntas rápidas: window.DATA_<EXAMEN>_DUELOS (por ahora solo SCS). Todos los exámenes muestran además los pares de sus lecciones.
  // P.duelos: { "<EXAMEN>:<grupo>": { mejor (0-100), fecha } }. No entra al repaso espaciado: es práctica ligera.
  const D = (EA.Duelos = {});
  D.grupos = () => window['DATA_' + EA.exId + '_DUELOS'] || [];
  D.marca = id => (EA.P.duelos || {})[EA.exId + ':' + id] || null;
  D.pares = () =>
    EA.D.modulos
      .filter(m => EA.D.lecciones[m.id] && (EA.D.lecciones[m.id].pares || []).length)
      .map(m => ({ m, pares: EA.D.lecciones[m.id].pares }));
  const htmlPar = p =>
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
    '</div></div>';
  const volverTab = () => {
    EA.ui.tab = 'comp';
    EA.ir('examen');
  };
  D.tab = body => {
    const gs = D.grupos(),
      hechos = gs.filter(g => (D.marca(g.id) || {}).mejor === 100).length;
    let h =
      '<h2>⚖️ ¿Cuál es cuál?</h2><p class="hint">En el examen te ponen servicios parecidos. Mira la pregunta clave que los separa y luego pruébate.</p>';
    if (gs.length) {
      h +=
        '<div class="card"><div class="row sp" style="margin-top:0"><div><b>Dominas ' +
        hechos +
        ' de ' +
        gs.length +
        '</b><div class="hint">Se domina respondiendo bien todas las preguntas del grupo.</div></div><button class="btn" id="dMix">🎲 Mezcla de 10</button></div></div>';
      h += gs
        .map((g, i) => {
          const k = D.marca(g.id);
          return (
            '<div class="card duelo"><div class="row sp" style="margin-top:0"><h3 style="margin:0">' +
            (k && k.mejor === 100 ? '✅ ' : '') +
            esc(g.t) +
            '</h3><button class="btn sm" data-du="' +
            i +
            '">Probarme (' +
            g.q.length +
            ')</button></div>' +
            '<div class="key">' +
            esc(g.clave) +
            '</div><ul class="cual">' +
            g.op.map(o => '<li><b>' + esc(o[0]) + '</b> → ' + esc(o[1]) + '</li>').join('') +
            '</ul>' +
            (k ? '<div class="hint">Tu mejor resultado: ' + k.mejor + ' %</div>' : '') +
            '</div>'
          );
        })
        .join('');
    }
    const ps = D.pares(),
      n = ps.reduce((a, x) => a + x.pares.length, 0);
    if (n)
      h +=
        '<h3 style="margin-top:18px">' +
        (gs.length ? 'Más comparaciones' : 'Comparaciones') +
        ' de las lecciones (' +
        n +
        ')</h3>' +
        ps
          .map(
            x =>
              '<details class="card det2"><summary>' +
              esc(x.m.nombre) +
              ' <span class="hint">(' +
              x.pares.length +
              ')</span></summary>' +
              x.pares.map(htmlPar).join('') +
              '</details>'
          )
          .join('');
    else if (!gs.length) h += '<div class="card"><p class="hint">Este examen aún no tiene comparaciones.</p></div>';
    body.innerHTML = h;
    EA.Orden.enTab(body);
    EA.$$('[data-du]', body).forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          const g = gs[+b.dataset.du];
          D.jugar(g.t, EA.barajar(g.q.map(q => ({ g, q }))), g.id);
        })
    );
    if (EA.$('#dMix', body))
      EA.$('#dMix', body).onclick = () => {
        SND.tap();
        D.jugar('Mezcla', D.mezcla(10));
      };
  };
  // Mezcla: primero los grupos sin dominar
  D.mezcla = n => {
    const t = [];
    D.grupos().forEach(g => g.q.forEach(q => t.push({ g, q, p: ((D.marca(g.id) || {}).mejor === 100 ? 1 : 0) + Math.random() * 0.9 })));
    return EA.barajar(t.sort((a, b) => a.p - b.p).slice(0, n));
  };
  D.jugar = (titulo, items, gid) => {
    let i = 0,
      ok = 0;
    EA.limpiar();
    const paso = () => {
      window.scrollTo(0, 0);
      if (i >= items.length) {
        const pct = EA.pct(ok, items.length);
        if (gid) {
          const k = EA.exId + ':' + gid,
            a = EA.P.duelos[k];
          EA.P.duelos[k] = { mejor: Math.max(pct, a ? a.mejor : 0), fecha: EA.hoy() };
          EA.guardar();
        }
        main().innerHTML =
          '<div class="card"><div class="verdict ' +
          (pct === 100 ? 'ok' : '') +
          '">' +
          (pct === 100 ? '✅ ¡Ya no los confundes!' : 'Acertaste ' + ok + ' de ' + items.length) +
          '</div><p>' +
          (pct === 100 ? 'Todas correctas.' : 'Vuelve a leer la pregunta clave del grupo y repite.') +
          '</p><div class="row"><button class="btn" id="dOtra">Repetir</button><button class="btn ghost" id="dFin">Volver</button></div></div>';
        EA.$('#dOtra').onclick = () => D.jugar(titulo, gid ? EA.barajar(items) : D.mezcla(items.length), gid);
        EA.$('#dFin').onclick = volverTab;
        return;
      }
      const { g, q } = items[i],
        ord = EA.barajar(g.op.map((o, k) => k));
      main().innerHTML =
        '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><div class="chips" style="margin:0"><span class="chip">' +
        esc(titulo) +
        ' ' +
        (i + 1) +
        '/' +
        items.length +
        '</span></div><button class="btn ghost sm" id="dSalir">✕ Salir</button></div><div class="q" style="margin-top:10px">' +
        esc(q[0]) +
        '</div>' +
        ord.map(k => '<button class="opt" data-k="' + k + '"><span class="ot">' + esc(g.op[k][0]) + '</span></button>').join('') +
        '</div>';
      const card = EA.$('#qc');
      EA.$('#dSalir').onclick = volverTab;
      EA.$$('.opt', card).forEach(
        b =>
          (b.onclick = () => {
            const k = +b.dataset.k,
              bien = k === q[1];
            EA.$$('.opt', card).forEach(x => {
              x.disabled = true;
              if (+x.dataset.k === q[1]) x.classList.add('ok');
              else if (x === b) x.classList.add('bad');
            });
            EA.tocar();
            if (bien) {
              ok++;
              SND.ok();
              EA.xp(3, b);
            } else SND.bad();
            EA.contarPregunta(1);
            EA.guardar();
            card.insertAdjacentHTML(
              'beforeend',
              '<div class="verdict ' +
                (bien ? 'ok' : 'bad') +
                '" style="margin-top:12px">' +
                (bien ? '✅ Correcto' : '❌ Era ' + esc(g.op[q[1]][0])) +
                '</div><p>' +
                esc(q[2]) +
                '</p>' +
                (bien ? '' : '<div class="hint"><b>' + esc(g.op[k][0]) + '</b> → ' + esc(g.op[k][1]) + '</div>') +
                '<div class="key">' +
                esc(g.clave) +
                '</div><div class="row"><button class="btn" id="dSig">' +
                (i + 1 >= items.length ? 'Ver resultado' : 'Siguiente →') +
                '</button></div>'
            );
            EA.$('#dSig').onclick = () => {
              SND.tap();
              i++;
              paso();
            };
            EA.enfocar(EA.$('.verdict', card));
          })
      );
    };
    if (items.length) paso();
    else volverTab();
  };

  // ---------- 2. Buscador ----------
  // Busca en lecciones, reglas, comparaciones, tarjetas y preguntas del examen elegido. Todas las palabras deben aparecer. Una sigla del glosario
  // también encuentra su nombre completo. Las preguntas de la medición en frío NO salen (están reservadas).
  const B = (EA.Buscar = {});
  const indice = {};
  const quita = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  B.prueba = pal => {
    // palabra -> función que dice si el texto (ya sin tildes) la contiene; las cortas, solo al inicio de palabra
    const G = window.DATA_GLOSARIO || {},
      sig = Object.keys(G).find(k => plano(k) === pal);
    const re = new RegExp('(?<![a-z0-9])' + quita(pal) + (pal.length <= 3 ? '(?![a-z0-9])' : ''));
    const nom = sig
      ? plano(G[sig].nombre)
          .replace(/\(.*$/, '')
          .replace(/^(amazon|aws) /, '')
          .trim()
      : '';
    return s => re.test(s) || (nom.length > 3 && s.includes(nom));
  };
  B.datos = () => {
    if (indice[EA.exId]) return indice[EA.exId];
    const r = [],
      add = (tipo, id, tit, cuerpo, extra, txt = EA.sinCod(cuerpo)) =>
        r.push({ tipo, id, tit, txt, s: plano(tit + ' ' + txt + ' ' + (extra || '')), st: plano(tit) });
    EA.D.modulos.forEach(m => {
      const L = EA.D.lecciones[m.id];
      if (!L) return;
      add('lec', m.id, m.nombre, L.titulo, m.imagen);
      (L.reglas || []).forEach(x => add('regla', m.id, '', x));
      (L.pares || []).forEach(p => add('par', m.id, p.a + ' o ' + p.b, p.como_distinguir, p.a_es + ' ' + p.b_es));
      (L.tarjetas || []).forEach(t =>
        add(
          'tarj',
          m.id,
          t.titulo,
          t.concepto,
          t.clave_examen +
            ' ' +
            Object.values(t.tecnico || {})
              .flat()
              .join(' ')
        )
      );
    });
    D.grupos().forEach(g => add('par', '', g.t + ': ' + g.op.map(o => o[0]).join(', '), g.clave, g.op.map(o => o[1]).join(' ')));
    EA.todasQ.forEach(q => {
      if (!q.fuera && !q.med) add('preg', q.id, '', q.enun, q.enes + ' ' + Object.values(q.op).join(' '));
    });
    return (indice[EA.exId] = r);
  };
  B.buscar = tx => {
    const ps = plano(tx)
      .split(/\s+/)
      .filter(x => x.length > 1)
      .slice(0, 8);
    if (!ps.length) return null;
    const fs = ps.map(B.prueba),
      r = { lec: [], regla: [], par: [], tarj: [], preg: [] };
    B.datos().forEach(x => {
      if (fs.every(f => f(x.s))) r[x.tipo].push(Object.assign({ p: fs.every(f => f(x.st)) ? 0 : 1 }, x));
    });
    const propias = r.lec.filter(x => !x.p).map(x => x.id); // lo de la leccion que lleva ese nombre va primero
    Object.keys(r).forEach(k => {
      r[k].forEach(x => {
        if (propias.includes(k === 'preg' ? (EA.Q[x.id].mods || [])[0] : x.id)) x.p -= 2;
      });
      r[k].sort((a, b) => a.p - b.p);
    });
    return r;
  };
  B.tarjeta = () =>
    '<form class="card busca" id="fBus" role="search"><input type="search" id="qBus" placeholder="🔍 Buscar un servicio o tema: KMS, cifrado, GuardDuty…" aria-label="Buscar"><button class="btn">Buscar</button></form>';
  B.wire = () => {
    const f = EA.$('#fBus');
    if (f)
      f.onsubmit = e => {
        e.preventDefault();
        const v = EA.$('#qBus').value.trim();
        if (!v) return;
        SND.tap();
        B.abrir(v, EA.Rutina.examenBase());
      };
  };
  B.abrir = (tx, ex) => {
    if (ex) EA.setExamen(ex);
    EA.ui.busca = tx;
    EA.ir('buscar');
  };
  const GR = [
    ['lec', '📚 Lecciones', 6],
    ['regla', '📌 Reglas para el examen', 6],
    ['par', '⚖️ ¿Cuál es cuál?', 5],
    ['tarj', '🃏 Tarjetas', 5],
    ['preg', '📝 Preguntas', 6]
  ];
  P0.buscar = () => {
    if (!EA.P) return EA.ir('perfiles');
    const tx = EA.ui.busca || '',
      r = B.buscar(tx),
      total = r ? GR.reduce((a, g) => a + r[g[0]].length, 0) : 0;
    const nom = id => (EA.modById[id] ? EA.modById[id].nombre : '');
    const item = x => {
      if (x.tipo === 'lec')
        return (
          '<div class="res"><div><b>' +
          esc(x.tit) +
          '</b><div class="hint">' +
          esc(x.txt) +
          '</div></div><button class="btn sm" data-bl="' +
          esc(x.id) +
          '">Abrir</button></div>'
        );
      if (x.tipo === 'regla')
        return '<div class="res"><div>' + esc(x.txt) + '<div class="hint small">' + esc(nom(x.id)) + '</div></div></div>';
      if (x.tipo === 'par') return '<div class="res"><div><b>' + esc(x.tit) + '</b><div>' + esc(x.txt) + '</div></div></div>';
      if (x.tipo === 'tarj')
        return (
          '<details class="res2"><summary><b>' +
          esc(x.tit) +
          '</b> <span class="hint small">' +
          esc(nom(x.id)) +
          '</span></summary>' +
          esc(x.txt) +
          '</details>'
        );
      return (
        '<div class="res"><div>' +
        esc(x.txt.length > 170 ? x.txt.slice(0, 169) + '…' : x.txt) +
        '</div><button class="btn ghost sm" data-bq="' +
        esc(x.id) +
        '">Responder</button></div>'
      );
    };
    let h =
      '<div class="row sp" style="margin-top:0"><h2 style="margin:0">🔍 Buscar</h2><button class="btn ghost sm" id="bIni">← Inicio</button></div>' +
      B.tarjeta() +
      '<label class="hint">Examen <select id="exBus">' +
      EA.ids
        .map(id => '<option value="' + id + '"' + (id === EA.exId ? ' selected' : '') + '>' + esc(EA.EX[id].D.examen.nombre) + '</option>')
        .join('') +
      '</select></label>';
    if (r)
      h += total
        ? GR.filter(g => r[g[0]].length)
            .map(g => {
              const l = r[g[0]];
              return (
                '<div class="card"><h3>' +
                g[1] +
                ' (' +
                l.length +
                ')</h3>' +
                l.slice(0, g[2]).map(item).join('') +
                (l.length > g[2] ? '<div class="row"><button class="btn ghost sm" data-bm="' + g[0] + '">Ver más</button></div>' : '') +
                '</div>'
              );
            })
            .join('')
        : '<div class="card"><p>No encontré «' +
          esc(tx) +
          '» en este examen.</p><p class="hint">Prueba con una sola palabra, con el nombre en inglés o en otro examen.</p></div>';
    main().innerHTML = h;
    EA.$('#qBus').value = tx;
    const ligar = c => {
      EA.$$('[data-bl]', c).forEach(
        b =>
          (b.onclick = () => {
            SND.tap();
            EA.Lesson.abrir(b.dataset.bl);
          })
      );
      EA.$$('[data-bq]', c).forEach(
        b =>
          (b.onclick = () => {
            SND.tap();
            const v = () => EA.ir('buscar');
            EA.Quiz.iniciar({ titulo: 'Buscada', items: [EA.Q[b.dataset.bq]], modo: 'practica', tipo: 'repaso', salir: v, alTerminar: v });
          })
      );
    };
    ligar(main());
    EA.$('#fBus').onsubmit = e => {
      e.preventDefault();
      B.abrir(EA.$('#qBus').value.trim());
    };
    EA.$('#exBus').onchange = e => B.abrir(EA.$('#qBus').value.trim(), e.target.value);
    EA.$('#bIni').onclick = () => EA.ir('inicio');
    EA.$$('[data-bm]').forEach(
      b =>
        (b.onclick = () => {
          // de 20 en 20
          const g = GR.find(x => x[0] === b.dataset.bm),
            l = r[g[0]],
            fila = b.parentNode,
            n = +(b.dataset.n || g[2]),
            caja = document.createElement('div');
          caja.innerHTML = l
            .slice(n, n + 20)
            .map(item)
            .join('');
          fila.before(caja);
          ligar(caja);
          if (n + 20 >= l.length) fila.remove();
          else b.dataset.n = n + 20;
        })
    );
  };

  // ---------- 3. Resumen de la semana ----------
  // P.semana = { lunes, desde, ex: { <ID>: foto } }: foto de cómo ibas al empezar la semana. El resumen compara esa foto con hoy.
  const S = (EA.Semana = {});
  S.foto = id =>
    EA.conExamen(id, () => {
      const P = EA.P,
        sd = EA.statsDominios(),
        dom = {};
      Object.keys(sd).forEach(d => {
        if (sd[d].vistos) dom[d] = [sd[d].ok, sd[d].vistos];
      });
      return { resp: P.total.resp, ok: P.total.ok, temas: EA.dominados(), err: Object.assign({}, P.errores), dom };
    });
  // Toma la foto la primera vez que se entra en la semana
  S.tomar = () => {
    const P = EA.P,
      l = EA.lunesDe(EA.hoy());
    if (P.semana && P.semana.lunes === l) return;
    const ex = {};
    EA.ids.forEach(id => {
      const f = S.foto(id);
      if (f.resp || f.temas) ex[id] = f;
    });
    P.semana = { lunes: l, desde: EA.hoy(), ex };
    EA.guardar();
  };
  S.calc = id => {
    const w = EA.P.semana;
    if (!w) return null;
    const a = w.ex[id] || { resp: 0, ok: 0, temas: 0, err: {}, dom: {} },
      b = S.foto(id),
      resp = b.resp - a.resp,
      ok = b.ok - a.ok;
    const doms = EA.conExamen(id, () =>
      Object.keys(b.dom).map(d => {
        const p = EA.pct(b.dom[d][0], b.dom[d][1]),
          x = a.dom[d];
        return { nombre: EA.dom[d] ? EA.dom[d].nombre : d, p, vistos: b.dom[d][1], antes: x && x[1] >= 3 ? EA.pct(x[0], x[1]) : null }; // con menos de 3 respuestas no se compara
      })
    );
    const err = ['lectura', 'concepto', 'par'].map(k => ({ k, n: (b.err[k] || 0) - (a.err[k] || 0) })).sort((x, y) => y.n - x.n)[0];
    const flojo = doms.filter(d => d.vistos >= 3).sort((x, y) => x.p - y.p)[0] || null;
    return {
      desde: w.desde,
      resp,
      pct: EA.pct(ok, resp),
      temas: b.temas - a.temas,
      sube: doms.filter(d => d.antes !== null && d.p > d.antes).sort((x, y) => y.p - y.antes - (x.p - x.antes)),
      baja: doms.filter(d => d.antes !== null && d.p < d.antes).sort((x, y) => x.p - x.antes - (y.p - y.antes)),
      err: err.n > 0 ? err : null,
      flojo
    };
  };
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const CONSEJO = {
    lectura: 'no ver la condición. Antes de elegir, subraya lo que pide: menor costo, menor esfuerzo, sin código.',
    concepto: 'no conocer el tema. Vuelve a la lección antes de hacer más preguntas.',
    par: 'confundir dos servicios. Practica en ⚖️ ¿Cuál es cuál?'
  };
  S.html = id => {
    const c = S.calc(id);
    if (!c) return '';
    const cod = esc(EA.EX[id].D.examen.codigo),
      lista = (l, s) =>
        l
          .slice(0, 2)
          .map(d => '<b>' + esc(d.nombre) + '</b> (' + d.antes + ' % ' + s + ' ' + d.p + ' %)')
          .join(' y ');
    let h =
      '<div class="card" id="semana"><h3>📅 Tu semana en ' +
      cod +
      '</h3><div class="hint">Desde el ' +
      DIA[EA.diaSemana(c.desde)] +
      ' hasta hoy.</div>';
    if (!c.resp) return h + '<p>Aún no respondes preguntas esta semana.</p></div>';
    h +=
      '<p>Respondiste <b>' +
      pl(c.resp, 'pregunta', 'preguntas') +
      '</b>, con <b>' +
      c.pct +
      ' %</b> de aciertos' +
      (c.temas > 0 ? ', y conquistaste <b>' + pl(c.temas, 'tema', 'temas') + '</b>' : '') +
      '.</p><ul class="cual">';
    if (c.sube.length) h += '<li>📈 Mejoraste en ' + lista(c.sube, '→') + '.</li>';
    if (c.baja.length) h += '<li>📉 Bajaste en ' + lista(c.baja, '→') + '.</li>';
    if (c.err) h += '<li>🔎 Tu error más repetido fue ' + CONSEJO[c.err.k] + '</li>';
    if (c.flojo)
      h +=
        '<li>🎯 ' +
        (c.flojo.p < 100
          ? 'La próxima semana ataca <b>' + esc(c.flojo.nombre) + '</b>: vas en ' + c.flojo.p + ' %.'
          : 'Vas al 100 % en lo que has visto: sigue con lecciones nuevas.') +
        '</li>';
    return h + '</ul></div>';
  };
})();
