// Carga por examen: con el arranque REAL (solo data/indice.js) el inicio, los contadores y el avance guardado deben ser
// identicos a los de la carga completa (byte a byte), tambien con perfiles viejos (sin colas y v1) y bajados de la nube.
const H = require('./h.js'),
  L = H.L,
  F = require('./fake-claude.js');
const HOY = '2026-12-24',
  KP = 'estudioaws:perfil:';
const EXS = ['CLF', 'SAA', 'SCS', 'DVA', 'AIF', 'SOA', 'SAP', 'DOP', 'DEA', 'AIP'];

// ---------- perfiles de prueba, armados con ids reales ----------
function item(k, med) {
  const prox = ['2026-12-20', '2026-12-24', '2026-12-26', '2027-01-03'][k % 4];
  return {
    vistas: 1 + (k % 3),
    aciertos: k % 2,
    nivel: k % 5,
    prox,
    ultimo: med || k % 3 === 0 ? 'fail' : 'ok',
    tipo_error: [null, 'lectura', 'concepto', 'par'][k % 4],
    razon: 'porque ñ',
    elegida: 'A',
    fecha: '2026-12-' + String(10 + (k % 14)),
    conf: ['seguro', 'dudo', 'no se', null][k % 4],
    rep: false
  };
}
function avanceEx(C, id) {
  const items = {};
  let k = 0;
  const q = Object.keys(C.Q),
    toma = f => q.filter(f);
  const lista = [].concat(
    toma(x => C.Q[x].origen === 'banco' && !C.Q[x].fuera).slice(0, 14),
    toma(x => C.Q[x].origen === 'leccion').slice(0, 12),
    toma(x => C.Q[x].fuera).slice(0, 2),
    Object.keys(C.PR).slice(0, 5)
  );
  lista.forEach(x => {
    items[x] = item(k++);
  });
  C.medQ.slice(0, 3).forEach((x, i) => {
    items[x.id] = item(i, i < 2);
  });
  items['NO-EXISTE-1'] = item(1);
  const mods = {},
    con = C.D.modulos.filter(m => m.tiene_leccion).map(m => m.id);
  con.slice(0, 4).forEach((m, i) => {
    mods[m] = {
      estado: 'dominado',
      mejor: 100,
      intentos: 1,
      leidas: {},
      calHecho: true,
      pos: 0,
      max: 4,
      leccionOk: true,
      dominado: i ? '2026-12-20' : HOY,
      paso: 'fin'
    };
  });
  mods[con[4]] = {
    estado: 'nuevo',
    mejor: 40,
    intentos: 2,
    leidas: { x: 1 },
    calHecho: true,
    pos: 3,
    max: 1,
    leccionOk: false,
    dominado: null,
    paso: 'tarj'
  };
  mods['zzz-no-existe'] = { estado: 'dominado', mejor: 80 };
  const reglas = {};
  if (id === 'SCS') {
    [con[0], con[1]].forEach(m =>
      C.D.lecciones[m].reglas.forEach((r, i) => {
        reglas[m + ':' + i] = {
          noc: i % 2 ? HOY : null,
          sem: '2026-12-21',
          dom: i % 3 ? null : '2026-12-01',
          fallos: i,
          falloSemana: i % 2 ? '2026-12-23' : null
        };
      })
    );
    reglas['zzz:0'] = { noc: HOY, sem: HOY };
  } else reglas[con[0] + ':0'] = 'nocturno';
  const falladas = {};
  lista.slice(0, 6).forEach((x, i) => {
    falladas[x] = { noc: '2026-12-2' + (i % 4), sem: '2026-12-22', fallos: i, falloSemana: '2026-12-23' };
  });
  falladas['NO-EXISTE-1'] = { noc: HOY, sem: HOY, fallos: 1, falloSemana: HOY };
  return {
    mods,
    items,
    reglas,
    falladas,
    tanda:
      id === 'SCS'
        ? { noc: { f: HOY, lista: ['q:' + lista[0], 'q:' + lista[1], 'r:' + con[0] + ':0', 'r:zzz:0'], hechas: ['q:' + lista[0]] } }
        : {},
    sim: { ['dom:' + id + '-1']: { mejor: 80, aprobado: true, intentos: 1, fecha: '2026-12-20' }, _premio: {} },
    simHist: [{ fecha: '2026-12-20', id: 'dom:' + id + '-1', nombre: 'Por dominio', pct: 80, ok: 12, total: 15, aprobado: true, seg: 600 }],
    errores: { lectura: 1, concepto: 3, par: 2 },
    total: { resp: 50, ok: 33 },
    zonas: {},
    th: null,
    colas: id === 'SCS' ? '2026-12-01' : undefined
  };
}
const raiz = (nombre, extra) =>
  Object.assign(
    {
      v: 2,
      nombre,
      emoji: '🙂',
      creado: '2026-12-01',
      xp: 900,
      racha: { n: 5, ultimo: '2026-12-22', congelador: 1 },
      meta: { tipo: 'preg', valor: 10 },
      dia: { fecha: '2026-12-22', preg: 3, seg: 10, xp: 5, metaOk: false },
      insignias: { 'primer-modulo': '2026-12-02' },
      ultimaVisita: '2026-12-20',
      relampago: null,
      ultimoExamen: 'SCS',
      guia: '2026-12-01',
      rut: {},
      plan: null,
      reportes: [],
      duelos: {},
      semana: null
    },
    extra || {}
  );
