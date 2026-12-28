#!/usr/bin/env node
// EstudioAWS - ingles.mjs: la version en ingles del contenido.
// Cada texto en español se guarda con su huella: contenido/en/<EXAMEN>/<parte>.json = { "<huella>": "English text" }.
// Si alguien corrige el español, la huella cambia y ese texto vuelve a salir como pendiente: nunca se muestra una traduccion vieja.
// Las preguntas (enunciado y opciones) ya estan en ingles y no se tocan.
//
//   node tools/ingles.mjs estado                          cuanto falta por examen
//   node tools/ingles.mjs partes <EX>                     lista las partes (una por leccion y el banco por tandas) con su tamaño
//   node tools/ingles.mjs extraer <EX> <carpeta> [parte...]   escribe <parte>.es.txt con los textos pendientes, numerados [[1]] [[2]]...
//   node tools/ingles.mjs unir <EX> <carpeta> [parte...]      revisa <parte>.en.txt contra <parte>.es.txt y guarda contenido/en/<EX>/<parte>.json
//
// Lee app/data (corre antes "node tools/build.mjs"). El build importa de aqui armarIngles().
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POR_TANDA = 25; // preguntas del banco en cada parte
export const huella = t => crypto.createHash('sha256').update(t.trim()).digest('hex').slice(0, 10);

// Etiquetas fijas de las explicaciones: las pone la herramienta para que salgan siempre iguales
const ETIQUETAS = [
  ['🏠 Imagínalo:', '🏠 Picture this:'],
  ['⚙️ Paso a paso:', '⚙️ Step by step:'],
  ['✅ Respuesta corta:', '✅ Short answer:'],
  ['Por eso ganan:', 'Why they win:'],
  ['Por eso gana:', 'Why it wins:'],
  ['Trampa:', 'Trap:'],
  ['Si eliges esto →', 'If you choose this →'],
  ['Resultado →', 'Result →']
];
const conEtiquetas = t => ETIQUETAS.reduce((s, [a, b]) => s.replaceAll(a, b), t);

// ---------- que se traduce ----------
// f(objeto, campo) para cada texto que la app muestra en español
const campos = (o, ks, f) => ks.forEach(k => typeof o[k] === 'string' && o[k].trim() && f(o, k));
const lista = (a, f) => (a || []).forEach((x, i) => typeof x === 'string' && x.trim() && f(a, i));
const mapa = (o, f) => o && campos(o, Object.keys(o), f);
const visitaPregunta = (q, f) => {
  campos(q, ['explicacion', 'regla', 'explicacion_detalle', 'nota_actualizacion'], f);
  mapa(q.distractores, f);
  mapa(q.distractores_detalle, f);
};
const visitaLeccion = (L, f) => {
  campos(L, ['titulo', 'imagen', 'objetivo'], f);
  lista(L.tareas_guia, f);
  L.calentamiento.forEach(c => {
    campos(c, ['pregunta', 'explicacion'], f);
    mapa(c.opciones, f);
  });
  L.tarjetas.forEach(t => {
    campos(t, t.tecnico ? ['titulo', 'analogia', 'clave_examen'] : ['titulo', 'analogia', 'concepto', 'clave_examen'], f);
    if (t.tecnico) Object.values(t.tecnico).forEach(l => lista(l, f));
  });
  L.practica.forEach(p => campos(p, ['pregunta_libre', 'respuesta', 'nucleo'], f));
  (L.pares || []).forEach(p => campos(p, ['a_es', 'b_es', 'como_distinguir'], f));
  L.mini_examen.forEach(q => visitaPregunta(q, f));
  if (L.avance_siguiente) campos(L.avance_siguiente, ['pregunta'], f);
  lista(L.reglas, f);
};
// Archivos extra de un examen (app/data/<ex>-*.js), por la terminacion de su variable. Los que no estan aqui ya van en ingles.
const EXTRAS = {
  DUELOS: (D, f) =>
    D.forEach(g => {
      campos(g, ['t', 'clave'], f);
      g.op.forEach(o => f(o, 1));
      g.q.forEach(q => [0, 2].forEach(i => f(q, i)));
    }),
  ORDEN: (D, f) =>
    D.forEach(q => {
      campos(q, ['t', 'regla'], f);
      (q.pasos || []).forEach(p => p[2] && f(p, 2));
      (q.filas || []).forEach(p => p[3] && f(p, 3));
    })
};

