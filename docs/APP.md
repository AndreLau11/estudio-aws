# App EstudioAWS — guia

App de estudio offline (CLF-C02 y SAA-C03). HTML + CSS + JavaScript sin dependencias ni CDNs. Los datos se empaquetan como JS (`app/data/*.js`) para funcionar con `file://`.

## Como abrirla

Doble clic en `app/index.html` (Chrome o Edge en Windows). No necesita servidor ni internet.

## Como regenerar los datos

```
node tools/build.mjs              # valida contenido/ y regenera app/data/*.js (examenes.js, clf.js, saa.js)
node tools/build.mjs --estricto   # las advertencias (cantidades, fuentes, orden) tambien cuentan como error
node tools/build.mjs --solo-validar
```

Volver a correrlo cada vez que lleguen lecciones nuevas en `contenido/lecciones/<EXAMEN>/` o bancos nuevos en `contenido/preguntas/<EXAMEN>/` (EXAMEN = CLF o SAA). Genera un archivo por examen activo (`app/data/clf.js` → `window.DATA_CLF`, `app/data/saa.js` → `window.DATA_SAA`) y `app/data/examenes.js`. Ignora `*.muestra.json`. El resumen informa cuantas preguntas hay reservadas para la medicion en frio (ver «Banco reservado» mas abajo). Una leccion con errores estructurales no entra a la app (se lista en el resumen y el modulo queda «En preparacion»); las advertencias no la excluyen.

### Build por examen (CLF y SAA)

- Los examenes activos son la constante `ACTIVOS` de `tools/build.mjs` (hoy `['CLF', 'SAA']`; DVA sigue «Proximamente» y no genera archivo). `contenido/examenes.json` no lleva bandera de activo.
- Los modulos de cada examen salen de `contenido/analogias.json` (los que listan el examen en `examenes`) y se ordenan segun `ORDEN.CLF` (29) y `ORDEN.SAA` (28, seccion «SAA-C03» de `docs/ESPEC-CONTENIDO.md`; `recuperacion-desastres` solo existe en SAA, `conceptos-nube` y `servicios-negocio` solo en CLF). Un modulo nuevo en analogias.json que no este en el orden se agrega al final con una advertencia.
- Cantidades por leccion (`CANT` en build.mjs; fuera de rango = advertencia, error con `--estricto`): CLF calentamiento 4, tarjetas 6-10, practica 3-4, pares 1-3, mini examen 5, reglas 3-6; SAA calentamiento 4, tarjetas 8-12, practica 4, pares 2-4, mini examen 5, reglas 4-8. El ultimo modulo de cada examen (`costos-soporte` en ambos) no lleva `avance_siguiente`.
- Una leccion debe llevar `"examen"` igual a la carpeta y un modulo que pertenezca a ese examen (si no, error). Una pregunta de banco etiquetada con un modulo que no es del examen da advertencia (la app muestra igual su imagen buscandola en el otro examen).
- **Los ids solo tienen que ser unicos dentro de un examen**: las lecciones SAA reutilizan ids de las CLF (hoy mas de 250 ids iguales, p. ej. `iam-m1`). Por eso la app separa tambien el avance por examen (abajo).
- El resumen se imprime por examen (lecciones, banco, medicion en frio, traduccion, ids) y el resultado final es global. Agregar SAA no cambia nada de CLF: `clf.js` sale byte a byte igual (salvo la fecha `generado`) que con el build anterior.

## Como empaquetar el zip para los hermanos

Comprimir solo la carpeta `app/` (sin `app/muestra.html` si no se quiere): `index.html`, `css/`, `js/`, `data/` (con `examenes.js`, `clf.js` y `saa.js`). Los hermanos descomprimen y abren `index.html`. No necesitan Node.

PowerShell: `Compress-Archive -Path app\index.html, app\css, app\js, app\data -DestinationPath EstudioAWS.zip`

## Archivos

| Archivo | Que hace |
|---|---|
| `app/index.html` | cascaron: HUD (racha, combo, nivel/XP, meta, sonido, perfil) y contenedor `#app` |
| `app/css/app.css` | estilos (base de `muestra.html`, claro/oscuro con tokens en `:root`, usable a 360 px) |
| `app/js/core.js` | utilidades, guardado (localStorage con respaldo en memoria), sonido (`VOL=4`), confeti/toasts, perfiles (formato v2, avance por examen, migracion de v1), XP, racha, meta, insignias, indices de datos (uno por examen; `EA.setExamen` / `EA.conExamen`) |
| `app/js/srs.js` | motor de repaso espaciado (1→3→7→14→30, ajustado por pregunta y por fecha de examen), intercalado, estado de modulos, estadisticas |
| `app/js/pomo.js` | pomodoro opcional de la leccion: 20 min, 3 preguntas de lo visto, 5 de descanso |
| `app/js/frases.js` | frases clave del examen en ingles (guia y practica) e idioma en que aparecen las preguntas |
| `app/js/orden.js` | ordenar pasos y relacionar columnas (datos a mano en `app/data/<ex>-orden.js`; por ahora solo SCS). Todo o nada; guarda el último resultado en `P.duelos["SCS:ord-01"]`. No entra en simulacros ni en el repaso espaciado |
| `app/js/quiz.js` | pregunta tipo examen: modo practica (se califica al tocar la ultima opcion; «Dudo» se marca antes; reconsolidacion al fallar), practica libre, modo examen cronometrado, revision de falladas |
| `app/js/lesson.js` | leccion: portada → ¿Que sabes? → tarjetas + practica libre → pares → mini examen → avance |
| `app/js/sim.js` | Parte 2: escalones de simulacro con tiempos y metas por examen (`CFGS`); la medicion en frio lee solo el banco reservado `EA.medQ`; sesiones de repaso y «regreso relampago» (con el examen que toque) |
| `app/js/screens.js` | perfiles, perfil y datos (exportar/importar), barra de abajo y menu de la cabecera. Deja en `EA.UI` lo que comparten las pantallas |
| `app/js/rutina.js` | que toca hoy: rutina, guia «Como estudiar» (`P0.guia`), boton Seguir y pasos del dia |
| `app/js/inicio.js` | pantalla Hoy y lista de examenes por nivel |
| `app/js/examen.js` | dashboard del examen: Recorrido, Simulacros, Repaso, Cheat-sheet y Estadisticas |
| `app/js/mapa-dibujos.js` | dibujos SVG del mapa: un edificio por tema y un ambiente por examen (se carga antes de `mapa.js`) |
| `pruebas/` | pruebas de la app; `node pruebas/correr.mjs`. Corren solas en cada PR junto con el build estricto |
| `.prettierrc.json` | formato del codigo: `npx prettier@3 --write "app/js/*.js"` |
| `app/js/glosario.js` | expande las siglas al renderizar (ver «Glosario de siglas») |
| `app/js/main.js` | arranque y ruteo |
| `app/data/glosario.js` | GENERADO por build.mjs desde `contenido/glosario.json` (una sola vez, compartido por todos los examenes) |
| `app/data/examenes.js`, `app/data/clf.js`, `app/data/saa.js` | GENERADOS por `tools/build.mjs` (no editar) |

## Varios examenes en la misma app (CLF y SAA)

