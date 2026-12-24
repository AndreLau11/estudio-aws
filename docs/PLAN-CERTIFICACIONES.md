# Plan — todas las certificaciones AWS en EstudioAWS

Creado 2026-12-09. Solo plan: ninguna etapa se lanza sin el OK de Hector.

## Como retomar (desde cualquier chat)

Decirle a Claude: **"Retoma EstudioAWS <CERT>: lee C:\Users\hector.lau\EstudioAWS\docs\PLAN-CERTIFICACIONES.md y docs\PROGRESO.md, sigue la etapa pendiente."**
(ej. "Retoma EstudioAWS DVA", "Retoma EstudioAWS Security")

Claude debe:
1. Leer este archivo + la seccion de esa cert en docs\PROGRESO.md. NO rehacer lo marcado [x].
2. Usar UN solo ejecutor en toda la sesion, para todas las certs y etapas: si ya hay uno abierto, continuarlo con SendMessage. Solo lanzar uno nuevo si no hay ninguno abierto en la sesion o murio.
3. Una etapa a la vez; antes de cada etapa decir el costo estimado y esperar el OK de Hector.
4. Mi sesion no lee preguntas ni lecciones: solo recibe resumenes de <= 10 lineas.
5. Archivos de simulaciones: contar con script (grep/wc), sin abrir; abrir SOLO el de la cert en curso.
6. Datos sin fuente oficial quedan "POR CONFIRMAR" hasta que Hector diga "confirmalo".
7. Al cerrar cada etapa: marcar [x] en PROGRESO.md con conteos y lo pendiente.

## Etapas tipo (iguales para cada cert)

| Etapa | Que | Quien | Costo de referencia |
|---|---|---|---|
| X0 | Verificar codigo vigente, dominios, pesos y guia oficial; agregar a contenido\examenes.json | ejecutor | bajo |
| X1 | Especificacion: seccion de la cert al final de docs\ESPEC-CONTENIDO.md (modulos reutilizados + nuevos con imagen nueva) | ejecutor | ~110k (DVA D1) |
| X2 | OK de Hector a los modulos nuevos; integrarlos en analogias.json | Hector + ejecutor | bajo |
| X3 | Lecciones por grupos de ~7 (una etapa por grupo) | ejecutor | medir en el 1er grupo |
| X4 | Banco practica: simulaciones de Hector (una por etapa) o originales | ejecutor | ~14k/pregunta medido con 10 (DVA); 65 estimado 400-600k, sin medir |
| X5 | App: agregar a ACTIVOS de tools\build.mjs + prueba | ejecutor | medio |
| X6 | Medicion en frio (65 nuevas reservadas) + revision de lo POR CONFIRMAR (solo con OK) | ejecutor | alto |
| X7 | build --estricto, node --check, zip vN | ejecutor | bajo |

## Orden propuesto

Lista POR VERIFICAR en la etapa X0 de cada una contra https://aws.amazon.com/certification/ (escrita de memoria, codigos y retiros pueden haber cambiado).

| # | Nivel | Cert | Estado |
|---|---|---|---|
| 1 | Foundational | Cloud Practitioner (CLF-C02) | HECHA |
| 2 | Associate | Solutions Architect (SAA-C03) | HECHA |
| 3 | Associate | Developer (DVA-C03) | EN CURSO (D1 y diagnostico hechos; ver PROGRESO) |
| 4 | Specialty | Security | siguiente (pedido de Hector); reutiliza iam, organizations, vpc, cifrado, servicios-seguridad, monitoreo |
| 5 | Associate | CloudOps (SOA-C03) | LECCIONES HECHAS y activa en la app 2026-12-23; sin banco ni medicion |
| 6 | Professional | Solutions Architect Professional | pendiente (reutiliza SAA) |
| 7 | Professional | DevOps Engineer Professional | pendiente (reutiliza DVA + CloudOps) |
| 8 | Specialty | Advanced Networking | pendiente |
| 9 | Foundational | AI Practitioner (AIF-C01) | X0, X2, X3, X4 y X5 hechos 2026-12-23; faltan X6 y X7 (ver ESPEC-CONTENIDO) |
| 10 | Associate | Data Engineer | pendiente |
| 11 | Associate | Machine Learning Engineer | pendiente |
| 12 | Professional | Generative AI Developer (si sigue vigente) | pendiente |
| 13 | Specialty | Machine Learning (verificar si sigue vigente) | pendiente |

