// Avance en la nube (js/nube.js) con una db falsa en memoria (fake-claude.js)
const H = require('./h.js'),
  L = H.L,
  F = require('./fake-claude.js');
const hex = s => Buffer.from(s, 'utf8').toString('hex');
const raiz = (uid, n) => 'data/users/' + uid + '/p_' + hex(n);
const solo = (srv, desde, uid) => srv.writes.slice(desde || 0).filter(w => w.path.startsWith('data/users/' + (uid || 'u1')));
const texto = A => (A.doc.getElementById('nube-est') || { textContent: '' }).textContent;
const clase = A => (A.doc.getElementById('nube-est') || { className: '' }).className;
const copia = (A, n) => A.EA.perfiles().find(p => p.nombre === n);
const crea = (A, n, xp) => {
  A.EA.crearPerfil(n, '🙂');
  A.EA.entrar(n);
  A.EA.P.guia = A.EA.hoy();
  A.EA.P.xp = xp;
  A.EA.guardar();
};
const espera = A => A.EA.Nube.espera();
const EXS = [
  'CLF',
  'SAA',
  'SCS',
  'DVA',
  'AIF',
  'SOA',
  'SAP',
  'DOP',
  'DEA',
  'AIP',
  'MLA',
  'AIB',
  'TFA',
  'TFP',
  'LNX',
  'GIT',
  'PY',
  'IA',
  'WIN',
  'K8S',
  'GHA',
  'OBS',
  'COS'
]; // examenes activos (uno por parte en la nube)
const EXN = EXS.length;

