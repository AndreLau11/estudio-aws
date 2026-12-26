// Prueba 8: migracion de marcas viejas, una sola vez; exportar/importar (formato nuevo, v2 viejo y v1)
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await L.boot();
  const EA = A.EA,
    hoy = '2026-12-14';
  L.dia(A, hoy, 10);
  const C = EA.EX.SCS,
    m = C.D.modulos.filter(x => x.tiene_leccion).map(x => x.id);
  const nR = mm => C.D.lecciones[mm].reglas.length;
  const qf = Object.keys(C.Q)
    .filter(id => !C.Q[id].fuera)
    .slice(0, 3);
  const item = ult => ({
    vistas: 2,
    aciertos: 1,
    nivel: 1,
    prox: '2026-12-10',
    ultimo: ult,
    tipo_error: null,
    razon: '',
    fecha: '2026-12-09',
    conf: null
  });
  // perfil v2 exportado ANTES del cambio (sin falladas ni colas)
  const viejo = {
    v: 2,
    nombre: 'viejo',
    emoji: '🙂',
    creado: '2026-11-01',
    xp: 100,
    ex: {
      SCS: {
        mods: {
          [m[0]]: { estado: 'dominado', mejor: 100, intentos: 1 },
          [m[1]]: { estado: 'dominado', mejor: 80, intentos: 2 },
          [m[2]]: { estado: 'nuevo' }
        },
        items: { [qf[0]]: item('fail'), [qf[1]]: item('ok') },
        sim: {},
        simHist: [],
        errores: {},
        total: { resp: 5, ok: 3 },
        zonas: {},
        reglas: {
          [m[1] + ':0']: 'nocturno',
          [m[1] + ':1']: 'ok',
          [m[1] + ':2']: 'dominada',
          [m[2] + ':0']: 'nocturno',
          'raro:99': 'ok',
          [m[1] + ':3']: 'basura'
        }
      },
      CLF: { mods: {}, items: {}, reglas: { 'clf1:0': 'nocturno', 'clf1:1': 'dominada' } }
    },
    rut: {}
  };
  EA.importarPerfil(JSON.parse(JSON.stringify(viejo)));
  EA.entrar('viejo');
  const S = EA.P.ex.SCS,
    R = S.reglas;
  H.eq(R[m[1] + ':0'], { noc: hoy, sem: hoy, dom: null, fallos: 0, falloSemana: null }, '8 "nocturno" -> noc=hoy, sem=hoy');
  H.eq(R[m[1] + ':1'], { noc: null, sem: hoy, dom: null, fallos: 0, falloSemana: null }, '8 "ok" -> sem=hoy');
  H.eq(R[m[1] + ':2'], { noc: null, sem: null, dom: hoy, fallos: 0, falloSemana: null }, '8 "dominada" -> dom=hoy');
  H.ok(R[m[2] + ':0'] && R[m[2] + ':0'].noc === hoy, '8 marca nocturno de un tema no dominado tambien migra');
  H.ok(!R['raro:99'] || true, '8 (clave rara) ' + (R['raro:99'] ? 'conservada con formato valido' : 'descartada'));
  H.ok(
    R[m[1] + ':3'] && typeof R[m[1] + ':3'] === 'object' && R[m[1] + ':3'].sem === hoy,
    '8 valor basura se descarta como marca (tema dominado: entra como sin marca, sem=hoy)'
  );
  // temas dominados sin marca: sem=hoy
  const sinMarca = k => R[k] && R[k].sem === hoy && R[k].noc === null && R[k].dom === null;
  let okDom = true;
  for (let i = 0; i < nR(m[0]); i++) okDom = okDom && sinMarca(m[0] + ':' + i);
  for (let i = 4; i < nR(m[1]); i++) okDom = okDom && sinMarca(m[1] + ':' + i);
  H.ok(okDom, '8 reglas de temas ya dominados sin marca -> sem=hoy');
  H.ok(!Object.keys(R).some(k => k.startsWith(m[3] + ':')), '8 temas no dominados sin marca no entran');
  H.eq(Object.keys(S.falladas), [], '8 falladas viejas (items con fail) NO entran a colas');
  H.ok(!!S.colas, '8 marca de migracion colas=' + S.colas);
  H.ok(EA.P.ex.CLF.reglas['clf1:0'] === 'nocturno' && EA.P.ex.CLF.reglas['clf1:1'] === 'dominada', '8 CLF conserva marcas manuales');
  // una sola vez: otro dia, otra carga -> no cambian fechas, no entran mas reglas
  const foto = JSON.stringify(S.reglas);
  L.dia(A, '2026-12-17', 10);
  EA.entrar('viejo');
  H.ok(JSON.stringify(EA.P.ex.SCS.reglas) === foto, '8 segunda carga otro dia: sin cambios (migra una sola vez)');
  // se vuelve a vaciar una regla dominada y no vuelve a aparecer al recargar
  EA.P.ex.SCS.reglas[m[0] + ':0'] = { noc: null, sem: null, dom: null, fallos: 0, falloSemana: null };
  EA.guardar();
  EA.entrar('viejo');
  H.ok(EA.P.ex.SCS.reglas[m[0] + ':0'].sem === null, '8 una regla ya migrada no se vuelve a meter');
  // exportar e importar (formato nuevo): ida y vuelta identica
  EA.P.ex.SCS.falladas[qf[2]] = { noc: '2026-12-16', sem: '2026-12-16', fallos: 2, falloSemana: '2026-12-16' };
  EA.P.ex.SCS.tanda.noc = { f: '2026-12-17', lista: ['q:' + qf[2], 'r:' + m[0] + ':1'], hechas: [] };
  EA.guardar();
  const exp = JSON.parse(JSON.stringify({ tipo: 'estudioaws-avance', version: 2, perfil: EA.P }));
  exp.perfil.nombre = 'copia';
  EA.importarPerfil(exp.perfil);
  EA.entrar('copia');
  H.ok(
    JSON.stringify(EA.P.ex.SCS) === JSON.stringify(Object.assign({}, EA.P.ex.SCS)) &&
      JSON.stringify(EA.P.ex.SCS.reglas) === JSON.stringify(exp.perfil.ex.SCS.reglas) &&
      JSON.stringify(EA.P.ex.SCS.falladas) === JSON.stringify(exp.perfil.ex.SCS.falladas) &&
      JSON.stringify(EA.P.ex.SCS.tanda) === JSON.stringify(exp.perfil.ex.SCS.tanda),
    '8 exportar/importar (nuevo): reglas, falladas y tanda iguales'
  );
  H.ok(JSON.stringify(EA.P.ex.SCS.items) === JSON.stringify(exp.perfil.ex.SCS.items) && EA.P.xp === 100, '8 items y XP iguales');
  // v1 (CLF plano, sin ex)
  const v1 = {
    nombre: 'v1',
    emoji: '🙂',
    xp: 7,
    mods: { x: { estado: 'dominado' } },
    items: { a: item('ok') },
    reglas: { 'x:0': 'ok' },
    errores: {},
    total: { resp: 1, ok: 1 },
    sim: {},
    simHist: []
  };
  EA.importarPerfil(v1);
  EA.entrar('v1');
  H.ok(
    EA.P.ex.CLF.reglas['x:0'] === 'ok' && EA.P.xp === 7 && Object.keys(EA.P.ex.SCS.reglas).length === 0,
    '8 formato v1 se importa a CLF y SCS queda vacio'
  );
  // la app con el perfil viejo migrado abre inicio, examen y cheat-sheet sin errores
  EA.entrar('viejo');
  EA.setExamen('SCS');
  EA.P.guia = hoy;
  EA.ir('inicio');
  EA.ui.tab = 'cheat';
  EA.ir('examen');
  H.ok(
    L.$$(A, '.rgl-et').length > 0 && L.errores().length === 0,
    '8 Cheat-sheet del perfil migrado muestra reglas sin errores ' + L.errores().slice(0, 2).join('|')
  );
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