function perfiles(EA) {
  const ex = {};
  ['CLF', 'SAA', 'SCS', 'DVA', 'DOP'].forEach(id => {
    ex[id] = avanceEx(EA.EX[id], id);
  });
  const lleno = raiz('lleno', {
    ex,
    plan: { ex: 'SAA', fecha: '2027-02-01', inicio: '2026-12-01', pend: 27 },
    duelos: { 'SCS:detectar': { mejor: 100, fecha: HOY } },
    reportes: [{ ex: 'DVA', id: Object.keys(EA.EX.DVA.Q)[0], tipo: 'mal', nota: 'x', fecha: HOY }]
  });
  // viejo: SCS sin 'colas' y con las marcas antiguas de reglas; temas conquistados sin marca
  const v = avanceEx(EA.EX.SCS, 'SCS');
  delete v.colas;
  delete v.falladas;
  delete v.tanda;
  const con = EA.EX.SCS.D.modulos.filter(m => m.tiene_leccion).map(m => m.id);
  v.reglas = { [con[0] + ':0']: 'nocturno', [con[0] + ':1']: 'ok', [con[1] + ':0']: 'dominada' };
  con.forEach(m => {
    v.mods[m] = { estado: 'dominado', mejor: 100, intentos: 1 };
  });
  const viejo = raiz('viejo', { ex: { SCS: v, CLF: avanceEx(EA.EX.CLF, 'CLF') } });
  delete viejo.plan;
  delete viejo.reportes;
  delete viejo.duelos;
  delete viejo.semana;
  delete viejo.rut;
  // v1: un solo examen, sin P.ex
  const c = avanceEx(EA.EX.CLF, 'CLF');
  const v1 = {
    nombre: 'antiguo',
    emoji: '😎',
    creado: '2026-11-01',
    xp: 300,
    racha: { n: 2, ultimo: '2026-12-21' },
    ultimaVisita: '2026-12-21',
    guia: '2026-11-01',
    mods: c.mods,
    items: c.items,
    sim: c.sim,
    simHist: c.simHist,
    reglas: c.reglas,
    errores: c.errores,
    total: c.total
  };
  return { lleno, viejo, antiguo: v1 };
}

