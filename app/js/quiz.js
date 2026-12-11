/* EstudioAWS - motor de preguntas: modo practica (muestra.html), modo examen (simulacros), practica libre, revision */
(function () {
'use strict';
const EA = window.EA;
const esc = EA.esc, t = EA.t, SND = EA.SND;
const Quiz = EA.Quiz = {};

const igual = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const imgsDe = q => (q.mods || []).map(m => EA.modNombre(m)).join(' · ');
const main = () => EA.main();
const salirDef = () => EA.ir('inicio');
const FALLO = [['lectura', '👀 No vi la condicion'], ['concepto', '📖 No conocia el tema'], ['par', '🔀 Confundi dos servicios']];

function chipsQ(cfg, q, pos, total) {
  return '<div class="chips"><span class="chip">' + esc(cfg.titulo || 'Pregunta') + ' ' + pos + '/' + total + '</span>' +
    (q.mods || []).map(m => '<span class="chip">' + esc(EA.modNombre(m)) + '</span>').join('') +
    (q.upd ? '<span class="chip warn">' + esc(q.upd) + '</span>' : '') + '</div>';
}
function htmlOpciones(q) {
  return Object.keys(q.op).map(k => '<button class="opt" data-k="' + esc(k) + '"><b>' + esc(k) + '</b><span class="ot">' + esc(q.op[k]) + '</span></button>').join('');
}
// Enunciado + boton opcional para verlo (y sus opciones) en espanol. Solo aparece si la pregunta tiene traduccion.
function htmlEnun(q, estilo) {
  return '<div class="qh"' + (estilo ? ' style="' + estilo + '"' : '') + '><div class="q">' + t(q.enun) + '</div>' +
    (q.enes ? '<button type="button" class="esbtn" title="Ver en espanol" aria-label="Ver en espanol" aria-pressed="false">🇪🇸</button>' : '') + '</div>';
}
// Alterna enunciado y opciones entre ingles y espanol sin tocar la seleccion (las claves no cambian). Cada pregunta arranca en ingles.
function activarES(card, q) {
  const bt = EA.$('.esbtn', card);
  if (!bt) return;
  let es = false;
  bt.onclick = () => {
    SND.tap(); es = !es;
    EA.$('.q', card).innerHTML = t(es ? q.enes : q.enun);
    EA.$$('.opt', card).forEach(b => { const k = b.dataset.k; EA.$('.ot', b).textContent = es && q.opes && q.opes[k] ? q.opes[k] : q.op[k]; });
    bt.setAttribute('aria-pressed', es ? 'true' : 'false');
    const tt = es ? 'Ver en ingles' : 'Ver en espanol'; bt.title = tt; bt.setAttribute('aria-label', tt);
    bt.classList.toggle('on', es);
  };
}
// sel: opciones que eligio el usuario; si fallo, sus distractores salen primero y destacados ("Por que tu opcion no era")
function htmlExplica(q, imagen, sel) {
  const li = k => '<li><b>' + esc(k) + ')</b> ' + esc(q.dis[k]) + '</li>';
  const propios = (sel || []).filter(k => q.dis && q.dis[k] && !q.cor.includes(k));
  const resto = Object.keys(q.dis || {}).filter(k => !propios.includes(k));
  const dis = (propios.length ? '<div class="mio"><h4>Por que tu opcion no era</h4><ul class="dis">' + propios.map(li).join('') + '</ul></div>' : '') + (resto.length ? '<ul class="dis">' + resto.map(li).join('') + '</ul>' : '');
  return (q.pal ? '<div class="key">Palabra decisiva: <b>' + esc(q.pal) + '</b></div>' : '') +
    '<div class="analog"><h4>🏙️ ' + esc(imagen || imgsDe(q) || 'Explicacion') + '</h4>' + t(q.exp) + '</div>' +
    dis +
    (q.regla ? '<div class="rule">📌 ' + esc(q.regla) + '</div>' : '') +
    (q.fuente && /^https?:/.test(q.fuente) ? '<div class="hint small">Fuente: <a href="' + esc(q.fuente) + '" target="_blank" rel="noopener">' + esc(q.fuente) + '</a></div>' : '');
}
// Recuadro discreto con lo que pensaste la ultima vez que fallaste esta pregunta (solo si hay razonamiento guardado)
function htmlRecuerdo(q) {
  const it = EA.P && EA.P.items && EA.P.items[q.id];
  if (!it || !it.razon || it.ultimo !== 'fail') return '';
  const ks = String(it.elegida || '').split(',').filter(k => q.op && q.op[k]);
  const eleg = ks.length ? 'elegiste <b>' + ks.map(k => esc(k) + ') ' + esc(q.op[k])).join(' + ') + '</b> y ' : '';
  return '<div class="recuerdo">La ultima vez ' + eleg + 'pensaste: «' + esc(it.razon) + '»' + (it.tipo_error ? ' (error de ' + esc(it.tipo_error) + ')' : '') + '. ¿Sigues pensando igual?</div>';
}
function marcar(card, q, sel) {
  EA.$$('.opt', card).forEach(b => {
    b.disabled = true; b.classList.remove('sel');
    const k = b.dataset.k;
    if (q.cor.includes(k)) b.classList.add('ok'); else if (sel.includes(k)) b.classList.add('bad');
  });
}
// Bloque de reconsolidacion (obligatorio al fallar): razonamiento escrito + tipo de error
function bloqueRecons(card, q, sel, alRevelar) {
  const elig = sel.length ? sel.map(k => k + ') ' + q.op[k]).join(' + ') : '(sin responder)';
  card.insertAdjacentHTML('beforeend',
    '<div class="recons" style="margin-top:14px"><div class="verdict bad">❌ Incorrecta</div>' +
    '<div>Antes de ver la correcta: <b>¿por que elegiste ' + esc(elig) + '?</b></div>' +
    '<textarea class="why" placeholder="Escribe tu razonamiento..."></textarea>' +
    '<div class="hint">¿Que tipo de error fue?</div><div class="row">' +
    FALLO.map(([k, tx]) => '<button class="btn ghost te" data-t="' + k + '">' + tx + '</button>').join('') +
    '</div><div class="row"><button class="btn rev" disabled>Ver la correcta</button></div></div>');
  let te = null;
  const why = EA.$('.why', card), rev = EA.$('.rev', card);
  const upd = () => { rev.disabled = !(te && why.value.trim().length > 3); };
  why.oninput = upd;
  EA.$$('.te', card).forEach(b => b.onclick = () => { SND.tap(); te = b.dataset.t; EA.$$('.te', card).forEach(x => { x.style.outline = x === b ? '2px solid var(--acc)' : ''; }); upd(); });
  rev.onclick = e => {
    rev.disabled = true; why.disabled = true;
    EA.$$('.te', card).forEach(b => { b.disabled = true; });
    EA.xp(5, e.target);
    alRevelar(te, why.value.trim());
  };
}

// ---------- resumen de resultados ----------
Quiz.resumir = (det, seg, auto) => {
  const ok = det.filter(d => d.ok).length, total = det.length;
  const porDominio = {}, porModulo = {};
  det.forEach(d => {
    const pd = porDominio[d.dominio] || (porDominio[d.dominio] = { ok: 0, total: 0 });
    pd.total++; if (d.ok) pd.ok++;
    (d.mods || []).forEach(m => { const pm = porModulo[m] || (porModulo[m] = { ok: 0, total: 0 }); pm.total++; if (d.ok) pm.ok++; });
  });
  return { det, ok, total, pct: EA.pct(ok, total), porDominio, porModulo, seg: seg || 0, auto: !!auto, ponderado: EA.ponderado(porDominio) };
};

// ---------- modo practica (explicacion inmediata) ----------
Quiz.iniciar = cfg => {
  EA.limpiar();
  if (cfg.modo === 'examen') return examen(cfg);
  const S = { cfg, items: cfg.items, pos: 0, res: [] };
  if (!S.items.length) { main().innerHTML = '<div class="card"><p>No hay preguntas para esta sesion.</p><div class="row"><button class="btn" id="vv">Volver</button></div></div>'; EA.$('#vv').onclick = cfg.salir || salirDef; return; }
  paso(S);
};

function paso(S) {
  if (S.pos >= S.items.length) return fin(S);
  const it = S.items[S.pos];
  window.scrollTo(0, 0);
  if (it.tipo === 'p') return Quiz.libre(it, {
    titulo: S.cfg.titulo || 'Practica libre', pos: S.pos + 1, total: S.items.length, nota: S.cfg.nota !== false,
    salir: S.cfg.salir || salirDef,
    alTerminar: ok => { S.res.push({ id: it.id, ok, mods: it.mods, dominio: null, libre: true }); S.pos++; paso(S); }
  });
  pregunta(S, it);
}

function pregunta(S, q) {
  const cfg = S.cfg, nota = cfg.nota !== false;
  let sel = [], conf = null, lastBtn = null;
  main().innerHTML = '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><span></span><button class="btn ghost sm" id="qSalir">✕ Salir</button></div>' +
    chipsQ(cfg, q, S.pos + 1, S.items.length) + htmlRecuerdo(q) + htmlEnun(q) + htmlOpciones(q) +
    '<div class="hint" id="cfhint" style="margin-top:10px">' + (q.n > 1 ? 'Elige ' + q.n + ' opciones' : 'Elige una opcion') + ' y luego responde diciendo que tan seguro estas:</div>' +
    '<div class="row">' + [['seguro', '💪 Seguro'], ['dudo', '🤔 Dudo'], ['no se', '🤷 No se']].map(([c, tx]) => '<button class="btn cf" data-c="' + c + '" disabled>' + tx + '</button>').join('') + '</div></div>';
  const card = document.getElementById('qc');
  activarES(card, q);
  EA.$('#qSalir').onclick = async () => { if (await EA.confirmar('¿Salir? Lo ya respondido queda guardado.')) (cfg.salir || salirDef)(); };
  const chk = () => {
    const ready = sel.length === q.n;
    EA.$$('.cf', card).forEach(x => { x.disabled = !ready; });
    document.getElementById('cfhint').textContent = ready ? '¿Que tan seguro estas? (esto envia tu respuesta)' : (q.n > 1 ? 'Elige ' + q.n + ' opciones (' + sel.length + '/' + q.n + ')' : 'Elige una opcion') + ' y luego responde diciendo que tan seguro estas:';
  };
  EA.$$('.opt', card).forEach(b => b.onclick = () => {
    SND.tap(); const k = b.dataset.k;
    if (sel.includes(k)) sel = sel.filter(x => x !== k);
    else if (q.n === 1) sel = [k]; else if (sel.length < q.n) sel.push(k);
    EA.$$('.opt', card).forEach(x => x.classList.toggle('sel', sel.includes(x.dataset.k)));
    chk();
  });
  EA.$$('.cf', card).forEach(b => b.onclick = () => { conf = b.dataset.c; lastBtn = b; responder(); });

  function responder() {
    const ok = igual(sel, q.cor);
    EA.$$('.opt,.cf', card).forEach(b => { b.disabled = true; });
    if (nota) EA.tocar();
    if (!ok) {
      SND.bad(); card.classList.add('shake');
      if (nota) { EA.combo = 0; EA.hud(); bloqueRecons(card, q, sel, (te, razon) => revelar(false, te, razon)); }
      else revelar(false, null, '');
    } else {
      SND.ok(); card.classList.add('pop');
      if (nota) {
        EA.combo++;
        const m = EA.multCombo();
        const xp = Math.round((10 + (conf === 'seguro' ? 5 : 0)) * m);
        if (EA.combo === 3 || EA.combo === 5) { setTimeout(() => SND.combo(EA.combo), 200); EA.toast('⚡ Combo x' + m); }
        EA.xp(xp, lastBtn);
      }
      revelar(true, null, '');
    }
  }
  function revelar(ok, te, razon) {
    marcar(card, q, sel);
    if (nota) {
      EA.SRS.reg(q.id, ok, { conf, dudoso: ok && conf === 'no se' });
      if (!ok) { EA.SRS.anotar(q.id, te, razon, sel); if (te === 'par') EA.SRS.agendarPar(q); }
      EA.contarPregunta(1); EA.guardar();
    }
    S.res.push({ id: q.id, ok, conf, te, mods: q.mods, dominio: q.dominio });
    const ultima = S.pos + 1 >= S.items.length;
    card.insertAdjacentHTML('beforeend', '<div style="margin-top:14px">' + (ok ? '<div class="verdict ok">✅ Correcta</div>' : (nota ? '' : '<div class="verdict bad">❌ Todavia no, y esta bien: es calentamiento</div>')) +
      htmlExplica(q, cfg.imagen, ok ? [] : sel) + '<div class="row"><button class="btn" id="next">' + (ultima ? 'Ver resultado' : 'Siguiente →') + '</button></div></div>');
    EA.hud();
    const nx = document.getElementById('next');
    nx.onclick = () => {
      SND.tap();
      if (nota && cfg.cofre !== false && Math.random() < .25) cofre();
      S.pos++; paso(S);
    };
    nx.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
function cofre() { const n = [15, 20, 30, 50][Math.floor(Math.random() * 4)]; SND.chest(); EA.confetti(60); EA.toast('🎁 ¡Cofre sorpresa! +' + n + ' XP'); EA.xp(n); }

function fin(S) {
  const cfg = S.cfg;
  const res = Quiz.resumir(S.res, 0, false);
  if (cfg.alTerminar) return cfg.alTerminar(res);
  Quiz.resumenGenerico(res, cfg);
}
Quiz.resumenGenerico = (res, cfg) => {
  const mp = EA.metaProgreso();
  main().innerHTML = '<div class="card"><div class="verdict">Sesion terminada: ' + res.ok + '/' + res.total + '</div><p>' +
    (res.ok === res.total ? 'Perfecta. ' : 'Te faltaron ' + (res.total - res.ok) + ': esas vuelven manana al repaso. ') +
    (mp.frac >= 1 ? 'Meta del dia cumplida. ' : 'Llevas ' + mp.txt + ' de la meta del dia. ') + '</p>' +
    '<div class="row"><button class="btn" id="otra">Una ronda mas (2 min)</button><button class="btn ghost" id="vv">Volver</button></div></div>';
  EA.$('#otra').onclick = () => { const it = EA.SRS.ronda(4); Quiz.iniciar({ titulo: 'Una ronda mas', items: it, modo: 'practica', tipo: 'repaso', salir: cfg.salir }); };
  EA.$('#vv').onclick = cfg.salir || salirDef;
};

// ---------- practica libre (recordar escribiendo, autocalificar) ----------
Quiz.libre = (p, o) => {
  o = o || {}; const nota = o.nota !== false;
  main().innerHTML = '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><div class="chips"><span class="chip">' + esc(o.titulo || 'Practica libre') + (o.total ? ' ' + o.pos + '/' + o.total : '') + '</span>' +
    (p.mods || []).map(m => '<span class="chip">' + esc(EA.modNombre(m)) + '</span>').join('') + '<span class="chip warn">Sin opciones: respondes tu</span></div>' +
    (o.salir ? '<button class="btn ghost sm" id="qSalir">✕ Salir</button>' : '') + '</div>' +
    '<div class="q">' + t(p.preg) + '</div><textarea id="resp" placeholder="Escribe tu respuesta con tus palabras, sin mirar..."></textarea>' +
    '<div class="row"><button class="btn" id="revelar" disabled>Revelar la respuesta modelo</button><button class="btn ghost" id="nome">No me acuerdo</button></div></div>';
  const card = document.getElementById('qc'), ta = EA.$('#resp');
  if (o.salir) EA.$('#qSalir').onclick = async () => { if (await EA.confirmar('¿Salir? Lo ya respondido queda guardado.')) o.salir(); };
  ta.oninput = () => { EA.$('#revelar').disabled = ta.value.trim().length < 3; };
  const revelar = () => {
    SND.tap(); const texto = ta.value.trim();
    ta.disabled = true; EA.$('#revelar').disabled = true; EA.$('#nome').disabled = true;
    card.insertAdjacentHTML('beforeend', '<div style="margin-top:14px"><div class="modelo"><div class="hint">Respuesta modelo</div>' + t(p.resp) + '</div>' +
      (p.nucleo ? '<div class="key">Lo minimo para contar como correcta: <b>' + esc(p.nucleo) + '</b></div>' : '') +
      '<div><b>¿Con esto habrias elegido la opcion correcta?</b></div><div class="row"><button class="btn ok" id="siL">✅ Si</button><button class="btn bad" id="noL">❌ No</button></div></div>');
    const calif = ok => {
      EA.$$('#siL,#noL').forEach(b => { b.disabled = true; });
      if (ok) SND.ok(); else SND.bad();
      if (nota) {
        EA.tocar(); EA.xp(5, ok ? EA.$('#siL') : EA.$('#noL'));
        EA.SRS.reg(p.id, ok, {}); EA.SRS.anotar(p.id, null, texto);
        EA.contarPregunta(1); EA.guardar();
      }
      card.insertAdjacentHTML('beforeend', '<div class="row"><span class="hint">' + (nota ? (ok ? 'Anotado: vuelve a repasarse en unos dias.' : 'Anotado: vuelve manana al repaso.') : '') + '</span><button class="btn" id="seguir">Continuar →</button></div>');
      EA.$('#seguir').onclick = () => { SND.tap(); o.alTerminar(ok); };
      EA.$('#seguir').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    EA.$('#siL').onclick = () => calif(true);
    EA.$('#noL').onclick = () => calif(false);
    EA.$('#siL').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  EA.$('#revelar').onclick = revelar;
  EA.$('#nome').onclick = revelar;
};

// ---------- modo examen (simulacros): sin explicaciones hasta el final, con cronometro ----------
function examen(cfg) {
  const items = cfg.items, N = items.length;
  const S = { i: 0, resp: items.map(() => []), flag: items.map(() => false), t0: Date.now(), dur: Math.round((cfg.minutos || 90) * 60), fin: false };
  const resta = () => S.dur - Math.floor((Date.now() - S.t0) / 1000);
  const pintaTimer = () => {
    const el = document.getElementById('timer'); if (!el) return;
    const r = resta();
    el.textContent = '⏱ ' + EA.mmss(r);
    el.classList.toggle('late', r <= 600);
    if (r <= 0) terminar(true);
  };
  EA.timers.push(setInterval(pintaTimer, 1000));
  EA.bloqueo = 'Hay un simulacro en curso. Si sales, este intento no se guarda. ¿Salir?';

  function render() {
    const q = items[S.i];
    window.scrollTo(0, 0);
    main().innerHTML = '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><span class="timer" id="timer">⏱ ' + EA.mmss(resta()) + '</span>' +
      '<span class="chip">' + esc(cfg.titulo || 'Simulacro') + ' · ' + (S.i + 1) + '/' + N + '</span><button class="btn ghost sm" id="bFlag"></button></div>' +
      '<div class="hint">Modo examen: sin explicaciones hasta el final. Puedes volver a cualquier pregunta.</div>' +
      (q.upd ? '<div class="chips" style="margin-top:8px"><span class="chip warn">' + esc(q.upd) + '</span></div>' : '') +
      htmlEnun(q, 'margin-top:10px') + htmlOpciones(q) +
      '<div class="hint" id="cfhint">' + (q.n > 1 ? 'Elige ' + q.n + ' opciones' : 'Elige una opcion') + '</div>' +
      '<div class="row sp"><button class="btn ghost" id="bPrev"' + (S.i === 0 ? ' disabled' : '') + '>← Anterior</button>' +
      (S.i < N - 1 ? '<button class="btn" id="bNext">Siguiente →</button>' : '<button class="btn ok" id="bFin">Finalizar</button>') + '</div>' +
      '<div class="navq" id="navq"></div><div class="row"><button class="btn ghost sm" id="bFin2">Finalizar simulacro</button><button class="btn ghost sm" id="bSal">✕ Salir sin terminar</button></div></div>';
    const card = document.getElementById('qc');
    activarES(card, q);
    pintaTimer();
    const pintaSel = () => {
      EA.$$('.opt', card).forEach(x => x.classList.toggle('sel', S.resp[S.i].includes(x.dataset.k)));
      const n = S.resp[S.i].length;
      document.getElementById('cfhint').textContent = q.n > 1 ? 'Elige ' + q.n + ' opciones (' + n + '/' + q.n + ')' : 'Elige una opcion';
      EA.$('#bFlag').textContent = S.flag[S.i] ? '🚩 Marcada' : '⚑ Marcar';
      document.getElementById('navq').innerHTML = items.map((_, j) => '<button data-j="' + j + '" class="' + (S.resp[j].length ? 'done ' : '') + (S.flag[j] ? 'flag ' : '') + (j === S.i ? 'cur' : '') + '">' + (j + 1) + '</button>').join('');
      EA.$$('#navq button').forEach(b => b.onclick = () => { S.i = +b.dataset.j; render(); });
    };
    pintaSel();
    EA.$$('.opt', card).forEach(b => b.onclick = () => {
      SND.tap(); const k = b.dataset.k, r = S.resp[S.i];
      if (r.includes(k)) S.resp[S.i] = r.filter(x => x !== k);
      else if (q.n === 1) S.resp[S.i] = [k]; else if (r.length < q.n) r.push(k);
      pintaSel();
    });
    EA.$('#bFlag').onclick = () => { S.flag[S.i] = !S.flag[S.i]; pintaSel(); };
    EA.$('#bPrev').onclick = () => { S.i--; render(); };
    const nx = EA.$('#bNext'); if (nx) nx.onclick = () => { S.i++; render(); };
    const fn = async () => {
      const u = S.resp.filter(r => !r.length).length;
      if (await EA.confirmar(u ?'Tienes ' + u + ' sin responder. ¿Finalizar de todos modos?' : '¿Terminar el simulacro?')) terminar(false);
    };
    if (EA.$('#bFin')) EA.$('#bFin').onclick = fn;
    EA.$('#bFin2').onclick = fn;
    EA.$('#bSal').onclick = async () => { if (await EA.confirmar('¿Salir sin terminar? Este intento no se guarda.')) { EA.limpiar(); (cfg.salir || salirDef)(); } };
  }
  function terminar(auto) {
    if (S.fin) return; S.fin = true; EA.limpiar();
    const seg = Math.min(S.dur, Math.round((Date.now() - S.t0) / 1000));
    const det = items.map((q, i) => ({ id: q.id, ok: igual(S.resp[i], q.cor), sel: S.resp[i].slice(), mods: q.mods, dominio: q.dominio, resp: S.resp[i].length > 0 }));
    EA.tocar();
    det.forEach(d => EA.SRS.reg(d.id, d.ok, {}));
    EA.contarPregunta(N); EA.guardar();
    if (auto) EA.toast('⏰ Se acabo el tiempo');
    cfg.alTerminar(Quiz.resumir(det, seg, auto));
  }
  render();
}

const REGLA_DECISION = pct => pct >= 80
  ? { t: '✅ 80 % o mas: agenda el examen real.', c: 'ok' }
  : pct >= 70 ? { t: '🟡 Entre 70 y 80 %: una semana mas de repaso dirigido a tus modulos mas flojos y vuelve a medirte.', c: 'warn' }
    : { t: '🔴 Menos de 70 %: repaso dirigido a los modulos mas flojos y un nuevo diagnostico.', c: 'bad' };
Quiz.reglaDecision = REGLA_DECISION;

Quiz.flojos = res => Object.keys(res.porModulo).map(m => ({ m, ok: res.porModulo[m].ok, total: res.porModulo[m].total, pct: EA.pct(res.porModulo[m].ok, res.porModulo[m].total) }))
  .filter(x => x.pct < 100).sort((a, b) => a.pct - b.pct || b.total - a.total).slice(0, 3);

// Pantalla de resultado de un simulacro. o: {titulo, meta, aprobado, volver, extra, decision}
Quiz.pantallaExamen = (res, o) => {
  const dom = Object.keys(res.porDominio).sort().map(d => {
    const s = res.porDominio[d], p = EA.pct(s.ok, s.total), n = EA.dom[d] ? EA.dom[d].nombre : d, peso = EA.dom[d] ? EA.dom[d].peso : '';
    return '<div class="mini"><span>' + esc(n) + ' <span class="hint">(' + peso + ' %)</span></span><div class="bar ' + (p >= 70 ? 'ok' : 'bad') + '"><i style="width:' + p + '%"></i></div><span>' + p + ' %</span></div>';
  }).join('');
  const dec = REGLA_DECISION(res.pct), flojos = Quiz.flojos(res), nF = res.total - res.ok;
  main().innerHTML = '<div class="card"><div class="verdict ' + (o.aprobado ? 'ok' : 'bad') + '">' + (o.aprobado ? '✅ Escalon aprobado' : '❌ Aun no llegas a la meta') + ' · ' + res.ok + '/' + res.total + ' (' + res.pct + ' %)</div>' +
    '<div class="hint">' + esc(o.titulo) + ' · meta ' + o.meta + ' % · tiempo ' + EA.mmss(res.seg) + (res.auto ? ' (se acabo el tiempo)' : '') + '</div>' +
    (o.extra || '') + '<h3 style="margin-top:14px">Por dominio</h3>' + dom +
    (res.ponderado != null ? '<div class="key">Nota ponderada por el peso de cada dominio: <b>' + res.ponderado + ' %</b></div>' : '') +
    '<div class="analog"><h4>Regla de decision</h4>' + esc(dec.t) + '</div>' +
    (flojos.length ? '<div class="hint">Modulos mas flojos en este intento: ' + flojos.map(f => '<b>' + esc(EA.modNombre(f.m)) + '</b> (' + f.ok + '/' + f.total + ')').join(', ') + '</div>' : '') +
    '<div class="row">' + (nF ? '<button class="btn" id="rvw">Revisar mis ' + nF + ' falladas</button>' : '') +
    (nF && res.pct < 80 ? '<button class="btn ghost" id="dir">Repaso dirigido</button>' : '') + '<button class="btn ghost" id="vv">Volver</button></div></div>';
  if (EA.$('#rvw')) EA.$('#rvw').onclick = () => Quiz.revision(res, () => Quiz.pantallaExamen(res, o), o.volver);
  if (EA.$('#dir')) EA.$('#dir').onclick = () => Quiz.repasoDirigido(flojos.map(f => f.m), () => Quiz.pantallaExamen(res, o));
  EA.$('#vv').onclick = o.volver;
};

// Revision de falladas con reconsolidacion
Quiz.revision = (res, alFinal, salir) => {
  const fall = res.det.filter(d => !d.ok);
  let i = 0;
  const paso1 = () => {
    if (i >= fall.length) return alFinal();
    window.scrollTo(0, 0);
    const d = fall[i], q = EA.Q[d.id];
    main().innerHTML = '<div class="card" id="qc"><div class="row sp" style="margin-top:0"><div class="chips"><span class="chip">Revision ' + (i + 1) + '/' + fall.length + '</span>' + (q.mods || []).map(m => '<span class="chip">' + esc(EA.modNombre(m)) + '</span>').join('') + '</div>' +
      '<button class="btn ghost sm" id="qSalir">Terminar revision</button></div>' + htmlEnun(q) + htmlOpciones(q) + '</div>';
    const card = document.getElementById('qc');
    activarES(card, q);
    EA.$$('.opt', card).forEach(b => { b.disabled = true; b.classList.toggle('sel', d.sel.includes(b.dataset.k)); });
    EA.$('#qSalir').onclick = () => alFinal();
    bloqueRecons(card, q, d.sel, (te, razon) => {
      marcar(card, q, d.sel);
      EA.SRS.anotar(q.id, te, razon, d.sel); if (te === 'par') EA.SRS.agendarPar(q); EA.guardar();
      card.insertAdjacentHTML('beforeend', '<div style="margin-top:14px">' + htmlExplica(q, null, d.sel) + '<div class="row"><button class="btn" id="next">' + (i + 1 >= fall.length ? 'Terminar revision' : 'Siguiente →') + '</button></div></div>');
      EA.$('#next').onclick = () => { SND.tap(); i++; paso1(); };
      EA.$('#next').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };
  paso1();
};

// Repaso dirigido: falladas de esos modulos; si no hay, preguntas de esos modulos
Quiz.repasoDirigido = (mods, volver) => {
  let base = EA.SRS.fallados().filter(q => q.mods.some(m => mods.includes(m)));
  if (base.length < 6) base = base.concat(EA.barajar(EA.todasQ.filter(q => !q.fuera && q.mods.some(m => mods.includes(m)) && !base.includes(q))));
  const items = EA.SRS.intercalar(base.slice(0, 10));
  Quiz.iniciar({ titulo: 'Repaso dirigido', items, modo: 'practica', tipo: 'repaso', salir: volver, alTerminar: res => Quiz.resumenGenerico(res, { salir: volver }) });
};

})();
