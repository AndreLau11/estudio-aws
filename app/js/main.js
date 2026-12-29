/* EstudioAWS - arranque y ruteo */
(function () {
  'use strict';
  const EA = window.EA;

  let pantalla = 'perfiles'; // ultima pantalla pedida con EA.ir (sin contar la de carga)
  EA.ir = nombre => {
    if (nombre !== 'cargando') pantalla = nombre;
    if (EA.Pomo) EA.Pomo.fuera(); // fuera de la lección el pomodoro se detiene
    EA.limpiar();
    EA.hud();
    EA.avisoStorage();
    const f = EA.pantallas[nombre];
    if (!f) {
      EA.main().innerHTML = '<div class="card"><p>Pantalla desconocida: ' + EA.esc(nombre) + '</p></div>';
      return;
    }
    f();
    window.scrollTo(0, 0);
  };

  // confirmar antes de salir de un simulacro en curso
  async function nav(destino) {
    if (EA.bloqueo && !(await EA.confirmar(EA.bloqueo))) return;
    if (!EA.P) return EA.ir('perfiles');
    EA.ir(destino);
  }

  // ---------- tecla Esc = atrás ----------
  // Hace lo mismo que el botón de salir o volver de la pantalla, con su confirmación. Sin botón, va al inicio.
  const ATRAS = '#qSalir,#dSalir,#frSal,#ordSal,#bSal,#bVolverMapa,#bVolver,#bIni,#frIni,#gOk1,#dFin,#goatVv,#ordFin,#cgIni,#mantVv,#vv';
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.repeat || e.isComposing || e.defaultPrevented) return;
    const ventana = document.querySelector('.modal-bg,[role="dialog"]');
    if (ventana) {
      // la del tema no tenía Esc; las demás ya se cierran solas y el descanso del pomodoro se decide con sus botones
      const cerrar = EA.$('#mC', ventana);
      if (cerrar) cerrar.click();
      return;
    }
    if (document.getElementById('hud').classList.contains('menu')) return document.getElementById('bMas').click();
    const foco = document.activeElement;
    if (foco && /^(INPUT|TEXTAREA|SELECT)$/.test(foco.tagName)) return foco.blur(); // escribiendo: el primer Esc solo sale del cuadro
    if (!EA.P) return;
    const boton = EA.$$(ATRAS, EA.main()).find(b => !b.disabled && !b.closest('[hidden]'));
    if (boton) boton.click();
    else if (!EA.$('#bSeguir')) nav('inicio'); // #bSeguir: ya está en el inicio
  });

  // ---------- carga por examen ----------
  // Ninguna pantalla pinta contenido de un examen ligero: primero se carga (con «Cargando…») y despues se abre lo pedido.
  // Gana la ultima pantalla pedida: si mientras carga se pinta otra cosa, la tarjeta de carga sale del documento y lo anterior ya no se abre.
  // La carga es una pantalla mas ('cargando'), asi la sincronizacion de la nube no repinta ni reemplaza el perfil en medio.
  EA.conDatos = (id, abrir) => {
    const c = EA.EX[id];
    if (!c || !c.ligero) return abrir();
    esperar(id, abrir, pantalla);
  };
  function esperar(id, abrir, desde) {
    EA.setExamen(id);
    EA.ir('cargando');
    const caja = document.createElement('div');
    caja.className = 'card';
    caja.id = 'cargando';
    const cod = EA.esc(EA.EX[id].D.examen.codigo);
    caja.innerHTML = '<p class="hint" role="status">⏳ Cargando ' + cod + '…</p>';
    EA.main().replaceChildren(caja);
    EA.cargarExamen(id)
      .then(
        () => {
          if (!caja.isConnected || !EA.P) return;
          EA.setExamen(id);
          abrir();
          if (caja.isConnected) EA.ir(desde); // no habia nada que pintar (p. ej. sin repasos pendientes): vuelve a donde estaba
        },
        () => {
          if (!caja.isConnected) return;
          caja.innerHTML =
            '<div class="aviso" role="alert">No se pudieron cargar las preguntas de ' +
            cod +
            '. Tu avance está a salvo. Revisa tu conexión y vuelve a intentar.</div>' +
            '<div class="row"><button class="btn" id="cgRe">Reintentar</button><button class="btn ghost" id="cgIni">Volver al inicio</button></div>';
          EA.$('#cgRe', caja).onclick = () => esperar(id, abrir, desde);
          EA.$('#cgIni', caja).onclick = () => EA.ir('inicio');
        }
      )
      .catch(e =>
        setTimeout(() => {
          throw e;
        })
      ); // un error al pintar se ve igual que siempre
  }
  // Entradas que muestran contenido: se envuelven para que esperen a su examen (cual(...args) dice cual; sin el, el actual)
  function puerta(obj, metodo, cual) {
    const f = obj[metodo];
    obj[metodo] = (...args) => {
      const id = EA.P && (cual ? cual(...args) : EA.exId);
      return id ? EA.conDatos(id, () => f(...args)) : f(...args);
    };
  }
  function ponerPuertas() {
    EA.pantallas.cargando = () => {};
    puerta(EA.pantallas, 'examen');
    puerta(EA.pantallas, 'buscar'); // todo el tablero del examen (lecciones, simulacros, ¿Cual es cual?, cheat-sheet...)
    puerta(EA.Lesson, 'abrir');
    puerta(EA.Lesson, 'examenDirecto');
    puerta(EA.Lesson, 'seguir');
    puerta(EA.Sim, 'iniciar');
    puerta(EA.Repaso, 'iniciar', (n, ex) => ex || EA.exId);
    puerta(EA.Repaso, 'relampago', () => EA.Repaso.relampagoExamen());
    puerta(EA.Cola, 'iniciar', (k, ex) => ex || EA.exId);
    puerta(EA.Extra.Flojos, 'iniciar', ex => ex || EA.exId);
    // Perfil y datos no espera (exportar el avance nunca depende de la red): solo la lista de reportadas necesita texto
    const perfil = EA.pantallas.perfil;
    EA.pantallas.perfil = () => {
      perfil();
      textosReportes();
    };
    // Al entrar un perfil se precarga en segundo plano su examen (el del plan o el ultimo que estudio)
    const entrar = EA.entrar;
    EA.entrar = nombre => {
      const ok = entrar(nombre);
      if (ok)
        setTimeout(() => {
          const id = EA.P && (EA.Extra.Plan.examen() || EA.P.ultimoExamen);
          if (id && EA.EX[id]) EA.cargarExamen(id).catch(() => {}); // si falla, se avisa al abrirlo
        }, 300);
      return ok;
    };
  }
  function textosReportes() {
    const card = EA.$('#reportes');
    if (!card) return;
    const ids = Array.from(new Set(EA.P.reportes.map(r => r.ex))).filter(id => EA.EX[id] && EA.EX[id].ligero);
    if (!ids.length) return;
    Promise.all(ids.map(EA.cargarExamen)).then(
      () => {
        if (!card.isConnected) return;
        card.outerHTML = EA.Extra.htmlReportes();
        EA.Extra.wireReportes(() => EA.ir('perfil'));
      },
      () => {
        if (!card.isConnected) return;
        EA.$$('.rep-carga', card).forEach(x => {
          x.textContent = 'Texto sin cargar';
        });
        card.insertAdjacentHTML(
          'beforeend',
          '<div class="aviso" role="alert">No se pudo cargar el texto de las preguntas.</div><div class="row"><button class="btn ghost" id="cgRep">Reintentar</button></div>'
        );
        EA.$('#cgRep', card).onclick = () => EA.ir('perfil');
      }
    );
  }

  async function boot() {
    const app = EA.main();
    try {
      EA.Store.probar();
      EA.avisoStorage();
      EA.cargarAjustes();
      if (EA.aj.lengua === 'en') await EA.Ingles.preparar(); // sin red abre en español
      EA.cargarDatos();
      ponerPuertas();
    } catch (e) {
      const red = !window.DATA_INDICE || !window.DATA_EXAMENES; // no llegó un archivo: casi siempre es la conexión
      app.innerHTML =
        '<div class="aviso" role="alert">' +
        (red ? 'No se pudo abrir la app: revisa tu conexión. Tu avance está a salvo.' : 'No se pudo iniciar: ' + EA.esc(e.message)) +
        '</div><div class="row"><button class="btn" id="reAbrir">Reintentar</button></div>';
      document.getElementById('reAbrir').onclick = () => location.reload();
      return;
    }
    document.getElementById('bHome').onclick = () => nav('inicio');
    document.getElementById('bPerfil').onclick = () => nav('perfil');
    document.getElementById('bGuia').onclick = () => nav('guia');
    document.getElementById('mute').onclick = () => {
      EA.aj.mute = !EA.aj.mute;
      EA.guardarAjustes();
      EA.hud();
    };
    if (EA.Glosario) EA.Glosario.iniciar();
    EA.Extra.Duda.iniciar();
    EA.ir('perfiles');
  }

  window.addEventListener('error', ev => {
    const app = EA.main();
    if (app && !document.getElementById('errjs'))
      app.insertAdjacentHTML(
        'afterbegin',
        '<div class="aviso" id="errjs">Error inesperado: ' +
          EA.esc(ev.message) +
          ' (' +
          EA.esc(
            String(ev.filename || '')
              .split('/')
              .pop()
          ) +
          ':' +
          ev.lineno +
          '). Tu avance ya guardado no se pierde.</div>'
      );
  });

  boot();
})();
