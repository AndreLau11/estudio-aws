# Encargos listos — pasos pendientes (preparado 2026-12-09)

Uso: en un chat nuevo decir **"Retoma EstudioAWS <CERT> <PASO>: lee docs\ENCARGOS.md y docs\PROGRESO.md"** (ej. "Retoma EstudioAWS SCS X3-S2").
Claude copia el encargo de abajo, reemplaza <CERT>/<GRUPO>/etc., da el costo estimado, espera el OK y lo lanza al ejecutor del chat (si no hay ninguno, abre UNO: exec-sonnet-high). Despues marca [x] en PROGRESO.md con el consumo reportado.

## Por que un chat nuevo por paso pesado

Medido 2026-12-09: el mismo agente continuado recarga su historial (SCS X0+X1 134k; X2 154k; DVA X2 165k aunque X2 era trabajo de 5-8 acciones). Lecciones y bancos son pesados: abrirlos en un chat nuevo hace que el agente arranque sin historial. Dentro del chat se sigue usando un solo agente.

## Reglas que van en TODOS los encargos (pegar al final)

```
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario (ids, 1-2 ejemplos).
Respaldo previo en C:\Users\hector.lau\.claude\jobs\<JOB>\tmp de todo archivo que edites. No borres, vacies ni sobrescribas nada fuera de esa carpeta; si hace falta, detente y reportalo.
Al final: node --check / JSON valido y `node tools\build.mjs --estricto`. Devuelve <= 10 lineas.
```

---

## X3 — Lecciones (un encargo por grupo)

Grupos:
- DVA: D2a iam, sdk-cli-apis, vpc, ec2, escalado-balanceo, lambda, contenedores | D2b s3, rds, dynamodb, cache, mensajeria, orquestacion, analitica | D2c api-gateway, cognito, entrega-contenido, cifrado, monitoreo | D2d iac-plataforma, cicd, ia-ml, desarrollo-asistido-ia, seguridad-ia
- SCS: S2 iam, cognito, organizations, iac-plataforma, cumplimiento-auditoria, monitoreo, analitica | S3 servicios-seguridad, respuesta-incidentes, vpc, defensa-perimetral, entrega-contenido, api-gateway | S4 escalado-balanceo, ec2, endurecimiento-computo, contenedores, lambda, ia-ml | S5 cifrado, s3, almacenamiento-archivos, recuperacion-desastres

Costo estimado: 300k-500k por grupo (sin medir; medir el primero).

```
Proyecto C:\Users\hector.lau\EstudioAWS (app de estudio offline). Escribe las lecciones <CERT> del grupo <GRUPO>: <LISTA DE MODULOS>.
Lee: docs\ESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion de <CERT> al final), de contenido\analogias.json solo los modulos de la lista, y como ejemplo UNA leccion ya hecha: contenido\lecciones\SAA\iam.json.
Crea contenido\lecciones\<CERT>\<modulo>.json por modulo (crea la carpeta si falta), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de <CERT> (no copiar CLF/SAA). Nada fuera de alcance como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no los edites).
Solo crea esos archivos. Devuelve: modulos creados y validos, datos POR CONFIRMAR, resultado del build.
+ REGLAS
```

## X4 — Banco de practica (una simulacion por encargo)

Costo: ~14k/pregunta medido con 10 (DVA); 65 estimado 400k-600k.
Antes (sin ejecutor): contar con script las preguntas del archivo de Hector ("Pregunta N", Correcto/Incorrecto). Abrir SOLO el archivo de la cert en curso.

```
Convierte al formato del banco las preguntas <CERT> de Hector. Fuente (SOLO este archivo): <RUTA>. 
Formato: seccion "## Banco SAA (simulaciones de Hector)" de docs\ESPEC-CONTENIDO.md + seccion <CERT>; ejemplo: 2 primeras preguntas de contenido\preguntas\SAA\practica-test-1.json y contenido\preguntas\DVA\practica-diagnostico.json. Ids <CERT>-T<N>-<NN>. Dominio segun la guia de <CERT>; resultado de Hector; estado vigente/actualizada/retirada/fuera_alcance con nota; enunciado_es/opciones_es; referencias verificadas con script; elementos_nuevos si aplica.
Crea contenido\preguntas\<CERT>\practica-test-<N>.json. Devuelve: conteo por estado y dominio, ids fallados por Hector, URLs OK/total, POR CONFIRMAR, build.
+ REGLAS
```
SCS: no hay simulaciones de Hector (a 2026-12-09). Si no aparecen, el banco SCS sera original (usar el encargo X6 con uso "practica").
SCS: preguntas de ordenar/relacionar del examen real -> convertir a opcion multiple (decision pendiente de Hector).