- **Contexto de examen.** `EA.exId` es el examen abierto. `EA.setExamen(id)` apunta `EA.D`, `EA.Q`, `EA.PR`, `EA.todasQ`, `EA.medQ`, `EA.dom`, `EA.modById` y `EA.disponibles` a los indices de ese examen (se arman todos al arrancar, en `EA.EX[id]`); lecciones, repaso, simulacros, cheat-sheet y estadisticas trabajan siempre con el examen actual y no saben cuantos hay. El inicio calcula cada cifra con `EA.conExamen(id, fn)` (cambia de examen, ejecuta y vuelve).
- **Avance separado por examen dentro del mismo perfil.** Perfil v2: lo global (nombre, emoji, XP, nivel, racha, congelador, meta y minutos del dia, insignias, ultima visita, regreso relampago, `ultimoExamen`) queda en la raiz; el avance de cada examen va en `P.ex.CLF` y `P.ex.SAA` (`mods`, `items`, `sim`, `simHist`, `reglas`, `errores`, `total`). Para no reescribir el resto del codigo, `P.mods`, `P.items`, `P.sim`, `P.simHist`, `P.reglas`, `P.errores` y `P.total` son accesores no enumerables (no se guardan ni se exportan) que apuntan al avance del examen actual.
- **Migracion transparente (v1 → v2).** Al abrir un perfil sin `ex` (el formato anterior, un solo examen), `completar()` mueve su `mods/items/sim/simHist/reglas/errores/total` a `P.ex.CLF` sin cambiarlos y crea el avance SAA vacio. Antes, la primera vez, guarda una copia exacta del perfil viejo en `estudioaws:respaldo-v1:<nombre>` (se borra solo si se elimina el perfil desde la app). Importar un archivo de avance v1 (exportado por la version anterior) tambien lo migra; un export v2 trae `perfil.ex` con ambos examenes.
- **Global:** XP, nivel, racha, meta del dia, insignias (incluida «Listo para agendar»: sale al aprobar la medicion en frio de cualquiera de los dos). **Por examen:** modulos dominados, preguntas vistas y repaso espaciado, simulacros e historial, cheat-sheet, estadisticas por dominio, errores por tipo y totales.
- **Inicio:** una tarjeta por examen activo con su %. «Repaso de hoy (N)» suma los dos examenes y tiene un boton por examen («Repasar CLF-C02 (n)», «Repasar SAA-C03 (m)»). El regreso relampago usa las falladas del ultimo examen estudiado (si no tiene, del otro).
- **Simulacros por examen** (`CFGS` en `sim.js`): CLF por dominio 15 preguntas / 20 min / 70 %, medio 33 / 45 / 75 %, completo 65 / 90 / 80 %, medicion en frio 65 / 90 / 80 %; SAA por dominio 15 / 30 / 70 %, medio 33 / 65 / 75 %, completo 65 / 130 / 80 %, medicion en frio 65 / 130 / 80 %. Los pesos de dominio salen de `examenes.json` (SAA 30/26/24/20). Un examen sin tabla propia se deduce de sus minutos y preguntas.
- **Modulos sin leccion** (SAA mientras no lleguen todas) salen «En preparacion» y no bloquean el recorrido; Parte 2 se desbloquea con el 70 % de los modulos con leccion de ese examen. El boton «ES» funciona igual que en CLF (`enunciado_es` / `opciones_es`).
- **Tarjeta de progreso / ranking:** la tarjeta nueva trae un bloque `examenes.<ID>` (pct, dominados, ponderado, mejor de cada simulacro, listo) y conserva los campos de CLF de siempre; el ranking tiene una columna por examen y mezcla tarjetas viejas (solo `pctCLF`: SAA sale «—»).
- Si falta `app/data/saa.js` (zip sin ese archivo) la app arranca solo con CLF y SAA queda «Proximamente»; si faltan todos los datos muestra «No se pudo iniciar» con la instruccion de correr el build.

## Decisiones de diseno (donde la especificacion no fijaba un detalle)

- **Modulos en preparacion no bloquean el camino.** El siguiente modulo se desbloquea al dominar el anterior *que tenga leccion*; los que aun no tienen leccion se muestran como «En preparacion». Cualquier modulo con leccion se puede saltar con «Ya lo se: examen directo» (mini examen; 80 % lo domina).
- **Parte 2 se desbloquea con el 70 % de los modulos disponibles** (con leccion), no del total (CLF 29, SAA 28), para que funcione con lo que haya. La barra superior del examen si muestra el avance contra los 29.
- **Escalon «por dominio»**: cuatro simulacros (uno por dominio, 15 preguntas, 20 min en CLF y 30 en SAA, 70 %); el escalon se cierra al aprobar los cuatro (un dominio con menos de 5 preguntas disponibles se omite).
- **Origen de preguntas de simulacro**: banco de practica (`practica-intento6.json`, sin retiradas ni fuera de alcance) + los mini examenes de las lecciones disponibles. Medio y completo respetan los pesos de dominio (CLF 24/30/34/12, SAA 30/26/24/20) y prefieren las menos vistas. Si hay menos de 65 preguntas, el completo se arma con las que haya. Las preguntas reservadas para la medicion en frio (abajo) NO entran aqui.
- **Medicion en frio**: usa SOLO el banco reservado (`uso: "medicion"`) y solo preguntas que nunca se han respondido; arma 65 con el reparto por peso de dominio (16/19/22/8). Si no hay 65 sin ver, muestra «Faltan N preguntas nuevas». Un intento terminado gasta las 65 (se registran como vistas; las falladas pasan ademas al repaso, ver «Banco reservado»): para repetir la medicion hay que agregar otro banco `medicion-*.json`. Salir sin terminar no gasta nada (el intento no se guarda).

## Banco reservado para la medicion en frio

Todo lo de esta seccion vale igual para SAA con sus propios archivos (`contenido/preguntas/SAA/medicion-*.json` → `DATA_SAA.medicion`, reparto por peso SAA 19/17/16/13, 65 preguntas, 130 min). Hoy SAA **no tiene** banco reservado: su escalon «Medicion en frio» dice «Faltan 65 preguntas nuevas». El ejemplo de abajo (ids, cantidades) es el de CLF.

