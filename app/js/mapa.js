/* EstudioAWS - mapa ilustrado de la ciudad. Cada tema es un edificio dibujado según su analogía (EDIF, por id de módulo) y cada
   zona del examen, una calle. El ambiente cambia por examen (AMBIENTE); los que aún no tienen usan el mapa simple de screens.js. */
(function () {
'use strict';
const EA = window.EA, esc = EA.esc;
const M = EA.Mapa = {};
const AMBIENTE = {
  SCS: { clase: 'amb-muralla', titulo: 'Ciudad amurallada', lema: 'Cada edificio que ganas enciende la noche.' }
};
M.tiene = id => !!AMBIENTE[id];

// ---------- piezas de dibujo (lienzo de 100 x 90; el suelo está en y = 90) ----------
const n = x => Math.round(x * 10) / 10;
const R = (x, y, w, h, f, rx) => '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" fill="' + f + '"' + (rx ? ' rx="' + rx + '"' : '') + '/>';
const P = (d, f, s, sw) => '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + '/>';
const C = (x, y, r, f) => '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + r + '" fill="' + f + '"/>';
const L = (x, y, w, h, rx) => '<rect class="luz" x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + (rx == null ? 1 : rx) + '"/>'; // ventana: se enciende al ganar
const LL = (x, y, cols, filas, w, h, dx, dy) => { let s = ''; for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) s += L(x + c * dx, y + f * dy, w, h); return s; };
const T = (x, y, t, z, f) => '<text x="' + x + '" y="' + y + '" font-size="' + z + '" font-weight="800" text-anchor="middle" fill="' + f + '" font-family="system-ui,sans-serif">' + t + '</text>';
const toldo = (x, y, w, a, b) => { let s = ''; const k = 5, p = w / k; for (let i = 0; i < k; i++) s += P('M' + n(x + i * p) + ' ' + y + 'h' + n(p) + 'v6a' + n(p / 2) + ' ' + n(p / 2) + ' 0 0 1 -' + n(p) + ' 0z', i % 2 ? b : a); return s; };
const carro = (x, y, f) => P('M' + x + ' ' + y + 'v-6l4 -1 4 -6h11l5 6 5 1v6z', f) + P('M' + (x + 9) + ' ' + (y - 8) + 'l2.5 -3.5h3.5v3.5zM' + (x + 17) + ' ' + (y - 8) + 'v-3.5h2l3 3.5z', '#cfe3ff') + C(x + 7, y, 3, '#11152a') + C(x + 22, y, 3, '#11152a');
const casa = (x, y, w, h, f, t) => R(x, y, w, h, f) + P('M' + (x - 3) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - w * .5) + 'L' + (x + w + 3) + ' ' + y + 'z', t);
const columnas = (x, y, w, h, k, f) => { let s = ''; for (let i = 0; i < k; i++) s += R(x + i * (w - 5) / (k - 1), y, 5, h, f); return s; };
const almenas = (x, y, w, f) => { let s = ''; for (let i = x; i < x + w - 2; i += 7) s += R(i, y - 5, 4, 5.5, f); return s; };

