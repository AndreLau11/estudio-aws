// Repaso a medida: plazos por pregunta, fallo en algo dominado, tope de la fecha del examen y boton de 5 minutos
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-24', 10, 'medida'),
    EA = A.EA,
    P = EA.P,
    S = EA.SRS,
    $ = s => L.$(A, s);
  const qs = EA.todasQ.filter(q => !q.fuera && !q.med),
    id = qs[0].id;
  EA.ir('inicio');
  H.ok(!$('#cinco'), 'perfil sin examen: no sale el boton');
  const it = o =>
    (P.items[id] = Object.assign(
      {
        vistas: 4,
        aciertos: 4,
        nivel: 2,
        prox: '2026-12-24',
        ultimo: 'ok',
        tipo_error: null,
        razon: '',
        fecha: '2026-12-17',
        conf: 'seguro'
      },
      o
    ));
  const r = (o, ok, ex) => {
    it(o);
    S.reg(id, ok, ex || { conf: 'seguro' });
    const x = P.items[id];
    return [x.nivel, EA.diasEntre('2026-12-24', x.prox)];
  };
  H.eq(r({}, true), [3, 21], 'nunca fallada y seguro: 14 pasa a 21 dias');
  H.eq(r({ aciertos: 3 }, true), [3, 14], 'con un fallo: 14 dias');
  H.eq(r({ vistas: 6, aciertos: 2 }, true), [3, 8], 'te cuesta: 8 dias');
  H.eq(r({ nivel: 4 }, false), [2, 1], 'fallo en algo dominado: vuelve manana y baja 2 escalones');
  S.reg(id, false, { conf: 'dudo' });
  H.eq(P.items[id].nivel, 2, 'fallarla otra vez el mismo dia no baja mas');
  H.eq(r({ nivel: 1 }, false), [0, 1], 'fallo abajo: al primer escalon');
  H.eq(r({ nivel: 3 }, true, { conf: 'dudo', dudoso: true }), [2, 1], 'acierto con duda: manana y baja 1');
  H.eq(r({ prox: '2026-12-30' }, true), [2, 6], 'si no tocaba, no se mueve');
  // sin plan no hay tope; con plan, todo cae en los 7 dias previos
  qs.slice(0, 200).forEach(q => {
    P.items[q.id] = {
      vistas: 3,
      aciertos: 3,
      nivel: 4,
      prox: '2027-02-10',
      ultimo: 'ok',
      tipo_error: null,
      razon: '',
      fecha: '2026-12-24',
      conf: 'seguro'
    };
  });
  const t = () => qs.slice(0, 200).map(q => S.toca(q.id, P.items[q.id]));
  H.ok(
    t().every(x => x === '2027-02-10'),
    'sin fecha de examen: plazo normal'
  );
  const antes = JSON.stringify(P.items);
  EA.Extra.Plan.guardar('SCS', '2027-02-01');
  const c = {};
  t().forEach(x => {
    c[x] = (c[x] || 0) + 1;
  });
  console.log('  reparto', JSON.stringify(c));
  H.ok(
    t().every(x => x >= '2027-01-25' && x <= '2027-01-31') && Object.keys(c).length === 7 && Math.max(...Object.values(c)) < 60,
    'con fecha: repartidas entre el 25 y el 31 de enero'
  );
  H.eq(JSON.stringify(P.items), antes, 'poner la fecha no cambia lo guardado');
  H.ok(EA.conExamen('CLF', () => S.toca('x', { prox: '2027-02-10', fecha: '2026-12-24' })) === '2027-02-10', 'otro examen no se toca');
  // simulacion: 60 preguntas respondidas bien cada vez que tocan, hasta el dia del examen
  P.items = {};
  const u = qs.slice(0, 60),
    veces = {};
  let maxDia = 0;
  for (let d = 0; d < 39; d++) {
    const f = EA.sumaDias('2026-12-24', d);
    L.dia(A, f, 10);
    let n = 0;
    u.forEach((q, i) => {
      const x = P.items[q.id];
      if (x ? S.toca(q.id, x) <= f : i % 15 === d) {
        S.reg(q.id, true, { conf: 'seguro' });
        veces[q.id] = (veces[q.id] || 0) + 1;
        n++;
      }
    });
    if (d > 20) maxDia = Math.max(maxDia, n);
  }
  const v = Object.values(veces);
  console.log('  repasos por pregunta', Math.min(...v), 'a', Math.max(...v), '; dia mas cargado del final', maxDia);
  H.ok(
    u.every(q => P.items[q.id].fecha >= '2027-01-20'),
    'todas se repasaron por ultima vez cerca del examen: ' + u.map(q => P.items[q.id].fecha).sort()[0]
  );
  H.ok(Math.max(...v) <= 6, 'la semana final no las repite cada dia');
  // boton de 5 minutos
  L.dia(A, '2026-12-24', 10);
  P.items = {};
  P.plan = null;
  P.ultimoExamen = 'SCS';
  const m = H.mods(A)[0];
  Object.assign(EA.msDe(m), { estado: 'dominado', dominado: '2026-12-23', mejor: 100, intentos: 1 });
  EA.ir('inicio');
  H.ok(!!$('#cinco'), 'boton de 5 minutos en el inicio');
  L.clic(A, '#cinco');
  H.ok(!!$('#qc .q') && /5 minutos/.test(L.texto(A)), 'un toque y ya hay pregunta');
  H.ok(L.errores().length === 0, 'cero errores: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