- Archivos `contenido/preguntas/CLF/medicion-*.json` con `"uso": "medicion"` en la raiz y en cada pregunta (mismo formato que `practica-intento6.json`). Hoy: `medicion-frio-1.json`, 65 preguntas `CLF-MF1-01..65` (CLF-1 16, CLF-2 19, CLF-3 22, CLF-4 8; 12 de seleccion multiple; los 29 modulos cubiertos).
- `tools/build.mjs` las separa: van a `DATA_CLF.medicion`, no a `DATA_CLF.banco`. Valida que el archivo `medicion-*` lleve `uso`, que cada pregunta lo repita, que no sea `fuera_alcance`, que haya 65 y que cada dominio cubra su cuota por peso, y avisa (error con `--estricto`) si algun enunciado se parece mas de 60 % (palabras) a otro del banco, de las lecciones o de la propia medicion. El resumen imprime «Medicion en frio (reservadas): N».
- La app las carga en `EA.medQ` (y en `EA.Q`, para poder mostrarlas y revisarlas) pero **nunca** en `EA.todasQ`, que es lo que usan lecciones, repaso, ronda, repaso dirigido, regreso relampago y los simulacros de dominio, medio, completo y practica opcional. **Falladas de la medicion = tarjetas de repaso.** `SRS.vencidos`, `SRS.fallados` y `SRS.proximos` siguen excluyendo las reservadas (`med`) salvo las que ya se fallaron: al terminar un intento, `SRS.reg` marca cada pregunta reservada fallada (o sin responder) con `rep: true` en su item (se guarda en el perfil) y desde ahi entra al repaso espaciado normal: intervalo 1 dia (vencen manana en «Repaso de hoy»), luego 3 → 7 → 14 → 30 como cualquier fallada, y tambien cuenta para «Regreso relampago» y repaso dirigido. Las acertadas y las no vistas siguen reservadas: nunca salen en lecciones, repaso ni simulacros de practica. `SRS.libre()` decide; una reservada ya fallada antes de este cambio (ultimo = fail, sin bandera) se libera sola al leerla. Una reservada vista no vuelve a contar como «no vista» (`SRS.vista`) para una futura medicion, falle o acierte.
- Para sumar mas preguntas reservadas: otro archivo `medicion-<n>.json` con ids unicos y correr `node tools/build.mjs --estricto`.
- **Preguntas `estado: retirada`** no entran a la app; `fuera_alcance: true` solo aparece en «Practica opcional» (pestana Simulacros) y no cuenta para nada.
- **Ver la pregunta en espanol (🇪🇸).** Cada pregunta tipo examen (mini examen de leccion, banco, simulacros, medicion, repaso, revision de falladas) puede traer dos campos opcionales: `enunciado_es` (texto) y `opciones_es` (objeto con las mismas claves que `opciones`). Si los tiene, junto al enunciado aparece un boton pequeno «🇪🇸» (title «Ver en espanol», `aria-pressed`; en Windows el emoji de bandera se ve como «ES») que alterna enunciado y textos de opciones entre ingles y espanol, antes y despues de responder, sin perder la seleccion (letras/claves iguales; la explicacion sigue en espanol como siempre). Sin traduccion no hay boton. Cada pregunta arranca en ingles (no se recuerda la preferencia, para parecerse al examen). Suena el tap suave al alternar. Codigo: `htmlEnun` / `activarES` en `app/js/quiz.js` (`EA.normQ` en `core.js` guarda `enes` y `opes`), estilos `.qh` y `.esbtn` en `app.css` (40 px de alto tocable a 360 px). `tools/build.mjs` pasa los campos a `clf.js` (lecciones y bancos, incluida la medicion), da error si `opciones_es` no tiene exactamente las claves de `opciones` (o un texto vacio) y en el resumen imprime «Traduccion al espanol: N/total» con aviso (nunca error, tampoco con `--estricto`) por las que faltan o las que traen solo uno de los dos campos. Ojo: un error de claves en un mini examen excluye esa leccion de la app, como cualquier otro error estructural.
- **Calentamiento «¿Que sabes?»** deja marcar «Dudo» pero no da XP, no entra al repaso ni toca el combo.
- **Error tipo «par»**: si la pregunta tiene `par_con`, su pareja vuelve manana al repaso.
- **Acertar con «No se»** no avanza el intervalo: vuelve a 1 dia.
- **Meta diaria**: minutos activos (tiempo entre interacciones, maximo 60 s por pausa) o numero de preguntas (se cuentan preguntas y practicas libres).
- **Perfiles**: al abrir se muestra el selector con el ultimo perfil primero y enfocado (un clic o Enter). Se puede eliminar un perfil (con confirmacion).
- **Fechas** en hora local (no UTC).
- **Tarjetas de hermanos**: se guardan en `estudioaws:tarjetas` (comun a los perfiles del navegador); el ranking mezcla tu perfil en vivo con las tarjetas importadas.

## Guardado

- Clave por perfil: `estudioaws:perfil:<nombre>` (formato v2, ver «Varios examenes»); copia del perfil v1 antes de migrarlo: `estudioaws:respaldo-v1:<nombre>`; ultimo perfil: `estudioaws:ultimo`; ajustes: `estudioaws:ajustes`; tarjetas: `estudioaws:tarjetas`.
- Si `localStorage` falla (navegador con datos bloqueados) la app funciona en memoria y avisa con una barra roja; hay que usar «Exportar avance».
- Exportar: `Perfil y datos → Exportar avance` descarga `estudioaws-avance-<nombre>-<fecha>.json`. Importar: mismo menu; si el perfil ya existe pide confirmacion antes de reemplazar. El archivo trae el avance de los dos examenes (`version: 2`); acepta tambien los archivos v1 de la version anterior (los migra).

## Estado (2026-12-09)

**Hecho (toda la especificacion `ESPEC-APP.md`):**