Recomendacion: terminar DVA antes de abrir Security (DVA ya tiene espec y banco iniciado; dos certs a medias duplican contexto). Security arranca con X0 en una sesion nueva.

## Ahorro de tokens (reglas)

- Un solo ejecutor por sesion (sirve para todas las certs), continuado; nunca uno por etapa ni por cert.
- Sonnet para escribir/verificar; haiku solo para contar o validar con scripts.
- URLs y JSON se validan con scripts, no leyendo.
- Pausar cuando a Hector le quede poco: anotar en PROGRESO.md donde quedo y la frase de retoma.

## Fichas de las certs pendientes (2026-12-09) — ESCRITAS DE MEMORIA, POR VERIFICAR EN X0

Nada de esto es dato confirmado: codigos, pesos, tiempos y vigencia se verifican en X0 contra la guia oficial antes de usarse. Sirven para estimar trabajo y reuso.
Ya retiradas (no se planean): Data Analytics Specialty, Database Specialty, SAP on AWS Specialty (verificar).

### CloudOps Engineer Associate (antes SysOps; probable SOA-C03)
- Dominios aprox.: monitoreo/logs/remediacion y rendimiento; confiabilidad y continuidad; despliegue/aprovisionamiento/automatizacion; seguridad y cumplimiento; redes y entrega de contenido.
- Parte de: SAA + DVA. Reutiliza: monitoreo, escalado-balanceo, ec2, vpc, iac-plataforma, recuperacion-desastres, s3, rds, entrega-contenido, servicios-seguridad, costos-soporte.
- Nuevos probables: operaciones con Systems Manager (parches, automatizacion, inventario) — revisar si cabe en endurecimiento-computo (SCS).
- Ojo: el examen viejo tenia laboratorios; verificar si C03 los tiene (la app no los simula).

### Solutions Architect Professional (probable SAP-C02)
- Aprox. 75 preguntas, 180 min, 750. Dominios aprox.: complejidad organizacional 26, soluciones nuevas 29, mejora continua 25, migracion y modernizacion 20.
- Parte de: SAA (casi todos los modulos) + organizations, migracion, recuperacion-desastres, costos-soporte.
- Nuevos probables: ninguno; el salto es de profundidad (multicuenta, hibrido, migracion a escala). Lecciones con escenarios largos y preguntas mas extensas.

### DevOps Engineer Professional (probable DOP-C02)
- Aprox. 75 preguntas, 180 min, 750. Dominios aprox.: automatizacion del ciclo de vida 22, configuracion e IaC 17, soluciones resilientes 15, monitoreo y logs 15, respuesta a incidentes y eventos 14, seguridad y cumplimiento 17.
- Parte de: DVA + CloudOps + SCS. Reutiliza: cicd, iac-plataforma, monitoreo, organizations, escalado-balanceo, contenedores, lambda, respuesta-incidentes, cumplimiento-auditoria, recuperacion-desastres.
- Nuevos probables: ninguno o uno de estrategias de despliegue (blue/green, canary) si no cabe en cicd.

### Advanced Networking Specialty (probable ANS-C01)
- Aprox. 65 preguntas, 170 min, 750. Dominios aprox.: diseno de red 30, implementacion 26, gestion y operacion 20, seguridad/cumplimiento/gobierno 24.
- Parte de: SAA + SCS. Reutiliza: vpc, infra-global, entrega-contenido, defensa-perimetral, escalado-balanceo, monitoreo.
- Nuevos probables: conectividad hibrida (Direct Connect, VPN, Transit Gateway a fondo) y DNS hibrido (Route 53 Resolver) — posible separar vpc en 2-3 modulos.

