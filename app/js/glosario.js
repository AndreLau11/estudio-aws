/* EstudioAWS - glosario: al RENDERIZAR marca cada sigla (subrayado punteado + tooltip "nombre: que es") y la lista
   en el bloque "Glosario" al pie de la pantalla (#glosario-pie, fuera de #app), sin meter texto entre parentesis.
   El contenido no se toca. Datos: window.DATA_GLOSARIO (app/data/glosario.js, generado por tools/build.mjs desde contenido/glosario.json).
   Funciona sobre el DOM ya pintado (MutationObserver en #app): cubre enunciados, opciones, tarjetas, explicaciones, reglas, cheat-sheet,
   en ingles y espanol (boton ES incluido). No toca code/pre/a/svg/inputs ni lo que lleve la clase .noexp; la evaluacion de respuestas
   usa letras/ids (data-k), nunca el texto, asi que no se ve afectada. */
(function () {
  'use strict';
  const EA = window.EA;
  const G = window.DATA_GLOSARIO || {};
  const claves = Object.keys(G);
  const G_API = (EA.Glosario = { n: claves.length, expandidas: 0 });
  if (!claves.length) {
    G_API.iniciar = G_API.expande = () => {};
    return;
  }

  const escRe = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
  // Las mas largas primero ("CI/CD" antes que "CI", "PCI DSS" antes que "PCI")
  const RE = new RegExp(
    '(?<![A-Za-z0-9_.])(' +
      claves
        .sort((a, b) => b.length - a.length)
        .map(escRe)
        .join('|') +
      ')(s)?(?![A-Za-z0-9_])',
    'g'
  );
  const RAPIDO = /[A-Z]{2}|[A-Z][0-9]|[a-z][A-Z]|[A-Z]\/[A-Z]/;
  const SALTAR = 'code,pre,a,textarea,input,select,script,style,svg,.sg,.noexp,[data-noexp]';

  // nombre "central" para detectar que el texto ya trae el nombre completo junto a la sigla
  const nucleo = {};
  const norm = s =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñ ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  claves.forEach(k => {
    let n = G[k].nombre.replace(/\s*\(.*$/, '');
    n = n.replace(/^(Amazon|AWS)\s+/i, '');
    nucleo[k] = norm(n);
  });

  // excepciones por contexto: [regex sobre el texto previo, regex sobre el texto siguiente]
  const EXC = {
    AI: [/SageMaker $/, null],
    RAM: [/(?:\bla|\bde la|memoria|conservando la|con la)\s$/i, null],
    IA: [/[-\w]$/, null]
  };

  function expande(texto) {
    if (!RAPIDO.test(texto)) return null;
    RE.lastIndex = 0;
    let out = '',
      ult = 0,
      n = 0,
      m;
    while ((m = RE.exec(texto))) {
      const sig = m[1],
        i = m.index,
        fin = i + m[0].length;
      const antes = texto.slice(0, i),
        desp = texto.slice(fin);
      // pegada por guion a otra sigla/codigo en mayusculas o digitos: SAA-C03, SSE-KMS, AES-256 -> no se toca
      if (/[A-Z0-9]-$/.test(antes) || /^-[A-Z0-9]/.test(desp)) continue;
      // parte de una URL, ruta o dominio
      const ini = antes.search(/\S*$/),
        pal = texto.slice(ini).match(/^\S*/)[0];
      if (/:\/\/|^\/|^arn:|\.[a-z]{2,}(?:\/|$)/.test(pal) && /[a-z]/.test(pal.replace(sig, ''))) continue;
      const e = EXC[sig];
      if (e && e[0] && e[0].test(antes)) continue;
      // ya trae el nombre completo al lado: "Amazon S3 (Simple Storage Service)" o "Simple Storage Service (S3)"
      const nuc = nucleo[sig];
      if (nuc.length > 3) {
        const a = norm(antes.slice(-(nuc.length + 12))),
          d = norm(desp.slice(0, nuc.length + 12));
        if (a.endsWith(nuc) || d.startsWith(nuc)) continue;
      }
      out += texto.slice(ult, i) + '\u0001' + sig + '\u0003' + m[0] + '\u0002';
      ult = fin;
      n++;
    }
    if (!n) return null;
    return { texto: out + texto.slice(ult), n };
  }
  G_API.expande = expande;

  function procesaTexto(nodo) {
    const p = nodo.parentElement;
    if (!p || p.closest(SALTAR)) return;
    const r = expande(nodo.nodeValue);
    if (!r) return;
    const frag = document.createDocumentFragment();
    // partes: texto normal | \u0001...\u0002 = bloque del glosario
    r.texto.split(/(\u0001[^\u0002]*\u0002)/).forEach(parte => {
      if (!parte) return;
      if (parte.charCodeAt(0) === 1) {
        const [sig, txt] = parte.slice(1, -1).split('\u0003'),
          g = G[sig];
        const s = document.createElement('abbr');
        s.className = 'sg';
        s.dataset.g = sig;
        s.title = g.nombre + ': ' + g.que;
        s.textContent = txt;
        frag.appendChild(s);
      } else frag.appendChild(document.createTextNode(parte));
    });
    G_API.expandidas += r.n;
    nodo.parentNode.replaceChild(frag, nodo);
  }

  function recorre(raiz) {
    if (raiz.nodeType === 3) return procesaTexto(raiz);
    if (raiz.nodeType !== 1 || raiz.closest(SALTAR)) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: n =>
        n.parentElement && !n.parentElement.closest(SALTAR) && RAPIDO.test(n.nodeValue)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT
    });
    const lista = [];
    while (w.nextNode()) lista.push(w.currentNode);
    lista.forEach(procesaTexto);
  }

  // true si la sigla esta desplegada: nada oculto ni dentro de un "desplegar" cerrado (salvo su titulo)
  const desplegada = a => {
    if (a.closest('[hidden]')) return false;
    for (let d = a.closest('details:not([open])'); d; d = d.parentElement && d.parentElement.closest('details:not([open])')) {
      const t = a.closest('summary');
      if (!t || t.parentElement !== d) return false;
    }
    return true;
  };
  // bloque "Glosario" al pie: solo las siglas ya desplegadas, en orden de aparicion
  function pie(raiz) {
    let el = document.getElementById('glosario-pie');
    if (!el) {
      el = document.createElement('aside');
      el.id = 'glosario-pie';
      el.className = 'card noexp';
      raiz.after(el);
    }
    const vistas = [];
    raiz.querySelectorAll('.sg[data-g]').forEach(a => {
      if (!vistas.includes(a.dataset.g) && desplegada(a)) vistas.push(a.dataset.g);
    });
    const firma = vistas.join('|');
    if (el.dataset.firma === firma) return;
    el.dataset.firma = firma;
    el.hidden = !vistas.length;
    el.textContent = '';
    if (!vistas.length) return;
    const h = document.createElement('h4');
    h.textContent = 'Glosario';
    const dl = document.createElement('dl');
    vistas.forEach(k => {
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = G[k].nombre + ': ' + G[k].que;
      dl.append(dt, dd);
    });
    el.append(h, dl);
  }

  G_API.iniciar = () => {
    const raiz = EA.main();
    if (!raiz || G_API.obs) return;
    const cfg = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open'] }; // hidden/open: al desplegar algo, el pie se actualiza
    const obs = (G_API.obs = new MutationObserver(muts => {
      obs.disconnect();
      try {
        for (const m of muts) {
          if (m.type === 'characterData') {
            if (m.target.isConnected) procesaTexto(m.target);
          } else
            m.addedNodes.forEach(n => {
              if (n.isConnected) recorre(n);
            });
        }
        pie(raiz);
      } catch (e) {
        /* el glosario nunca debe romper la app */
      }
      obs.observe(raiz, cfg);
    }));
    recorre(raiz);
    pie(raiz);
    obs.observe(raiz, cfg);
  };
})();
