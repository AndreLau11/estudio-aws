#!/usr/bin/env node
// EstudioAWS - build.mjs
// Lee contenido/**.json, valida y genera app/data/*.js (para abrir app/index.html con file://).
// Un archivo de datos por examen activo: contenido/lecciones/<EXAMEN>/ + contenido/preguntas/<EXAMEN>/ -> app/data/<examen>.js
// Ademas genera app/data/indice.js (window.DATA_INDICE): lo minimo de cada examen para abrir la app sin cargar su contenido.
// Uso:  node tools/build.mjs [--estricto] [--solo-validar]
//   --estricto      las advertencias (cantidades, fuentes, orden) tambien cuentan como error
//   --solo-validar  no escribe app/data/
//   --contenido=<dir> --salida=<dir>  rutas alternativas (pruebas)
// Es seguro volver a correrlo cuando lleguen lecciones nuevas: regenera todo app/data/.
// Ignora los archivos *.muestra.json (tienen ids repetidos a proposito).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { armarIngles } from './ingles.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARGV = process.argv.slice(2);
const ARGS = new Set(ARGV);
const opcion = nombre => {
  const a = ARGV.find(x => x.startsWith('--' + nombre + '='));
  return a ? path.resolve(a.slice(nombre.length + 3)) : null;
};
// --contenido=<dir> y --salida=<dir>: solo para pruebas (por defecto contenido/ y app/data/)
const CONT = opcion('contenido') || path.join(ROOT, 'contenido');
const OUT = opcion('salida') || path.join(ROOT, 'app', 'data');
const ESTRICTO = ARGS.has('--estricto');
const SOLO_VALIDAR = ARGS.has('--solo-validar');

// Examenes activos: CLF, SAA, SCS, DVA, AIF, SOA, SAP, DOP, DEA, AIP, MLA, AIB, TFA y TFP (Terraform) y LNX (ruta de Linux y redes).
const ACTIVOS = [
  'CLF',
  'SAA',
  'SCS',
  'DVA',
  'AIF',
  'SOA',
  'SAP',
  'DOP',
  'DEA',
  'AIP',
  'MLA',
  'AIB',
  'TFA',
  'TFP',
  'LNX',
  'GIT',
  'PY',
  'IA',
  'WIN',
  'K8S',
  'GHA',
  'OBS',
  'COS'
];