### AI Practitioner (AIF-C01) — VERIFICADA EN X0 2026-12-23 (detalle completo en ESPEC-CONTENIDO, seccion AIF-C01)
- Verificado 2026-12-23 (guia rev 1.2 del 2026-10-29, https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html): vigente, sin retiro anunciado; 65 preguntas (50 puntuadas + 15 no puntuadas), 90 min, aprobacion 700 (100-1000), 100 USD, validez 3 anos; espanol (Latinoamerica y Espana) disponible, sin aviso de retiro. Dominios: AIF-1 fundamentos de IA y ML 20 %, AIF-2 fundamentos de IA generativa 24 %, AIF-3 aplicaciones de modelos fundacionales 28 %, AIF-4 IA responsable 14 %, AIF-5 seguridad, cumplimiento y gobernanza 14 %. Tipos de pregunta: la guia lista solo opcion multiple y respuesta multiple (la app ya los soporta; ordenar/relacionar/estudio de caso POR CONFIRMAR, no en la guia). Nuevo respecto a lo escrito de memoria: IA agentica, MCP, ingenieria de contexto, Strands Agents, Bedrock AgentCore, Kiro, Nova, Personalize.
- Parte de: CLF. Plan: 13 modulos, 3 reutilizados con leccion nueva (ia-ml, seguridad-ia, cumplimiento-auditoria) y 10 nuevos con imagen propia (fundamentos-ia-ml, ciclo-vida-ml, conceptos-genai, seleccion-modelos, ingenieria-prompts, rag-conocimiento, agentes-ia, entrenar-ajustar-fm, evaluacion-fm, ia-responsable); desarrollo-asistido-ia (DVA) no lleva leccion AIF, solo el elemento Kiro. Pendiente de Hector: aprobar imagenes y elementos (ESPEC-CONTENIDO, seccion AIF-C01).
- Fuera de alcance (guia): Cognito, GuardDuty, WAF, Shield, Security Hub, Fault Injection Service, X-Ray, Route 53; Amazon Q no aparece en la guia. Mucho concepto, pocos servicios: lecciones mas cortas; estandar "facil al 100" en todo el contenido (tarjetas, calentamiento, practica, pares, minis, reglas, banco).
- Costo estimado X1-X7 (tokens de ejecutor): ver reporte de X0; orden de 1,8-2,3 M, por debajo del rango 2,5-4,5 M del plan.

### Data Engineer Associate (probable DEA-C01)
- Aprox. 65 preguntas, 130 min, 720. Dominios aprox.: ingesta y transformacion 34, gestion de almacenes 26, operacion y soporte 22, seguridad y gobierno 18.
- Parte de: SAA. Reutiliza: analitica, s3, dynamodb, rds, mensajeria, orquestacion, cifrado, monitoreo.
- Nuevos probables: lago de datos y catalogo (Glue, Lake Formation), streaming (Kinesis/MSK a fondo), almacen de datos (Redshift). Probable dividir analitica en 2-3 modulos.

### Machine Learning Engineer Associate (probable MLA-C01)
- Aprox. 65 preguntas, 130 min, 720. Dominios aprox.: preparacion de datos 28, desarrollo de modelos 26, despliegue y orquestacion 22, monitoreo/mantenimiento/seguridad 24.
- Parte de: AI Practitioner + Data Engineer. Reutiliza: ia-ml, analitica, s3, cicd, monitoreo, contenedores.
- Nuevos probables: SageMaker por fases (preparacion, entrenamiento, despliegue, MLOps). Es la cert con mas modulos nuevos.

### Generative AI Developer Professional (probable AIP-C01, lanzada ~2025)
- Datos del examen: verificar todo (no los recuerdo con certeza).
- Parte de: DVA (desarrollo-asistido-ia, seguridad-ia) + AI Practitioner + ML Engineer.
- Nuevos probables: Bedrock a fondo (agentes, bases de conocimiento/RAG, evaluacion, guardrails), costos y rendimiento de modelos.

### Machine Learning Specialty (MLS-C01)
- Creo que se retira en 2026: verificar primero si sigue vigente. Si se retiro, quitar del plan (ML Engineer la reemplaza).

### Orden sugerido por reuso (despues de DVA y SCS)
CloudOps -> SA Professional -> DevOps Professional -> Advanced Networking -> AI Practitioner -> Data Engineer -> ML Engineer -> GenAI Developer. Cada una reutiliza modulos de las anteriores, asi X3 (lecciones) gasta menos en las ultimas.
Costo por cert (X0-X7) estimado 2,5-4,5 M tokens de ejecutor; menos en las que reutilizan mucho (SAP, DOP), mas en las de muchos modulos nuevos (MLA, AIP).