const EDIF = M.EDIF = {
  // Detección
  'monitoreo': () => R(12, 38, 76, 52, '#4d6296') + R(12, 34, 76, 6, '#7489c2') + L(20, 46, 60, 24, 2) + P('M24 60h10l5 -9 7 15 6 -10 4 4h20', '', '#d64545', 2.4) + R(44, 74, 12, 16, '#2b3763') + P('M70 34V18', '', '#aab8e6', 2.5) + P('M60 12a11 11 0 0 0 18 8z', '#aab8e6') + C(66, 11, 2.2, '#ff6b6b') + L(20, 75, 14, 7) + L(66, 75, 14, 7),
  'analitica': () => P('M8 90V52l16 -12v12l16 -12v12l16 -12v50z', '#9a6248') + R(60, 24, 9, 66, '#7d4c38') + R(74, 32, 9, 58, '#7d4c38') + R(59, 22, 11, 4, '#c98a6b') + R(73, 30, 11, 4, '#c98a6b') + C(66, 14, 5, '#b9c0d8') + C(73, 9, 6, '#d5daea') + C(81, 21, 5, '#b9c0d8') + LL(14, 58, 3, 1, 9, 9, 14, 0) + R(4, 78, 92, 5, '#2b3150') + R(12, 70, 9, 8, '#ffc23d') + R(34, 70, 9, 8, '#4fc4da') + R(56, 70, 9, 8, '#ffc23d') + R(78, 70, 9, 8, '#4fc4da') + C(12, 86, 3, '#8a93b5') + C(50, 86, 3, '#8a93b5') + C(88, 86, 3, '#8a93b5'),
  'servicios-seguridad': () => R(16, 36, 68, 54, '#3f5fae') + R(12, 32, 76, 6, '#6f8fe0') + R(40, 20, 20, 12, '#3f5fae') + L(43, 13, 6, 7, 2) + '<rect x="51" y="13" width="6" height="7" rx="2" fill="#ff5d5d"/>' + R(24, 41, 52, 11, '#f4f6ff', 2) + T(50, 49.6, 'POLICÍA', 9, '#24408c') + P('M50 56l3 6 6.500 .8 -4.800 4.500 1.300 6.400 -6 -3.200 -6 3.200 1.300 -6.400 -4.800 -4.500 6.500 -.8z', '#ffc23d') + LL(22, 58, 2, 1, 7, 10, 10, 0) + LL(62, 58, 2, 1, 7, 10, 9, 0) + R(43, 77, 14, 13, '#22366e'),
  // Respuesta a incidentes
  'respuesta-incidentes': () => R(18, 28, 64, 62, '#d9e1f2') + R(18, 28, 64, 5, '#a9b7d6') + R(38, 12, 24, 24, '#fff', 3) + P('M47 15h6v6h6v6h-6v6h-6v-6h-6v-6h6z', '#e23f3f') + LL(24, 42, 5, 2, 8, 8, 11, 13) + R(40, 70, 20, 20, '#7f90b8') + L(43, 73, 6, 17, 0) + L(51, 73, 6, 17, 0) + R(66, 74, 22, 12, '#fff', 2) + R(82, 78, 8, 8, '#fff', 1) + P('M73 76h3v3h3v3h-3v3h-3v-3h-3v-3h3z', '#e23f3f') + C(71, 87, 3, '#11152a') + C(85, 87, 3, '#11152a') + R(74, 71, 5, 3, '#4f8dff', 1),
  'recuperacion-desastres': () => casa(20, 46, 44, 44, '#b5774f', '#7e3f33') + LL(27, 54, 2, 1, 11, 11, 18, 0) + R(36, 72, 12, 18, '#5b3227') + P('M66 90V40M76 90V40M66 80h10M66 70h10M66 60h10M66 50h10', '', '#e8c268', 2.4) + R(82, 72, 10, 18, '#e23f3f', 3) + R(85, 67, 4, 5, '#c9d2ea') + P('M89 69q7 1 6 9', '', '#c9d2ea', 2) + P('M54 34c-5 -7 3 -9 1 -17 8 4 11 12 5 17z', '#ff9a3d') + P('M56 34c-2 -4 2 -5 1 -9 4 3 5 7 2 9z', '#ffd35a'),
  // Seguridad de la infraestructura
  'vpc': () => casa(10, 52, 22, 30, '#7f73c4', '#4e4390') + casa(39, 46, 22, 36, '#5fa39a', '#2f6a63') + casa(68, 52, 22, 30, '#c48a5f', '#8a5433') + L(17, 58, 8, 8) + L(46, 53, 8, 8) + L(75, 58, 8, 8) + P('M4 72H40M60 72H96M4 80H40M60 80H96', '', '#d5dcf2', 2) + P('M6 90V68M13 90V68M20 90V68M27 90V68M34 90V68M66 90V68M73 90V68M80 90V68M87 90V68M94 90V68', '', '#d5dcf2', 2.4) + R(38, 66, 5, 24, '#8c98bf') + R(57, 66, 5, 24, '#8c98bf') + P('M43 76H57', '', '#ff5d5d', 3.5) + P('M47 76h3M53 76h2', '', '#fff', 3.5),
  'defensa-perimetral': () => R(24, 46, 52, 38, '#8793b8') + almenas(24, 46, 52, '#8793b8') + R(12, 30, 18, 54, '#a3aed0') + almenas(12, 30, 19, '#a3aed0') + R(70, 30, 18, 54, '#a3aed0') + almenas(70, 30, 19, '#a3aed0') + R(41, 26, 18, 22, '#97a3c7') + almenas(41, 26, 18, '#97a3c7') + P('M50 21V8l11 4 -11 4', '#ff5d5d', '#ff5d5d', 1.5) + L(18, 38, 6, 10, 3) + L(76, 38, 6, 10, 3) + L(47, 32, 6, 9, 3) + P('M40 84V68a10 10 0 0 1 20 0v16z', '#3a2b2b') + P('M45 84V60M50 84V58M55 84V60M40 70H60M40 77H60', '', '#7d6a5a', 1.4) + P('M0 84h38l4 6H0zM62 84h38v6H58z', '#2f6fb5') + P('M4 87h8M20 87h8M70 87h8M86 87h8', '', '#8fc4f5', 1.4) + P('M40 84h20l3 6H37z', '#8a6240'),
  'entrega-contenido': () => [2, 35, 68].map(x => R(x, 50, 30, 40, '#c4574e') + toldo(x, 58, 30, '#fff', '#ffb03d') + L(x + 3, 69, 14, 14) + R(x + 20, 69, 8, 21, '#6e2a29') + R(x + 4, 42, 22, 9, '#ffe7a8', 2) + C(x + 15, 46.5, 3, '#c4574e')).join('') + P('M17 42C22 22 44 22 49 38M51 38C56 22 78 22 83 42', '', '#8fd3ff', 1.8) + C(50, 24, 7, '#4f9bd9') + P('M43 24h14M50 17c-5 4 -5 10 0 14M50 17c5 4 5 10 0 14', '', '#dff1ff', 1.1),
  'api-gateway': () => R(14, 34, 72, 56, '#4c8f88') + toldo(10, 34, 80, '#f4f6ff', '#2f6a63') + R(24, 18, 52, 13, '#f4f6ff', 2) + T(50, 28, 'VENTANILLA', 7.6, '#2f6a63') + L(26, 48, 48, 22, 2) + C(50, 57, 5, '#7a4a35') + P('M41 70c0 -9 18 -9 18 0z', '#3e4e8a') + R(20, 70, 60, 5, '#d8b27a') + R(30, 66, 8, 4, '#fff') + P('M38 90V78M62 90V78', '', '#2f6a63', 2),
  'escalado-balanceo': () => R(14, 36, 72, 54, '#b5543f') + toldo(10, 48, 80, '#ffe7a8', '#d7382f') + R(30, 22, 40, 14, '#3a1d1a', 3) + P('M42 25v8M40 25v3.500a2 2 0 0 0 4 0V25M57 25v8M57 25c-3 2 -3 5 0 5', '', '#ffd35a', 1.6) + L(20, 60, 22, 16) + L(58, 60, 22, 16) + R(44, 60, 12, 30, '#5a221b') + [18, 30, 70, 82].map(x => C(x, 81, 2.600, '#f0c6a0') + P('M' + (x - 3) + ' 90v-3a3 3 0 0 1 6 0v3z', x % 4 ? '#4fc4da' : '#ffc23d')).join(''),
  'ec2': () => R(8, 34, 84, 56, '#5c6a94') + R(8, 30, 84, 6, '#8f9dca') + R(22, 16, 56, 14, '#ffc23d', 3) + T(50, 26.5, 'RENTA CARROS', 6.400, '#3a2c00') + L(14, 44, 34, 42, 1) + L(52, 44, 34, 42, 1) + carro(16, 86, '#e2574c') + carro(54, 86, '#3f8fd9'),
  'endurecimiento-computo': () => R(14, 44, 72, 46, '#cfdcee') + P('M28 44a22 20 0 0 1 44 0z', '#9fc6e6') + P('M50 24v20M36 30l5 14M64 30l-5 14', '', '#e9f4ff', 1.5) + P('M46 52h8M48 52v7l-8 14a3 3 0 0 0 3 4h14a3 3 0 0 0 3 -4l-8 -14v-7', '#fff', '#5c7598', 1.8) + P('M44 68h12l4 6a2 2 0 0 1 -2 2H42a2 2 0 0 1 -2 -2z', '#3ccf7a') + LL(19, 52, 2, 2, 7, 9, 10, 14) + LL(65, 52, 2, 2, 7, 9, 10, 14),
  'contenedores': () => R(4, 78, 46, 10, '#d7382f') + R(6, 67, 20, 10, '#3f8fd9') + R(28, 67, 20, 10, '#ffc23d') + R(16, 56, 20, 10, '#3cae72') + P('M10 69v6M14 69v6M18 69v6M22 69v6M32 69v6M36 69v6M40 69v6M44 69v6M20 58v6M24 58v6M28 58v6M32 58v6M10 80v6M18 80v6M26 80v6M34 80v6M42 80v6', '', '#0003', 1.4) + P('M58 90V22M70 90V22M58 78l12 -14M58 60l12 -14M58 42l12 -14M18 22H92M70 22l-6 -12 -36 12M64 10l22 12', '', '#e8a13a', 2.6) + P('M26 22V54', '', '#cfd8f0', 1.4) + L(72, 24, 10, 8) + P('M74 84h24l-4 6H78z', '#2f6fb5') + P('M80 84v-7h10v7', '#e9eefc'),
  'lambda': () => R(16, 32, 5, 58, '#8c98bf') + R(79, 32, 5, 58, '#8c98bf') + P('M8 34h84l-6 -9H14z', '#ffc23d') + R(32, 10, 36, 14, '#22284a', 3) + T(50, 20.5, 'TAXI', 10, '#ffd35a') + L(26, 42, 48, 4) + P('M18 84v-11l8 -2 9 -13h27l10 13 11 2v11z', '#ffc23d') + P('M38 71l6 -9h8v9zM55 71v-9h5l7 9z', '#dcecff') + R(44, 54, 12, 5, '#fff', 1) + P('M20 77h62', '', '#22284a', 2) + C(33, 85, 5.500, '#11152a') + C(67, 85, 5.500, '#11152a') + C(33, 85, 2, '#cfd8f0') + C(67, 85, 2, '#cfd8f0'),
  'ia-ml': () => R(22, 42, 56, 48, '#6f59b8') + R(18, 38, 64, 6, '#9a86e0') + LL(28, 50, 4, 2, 7, 8, 12.500, 13) + R(43, 76, 14, 14, '#3b2c78') + P('M10 12h28a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4H22l-7 6v-6h-5a4 4 0 0 1 -4 -4V16a4 4 0 0 1 4 -4z', '#f4f6ff') + T(24, 25, 'Hola', 10, '#4a389a') + P('M62 8h26a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-3v6l-7 -6H62a4 4 0 0 1 -4 -4V12a4 4 0 0 1 4 -4z', '#4fc4da') + T(75, 21, 'Hello', 9.500, '#0d3b47'),
  // Identidades y accesos
  'iam': () => R(28, 8, 44, 82, '#4a6ab5') + R(28, 4, 44, 5, '#86a5ee') + LL(33, 14, 4, 5, 6, 7, 9.500, 11) + R(24, 70, 52, 20, '#2f4680') + R(38, 74, 24, 16, '#1c2b57') + P('M44 90V80h12v10M50 80v-4M46 84h8', '', '#cfd8f0', 2) + C(50, 76, 2.200, '#3ccf7a') + R(4, 66, 17, 22, '#f4f6ff', 2) + C(12.500, 73, 3.500, '#4a6ab5') + P('M7 82c0 -6 11 -6 11 0z', '#4a6ab5') + P('M12.500 66V60', '', '#ffc23d', 2) + L(27, 74, 7, 8) + L(66, 74, 7, 8),
  'cognito': () => R(14, 40, 72, 50, '#7a3f78') + P('M8 40h84l-8 -10H16z', '#a860a4') + R(28, 14, 44, 16, '#2a1430', 4) + T(50, 26, 'CLUB', 12, '#ff7ad1') + columnas(18, 44, 64, 46, 4, '#d9b6d8') + L(28, 50, 9, 14) + L(63, 50, 9, 14) + P('M42 90V62a8 8 0 0 1 16 0v28z', '#3d1c42') + P('M30 90V78M42 90V78', '', '#ffd35a', 2.4) + P('M30 79q6 7 12 0', '', '#e23f3f', 2.4) + P('M58 90V78M70 90V78', '', '#ffd35a', 2.4) + P('M58 79q6 7 12 0', '', '#e23f3f', 2.4),
  // Protección de datos
  'cifrado': () => R(18, 44, 64, 46, '#8a6240') + toldo(14, 44, 72, '#ffc23d', '#5d3f25') + L(24, 58, 26, 20) + R(58, 58, 16, 32, '#4d321c') + C(70, 75, 1.600, '#ffd35a') + P('M31 63v8M37 63v10M43 63v7', '', '#8a6240', 2.200) + C(31, 62, 2.200, '#8a6240') + C(37, 62, 2.200, '#8a6240') + C(43, 62, 2.200, '#8a6240') + '<circle cx="30" cy="24" r="10" fill="none" stroke="#ffd35a" stroke-width="6"/>' + P('M41 24H78M66 24v10M75 24v8', '', '#ffd35a', 6) + P('M50 44V28', '', '#c9d2ea', 2),
  's3': () => P('M6 90V42L50 20l44 22v48z', '#66789f') + P('M4 43L50 19l46 24', '', '#a9b9de', 4) + R(20, 48, 60, 42, '#33406b') + LL(23, 51, 5, 4, 9, 8, 11.200, 9.700) + P('M29.500 57v0M40.700 57v0M52 57v0M63 57v0M74 57v0M29.500 66.500v0M40.700 66.500v0M52 66.500v0M63 66.500v0M74 66.500v0', '', '#33406b', 2.200) + C(50, 34, 6, '#3cae72') + P('M47 32h6l-1 5h-4z', '#fff'),
  'almacenamiento-archivos': () => P('M8 40L50 16l42 24z', '#c9a878') + R(10, 40, 80, 6, '#e2c79c') + R(14, 46, 72, 38, '#8f6f48') + columnas(16, 46, 68, 38, 5, '#ecd9b8') + L(24, 52, 8, 20) + L(68, 52, 8, 20) + R(43, 60, 14, 24, '#4d3822') + R(6, 84, 88, 6, '#e2c79c') + P('M50 36c-4 -4 -9 -4 -12 -3v-8c3 -1 8 -1 12 3 4 -4 9 -4 12 -3v8c-3 -1 -8 -1 -12 3z', '#fff') + P('M50 28v8', '', '#8f6f48', 1.400),
  // Fundamentos y gobierno
  'organizations': () => R(6, 44, 26, 46, '#5f86a8') + R(68, 38, 26, 52, '#6a78b8') + R(34, 16, 32, 74, '#3f6f95') + P('M32 60h4M64 60h6', '', '#dbe8f5', 5) + LL(10, 50, 2, 3, 7, 7, 10, 12) + LL(39, 24, 3, 4, 6, 7, 8.500, 12) + LL(72, 45, 2, 3, 7, 7, 10, 12) + R(44, 76, 12, 14, '#1f3c55') + P('M50 16V4l13 4 -13 4', '#ffc23d', '#ffc23d', 1.500),
  'iac-plataforma': () => R(16, 50, 40, 40, '#b98247') + P('M16 50h40M16 63h40M16 76h40M29 50v40M43 50v40', '', '#7a5125', 2.200) + L(18, 78, 10, 11) + L(31, 65, 10, 10) + L(45, 78, 10, 11) + P('M70 90V14M78 90V14M70 80l8 -10M70 62l8 -10M70 44l8 -10M70 26l8 -10M30 14h62M74 14V6L36 14M74 6l16 8', '', '#ffc23d', 2.400) + P('M38 14v24', '', '#dbe2f5', 1.400) + R(29, 36, 18, 11, '#2f6fd0', 1) + P('M32 44v-5h5v5zM40 39h4M40 42h4', '', '#e2eeff', 1.200),
  'cumplimiento-auditoria': () => P('M12 40L50 18l38 22z', '#b7bfd6') + R(14, 40, 72, 6, '#dfe4f2') + R(18, 46, 64, 38, '#7c86a6') + columnas(18, 46, 64, 38, 4, '#e8ecf7') + L(28, 52, 8, 18) + L(64, 52, 8, 18) + R(41, 54, 18, 24, '#fff6dc', 1) + P('M44 59h12M44 63h12M44 67h7', '', '#8a7a55', 1.300) + C(55, 73, 4.500, '#d7382f') + P('M53 76l-1 6 3 -2 3 2 -1 -6', '#d7382f') + R(10, 84, 80, 6, '#dfe4f2') + T(50, 36.500, '§', 13, '#4c5675')
};
const GENERICO = () => R(24, 26, 52, 64, '#5f6fa3') + LL(31, 34, 3, 4, 9, 8, 14.500, 13);
// adornos para los huecos de una calle
const ADORNO = [
  () => P('M50 90V46', '', '#8c98bf', 3) + P('M50 46h-10v-6M50 46h10v-6', '', '#8c98bf', 2.500) + C(40, 37, 5, '#ffe08a') + C(60, 37, 5, '#ffe08a') + C(14, 80, 9, '#2f6a4f') + C(24, 84, 7, '#3a8060') + C(84, 82, 9, '#2f6a4f'),
  () => R(36, 34, 28, 56, '#5a678f') + almenas(33, 34, 36, '#5a678f') + R(33, 34, 34, 6, '#6f7da8') + '<rect x="46" y="48" width="8" height="13" rx="4" fill="#ffd35a"/>' + P('M50 29V14l12 4 -12 4', '#8f8fff', '#8f8fff', 1.500) + C(16, 82, 8, '#2f6a4f') + C(86, 83, 7, '#3a8060')
];
const svg = d => '<svg viewBox="0 0 100 90" aria-hidden="true" focusable="false">' + d + '</svg>';

