/* EstudioAWS - arranque y ruteo */
(function () {
'use strict';
const EA = window.EA;

EA.ir = (nombre) => {
  EA.limpiar();
  EA.hud();
  EA.avisoStorage();
  const f = EA.pantallas[nombre];
  if (!f) { EA.main().innerHTML = '<div class="card"><p>Pantalla desconocida: ' + EA.esc(nombre) + '</p></div>'; return; }
  f();
  window.scrollTo(0, 0);
};

// confirmar antes de salir de un simulacro en curso
async function nav(destino) {
  if (EA.bloqueo && !(await EA.confirmar(EA.bloqueo))) return;
  if (!EA.P) return EA.ir('perfiles');
  EA.ir(destino);
}

function boot() {
  const app = EA.main();
  try {
    EA.Store.probar();
    EA.avisoStorage();
    EA.cargarAjustes();
    EA.cargarDatos();
  } catch (e) {
    app.innerHTML = '<div class="aviso">No se pudo iniciar: ' + EA.esc(e.message) + '</div>';
    return;
  }
  document.getElementById('bHome').onclick = () => nav('inicio');
  document.getElementById('bPerfil').onclick = () => nav('perfil');
  document.getElementById('bGuia').onclick = () => nav('guia');
  document.getElementById('mute').onclick = () => { EA.aj.mute = !EA.aj.mute; EA.guardarAjustes(); EA.hud(); };
  if (EA.Glosario) EA.Glosario.iniciar();
  EA.Extra.Duda.iniciar();
  EA.ir('perfiles');
}

window.addEventListener('error', ev => {
  const app = EA.main();
  if (app && !document.getElementById('errjs')) app.insertAdjacentHTML('afterbegin', '<div class="aviso" id="errjs">Error inesperado: ' + EA.esc(ev.message) + ' (' + EA.esc(String(ev.filename || '').split('/').pop()) + ':' + ev.lineno + '). Tu avance ya guardado no se pierde.</div>');
});

boot();
})();