// Orden oficial de modulos por examen (docs/ESPEC-CONTENIDO.md). Los modulos de cada examen salen de analogias.json
// (los que listan el examen en "examenes"); si llega uno que no este aqui, se agrega al final con una advertencia.
const ORDEN = {
  CLF: [
    'conceptos-nube',
    'infra-global',
    'iam',
    'organizations',
    'vpc',
    'ec2',
    'escalado-balanceo',
    'lambda',
    'contenedores',
    's3',
    'almacenamiento-archivos',
    'rds',
    'dynamodb',
    'cache',
    'mensajeria',
    'orquestacion',
    'api-gateway',
    'entrega-contenido',
    'cognito',
    'cifrado',
    'servicios-seguridad',
    'monitoreo',
    'iac-plataforma',
    'cicd',
    'analitica',
    'ia-ml',
    'servicios-negocio',
    'migracion',
    'costos-soporte'
  ],
  SAA: [
    'infra-global',
    'iam',
    'organizations',
    'vpc',
    'ec2',
    'escalado-balanceo',
    'lambda',
    'contenedores',
    's3',
    'almacenamiento-archivos',
    'rds',
    'dynamodb',
    'cache',
    'mensajeria',
    'orquestacion',
    'api-gateway',
    'entrega-contenido',
    'cognito',
    'cifrado',
    'servicios-seguridad',
    'monitoreo',
    'iac-plataforma',
    'cicd',
    'analitica',
    'ia-ml',
    'migracion',
    'recuperacion-desastres',
    'costos-soporte'
  ],
  SCS: [
    'iam',
    'cognito',
    'organizations',
    'iac-plataforma',
    'cumplimiento-auditoria',
    'monitoreo',
    'analitica',
    'servicios-seguridad',
    'respuesta-incidentes',
    'vpc',
    'defensa-perimetral',
    'entrega-contenido',
    'api-gateway',
    'escalado-balanceo',
    'ec2',
    'endurecimiento-computo',
    'contenedores',
    'lambda',
    'ia-ml',
    'cifrado',
    's3',
    'almacenamiento-archivos',
    'recuperacion-desastres'
  ],
  DVA: [
    'iam',
    'sdk-cli-apis',
    'vpc',
    'ec2',
    'escalado-balanceo',
    'lambda',
    'contenedores',
    's3',
    'rds',
    'dynamodb',
    'cache',
    'mensajeria',
    'orquestacion',
    'analitica',
    'api-gateway',
    'cognito',
    'entrega-contenido',
    'cifrado',
    'monitoreo',
    'iac-plataforma',
    'cicd',
    'ia-ml',
    'desarrollo-asistido-ia',
    'seguridad-ia'
  ],
  AIF: [
    'fundamentos-ia-ml',
    'ia-ml',
    'ciclo-vida-ml',
    'conceptos-genai',
    'seleccion-modelos',
    'ingenieria-prompts',
    'rag-conocimiento',
    'agentes-ia',
    'entrenar-ajustar-fm',
    'evaluacion-fm',
    'ia-responsable',
    'seguridad-ia',
    'cumplimiento-auditoria'
  ],
  SOA: [
    'monitoreo',
    'mensajeria',
    'systems-manager',
    'lambda',
    'ec2',
    'endurecimiento-computo',
    'iac-plataforma',
    'cicd',
    'contenedores',
    'escalado-balanceo',
    'rds',
    'dynamodb',
    'cache',
    'recuperacion-desastres',
    's3',
    'almacenamiento-archivos',
    'vpc',
    'entrega-contenido',
    'iam',
    'organizations',
    'cumplimiento-auditoria',
    'cifrado',
    'servicios-seguridad'
  ],
  SAP: [
    'organizations',
    'iam',
    'cognito',
    'cifrado',
    'cumplimiento-auditoria',
    'vpc',
    'defensa-perimetral',
    'entrega-contenido',
    'servicios-seguridad',
    'escalado-balanceo',
    'ec2',
    'lambda',
    'contenedores',
    'api-gateway',
    'mensajeria',
    'orquestacion',
    's3',
    'almacenamiento-archivos',
    'rds',
    'dynamodb',
    'cache',
    'analitica',
    'ia-ml',
    'agentes-ia',
    'seguridad-ia',
    'iac-plataforma',
    'cicd',
    'monitoreo',
    'recuperacion-desastres',
    'migracion',
    'costos-soporte'
  ],
  DOP: [
    'cicd',
    'pruebas-pipeline',
    'contenedores',
    'lambda',
    'escalado-balanceo',
    'iac-plataforma',
    'organizations',
    'systems-manager',
    'endurecimiento-computo',
    'recuperacion-desastres',
    'entrega-contenido',
    'monitoreo',
    'analitica',
    'mensajeria',
    'respuesta-incidentes',
    'iam',
    'cifrado',
    'servicios-seguridad',
    'cumplimiento-auditoria'
  ],
  DEA: [
    's3',
    'rds',
    'dynamodb',
    'lago-datos',
    'almacen-datos',
    'analitica',
    'migracion',
    'mensajeria',
    'lambda',
    'transformacion-datos',
    'orquestacion',
    'iac-plataforma',
    'consulta-analitica',
    'rag-conocimiento',
    'monitoreo',
    'iam',
    'vpc',
    'cifrado',
    'cumplimiento-auditoria'
  ],
  AIP: [
    'conceptos-genai',
    'ia-ml',
    'seleccion-modelos',
    'entrenar-ajustar-fm',
    'ingenieria-prompts',
    'analitica',
    'almacen-vectorial',
    'rag-conocimiento',
    'agentes-ia',
    'orquestacion',
    'lambda',
    'api-gateway',
    'cicd',
    'desarrollo-asistido-ia',
    'seguridad-ia',
    'evaluacion-fm',
    'ia-responsable',
    'cumplimiento-auditoria',
    'costo-rendimiento-genai',
    'monitoreo'
  ],
  MLA: [
    's3',
    'analitica',
    'transformacion-datos',
    'caracteristicas-ml',
    'calidad-datos-ml',
    'ia-ml',
    'algoritmos-ml',
    'entrenamiento-ml',
    'ciclo-vida-ml',
    'vigilancia-modelos',
    'seleccion-modelos',
    'entrenar-ajustar-fm',
    'almacen-vectorial',
    'rag-conocimiento',
    'evaluacion-fm',
    'despliegue-inferencia',
    'escalado-balanceo',
    'orquestacion',
    'cicd',
    'agentes-ia',
    'monitoreo',
    'costo-rendimiento-genai',
    'iam',
    'vpc',
    'seguridad-ia'
  ],
  AIB: [
    'fundamentos-ia-ml',
    'conceptos-genai',
    'agentes-ia',
    'ciclo-vida-ml',
    'lago-datos',
    'estrategia-ia',
    'costos-soporte',
    'seleccion-modelos',
    'ventaja-competitiva',
    'preparacion-ia',
    'ia-responsable',
    'seguridad-ia',
    'cumplimiento-auditoria',
    'cambio-personas',
    'escalar-ia'
  ],
  TFA: [
    'tf-iac',
    'tf-proveedores',
    'tf-preparar-obra',
    'tf-plan-apply',
    'tf-estado',
    'tf-recursos',
    'tf-variables',
    'tf-expresiones',
    'tf-controles-secretos',
    'tf-modulos',
    'tf-deriva-importar',
    'tf-hcp-flujo',
    'tf-hcp-equipos'
  ],
  TFP: [
    'tf-iac',
    'tf-variables',
    'tf-expresiones',
    'tf-recursos',
    'tf-proveedores',
    'tf-estado',
    'tf-plan-apply',
    'tf-deriva-importar',
    'tf-preparar-obra',
    'tf-controles-secretos',
    'tf-modulos',
    'tf-pruebas',
    'tf-entornos',
    'tf-automatizar',
    'tf-identidades',
    'tf-hcp-flujo',
    'tf-hcp-equipos',
    'tf-asistente-ia',
    'tf-averias'
  ],
  LNX: [
    'lnx-inicio',
    'lnx-archivos',
    'lnx-permisos',
    'lnx-texto',
    'lnx-red-base',
    'lnx-paquetes',
    'lnx-servicios',
    'lnx-logs',
    'lnx-acceso',
    'lnx-disco',
    'lnx-ip',
    'lnx-rutas',
    'lnx-dns',
    'lnx-puertos',
    'lnx-scripts',
    'lnx-rendimiento',
    'lnx-web',
    'lnx-punta-a-punta'
  ],
  GIT: ['git-inicio', 'git-historial', 'git-ramas', 'git-remoto', 'git-equipo'],
  PY: ['py-inicio', 'py-decidir', 'py-repetir', 'py-funciones', 'py-datos', 'py-archivos', 'py-errores', 'py-automatizar'],
  IA: ['iat-inicio', 'iat-pedir', 'iat-verificar', 'iat-privacidad', 'iat-documentos', 'iat-codigo', 'iat-agentes'],
  WIN: [
    'win-inicio',
    'win-objetos',
    'win-scripts',
    'win-remoto',
    'win-servicios',
    'win-eventos',
    'win-rendimiento',
    'iis-sitios',
    'iis-fallas',
    'win-punta-a-punta'
  ],
  K8S: [
    'k8s-contenedor',
    'k8s-imagen',
    'k8s-compose',
    'k8s-cluster',
    'k8s-deploy',
    'k8s-red',
    'k8s-config',
    'k8s-salud',
    'k8s-fallas',
    'k8s-produccion'
  ],
  GHA: ['gha-inicio', 'gha-pruebas', 'gha-seguridad', 'gha-aws', 'gha-despliegue'],
  OBS: ['obs-inicio', 'obs-prometheus', 'obs-promql', 'obs-grafana', 'obs-alertas'],
  COS: ['cos-factura', 'cos-ver', 'cos-reducir', 'cos-compromisos']
};

// Cantidades por leccion segun la especificacion de cada examen: [minimo, maximo]
const CANT = {
  CLF: { calentamiento: [4, 4], tarjetas: [6, 10], practica: [3, 4], pares: [1, 3], mini: [5, 5], reglas: [3, 6] },
  SAA: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  SCS: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  DVA: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  AIF: { calentamiento: [4, 4], tarjetas: [6, 10], practica: [3, 4], pares: [1, 3], mini: [5, 5], reglas: [3, 6] }, // Foundational, como CLF
  SOA: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  SAP: { calentamiento: [4, 4], tarjetas: [8, 14], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  DOP: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  DEA: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  AIP: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  MLA: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  AIB: { calentamiento: [4, 4], tarjetas: [6, 10], practica: [3, 4], pares: [1, 3], mini: [5, 5], reglas: [3, 6] },
  TFA: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  TFP: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  LNX: { calentamiento: [4, 4], tarjetas: [8, 10], practica: [4, 4], pares: [2, 3], mini: [5, 5], reglas: [4, 6] },
  GIT: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  PY: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  IA: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  WIN: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  K8S: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  GHA: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  OBS: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] },
  COS: { calentamiento: [4, 4], tarjetas: [8, 12], practica: [4, 4], pares: [2, 4], mini: [5, 5], reglas: [4, 8] }
};
const rng = ([a, b]) => (a === b ? String(a) : a + '-' + b);
const fuera = (n, [a, b]) => n < a || n > b;