## X5 — Activar en la app

Costo estimado 100k-200k.

```
Activa <CERT> en la app: agrega '<CERT>' a ACTIVOS en tools\build.mjs, genera los datos y prueba en Edge headless como en docs\APP.md (seccion de prueba SAA): recorrido, leccion completa, simulacros con pesos de <CERT>, repaso por examen, avance separado, sin errores de consola. Actualiza docs\APP.md (una linea de estado). Solo tools\build.mjs, app\data\ generados y docs\APP.md.
+ REGLAS
```

## X6 — Medicion en frio (65 originales)

Costo estimado 500k-800k.

```
Crea contenido\preguntas\<CERT>\medicion-frio-1.json: 65 preguntas originales <CERT>-MF1-01..65, uso "medicion", con cuotas por peso que calcula tools\build.mjs, cubriendo todos los modulos <CERT>, sin solape (build --estricto, Jaccard <= 60 %) con banco y minis. Datos conservadores con fuente oficial; nada fuera de alcance como correcta; enunciado_es/opciones_es; URLs verificadas con script. Ejemplo de formato: 2 primeras de contenido\preguntas\SAA\medicion-frio-1.json.
+ REGLAS
```

## X7 — Cierre

Sin ejecutor si es corto: `node tools\build.mjs --estricto`, `node --check` de app\*.js, zip vN en Downloads (siguiente numero libre). Anotar en PROGRESO.md.

## Certs nuevas (X0-X2)

```
X0+X1 de <CERT nueva>: verifica en https://aws.amazon.com/certification/ y la guia oficial el codigo vigente, preguntas, minutos, aprobacion, dominios/pesos; agrega entrada a contenido\examenes.json (formato de DVA/SCS). Luego agrega al final de docs\ESPEC-CONTENIDO.md la seccion de la cert imitando la de SCS: modulos reutilizados + nuevos (imagen que no repita ninguna de analogias.json), servicios por modulo, grupos de ~7, out-of-scope y dudosos. Solo esos dos archivos.
+ REGLAS
```
X2 (tras OK de Hector a los modulos nuevos): integrar en analogias.json con script node, diff estructural contra respaldo, un elemento por servicio (referenciar los existentes).

## Pendientes de decision (Hector)

- DVA: 4 datos POR CONFIRMAR del diagnostico; unificar ids DVA-D1-NN vs DVA-T<N>-<NN>; simulaciones grandes DVA (si existen).
- SCS: ordenar/relacionar; idioma espanol del examen tras 2026-12-31; campo "universo" de analogias.json sin SCS.

## X3 LISTOS PARA COPIAR (llenos, 2026-12-09)

Frase en un chat nuevo: "Retoma EstudioAWS <CERT> X3-<GRUPO>: lee docsENCARGOS.md y docsPROGRESO.md". Claude copia el bloque tal cual, da el costo (300k-500k, medir el primero) y espera OK. Si ya existen archivos del grupo en contenidolecciones<CERT>, quitar esos modulos del encargo.

### DVA X3-D2a

```
Proyecto C:Usershector.lauEstudioAWS (app de estudio offline). Escribe las lecciones DVA del grupo D2a: iam, sdk-cli-apis, vpc, ec2, escalado-balanceo, lambda, contenedores.
Lee: docsESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion "# DVA-C03" al final), de contenidoanalogias.json solo los modulos de la lista (con la regla de la ciudad: la imagen de cada modulo no cambia), y como ejemplo UNA leccion ya hecha: contenidoleccionesSAAiam.json.
Crea contenidolecciones${c}<modulo>.json por modulo (la carpeta ya existe), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de DVA (no copiar CLF/SAA). Nada fuera de alcance de DVA como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no edites analogias.json).
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario.
No borres, vacies ni sobrescribas nada fuera de la carpeta tmp del job ($CLAUDE_JOB_DIR	mp); si hace falta, detente y reportalo. Solo crea esos archivos.
Al final: JSON valido y `node toolsuild.mjs --estricto`. Devuelve <= 10 lineas: modulos creados y validos, POR CONFIRMAR, resultado del build.
```