- Perfiles (crear con nombre + emoji, elegir, ultimo recordado, eliminar), dashboard principal (examenes CLF y SAA activos con su %, DVA «Proximamente», racha, nivel/rango/XP, meta del dia, aviso de racha en riesgo, «Repaso de hoy (N)» con boton por examen, regreso relampago).
- Dashboard del examen (CLF y SAA): Recorrido (camino con estados bloqueado/disponible/en curso/dominado/en preparacion, examen directo, mapa de la ciudad), Simulacros (bloqueo al 70 %, 4 escalones, «Faltan N preguntas nuevas»), Repaso, Cheat-sheet (#nocturno / ✓ / #dominada) y Estadisticas (dominio ponderado, errores por tipo, semaforo por modulo).
- Leccion completa (¿Que sabes? → tarjetas con practica libre → pares → mini examen → avance) y pregunta tipo examen igual a la muestra (boton «Dudo», reconsolidacion obligatoria al fallar, XP flotante, combo, cofres, confeti, sonidos con `VOL=4`).
- Modo examen: cronometro (ultimos 10 min en rojo y latiendo mas rapido), sin explicaciones hasta el final, resultado por dominio, regla de decision, revision de falladas con reconsolidacion, repaso dirigido a los modulos mas flojos.
- Motor de repaso 1→3→7→14→30, intercalado (max 2 seguidas del mismo modulo), insignias, tarjeta de progreso, ranking local, exportar/importar avance, tema claro/oscuro, usable a 360 px.
- `tools/build.mjs`: valida y genera un archivo por examen activo (CLF y SAA); ignora `*.muestra.json`; se puede volver a correr.
- **SAA-C03 activo (2026-12-09):** build por examen, avance separado por examen en el mismo perfil con migracion transparente del avance CLF previo, simulacros con los tiempos/metas de SAA, «En preparacion» para los modulos sin leccion, boton ES, exportar/importar y tarjeta con ambos examenes.

**Limitaciones conocidas / no hecho:**

- No hay boton «atras» del navegador (la app es de una sola pagina; se navega con los botones). Un simulacro a medias no se guarda si se cierra la pestana (salir pide confirmacion).
- Los sonidos solo se probaron en el sentido de que el codigo corre sin errores; no se pudo confirmar a oido el volumen en Edge headless.
- `par_con` solo se usa para agendar la pareja al repaso cuando el error es de tipo «par»; no se muestra un enlace entre ambas.
- El avance vive en el navegador (por navegador y PC), no en la carpeta de la app: cambiar de navegador o de PC requiere exportar/importar.
- La medicion en frio tiene banco propio (65 preguntas, un solo intento limpio). Despues de terminarla vuelve a decir «Faltan 65 preguntas nuevas» hasta que se agregue otro banco `medicion-*.json`; sus falladas quedan en el repaso (1 dia).
- DVA sigue «Proximamente» (sin datos). SAA depende del contenido que haya en `contenido/lecciones/SAA/` y `contenido/preguntas/SAA/`: los modulos sin leccion salen «En preparacion»; sin banco reservado la medicion en frio SAA dice «Faltan 65 preguntas nuevas».
- Las insignias son globales: «Listo para agendar» no distingue de cual examen salio.
- `tools/build.mjs` (heredado): la similitud de enunciados de la medicion tokeniza con `split(/s+/)` (parte por la letra «s», no por espacios), asi que el aviso de «casi iguales» es mas ruidoso de lo previsto; no se toco para no cambiar el resultado de CLF.

## Pruebas hechas

Con Edge headless controlado por CDP (scripts en la carpeta temporal del job, no forman parte del paquete) sobre el contenido real (29 lecciones) y sobre un contenido parcial (12 lecciones, 17 «en preparacion»): perfiles → inicio → CLF → recorrido → leccion completa → examen directo con fallos → cheat-sheet → estadisticas → repaso → simulacros (dominio, medio, completo, frio, tiempo agotado) → regreso relampago → racha/congelador → exportar/importar avance y tarjetas → tema y silencio → recarga con persistencia; ademas `localStorage` bloqueado o lleno, datos ausentes e importacion de archivos corruptos. Sin errores de consola. Tambien `node --check` de cada `.js` y revision de que cada id/campo usado por la app existe en el HTML generado y en los datos.

**Prueba de SAA activo y avance por examen (2026-12-09)**, Edge headless por CDP (scripts `saa-test.mjs`, `mk-v1.mjs`, `edge-cases.mjs` en `tmp/saa-app` del job): un perfil v1 creado con la app ANTERIOR (copia original: 2 modulos CLF dominados, uno fallado, 19 items, reglas, simulacro, XP, racha) se abre en la app nueva y queda en v2 con `items`, `mods`, `sim`, `simHist`, `reglas`, `errores` y `total` de CLF identicos, avance SAA vacio, copia en `respaldo-v1`, mismo % y mismas estadisticas que antes; el inicio muestra CLF (7 %) y SAA (0 de 28) activos; recorrido, simulacros bloqueados (2 de 21), cheat-sheet con las marcas, estadisticas y repaso de CLF intactos; en SAA: 28 nodos, «En preparacion» en los modulos sin leccion, leccion completa por la interfaz (calentamiento, tarjetas, practica libre, pares, mini examen) hasta encender el edificio, cheat-sheet y estadisticas con los dominios SAA (30/26/24/20), boton ES, simulacros bloqueados «1 de N», desbloqueo, por dominio (15 preguntas SAA-1, cronometro 30:00), medio (33, 65 min, pesos SAA), completo (65, 130 min), revision de falladas, practica opcional, medicion en frio con «Faltan 65 preguntas nuevas» y, en una copia de contenido en tmp con un `medicion-test-1.json` de 65 preguntas, medicion SAA armada (19/17/16/13, 130 min, sin reservadas en `todasQ`); el avance CLF no cambia al estudiar SAA; repaso con un boton por examen (solo preguntas de ese examen), regreso relampago con el ultimo examen; exportar con ambos examenes, importar v2, importar un export v1, tarjeta con bloque por examen y tarjeta vieja en el ranking; perfil nuevo en v2. 102 comprobaciones, sin errores de consola. Casos limite (16 comprobaciones): SAA activo sin ninguna leccion ni pregunta (todo «En preparacion», sin errores), sin `saa.js` (solo CLF, SAA «Proximamente», unico error el 404 del script) y sin datos. Regresion: las pruebas e2e anteriores (e2e, e2e2, e2e3, medfall) dan lo mismo que con la app anterior (las unicas diferencias: «SAA y DVA Proximamente» ya no aplica y tres comprobaciones de e2e escritas antes del banco reservado, que fallan igual con la app original). `node --check` de cada `.js` y de `build.mjs`.

**Prueba del boton de traduccion (2026-12-09)**, Edge headless por CDP (script `es-test.mjs` en la carpeta temporal del job) sobre una copia de contenido con traduccion de prueba (`--contenido` / `--salida` en tmp: 2 minis, 1 de banco y 1 de medicion con prefijo «ES:»): en modo practica (con y sin bloque de reconsolidacion), examen cronometrado (ir y volver entre preguntas) y revision de falladas, el boton alterna enunciado y opciones, las letras no cambian, la opcion elegida sigue marcada, despues de responder sigue funcionando (marcas ok/bad intactas), cada pregunta arranca en ingles, una pregunta sin traduccion no muestra boton, a 360 px el boton mide 40 px y no hay scroll horizontal. 36 comprobaciones, sin errores de consola. Build con una traduccion de claves distintas: error y leccion excluida; con solo `enunciado_es`: aviso.

**Prueba del banco reservado (2026-12-09)**, Edge headless por CDP (script en la carpeta temporal del job): con el recorrido dominado y los escalones previos aprobados, el escalon «Medicion en frio» ya no dice «Faltan preguntas nuevas» y arma 65 preguntas `CLF-MF1-*` unicas (16/19/22/8). En 100 rondas de armado de dominio, medio, completo, ronda de 4 y de 20, y en todo `todasQ`, repaso, falladas, minis de lecciones y repaso dirigido (18 016 preguntas muestreadas) no salio ninguna reservada. Examen completo por la interfaz (65 respondidas, 55 bien): 85 %, «Listo para agendar», revision de las 10 falladas funcionando; despues, 0 reservadas en vencidos/falladas/repaso, `nuevas = 0` y el escalon vuelve a decir «Faltan 65 preguntas nuevas». Sin errores de consola. Tambien `node tools/build.mjs --estricto` sin errores y `node --check` de cada `.js`; build con archivo malo (sin `uso`, `fuera_alcance`, enunciado copiado) y sin archivo de medicion se comporta como se espera.

**Prueba de falladas de medicion al repaso (2026-12-09)**, Edge headless por CDP (script `medfall.mjs` en la carpeta temporal del job): medicion por la interfaz con 12 falladas y 53 acertadas → las 12 quedan con `rep`, `ultimo = fail` y vencen al dia siguiente; hoy no hay ninguna reservada vencida; con el reloj de la app adelantado un dia, «Repaso de hoy» = exactamente esas 12 (ninguna acertada ni otra pregunta) y abre en la interfaz; acertar una en el repaso la deja en nivel 1 (+3 dias) y sigue liberada; 17 975 preguntas muestreadas (dominio, medio, completo, ronda de 4 y 20, `todasQ`, minis de lecciones) sin ninguna reservada no fallada; `nuevas = 0` tras la medicion; `rep` persiste al recargar; una fallada previa sin bandera entra al repaso. Sin errores de consola.

## SAA (2026-12-09)

SAA esta activo junto a CLF: `node tools/build.mjs` genera `app/data/clf.js`, `saa.js` y `examenes.js`; el inicio muestra ambos con su %. Dashboard SAA: Parte 1 con los 28 modulos en orden SAA, Parte 2 con simulacros (dominio 15 preg / 30 min / 70 %, medio 33 / 65 min / 75 %, completo 65 / 130 min / 80 %, medicion en frio 65 / 130 / 80 %), pesos 30/26/24/20, repaso, cheat-sheet, estadisticas y mapa por examen; la medicion en frio SAA dice «Faltan 65 preguntas nuevas» hasta que exista `contenido/preguntas/SAA/medicion-*.json`. El avance va separado por examen en el mismo perfil (`P.ex.CLF` / `P.ex.SAA`); el avance CLF previo se migra sin perdida. Reprueba con Edge headless (101 comprobaciones del recorrido + 16 de casos limite, 0 errores de consola, con las 28 lecciones SAA). Pendiente de contenido: `--estricto` marca 2 preguntas del banco SAA (SAA-T1-18 con modulo «conceptos-nube», SAA-T5-01 con «servicios-negocio») cuyo modulo no pertenece a SAA; sin `--estricto` son avisos.

**Recuerdo del error y distractor propio (2026-12-09)**: al volver a ver una pregunta fallada con razonamiento guardado (practica, repaso, mini examen; no en simulacros cronometrados), aparece arriba el recuadro «La ultima vez elegiste X y pensaste: ... (error de tipo). ¿Sigues pensando igual?» (texto escapado; el item guarda ahora `elegida`, saneada en `core.js`). Al revelar tras un error, el distractor de la opcion elegida sale primero en un bloque destacado «Por que tu opcion no era» (en seleccion multiple, todas las incorrectas elegidas).
Prueba Edge headless (`recuerdo.mjs`): fallar con razon -> se guarda `elegida`, el bloque destacado va antes de los demas distractores, al volver a ver la pregunta sale el recuadro con el texto escapado (`<b>` no se interpreta), sin recuadro cuando no hay razon, sin errores de consola; `node --check` y build --estricto OK.

## SCS (2026-12-10)

SCS-C03 activo junto a CLF y SAA (paso X5): `ACTIVOS = ['CLF', 'SAA', 'SCS']` y, en `tools/build.mjs`, `ORDEN.SCS` (23 modulos, orden de ESPEC-CONTENIDO) y `CANT.SCS` (iguales a SAA); `app/index.html` carga `data/scs.js`. Sin banco SCS (`contenido/preguntas/SCS/` vacio): los simulacros salen de los 115 mini examenes (por dominio SCS-1..6: 19/8/30/15/27/16 preguntas) y la medicion en frio dice «Faltan 65 preguntas nuevas». Tiempos por la regla de examen sin tabla propia (`cfgDe` en sim.js): dominio 39 min, medio 85, completo y medicion 170.

**Prueba (Edge headless por CDP, `scs-test.mjs` en tmp del job):** 41/41 comprobaciones, 0 errores de consola. Inicio con CLF, SAA y SCS activos (0 de 23 en SCS, solo DVA «Proximamente»); recorrido de 23 nodos en el orden SCS, ninguno «En preparacion»; leccion completa (iam) hasta encender el edificio; cheat-sheet y estadisticas con los 6 dominios y sus pesos; simulacros bloqueados «1 de 17», por dominio, medio (33) y completo (65) con revision de falladas, medicion «Faltan 65 preguntas nuevas»; avance de CLF y SAA identico (JSON igual) tras estudiar y simular SCS y tras recargar. `node --check` de cada `.js` de app/data y de build.mjs; `node tools/build.mjs --estricto` sin errores.
Pendiente: banco SCS y medicion reservada; el estudio de SCS no tiene prueba de importar/exportar ni del boton ES (no cambiaron).
**SCS medicion en frio y pruebas pendientes (2026-12-10):** `contenido/preguntas/SCS/medicion-frio-1.json` = 65 preguntas SCS-MF1-01..65 (10/9/12/13/12/9 = cuotas por peso, 13 Select TWO, 23 modulos, solape max 44 % contra minis). Prueba Edge headless por CDP (`scs-b.mjs` en tmp/scs-mf del job): 43/43 comprobaciones, 0 errores de consola. Exportar con avance en CLF/SAA/DVA/SCS -> importar en navegador limpio conserva los 4 examenes (el import solo agrega los valores vacios `elegida: ""` y `rep: false` a items viejos); boton ES alterna enunciado y opciones en mini de leccion, mini directo, simulacro por dominio y medicion, conservando la opcion elegida; medicion armada con 65 (10/9/12/13/12/9, ids SCS-MF1, ninguna en todasQ), cronometro 170:00, termina como Listo para agendar y deja Faltan 65 despues; CLF/SAA/DVA intactos.

## DVA (2026-12-10)

DVA-C03 activo junto a CLF, SAA y SCS (paso X5): `ACTIVOS = ['CLF', 'SAA', 'SCS', 'DVA']` y, en `tools/build.mjs`, `ORDEN.DVA` (24 modulos, orden de ESPEC-CONTENIDO) y `CANT.DVA` (iguales a SAA); `app/index.html` carga `data/dva.js`. Ya no queda ningun examen en «Proximamente». Contenido: 24 lecciones, 270 preguntas de banco (264 usables en simulacros: DVA-1=92, DVA-2=50, DVA-3=54, DVA-4=68), 120 mini examenes; 106 elementos_nuevos integrados en analogias.json (6 omitidos por ya existir). Sin banco de medicion DVA: la medicion en frio dice «Faltan 65 preguntas nuevas».
Correcciones al activar: el build acepta `estado: "fuera_alcance"` (equivale a la marca `fuera_alcance: true`; DVA-T3-51 y DVA-T4-19 lo usan; T4-19 ya no lleva el campo aparte); 3 lecciones DVA (cicd, ia-ml, sdk-cli-apis) llevaban la `imagen` con tildes y se igualaron a analogias.json.

**Prueba (Edge headless por CDP, `dva-test.mjs` en tmp del job):** 46/46 comprobaciones, 0 errores de consola. Inicio con CLF, SAA, SCS y DVA; recorrido de 24 nodos en orden, ninguno «En preparacion»; leccion completa (iam); cheat-sheet y estadisticas con 4 dominios (30/26/22/22); simulacros por dominio (15), medio (33) y completo (65) con revision de falladas; repaso con las falladas; boton ES; medicion en frio «Faltan 65 preguntas nuevas»; avance CLF/SAA identico. `node tools/build.mjs --estricto` sin errores.
Pendiente: banco DVA de medicion; practica-test-5 (en curso aparte) entrara al siguiente build; importar/exportar no probado.

## Fallos de Tutorials Dojo al repaso (2026-12-10)

Boton opcional en la pestana **Repaso** de cada examen: «Agregar mis fallos de Tutorials Dojo al repaso (N)». Nunca se aplica solo.
- **Datos:** `tools/build.mjs` agrega `fallosTH` (lista de ids) al `app/data/<examen>.js` cuando algun banco `practica-*.json` trae `resultado_hector` = `incorrecta` u `omitida` (hoy solo existe `correcta`/`incorrecta`). Excluye retiradas, fuera de alcance y la medicion reservada. Hoy: CLF 0 (sus JSON no traen `resultado_hector`, sin boton), SAA 52, SCS 0, DVA 83.
- **App (`core.js`, `screens.js`):** `EA.agregarFallosTH()` crea, para cada id sin item en el perfil, un item de fallada hoy (`vistas 1, aciertos 0, ultimo 'fail', nivel 0, prox hoy, th: true`): vence hoy y, como cualquier fallada, vuelve a 1 dia si se falla otra vez. Pide confirmacion. Idempotente: no toca preguntas que ya tienen item (se hayan fallado o acertado en la app) y deja `P.ex[<ID>].th` = fecha; despues el boton se reemplaza por «Ya agregados al repaso (fecha)». Solo afecta al perfil y examen abiertos.
- **Compatibilidad:** campos nuevos opcionales `ex[<ID>].th` (fecha) e `items[id].th` (true); `saneaEx` los conserva, asi que exportar/importar los mantiene; un perfil sin ellos (v1 o v2 anterior) funciona igual y ve el boton. Sin cambio de version de perfil. Efecto a tener en cuenta: esos items cuentan como «vistos, fallados» en las estadisticas por dominio.
- **Prueba:** Edge headless por CDP (`th-test.mjs`, tmp del job): 17/17 comprobaciones, 0 errores de consola. Perfil nuevo → boton con N correcto por examen (contado aparte en los JSON) y sin boton en CLF/SCS → agregar en SAA: «Repaso de hoy» 0 → 52, boton pasa a «Ya agregados» → segunda vez 0 agregadas → pregunta con avance previo (DVA) no se pisa → otro perfil sin cambios → export trae `th` y se conserva al importar sin re-agregar → perfil v1 abre bien → 4 examenes × 5 pestanas sin errores. `node --check` de los `.js` y `node tools/build.mjs --estricto` OK.

## Glosario de siglas (2026-12-10)

Toda sigla que muestra la app sale con su nombre completo y que es, siempre (cada aparicion), en ingles y en espanol: «S3 (Simple Storage Service: guarda archivos como objetos)». El contenido (lecciones, preguntas, analogias) NO se edita: se expande al renderizar.
- **Datos:** `contenido/glosario.json` = `{ "SIGLA": { "nombre": "nombre oficial en ingles", "que": "que es/hace, en espanol, 3-7 palabras", "por_confirmar": true? } , "_ignorar": [tokens en mayusculas que no son siglas] }`. Hoy 351 siglas (2 por confirmar: JA3, JA4) y 206 ignoradas (ruido: AWS, nombres de examen, unidades, palabras en mayusculas como TWO/NOT/MOST, verbos HTTP/SQL). **AWS no se expande** (7 000+ apariciones, ensucia los nombres de servicio). Claves compuestas: `CI/CD`, `PCI DSS`, `AD FS`, `Standard-IA`, `One Zone-IA`.
- **Build:** `tools/build.mjs` valida el glosario (cada sigla necesita nombre y que) y escribe `app/data/glosario.js` (`window.DATA_GLOSARIO`). Con o sin `--estricto` AVISA (nunca error) de las siglas que aparecen en el contenido y no estan en el glosario ni en `_ignorar`: sirve para futuras certificaciones (agregar la sigla, o ponerla en `_ignorar` si es ruido).
- **App (`app/js/glosario.js`, cargado tras `screens.js`; `app/index.html` carga `data/glosario.js`):** un `MutationObserver` sobre `#app` recorre los nodos de texto nuevos y agrega `<span class="sg"> (nombre: que)</span>` despues de la sigla (estilo `.sg`: 72 % de opacidad, 0.9em). Cubre enunciados, opciones, tarjetas, explicaciones, reglas, cheat-sheet y el boton ES, sin tocar el render de cada pantalla. Palabra completa (acepta plural «APIs»); no expande dentro de `code`, `pre`, `a`, `svg`, campos de texto ni `.noexp`; no toca `SAA-C03`, `SSE-KMS`, `S3Bucket`, ARN ni URLs; no duplica si el nombre ya esta junto a la sigla («Amazon S3 (Simple Storage Service)» o «Identity and Access Management (IAM)»). Excepciones: «SageMaker AI», «la RAM» (memoria). La evaluacion de respuestas usa letras/ids (`data-k`), no el texto, asi que no cambia.
- **Efecto:** los textos crecen (tarjeta +70 a +150 %, enunciado +20 a +300 % segun cuantas siglas tenga). Rendimiento: 800 textos de un examen se procesan en ~13 ms.
- **Prueba (2026-12-10)**, Edge headless por CDP (`gl-test.mjs` en tmp del job): 44/44 comprobaciones, 0 errores de consola. Una tarjeta y una pregunta de cada examen (CLF, SAA, SCS, DVA) con las siglas expandidas (tarjetas 13/18/17/28 expansiones, >= lo esperado por datos; invariante: ninguna de 32 siglas muestreadas queda sin expandir), pregunta en ingles y con el boton ES (letras iguales, texto base sin cambios, vuelve a ingles), no duplica cuando ya viene el nombre, code/enlaces/ARN/URL intactos, lecciones completas respondiendo bien, simulacro por dominio (con fallos: 10/15), medio, medicion en frio, cheat-sheet, repaso, estadisticas e inicio. `node --check` y `node tools/build.mjs --estricto` OK.

## Version unica para zip y artifact (2026-12-14)

Una sola version de `app/` sirve abierta local (zip, `index.html` por `file://`) y publicada como artifact de claude.ai. Adaptaciones, todas con caida a lo de siempre:
- **Confirmar propio:** `EA.confirmar(texto)` (`js/core.js`) devuelve una promesa y muestra un dialogo en la pagina (`.modal-bg`/`.modal`, Escape o clic fuera = cancelar). Reemplaza todos los `confirm()` nativos (`main.js` `nav`, `quiz.js` salir/finalizar, `screens.js` Tutorials Dojo, importar, borrar perfil) porque el iframe del artifact bloquea los dialogos nativos. En local funciona igual.
- **Exportar avance/tarjeta:** `descargar()` (`js/screens.js`) usa la capacidad `downloads` solo si existe `window.claude.use`; si no, el enlace `<a download>` con Blob de siempre. Devuelve `false` si el usuario cancela y los botones muestran el error en vez de fallar callados. Al publicar el artifact hay que declarar la capacidad `downloads`.
- El storage ya caia a memoria con aviso (`EA.Store`, sin cambios). El `index.html` publicado solo agrega el envoltorio de la plataforma; no es parte del repo.
- **Glosario:** el repo conserva la version en linea «SIGLA (nombre: que)»; el artifact publicado tenia otra (sigla subrayada con tooltip y bloque «Glosario» al pie). No se trajo: es otro diseno, no una adaptacion. Si se publica desde el repo, el artifact pasa a la version en linea.
- **Prueba (Edge headless por CDP):** 29/29 comprobaciones, 0 errores de consola, 0 `confirm()` nativos: salir a mitad de leccion y de simulacro con dialogo propio (Cancelar, clic fuera, Escape, Si), Finalizar, exportar/importar avance con reemplazo confirmado, borrar perfil, glosario, boton ES y recorrido de CLF, SAA, SCS y DVA.

**Opciones barajadas al azar (2026-12-14)**: cada vez que se muestra una pregunta tipo examen (mini examen, practica, repaso, regreso relampago, simulacros por dominio/medio/completo, medicion en frio) sus opciones se barajan (Fisher-Yates, `Math.random`) y las letras visibles A, B, C... se reasignan por posicion. El contenido (JSON/data) no cambia: todo es en render, en `app/js/quiz.js` (bloque entre `/*SHUF-INI*/` y `/*SHUF-FIN*/`: `ordenarOpciones`, `mapaLetras`, `reescribirLetras`; expuesto como `EA.Quiz.barajar`). El id estable de cada opcion es su letra ORIGINAL: `data-k`, seleccion, calificacion, `cor`, distractores, `items[id].elegida` y avances ya guardados usan siempre la original; solo el texto de la letra visible (`<b>`, «elegiste X)», «Por que tu opcion no era», lista de distractores) usa la nueva. El orden se fija al abrir la pregunta, asi que el boton ES no lo cambia. En un simulacro el orden se fija la primera vez que se muestra cada pregunta (volver atras la deja igual) y se guarda en `det[i].ord`; la revision de falladas lo reusa (misma disposicion con la que se respondio). Las opciones tipo «All/None of the above», «Todas/Ninguna de las anteriores», «Todas las opciones dadas...» quedan al final. Las explicaciones, distractores y reglas que nombran una letra se reescriben al renderizar solo con patrones claros (`opcion/opciones/option/respuesta/letra X [y Y]`, `(X)`, `Igual que X`, `Mismo problema que X`, `la correcta X`, `la X`, `por eso X`, `Entre X y Y: ...`) y solo si la letra es clave de la pregunta: hoy son 16 preguntas (SAA 7, DVA 8, 1 de leccion); el resto de letras sueltas (cuenta A/B, plan B, registro DNS A, SSE-C, C++, AZ A) no son opciones y no se tocan. Una pregunta nueva con otro giro («el literal B») no se reescribe: usar uno de esos patrones en el contenido. Prueba sin navegador: `node` sobre la logica pura (tmp del job). No se probo en Edge.