const lee = f => {
  const w = {};
  new Function('window', fs.readFileSync(f, 'utf8'))(w);
  return Object.entries(w)[0];
};
const extrasDe = (dir, EX) =>
  fs
    .readdirSync(dir)
    .filter(f => f.startsWith(EX.toLowerCase() + '-') && f.endsWith('.js'))
    .map(archivo => {
      const [variable, D] = lee(path.join(dir, archivo));
      return { archivo, variable, D, visita: EXTRAS[variable.split('_').pop()] };
    })
    .filter(x => x.visita);

// Partes de un examen: { nombre: visita(f) }
function partesDe(D, extras) {
  const P = {};
  Object.values(D.lecciones).forEach(L => (P[L.modulo] = f => visitaLeccion(L, f)));
  const banco = [...D.banco, ...(D.medicion || [])];
  for (let i = 0; i < banco.length; i += POR_TANDA)
    P['banco-' + String(i / POR_TANDA + 1).padStart(2, '0')] = f => banco.slice(i, i + POR_TANDA).forEach(q => visitaPregunta(q, f));
  extras.forEach(x => (P[x.archivo.replace('.js', '')] = f => x.visita(x.D, f)));
  return P;
}

export function traducciones(cont, EX) {
  const dir = path.join(cont, 'en', EX),
    T = new Map();
  if (fs.existsSync(dir))
    for (const a of fs.readdirSync(dir).filter(x => x.endsWith('.json')))
      Object.entries(JSON.parse(fs.readFileSync(path.join(dir, a), 'utf8'))).forEach(([h, t]) => T.set(h, t));
  return T;
}
export function nombres(cont) {
  const N = {};
  fs.readFileSync(path.join(cont, 'en', 'nombres.txt'), 'utf8')
    .split('\n')
    .filter(l => l.trim() && !l.startsWith('#'))
    .forEach(l => {
      const [id, ...r] = l.split(' | ').map(x => x.trim());
      N[id] = r;
    });
  return N;
}

// ---------- revision ----------
const cuenta = a => a.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
const falta = (a, b) => [...a].filter(([x, n]) => (b.get(x) || 0) < n).map(([x]) => x);
const numeros = t => cuenta(t.match(/\d+(?:[.,:/-]\d+)*/g) || []);
// Nombres que no se traducen: siglas, CamelCase, acciones (s3:GetObject), claves de condicion y texto entre comillas de codigo
const tecnicos = t => new Set(t.match(/\b(?:[a-z0-9-]+:[A-Za-z*]+|[A-Z][a-z]+[A-Z]\w*|[A-Z]{2,}[A-Za-z0-9-]*|[a-z]+[A-Z]\w+)/g) || []);
const LIBRES =
  /^(EN|BD|IA|TI|SO|EE|UU|OK|NO|SI|Y|O|AWS|ID|EC2s?|IP|IPs|VPCs?|DNS|ADN|CEO|PDF|[A-Z]*S|VS|DEBE|NUNCA|SOLO|TODO|TODOS|TODAS|ANTES|DESPUES|SIN|CON|CADA|DOS|TRES|UNA?|LA|EL|LOS|LAS|DE|DEL|QUE|NI|MISMA|MISMO|SIEMPRE|CADA|AMBAS|AMBOS|OTRA|OTRO|TODA|HOY)$/;
const ESPANOL =
  /[¿¡ñ]|\b(el|los|las|una|que|para|con|por|del|está|están|son|como|pero|más|también|cuando|porque|donde|este|esta|sirve|cumple|cuenta|llave|puerta|permiso|reglamento|edificio)\b/i;
export function revisar(es, en) {
  const p = [];
  if (!en.trim()) return ['vacia'];
  const sinComillas = en.replace(/«[^»]*»|"[^"]*"|'[^']*'/g, ' ');
  const m = sinComillas.match(ESPANOL);
  if (m) p.push('queda español: «' + m[0] + '»');
  const n1 = falta(numeros(es), numeros(en)),
    n2 = falta(numeros(en), numeros(es));
  if (n1.length) p.push('faltan numeros: ' + n1.join(' '));
  if (n2.length) p.push('numeros de mas: ' + n2.join(' '));
  const te = tecnicos(es);
  const f = [...te].filter(x => !LIBRES.test(x) && !en.includes(x) && !en.includes(x.replace(/s$/, '')));
  if (f.length) p.push('faltan nombres: ' + f.join(' '));
  if (es.split('\n').length !== en.split('\n').length) p.push('distinto numero de lineas');
  if ((es.match(/→/g) || []).length !== (en.match(/→/g) || []).length) p.push('distinto numero de flechas');
  if (es.length > 60 && (en.length < es.length * 0.5 || en.length > es.length * 1.5))
    p.push('largo raro: ' + es.length + ' → ' + en.length);
  return p;
}

