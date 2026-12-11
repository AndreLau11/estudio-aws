# EstudioAWS — plan

App de estudio offline para CLF-C02, SAA-C03 y DVA-C02. Uso personal y familiar. Solo PC por ahora (opcion A): se entrega como .zip, se abre `index.html`, el avance queda por perfil en el navegador de ese PC, con exportar/importar avance.

## Reglas de contenido

1. **Una analogia por modulo, siempre la misma, en los tres examenes.** Fuente unica: `contenido/analogias.json`. Dos modulos nunca comparten imagen.
2. Si una pregunta cruza modulos, cada parte usa la imagen de su modulo.
3. Un servicio o concepto nuevo se agrega primero en `analogias.json` y despues se usa.
4. Un validador rechaza explicaciones que usen elementos de otro modulo.
5. Cada pregunta lleva: examen, dominio, modulo(s), escenario, opciones, correcta, frase clave, por que falla cada distractor, regla de examen (`condicion -> respuesta; contraste`).

## Metodo (de la skill tecnicas-estudio-productividad)

- Fases: diagnostico (seguro/dudo/no se) -> semaforo por modulo -> repaso dirigido -> medicion en frio (formato real del examen).
- Regla de decision: >=80 % agendar; 70-80 % una semana mas de repaso dirigido; <70 % repaso dirigido y re-diagnostico.
- Al fallar: reconsolidacion (escribir por que elegiste esa opcion) antes de ver la correcta; `tipo_error` = lectura / concepto / par.
- Recuerdo libre con nota binaria: "¿con esto habrias elegido la correcta?".
- Un solo motor de repaso espaciado: 1 -> 3 -> 7 -> 14 -> 30 dias; fallo vuelve a 1.
- Intercalado: no mas de 2-3 seguidas del mismo modulo.
- Cheat-sheet de reglas con estados `#nocturno` / ✓ / `#dominada`.

## Alcance actual

Solo CLF-C02 (decision de Hector 2026-12-08). SAA y DVA despues.

## Enganche (gamificacion)

Premiar el metodo, no la velocidad: XP por acertar (+ bono si "seguro"), por escribir la reconsolidacion y por cumplir la meta diaria. Racha diaria con aviso de perdida, combo x1.5/x2, cofres sorpresa (recompensa variable), niveles con rangos de la ciudad, anillo de meta diaria, mapa de la ciudad que se enciende por modulo dominado, sonidos (WebAudio, sin archivos), confeti, "una ronda mas" de 2 min. Prototipo: `app/muestra.html`.

## Fases de construccion

| Fase | Que | Estado |
|---|---|---|
| F0 | Modulos y analogias (`contenido/analogias.json`), examenes y pesos (`contenido/examenes.json`) | Propuesta, falta aprobacion de Hector |
| F1 | Importar simulaciones de `simulaciones/` -> `contenido/preguntas/*.json`, etiquetar, validar, quitar duplicados. Primero una de muestra | Esperando archivos |
| F2 | Perfiles, estudio por modulo, practica con reconsolidacion, repaso espaciado, exportar/importar | Pendiente |
| F3 | Diagnostico, semaforo, repaso dirigido, modo examen cronometrado, regla 80/70 | Pendiente |
| F4 | Cheat-sheet, Pomodoro, puntos | Pendiente |

## Carpetas

- `contenido/` — analogias, examenes, preguntas, material (fuente de verdad del contenido).
- `simulaciones/` — archivos originales de Hector (no se publican).
- `app/` — la aplicacion (F2 en adelante).
- `docs/` — este plan.
