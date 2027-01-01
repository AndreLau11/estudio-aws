// Examenes del inicio agrupados por nivel: grupos, orden, estrellas y que cada boton abra su examen
const L = require('./lib.js'),
  H = require('./h.js');
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-24', 10);
  L.entrar(A, 'niv');
  const EA = A.EA;
  EA.ir('inicio');
  const g = [...A.doc.querySelectorAll('.niv')].map(s => [
    s.querySelector('h4').firstChild.textContent.trim(),
    [...s.querySelectorAll('.exb')].map(b => b.dataset.ex)
  ]);
  H.eq(
    g,
    [
      ['Practitioner', ['CLF', 'AIF']],
      ['Business', ['AIB']],
      ['Associate', ['SAA', 'DVA', 'SOA', 'DEA', 'MLA']],
      ['Professional', ['SAP', 'DOP', 'AIP']],
      ['Specialty', ['SCS']],
      ['HashiCorp', ['TFA', 'TFP']],
      ['Rutas prácticas', ['LNX', 'GIT', 'PY', 'IA', 'WIN', 'K8S', 'GHA', 'OBS', 'COS']]
    ],
    'siete grupos con sus examenes'
  );
  H.eq(A.doc.querySelectorAll('.exb').length, EA.ids.length, 'un boton por examen activo');
  const est = id =>
    A.doc.querySelector('#ex-' + id + ' .est').firstChild.nodeType === 3
      ? A.doc.querySelector('#ex-' + id + ' .est').firstChild.textContent.length
      : 0;
  const dom = (id, n) => {
    EA.setExamen(id);
    EA.D.modulos.slice(0, n).forEach(m => {
      EA.P.ex[id].mods[m.id] = { estado: 'dominado' };
    });
  };
  H.eq(est('AIP'), 0, 'sin empezar: 0 estrellas');
  dom('AIP', 1);
  dom('DOP', 10);
  dom('DEA', 19);
  EA.setExamen('CLF'); // su propio examen lleva barra; las estrellas son de la lista de los demas
  EA.P.ultimoExamen = 'CLF';
  EA.ir('inicio');
  H.eq([est('AIP'), est('DOP'), est('DEA')], [1, 2, 3], 'estrellas: empezado 1, mitad 2, todo 3');
  for (const id of EA.ids) {
    EA.ir('inicio');
    L.clic(A, '#ex-' + id);
    H.ok(EA.exId === id && L.texto(A).includes(EA.D.examen.codigo), 'boton ' + id + ' abre su examen');
  }
  H.fin ? H.fin() : null;
})();