// ---------- lo que usa el build ----------
// Devuelve { archivos: [{ nombre, variable, datos }], avisos }. Un examen entra cuando tiene al menos una leccion completa:
// lo que aun no se traduce se queda en español y la app avisa (parcial: { EX: [lecciones listas, total] }).
export function armarIngles({ cont, data, examenes, analogias, resultados, glosario }) {
  const N = nombres(cont),
    avisos = [],
    archivos = [],
    listos = [],
    parcial = {},
    titulos = {},
    servidos = [];
  const comunes = new Map(); // nombres de temas e imagenes: valen para todos los examenes
  analogias.forEach(m => {
    if (!N[m.id]) return avisos.push('falta en nombres.txt: ' + m.id);
    comunes.set(huella(m.nombre), N[m.id][0]);
    comunes.set(huella(m.imagen), N[m.id][1]);
  });
  examenes.forEach(e => e.dominios.forEach(d => N[d.id] || avisos.push('falta en nombres.txt: ' + d.id)));
  for (const { ex, salida } of resultados) {
    const T = new Map([...comunes, ...traducciones(cont, ex.id)]);
    const D = JSON.parse(JSON.stringify(salida)),
      extras = extrasDe(data, ex.id);
    const partes = partesDe(D, extras),
      completas = [];
    let faltan = 0;
    for (const [n, visita] of Object.entries(partes)) {
      let f = 0;
      visita((o, k) => {
        const t = T.get(huella(o[k]));
        if (t === undefined) f++;
        else o[k] = t;
      });
      if (!f) completas.push(n);
      faltan += f;
    }
    const lec = Object.keys(D.lecciones).filter(m => completas.includes(m));
    if (!lec.length) continue;
    listos.push(ex.id);
    if (faltan) parcial[ex.id] = [lec.length, Object.keys(D.lecciones).length];
    titulos[ex.id] = Object.fromEntries(lec.map(m => [m, D.lecciones[m].titulo]));
    D.examen.dominios.forEach(d => N[d.id] && (d.nombre = N[d.id][0]));
    D.modulos.forEach(m => {
      if (N[m.id]) [m.nombre, m.imagen] = N[m.id];
      m.titulo = titulos[ex.id][m.id] || m.nombre;
      delete m.elementos;
      delete m.distingue;
    });
    const sinEs = q => {
      delete q.enunciado_es;
      delete q.opciones_es;
    };
    [...D.banco, ...(D.medicion || [])].forEach(sinEs);
    Object.values(D.lecciones).forEach(L => {
      L.mini_examen.forEach(sinEs);
      delete L.elementos_nuevos;
      // "concepto" es el mismo contenido de "tecnico" en un parrafo; solo lo usa el buscador
      L.tarjetas.forEach(t => {
        if (t.tecnico) t.concepto = Object.values(t.tecnico).flat().join(' ');
      });
    });
    const pone = (nombre, variable, datos) => {
      servidos.push(nombre);
      archivos.push({ nombre, variable, datos });
    };
    pone(ex.id.toLowerCase() + '.js', 'DATA_' + ex.id, D);
    extras.forEach(x => pone(x.archivo, x.variable, x.D));
  }
  const menus = fs
    .readFileSync(path.join(cont, 'en', 'menus.txt'), 'utf8')
    .split('\n')
    .filter(l => l.includes(' => '))
    .map(l => l.split(' => '));
  const g = JSON.parse(fs.readFileSync(path.join(cont, 'en', 'glosario.json'), 'utf8'));
  Object.keys(glosario).forEach(k => !k.startsWith('_') && !g[k] && avisos.push('falta en glosario.json: ' + k));
  archivos.push({
    nombre: 'base.js',
    variable: 'DATA_EN',
    datos: { listos, parcial, archivos: servidos, nombres: N, titulos, menus, glosario: g }
  });
  return { archivos, avisos };
}

