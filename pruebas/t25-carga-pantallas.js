// Carga por examen con el arranque REAL: que se pide al abrir, «Cargando…», contenido completo en cada pantalla,
// fallo de red con Reintentar, gana la ultima pantalla pedida, precarga del examen base y avance intacto.
const H = require('./h.js'),
  L = H.L,
  F = require('./fake-claude.js');
L.real = true;
const HOY = '2026-12-24',
  KP = 'estudioaws:perfil:';
const dormir = ms => new Promise(r => setTimeout(r, ms));
const hasta = async (f, ms) => {
  for (let i = 0; i < (ms || 4000) / 10; i++) {
    if (f()) return true;
    await dormir(10);
  }
  return false;
};
const datos = () => L.red.pedidos.filter(p => p.startsWith('data/')).map(p => p.slice(5));
const veces = a => datos().filter(x => x === a).length;
const limpia = () => {
  L.red.pedidos.length = 0;
  L.red.bloqueados.clear();
  L.red.retardo = {};
};
const cargando = A => !!A.doc.getElementById('cargando');
const enun = A => {
  const q = A.doc.querySelector('#qc .q');
  return q ? q.textContent.trim() : '';
};
const sinTextosVacios = (A, m) => {
  const ops = Array.from(A.doc.querySelectorAll('#qc .opt'));
  return H.ok(
    enun(A).length > 20 && ops.length > 1 && ops.every(o => o.textContent.replace(/^[A-H]/, '').trim().length > 0),
    m + ' (enunciado y ' + ops.length + ' opciones con texto)'
  );
};
const fallo = (A, ok) => ({
  vistas: 1,
  aciertos: 0,
  nivel: 0,
  prox: HOY,
  ultimo: ok ? 'ok' : 'fail',
  tipo_error: null,
  razon: '',
  elegida: '',
  fecha: '2026-12-22',
  conf: null,
  rep: false
});

async function app(nombre, prep) {
  limpia();
  const A = await L.boot();
  L.dia(A, HOY, 10);
  A.EA.crearPerfil(nombre, '🙂');
  if (prep) {
    const p = A.EA.Store.get(KP + nombre);
    prep(p, A);
    A.EA.Store.set(KP + nombre, p);
  }
  A.EA.entrar(nombre);
  A.EA.P.guia = HOY;
  A.EA.guardar();
  return A;
}
const perfil = (A, n) => A.w.localStorage.getItem(KP + (n || A.EA.P.nombre));
const conRepaso = ex => (p, A) => {
  const C = A.EA.EX[ex],
    items = {};
  Object.keys(C.Q)
    .filter(k => C.Q[k].origen !== 'medicion' && !C.Q[k].fuera)
    .slice(0, 4)
    .forEach(k => {
      items[k] = fallo();
    });
  p.ex = { [ex]: { items } };
};

