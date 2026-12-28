/* EstudioAWS - instalar la app en el telefono o la computadora y usarla sin internet.
   Solo en la pagina web (GitHub Pages): alli registra sw.js. En el artifact de claude.ai muestra como pasar a la version instalable. */
(function () {
  'use strict';
  const EA = window.EA;
  const In = (EA.Instalar = { URL: 'https://andrelau11.github.io/estudio-aws/app/', COPIA: 'estudioaws-1' });
  const nav = window.navigator;
  In.enWeb = () => /\.github\.io$|^localhost$/.test(location.hostname);
  In.instalada = () => !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || nav.standalone === true;
  In.ios = () => /iphone|ipad|ipod/i.test(nav.userAgent) || (/macintosh/i.test(nav.userAgent) && nav.maxTouchPoints > 1);
  let pregunta = null; // el navegador ofrece instalar (Chrome y Edge)

  if (In.enWeb() && 'serviceWorker' in nav) {
    nav.serviceWorker.register('sw.js').catch(() => {}); // sin el, la app funciona igual pero con internet
    window.addEventListener('beforeinstallprompt', ev => {
      ev.preventDefault();
      pregunta = ev;
      repinta();
    });
    window.addEventListener('appinstalled', () => {
      pregunta = null;
      repinta();
    });
  }

  // ---------- guardar todos los examenes ----------
  In.archivos = () => {
    const ix = window.DATA_INDICE.ex,
      en = EA.Ingles.activo;
    const l = EA.ids.flatMap(id => EA.Ingles.archivos([id.toLowerCase() + '.js'].concat(ix[id].extra || [])));
    return l.concat(en ? ['en/base.js'] : []).map(a => 'data/' + a);
  };
  const faltan = async () => {
    const c = await window.caches.open(In.COPIA),
      hay = await Promise.all(In.archivos().map(a => c.match(a)));
    return In.archivos().filter((a, i) => !hay[i]);
  };
  async function guardarTodo(boton, estado) {
    boton.disabled = true;
    try {
      if (nav.storage && nav.storage.persist) nav.storage.persist().catch(() => {}); // que el telefono no lo borre por falta de espacio
      const c = await window.caches.open(In.COPIA),
        l = await faltan();
      for (let i = 0; i < l.length; i++) {
        estado.textContent = 'Guardando ' + (i + 1) + ' de ' + l.length + '…';
        const r = await fetch(l[i], { cache: 'no-cache' });
        if (!r.ok) throw new Error(l[i]);
        await c.put(l[i], r);
      }
      estado.textContent = 'Listo: todos los exámenes funcionan sin internet en este equipo.';
      boton.hidden = true;
    } catch (e) {
      estado.textContent = 'No se pudo terminar. Revisa tu conexión y toca otra vez: sigue donde se quedó.';
      boton.disabled = false;
    }
  }

  // ---------- actualizar ----------
  // Pide de nuevo todo lo guardado (lo que no cambio contesta «sin cambios» y casi no gasta) y vuelve a abrir la app
  async function actualizar(boton, estado) {
    boton.disabled = true;
    estado.textContent = 'Buscando actualización…';
    try {
      const c = await window.caches.open(In.COPIA),
        l = (await c.keys()).filter(k => !k.url.endsWith('/ajuste-manual'));
      const nuevos = await Promise.all(l.map(k => fetch(k.url, { cache: 'no-cache', headers: { 'x-actualizar': '1' } })));
      if (nuevos.some(r => !r.ok && r.status !== 404)) throw new Error('red');
      await Promise.all(nuevos.map((r, i) => (r.ok ? c.put(l[i], r) : c.delete(l[i]))));
      location.reload();
    } catch (e) {
      estado.textContent = 'No se pudo actualizar. Revisa tu conexión y toca otra vez.';
      boton.disabled = false;
    }
  }
  const htmlActualizar = () => {
    const red = nav.connection;
    return (
      '<p class="hint">' +
      (red && red.type
        ? 'Se actualiza sola con wifi. Con datos móviles usa lo que ya guardó.'
        : 'Se actualiza sola al abrirla con internet.') +
      '</p>' +
      (In.ios() ? '<p class="hint">El iPhone no deja saber si estás en wifi o en datos. Para ahorrar datos, marca esta opción:</p>' : '') +
      '<label class="insman"><input type="checkbox" id="insMan"> <span>Actualizar solo cuando yo lo pida</span></label>' +
      '<div class="row"><button type="button" class="btn ghost" id="insAct">Actualizar ahora</button></div><p class="hint" id="actEst" role="status"></p>'
    );
  };

  // ---------- tarjeta en Perfil y en la pantalla de perfiles ----------
  const PASOS = {
    ios: 'En iPhone o iPad: abre esta página en Safari, toca Compartir y luego «Agregar a inicio».',
    otro: 'En Android: abre el menú ⋮ de Chrome y toca «Instalar app». En Windows: toca el icono de instalar en la barra de dirección de Edge o Chrome.'
  };
  In.html = () => {
    if (!In.enWeb())
      return window.claude
        ? '<div class="card" id="instalar"><h3>Instalar la app</h3><p>Hay una versión para instalar en iPhone, Android y Windows, que también abre sin internet.</p>' +
            '<p class="hint">Guarda su propio avance: aquí toca «Exportar avance» y allá «Importar avance».</p>' +
            '<div class="row"><a class="abtn" target="_blank" rel="noopener noreferrer" href="' +
            In.URL +
            '">📲 Abrir la versión instalable</a></div></div>'
        : '';
    if (!('serviceWorker' in nav)) return '';
    return In.instalada()
      ? '<div class="card" id="instalar"><h3>Usar sin internet</h3><p class="hint" id="insEst" role="status">Cada examen se guarda solo la primera vez que lo abres.</p>' +
          '<div class="row"><button type="button" class="btn ghost" id="insTodo">⬇️ Guardar todos los exámenes (unos 5 MB)</button></div>' +
          htmlActualizar() +
          '</div>'
      : '<div class="card" id="instalar"><h3>Instalar la app</h3><p>Ábrela desde tu pantalla de inicio, también sin internet.</p>' +
          (pregunta
            ? '<div class="row"><button type="button" class="btn" id="insYa">📲 Instalar</button></div>'
            : '<p class="hint">' + (In.ios() ? PASOS.ios : PASOS.otro) + '</p>') +
          (In.ios()
            ? '<p class="hint">Instálala antes de empezar: en iPhone, el avance de la app y el de Safari se guardan aparte.</p>'
            : '') +
          '</div>';
  };
  In.wire = () => {
    const ya = EA.$('#insYa'),
      todo = EA.$('#insTodo');
    if (ya)
      ya.onclick = async () => {
        const p = pregunta;
        if (!p) return;
        pregunta = null; // el navegador solo deja usarla una vez
        p.prompt();
        await p.userChoice;
        repinta();
      };
    const man = EA.$('#insMan'),
      act = EA.$('#insAct');
    if (act) act.onclick = () => actualizar(act, EA.$('#actEst'));
    if (man) {
      window.caches.open(In.COPIA).then(async c => {
        man.checked = !!(await c.match('ajuste-manual'));
        man.onchange = () => (man.checked ? c.put('ajuste-manual', new Response('1')) : c.delete('ajuste-manual'));
      });
    }
    if (todo) {
      const est = EA.$('#insEst');
      todo.onclick = () => guardarTodo(todo, est);
      faltan().then(
        l => {
          if (l.length) return;
          est.textContent = 'Listo: todos los exámenes funcionan sin internet en este equipo.';
          todo.hidden = true;
        },
        () => {}
      );
    }
  };
  function repinta() {
    const c = EA.$('#instalar');
    if (!c || EA.$('#insTodo')) return; // ya instalada: no redibujar, puede estar guardando examenes
    c.outerHTML = In.html();
    In.wire();
  }
})();