// ---------- el mapa ----------
// zonaDe(id) = dominio del tema; al tocar un edificio se llama abrir(id)
M.html = (est, visibles, zonaDe) => {
  const amb = AMBIENTE[EA.exId], P0 = EA.P, bien = s => (EA.VozTexto ? EA.VozTexto.tildes(s) : s);
  const temas = EA.D.modulos.filter(m => m.tiene_leccion), total = temas.length, gan = temas.filter(m => est[m.id] === 'dom').length;
  const actual = temas.find(m => est[m.id] === 'curso' || est[m.id] === 'disp');
  const edificio = m => {
    const e = est[m.id], es = actual && actual.id === m.id, nom = bien(m.nombre.split(':')[0]), dib = svg((EDIF[m.id] || GENERICO)());
    if (oculto(m)) return '<div class="ed oculto" role="img" aria-label="Edificio por descubrir"><span class="ed-d">' + dib + '</span><span class="ed-n">?</span></div>';
    const txt = e === 'dom' ? 'ganado, luces encendidas' : es ? 'vas aquí' : e === 'bloq' ? 'todavía apagado' : 'en curso';
    return '<button type="button" class="ed ' + (e === 'dom' ? 'on' : es ? 'aqui' : e === 'bloq' ? 'off' : 'aqui') + '" data-m="' + m.id + '" aria-label="' + esc(nom + ', ' + m.imagen + ': ' + txt) + '"' + (es ? ' id="edActual" aria-current="step"' : '') + '>' +
      (es ? '<span class="ed-yo" aria-hidden="true"><i>Vas aquí</i>' + esc(P0.emoji) + '</span>' : '') + '<span class="ed-d">' + dib + '</span><span class="ed-n">' + esc(nom) + '</span></button>';
  };
  const oculto = m => est[m.id] === 'bloq' && !visibles.includes(m.id);
  let k = 0;
  const calles = (EA.D.examen.dominios || []).map(d => {
    const ms = temas.filter(m => zonaDe(m.id) === d.id); if (!ms.length) return '';
    const nd = ms.filter(m => est[m.id] === 'dom').length, lejos = ms.filter(oculto), mini = lejos.length > 2, cerca = mini ? ms.filter(m => !oculto(m)) : ms, huecos = (3 - cerca.length % 3) % 3;
    const relleno = Array.from({ length: huecos }, () => '<div class="ed adorno" aria-hidden="true"><span class="ed-d">' + svg(ADORNO[k++ % ADORNO.length]()) + '</span><span class="ed-n"></span></div>').join('');
    return '<section class="calle' + (nd === ms.length ? ' lista' : '') + '" aria-label="' + esc(bien(d.nombre)) + ', ' + nd + ' de ' + ms.length + ' ganados"><header><h3>' + esc(bien(d.nombre)) + '</h3><span>' + (nd === ms.length ? '🏆 ' : '') + nd + ' de ' + ms.length + ' · vale ' + d.peso + ' %</span></header>' + (cerca.length ? '<div class="fila">' + cerca.map(edificio).join('') + relleno + '</div>' : '') +
      (mini ? '<div class="fila mini">' + lejos.map(edificio).join('') + '</div><p class="mapa-mas">' + lejos.length + ' por descubrir</p>' : '') + '</section>';
  }).join('');
  return '<div class="mapa ' + amb.clase + '"><div class="mapa-top"><div class="mapa-luna" aria-hidden="true"></div><h2>' + esc(amb.titulo) + '</h2><p>' + esc(amb.lema) + '</p>' +
    '<div class="mapa-bar" role="img" aria-label="' + gan + ' de ' + total + ' edificios encendidos"><i style="width:' + Math.round(gan * 100 / total) + '%"></i></div><b class="mapa-n">💡 ' + gan + ' de ' + total + ' edificios encendidos</b>' +
    '<div class="mapa-b">' + (actual ? '<button type="button" class="btn sm" id="mapaIr">📍 Llévame a donde voy</button>' : '') + '<button type="button" class="btn ghost sm" id="bVolverMapa">← Volver</button></div>' +
    '<div class="mapa-ley"><span><i class="ly on"></i>Ganado</span><span><i class="ly aqui"></i>Vas aquí</span><span><i class="ly off"></i>Te falta</span></div></div>' +
    '<div class="barrios calles">' + calles + '</div></div>';
};
M.wire = (body, abrir, volver) => {
  EA.$$('button[data-m]', body).forEach(b => { b.onclick = () => { EA.SND.tap(); abrir(b.dataset.m); }; });
  EA.$('#bVolverMapa', body).onclick = () => { EA.SND.tap(); volver(); };
  const ir = EA.$('#mapaIr', body);
  if (ir) ir.onclick = () => {
    EA.SND.tap();
    const a = EA.$('#edActual', body), quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    a.scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' }); a.focus({ preventScroll: true });
  };
};
})();
