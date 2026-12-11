# Especificacion de la app — EstudioAWS

App de estudio offline, un solo paquete (.zip). Se abre con doble clic en `app/index.html` (protocolo file://) en Chrome/Edge de Windows. Sin servidor, sin internet, sin CDNs: todo inline o en archivos locales. Uso: Hector y sus hermanos, cada uno con su perfil.

## Restricciones tecnicas

- HTML + CSS + JavaScript vanilla, sin frameworks ni build obligatorio para el usuario final.
- file:// no permite `fetch()` de JSON: el contenido se empaqueta como JS (`app/data/*.js` que asignan `window.DATA_CLF = {...}`). Un script `tools/build.mjs` (Node, que Hector si tiene) arma esos archivos desde `contenido/**.json` y corre el validador. Los hermanos solo reciben `app/` ya armado.
- Avance en `localStorage` con try/catch, una clave por perfil (`estudioaws:perfil:<nombre>`). Exportar / importar avance (.json descargado / input file). La app debe funcionar aunque localStorage falle (avisar).
- Sonidos con WebAudio (sin archivos), volumen general `VOL=4` (Hector lo pidio asi, ver `app/muestra.html`). Boton silenciar.
- Claro/oscuro con tokens CSS en `:root` y `prefers-color-scheme`. Usable a 360px de ancho.
- Referencia visual y de mecanicas: `app/muestra.html` (ya aprobado por Hector: flujo de respuesta con Seguro/Dudo/No se que envia, reconsolidacion obligatoria al fallar, XP flotante, combo, cofres, racha, anillo de meta, mapa de ciudad, confeti, sonidos). Mantener ese estilo.

## Entradas de datos (fuentes)

- `contenido/analogias.json` — modulos, imagen y elementos (mapa de la ciudad, chips).
- `contenido/examenes.json` — examenes, dominios, pesos, tiempos. Solo CLF esta activo; SAA y DVA se muestran como "Proximamente" (bloqueados).
- `contenido/lecciones/CLF/<modulo>.json` — formato en `docs/ESPEC-CONTENIDO.md`.
- `contenido/preguntas/CLF/*.json` — banco de simulaciones (formato de `practica-intento6.muestra.json`; preguntas con `estado: "retirada"` no se usan; `fuera_alcance: true` solo en practica opcional).

## Pantallas

1. **Perfiles**: elegir o crear perfil (nombre + emoji). Recordar el ultimo.
2. **Dashboard principal**: tarjetas de examenes (CLF activo con su % de avance; SAA, DVA bloqueados "Proximamente"). Encima: racha, nivel/rango, XP, meta del dia, aviso de racha en riesgo, "Repaso de hoy (N)".
3. **Dashboard del examen (CLF)**:
   - **Parte 1 — Recorrido por la ciudad**: camino de modulos en orden (tipo Duolingo). Estados: bloqueado / disponible / en curso / dominado (edificio encendido). El siguiente se desbloquea al terminar el anterior (mini examen >= 80 %). Permitir "saltar con examen" (mini examen directo) para quien ya sabe.
   - **Parte 2 — Simulacros**: bloqueada hasta 70 % de modulos dominados. Escalones: por dominio (15 preg / 20 min, meta 70 %) -> medio (33 / 45 min, meta 75 %) -> completo (65 / 90 min, meta 80 %) -> medicion en frio (65 nunca vistas, meta 80 % = "Listo para agendar"). Cada escalon se desbloquea al pasar el anterior. Si no hay suficientes preguntas no vistas para la medicion en frio, mostrar "Faltan N preguntas nuevas" en vez de armarla con vistas.
   - **Repaso de hoy**: tarjetas/preguntas vencidas del repaso espaciado.
   - **Cheat-sheet**: reglas de los modulos dominados, con estados #nocturno / ✓ / #dominada.
   - **Estadisticas**: % por dominio (ponderado por peso), errores por tipo (lectura/concepto/par), semaforo por modulo.
   - Mapa de la ciudad.
4. **Leccion (modulo)**: 1) ¿Que sabes? (calentamiento, no cuenta nota, con seguridad) -> 2) tarjetas (una por pantalla, la analogia primero, el concepto despues) con preguntas de practica libre intercaladas (`despues_de`): el usuario escribe, revela la respuesta modelo y se autocalifica ✅/❌ con la pregunta "¿con esto habrias elegido la opcion correcta?" -> 3) pares que se confunden -> 4) mini examen (5) -> resultado: >=80 % enciende el edificio y agrega sus reglas al cheat-sheet; <80 % ofrece repasar tarjetas y reintentar -> 5) avance del siguiente (teaser).
5. **Pregunta tipo examen** (mini examen, simulacros, repaso): igual a la muestra. En simulacros/medicion: sin explicaciones hasta el final, con cronometro (en los ultimos 10 min late mas rapido y cambia de color), resultado por dominio y regla de decision (>=80 % agendar; 70-80 % una semana mas de repaso dirigido a los modulos mas flojos; <70 % repaso dirigido + re-diagnostico). Revision de falladas al final con reconsolidacion.

## Motor de repaso

Un solo motor: cada item (pregunta o practica libre) tiene intervalo 1 -> 3 -> 7 -> 14 -> 30 dias; fallo vuelve a 1. Intercalado: no mas de 2 seguidas del mismo modulo. Guardar por item: veces vista, aciertos, ultimo tipo_error, razonamiento escrito.

## Enganche (todo premia el metodo)

XP: acierto 10 (+5 si "seguro"), reconsolidacion escrita 5, tarjeta leida 2, practica libre 5, leccion completada 30, edificio encendido 50, escalon de simulacro aprobado 100. Combo x1.5 (3) / x2 (5). Cofre sorpresa 25 %. Niveles con rangos (Turista, Inquilino, Vecino, Comerciante, Constructor, Arquitecto, Concejal, Alcalde). Racha diaria + aviso de racha en riesgo + 1 "congelador de racha" que se gana cada 7 dias. Meta diaria elegible (10/20/30 min o N preguntas). Insignias (primer modulo, 7 dias seguidos, mapa 50 %, primer simulacro aprobado, Listo para agendar). "Una ronda mas (2 min)". Si lleva 2+ dias sin entrar: "regreso relampago" de 3 preguntas falladas. Tarjeta de progreso exportable para comparar entre hermanos (importar tarjetas de otros -> ranking local, sin internet).

## Entregables

- `app/index.html` (+ `app/js/*.js`, `app/css/*.css` si conviene), `app/data/*.js` generados.
- `tools/build.mjs`: lee contenido, valida (JSON valido; modulos existen en analogias.json; ids unicos; correctas dentro de opciones; cantidades de la especificacion) y genera `app/data/`. Imprime resumen y errores.
- `docs/APP.md`: como abrir, como regenerar datos (`node tools/build.mjs`), como empaquetar el zip.
