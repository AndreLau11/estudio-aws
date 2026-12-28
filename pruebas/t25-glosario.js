// El glosario del pie muestra solo las siglas ya desplegadas
const L = require('./lib.js'),
  H = require('./h.js');
const esp = () => new Promise(r => setTimeout(r, 30));
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-24', 10);
  L.entrar(A, 'glo');
  const EA = A.EA,
    D = A.w.document,
    $ = s => D.querySelector(s);
  EA.setExamen('SCS');
  const pie = () => ($('#glosario-pie').hidden ? [] : [...D.querySelectorAll('#glosario-pie dt')].map(x => x.textContent)),
    sig = s => [...new Set([...D.querySelectorAll(s + ' .sg')].map(x => x.dataset.g))];
  let n = 0;
  for (const id of ['monitoreo', 'cifrado', 'iam']) {
    EA.Lesson.abrir(id);
    Object.assign(EA.P.ex.SCS.mods[id], { calHecho: true, paso: 'tarj', max: 1, pos: 0, leidas: {} });
    EA.Lesson.abrir(id);
    $('#go').click();
    await esp();
    const oc = sig('#conc'),
      fuera = [...new Set([...D.querySelectorAll('#app .sg')].filter(x => !x.closest('#conc')).map(x => x.dataset.g))],
      solo = oc.filter(x => !fuera.includes(x));
    n += solo.length;
    H.eq(
      pie().filter(x => solo.includes(x)),
      [],
      id + ': lo tecnico oculto no sale'
    );
    H.eq(pie().sort(), fuera.sort(), id + ': sale lo que se ve');
    $('#ver').click();
    await esp();
    H.ok(
      oc.every(x => pie().includes(x)),
      id + ': al desplegar se agregan'
    );
  }
  H.ok(n > 0, 'habia siglas ocultas que comprobar (' + n + ')');
  EA.ui.tab = 'comp';
  EA.ir('examen');
  await esp();
  const d = [...D.querySelectorAll('.det2')].find(x =>
    [...x.querySelectorAll('.sg')].some(a => !a.closest('summary') && !pie().includes(a.dataset.g))
  );
  H.ok(!!d, 'comparaciones cerradas: no salen sus siglas');
  const nuevas = [...d.querySelectorAll('.sg')].map(a => a.dataset.g),
    antes = pie().length;
  d.open = true;
  await esp();
  H.ok(pie().length > antes && nuevas.every(x => pie().includes(x)), 'al abrirla salen');
  d.open = false;
  await esp();
  H.eq(pie().length, antes, 'al cerrarla se quitan');
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA', e);
  process.exit(1);
});
