# Progreso — EstudioAWS (CLF-C02)

Retomar desde aqui si la sesion se corta. Marcar [x] al terminar cada paso.

## Como retomar (nueva sesion)

Decirle a Claude: "Retoma EstudioAWS: lee C:\Users\hector.lau\EstudioAWS\docs\PROGRESO.md y sigue con lo pendiente."
**Plan de todas las certificaciones (desde 2026-12-09):** "Retoma EstudioAWS <CERT>: lee docs\PLAN-CERTIFICACIONES.md y docs\PROGRESO.md, sigue la etapa pendiente." (DVA en curso; Security siguiente)
**Encargos listos por paso:** docs/ENCARGOS.md -> "Retoma EstudioAWS <CERT> <PASO>: lee docs/ENCARGOS.md y docs/PROGRESO.md" (ej. SCS X3-S2, DVA X3-D2a). Un chat nuevo por paso pesado.
Claude debe: leer este archivo + docs\ESPEC-CONTENIDO.md + docs\ESPEC-APP.md; NO rehacer lo marcado [x]; lanzar ejecutores (exec-sonnet-high para lecciones, exec-sonnet-xhigh para la app) solo con lo pendiente, con los mismos encargos (leer las especificaciones, solo crear sus archivos, no borrar nada, validar JSON con node).

## Estado al 2026-12-08 (sesion pausada por limite de tokens; ejecutores detenidos por Hector)

- [x] F0 analogias (30 modulos, 29 en CLF) y examenes verificados contra guias oficiales (CLF-C02, SAA-C03, DVA-C03)
- [x] Muestra jugable `app/muestra.html` (aprobada: flujo, sonidos VOL=4)
- [x] Especificaciones: `docs/ESPEC-CONTENIDO.md` (formato de leccion) y `docs/ESPEC-APP.md` (app, dashboard, Parte 1/2, enganche)
- [x] Banco: 65 preguntas de Intento 6 (`contenido/preguntas/CLF/practica-intento6.json`): 50 vigentes, 12 actualizadas, 3 retiradas (12, 17, 52), 1 fuera de alcance (20). `*.muestra.json` se ignora en el build.

### Lecciones (`contenido/lecciones/CLF/`)

Hechas (12, JSON valido; FALTA revisarlas contra la especificacion: cantidades, fuentes, analogia correcta, y que no quedaron a medias):
conceptos-nube, infra-global, ec2, escalado-balanceo, s3, almacenamiento-archivos, rds, mensajeria, orquestacion, api-gateway, cognito, cifrado

Pendientes (17):
- [ ] iam, organizations, vpc, costos-soporte
- [ ] lambda, contenedores, iac-plataforma, cicd
- [ ] dynamodb, cache, migracion
- [ ] entrega-contenido, analitica, ia-ml
- [ ] servicios-seguridad, monitoreo, servicios-negocio

### Resto

- [x] Revisar las 12 lecciones hechas: 2026-12-09 todas completas en cantidades (cal 4, tarjetas 7-10, practica 3-4, pares 2-3, mini 5, reglas 4-6, avance). Falta revision de calidad (analogia/fuentes) con muestreo.
- 2026-12-09: relanzados 4 ejecutores para las 17 lecciones pendientes + 1 para la app. Si se cortan, revisar que archivos existen y relanzar solo lo que falte.
- [x] Integrar `elementos_nuevos`: 187 elementos agregados a analogias.json (2026-12-09)
- [x] App construida y probada (2026-12-09, ~250 verificaciones en Edge headless). Ver docs/APP.md (decisiones de diseno pendientes de confirmar por Hector). Zip final: C:\Users\hector.lau\Downloads\EstudioAWS-CLF-v2.zip
- [ ] Preguntas nuevas para medicion en frio (65 nunca vistas)
- [ ] Prueba completa y zip

### Hechas 2026-12-09 (relanzamiento)

- [x] lambda, contenedores, iac-plataforma, cicd (validadas por el ejecutor)
- [x] dynamodb, cache, migracion, entrega-contenido (validadas por el ejecutor)

### Observaciones de contenido (revisar antes de cerrar)

- Lambda: timeout maximo hoy 1,800 s (30 min) segun docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html (verificado 2026-12-09). Ya corregido en analogias.json y en CLF-I6-29.
- "AWS Partner Solutions (antes Quick Starts)" en CLF-I6-39: el ejecutor no lo confirmo en fuente oficial -> verificar.
- CDK y SAM no estan en la lista in-scope de CLF (iac-plataforma-t7/t8 quedan como referencia).
- Snow Family y DataSync no estan en la lista in-scope; Snowball Edge termina soporte 2026-12-31; Migration Hub se retira 2027-03-31; Application Discovery Service cerrado a nuevos clientes; MGN aparece como "AWS Transform MGN". Revisar migracion-t9/t10.
- "Global Accelerator no cachea" no esta literal en fuente oficial (entrega-contenido).
- Elementos de CodeDeploy/CodeArtifact en analogias.json (cicd) se mantienen para DVA; las lecciones CLF no los usan.
- [x] iam, organizations, vpc, costos-soporte (validadas por el ejecutor)
- Planes de soporte vigentes (guia CLF-C02 4.3 + doc AWS Support, segun ejecutor): Basic, Business Support+, Enterprise, Unified Operations; Developer/Business/Enterprise On-Ramp se descontinuan 2027-01-01. Actualizado en analogias.json. CLF-I6-52 sigue retirada. Free Tier ahora es plan con creditos (hasta 200 USD).
- QuickSight ahora "Amazon Quick" (actualizado en analogias.json).
- No confirmado en fuente (403 en repost.aws): flujo de reporte de abuso (costos-soporte-t10); CUR clasico vs CUR 2.0/Data Exports sin verificar.
- [x] servicios-seguridad, monitoreo, analitica, ia-ml, servicios-negocio (validadas por el ejecutor). LAS 29 LECCIONES CLF ESTAN ESCRITAS.
- Nombres nuevos (segun ejecutor, doc oficial): Amazon Data Firehose; Security Hub + Security Hub CSPM; AppStream 2.0 -> WorkSpaces Applications; Amazon Connect Customer; chat de Q Developer en consola -> AWS assistant; Q Business cerrado a nuevos clientes; WorkSpaces Secure Browser cerrado a nuevos clientes desde 2026-10-29.
- Bedrock no esta en la lista in-scope de CLF (sin tarjeta propia). WAF/XSS y "Kinesis se puede rebobinar" no confirmados en fuente: no se afirman.
- [x] elementos_nuevos integrados.

## 2026-12-09 tarde — ronda de correcciones (aprobada por Hector: "si a todos")

- [x] Decisiones de diseno de la app (docs/APP.md) aceptadas por Hector: saltar con examen directo, simulacros = banco + mini examenes con pesos, ultimo perfil primero, "No se" + acierto vuelve a 1 dia.
- [x] Banco medicion en frio: contenido/preguntas/CLF/medicion-frio-1.json, 65 reservadas (16/19/22/8), solo en el escalon medicion; app y build ajustados
- [x] Verificacion de 5 datos + revision de 29 lecciones (ver seccion Verificacion 2026-12-09). AppStream: "ventanilla" cambiada a "local de alquiler"
- [x] Zip v3 generado: C:\Users\hector.lau\Downloads\EstudioAWS-CLF-v3.zip (build --estricto OK, sintaxis OK, 2026-12-09)
- [x] MF1-32, 59, 65 verificadas contra doc oficial (59 con ajuste de texto sobre Savings Plans) 2026-12-09
- [x] Falladas de la medicion pasan al repaso (1 dia); acertadas y no vistas siguen reservadas. Zip v4: C:\Users\hector.lau\Downloads\EstudioAWS-CLF-v4.zip
- [ ] Hector: borrar a mano Downloads\EstudioAWS-CLF.zip (viejo; el borrado lo bloqueo el sistema de permisos) y escuchar los sonidos

## Verificacion 2026-12-09

Fuentes: solo docs.aws.amazon.com y aws.amazon.com (guia CLF-C02: https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html, in-scope: .../clf-02-in-scope-services.html, out-of-scope: .../clf-02-out-of-scope-services.html).

### Parte A: datos dudosos