## Avance del grupo (artifact) (2026-12-15)

Solo dentro del artifact de claude.ai; en el zip y en GitHub Pages no existe (sin `window.claude.use`, `js/compartido.js` termina sin hacer nada ni mostrar nada).
- **Capacidades:** `db` (regla `avance`: leer `view`, escribir `interact`), `user` (para `user.id()`) y `downloads` (la de siempre). Quien solo tiene acceso de lectura ve el ranking pero no puede subir su resumen (la plataforma no le deja escribir).
- **Que se comparte:** un resumen por perfil en `avance/<idUsuario>__<hash(nombre de perfil)>`: nombre, emoji, nivel, rango, XP, racha, % y "listo" por examen, ultimo simulacro (examen, fecha, %), fecha de ultima actividad. Nunca respuestas, preguntas ni razones. Se arma con `EA.tarjetaDe` (expuesto desde `screens.js`). Sin identidad de usuario (`user.id()` nulo) no sube nada, solo muestra.
- **Cuando sube:** al volver al inicio y, con retraso, tras cada `EA.guardar` (fin de leccion, simulacro, repaso...), como maximo 1 escritura por minuto y solo si el resumen cambio. Todo en try/catch: si falla, la app sigue igual.
- **Ranking:** tarjeta «Avance del grupo» en el inicio (aparece solo con runtime) que abre la pantalla `grupo`: todos los resumenes por XP, % por examen, racha, ultimo simulacro y actividad, en vivo (`onSnapshot`), solo lectura. Boton «Dejar de compartir mi perfil» (borra su documento y recuerda la decision en `estudioaws:grupo-off:<perfil>`) y «Volver a compartir».
- **Seguridad:** todo texto de la db se sanea (longitud, tipo numerico) y se escapa antes de pintarlo. Un Contributor podria sobrescribir el resumen de otro: se acepta por ser un ranking de estudio.
- **Prueba:** `node --check`, `build.mjs --estricto` OK y prueba node con stubs (sin runtime no registra pantalla ni cambia `EA.ir`; con runtime sube 1 resumen y escapa HTML de la db). No se probo con el runtime real.

