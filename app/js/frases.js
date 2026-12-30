/* EstudioAWS - frases clave del examen en inglés: qué significan y qué te están pidiendo.
   Salen plegadas bajo el enunciado al practicar (nunca en simulacros ni medición) y en su propia pantalla, con práctica. */
(function () {
  'use strict';
  const EA = window.EA,
    esc = EA.esc,
    SND = EA.SND;
  // [id, frase en inglés, qué significa, qué te piden, cómo reconocerla, marca]
  // Bajo una pregunta solo sale si está en una oración donde te piden algo: mencionarla al contar la historia no cuenta.
  // LIBRE = también vale al describir el escenario (el dato ya es la pista). GUIA = solo en la pantalla de frases.
  const LIBRE = 'libre',
    GUIA = 'guia';
  const GRUPOS = [
    [
      '🏆 Cómo elegir la mejor',
      'Varias opciones pueden funcionar: esta frase dice cuál gana.',
      [
        [
          'ops',
          'LEAST operational overhead / effort',
          'Con el menor trabajo de operación',
          'Gana lo administrado o automático por AWS. Descarta servidores propios, scripts y pasos a mano.',
          /\b(?:least|minimal|minimum|lowest|minimi[sz]\w*|reduc\w*)(?: amount of| the)?(?: ongoing)? (?:(?:operational|operations|administrative|management)(?: \w+)? ?(?:overhead|effort|burden|work|complexity|tasks)|maintenance)\b/i
        ],
        [
          'dev',
          'LEAST development effort',
          'Con el menor trabajo de programación',
          'Gana la función que ya existe en el servicio. Descarta escribir código propio.',
          /\b(?:least|minimal|minimum|lowest)(?: amount of)? (?:development|implementation|coding|configuration|custom code)|\b(?:without|no) (?:writing )?(?:any )?custom code/i
        ],
        [
          'costo',
          'MOST cost-effective',
          'La más barata que sí cumple todo',
          'Primero descarta las que no cumplen; de las que quedan, la de menor costo.',
          /\b(?:most|more) cost[- ](?:effective|efficient)|\bcost[- ]effectively|\b(?:lowest|least|minimi[sz]\w*|reduc\w*)(?: the| overall| total| storage| compute| data transfer)* costs?\b|\bleast expensive|\bcheapest/i
        ],
        [
          'seg',
          'MOST secure / most securely',
          'La más segura',
          'Gana la de permisos más cortos, credenciales temporales, cifrado y sin exponer nada a internet.',
          /\bmost secure(?:ly)?\b/i
        ],
        [
          'adec',
          'MOST suitable / appropriate',
          'La que mejor encaja',
          'Más de una sirve a medias. Busca la que cumple cada condición del enunciado.',
          /\bmost (?:suitable|appropriate)\b/i
        ],
        [
          'simple',
          'simplest / easiest way',
          'La forma más sencilla',
          'Gana la de menos piezas y menos pasos.',
          /\b(?:simplest|easiest|most straightforward)\b/i
        ],
        [
          'rapido',
          'FASTEST / as quickly as possible',
          'Lo más rápido posible',
          'Manda el tiempo, no el costo. Descarta lo que tarda en montarse o en responder.',
          /\b(?:fastest|quickest|as quickly as possible|as soon as possible|least amount of time|shortest (?:amount of )?time)\b/i
        ],
        [
          'menosp',
          'least privilege',
          'Mínimo privilegio',
          'Solo las acciones y recursos que hacen falta. Descarta lo que lleve * o acceso completo.',
          /\bleast[- ]privileged?\b/i
        ],
        [
          'cambios',
          'with the fewest / minimal changes',
          'Con los menos cambios posibles',
          'Se conserva lo que ya hay. Descarta reescribir o migrar a algo distinto.',
          /\b(?:fewest|minimal|minimum|least|least amount of|as few) (?:code |application |architectural |infrastructure )*changes\b/i
        ]
      ]
    ],
    [
      '🚧 Condiciones que descartan',
      'Si una opción rompe esto, está mal aunque todo lo demás suene bien.',
      [
        [
          'sin',
          'without …ing',
          'Sin hacer eso',
          'Lo que sigue a «without» está prohibido. Tacha toda opción que lo haga.',
          /\bwithout (?:(?:having to|needing to|the need to) \w+|(?!using\b|interven)\w+ing)\b/i
        ],
        [
          'sininternet',
          'without traversing the public internet',
          'Sin pasar por internet',
          'Piensa en conexiones privadas: VPC endpoints, PrivateLink. Descarta lo que salga por un NAT o una IP pública.',
          /\b(?:without|not|never|avoid)(?: \w+){0,2} (?:travers\w*|cross\w*|pass\w*|travel\w*|go(?:es|ing)?|leav\w*|through|over)\b[^.?!]{0,20}\b(?:public internet|the internet)/i
        ],
        [
          'debe',
          'must / must not',
          'Debe / no debe',
          'Es obligatorio, no un deseo. Úsalas como lista: cada opción tiene que cumplir todas.',
          /\bmust(?: not)?\b/i,
          GUIA
        ],
        [
          'solo',
          'only',
          'Solo / únicamente',
          'Pone un límite. Lo que da acceso a más gente, más recursos o más tiempo queda fuera.',
          /\b(?:must|should|can|may|allow\w*|access\w*|permit\w*|restrict\w*|reachable|available)\b[^.?!,;]{0,45}\bonly\b|^Only\b/i
        ],
        [
          'existente',
          'existing',
          'Que ya existe',
          'Se aprovecha lo que ya tienen. Desconfía de lo que lo reemplaza entero.',
          /\b(?:us(?:e|es|ing)|leverag\w*|utili[sz]\w*|keep\w*|maintain\w*|integrat\w*|reus\w*|with|same)\b[^.?!,;]{0,25}\bexisting\b/i
        ],
        [
          'caida',
          'without / minimal downtime',
          'Sin caídas o casi sin caídas',
          'El servicio sigue funcionando durante el cambio: despliegue gradual, réplica o cambio de tráfico.',
          /\b(?:no|zero|without|minimal|minimum|least|minimi[sz]\w*|avoid)\b(?: \w+){0,2} (?:downtime|interruption|disruption)/i
        ],
        [
          'larga',
          'long-term credentials',
          'Credenciales de larga duración',
          'Casi siempre es lo que hay que quitar: usa roles y credenciales temporales.',
          /\blong[- ](?:term|lived) (?:\w+ )?(?:credentials?|keys|access keys?|secrets)\b/i,
          LIBRE
        ]
      ]
    ],
    [
      '❓ Qué te preguntan',
      'Lee esto antes de mirar las opciones.',
      [
        [
          'dos',
          'Select TWO / THREE',
          'Elige dos / tres',
          'Marca justo esa cantidad. A veces son pasos que se completan entre sí.',
          /\((?:select|choose) (?:two|three|2|3)/i
        ],
        [
          'combi',
          'Which combination of steps…?',
          '¿Qué combinación de pasos…?',
          'Las respuestas forman un solo plan: ninguna alcanza por sí sola.',
          /\bcombination of\b/i
        ],
        [
          'causa',
          'What is the most likely cause?',
          '¿Cuál es la causa más probable?',
          'Piden el porqué, no el arreglo. Busca la opción que explica todos los síntomas.',
          /\b(?:likely|root|probable|possible) (?:cause|reason)s?\b(?! analysis)|\bwhat (?:is causing|caused)/i
        ],
        [
          'primero',
          'FIRST',
          'Lo primero que se hace',
          'Varias acciones son correctas, pero piden cuál va antes. En un incidente suele ser contener.',
          /\bFIRST\b|\bdo first\b|\bfirst (?:step|action)\b/
        ],
        [
          'no',
          'NOT / EXCEPT',
          'La que NO / excepto',
          'Está al revés: las demás opciones son ciertas y buscas la que no.',
          /\bWhich\b[^?]*\bNOT\b|\bWhat is NOT\b|\bEXCEPT\b/
        ],
        [
          'requisitos',
          'meets these requirements',
          'Que cumpla estos requisitos',
          'Vuelve arriba y cuenta los requisitos. La correcta los cumple todos, no casi todos.',
          /\bmeets?\b[^.?!]{0,30}\brequirements?\b/i,
          GUIA
        ]
      ]
    ],
    [
      '🔎 Pistas del escenario',
      'Palabras que apuntan a un tipo de solución.',
      [
        [
          'casireal',
          'near real time',
          'Casi en tiempo real',
          'Aguanta segundos o pocos minutos de espera. No es lo mismo que tiempo real.',
          /\bnear[- ]real[- ]time\b(?! latency is not)/i
        ],
        [
          'real',
          'real time',
          'En tiempo real',
          'La respuesta es inmediata. Descarta procesos por lotes o de una vez al día.',
          /(?<!near[- ])\breal[- ]time\b/i
        ],
        [
          'latencia',
          'low latency',
          'Poca espera al responder',
          'Acerca los datos al usuario o guárdalos en memoria: caché, borde o réplica cercana.',
          /\b(?:low(?:est|er)?|single-digit|reduc\w*|minimi[sz]\w*)(?: \w+)? latency\b/i
        ],
        [
          'ha',
          'highly available',
          'Alta disponibilidad',
          'Sigue funcionando si falla una zona. Busca más de una Availability Zone.',
          /\bhigh(?:ly)? availab\w+/i
        ],
        [
          'tolera',
          'fault tolerant / resilient',
          'Tolera fallas',
          'Una pieza se cae y el usuario no lo nota: hay repuestos ya trabajando.',
          /\bfault[- ]toleran\w+|\bresilien\w+/i
        ],
        [
          'desacoplar',
          'decouple / loosely coupled',
          'Desacoplar',
          'Que una parte no espere a la otra. Piensa en colas y eventos.',
          /\bdecoupl\w+|\bloosely[- ]coupled\b/i
        ],
        [
          'impredecible',
          'unpredictable / spiky traffic',
          'Tráfico impredecible o con picos',
          'Gana lo que crece y baja solo, o lo que cobra por uso.',
          /\bunpredictabl[ey]\b|\bspiky\b|\b(?:traffic|requests?|demand|load|workloads?|connections?|invocations?)\b[^.?!]{0,30}\b(?:spik\w+|sudden\w*|surges?)|\b(?:spik\w+|sudden\w*|surges?)\b[^.?!]{0,30}\b(?:traffic|requests?|demand|load|connections?|users|gamers)\b/i,
          LIBRE
        ],
        [
          'pocouso',
          'infrequently accessed',
          'Se consulta poco',
          'Busca almacenamiento más barato, y revisa qué tan rápido lo necesitan de vuelta.',
          /\binfrequent\w*|\brarely (?:accessed|used)\b/i,
          LIBRE
        ],
        [
          'central',
          'centrally / across all accounts',
          'Desde un solo lugar, para todas las cuentas',
          'Una sola vista o una sola regla para todo. Si son varias cuentas, piensa en Organizations y una cuenta central.',
          /(?<![-\w])central(?:ly|i[sz]\w+)?\b(?!-)|\b(?:across|for|in|to) (?:all|every)(?: \w+){0,3} accounts?\b/i
        ],
        [
          'temporal',
          'temporary credentials / access',
          'Acceso temporal',
          'Piensa en roles y STS: credenciales que vencen solas.',
          /\btemporary (?:\w+ )?(?:credentials?|access|security)\b|\bshort[- ](?:term|lived) (?:\w+ )?(?:credentials?|access)\b/i
        ],
        [
          'inmutable',
          'cannot be altered or deleted',
          'Que nadie lo pueda cambiar ni borrar',
          'Una vez escrito, no se toca. En S3 es Object Lock; en otros servicios, su propio bloqueo.',
          /\bimmutab\w+|\bWORM\b|\b(?:cannot|can't|not|never) be (?:alter|delet|modif|overwrit)\w*/i
        ],
        [
          'auditar',
          'audit / compliance requirement',
          'Requisito de auditoría o cumplimiento',
          'Hay que cumplir una regla o dejar prueba de quién hizo qué. Descarta lo que no deja registro.',
          /\baudit(?:able|ing)\b|\baudit (?:trail|evidence|purposes?|logs?|history|requirement)\w*|\b(?:compliance|regulatory|audit)(?: \w+)? requirements?\b|\bcompl(?:y|ies) with\b/i
        ],
        [
          'rotar',
          'rotate automatically',
          'Cambiar la clave de forma automática',
          'La clave se renueva sola cada cierto tiempo. Descarta recordatorios y cambios a mano.',
          /\bautomat\w*[^.?!]{0,40}\brotat\w*|\brotat\w*[^.?!]{0,40}\b(?:automat\w*|schedule|regular\w*|periodic\w*|every (?:\w+ )?(?:days?|months?|years?|weeks?|hours?))/i
        ],
        [
          'reposo',
          'at rest / in transit',
          'Guardado / viajando',
          'Son dos cifrados distintos: el del dato guardado y el del dato que viaja (TLS). Mira cuál piden.',
          /\bat[- ]rest\b|\bin[- ]transit\b/i
        ],
        [
          'local',
          'on premises',
          'En sus propias oficinas o centro de datos',
          'Parte de sus equipos está fuera de AWS. Fíjate si piden mudarlos o solo conectarlos.',
          /\bon[- ]premises?\b/i,
          LIBRE
        ]
      ]
    ]
  ];
  const F = (EA.Frases = {});
  F.grupos = GRUPOS.map(g => ({ t: g[0], d: g[1], fs: g[2].map(([id, en, es, pide, re, marca]) => ({ id, en, es, pide, re, marca })) }));
  F.todas = [].concat(...F.grupos.map(g => g.fs));
  const AL_FINAL = ['solo', 'existente', 'adec', 'dos']; // las más comunes: solo si sobra lugar
  F.MAX = 4;
  const PIDE =
    /\b(?:must|needs?|wants?|requir\w+|should|has to|have to|would like|goal|ensure|asked|instructed|tasked|plan(?:s|ning)|design(?:s|ing)|in order to|policy|cannot|can't)\b|\?\s*(?:\(|$)/i;
  // Sin los bloques de codigo (entre ```): las frases clave se buscan solo en lo que la pregunta dice
  const oraciones = tx =>
    String(tx || '')
      .split('```')
      .filter((_, i) => i % 2 === 0)
      .flatMap(p => p.split(/(?<=[.?!])\s+(?=[A-Z"'¿])/));
  // La oración donde la pregunta usa la frase con sentido, partida en [antes, frase, después]; null si no aplica
  F.cita = (f, q) => {
    if (f.marca === GUIA) return null;
    for (const o of oraciones(q.enun)) {
      const m = f.re.exec(o);
      if (!m || (f.marca !== LIBRE && !PIDE.test(o))) continue;
      const a = o.slice(0, m.index).split(/\s+/).filter(Boolean),
        d = o.slice(m.index + m[0].length).match(/^\S*(?:\s+\S+){0,5}/)[0],
        resto = o.length > m.index + m[0].length + d.length;
      return [
        (a.length > 4 ? '… ' : '') + a.slice(-4).join(' ') + (/\s$/.test(o.slice(0, m.index)) ? ' ' : ''),
        m[0],
        d + (resto ? ' …' : '')
      ];
    }
    return null;
  };
  F.de = q => {
    const x = F.todas.map(f => ({ f, cita: F.cita(f, q) })).filter(x => x.cita);
    return x
      .filter(x => !AL_FINAL.includes(x.f.id))
      .concat(x.filter(x => AL_FINAL.includes(x.f.id)))
      .slice(0, F.MAX);
  };
  const fila = (f, cita) =>
    '<div class="frase">' +
    (cita
      ? '<q lang="en">' + esc(cita[0]) + '<mark>' + esc(cita[1]) + '</mark>' + esc(cita[2]) + '</q>'
      : '<b lang="en">' + esc(f.en) + '</b>') +
    '<span>' +
    esc(f.es) +
    '</span><p>' +
    esc(f.pide) +
    '</p></div>';
  F.html = q => {
    const fs = F.de(q);
    return fs.length
      ? '<details class="frases"><summary>🔑 Frases clave (' +
          fs.length +
          ')</summary>' +
          fs.map(x => fila(x.f, x.cita)).join('') +
          '</details>'
      : '';
  };

  // ---------- pantalla y práctica ----------
  const sabe = () => (EA.aj.frases && typeof EA.aj.frases === 'object' ? EA.aj.frases : {});
  F.tarjeta = () => {
    const n = F.todas.filter(f => sabe()[f.id]).length;
    return (
      '<div class="card"><p>Las frases en inglés que deciden la respuesta: qué significan y qué te están pidiendo.</p><p class="hint">Ya sabes ' +
      n +
      ' de ' +
      F.todas.length +
      '.</p><div class="row"><button class="btn" id="frPrac">Practicar 8</button><button class="btn ghost" id="frVer">Ver todas</button></div></div>'
    );
  };
  F.wire = () => {
    if (EA.$('#frPrac')) {
      EA.$('#frPrac').onclick = () => {
        SND.tap();
        F.practicar();
      };
      EA.$('#frVer').onclick = () => {
        SND.tap();
        EA.ir('frases');
      };
    }
  };
  EA.pantallas.frases = () => {
    EA.main().innerHTML =
      '<div class="row sp" style="margin-top:0"><h2 style="margin:0">🔑 Frases clave del examen</h2><button class="btn ghost sm" id="frIni">← Inicio</button></div>' +
      '<p class="hint">Al practicar, cada pregunta trae las suyas debajo del enunciado. En los simulacros no salen, como en el examen real.</p><div class="row"><button class="btn" id="frPrac">Practicar 8</button></div>' +
      F.grupos
        .map(
          g =>
            '<div class="card"><h3>' + esc(g.t) + '</h3><p class="hint">' + esc(g.d) + '</p>' + g.fs.map(f => fila(f)).join('') + '</div>'
        )
        .join('');
    EA.$('#frIni').onclick = () => EA.ir('inicio');
    EA.$('#frPrac').onclick = () => {
      SND.tap();
      F.practicar();
    };
  };
  F.practicar = () => {
    EA.limpiar();
    const s = sabe(),
      az = EA.barajar(F.todas.slice());
    const cola = az
        .filter(f => !s[f.id])
        .concat(az.filter(f => s[f.id]))
        .slice(0, 8),
      total = cola.length,
      mal = new Set();
    let hechas = 0;
    const una = () => {
      window.scrollTo(0, 0);
      if (!cola.length) {
        EA.main().innerHTML =
          '<div class="card"><div class="verdict ok">🔑 ' +
          (total - mal.size) +
          ' de ' +
          total +
          ' a la primera</div>' +
          (mal.size
            ? '<p>Estas te costaron:</p>' +
              F.todas
                .filter(f => mal.has(f.id))
                .map(f => fila(f))
                .join('')
            : '<p>Las reconociste todas.</p>') +
          '<div class="row"><button class="btn" id="frOtra">Practicar otras 8</button><button class="btn ghost" id="frIni">Volver al inicio</button></div></div>';
        EA.$('#frOtra').onclick = () => {
          SND.tap();
          F.practicar();
        };
        EA.$('#frIni').onclick = () => EA.ir('inicio');
        return;
      }
      const f = cola[0];
      EA.main().innerHTML =
        '<div class="card" id="frQ"><div class="row sp" style="margin-top:0"><div class="chips"><span class="chip">🔑 Frase ' +
        Math.min(hechas + 1, total) +
        '/' +
        total +
        '</span></div><button class="btn ghost sm" id="frSal">✕ Salir</button></div><h2 lang="en">' +
        esc(f.en) +
        '</h2><p>¿Qué significa y qué te están pidiendo?</p>' +
        '<div id="frR" hidden><div class="key"><b>' +
        esc(f.es) +
        '</b></div><p>' +
        esc(f.pide) +
        '</p></div><div class="row acciones" id="frA"><button class="btn" id="frRes">Ver la respuesta</button></div></div>';
      EA.$('#frSal').onclick = () => EA.ir('inicio');
      EA.$('#frRes').onclick = () => {
        SND.tap();
        EA.$('#frR').hidden = false;
        EA.$('#frA').innerHTML =
          '<button class="btn" id="frSi">✅ La sabía</button><button class="btn ghost" id="frNo">❌ No la sabía</button>';
        const pon = ok => {
          EA.aj.frases = Object.assign({}, sabe(), { [f.id]: ok ? 1 : 0 });
          EA.guardarAjustes();
        };
        EA.$('#frSi').onclick = e => {
          SND.ok();
          if (!mal.has(f.id)) {
            pon(true);
            EA.tocar();
            EA.xp(2, e.target);
            EA.guardar();
          }
          hechas++;
          cola.shift();
          una();
        };
        EA.$('#frNo').onclick = () => {
          SND.tap();
          mal.add(f.id);
          pon(false);
          cola.push(cola.shift());
          una();
        }; // vuelve al final de la ronda
      };
    };
    una();
  };

  // ---------- idioma en que aparece cada pregunta ----------
  F.idioma = () =>
    EA.Ingles.activo
      ? ''
      : '<div class="card" id="idioma"><h3>🌎 Idioma de las preguntas</h3><p class="hint">Es el idioma en que aparece cada pregunta; con un toque ves el otro. Las lecciones y explicaciones siempre van en español.' +
        (EA.exId === 'SCS'
          ? ' Ojo: el examen de Security se ofrece en español solo hasta el 31 de diciembre de 2026; después es en inglés.'
          : '') +
        '</p><div class="pills">' +
        [
          ['en', 'Inglés, como el examen'],
          ['es', 'Español primero']
        ]
          .map(
            ([k, lb]) =>
              '<button class="pill' +
              ((EA.aj.idioma === 'es') === (k === 'es') ? ' on' : '') +
              '" aria-pressed="' +
              ((EA.aj.idioma === 'es') === (k === 'es')) +
              '" data-idioma="' +
              k +
              '">' +
              lb +
              '</button>'
          )
          .join('') +
        '</div></div>';
  F.wireIdioma = () =>
    EA.$$('[data-idioma]').forEach(b => {
      b.onclick = () => {
        SND.tap();
        EA.aj.idioma = b.dataset.idioma;
        EA.guardarAjustes();
        EA.$('#idioma').outerHTML = F.idioma();
        F.wireIdioma();
      };
    });
})();
