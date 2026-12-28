// Al revelar algo, la pantalla va al inicio de lo nuevo y no al boton del final
const L = require('./lib.js'),
  H = require('./h.js');
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-24', 10);
  L.entrar(A, 'foc');
  const EA = A.EA,
    $ = s => L.$(A, s);
  EA.setExamen('SCS');
  let f = [];
  A.w.Element.prototype.scrollIntoView = function (o) {
    f.push([this, o.block]);
  };
  const ult = () => {
      const x = f[f.length - 1];
      f = [];
      return x || [];
    },
    botonFinal = e => !e || e.tagName === 'BUTTON';
  const q = EA.todasQ.find(x => x.n === 1),
    mal = Object.keys(q.op).find(k => !q.cor.includes(k)),
    resp = k => {
      EA.Quiz.iniciar({ titulo: 'T', items: [q], modo: 'practica' });
      f = [];
      $('.opt[data-k="' + k + '"]').click();
    };
  resp(q.cor[0]);
  let [e, b] = ult();
  H.ok(!botonFinal(e) && b === 'start' && e.firstElementChild.classList.contains('verdict'), 'acierto: va al inicio de la explicacion');
  resp(mal);
  [e, b] = ult();
  H.ok(e && e.classList.contains('recons') && b === 'start', 'fallo: va a escribir el porque');
  $('.why').value = 'porque si';
  $('.why').dispatchEvent(new A.w.Event('input'));
  $('.te').click();
  $('.rev').click();
  [e, b] = ult();
  H.ok(!botonFinal(e) && b === 'start' && e.querySelector('#next'), 'ver la correcta: inicio de la explicacion');
  EA.Quiz.iniciar({ titulo: 'T', items: Object.values(EA.PR).slice(0, 2), modo: 'practica' });
  f = [];
  $('#nome').click();
  [e, b] = ult();
  H.ok(!botonFinal(e) && b === 'start' && e.querySelector('.modelo'), 'practica libre: respuesta modelo');
  $('#siL').click();
  H.ok($('#resp') && !$('.modelo') && !$('#siL'), 'practica libre: al calificarte pasa solo a la siguiente');
  EA.Quiz.colas({ titulo: 'N', items: [{ t: 'q', def: q, mods: q.mods }], califica: () => {}, alTerminar: () => {} });
  f = [];
  $('#resp').value = 'creo que es la primera';
  $('#ver').click();
  H.ok(
    /Lo que escribiste: «creo que es la primera»/.test($('#opc').textContent) && !$('.opt.ok') && !$('#siC') && !$('#next'),
    'repaso: se ve lo escrito y las opciones sin marcar'
  );
  EA.Quiz.colas({ titulo: 'N', items: [{ t: 'q', def: q, mods: q.mods }], califica: () => {}, alTerminar: () => {} });
  f = [];
  $('#ver').click();
  H.eq(ult()[0].id, 'opc', 'repaso: ver opciones');
  $('.opt').click();
  [e, b] = ult();
  H.ok(!botonFinal(e) && b === 'start', 'repaso: explicacion');
  const g = EA.Duelos.grupos()[0];
  EA.Duelos.jugar(
    g.t,
    g.q.map(z => ({ g, q: z })),
    g.id
  );
  f = [];
  $('.opt').click();
  H.ok(ult()[0].classList.contains('verdict'), 'cual es cual');
  EA.Lesson.abrir('vpc');
  Object.assign(EA.P.ex.SCS.mods.vpc, { calHecho: true, paso: 'tarj', max: 1, pos: 0, leidas: {} });
  EA.Lesson.abrir('vpc');
  $('#go').click();
  f = [];
  $('#ver').click();
  H.eq(ult()[0].id, 'conc', 'tarjeta: inicio de lo tecnico');
  H.ok($('.key.senal'), 'senal de examen con su color');
  H.eq(L.errores(), [], 'sin errores');
  H.fin();
})().catch(e => {
  console.log('FALLA', e);
  process.exit(1);
});