## Mapa con niebla (2026-12-15)

El recorrido de cada examen (CLF, SAA, SCS, DVA) esta pensado para motivar: se ve lo logrado y el camino inmediato, nunca cuanto falta.

- **Visibles:** todos los temas conquistados (dominados, tambien los saltados con examen directo), el tema actual (primero sin dominar) y 2 mas (`EA.NIEBLA_EXTRA` en `srs.js`). Lo demas es niebla: hasta 3 nodos/edificios difuminados (`.niebla`, `aria-hidden="true"`, no clicables, sin nombre ni numero; la cantidad dibujada no depende de cuantos quedan) y el texto «Mas camino por descubrir…». Los modulos «en preparacion» no cuentan para la ventana.
- **Contador en positivo** (`EA.logros()`): «X temas conquistados · Y preguntas respondidas» en el recorrido, en la cabecera del examen y en la tarjeta de cada examen del inicio. Se quitaron «N de M modulos», el % y las barras de lo que falta; el % por dominio sigue en Estadisticas. El bloqueo de Simulacros conserva su logica (70 %) pero el texto dice «ya llevas N temas conquistados» sin umbral.
- **Animacion:** al volver al recorrido, los nodos que antes no estaban visibles entran con `.revela` (blur 8px a 0, 0,9 s). Se compara con lo dibujado antes en la sesion (`EA.ui.vistos`). `prefers-reduced-motion` la desactiva. Usa las variables de color, asi que sirve en tema claro y oscuro.
- **Hito de zona:** zona = dominio del examen; esta completa cuando todos los modulos con leccion que lo tocan (`lecciones[id].dominios`) estan dominados (`EA.zonasCompletas()`). Al dominar un modulo (`lesson.js`, `dominado()`), `EA.zonasNuevas()` marca la zona en `P.ex[ID].zonas = { <dominio>: 'AAAA-MM-DD' }` y celebra una sola vez: banner «¡Zona X completa!», toast, sonido y confetti (sin confetti con reduced-motion). Las zonas completas aparecen como chips en el recorrido.
- **Compatibilidad:** `zonas` es un campo mas del avance por examen (se sanea en `saneaEx`, viaja en exportar/importar). Un perfil sin el campo (v1 o v2 anterior) arranca con `{}`; si ya tenia una zona completa, se marca en silencio al dominar el siguiente modulo (no se celebra retroactivamente).
- **Glosario:** el `MutationObserver` no cambia; los nodos de niebla no tienen texto util.
- **Prueba (sin navegador):** `tmp/niebla/prueba.mjs` (stubs en `vm`) comprueba por examen: 3 visibles al inicio, ventana tras cada modulo, sin niebla al terminar, contador, hito una vez por dominio, zonas tras importar, perfil v1 y modulo saltado.