const ESTADOS_BANCO = ['vigente', 'actualizada', 'retirada', 'fuera_alcance'];
// Bancos reservados para la medicion en frio: archivos con "uso": "medicion" en la raiz (y en cada pregunta).
// Esas preguntas NO entran en `banco` (lecciones, repaso, simulacros de practica); van aparte en `medicion`.
const USO_MEDICION = 'medicion';
const N_MEDICION = 65; // tamano del escalon de medicion en frio

// ---------- utilidades ----------
const errores = [];
const avisos = [];
const err = (ctx, msg) => errores.push(`[ERROR] ${ctx}: ${msg}`);
const warn = (ctx, msg) => (ESTRICTO ? errores : avisos).push(`[${ESTRICTO ? 'ERROR' : 'AVISO'}] ${ctx}: ${msg}`);
const rel = p => path.relative(ROOT, p).replace(/\\/g, '/');
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const isStr = v => typeof v === 'string' && v.trim().length > 0;
const isArr = v => Array.isArray(v);

function leerJSON(file) {
  try {
    let txt = fs.readFileSync(file, 'utf8');
    if (txt.charCodeAt(0) === 0xfeff) txt = txt.slice(1);
    return JSON.parse(txt);
  } catch (e) {
    err(rel(file), 'JSON no valido o ilegible: ' + e.message);
    return null;
  }
}

function listarJSON(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter(f => f.toLowerCase().endsWith('.json') && !f.toLowerCase().endsWith('.muestra.json'))
    .sort()
    .map(f => path.join(dir, f));
}

// ---------- examenes ----------
const examenesRaw = leerJSON(path.join(CONT, 'examenes.json'));
const examenes = (examenesRaw && examenesRaw.examenes) || [];
if (!examenes.length) err('contenido/examenes.json', 'no hay examenes');
for (const ex of examenes) {
  const ctx = `examenes.json/${ex.id}`;
  if (!isArr(ex.dominios) || !ex.dominios.length) {
    err(ctx, 'sin dominios');
    continue;
  }
  const suma = ex.dominios.reduce((a, d) => a + (d.peso || 0), 0);
  if (suma !== 100) err(ctx, `los pesos de dominios suman ${suma}, deben sumar 100`);
}
for (const id of ACTIVOS) if (!examenes.find(e => e.id === id)) err('contenido/examenes.json', `falta el examen ${id}`);

// ---------- analogias (comunes a todos los examenes) ----------
const analogiasRaw = leerJSON(path.join(CONT, 'analogias.json'));
const analogias = (analogiasRaw && analogiasRaw.modulos) || [];
const modPorId = new Map();
const imagenes = new Map();
for (const m of analogias) {
  if (!isStr(m.id)) {
    err('analogias.json', 'modulo sin id');
    continue;
  }
  if (modPorId.has(m.id)) err('analogias.json', `modulo repetido "${m.id}"`);
  modPorId.set(m.id, m);
  if (!isStr(m.imagen)) err(`analogias.json/${m.id}`, 'sin imagen');
  else {
    if (imagenes.has(m.imagen)) warn(`analogias.json/${m.id}`, `imagen "${m.imagen}" repetida con ${imagenes.get(m.imagen)}`);
    imagenes.set(m.imagen, m.id);
  }
  if (!isObj(m.elementos)) err(`analogias.json/${m.id}`, 'sin elementos');
}

// ---------- validadores de piezas (genericos) ----------
function validaOpcionesCorrectas(ctx, q, { exigeSeleccion }) {
  if (!isObj(q.opciones) || Object.keys(q.opciones).length < 2) {
    err(ctx, 'opciones ausentes o menos de 2');
    return false;
  }
  const claves = Object.keys(q.opciones);
  for (const k of claves) if (!isStr(q.opciones[k])) err(ctx, `opcion ${k} vacia`);
  if (!isArr(q.correctas) || !q.correctas.length) {
    err(ctx, 'correctas ausente o vacia');
    return false;
  }
  for (const c of q.correctas) if (!claves.includes(c)) err(ctx, `correcta "${c}" no esta en opciones (${claves.join(',')})`);
  if (new Set(q.correctas).size !== q.correctas.length) err(ctx, 'correctas con letras repetidas');
  if (exigeSeleccion) {
    if (!Number.isInteger(q.seleccion) || q.seleccion < 1) err(ctx, 'seleccion debe ser entero >= 1');
    else if (q.seleccion !== q.correctas.length) err(ctx, `seleccion (${q.seleccion}) != cantidad de correctas (${q.correctas.length})`);
  }
  return true;
}

const tokens = txt =>
  new Set(
    String(txt)
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/s+/)
      .filter(w => w.length > 2)
  );
const jaccard = (a, b) => {
  let i = 0;
  for (const x of a) if (b.has(x)) i++;
  return i / (a.size + b.size - i || 1);
};
const SOLAPE_MAX = 0.6; // similitud de palabras a partir de la cual un enunciado reservado se considera casi igual a otro