1. **AWS Partner Solutions (antes Quick Starts), CLF-I6-39: NO confirmado.** Ni docs.aws.amazon.com ni aws.amazon.com lo confirman (https://aws.amazon.com/quickstart/ y https://aws.amazon.com/solutions/partners/ usan "Quick Starts" y "Partner Solution" como etiquetas distintas; el alias solo aparece en https://aws-ia.github.io/content/qs_info.html, fuera de los dominios permitidos). Corregido: opcion C = "AWS Quick Starts" (nombre confirmado, https://aws.amazon.com/quickstart/ y https://aws.amazon.com/blogs/apn/10-best-practices-to-help-partners-build-aws-quick-starts-for-customers/), explicacion, regla y referencias; sigue "actualizada" con nota.
2. **Reporte de abuso (costos-soporte-t10): confirmado solo el rol de Trust and Safety.** Confirmado: la guia lista "role of the AWS Trust and Safety team to report abuse" (https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02-domain4.html), la API Abuse Signal para enviar reportes XARF (https://docs.aws.amazon.com/cli/latest/reference/abuse-signal/) y el Trust & Safety Center en re:Post (https://aws.amazon.com/about-aws/whats-new/2024/10/aws-trust-safety-center-re-post/). NO confirmado (repost.aws da 403): formulario concreto, correo y "AWS Support no atiende esos reportes"; se quitaron. Tambien se quito "Basic incluye re:Post" (la doc dice "support forums"). Se reemplazo la fuente repost.aws por la doc de abuse-signal.
3. **CUR clasico vs CUR 2.0: confirmado.** CUR 2.0 se crea desde Data Exports, esquema fijo y datos anidados, compatible hacia atras; el CUR clasico (legacy) sigue existiendo, sin fecha de retiro en la doc (https://docs.aws.amazon.com/cur/latest/userguide/dataexports-migrate.html, https://docs.aws.amazon.com/cur/latest/userguide/table-dictionary-cur2.html, https://docs.aws.amazon.com/cur/latest/userguide/what-is-cur.html). La guia sigue diciendo "AWS Cost and Usage Reports". Ajustada costos-soporte-t5 (concepto y fuentes); las preguntas no cambian (usan el nombre del examen).
4. **migracion.json: confirmado y corregido.** Snowball Edge: no disponible para clientes nuevos (https://docs.aws.amazon.com/snowball/latest/developer-guide/snowball-edge-availability-change.html) y soporte termina el 2026-12-31 en regiones comerciales (https://aws.amazon.com/snowball/); alternativas: DataSync, Data Transfer Terminal, Outposts. Application Discovery Service cerrado a clientes nuevos desde 2025-11-07 (https://docs.aws.amazon.com/application-discovery/latest/userguide/application-discovery-service-availability-change.html); Migration Hub y Application Discovery Service se retiran el 2027-03-31, alternativa AWS Transform (https://docs.aws.amazon.com/migrationhub/latest/ug/whatishub.html). MGN: "AWS Transform MGN" es el nombre actual (https://docs.aws.amazon.com/mgn/latest/ug/what-is-application-migration-service.html). DataSync vigente (https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html). Ni DataSync ni Snow estan en la lista in-scope; ADS, Migration Hub y MGN si. Ajustadas t8, t9, t10, calentamiento c3, practica p4, par DataSync/Snow y regla 6 (Snow marcado "en retiro").
5. **Planes de soporte: confirmado.** Vigentes: Basic, Business Support+, Enterprise Support, Unified Operations; Developer, Business y Enterprise On-Ramp se descontinuan el 2027-01-01 (https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html, https://docs.aws.amazon.com/awssupport/latest/user/support-plans-eos.html, https://aws.amazon.com/premiumsupport/plans/). CLF-I6-52: el dato original (capacitacion con laboratorios por plan) no aparece en la doc vigente; se reescribio con un dato confirmado (TAM designado = Enterprise Support, Business Support+ sin TAM) y quedo "actualizada" con nota. CLF-I6-58: "AWS Concierge Support Team" no aparece en la doc vigente; opcion B reemplazada por AWS Health Dashboard (respuesta C sin cambio).

### Parte B: calidad de las 29 lecciones

Script (tmp del job, audit.js/scope.js): cantidades, imagen del modulo vs analogias.json, fuente en cada tarjeta y mini_examen (todas oficiales), nombres viejos, imagenes ajenas, seleccion vs correctas, distractores, correctas fuera de alcance. Leidas a fondo 9: iam, vpc, s3, ec2, costos-soporte, conceptos-nube, monitoreo, servicios-seguridad, migracion; mini examenes de las otras 20 leidos completos. Sin errores estructurales ni fuentes faltantes. Correcciones:
- iam-m4: distractor D ya no dice que AWS "sugiere" la app como medida intermedia (no confirmado); ahora "valido pero no resistente al phishing".
- vpc-m1: fuente cambiada a la doc de Transit Gateway (https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html).
- analitica-m2: opcion D "Amazon Quick (formerly Amazon QuickSight)".
- cache-m1: distractor Snowball (en retiro) reemplazado por AWS DMS.
- infra-global-m2: opcion C era ambigua (falla electrica de un centro de datos tambien se mitiga con varias Regiones); reescrita a una afirmacion falsa clara.
- servicios-negocio m1, m2, m4, m5: opciones con "(now Amazon WorkSpaces Applications)" y "(now Amazon Connect Customer)" (confirmado en https://docs.aws.amazon.com/appstream2/latest/developerguide/what-is-appstream.html y https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html).
- entrega-contenido-t7: se quito la afirmacion "Global Accelerator no pone estantes/no cachea" como hecho (el FAQ solo dice que hace proxy de paquetes TCP/UDP en el borde); se dejo la frase literal.
- orquestacion-c4: "30 apartamentos" -> "30 casas" (apartamento es la imagen de conceptos-nube).
- costos-soporte-t6 (Free Tier): 100 USD al crear la cuenta + hasta 100 USD por actividades, plan gratuito termina a los 6 meses o al agotar creditos (https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html).
- Confirmados sin cambio: Lambda 1,800 s (https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html); AppStream 2.0 -> WorkSpaces Applications; Amazon Connect -> Connect Customer; WAF detecta XSS (https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-xss-match.html); 39 Regiones y 124 AZ (https://aws.amazon.com/about-aws/global-infrastructure/).

### Sin confirmar / observaciones abiertas

- Alias "AWS Partner Solutions" para Quick Starts (solo en aws-ia.github.io).
- Formulario/correo de abuso y que AWS Support no atiende esos reportes (repost.aws: 403).
- Dato original de CLF-I6-52 (laboratorios autoguiados por plan) y existencia actual de "Concierge" (CLF-I6-58).
- "Global Accelerator no cachea" sigue como inferencia en otras frases de entrega-contenido (el FAQ no lo dice literalmente).
- iac-plataforma-t7/t8 (CDK, SAM) siguen como referencia fuera de la lista in-scope (marcadas como tal).
- En analogias.json (no tocado): AppStream/WorkSpaces Applications usa "ventanilla", que es la imagen de api-gateway; decidir si se cambia el elemento.
- Referencias del banco en calculator.aws y health.aws.amazon.com (dominios de AWS fuera de los dos permitidos): CLF-I6-37 y CLF-I6-65.

## 2026-12-09 — Boton 🇪🇸 (traduccion de preguntas en ingles)

- [x] Traducido mini_examen de 18 lecciones (90)
- [x] Traducido mini_examen de 11 lecciones (55)
- [x] Traducidos practica-intento6.json y medicion-frio-1.json (130)
- [x] Boton ES en la app (en Windows el emoji de bandera se ve como "ES")
- [x] build --estricto OK, 275/275 traducidas, sintaxis OK. Zip v5: C:\Users\hector.lau\Downloads\EstudioAWS-CLF-v5.zip

# SAA-C03 — arranque 2026-12-09

Fuente: Downloads\solutions arquitect questionarios\...Practice Test 1.txt (un solo archivo con 6 simulaciones de Tutorials Dojo, intentos 4-8; todas ya hechas por Hector -> medicion en frio con preguntas nuevas). Separadas en simulaciones\SAA-practica-1..6.txt (65 c/u). Especificacion: seccion "SAA-C03" al final de docs\ESPEC-CONTENIDO.md.

- [ ] Banco: contenido\preguntas\SAA\practica-test-1..6.json (6 ejecutores, uno por simulacion)
- [ ] Lecciones SAA (28): grupo 1 infra-global..lambda; grupo 2 contenedores..mensajeria; grupo 3 orquestacion..monitoreo; grupo 4 iac-plataforma..costos-soporte
- [ ] App: SAA activo, build por examen, avance separado por examen
- [ ] Integrar elementos_nuevos SAA en analogias.json
- [ ] Medicion en frio SAA (65 nuevas reservadas) — despues de lecciones y banco
- [ ] build --estricto, node --check, zip v6
Si se corta: revisar que archivos existen en contenido\preguntas\SAA y contenido\lecciones\SAA y relanzar solo lo que falte.
- [x] SAA practica-test-1.json: 65 (52 vigentes, 13 actualizadas); Hector fallo 10. Ojo: dominios segun "Tematica" de Tutorials Dojo (SAA-4 solo 2); "Design Secure Applications and Architectures" (nombre viejo) -> SAA-1. Snowmobile sin verificar (Q58).
- [x] SAA practica-test-3.json: 65 (54 vigentes, 9 actualizadas, 2 retiradas: T3-25 Lambda /tmp 10 GB, T3-45 Aurora Serverless v1); Hector fallo 10. T3-49 y T3-60 sin imagenes (marcador [image]). Varios cambios por vigencia NO verificados en doc (Aurora Serverless v1, WorkDocs, Glacier Select, Object Ownership, Lambda /tmp) -> revisar.
- [x] SAA practica-test-5.json: 65 (49 vigentes, 13 actualizadas, 3 retiradas: T5-26, 52, 60); Hector fallo 10; T5-01 fuera_alcance (WorkSpaces). Revisar en pasada final: T5-09 dice "ambigua" pero quedo actualizada (decidir retirada); T5-40 enunciado_es resume la politica JSON (debe copiarla); T5-31 Glacier Select y T5-61 NLB ponderado sin verificar.
- [x] SAA practica-test-2.json: 65 (48 vigentes, 14 actualizadas, 3 retiradas: T2-03, 21 Snowball Edge, T2-10 subredes solo IPv6); Hector fallo 13; T2-06 fuera_alcance (SWF). Revisar: T2-20 y T2-54 vigentes pero con ambiguedad declarada (decidir); T2-27 typo "authorized" en la correcta del original.
- [x] SAA practica-test-4.json: 65 (50 vigentes, 14 actualizadas, 1 retirada: T4-54 Comprehend Medical); Hector fallo 5. T4-33 opcion duplicada quitada (4 opciones). URLs de referencias escritas de memoria (solo se valido el dominio) -> verificar con HEAD. elementos_nuevos en preguntas 8,16,19,24,26,29,30,65 -> integrar en analogias.json. Dominios de Tutorials Dojo dudosos (6, 7, 40).
- [x] SAA practica-test-6.json: 65 (49 vigentes, 13 actualizadas, 3 retiradas: T6-14, T6-29, T6-34 Pinpoint fin de soporte 2026-10-30); Hector fallo 8. T6-51 se reescribio enunciado/opciones por Lambda 30 min (revisar). T6-39 sin "Tematica" -> SAA-4 asumido. 122 URLs verificadas 200.
- [x] BANCO SAA COMPLETO: 6 x 65 = 390. Fallos Hector: T1 10, T2 13, T3 10, T4 5, T5 10, T6 8 = 56. Reparto SAA-4 ~38/390 (~10 % vs 20 % de la guia) -> los simulacros deben completar costos con minis de lecciones.
- [x] Lecciones SAA grupo 3 (orquestacion, api-gateway, entrega-contenido, cognito, cifrado, servicios-seguridad, monitoreo): 7 validas. Sin cifras no confirmadas (CloudFront Functions vs Lambda@Edge, API Gateway timeout/payload, tokens Cognito). Sin verificar: "Config registra solo desde que se habilita" (monitoreo-m2). Network Firewall en elementos_nuevos.
- [x] Lecciones SAA grupo 1 (infra-global, iam, organizations, vpc, ec2, escalado-balanceo, lambda): 7 validas. Datos nuevos verificados: Lambda async payload 1 MB, gp3 80,000 IOPS / 2,000 MiB/s, io2 256,000 IOPS, Database Savings Plans, NAT gateway regional; Wavelength y Network Firewall in-scope en SAA. Sin verificar: Direct Connect no cifra (solo snippet), lambda-t10 permisos, nombres de metricas de escalado.
- [x] Lecciones SAA grupo 2 (contenedores, s3, almacenamiento-archivos, rds, dynamodb, cache, mensajeria): 7 validas. Cifras con fuentes contradictorias resueltas a lo vigente: S3 11,000 lecturas/s por prefijo, Aurora Global hasta 10 secundarios, Aurora 256 TiB. Sin verificar: replicacion S3 exige versioning en ambos (conocimiento previo), Aurora multi-master sin fuente, FIFO 30,000 TPS omitido. MemoryDB fuera de alcance SAA (solo distractor).

## 2026-12-09 noche — PAUSA por ahorro de tokens. Plan por etapas (UNA a la vez, Hector da el OK de cada una)

Estado real: lecciones SAA 27/28 (falta costos-soporte; grupo 4 se detuvo pero sus 6 archivos estan y validan). App: el ejecutor se detuvo; build ya es por examen y SAA figura activo (saa.js generado, build OK), pero la interfaz SAA NO esta probada ni documentada en APP.md.

- E1 [x] Leccion SAA costos-soporte creada; SAA 28/28 lecciones validas, build OK (2026-12-09)
- E2 [x] App SAA probada (saa-test 101 OK, edge-cases 16 OK); interfaz ya estaba completa. T1-18 y T5-01 re-etiquetados (sin modulos ajenos a SAA). build --estricto OK
- E3 [ ] Revision: integrar elementos_nuevos SAA (script, sin ejecutor); resolver dudas anotadas arriba (T5-09, T5-40, T2-20, T2-54, T2-27, T6-51, T6-39, URLs T4, avisos de modulo T1-18 y T5-01) y datos sin verificar de lecciones (1 ejecutor)
- E4 [ ] Medicion en frio SAA: 65 nuevas reservadas (1 ejecutor)
- E5 [x] Zip v6 (CLF + SAA, sin medicion SAA): C:\Users\hector.lau\Downloads\EstudioAWS-v6.zip; 237 elementos_nuevos SAA integrados; build --estricto OK. Rehacer zip (v7) al terminar E3/E4.
- E3 [x] Revision de dudas SAA: retiradas por ambiguedad (criterio "una sola respuesta defendible hoy") T5-09, T2-20 y T5-61 (NLB ya soporta target groups ponderados, verificado); T2-54 se mantiene vigente (nota); T5-40 enunciado_es con la politica JSON completa; T2-27 typo corregido (authorized -> unauthorized en la opcion C y su traduccion); T6-51 revisada (coherente, una sola correcta, Lambda 30 min verificado); T6-39 confirmado SAA-4; T3-49 se mantiene (nota: sin imagenes); T4: 114 URLs con GET, 108 dan 200 directo y 6 redirigian (3 a pagina nueva, 3 a indice del manual): corregidas. Verificado en doc: Lambda timeout 30 min y /tmp 512-10,240 MB, S3 Select no disponible para clientes nuevos (Glacier Select no verificado, nota suavizada), Object Ownership por defecto (se quito la fecha), Direct Connect no cifra por defecto, replicacion S3 exige versioning en origen y destino, metricas de escalado (ASGAverageCPUUtilization, ALBRequestCountPerTarget, backlog SQS personalizado). No confirmados y suavizados: fecha de fin de Aurora Serverless v1, soporte de WorkDocs. Lecciones: Config ("solo historial de los periodos en que estuvo grabando"), Aurora multi-master quitado (sin fuente), lambda-t10 corregido (SourceFunctionArn: las llamadas de Lambda fuera del entorno no lo llevan; fuente agregada). build --estricto OK.
- E4 [x] Banco de medicion en frio SAA: contenido\preguntas\SAA\medicion-frio-1.json, 65 preguntas SAA-MF1-01..65 (uso "medicion", estado vigente, con enunciado_es/opciones_es). Reparto 19/17/16/13 (SAA-1/2/3/4) = cuotas por peso 30/26/24/20 que calcula build.mjs (20/17/15/13 no lo cumpliria: SAA-3 quedaria con aviso); 13 "Select TWO"; cubre los 28 modulos. Originales: build --estricto sin avisos de solape (Jaccard <= 60 % contra banco practica y minis de lecciones). Datos tecnicos conservadores, sin cifras nuevas; los de precios/soporte salen de paginas ya verificadas (Savings Plans 66/72 %, tiempos de Business Support+/Enterprise/Unified, etc.); no se uso nada fuera de alcance como correcta. build --estricto OK: 65 reservadas SAA, 19/19 17/17 16/16 13/13.

- [x] URLs de SAA medicion-frio-1: 64/64 responden 200 (2026-12-09). Zip v7 FINAL (CLF + SAA completos): C:\Users\hector.lau\Downloads\EstudioAWS-v7.zip

- [x] Recuadro 'la ultima vez pensaste...' + distractor elegido destacado. Zip v8: C:\Users\hector.lau\Downloads\EstudioAWS-v8.zip (2026-12-09)

# DVA-C03 — arranque 2026-12-09 (un solo ejecutor a la vez, por etapas)

Sin simulaciones DVA de Hector en Downloads (a 2026-12-09). Si no hay, el banco practica sera original (como medicion en frio SAA).

- D1 [x] Especificacion DVA-C03 al final de docs\ESPEC-CONTENIDO.md (2026-12-09): 24 modulos (21 reutilizados + 3 nuevos: sdk-cli-apis "caja de herramientas", desarrollo-asistido-ia "cabina piloto/copiloto", seguridad-ia "aduana") -> FALTA OK de Hector a los 3 nuevos e integrarlos en analogias.json. Dudosos (nunca unica correcta): CodeCommit, Copilot, Q Developer, Transcribe/Comprehend/Textract/Translate/Lex/Macie. Amazon Quick in-scope sin alcance detallado.
- X2 DVA [x] 2026-12-09: 3 modulos nuevos en analogias.json (37 en total): sdk-cli-apis 12 elementos (incluye --dry-run), desarrollo-asistido-ia 10, seguridad-ia 12 (Bedrock Guardrails propio; AgentCore dentro de "agente con autorizacion"). Los 21 reutilizados ya tenian DVA. Diff limpio, build --estricto OK. POR CONFIRMAR: "entradas/salidas no usadas para entrenar" (doc Bedrock).
- D2 [ ] Lecciones DVA por grupos (nombres de la spec D2-D5 = aqui D2a-D2d):
  - D2a [x] iam, sdk-cli-apis, vpc, ec2, escalado-balanceo, lambda, contenedores (2026-12-09): 7 validas (mini 5, tarjetas 8-11), 71 URLs 200, sin POR CONFIRMAR en estos modulos. build NO valida DVA (ACTIVOS = CLF,SAA; se valida en D4). Pendiente: integrar elementos_nuevos de las 7 lecciones (PassRole, IMDSv2, EFS, idle timeout, alias ponderado, circuit breaker...). Nota sdk-t5: reintentos nuevos del SDK requieren AWS_NEW_RETRIES_2026=true. Costo medido: 310,852 tokens de ejecutor (57 acciones, ~33 min).
  - D2b [x] s3, rds, dynamodb, cache, mensajeria, orquestacion, analitica (2026-12-09 noche, mismo ejecutor): 7 validas (mini 5, tarjetas 9-12), 74 URLs 200, sin POR CONFIRMAR. Costo reportado 495,374 tokens (39 acciones, ~29 min; incluye recarga del historial de D2a). Vigencia segun doc: S3 objeto max 48.8 TiB, GET 11,000/s por prefijo, SSE-C deshabilitado por defecto en buckets nuevos desde abr-2026; SQS 1 MiB; SNS 256 KiB (hasta 1 MiB); Kinesis registro 1 MB (hasta 10 MiB), KCL 1.x sin soporte desde 30-ene-2026; DynamoDB on-demand por defecto, SDK DynamoDB 4 intentos. elementos_nuevos sin integrar (D2a + D2b). DVA EN PAUSA (falta D2c, D2d, D3-D5).
  - DECISION Hector 2026-12-09: al terminar D2b, pausar DVA (D2c, D2d, D3-D5) y enfocarse en SCS (empezar por X3-S2).
  - 2026-12-10: archivo "AWS Certified Developer.txt" solo trae las 10 del diagnostico (7 bien, 3 mal) -> resto del banco DVA sera original.
  - D2c lanzado 2026-12-10 (agente nuevo sonnet-high, estimado 250k-350k). D2d lanzado 2026-12-10 (agente nuevo aparte, estimado 250k-350k). Trazas: tmp\dva-d2c\AVANCE.md, tmp\dva-d2d\AVANCE.md, tmp\scs-s5b\AVANCE.md (tmp = C:\Users\hector.lau\.claude\jobs\60bb3230\tmp).
  - D2c [x] 2026-12-10: api-gateway, cognito, entrega-contenido, cifrado, monitoreo validas; 73/73 fuentes 200 directo (rechequeo principal; la plantilla JWKS es ejemplo, no fuente). Costo 263,708 tokens real vs 250k-350k estimado (69 acciones, ~19 min). Vigencia: SDK/daemon X-Ray en mantenimiento desde 25-feb-2026 (AWS recomienda OpenTelemetry); Parameter Store recomienda Secrets Manager para credenciales; API Gateway 10,000 RPS / rafaga 5,000 (2,500/1,250 en algunas Regiones). Sin cifras no confirmadas (timeout de integracion, vigencia de ID/access token). elementos_nuevos D2c sin integrar (~32).
  - D2d [x] 2026-12-10: iac-plataforma, cicd, ia-ml, desarrollo-asistido-ia, seguridad-ia validas; 47/47 URLs 200 directo (rechequeo principal). Costo 264,907 tokens real vs 250k-350k estimado (71 acciones, ~29 min). CONFIRMADO el POR CONFIRMAR de seguridad-ia: "AWS does not use inputs or outputs generated through the Amazon Bedrock service to train Amazon Bedrock models" (https://docs.aws.amazon.com/nova/latest/userguide/responsible-use.html) -> falta quitar la marca en analogias.json (en la integracion de elementos_nuevos). Vigencia: Kiro sin doc en dominios permitidos (kiro.dev); Amplify Gen 2 recomendado; doc titulada "AWS Quick"; modelos Bedrock habilitados por defecto; Converse usa bedrock:InvokeModel (no existe bedrock:Converse). Pendiente: el modulo 24 "invita a simulacros" sin campo en el esquema.
  - DVA LECCIONES COMPLETAS: 24/24 (2026-12-10).
  - 2026-12-11 HALLADO (hecho en otro chat el 10/12, 11:00-15:33, sin anotar aqui): DVA practica-test-1..5.json (5 x 65) + DVA medicion-frio-1.json (65) + SCS medicion-frio-1.json (65) + app\data\dva.js y scs.js. Revisar en la proxima sesion su estado (validez, build con DVA/SCS activos) antes de relanzar nada.
  - 2026-12-11 GitHub: repo privado https://github.com/AndreLau11/estudio-aws (rama main, commit f51bba8). .gitignore: simulaciones/, *.zip, node_modules/. Commits con 87668095+AndreLau11@users.noreply.github.com. Para subir cambios: git add . ; git commit ; git push (con gh activo en AndreLau11).
  - DECISION Hector 2026-12-10: SI banco de practica (mejor para el estudiante). DVA: Hector dice tener simulaciones -> convertirlas como SAA (encargo X4) cuando diga donde estan (en Downloads/Documents/Desktop/OneDrive solo esta el .txt de 10 del diagnostico). SCS: banco en espera hasta que Hector consiga simulaciones (no escribir originales por ahora).
  - (linea original) D2c [ ] api-gateway, cognito, entrega-contenido, cifrado, monitoreo
  - D2d [ ] iac-plataforma, cicd, ia-ml, desarrollo-asistido-ia, seguridad-ia
- D3 [ ] Banco practica DVA (fuente: simulaciones de Hector o preguntas originales)
  - [x] contenido\preguntas\DVA\practica-diagnostico.json (2026-12-09): 10 del Diagnostic Exam TD (intento 13), 6 vigentes / 4 actualizadas (D1-03 IMDSv2, D1-06 Valkey, D1-07 JSONata, D1-10 KMS key); dominios 5/1/2/2; Hector fallo D1-02, 09, 10; URLs 27/27 OK. POR CONFIRMAR (solo cuando Hector diga "confirmalo"): fecha IMDSv2 por defecto, "sub-milisegundo" ElastiCache, Beanstalk sin CloudFront/Athena/Lambda (D1-08), sam package/deploy (D1-09). Ids DVA-D1-NN (la spec dice DVA-T<N>-<NN>: unificar). elementos_nuevos "--dry-run" (sdk-cli-apis) sin integrar.
  - Fuente: Downloads\solutions arquitect questionarios\AWS Certified Developer.txt (NO abrir el de SAA de esa carpeta). Un solo ejecutor para todo DVA, continuado por SendMessage.
- D4 [ ] App: DVA en ACTIVOS de build.mjs + prueba
- D5 [ ] Medicion en frio DVA (65), revision, build --estricto, zip v9
Si se corta: revisar que existe en contenido\lecciones\DVA y contenido\preguntas\DVA y relanzar solo lo que falte.

# Security Specialty (SCS-C03) — arranque 2026-12-09 (plan: docs\PLAN-CERTIFICACIONES.md)

- X0 [x] SCS-C03 vigente desde 2025-12-02 (C02 hasta 2025-12-01); 65 preguntas (50 puntuadas), 170 min, aprobacion 750; entrada SCS en examenes.json. Dominios SCS-1..6: Deteccion 16, Respuesta a incidentes 14, Infraestructura 18, IAM 20, Proteccion de datos 18, Fundamentos y gobierno 14. Guia: https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03.html
- X1 [x] Especificacion al final de docs\ESPEC-CONTENIDO.md: 23 modulos (19 reutilizados + 4 nuevos: respuesta-incidentes "sala de urgencias", defensa-perimetral "castillo con foso", endurecimiento-computo "sala limpia", cumplimiento-auditoria "notaria"). build --estricto OK.
- X2 [x] 2026-12-09: 4 modulos nuevos en analogias.json (34 en total; elementos 11/11/9/8) y "SCS" en los 19 reutilizados; diff limpio, build --estricto OK. Servicios con elemento previo (Detective, WAF, Shield, Network Firewall, Inspector, Config, Session Manager, VPN/DX, Artifact, WA Tool, Trusted Advisor) se referencian, no se duplican. POR CONFIRMAR: detalles de producto de los elementos nuevos (revisar al escribir S2-S4). Pendiente decision: campo "universo" dice "(CLF, SAA o DVA)", falta SCS.
- X3-S2 lanzado 2026-12-09 noche (ejecutor nuevo, en paralelo con DVA D2b). Si se corta: revisar contenido\lecciones\SCS y relanzar solo lo que falte.
- X3-S3 [x] 2026-12-10: 6 validas (servicios-seguridad, respuesta-incidentes, vpc, defensa-perimetral, entrega-contenido, api-gateway); 67/67 URLs 200 directo (rechequeo principal). Costo 346,101 tokens (75 acciones, ~32 min). NO confirmado: fase "aprender" del ciclo de respuesta (doc redirige en circulo). Parcial: Automated Forensics Orchestrator (EC2 y EKS, captura memoria, aisla con SG); OCSF solo como formato de Security Hub. Vigencia (para analogias.json): elemento "ASFF" viejo -> C03 usa OCSF; web ACL = "protection pack (web ACL)"; "Route 53 VPC Resolver"; Network Firewall politicas Next Generation; Anti-DDoS Managed Rule Group predeterminado desde 2026-03-26 (reemplaza L7AM); API Gateway REST con autorizadores JWT. elementos_nuevos S3 sin integrar (~30). Criterio Hector: un ejecutor NUEVO por etapa (reusar costo +60 %: D2a 311k vs D2b 495k).
- X3-S2 [x] 2026-12-10: 7 validas (iam, cognito, organizations, iac-plataforma, cumplimiento-auditoria, monitoreo, analitica). Costo 390,263 tokens (73 acciones, ~44 min). Confirmados en cumplimiento-auditoria: Audit Manager evidencia automatica, marco, informe, remediacion Config (SSM Automation), Artifact, WA Tool, Trusted Advisor. NO confirmados (no se afirman): evidencia multi-cuenta de Audit Manager, Control Tower controles personalizados; parcial "delegar revision al auditor". Vigencia: Audit Manager en mantenimiento (sin clientes nuevos) desde 30-abr-2026; CloudTrail Lake cerrado a nuevos desde 31-may-2026; Security Hub vs Security Hub CSPM. elementos_nuevos S2 sin integrar (~35).
- 2026-12-10 URLs: valida.mjs seguia redirecciones (falso OK). Rechequeo sin redireccion (tmp\main\urls.mjs) de DVA+SCS: 4 de DVA redirigian (contenedores, escalado-balanceo, iam x2) -> corregidas a la URL nueva (respaldo en tmp\main\bak). DVA 132/132 fuentes 200 directo.
- X3-S4 lanzado 2026-12-10 (ejecutor nuevo, en paralelo con S3).
- X3-S5 EN PAUSA 2026-12-10 (detenido por Hector, ahorro de tokens): hechas y JSON valido cifrado, s3, almacenamiento-archivos (URLs sin rechequear). FALTA recuperacion-desastres -> relanzar solo ese modulo con el encargo S5 (ejecutor nuevo, URLs con redirect:'manual').
- X3-S4 [x] 2026-12-10: 6 validas (escalado-balanceo, ec2, endurecimiento-computo, contenedores, lambda, ia-ml), URLs 200 directo (redirect manual, segun ejecutor). Costo 321,175 tokens (75 acciones, ~26 min). Confirmados detalles de endurecimiento-computo (Image Builder STIG/SCAP, Patch Manager, Session Manager, Instance Connect, Inspector, GuardDuty Runtime, Allowed AMIs). Vigencia: CodeGuru Security guia 404 (sin aviso formal de fin; cautela en tarjeta); Q Developer plugins IDE sin soporte 2027-04-30, chat consola = "AWS assistant"; Q Business cerrado a nuevos; ALB por CLI sigue ELBSecurityPolicy-2016-08 (consola TLS13-1-2-Res-PQ-2025-09); Function URL exige lambda:InvokeFunctionUrl + InvokeFunction desde oct-2025; Bedrock retencion none/default/aws_review (POR CONFIRMAR "no usado para entrenar" de seguridad-ia sigue sin confirmar). elementos_nuevos S4 sin integrar (~47).
- X3-S5 [x] 2026-12-10: recuperacion-desastres creada (agente nuevo; 151,853 tokens real vs 100k-150k estimado; 32 acciones, ~11 min); 11/11 URLs 200 directo (rechequeo principal). Las 3 previas de S5: 34/34 URLs 200. No confirmado: Aurora Global "failover en menos de un minuto" (no se usa en la leccion). Vault Lock grace time >= 3 dias confirmado. elementos_nuevos S5 sin integrar.
- X3 SCS COMPLETO: 23/23 lecciones (2026-12-10). Siguiente SCS: integrar elementos_nuevos, decision ordenar/relacionar, X4 banco original.
- X3 [x] (ver lineas X3-S2..S5 arriba: 23/23) Lecciones: S2 iam, cognito, organizations, iac-plataforma, cumplimiento-auditoria, monitoreo, analitica | S3 servicios-seguridad, respuesta-incidentes, vpc, defensa-perimetral, entrega-contenido, api-gateway | S4 escalado-balanceo, ec2, endurecimiento-computo, contenedores, lambda, ia-ml | S5 cifrado, s3, almacenamiento-archivos, recuperacion-desastres
- X4-X7 [ ] banco, app, medicion en frio, zip
- POR CONFIRMAR: preguntas de ordenar/relacionar (la app no las soporta: convertir o evitar); idioma espanol del examen se retira despues de 2026-12-31; 170 min solo en pagina de certificacion; dudosos ECR/ECS/Fargate, RDS, DynamoDB, Redshift, Kinesis, Glue, CodeBuild/Pipeline/Commit, GWLB, Security Incident Response, Parameter Store; nombre Q Developer. Out-of-scope confirmados: MWAA, Payment Cryptography.
- Consumo medido SCS X0+X1: 133,725 tokens de ejecutor (25 acciones, ~4,7 min).
- Consumo medido SCS X2: 153,771 tokens reportados (8 acciones, ~1,8 min). Al continuar el mismo agente se recarga su historial: el costo por etapa crece con lo acumulado.
- Consumo medido DVA X2 (mismo agente que SCS): 164,690 tokens reportados (5 acciones, ~1 min).

## 2026-12-09 cierre — preparado barato (sin ejecutor)
- [x] Regla de la ciudad (campo universo de analogias.json) ahora dice "(CLF, SAA, DVA o SCS)"; respaldo en tmp del job; build --estricto OK.
- [x] Carpetas creadas: contenido\lecciones\DVA, contenido\lecciones\SCS, contenido\preguntas\SCS.
- [x] docs/ENCARGOS.md: 8 encargos X3 llenos (DVA D2a-D2d, SCS S2-S5). Siguiente: en chat nuevo "Retoma EstudioAWS SCS X3-S2" o "DVA X3-D2a".
- [ ] Decision Hector: preguntas de ordenar/relacionar (propuesta: convertir a opcion multiple) para DVA y SCS.
- [x] DVA practica-test-1.json 2026-12-10 (Practice Exam 1, intento 10): 65 = 56 vigentes, 8 actualizadas (T1-07,17,21,23,34,50,54,61), 1 retirada (T1-35 S3 Object Lambda); dominios 21/14/13/17; Hector fallo 20 (01,05,07,16,17,23,27,28,36,40,43,47,48,50,51,52,56,57,64,65); 0 repetidas del diagnostico; URLs 84/84 200. POR CONFIRMAR en 26 notas (IAM Roles Anywhere en alcance T1-07, DAX/MemoryDB T1-57, X-Ray daemon/mantenimiento T1-34/52, timeout API Gateway T1-54). Costo real 255,273 tokens vs 450k-600k estimado (agente nuevo sonnet-medium, 53 acciones, ~16 min). Siguiente: Developer 2 (65, agente nuevo, con OK).
- [x] SCS X5 2026-12-10 (agente nuevo sonnet-medium): 137 elementos_nuevos SCS integrados en analogias.json (12 omitidos por servicio ya con elemento); ACTIVOS = CLF,SAA,SCS (+ORDEN.SCS, CANT.SCS en build.mjs, script data/scs.js en index.html); prueba Edge 41/41, 0 errores consola; APP.md seccion SCS. Costo real 130,585 tokens vs 150k-250k estimado. Flojo: pool SCS-2 = 8 preguntas (solo minis). No probado: importar/exportar y boton ES en SCS.
- [x] SCS X7 parcial 2026-12-10: build --estricto OK (CLF 759, SAA 1097, SCS 530), node --check OK. Zip v9 (CLF+SAA+SCS sin banco ni medicion SCS): C:\Users\hector.lau\DownloadsstudioAWS-v9.zip (1212 KB). Pendiente SCS: decision ordenar/relacionar, X4 banco original, X6 medicion.
Downloads\EstudioAWS-v9.zip (1212 KB). Pendiente SCS: decision ordenar/relacionar, X4 banco original, X6 medicion.
- [x] DVA practica-test-2.json 2026-12-10 (Practice Exam 2, intento 9; agente nuevo sonnet-medium): 65 = 56 vigentes, 9 actualizadas (T2-05,12,21,22,27,38,39,43,52), 0 retiradas; dominios 21/13/13/18; Hector fallo 13 (11,15,19,21,23,24,33,41,44,56,60,61,63); 0 repetidas (misma familia: T2-29~T1-63, T2-47~T1-11); URLs 102/102 200. POR CONFIRMAR en 25 notas (agente CodeDeploy T2-50, concurrencia inicial T2-41/53, EventBridge Scheduler T2-27, CloudWatchAgentAdminPolicy T2-56, KC T2-65). Aviso X-Ray SDK/daemon en mantenimiento desde 2026-02-25. Banco DVA: 140 (10+65+65).
  Costo real DVA T2: 233,949 tokens vs 250k-300k estimado (49 acciones, ~12 min).
- [x] DVA practica-test-4.json 2026-12-10 (Practice Exam 4, intento 5; agente nuevo sonnet-medium): 65 = 47 vigentes, 16 actualizadas, 2 retiradas (T4-60 Lambda 15 min ambigua, T4-65 Cognito Sync); dominios 23/15/10/17; Hector fallo 16 (01,04,08,11,14 omitida,18,19,22,30,31,38,40,46,50,61,64); casi repetidas (misma respuesta) 24,28,39,41,42,47,52 + 22 de misma familia; URLs 110/110 200. Costo real 305,850 tokens (84 acciones, ~17 min).
  OJO al activar DVA: T4-19 quedo estado "actualizada" + campo aparte fuera_alcance=true (AppSync); el esquema usa estado "fuera_alcance" -> unificar. POR CONFIRMAR: ssm-secure/precios (T4-01), token IMDSv2 (T4-42), rehabilitar SSE-C (T4-51), T4-55 sin imagen (respuesta deducida), AppSync sin lista.
- [x] DVA practica-test-3.json 2026-12-10 (Practice Exam 3, intento 6; agente nuevo sonnet-medium): 65 = 52 vigentes, 11 actualizadas, 1 retirada (T3-46 Cognito Sync), 1 fuera_alcance (T3-51 CloudHSM); dominios 24/10/16/15; Hector fallo 12 (09,10,11,18,25,32,36,39,47,50,52,59); repetida T3-30 = T2-04 + 28 de misma familia; URLs 75/75. Costo real 271,324 tokens (67 acciones, ~17 min). POR CONFIRMAR: T3-65 Amplify+Cypress, Evidently (T3-26) y CodeGuru (T3-31) como distractores, T3-33 plantilla en imagen (no venia).
- BANCO DVA: 270 preguntas (10 + 4x65). Pendiente: Developer 5 (Practice Exam 5, 65) si Hector quiere; luego X5 (elementos + activar DVA + unificar T4-19).
- [x] DVA X5 2026-12-10 (agente nuevo sonnet-medium): 106 elementos_nuevos DVA integrados (6 omitidos por duplicado); T4-19 -> estado fuera_alcance; ACTIVOS = CLF,SAA,SCS,DVA (ORDEN.DVA, CANT.DVA, data/dva.js); build acepta estado "fuera_alcance"; imagenes con tildes de cicd/ia-ml/sdk-cli-apis igualadas a analogias. Build DVA: 24/24 lecciones, 270 banco (264 usables: 92/50/54/68), 120 minis. Prueba Edge 46/46. Costo real 104,520 tokens vs 130k-200k.
- CORRECCION 2026-12-10: resultado_hector esta en los JSON del banco (todas las certs) pero la app y build.mjs NO lo usan (grep sin coincidencias en app\js y tools\build.mjs). Las falladas de Hector NO entran solas al repaso; se le dijo lo contrario varias veces. Pendiente decidir si se implementa (sembrar falladas en el repaso al crear perfil o con un boton).
- [x] DVA practica-test-5.json 2026-12-10 (Practice Exam 5; agente nuevo sonnet-medium): 65 = 53 vigentes, 10 actualizadas, 1 retirada (T5-44 ambigua: KMS importa material asimetrico), 1 fuera_alcance (T5-43 CodeCommit); dominios 15/15/15/20; Hector fallo 21; repetidas T5-04~T2-27, T5-59~T4-25, T5-60~T2-36; URLs 93/93. Nuevos de vigencia: DynamoDB transacciones 100 acciones, SQS 1 MiB, AL2 fin soporte 2026-06-30, Beanstalk "ECS managed Docker". Costo real 254,536 tokens.
- [x] DVA X7 2026-12-10: build --estricto OK (CLF 759, SAA 1097, SCS 530, DVA 891 ids; DVA banco 335, usables 327 = 107/64/68/88), node --check OK. Zip v10 (CLF+SAA+SCS+DVA, sin medicion DVA/SCS ni banco SCS): Downloads\EstudioAWS-v10.zip (1725 KB).
- Pendiente DVA: medicion en frio (X6). Pendiente SCS: banco (Hector busca simulaciones) y X6. Pendiente decision: sembrar resultado_hector en el repaso.
- [x] Repaso con fallos de Tutorials Dojo 2026-12-10 (agente nuevo sonnet-medium, 106,336 tokens vs 100k-150k): boton opcional por examen en la pestana Repaso ("Agregar mis fallos de Tutorials Dojo al repaso (N)"), idempotente, solo perfil actual; fallosTH en data SAA (52) y DVA (83); CLF sin resultado_hector y SCS sin banco -> sin boton. Prueba Edge 17/17. Zip v11: Downloads\EstudioAWS-v11.zip (1726 KB), build --estricto y node --check OK.
- [x] DVA X6 2026-12-10 (agente nuevo sonnet-medium): contenido\preguntas\DVA\medicion-frio-1.json, 65 originales DVA-MF1-01..65, cuotas build 20/17/14/14, 13 Select TWO, 24/24 modulos, URLs 94/94, 0 avisos de solape, build --estricto OK. Sin POR CONFIRMAR. Lambda: 90 min en Managed Instances asincronas (Q20 ajustada).
  Costo real DVA X6: 182,528 tokens vs 500k-800k estimado (35 acciones, ~11 min).
- [x] SCS X6 2026-12-10 (agente nuevo sonnet-medium, 258,933 tokens vs 520k-840k): contenido\preguntas\SCS\medicion-frio-1.json, 65 originales SCS-MF1-01..65, cuotas 10/9/12/13/12/9, 13 Select TWO, 23/23 modulos, URLs 76/76. Prueba Edge 43/43 (export/import 4 examenes, boton ES, medicion 170 min). Dudosas: MF1-13 (Automated Forensics Orchestrator -> "Guidance"), MF1-35 (nombre threat protection Cognito).
- BUG build.mjs linea 146: chequeo de solape usa split(/s+/) (parte por la letra s, no por espacios): su 60 % no es Jaccard real. Medido aparte con script correcto 2026-12-10: DVA medicion max 56 % (MF1-27 ~ cog-m1; 2 sobre 50 %), SCS max 44 %. Arreglo = /\s+/ pero puede generar avisos nuevos en CLF/SAA: pendiente OK de Hector.
- [x] Zip v12 2026-12-10: Downloads\EstudioAWS-v12.zip (1811 KB), CLF+SAA+SCS+DVA con mediciones en frio DVA y SCS; build --estricto y node --check OK. Falta solo banco practica SCS.
- [x] Siglas expandidas en la app 2026-12-10 (agente nuevo sonnet-medium, 194,000 tokens vs 200k-300k): contenido\glosario.json (351 siglas: nombre + "que" corto en espanol; 206 ignoradas; JA3/JA4 por confirmar; AWS no se expande). app\js\glosario.js expande SIEMPRE al renderizar (ingles y espanol, boton ES), parentesis tenue; no toca contenido. build --estricto avisa siglas nuevas sin glosario (hoy 0). Prueba Edge 44/44. Nombres por conocimiento comun (no verificados en doc AWS uno por uno). Zip v13: Downloads\EstudioAWS-v13.zip (1823 KB), build y node --check OK.
- [x] 2026-12-14 Version unica zip/artifact (paso 1, agente nuevo sonnet-medium): traidas del artifact EA.confirmar (dialogo propio; 0 confirm() nativos), nav async, descargar() con window.claude.use('downloads') si existe. Prueba Edge local 29/29. Sin commit/push/publicar. Diferencia NO traida: el artifact tenia otro diseno de glosario (sigla subrayada + tooltip + bloque "Glosario" al pie) -> decision de Hector. Al publicar: declarar capacidad downloads.
- [x] 2026-12-14 Glosario: Hector eligio el diseno del artifact (sigla subrayada + tooltip + bloque "Glosario" al pie). Copiados js/glosario.js y css/app.css del artifact al repo (CRLF); build --estricto y node --check OK. Sin commit.
- [x] 2026-12-14 Opciones barajadas al azar en cada pregunta (agente nuevo sonnet-medium, 150,970 tokens vs 100k-150k): quiz.js bloque SHUF (Fisher-Yates); guarda y califica por letra original; ES no re-baraja; revision reusa el orden; "None/All of the above" al final; letras en explicaciones reescritas (16 preguntas con patrones). Prueba node 7/7 (correcta ~25% por posicion). Sin prueba en navegador (pedido de Hector).
- [x] 2026-12-14 Publicado: GitHub commit 7a205c5 (main, AndreLau11/estudio-aws); artifact 738ppmK72NJqGnAGqKFR1G version 4 (capacidad downloads); zip v14 Downloads\EstudioAWS-v14.zip (1826 KB).
- [x] 2026-12-15 GitHub Pages: repo AndreLau11/estudio-aws ahora PUBLICO (decision de Hector, avisado del riesgo por preguntas de Tutorials Dojo); historial revisado sin secretos ni cuentas reales. index.html en la raiz redirige a app/; .nojekyll. URL: https://andrelau11.github.io/estudio-aws/ (build OK, 200 en entrada, app, data y js). Para actualizar: commit + push a main y Pages se republica solo.
- [x] 2026-12-15 Avance del grupo en artifact (v6, capacidades db+user+downloads; js/compartido.js; 129,500 tokens). Repaso solo tipo q traido del artifact al repo. Mapa con niebla (agente nuevo sonnet-medium): conquistados + actual + 2 visibles, resto niebla sin numeros; contadores en positivo; hito por zona/dominio una vez (P.ex[ID].zonas). Validado con node/stubs, sin navegador.
- [x] 2026-12-15 Guia "Como estudiar" (boton ?, primera vez por perfil) + "Tu rutina de hoy" (diario: repaso+leccion; noche 19:00 cheat-sheet #nocturno; domingo repaso semanal zona mas debil) + ayudas .hint. Marcas P.guia y P.rut. Prueba node 63/63, sin navegador.

# AI Practitioner (AIF-C01) — 2026-12-23
- [x] X2 2026-12-23 (agente nuevo sonnet): 10 modulos nuevos en analogias.json (47 en total; 137 elementos; fundamentos-ia-ml con "Adiestramiento de un perro de rescate"), "AIF" en el campo examenes de ia-ml, seguridad-ia y cumplimiento-auditoria (+9 elementos), entrada AIF-C01 en examenes.json (AIF-1..5 con pesos 20/24/28/14/14, 65 preguntas, 90 min, 700), 19 siglas nuevas en glosario.json (371 en total) y AIF en _ignorar (codigo de examen). AIF NO esta en ACTIVOS de build.mjs (X5). build --estricto OK sin errores; app/data revertido con git checkout. Sin lecciones ni preguntas todavia. Pendiente: X3 lecciones (A2, A3, A4).
- [x] X3 y X5 2026-12-23: 13 lecciones AIF (65 minis, 0 banco, 0 medicion) con tildes y enies (455 strings, ~920 palabras; el marcador pasa a "Imaginalo" con tilde y los validadores aif-a2/a3/a4 aceptan ambas formas); ACTIVOS = CLF,SAA,SCS,DVA,AIF (ORDEN.AIF 13 modulos, CANT.AIF como CLF); data/aif.js cargado en index.html; build --estricto OK (AIF 284 ids); prueba t13-aif 47/47 y t03/t04/t06/t10/t11/t12 todo PASA (t12 ajustado a 5 examenes). Ajuste: imagen de ingenieria-prompts igualada a analogias.json. Pendiente AIF: banco (X4) y medicion en frio (X6); elementos AIF de analogias.json siguen sin tildes.
- [x] X4 2026-12-23: banco original AIF, 130 preguntas (practica-test-1 y -2, 65 cada una: 13/16/18/9/9 por dominio), escrito con IA desde la guia y la documentacion de AWS (no de bancos comerciales). 78 URLs responden 200; parecido maximo 0,25; correcta mas larga 23 % y mas corta 26 % (se alargaron 11 opciones correctas demasiado cortas). Costo real: 575.738 tokens (363k + 213k) vs 600-700k. build --estricto OK; t13 (ajustada al banco) y el resto de pruebas PASA. Pendiente AIF: X6 medicion en frio y X7 cierre.
- [ ] Examenes nuevos (SOA, SAP, DOP, DEA, AIP): etapa 1 (planes) hecha por agentes el 2026-12-23 en simulaciones/plan-<CERT>/ (local); falta aprobacion de Hector. Sin banco hasta tener simulacros; los mini examenes si van. MLA en espera (C02 en beta).

# CloudOps Engineer Associate (SOA-C03) — 2026-12-23
- [x] X2 y grupo 1 (agente nuevo sonnet-high, 116.522 tokens vs 325-425k, ~18 min): modulo systems-manager ("Taller de mantenimiento de la flota", 14 elementos) + 16 elementos en modulos existentes, "SOA" en 22 modulos, entrada SOA-C03 en examenes.json; lecciones monitoreo, mensajeria, systems-manager, lambda y ec2 (25 minis, 70 URLs 200, 0 errores). Medido: ~23k por leccion. SOA NO esta en ACTIVOS. Faltan 18 lecciones: endurecimiento-computo, iac-plataforma, cicd, contenedores / escalado-balanceo, rds, dynamodb, cache, recuperacion-desastres / s3, almacenamiento-archivos, vpc, entrega-contenido / iam, organizations, cumplimiento-auditoria, cifrado, servicios-seguridad. Por confirmar: nombre "AWS Ops Agent (antes DevOps Agent)" en el examen.
- [x] X3 completo y X5 2026-12-23 (4 agentes en paralelo: G2 286.203, G3 264.361, G4 209.736, G5 294.575 = 1.054.875 tokens vs 420-600k reestimado y ~1,0 M original; ~11-14 min cada uno): 23/23 lecciones SOA, 115 minis (25/25/25/19/21), SOA en ACTIVOS (ORDEN.SOA, CANT.SOA), data/soa.js en index.html, 4 siglas nuevas (BGP, JVM, NXDOMAIN, SERVFAIL). build --estricto OK; t14-soa nueva y todas las pruebas PASA (t12 ajustada a 6 examenes). Sin banco (Hector aun no tiene simulacros). Pendiente SOA: medicion en frio (opcional, 65 = 14/14/14/11/12) y banco cuando haya simulacro.
- Contenido viejo por corregir (detectado por los agentes; con OK de Hector): SAA/DVA rds.json (cifrar una RDS existente: hay mas opciones que snapshot, p. ej. blue/green y replica cifrada); SAA-T1-51 y SAA-T4-12 (Performance Insights termino 2026-07-31, ahora CloudWatch Database Insights); SCS recuperacion-desastres y respuesta-incidentes (readiness check de ARC cerrado a clientes nuevos).

# Solutions Architect Professional (SAP-C03) — 2026-12-23
- [x] X2, X3 y X5 en un dia con 6 agentes sonnet-high en paralelo (G1 289.979, G2 319.826, G3 316.523, G4 299.346, G5 327.572, G6 314.780 = 1.868.026 tokens vs 1,6-1,9 M; ~19-22 min cada uno; ~60k por leccion): 31/31 lecciones, 155 minis, 38 elementos nuevos, 21 siglas, activa en app y artifact (version 1798080555-a74d). Minis leidos uno por uno; explicaciones no releidas una por una.
- [ ] Banco SAP: esperar simulacros de Hector. Medicion en frio de 75: con su OK.
- Contenido viejo por corregir (con OK de Hector), se suma a la lista de SOA: DVA seguridad-ia (Bedrock Agents Classic, cerrado a nuevos); CLF y SAA migracion (Application Migration Service ahora es AWS Transform MGN); DVA monitoreo (SDK de X-Ray en mantenimiento); SAA practica-test-5 y DVA practica-test-5 (5,500 lecturas por prefijo de S3, hoy 11,000); analogias: Audit Manager cerrado a nuevos.

# DevOps Engineer Professional (DOP-C02) — 2026-12-24
- [x] X2, X3 y X5 con 4 agentes sonnet-high en paralelo (G1 314.167, G2 292.541, G3 293.388, G4 326.587 = 1.226.683 tokens vs 1,1-1,25 M; ~12-15 min cada uno; ~65k por leccion): 19/19 lecciones, 95 minis, modulo nuevo pruebas-pipeline, 23 elementos en modulos existentes, 7 siglas, activa en app y artifact. Minis leidos uno por uno; explicaciones no releidas una por una.
- [ ] Banco DOP: esperar simulacros de Hector. Medicion en frio: con su OK.
- Contenido viejo por corregir (con OK de Hector), se suma a las listas de SOA y SAP: SCS analitica ofrece CloudTrail Lake sin avisar que esta cerrado; SCS cumplimiento-auditoria usa mucho Audit Manager (cerrado a nuevos); SOA organizations (mover una cuenta de OU: existe la auto-inscripcion con landing zone 3.1+).

# Data Engineer Associate (DEA-C01) — 2026-12-24
- [x] Integracion y 19 lecciones (4 agentes nuevos sonnet-high, 1.123.884 tokens vs 1,2-1,35 M): 4 modulos nuevos anexos de analitica (lago-datos, transformacion-datos, almacen-datos, consulta-analitica), 95 minis, activo en la app. Los 95 minis leidos (enunciado, opciones y respuesta); explicaciones no releidas.
- [x] Security: aviso de vigencia (Audit Manager, CloudTrail Lake, ARC readiness check) en 5 lecciones; ninguna respuesta cambio.
- [ ] Banco DEA: esperar simulacros de Hector. Medicion en frio: con su OK.
- [x] Vigencia Snowball: las lecciones CLF, SAA, SAP y DEA ya avisan el retiro. AWS Data Exchange cierra a suscriptores nuevos el 2027-01-15 (avisado en DEA).

# Generative AI Developer Professional (AIP-C01) — 2026-12-24
- [x] Integracion y 20 lecciones (4 agentes nuevos sonnet-high, 1.318.246 tokens vs 1,2-1,4 M): 2 modulos nuevos (almacen-vectorial, costo-rendimiento-genai), 67 elementos, 100 minis, activo en la app. Los 100 minis leidos (enunciado, opciones y respuesta); explicaciones no releidas.
- [ ] Banco AIP: esperar simulacros de Hector. Medicion en frio: con su OK.
- [x] Vigencia corregida 2026-12-24: DVA/seguridad-ia (retencion de prompts), SAA-T5-38 (11,000 lecturas), SAA-T1-51 y SAA-T4-12 (Database Insights), CLF/migracion y analogias (Snow Family). Ninguna respuesta correcta cambio.
- [x] MLA-C02 y AIB-C01, fases 1 y 2 (2026-12-24): planes con 2 agentes sonnet-high (MLA 200.549, AIB 254.273 = 454.822 tokens vs 250k). MLA: 25 lecciones (19 reutilizadas + 6 nuevas), 107 habilidades, 125 minis 35/30/30/30, grupos G1-G5. AIB: 15 lecciones (10 + 5), 58 habilidades, 75 minis 18/21/18/18, grupos G1-G3. Integrado: 11 módulos nuevos, 52 elementos, fichas en examenes.json, ORDEN y CANT en build.mjs.
- [x] MLA y AIB, fases 3 a 5 (2026-12-24): 40 lecciones y 200 minis con 8 agentes sonnet-high = 2.266.808 tokens (est. ~2,6 M). Leidos los 200 minis; 3 repetidos entre grupos reescritos (calidad-datos-ml-m4, orquestacion-m5, entrenar-ajustar-fm-mla-m5). 27 siglas al glosario, 32 elementos, 11 edificios, ambientes "Villa deportiva" y "Centro de negocios", nivel Business en el inicio, emojis propios para todos los temas.
- [x] Vigencia 2026-12-24: AWS Lambda permite 30 min (no 15); corregido en AIP/analitica y SAP/agentes-ia. Ninguna respuesta cambio.
- [ ] MLA y AIB pendiente: banco de practica cuando Hector pase simulacros; medicion en frio con su OK. POR CONFIRMAR: minutos y precio del MLA-C02 estandar; numero de preguntas del AIB estandar (65 es valor de trabajo); ISO/IEC 42001 y 23053 contra iso.org; si el examen aun pregunta servicios cerrados a clientes nuevos (Clarify, Model Monitor, Ground Truth).
- [x] Repaso a medida (2026-12-25): escalones 1/3/7/14/30 x1,5 si nunca fallada y seguro, x0,6 si cuesta; fallo baja 2 escalones, duda baja 1; con fecha de examen lo que caeria despues se reparte en los 7 dias previos (SRS.toca, sin cambiar lo guardado). Boton «Solo tengo 5 minutos» en el inicio. Prueba t32.
- [x] Pomodoro por leccion (2026-12-25, js/pomo.js): opcional, 20 min de estudio + 3 preguntas de lo recien visto (tope 5 min) + 5 de descanso (15 cada 4 rondas); no corta tarjetas y se detiene fuera de la leccion. Mini examenes: opciones ocultas hasta «Ver opciones». Prueba t33.
- [x] Idioma de las preguntas y frases clave (2026-12-25, js/frases.js): «Inglés» (por defecto) o «Español primero» en Perfil e inicio (EA.aj.idioma, por dispositivo); 37 frases del examen con significado y qué piden, plegadas bajo el enunciado al practicar, solo si estan donde la pregunta pide algo y con su cita (no en simulacros ni medición), pantalla y práctica de 8. Prueba t34.
- [ ] Idea sin aprobar: repaso en audio con pregunta y respuesta.
