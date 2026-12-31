/* EstudioAWS - Parte 2: simulacros por escalones, y sesiones de repaso */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc;

  // Escalones por examen: n preguntas, min minutos, meta de aprobacion. El examen real dura 90 min (CLF) o 130 min (SAA):
  // completo y medicion en frio duran lo mismo que el real; el medio, la mitad; por dominio, 20 min (CLF) / 30 min (SAA).
  const CFGS = {
    CLF: {
      dom: { n: 15, min: 20, meta: 70, nombre: 'Por dominio' },
      medio: { n: 33, min: 45, meta: 75, nombre: 'Simulacro medio' },
      completo: { n: 65, min: 90, meta: 80, nombre: 'Simulacro completo' },
      frio: { n: 65, min: 90, meta: 80, nombre: 'Medición en frío' }
    },
    SAA: {
      dom: { n: 15, min: 30, meta: 70, nombre: 'Por dominio' },
      medio: { n: 33, min: 65, meta: 75, nombre: 'Simulacro medio' },
      completo: { n: 65, min: 130, meta: 80, nombre: 'Simulacro completo' },
      frio: { n: 65, min: 130, meta: 80, nombre: 'Medición en frío' }
    }
  };
  // examen sin tabla propia: se deduce de los minutos y preguntas del examen
  const cfgDe = () => {
    if (CFGS[EA.exId]) return CFGS[EA.exId];
    const e = EA.D.examen,
      n = e.preguntas || 65,
      m = e.minutos || 90;
    return {
      dom: { n: 15, min: Math.round((m * 15) / n), meta: 70, nombre: 'Por dominio' },
      medio: { n: Math.round(n / 2), min: Math.round(m / 2), meta: 75, nombre: 'Simulacro medio' },
      completo: { n, min: m, meta: 80, nombre: 'Simulacro completo' },
      frio: { n, min: m, meta: 80, nombre: 'Medición en frío' }
    };
  };
  const MIN_DOM = 5; // menos de 5 preguntas en un dominio: no se arma su simulacro
  const Sim = (EA.Sim = {});
  Object.defineProperty(Sim, 'CFG', { get: cfgDe });

  // ---------- bancos ----------
  Sim.pool = () => EA.todasQ.filter(q => !q.fuera);
  Sim.poolDom = d => Sim.pool().filter(q => q.dominio === d);
  // Medicion en frio: SOLO el banco reservado (EA.medQ, uso 'medicion'), y solo las que nunca se han respondido.
  // Esas preguntas no estan en Sim.pool(), asi que no salen en ningun otro simulacro.
  Sim.reservadas = () => EA.medQ;
  Sim.nuevas = () => EA.medQ.filter(q => !EA.SRS.vista(q.id));
  const vistas = q => (EA.P.items[q.id] ? EA.P.items[q.id].vistas : 0);
  // menos vistas primero; al azar entre iguales
  const ordenar = arr =>
    EA.barajar(arr)
      .map(q => ({ q, v: vistas(q) }))
      .sort((a, b) => a.v - b.v)
      .map(x => x.q);

  function armarPonderado(n, base) {
    const doms = EA.D.examen.dominios,
      porD = {};
    doms.forEach(d => {
      porD[d.id] = ordenar(base.filter(q => q.dominio === d.id));
    });
    const tgt = doms.map(d => ({ id: d.id, f: (n * d.peso) / 100 }));
    tgt.forEach(x => {
      x.n = Math.floor(x.f);
    });
    let falta = n - tgt.reduce((a, x) => a + x.n, 0);
    tgt
      .slice()
      .sort((a, b) => b.f - b.n - (a.f - a.n))
      .slice(0, falta)
      .forEach(x => {
        x.n++;
      });
    const sel = [];
    tgt.forEach(x => {
      sel.push(...porD[x.id].splice(0, x.n));
    });
    let need = n - sel.length;
    while (need > 0) {
      const d = Object.keys(porD).sort((a, b) => porD[b].length - porD[a].length)[0];
      if (!d || !porD[d].length) break;
      sel.push(porD[d].shift());
      need--;
    }
    return sel;
  }

  // ---------- estado de escalones ----------
  Sim.dominiosActivos = () => Object.keys(EA.dom).filter(d => Sim.poolDom(d).length >= MIN_DOM);
  Sim.reg = key => {
    const S = EA.P.sim;
    return S[key] || { mejor: 0, aprobado: false, intentos: 0 };
  };
  Sim.domCompleto = () => {
    const a = Sim.dominiosActivos();
    return a.length > 0 && a.every(d => Sim.reg('dom:' + d).aprobado);
  };
  Sim.etapas = () => {
    const dom = Sim.domCompleto(),
      medio = Sim.reg('medio').aprobado,
      comp = Sim.reg('completo').aprobado,
      frio = Sim.reg('frio').aprobado;
    return {
      dom: { abierto: true, ok: dom },
      medio: { abierto: dom, ok: medio },
      completo: { abierto: medio, ok: comp },
      frio: { abierto: comp, ok: frio }
    };
  };
  Sim.listo = () => {
    const f = Sim.reg('frio');
    return f.aprobado && f.mejor >= 80;
  };

  // ---------- armar y lanzar ----------
  Sim.armar = (id, dom) => {
    const c = cfgDe()[id];
    if (id === 'dom') {
      const p = Sim.poolDom(dom);
      return ordenar(p).slice(0, Math.min(c.n, p.length));
    }
    if (id === 'frio') return armarPonderado(c.n, Sim.nuevas());
    return armarPonderado(Math.min(c.n, Sim.pool().length), Sim.pool());
  };
  Sim.iniciar = (id, dom) => {
    const c = cfgDe()[id],
      P = EA.P;
    if (!P.sim._premio) P.sim._premio = {};
    const items = Sim.armar(id, dom);
    if (id === 'frio' && items.length < c.n) {
      EA.toast('Faltan ' + (c.n - items.length) + ' preguntas nuevas');
      return;
    }
    if (items.length < MIN_DOM) {
      EA.toast('No hay suficientes preguntas');
      return;
    }
    const minutos = Math.max(1, Math.ceil((c.min * items.length) / c.n));
    const nombre = c.nombre + (dom ? ' · ' + EA.dom[dom].nombre : '');
    const volver = () => {
      EA.ui.tab = 'sim';
      EA.ir('examen');
    };
    EA.Quiz.iniciar({
      titulo: nombre,
      items: EA.SRS.intercalar(items),
      modo: 'examen',
      minutos,
      nota: true,
      tipo: 'sim',
      salir: volver,
      alTerminar: res => fin(id, dom, c, nombre, res, volver)
    });
  };
  function fin(id, dom, c, nombre, res, volver) {
    const P = EA.P,
      hoy = EA.hoy();
    const aprobado = res.pct >= c.meta;
    const key = id === 'dom' ? 'dom:' + dom : id;
    const s = P.sim[key] || (P.sim[key] = { mejor: 0, aprobado: false, intentos: 0 });
    s.intentos++;
    s.mejor = Math.max(s.mejor, res.pct);
    s.fecha = hoy;
    if (aprobado) s.aprobado = true;
    P.simHist.unshift({ fecha: hoy, id: key, nombre, pct: res.pct, ok: res.ok, total: res.total, aprobado, seg: res.seg });
    P.simHist = P.simHist.slice(0, 30);
    let extra = '';
    if (aprobado) {
      EA.dar('primer-simulacro');
      const etapaOk = id === 'dom' ? Sim.domCompleto() : true;
      if (etapaOk && !P.sim._premio[id]) {
        P.sim._premio[id] = true;
        setTimeout(() => {
          EA.confetti(200);
          EA.xp(100);
        }, 500);
        extra += '<div class="key">🏆 Escalón aprobado: +100 XP</div>';
      } else if (id === 'dom' && !etapaOk) {
        const faltan = Sim.dominiosActivos()
          .filter(d => !Sim.reg('dom:' + d).aprobado)
          .map(d => EA.dom[d].nombre);
        extra += '<div class="key">Dominio aprobado. Para cerrar este escalón te faltan: ' + esc(faltan.join(', ')) + '.</div>';
      }
      if (id === 'frio' && res.pct >= 80) {
        EA.dar('listo');
        extra += '<div class="key">🎓 <b>Listo para agendar</b> el examen real.</div>';
      }
    }
    EA.guardar();
    EA.Quiz.pantallaExamen(res, { titulo: nombre, meta: c.meta, aprobado, extra, volver });
  }

  // ---------- HTML de la pestana Simulacros ----------
  Sim.html = () => {
    const P = EA.P;
    if (!P.sim._premio) P.sim._premio = {};
    const dom = EA.dominados(),
      umbral = EA.umbralSim(),
      disp = EA.disponibles.length;
    if (!EA.simDesbloqueado()) {
      return (
        '<div class="card"><h2>Parte 2 — Simulacros 🔒</h2><p>Se desbloquea al conquistar suficientes temas del recorrido. Ya llevas <b>' +
        dom +
        '</b> temas conquistados: sigue avanzando y los simulacros se abrirán solos.</p>' +
        '<p class="hint">Se abren al conquistar el 70 % de los temas. Mientras, tu rutina es el repaso de hoy y una lección al día.</p>' +
        '<p class="hint">Domina un módulo con su mini examen (80 %). También puedes saltar con «examen directo» si ya lo sabes.</p></div>'
      );
    }
    const E = Sim.etapas();
    const c = cfgDe();
    const est = (k, titulo, desc, cuerpo) => {
      const e = E[k],
        r = Sim.reg(k);
      return (
        '<div class="card stage' +
        (e.abierto ? '' : ' lock') +
        '"><div><h3>' +
        (e.ok ? '✅ ' : e.abierto ? '' : '🔒 ') +
        titulo +
        '</h3><div class="hint">' +
        desc +
        '</div>' +
        (k !== 'dom' && r.intentos ? '<div class="hint">Mejor: <b>' + r.mejor + ' %</b> · intentos: ' + r.intentos + '</div>' : '') +
        (e.abierto ? '' : '<div class="hint">Se abre al aprobar el escalón anterior.</div>') +
        '</div><div>' +
        cuerpo +
        '</div></div>'
      );
    };
    const poolN = Sim.pool().length;
    const desc = k => c[k].n + ' preguntas · ' + c[k].min + ' min · meta ' + c[k].meta + ' %';
    const doms = Sim.dominiosActivos();
    let html =
      '<h2>Parte 2 — Simulacros</h2><p class="hint">' +
      (EA.esRuta() ? 'Tres escalones: dominio → medio → completo.' : 'Cuatro escalones: dominio → medio → completo → medición en frío.') +
      ' Cada uno se abre al aprobar el anterior. Con cronómetro y sin explicaciones hasta el final; si sales a mitad, ese intento no se guarda.</p>';
    html += est(
      'dom',
      '1. Por dominio',
      c.dom.n + ' preguntas · ' + c.dom.min + ' min · meta ' + c.dom.meta + ' % en cada dominio',
      '<div class="pills">' +
        doms
          .map(d => {
            const r = Sim.reg('dom:' + d);
            return (
              '<button class="pill" data-sim="dom" data-dom="' +
              d +
              '">' +
              (r.aprobado ? '✅ ' : '') +
              esc(EA.dom[d].nombre) +
              (r.intentos ? ' · ' + r.mejor + ' %' : '') +
              '</button>'
            );
          })
          .join('') +
        '</div>'
    );
    html += est(
      'medio',
      '2. Simulacro medio',
      desc('medio'),
      E.medio.abierto
        ? '<button class="btn" data-sim="medio">' + (Sim.reg('medio').intentos ? 'Otro intento' : 'Empezar') + '</button>'
        : ''
    );
    html += est(
      'completo',
      '3. Simulacro completo',
      desc('completo') + (poolN < c.completo.n ? ' (hoy hay ' + poolN + ' preguntas: se arma con ' + poolN + ')' : ''),
      E.completo.abierto
        ? '<button class="btn" data-sim="completo">' + (Sim.reg('completo').intentos ? 'Otro intento' : 'Empezar') + '</button>'
        : ''
    );
    const nuevas = Sim.nuevas().length;
    const falta = Math.max(0, c.frio.n - nuevas);
    // en una ruta práctica no hay examen que agendar: termina en el completo
    if (!EA.esRuta())
      html += est(
        'frio',
        '4. Medición en frío',
        c.frio.n +
          ' preguntas nunca vistas (hazla al final: mide lo que de verdad sabes) · ' +
          c.frio.min +
          ' min · meta ' +
          c.frio.meta +
          ' % = «Listo para agendar»' +
          (falta
            ? '<br><b>Faltan ' +
              falta +
              ' preguntas nuevas</b> (hay ' +
              nuevas +
              ' sin ver de ' +
              Sim.reservadas().length +
              ' reservadas). Se agregan al sumar bancos medicion-*.json en contenido/preguntas/' +
              EA.exId +
              '/.'
            : '<br>Banco reservado: ' + nuevas + ' preguntas sin ver (solo se usan aquí).'),
        E.frio.abierto
          ? '<button class="btn" data-sim="frio"' +
              (falta ? ' disabled' : '') +
              '>' +
              (Sim.reg('frio').intentos ? 'Otro intento' : 'Empezar') +
              '</button>'
          : ''
      );
    if (Sim.listo())
      html =
        '<div class="card" style="border-color:var(--ok)"><div class="verdict ok">🎓 Listo para agendar el examen real</div><div class="hint">Medición en frío con ' +
        Sim.reg('frio').mejor +
        ' %.</div></div>' +
        html;
    const fuera = EA.todasQ.filter(q => q.fuera);
    if (fuera.length)
      html +=
        '<div class="card"><h3>Práctica opcional</h3><div class="hint">' +
        fuera.length +
        ' pregunta(s) fuera de alcance de ' +
        esc(EA.D.examen.codigo) +
        ' (no cuentan para nada).</div><div class="row"><button class="btn ghost sm" data-sim="opcional">Practicar</button></div></div>';
    if (P.simHist.length) {
      html +=
        '<div class="card"><h3>Historial</h3><table class="t"><tr><th>Fecha</th><th>Simulacro</th><th>Nota</th></tr>' +
        P.simHist
          .slice(0, 8)
          .map(
            h =>
              '<tr><td>' +
              esc(h.fecha) +
              '</td><td>' +
              esc(h.nombre) +
              '</td><td>' +
              (h.aprobado ? '✅ ' : '') +
              h.pct +
              ' % (' +
              h.ok +
              '/' +
              h.total +
              ')</td></tr>'
          )
          .join('') +
        '</table></div>';
    }
    return html;
  };
  Sim.wire = root => {
    EA.$$('[data-sim]', root).forEach(
      b =>
        (b.onclick = () => {
          const k = b.dataset.sim;
          if (k === 'opcional') {
            const items = EA.SRS.intercalar(EA.todasQ.filter(q => q.fuera));
            return EA.Quiz.iniciar({
              titulo: 'Práctica opcional',
              items,
              modo: 'practica',
              nota: false,
              tipo: 'opcional',
              salir: () => {
                EA.ui.tab = 'sim';
                EA.ir('examen');
              }
            });
          }
          Sim.iniciar(k, b.dataset.dom);
        })
    );
  };

  // ---------- Repaso ----------
  const Repaso = (EA.Repaso = {});
  Repaso.salir = () => EA.ir(EA.ui.desde || 'inicio');
  Repaso.iniciar = (n, examen) => {
    // examen: opcional, desde el inicio (sin examen abierto) para elegir cual repasar
    if (examen) EA.setExamen(examen);
    const due = EA.SRS.vencidos();
    if (!due.length) {
      EA.toast('No tienes repasos pendientes hoy 🎉');
      return;
    }
    const items = EA.SRS.intercalar(due.slice(0, n || 10));
    EA.Quiz.iniciar({
      titulo: 'Repaso de hoy',
      items,
      modo: 'practica',
      tipo: 'repaso',
      salir: Repaso.salir,
      alTerminar: res => {
        EA.marcaDia('repaso');
        EA.Quiz.resumenGenerico(res, { salir: Repaso.salir });
      }
    }); // terminar la tanda marca el repaso del dia en la rutina
  };
  // Examen con el que toca el regreso relampago: el ultimo que se estudio si tiene falladas; si no, el primero que las tenga.
  Repaso.relampagoExamen = () => {
    const P = EA.P;
    if (!P.ultimaVisita || P.relampago === EA.hoy() || EA.diasEntre(P.ultimaVisita, EA.hoy()) < 2) return null;
    const orden = [P.ultimoExamen].concat(EA.ids).filter((x, i, a) => x && EA.EX[x] && a.indexOf(x) === i);
    return orden.find(id => EA.conExamen(id, () => EA.SRS.fallados().length > 0)) || null;
  };
  Repaso.relampagoPendiente = () => !!Repaso.relampagoExamen();
  Repaso.relampago = () => {
    const ex = Repaso.relampagoExamen();
    if (!ex) return;
    EA.setExamen(ex);
    const items = EA.SRS.fallados().slice(0, 3);
    if (!items.length) return;
    EA.P.relampago = EA.hoy();
    EA.guardar();
    EA.Quiz.iniciar({ titulo: 'Regreso relámpago', items, modo: 'practica', tipo: 'relampago', salir: Repaso.salir });
  };
})();