// ---------- procesar un examen: lecciones + banco + medicion -> objeto de datos ----------
function procesarExamen(ex, generado) {
  const EX = ex.id;
  const cant = CANT[EX];
  const dominios = new Set((ex.dominios || []).map(d => d.id));
  const antesExamen = errores.length;

  // Los ids solo tienen que ser unicos dentro de un examen: el avance se guarda por examen.
  const idsVistos = new Map(); // id -> origen
  const registrarId = (id, origen) => {
    if (!isStr(id)) {
      err(origen, 'id vacio o ausente');
      return false;
    }
    if (idsVistos.has(id)) {
      err(origen, `id repetido "${id}" (ya existe en ${idsVistos.get(id)})`);
      return false;
    }
    idsVistos.set(id, origen);
    return true;
  };

  // modulos del examen (analogias.json) en el orden oficial
  const ORD = ORDEN[EX] || [];
  const modulosAnalog = analogias.filter(m => isArr(m.examenes) && m.examenes.includes(EX)).map(m => m.id);
  for (const id of ORD) if (!modPorId.has(id)) err(`ORDEN_${EX}`, `"${id}" no existe en analogias.json`);
  const orden = ORD.filter(id => modPorId.has(id));
  for (const id of modulosAnalog) {
    if (!ORD.includes(id)) {
      warn('analogias.json', `modulo ${EX} "${id}" no esta en ORDEN_${EX} de build.mjs; se agrega al final`);
      orden.push(id);
    }
  }
  for (const id of ORD) {
    if (modPorId.has(id) && !modulosAnalog.includes(id))
      warn('analogias.json', `"${id}" esta en ORDEN_${EX} pero no lista ${EX} en "examenes"`);
  }
  const ultimoModulo = orden[orden.length - 1];

  // traduccion opcional al espanol (enunciado_es + opciones_es): la app la muestra con el boton de la bandera
  const tradStats = { mini: { total: 0, con: 0 }, banco: { total: 0, con: 0 }, medicion: { total: 0, con: 0 }, parciales: [] };
  function validaTraduccion(ctx, q, cat) {
    const st = tradStats[cat];
    st.total++;
    const tieneEnun = q.enunciado_es !== undefined,
      tieneOp = q.opciones_es !== undefined;
    if (tieneEnun && !isStr(q.enunciado_es)) err(ctx, 'enunciado_es debe ser texto no vacio');
    if (tieneOp) {
      if (!isObj(q.opciones_es)) err(ctx, 'opciones_es debe ser un objeto con las mismas claves que opciones');
      else if (isObj(q.opciones)) {
        const a = Object.keys(q.opciones).sort(),
          b = Object.keys(q.opciones_es).sort();
        if (a.join(',') !== b.join(','))
          err(ctx, `opciones_es tiene las claves (${b.join(',')}) y opciones (${a.join(',')}): deben ser las mismas`);
        for (const k of b) if (!isStr(q.opciones_es[k])) err(ctx, `opciones_es.${k} vacia`);
      }
    }
    if (tieneEnun && tieneOp) st.con++;
    else if (tieneEnun || tieneOp) tradStats.parciales.push(`${ctx} (solo ${tieneEnun ? 'enunciado_es' : 'opciones_es'})`);
  }

  function validaPreguntaExamen(ctx, q, { banco, cat }) {
    if (!isStr(q.enunciado)) err(ctx, 'sin enunciado');
    validaOpcionesCorrectas(ctx, q, { exigeSeleccion: true });
    validaTraduccion(ctx, q, cat);
    if (!dominios.has(q.dominio)) err(ctx, `dominio "${q.dominio}" no existe en examenes.json`);
    if (!isStr(q.palabra_decisiva)) warn(ctx, 'sin palabra_decisiva');
    if (!isStr(q.explicacion)) err(ctx, 'sin explicacion');
    if (!isStr(q.regla)) warn(ctx, 'sin regla');
    if (!isObj(q.distractores)) warn(ctx, 'sin distractores');
    else if (isObj(q.opciones) && isArr(q.correctas)) {
      const claves = Object.keys(q.opciones);
      for (const k of Object.keys(q.distractores)) {
        if (!claves.includes(k)) err(ctx, `distractor "${k}" no esta en opciones`);
        else if (q.correctas.includes(k)) warn(ctx, `distractor "${k}" es una opcion correcta`);
      }
      for (const k of claves.filter(k => !q.correctas.includes(k))) {
        if (!isStr(q.distractores[k])) warn(ctx, `falta explicar por que falla la opcion ${k}`);
      }
    }
    if (!banco && !isStr(q.fuente)) warn(ctx, 'sin fuente');
  }

  // ---------- lecciones ----------
  const lecciones = {}; // id -> leccion valida
  const leccionesInvalidas = [];
  const archivosLec = listarJSON(path.join(CONT, 'lecciones', EX));
  for (const file of archivosLec) {
    const nombre = path.basename(file, '.json');
    const ctxF = rel(file);
    const antes = errores.length;
    const L = leerJSON(file);
    if (!L) {
      leccionesInvalidas.push(nombre);
      continue;
    }
    if (L.modulo !== nombre) err(ctxF, `"modulo" (${L.modulo}) no coincide con el nombre del archivo (${nombre})`);
    if (!modPorId.has(L.modulo)) err(ctxF, `modulo "${L.modulo}" no existe en analogias.json`);
    else if (!orden.includes(L.modulo)) err(ctxF, `modulo "${L.modulo}" no pertenece al examen ${EX} (analogias.json)`);
    if (L.examen !== EX) err(ctxF, `"examen" debe ser ${EX} (es ${L.examen})`);
    if (lecciones[L.modulo]) err(ctxF, `ya hay otra leccion para el modulo ${L.modulo}`);
    const posEsperada = orden.indexOf(L.modulo) + 1;
    if (posEsperada && L.orden !== posEsperada) warn(ctxF, `"orden" es ${L.orden}, segun la especificacion deberia ser ${posEsperada}`);
    if (!isStr(L.titulo)) err(ctxF, 'sin titulo');
    if (!isStr(L.imagen)) err(ctxF, 'sin imagen');
    else if (modPorId.has(L.modulo) && modPorId.get(L.modulo).imagen !== L.imagen)
      warn(ctxF, `imagen "${L.imagen}" distinta a la de analogias.json ("${modPorId.get(L.modulo).imagen}")`);
    if (!isArr(L.dominios) || !L.dominios.length) err(ctxF, 'sin dominios');
    else for (const d of L.dominios) if (!dominios.has(d)) err(ctxF, `dominio "${d}" no existe`);
    if (!isStr(L.objetivo)) err(ctxF, 'sin objetivo');

    // calentamiento
    if (!isArr(L.calentamiento)) err(ctxF, 'calentamiento ausente');
    else {
      if (fuera(L.calentamiento.length, cant.calentamiento))
        warn(ctxF, `calentamiento tiene ${L.calentamiento.length} (deben ser ${rng(cant.calentamiento)})`);
      L.calentamiento.forEach((c, i) => {
        const ctx = `${ctxF}/calentamiento[${i}]`;
        registrarId(c.id, ctx);
        if (!isStr(c.pregunta)) err(ctx, 'sin pregunta');
        validaOpcionesCorrectas(ctx, c, { exigeSeleccion: false });
        if (!isStr(c.explicacion)) err(ctx, 'sin explicacion');
      });
    }
    // tarjetas
    const idsTarjeta = new Set();
    if (!isArr(L.tarjetas)) err(ctxF, 'tarjetas ausente');
    else {
      if (fuera(L.tarjetas.length, cant.tarjetas)) warn(ctxF, `tarjetas tiene ${L.tarjetas.length} (deben ser ${rng(cant.tarjetas)})`);
      L.tarjetas.forEach((t, i) => {
        const ctx = `${ctxF}/tarjetas[${i}]`;
        registrarId(t.id, ctx);
        idsTarjeta.add(t.id);
        if (!isStr(t.titulo)) err(ctx, 'sin titulo');
        if (!isStr(t.analogia)) err(ctx, 'sin analogia');
        if (!isStr(t.concepto)) err(ctx, 'sin concepto');
        if (!isStr(t.fuente) || !/^https?:\/\//.test(t.fuente)) warn(ctx, 'sin fuente (URL)');
        // tecnico (opcional): { orden | base, opcional, detalle }, listas de textos "Nombre → explicacion"
        if (t.tecnico !== undefined) {
          const c = t.tecnico || {},
            ks = Object.keys(c);
          if (ks.some(k => !['orden', 'base', 'opcional', 'detalle'].includes(k) || !isArr(c[k]) || !c[k].length || !c[k].every(isStr)))
            err(ctx, 'tecnico mal formado');
          if (!c.orden === !c.base) err(ctx, 'tecnico debe llevar orden o base (uno de los dos)');
        }
      });
    }
    // practica
    if (!isArr(L.practica)) err(ctxF, 'practica ausente');
    else {
      if (fuera(L.practica.length, cant.practica)) warn(ctxF, `practica tiene ${L.practica.length} (deben ser ${rng(cant.practica)})`);
      L.practica.forEach((p, i) => {
        const ctx = `${ctxF}/practica[${i}]`;
        registrarId(p.id, ctx);
        if (!idsTarjeta.has(p.despues_de)) err(ctx, `despues_de "${p.despues_de}" no es una tarjeta de esta leccion`);
        if (!isStr(p.pregunta_libre)) err(ctx, 'sin pregunta_libre');
        if (!isStr(p.respuesta)) err(ctx, 'sin respuesta');
        if (!isStr(p.nucleo)) warn(ctx, 'sin nucleo');
      });
    }
    // pares
    if (!isArr(L.pares)) err(ctxF, 'pares ausente');
    else {
      if (fuera(L.pares.length, cant.pares)) warn(ctxF, `pares tiene ${L.pares.length} (deben ser ${rng(cant.pares)})`);
      L.pares.forEach((p, i) => {
        const ctx = `${ctxF}/pares[${i}]`;
        for (const k of ['a', 'b', 'a_es', 'b_es', 'como_distinguir']) if (!isStr(p[k])) err(ctx, `sin ${k}`);
      });
    }
    // mini examen
    if (!isArr(L.mini_examen)) err(ctxF, 'mini_examen ausente');
    else {
      if (fuera(L.mini_examen.length, cant.mini)) warn(ctxF, `mini_examen tiene ${L.mini_examen.length} (deben ser ${rng(cant.mini)})`);
      if (!L.mini_examen.some(q => q.seleccion > 1)) warn(ctxF, 'mini_examen sin ninguna pregunta de seleccion multiple ("Select TWO")');
      L.mini_examen.forEach((q, i) => {
        const ctx = `${ctxF}/mini_examen[${i}]`;
        registrarId(q.id, ctx);
        validaPreguntaExamen(ctx, q, { banco: false, cat: 'mini' });
      });
    }
    // reglas
    if (!isArr(L.reglas) || !L.reglas.every(isStr)) err(ctxF, 'reglas ausente o con elementos vacios');
    else if (fuera(L.reglas.length, cant.reglas)) warn(ctxF, `reglas tiene ${L.reglas.length} (deben ser ${rng(cant.reglas)})`);
    // avance
    if (L.modulo === ultimoModulo) {
      // el ultimo modulo invita a la Parte 2; no lleva avance_siguiente
    } else if (!isObj(L.avance_siguiente) || !isStr(L.avance_siguiente.pregunta)) warn(ctxF, 'sin avance_siguiente.pregunta');
    else {
      if (!modPorId.has(L.avance_siguiente.modulo)) err(ctxF, `avance_siguiente.modulo "${L.avance_siguiente.modulo}" no existe`);
      else {
        const sig = orden[orden.indexOf(L.modulo) + 1];
        if (sig && sig !== L.avance_siguiente.modulo)
          warn(ctxF, `avance_siguiente apunta a ${L.avance_siguiente.modulo}, el siguiente en el orden es ${sig}`);
      }
    }
    if (L.elementos_nuevos !== undefined && !isObj(L.elementos_nuevos)) warn(ctxF, 'elementos_nuevos deberia ser objeto');
    if (errores.length > antes) {
      leccionesInvalidas.push(nombre);
      continue;
    } // no entra a la app
    lecciones[L.modulo] = L;
  }

  // ---------- banco de preguntas ----------
  const banco = [];
  const bancoStats = { total: 0, vigente: 0, actualizada: 0, retirada: 0, fuera_alcance: 0 };
  const medicion = []; // preguntas reservadas para la medicion en frio
  const fallosTH = []; // ids de practica fallados por Hector en Tutorials Dojo (resultado_hector), solo banco usable
  const medStats = { total: 0, vigente: 0, actualizada: 0, retirada: 0, archivos: [], multiples: 0, porDominio: {} };
  const archivosBanco = listarJSON(path.join(CONT, 'preguntas', EX));
  const idsBanco = new Set();
  const parConPend = [];
  for (const file of archivosBanco) {
    const ctxF = rel(file);
    const B = leerJSON(file);
    if (!B) continue;
    const arr = isArr(B) ? B : B.preguntas;
    if (!isArr(arr)) {
      err(ctxF, 'no tiene "preguntas" (array)');
      continue;
    }
    // uso del archivo: ausente = banco de practica; "medicion" = reservado para la medicion en frio
    const esMed = !isArr(B) && B.uso === USO_MEDICION;
    if (!isArr(B) && B.uso !== undefined && B.uso !== USO_MEDICION)
      err(ctxF, `"uso" de la raiz debe ser "${USO_MEDICION}" o no existir (es "${B.uso}")`);
    if (/^medicion-/i.test(path.basename(file)) && !esMed)
      err(ctxF, `un archivo medicion-*.json debe llevar "uso": "${USO_MEDICION}" en la raiz`);
    if (esMed) medStats.archivos.push(path.basename(file));
    const st = esMed ? medStats : bancoStats;
    arr.forEach((q, i) => {
      const ctx = `${ctxF}/${q && q.id ? q.id : 'preguntas[' + i + ']'}`;
      st.total++;
      const antes = errores.length;
      if (!registrarId(q.id, ctx)) return;
      idsBanco.add(q.id);
      if (q.estado === 'fuera_alcance') q.fuera_alcance = true; // estado y marca equivalentes (DVA usa el estado)
      if (esMed) {
        if (q.uso !== USO_MEDICION) err(ctx, `en un banco de medicion cada pregunta lleva "uso": "${USO_MEDICION}"`);
        if (q.fuera_alcance) err(ctx, 'una pregunta reservada para la medicion no puede ser fuera_alcance');
      } else if (q.uso !== undefined) err(ctx, `"uso": "${q.uso}" solo se admite en archivos con "uso": "${USO_MEDICION}" en la raiz`);
      validaPreguntaExamen(ctx, q, { banco: true, cat: esMed ? 'medicion' : 'banco' });
      if (!isArr(q.modulos) || !q.modulos.length) err(ctx, 'sin modulos[]');
      else
        for (const m of q.modulos) {
          if (!modPorId.has(m)) err(ctx, `modulo "${m}" no existe en analogias.json`);
          else if (!orden.includes(m)) warn(ctx, `modulo "${m}" no pertenece al examen ${EX} (analogias.json)`);
        }
      if (!ESTADOS_BANCO.includes(q.estado)) err(ctx, `estado "${q.estado}" no valido (${ESTADOS_BANCO.join('|')})`);
      else {
        st[q.estado]++;
        if (q.estado === 'actualizada' && !isStr(q.nota_actualizacion)) warn(ctx, 'actualizada sin nota_actualizacion');
      }
      if (q.fuera_alcance && !esMed && q.estado !== 'fuera_alcance') bancoStats.fuera_alcance++;
      if (q.par_con) parConPend.push([ctx, q.par_con]);
      if (errores.length > antes) return;
      if (q.estado === 'retirada') return; // no se usa en la app
      if (!esMed && !q.fuera_alcance && (q.resultado_hector === 'incorrecta' || q.resultado_hector === 'omitida')) fallosTH.push(q.id);
      (esMed ? medicion : banco).push({
        id: q.id,
        dominio: q.dominio,
        modulos: q.modulos,
        seleccion: q.seleccion,
        enunciado: q.enunciado,
        opciones: q.opciones,
        correctas: q.correctas,
        ...(q.enunciado_es ? { enunciado_es: q.enunciado_es } : {}),
        ...(q.opciones_es ? { opciones_es: q.opciones_es } : {}),
        palabra_decisiva: q.palabra_decisiva || '',
        explicacion: q.explicacion,
        distractores: q.distractores || {},
        regla: q.regla || '',
        ...(q.explicacion_detalle ? { explicacion_detalle: q.explicacion_detalle } : {}),
        ...(q.distractores_detalle ? { distractores_detalle: q.distractores_detalle } : {}),
        estado: q.estado,
        nota_actualizacion: q.nota_actualizacion || '',
        fuera_alcance: !!q.fuera_alcance,
        par_con: q.par_con || '',
        referencias: q.referencias || [],
        ...(esMed ? { uso: USO_MEDICION } : {})
      });
      if (esMed) {
        medStats.porDominio[q.dominio] = (medStats.porDominio[q.dominio] || 0) + 1;
        if (q.seleccion > 1) medStats.multiples++;
      }
    });
  }
  for (const [ctx, par] of parConPend) if (!idsBanco.has(par)) err(ctx, `par_con "${par}" no existe en el banco`);

  // ---------- banco reservado para la medicion en frio: cuotas y solapes ----------
  // Reparto por peso de dominio para N_MEDICION preguntas (mismo metodo que arma la app: partes enteras + mayores restos).
  const cuotasMed = (() => {
    const t = (ex.dominios || []).map(d => ({ id: d.id, f: (N_MEDICION * d.peso) / 100 }));
    t.forEach(x => {
      x.n = Math.floor(x.f);
    });
    const falta = N_MEDICION - t.reduce((a, x) => a + x.n, 0);
    t.slice()
      .sort((a, b) => b.f - b.n - (a.f - a.n))
      .slice(0, Math.max(0, falta))
      .forEach(x => {
        x.n++;
      });
    return Object.fromEntries(t.map(x => [x.id, x.n]));
  })();
  if (medStats.archivos.length) {
    if (medicion.length < N_MEDICION)
      warn('medicion', `hay ${medicion.length} preguntas reservadas validas; el escalon necesita ${N_MEDICION}`);
    for (const [d, n] of Object.entries(cuotasMed)) {
      const hay = medStats.porDominio[d] || 0;
      if (hay < n) warn('medicion', `${d} tiene ${hay} preguntas reservadas; el reparto por peso para ${N_MEDICION} pide ${n}`);
    }
    // enunciados casi iguales: contra el banco de practica, los mini examenes de las lecciones y entre si
    const otros = [
      ...banco.map(q => [q.id, q.enunciado]),
      ...Object.values(lecciones).flatMap(l => l.mini_examen.map(q => [q.id, q.enunciado]))
    ].map(([id, e]) => [id, tokens(e)]);
    const prop = medicion.map(q => [q.id, tokens(q.enunciado)]);
    prop.forEach(([id, t], i) => {
      for (const [oid, ot] of otros) {
        const j = jaccard(t, ot);
        if (j > SOLAPE_MAX) warn(id, `enunciado casi igual a ${oid} (similitud ${Math.round(j * 100)} %)`);
      }
      for (let k = i + 1; k < prop.length; k++) {
        const j = jaccard(t, prop[k][1]);
        if (j > SOLAPE_MAX) warn(id, `enunciado casi igual a ${prop[k][0]} (similitud ${Math.round(j * 100)} %)`);
      }
    });
  }

  // ---------- armar salida ----------
  const modulosSalida = orden.map((id, i) => {
    const a = modPorId.get(id);
    const L = lecciones[id];
    return {
      id,
      nombre: a.nombre,
      imagen: a.imagen,
      orden: i + 1,
      distingue: a.distingue || '',
      elementos: a.elementos,
      tiene_leccion: !!L,
      titulo: L ? L.titulo : a.nombre
    };
  });
  const disponibles = modulosSalida.filter(m => m.tiene_leccion).length;
  const faltan = modulosSalida.filter(m => !m.tiene_leccion).map(m => m.id);
  const usablesSim = banco.filter(q => !q.fuera_alcance);
  const porDom = {};
  for (const q of usablesSim) porDom[q.dominio] = (porDom[q.dominio] || 0) + 1;

  const salida = {
    generado,
    examen: ex,
    modulos: modulosSalida,
    lecciones,
    banco,
    ...(fallosTH.length ? { fallosTH } : {}), // ids que Hector fallo en Tutorials Dojo (boton opcional de repaso)
    medicion // reservadas: solo las usa el escalon "medicion en frio"
  };
  return {
    ex,
    salida,
    orden,
    modulosSalida,
    disponibles,
    faltan,
    lecciones,
    leccionesInvalidas,
    archivosLec,
    banco,
    bancoStats,
    medicion,
    medStats,
    cuotasMed,
    usablesSim,
    porDom,
    tradStats,
    nIds: idsVistos.size,
    nErrores: errores.length - antesExamen
  };
}

// ---------- glosario de siglas (compartido por todos los examenes) ----------
// contenido/glosario.json: { "SIGLA": { nombre, que, por_confirmar? }, "_ignorar": [tokens que NO son siglas] }.
// La app expande cada aparicion al RENDERIZAR ("S3 (Simple Storage Service: guarda archivos como objetos)"); el contenido no se edita.
const glosarioRaw = fs.existsSync(path.join(CONT, 'glosario.json')) ? leerJSON(path.join(CONT, 'glosario.json')) : null;
const glosario = {};
const glosarioIgnorar = new Set();
let glosarioPorConfirmar = 0;
if (glosarioRaw && isObj(glosarioRaw)) {
  for (const [k, v] of Object.entries(glosarioRaw)) {
    if (k === '_ignorar') {
      if (isArr(v)) v.forEach(x => glosarioIgnorar.add(x));
      else err('glosario.json', '_ignorar debe ser una lista');
      continue;
    }
    if (k.startsWith('_')) continue;
    if (!isObj(v) || !isStr(v.nombre) || !isStr(v.que)) {
      err('glosario.json/' + k, 'cada sigla necesita "nombre" y "que" (texto no vacio)');
      continue;
    }
    glosario[k] = { nombre: v.nombre.trim(), que: v.que.trim() };
    if (v.por_confirmar === true) {
      glosario[k].pc = 1;
      glosarioPorConfirmar++;
    }
  }
} else if (!glosarioRaw) avisos.push('[AVISO] glosario: no existe contenido/glosario.json (la app no expandira siglas)');
// Siglas nuevas en el contenido que no estan en el glosario (para futuras certificaciones): solo AVISO, tambien con --estricto.
const siglasNuevas = new Map();
{
  const SKIPK = new Set([
    'id',
    'modulo',
    'examen',
    'par_con',
    'imagen',
    'dominios',
    'correctas',
    'dominio',
    'uso',
    'estado',
    'resultado_hector',
    'orden',
    'version'
  ]);
  const reSig = /(?<![\w.\/-])([A-Z][A-Z0-9]{1,7})s?(?![\w])/g;
  const recorre = (v, k, f) => {
    if (typeof v === 'string') {
      if (SKIPK.has(k)) return;
      for (const m of v.matchAll(reSig)) {
        const t = m[1];
        if (glosario[t] || glosarioIgnorar.has(t) || /^[A-Z]\d+$/.test(t) || /^\d/.test(t)) continue;
        if (!siglasNuevas.has(t)) siglasNuevas.set(t, f);
      }
    } else if (isArr(v)) v.forEach(x => recorre(x, k, f));
    else if (isObj(v)) for (const [kk, x] of Object.entries(v)) recorre(x, kk, f);
  };
  const archivos = [path.join(CONT, 'analogias.json')];
  for (const sub of ['lecciones', 'preguntas']) {
    const d = path.join(CONT, sub);
    if (!fs.existsSync(d)) continue;
    for (const e of fs.readdirSync(d)) {
      const dd = path.join(d, e);
      if (fs.statSync(dd).isDirectory()) archivos.push(...listarJSON(dd));
    }
  }
  for (const f of archivos) {
    if (!fs.existsSync(f)) continue;
    try {
      recorre(JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')), '', rel(f));
    } catch (e) {
      /* ya lo reporta el build */
    }
  }
  if (siglasNuevas.size)
    avisos.push(
      `[AVISO] glosario: ${siglasNuevas.size} sigla(s) en el contenido sin entrada en contenido/glosario.json (agregalas con nombre y que, o a "_ignorar" si no son siglas; no es error ni con --estricto): ` +
        [...siglasNuevas.entries()].map(([t, f]) => t + ' (' + path.basename(f) + ')').join(', ')
    );
}

const generado = new Date().toISOString();
const resultados = ACTIVOS.map(id => examenes.find(e => e.id === id))
  .filter(Boolean)
  .map(ex => procesarExamen(ex, generado));

// ---------- indice liviano ----------
// data/indice.js es, con examenes.js y glosario.js, lo unico que la app carga al abrir. Por examen lleva lo justo para que
// inicio, contadores, repaso vencido, plan, semana, saneamiento y sincronizacion den los mismos numeros SIN el contenido.
// Lo lee datosLigeros() de app/js/core.js: si cambia el formato aqui, cambiarlo alla.
//   modulos  [{ id, nombre, imagen, orden, tiene_leccion, titulo }]
//   lec      { <modulo>: [dominios, nº de reglas, nº de tarjetas, [[tarjeta (posicion), id de practica]]] }
//   q        [[grupo, dominio, modulos | null, fuera (0/1), [ids]]]   grupo: '' banco, '*' medicion, <modulo> mini examen
//   th       ids de fallosTH   ·   extra: otros archivos data/<examen>-*.js que se cargan junto con el examen
function indiceDe(S) {
  const grupos = new Map(),
    lec = {};
  const anota = (g, q) => {
    const clave = [g, q.dominio, q.modulos || null, q.fuera_alcance ? 1 : 0],
      k = JSON.stringify(clave);
    if (!grupos.has(k)) grupos.set(k, [...clave, []]);
    grupos.get(k)[4].push(q.id);
  };
  S.banco.forEach(q => anota('', q));
  S.medicion.forEach(q => anota('*', q));
  for (const [id, L] of Object.entries(S.lecciones)) {
    L.mini_examen.forEach(q => anota(id, q));
    const tj = L.tarjetas.map(t => t.id);
    lec[id] = [L.dominios, (L.reglas || []).length, tj.length, L.practica.map(p => [tj.indexOf(p.despues_de), p.id])];
  }
  const pre = S.examen.id.toLowerCase() + '-';
  const extra = fs
    .readdirSync(path.join(ROOT, 'app', 'data'))
    .filter(f => f.startsWith(pre) && f.endsWith('.js'))
    .sort();
  return {
    modulos: S.modulos.map(({ id, nombre, imagen, orden, tiene_leccion, titulo }) => ({
      id,
      nombre,
      imagen,
      orden,
      tiene_leccion,
      titulo
    })),
    lec,
    q: [...grupos.values()],
    ...(S.fallosTH ? { th: S.fallosTH } : {}),
    ...(extra.length ? { extra } : {})
  };
}
const indice = { generado, ex: Object.fromEntries(resultados.map(r => [r.ex.id, indiceDe(r.salida)])) };

if (!SOLO_VALIDAR) {
  fs.mkdirSync(OUT, { recursive: true });
  const cab = '// Generado por tools/build.mjs - NO editar a mano. Regenerar con: node tools/build.mjs\n';
  const escribe = (nombre, variable, obj) => {
    fs.writeFileSync(path.join(OUT, nombre), cab + `window.${variable} = ${JSON.stringify(obj)};\n`, 'utf8');
  };
  escribe('examenes.js', 'DATA_EXAMENES', {
    generado,
    activos: ACTIVOS,
    examenes: examenes.map(e => ({
      id: e.id,
      codigo: e.codigo,
      nombre: e.nombre,
      preguntas: e.preguntas,
      puntuadas: e.puntuadas,
      minutos: e.minutos,
      aprobacion: e.aprobacion,
      dominios: e.dominios,
      nota: e.nota || ''
    }))
  });
  for (const r of resultados) escribe(r.ex.id.toLowerCase() + '.js', 'DATA_' + r.ex.id, r.salida);
  escribe('indice.js', 'DATA_INDICE', indice);
  escribe('glosario.js', 'DATA_GLOSARIO', glosario); // una sola vez, compartido por todos los examenes
  // Version en ingles: app/data/en/ (la app la pide solo si se elige English). Ver tools/ingles.mjs
  if (fs.existsSync(path.join(CONT, 'en'))) {
    const en = armarIngles({ cont: CONT, data: path.join(ROOT, 'app', 'data'), examenes, analogias, resultados, glosario });
    fs.mkdirSync(path.join(OUT, 'en'), { recursive: true });
    en.archivos.forEach(a => escribe('en/' + a.nombre, a.variable, a.datos));
    en.avisos.forEach(a => avisos.push('[AVISO] ingles: ' + a));
  }
}

// ---------- resumen ----------
const linea = (t = '') => console.log(t);
linea('== EstudioAWS build ==');
linea(`Contenido:  ${rel(CONT)}`);
linea(
  `Salida:     ${SOLO_VALIDAR ? '(solo validar, no se escribio)' : rel(OUT) + '/ (examenes.js, indice.js, glosario.js, ' + resultados.map(r => r.ex.id.toLowerCase() + '.js').join(', ') + ')'}`
);
linea(`Examenes:   ${examenes.map(e => e.id + (ACTIVOS.includes(e.id) ? '*' : '')).join(', ')}  (* = activo)`);
linea(
  `Indice:     ${Math.round(Buffer.byteLength(JSON.stringify(indice)) / 1024)} KB (lo que la app carga al abrir en lugar de los examenes)`
);
linea(
  `Glosario:   ${Object.keys(glosario).length} siglas (${glosarioPorConfirmar} por confirmar), ${glosarioIgnorar.size} ignoradas, ${siglasNuevas.size} sin glosario`
);
for (const r of resultados) {
  const { ex } = r,
    EX = ex.id;
  linea();
  linea(`---- ${EX} (${ex.codigo}) ----  ${r.nErrores ? 'ERRORES: ' + r.nErrores : 'sin errores'}`);
  linea(`Modulos ${EX}: ${r.modulosSalida.length} en analogias.json`);
  linea(
    `Lecciones:   ${r.disponibles}/${r.modulosSalida.length} validas  (archivos leidos: ${r.archivosLec.length}${r.leccionesInvalidas.length ? ', con errores: ' + r.leccionesInvalidas.join(', ') : ''})`
  );
  if (r.faltan.length) linea(`  En preparacion (${r.faltan.length}): ${r.faltan.join(', ')}`);
  linea(
    `Banco:      ${r.bancoStats.total} preguntas leidas -> vigente ${r.bancoStats.vigente}, actualizada ${r.bancoStats.actualizada}, retirada ${r.bancoStats.retirada} (no se usa), fuera de alcance ${r.bancoStats.fuera_alcance} (solo practica opcional)`
  );
  linea(
    `  Usables en simulacros: ${r.usablesSim.length}  por dominio: ${Object.keys(r.porDom)
      .sort()
      .map(d => d + '=' + r.porDom[d])
      .join(' ')}`
  );
  const minis = Object.values(r.lecciones).reduce((a, l) => a + l.mini_examen.length, 0);
  linea(`  Mini examenes de lecciones (tambien alimentan simulacros): ${minis}`);
  if (r.usablesSim.length + minis < (ex.preguntas || 65))
    linea(`  NOTA: menos de ${ex.preguntas || 65} preguntas en total; el simulacro completo se armara con las disponibles.`);
  linea(
    `Medicion en frio (reservadas): ${r.medicion.length} preguntas de ${r.medStats.total} leidas en ${r.medStats.archivos.length} archivo(s)${r.medStats.archivos.length ? ' [' + r.medStats.archivos.join(', ') + ']' : ''}`
  );
  if (r.medStats.archivos.length) {
    linea(
      `  por dominio: ${Object.keys(r.medStats.porDominio)
        .sort()
        .map(d => d + '=' + r.medStats.porDominio[d] + '/' + (r.cuotasMed[d] ?? '?'))
        .join(' ')}  (hay/cuota para ${N_MEDICION})  ·  seleccion multiple: ${r.medStats.multiples}`
    );
    linea(
      `  NO entran en lecciones, repaso ni simulacros de practica; solo en el escalon "medicion en frio" (${r.medicion.length >= N_MEDICION ? 'completo, no faltan preguntas' : 'faltan ' + (N_MEDICION - r.medicion.length)})`
    );
  } else
    linea(
      `  (sin banco reservado: la medicion en frio mostrara "Faltan N preguntas nuevas"; agrega contenido/preguntas/${EX}/medicion-*.json)`
    );
  const tt = Object.values(r.tradStats)
      .filter(isObj)
      .filter(x => 'total' in x),
    total = tt.reduce((a, x) => a + x.total, 0),
    con = tt.reduce((a, x) => a + x.con, 0);
  linea(
    `Traduccion al espanol (enunciado_es + opciones_es): ${con}/${total} preguntas  [mini examenes ${r.tradStats.mini.con}/${r.tradStats.mini.total}, banco ${r.tradStats.banco.con}/${r.tradStats.banco.total}, medicion ${r.tradStats.medicion.con}/${r.tradStats.medicion.total}]`
  );
  if (con < total)
    avisos.push(
      `[AVISO] traduccion ${EX}: faltan ${total - con} de ${total} preguntas por traducir (la app no muestra el boton en esas; no es error ni con --estricto)`
    );
  if (r.tradStats.parciales.length)
    avisos.push(
      `[AVISO] traduccion incompleta ${EX} (falta uno de los dos campos; no se muestra el boton si falta el enunciado): ${r.tradStats.parciales.join('; ')}`
    );
  linea(`Ids unicos revisados: ${r.nIds}`);
}
linea();
linea(`Total ids unicos revisados (por examen): ${resultados.map(r => r.ex.id + ' ' + r.nIds).join(', ')}`);
if (avisos.length) {
  linea();
  linea(`Avisos (${avisos.length}):`);
  avisos.forEach(a => linea('  ' + a));
}
if (errores.length) {
  linea();
  linea(`ERRORES (${errores.length}):`);
  errores.forEach(e => linea('  ' + e));
}
linea();
linea(
  errores.length ? `RESULTADO: CON ERRORES (${errores.length}). Las lecciones con error no se incluyeron.` : 'RESULTADO: OK, sin errores.'
);
process.exit(errores.length ? 1 : 0);