(async () => {
  // ---------- 1. al abrir ----------
  {
    const A = await app('nuevo');
    H.eq(datos(), ['examenes.js', 'indice.js', 'glosario.js'], '1a al abrir solo se piden examenes, indice y glosario');
    H.ok(!A.w.DATA_SCS && !A.w.DATA_SCS_REGLAS && !A.w.DATA_SCS_DUELOS, '1b ningun examen cargado');
    A.EA.ir('inicio');
    H.ok(
      A.doc.querySelectorAll('[data-ex]').length === A.EA.ids.length && A.EA.ids.length === 22 && !cargando(A),
      '1c el inicio sale sin esperar (22 examenes)'
    );
    await dormir(500);
    H.eq(datos().length, 3, '1d perfil sin plan ni examen estudiado: no se precarga nada');
    A.w.close();
  }
  // ---------- 2. precarga del examen base ----------
  {
    const A = await app('scs', p => {
      p.ultimoExamen = 'SCS';
    });
    A.EA.ir('inicio');
    H.ok(await hasta(() => !A.EA.EX.SCS.ligero), '2a precarga el ultimo examen estudiado');
    H.ok(
      ['scs.js', 'scs-reglas.js', 'scs-duelos.js', 'scs-orden.js'].every(a => veces(a) === 1) && datos().length === 7,
      '2b solo SCS y sus tres archivos, una vez: ' + datos().join(' ')
    );
    H.ok(!!A.w.DATA_SCS_DUELOS && Object.keys(A.w.DATA_SCS_REGLAS).length > 100, '2c con reglas y ¿Cual es cual?');
    A.EA.entrarExamen('SCS');
    H.ok(!cargando(A) && !!A.doc.querySelector('.tabs'), '2d entrar al examen precargado es inmediato');
    A.w.close();
    const B = await app('plan', p => {
      p.ultimoExamen = 'SCS';
      p.plan = { ex: 'DVA', fecha: '2027-02-01', inicio: HOY, pend: 24 };
    });
    H.ok((await hasta(() => !B.EA.EX.DVA.ligero)) && B.EA.EX.SCS.ligero, '2e con plan se precarga el del plan y ningun otro');
    B.w.close();
  }
  // ---------- 3. leccion y examen de un examen no cargado ----------
  {
    const A = await app('lec');
    A.EA.ir('inicio');
    const antes = perfil(A);
    L.clic(A, '#ex-DVA');
    H.ok(cargando(A) && /Cargando DVA/.test(L.texto(A)), '3a tocar DVA muestra «Cargando…»');
    H.ok(await hasta(() => !!A.doc.querySelector('.tabs')), '3b y abre su recorrido');
    H.ok(/Developer/.test(L.texto(A)) && A.EA.exId === 'DVA', '3c es DVA');
    const mod = A.EA.disponibles[0].id;
    A.EA.Lesson.abrir(mod);
    H.ok(
      L.texto(A).includes(A.EA.D.lecciones[mod].objetivo.replace(/\s+/g, ' ').slice(0, 30)),
      '3d la portada de la leccion trae su objetivo'
    );
    L.clic(A, '#dir');
    sinTextosVacios(A, '3e mini examen');
    H.ok(veces('dva.js') === 1, '3f dva.js pedido una sola vez');
    A.EA.ir('inicio');
    H.ok(perfil(A) === antes || JSON.parse(perfil(A)).ex.DVA.total.resp === 0, '3g mirar no cambia el avance');
    A.w.close();
  }
  // entradas directas (sin pasar por el tablero): cada una espera a su examen
  const entradas = [
    [
      'Lesson.seguir (boton Seguir)',
      'DEA',
      A => {
        A.EA.setExamen('DEA');
        A.EA.Lesson.seguir(A.EA.disponibles[0].id);
      },
      A => !!A.doc.getElementById('go') && /Al terminar podr[aá]s: \S+/.test(L.texto(A))
    ],
    [
      'Lesson.abrir',
      'AIF',
      A => {
        A.EA.setExamen('AIF');
        A.EA.Lesson.abrir(A.EA.disponibles[0].id);
      },
      A => !!A.doc.getElementById('go') && /Al terminar podr[aá]s: \S+/.test(L.texto(A))
    ],
    [
      'Lesson.examenDirecto',
      'SOA',
      A => {
        A.EA.setExamen('SOA');
        A.EA.Lesson.examenDirecto(A.EA.disponibles[0].id);
      },
      A => !!A.doc.getElementById('go') && /Examen directo: \S+/.test(L.texto(A))
    ],
    [
      'Sim.iniciar',
      'CLF',
      A => {
        A.EA.setExamen('CLF');
        A.EA.Sim.iniciar('medio');
      },
      A => enun(A).length > 20
    ]
  ];
  for (const [n, ex, abre, listo] of entradas) {
    const A = await app('e_' + ex);
    abre(A);
    H.ok(cargando(A) && !A.doc.querySelector('#qc'), '3h ' + n + ': espera cargando');
    H.ok(await hasta(() => listo(A)), '3h ' + n + ': despues abre con contenido');
    A.w.close();
  }
  // ---------- 4. repaso de un examen no cargado ----------
  for (const [n, clic] of [['rutina', '[data-rut="repaso"]']]) {
    const A = await app('rep_' + n, conRepaso('SAA'));
    A.EA.ir('inicio');
    H.ok(/Repaso de hoy \(4\)/.test(L.texto(A)) && A.EA.EX.SAA.ligero, '4a el inicio cuenta 4 repasos de SAA sin cargarlo');
    L.clic(A, clic);
    H.ok(cargando(A), '4b Repasar: «Cargando…»');
    H.ok(await hasta(() => !!A.doc.querySelector('#qc .q')), '4c sale la pregunta');
    sinTextosVacios(A, '4d repaso');
    A.w.close();
  }
  {
    const A = await app('rel', (p, Z) => {
      conRepaso('AIP')(p, Z);
      p.ultimaVisita = '2026-12-10';
    });
    A.EA.ir('inicio');
    L.clic(A, '#rel');
    H.ok(cargando(A) && (await hasta(() => !!A.doc.querySelector('#qc .q'))), '4e regreso relampago de un examen sin cargar');
    sinTextosVacios(A, '4f relampago');
    A.w.close();
  }
  {
    const A = await app('puntos', conRepaso('DEA'));
    A.EA.Extra.Flojos.iniciar('DEA');
    H.ok(cargando(A) && (await hasta(() => !!A.doc.querySelector('#qc .q'))), '4g puntos debiles');
    sinTextosVacios(A, '4h puntos debiles');
    A.w.close();
  }
  {
    const A = await app('nada');
    A.EA.ir('inicio');
    A.EA.Repaso.iniciar(10, 'DOP'); // sin nada pendiente: no puede quedarse en «Cargando…»
    H.ok(
      await hasta(() => !A.EA.EX.DOP.ligero && !cargando(A) && !!A.doc.getElementById('rutina')),
      '4i si no hay nada que mostrar vuelve a donde estaba'
    );
    A.w.close();
  }
  // ---------- 5. noche (colas de SCS), buscador, cheat-sheet y ¿Cual es cual? ----------
  {
    const A = await app('noche', p => {
      p.ex = {
        SCS: { colas: '2026-12-01', reglas: { 'iam:0': { noc: '2026-12-20', sem: '2026-12-20', dom: null, fallos: 0, falloSemana: null } } }
      };
    });
    A.EA.Cola.iniciar('noc', 'SCS');
    H.ok(cargando(A), '5a repaso nocturno: «Cargando…»');
    H.ok(await hasta(() => !!A.doc.querySelector('#ver')), '5b abre la tanda');
    L.clic(A, '#ver');
    H.ok(
      L.texto(A).includes(A.EA.EX.SCS.D.lecciones.iam.reglas[0].slice(0, 30)) &&
        A.EA.EX.SCS.D.lecciones.iam.reglas[0].length > 10 &&
        L.texto(A).includes(A.w.DATA_SCS_REGLAS['iam:0'].slice(0, 30)),
      '5c con la regla y su pregunta, no el relleno'
    );
    A.w.close();
    const B = await app('bus');
    B.EA.ir('inicio');
    B.EA.$('#qBus').value = 'KMS';
    B.EA.$('#fBus').dispatchEvent(new B.w.Event('submit', { cancelable: true }));
    H.ok(cargando(B), '5d buscar: «Cargando…»');
    H.ok(
      await hasta(() => !!B.doc.getElementById('exBus') && B.doc.querySelectorAll('.res, .res2').length > 3),
      '5e resultados del examen base'
    );
    B.EA.$('#exBus').value = 'SAP';
    B.EA.$('#exBus').onchange({ target: B.EA.$('#exBus') });
    H.ok(
      cargando(B) &&
        (await hasta(() => !!B.doc.getElementById('exBus') && B.EA.exId === 'SAP' && B.doc.querySelectorAll('.res, .res2').length > 3)),
      '5f cambiar de examen en el buscador tambien espera'
    );
    B.w.close();
  }
  // ---------- 6. fallo de red ----------
  {
    const A = await app('red', (p, A) => {
      conRepaso('SAA')(p, A);
      p.ultimoExamen = 'SAA';
    });
    A.EA.ir('inicio');
    const sinListo = () => {
      const g = A.doc.getElementById('goat-inicio'),
        t = L.texto(A);
      return g ? t.replace(g.textContent, '') : t;
    }; // «¿Estoy listo?» sigue al ultimo examen tocado
    const antes = perfil(A),
      inicio = sinListo();
    L.red.bloqueados.add('data/saa.js');
    L.clic(A, '#ex-SAA');
    H.ok(await hasta(() => !!A.doc.getElementById('cgRe')), '6a sin red: boton Reintentar');
    H.ok(/No se pudieron cargar las preguntas de SAA/.test(L.texto(A)) && /avance está a salvo/.test(L.texto(A)), '6b mensaje claro');
    H.ok(A.EA.EX.SAA.ligero && !A.doc.querySelector('.tabs') && !A.doc.querySelector('#qc'), '6c no se pinta nada vacio');
    L.clic(A, '#cgRe');
    H.ok(cargando(A) && (await hasta(() => !!A.doc.getElementById('cgRe'))), '6d reintentar sin red vuelve a avisar');
    L.clic(A, '#cgIni');
    H.ok(sinListo() === inicio && perfil(A) === antes, '6e volver: mismo inicio y avance intacto byte a byte');
    L.clic(A, '#ex-SAA');
    await hasta(() => !!A.doc.getElementById('cgRe'));
    L.red.bloqueados.clear();
    L.clic(A, '#cgRe');
    H.ok((await hasta(() => !!A.doc.querySelector('.tabs'))) && !A.EA.EX.SAA.ligero, '6f con red, Reintentar abre el examen');
    H.ok(A.doc.querySelectorAll('script[src="data/saa.js"]').length === 1, '6g queda un solo <script> de saa (los fallidos se quitan)');
    H.ok(perfil(A) === antes, '6h avance intacto');
    A.w.close();
  }
  // un solo archivo de SCS caido: tampoco se pinta a medias
  {
    const A = await app('red2');
    L.red.bloqueados.add('data/scs-reglas.js');
    A.EA.entrarExamen('SCS');
    H.ok((await hasta(() => !!A.doc.getElementById('cgRe'))) && A.EA.EX.SCS.ligero, '6i si falla un extra de SCS, avisa y sigue ligero');
    L.red.bloqueados.clear();
    L.clic(A, '#cgRe');
    H.ok(
      (await hasta(() => !!A.doc.querySelector('.tabs'))) && !!A.w.DATA_SCS_REGLAS && veces('scs.js') === 1,
      '6j al reintentar pide solo lo que faltaba'
    );
    A.w.close();
  }
  // ---------- 7. gana la ultima pantalla pedida ----------
  {
    const A = await app('carrera');
    A.EA.ir('inicio');
    L.red.retardo = { 'data/saa.js': 500, 'data/dva.js': 100 };
    L.clic(A, '#ex-SAA');
    A.doc.getElementById('bHome').click();
    await dormir(5);
    H.ok(!!A.doc.getElementById('rutina'), '7a durante la carga se puede volver al inicio');
    L.clic(A, '#ex-DVA');
    await dormir(900);
    H.ok(
      A.EA.exId === 'DVA' && /Developer/.test(L.texto(A)) && !!A.doc.querySelector('.tabs') && !A.EA.EX.SAA.ligero,
      '7b SAA llega tarde y no pisa a DVA'
    );
    A.doc.getElementById('bHome').click();
    await dormir(5);
    L.red.retardo = { 'data/sap.js': 200 };
    L.clic(A, '#ex-SAP');
    A.doc.getElementById('bHome').click();
    await dormir(600);
    H.ok(!!A.doc.getElementById('rutina') && !A.doc.querySelector('.tabs'), '7c quien se fue al inicio se queda en el inicio');
    L.red.retardo = { 'data/dop.js': 200 };
    L.clic(A, '#ex-DOP');
    A.EA.entrarExamen('DOP');
    H.ok((await hasta(() => !!A.doc.querySelector('.tabs'))) && veces('dop.js') === 1, '7d dos toques seguidos: un solo <script>');
    A.w.close();
  }
  // ---------- 8. reportadas en Perfil y datos ----------
  {
    let id, texto;
    const A = await app('rep', (p, Z) => {
      id = Object.keys(Z.EA.EX.CLF.Q)[0];
      p.reportes = [{ ex: 'CLF', id, tipo: 'mal', nota: '', fecha: HOY }];
    });
    L.red.bloqueados.add('data/clf.js');
    A.EA.ir('perfil');
    H.ok(
      !!A.doc.getElementById('exp') && /Cargando el texto/.test(L.texto(A)),
      '8a Perfil sale al momento (se puede exportar) y la lista dice «Cargando el texto…»'
    );
    H.ok(await hasta(() => !!A.doc.getElementById('cgRep')), '8b sin red: aviso y Reintentar en la tarjeta');
    H.ok(
      !/Pregunta ya no disponible|Cargando el texto/.test(L.texto(A)) && !!A.doc.getElementById('exp'),
      '8c sin textos vacios ni «no disponible»'
    );
    L.red.bloqueados.clear();
    L.clic(A, '#cgRep');
    H.ok(
      await hasta(() => {
        const C = A.EA.EX.CLF;
        return !C.ligero && A.doc.getElementById('app').textContent.includes(C.Q[id].enun.slice(0, 40));
      }),
      '8d al reintentar sale el enunciado'
    );
    A.w.close();
  }
  // ---------- 9. la nube (claude.ai) no repinta ni reemplaza el perfil mientras carga ----------
  {
    limpia();
    const srv = F.servidor();
    const A = await F.equipo(srv, { uid: 'u1' });
    L.dia(A, HOY, 10);
    A.EA.crearPerfil('nube', '🙂');
    A.EA.entrar('nube');
    A.EA.P.guia = HOY;
    A.EA.guardar();
    await A.EA.Nube.espera();
    A.EA.ir('inicio');
    L.red.retardo = { 'data/saa.js': 200 };
    L.clic(A, '#ex-SAA');
    H.ok(A.EA.Nube.pantalla === 'cargando', '9a la nube sabe que hay una carga en curso (' + A.EA.Nube.pantalla + ')');
    await A.EA.Nube.sincronizar();
    H.ok(cargando(A), '9b sincronizar no quita la carga');
    H.ok(await hasta(() => !!A.doc.querySelector('.tabs')), '9c y el examen se abre');
    A.w.close();
  }
  const err = L.errores().filter(e => !/Could not load|status code 503|Failed to load/i.test(e));
  H.ok(!err.length, '9d sin errores inesperados ' + err.slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('FALLA excepcion ' + e.stack);
  process.exit(1);
});