## Guia y rutina (2026-12-15)

La app explica su metodo y propone una rutina diaria. Todo sale del metodo de `docs/PLAN.md` y `docs/ESPEC-APP.md`; nada nuevo.

- **Guia «Como estudiar»** (`P0.guia` en `js/rutina.js`): boton ❓ en la barra superior (junto al de perfil, `index.html` + `main.js`) y se abre sola la primera vez que un perfil entra al inicio. Dice: (1) leccion = analogia → tarjetas → practica → mini examen de 5 que se hace de una vez, 80 % conquista el tema; (2) Repaso de hoy = unico repaso, 1-3-7-14-30 dias, fallo vuelve a 1; (3) Cheat-sheet #nocturno / ✓ / #dominada; (4) Simulacros al 70 % de temas, escalones con sus metas (las lee de `EA.Sim.CFG`); (5) Medicion en frio y regla de decision (≥80 % agendar, 70-80 % una semana mas de repaso dirigido, <70 % repaso dirigido y re-diagnostico). Lo que pasa al salir segun el codigo: a mitad de las tarjetas se guarda el paso y la tarjeta (`ms.paso/pos`, «Continuar la leccion»); el calentamiento «¿Que sabes?» y el mini examen empiezan de nuevo (las respuestas del mini ya dadas si quedan en el repaso); un simulacro a medias no se guarda.
- **Tarjeta «Tu rutina de hoy»** (arriba del inicio, `EA.Rutina`): cada dia «Repaso de hoy (N)» y «1 leccion (15-20 min)»; desde las 19:00 «5 min de Cheat-sheet #nocturno» (boton que abre el cheat-sheet filtrado en #nocturno + «Hecho»); el domingo «Repaso semanal». Con simulacros abiertos: simulacro por dominio de la zona mas debil (dominio con menor % de `EA.statsDominios`, el mismo calculo de Estadisticas) + boton al semaforo; con simulacros cerrados: «Repaso de hoy completo + vuelve a hacer el mini del tema con peor resultado» (menor «mejor mini» entre los intentados). Aviso destacado el domingo y de noche. La zona/tema se calculan sobre el ultimo examen estudiado (`P.ultimoExamen`).
- **Cuando se marca ✅:** repaso = 0 vencidas o tanda de repaso terminada hoy; leccion = mini examen terminado hoy (cualquier nota) o tarjetas terminadas hoy (llegar a «Pares»).
- **Marcas por perfil** (`P.guia` fecha de la guia; `P.rut` = `{repaso, leccion, noche, semanal}` con fechas; `semanal` guarda el lunes de la semana): se sanean en `completar()` (core.js), viajan en exportar/importar y un perfil viejo sin ellas arranca vacio (la guia se abre una vez). «Hecho» de la noche: +5 XP una vez por dia; del domingo: +20 XP una vez por semana (`EA.Rutina.hecho`, sin duplicar XP).
- **Ayudas de una linea** (`.hint`): inicio de cada mini examen («N preguntas, de una vez; 80 % conquista el tema», solo en la primera pregunta, via `cfg.ayuda` de `Quiz.iniciar`), pestanas Repaso, Cheat-sheet, Simulacros (y bloqueo al 70 %) y Medicion en frio.
- **Prueba (sin navegador):** `node --check` de todos los js, `node tools/build.mjs --estricto` OK y prueba node con stubs (`tmp/guia/prueba.mjs` del job): guia una sola vez, rutina de martes manana, noche y domingo noche, marcas una vez por dia/semana, XP sin duplicar, perfil viejo, export/import. No se vio en un navegador real (maquetacion, anchos de 360 px, tema oscuro).