(async () => {
  // ---- 0. sin claude: la app sigue igual
  {
    const A = await F.equipo(F.servidor(), { sinClaude: true });
    H.ok(!A.EA.Nube && !A.doc.getElementById('nube-est'), '0a sin claude: no hay EA.Nube ni indicador');
    crea(A, 'sola', 5);
    A.EA.ir('inicio');
    H.ok(
      /sola/.test(A.EA.P.nombre) && A.EA.Store.get('estudioaws:perfil:sola').xp === 5,
      '0b sin claude: crear, guardar y abrir perfil funciona'
    );
    const B = await F.equipo(F.servidor(), { sinDb: true });
    H.ok(B.EA.Nube && !B.EA.Nube.act && !B.doc.getElementById('nube-est'), '0c claude sin db: nada se activa');
    const C = await F.equipo(F.servidor(), { sinUser: true });
    H.ok(C.EA.Nube && !C.EA.Nube.act && !C.doc.getElementById('nube-est'), '0d claude sin usuario (sin id): nada se activa');
    A.w.close();
    B.w.close();
    C.w.close();
  }

  // ---- 1. primera vez sube lo local (primera migracion) + indicador + compartido.js sigue
  const srv = F.servidor();
  let A = await F.equipo(srv, { uid: 'u1' });
  H.ok(clase(A) === 'nube ok' && /Guardado/.test(texto(A)), '1a indicador inicial: ' + texto(A));
  L.dia(A, '2026-12-23', 10);
  crea(A, 'ana', 120);
  A.EA.P.ex.SCS.items.q1 = {
    vistas: 2,
    aciertos: 1,
    nivel: 1,
    prox: '2026-12-24',
    ultimo: 'ok',
    tipo_error: null,
    razon: 'ñandú',
    elegida: 'A',
    fecha: '2026-12-23',
    conf: 'seguro',
    rep: false
  };
  A.EA.guardar();
  H.ok(/trab/.test(clase(A)) && /Guardando/.test(texto(A)), '1b tras guardar: indicador "Guardando…" (' + texto(A) + ')');
  await espera(A);
  let w = solo(srv);
  const rp = raiz('u1', 'ana');
  H.ok(
    w.length === EXN + 1 && w[w.length - 1].path === rp,
    '1c subida: ' + EXN + ' partes + raiz al final (' + w.map(x => x.path.replace(rp, 'R')).join(', ') + ')'
  );
  const R = srv.docs.get(rp);
  H.ok(
    R.version === 1 &&
      Number.isFinite(R.actualizado) &&
      R.nombre === 'ana' &&
      R.p.xp === 120 &&
      Object.keys(R.partes).sort().join() === EXS.slice().sort().join() &&
      !R.p.ex,
    '1d raiz: version, actualizado, partes por examen, perfil sin ex'
  );
  H.ok(
    srv.docs.get(rp + '/ex/SCS').d.items.q1.razon === 'ñandú' && srv.docs.get(rp + '/ex/SCS').actualizado === R.partes.SCS,
    '1e parte SCS con el avance y su marca'
  );
  H.ok(clase(A) === 'nube ok' && /☁️/.test(texto(A)) && /Guardado/.test(texto(A)), '1f al terminar: ' + texto(A));
  A.EA.ir('inicio');
  H.ok(!!A.doc.getElementById('bGrupo'), '1g compartido.js sigue mostrando su tarjeta en el inicio');
  await F.dormir(150);
  H.ok(
    Array.from(srv.docs.keys()).some(k => k.startsWith('avance/')),
    '1h compartido.js sigue publicando el resumen en "avance"'
  );
  H.ok(
    Array.from(srv.docs.keys()).every(k => !k.startsWith('data/users/') || k.startsWith('data/users/u1/')),
    '1i todo lo del perfil queda bajo data/users/<uid>/'
  );

  // ---- 2. debounce: muchos guardar = 1 escritura; solo cambia lo que cambio
  let n0 = srv.writes.length;
  for (let i = 0; i < 10; i++) {
    A.EA.P.xp += 5;
    A.EA.guardar();
  }
  await espera(A);
  w = solo(srv, n0);
  H.ok(
    w.length === 1 && w[0].path === rp && w[0].data.p.xp === 170,
    '2a 10 guardar seguidos (solo xp) -> 1 escritura, solo la raiz (' + w.length + ')'
  );
  n0 = srv.writes.length;
  A.EA.P.ex.SCS.total.resp += 1;
  A.EA.guardar();
  A.EA.guardar();
  A.EA.guardar();
  await espera(A);
  w = solo(srv, n0);
  H.ok(
    w.length === 2 && w[0].path === rp + '/ex/SCS' && w[1].path === rp,
    '2b cambio en SCS -> parte SCS + raiz (' + w.map(x => x.path.replace(rp, 'R')).join(', ') + ')'
  );
  n0 = srv.writes.length;
  A.EA.guardar();
  A.EA.guardar();
  await espera(A);
  await F.dormir(100);
  H.ok(solo(srv, n0).length === 0, '2c guardar sin cambios -> 0 escrituras');
  // maxWait: guardados continuos se suben igual
  n0 = srv.writes.length;
  A.EA.Nube.cfg.debounce = 200;
  A.EA.Nube.cfg.maxWait = 300;
  for (let i = 0; i < 12; i++) {
    A.EA.P.xp += 1;
    A.EA.guardar();
    await F.dormir(50);
  }
  H.ok(
    solo(srv, n0).length >= 1,
    '2d guardados continuos: sube antes de que termine la actividad (maxWait) (' + solo(srv, n0).length + ' escrituras)'
  );
  await espera(A);
  A.EA.Nube.cfg.debounce = 40;
  A.EA.Nube.cfg.maxWait = 400;

  // ---- 2e. pagehide sube sin esperar el debounce
  A.EA.Nube.cfg.debounce = 5000;
  n0 = srv.writes.length;
  A.EA.P.xp += 7;
  A.EA.guardar();
  A.w.dispatchEvent(new A.w.Event('pagehide'));
  await F.dormir(150);
  H.ok(solo(srv, n0).length === 1, '2e pagehide: sube de inmediato (' + solo(srv, n0).length + ')');
  A.EA.Nube.cfg.debounce = 40;
  await espera(A);
  const xpA = A.EA.P.xp;

  // ---- 3. equipo nuevo: baja el perfil de la nube y aparece en perfiles
  let B = await F.equipo(srv, { uid: 'u1' });
  L.dia(B, '2026-12-23', 11); // misma fecha simulada que A: si no, el cambio de dia real sube el contador diario
  n0 = srv.writes.length;
  const cb = copia(B, 'ana');
  H.ok(
    !!cb && cb.xp === xpA && cb.ex.SCS.items.q1.razon === 'ñandú',
    '3a equipo nuevo: el perfil "ana" bajo de la nube (xp ' + (cb && cb.xp) + ')'
  );
  H.ok(
    JSON.stringify(cb.ex.SCS.items) === JSON.stringify(A.EA.P.ex.SCS.items) && JSON.stringify(cb.ex.SAA) === JSON.stringify(A.EA.P.ex.SAA),
    '3b avance por examen identico'
  );
  B.EA.ir('perfiles');
  H.ok(/ana/.test(L.texto(B)) && L.$$(B, '.prof button').length === 1, '3c aparece en la pantalla de perfiles');
  H.ok(!!B.doc.getElementById('nube-p'), '3d aviso de nube en la pantalla de perfiles: ' + B.doc.getElementById('nube-p').textContent);
  B.EA.entrar('ana');
  B.EA.ir('inicio');
  await espera(B);
  await F.dormir(100);
  H.ok(solo(srv, n0).length === 0, '3e abrir el perfil bajado no sube nada (' + solo(srv, n0).length + ')');

  // ---- 4. la nube mas nueva gana (A no cambio nada)
  B.EA.P.xp = 999;
  B.EA.guardar();
  await espera(B);
  A.EA.ir('inicio');
  n0 = srv.writes.length;
  await A.EA.Nube.sincronizar();
  await espera(A);
  H.ok(A.EA.P.xp === 999 && A.EA.Store.get('estudioaws:perfil:ana').xp === 999, '4a A recibe lo mas nuevo de B (xp ' + A.EA.P.xp + ')');
  H.ok(solo(srv, n0).length === 0, '4b A no escribio nada al bajar');
  H.ok(/999/.test(L.texto(A)) || A.doc.getElementById('xp').textContent === '999', '4c pantalla repintada con el perfil nuevo');

  // ---- 4d. guardado de rutina: lo de otro equipo entra sin redibujar la pantalla que se esta mirando
  B.EA.ir('inicio');
  await espera(B);
  B.EA.P.xp = 1100;
  B.EA.guardar();
  await espera(B);
  const marca = A.doc.createElement('i');
  A.EA.main().appendChild(marca);
  A.EA.guardar(); // lo que hace el reloj de 30 s
  await espera(A);
  H.ok(A.EA.P.xp === 1100 && marca.isConnected, '4d el dato entra y la pantalla no se refresca sola (xp ' + A.EA.P.xp + ')');
  A.EA.ir('inicio');
  H.ok(!marca.isConnected, '4e al cambiar de pantalla se ve lo nuevo');
  await espera(A);

  // ---- 5. local mas nuevo gana en un conflicto (A cambia despues de que B subio)
  const xb = B.EA.P.xp,
    junto = 1200 + 1500 - xb; // el XP de los dos se suma
  B.EA.P.xp = 1200;
  B.EA.guardar();
  await espera(B);
  await F.dormir(20);
  A.ctl.modo.escribir = 'error';
  A.EA.P.xp = 1500;
  A.EA.guardar();
  await espera(A);
  await F.dormir(30);
  H.ok(clase(A) === 'nube off' && /Sin conexión: guardado local/.test(texto(A)), '5a sin poder escribir: ' + texto(A));
  H.ok(A.EA.Store.get('estudioaws:perfil:ana').xp === 1500, '5b lo local queda guardado (se junta al volver la conexion)');
  A.ctl.modo.escribir = 'ok';
  await A.EA.Nube.sincronizar();
  await espera(A);
  H.ok(
    srv.docs.get(rp).p.xp === junto && A.EA.P.xp === junto,
    '5c conflicto: se juntan y se sube una sola vez (nube xp ' + srv.docs.get(rp).p.xp + ')'
  );
  H.ok(clase(A) === 'nube ok', '5d vuelve a "Guardado"');
  await B.EA.Nube.sincronizar();
  await espera(B);
  H.ok(B.EA.P.xp === junto, '5e B recibe lo de A');

  // ---- 5f. escritura con error + cambio local + sincronizacion por visibilitychange: lo local no se pierde
  const dos = 1600 + 1710 - junto;
  B.EA.P.xp = 1600;
  B.EA.guardar();
  await espera(B);
  await F.dormir(20);
  A.ctl.modo.escribir = 'error';
  A.EA.P.xp = 1700;
  A.EA.guardar();
  A.EA.P.xp = 1710;
  A.EA.guardar(); // dos guardados seguidos (antes la 2a marca se descartaba)
  await espera(A);
  await F.dormir(30);
  H.ok(
    A.EA.Store.get('estudioaws:perfil:ana').xp === dos && clase(A) === 'nube off',
    '5f-1 error de escritura: local guardado (xp ' + A.EA.Store.get('estudioaws:perfil:ana').xp + ') y indicador ' + clase(A)
  );
  A.EA.Nube.cfg.resync = 0;
  A.EA.Nube.ult = 0;
  A.doc.dispatchEvent(new A.w.Event('visibilitychange')); // vuelve a ser visible (document.hidden === false) -> sincroniza
  await espera(A);
  await F.dormir(50);
  await espera(A);
  H.ok(
    A.EA.P.xp === dos && A.EA.Store.get('estudioaws:perfil:ana').xp === dos,
    '5f-2 tras sincronizar por visibilitychange con la escritura fallando: lo local sigue en 1710 (memoria ' +
      A.EA.P.xp +
      ', local ' +
      A.EA.Store.get('estudioaws:perfil:ana').xp +
      ')'
  );
  H.ok(
    clase(A) === 'nube off' && srv.docs.get(rp).p.xp === 1600,
    '5f-3 sigue "Sin conexion" y la nube conserva lo de B (xp ' + srv.docs.get(rp).p.xp + ')'
  );
  A.EA.Nube.cfg.resync = 60000;
  A.ctl.modo.escribir = 'ok';
  await A.EA.Nube.sincronizar();
  await espera(A);
  H.ok(
    srv.docs.get(rp).p.xp === dos && clase(A) === 'nube ok',
    '5f-4 al volver la escritura se sube lo local (nube xp ' + srv.docs.get(rp).p.xp + ')'
  );
  await B.EA.Nube.sincronizar();
  await espera(B);
  H.ok(B.EA.P.xp === dos, '5f-5 B recibe lo de A (xp ' + B.EA.P.xp + ')');

  // ---- 6. la nube mas nueva gana en un conflicto (y queda respaldo de lo local)
  A.ctl.modo.escribir = 'error';
  A.EA.P.xp = 2000;
  A.EA.guardar();
  await espera(A);
  await F.dormir(30);
  await F.dormir(20);
  B.EA.P.xp = 2100;
  B.EA.guardar();
  await espera(B);
  A.ctl.modo.escribir = 'ok';
  await A.EA.Nube.sincronizar();
  await espera(A);
  const rsp = A.w.localStorage.getItem('estudioaws:nube-respaldo:ana');
  H.ok(A.EA.P.xp === 2000 + 2100 - dos, '6a conflicto: se juntan los dos avances (xp ' + A.EA.P.xp + ')');
  H.ok(
    !!rsp && JSON.parse(rsp).perfil.xp === 2000,
    '6b respaldo del perfil local reemplazado (xp ' + (rsp && JSON.parse(rsp).perfil.xp) + ')'
  );

  // ---- 7. cambios con la pantalla "ocupada": no se reemplaza a medias, se aplica al volver al inicio
  // A cambia de pantalla ANTES de que B guarde: si no, el guardado de cada 30 s de A podia traer lo de B estando aun en el inicio
  A.EA.ir('examen');
  B.EA.P.xp = 2200;
  B.EA.guardar();
  await espera(B);
  await A.EA.Nube.sincronizar();
  await espera(A);
  H.ok(A.EA.P.xp === 2000 + 2100 - dos, '7a en una pantalla de estudio no se reemplaza el perfil (xp ' + A.EA.P.xp + ')');
  A.EA.ir('inicio');
  await F.dormir(500);
  await espera(A);
  H.ok(A.EA.P.xp === 2000 + 2200 - dos, '7b al volver al inicio se aplica lo pendiente (xp ' + A.EA.P.xp + ')');
  A.w.close();
  B.w.close();

  // ---- 8. lectura que tarda o falla no pisa la nube
  {
    const s2 = F.servidor();
    const X = await F.equipo(s2, { uid: 'u1' });
    crea(X, 'zoe', 500);
    await espera(X);
    const nube0 = JSON.stringify(Array.from(s2.docs.entries()).filter(([k]) => k.startsWith('data/users/')));
    X.w.close();
    const P0 = await F.equipo(F.servidor(), { sinClaude: true });
    crea(P0, 'zoe', 10);
    const loc = F.volcar(P0);
    P0.w.close();
    const Y = await F.equipo(s2, {
      uid: 'u1',
      local: loc,
      modo: { leer: 'cuelga' },
      esperarInicio: false,
      cfg: { leerMs: 150, backoff: 60000 }
    });
    const nw = s2.writes.length;
    await F.dormir(600);
    H.ok(solo(s2, nw).length === 0 && copia(Y, 'zoe').xp === 10, '8a lectura que no responde: ni escribe ni cambia lo local');
    H.ok(clase(Y) === 'nube off' && /Sin conexión/.test(texto(Y)), '8b indicador: ' + texto(Y));
    Y.ctl.modo.leer = 'cache';
    Y.EA.Nube.sincronizar();
    await F.dormir(500);
    H.ok(solo(s2, nw).length === 0, '8c lectura solo de cache (vacia, sin confirmar): no sube nada');
    Y.ctl.modo.leer = 'error';
    Y.EA.Nube.sincronizar();
    await F.dormir(300);
    H.ok(solo(s2, nw).length === 0 && copia(Y, 'zoe').xp === 10, '8d lectura con error: no escribe');
    Y.ctl.modo.leer = 'ok';
    Y.EA.Nube.sincronizar();
    await F.dormir(300);
    await espera(Y);
    H.ok(
      copia(Y, 'zoe').xp === 500 && solo(s2, nw).length === 0,
      '8e al confirmarse la lectura gana la nube con mas avance (xp ' + copia(Y, 'zoe').xp + ') y la nube no se toco'
    );
    H.ok(
      JSON.stringify(Array.from(s2.docs.entries()).filter(([k]) => k.startsWith('data/users/'))) === nube0,
      '8f documentos de la nube identicos a antes'
    );
    Y.w.close();
    // nube vacia pero sin confirmar -> no subir; confirmada vacia -> subir
    const s3 = F.servidor();
    const Z = await F.equipo(s3, {
      uid: 'u1',
      local: loc,
      modo: { leer: 'cache' },
      esperarInicio: false,
      cfg: { leerMs: 150, backoff: 60000 }
    });
    await F.dormir(500);
    H.ok(solo(s3, 0).length === 0, '8g nube "vacia" solo por cache: no se sube lo local');
    Z.ctl.modo.leer = 'ok';
    Z.EA.Nube.sincronizar();
    await F.dormir(300);
    await espera(Z);
    H.ok(
      solo(s3, 0).length === EXN + 1 && s3.docs.get(raiz('u1', 'zoe')).p.xp === 10,
      '8h confirmada vacia: primera migracion sube lo local (' + solo(s3, 0).length + ' escrituras)'
    );
    Z.w.close();
  }

  // ---- 9. documento grande: se parte en trozos y vuelve igual
  {
    const s4 = F.servidor();
    const X = await F.equipo(s4, { uid: 'u1' });
    crea(X, 'big', 1);
    const it = X.EA.P.ex.SCS.items;
    Object.keys(X.EA.EX.SCS.Q).forEach((q, i) => {
      it[q] = {
        vistas: 3,
        aciertos: 1,
        nivel: 1,
        prox: '2026-12-24',
        ultimo: 'fail',
        tipo_error: 'concepto',
        razon: 'ñ'.repeat(600),
        elegida: 'A',
        fecha: '2026-12-23',
        conf: 'dudo',
        rep: false
      };
    });
    X.EA.guardar();
    await espera(X);
    const rb = raiz('u1', 'big'),
      trozos = Array.from(s4.docs.keys()).filter(k => /\/ex\/SCS\.s\d+$/.test(k));
    H.ok(
      trozos.length > 1 && s4.docs.get(rb + '/ex/SCS').n === trozos.length && !s4.docs.get(rb + '/ex/SCS').d,
      '9a SCS (~' + Math.round(JSON.stringify(X.EA.P.ex.SCS).length / 1024) + ' KB) se parte en ' + trozos.length + ' trozos'
    );
    H.ok(
      Math.max(...s4.writes.map(x => x.bytes)) < 256 * 1024,
      '9b ninguna escritura pasa de 256 KiB (maximo ' + Math.max(...s4.writes.map(x => x.bytes)) + ' bytes)'
    );
    const Y = await F.equipo(s4, { uid: 'u1' });
    H.ok(
      JSON.stringify(copia(Y, 'big').ex.SCS.items) === JSON.stringify(X.EA.P.ex.SCS.items),
      '9c otro equipo reconstruye los items identicos'
    );
    X.w.close();
    Y.w.close();
  }

  // ---- 10. borrar perfil: la nube solo se borra con confirmacion
  {
    const s5 = F.servidor();
    const X = await F.equipo(s5, { uid: 'u1' });
    crea(X, 'uno', 1);
    crea(X, 'dos', 2);
    await espera(X);
    const rU = raiz('u1', 'uno'),
      rD = raiz('u1', 'dos');
    X.EA.confirmar = () => Promise.resolve(false); // "borrar tambien de la nube?" -> cancelar
    X.EA.eliminarPerfil('uno');
    await F.dormir(100);
    await espera(X);
    H.ok(s5.docs.has(rU) && s5.docs.has(rU + '/ex/SCS'), '10a eliminar solo local: la nube conserva el perfil');
    H.ok(!!copia(X, 'uno'), '10b y vuelve a aparecer aqui al sincronizar');
    X.EA.confirmar = () => Promise.resolve(true);
    X.EA.eliminarPerfil('dos');
    await F.dormir(100);
    await espera(X);
    H.ok(
      !s5.docs.has(rD) && !Array.from(s5.docs.keys()).some(k => k.startsWith(rD + '/')),
      '10c confirmando: se borran raiz y partes de la nube'
    );
    await X.EA.Nube.sincronizar();
    await espera(X);
    H.ok(!copia(X, 'dos'), '10d no reaparece');
    X.w.close();
  }

  // ---- 11. sin permiso de escritura: no insiste, lo local sigue
  {
    const s6 = F.servidor();
    const X = await F.equipo(s6, { uid: 'u1' });
    crea(X, 'ro', 3);
    X.ctl.modo.escribir = 'invalid';
    X.EA.P.xp = 4;
    X.EA.guardar();
    await espera(X);
    await F.dormir(500);
    const intentos = X.ctl.intentos;
    X.EA.P.xp = 5;
    X.EA.guardar();
    await espera(X);
    await F.dormir(300);
    H.ok(
      clase(X) === 'nube off' && X.ctl.intentos === intentos && X.EA.Store.get('estudioaws:perfil:ro').xp === 5,
      '11 rechazo invalid_argument: indicador sin conexion, no reintenta y guarda local'
    );
    X.w.close();
  }

  // ---- 11b. dos equipos guardan en el mismo instante: nadie pisa a nadie
  {
    const s2 = F.servidor(),
      X = await F.equipo(s2, { uid: 'u7' });
    crea(X, 'par', 0);
    await espera(X);
    const Y = await F.equipo(s2, { uid: 'u7' });
    await espera(Y);
    Y.EA.entrar('par');
    await espera(Y);
    await X.EA.Nube.sincronizar();
    [X, Y].forEach(Z => {
      Z.EA.ir('inicio');
      Z.ctl.modo.retardoEsc = 5;
    });
    const xp = X.EA.P.xp,
      ids = X.EA.EX.SCS.D.banco.slice(0, 8).map(q => q.id);
    for (let i = 0; i < ids.length; i += 2) {
      [X, Y].forEach((Z, j) => {
        Z.EA.P.ex.SCS.items[ids[i + j]] = { vistas: 1, aciertos: 1, nivel: 1, prox: '2026-12-26', ultimo: 'ok', fecha: '2026-12-25' };
        Z.EA.P.xp += j ? 100 : 1; // distinto: dos sumas iguales cuentan como el mismo cambio
        Z.EA.guardar();
      });
      await Promise.all([X, Y].map(Z => Z.EA.Nube.sincronizar()));
      await Promise.all([X, Y].map(espera));
    }
    for (const Z of [X, Y, X]) await Z.EA.Nube.sincronizar();
    H.eq(
      [X, Y].map(Z => [ids.filter(i => copia(Z, 'par').ex.SCS.items[i]).length, copia(Z, 'par').xp - xp]),
      [
        [8, 404],
        [8, 404]
      ],
      '11b cuatro guardados simultaneos: los dos equipos conservan las 8 respuestas'
    );
    X.w.close();
    Y.w.close();
  }

  // ---- 12. sin errores de consola
  H.ok(L.errores().length === 0, '12 sin errores de consola: ' + L.errores().slice(0, 3).join(' | '));
  H.fin();
})().catch(e => {
  console.log('EXC', e.stack);
  process.exit(1);
});