const volcado = A => {
  const o = F.volcar(A);
  return Object.keys(o)
    .sort()
    .map(k => k + '=' + o[k])
    .join('\n');
};
const ord = a => a.slice().sort();
// todos los numeros que las pantallas sacan sin contenido
function numeros(A) {
  const EA = A.EA,
    R = EA.Rutina,
    est = R.estado();
  ['cn', 'cs'].forEach(k => {
    if (est[k]) est[k].tokens = ord(est[k].tokens);
  });
  const ex = {};
  EXS.forEach(id =>
    EA.conExamen(id, () => {
      const plan = k => {
        const p = EA.Cola.plan(k, id);
        p.tokens = ord(p.tokens);
        return p;
      };
      ex[id] = {
        venc: EA.SRS.vencidos().map(q => q.id),
        fall: EA.SRS.fallados().map(q => q.id),
        prox: EA.SRS.proximos(14),
        sm: EA.statsModulos(),
        sd: EA.statsDominios(),
        pond: EA.ponderado(EA.statsDominios()),
        zonas: EA.zonasCompletas(),
        estados: EA.estados(),
        niebla: EA.niebla().ids,
        avance: EA.avance(),
        logros: EA.logros(),
        simAbierto: EA.simDesbloqueado(),
        doms: EA.Sim.dominiosActivos(),
        etapas: EA.Sim.etapas(),
        listo: EA.Sim.listo(),
        pool: EA.Sim.pool().length,
        nuevas: EA.Sim.nuevas().length,
        th: EA.fallosTHPend(),
        noc: EA.Cola.activo(id) ? plan('noc') : null,
        sem: EA.Cola.activo(id) ? plan('sem') : null,
        cuentas: EA.Cola.activo(id) ? [EA.Cola.cuenta('noc', id), EA.Cola.cuenta('sem', id), EA.Cola.cuenta('dom', id)] : null,
        flojos: EA.Extra.Flojos.resumen(),
        semana: EA.Semana.calc(id),
        cheat: R.cheatExamen(),
        nombres: EA.D.modulos.map(m => EA.modNombre(m.id))
      };
    })
  );
  const t = EA.tarjetaDe(EA.P);
  return { est, ex, plan: EA.Extra.Plan.calc(), tarjeta: t, rel: EA.Repaso.relampagoExamen(), base: R.examenBase() };
}
// forma del indice de un examen (lo que se usa sin contenido; el orden de todasQ no cuenta: el indice agrupa los ids)
function forma(C) {
  const q = x => [x.tipo, x.origen, x.mods, x.dominio, x.fuera, x.med];
  return {
    Q: ord(Object.keys(C.Q)).map(k => [k].concat(q(C.Q[k]))),
    PR: ord(Object.keys(C.PR)).map(k => [k, C.PR[k].tipo, C.PR[k].mods]),
    todas: ord(C.todasQ.map(x => x.id)),
    med: ord(C.medQ.map(x => x.id)),
    mods: C.D.modulos.map(m => [m.id, m.nombre, m.imagen, m.orden, m.tiene_leccion, m.titulo]),
    disp: C.disponibles.map(m => m.id),
    lec: Object.keys(C.D.lecciones).map(m => {
      const l = C.D.lecciones[m],
        tj = l.tarjetas.map(t => t.id);
      return [m, l.dominios, (l.reglas || []).length, tj.length, l.practica.map(p => [p.id, tj.indexOf(p.despues_de)])];
    }),
    th: C.D.fallosTH || null,
    dom: Object.keys(C.dom).map(d => [d, C.dom[d].nombre, C.dom[d].peso]),
    ex: [C.D.examen.id, C.D.examen.codigo, C.D.examen.nombre, C.D.examen.preguntas, C.D.examen.minutos]
  };
}
const igual = (a, b, m) => {
  const x = JSON.stringify(a),
    y = JSON.stringify(b);
  let extra = '';
  if (x !== y) {
    let i = 0;
    while (x[i] === y[i]) i++;
    extra =
      ' | difiere en ' + i + ': ' + String(x).slice(Math.max(0, i - 80), i + 80) + ' <> ' + String(y).slice(Math.max(0, i - 80), i + 80);
  }
  return H.ok(x === y, m + extra);
};

