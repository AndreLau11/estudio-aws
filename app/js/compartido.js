/* EstudioAWS - Avance del grupo: solo dentro del artifact de claude.ai (capacidades db + user).
   Comparte un RESUMEN por perfil (sin respuestas ni preguntas) y muestra el ranking en vivo.
   Sin runtime del artifact (zip, GitHub Pages) no hace nada y no muestra nada. Cargado DESPUES de main.js. */
(function () {
  'use strict';
  const EA = window.EA;
  if (!EA || !window.claude || typeof window.claude.use !== 'function') return;

  const COL = 'avance';
  const MIN_MS = 60000; // maximo 1 escritura por minuto
  const esc = EA.esc;
  const G = (EA.Grupo = { db: null, uid: null, lista: [], ult: 0, hash: '', timer: null, cargando: true });

  const hash = s => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };
  // id estable: identidad de quien mira + perfil (dos personas con el mismo nombre de perfil no se pisan)
  const idDoc = nombre =>
    G.uid
      ? String(G.uid)
          .replace(/[^A-Za-z0-9_-]/g, '_')
          .slice(0, 60) +
        '__' +
        hash(nombre)
      : null;
  const kOff = nombre => 'estudioaws:grupo-off:' + nombre;
  const compartiendo = nombre => !EA.Store.get(kOff(nombre));
  const num = v => (Number.isFinite(+v) ? +v : 0);

  // Resumen: solo cifras (nada de items, respuestas ni razones)
  function resumen(P) {
    const t = EA.tarjetaDe(P),
      ex = {};
    Object.keys(t.examenes || {}).forEach(id => {
      ex[id] = { pct: num(t.examenes[id].pct), listo: !!t.examenes[id].listo };
    });
    let sim = null;
    EA.ids.forEach(id => {
      const h = P.ex[id] && P.ex[id].simHist && P.ex[id].simHist[0];
      if (h && (!sim || h.fecha >= sim.fecha)) sim = { examen: id, fecha: h.fecha, pct: num(h.pct), aprobado: !!h.aprobado };
    });
    return {
      nombre: P.nombre,
      emoji: P.emoji,
      nivel: t.nivel,
      rango: t.rango,
      xp: num(P.xp),
      racha: t.racha,
      examenes: ex,
      ultimoSim: sim,
      actividad: P.racha.ultimo || P.ultimaVisita || P.creado || null
    };
  }

  async function subir(forzar) {
    try {
      const P = EA.P;
      if (!G.db || !G.uid || !P || !compartiendo(P.nombre)) return;
      const r = resumen(P),
        h = hash(JSON.stringify(r));
      if (!forzar && h === G.hash) return;
      const dt = Date.now() - G.ult;
      if (!forzar && dt < MIN_MS) {
        programar(MIN_MS - dt + 200);
        return;
      }
      G.ult = Date.now();
      G.hash = h;
      r.actualizado = new Date().toISOString();
      await G.db.doc(COL + '/' + idDoc(P.nombre)).set(r);
    } catch (e) {
      G.hash = ''; /* la app sigue igual */
    }
  }
  function programar(ms) {
    if (G.timer) return;
    G.timer = setTimeout(() => {
      G.timer = null;
      subir(false);
    }, ms);
  }
  async function dejar() {
    try {
      const P = EA.P;
      if (!P) return;
      EA.Store.set(kOff(P.nombre), 1);
      if (G.db && G.uid) await G.db.doc(COL + '/' + idDoc(P.nombre)).delete();
      G.hash = '';
    } catch (e) {
      /* nada */
    }
  }

  // Todo lo que viene de la db son datos de otros: se sanea y se escapa
  function filas() {
    return G.lista
      .map(d => {
        const x = d && typeof d === 'object' ? d : {};
        return {
          id: x.__id,
          nombre: String(x.nombre || '').slice(0, 24),
          emoji: String(x.emoji || '').slice(0, 8),
          nivel: num(x.nivel),
          rango: String(x.rango || '').slice(0, 20),
          xp: num(x.xp),
          racha: num(x.racha),
          ex: x.examenes && typeof x.examenes === 'object' ? x.examenes : {},
          sim: x.ultimoSim && typeof x.ultimoSim === 'object' ? x.ultimoSim : null,
          act: String(x.actividad || '').slice(0, 10)
        };
      })
      .filter(f => f.nombre)
      .sort((a, b) => b.xp - a.xp);
  }
  function tablaHtml() {
    const fs = filas(),
      P = EA.P,
      mio = P && idDoc(P.nombre);
    if (G.cargando) return '<p class="hint">Cargando avance del grupo...</p>';
    if (!fs.length) return '<p class="hint">Todavía nadie comparte su avance.</p>';
    return (
      '<table class="t"><tr><th>#</th><th>Perfil</th><th>XP</th><th>Nivel</th>' +
      EA.ids.map(id => '<th>' + esc(id) + '</th>').join('') +
      '<th>Racha</th><th>Último simulacro</th><th>Actividad</th></tr>' +
      fs
        .map(
          (f, i) =>
            '<tr><td>' +
            (i + 1) +
            '</td><td>' +
            esc(f.emoji) +
            ' ' +
            esc(f.nombre) +
            (f.id === mio ? ' (tú)' : '') +
            '</td><td>' +
            f.xp +
            '</td><td>' +
            f.nivel +
            ' ' +
            esc(f.rango) +
            '</td>' +
            EA.ids
              .map(id => {
                const e = f.ex[id];
                return '<td>' + (e && typeof e === 'object' ? num(e.pct) + ' %' + (e.listo ? ' 🎓' : '') : '—') + '</td>';
              })
              .join('') +
            '<td>' +
            f.racha +
            '</td><td>' +
            (f.sim ? esc(String(f.sim.examen || '').slice(0, 8)) + ' ' + num(f.sim.pct) + ' %' + (f.sim.aprobado ? ' ✅' : '') : '—') +
            '</td><td>' +
            esc(f.act || '—') +
            '</td></tr>'
        )
        .join('') +
      '</table>'
    );
  }
  function pintar() {
    const el = document.getElementById('grupo-tabla');
    if (el) el.innerHTML = tablaHtml();
  }
  function botones() {
    const P = EA.P;
    if (!P) return '';
    return compartiendo(P.nombre)
      ? '<button class="btn ghost sm" id="gOff">Dejar de compartir mi perfil</button>'
      : '<button class="btn ghost sm" id="gOn">Volver a compartir mi perfil</button>';
  }
  const NOTA =
    'Solo se comparte un resumen (nombre, emoji, nivel, XP, racha, % por examen, último simulacro y última actividad) con quienes abren este artifact. No se comparten respuestas ni preguntas.';

  function iniciar() {
    EA.pantallas.grupo = () => {
      if (!EA.P) return EA.ir('perfiles');
      EA.ui.desde = 'grupo';
      EA.main().innerHTML =
        '<div class="row sp" style="margin-top:0"><h2 style="margin:0">👥 Avance del grupo</h2><button class="btn ghost sm" id="bIni">← Inicio</button></div>' +
        '<div class="card"><p class="hint">' +
        esc(NOTA) +
        (G.uid ? '' : ' (No se pudo identificar tu usuario: tu perfil no se comparte, solo ves el ranking.)') +
        '</p><div id="grupo-tabla">' +
        tablaHtml() +
        '</div><div class="row">' +
        botones() +
        '</div></div>';
      EA.$('#bIni').onclick = () => EA.ir('inicio');
      const off = EA.$('#gOff'),
        on = EA.$('#gOn');
      if (off)
        off.onclick = async () => {
          await dejar();
          EA.toast('Ya no compartes tu perfil');
          EA.ir('grupo');
        };
      if (on)
        on.onclick = () => {
          EA.Store.remove(kOff(EA.P.nombre));
          G.hash = '';
          subir(true);
          EA.toast('Perfil compartido');
          EA.ir('grupo');
        };
    };
    const ir0 = EA.ir;
    EA.ir = function (nombre) {
      const r = ir0.apply(this, arguments);
      try {
        if (nombre === 'inicio' && EA.P) {
          const c = document.createElement('div');
          c.className = 'card';
          c.innerHTML =
            '<div class="row sp" style="margin-top:0"><div><h3 style="margin:0">👥 Avance del grupo</h3><div class="hint">Ranking en vivo de quienes estudian aquí.</div></div><button class="btn" id="bGrupo">Ver ranking</button></div>';
          const sec = EA.main().querySelector('[data-sec="logros"]'),
            fila = EA.main().querySelector('#datos'),
            donde = fila && fila.parentNode;
          if (sec) sec.appendChild(c);
          else if (donde) donde.parentNode.insertBefore(c, donde);
          else EA.main().appendChild(c);
          c.querySelector('#bGrupo').onclick = () => EA.ir('grupo');
          subir(false);
        }
      } catch (e) {
        /* nada */
      }
      return r;
    };
    const g0 = EA.guardar;
    EA.guardar = function () {
      const r = g0.apply(this, arguments);
      try {
        if (G.db && EA.P) programar(MIN_MS);
      } catch (e) {
        /* nada */
      }
      return r;
    };
    try {
      G.db.collection(COL).onSnapshot(
        s => {
          G.cargando = false;
          G.lista = s.docs.map(d => Object.assign({}, d.data() || {}, { __id: d.id }));
          pintar();
        },
        () => {
          G.cargando = false;
          pintar();
        }
      );
    } catch (e) {
      G.cargando = false;
    }
  }

  (async () => {
    try {
      const db = await window.claude.use('db');
      if (!db) return;
      try {
        const u = await window.claude.use('user');
        G.uid = u ? await u.id() : null;
      } catch (e) {
        G.uid = null;
      }
      G.db = db;
      iniciar();
      // si el usuario ya esta en el inicio cuando termina la deteccion, se vuelve a pintar para mostrar la tarjeta
      if (EA.P && EA.ui.desde === 'inicio' && document.getElementById('datos')) EA.ir('inicio');
    } catch (e) {
      /* sin runtime: no pasa nada */
    }
  })();
})();
