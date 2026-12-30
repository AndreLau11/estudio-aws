/* EstudioAWS - core: utilidades, guardado, sonido, efectos, perfil, XP, racha, meta, insignias, indices de datos */
(function () {
  'use strict';
  const EA = (window.EA = { P: null, combo: 0, timers: [], ui: {} });

  // ---------- utilidades ----------
  const esc = s =>
    String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  EA.esc = esc;
  // Texto a HTML. Lo que va entre ``` (codigo o salida de terminal) sale en un recuadro con sus columnas; fuera de el,
  // los saltos de linea son <br> y la sangria se conserva
  const parrafos = s => s.replace(/(\n)( +)/g, (_, n, e) => n + '\u00a0'.repeat(e.length)).replace(/\n/g, '<br>');
  EA.t = s =>
    esc(s)
      .replace(/\r\n/g, '\n')
      .split(/\n*```\n?/)
      .map((x, i) => (i % 2 ? '<pre class="cod" tabindex="0">' + x.replace(/\n$/, '') + '</pre>' : parrafos(i ? x.replace(/^\n+/, '') : x)))
      .join('');
  // Para listas, buscador y voz: el mismo texto sin las marcas de codigo
  EA.sinCod = s => String(s || '').replace(/```\n?/g, '');
  // Nombre del examen sin la marca de quien lo da
  EA.sinMarca = n => n.replace(/^(AWS Certified |HashiCorp Certified: |Ruta práctica: )/, '');
  // Ruta práctica (Linux y redes…): se aprende para el trabajo, no hay examen oficial
  EA.esRuta = id => /^Ruta/.test((id ? EA.EX[id].D : EA.D).examen.nombre);
  EA.$ = (sel, root) => (root || document).querySelector(sel);
  EA.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  EA.main = () => document.getElementById('app');
  const pad = n => String(n).padStart(2, '0');
  EA.hoy = () => {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  };
  EA.diasEntre = (a, b) => {
    const [ya, ma, da] = a.split('-').map(Number),
      [yb, mb, db] = b.split('-').map(Number);
    return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 864e5);
  };
  EA.sumaDias = (f, n) => {
    const [y, m, d] = f.split('-').map(Number);
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate());
  };
  // Dia de la semana (0 = domingo) y lunes de la semana de una fecha AAAA-MM-DD (solo aritmetica de fechas, sin hora)
  EA.diaSemana = f => {
    const [y, m, d] = f.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  };
  EA.lunesDe = f => EA.sumaDias(f, -((EA.diaSemana(f) + 6) % 7));
  EA.ahora = () => new Date();
  EA.barajar = a => {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };
  EA.pct = (a, b) => (b ? Math.round((a * 100) / b) : 0);
  EA.mmss = s => {
    s = Math.max(0, Math.round(s));
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  };
  EA.limpiar = () => {
    EA.timers.forEach(clearInterval);
    EA.timers = [];
    EA.bloqueo = null;
  };

  // ---------- guardado (localStorage con respaldo en memoria) ----------
  const Store = (EA.Store = {
    ok: true,
    mem: {},
    probar() {
      try {
        const k = 'estudioaws:test';
        localStorage.setItem(k, '1');
        localStorage.removeItem(k);
        this.ok = true;
      } catch (e) {
        this.ok = false;
      }
      return this.ok;
    },
    get(k) {
      try {
        if (this.ok) {
          const v = localStorage.getItem(k);
          if (v != null) return JSON.parse(v);
        }
      } catch (e) {
        /* cae a memoria */
      }
      try {
        return k in this.mem ? JSON.parse(this.mem[k]) : null;
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      const s = JSON.stringify(v);
      this.mem[k] = s;
      if (this.ok) {
        try {
          localStorage.setItem(k, s);
          return true;
        } catch (e) {
          this.ok = false;
          EA.avisoStorage();
          return false;
        }
      }
      return false;
    },
    remove(k) {
      delete this.mem[k];
      try {
        if (this.ok) localStorage.removeItem(k);
      } catch (e) {
        /* nada */
      }
    },
    keys(prefix) {
      const s = new Set(Object.keys(this.mem).filter(k => k.startsWith(prefix)));
      try {
        if (this.ok)
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith(prefix)) s.add(k);
          }
      } catch (e) {
        /* nada */
      }
      return Array.from(s);
    }
  });
  EA.avisoStorage = () => {
    const el = document.getElementById('aviso-storage');
    if (!el) return;
    el.innerHTML = Store.ok
      ? ''
      : '<div class="aviso">⚠️ Este navegador no deja guardar el avance. Puedes estudiar, pero se pierde al cerrar. Usa «Exportar avance» (🙂 → Perfil y datos) antes de salir.</div>';
  };

  // ---------- ajustes globales (sonido, tema) ----------
  EA.aj = { mute: false, tema: 'auto', lengua: 'es' }; // lengua: idioma de la app ('es' | 'en', ver js/ingles.js)
  EA.cargarAjustes = () => {
    const a = Store.get('estudioaws:ajustes');
    if (a && typeof a === 'object') EA.aj = Object.assign(EA.aj, a);
    EA.aplicarTema();
  };
  EA.guardarAjustes = () => Store.set('estudioaws:ajustes', EA.aj);
  EA.aplicarTema = () => {
    const r = document.documentElement;
    if (EA.aj.tema === 'auto') r.removeAttribute('data-theme');
    else r.setAttribute('data-theme', EA.aj.tema);
  };

  // ---------- sonido (WebAudio, sin archivos) ----------
  const VOL = (EA.VOL = 4); // volumen general (1 = original). Hector lo pidio asi (muestra.html)
  let AC;
  function tone(f, t, d, type = 'sine', v = 0.15) {
    if (EA.aj.mute) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator(),
        g = AC.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(Math.min(v * VOL, 1), AC.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t + d);
      o.connect(g).connect(AC.destination);
      o.start(AC.currentTime + t);
      o.stop(AC.currentTime + t + d + 0.05);
    } catch (e) {
      /* sin audio */
    }
  }
  const SND = (EA.SND = {
    tap: () => tone(660, 0, 0.05, 'triangle', 0.06),
    ok: () => {
      tone(660, 0, 0.12);
      tone(990, 0.09, 0.2);
    },
    bad: () => {
      tone(220, 0, 0.18, 'sawtooth', 0.07);
      tone(180, 0.12, 0.25, 'sawtooth', 0.06);
    },
    combo: n => {
      [0, 1, 2].forEach(i => tone(660 * Math.pow(1.26, i) * (1 + n * 0.05), i * 0.07, 0.12, 'square', 0.06));
    },
    lvl: () => {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.25, 'triangle', 0.12));
    },
    chest: () => {
      [1200, 1500, 1800, 2400].forEach((f, i) => tone(f, i * 0.06, 0.15, 'sine', 0.08));
    }
  });

  // ---------- efectos ----------
  let parts = [];
  function fx() {
    const cv = document.getElementById('fx');
    if (!cv) return;
    const cx = cv.getContext('2d');
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.l--;
      cx.fillStyle = p.c;
      cx.fillRect(p.x, p.y, 6, 10);
    });
    parts = parts.filter(p => p.l > 0);
    if (parts.length) requestAnimationFrame(fx);
    else cx.clearRect(0, 0, cv.width, cv.height);
  }
  EA.confetti = (n = 120) => {
    const cv = document.getElementById('fx');
    if (!cv) return;
    cv.width = innerWidth;
    cv.height = innerHeight;
    const vacio = parts.length === 0;
    for (let i = 0; i < n; i++)
      parts.push({
        x: innerWidth / 2,
        y: innerHeight / 3,
        vx: (Math.random() - 0.5) * 12,
        vy: Math.random() * -10 - 3,
        c: `hsl(${Math.random() * 360},80%,60%)`,
        l: 90
      });
    if (vacio) requestAnimationFrame(fx);
  };
  // Lleva la pantalla al INICIO de lo que acaba de aparecer (nunca al boton del final). pos 'nearest': solo si no se ve.
  EA.enfocar = (el, pos) => {
    if (!el || !el.scrollIntoView) return;
    const quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.style.scrollMargin = '12px';
    el.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: pos || 'start' });
  };
  EA.toast = t => {
    const d = document.createElement('div');
    d.className = 'toast';
    d.textContent = t;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2700);
  };
  // Confirmacion dentro de la pagina (confirm() del navegador esta bloqueado en algunos visores, p. ej. el artifact de claude.ai)
  EA.confirmar = texto =>
    new Promise(res => {
      const bg = document.createElement('div');
      bg.className = 'modal-bg';
      const m = document.createElement('div');
      m.className = 'modal';
      m.setAttribute('role', 'dialog');
      const p = document.createElement('p');
      p.textContent = texto;
      const row = document.createElement('div');
      row.className = 'row';
      const si = document.createElement('button');
      si.className = 'btn';
      si.textContent = 'Sí';
      const no = document.createElement('button');
      no.className = 'btn ghost';
      no.textContent = 'Cancelar';
      const fin = v => {
        document.removeEventListener('keydown', tecla);
        bg.remove();
        res(v);
      };
      const tecla = e => {
        if (e.key === 'Escape') fin(false);
      };
      si.onclick = () => fin(true);
      no.onclick = () => fin(false);
      bg.onclick = e => {
        if (e.target === bg) fin(false);
      };
      document.addEventListener('keydown', tecla);
      row.append(si, no);
      m.append(p, row);
      bg.append(m);
      document.body.append(bg);
      si.focus();
    });
  EA.floatXP = (n, el) => {
    const d = document.createElement('div');
    d.className = 'xpfloat';
    d.textContent = '+' + n + ' XP';
    let x = innerWidth / 2 - 30,
      y = innerHeight / 2;
    if (el && el.getBoundingClientRect) {
      const r = el.getBoundingClientRect();
      x = r.left + r.width / 2 - 30;
      y = r.top;
    }
    d.style.left = Math.max(4, x) + 'px';
    d.style.top = y + 'px';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 1300);
  };

  // ---------- datos: indices ----------
  EA.normQ = (q, origen, modsDef) => ({
    id: q.id,
    tipo: 'q',
    origen,
    mods: q.modulos || modsDef || [],
    dominio: q.dominio,
    n: q.seleccion || (q.correctas ? q.correctas.length : 1),
    enun: q.enunciado || q.pregunta || '',
    op: q.opciones,
    enes: q.enunciado_es || '',
    opes: q.opciones_es || null,
    cor: q.correctas,
    pal: q.palabra_decisiva || '',
    exp: q.explicacion || '',
    dis: q.distractores || {},
    regla: q.regla || '',
    det: q.explicacion_detalle || '',
    disd: q.distractores_detalle || null,
    upd: q.estado === 'actualizada' ? q.nota_actualizacion || 'Actualizada' : '',
    par: q.par_con || '',
    fuera: !!q.fuera_alcance,
    med: q.uso === 'medicion',
    fuente: q.fuente || (q.referencias && q.referencias[0]) || ''
  });
  // Un indice por examen (window.DATA_<ID>, generado por tools/build.mjs). El examen "actual" (EA.exId) apunta
  // EA.D, EA.Q, EA.todasQ, etc. al indice de ese examen: asi lecciones, repaso y simulacros no necesitan saber de cuantos hay.
  // Los ids de preguntas solo son unicos dentro de un examen; el avance (EA.P.mods, items, sim...) tambien va por examen.
  function indexar(D) {
    const c = { D, modById: {}, dom: {}, Q: {}, PR: {}, todasQ: [], medQ: [] };
    D.modulos.forEach(m => {
      c.modById[m.id] = m;
    });
    D.examen.dominios.forEach(d => {
      c.dom[d.id] = d;
    });
    // todasQ = lo que usan lecciones, repaso y simulacros de practica. Las preguntas reservadas para la
    // medicion en frio (uso 'medicion') viven aparte en medQ: estan en Q (para poder mostrarlas y
    // revisarlas) pero NUNCA en todasQ.
    D.banco.forEach(q => {
      if (q.uso === 'medicion') return; // defensa: el build ya las separa en D.medicion
      const n = EA.normQ(q, 'banco');
      c.Q[n.id] = n;
      c.todasQ.push(n);
    });
    (D.medicion || []).forEach(q => {
      const n = EA.normQ(q, 'medicion');
      n.med = true;
      c.Q[n.id] = n;
      c.medQ.push(n);
    });
    Object.keys(D.lecciones).forEach(id => {
      const L = D.lecciones[id];
      L.mini_examen.forEach(q => {
        const n = EA.normQ(q, 'leccion', [L.modulo]);
        c.Q[n.id] = n;
        c.todasQ.push(n);
      });
      L.practica.forEach(p => {
        c.PR[p.id] = {
          id: p.id,
          tipo: 'p',
          origen: 'leccion',
          mods: [L.modulo],
          preg: p.pregunta_libre,
          resp: p.respuesta,
          nucleo: p.nucleo || '',
          despues: p.despues_de
        };
      });
    });
    c.disponibles = D.modulos.filter(m => m.tiene_leccion);
    return c;
  }
  // Carga por examen: al abrir solo esta data/indice.js (window.DATA_INDICE, lo genera tools/build.mjs). EA.EX[id] siempre existe;
  // mientras no se cargue data/<id>.js es la version ligera (ligero: true): los mismos ids, modulos, dominios, marcas fuera/medicion
  // y cuantas reglas, tarjetas y practicas tiene cada leccion, pero SIN textos. Sirve para contar y para sanear el avance; ninguna
  // pantalla pinta contenido de un examen ligero (ver EA.conDatos en js/main.js).
  // Con el indice se arma un DATA_<id> sin textos que pasa por el MISMO indexar() que el completo.
  function datosLigeros(examen, I) {
    const D = { examen, modulos: I.modulos, lecciones: {}, banco: [], medicion: [], fallosTH: I.th };
    Object.keys(I.lec).forEach(m => {
      const [dominios, nReglas, nTarjetas, practica] = I.lec[m];
      D.lecciones[m] = {
        modulo: m,
        dominios,
        reglas: Array(nReglas).fill('…'),
        tarjetas: Array.from({ length: nTarjetas }, (_, i) => ({ id: 't' + i })),
        practica: practica.map(([i, id]) => ({ id, despues_de: 't' + i })),
        pares: [],
        mini_examen: []
      };
    });
    I.q.forEach(([g, dominio, modulos, fuera, ids]) => {
      const destino = g === '' ? D.banco : g === '*' ? D.medicion : D.lecciones[g].mini_examen;
      ids.forEach(id => destino.push({ id, dominio, modulos: modulos || undefined, fuera_alcance: !!fuera }));
    });
    return D;
  }
  EA.cargarDatos = () => {
    const DE = window.DATA_EXAMENES,
      IDX = (window.DATA_INDICE && window.DATA_INDICE.ex) || {};
    const ids = DE && DE.activos && DE.activos.length ? DE.activos : ['CLF'];
    EA.EX = {};
    EA.ids = [];
    ids.forEach(id => {
      const D = window['DATA_' + id],
        I = IDX[id],
        examen = I && DE.examenes.find(e => e.id === id);
      if (D && D.modulos && D.examen) EA.EX[id] = indexar(D);
      else if (examen) EA.EX[id] = Object.assign(indexar(datosLigeros(examen, I)), { ligero: true, extra: I.extra || [] });
      else return;
      EA.ids.push(id);
    });
    if (!EA.ids.length) throw new Error('Faltan los datos: corre "node tools/build.mjs" para generar app/data/');
    EA.setExamen(EA.ids[0]);
  };
  // <script src="data/..."> una sola vez por archivo (funciona con file:// y en el artifact: sin fetch ni eval). Si falla, se puede repetir.
  const scripts = {};
  EA.CARGA_MS = 60000;
  EA.cargarScript = cargarScript;
  function cargarScript(archivo) {
    return (
      scripts[archivo] ||
      (scripts[archivo] = new Promise((res, rej) => {
        const s = document.createElement('script');
        const fin = ok => {
          clearTimeout(reloj);
          s.onload = s.onerror = null;
          if (ok) return res();
          delete scripts[archivo];
          s.remove();
          rej(new Error('No se pudo cargar data/' + archivo));
        };
        const reloj = setTimeout(() => fin(false), EA.CARGA_MS);
        s.onload = () => fin(true);
        s.onerror = () => fin(false);
        s.src = 'data/' + archivo;
        document.head.appendChild(s);
      }))
    );
  }
  // Promesa del examen completo: carga data/<id>.js (y sus extras), reemplaza la version ligera y, si es el actual, vuelve a enlazarlo.
  const cargas = {};
  EA.cargarExamen = id => {
    const c = EA.EX && EA.EX[id];
    if (!c) return Promise.reject(new Error('No existe el examen ' + id));
    if (!c.ligero) return Promise.resolve(c);
    if (cargas[id]) return cargas[id];
    const archivos = EA.Ingles.archivos([id.toLowerCase() + '.js'].concat(c.extra));
    return (cargas[id] = Promise.all(archivos.map(cargarScript))
      .then(() => {
        const D = window['DATA_' + id];
        if (!D || !D.modulos || !D.examen) {
          archivos.forEach(a => delete scripts[a]);
          throw new Error('Datos incompletos de ' + id);
        }
        EA.EX[id] = indexar(EA.Ingles.examen(id, D));
        if (EA.exId === id) EA.setExamen(id);
        return EA.EX[id];
      })
      .catch(e => {
        delete cargas[id];
        throw e;
      }));
  };
  // Al cambiar de idioma: suelta lo cargado para que cada examen se vuelva a pedir en el idioma nuevo (el avance no se toca)
  EA.olvidarDatos = () => {
    Object.keys(cargas).forEach(k => delete cargas[k]);
    Object.keys(scripts).forEach(k => {
      if (k !== 'en/base.js') delete scripts[k];
    });
    EA.ids.forEach(id => delete window['DATA_' + id]);
  };
  EA.cargarTodo = () => Promise.all(EA.ids.map(EA.cargarExamen));
  EA.setExamen = id => {
    const c = EA.EX && EA.EX[id];
    if (!c) return false;
    EA.exId = id;
    EA.D = c.D;
    EA.modById = c.modById;
    EA.dom = c.dom;
    EA.Q = c.Q;
    EA.PR = c.PR;
    EA.todasQ = c.todasQ;
    EA.medQ = c.medQ;
    EA.disponibles = c.disponibles;
    return true;
  };
  // Ejecuta fn con otro examen como actual y vuelve al anterior (para contar cosas de un examen desde la pantalla de inicio)
  EA.conExamen = (id, fn) => {
    const prev = EA.exId;
    if (!EA.setExamen(id)) return undefined;
    try {
      return fn();
    } finally {
      EA.setExamen(prev);
    }
  };
  EA.item = id => EA.Q[id] || EA.PR[id] || null;
  // Nombre (imagen) de un modulo; si el examen actual no lo tiene (p. ej. una pregunta SAA etiquetada con un modulo solo de CLF), se busca en el otro examen
  EA.modNombre = id => {
    if (EA.modById[id]) return EA.modById[id].imagen;
    for (const k of EA.ids) {
      const m = EA.EX[k].modById[id];
      if (m) return m.imagen;
    }
    return id;
  };

  // ---------- perfiles ----------
  const KP = 'estudioaws:perfil:';
  const RANGOS = (EA.RANGOS = ['Turista', 'Inquilino', 'Vecino', 'Comerciante', 'Constructor', 'Arquitecto', 'Concejal', 'Alcalde']);
  EA.nivel = x => Math.floor(Math.sqrt(x / 40)) + 1;
  EA.xpPara = l => 40 * (l - 1) * (l - 1);
  EA.rango = l => RANGOS[Math.min(l - 1, RANGOS.length - 1)];

  // Perfil v2: lo global (nombre, XP, racha, meta, insignias...) va en la raiz; el avance de cada examen va en P.ex[<ID>]
  // (mods, items, sim, simHist, reglas, errores, total). Un perfil v1 (un solo examen, CLF) se migra solo en completar().
  // Para no tocar el resto del codigo, P.mods / P.items / P.sim / P.simHist / P.reglas / P.errores / P.total son accesores
  // (no enumerables, no se guardan) que apuntan al avance del examen actual (EA.exId): ver ligarExamen().
  const KEX = ['mods', 'items', 'sim', 'simHist', 'reglas', 'errores', 'total', 'zonas', 'falladas'];
  const KB = 'estudioaws:respaldo-v1:'; // copia del perfil tal como estaba antes de pasarlo al formato por examen
  // Examenes con repaso nocturno y semanal automaticos (colas): por ahora solo SCS. Ahi P.reglas y P.falladas llevan el estado
  // { noc, sem, dom, fallos, falloSemana } de cada regla y { noc, sem, fallos, falloSemana } de cada pregunta fallada (ver EA.Cola en srs.js).
  // En los demas examenes P.reglas sigue siendo la marca manual ('nocturno' | 'ok' | 'dominada').
  EA.COLAS = ['SCS'];
  function plantillaEx() {
    return {
      mods: {},
      items: {},
      sim: {},
      simHist: [],
      reglas: {},
      errores: { lectura: 0, concepto: 0, par: 0 },
      total: { resp: 0, ok: 0 },
      zonas: {},
      falladas: {},
      tanda: {}
    };
  }
  function plantilla(nombre, emoji) {
    const h = EA.hoy();
    const ex = {};
    (EA.ids && EA.ids.length ? EA.ids : ['CLF']).forEach(id => {
      ex[id] = plantillaEx();
    });
    return {
      v: 2,
      nombre,
      emoji,
      creado: h,
      xp: 0,
      racha: { n: 0, ultimo: null, congelador: 0 },
      meta: { tipo: 'preg', valor: 10 },
      dia: { fecha: h, preg: 0, seg: 0, xp: 0, metaOk: false },
      ex,
      insignias: {},
      ultimaVisita: null,
      relampago: null,
      ultimoExamen: null,
      guia: null,
      rut: {},
      plan: null,
      reportes: [],
      duelos: {},
      semana: null,
      mant: { certs: [], dia: { f: null, n: 0, ok: 0 }, v: {} },
      carrera: null
    };
  }
  const FECHA = /^\d{4}-\d{2}-\d{2}$/;
  const num = v => (Number.isFinite(+v) ? +v : 0);
  const fechaOk = (v, def) => (typeof v === 'string' && FECHA.test(v) ? v : def);
  const objeto = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  // Estado de una regla (con dom) o de una pregunta fallada (sin dom) en las colas
  function estadoCola(v, conDom) {
    v = objeto(v);
    const e = { noc: fechaOk(v.noc, null), sem: fechaOk(v.sem, null) };
    if (conDom) e.dom = fechaOk(v.dom, null);
    e.fallos = Math.max(0, Math.min(9999, Math.floor(num(v.fallos))));
    e.falloSemana = fechaOk(v.falloSemana, null);
    return e;
  }
  const TOKEN = /^[qrd]:[A-Za-z0-9_.:-]{1,80}$/;
  // Sanea el avance de un examen (puede venir de un archivo importado; id = id del examen, para saber si lleva colas)
  function saneaEx(B, h, id) {
    const base = plantillaEx();
    const r = {
      mods: objeto(B.mods),
      items: objeto(B.items),
      sim: objeto(B.sim),
      reglas: objeto(B.reglas),
      simHist: Array.isArray(B.simHist) ? B.simHist : [],
      errores: Object.assign({}, base.errores, objeto(B.errores)),
      total: Object.assign({}, base.total, objeto(B.total))
    };
    // zonas (dominios) ya celebradas: { <idDominio>: 'AAAA-MM-DD' }; un perfil viejo no la trae y queda vacia
    r.zonas = {};
    Object.keys(objeto(B.zonas)).forEach(k => {
      if (/^[A-Za-z0-9_-]{1,16}$/.test(k)) r.zonas[k] = fechaOk(B.zonas[k], h);
    });
    r.th = fechaOk(B.th, null); // fecha en que se agregaron los fallos de Tutorials Dojo al repaso (opcional)
    r.errores = { lectura: num(r.errores.lectura), concepto: num(r.errores.concepto), par: num(r.errores.par) };
    r.total = { resp: num(r.total.resp), ok: num(r.total.ok) };
    Object.keys(r.items).forEach(id => {
      const it = objeto(r.items[id]);
      r.items[id] = {
        vistas: num(it.vistas),
        aciertos: num(it.aciertos),
        nivel: Math.min(4, Math.max(0, num(it.nivel))),
        prox: fechaOk(it.prox, h),
        ultimo: it.ultimo === 'ok' || it.ultimo === 'fail' ? it.ultimo : null,
        tipo_error: ['lectura', 'concepto', 'par'].includes(it.tipo_error) ? it.tipo_error : null,
        razon: String(it.razon || '').slice(0, 600),
        elegida: String(it.elegida || '')
          .replace(/[^A-Za-z,]/g, '')
          .slice(0, 20),
        fecha: fechaOk(it.fecha, h),
        conf: ['seguro', 'dudo', 'no se'].includes(it.conf) ? it.conf : null,
        rep: !!it.rep,
        ...(it.th ? { th: true } : {})
      };
    });
    Object.keys(r.mods).forEach(id => {
      const m = objeto(r.mods[id]);
      r.mods[id] = {
        estado: m.estado === 'dominado' ? 'dominado' : 'nuevo',
        mejor: num(m.mejor),
        intentos: num(m.intentos),
        leidas: objeto(m.leidas),
        calHecho: !!m.calHecho,
        pos: Math.max(0, num(m.pos)),
        max: Math.max(0, Math.min(4, num(m.max))),
        leccionOk: !!m.leccionOk,
        dominado: fechaOk(m.dominado, null),
        paso: ['cal', 'tarj', 'pares', 'mini', 'fin'].includes(m.paso) ? m.paso : undefined
      };
    });
    Object.keys(r.sim).forEach(k => {
      if (k === '_premio') {
        r.sim[k] = objeto(r.sim[k]);
        return;
      }
      const s = objeto(r.sim[k]);
      r.sim[k] = { mejor: num(s.mejor), aprobado: !!s.aprobado, intentos: num(s.intentos), fecha: fechaOk(s.fecha, h) };
    });
    r.simHist = r.simHist.slice(0, 30).map(x => {
      x = objeto(x);
      return {
        fecha: fechaOk(x.fecha, h),
        id: String(x.id || '').slice(0, 30),
        nombre: String(x.nombre || '').slice(0, 80),
        pct: num(x.pct),
        ok: num(x.ok),
        total: num(x.total),
        aprobado: !!x.aprobado,
        seg: num(x.seg)
      };
    });
    r.falladas = {};
    r.tanda = {};
    if (EA.COLAS.includes(id)) {
      // Formato nuevo (objetos). Migracion de las marcas viejas (una sola vez, porque el resultado ya es un objeto):
      // 'nocturno' -> noc y sem = hoy; 'ok' -> sem = hoy; 'dominada' -> dom = hoy.
      const rg = {};
      Object.keys(r.reglas).forEach(k => {
        if (!/^[A-Za-z0-9_-]{1,60}:\d{1,4}$/.test(k)) return;
        const v = r.reglas[k];
        if (v === 'nocturno') rg[k] = estadoCola({ noc: h, sem: h }, true);
        else if (v === 'ok') rg[k] = estadoCola({ sem: h }, true);
        else if (v === 'dominada') rg[k] = estadoCola({ dom: h }, true);
        else if (v && typeof v === 'object') rg[k] = estadoCola(v, true);
      });
      r.reglas = rg;
      const fl = objeto(B.falladas);
      Object.keys(fl).forEach(k => {
        if (/^[A-Za-z0-9_.-]{1,80}$/.test(k)) r.falladas[k] = estadoCola(fl[k], false);
      });
      ['noc', 'sem'].forEach(k => {
        const t = objeto(objeto(B.tanda)[k]),
          lista = x => (Array.isArray(x) ? x.filter(s => typeof s === 'string' && TOKEN.test(s)).slice(0, 150) : []);
        if (typeof t.f === 'string' && FECHA.test(t.f)) r.tanda[k] = { f: t.f, lista: lista(t.lista), hechas: lista(t.hechas) };
      });
      // 'colas' = fecha en que el perfil paso al formato de colas. Si no esta (perfil viejo o archivo exportado antes del cambio),
      // las reglas de los temas ya conquistados que no tenian marca entran al semanal (sem = hoy), y esto no se repite.
      r.colas = fechaOk(B.colas, null);
      if (!r.colas && EA.EX && EA.EX[id]) {
        // sin datos del examen no se marca como migrado: se hara cuando esten
        const lecs = (EA.EX && EA.EX[id] && EA.EX[id].D.lecciones) || {};
        Object.keys(r.mods).forEach(m => {
          if (r.mods[m].estado !== 'dominado' || !lecs[m]) return;
          (lecs[m].reglas || []).forEach((x, i) => {
            if (!r.reglas[m + ':' + i]) r.reglas[m + ':' + i] = estadoCola({ sem: h }, true);
          });
        });
        r.colas = h;
      }
    } else {
      Object.keys(r.reglas).forEach(k => {
        if (!['nocturno', 'ok', 'dominada'].includes(r.reglas[k])) delete r.reglas[k];
      });
    }
    return r;
  }
  function ligarExamen(P) {
    KEX.forEach(k =>
      Object.defineProperty(P, k, {
        configurable: true,
        enumerable: false,
        get() {
          return P.ex[EA.exId][k];
        },
        set(v) {
          P.ex[EA.exId][k] = v;
        }
      })
    );
    return P;
  }
  function completar(P) {
    const base = plantilla(String(P.nombre).slice(0, 24), String(P.emoji || '🙂').slice(0, 8));
    // migracion v1 -> v2: el avance de un solo examen (CLF) pasa a P.ex.CLF
    if (!P.ex || typeof P.ex !== 'object' || Array.isArray(P.ex)) {
      const e = {};
      KEX.forEach(k => {
        if (P[k] !== undefined && P[k] !== null) e[k] = P[k];
      });
      P.ex = { CLF: e };
    }
    KEX.forEach(k => {
      delete P[k];
    });
    for (const k of Object.keys(base)) if (P[k] === undefined || P[k] === null) P[k] = base[k];
    for (const k of ['racha', 'meta', 'dia']) P[k] = Object.assign({}, base[k], objeto(P[k]));
    P.insignias = objeto(P.insignias);
    // sanear numeros y fechas (el avance puede venir de un archivo importado)
    const h = EA.hoy();
    P.v = 2;
    P.nombre = base.nombre;
    P.emoji = base.emoji;
    P.xp = Math.max(0, num(P.xp));
    P.racha = { n: num(P.racha.n), ultimo: fechaOk(P.racha.ultimo, null), congelador: num(P.racha.congelador) ? 1 : 0 };
    P.meta = { tipo: P.meta.tipo === 'min' ? 'min' : 'preg', valor: Math.max(1, num(P.meta.valor) || 10) };
    P.dia = { fecha: fechaOk(P.dia.fecha, h), preg: num(P.dia.preg), seg: num(P.dia.seg), xp: num(P.dia.xp), metaOk: !!P.dia.metaOk };
    P.ultimaVisita = fechaOk(P.ultimaVisita, null);
    P.relampago = fechaOk(P.relampago, null);
    // guia: fecha en que se abrio la guia del metodo (null = aun no); rut: marcas de la rutina (un perfil viejo no las trae)
    P.guia = fechaOk(P.guia, null);
    const r0 = objeto(P.rut);
    P.rut = {};
    ['repaso', 'leccion', 'noche', 'semanal', 'flojos'].forEach(k => {
      P.rut[k] = fechaOk(r0[k], null);
    });
    const ex = {};
    Object.keys(P.ex).forEach(id => {
      if (/^[A-Za-z0-9_-]{1,12}$/.test(id)) ex[id] = saneaEx(objeto(P.ex[id]), h, id);
    });
    Object.keys(base.ex).forEach(id => {
      if (!ex[id]) ex[id] = saneaEx({}, h, id);
    }); // un avance por cada examen cargado
    P.ex = ex;
    // plan con fecha de examen y preguntas reportadas (js/extras.js); un perfil viejo no los trae
    const p0 = objeto(P.plan);
    P.plan =
      typeof p0.ex === 'string' && ex[p0.ex] && fechaOk(p0.fecha, null)
        ? { ex: p0.ex, fecha: p0.fecha, inicio: fechaOk(p0.inicio, h), pend: Math.max(0, num(p0.pend)) }
        : null;
    // ¿Cual es cual? y foto de la semana (js/herramientas.js)
    const du = objeto(P.duelos);
    P.duelos = {};
    Object.keys(du).forEach(k => {
      const v = objeto(du[k]);
      if (/^[A-Z]{2,6}:[a-z0-9-]{1,30}$/.test(k))
        P.duelos[k] = { mejor: Math.max(0, Math.min(100, num(v.mejor))), fecha: fechaOk(v.fecha, h) };
    });
    P.carrera = /^[a-z]{2,20}$/.test(P.carrera) ? P.carrera : null; // carrera elegida (js/carreras.js)
    // mantenimiento de certificaciones ganadas (js/mantener.js)
    const m0 = objeto(P.mant),
      d0 = objeto(m0.dia);
    P.mant = {
      certs: [...new Set(Array.isArray(m0.certs) ? m0.certs : [])].filter(id => typeof id === 'string' && ex[id]),
      dia: { f: fechaOk(d0.f, null), n: Math.max(0, num(d0.n)), ok: Math.max(0, num(d0.ok)) },
      v: {}
    };
    Object.keys(objeto(m0.v)).forEach(k => {
      if (/^[A-Za-z0-9_.-]{1,80}$/.test(k) && /^\d{4}-\d{2}-\d{2}\|[0-4]$/.test(m0.v[k])) P.mant.v[k] = m0.v[k];
    });
    const w0 = objeto(P.semana);
    P.semana = null;
    if (fechaOk(w0.lunes, null)) {
      P.semana = { lunes: w0.lunes, desde: fechaOk(w0.desde, h), ex: {} };
      Object.keys(objeto(w0.ex)).forEach(k => {
        if (!/^[A-Za-z0-9_-]{1,12}$/.test(k)) return;
        const f = objeto(w0.ex[k]),
          e = objeto(f.err),
          dom = {};
        Object.keys(objeto(f.dom)).forEach(d => {
          if (/^[A-Za-z0-9_-]{1,16}$/.test(d) && Array.isArray(f.dom[d])) dom[d] = [num(f.dom[d][0]), num(f.dom[d][1])];
        });
        P.semana.ex[k] = {
          resp: num(f.resp),
          ok: num(f.ok),
          temas: num(f.temas),
          err: { lectura: num(e.lectura), concepto: num(e.concepto), par: num(e.par) },
          dom
        };
      });
    }
    P.reportes = (Array.isArray(P.reportes) ? P.reportes : [])
      .slice(0, 200)
      .map(objeto)
      .filter(r => /^[A-Za-z0-9_-]{1,12}$/.test(r.ex) && /^[A-Za-z0-9_.-]{1,80}$/.test(r.id) && ['mal', 'dificil', 'otro'].includes(r.tipo))
      .map(r => ({ ex: r.ex, id: r.id, tipo: r.tipo, nota: String(r.nota || '').slice(0, 300), fecha: fechaOk(r.fecha, h) }));
    P.ultimoExamen = typeof P.ultimoExamen === 'string' && ex[P.ultimoExamen] ? P.ultimoExamen : null;
    Object.keys(P.insignias).forEach(k => {
      P.insignias[k] = fechaOk(P.insignias[k], h);
    });
    return ligarExamen(P);
  }
  EA.perfiles = () =>
    Store.keys(KP)
      .map(k => Store.get(k))
      .filter(p => p && p.nombre)
      .sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));
  EA.existePerfil = nombre => EA.perfiles().some(p => p.nombre.toLowerCase() === String(nombre).trim().toLowerCase());
  EA.crearPerfil = (nombre, emoji) => {
    nombre = String(nombre).trim().slice(0, 24);
    if (!nombre) return null;
    const P = plantilla(nombre, emoji || '🙂');
    Store.set(KP + nombre, P);
    return P;
  };
  EA.entrar = nombre => {
    const raw = Store.get(KP + nombre);
    if (!raw) return false;
    // perfil v1: se guarda una copia tal cual antes de pasarlo al formato por examen (una sola vez)
    if (!raw.ex && !Store.get(KB + nombre)) Store.set(KB + nombre, raw);
    EA.P = completar(raw);
    Store.set('estudioaws:ultimo', nombre);
    EA.combo = 0;
    EA.rollDia();
    EA.guardar();
    return true;
  };
  EA.salir = () => {
    EA.guardar();
    EA.P = null;
    EA.limpiar();
  };
  EA.guardar = () => {
    if (!EA.P) return false;
    return Store.set(KP + EA.P.nombre, EA.P);
  };
  EA.eliminarPerfil = nombre => {
    Store.remove(KP + nombre);
    Store.remove(KB + nombre);
    if (Store.get('estudioaws:ultimo') === nombre) Store.remove('estudioaws:ultimo');
    if (EA.P && EA.P.nombre === nombre) EA.P = null;
  };
  EA.importarPerfil = obj => {
    // obj ya validado: perfil completo
    const P = completar(obj);
    Store.set(KP + P.nombre, P);
    return P;
  };

  // Fallos de Tutorials Dojo (ids en D.fallosTH, generados por build.mjs): se agregan al repaso del perfil actual solo
  // cuando el usuario lo pide. Cada pregunta queda como fallada hoy: vencida hoy, nivel 0 (siguiente 1 dia). Idempotente:
  // no toca una pregunta que ya tiene item (aunque la haya fallado o acertado en la app); P.ex[id].th guarda la fecha.
  EA.fallosTH = () => ((EA.D && EA.D.fallosTH) || []).filter(id => EA.Q[id] && !EA.Q[id].fuera && !EA.Q[id].med);
  EA.fallosTHPend = () => EA.fallosTH().filter(id => !EA.P.items[id]);
  EA.agregarFallosTH = () => {
    const h = EA.hoy(),
      P = EA.P;
    let n = 0;
    EA.fallosTHPend().forEach(id => {
      P.items[id] = {
        vistas: 1,
        aciertos: 0,
        nivel: 0,
        prox: h,
        ultimo: 'fail',
        tipo_error: null,
        razon: '',
        elegida: '',
        fecha: h,
        conf: null,
        rep: false,
        th: true
      };
      n++;
    });
    if (!P.ex[EA.exId].th) P.ex[EA.exId].th = h;
    EA.guardar();
    return n;
  };

  // ---------- dia, racha, meta, tiempo ----------
  EA.rollDia = () => {
    const P = EA.P,
      h = EA.hoy();
    if (P.dia.fecha !== h) P.dia = { fecha: h, preg: 0, seg: 0, xp: 0, metaOk: false };
  };
  EA.rachaVisible = () => {
    const r = EA.P.racha;
    if (!r.ultimo) return 0;
    const d = EA.diasEntre(r.ultimo, EA.hoy());
    if (d <= 1) return r.n;
    if (d === 2 && r.congelador > 0) return r.n;
    return 0;
  };
  EA.rachaEnRiesgo = () => EA.P && EA.rachaVisible() > 0 && EA.P.racha.ultimo !== EA.hoy();
  // Llamar en cada accion de estudio: actualiza racha, dia y ultima visita.
  // aparte: estudio que no es de un examen (mantenimiento); no cambia cual es su examen
  EA.tocar = aparte => {
    const P = EA.P;
    if (!P) return;
    EA.rollDia();
    const h = EA.hoy(),
      r = P.racha;
    if (r.ultimo !== h) {
      const d = r.ultimo ? EA.diasEntre(r.ultimo, h) : null;
      if (d === 1) r.n++;
      else if (d === 2 && r.congelador > 0) {
        r.congelador--;
        r.n++;
        EA.toast('❄️ Usaste tu congelador: la racha sigue');
      } else r.n = 1;
      r.ultimo = h;
      EA.toast('🔥 Racha: ' + r.n + ' día(s)');
      if (r.n > 0 && r.n % 7 === 0 && r.congelador < 1) {
        r.congelador = 1;
        setTimeout(() => EA.toast('❄️ Ganaste un congelador de racha'), 900);
      }
      if (r.n >= 7) EA.dar('racha-7');
    }
    P.ultimaVisita = h;
    if (!aparte) P.ultimoExamen = EA.exId;
  };
  // Marca de la rutina (repaso | leccion | noche | semanal): guarda la fecha de hoy (semanal guarda el lunes de la semana)
  EA.marcaDia = (k, valor) => {
    const P = EA.P;
    if (!P) return;
    if (!P.rut) P.rut = {};
    P.rut[k] = valor || EA.hoy();
    EA.guardar();
  };
  EA.contarPregunta = n => {
    EA.rollDia();
    EA.P.dia.preg += n == null ? 1 : n;
    EA.revisarMeta();
  };
  EA.metaProgreso = () => {
    const P = EA.P;
    EA.rollDia();
    const m = P.meta;
    const act = m.tipo === 'min' ? Math.floor(P.dia.seg / 60) : P.dia.preg;
    return {
      act,
      obj: m.valor,
      frac: Math.min(act / m.valor, 1),
      txt: Math.min(act, m.valor) + '/' + m.valor + (m.tipo === 'min' ? 'm' : '')
    };
  };
  EA.revisarMeta = () => {
    const P = EA.P;
    if (!P) return;
    const mp = EA.metaProgreso();
    if (!P.dia.metaOk && mp.frac >= 1) {
      P.dia.metaOk = true;
      setTimeout(() => {
        SND.lvl();
        EA.confetti(200);
        EA.toast('🎯 ¡Meta del día cumplida!');
      }, 500);
    }
    EA.hud();
  };
  // tiempo activo: suma el tiempo entre interacciones (maximo 60 s por pausa)
  let ultAct = 0;
  function actividad() {
    if (!EA.P || document.hidden) return;
    const now = Date.now();
    if (ultAct && now - ultAct < 60000) {
      EA.rollDia();
      EA.P.dia.seg += (now - ultAct) / 1000;
    }
    ultAct = now;
  }
  ['click', 'keydown', 'input'].forEach(ev => document.addEventListener(ev, actividad, true));
  setInterval(() => {
    if (EA.P) {
      EA.revisarMeta();
      EA.guardar();
    }
  }, 30000);

  // ---------- XP ----------
  EA.xp = (n, el) => {
    const P = EA.P;
    if (!P || !n) return;
    const antes = EA.nivel(P.xp);
    P.xp += n;
    P.dia.xp = (P.dia.xp || 0) + n;
    EA.floatXP(n, el);
    const d = EA.nivel(P.xp);
    if (d > antes) {
      SND.lvl();
      EA.confetti(160);
      EA.toast('¡Subiste a nivel ' + d + ' · ' + EA.rango(d) + '!');
    }
    EA.hud();
  };
  EA.multCombo = () => (EA.combo >= 5 ? 2 : EA.combo >= 3 ? 1.5 : 1);

  // ---------- insignias ----------
  EA.INSIGNIAS = [
    { id: 'primer-modulo', ico: '🏠', n: 'Primer módulo', d: 'Domina tu primer módulo' },
    { id: 'racha-7', ico: '🔥', n: '7 días seguidos', d: 'Estudia 7 días seguidos' },
    { id: 'mapa-50', ico: '🗺️', n: 'Mapa al 50 %', d: 'Domina la mitad de los módulos disponibles' },
    { id: 'primer-simulacro', ico: '📝', n: 'Primer simulacro aprobado', d: 'Aprueba un escalón de simulacro' },
    { id: 'listo', ico: '🎓', n: 'Listo para agendar', d: '80 % o más en la medición en frío' }
  ];
  EA.dar = id => {
    const P = EA.P;
    if (!P || P.insignias[id]) return;
    const ins = EA.INSIGNIAS.find(i => i.id === id);
    if (!ins) return;
    P.insignias[id] = EA.hoy();
    setTimeout(() => {
      SND.lvl();
      EA.confetti(120);
      EA.toast('🏅 Insignia: ' + ins.n);
    }, 600);
  };

  // ---------- HUD ----------
  EA.hud = () => {
    const P = EA.P,
      bar = document.getElementById('hud');
    if (!bar) return;
    if (!P) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    EA.rollDia();
    const l = EA.nivel(P.xp);
    const set = (id, v) => {
      const e = document.getElementById(id);
      if (e) e.textContent = v;
    };
    set('lvl', l);
    set('xp', P.xp);
    set('rank', EA.rango(l));
    set('streak', EA.rachaVisible());
    const xb = document.getElementById('xpbar');
    if (xb) xb.style.width = ((P.xp - EA.xpPara(l)) / (EA.xpPara(l + 1) - EA.xpPara(l))) * 100 + '%';
    const m = EA.multCombo();
    set('combo', 'x' + m + (EA.combo ? ' (' + EA.combo + ')' : ''));
    const mp = EA.metaProgreso();
    const g = document.getElementById('goal');
    if (g) g.setAttribute('stroke-dasharray', mp.frac * 94.2 + ' 95');
    set('goaltxt', mp.txt);
    set('mute', EA.aj.mute ? '🔇' : '🔊');
    const mu = document.getElementById('mute');
    if (mu) mu.setAttribute('aria-label', EA.aj.mute ? 'Sonido apagado: activar' : 'Sonido activado: silenciar');
    bar.classList.toggle('con-combo', EA.combo >= 2); // el combo solo ocupa sitio cuando hay racha de aciertos
    set('bPerfil', P.emoji || '🙂');
  };
})();