(async () => {
  // ---------- 0. indice = completo, examen por examen ----------
  L.real = true;
  const Li = await L.boot();
  L.real = false;
  const Co = await L.boot();
  H.ok(
    EXS.every(id => Li.EA.EX[id] && Li.EA.EX[id].ligero) && EXS.every(id => !Co.EA.EX[id].ligero),
    '0a arranque real: los 10 ligeros; con cargarTodo: ninguno'
  );
  EXS.forEach(id =>
    igual(
      forma(Li.EA.EX[id]),
      forma(Co.EA.EX[id]),
      '0b ' + id + ': indice igual al contenido completo (' + Object.keys(Co.EA.EX[id].Q).length + ' preguntas)'
    )
  );
  const P = perfiles(Co.EA);
  Li.w.close();
  Co.w.close();

  // ---------- 1. cada perfil: ligero contra completo ----------
  for (const nombre of Object.keys(P)) {
    const crudo = JSON.stringify(P[nombre]);
    const abre = async real => {
      const A = await L.boot({ real, antes: w => w.localStorage.setItem(KP + nombre, crudo) });
      L.dia(A, HOY, 21);
      A.EA.entrar(nombre);
      return A;
    };
    const Cp = await abre(false),
      Lg = await abre(true);
    igual(volcado(Lg), volcado(Cp), '1a ' + nombre + ': lo guardado al entrar es identico byte a byte (' + volcado(Cp).length + ' bytes)');
    Cp.EA.ir('inicio');
    Lg.EA.ir('inicio');
    H.ok(
      EXS.every(id => Lg.EA.EX[id].ligero),
      '1b ' + nombre + ': el inicio se pinta sin contenido'
    );
    H.ok(L.texto(Lg).length > 500, '1c ' + nombre + ': hay inicio');
    igual(L.texto(Lg), L.texto(Cp), '1d ' + nombre + ': el texto del inicio (todos los numeros) es el mismo');
    igual(volcado(Lg), volcado(Cp), '1e ' + nombre + ': guardado identico despues del inicio (foto de la semana incluida)');
    const nl = numeros(Lg),
      nc = numeros(Cp);
    Object.keys(nc.ex).forEach(id => {
      if (JSON.stringify(nl.ex[id]) !== JSON.stringify(nc.ex[id]))
        Object.keys(nc.ex[id]).forEach(k => igual(nl.ex[id][k], nc.ex[id][k], '1f ' + nombre + ' ' + id + '.' + k));
    });
    igual(nl, nc, '1f ' + nombre + ': rutina, repaso, colas, simulacros, plan y tarjeta dan los mismos numeros');
    Cp.EA.guardar();
    Lg.EA.guardar();
    igual(volcado(Lg), volcado(Cp), '1g ' + nombre + ': guardado identico despues de contar todo');
    const antes = volcado(Lg);
    await Lg.EA.cargarTodo();
    Lg.EA.guardar();
    igual(volcado(Lg), antes, '1h ' + nombre + ': cargar el contenido no cambia nada de lo guardado');
    // volver a entrar (ya con el formato nuevo) tampoco cambia nada
    const g = JSON.parse(F.volcar(Lg)[KP + nombre]);
    H.ok(g.ex.SCS.colas, '1i ' + nombre + ': SCS quedo en formato de colas');
    if (nombre === 'viejo') {
      const rg = g.ex.SCS.reglas,
        total = Object.values(Lg.EA.EX.SCS.D.lecciones).reduce((a, l) => a + l.reglas.length, 0);
      H.ok(
        Object.keys(rg).length === total && total > 100,
        '1j viejo: la migracion metio TODAS las reglas de lo conquistado (' + Object.keys(rg).length + '/' + total + ')'
      );
    }
    if (nombre === 'lleno')
      H.ok(
        Object.values(g.ex.SAA.items).length === Object.keys(P.lleno.ex.SAA.items).length &&
          g.ex.SCS.falladas['NO-EXISTE-1'] &&
          g.ex.SCS.reglas['zzz:0'],
        '1k lleno: no se descarto nada (items, falladas ni reglas que ya no existen)'
      );
    Cp.w.close();
    Lg.w.close();
  }

  // ---------- 2. si faltara el examen en el indice, la migracion NO se da por hecha ----------
  L.real = true;
  {
    const A = await L.boot();
    L.dia(A, HOY, 10);
    delete A.EA.EX.SCS;
    const Q = A.EA.importarPerfil(JSON.parse(JSON.stringify(P.viejo)));
    H.ok(
      Q.ex.SCS.colas === null && Object.keys(Q.ex.SCS.reglas).length === 3,
      '2a sin datos de SCS: colas queda sin marcar y las 3 reglas se conservan'
    );
    A.w.close();
  }

  // ---------- 3. perfiles bajados de la nube con el arranque real ----------
  const srv = F.servidor(),
    local = {};
  ['lleno', 'viejo'].forEach(n => {
    local[KP + n] = JSON.stringify(P[n]);
  });
  L.real = false;
  const S = await F.equipo(srv, { uid: 'u9', local });
  H.ok(srv.docs.size > 3, '3a el primer equipo sube los perfiles crudos (sin migrar)');
  S.w.close();
  const copia = () => ({ docs: new Map(srv.docs), writes: [], deletes: [] });
  const Full = await F.equipo(copia(), { uid: 'u9' });
  L.real = true;
  const Lg = await F.equipo(copia(), { uid: 'u9' });
  H.ok(
    EXS.every(id => Lg.EA.EX[id].ligero),
    '3b el segundo equipo sigue sin contenido'
  );
  ['lleno', 'viejo'].forEach(n => {
    const a = F.volcar(Lg)[KP + n],
      b = F.volcar(Full)[KP + n];
    H.ok(!!a && a === b, '3c ' + n + ': bajado de la nube, identico byte a byte al de la carga completa');
  });
  H.ok(JSON.parse(F.volcar(Lg)[KP + 'viejo']).ex.SCS.colas, '3d viejo: migrado a colas al bajar');
  H.ok(L.errores().length === 0, '3e sin errores de consola ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('FALLA excepcion ' + e.stack);
  process.exit(1);
});
