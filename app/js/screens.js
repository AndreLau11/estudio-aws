/* EstudioAWS - pantallas: perfiles, inicio, dashboard del examen (CLF, SAA), perfil y datos */
(function () {
'use strict';
const EA = window.EA;
const esc = EA.esc, t = EA.t, SND = EA.SND;
const P0 = EA.pantallas = {};
const main = () => EA.main();

const EMO = { 'conceptos-nube': '🏢', 'infra-global': '🗺️', 'iam': '🛂', 'organizations': '🏛️', 'vpc': '🏘️', 'ec2': '🚗', 'escalado-balanceo': '🍽️', 'lambda': '🚕', 'contenedores': '🚢', 's3': '🗄️', 'almacenamiento-archivos': '📚', 'rds': '🗃️', 'dynamodb': '🔢', 'cache': '📝', 'mensajeria': '📮', 'orquestacion': '👷', 'analitica': '🏭', 'api-gateway': '🪟', 'cognito': '🎫', 'entrega-contenido': '🏪', 'cifrado': '🔑', 'servicios-seguridad': '👮', 'monitoreo': '🖥️', 'cicd': '🛠️', 'iac-plataforma': '📐', 'migracion': '🚚', 'costos-soporte': '💰', 'ia-ml': '🤖', 'servicios-negocio': '🛍️', 'recuperacion-desastres': '🧯' };
const emo = id => EMO[id] || '🏙️';
const EMOJIS = ['🙂', '😎', '🤓', '🦊', '🐼', '🦉', '🚀', '🌟', '🐙', '🦄'];
const META_OPC = [{ tipo: 'min', valor: 10 }, { tipo: 'min', valor: 20 }, { tipo: 'min', valor: 30 }, { tipo: 'preg', valor: 5 }, { tipo: 'preg', valor: 10 }, { tipo: 'preg', valor: 20 }];
const metaTxt = m => m.valor + (m.tipo === 'min' ? ' min' : ' preguntas');
const SEM = pct => (pct >= 80 ? 'g' : pct >= 60 ? 'y' : 'r');

// En el artifact de claude.ai la descarga directa esta bloqueada: se usa la capacidad "downloads"; en local, el enlace de siempre
async function descargar(nombre, obj) {
  const txt = JSON.stringify(obj, null, 2);
  const cl = window.claude && typeof window.claude.use === 'function' ? window.claude : null;
  if (cl) {
    const dl = await cl.use('downloads').catch(() => null);
    if (!dl) throw new Error('Este visor no permite descargar archivos.');
    try { await dl.save({ filename: nombre, data: txt }); return true; }
    catch (e) { if (e && e.code === 'declined') return false; throw new Error(e && e.message || 'No se pudo descargar'); }
  }
  const blob = new Blob([txt], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nombre;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  return true;
}
function leerArchivo(file) {
  return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(fr.error); fr.readAsText(file); });
}
function pillsMeta() {
  const m = EA.P.meta;
  return '<div class="pills">' + META_OPC.map((o, i) => '<button class="pill' + (o.tipo === m.tipo && o.valor === m.valor ? ' on' : '') + '" data-meta="' + i + '">' + metaTxt(o) + '</button>').join('') + '</div>';
}
function ligarMeta(root, refrescar) {
  EA.$$('[data-meta]', root).forEach(b => b.onclick = () => { EA.P.meta = Object.assign({}, META_OPC[+b.dataset.meta]); EA.guardar(); EA.hud(); SND.tap(); refrescar(); });
}

// ---------- 1. Perfiles ----------
P0.perfiles = () => {
  if (EA.P) EA.guardar();
  EA.P = null; EA.hud();
  const ult = EA.Store.get('estudioaws:ultimo');
  const ps = EA.perfiles().sort((a, b) => (b.nombre === ult) - (a.nombre === ult));
  let emoji = EMOJIS[0];
  main().innerHTML = '<div class="card"><h2>🏙️ EstudioAWS</h2><p class="hint">Prepara los examenes AWS (' + EA.ids.map(id => esc(EA.EX[id].D.examen.codigo)).join(' y ') + ') con una ciudad como mapa. Cada persona tiene su perfil y su avance.</p></div>' +
    (ps.length ? '<div class="card"><h3>¿Quien estudia hoy?</h3><div class="prof">' + ps.map(p => '<button data-n="' + esc(p.nombre) + '"' + (p.nombre === ult ? ' autofocus' : '') + '><span class="em">' + esc(p.emoji || '🙂') + '</span><b>' + esc(p.nombre) + '</b><span class="hint">nivel ' + EA.nivel(p.xp || 0) + ' · ' + (p.xp || 0) + ' XP' + (p.nombre === ult ? ' · ultimo' : '') + '</span></button>').join('') + '</div></div>' : '') +
    '<div class="card"><h3>Crear perfil</h3><input type="text" id="pn" maxlength="24" placeholder="Tu nombre" autocomplete="off"><div class="emojis" id="emojis">' +
    EMOJIS.map((e, i) => '<button data-e="' + e + '" class="' + (i === 0 ? 'on' : '') + '">' + e + '</button>').join('') + '</div><div class="row"><button class="btn" id="crear">Crear y entrar</button></div></div>';
  EA.$$('.prof button').forEach(b => b.onclick = () => { if (EA.entrar(b.dataset.n)) { SND.tap(); EA.ir('inicio'); } else EA.toast('No se pudo abrir ese perfil'); });
  EA.$$('#emojis button').forEach(b => b.onclick = () => { emoji = b.dataset.e; EA.$$('#emojis button').forEach(x => x.classList.toggle('on', x === b)); });
  const crear = () => {
    const n = EA.$('#pn').value.trim();
    if (!n) { EA.toast('Escribe un nombre'); return; }
    if (EA.existePerfil(n)) { EA.toast('Ya existe un perfil con ese nombre'); return; }
    EA.crearPerfil(n, emoji); EA.entrar(n.slice(0, 24)); SND.ok(); EA.ir('inicio');
  };
  EA.$('#crear').onclick = crear;
  EA.$('#pn').onkeydown = e => { if (e.key === 'Enter') crear(); };
};

// ---------- Rutina (tarjeta del inicio) y guia del metodo ----------
// Marcas por perfil en P.rut (fechas AAAA-MM-DD; semanal guarda el lunes de la semana) y P.guia (fecha en que se abrio la guia).
// La hora local se lee con EA.ahora() y el dia con EA.hoy() (asi se pueden simular en pruebas).
const R = EA.Rutina = { HORA_NOCHE: 19, XP_NOCHE: 5, XP_SEMANAL: 20 };
R.examenBase = () => { const P = EA.P, pe = EA.Extra.Plan.examen(); if (pe) return pe; return P.ultimoExamen && EA.EX[P.ultimoExamen] ? P.ultimoExamen : (EA.exId && EA.EX[EA.exId] ? EA.exId : EA.ids[0]); };
// Examen con mas reglas #nocturno marcadas (si no hay ninguna, el base)
R.cheatExamen = () => {
  let mejor = R.examenBase(), n0 = 0, total = 0;
  EA.ids.forEach(id => {
    const rg = EA.P.ex[id].reglas, n = Object.keys(rg).filter(k => rg[k] === 'nocturno').length;
    total += n; if (n > n0) { n0 = n; mejor = id; }
  });
  return { id: mejor, n: total };
};
// Zona mas debil = dominio con menor % en Estadisticas (EA.statsDominios, el mismo calculo); solo dominios con simulacro armable
R.zonaDebil = id => EA.conExamen(id, () => {
  const sd = EA.statsDominios(), act = EA.Sim.dominiosActivos();
  let best = null;
  act.forEach(d => {
    if (!sd[d] || !sd[d].vistos) return;
    const p = EA.pct(sd[d].ok, sd[d].vistos);
    if (!best || p < best.pct) best = { id: d, nombre: EA.dom[d].nombre, pct: p };
  });
  if (!best && act.length) best = { id: act[0], nombre: EA.dom[act[0]].nombre, pct: null };
  return best;
});
// Tema con peor resultado en el mini examen (menor "mejor mini" entre los que ya intentaste)
R.peorMini = id => EA.conExamen(id, () => {
  let best = null;
  EA.D.modulos.forEach(m => {
    const ms = EA.P.mods[m.id];
    if (!m.tiene_leccion || !ms || !ms.intentos) return;
    if (!best || ms.mejor < best.mejor) best = { id: m.id, imagen: m.imagen, mejor: ms.mejor };
  });
  return best;
});
R.estado = () => {
  const P = EA.P, hoy = EA.hoy(), semana = EA.lunesDe(hoy);
  let venc = 0, mayor = null, mayorN = 0;
  EA.ids.forEach(id => { const n = EA.conExamen(id, () => EA.SRS.vencidos().length); venc += n; if (n > mayorN) { mayorN = n; mayor = id; } });
  const base = R.examenBase(), cheat = R.cheatExamen();
  const e = {
    hoy, semana, venc, repasoExamen: mayor, base, cheat,
    noche: EA.ahora().getHours() >= R.HORA_NOCHE, domingo: EA.diaSemana(hoy) === 0,
    repasoOk: venc === 0 || P.rut.repaso === hoy, leccionOk: P.rut.leccion === hoy,
    nocheOk: P.rut.noche === hoy, semanalOk: P.rut.semanal === semana,
    scs: EA.Cola.activo(base) // el examen base lleva colas automaticas (hoy SCS): filas de noche y semana nuevas
  };
  if (e.scs) {
    // cn/cs = lo que toca hacer (esta noche / este domingo, con sus topes); cq/cqs = todo lo que hay en cada cola
    e.cn = EA.Cola.plan('noc', base); e.cq = EA.Cola.cuenta('noc', base);
    e.cs = EA.Cola.plan('sem', base); e.cqs = EA.Cola.cuenta('sem', base);
    e.faltan = (7 - EA.diaSemana(hoy)) % 7; // dias que faltan para el domingo
    if (e.noche && !e.nocheOk && !e.cn.tokens.length) e.nocheOk = true; // sin nada en la cola: queda hecha, sin XP
    if (e.domingo && !e.semanalOk && !e.cs.tokens.length) e.semanalOk = true;
  }
  if (e.domingo) {
    e.simAbierto = EA.conExamen(base, () => EA.simDesbloqueado());
    if (e.simAbierto) e.zona = R.zonaDebil(base); else e.mini = R.peorMini(base);
  }
  return e;
};
// "Hecho" de la noche (una vez por dia) o del domingo (una vez por semana): marca y da XP una sola vez.
// Devuelve los XP dados (0 si ya estaba marcado o no toca).
R.hecho = k => {
  const e = R.estado();
  if (k === 'noche') {
    if (!e.noche || e.nocheOk) return 0;
    EA.marcaDia('noche', e.hoy); EA.xp(R.XP_NOCHE); return R.XP_NOCHE;
  }
  if (k === 'semanal') {
    if (!e.domingo || e.semanalOk) return 0;
    EA.marcaDia('semanal', e.semana); EA.xp(R.XP_SEMANAL); return R.XP_SEMANAL;
  }
  return 0;
};
// Cierre de la tanda de la noche o del domingo (repaso automatico de las colas): marca la fila y da el XP una sola vez
// (noche: una vez por dia; semanal: una vez por semana). Devuelve los XP dados (0 si ya estaba marcado).
R.cerrar = k => {
  const hoy = EA.hoy(), semana = EA.lunesDe(hoy), P = EA.P;
  if (k === 'noche') {
    if (P.rut.noche === hoy) return 0;
    EA.marcaDia('noche', hoy); EA.xp(R.XP_NOCHE); return R.XP_NOCHE;
  }
  if (P.rut.semanal === semana) return 0;
  EA.marcaDia('semanal', semana); EA.xp(R.XP_SEMANAL); return R.XP_SEMANAL;
};
const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
R.html = e => {
  const cod = id => esc(EA.EX[id].D.examen.codigo);
  // ico/sr: icono y texto para lectores de pantalla (por defecto ✅/⬜ y hecho/pendiente)
  const fila = (ok, txt, ayuda, btns, apagada, ico, sr) => '<li class="rut-i' + (ok ? ' hecho' : '') + (apagada ? ' apagada' : '') + '"><span class="rut-chk" aria-hidden="true">' + (ico || (ok ? '✅' : '⬜')) + '</span>' +
    '<div class="rut-t"><b>' + txt + '</b><span class="sr"> (' + (sr || (ok ? 'hecho' : 'pendiente')) + ')</span>' + (ayuda ? '<div class="hint">' + ayuda + '</div>' : '') + '</div>' + (btns ? '<div class="rut-b">' + btns + '</div>' : '') + '</li>';
  const b = (id, tx, cls, dis) => '<button class="btn sm' + (cls ? ' ' + cls : '') + '" data-rut="' + id + '"' + (dis ? ' disabled' : '') + '>' + tx + '</button>';
  // aviso arriba de la rutina: mas de 30 pendientes en la noche (solo informa, no bloquea nada)
  let h = e.scs && e.cq.p + e.cq.r > EA.Cola.AVISO ? '<div class="aviso info" role="status" id="rut-pend">Tienes ' + (e.cq.p + e.cq.r) + ' pendientes en la noche: vacíalas antes de ver otra lección.</div>' : '';
  h += '<div class="card rutina" id="rutina"><div class="row sp" style="margin-top:0"><h3 style="margin:0">📋 Tu rutina de hoy</h3><button class="btn ghost sm" data-rut="guia">❓ Cómo estudiar</button></div>';
  const plan = EA.Extra.Plan.partes(); // examen y fecha van en esta misma tarjeta
  h += plan.cab;
  if (e.domingo && !e.semanalOk) h += '<div class="rut-aviso" role="status">📅 Hoy es domingo: toca tu repaso semanal.</div>';
  if (e.noche && !e.nocheOk) h += '<div class="rut-aviso" role="status">' + (e.scs ? '🌙 Es de noche: tu repaso nocturno tiene ' + pl(e.cn.p, 'pregunta', 'preguntas') + ' y ' + pl(e.cn.r, 'regla', 'reglas') + '.' : '🌙 Es de noche: 5 min de Cheat-sheet #nocturno y a dormir.') + '</div>';
  h += '<ul class="rut">';
  h += fila(e.repasoOk, 'Repaso de hoy (' + e.venc + ')', e.venc ? (e.repasoOk ? 'Ya hiciste una tanda; te ' + (e.venc === 1 ? 'queda 1 pregunta' : 'quedan ' + e.venc + ' preguntas') + ' por si quieres terminar.' : 'Hazlo primero: son las preguntas que toca repasar hoy.') : 'Nada pendiente hoy.', b('repaso', 'Repasar', '', !e.venc));
  h += plan.lec !== null ? plan.lec : fila(e.leccionOk, '1 lección (15-20 min)', e.scs ? 'Con su mini examen de 5 al final, de una vez y sin mirar notas. Lo que falles y las reglas de la lección entran solos a tu repaso nocturno.' : 'Con su mini examen de 5 al final, de una vez.', b('leccion', 'Ir al recorrido'));
  h += plan.mas;
  if (e.scs) {
    // Noche: fila apagada antes de la hora; desde la hora, boton Empezar; queda ✅ sola al terminar la tanda (o si no hay nada en cola)
    const cn = e.cn, enCola = e.cq.p + e.cq.r;
    if (e.nocheOk) {
      h += fila(true, 'Repaso nocturno · listo', enCola ? 'Quedan ' + enCola + ' en la cola para otra noche.' : 'No queda nada en la cola.', '');
    } else {
      const tit = 'Repaso nocturno · ' + pl(cn.p, 'pregunta', 'preguntas') + ' + ' + pl(cn.r, 'regla', 'reglas');
      if (!e.noche) h += fila(false, tit, 'Se activa desde las ' + R.HORA_NOCHE + ':00.', '', true);
      else h += fila(false, tit, 'Primero lo que fallaste o dudaste y, para completar, reglas de lo que viste.' + (enCola > cn.p + cn.r ? ' En cola: ' + enCola + ' (hoy hasta ' + EA.Cola.NOCHE_MAX + ').' : ''), b('noche', cn.enCurso ? 'Continuar' : 'Empezar'));
    }
  } else if (e.noche) {
    h += fila(e.nocheOk, '5 min de Cheat-sheet #nocturno', e.cheat.n ? 'Tienes ' + e.cheat.n + ' regla(s) marcadas #nocturno.' : 'Aún no marcas ninguna: márcalas con #nocturno en el Cheat-sheet.', b('cheat', 'Abrir Cheat-sheet', 'ghost') + b('hnoche', e.nocheOk ? 'Hecho ✓' : 'Hecho (+' + R.XP_NOCHE + ' XP)', '', e.nocheOk));
  } else {
    h += fila(false, '5 min de Cheat-sheet #nocturno', 'Se activa desde las ' + R.HORA_NOCHE + ':00.', '', true);
  }
  if (e.scs) {
    const cs = e.cs, q = e.cqs;
    if (!e.domingo) {
      // lunes a sabado: cerrada, sin botones; los dias que faltan salen de EA.diaSemana(hoy)
      h += fila(false, 'Repaso semanal · cerrado', 'Se desbloquea el domingo (' + (e.faltan === 1 ? 'falta 1 día' : 'faltan ' + e.faltan + ' días') + ') · ' + pl(q.p, 'pregunta', 'preguntas') + ' y ' + pl(q.r, 'regla', 'reglas') + ' esperando', '', true, '🔒', 'cerrado hasta el domingo');
    } else {
      // domingo: Empezar + (extra opcional, no obligatorio) los botones de siempre: simulacro de la zona debil o mini del peor tema
      let extra = '';
      if (e.simAbierto) { const z = e.zona; extra = z ? '<div class="hint">Extra opcional: simulacro por dominio de tu zona más débil en ' + cod(e.base) + ': <b>' + esc(z.nombre) + '</b>' + (z.pct == null ? ' (aún sin datos)' : ' (' + z.pct + ' %)') + '.</div>' : ''; }
      else { const m = e.mini; extra = m ? '<div class="hint">Extra opcional: mini del tema con peor resultado en ' + cod(e.base) + ': <b>' + esc(m.imagen) + '</b> (mejor mini: ' + m.mejor + ' %). Los simulacros se abren al conquistar más temas.</div>' : ''; }
      const xb = e.simAbierto ? (e.zona ? b('sim', 'Simulacro de esa zona', 'ghost') : '') : (e.mini ? b('mini', 'Mini de ese tema', 'ghost') : '');
      const tit = e.semanalOk ? 'Repaso semanal · listo' : 'Repaso semanal · ' + pl(cs.p, 'pregunta', 'preguntas') + ' + ' + pl(cs.r, 'regla', 'reglas') + ' + ' + pl(cs.d, 'dominada', 'dominadas');
      h += fila(e.semanalOk, tit, (e.semanalOk ? '' : 'Primero las preguntas que fallaste en la semana, después reglas, y 10 dominadas al azar.') + extra, (e.semanalOk ? '' : b('semanal', cs.enCurso ? 'Continuar' : 'Empezar')) + xb);
    }
  } else if (e.domingo) {
    const hc = b('hsem', e.semanalOk ? 'Hecho ✓' : 'Hecho (+' + R.XP_SEMANAL + ' XP)', '', e.semanalOk);
    if (e.simAbierto) {
      const z = e.zona;
      h += fila(e.semanalOk, 'Repaso semanal: simulacro por dominio de tu zona más débil + revisa el semáforo en Estadísticas',
        z ? 'Tu zona más débil en ' + cod(e.base) + ': <b>' + esc(z.nombre) + '</b>' + (z.pct == null ? ' (aún sin datos: empieza por ahí)' : ' (' + z.pct + ' %)') + '.' : 'Aún no hay un dominio con simulacro armable.',
        (z ? b('sim', 'Simulacro de esa zona') : '') + b('est', 'Ver semáforo', 'ghost') + hc);
    } else {
      const m = e.mini;
      h += fila(e.semanalOk, 'Repaso semanal: Repaso de hoy completo + vuelve a hacer el mini del tema con peor resultado',
        m ? 'Tema con peor resultado en ' + cod(e.base) + ': <b>' + esc(m.imagen) + '</b> (mejor mini: ' + m.mejor + ' %). Los simulacros se abren al conquistar más temas.' : 'Aún no has hecho ningún mini examen. Los simulacros se abren al conquistar más temas.',
        (m ? b('mini', 'Mini de ese tema') : '') + hc);
    }
  }
  h += '</ul>' + (e.domingo || e.scs ? '' : '<div class="hint">Los domingos se suma el repaso semanal.</div>') + '</div>';
  return h;
};
R.wire = root => {
  const e = R.estado(), refrescar = () => EA.ir('inicio');
  const acc = {
    guia: () => EA.ir('guia'),
    repaso: () => EA.Repaso.iniciar(10, e.repasoExamen),
    leccion: () => EA.entrarExamen(e.base),
    cheat: () => { EA.setExamen(e.cheat.id); EA.ui.tab = 'cheat'; EA.ui.filtroCheat = 'nocturno'; EA.ir('examen'); },
    sim: () => { EA.setExamen(e.base); EA.ui.tab = 'sim'; EA.Sim.iniciar('dom', e.zona.id); },
    est: () => { EA.setExamen(e.base); EA.ui.tab = 'est'; EA.ir('examen'); },
    mini: () => { EA.setExamen(e.base); EA.ui.tab = 'rec'; EA.Lesson.examenDirecto(e.mini.id); },
    noche: () => EA.Cola.iniciar('noc', e.base), // repaso nocturno automatico (examenes con colas)
    semanal: () => EA.Cola.iniciar('sem', e.base), // repaso semanal automatico (domingo)
    hnoche: () => { if (R.hecho('noche')) { SND.ok(); EA.toast('🌙 ¡Listo por hoy! +' + R.XP_NOCHE + ' XP'); } refrescar(); },
    hsem: () => { if (R.hecho('semanal')) { SND.ok(); EA.toast('📅 ¡Repaso semanal hecho! +' + R.XP_SEMANAL + ' XP'); } refrescar(); }
  };
  EA.$$('[data-rut]', root).forEach(b => b.onclick = () => { SND.tap(); const f = acc[b.dataset.rut]; if (f) f(); });
};

// La guia se abre sola la primera vez que un perfil entra al inicio (P.guia vacio); despues solo con el boton ❓
EA.guiaPendiente = () => !!EA.P && !EA.P.guia;
P0.guia = () => {
  const P = EA.P; if (!P) return EA.ir('perfiles');
  if (!P.guia) { P.guia = EA.hoy(); EA.guardar(); }
  const C = EA.Sim.CFG;
  const paso = (n, tit, lineas) => '<div class="card paso"><h3><span class="chip">' + n + '</span> ' + tit + '</h3><ul class="gl">' + lineas.map(x => '<li>' + x + '</li>').join('') + '</ul></div>';
  main().innerHTML = '<div class="row sp" style="margin-top:0"><h2 style="margin:0">❓ Cómo estudiar</h2><button class="btn ghost sm" id="gOk1">Entendido</button></div>' +
    '<p class="hint">Un método corto: avanzas por temas, repasas cada día y te mides al final.</p>' +
    '<div class="card rutina"><h3>📋 Tu rutina</h3><h4>Cada día</h4><div class="tscroll"><table class="t"><tr><th>Momento</th><th>Qué haces</th><th>Tiempo</th></tr>' +
    '<tr><td>Mañana, primero</td><td>🔁 <b>Repaso de hoy</b>: las preguntas que te tocan hoy</td><td>5-10 min</td></tr>' +
    '<tr><td>Mañana</td><td>🗺️ <b>1 lección</b> del recorrido. Al final, el mini examen de 5 de una vez y sin mirar notas; después repasa solo lo que fallaste o dudaste</td><td>15-20 min</td></tr>' +
    '<tr><td>Tarde (opcional)</td><td>Una 2.ª lección si tienes energía. Material nuevo nunca justo antes de dormir</td><td>15-20 min</td></tr>' +
    '<tr><td>Noche (desde las ' + R.HORA_NOCHE + ':00)</td><td>🌙 <b>Repaso nocturno</b>: hasta 15. Primero las preguntas que fallaste o dudaste, y se completa con reglas de lo que viste. Cada una sale solo cuando la respondes bien</td><td>10-15 min</td></tr>' +
    '</table></div><h4>Fin de semana</h4><div class="tscroll"><table class="t"><tr><th>Día</th><th>Qué haces</th></tr>' +
    '<tr><td>Sábado</td><td>Igual que entre semana</td></tr>' +
    '<tr><td>Domingo</td><td>Lo de cada día + 📅 <b>repaso semanal</b>: hasta 30, primero las preguntas que fallaste en la semana y después reglas, más 10 reglas dominadas al azar. Extra si hay tiempo: simulacro por dominio de tu zona más débil, o el mini del tema con peor resultado si los simulacros están cerrados</td></tr>' +
    '</table></div><p class="hint">En el inicio, el repaso semanal aparece 🔒 cerrado de lunes a sábado y se abre solo el domingo. No tienes que marcar nada: la app llena las colas sola y te marca ✅ lo que ya hiciste.</p></div>' +
    paso(1, 'Lección', [
      'Cada tema: <b>analogía</b> → <b>tarjetas</b> → <b>práctica</b> → <b>mini examen de 5 preguntas</b>, que se hace <b>de una vez</b> al final.',
      'Con <b>80 %</b> (4 de 5) el tema queda <b>conquistado</b>: se enciende su edificio y se despeja el camino siguiente.',
      'Si no llegas: repasa las tarjetas y reintenta. Las que fallaste vuelven mañana a tu repaso. Si ya lo sabes, usa «Examen directo».',
      'Si sales a mitad de las tarjetas, vuelves justo donde ibas («Continuar la lección»). Si sales a mitad del mini examen o de «¿Qué sabes?», ese bloque empieza de nuevo (las respuestas del mini ya dadas sí cuentan en tu repaso).'
    ]) +
    paso(2, 'Repaso de hoy', [
      'Es <b>tu único repaso</b>: ahí vuelven las preguntas que ya respondiste, justo cuando toca.',
      'Repetición espaciada: al acertar vuelve a los <b>1, 3, 7, 14 y 30 días</b>; si fallas, o aciertas diciendo «Dudo» o «No sé», vuelve a <b>1 día</b>. Además, esa pregunta entra a tu repaso nocturno y al semanal.',
      'Hazlo <b>cada día, primero</b>. Cada tanda trae hasta 10 preguntas.'
    ]) +
    paso(3, 'Cheat-sheet', [
      'Las reglas de examen de cada lección entran solas cuando la ves: no tienes que marcar nada. Cada regla lleva su etiqueta: <b>#nocturno</b>, <b>✓</b> (esperando el domingo) o <b>#dominada</b>.',
      'De noche, ✅ la pasa a esperar el domingo y ❌ vuelve mañana primero. El domingo, ✅ la vuelve <b>#dominada</b> y ❌ regresa a la noche y sigue en el semanal. Cada domingo vuelven 10 dominadas al azar para que no se te olviden.'
    ]) +
    paso(4, 'Simulacros', [
      'Se abren al conquistar el <b>70 %</b> de los temas con lección.',
      'Por escalones, cada uno se abre al aprobar el anterior: <b>por dominio</b> (meta ' + C.dom.meta + ' %) → <b>medio</b> (' + C.medio.meta + ' %) → <b>completo</b> (' + C.completo.meta + ' %).',
      'Con cronómetro y sin explicaciones hasta el final. Si sales a mitad, ese intento no se guarda.'
    ]) +
    paso(5, 'Medición en frío', [
      'Es el último escalón: preguntas <b>que nunca has visto</b>, así que mide lo que de verdad sabes. Hazla al final, no para practicar.',
      '<b>80 % o más:</b> agenda el examen. <b>70-80 %:</b> una semana más de repaso dirigido a tus temas más flojos. <b>Menos de 70 %:</b> repaso dirigido y un nuevo diagnóstico.'
    ]) +
    '<div class="row"><button class="btn" id="gOk">Entendido</button></div>';
  const salir = () => EA.ir(EA.ui.desde && EA.pantallas[EA.ui.desde] && EA.ui.desde !== 'guia' ? EA.ui.desde : 'inicio');
  EA.$('#gOk').onclick = salir; EA.$('#gOk1').onclick = salir;
};

// Examenes del inicio: un grupo por nivel (color propio) y, dentro, un boton compacto por examen con sus estrellas de avance.
const NIVELES = [['pra', 'Practitioner', /practitioner/i], ['aso', 'Associate', /associate/i], ['pro', 'Professional', /professional/i], ['esp', 'Specialty', /specialty/i], ['otr', 'Otros', /./]];
const nivelDe = e => NIVELES.find(n => n[2].test(e.nombre))[0];
const nombreCorto = e => e.nombre.replace(/^AWS Certified /, '').replace(/ - (Associate|Professional|Specialty)$/, '');
// 0 = sin empezar, 1 = ya empezaste, 2 = la mitad de los temas, 3 = todos
const estrellasDe = (n, total) => (!n || !total ? 0 : n >= total ? 3 : n * 2 >= total ? 2 : 1);
const botonExamen = e => {
  if (!EA.EX[e.id]) return '<button class="exb" disabled title="Próximamente"><span class="est">🔒</span><b>' + esc(nombreCorto(e)) + '</b><small>' + esc(e.codigo) + '</small></button>';
  const lg = EA.conExamen(e.id, EA.logros), listo = EA.conExamen(e.id, EA.Sim.listo), total = EA.EX[e.id].D.modulos.filter(m => m.tiene_leccion).length, n = estrellasDe(lg.temas, total);
  const det = lg.temas + ' de ' + total + ' temas conquistados · ' + lg.resp + ' preguntas respondidas' + (listo ? ' · Listo para agendar' : '');
  return '<button class="exb" id="ex-' + e.id + '" data-ex="' + e.id + '" title="' + esc(det) + '" aria-label="' + esc(e.nombre + ' (' + e.codigo + '): ' + det) + '"><span class="est" aria-hidden="true">' + '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i></span><b>' + esc(nombreCorto(e)) + '</b><small>' + esc(e.codigo) + ' · ' + lg.temas + '/' + total + (listo ? ' 🎓' : '') + '</small></button>';
};
const examenesPorNivel = ex => '<div class="card"><h3>Exámenes</h3><div class="hint">Toca uno para entrar a su recorrido. ★ empezaste · ★★ la mitad de los temas · ★★★ todos.</div>' +
  NIVELES.map(n => {
    const es = ex.filter(e => nivelDe(e) === n[0]);
    return es.length ? '<section class="niv niv-' + n[0] + '"><h4>' + n[1] + ' <span>' + es.length + '</span></h4><div class="exs">' + es.map(botonExamen).join('') + '</div></section>' : '';
  }).join('') + '</div>';

// ---------- 2. Inicio (dashboard principal) ----------
P0.inicio = () => {
  const P = EA.P; if (!P) return EA.ir('perfiles');
  if (EA.guiaPendiente()) { EA.ui.desde = 'inicio'; return EA.ir('guia'); } // primera vez de este perfil: se abre la guia (una sola vez)
  EA.ui.desde = 'inicio';
  // El inicio no depende del examen abierto: cada cifra se calcula con el examen que toca (EA.conExamen).
  const venc = {}; let vencTotal = 0;
  EA.ids.forEach(id => { venc[id] = EA.conExamen(id, () => EA.SRS.vencidos().length); vencTotal += venc[id]; });
  const ex = window.DATA_EXAMENES ? window.DATA_EXAMENES.examenes : EA.ids.map(id => EA.EX[id].D.examen);
  const rv = EA.rachaVisible();
  let h = '<h2 style="margin:4px 0 12px">Hola, ' + esc(P.emoji) + ' ' + esc(P.nombre) + '</h2>';
  EA.Semana.tomar();
  h += R.html(R.estado());
  h += '<div id="goat-inicio"></div>';
  if (EA.diaSemana(EA.hoy()) === 0) h += EA.Semana.html(R.examenBase()); // resumen: domingos aqui, cualquier dia en Estadisticas
  h += EA.Buscar.tarjeta();
  if (EA.rachaEnRiesgo()) h += '<div class="streakwarn">🔥 Tu racha de ' + rv + ' dias se pierde hoy si no estudias algo. ' + (P.racha.congelador ? '(Tienes ❄️ un congelador por si falla un dia)' : '') + '</div>';
  if (EA.Repaso.relampagoPendiente()) h += '<div class="card" style="border-color:var(--gold)"><h3>⚡ Regreso relampago</h3><p>Llevas ' + EA.diasEntre(P.ultimaVisita, EA.hoy()) + ' dias sin entrar. Calienta con 3 preguntas que habias fallado.</p><div class="row"><button class="btn" id="rel">Empezar (2 min)</button></div></div>';
  const varios = EA.ids.length > 1;
  // Con pendientes en un solo examen basta la fila de la rutina; esta tarjeta sale cuando hay que elegir entre varios
  const conV = EA.ids.filter(id => venc[id]);
  if (conV.length > 1) h += '<div class="card"><div class="row sp" style="margin-top:0"><div><h3 style="margin:0">🔁 Repaso de hoy (' + vencTotal + ')</h3><div class="hint">' + (vencTotal ? 'Preguntas que toca repasar hoy' + (varios ? ': ' + conV.map(id => esc(EA.EX[id].D.examen.codigo) + ' ' + venc[id]).join(' · ') : '') + '.' : 'Nada pendiente hoy. Lo que respondas hoy volvera mas adelante.') + '</div></div><div class="row" style="margin-top:0">' +
    conV.map(id => '<button class="btn" id="rep-' + id + '" data-rep="' + id + '"' + (venc[id] ? '' : ' disabled') + '>Repasar' + (varios ? ' ' + esc(EA.EX[id].D.examen.codigo) + ' (' + venc[id] + ')' : '') + '</button>').join('') + '</div></div></div>';
  h += examenesPorNivel(ex);
  h += '<div class="card"><h3>🎯 Meta del dia</h3><div class="hint">Elige cuanto quieres estudiar cada dia: <b>' + metaTxt(P.meta) + '</b>. Llevas ' + EA.metaProgreso().txt + '.</div>' + pillsMeta() + '</div>';
  h += '<div class="card"><h3>🏅 Insignias</h3>' + EA.INSIGNIAS.map(i => '<span class="badge' + (P.insignias[i.id] ? '' : ' off') + '" title="' + esc(i.d) + '">' + i.ico + ' ' + esc(i.n) + '</span>').join('') + '</div>';
  h += '<div class="row"><button class="btn ghost" id="datos">🙂 Perfil y datos</button><button class="btn ghost" id="cambiar">Cambiar de perfil</button></div>';
  main().innerHTML = h;
  if (EA.Goat) EA.Goat.inicio(EA.$('#goat-inicio'));
  R.wire(EA.$('#rutina'));
  EA.Extra.Plan.wire();
  EA.Buscar.wire();
  if (EA.$('#rel')) EA.$('#rel').onclick = () => EA.Repaso.relampago();
  EA.$$('[data-rep]').forEach(b => b.onclick = () => EA.Repaso.iniciar(10, b.dataset.rep));
  EA.$$('[data-ex]').forEach(b => b.onclick = () => { SND.tap(); EA.entrarExamen(b.dataset.ex); });
  ligarMeta(main(), () => EA.ir('inicio'));
  EA.$('#datos').onclick = () => EA.ir('perfil');
  EA.$('#cambiar').onclick = () => EA.ir('perfiles');
};

// ---------- 3. Dashboard del examen (el actual: CLF o SAA) ----------
// Abre el dashboard de un examen (desde el inicio); al cambiar de examen vuelve a la pestana Recorrido.
EA.entrarExamen = id => {
  if (EA.exId !== id) { EA.ui.tab = 'rec'; EA.ui.filtroCheat = 'todas'; }
  if (!EA.setExamen(id)) return;
  EA.ir('examen');
};
const TABS = [['rec', '🗺️ Recorrido'], ['sim', '📝 Simulacros'], ['rep', '🔁 Repaso'], ['comp', '⚖️ ¿Cuál es cuál?'], ['cheat', '📌 Cheat-sheet'], ['est', '📊 Estadisticas']];
P0.examen = () => {
  const P = EA.P; if (!P) return EA.ir('perfiles');
  EA.ui.desde = 'examen';
  const tab = EA.ui.tab || 'rec';
  const lg = EA.logros(), venc = EA.SRS.vencidos().length;
  main().innerHTML = '<div class="row sp" style="margin-top:0"><div><h2 style="margin:0">' + esc(EA.D.examen.nombre) + '</h2><div class="hint">' + esc(EA.D.examen.codigo) + ' · ⭐ ' + lg.temas + ' temas conquistados · ' + lg.resp + ' preguntas respondidas</div></div><button class="btn ghost sm" id="bIni">← Inicio</button></div>' +
    '<div style="margin:8px 0 12px"></div>' +
    '<div class="tabs">' + TABS.map(([k, lb]) => '<button class="tab' + (k === tab ? ' on' : '') + '" data-tab="' + k + '">' + lb + (k === 'rep' && venc ? ' (' + venc + ')' : '') + '</button>').join('') + '</div><div id="tabBody"></div>';
  EA.$('#bIni').onclick = () => { EA.ui.mapa = false; EA.ir('inicio'); };
  EA.$$('.tab').forEach(b => b.onclick = () => { SND.tap(); EA.ui.tab = b.dataset.tab; EA.ui.mapa = false; P0.examen(); });
  const body = EA.$('#tabBody');
  ({ rec: tabRecorrido, sim: tabSim, rep: tabRepaso, comp: EA.Duelos.tab, cheat: tabCheat, est: tabStats })[tab](body);
};

function bloqueador(est) { return EA.D.modulos.find(m => m.tiene_leccion && est[m.id] !== 'dom'); }

function modalMod(id) {
  const m = EA.modById[id], est = EA.estados(), e = est[id], ms = EA.P.mods[id];
  const L = EA.D.lecciones[id];
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  const chip = { prep: '<span class="chip warn">En preparacion</span>', bloq: '<span class="chip">🔒 Bloqueado</span>', disp: '<span class="chip">Disponible</span>', curso: '<span class="chip">En curso</span>', dom: '<span class="chip ok">✅ Dominado</span>' }[e];
  let cuerpo = '';
  if (e === 'prep') cuerpo = '<p>Este modulo aun no tiene leccion: esta en preparacion. No bloquea el recorrido: puedes seguir con los demas.</p><div class="row"><button class="btn ghost" id="mC">Cerrar</button></div>';
  else {
    const bl = bloqueador(est);
    cuerpo = '<p class="hint">' + esc(L.objetivo) + '</p>' +
      (e === 'bloq' ? '<p>Se desbloquea al dominar el modulo anterior (<b>' + esc(bl ? bl.nombre : '') + '</b>). Si ya lo sabes, puedes saltar con examen directo.</p>' : '') +
      (ms && ms.mejor ? '<p class="hint">Mejor mini examen: ' + ms.mejor + ' %</p>' : '') +
      '<div class="row">' +
      (e === 'bloq' ? '' : '<button class="btn" id="mGo">' + (e === 'dom' ? 'Repasar la leccion' : e === 'curso' ? 'Continuar la leccion' : 'Empezar la leccion') + '</button>') +
      '<button class="btn ghost" id="mDir">' + (e === 'dom' ? 'Repetir el mini examen' : 'Ya lo se: examen directo') + '</button><button class="btn ghost" id="mC">Cerrar</button></div>' +
      // reglas del cheat-sheet del modulo (solo si ya lo trabajaste: en curso o dominado)
      ((e === 'dom' || e === 'curso') && L.reglas && L.reglas.length ? '<div class="analog" style="margin-top:12px"><h4>📌 Reglas del cheat-sheet</h4>' + L.reglas.map(r => '<div class="rule">' + esc(r) + '</div>').join('') + '</div>' : '');
  }
  bg.innerHTML = '<div class="modal"><div class="chips">' + chip + '</div><h3>' + emo(id) + ' ' + esc(m.nombre) + '</h3><p><b>' + esc(m.imagen) + '</b></p>' + cuerpo + '</div>';
  document.body.appendChild(bg);
  const cerrar = () => bg.remove();
  bg.onclick = ev => { if (ev.target === bg) cerrar(); };
  EA.$('#mC', bg).onclick = cerrar;
  if (EA.$('#mGo', bg)) EA.$('#mGo', bg).onclick = () => { cerrar(); EA.Lesson.abrir(id); };
  if (EA.$('#mDir', bg)) EA.$('#mDir', bg).onclick = () => { cerrar(); EA.Lesson.examenDirecto(id); };
}

// Mapa de la ciudad por barrios: un barrio por zona del examen; cada modulo en su sitio fijo (orden de EA.D.modulos)
function tabMapa(body) {
  const est = EA.estados(), nb = EA.niebla(est);
  const actual = EA.D.modulos.find(m => est[m.id] === 'curso' || est[m.id] === 'disp');
  const bld = m => {
    const e = est[m.id], nom = m.nombre.split(':')[0];
    if (e === 'bloq' && !nb.ids.includes(m.id)) return '<div class="bld niebla" role="img" aria-label="Edificio oculto por la niebla"><span class="em">☁️</span>&nbsp;<b>&nbsp;</b></div>';
    const txt = { dom: 'encendido', curso: 'en obras', disp: 'en obras', bloq: 'apagado', prep: 'en preparacion' }[e];
    const cls = e === 'dom' ? 'on' : e === 'curso' || e === 'disp' ? 'curso' : e === 'prep' ? 'prep' : '';
    const ico = e === 'prep' ? '🚧' : e === 'bloq' ? '🔒' : emo(m.id);
    return '<button class="bld ' + cls + (actual && actual.id === m.id ? ' actual' : '') + '" data-m="' + m.id + '" aria-label="' + esc(nom) + ', ' + txt + '"><span class="em" aria-hidden="true">' + ico + '</span>' + esc(nom) + '<b>' + (e === 'dom' ? '✅ ' : e === 'curso' || e === 'disp' ? '🔨 ' : '') + txt + '</b></button>';
  };
  const barrio = (nombre, ms) => {
    const nd = ms.filter(m => est[m.id] === 'dom').length;
    return '<section class="card barrio" aria-label="Barrio ' + esc(nombre) + ', ' + nd + ' de ' + ms.length + '"><div class="row sp" style="margin-top:0"><h3>' + esc(nombre) + '</h3><span class="chip' + (nd === ms.length ? ' ok' : '') + '">' + nd + '/' + ms.length + '</span></div><div class="city">' + ms.map(bld).join('') + '</div></section>';
  };
  const bs = (EA.D.examen.dominios || []).map(d => ({ d, ms: EA.D.modulos.filter(m => m.tiene_leccion && zonaDe(m.id) === d.id) })).filter(x => x.ms.length).map(x => barrio(x.d.nombre, x.ms));
  const prep = EA.D.modulos.filter(m => !m.tiene_leccion);
  if (prep.length) bs.push(barrio('En preparacion', prep));
  body.innerHTML = '<div class="row sp" style="margin-top:0"><h2 style="margin:0">🏙️ Mapa de la ciudad</h2><button class="btn ghost sm" id="bVolverMapa">← Volver</button></div>' +
    '<p class="hint">Un barrio por zona del examen. Cada edificio siempre esta en el mismo sitio: usa el lugar como pista para recordarlo. Se enciende al dominar su modulo.</p><div class="barrios">' + bs.join('') + '</div>';
  EA.$('#bVolverMapa', body).onclick = () => { SND.tap(); EA.ui.mapa = false; window.scrollTo(0, 0); tabRecorrido(body); };
  EA.$$('button[data-m]', body).forEach(b => b.onclick = () => { SND.tap(); modalMod(b.dataset.m); });
}
// Zona (barrio) de un modulo: la primera de sus dominios. Asi cada modulo cae en un solo barrio.
const zonaDe = id => (((EA.D.lecciones[id] || {}).dominios) || [])[0];
// Donde quedo el usuario en la leccion de un modulo, en palabras
function pasoTxt(id) {
  const L = EA.D.lecciones[id], ms = EA.P.mods[id];
  if (!L || !ms || (ms.paso === 'cal' && !ms.calHecho) || !(ms.calHecho || ms.pos > 0 || ms.max > 0 || ms.paso)) return 'Empieza la leccion';
  if (ms.paso === 'pares') return 'Vas en: Pares que se confunden';
  if (ms.paso === 'mini' || ms.paso === 'fin') return 'Te falta el mini examen';
  // tarjetas: numero de tarjeta (sin contar practicas) segun la posicion guardada
  const nT = L.tarjetas.length, seq = [];
  L.tarjetas.forEach(tj => { seq.push(1); L.practica.filter(p => p.despues_de === tj.id).forEach(() => seq.push(0)); });
  const pos = Math.max(0, Math.min(ms.pos || 0, seq.length - 1));
  const iT = Math.max(1, seq.slice(0, pos + 1).reduce((a, b) => a + b, 0));
  return 'Vas en: Tarjetas ' + Math.min(iT, nT) + '/' + nT;
}
// Tarjeta "Continua aqui": el modulo actual con su paso y un boton grande; si todo esta conquistado, el cierre
function continuaHtml(est) {
  const act = EA.D.modulos.find(m => est[m.id] === 'curso' || est[m.id] === 'disp');
  if (act) return '<div class="card continua"><div class="chips"><span class="chip">▶️ Continúa aquí</span></div><div class="cont-row"><span class="cont-em" aria-hidden="true">' + emo(act.id) + '</span><div><h3>' + esc(act.nombre) + '</h3><div class="hint">🏙️ ' + esc(act.imagen) + '</div><div class="cont-paso">' + esc(pasoTxt(act.id)) + '</div></div></div><div class="row"><button class="btn" id="bCont" data-id="' + act.id + '">Continuar</button></div></div>';
  if (EA.disponibles.length && EA.dominados() >= EA.disponibles.length) return '<div class="card continua"><h3>🎉 Recorrido completo</h3><p class="hint">Conquistaste todos los temas de la ciudad. Ahora pon a prueba todo junto.</p><div class="row"><button class="btn" id="bSim">Ir a Simulacros</button></div></div>';
  return '';
}
// Linea plegable con lo conquistado, agrupado por zona (cada tema es tocable)
function conquistadosHtml(est) {
  const dom = EA.D.modulos.filter(m => est[m.id] === 'dom'); if (!dom.length) return '';
  const tot = {}; EA.disponibles.forEach(m => { const z = zonaDe(m.id); tot[z] = (tot[z] || 0) + 1; });
  const grupos = (EA.D.examen.dominios || []).map(d => {
    const ms = dom.filter(m => zonaDe(m.id) === d.id); if (!ms.length) return '';
    return '<div class="conq-z"><b>' + esc(d.nombre) + '</b> <span class="hint">' + ms.length + '/' + (tot[d.id] || ms.length) + '</span><div class="conq-l">' + ms.map(m => '<button class="chip ok" data-m="' + m.id + '">' + emo(m.id) + ' ' + esc(m.nombre.split(':')[0]) + '</button>').join('') + '</div></div>';
  }).join('');
  return '<details class="conq"><summary>✅ ' + dom.length + ' temas conquistados</summary>' + grupos + '</details>';
}
// Mapa con niebla: se ve lo conquistado, el modulo actual y 1-2 mas; el resto son nodos de niebla (sin nombre, numero ni total)
const NIEBLA_VISTA = 3; // nodos de niebla que se dibujan como maximo (no dicen cuanto camino queda)
function tabRecorrido(body) {
  if (EA.ui.mapa) return tabMapa(body);
  const est = EA.estados(), nb = EA.niebla(est), lg = EA.logros();
  const OFF = [0, 40, 60, 40, 0, -40, -60, -40];
  const stIco = { prep: '🚧', bloq: '🔒', dom: '✅' };
  // los que aparecen ahora y no estaban en el dibujo anterior de esta sesion: la niebla se corre con una animacion corta
  const antes = (EA.ui.vistos || {})[EA.exId];
  const nuevos = antes ? nb.ids.filter(id => !antes.includes(id)) : [];
  (EA.ui.vistos || (EA.ui.vistos = {}))[EA.exId] = nb.ids;
  const nFog = Math.min(nb.niebla, NIEBLA_VISTA);
  // del camino solo se dibujan los 2 ultimos conquistados (el resto esta en la linea plegable)
  const ocultos = nb.visibles.filter(m => est[m.id] === 'dom').slice(0, -2);
  const vis = nb.visibles.filter(m => !ocultos.includes(m));
  const nodes = vis.map((m, k) => {
    const e = est[m.id], i = EA.D.modulos.indexOf(m);
    return '<button class="node ' + e + (nuevos.includes(m.id) ? ' revela' : '') + '" data-m="' + m.id + '" style="transform:translateX(' + OFF[k % 8] + 'px)"><span class="dot">' + (stIco[e] || emo(m.id)) + '</span><span class="lbl">' + (i + 1) + '. ' + esc(m.nombre.split(':')[0]) + '</span><span class="sub">' + esc(m.imagen) + (e === 'prep' ? ' · en preparacion' : '') + '</span></button>' + (k < vis.length - 1 || nFog ? '<span class="sep"></span>' : '');
  }).join('') + Array.from({ length: nFog }, (_, j) => '<div class="node niebla" aria-hidden="true" style="transform:translateX(' + OFF[(vis.length + j) % 8] + 'px)"><span class="dot">☁️</span><span class="lbl">&nbsp;</span></div>' + (j < nFog - 1 ? '<span class="sep"></span>' : '')).join('');
  const zc = EA.zonasCompletas().map(id => EA.dom[id]).filter(Boolean);
  body.innerHTML = '<h2>Parte 1 — Recorrido por la ciudad</h2><div class="logro" role="status">⭐ ' + lg.temas + ' temas conquistados · ' + lg.resp + ' preguntas respondidas</div>' +
    (zc.length ? '<div class="zonas">' + zc.map(d => '<span class="chip ok">🏆 Zona ' + esc(d.nombre) + '</span>').join(' ') + '</div>' : '') +
    continuaHtml(est) +
    '<p class="hint">Domina cada modulo con su mini examen (80 %) para encender su edificio y despejar la niebla del siguiente. ' + (EA.D.modulos.length - EA.disponibles.length ? 'Los modulos «en preparacion» todavia no tienen leccion y no bloquean el camino.' : '') + '</p>' +
    conquistadosHtml(est) +
    '<div class="card"><div class="path">' + nodes + '</div>' + (nFog ? '<p class="hint niebla-txt">☁️ Mas camino por descubrir…</p>' : '') + '</div>' +
    '<div class="row"><button class="btn ghost" id="bMapa">🗺️ Ver el mapa de la ciudad</button></div>';
  EA.$$('button[data-m]', body).forEach(b => b.onclick = () => { SND.tap(); modalMod(b.dataset.m); });
  EA.$('#bMapa', body).onclick = () => { SND.tap(); EA.ui.mapa = true; window.scrollTo(0, 0); tabRecorrido(body); };
  const bc = EA.$('#bCont', body), bs = EA.$('#bSim', body);
  if (bc) {
    bc.onclick = () => { SND.tap(); EA.Lesson.abrir(bc.dataset.id); };
    // la tarjeta ya esta arriba; solo se asegura que el boton Continuar quede a la vista (sin saltos si prefiere menos movimiento)
    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bc.scrollIntoView({ block: 'nearest', behavior: rm ? 'auto' : 'smooth' });
  }
  if (bs) bs.onclick = () => { SND.tap(); EA.ui.tab = 'sim'; EA.ir('examen'); };
}

function tabSim(body) { body.innerHTML = EA.Sim.html(); EA.Sim.wire(body); }

function tabRepaso(body) {
  const P = EA.P, due = EA.SRS.vencidos(), prox = EA.SRS.proximos(14);
  const porMod = {};
  due.forEach(d => { const k = (d.mods && d.mods[0]) || '?'; porMod[k] = (porMod[k] || 0) + 1; });
  const dias = Object.keys(prox).map(Number).sort((a, b) => a - b);
  body.innerHTML = '<h2>Repaso de hoy</h2><p class="hint">Es tu único repaso: hazlo cada día, primero. Al acertar, la pregunta vuelve a los 1, 3, 7, 14 y 30 días; si fallas, vuelve a 1 día.</p><div class="card"><div class="row sp" style="margin-top:0"><div><div class="big">' + due.length + '</div><div class="hint">pendientes hoy</div></div><button class="btn" id="go"' + (due.length ? '' : ' disabled') + '>Repasar ahora</button></div>' +
    (due.length ? '<div class="hint" style="margin-top:8px">' + Object.keys(porMod).map(k => esc(EA.modNombre(k)) + ': ' + porMod[k]).join(' · ') + '</div>' : '<p class="hint">Cuando respondas preguntas, las que toque repasar apareceran aqui: 1, 3, 7, 14 y 30 dias despues. Si fallas una, vuelve a 1 dia.</p>') + '</div>' +
    thCard() +
    '<div class="card"><h3>Lo que viene</h3>' + (dias.length ? dias.map(d => '<div class="hint">' + (d === 1 ? 'Manana' : 'En ' + d + ' dias') + ': <b>' + prox[d] + '</b></div>').join('') : '<div class="hint">Nada programado en los proximos 14 dias.</div>') + '</div>' +
    '<div class="card"><h3>Items en el motor de repaso</h3><div class="hint">' + Object.keys(P.items).length + ' registrados · escalera 1 → 3 → 7 → 14 → 30 dias</div></div>';
  EA.$('#go').onclick = () => EA.Repaso.iniciar(10);
  const th = EA.$('#thAdd');
  if (th) th.onclick = async () => {
    const p = EA.fallosTHPend().length;
    if (!p || !(await EA.confirmar('Agregar al repaso ' + p + ' preguntas que fallaste en Tutorials Dojo? Quedaran como falladas (vencen hoy y vuelven a 1 dia si fallas de nuevo). Solo se aplica a este perfil y a este examen.'))) return;
    const n = EA.agregarFallosTH(); EA.toast(n + ' preguntas agregadas al repaso'); P0.examen();
  };
}
// Boton opcional: fallos de Tutorials Dojo -> repaso del perfil actual (nada si el examen no trae fallos)
function thCard() {
  const todos = EA.fallosTH().length; if (!todos) return '';
  const p = EA.fallosTHPend().length, ya = EA.P.ex[EA.exId].th;
  if (!p) return '<div class="card"><h3>Mis fallos de Tutorials Dojo</h3><div class="hint" id="thEstado">Ya agregados al repaso' + (ya ? ' (' + esc(ya) + ')' : '') + ': ' + todos + ' preguntas en total.</div></div>';
  return '<div class="card"><h3>Mis fallos de Tutorials Dojo</h3><div class="hint">Opcional: pasa al repaso las preguntas que fallaste en los practice tests de Tutorials Dojo.</div><div class="row"><button class="btn ghost" id="thAdd">Agregar mis fallos de Tutorials Dojo al repaso (' + p + ')</button></div></div>';
}

const ESTADOS_REGLA = [['nocturno', '#nocturno'], ['ok', '✓'], ['dominada', '#dominada']];
// Cheat-sheet de los examenes con colas automaticas (hoy SCS): muestra las reglas de toda leccion que ya entro; el estado lo pone la app (sin botones de marcar)
const ETIQ_COLA = { nocturno: '🌙 #nocturno', ok: '✓ esperando el domingo', dominada: '⭐ #dominada' };
function tabCheatCola(body) {
  const rg = EA.P.reglas;
  const filtro = ['todas', 'nocturno', 'ok', 'dominada'].includes(EA.ui.filtroCheat) ? EA.ui.filtroCheat : 'todas';
  const pills = [['todas', 'Todas'], ['nocturno', '#nocturno'], ['ok', '✓'], ['dominada', '#dominada']];
  const intro = '<h2>Cheat-sheet</h2><p class="hint">Las reglas entran solas al ver cada lección. Salen de la noche cuando las respondes bien; el domingo se vuelven #dominada.</p>';
  let total = 0, n = 0;
  const cuerpo = EA.D.modulos.filter(m => EA.D.lecciones[m.id]).map(m => {
    const rs = (EA.D.lecciones[m.id].reglas || []).map((r, i) => ({ r, e: rg[m.id + ':' + i] })).filter(x => x.e).map(x => Object.assign(x, { s: EA.Cola.marca(x.e) }));
    total += rs.length;
    const vis = rs.filter(x => filtro === 'todas' || x.s === filtro);
    if (!vis.length) return '';
    n += vis.length;
    return '<div class="card"><h3>' + emo(m.id) + ' ' + esc(m.imagen) + '</h3>' + vis.map(x => '<div class="regla"><div class="txt">' + esc(x.r) + '</div><span class="rgl-et ' + esc(x.s) + '">' + esc(ETIQ_COLA[x.s] || '—') + '</span></div>').join('') + '</div>';
  }).join('');
  if (!total) { body.innerHTML = intro + '<div class="card"><p>Aún está vacío. Cuando termines una lección (con su mini examen), sus reglas aparecen aquí como <b>#nocturno</b> y entran a tu repaso nocturno.</p></div>'; return; }
  body.innerHTML = intro + '<div class="pills">' + pills.map(([k, lb]) => '<button class="pill' + (k === filtro ? ' on' : '') + '" data-f="' + k + '">' + lb + '</button>').join('') + '</div>' + (n ? cuerpo : '<div class="card"><p class="hint">No hay reglas con ese filtro.</p></div>');
  EA.$$('[data-f]', body).forEach(b => b.onclick = () => { EA.ui.filtroCheat = b.dataset.f; tabCheatCola(body); });
}
function tabCheat(body) {
  if (EA.Cola.activo()) return tabCheatCola(body);
  const P = EA.P, est = EA.estados();
  const filtro = EA.ui.filtroCheat || 'todas';
  const mods = EA.D.modulos.filter(m => est[m.id] === 'dom' && EA.D.lecciones[m.id]);
  if (!mods.length) { body.innerHTML = '<h2>Cheat-sheet</h2><div class="card"><p>Aun esta vacio. Cuando domines un modulo (mini examen 80 %), sus reglas de examen aparecen aqui, y las marcas como <b>#nocturno</b> (repasar antes de dormir), <b>✓</b> o <b>#dominada</b>.</p></div>'; return; }
  const pills = [['todas', 'Todas'], ['nocturno', '#nocturno'], ['ok', '✓'], ['dominada', '#dominada'], ['sin', 'Sin marcar']];
  let n = 0;
  const cuerpo = mods.map(m => {
    const L = EA.D.lecciones[m.id];
    const rs = L.reglas.map((r, i) => ({ r, i, k: m.id + ':' + i, s: P.reglas[m.id + ':' + i] || '' })).filter(x => filtro === 'todas' || (filtro === 'sin' ? !x.s : x.s === filtro));
    if (!rs.length) return '';
    n += rs.length;
    return '<div class="card"><h3>' + emo(m.id) + ' ' + esc(m.imagen) + '</h3>' + rs.map(x => '<div class="regla"><div class="txt">' + esc(x.r) + '</div><div class="row" style="margin-top:0">' + ESTADOS_REGLA.map(([k, lb]) => '<button class="rglbtn' + (x.s === k ? ' on' : '') + '" data-k="' + esc(x.k) + '" data-s="' + k + '">' + lb + '</button>').join('') + '</div></div>').join('') + '</div>';
  }).join('');
  body.innerHTML = '<h2>Cheat-sheet</h2><p class="hint">Reglas de los temas conquistados. Marca <b>#nocturno</b> las que quieras releer antes de dormir, <b>✓</b> las que ya sabes y <b>#dominada</b> las firmes.</p><div class="pills">' + pills.map(([k, lb]) => '<button class="pill' + (k === filtro ? ' on' : '') + '" data-f="' + k + '">' + lb + '</button>').join('') + '</div>' + (n ? cuerpo : '<div class="card"><p class="hint">No hay reglas con ese filtro.</p></div>');
  EA.$$('[data-f]', body).forEach(b => b.onclick = () => { EA.ui.filtroCheat = b.dataset.f; tabCheat(body); });
  EA.$$('.rglbtn', body).forEach(b => b.onclick = () => {
    SND.tap(); const k = b.dataset.k;
    if (P.reglas[k] === b.dataset.s) delete P.reglas[k]; else P.reglas[k] = b.dataset.s;
    EA.guardar(); tabCheat(body);
  });
}

function tabStats(body) {
  const P = EA.P, sd = EA.statsDominios(), sm = EA.statsModulos(), est = EA.estados();
  const pond = EA.ponderado(sd);
  const doms = EA.D.examen.dominios.map(d => {
    const s = sd[d.id], p = s.vistos ? EA.pct(s.ok, s.vistos) : 0;
    return '<div class="mini"><span>' + esc(d.nombre) + ' <span class="hint">(' + d.peso + ' %)</span></span><div class="bar ' + (s.vistos ? (p >= 80 ? 'ok' : p < 60 ? 'bad' : 'gold') : '') + '"><i style="width:' + p + '%"></i></div><span>' + (s.vistos ? p + ' %' : '—') + '</span></div>';
  }).join('');
  const et = P.errores, totE = et.lectura + et.concepto + et.par;
  const tipos = [['lectura', '👀 No vi la condicion'], ['concepto', '📖 No conocia el tema'], ['par', '🔀 Confundi dos servicios']].map(([k, lb]) => '<div class="mini"><span>' + lb + '</span><div class="bar bad"><i style="width:' + EA.pct(et[k], totE) + '%"></i></div><span>' + et[k] + '</span></div>').join('');
  const sem = EA.D.modulos.filter(m => m.tiene_leccion).map(m => {
    const s = sm[m.id], p = s ? EA.pct(s.ok, s.vistos) : null;
    return '<tr><td><span class="sem ' + (p == null ? '' : SEM(p)) + '"></span>' + esc(m.imagen) + '</td><td>' + (est[m.id] === 'dom' ? '✅' : '') + '</td><td>' + (s ? s.ok + '/' + s.vistos + ' (' + p + ' %)' : 'sin datos') + '</td></tr>';
  }).join('');
  const tot = P.total;
  body.innerHTML = '<h2>Estadisticas</h2>' + EA.Semana.html(EA.exId) + '<div class="card"><h3>Por dominio</h3>' + doms + '<div class="key">Nota ponderada por el peso de cada dominio: <b>' + (pond == null ? 'sin datos todavia' : pond + ' %') + '</b></div><div class="hint">Cuenta el ultimo resultado de cada pregunta que ya viste.</div></div>' +
    '<div class="card"><h3>Errores por tipo</h3>' + (totE ? tipos : '<div class="hint">Aun no has fallado ninguna con reconsolidacion.</div>') + '<div class="row"><button class="btn" id="flo"' + (tot.resp ? '' : ' disabled') + '>💪 Atacar mis puntos débiles (10)</button></div></div>' +
    '<div class="card"><h3>Semaforo por modulo</h3><div class="hint"><span class="sem g"></span>80 % o mas <span class="sem y"></span>60-79 % <span class="sem r"></span>menos de 60 %</div><table class="t">' + sem + '</table></div>' +
    '<div class="card"><h3>Totales</h3><div class="hint">Respuestas: <b>' + tot.resp + '</b> · aciertos: <b>' + tot.ok + '</b> (' + EA.pct(tot.ok, tot.resp) + ' %) · racha: <b>' + EA.rachaVisible() + '</b> dias · XP: <b>' + P.xp + '</b></div></div>';
  EA.$('#flo').onclick = () => EA.Extra.Flojos.iniciar(null, () => { EA.ui.tab = 'est'; EA.ir('examen'); });
}

// ---------- 4. Perfil y datos ----------
// Tarjeta de progreso: lo global + un bloque por examen (examenes.<ID>). Los campos de siempre (modulos, pctCLF,
// ponderado, mejorSim, listo) siguen siendo los de CLF para que las tarjetas viejas y nuevas se mezclen en el ranking.
function tarjetaDe(P) {
  const l = EA.nivel(P.xp), exs = {};
  EA.ids.forEach(id => EA.conExamen(id, () => {
    const av = EA.avance();
    exs[id] = { pct: av.pct, dominados: av.dom, disponibles: av.disp, total: av.total, ponderado: EA.ponderado(EA.statsDominios()),
      mejorSim: { medio: EA.Sim.reg('medio').mejor, completo: EA.Sim.reg('completo').mejor, frio: EA.Sim.reg('frio').mejor }, listo: EA.Sim.listo() };
  }));
  const c = exs.CLF || exs[EA.ids[0]];
  return {
    tipo: 'estudioaws-tarjeta', v: 2, nombre: P.nombre, emoji: P.emoji, fecha: EA.hoy(),
    xp: P.xp, nivel: l, rango: EA.rango(l), racha: EA.rachaVisible(),
    modulos: { dominados: c.dominados, disponibles: c.disponibles, total: c.total },
    pctCLF: c.pct, ponderado: c.ponderado, mejorSim: c.mejorSim,
    listo: Object.keys(exs).some(id => exs[id].listo), insignias: Object.keys(P.insignias).length, examenes: exs
  };
}
// % de un examen en una tarjeta (nueva o vieja, que solo traia pctCLF); null si la tarjeta no lo tiene
const pctDe = (c, id) => (c.examenes && c.examenes[id] ? { pct: +c.examenes[id].pct || 0, listo: !!c.examenes[id].listo } : id === 'CLF' && c.pctCLF !== undefined ? { pct: +c.pctCLF || 0, listo: !!c.listo } : null);
EA.tarjetaDe = tarjetaDe; // lo usa js/compartido.js (Avance del grupo)
P0.perfil = () => {
  const P = EA.P; if (!P) return EA.ir('perfiles');
  const l = EA.nivel(P.xp);
  const tarjetas = EA.Store.get('estudioaws:tarjetas') || {};
  const mia = tarjetaDe(P);
  const todas = Object.keys(tarjetas).filter(k => k !== P.nombre).map(k => tarjetas[k]).concat([mia]).sort((a, b) => (+b.xp || 0) - (+a.xp || 0));
  main().innerHTML = '<div class="row sp" style="margin-top:0"><h2 style="margin:0">' + esc(P.emoji) + ' ' + esc(P.nombre) + ' <small class="hint">nivel ' + l + ' · ' + EA.rango(l) + ' · ' + P.xp + ' XP</small></h2><button class="btn ghost sm" id="bIni">← Inicio</button></div>' +
    '<div class="card"><h3>💾 Mi avance</h3><p class="hint">Se guarda solo en este navegador. Para pasarlo a otra PC o hacer copia, exportalo.</p><div class="row"><button class="btn" id="exp">Exportar avance (.json)</button><button class="btn ghost" id="impB">Importar avance</button><input type="file" id="imp" accept=".json,application/json" hidden></div><div id="msg" class="hint"></div></div>' +
    '<div class="card"><h3>🏆 Tarjeta de progreso y ranking local</h3><p class="hint">Exporta tu tarjeta, pasasela a tus hermanos e importa las suyas. No necesita internet.</p><div class="row"><button class="btn" id="expT">Exportar mi tarjeta</button><button class="btn ghost" id="impTB">Importar tarjetas</button><input type="file" id="impT" accept=".json,application/json" multiple hidden></div>' +
    '<table class="t" style="margin-top:10px"><tr><th>#</th><th>Perfil</th><th>XP</th><th>Nivel</th>' + EA.ids.map(id => '<th>' + esc(id) + '</th>').join('') + '<th>Racha</th></tr>' +
    todas.map((c, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(c.emoji || '') + ' ' + esc(c.nombre) + (c.nombre === P.nombre ? ' (tu)' : '') + '<div class="hint small">' + esc(c.fecha || '') + '</div></td><td>' + (+c.xp || 0) + '</td><td>' + (+c.nivel || 0) + ' ' + esc(c.rango) + '</td>' + EA.ids.map(id => { const x = pctDe(c, id); return '<td>' + (x ? x.pct + ' %' + (x.listo ? ' 🎓' : '') : '—') + '</td>'; }).join('') + '<td>' + (+c.racha || 0) + '</td></tr>').join('') + '</table></div>' +
    EA.Extra.htmlReportes() +
    '<div class="card"><h3>🎯 Meta del dia</h3>' + pillsMeta() + '</div>' +
    '<div class="card"><h3>🎨 Tema</h3><div class="pills">' + [['auto', 'Automatico'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([k, lb]) => '<button class="pill' + (EA.aj.tema === k ? ' on' : '') + '" data-tema="' + k + '">' + lb + '</button>').join('') + '</div></div>' +
    '<div class="card"><h3>🏅 Insignias</h3>' + EA.INSIGNIAS.map(i => '<span class="badge' + (P.insignias[i.id] ? '' : ' off') + '">' + i.ico + ' ' + esc(i.n) + (P.insignias[i.id] ? ' <span class="hint small">' + esc(P.insignias[i.id]) + '</span>' : '<span class="hint small"> · ' + esc(i.d) + '</span>') + '</span>').join('') + '</div>' +
    '<div class="row"><button class="btn ghost" id="cambiar">Cambiar de perfil</button><button class="btn ghost" id="borrar">Eliminar este perfil</button></div>';
  EA.$('#bIni').onclick = () => EA.ir('inicio');
  EA.$('#cambiar').onclick = () => EA.ir('perfiles');
  ligarMeta(main(), () => EA.ir('perfil'));
  EA.Extra.wireReportes(() => EA.ir('perfil'));
  EA.$$('[data-tema]').forEach(b => b.onclick = () => { EA.aj.tema = b.dataset.tema; EA.guardarAjustes(); EA.aplicarTema(); EA.ir('perfil'); });
  const msg = t => { EA.$('#msg').textContent = t; };
  EA.$('#exp').onclick = async () => {
    EA.guardar();
    try {
      const ok = await descargar('estudioaws-avance-' + P.nombre.replace(/[^\w-]+/g, '_') + '-' + EA.hoy() + '.json', { tipo: 'estudioaws-avance', version: 2, exportado: new Date().toISOString(), perfil: P });
      msg(ok ? 'Listo: se descargo el archivo de avance.' : 'Descarga cancelada.');
    } catch (e) { msg('No se pudo exportar: ' + e.message); }
  };
  EA.$('#impB').onclick = () => EA.$('#imp').click();
  EA.$('#imp').onchange = async ev => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const o = JSON.parse(await leerArchivo(f));
      const op = o && o.perfil, v2 = op && op.ex && typeof op.ex === 'object', v1 = op && op.items && typeof op.items === 'object' && op.mods && typeof op.mods === 'object'; // v2: avance por examen (ex); v1: solo CLF
      if (!o || o.tipo !== 'estudioaws-avance' || !op || typeof op.nombre !== 'string' || !(v2 || v1)) throw new Error('No es un archivo de avance de EstudioAWS');
      const nombre = o.perfil.nombre.trim().slice(0, 24);
      if (!nombre) throw new Error('El archivo no trae nombre de perfil');
      o.perfil.nombre = nombre;
      if (EA.existePerfil(nombre) && !(await EA.confirmar('Ya existe un perfil «' + nombre + '». ¿Reemplazar su avance con el del archivo?'))) { msg('Importacion cancelada.'); ev.target.value = ''; return; }
      EA.importarPerfil(o.perfil); EA.entrar(nombre);
      EA.toast('Avance importado: ' + nombre); EA.ir('perfil');
    } catch (e) { msg('No se pudo importar: ' + e.message); }
    ev.target.value = '';
  };
  EA.$('#expT').onclick = async () => {
    try { const ok = await descargar('estudioaws-tarjeta-' + P.nombre.replace(/[^\w-]+/g, '_') + '.json', mia); msg(ok ? 'Listo: se descargo tu tarjeta.' : 'Descarga cancelada.'); }
    catch (e) { msg('No se pudo exportar: ' + e.message); }
  };
  EA.$('#impTB').onclick = () => EA.$('#impT').click();
  EA.$('#impT').onchange = async ev => {
    let n = 0, mal = 0;
    const cur = EA.Store.get('estudioaws:tarjetas') || {};
    for (const f of Array.from(ev.target.files)) {
      try {
        const o = JSON.parse(await leerArchivo(f));
        if (!o || o.tipo !== 'estudioaws-tarjeta' || typeof o.nombre !== 'string' || typeof o.xp !== 'number') throw new Error('formato');
        cur[o.nombre] = o; n++;
      } catch (e) { mal++; }
    }
    EA.Store.set('estudioaws:tarjetas', cur);
    EA.toast('Tarjetas importadas: ' + n + (mal ? ' (' + mal + ' invalidas)' : ''));
    ev.target.value = ''; EA.ir('perfil');
  };
  EA.$('#borrar').onclick = async () => {
    if (!(await EA.confirmar('¿Eliminar el perfil «' + P.nombre + '» y todo su avance de este navegador? (Exporta antes si quieres conservarlo.)'))) return;
    EA.eliminarPerfil(P.nombre); EA.ir('perfiles');
  };
};

})();
