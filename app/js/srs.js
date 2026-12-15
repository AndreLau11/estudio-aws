/* EstudioAWS - motor de repaso espaciado (1->3->7->14->30 dias) y calculo de progreso */
(function () {
'use strict';
const EA = window.EA;
const NIV = [1, 3, 7, 14, 30];

const SRS = EA.SRS = {
  NIV,
  vista(id) { const it = EA.P.items[id]; return !!(it && it.vistas > 0); },
  // Registra un resultado. ex: {conf, dudoso}. Acierto avanza (si estaba vencida o es nueva), fallo vuelve a 1 dia.
  reg(id, ok, ex) {
    ex = ex || {};
    const P = EA.P, h = EA.hoy();
    let it = P.items[id];
    if (!it) it = P.items[id] = { vistas: 0, aciertos: 0, nivel: 0, prox: h, ultimo: null, tipo_error: null, razon: '', fecha: h, conf: null };
    const nuevo = it.vistas === 0;
    // Pregunta reservada (medicion en frio) fallada: pasa al repaso normal desde ahora (una vez liberada, se queda).
    if (!ok && EA.Q[id] && EA.Q[id].med) it.rep = true;
    it.vistas++; if (ok) it.aciertos++;
    it.ultimo = ok ? 'ok' : 'fail'; it.fecha = h;
    if (ex.conf) it.conf = ex.conf;
    if (!ok) { it.nivel = 0; it.prox = EA.sumaDias(h, NIV[0]); }
    else if (ex.dudoso) { it.nivel = 0; it.prox = EA.sumaDias(h, NIV[0]); }
    else if (nuevo) { it.nivel = 0; it.prox = EA.sumaDias(h, NIV[0]); }
    else if (it.prox <= h) { it.nivel = Math.min(it.nivel + 1, NIV.length - 1); it.prox = EA.sumaDias(h, NIV[it.nivel]); }
    P.total.resp++; if (ok) P.total.ok++;
    return it;
  },
  // Guarda el tipo de error y el razonamiento escrito (reconsolidacion)
  anotar(id, tipo, razon, sel) {
    const P = EA.P, it = P.items[id]; if (!it) return;
    if (tipo) { it.tipo_error = tipo; if (P.errores[tipo] !== undefined) P.errores[tipo]++; }
    if (razon) it.razon = String(razon).slice(0, 600);
    if (Array.isArray(sel) && sel.length) it.elegida = sel.join(",").replace(/[^A-Za-z,]/g, "").slice(0, 20);
  },
  // Si el error fue "confundi dos servicios", su pareja vuelve manana
  agendarPar(q) {
    if (!q || !q.par || !EA.Q[q.par]) return;
    const P = EA.P, h = EA.hoy();
    if (!P.items[q.par]) P.items[q.par] = { vistas: 0, aciertos: 0, nivel: 0, prox: EA.sumaDias(h, 1), ultimo: null, tipo_error: null, razon: '', fecha: h, conf: null };
  },
  // Las reservadas (uso 'medicion') solo entran al repaso/falladas/proximos cuando se fallaron en una medicion
  // (it.rep). Acertadas y no vistas siguen reservadas. Una ya fallada de antes (sin bandera) se libera aqui.
  libre(def, it) {
    if (!def.med) return true;
    if (it.rep) return true;
    if (it.ultimo === 'fail') { it.rep = true; return true; }
    return false;
  },
  // El repaso solo trae preguntas tipo examen (en ingles); la practica libre (en espanol) se queda en la leccion
  vencidos() {
    const P = EA.P, h = EA.hoy();
    return Object.keys(P.items).filter(id => {
      const it = P.items[id], def = EA.item(id);
      return def && def.tipo === 'q' && !def.fuera && SRS.libre(def, it) && it.prox && it.prox <= h;
    }).sort((a, b) => P.items[a].prox.localeCompare(P.items[b].prox)).map(id => EA.item(id));
  },
  fallados() {
    const P = EA.P;
    return Object.keys(P.items).filter(id => { const d = EA.item(id); return d && d.tipo === 'q' && !d.fuera && P.items[id].ultimo === 'fail' && SRS.libre(d, P.items[id]); })
      .sort((a, b) => P.items[b].fecha.localeCompare(P.items[a].fecha)).map(id => EA.item(id));
  },
  proximos(dias) { // cuantos vencen en cada uno de los proximos dias
    const P = EA.P, h = EA.hoy(), r = {};
    Object.keys(P.items).forEach(id => {
      const d = EA.item(id); if (!d || d.tipo !== 'q' || d.fuera || !SRS.libre(d, P.items[id])) return;
      const dd = EA.diasEntre(h, P.items[id].prox);
      if (dd > 0 && dd <= dias) r[dd] = (r[dd] || 0) + 1;
    });
    return r;
  },
  // Intercalado: no mas de 2 seguidas del mismo modulo.
  // Se agrupa por modulo y en cada paso se toma de uno de los grupos con mas pendientes (al azar entre los
  // mayores) que no repita ya 2 veces; asi la cola final no se llena de un solo modulo.
  intercalar(arr) {
    const key = x => (x.mods && x.mods[0]) || '';
    const grupos = {};
    EA.barajar(arr).forEach(x => { (grupos[key(x)] = grupos[key(x)] || []).push(x); });
    const out = [];
    let total = arr.length;
    while (total > 0) {
      const n = out.length;
      const prohibido = n >= 2 && key(out[n - 1]) === key(out[n - 2]) ? key(out[n - 1]) : null;
      let cand = Object.keys(grupos).filter(k => grupos[k].length && k !== prohibido);
      if (!cand.length) cand = Object.keys(grupos).filter(k => grupos[k].length); // no queda alternativa
      const max = Math.max.apply(null, cand.map(k => grupos[k].length));
      const top = cand.filter(k => grupos[k].length >= max - 1);
      const k = top[Math.floor(Math.random() * top.length)];
      out.push(grupos[k].pop()); total--;
    }
    return out;
  },
  // 4 items para "una ronda mas (2 min)"
  ronda(n) {
    n = n || 4;
    let base = SRS.vencidos();
    if (base.length < n) base = base.concat(SRS.fallados().filter(x => !base.includes(x)));
    if (base.length < n) {
      const nuevas = EA.barajar(EA.todasQ.filter(q => !q.fuera && !SRS.vista(q.id) && !base.includes(q)));
      base = base.concat(nuevas);
    }
    if (base.length < n) base = base.concat(EA.barajar(EA.todasQ.filter(q => !q.fuera && !base.includes(q))));
    return SRS.intercalar(base.slice(0, n));
  }
};

// ---------- estado de modulos ----------
EA.msDe = id => { const P = EA.P; return P.mods[id] || (P.mods[id] = { estado: 'nuevo', mejor: 0, intentos: 0, leidas: {}, calHecho: false, pos: 0, max: 0, leccionOk: false, dominado: null }); };
// 'prep' (sin leccion) | 'bloq' | 'disp' | 'curso' | 'dom'
EA.estados = () => {
  const P = EA.P, res = {};
  let abierto = false; // ya se dio el primer modulo no dominado
  EA.D.modulos.forEach(m => {
    if (!m.tiene_leccion) { res[m.id] = 'prep'; return; }
    const ms = P.mods[m.id];
    if (ms && ms.estado === 'dominado') { res[m.id] = 'dom'; return; }
    const tocado = !!(ms && (ms.calHecho || ms.intentos || Object.keys(ms.leidas || {}).length));
    if (!abierto) { abierto = true; res[m.id] = tocado ? 'curso' : 'disp'; }
    else res[m.id] = 'bloq';
  });
  return res;
};
EA.dominados = () => { const P = EA.P; return EA.disponibles.filter(m => P.mods[m.id] && P.mods[m.id].estado === 'dominado').length; };
EA.umbralSim = () => Math.ceil(EA.disponibles.length * 0.7);
EA.simDesbloqueado = () => EA.disponibles.length > 0 && EA.dominados() >= EA.umbralSim();
EA.avance = () => { // % de modulos dominados sobre el total del examen actual (CLF 29, SAA 28)
  const total = EA.D.modulos.length;
  return { dom: EA.dominados(), disp: EA.disponibles.length, total, pct: EA.pct(EA.dominados(), total) };
};
// Siguiente modulo (con leccion) despues de id, en el orden del examen
EA.siguienteConLeccion = id => {
  const ms = EA.D.modulos, i = ms.findIndex(m => m.id === id);
  for (let j = i + 1; j < ms.length; j++) if (ms[j].tiene_leccion) return ms[j];
  return null;
};

// ---------- mapa con niebla ----------
// Visibles: todo lo conquistado + el modulo actual (primero sin dominar) + NIEBLA_EXTRA mas. Lo demas es niebla:
// no se muestra nombre, numero ni cuantos quedan. 'prep' (sin leccion) no cuenta para la ventana.
EA.NIEBLA_EXTRA = 2;
EA.niebla = est => {
  est = est || EA.estados();
  const ms = EA.D.modulos; let pend = 0, limite = ms.length - 1;
  for (let i = 0; i < ms.length; i++) {
    if (est[ms[i].id] === 'dom' || est[ms[i].id] === 'prep') continue;
    pend++; if (pend === 1 + EA.NIEBLA_EXTRA) { limite = i; break; }
  }
  const visibles = ms.filter((m, i) => est[m.id] === 'dom' || i <= limite);
  return { visibles, ids: visibles.map(m => m.id), niebla: ms.length - visibles.length };
};
// Contador en positivo: temas conquistados (modulos dominados, tambien los saltados con examen directo) y preguntas respondidas
EA.logros = () => ({ temas: EA.dominados(), resp: EA.P.total.resp });
// Zonas = dominios del examen. Una zona esta completa cuando todos los modulos con leccion que la tocan estan dominados.
EA.zonasCompletas = () => {
  const P = EA.P, ids = [];
  (EA.D.examen.dominios || []).forEach(d => {
    const ms = EA.disponibles.filter(m => ((EA.D.lecciones[m.id] || {}).dominios || []).includes(d.id));
    if (ms.length && ms.every(m => P.mods[m.id] && P.mods[m.id].estado === 'dominado')) ids.push(d.id);
  });
  return ids;
};
// Marca las zonas completas que aun no tienen marca. Devuelve las que hay que celebrar: las que NO estaban completas
// antes de este modulo (las que ya lo estaban, de un perfil viejo, se marcan en silencio).
EA.zonasNuevas = antes => {
  const Z = EA.P.zonas, hoy = EA.hoy(), cel = [];
  EA.zonasCompletas().forEach(id => {
    if (Z[id]) return;
    Z[id] = hoy;
    if (!(antes || []).includes(id)) cel.push(EA.dom[id] || { id, nombre: id });
  });
  return cel;
};

// ---------- estadisticas ----------
// Por modulo: {ok, vistos} sobre el ultimo resultado de cada item (preguntas y practica libre)
EA.statsModulos = () => {
  const P = EA.P, r = {};
  Object.keys(P.items).forEach(id => {
    const d = EA.item(id), it = P.items[id];
    if (!d || d.fuera || !it.vistas) return;
    (d.mods || []).forEach(m => { const s = r[m] || (r[m] = { ok: 0, vistos: 0 }); s.vistos++; if (it.ultimo === 'ok') s.ok++; });
  });
  return r;
};
EA.statsDominios = () => {
  const P = EA.P, r = {};
  Object.keys(EA.dom).forEach(d => { r[d] = { ok: 0, vistos: 0 }; });
  Object.keys(P.items).forEach(id => {
    const d = EA.Q[id], it = P.items[id];
    if (!d || d.fuera || !it.vistas || !r[d.dominio]) return;
    r[d.dominio].vistos++; if (it.ultimo === 'ok') r[d.dominio].ok++;
  });
  return r;
};
// Nota ponderada por peso de dominio (solo dominios con datos)
EA.ponderado = porDom => {
  let num = 0, den = 0;
  Object.keys(porDom).forEach(d => {
    const s = porDom[d]; if (!s.vistos && !s.total) return;
    const tot = s.vistos || s.total, ok = s.ok;
    const peso = EA.dom[d] ? EA.dom[d].peso : 0;
    num += peso * (ok / tot); den += peso;
  });
  return den ? Math.round(num / den * 100) : null;
};

})();
