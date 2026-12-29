// Dos equipos con el mismo perfil: abrir uno no pisa lo nuevo del otro, y si los dos avanzan se juntan (js/nube.js)
const H = require('./h.js'),
  L = H.L,
  F = require('./fake-claude.js');
const item = f => ({
  vistas: 1,
  aciertos: 1,
  nivel: 1,
  prox: f,
  ultimo: 'ok',
  tipo_error: null,
  razon: '',
  elegida: 'A',
  fecha: f,
  conf: 'seguro',
  rep: false
});
const espera = A => A.EA.Nube.espera();
const sinc = async A => {
  await A.EA.Nube.sincronizar();
  await espera(A);
};

(async () => {
  const srv = F.servidor(),
    cel = await F.equipo(srv, { uid: 'u1' });
  cel.EA.crearPerfil('ana', '🙂');
  cel.EA.entrar('ana');
  cel.EA.P.guia = cel.EA.hoy();
  cel.EA.P.xp = 100;
  cel.EA.guardar();
  cel.EA.ir('inicio');
  await espera(cel);
  const pc = await F.equipo(srv, { uid: 'u1' });
  pc.EA.entrar('ana');
  pc.EA.ir('inicio');
  await sinc(pc);
  await sinc(cel);
  const ids = cel.EA.EX.SCS.D.banco.slice(0, 3).map(q => q.id),
    items = A => A.EA.P.ex.SCS.items;

  // ---- 1. el celular avanza; la PC guarda un detalle antes de enterarse
  cel.EA.P.xp += 50;
  items(cel)[ids[0]] = item('2026-12-28');
  cel.EA.guardar();
  await espera(cel);
  await F.dormir(20);
  const xp1 = cel.EA.P.xp;
  pc.EA.P.guia = '2020-01-01';
  pc.EA.guardar();
  await espera(pc);
  await sinc(pc);
  H.ok(pc.EA.P.xp === xp1 && !!items(pc)[ids[0]], '1a la PC recibe lo del celular (xp ' + pc.EA.P.xp + ')');
  await sinc(cel);
  H.ok(cel.EA.P.xp === xp1 && !!items(cel)[ids[0]], '1b el celular no pierde nada (xp ' + cel.EA.P.xp + ')');

  // ---- 2. los dos estudian sin red y luego vuelven
  for (const A of [cel, pc]) A.ctl.modo.escribir = 'error';
  cel.EA.P.xp += 10;
  items(cel)[ids[1]] = item('2026-12-28');
  cel.EA.guardar();
  pc.EA.P.xp += 7;
  items(pc)[ids[2]] = item('2026-12-28');
  pc.EA.guardar();
  await F.dormir(120);
  for (const A of [cel, pc]) A.ctl.modo.escribir = 'ok';
  for (const A of [cel, pc, cel, pc]) await sinc(A);
  for (const [A, n] of [
    [cel, 'celular'],
    [pc, 'PC']
  ])
    H.ok(A.EA.P.xp === xp1 + 17 && ids.every(i => items(A)[i]), '2 lo de los dos queda en: ' + n + ' (xp ' + A.EA.P.xp + ')');

  // ---- 3. reglas de la mezcla
  const mz = cel.EA.Nube.mezcla;
  H.eq(mz({ a: 1, b: 1 }, { a: 2, b: 1 }, { a: 1, b: 3, c: 4 }, 'local'), { a: 2, b: 3, c: 4 }, '3a cada lado conserva lo suyo');
  H.eq(mz([1], [1, 2], [1, 3], 'nube'), [1, 2, 3], '3b listas unidas, lo mas nuevo al final');
  H.eq(mz({ x: 1, y: 1 }, { y: 1 }, { x: 1, y: 2 }, 'nube'), { y: 2 }, '3c lo borrado en un lado se queda borrado');
  H.eq(mz({ n: 1 }, { n: 2 }, { n: 3 }, 'local'), { n: 2 }, '3d si chocan, gana lo mas reciente');
  H.eq(L.errores(), [], 'sin errores de consola');
  H.fin();
})();
