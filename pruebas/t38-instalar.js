// App instalable: manifest, sw.js (con red y cache simuladas) y tarjeta de instalar (js/instalar.js)
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const H = require('./h.js'),
  L = H.L;
const APP = path.join(__dirname, '..', 'app') + path.sep;

async function trabajador() {
  const base = 'https://x.github.io/estudio-aws/app/';
  const conexion = { type: 'wifi' };
  let red = 'ok';
  const guarda = new Map(),
    oye = {},
    limpiadas = [];
  const clave = k => new URL(typeof k === 'string' ? k : k.url, base).href;
  const traer = async r => {
    if (red === 'cae') throw new Error('sin red');
    if (red === 'cuelga') return new Promise(() => {});
    const f = APP + clave(r).slice(base.length);
    return red === 'ok' && fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('', { status: 503 });
  };
  const cache = {
    match: async k => (guarda.has(clave(k)) ? guarda.get(clave(k)).clone() : undefined),
    put: async (k, r) => void guarda.set(clave(k), r),
    addAll: async l => {
      for (const k of l) {
        const r = await traer(k);
        if (!r.ok) throw new Error('no esta ' + clave(k));
        guarda.set(clave(k), r);
      }
    }
  };
  class Pedido {
    constructor(u) {
      this.url = clave(u);
      this.method = 'GET';
    }
  }
  vm.runInNewContext(fs.readFileSync(APP + 'sw.js', 'utf8'), {
    self: {
      navigator: { connection: conexion },
      addEventListener: (t, f) => (oye[t] = f),
      skipWaiting() {},
      clients: { claim: async () => {} },
      registration: { scope: base }
    },
    caches: {
      open: async () => cache,
      keys: async () => ['estudioaws-0', 'otra'],
      delete: async k => limpiadas.push(k)
    },
    fetch: traer,
    Request: Pedido,
    setTimeout: (f, ms) => setTimeout(f, ms / 100),
    clearTimeout
  });
  const dispara = async (t, x) => {
    const espera = [];
    let resp;
    oye[t]({ ...x, waitUntil: p => espera.push(p), respondWith: p => (resp = p) });
    const r = await resp;
    await Promise.all(espera);
    return r;
  };
  const pedido = (url, x) => ({ request: { method: 'GET', url, headers: new Map(x) } });
  const pide = u => dispara('fetch', pedido(new URL(u, base).href));
  await dispara('install', {});
  await dispara('activate', {});
  H.eq(limpiadas, ['estudioaws-0'], 'sw: solo limpia sus copias viejas');
  const html = fs.readFileSync(APP + 'index.html', 'utf8');
  const usa = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);
  H.ok(usa.length > 30 && usa.every(a => guarda.has(clave(a))) && guarda.has(clave('index.html')), 'sw: al instalar guarda toda la app');
  H.ok(!guarda.has(clave('data/scs.js')), 'sw: los examenes no se bajan de golpe');
  await pide('data/scs.js');
  H.ok(guarda.has(clave('data/scs.js')), 'sw: el examen que se abre queda guardado');
  red = 'cae';
  H.ok((await pide('')).ok && (await pide('js/core.js')).ok && (await pide('data/scs.js')).ok, 'sw: sin internet abre con la copia');
  const falla = await pide('data/dva.js').then(
    () => false,
    () => true
  );
  H.ok(falla, 'sw: lo que no se guardo falla, no inventa');
  red = 'cuelga';
  H.ok((await pide('')).ok, 'sw: con la red colgada usa la copia');
  red = '503';
  H.ok((await pide('')).ok, 'sw: con el servidor caido usa la copia');
  red = 'ok';
  guarda.set(clave('js/core.js'), new Response('viejo'));
  await pide('');
  H.ok((await (await pide('js/core.js')).text()) !== 'viejo', 'sw: con internet siempre lo ultimo');
  const pone = () => guarda.set(clave('js/core.js'), new Response('viejo')),
    texto = async () => (await pide('js/core.js')).text();
  pone();
  conexion.type = 'cellular';
  H.eq(await texto(), 'viejo', 'sw: con datos moviles usa lo guardado');
  H.ok((await pide('data/aib.js')).ok, 'sw: con datos moviles, un examen nuevo si se baja');
  H.ok(!(await dispara('fetch', pedido(base + 'js/core.js', [['x-actualizar', '1']]))), 'sw: «Actualizar ahora» va directo a la red');
  conexion.type = 'wifi';
  H.ok((await texto()) !== 'viejo', 'sw: de vuelta en wifi se actualiza');
  pone();
  guarda.set(clave('ajuste-manual'), new Response('1'));
  H.eq(await texto(), 'viejo', 'sw: modo manual, no actualiza solo');
  guarda.delete(clave('ajuste-manual'));
  H.ok(!(await dispara('fetch', pedido('https://chatgpt.com/'))), 'sw: no toca otras paginas');
}

(async () => {
  const m = JSON.parse(fs.readFileSync(APP + 'manifest.webmanifest', 'utf8'));
  H.ok(
    m.display === 'standalone' && m.icons.every(i => fs.existsSync(APP + i.src)) && m.icons.some(i => i.purpose === 'maskable'),
    'manifest completo'
  );
  await trabajador();
  const A = await H.arranca('2026-12-24', 10, 'ins'),
    EA = A.EA,
    In = EA.Instalar,
    W = A.doc.defaultView;
  H.eq(In.html(), '', 'sin soporte del navegador no estorba');
  Object.defineProperty(W.navigator, 'serviceWorker', { value: {}, configurable: true });
  In.ios = () => false;
  H.ok(In.html().includes('En Android') && !In.html().includes('En iPhone'), 'Android y Windows: explica como instalar');
  In.ios = () => true;
  H.ok(In.html().includes('Agregar a inicio') && In.html().includes('se guardan aparte'), 'iPhone: explica como instalar');
  In.instalada = () => true;
  H.ok(In.html().includes('Guardar todos'), 'instalada: ofrece guardar todo');
  H.ok(In.archivos().length >= EA.ids.length && In.archivos().every(a => fs.existsSync(APP + a)), 'los archivos de examenes existen');
  In.enWeb = () => false;
  H.eq(In.html(), '', 'fuera de la pagina web no sale');
  W.claude = {};
  H.ok(In.html().includes(In.URL), 'en claude.ai enlaza la version instalable');
  // en ingles no queda español en ninguna de las tarjetas
  const pares = fs.readFileSync(path.join(__dirname, '..', 'contenido', 'en', 'menus.txt'), 'utf8');
  const fuente = fs.readFileSync(APP + 'js/instalar.js', 'utf8');
  const frases = [...fuente.matchAll(/<(?:p|h3|span)[^>]*>([^<']+)</g)].map(x => x[1]);
  H.eq(
    frases.filter(f => !pares.includes(f + ' => ')),
    [],
    'cada texto de la tarjeta tiene su ingles'
  );
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA excepcion ' + e.stack);
  process.exit(1);
});
