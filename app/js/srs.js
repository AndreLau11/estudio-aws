/* EstudioAWS - motor de repaso espaciado (escalones 1->3->7->14->30 dias, ajustados a cada pregunta y a la fecha del examen) y calculo de progreso */
(function () {
  'use strict';
  const EA = window.EA;
  const NIV = [1, 3, 7, 14, 30];

  const SRS = (EA.SRS = {
    NIV,
    // Dias hasta el proximo repaso: el escalon, mas largo si nunca la fallaste y vas seguro, mas corto si te cuesta
    espera(it) {
      const d = NIV[it.nivel],
        fallos = it.vistas - it.aciertos;
      if (!it.nivel) return d;
      if (fallos >= 2 && it.aciertos < fallos * 2) return Math.round(d * 0.6);
      return fallos === 0 && it.conf === 'seguro' ? Math.round(d * 1.5) : d;
    },
    // Dia en que toca. Con fecha de examen, lo que caeria despues se adelanta a uno de los 7 dias previos (repartido por pregunta),
    // salvo que la hayas repasado menos de 3 dias antes de ese dia. No cambia lo guardado: si quitas la fecha, todo vuelve a su plazo.
    toca(id, it) {
      const p = EA.P.plan;
      if (!p || p.ex !== EA.exId || !it.prox || it.prox < p.fecha || EA.diasEntre(EA.hoy(), p.fecha) < 0) return it.prox;
      let n = 0;
      for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 9973;
      const dia = EA.sumaDias(p.fecha, -1 - (n % 7));
      return EA.diasEntre(it.fecha, dia) >= 3 ? dia : it.prox;
    },
    vista(id) {
      const it = EA.P.items[id];
      return !!(it && it.vistas > 0);
    },
    // Registra un resultado. ex: {conf, dudoso}. Acierto avanza (si estaba vencida o es nueva); fallo vuelve en 1 dia y baja 2 escalones
    // (una sola vez al dia); acierto con duda vuelve en 1 dia y baja 1.
    reg(id, ok, ex) {
      ex = ex || {};
      const P = EA.P,
        h = EA.hoy();
      let it = P.items[id];
      if (!it)
        it = P.items[id] = { vistas: 0, aciertos: 0, nivel: 0, prox: h, ultimo: null, tipo_error: null, razon: '', fecha: h, conf: null };
      const nuevo = it.vistas === 0,
        tocaba = SRS.toca(id, it) <= h,
        yaBajo = it.fecha === h && it.ultimo === 'fail';
      // Pregunta reservada (medicion en frio) fallada: pasa al repaso normal desde ahora (una vez liberada, se queda).
      if (!ok && EA.Q[id] && EA.Q[id].med) it.rep = true;
      it.vistas++;
      if (ok) it.aciertos++;
      it.ultimo = ok ? 'ok' : 'fail';
      it.fecha = h;
      if (ex.conf) it.conf = ex.conf;
      if (!ok) {
        it.nivel = yaBajo ? it.nivel : Math.max(0, it.nivel - 2);
        it.prox = EA.sumaDias(h, NIV[0]);
      } else if (ex.dudoso) {
        it.nivel = Math.max(0, it.nivel - (tocaba ? 1 : 0));
        it.prox = EA.sumaDias(h, NIV[0]);
      } else if (nuevo) {
        it.nivel = 0;
        it.prox = EA.sumaDias(h, NIV[0]);
      } else if (tocaba) {
        it.nivel = Math.min(it.nivel + 1, NIV.length - 1);
        it.prox = EA.sumaDias(h, SRS.espera(it));
      }
      P.total.resp++;
      if (ok) P.total.ok++;
      // Colas automaticas (solo examenes en EA.COLAS): fallada, o acertada con "Dudo"/"No se", entra al repaso nocturno y al semanal.
      // ex.sinCola lo pone el propio repaso nocturno/semanal al registrar su fallo (ahi la cola ya se maneja aparte).
      if ((!ok || ex.dudoso) && !ex.sinCola && EA.Cola.activo()) EA.Cola.fallo(id);
      return it;
    },
    // Guarda el tipo de error y el razonamiento escrito (reconsolidacion)
    anotar(id, tipo, razon, sel) {
      const P = EA.P,
        it = P.items[id];
      if (!it) return;
      if (tipo) {
        it.tipo_error = tipo;
        if (P.errores[tipo] !== undefined) P.errores[tipo]++;
      }
      if (razon) it.razon = String(razon).slice(0, 600);
      if (Array.isArray(sel) && sel.length)
        it.elegida = sel
          .join(',')
          .replace(/[^A-Za-z,]/g, '')
          .slice(0, 20);
    },
    // Si el error fue "confundi dos servicios", su pareja vuelve manana
    agendarPar(q) {
      if (!q || !q.par || !EA.Q[q.par]) return;
      const P = EA.P,
        h = EA.hoy();
      if (!P.items[q.par])
        P.items[q.par] = {
          vistas: 0,
          aciertos: 0,
          nivel: 0,
          prox: EA.sumaDias(h, 1),
          ultimo: null,
          tipo_error: null,
          razon: '',
          fecha: h,
          conf: null
        };
    },
    // Las reservadas (uso 'medicion') solo entran al repaso/falladas/proximos cuando se fallaron en una medicion
    // (it.rep). Acertadas y no vistas siguen reservadas. Una ya fallada de antes (sin bandera) se libera aqui.
    libre(def, it) {
      if (!def.med) return true;
      if (it.rep) return true;
      if (it.ultimo === 'fail') {
        it.rep = true;
        return true;
      }
      return false;
    },
    // El repaso solo trae preguntas tipo examen (en ingles); la practica libre (en espanol) se queda en la leccion
    vencidos() {
      const P = EA.P,
        h = EA.hoy();
      return Object.keys(P.items)
        .filter(id => {
          const it = P.items[id],
            def = EA.item(id);
          return def && def.tipo === 'q' && !def.fuera && SRS.libre(def, it) && it.prox && SRS.toca(id, it) <= h;
        })
        .sort((a, b) => SRS.toca(a, P.items[a]).localeCompare(SRS.toca(b, P.items[b])))
        .map(id => EA.item(id));
    },
    fallados() {
      const P = EA.P;
      return Object.keys(P.items)
        .filter(id => {
          const d = EA.item(id);
          return d && d.tipo === 'q' && !d.fuera && P.items[id].ultimo === 'fail' && SRS.libre(d, P.items[id]);
        })
        .sort((a, b) => P.items[b].fecha.localeCompare(P.items[a].fecha))
        .map(id => EA.item(id));
    },
    proximos(dias) {
      // cuantos vencen en cada uno de los proximos dias
      const P = EA.P,
        h = EA.hoy(),
        r = {};
      Object.keys(P.items).forEach(id => {
        const d = EA.item(id);
        if (!d || d.tipo !== 'q' || d.fuera || !SRS.libre(d, P.items[id])) return;
        const dd = EA.diasEntre(h, SRS.toca(id, P.items[id]));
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
      EA.barajar(arr).forEach(x => {
        (grupos[key(x)] = grupos[key(x)] || []).push(x);
      });
      const out = [];
      let total = arr.length;
      while (total > 0) {
        const n = out.length;
        const prohibido = n >= 2 && key(out[n - 1]) === key(out[n - 2]) ? key(out[n - 1]) : null;
        let cand = Object.keys(grupos).filter(k => grupos[k].length && k !== prohibido);
        if (!cand.length) cand = Object.keys(grupos).filter(k => grupos[k].length); // no queda alternativa
        const max = Math.max.apply(
          null,
          cand.map(k => grupos[k].length)
        );
        const top = cand.filter(k => grupos[k].length >= max - 1);
        const k = top[Math.floor(Math.random() * top.length)];
        out.push(grupos[k].pop());
        total--;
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
  });

  // ---------- colas automaticas: repaso nocturno y semanal (solo examenes en EA.COLAS, hoy SCS) ----------
  // Estado por perfil y examen (P.ex[<ID>]):
  //   reglas   { "<modulo>:<indice>": { noc, sem, dom, fallos, falloSemana } }   (noc/sem/dom = fecha o null)
  //   falladas { "<id pregunta>":     { noc, sem, fallos, falloSemana } }
  //   tanda    { noc|sem: { f: fecha, lista: [token], hechas: [token] } }  tanda del dia en curso (para reanudar sin repetir)
  // noc = en la cola nocturna desde esa fecha; sem = en la semanal desde esa fecha; dom = dominada desde esa fecha.
  // Un token identifica un elemento de una tanda: "q:<id pregunta>", "r:<modulo>:<indice>" (regla), "d:<modulo>:<indice>" (dominada).
  const Cola = (EA.Cola = { NOCHE_MAX: 15, RONDA: 5, SEM_MAX: 30, DOM_N: 10, AVISO: 30, DIAS_FALLO: 7 });
  Cola.activo = id => EA.COLAS.indexOf(id || EA.exId) >= 0;
  Cola.ex = id => {
    const x = EA.P.ex[id || EA.exId];
    if (!x.tanda) x.tanda = {};
    if (!x.falladas) x.falladas = {};
    return x;
  };
  // Marca visible de una regla en el Cheat-sheet: 'dominada' | 'nocturno' | 'ok' (solo espera el domingo) | ''
  Cola.marca = e => (!e ? '' : e.dom ? 'dominada' : e.noc ? 'nocturno' : e.sem ? 'ok' : '');
  // Las reglas de una leccion entran con noc = hoy y sem = hoy (las que ya tienen estado no cambian). Devuelve cuantas entraron.
  Cola.entrarLeccion = (mod, id) => {
    id = id || EA.exId;
    if (!Cola.activo(id)) return 0;
    const L = EA.EX[id].D.lecciones[mod];
    if (!L) return 0;
    const R = Cola.ex(id).reglas,
      h = EA.hoy();
    let n = 0;
    (L.reglas || []).forEach((x, i) => {
      const k = mod + ':' + i;
      if (!R[k]) {
        R[k] = { noc: h, sem: h, dom: null, fallos: 0, falloSemana: null };
        n++;
      }
    });
    return n;
  };
  // Una respuesta mala (fallada, o acertada con "Dudo"/"No se") entra a las dos colas. Si ya estaba en la noche conserva su fecha.
  Cola.fallo = (qid, id) => {
    id = id || EA.exId;
    if (!Cola.activo(id)) return false;
    const C = EA.EX[id],
      def = C.Q[qid] || C.PR[qid];
    if (!def || def.fuera) return false;
    const F = Cola.ex(id).falladas,
      h = EA.hoy();
    const f = F[qid] || (F[qid] = { noc: null, sem: null, fallos: 0, falloSemana: null });
    if (!f.noc) f.noc = h;
    if (!f.sem) f.sem = h;
    f.fallos++;
    f.falloSemana = h;
    return true;
  };
  // Elemento listo para mostrar a partir de su token (null si el dato ya no existe)
  Cola.item = (tok, id) => {
    id = id || EA.exId;
    const C = EA.EX[id],
      x = Cola.ex(id),
      t = tok.charAt(0),
      rest = tok.slice(2);
    if (t === 'q') {
      const def = C.Q[rest] || C.PR[rest];
      return def && !def.fuera ? { t, tok, id: rest, def, mods: def.mods || [], e: x.falladas[rest] || null } : null;
    }
    const j = rest.lastIndexOf(':'),
      mod = rest.slice(0, j),
      i = +rest.slice(j + 1),
      L = C.D.lecciones[mod],
      txt = L && L.reglas && L.reglas[i];
    if (!txt) return null;
    return { t, tok, key: rest, mod, i, txt, preg: (window.DATA_SCS_REGLAS || {})[rest] || '', mods: [mod], e: x.reglas[rest] || null };
  };
  const porFecha = (a, b, campo) => String(a.e[campo]).localeCompare(String(b.e[campo])) || a.tok.localeCompare(b.tok);
  // Todo lo que esta en una cola, ya en orden de prioridad. k = 'noc' | 'sem' | 'dom' (dominadas, sin orden)
  //  noc: la mas antigua primero. sem: primero lo que fallo en los ultimos 7 dias, despues por antiguedad.
  // Devuelve { preg: [items de preguntas], reglas: [items de reglas] }
  Cola.elegibles = (k, id) => {
    id = id || EA.exId;
    const x = Cola.ex(id),
      h = EA.hoy();
    const arma = (obj, pref) =>
      Object.keys(obj)
        .filter(key => obj[key][k])
        .map(key => Cola.item(pref + ':' + key, id))
        .filter(Boolean);
    const reciente = it => (it.e.falloSemana && EA.diasEntre(it.e.falloSemana, h) < Cola.DIAS_FALLO ? 0 : 1);
    const orden = (a, b) => (k === 'sem' ? reciente(a) - reciente(b) || porFecha(a, b, 'sem') : porFecha(a, b, k));
    const preg = k === 'dom' ? [] : arma(x.falladas, 'q').sort(orden);
    const reglas = arma(x.reglas, k === 'dom' ? 'd' : 'r');
    if (k !== 'dom') reglas.sort(orden);
    return { preg, reglas };
  };
  const sinElementos = (lista, excl) => lista.filter(it => !excl || excl.indexOf(it.tok) < 0);
  // Cuantos hay en cada cola, completos (sin tope): { p: preguntas, r: reglas }
  Cola.cuenta = (k, id) => {
    const e = Cola.elegibles(k, id);
    return { p: e.preg.length, r: e.reglas.length };
  };
  // Intercala cada bloque por separado (no mas de 2 seguidas del mismo modulo) y los une: preguntas, luego reglas (nunca una regla antes que una pregunta)
  const unir = (...bloques) => [].concat(...bloques.map(b => EA.SRS.intercalar(b))).map(it => it.tok);
  // Nueva tanda de la noche: hasta `cupo` (15; en "una ronda mas", 5): primero las preguntas, despues las reglas hasta completar. excl = tokens ya hechos hoy.
  Cola.armarNoche = (id, cupo, excl) => {
    const e = Cola.elegibles('noc', id),
      pg = sinElementos(e.preg, excl),
      rg = sinElementos(e.reglas, excl);
    const ps = pg.slice(0, cupo),
      rs = rg.slice(0, cupo - ps.length);
    return { tokens: unir(ps, rs), disponibles: pg.length + rg.length };
  };
  // Nueva tanda del domingo: hasta 30 (preguntas con sem, luego reglas con sem) y despues 10 reglas dominadas al azar
  Cola.armarSem = (id, excl) => {
    const e = Cola.elegibles('sem', id),
      pg = sinElementos(e.preg, excl),
      rg = sinElementos(e.reglas, excl);
    const ps = pg.slice(0, Cola.SEM_MAX),
      rs = rg.slice(0, Cola.SEM_MAX - ps.length);
    const dm = EA.barajar(sinElementos(Cola.elegibles('dom', id).reglas, excl)).slice(0, Cola.DOM_N);
    return { tokens: unir(ps, rs, dm), disponibles: pg.length + rg.length };
  };
  // Tanda de hoy (la que ya se empezo) o null
  Cola.tanda = (k, id) => {
    const t = Cola.ex(id).tanda[k];
    return t && t.f === EA.hoy() ? t : null;
  };
  // Lo que toca hacer ahora en la cola k: { tokens, p, r, d, enCurso, total }. Si ya hay una tanda de hoy en curso devuelve lo que le falta;
  // si no, la tanda que se armaria (sin guardarla). tokens ya es la lista en el orden en que se mostrara.
  Cola.plan = (k, id) => {
    id = id || EA.exId;
    const t = Cola.tanda(k, id);
    let tokens,
      enCurso = false;
    if (t && t.lista.length) {
      tokens = t.lista.filter(x => t.hechas.indexOf(x) < 0 && Cola.item(x, id));
      enCurso = true;
    } else tokens = (k === 'noc' ? Cola.armarNoche(id, Cola.NOCHE_MAX) : Cola.armarSem(id)).tokens;
    const n = c => tokens.filter(x => x.charAt(0) === c).length,
      tot = Cola.cuenta(k, id);
    return { tokens, p: n('q'), r: n('r'), d: n('d'), enCurso, total: tot.p + tot.r };
  };
  // Guarda una tanda nueva (o agrega una ronda a la de hoy) y devuelve la tanda
  Cola.abrirTanda = (k, id, tokens, agregar) => {
    const x = Cola.ex(id);
    let t = Cola.tanda(k, id);
    if (!t) t = x.tanda[k] = { f: EA.hoy(), lista: [], hechas: [] };
    t.lista = agregar ? t.lista.concat(tokens) : tokens.slice();
    if (!agregar) t.hechas = [];
    EA.guardar();
    return t;
  };
  // Resultado de un elemento en la noche (k = 'noc') o el domingo (k = 'sem'). ok = lo sabia.
  // Noche: OK -> sale de la noche (sigue en la semanal); mal -> se queda con su fecha, fallos + 1.
  // Semana: pregunta OK -> sale de las dos colas; regla OK -> sale de las dos y queda dominada; mal -> vuelve a la noche, sigue en la semanal.
  // Dominada sorteada: OK no cambia; mal -> deja de estar dominada y vuelve a las dos colas.
  // Una pregunta con ❌ se registra ademas como fallo en el Repaso de hoy (ya sin pasar por la cola otra vez: sinCola).
  Cola.resolver = (k, it, ok, id) => {
    id = id || EA.exId;
    const e = it.e,
      h = EA.hoy();
    if (!e) return;
    if (it.t === 'd') {
      if (!ok) {
        e.dom = null;
        e.noc = h;
        e.sem = h;
      }
    } else if (ok) {
      if (k === 'noc') e.noc = null;
      else {
        e.sem = null;
        e.noc = null;
        if (it.t === 'r') e.dom = h;
      }
    } else {
      if (k === 'sem') e.noc = e.noc || h;
      e.fallos++;
      e.falloSemana = h;
      if (it.t === 'q') EA.SRS.reg(it.id, false, { sinCola: true });
    }
    const t = Cola.tanda(k, id);
    if (t && t.hechas.indexOf(it.tok) < 0) t.hechas.push(it.tok);
    EA.guardar();
  };

  // ---------- estado de modulos ----------
  EA.msDe = id => {
    const P = EA.P;
    return (
      P.mods[id] ||
      (P.mods[id] = {
        estado: 'nuevo',
        mejor: 0,
        intentos: 0,
        leidas: {},
        calHecho: false,
        pos: 0,
        max: 0,
        leccionOk: false,
        dominado: null
      })
    );
  };
  // 'prep' (sin leccion) | 'bloq' | 'disp' | 'curso' | 'dom'
  EA.estados = () => {
    const P = EA.P,
      res = {};
    let abierto = false; // ya se dio el primer modulo no dominado
    EA.D.modulos.forEach(m => {
      if (!m.tiene_leccion) {
        res[m.id] = 'prep';
        return;
      }
      const ms = P.mods[m.id];
      if (ms && ms.estado === 'dominado') {
        res[m.id] = 'dom';
        return;
      }
      const tocado = !!(ms && (ms.calHecho || ms.intentos || Object.keys(ms.leidas || {}).length));
      if (!abierto) {
        abierto = true;
        res[m.id] = tocado ? 'curso' : 'disp';
      } else res[m.id] = 'bloq';
    });
    return res;
  };
  EA.dominados = () => {
    const P = EA.P;
    return EA.disponibles.filter(m => P.mods[m.id] && P.mods[m.id].estado === 'dominado').length;
  };
  EA.umbralSim = () => Math.ceil(EA.disponibles.length * 0.7);
  EA.simDesbloqueado = () => EA.disponibles.length > 0 && EA.dominados() >= EA.umbralSim();
  EA.avance = () => {
    // % de modulos dominados sobre el total del examen actual (CLF 29, SAA 28)
    const total = EA.D.modulos.length;
    return { dom: EA.dominados(), disp: EA.disponibles.length, total, pct: EA.pct(EA.dominados(), total) };
  };
  // Siguiente modulo (con leccion) despues de id, en el orden del examen
  EA.siguienteConLeccion = id => {
    const ms = EA.D.modulos,
      i = ms.findIndex(m => m.id === id);
    for (let j = i + 1; j < ms.length; j++) if (ms[j].tiene_leccion) return ms[j];
    return null;
  };

  // ---------- mapa con niebla ----------
  // Visibles: todo lo conquistado + el modulo actual (primero sin dominar) + NIEBLA_EXTRA mas. Lo demas es niebla:
  // no se muestra nombre, numero ni cuantos quedan. 'prep' (sin leccion) no cuenta para la ventana.
  EA.NIEBLA_EXTRA = 2;
  EA.niebla = est => {
    est = est || EA.estados();
    const ms = EA.D.modulos;
    let pend = 0,
      limite = ms.length - 1;
    for (let i = 0; i < ms.length; i++) {
      if (est[ms[i].id] === 'dom' || est[ms[i].id] === 'prep') continue;
      pend++;
      if (pend === 1 + EA.NIEBLA_EXTRA) {
        limite = i;
        break;
      }
    }
    const visibles = ms.filter((m, i) => est[m.id] === 'dom' || i <= limite);
    return { visibles, ids: visibles.map(m => m.id), niebla: ms.length - visibles.length };
  };
  // Contador en positivo: temas conquistados (modulos dominados, tambien los saltados con examen directo) y preguntas respondidas
  EA.logros = () => ({ temas: EA.dominados(), resp: EA.P.total.resp });
  // Zonas = dominios del examen. Una zona esta completa cuando todos los modulos con leccion que la tocan estan dominados.
  EA.zonasCompletas = () => {
    const P = EA.P,
      ids = [];
    (EA.D.examen.dominios || []).forEach(d => {
      const ms = EA.disponibles.filter(m => ((EA.D.lecciones[m.id] || {}).dominios || []).includes(d.id));
      if (ms.length && ms.every(m => P.mods[m.id] && P.mods[m.id].estado === 'dominado')) ids.push(d.id);
    });
    return ids;
  };
  // Marca las zonas completas que aun no tienen marca. Devuelve las que hay que celebrar: las que NO estaban completas
  // antes de este modulo (las que ya lo estaban, de un perfil viejo, se marcan en silencio).
  EA.zonasNuevas = antes => {
    const Z = EA.P.zonas,
      hoy = EA.hoy(),
      cel = [];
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
    const P = EA.P,
      r = {};
    Object.keys(P.items).forEach(id => {
      const d = EA.item(id),
        it = P.items[id];
      if (!d || d.fuera || !it.vistas) return;
      (d.mods || []).forEach(m => {
        const s = r[m] || (r[m] = { ok: 0, vistos: 0 });
        s.vistos++;
        if (it.ultimo === 'ok') s.ok++;
      });
    });
    return r;
  };
  EA.statsDominios = () => {
    const P = EA.P,
      r = {};
    Object.keys(EA.dom).forEach(d => {
      r[d] = { ok: 0, vistos: 0 };
    });
    Object.keys(P.items).forEach(id => {
      const d = EA.Q[id],
        it = P.items[id];
      if (!d || d.fuera || !it.vistas || !r[d.dominio]) return;
      r[d.dominio].vistos++;
      if (it.ultimo === 'ok') r[d.dominio].ok++;
    });
    return r;
  };
  // Nota ponderada por peso de dominio (solo dominios con datos)
  EA.ponderado = porDom => {
    let num = 0,
      den = 0;
    Object.keys(porDom).forEach(d => {
      const s = porDom[d];
      if (!s.vistos && !s.total) return;
      const tot = s.vistos || s.total,
        ok = s.ok;
      const peso = EA.dom[d] ? EA.dom[d].peso : 0;
      num += peso * (ok / tot);
      den += peso;
    });
    return den ? Math.round((num / den) * 100) : null;
  };
})();