### DVA X3-D2b

```
Proyecto C:Usershector.lauEstudioAWS (app de estudio offline). Escribe las lecciones DVA del grupo D2b: s3, rds, dynamodb, cache, mensajeria, orquestacion, analitica.
Lee: docsESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion "# DVA-C03" al final), de contenidoanalogias.json solo los modulos de la lista (con la regla de la ciudad: la imagen de cada modulo no cambia), y como ejemplo UNA leccion ya hecha: contenidoleccionesSAAiam.json.
Crea contenidolecciones${c}<modulo>.json por modulo (la carpeta ya existe), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de DVA (no copiar CLF/SAA). Nada fuera de alcance de DVA como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no edites analogias.json).
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario.
No borres, vacies ni sobrescribas nada fuera de la carpeta tmp del job ($CLAUDE_JOB_DIR	mp); si hace falta, detente y reportalo. Solo crea esos archivos.
Al final: JSON valido y `node toolsuild.mjs --estricto`. Devuelve <= 10 lineas: modulos creados y validos, POR CONFIRMAR, resultado del build.
```

### DVA X3-D2c

```
Proyecto C:Usershector.lauEstudioAWS (app de estudio offline). Escribe las lecciones DVA del grupo D2c: api-gateway, cognito, entrega-contenido, cifrado, monitoreo.
Lee: docsESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion "# DVA-C03" al final), de contenidoanalogias.json solo los modulos de la lista (con la regla de la ciudad: la imagen de cada modulo no cambia), y como ejemplo UNA leccion ya hecha: contenidoleccionesSAAiam.json.
Crea contenidolecciones${c}<modulo>.json por modulo (la carpeta ya existe), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de DVA (no copiar CLF/SAA). Nada fuera de alcance de DVA como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no edites analogias.json).
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario.
No borres, vacies ni sobrescribas nada fuera de la carpeta tmp del job ($CLAUDE_JOB_DIR	mp); si hace falta, detente y reportalo. Solo crea esos archivos.
Al final: JSON valido y `node toolsuild.mjs --estricto`. Devuelve <= 10 lineas: modulos creados y validos, POR CONFIRMAR, resultado del build.
```

### DVA X3-D2d

```
Proyecto C:Usershector.lauEstudioAWS (app de estudio offline). Escribe las lecciones DVA del grupo D2d: iac-plataforma, cicd, ia-ml, desarrollo-asistido-ia, seguridad-ia.
Lee: docsESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion "# DVA-C03" al final), de contenidoanalogias.json solo los modulos de la lista (con la regla de la ciudad: la imagen de cada modulo no cambia), y como ejemplo UNA leccion ya hecha: contenidoleccionesSAAiam.json.
Crea contenidolecciones${c}<modulo>.json por modulo (la carpeta ya existe), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de DVA (no copiar CLF/SAA). Nada fuera de alcance de DVA como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no edites analogias.json).
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario.
No borres, vacies ni sobrescribas nada fuera de la carpeta tmp del job ($CLAUDE_JOB_DIR	mp); si hace falta, detente y reportalo. Solo crea esos archivos.
Al final: JSON valido y `node toolsuild.mjs --estricto`. Devuelve <= 10 lineas: modulos creados y validos, POR CONFIRMAR, resultado del build.
```

### SCS X3-S2

```
Proyecto C:Usershector.lauEstudioAWS (app de estudio offline). Escribe las lecciones SCS del grupo S2: iam, cognito, organizations, iac-plataforma, cumplimiento-auditoria, monitoreo, analitica.
Lee: docsESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion "# Security Specialty (SCS-C03)" al final), de contenidoanalogias.json solo los modulos de la lista (con la regla de la ciudad: la imagen de cada modulo no cambia), y como ejemplo UNA leccion ya hecha: contenidoleccionesSAAiam.json.
Crea contenidolecciones${c}<modulo>.json por modulo (la carpeta ya existe), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de SCS (no copiar CLF/SAA). Nada fuera de alcance de SCS como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no edites analogias.json).
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario.
No borres, vacies ni sobrescribas nada fuera de la carpeta tmp del job ($CLAUDE_JOB_DIR	mp); si hace falta, detente y reportalo. Solo crea esos archivos.
Al final: JSON valido y `node toolsuild.mjs --estricto`. Devuelve <= 10 lineas: modulos creados y validos, POR CONFIRMAR, resultado del build.
```

