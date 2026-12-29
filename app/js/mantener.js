/* EstudioAWS - mantenimiento: repaso diario que mezcla las certificaciones que ya se ganaron, aparte de los modulos.
   Su estado va en P.mant = { certs: [ids], dia: { f, n, ok }, v: { <pregunta>: 'AAAA-MM-DD|nivel' } } (cuando vuelve a salir).
   No toca el repaso, los temas ni las estadisticas de ningun examen; solo suma a la racha, los XP y la meta del dia. */
(function () {
  'use strict';
  const EA = window.EA;
  const esc = EA.esc,
    SND = EA.SND;
  const M = (EA.Mant = { TANDA: 10, DIAS: [1, 7, 21, 60, 120] });
  const est = () => EA.P.mant;
  M.certs = () => est().certs.filter(id => EA.EX[id]);
  // Ganada = la marco la persona en Perfil. Solo cambia como se ve el examen; sus temas siguen como estaban
  M.ganada = id => !!EA.P && est().certs.includes(id);
  M.sello = '<span class="sello">🎓 Certificado</span>';
  const examen = id => EA.EX[id].D.examen;
  const corto = id => examen(id).nombre.replace(/^AWS Certified /, '');
  M.hechas = () => (est().dia.f === EA.hoy() ? est().dia.n : 0);

  // ---------- elegir las preguntas ----------
  // Solo las que ya tienen la explicacion facil; si un examen casi no tiene, se usan todas las suyas.
  const facil = q => /🏠|🔑/.test(q.exp);
  function bolsa(id) {
    const todas = EA.EX[id].todasQ.filter(q => q.op && !q.med && !q.fuera),
      f = todas.filter(facil);
    return f.length >= M.TANDA ? f : todas;
  }
  const revuelve = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Mitad (como mucho) de las que ya toca repetir y el resto nuevas, por turnos entre los examenes y sin repetir tecnologia si se puede.
  // Una pregunta compartida por varios examenes sale una sola vez y lleva todos en exs.
  M.elegir = n => {
    const v = est().v,
      hoy = EA.hoy(),
      ids = revuelve(M.certs()),
      de = {},
      bolsas = {};
    ids.forEach(id => {
      bolsas[id] = revuelve(bolsa(id).slice());
      bolsas[id].forEach(q => (de[q.id] || (de[q.id] = [])).push(id));
    });
    const prox = q => (v[q.id] || '').slice(0, 10),
      usadas = new Set(),
      temas = new Set(),
      sale = [];
    const toma = (tope, vale, orden) => {
      const listas = ids.map(id => {
        const l = bolsas[id].filter(vale);
        return orden ? l.sort(orden) : l;
      });
      for (let vacias = 0, i = 0; sale.length < tope && vacias < ids.length; i++) {
        const k = i % ids.length,
          libres = listas[k].filter(q => !usadas.has(q.id)),
          q = libres.find(x => !(x.mods || []).some(m => temas.has(m))) || libres[0];
        if (!q) {
          vacias++;
          continue;
        }
        vacias = 0;
        usadas.add(q.id);
        (q.mods || []).forEach(m => temas.add(m));
        sale.push(Object.assign({}, q, { exs: [ids[k]].concat(de[q.id].filter(x => x !== ids[k])) }));
      }
    };
    const antes = (a, b) => (prox(a) < prox(b) ? -1 : prox(a) > prox(b) ? 1 : 0),
      toca = q => prox(q) && prox(q) <= hoy;
    toma(Math.ceil(n / 2), toca, antes);
    toma(n, q => !prox(q));
    toma(n, toca, antes);
    toma(n, () => true, antes); // ya las vio todas: las que vuelven antes
    return revuelve(sale);
  };
  M.registra = (id, ok, dudo) => {
    const m = est(),
      nivel = +(m.v[id] || '').slice(11) || 0,
      nuevo = !ok ? 0 : dudo ? Math.min(nivel, 1) : Math.min(nivel + 1, M.DIAS.length - 1);
    m.v[id] = EA.sumaDias(EA.hoy(), M.DIAS[nuevo]) + '|' + nuevo;
    if (m.dia.f !== EA.hoy()) m.dia = { f: EA.hoy(), n: 0, ok: 0 };
    m.dia.n++;
    if (ok) m.dia.ok++;
  };

  // ---------- despues de responder: de que examen es y que tecnologia ----------
  const tema = m => {
    const id = EA.ids.find(x => EA.EX[x].modById[m]);
    return id ? EA.EX[id].modById[m].nombre : '';
  };
  M.temas = q => (q.mods || []).map(tema).filter(Boolean);
  // Servicios que nombra la respuesta correcta ("AWS X-Ray"); si es una configuracion o un concepto no hay, y queda el tema
  const SERV = /\b(?:AWS|Amazon) (?!AWS\b|Amazon\b)[A-Z][\w-]*(?: (?:(?:for |and )?(?!AWS\b|Amazon\b)[A-Z][\w-]*|53\b))*/g;
  const NO_SERV =
    /^\w+ (Cloud|Regions?|Accounts?|Console|Management Console|Partner|Marketplace Partner|Services?|Web Services|APIs?|SDKs?|Availability)\b/;
  M.servicios = q => {
    const r = new Set();
    q.cor.forEach(k => (String(q.op[k]).match(SERV) || []).filter(x => !NO_SERV.test(x)).forEach(x => r.add(x)));
    return [...r].slice(0, 3);
  };
  M.origen = q => {
    const s = M.servicios(q),
      t = M.temas(q);
    return (
      '<div class="origen"><div><span>🎓 Examen</span>' +
      q.exs.map(id => '<b>' + esc(corto(id)) + '</b> <small>' + esc(examen(id).codigo) + '</small>').join('<br>') +
      '</div>' +
      (s.length ? '<div><span>🧩 Tecnología</span>' + s.map(x => '<b>' + esc(x) + '</b>').join('<br>') + '</div>' : '') +
      (t.length
        ? '<div><span>' + (s.length ? '📚 Tema' : '🧩 Tecnología') + '</span>' + t.map(x => '<b>' + esc(x) + '</b>').join('<br>') + '</div>'
        : '') +
      '</div>'
    );
  };

  // ---------- la sesion ----------
  M.iniciar = n => {
    const prev = EA.exId,
      certs = M.certs();
    if (!certs.length) return;
    const sale = () => {
      EA.setExamen(prev);
      EA.ir('inicio');
    };
    const abre = () => {
      EA.Quiz.iniciar({
        titulo: 'Mantenimiento',
        modo: 'practica',
        tipo: 'repaso',
        items: M.elegir(n || M.TANDA),
        aparte: true, // no muestra el tema antes de responder ni toca el avance del examen
        antes: q => EA.setExamen(q.exs[0]),
        registra: M.registra,
        origen: M.origen,
        salir: sale,
        alTerminar: res => {
          EA.setExamen(prev);
          fin(res, sale);
        }
      });
    };
    // cada examen se baja una sola vez, uno tras otro
    certs.reduceRight((sigue, id) => () => EA.conDatos(id, sigue), abre)();
  };
  function fin(res, sale) {
    const mal = res.det.filter(d => !d.ok),
      flojos = [...new Set(mal.flatMap(d => M.temas(d)))];
    EA.main().innerHTML =
      '<div class="card"><div class="verdict">Mantenimiento de hoy: ' +
      res.ok +
      '/' +
      res.total +
      '</div>' +
      (mal.length
        ? '<p>Las que fallaste vuelven mañana.</p>' +
          (flojos.length ? '<p><b>Para refrescar:</b></p><ul>' + flojos.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '')
        : '<p>Todo sigue fresco. Estas vuelven en unos días.</p>') +
      '<div class="row"><button class="btn" id="mantVv">Volver al inicio</button><button class="btn ghost" id="mantOtra">Otras 10</button></div></div>';
    EA.$('#mantVv').onclick = sale;
    EA.$('#mantOtra').onclick = () => M.iniciar();
  }

  // ---------- tarjeta del inicio ----------
  M.inicio = () => {
    const c = M.certs();
    if (!c.length) return '<button class="btn ghost cinco" id="mantCfg">🎓 ¿Ya ganaste una certificación? Mantenla fresca</button>';
    const h = M.hechas(),
      falta = M.TANDA - h;
    return (
      '<div class="card mant"><h3>🎓 Mantenimiento de hoy</h3><div class="medallas">' +
      c.map(id => '<span class="sello">🎓 ' + esc(corto(id)) + '</span>').join('') +
      '</div><p>' +
      (falta > 0
        ? h
          ? 'Llevas ' + h + ' de ' + M.TANDA + ' preguntas.'
          : M.TANDA + ' preguntas mezcladas de lo que ya ganaste.'
        : 'Listo por hoy: ' + est().dia.ok + ' de ' + h + ' bien.') +
      '</p><div class="row"><button class="btn' +
      (falta > 0 ? '' : ' ghost') +
      '" id="mantIr">' +
      (falta <= 0 ? 'Otras 10' : h ? 'Continuar' : 'Empezar') +
      '</button><button class="btn ghost" id="mantCfg">Cambiar</button></div></div>'
    );
  };
  const empezar = () => {
    SND.tap();
    const falta = M.TANDA - M.hechas();
    M.iniciar(falta > 0 ? falta : M.TANDA);
  };
  M.wireInicio = () => {
    if (EA.$('#mantIr')) EA.$('#mantIr').onclick = empezar;
    EA.$('#mantCfg').onclick = () => {
      SND.tap();
      EA.ir('perfil');
      EA.enfocar(EA.$('#mant'));
    };
  };

  // ---------- Perfil: cuales ya se ganaron ----------
  M.perfil = () =>
    '<div class="card" id="mant"><h3>🎓 Certificaciones que ya gané</h3><p class="hint">Márcalas y en el inicio tendrás 10 preguntas al día que las mezclan. No cambia tu avance en los temas.</p><div class="pills toca">' +
    EA.ids
      .map(id => {
        const si = est().certs.includes(id);
        return (
          '<button type="button" class="pill' +
          (si ? ' on' : '') +
          '" data-cert="' +
          id +
          '" aria-pressed="' +
          si +
          '">' +
          esc(corto(id)) +
          '</button>'
        );
      })
      .join('') +
    '</div><div class="row"><button class="btn" id="mantYa"' +
    (M.certs().length ? '' : ' hidden') +
    '>Empezar</button></div></div>';
  M.wirePerfil = () => {
    EA.$$('[data-cert]').forEach(
      b =>
        (b.onclick = () => {
          SND.tap();
          const m = est(),
            id = b.dataset.cert,
            si = !m.certs.includes(id);
          m.certs = si ? m.certs.concat(id) : m.certs.filter(x => x !== id);
          EA.guardar();
          b.classList.toggle('on', si);
          b.setAttribute('aria-pressed', si);
          EA.$('#mantYa').hidden = !M.certs().length;
        })
    );
    EA.$('#mantYa').onclick = empezar;
  };
})();
