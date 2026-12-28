/* EstudioAWS - version en ingles. El español es el idioma de fabrica y esta capa no hace nada mientras este elegido.
   Al elegir English se cargan data/en/base.js (menus, nombres y glosario) y, de cada examen ya traducido, data/en/<examen>.js
   en lugar de data/<examen>.js. Los menus se traducen al pintarse: el codigo de las pantallas sigue escrito en español.
   Las traducciones viven en contenido/en/ y las arma tools/ingles.mjs. */
(function () {
  'use strict';
  const EA = window.EA;
  const I = (EA.Ingles = { activo: false });
  const base = { ex: null, ix: null, glo: null };

  // ---------- traducir un texto de menu ----------
  // Claves: "#" es un numero y "{}" cualquier texto; en ingles van en el mismo orden. Lo que no esta en la lista se queda igual.
  const NUM = /\d+(?:[.,]\d+)*/g;
  const HUECO = /\{\}|#(?![a-z])/g;
  const escRe = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let fijos, patrones, memo;
  function preparar(pares) {
    fijos = new Map();
    patrones = [];
    memo = new Map();
    // el texto puede llegar con su emoji o ya sin el (js/iconos.js lo cambia por un dibujo): valen las dos formas
    const EMO = /^\p{Extended_Pictographic}\uFE0F? +/u,
      ya = new Set(pares.map(p => p[0]));
    const sin = pares.filter(([es]) => EMO.test(es) && !ya.has(es.replace(EMO, ''))).map(p => p.map(x => x.replace(EMO, '')));
    pares.concat(sin).forEach(([es, en]) => {
      if (!es.includes('{}')) return fijos.set(es, en);
      const trozos = es.split(/(\{\}|#(?![a-z]))/);
      const letras = trozos.filter(x => x !== '{}' && x !== '#');
      patrones.push({
        re: new RegExp('^' + trozos.map(x => (x === '{}' ? '(.*?)' : x === '#' ? '(\\d+(?:[.,]\\d+)*)' : escRe(x))).join('') + '$'),
        en,
        clave: letras.reduce((a, b) => (b.length > a.length ? b : a), ''),
        peso: letras.join('').replace(/[^a-záéíóúñü]/gi, '').length,
        propio: /[(,~+/]|\p{Extended_Pictographic}/u.test(letras.join('')) // lleva un signo que lo distingue
      });
    });
    patrones.sort((a, b) => b.peso - a.peso);
  }
  const rellena = (en, vals) => {
    let i = 0;
    return en.replace(HUECO, () => vals[i++]);
  };
  function buscar(s) {
    if (fijos.has(s)) return fijos.get(s);
    const f = fijos.get(s.replace(NUM, '#'));
    if (f !== undefined) return rellena(f, s.match(NUM) || []);
    for (const p of patrones) {
      if (!s.includes(p.clave)) continue;
      const m = p.re.exec(s);
      if (!m) continue;
      const v = m.slice(1),
        t = v.map(x => I.tr(x));
      // un patron con muy pocas letras ("{} y {}") solo vale si tambien se entiende lo que lleva dentro
      if (p.peso < 6 && !p.propio && v.some((x, i) => /[a-záéíóúñ]/i.test(x) && t[i] === x)) continue;
      return rellena(p.en, t);
    }
    if (s.includes(' · '))
      return s
        .split(' · ')
        .map(x => I.tr(x))
        .join(' · ');
    // emoji, viñeta o signo delante: se traduce lo que sigue
    const ini = /^[^\p{L}\d¿¡(«"#]+/u.exec(s);
    if (ini) return ini[0] + I.tr(s.slice(ini[0].length));
    return s;
  }
  I.tr = txt => {
    const s = String(txt == null ? '' : txt);
    if (!fijos || !/[a-záéíóúñ]/i.test(s)) return s;
    if (memo.has(s)) return memo.get(s);
    const medio = s.trim(),
      i = s.indexOf(medio);
    const r = s.slice(0, i) + buscar(medio.replace(/\s+/g, ' ')) + s.slice(i + medio.length);
    if (memo.size > 5000) memo.clear();
    memo.set(s, r);
    return r;
  };
  // Textos que no pasan por la pantalla (mensaje para la IA, voz): linea por linea
  EA.tx = s => (I.activo ? String(s).split('\n').map(I.tr).join('\n') : s);

  // ---------- traducir lo que se pinta ----------
  const ATRIB = ['title', 'aria-label', 'placeholder'];
  const NO = 'script,style,textarea,code,pre,.noen';
  function texto(n) {
    const p = n.parentElement;
    if (!p || p.closest(NO)) return;
    const r = I.tr(n.nodeValue);
    if (r !== n.nodeValue) n.nodeValue = r;
  }
  function atributos(e) {
    if (e.closest('.noen')) return;
    ATRIB.forEach(a => {
      const v = e.getAttribute(a);
      if (!v) return;
      const r = I.tr(v);
      if (r !== v) e.setAttribute(a, r);
    });
  }
  function recorre(n) {
    if (n.nodeType === 3) return texto(n);
    if (n.nodeType !== 1) return;
    atributos(n);
    n.childNodes.forEach(recorre);
  }
  const obs = new MutationObserver(ms => {
    try {
      ms.forEach(m => {
        if (m.type === 'attributes') atributos(m.target);
        else if (m.type === 'characterData') texto(m.target);
        else m.addedNodes.forEach(recorre);
      });
    } catch (e) {
      /* la traduccion nunca debe romper la app */
    }
    obs.takeRecords();
  });

  // ---------- encender y apagar ----------
  const html = []; // textos de index.html, para poder volver al español
  function guardarHtml() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode;
      if (n.nodeType === 3) {
        if (n.parentElement && !n.parentElement.closest('#app,script') && n.nodeValue.trim()) html.push([n, null, n.nodeValue]);
      } else if (!n.closest('#app'))
        ATRIB.forEach(a => {
          if (n.hasAttribute(a)) html.push([n, a, n.getAttribute(a)]);
        });
    }
  }
  const nombre = id => (window.DATA_EN.nombres[id] || [])[0];
  const dominios = ds =>
    ds.forEach(d => {
      d.nombre = nombre(d.id) || d.nombre;
    });
  // Nombres de temas y dominios en ingles, tambien en los examenes que aun no se traducen
  const temas = (id, ms) => {
    const tit = window.DATA_EN.titulos[id] || {};
    ms.forEach(m => {
      const N = window.DATA_EN.nombres[m.id];
      if (!N) return;
      m.nombre = N[0];
      m.imagen = N[1];
      m.titulo = tit[m.id] || N[0];
    });
  };
  I.listo = id => !!(I.activo && window.DATA_EN && window.DATA_EN.listos.includes(id));
  I.archivos = lista => lista.map(f => (I.activo && window.DATA_EN.archivos.includes(f) ? 'en/' + f : f));
  I.examen = (id, D) => {
    if (I.activo && D && D.modulos) {
      dominios(D.examen.dominios);
      temas(id, D.modulos);
    }
    return D;
  };
  const copia = x => JSON.parse(JSON.stringify(x));
  function encender() {
    const E = window.DATA_EN,
      G = window.DATA_GLOSARIO || {};
    preparar(E.menus);
    I.activo = true;
    if (!base.ex) {
      base.ex = window.DATA_EXAMENES;
      base.ix = window.DATA_INDICE;
      base.glo = copia(G);
      guardarHtml();
    }
    Object.keys(E.glosario).forEach(k => {
      if (!G[k]) return;
      G[k].que = E.glosario[k];
      G[k].nombre = G[k].nombre.replace(/^(?:Base de|Sistema|Tecnologías|Inteligencia)[^(]*\((.+)\)$/, '$1');
    });
    window.DATA_EXAMENES = copia(base.ex);
    window.DATA_INDICE = copia(base.ix);
    window.DATA_EXAMENES.examenes.forEach(e => dominios(e.dominios));
    Object.keys(window.DATA_INDICE.ex).forEach(id => temas(id, window.DATA_INDICE.ex[id].modulos));
    document.documentElement.lang = 'en';
    recorre(document.body);
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIB });
  }
  function apagar() {
    obs.disconnect();
    I.activo = false;
    html.forEach(([n, a, v]) => {
      if (a) n.setAttribute(a, v);
      else n.nodeValue = v;
    });
    Object.keys(base.glo).forEach(k => {
      Object.assign(window.DATA_GLOSARIO[k], base.glo[k]);
    });
    window.DATA_EXAMENES = base.ex;
    window.DATA_INDICE = base.ix;
    document.documentElement.lang = 'es';
  }
  // Deja puesto el idioma guardado. Promesa: true si quedo como se pidio (sin red, la app abre en español).
  I.preparar = () => {
    if (EA.aj.lengua !== 'en' || I.activo) return Promise.resolve(true);
    return EA.cargarScript('en/base.js').then(
      () => {
        encender();
        return true;
      },
      () => false
    );
  };
  // Cambia el idioma sin recargar: vuelve a armar los datos. El avance no se toca; quien llama repinta la pantalla.
  I.poner = async lengua => {
    if ((lengua === 'en') === I.activo) return true;
    EA.aj.lengua = lengua;
    if (lengua === 'en') {
      if (!(await I.preparar())) {
        EA.aj.lengua = 'es';
        EA.toast('Could not load English. Check your connection and try again.');
        return false;
      }
    } else apagar();
    EA.guardarAjustes();
    const id = EA.exId;
    EA.olvidarDatos();
    EA.cargarDatos();
    EA.setExamen(id);
    return true;
  };

  // ---------- boton de idioma y aviso de examen sin traducir ----------
  I.pastillas = () =>
    '<div class="pills noen" role="group" aria-label="Idioma · Language">' +
    [
      ['es', 'Español'],
      ['en', 'English']
    ]
      .map(([k, n]) => {
        const on = (k === 'en') === I.activo;
        return `<button type="button" class="pill${on ? ' on' : ''}" lang="${k}" aria-pressed="${on}" data-lengua="${k}">${n}</button>`;
      })
      .join('') +
    '</div>';
  I.html = () =>
    '<div class="card noen" id="lengua"><h3>🌐 Idioma · Language</h3><p class="hint">' +
    (I.activo
      ? 'Menus, lessons and explanations. Your progress is the same in both languages.'
      : 'Menús, lecciones y explicaciones. Tu avance es el mismo en los dos idiomas.') +
    '</p>' +
    I.pastillas() +
    '</div>';
  I.wire = repintar =>
    EA.$$('[data-lengua]').forEach(b => {
      b.onclick = async () => {
        EA.SND.tap();
        EA.$$('[data-lengua]').forEach(x => {
          x.disabled = true;
        });
        await I.poner(b.dataset.lengua);
        repintar();
      };
    });
  // mod: en una leccion, avisa solo si ESA leccion sigue en español
  I.aviso = (id, mod) => {
    if (!I.activo) return '';
    const E = window.DATA_EN,
      p = E.parcial[id];
    if (I.listo(id) && (!p || (mod && E.titulos[id][mod]))) return '';
    return (
      '<div class="aviso info noen" id="en-aviso">🌐 ' +
      (mod
        ? 'This lesson is still in Spanish; its English version is coming soon.'
        : p
          ? p[0] === p[1]
            ? 'All lessons are in English. The explanations of some practice questions are still in Spanish.'
            : 'English version in progress: ' + p[0] + ' of ' + p[1] + ' lessons are ready. The rest is still in Spanish.'
          : 'The English version of this exam is coming soon. For now its lessons and explanations are in Spanish.') +
      ' The questions are already in English.</div>'
    );
  };
})();
