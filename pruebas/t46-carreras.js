// "¿Qué quiero ser?" (js/carreras.js): carreras, estado de cada paso, qué sigue y tarjeta del inicio
const H = require('./h.js'),
  L = H.L;
(async () => {
  const A = await H.arranca('2026-12-30', 10, 'carr'),
    EA = A.EA,
    C = EA.Carreras,
    $ = s => L.$(A, s);
  EA.P.ultimoExamen = 'SCS';

  // ---- 1. datos: sin pasos repetidos y todo examen de AWS bien escrito
  const pasos = c => c.base.concat(c.esp, c.mas).map(p => p[0]);
  H.ok(
    C.LISTA.every(c => new Set(pasos(c)).size === pasos(c).length),
    '1a ninguna carrera repite un paso'
  );
  C.LISTA.forEach(c => {
    EA.ui.carrera = c.id;
    EA.ir('carrera');
    H.eq(A.doc.querySelectorAll('.cp').length, pasos(c).length, '1b ' + c.id + ' pinta todos sus pasos');
    H.ok(
      [...A.doc.querySelectorAll('.cp b')].every(b => !/^[A-Z0-9]{2,5}$/.test(b.textContent) || b.textContent === 'Git'),
      '1c ' + c.id + ' muestra nombres, no códigos'
    );
  });

  // ---- 2. elegir
  EA.ir('inicio');
  H.ok(/Elige tu carrera/.test($('#crIr').textContent), '2a sin carrera: invitación en el inicio');
  EA.P.mant.certs = ['CLF', 'SAA', 'DVA'];
  L.clic(A, '#crIr');
  L.clic(A, '[data-carrera="devops"]');
  H.ok(EA.P.carrera == null, '2b mirar una carrera no la elige');
  L.clic(A, '[data-carrera="infra"]');
  L.clic(A, '#crMia');
  H.eq(EA.P.carrera, 'infra', '2c "Quiero ser esto" la guarda');
  H.ok(!$('#crMia') && /Esta es tu carrera/.test(L.texto(A)), '2d y ya no pide elegirla');
  H.eq(C.calc(C.LISTA[0]).hechos, 2, '2e las certificaciones ganadas cuentan como pasos listos');

  // ---- 3. qué sigue
  const infra = C.LISTA[0];
  EA.P.plan = { ex: 'SCS', fecha: '2027-02-01' };
  H.eq(C.calc(infra).sigue.id, 'SCS', '3a con fecha de examen, sigue ese');
  EA.P.plan = null;
  const s = C.calc(infra).sigue;
  H.ok(s && EA.EX[s.id] && s.k !== 'ganada', '3b sin fecha, el primero disponible');
  EA.setExamen('SCS');
  EA.D.modulos.forEach(m => (EA.P.ex.SCS.mods[m.id] = { estado: 'dominado' }));
  H.eq(C.paso('SCS').k, 'hecho', '3c todos los temas: listo');
  H.eq(C.paso('NOEXISTE').k, 'pronto', '3d sin lecciones: próximamente');
  EA.ir('carrera');
  H.ok(
    [...A.doc.querySelectorAll('.cp-pronto')].every(b => b.disabled && /Próximamente/.test(b.textContent)),
    '3e lo que falta no se puede abrir'
  );

  // ---- 4. inicio y guardado
  EA.ir('inicio');
  H.ok(/Infraestructura y seguridad/.test($('#crIr').textContent) && /3 de 15 pasos/.test($('#crIr').textContent), '4a tarjeta con avance');
  EA.guardar();
  EA.entrar('carr');
  H.eq(EA.P.carrera, 'infra', '4b sigue elegida al volver');
  const P = JSON.parse(JSON.stringify(EA.P));
  P.carrera = '<b>x</b>';
  H.eq(EA.importarPerfil(P).carrera, null, '4c un valor raro se limpia al importar');
  EA.ir('carrera');
  A.doc.dispatchEvent(new A.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  H.ok($('#bSeguir'), '4d Esc vuelve al inicio');
  H.eq(L.errores(), [], 'sin errores de consola');
  H.fin();
})();
