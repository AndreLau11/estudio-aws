/* EstudioAWS - para usar la app sin internet (solo en la pagina web; el artifact de claude.ai no lo usa).
   Con internet siempre se pide lo ultimo y se guarda una copia; sin internet se usa la copia. Asi no hay version que actualizar a mano.
   Con datos moviles (o si se eligio actualizar a mano) lo ya guardado se usa sin pedir nada; js/instalar.js actualiza con «Actualizar ahora».
   Al instalarse guarda la app; cada examen se guarda la primera vez que se abre, o todos juntos desde Perfil (js/instalar.js). */
const COPIA = 'estudioaws-1';
const ESPERA = 5000; // ms con una red muy lenta antes de usar la copia
let sinRed = false; // lo decide cada apertura: asi una misma sesion no mezcla archivos nuevos con copias viejas

self.addEventListener('install', ev => {
  self.skipWaiting();
  ev.waitUntil(
    (async () => {
      const c = await caches.open(COPIA);
      const r = await fetch('index.html', { cache: 'no-cache' });
      if (!r.ok) throw new Error('index.html ' + r.status);
      const html = await r.clone().text();
      const archivos = [...html.matchAll(/(?:src|href)="((?:css|js|data|img)\/[^"]+|manifest\.webmanifest)"/g)].map(m => m[1]);
      await c.addAll(archivos.map(a => new Request(a, { cache: 'no-cache' })));
      await c.put('index.html', r);
    })()
  );
});
self.addEventListener('activate', ev =>
  ev.waitUntil(
    (async () => {
      const viejas = (await caches.keys()).filter(k => k.startsWith('estudioaws-') && k !== COPIA);
      await Promise.all(viejas.map(k => caches.delete(k)));
      await self.clients.claim();
    })()
  )
);

// Android dice si es wifi o datos; iPhone y computadoras no: ahi solo cuenta lo que se elija en Perfil
async function ahorra(c) {
  const red = self.navigator && self.navigator.connection;
  return !!(red && (red.type === 'cellular' || red.saveData)) || !!(await c.match('ajuste-manual'));
}
async function pide(ev, req, clave) {
  const c = await caches.open(COPIA),
    copia = await c.match(clave);
  if (copia && (await ahorra(c))) return copia;
  const red = fetch(req, { cache: 'no-cache' }).then(r => {
    if (r.ok) ev.waitUntil(c.put(clave, r.clone()));
    return r;
  });
  if (!copia) return red;
  if (sinRed && clave !== 'index.html') {
    red.catch(() => {});
    return copia;
  }
  let reloj;
  const lento = new Promise(res => {
    reloj = setTimeout(() => res(null), ESPERA);
  });
  const r = await Promise.race([red, lento]).catch(() => null);
  clearTimeout(reloj);
  red.catch(() => {});
  const bien = !!r && r.ok;
  if (clave === 'index.html') sinRed = !bien;
  return bien ? r : copia;
}
self.addEventListener('fetch', ev => {
  const req = ev.request,
    base = self.registration.scope;
  if (req.method !== 'GET' || !req.url.startsWith(base) || req.headers.get('x-actualizar')) return;
  const ruta = req.url.slice(base.length).split(/[?#]/)[0];
  if (ruta === '' || ruta === 'index.html') ev.respondWith(pide(ev, new Request(base + 'index.html'), 'index.html'));
  else if (/^(css|js|data|img)\/|^manifest\.webmanifest$/.test(ruta)) ev.respondWith(pide(ev, new Request(base + ruta), ruta));
});