## Version en ingles (2026-12-26)

- Botón «Español | English» en perfiles y Perfil (`EA.aj.lengua`, por dispositivo). Mismo perfil y mismo avance. De fábrica: español, y entonces no se baja ni corre nada del inglés.
- `js/ingles.js` carga `data/en/base.js` y traduce los menús al pintarse (el código de las pantallas sigue en español). Un texto nuevo de menú se agrega en `contenido/en/menus.txt` (`#` = número, `{}` = cualquier texto); la prueba t36 avisa si falta alguno.
- El contenido va en `contenido/en/<EX>/`, ligado a la huella del texto español: si se corrige el español, esa traducción deja de usarse y vuelve a salir como pendiente en `node tools/ingles.mjs estado`. Cómo traducir: `contenido/en/GUIA.md`.
- Un examen entra al inglés desde su primera lección completa; lo que falte sale en español con un aviso.

## Iconos (2026-12-27)

- `js/iconos.js`: el codigo de las pantallas sigue escribiendo un emoji al principio del texto; al pintarse, en botones, pestañas, etiquetas y secciones se cambia por un dibujo de Lucide (licencia ISC), y en los titulos solo se quita. Un emoji que no este en su lista se queda.
- Conservan emoji: explicaciones, avisos, racha, insignias, perfiles, «Dudo» y el mapa. Prueba t37.

## App instalable (2026-12-27)

- Se instala desde https://andrelau11.github.io/estudio-aws/app/ (main). Piezas: `manifest.webmanifest`, `img/`, `sw.js` y `js/instalar.js` (tarjeta en Perfil y en la pantalla de perfiles). Avance: Exportar / Importar; no comparte avance con el artifact.
- `sw.js`: con internet pide lo ultimo y guarda copia (sin cambios responde 304, unos 14 KB por apertura); sin internet, con la red colgada o el servidor caido usa la copia. Con datos moviles (Android lo dice; iPhone no) o con «Actualizar solo cuando yo lo pida» usa lo guardado. «Actualizar ahora» lo pide todo.
- La app pesa 238 KB comprimida; todos los examenes, unos 5 MB. Prueba t38; prueba en Edge real apagando el servidor.
- Al llevarla al artifact: quitar de `index.html` las lineas de manifest, iconos y theme-color, y no subir `sw.js` ni `img/`.

## Pomodoro del repaso semanal (2026-12-28)

- 25 min de estudio; al sonar espera a que termines la pregunta y leas la explicacion; al pasar a la siguiente, 5 min de descanso (siempre 5, sin preguntas extra). Viene encendido (`EA.aj.pomoSem`), aparte del de las lecciones (`EA.aj.pomo`). Usa el mismo `js/pomo.js` con `EA.Pomo.SEM`. Prueba t39.

## Mantenimiento de certificaciones ganadas (2026-12-29)

- En Perfil se marcan las certificaciones ya ganadas; en el inicio salen 10 preguntas al dia que las mezclan (`js/mantener.js`, estado en `P.mant`).
- **Inicio con examen elegido** (`js/inicio.js`): cabecera con el examen y el dibujo del tema que sigue, boton grande, lista del dia y una lista con lo demas. El paso que ya es el boton grande no se repite. Carrera, meta, insignias y cambio de perfil viven en Perfil.
- Va aparte de los examenes: no toca temas, repaso, estadisticas ni cual es «su examen». Si suma a racha, XP y meta del dia.
- Solo usa preguntas con explicacion facil (del banco de DVA ninguna la tiene todavia: de DVA salen las de los mini examenes). Las compartidas entre examenes salen una vez.
- El examen y la tecnologia se muestran solo despues de responder. Las falladas vuelven al dia siguiente; las acertadas, a los 7, 21, 60 y 120 dias. Prueba t44.

## Examenes que no son de AWS (2026-12-30)

- Primer caso: Terraform Associate (`TFA`), 13 lecciones con modulos propios `tf-*` y el ambiente "La otra constructora". En el inicio va en el grupo "HashiCorp" (`nivelDe` en inicio.js).
- `EA.sinMarca` quita "AWS Certified" o "HashiCorp Certified:" del nombre. `aprobacion: null` en examenes.json = no se publica la nota; "¿Estoy listo?" lo dice.
- `EA.t` conserva la sangria al inicio de cada linea (HCL). Las opciones True/False no se barajan.
- Letras en las explicaciones: al barajar tambien se reescribe "Por eso gana: B y E" (en ingles, "Why it wins"); antes quedaba la letra original en unas 600 preguntas. Lo vigila `t45-terraform.js` con todas las preguntas.

## Rutas prácticas y carreras (2026-12-30)

- Una ruta práctica no tiene examen oficial. Primer caso: Linux y redes (`LNX`), 18 lecciones con módulos `lnx-*` y el ambiente "El gran hotel". Las preguntas van en español porque se practica para el trabajo.
- `EA.esRuta(id)` la reconoce por el nombre ("Ruta práctica: …"). Con ella la app dice "Tu ruta", "Recuerda" y no pide fecha de examen; los simulacros terminan en el completo, sin medición en frío.
- "¿Qué quiero ser?" (`js/carreras.js`, estado en `P.carrera`): cada carrera es una lista de exámenes y rutas en tres tramos. Un paso sin lecciones sale "Próximamente" y se activa solo cuando existe un examen con ese id. "Sigue este" es el examen con fecha si pertenece a la carrera; si no, el primero sin terminar.
- También son rutas Git (`GIT`, 5 lecciones), Python (`PY`, 8) Trabajar con IA (`IA`, 7), Windows (`WIN`, 10; módulos `win-*` e `iis-*`), Docker y Kubernetes (`K8S`, 10), GitHub Actions (`GHA`, 5), Prometheus y Grafana (`OBS`, 5) y Costos (`COS`, 4).
- Terraform Associate (`TFA`) tiene un banco propio de 60 preguntas en inglés, escrito desde los objetivos públicos y la documentación oficial: `contenido/preguntas/TFA/practica-original-1.json`.
- Terraform Infrastructure Engineer Professional (`TFP`, examen 002, Terraform 1.15): 19 lecciones que suben de nivel sobre `TFA`. Trece reutilizan sus módulos `tf-*` y seis son nuevos; ambiente "La gran obra". Banco propio: `contenido/preguntas/TFP/practica-original-1.json`. HashiCorp no publica cuántas preguntas trae ni los pesos: los 60 y los porcentajes de la app son valores de trabajo.
- Pruebas: t46 (carreras) y t47 (las rutas prácticas: ninguna marca de código a la vista).
