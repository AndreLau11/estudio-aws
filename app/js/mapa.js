/* EstudioAWS - mapa ilustrado de la ciudad. Cada tema es un edificio y cada zona del examen, una calle.
   Los dibujos estan en mapa-dibujos.js, que se carga antes. */
(function () {
  'use strict';
  const EA = window.EA,
    esc = EA.esc;
  const M = EA.Mapa;
  const { EDIF, GENERICO, FAROL, AMBIENTE, svg } = M.dib;

  // ---------- el mapa ----------
  // zonaDe(id) = dominio del tema; al tocar un edificio se llama abrir(id)
  M.html = (est, visibles, zonaDe) => {
    const amb = AMBIENTE[EA.exId] || AMBIENTE.CLF,
      adornos = [FAROL, amb.adorno],
      P0 = EA.P,
      bien = s => (EA.VozTexto && !EA.Ingles.activo ? EA.VozTexto.tildes(s) : s).replace(/\bCache\b/g, 'Caché');
    const temas = EA.D.modulos.filter(m => m.tiene_leccion),
      total = temas.length,
      gan = temas.filter(m => est[m.id] === 'dom').length;
    const actual = temas.find(m => est[m.id] === 'curso' || est[m.id] === 'disp');
    const edificio = m => {
      const e = est[m.id],
        es = actual && actual.id === m.id,
        nom = bien(m.nombre.split(':')[0]),
        dib = svg((EDIF[m.id] || GENERICO)());
      if (oculto(m))
        return (
          '<div class="ed oculto" role="img" aria-label="Edificio por descubrir"><span class="ed-d">' +
          dib +
          '</span><span class="ed-n">?</span></div>'
        );
      const txt = e === 'dom' ? 'ganado, luces encendidas' : es ? 'vas aquí' : e === 'bloq' ? 'todavía apagado' : 'en curso';
      return (
        '<button type="button" class="ed ' +
        (e === 'dom' ? 'on' : es ? 'aqui' : e === 'bloq' ? 'off' : 'aqui') +
        '" data-m="' +
        m.id +
        '" aria-label="' +
        esc(nom + ', ' + m.imagen + ': ' + txt) +
        '"' +
        (es ? ' id="edActual" aria-current="step"' : '') +
        '>' +
        (es ? '<span class="ed-yo" aria-hidden="true"><i>Vas aquí</i>' + esc(P0.emoji) + '</span>' : '') +
        '<span class="ed-d">' +
        dib +
        '</span><span class="ed-n">' +
        esc(nom) +
        '</span></button>'
      );
    };
    const oculto = m => est[m.id] === 'bloq' && !visibles.includes(m.id);
    let k = 0;
    const calles = (EA.D.examen.dominios || [])
      .map(d => {
        const ms = temas.filter(m => zonaDe(m.id) === d.id);
        if (!ms.length) return '';
        const nd = ms.filter(m => est[m.id] === 'dom').length,
          lejos = ms.filter(oculto),
          mini = lejos.length > 2,
          cerca = mini ? ms.filter(m => !oculto(m)) : ms,
          huecos = (3 - (cerca.length % 3)) % 3;
        const relleno = Array.from(
          { length: huecos },
          () =>
            '<div class="ed adorno" aria-hidden="true"><span class="ed-d">' +
            svg(adornos[k++ % 2]()) +
            '</span><span class="ed-n"></span></div>'
        ).join('');
        return (
          '<section class="calle' +
          (nd === ms.length ? ' lista' : '') +
          '" aria-label="' +
          esc(bien(d.nombre)) +
          ', ' +
          nd +
          ' de ' +
          ms.length +
          ' ganados"><header><h3>' +
          esc(bien(d.nombre)) +
          '</h3><span>' +
          (nd === ms.length ? '🏆 ' : '') +
          nd +
          ' de ' +
          ms.length +
          ' · vale ' +
          d.peso +
          ' %</span></header>' +
          (cerca.length ? '<div class="fila">' + cerca.map(edificio).join('') + relleno + '</div>' : '') +
          (mini
            ? '<div class="fila mini">' + lejos.map(edificio).join('') + '</div><p class="mapa-mas">' + lejos.length + ' por descubrir</p>'
            : '') +
          '</section>'
        );
      })
      .join('');
    return (
      '<div class="mapa ' +
      amb.clase +
      '"><div class="mapa-top"><div class="mapa-astro" aria-hidden="true">' +
      svg(amb.astro()) +
      '</div><h2>' +
      esc(amb.titulo) +
      '</h2><p>' +
      esc(amb.lema) +
      '</p>' +
      '<div class="mapa-bar" role="img" aria-label="' +
      gan +
      ' de ' +
      total +
      ' edificios encendidos"><i style="width:' +
      Math.round((gan * 100) / total) +
      '%"></i></div><b class="mapa-n">💡 ' +
      gan +
      ' de ' +
      total +
      ' edificios encendidos</b>' +
      '<div class="mapa-b">' +
      (actual ? '<button type="button" class="btn sm" id="mapaIr">📍 Llévame a donde voy</button>' : '') +
      '<button type="button" class="btn ghost sm" id="bVolverMapa">← Volver</button></div>' +
      '<div class="mapa-ley"><span><i class="ly on"></i>Ganado</span><span><i class="ly aqui"></i>Vas aquí</span><span><i class="ly off"></i>Te falta</span></div></div>' +
      '<div class="barrios calles">' +
      calles +
      '</div></div>'
    );
  };
  M.wire = (body, abrir, volver) => {
    EA.$$('button[data-m]', body).forEach(b => {
      b.onclick = () => {
        EA.SND.tap();
        abrir(b.dataset.m);
      };
    });
    EA.$('#bVolverMapa', body).onclick = () => {
      EA.SND.tap();
      volver();
    };
    const ir = EA.$('#mapaIr', body);
    if (ir)
      ir.onclick = () => {
        EA.SND.tap();
        const a = EA.$('#edActual', body),
          quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        a.scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' });
        a.focus({ preventScroll: true });
      };
  };
})();