// ---------- linea de comandos ----------
function principal([orden, EX, carpeta, ...pedidas]) {
  const cont = path.join(ROOT, 'contenido'),
    data = path.join(ROOT, 'app', 'data');
  const abre = ex => {
    const D = lee(path.join(data, ex.toLowerCase() + '.js'))[1];
    const N = nombres(cont),
      T = traducciones(cont, ex);
    D.modulos.forEach(m => {
      if (!N[m.id]) return;
      T.set(huella(m.nombre), N[m.id][0]);
      T.set(huella(m.imagen), N[m.id][1]);
    });
    return { partes: partesDe(D, extrasDe(data, ex)), T };
  };
  // textos pendientes de una parte, sin repetir
  const pendientes = (visita, T) => {
    const r = new Map();
    visita((o, k) => {
      const h = huella(o[k]);
      if (!T.has(h)) r.set(h, o[k].trim());
    });
    return r;
  };
  const letras = m => [...m.values()].reduce((a, t) => a + t.length, 0);
  if (orden === 'estado') {
    lee(path.join(data, 'examenes.js'))[1].activos.forEach(ex => {
      const { partes, T } = abre(ex);
      const todo = pendientes(f => Object.values(partes).forEach(v => v(f)), T);
      const listas = Object.values(partes).filter(v => !pendientes(v, T).size).length;
      console.log(
        `${ex}  partes listas ${listas}/${Object.keys(partes).length}  faltan ${todo.size} textos, ${Math.round(letras(todo) / 1000)} mil letras`
      );
    });
    return 0;
  }
  if (orden === 'partes') {
    const { partes, T } = abre(EX);
    Object.entries(partes).forEach(([n, v]) => {
      const p = pendientes(v, T);
      console.log(`${n}  ${p.size} textos  ${letras(p)} letras`);
    });
    return 0;
  }
  if (orden === 'extraer') {
    const { partes, T } = abre(EX);
    fs.mkdirSync(carpeta, { recursive: true });
    for (const n of pedidas.length ? pedidas : Object.keys(partes)) {
      const p = pendientes(partes[n], T);
      if (!p.size) continue;
      fs.writeFileSync(
        path.join(carpeta, n + '.es.txt'),
        [...p.values()].map((t, i) => `[[${i + 1}]] ${conEtiquetas(t)}`).join('\n') + '\n'
      );
      console.log(`${n}.es.txt  ${p.size} textos  ${letras(p)} letras`);
    }
    return 0;
  }
  if (orden === 'unir') {
    const { partes, T } = abre(EX);
    const listo = pedidas.length ? pedidas : Object.keys(partes).filter(n => fs.existsSync(path.join(carpeta, n + '.en.txt')));
    let malas = 0;
    const separa = f => {
      const r = new Map();
      fs.readFileSync(f, 'utf8')
        .replace(/\r/g, '')
        .split(/^\[\[(\d+)\]\] ?/m)
        .slice(1)
        .forEach((x, i, a) => i % 2 === 0 && r.set(+x, a[i + 1].trim()));
      return r;
    };
    for (const n of listo) {
      // se empata por el texto en español, no por la posicion: otra parte pudo guardar antes un texto repetido
      const num = new Map([...separa(path.join(carpeta, n + '.es.txt'))].map(([i, t]) => [t, i]));
      const p = [...pendientes(partes[n], T)],
        en = separa(path.join(carpeta, n + '.en.txt')),
        sal = {};
      let mal = 0;
      p.forEach(([h, es]) => {
        const i = num.get(conEtiquetas(es)),
          t = en.get(i),
          r = t === undefined ? ['no esta'] : revisar(conEtiquetas(es), t);
        // los nombres y el largo solo avisan; lo demas no entra hasta corregirlo
        const grave = r.filter(x => !/^(faltan nombres|largo raro)/.test(x));
        if (r.length) console.log(`${grave.length ? 'MAL  ' : 'aviso'} ${n} [[${i}]] ${r.join(' · ')}`);
        if (grave.length) mal++;
        else sal[h] = t;
      });
      malas += mal;
      if (mal) {
        console.log(`${n}: ${mal} por corregir; no se guardo.`);
        continue;
      }
      const f = path.join(cont, 'en', EX, n + '.json');
      fs.mkdirSync(path.dirname(f), { recursive: true });
      const antes = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
      fs.writeFileSync(f, JSON.stringify({ ...antes, ...sal }, null, 1) + '\n');
      console.log(`${n}: ${p.length} textos guardados.`);
    }
    return malas ? 1 : 0;
  }
  console.log('Uso: node tools/ingles.mjs estado | partes <EX> | extraer <EX> <carpeta> [parte...] | unir <EX> <carpeta> [parte...]');
  return 1;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = principal(process.argv.slice(2));