### SCS X3-S3

```
Proyecto C:Usershector.lauEstudioAWS (app de estudio offline). Escribe las lecciones SCS del grupo S3: servicios-seguridad, respuesta-incidentes, vpc, defensa-perimetral, entrega-contenido, api-gateway.
Lee: docsESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion "# Security Specialty (SCS-C03)" al final), de contenidoanalogias.json solo los modulos de la lista (con la regla de la ciudad: la imagen de cada modulo no cambia), y como ejemplo UNA leccion ya hecha: contenidoleccionesSAAiam.json.
Crea contenidolecciones${c}<modulo>.json por modulo (la carpeta ya existe), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de SCS (no copiar CLF/SAA). Nada fuera de alcance de SCS como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no edites analogias.json).
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario.
No borres, vacies ni sobrescribas nada fuera de la carpeta tmp del job ($CLAUDE_JOB_DIR	mp); si hace falta, detente y reportalo. Solo crea esos archivos.
Al final: JSON valido y `node toolsuild.mjs --estricto`. Devuelve <= 10 lineas: modulos creados y validos, POR CONFIRMAR, resultado del build.
```

### SCS X3-S4

```
Proyecto C:Usershector.lauEstudioAWS (app de estudio offline). Escribe las lecciones SCS del grupo S4: escalado-balanceo, ec2, endurecimiento-computo, contenedores, lambda, ia-ml.
Lee: docsESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion "# Security Specialty (SCS-C03)" al final), de contenidoanalogias.json solo los modulos de la lista (con la regla de la ciudad: la imagen de cada modulo no cambia), y como ejemplo UNA leccion ya hecha: contenidoleccionesSAAiam.json.
Crea contenidolecciones${c}<modulo>.json por modulo (la carpeta ya existe), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de SCS (no copiar CLF/SAA). Nada fuera de alcance de SCS como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no edites analogias.json).
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario.
No borres, vacies ni sobrescribas nada fuera de la carpeta tmp del job ($CLAUDE_JOB_DIR	mp); si hace falta, detente y reportalo. Solo crea esos archivos.
Al final: JSON valido y `node toolsuild.mjs --estricto`. Devuelve <= 10 lineas: modulos creados y validos, POR CONFIRMAR, resultado del build.
```

### SCS X3-S5

```
Proyecto C:Usershector.lauEstudioAWS (app de estudio offline). Escribe las lecciones SCS del grupo S5: cifrado, s3, almacenamiento-archivos, recuperacion-desastres.
Lee: docsESPEC-CONTENIDO.md (formato general de leccion al inicio + la seccion "# Security Specialty (SCS-C03)" al final), de contenidoanalogias.json solo los modulos de la lista (con la regla de la ciudad: la imagen de cada modulo no cambia), y como ejemplo UNA leccion ya hecha: contenidoleccionesSAAiam.json.
Crea contenidolecciones${c}<modulo>.json por modulo (la carpeta ya existe), con las cantidades de la espec, mini_examen con enunciado_es/opciones_es, fuente oficial en cada tarjeta y pregunta, enfoque propio de SCS (no copiar CLF/SAA). Nada fuera de alcance de SCS como respuesta correcta. Revisa los elementos POR CONFIRMAR de esos modulos en analogias.json y reporta cuales confirmaste (no edites analogias.json).
Fuentes: solo docs.aws.amazon.com y aws.amazon.com, con timeouts; lo no confirmado = POR CONFIRMAR (no se afirma).
URLs y JSON se validan con script, no leyendo. No vuelques archivos grandes: lee solo lo necesario.
No borres, vacies ni sobrescribas nada fuera de la carpeta tmp del job ($CLAUDE_JOB_DIR	mp); si hace falta, detente y reportalo. Solo crea esos archivos.
Al final: JSON valido y `node toolsuild.mjs --estricto`. Devuelve <= 10 lineas: modulos creados y validos, POR CONFIRMAR, resultado del build.
```
