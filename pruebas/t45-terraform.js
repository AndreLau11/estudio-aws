// Letras citadas en las explicaciones tras barajar (todos los examenes) y lo que Terraform necesita: verdadero/falso, sangria, sin nota oficial
const fs = require('fs'),
  path = require('path'),
  L = require('./lib.js'),
  H = require('./h.js');
(async () => {
  const A = await L.boot();
  L.dia(A, '2026-12-30', 10);
  L.entrar(A, 'tfa');
  const EA = A.EA,
    { ordenarOpciones, reescribirLetras } = EA.Quiz.barajar;

  // ---------- 1. "Por eso gana: X" nombra la letra que se ve ----------
  const mapa = { A: 'C', B: 'E', C: 'D', D: 'A', E: 'B', F: 'F' };
  const r = x => reescribirLetras(x, mapa);
  H.eq(r('Por eso gana: B y E: B une y E guarda.'), 'Por eso gana: E y B: E une y B guarda.', '1a dos letras y su detalle');
  H.eq(r('Por eso gana: B impide borrar y D impide cambiar.'), 'Por eso gana: E impide borrar y A impide cambiar.', '1b la segunda');
  H.eq(r('Por eso gana: A avisa. A los 30 s cierra.'), 'Por eso gana: C avisa. A los 30 s cierra.', '1c la A que es palabra no cambia');
  H.eq(r('Why it wins: A and C, because C uses a role.'), 'Why it wins: C and D, because D uses a role.', '1d en ingles');
  H.eq(r('El rol de la cuenta B entra al plan B.'), 'El rol de la cuenta B entra al plan B.', '1e cuentas y planes no cambian');
  let n = 0;
  const mal = [];
  const mira = o => {
    if (!o || typeof o !== 'object') return;
    if (o.opciones && o.correctas && typeof o.explicacion === 'string') {
      const m = r(o.explicacion).match(/Por eso gana: ([A-F](?:(?:,| y) ?[A-F])*)\b/);
      if (m) {
        n++;
        const van = o.correctas.map(k => mapa[k]);
        if (!m[1].match(/[A-F]/g).every(l => van.includes(l))) mal.push(o.id);
      }
    }
    Object.values(o).forEach(mira);
  };
  const lee = d =>
    fs.readdirSync(d, { withFileTypes: true }).forEach(x => {
      const p = path.join(d, x.name);
      if (x.isDirectory()) lee(p);
      else if (/\.json$/.test(x.name)) mira(JSON.parse(fs.readFileSync(p, 'utf8')));
    });
  ['lecciones', 'preguntas'].forEach(d => lee(path.join(__dirname, '..', 'contenido', d)));
  H.ok(n > 500, '1f revisadas ' + n + ' explicaciones');
  H.eq(mal, [], '1g todas nombran la respuesta correcta');

  // ---------- 2. Terraform ----------
  const vf = { op: { A: 'True', B: 'False' } };
  H.ok(
    Array.from({ length: 20 }, () => ordenarOpciones(vf).join('')).every(x => x === 'AB'),
    '2a verdadero/falso siempre en ese orden'
  );
  H.eq(EA.t('a {\n  b = 1\n}'), 'a {<br>\u00a0\u00a0b = 1<br>}', '2b el codigo conserva su sangria');
  H.eq(EA.t('uno  dos'), 'uno  dos', '2c el resto del texto no cambia');
  H.eq(
    EA.t('mira:\n\n```\na {\n  b\n}\n```\n\nfin'),
    'mira:<pre class="cod" tabindex="0">a {\n  b\n}</pre>fin',
    '2c2 el codigo marcado va en su recuadro'
  );
  H.ok(EA.EX.TFA.D.examen.aprobacion === null, '2d Terraform va sin nota oficial');
  EA.setExamen('TFA');
  H.eq(EA.D.modulos.filter(m => m.tiene_leccion).length, 13, '2e 13 temas con leccion');
  H.ok(
    EA.D.modulos.every(m => EA.Mapa.dib.EDIF[m.id]),
    '2f cada tema tiene su edificio en el mapa'
  );
  // ---------- 3. Terraform Professional ----------
  EA.setExamen('TFP');
  H.eq(EA.D.modulos.filter(m => m.tiene_leccion).length, 19, '3a 19 temas con leccion');
  H.ok(
    EA.D.modulos.every(m => EA.Mapa.dib.EDIF[m.id]) && EA.D.examen.aprobacion === null,
    '3b cada tema con su edificio y sin nota oficial'
  );
  const marcas = [];
  EA.D.modulos.forEach(m => {
    const l = EA.D.lecciones[m.id];
    l.tarjetas.forEach(t => {
      if (/```|\*\*/.test(EA.t(t.concepto || ''))) marcas.push(t.id);
    });
    l.mini_examen.forEach(q => {
      if (/```|\*\*/.test(EA.t(q.enunciado))) marcas.push(q.id);
    });
  });
  H.eq(marcas, [], '3c ninguna marca de codigo a la vista');
  H.fin();
})();
