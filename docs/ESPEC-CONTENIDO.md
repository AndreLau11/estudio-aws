# Especificacion de contenido — lecciones CLF-C02

Proyecto: `C:\Users\hector.lau\EstudioAWS`. App de estudio offline para que Hector y sus hermanos preparen AWS Certified Cloud Practitioner (CLF-C02). Espanol neutro (Guatemala), tono cercano, frases cortas.

## Reglas que no se rompen

1. **Una analogia por modulo, siempre la misma.** Fuente unica: `contenido/analogias.json`. Cada modulo tiene una `imagen` (ej. VPC = "Condominio cerrado") y `elementos` (cada concepto con su equivalente fijo). Toda explicacion de una leccion usa SOLO la imagen y los elementos de su modulo. Si mencionas un servicio de otro modulo, usa el elemento de ESE modulo tal cual esta en analogias.json (ej. EC2 siempre "carro alquilado"), nunca inventes otra imagen.
2. **No edites `analogias.json`.** Si necesitas un concepto que no esta en los `elementos` de tu modulo, inventale un equivalente coherente con la imagen del modulo y ponlo en `elementos_nuevos` de tu leccion; Hector/Claude lo integran despues.
3. **Solo fuentes oficiales y vigentes** (docs.aws.amazon.com, aws.amazon.com, whitepapers de AWS). Base: guia oficial CLF-C02 https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html (lee los task statements de cada dominio y las listas in-scope / out-of-scope). Nombres actuales siempre (IAM Identity Center, no "AWS SSO"; AWS Health Dashboard, no "Personal Health Dashboard"; EventBridge, no "CloudWatch Events"; llaves FIDO, no "U2F"). No incluyas servicios fuera de alcance de CLF-C02 (CodeDeploy, CodeArtifact, Wavelength, FSx for Lustre, Network Firewall, etc.) salvo como distractor marcado.
4. **Nivel CLF**: que es, para que sirve, cuando elegirlo vs su par confundible, modelo de cobro y responsabilidad compartida. Sin detalle de configuracion de nivel Associate.
5. Cada dato tecnico lleva la URL oficial de donde sale (campo `fuente`). No inventes cifras; si no la confirmas en la fuente, no la pongas.
6. Preguntas tipo examen (`mini_examen`): enunciado y opciones en **ingles** (como el examen real), explicacion en **espanol** con la analogia. Escenarios originales, no copiados de dumps ni de simulaciones.

## Archivo por modulo

`contenido/lecciones/CLF/<id-modulo>.json` (UTF-8, JSON valido, validar con `node -e "JSON.parse(require('fs').readFileSync('<ruta>','utf8'))"`).

```json
{
  "modulo": "vpc",
  "examen": "CLF",
  "orden": 5,
  "titulo": "Redes: VPC",
  "imagen": "Condominio cerrado",
  "dominios": ["CLF-3"],
  "objetivo": "Una frase: que vas a poder responder al terminar.",
  "tareas_guia": ["Task statement de la guia oficial que cubre (texto corto)"],
  "calentamiento": [
    { "id": "vpc-c1", "pregunta": "Pregunta simple en espanol, antes de explicar nada", "opciones": {"A":"...","B":"...","C":"..."}, "correctas": ["B"], "explicacion": "1-2 frases con la analogia" }
  ],
  "tarjetas": [
    { "id": "vpc-t1", "titulo": "Que es una VPC", "analogia": "Texto con la imagen del modulo (2-3 frases)", "concepto": "Lo tecnico preciso en 2-4 frases", "clave_examen": "Senal que aparece en las preguntas (opcional)", "fuente": "https://docs.aws.amazon.com/..." }
  ],
  "practica": [
    { "id": "vpc-p1", "despues_de": "vpc-t2", "pregunta_libre": "Pregunta para responder SIN opciones", "respuesta": "Respuesta modelo corta", "nucleo": "Lo minimo que debe decir para contar como correcta" }
  ],
  "pares": [
    { "a": "Security Group", "b": "NACL", "a_es": "Portero de cada casa (stateful, solo permite)", "b_es": "Garita de la calle (stateless, permite y niega)", "como_distinguir": "Una linea" }
  ],
  "mini_examen": [
    { "id": "vpc-m1", "dominio": "CLF-3", "seleccion": 1, "enunciado": "English scenario...", "opciones": {"A":"...","B":"...","C":"...","D":"..."}, "correctas": ["C"], "palabra_decisiva": "...", "explicacion": "Espanol, con la analogia", "distractores": {"A":"por que falla","B":"...","D":"..."}, "regla": "condicion -> respuesta; contraste", "fuente": "https://..." }
  ],
  "avance_siguiente": { "modulo": "ec2", "pregunta": "Pregunta intrigante que se responde en el siguiente modulo, usando la imagen de ESE modulo" },
  "reglas": ["Regla cheat-sheet: condicion -> respuesta; contraste"],
  "elementos_nuevos": { "Concepto": "Equivalente dentro de la imagen del modulo" },
  "fuentes": ["https://..."]
}
```

Cantidades: calentamiento 4; tarjetas 6-10 (una idea por tarjeta); practica 3-4 (repartidas entre tarjetas); pares 1-3; mini_examen 5 (al menos 1 de seleccion multiple "Select TWO"); reglas 3-6.

## Orden de modulos CLF (para `orden` y `avance_siguiente`)

1 conceptos-nube · 2 infra-global · 3 iam · 4 organizations · 5 vpc · 6 ec2 · 7 escalado-balanceo · 8 lambda · 9 contenedores · 10 s3 · 11 almacenamiento-archivos · 12 rds · 13 dynamodb · 14 cache · 15 mensajeria · 16 orquestacion · 17 api-gateway · 18 entrega-contenido · 19 cognito · 20 cifrado · 21 servicios-seguridad · 22 monitoreo · 23 iac-plataforma · 24 cicd · 25 analitica · 26 ia-ml · 27 servicios-negocio · 28 migracion · 29 costos-soporte (el 29 no lleva avance_siguiente: su avance invita a la Parte 2, simulacros).

## Asignacion de servicios in-scope que no tienen modulo obvio

- DocumentDB, Neptune -> dynamodb (como "otras paredes especializadas"); OpenSearch -> analitica; Elastic Disaster Recovery -> almacenamiento-archivos; PrivateLink, Client VPN -> vpc; Service Catalog, License Manager, Well-Architected Tool, Service Quotas -> monitoreo; RAM, Control Tower -> organizations; Directory Service -> iam; Lightsail, Outposts, Batch -> ec2; Migration Evaluator, Application Discovery Service, Migration Hub, SCT -> migracion; Amazon Q, Bedrock -> ia-ml.

---

# SAA-C03 (Solutions Architect Associate) — agregado 2026-12-09

Todo lo anterior aplica igual (misma analogia por modulo, mismas fuentes oficiales, nombres vigentes, mismo formato JSON), con estos cambios:

- Guia oficial: https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html (task statements por dominio y listas in-scope / out-of-scope). Dominios: SAA-1 Arquitecturas seguras 30 %, SAA-2 Resilientes 26 %, SAA-3 Alto rendimiento 24 %, SAA-4 Optimizadas en costo 20 %.
- Lecciones en `contenido/lecciones/SAA/<id-modulo>.json`, con `"examen": "SAA"`.
- **Nivel Associate**: diseno y trade-offs (cuando A vs B segun requisitos de disponibilidad, rendimiento, costo, seguridad), escenarios con varias piezas, limites y comportamientos que deciden la opcion. No repetir lo basico de CLF: la primera tarjeta puede ser un repaso de 2-3 frases y luego profundizar.
- Cantidades: calentamiento 4; tarjetas 8-12; practica 4; pares 2-4; mini_examen 5 (escenarios largos tipo SAA, al menos 1 "Select TWO"); reglas 4-8.
- Cada pregunta del mini_examen lleva TAMBIEN `enunciado_es` y `opciones_es` (traduccion fiel al espanol, nombres de AWS en ingles, "Select TWO" -> "(Elige DOS)").
- Orden SAA (para `orden` y `avance_siguiente`): 1 infra-global · 2 iam · 3 organizations · 4 vpc · 5 ec2 · 6 escalado-balanceo · 7 lambda · 8 contenedores · 9 s3 · 10 almacenamiento-archivos · 11 rds · 12 dynamodb · 13 cache · 14 mensajeria · 15 orquestacion · 16 api-gateway · 17 entrega-contenido · 18 cognito · 19 cifrado · 20 servicios-seguridad · 21 monitoreo · 22 iac-plataforma · 23 cicd · 24 analitica · 25 ia-ml · 26 migracion · 27 recuperacion-desastres · 28 costos-soporte (el 28 no lleva avance_siguiente).
- Las lecciones CLF del mismo modulo (`contenido/lecciones/CLF/<id>.json`) sirven de base para la analogia y el tono; no las modifiques.

## Banco SAA (simulaciones de Hector)

- Fuente: `simulaciones/SAA-practica-N.txt` (6 simulaciones de Tutorials Dojo, 65 preguntas cada una). Salida: `contenido/preguntas/SAA/practica-test-N.json`, mismo formato que `contenido/preguntas/CLF/practica-intento6.json` (incluye `enunciado_es` y `opciones_es`), `"examen": "SAA"`, `"version_examen": "SAA-C03"`, ids `SAA-T<N>-<NN>`.
- Dominio segun "Tematica": Design Secure Architectures -> SAA-1; Design Resilient Architectures -> SAA-2; Design High-Performing Architectures -> SAA-3; Design Cost-Optimized Architectures -> SAA-4.
- Explicacion propia en espanol con la analogia (no copiar la explicacion de Tutorials Dojo; sus enlaces a tutorialsdojo.com no van en referencias: solo docs.aws.amazon.com / aws.amazon.com).
- Revisar contra lo vigente: estado vigente / actualizada / retirada con nota (servicios retirados, nombres viejos, limites que cambiaron, preguntas ambiguas hoy), y `fuera_alcance: true` si la respuesta correcta esta fuera de alcance de SAA-C03.

---

# DVA-C03 (Developer Associate) — agregado 2026-12-09

Todo lo de CLF y SAA aplica igual (una analogia fija por modulo, `analogias.json` no se edita, solo docs.aws.amazon.com / aws.amazon.com, nombres vigentes, mismo formato JSON), con estos cambios. DVA-C02 se retiro el 2026-11-30; DVA-C03 rige desde 2026-12-01 y agrega IA (desarrollo asistido y servicios de IA gestionados). Verificado el 2026-12-09: todas las paginas de abajo cargaron bien.

## Guia oficial y dominios

- Guia: https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/developer-associate-03.html
- Dominios: https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/developer-associate-03-domain1.html (y `-domain2.html`, `-domain3.html`, `-domain4.html`)
- Servicios in-scope: https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/dva-03-in-scope-services.html
- Servicios out-of-scope: https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/dva-03-out-of-scope-services.html
- Cambios C02 -> C03: https://docs.aws.amazon.com/aws-certification/latest/developer-associate-03/dva-03-comparison.html
- Examen: 65 preguntas (50 puntuadas), 130 min, aprobacion 720. Dos tipos: opcion multiple y **respuesta multiple** (2 o mas correctas entre 5 o mas opciones; hay que acertar todas). Por eso el `mini_examen` puede usar "Select TWO" o "Select THREE".
- Fuera del trabajo del candidato (no preguntar a fondo): disenar arquitecturas/esquemas, disenar pipelines CI/CD, administrar usuarios/grupos IAM, administrar servidores/SO, elegir modelos fundacionales / prompt engineering / RAG, disenar marcos de seguridad o gobierno de IA, disenar ETL, disenar redes.

| Dominio | Peso | Tareas (resumen de la guia) |
|---|---|---|
| DVA-1 Desarrollo con servicios de AWS | 30 % | 1.1 Codigo para apps en AWS: acoplamiento/desacople, sincrono vs asincrono, tolerancia a fallos (retry con backoff, degradacion elegante), crear y mantener APIs (transformaciones, validacion), SDK/API, streaming, serializar/deserializar, eventos (EventBridge, S3 Event Notifications, SQS, SNS), **herramientas de desarrollo asistido por IA** (generar, revisar, optimizar codigo, spec-driven, escaneo de seguridad), **integrar servicios de IA gestionados**. 1.2 Codigo para Lambda: acceso a VPC, configuracion (memoria, concurrencia, timeout, runtime, handler, layers, extensions), ciclo de eventos y errores (destinations, DLQ), integracion (event source mappings, API Gateway, DynamoDB). 1.3 Almacenes de datos: ciclo de vida (S3 Lifecycle, TTL, retencion), elegir almacen segun patron de acceso, cache segun almacen, configurar DynamoDB (claves de alta cardinalidad, consistencia, query vs scan, indices). |
| DVA-2 Seguridad | 26 % | 2.1 Autenticacion y autorizacion: federacion, control de acceso (permisos finos, tokens, MFA), acceso programatico, **presigned URLs** (S3 y CloudFront), llamadas autenticadas, permisos para principals y recursos, asumir un rol. 2.2 Cifrado y datos sensibles: en reposo y en transito, certificados (ACM, Private CA), client-side vs server-side, claves, certificados y llaves SSH de desarrollo, identificar/enmascarar PII y PHI, gestion de secretos. 2.3 (nueva) **Riesgos de seguridad al usar servicios de IA**: pedir y gestionar acceso, controles de privacidad (VPC endpoints, entradas/salidas no usadas para entrenar), filtrar entradas/salidas del modelo (filtros de contenido, PII, temas denegados, prompt injection), asegurar interacciones de agentes (autorizacion de herramientas, aislamiento de sesion, aprobacion humana), proteger datos sensibles en logs. |
| DVA-3 Pruebas y despliegue | 22 % | 3.1 Artefactos: dependencias, imagenes de contenedor (ECR, Dockerfile, tags, lifecycle), repositorios, configuracion por ambiente (AppConfig, Parameter Store, Secrets Manager), stages y endpoints de API Gateway. 3.2 Pruebas: validar con SAM/CDK/CloudFormation, mock APIs, eventos de prueba JSON, ambientes (alias de Lambda, tags de imagen, ramas de Amplify, entornos Copilot, APIs), **IA para generar tests**. 3.3 Despliegue CI/CD: empaque de Lambda (.zip, imagen, layers), ECS/EKS/Fargate y rolling updates, plantillas IaC, CodeDeploy, CodePipeline, estrategias (blue/green, canary, rolling), rollback automatico o manual, control de versiones (etiquetas, ramas), **IA en CI/CD**. |
| DVA-4 Solucion de problemas y optimizacion | 22 % | 4.1 Analisis de causa raiz: depurar codigo e integraciones, interpretar metricas/logs/trazas, consultar logs, fallos de despliegue por logs, **IA para analizar errores**. 4.2 Observabilidad: logging estructurado, metricas personalizadas, alertas (cuotas, despliegues), tracing, health checks (liveness/readiness). 4.3 Optimizacion: concurrencia (provisioned concurrency, Auto Scaling, thread pools, connection pooling), memoria y computo, mensajeria (SQS, fan-out SNS), cache (ElastiCache, DAX, CloudFront), cuellos de botella (CloudWatch), **IA para optimizar**. |

## Que cambia respecto a CLF y SAA

- Los modulos reutilizan la misma analogia, pero cada leccion DVA se escribe desde el **codigo del desarrollador**: llamada de SDK/CLI/API, codigo de error HTTP o de excepcion, reintentos con backoff exponencial y jitter, idempotencia, paginacion, limites y cuotas (throttling), timeouts, tamanos maximos, formato del evento/payload (JSON), y que hace el codigo cuando algo falla. No es diseno de arquitectura (eso fue SAA): la pregunta tipo es "el codigo hace X y falla / es lento / es inseguro, ¿que cambias?".
- Se permiten fragmentos cortos de codigo, comandos AWS CLI y JSON (politicas, eventos, plantillas SAM/CloudFormation) dentro de `concepto`, `clave_examen`, `enunciado` y `explicacion` (bloques de 3-8 lineas, Python o JavaScript). Los comandos y nombres de API van tal cual, sin traducir.
- Todo codigo de error, limite, cuota o cifra se pone SOLO si se confirmo en la documentacion oficial y va con su `fuente`; si no se confirma, se describe sin cifra ("hay un limite; consulta la cuota vigente").
- Lecciones en `contenido/lecciones/DVA/<id-modulo>.json` con `"examen": "DVA"`. Banco de preguntas reservado en `contenido/preguntas/DVA/` (mismo formato que `contenido/preguntas/SAA/`, `"version_examen": "DVA-C03"`, ids `DVA-T<N>-<NN>`); por ahora no hay simulaciones de Hector para DVA, asi que esa carpeta queda para el banco futuro.
- Cantidades: calentamiento 4; tarjetas 8-12; practica 4; pares 2-4; mini_examen 5 (escenarios de desarrollador; al menos 1 de respuesta multiple "Select TWO" o "Select THREE"; `seleccion` = numero de correctas); reglas 4-8. Cada pregunta lleva `enunciado_es` y `opciones_es` (nombres de AWS y codigo en ingles). `dominios` usa los ids `DVA-1..4` y `tareas_guia` los "Task N.N" de la tabla.
- Nombres vigentes extra: Amazon Data Firehose (no "Kinesis Data Firehose"); AWS CLI; Kiro (no inventar otros IDE de IA); Amazon Bedrock AgentCore; Amazon Quick (no confundir con QuickSight, que es out-of-scope).

## Modulos DVA en orden de estudio (24)

Orden para `orden` y `avance_siguiente` (el 24 no lleva avance_siguiente; invita a simulacros):

1 iam · 2 sdk-cli-apis · 3 vpc · 4 ec2 · 5 escalado-balanceo · 6 lambda · 7 contenedores · 8 s3 · 9 rds · 10 dynamodb · 11 cache · 12 mensajeria · 13 orquestacion · 14 analitica · 15 api-gateway · 16 cognito · 17 entrega-contenido · 18 cifrado · 19 monitoreo · 20 iac-plataforma · 21 cicd · 22 ia-ml · 23 desarrollo-asistido-ia · 24 seguridad-ia

Reutilizados de `analogias.json` (21, todos ya listan "DVA" en `examenes`): iam, vpc, ec2, escalado-balanceo, lambda, contenedores, s3, rds, dynamodb, cache, mensajeria, orquestacion, analitica, api-gateway, cognito, entrega-contenido, cifrado, monitoreo, cicd, iac-plataforma, ia-ml. **No se usan en DVA** (sin "DVA" en `examenes`): conceptos-nube, infra-global, organizations, almacenamiento-archivos, servicios-seguridad, migracion, recuperacion-desastres, costos-soporte, servicios-negocio.

Nuevos (3), a integrar primero en `analogias.json` (regla 4 de analogias: el elemento se agrega alla antes de usarlo; el agente de lecciones los pone en `elementos_nuevos` y Hector/Claude los integran). Ninguna imagen se repite con las 30 existentes:

| id nuevo | Imagen (no usada antes) | Por que la guia lo exige | Elementos sugeridos |
|---|---|---|---|
| sdk-cli-apis | "Caja de herramientas del tecnico" | Skills 1.1.3, 1.1.5, 1.1.7, 2.1.3, 2.1.5, 2.1.7: SDK/CLI/API, reintentos, serializacion, credenciales, firma de peticiones, asumir rol. Ningun modulo de analogias lo cubre (CLI aparece solo dentro de cicd/iac-plataforma). | SDK = juego de herramientas hecho para tu lenguaje; AWS CLI = la misma herramienta usada desde la terminal; CloudShell = el banco de trabajo ya montado en el navegador; cadena de credenciales = llavero con orden de prueba; peticion firmada (SigV4) = pedido con el sello del tecnico; backoff con jitter = esperar un rato cada vez mayor y distinto antes de reintentar; paginacion = entregar las piezas en cajas, la siguiente con el token. |
| desarrollo-asistido-ia | "Cabina con piloto y copiloto" | Skills 1.1.9, 3.2.5, 3.3.9, 4.1.5, 4.3.6 (IA para generar/revisar codigo, tests, CI/CD, errores, optimizacion). | Piloto = el desarrollador (decide y firma); copiloto = el asistente de IA; Kiro = la cabina con checklist escrito antes de despegar (spec-driven: requisitos, diseno, tareas); autocompletado = el copiloto adelanta la siguiente instruccion; revision automatica = el copiloto repasa la lista de verificacion; el piloto aprueba siempre antes de aterrizar (revision humana). |
| seguridad-ia | "Aduana de frontera" | Task 2.3 completa (5 skills): acceso a IA, privacidad, filtrado de entradas/salidas, agentes, logs. | Permiso de entrada (acceso al modelo) = visa; VPC endpoint = pasillo privado de la aduana, sin salir a la calle; guardrails = inspectores en entrada y salida (contenido, PII, temas prohibidos); prompt injection = contrabando disfrazado de paquete normal; agente con autorizacion de herramientas = viajero que solo usa las puertas que su pase permite; aprobacion humana = oficial que firma el paso de lo delicado; log con datos sensibles = libro de registro que no debe copiar el pasaporte completo. |

`servicios-negocio` y `almacenamiento-archivos` no se reutilizan, por eso Amplify y EFS se reasignan abajo.

## Servicios in-scope que cubre cada modulo y enfoque de desarrollador

Formato: **Tarea de la guia · Servicios in-scope · Enfoque DVA** (lo que lo distingue de CLF/SAA).

1. **iam** — DVA-2 (2.1) · IAM, STS. Escribir politicas (identity-based, resource-based, condiciones) para el codigo; rol de ejecucion vs rol asumido (`AssumeRole`, credenciales temporales de STS); evaluacion de permisos y por que sale `AccessDenied`; MFA en llamadas. NO administrar usuarios/grupos (fuera del trabajo del candidato).
2. **sdk-cli-apis** (nuevo) — DVA-1 (1.1) y DVA-2 (2.1) · AWS CLI, AWS CloudShell, SDKs y APIs de servicio. Cadena de credenciales (variables de entorno, perfiles, rol del compute); perfiles y regiones; firma SigV4; errores del cliente (4xx) vs del servicio (5xx) y throttling; reintentos con backoff exponencial y jitter y modo de reintento del SDK; idempotencia; paginacion (tokens, `--max-items`, paginators); serializar/deserializar JSON y binarios; `--dry-run`; filtros con `--query`.
3. **vpc** — DVA-1 (1.2.1), DVA-2 · Amazon VPC, AWS PrivateLink. Solo lo que el codigo necesita: Lambda dentro de una VPC (subredes, security group, salida a internet via NAT), VPC endpoints (interface/gateway) y PrivateLink para llegar a servicios AWS sin internet (incluida IA). NO disenar redes.
4. **ec2** — DVA-3, DVA-4 · EC2, EBS, EFS (EFS se agrega aqui: montaje desde EC2/Lambda/contenedores). Perfil de instancia (rol) para que el SDK tome credenciales solo; user data; metadata de instancia (IMDSv2); EBS (cifrado, snapshots) vs EFS para los datos de la app. NO administrar servidores ni SO.
5. **escalado-balanceo** — DVA-4 (4.2.5, 4.3.1) · Elastic Load Balancing (ELB), EC2 Auto Scaling. Health checks (liveness/readiness) y que devuelve la app; headers `X-Forwarded-*`; estado de sesion fuera de la instancia; rolling updates con el ASG; 502/503/504 y su causa; connection pooling y thread pools frente a la concurrencia.
6. **lambda** — DVA-1 (Task 1.2 completa), DVA-3 (3.3.1), DVA-4 (4.3) · AWS Lambda. Handler, runtime, memoria, timeout, variables de entorno, layers, extensions; invocacion sincrona, asincrona y event source mapping, y que reintenta cada una; errores: destinations, DLQ, fallos parciales de lote; concurrencia reservada vs provisioned; cold start; acceso a VPC; empaque (.zip vs imagen); versiones y alias (ambientes, canary); eventos de prueba JSON; ajuste de memoria/CPU.
7. **contenedores** — DVA-3 (3.1.2, 3.3.2) · Amazon ECR, Amazon ECS, Amazon EKS, AWS Fargate. Dockerfile, build/tag/push a ECR, tags vs `latest`, lifecycle policies y escaneo de imagenes; task definition (rol de tarea vs rol de ejecucion, variables de entorno, secretos desde Secrets Manager/Parameter Store), manifests de EKS, Fargate vs EC2 como launch type, rolling updates y rollback.
8. **s3** — DVA-1 (1.1.8, 1.3), DVA-2 (2.1.4, 2.2) · Amazon S3, S3 Glacier. PutObject/GetObject, multipart upload, presigned URLs (vigencia, quien firma), S3 Event Notifications (a Lambda/SQS/SNS/EventBridge), lifecycle y retencion, versionado, cifrado SSE-S3/SSE-KMS/SSE-C y client-side, CORS, errores 403/404 y 503 Slow Down, prefijos.
9. **rds** — DVA-1 (1.3), DVA-4 · Amazon RDS, Amazon Aurora. Elegir relacional vs NoSQL segun patron de acceso; conexiones desde Lambda (connection pooling, cold start, proxy de conexiones), autenticacion IAM a la base, credenciales en Secrets Manager con rotacion, endpoints de lectura, cifrado.
10. **dynamodb** — DVA-1 (1.3.4, 1.2.4), DVA-4 · Amazon DynamoDB. El servicio mas preguntado: claves de particion de alta cardinalidad, sort key, GSI vs LSI, `Query` vs `Scan`, consistencia eventual vs fuerte y su costo, modos de capacidad (aprovisionada, on-demand), `ProvisionedThroughputExceededException` y backoff, escrituras condicionales (bloqueo optimista), transacciones, TTL, Streams + Lambda, paginacion, operaciones por lote y items no procesados, tamano maximo de item (confirmar la cifra en doc oficial).
11. **cache** — DVA-1 (1.3.3), DVA-4 (4.3.4) · Amazon ElastiCache, DAX (DynamoDB Accelerator; se ensena aqui), mencion cruzada a CloudFront. Lazy loading vs write-through, TTL y expiracion, Redis/Valkey vs Memcached segun necesidad, DAX vs ElastiCache segun el almacen, invalidacion.
12. **mensajeria** — DVA-1 (1.1.1, 1.1.2, 1.1.8), DVA-4 (4.3.3) · Amazon SQS, Amazon SNS, Amazon EventBridge. Desacoplar; sincrono vs asincrono; SQS estandar vs FIFO, visibility timeout, long polling, DLQ y reintentos maximos, borrar el mensaje solo tras procesar, idempotencia (duplicados); SNS fan-out a SQS y filtros de suscripcion; EventBridge (buses, reglas, patrones, scheduler); tamanos y retencion de mensajes (confirmar cifras en doc).
13. **orquestacion** — DVA-1 (1.1) · AWS Step Functions. Standard vs Express; estados (Task, Choice, Parallel, Map, Wait); `Retry` y `Catch` con backoff declarativo; patrones de integracion (request-response, `.sync`, callback con task token); ASL (JSON); cuando Step Functions reemplaza codigo de coordinacion dentro de Lambda.
14. **analitica** — DVA-1 (1.1.6) · Amazon Kinesis (Data Streams), Amazon Data Firehose, Amazon Athena, Amazon OpenSearch Service (se agrega aqui). Producir y consumir streams con el SDK (clave de particion, `ProvisionedThroughputExceededException`, KPL/KCL, enhanced fan-out); Kinesis + Lambda (lotes, checkpoint, orden por shard); Firehose para entregar a S3/OpenSearch; Athena para consultar logs en S3 con SQL; OpenSearch para busqueda. NO disenar ETL (Glue y Redshift no estan en la lista).
15. **api-gateway** — DVA-1 (1.1.4), DVA-3 (3.1.5, 3.2.2, 3.2.3) · Amazon API Gateway, AWS WAF (se agrega aqui como proteccion de la API). REST vs HTTP vs WebSocket; integracion proxy vs no proxy (formato del evento y de la respuesta de Lambda proxy), plantillas de mapeo, validacion de request con modelos, stages y stage variables, despliegues y canary de stage, planes de uso y API keys, throttling y cache, autorizadores (IAM, Lambda authorizer, Cognito), mock integration, CORS, errores 4xx/5xx y 429, dominios personalizados.
16. **cognito** — DVA-2 (2.1.1, 2.1.2) · Amazon Cognito. User Pools (autenticacion; tokens JWT: ID, acceso, refresco) vs Identity Pools (credenciales AWS temporales por federacion); proveedores sociales/SAML/OIDC; autorizador de Cognito en API Gateway; triggers de Lambda; MFA.
17. **entrega-contenido** — DVA-2 (2.1.4), DVA-4 (4.3.4) · Amazon CloudFront, Amazon Route 53. Cache y TTL, invalidaciones, cache-control, URLs/cookies firmadas de CloudFront, origin access control a S3, registros de Route 53 y politicas de ruteo solo lo necesario (alias, weighted para canary, failover). Global Accelerator no esta en la lista in-scope: no usarlo como correcta.
18. **cifrado** — DVA-2 (Task 2.2 completa), DVA-3 (3.1.4) · AWS KMS, AWS Secrets Manager, AWS Systems Manager Parameter Store, AWS Certificate Manager (ACM), AWS Private CA (se agrega aqui). Envelope encryption y `GenerateDataKey`; `Encrypt/Decrypt` directo vs cliente de cifrado; claves administradas por AWS vs del cliente; key policy y grants; SSE vs client-side; TLS en transito; rotacion de secretos con Lambda; Parameter Store (String, SecureString, jerarquias) vs Secrets Manager (rotacion, costo) vs AppConfig (par a ensenar); certificados y llaves SSH de desarrollo; enmascarar PII/PHI.
19. **monitoreo** — DVA-4 (Tasks 4.1 y 4.2, 4.3.5) · Amazon CloudWatch, Amazon CloudWatch Logs, AWS CloudTrail, AWS X-Ray, AWS Systems Manager (Run Command/Session Manager solo como mencion). Logging estructurado (JSON), metric filters, **Logs Insights** (consultas), metricas personalizadas (`PutMetricData`, Embedded Metric Format), alarmas y acciones, X-Ray (segmentos, subsegmentos, anotaciones, muestreo, instrumentacion), CloudTrail para "quien llamo a la API", leer trazas para hallar el cuello de botella.
20. **iac-plataforma** — DVA-3 (3.2.1, 3.2.4, 3.3.3) · AWS CloudFormation, AWS SAM, AWS CDK, AWS Elastic Beanstalk, AWS Amplify (se agrega aqui: hosting, ramas como ambientes). Plantilla SAM (`Transform`, `AWS::Serverless::Function`), `sam build/local invoke/deploy`, change sets, stacks, parametros, outputs, drift, rollback de stack, `cdk synth/deploy`, pruebas de infraestructura; Beanstalk (politicas de despliegue: all at once, rolling, immutable, blue/green; `.ebextensions`).
21. **cicd** — DVA-3 (3.1, 3.3.4-3.3.9) · AWS CodeBuild, AWS CodeDeploy, AWS CodePipeline, AWS CodeArtifact, AWS AppConfig (se agrega aqui: configuracion por ambiente y despliegue gradual con rollback). `buildspec.yml` (fases, artefactos, variables, cache); `appspec.yml` (hooks por plataforma EC2/Lambda/ECS); estrategias de despliegue (in-place, blue/green, canary, linear, all-at-once) y rollback automatico por alarma; etapas y aprobacion manual en CodePipeline; paquetes con CodeArtifact; control de versiones (ramas, etiquetas); diagnosticar un despliegue fallido por logs. NO disenar el pipeline (fuera del trabajo del candidato).
22. **ia-ml** — DVA-1 (1.1.10), DVA-2 (2.3.1, 2.3.2) · Amazon Bedrock, Amazon Bedrock AgentCore, Amazon Quick. Invocar un modelo con el SDK (Bedrock Runtime: `InvokeModel`, `Converse`, streaming), acceso a modelos y permisos IAM, cuotas y throttling con backoff, AgentCore como plataforma para correr agentes; integrar servicios de IA gestionados en una app (llamada, serializacion, errores). NO elegir modelos, prompt engineering ni RAG. Polly, Rekognition, SageMaker AI y Strands Agents son out-of-scope: solo distractor.
23. **desarrollo-asistido-ia** (nuevo) — DVA-1 (1.1.9), DVA-3 (3.2.5, 3.3.9), DVA-4 (4.1.5, 4.3.6) · Kiro, mas el patron de uso de asistentes de IA. Que se le pide al asistente y que sigue revisando el desarrollador: generar y refactorizar codigo, spec-driven, revision automatica y escaneo de seguridad, generar pruebas y analizar resultados, aprobaciones y validacion post-despliegue, analizar errores y detectar cuellos de botella; limites (el asistente se equivoca: se prueba y se revisa; no pegar secretos en el prompt). Sin preguntas de configuracion detallada de la herramienta: solo lo que dice la guia.
24. **seguridad-ia** (nuevo) — DVA-2 (Task 2.3 completa) · Amazon Bedrock (guardrails y acceso a modelos), Amazon Bedrock AgentCore, AWS PrivateLink / VPC endpoints, CloudWatch Logs, IAM. Pedir y administrar acceso al servicio de IA (permisos IAM, acceso a modelos); VPC endpoints para trafico privado; entradas/salidas no usadas para entrenar (confirmar redaccion exacta en la doc de Bedrock); guardrails (filtros de contenido, deteccion y redaccion de PII, temas denegados, defensa ante prompt injection); seguridad de agentes (autorizar herramientas, aislar sesiones, aprobacion humana en acciones sensibles); no dejar datos sensibles en los logs.

## Servicios in-scope sin modulo obvio (asignacion)

- AWS CloudShell, AWS CLI -> sdk-cli-apis. AWS CDK, SAM, CloudFormation, Elastic Beanstalk, AWS Amplify -> iac-plataforma. AWS AppConfig -> cicd. AWS Systems Manager: Parameter Store -> cifrado; Run Command y Session Manager -> monitoreo (mencion). AWS Private CA -> cifrado. Amazon EFS -> ec2 (con EBS). Amazon S3 Glacier -> s3. Aurora -> rds. DAX -> cache. OpenSearch, Data Firehose, Athena, Kinesis -> analitica. AWS WAF -> api-gateway. AWS PrivateLink -> vpc (y seguridad-ia). AWS STS -> iam. Kiro -> desarrollo-asistido-ia. Bedrock y Bedrock AgentCore -> ia-ml y seguridad-ia. Amazon Quick -> ia-ml (ver pendientes). Route 53 -> entrega-contenido. ELB -> escalado-balanceo.

## Grupos de modulos por etapa de lecciones

| Etapa | Modulos | Cantidad | Tema |
|---|---|---|---|
| D2 | iam, sdk-cli-apis, vpc, ec2, escalado-balanceo, lambda, contenedores | 7 | Identidad, SDK/CLI y computo |
| D3 | s3, rds, dynamodb, cache, mensajeria, orquestacion, analitica | 7 | Datos, mensajeria y eventos |
| D4 | api-gateway, cognito, entrega-contenido, cifrado, monitoreo | 5 | APIs, identidad de usuarios, cifrado y observabilidad |
| D5 | iac-plataforma, cicd, ia-ml, desarrollo-asistido-ia, seguridad-ia | 5 | Despliegue y servicios de IA |

Los nombres D2-D5 siguen a la etapa D1 (esta especificacion); Hector puede renumerar. `avance_siguiente` cruza etapas sin problema (7 contenedores -> 8 s3; 14 analitica -> 15 api-gateway; 19 monitoreo -> 20 iac-plataforma).

## Servicios out-of-scope y dudosos: no usar como respuesta correcta

Out-of-scope confirmados por la guia (solo como distractor marcado): Amazon Quick Sight, Amazon Connect, Amazon WorkMail, Amazon AppStream 2.0, Amazon WorkSpaces, Amazon GameLift, Amazon Polly, Amazon Rekognition, Amazon SageMaker AI, Strands Agents, AWS Managed Services (AMS), Amazon Elastic Transcoder, AWS Application Discovery Service, AWS Application Migration Service, AWS Transfer Family, AWS Shield Advanced, AWS Shield Standard, AWS Snow Family, AWS Storage Gateway.

Ni in-scope ni out-of-scope en las listas (la guia dice que son "no exhaustivas"; tratar con cautela: nunca como unica respuesta correcta, y confirmar en la doc oficial si se mencionan):
- AWS CodeCommit: la skill 3.1.3 pide "code repositories" en general; hablar de repositorios Git sin exigir CodeCommit.
- AWS Copilot: aparece solo como ejemplo en la skill 3.2.4.
- Amazon Q Developer (ya listado en `ia-ml` de analogias): la guia in-scope nombra Kiro, no Q Developer.
- Transcribe, Comprehend, Textract, Translate, Lex: las skills 1.1.10 y 2.2.6 hablan de "servicios de IA gestionados" y de identificar PII/PHI sin nombrarlos; solo como ejemplo, no como respuesta decisiva.
- Otros no listados: Macie, GuardDuty, Inspector, Security Hub, AWS Config, Organizations, SES, IoT Core, Global Accelerator, Glue, Redshift, Batch, AWS Backup, Lightsail, DMS, DocumentDB, Neptune, Direct Connect.
- Si una pregunta DVA necesita uno de estos para ser correcta, no escribirla.

Distractores validos (in-scope pero equivocados en el caso): sincrono vs asincrono, Query vs Scan, presigned URL vs bucket publico, rol vs access keys en el codigo, Parameter Store vs Secrets Manager vs AppConfig, canary vs rolling vs blue/green.

## Pendientes y dudas para Hector

- Amazon Quick (in-scope, categoria ML/IA): la guia no detalla su alcance; leer su pagina en docs.aws.amazon.com antes de escribir cualquier tarjeta (ia-ml).
- Aprobar imagenes y elementos de los 3 modulos nuevos antes de empezar D2 (sdk-cli-apis) y D5 (modulos 23-24); `analogias.json` no se toca desde este documento.
- Re-verificar la guia DVA y `examenes.json` al empezar cada etapa (las revisiones de la guia se publican al menos un mes antes de aplicar).

---

# Security Specialty (SCS-C03) — agregado 2026-12-09

Todo lo de CLF, SAA y DVA aplica igual (una analogia fija por modulo, `analogias.json` no se edita aqui, solo docs.aws.amazon.com / aws.amazon.com, nombres vigentes, mismo formato JSON), con estos cambios. SCS-C02 estuvo vigente hasta 2025-12-01 y SCS-C03 rige desde 2025-12-02 (fuente: apendice de comparacion de la guia). Guia revision 1.0 (2026-03-26). Verificado el 2026-12-09: cargaron bien la pagina de certificacion, la guia, los 6 dominios, in-scope, out-of-scope, tecnologias, apendice y revisiones. La ruta `security-specialty-02` de la guia devolvio 404; no se uso.

## Guia oficial y dominios

- Guia: https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03.html
- Dominios: `.../security-specialty-03-domain1.html` a `-domain6.html` (misma carpeta). In-scope: `.../scs-02-in-scope-services.html`. Out-of-scope: `.../scs-02-out-of-scope-services.html`. Tecnologias y conceptos: `.../scs-technologies-concepts.html`. Comparacion C02 -> C03: `.../security-specialty-03-appendix-b.html`.
- Pagina del examen: https://aws.amazon.com/certification/certified-security-specialty/ (65 preguntas, 170 min). Aprobacion 750 (escala 100-1000), 50 puntuadas + 15 no puntuadas (guia). Candidato objetivo: 3-5 anos asegurando soluciones en la nube. La pagina de certificacion dice que las versiones en espanol (Latinoamerica), chino simplificado y portugues (Brasil) se retiran despues del 2026-12-31: POR CONFIRMAR para estudiar con el examen en espanol.
- Tipos de pregunta: opcion multiple, **respuesta multiple** (2 o mas correctas entre 5 o mas opciones), **ordenar** (3-5 pasos en el orden correcto) y **relacionar** (pares de 3-7). Para el JSON de la app solo se usan opcion y respuesta multiple (`seleccion` = numero de correctas); ordenar y relacionar se convierten en pregunta de opcion ("¿cual es el primer paso?") o se evitan. POR CONFIRMAR si la app soportara ordenar/relacionar.
- Fuera del trabajo del candidato (no preguntar a fondo): disenar algoritmos criptograficos, analizar trafico a nivel de paquete, disenar la arquitectura global de un despliegue, administrar computo de usuario final, entrenar modelos de ML.

| Dominio | Peso | Tareas (resumen de la guia) |
|---|---|---|
| SCS-1 Deteccion | 16 % | 1.1 Monitoreo y alertas de una cuenta u organizacion: analizar cargas, health checks, agregar eventos, metricas/alertas/paneles (GuardDuty, Security Lake, Security Hub, Macie), automatizar evaluaciones (conformance packs de Config, Security Hub, SSM State Manager). 1.2 Registro: fuentes de logs, CloudTrail de organizacion, cuenta dedicada de CloudWatch, agente de CloudWatch Logs, data lakes (Security Lake) e integracion con herramientas de terceros, analizar con Logs Insights/Athena, normalizar y correlacionar (OpenSearch, Lambda, Managed Grafana), logs de red (VPC Flow Logs, flow logs de transit gateway, Route 53 Resolver logs). 1.3 Troubleshooting de monitoreo/logs/alertas: permisos y configuracion de recursos (logs de Lambda, API Gateway, CloudFront, health checks), corregir mala configuracion (agente de CloudWatch, logs faltantes). |
| SCS-2 Respuesta a incidentes | 14 % | 2.1 Disenar y probar un plan de respuesta: runbooks (Systems Manager OpsCenter), preparar servicios (acceso, herramientas, minimizar radio de impacto, Shield Advanced), probar (Fault Injection Service, Resilience Hub), remediar automaticamente (Systems Manager, Automated Forensics Orchestrator for Amazon EC2, Step Functions, Application Recovery Controller, Lambda). 2.2 Responder a eventos: capturar logs como artefactos forenses, buscar y correlacionar, **validar hallazgos para medir alcance e impacto (nuevo en C03)**, contener/erradicar/recuperar (contencion de red, restaurar backups), analisis de causa raiz (Amazon Detective). |
| SCS-3 Seguridad de la infraestructura | 18 % | 3.1 Servicios de borde: estrategia segun amenazas, CloudFront headers, AWS WAF, politicas de IoT, OWASP Top 10, CORS de S3, Shield Advanced, reglas por geografia/rate limiting/fingerprinting, **integraciones con terceros (formato OCSF, reglas WAF de terceros; nuevo)**. 3.2 Computo: AMIs e imagenes de contenedor endurecidas (Systems Manager, EC2 Image Builder), instance profiles/roles de servicio/roles de ejecucion, escaneo (Inspector en imagenes y Lambda, GuardDuty runtime), parches (Patch Manager), acceso administrativo seguro (Session Manager, EC2 Instance Connect), seguridad en el pipeline (Amazon Q Developer, CodeGuru Security), **proteccion de apps de IA generativa (OWASP Top 10 for LLM; nuevo)**. 3.3 Redes: security groups, NACL, Network Firewall; conectividad hibrida (Site-to-Site VPN, Direct Connect, MACsec); Verified Access; segmentacion (norte/sur, este/oeste, subredes aisladas); acceso innecesario (Network Access Analyzer, hallazgos de alcance de Inspector). |
| SCS-4 Administracion de identidades y accesos | 20 % | 4.1 Autenticacion: IAM Identity Center, Cognito, MFA, integracion con IdP; credenciales temporales (STS, presigned URLs de S3); troubleshooting (CloudTrail, Cognito, permission sets, Directory Service). 4.2 Autorizacion: Verified Permissions, rutas IAM (paths), IAM Roles Anywhere, resource policies entre cuentas, trust policies; ABAC y RBAC con tags; minimo privilegio (permission boundaries, session policies); analizar fallos (Policy Simulator, Access Analyzer); corregir permisos no deseados. |
| SCS-5 Proteccion de datos | 18 % | 5.1 Datos en transito: exigir cifrado (politicas de seguridad de ELB, TLS), acceso privado (PrivateLink, VPC endpoints, Client VPN, Verified Access), **cifrado entre recursos (EMR, EKS, SageMaker AI, Nitro; nuevo)**. 5.2 Datos en reposo: CloudHSM vs KMS, cliente vs servidor; integridad (S3 Object Lock, Glacier Vault Lock, versionado, firma de codigo); ciclo de vida y retencion (S3 Lifecycle, Object Lock, EFS lifecycle, backups de FSx for Lustre); replicacion y respaldo (Data Lifecycle Manager, AWS Backup, proteccion contra ransomware, DataSync). 5.3 Secretos y claves: Secrets Manager y rotacion; **material de clave importado (rotacion, external key stores) y diferencias con el generado por AWS (nuevo)**; **enmascarar datos sensibles (politicas de proteccion de datos de CloudWatch Logs, proteccion de datos de mensajes de SNS; nuevo)**; claves y certificados en una o varias regiones (KMS CMK, Private CA). |
| SCS-6 Fundamentos de seguridad y gobierno | 14 % | 6.1 Cuentas centralizadas: Organizations, Control Tower (controles opcionales y personalizados), SCP, **RCP, politicas de exclusion de IA y politicas declarativas**, administrador delegado, credenciales root (acceso root centralizado, MFA, break-glass). 6.2 Despliegue consistente: IaC entre cuentas (StackSets, CloudFormation Guard, cfn-lint), tags, Firewall Manager, compartir recursos (Service Catalog, RAM). 6.3 Cumplimiento: reglas de Config y remediacion, Security Hub, Audit Manager, Artifact, Well-Architected Tool. |

## Que cambia respecto a CLF, SAA y DVA

- Nivel Specialty: no es diseno general de arquitectura (SAA) ni codigo (DVA). La pregunta tipo es "hay un hallazgo, una politica o una configuracion y un requisito de seguridad/cumplimiento: ¿cual es la solucion MAS segura con el MENOR esfuerzo operativo, o que causo el fallo?". Se razona en capas (identidad, red, datos, deteccion, respuesta) y en **minimo privilegio, defensa en profundidad, cifrado por defecto, automatizar la remediacion, centralizar con Organizations y cuenta de seguridad delegada**.
- Escenarios largos de varias cuentas y regiones; politicas JSON (identity-based, resource-based, SCP/RCP, trust policy, key policy, bucket policy) que hay que **interpretar** (evaluacion con Deny explicito, condiciones como `aws:PrincipalOrgID`, `aws:SourceVpce`, `aws:MultiFactorAuthPresent`, `kms:ViaService`) y hallazgos/logs (CloudTrail, GuardDuty, Config) que hay que leer. Se permiten fragmentos de JSON y comandos CLI de 3-10 lineas en `concepto`, `clave_examen`, `enunciado` y `explicacion`; nombres de API, claves de condicion y codigo van sin traducir.
- Todo limite, cuota, tipo de hallazgo de GuardDuty o clave de condicion se pone SOLO si se confirmo en la documentacion oficial y va con su `fuente`; si no, se describe sin cifra.
- Lecciones en `contenido/lecciones/SCS/<id-modulo>.json` con `"examen": "SCS"` (carpeta NO creada todavia). Banco en `contenido/preguntas/SCS/` (NO creada todavia; mismo formato que `contenido/preguntas/SAA/`, `"version_examen": "SCS-C03"`, ids `SCS-T<N>-<NN>`). Por ahora no hay simulaciones de Hector para SCS: si las hay, usar las reglas del "Banco SAA" cambiando la tabla de dominios a SCS-1..6.
- Cantidades: calentamiento 4; tarjetas 8-12; practica 4; pares 2-4; mini_examen 5 (escenarios largos de analista de seguridad; al menos 2 de respuesta multiple "Select TWO" o "Select THREE"); reglas 4-8. Cada pregunta lleva `enunciado_es` y `opciones_es`. `dominios` usa los ids `SCS-1..6` y `tareas_guia` los "Task N.N" de la tabla. Servicios de ML (Bedrock, SageMaker AI) solo desde la **seguridad** (acceso, guardrails, cifrado), no desde su uso.
- Nombres vigentes extra: Amazon Data Firehose; AWS Private Certificate Authority (no "ACM PCA"); AWS Security Hub y Open Cybersecurity Schema Framework (OCSF; ASFF se retiro del temario C03); Amazon Security Lake; AWS CloudTrail Lake; Amazon Verified Permissions; AWS IAM Identity Center (no "AWS SSO"); Amazon Q Developer y CodeGuru Security (listados en la guia; POR CONFIRMAR su vigencia/nombre actual en docs antes de escribir tarjetas).

## Modulos SCS en orden de estudio (23)

Orden para `orden` y `avance_siguiente` (el 23 no lleva avance_siguiente; invita a simulacros):

1 iam · 2 cognito · 3 organizations · 4 iac-plataforma · 5 cumplimiento-auditoria · 6 monitoreo · 7 analitica · 8 servicios-seguridad · 9 respuesta-incidentes · 10 vpc · 11 defensa-perimetral · 12 entrega-contenido · 13 api-gateway · 14 escalado-balanceo · 15 ec2 · 16 endurecimiento-computo · 17 contenedores · 18 lambda · 19 ia-ml · 20 cifrado · 21 s3 · 22 almacenamiento-archivos · 23 recuperacion-desastres

Reutilizados de `analogias.json` (19): iam, cognito, organizations, iac-plataforma, monitoreo, analitica, servicios-seguridad, vpc, entrega-contenido, api-gateway, escalado-balanceo, ec2, contenedores, lambda, ia-ml, cifrado, s3, almacenamiento-archivos, recuperacion-desastres. Ninguno lista todavia "SCS" en su campo `examenes`: agregarlo al integrarlos (X2). **No se usan** en SCS: conceptos-nube (la responsabilidad compartida se repasa en una tarjeta dentro de iam y organizations), infra-global, rds, dynamodb, cache, mensajeria, orquestacion, cicd, migracion, costos-soporte, servicios-negocio.

Nuevos (4), a integrar primero en `analogias.json` (regla 4 de analogias: el elemento se agrega alla antes de usarlo). Ninguna imagen se repite con las 30 existentes ni con las 3 propuestas para DVA (caja de herramientas, cabina piloto/copiloto, aduana de frontera):

| id nuevo | Imagen (no usada antes) | Por que la guia lo exige | Elementos sugeridos |
|---|---|---|---|
| respuesta-incidentes | "Sala de urgencias del hospital (triaje)" | Domain 2 completo (14 %): ningun modulo de analogias cubre responder, contener y analizar causa raiz (servicios-seguridad es deteccion; recuperacion-desastres es continuidad). | Triaje = validar y priorizar hallazgos (2.2.3); aislar al paciente = contencion de red con un security group de cuarentena; historia clinica = cadena de custodia y logs/snapshots como artefactos forenses; protocolo de urgencias = runbook; simulacro de emergencia = Fault Injection Service; ambulancia automatica = remediacion con Systems Manager/Step Functions/Lambda; especialista que reconstruye el caso = Amazon Detective; enfermeria que guarda la evidencia = Automated Forensics Orchestrator. |
| defensa-perimetral | "Castillo con foso, murallas y puertas vigiladas" | Tasks 3.1 y 3.3: WAF, Shield Advanced, Network Firewall, DNS Firewall, Verified Access, VPN/Direct Connect/Client VPN, segmentacion norte-sur y este-oeste; hoy sin foco (servicios-seguridad es deteccion, vpc es la red base). | Foso = Shield Advanced contra DDoS; muralla = Network Firewall en el borde de la VPC; guardia de la puerta que lee el pedido = AWS WAF (reglas, rate limiting, geografia); lista de visitantes vetados = reglas por IP/pais y DNS Firewall; puente levadizo con credencial = Client VPN y Verified Access; camino subterraneo sellado = Site-to-Site VPN/Direct Connect (MACsec); murallas internas entre patios = segmentacion este-oeste; ronda que busca puertas olvidadas = Network Access Analyzer. |
| endurecimiento-computo | "Laboratorio de sala limpia" | Task 3.2: AMIs e imagenes endurecidas, Image Builder, Patch Manager, Inspector, Session Manager, escaneo en pipeline (CodeGuru Security, Q Developer); ec2/contenedores/lambda cubren el computo, no su endurecimiento. | Sala esterilizada = AMI/imagen endurecida (Image Builder la produce en linea); traje y esclusa = roles de instancia/ejecucion con minimo permiso; inspector sanitario = Amazon Inspector; limpieza programada = Patch Manager; puerta de servicio con bitacora y sin llaves = Session Manager / EC2 Instance Connect; deteccion de contaminacion en uso = GuardDuty runtime; revision de recetas antes de entrar = escaneo de codigo en el pipeline. |
| cumplimiento-auditoria | "Notaria con libro de actas y sellos" | Task 6.3 y 1.1.5: Config (reglas, conformance packs, remediacion), Audit Manager, Artifact, Well-Architected Tool, Trusted Advisor; Audit Manager, Artifact y el Well-Architected Tool no tienen modulo. | Libro de actas = historial de configuracion de AWS Config; regla notarial = Config rule; paquete de reglas del regulador = conformance pack; correccion automatica del acta = remediacion de Config con Systems Manager; expediente de evidencias = Audit Manager; biblioteca de certificados de terceros = AWS Artifact; lista de revision del arquitecto = Well-Architected Tool y Trusted Advisor. |

## Servicios in-scope que cubre cada modulo y enfoque de especialista en seguridad

Formato: **Tarea de la guia · Servicios in-scope · Enfoque SCS** (lo que lo distingue de CLF/SAA/DVA).

1. **iam** — SCS-4 (4.1, 4.2), 6.1.5 · IAM, STS, AWS IAM Identity Center, AWS Directory Service, Amazon Verified Permissions (se agrega aqui), IAM Access Analyzer y Policy Simulator (parte de IAM). Evaluacion de politicas con varias capas (SCP/RCP, boundary, session policy, resource policy, Deny explicito); trust policies y acceso entre cuentas; IAM Roles Anywhere para cargas fuera de AWS; ABAC con tags vs RBAC; paths; permission sets de Identity Center y federacion con IdP; credenciales temporales; hallazgos de Access Analyzer (acceso externo, no usado); diagnosticar `AccessDenied` con CloudTrail. No es administrar usuarios uno por uno.
2. **cognito** — SCS-4 (4.1.1, 4.1.3) · Amazon Cognito, Amazon Verified Permissions (mencion). User Pools vs Identity Pools desde la seguridad: MFA, politicas de contrasena, federacion con IdP (SAML/OIDC), tokens y su validacion, roles asignados a identidades federadas; troubleshooting de autenticacion.
3. **organizations** — SCS-6 (6.1), 6.2.3 · AWS Organizations, AWS Control Tower, AWS Firewall Manager (se ensena aqui). SCP vs **RCP**, politicas declarativas y de exclusion de IA; cuentas de seguridad y de logs, administrador delegado para GuardDuty/Security Hub/Config/Macie/Inspector; Control Tower (controles preventivos, de deteccion y proactivos; controles personalizados); acceso root centralizado, MFA y procedimiento break-glass; politicas de Firewall Manager sobre WAF, security groups y Network Firewall. Incluye un repaso de responsabilidad compartida.
4. **iac-plataforma** — SCS-6 (6.2) · AWS CloudFormation, AWS Service Catalog, AWS Resource Access Manager (AWS RAM). StackSets para desplegar baselines de seguridad en toda la organizacion, CloudFormation Guard y cfn-lint (policy-as-code), drift, tags para agrupar y para ABAC, productos de Service Catalog, compartir recursos con RAM. Beanstalk, SAM y CDK no figuran en la lista: no usarlos como correctas.
5. **cumplimiento-auditoria** (nuevo) — SCS-6 (6.3), 1.1.5 · AWS Config, AWS Audit Manager, AWS Artifact, AWS Well-Architected Tool, AWS Trusted Advisor, AWS Security Hub (hallazgos de cumplimiento). Config rules gestionadas/personalizadas, conformance packs, agregador de Config, remediacion automatica; Audit Manager (marcos, evidencia automatica); Artifact (informes y acuerdos de cumplimiento); Well-Architected Tool y Trusted Advisor para revisar practicas. Responder a una auditoria con evidencia.
6. **monitoreo** — SCS-1 (1.1, 1.2, 1.3) · Amazon CloudWatch (Logs, Logs Insights, alarmas, agente), AWS CloudTrail, AWS CloudTrail Lake, Amazon Managed Grafana, AWS User Notifications, AWS Systems Manager (State Manager), VPC Flow Logs, Route 53 Resolver logs. CloudTrail de organizacion (eventos de gestion y de datos, validacion de integridad de archivos, bucket de logs protegido), cuenta dedicada de logs, metric filters y alarmas de seguridad, Logs Insights, flow logs de VPC y de transit gateway, logging de Lambda/API Gateway/CloudFront; troubleshooting de logs faltantes (permisos del rol, agente mal configurado). Pesa **que registrar, donde guardarlo y quien puede borrarlo**.
7. **analitica** — SCS-1 (1.2.3-1.2.5) · Amazon Athena, Amazon OpenSearch Service, Amazon Security Lake (se agrega aqui), Amazon Managed Grafana (mencion), AWS Lambda (normalizar). Security Lake y OCSF como lago de seguridad (fuentes, suscriptores, cuentas delegadas), Athena sobre logs de CloudTrail/flow logs en S3 (particiones, formato), OpenSearch como SIEM ligero, correlacion de logs entre cuentas. Sin Glue, Redshift ni Kinesis como protagonistas (no listados).
8. **servicios-seguridad** — SCS-1 (1.1.4), 2.2.3 · Amazon GuardDuty, Amazon Inspector, Amazon Macie, AWS Security Hub, Amazon Detective (mencion), AWS Shield (mencion). Que detecta cada uno y de que fuente, cuentas delegadas y activacion multi-cuenta/multi-region, severidades, supresion y automatizacion con EventBridge, **validar si un hallazgo es real**. Los tipos de hallazgo y las listas de fuentes se confirman en doc oficial antes de citarlos.
9. **respuesta-incidentes** (nuevo) — SCS-2 (2.1, 2.2) · Amazon Detective, Automated Forensics Orchestrator for Amazon EC2, AWS Systems Manager (OpsCenter, Automation), AWS Fault Injection Service, AWS Resilience Hub, Amazon Application Recovery Controller, AWS Step Functions, AWS Lambda, Amazon SNS (notificar). Fases de respuesta (preparar, detectar, contener, erradicar, recuperar, aprender); contener (aislar instancia con SG, revocar sesiones del rol, deshabilitar claves, Deny en politica), preservar evidencia (snapshot de EBS, logs inmutables), remediacion automatica con EventBridge + Lambda/SSM/Step Functions, probar el plan con FIS, causa raiz con Detective, restaurar desde backups. Escenarios: credencial filtrada, instancia con cripto-mineria, bucket publico, ransomware.
10. **vpc** — SCS-3 (3.3), 1.2.6, 5.1.2 · Amazon VPC (security groups, NACL, VPC endpoints, Flow Logs, Network Access Analyzer), AWS PrivateLink, AWS Transit Gateway. Security group (con estado) vs NACL (sin estado, reglas ordenadas); segmentacion y subredes aisladas; endpoints de gateway/interface y **politicas de endpoint** con `aws:SourceVpce`/`aws:SourceVpc`; flow logs y su lectura; hallazgos de alcance de red; Transit Gateway con tablas de rutas para aislar segmentos. Sin analisis de paquetes ni TCP/IP basico (eliminados en C03).
11. **defensa-perimetral** (nuevo) — SCS-3 (3.1, 3.3.2, 3.3.3), 5.1.2 · AWS WAF, AWS Shield (Standard y Advanced), AWS Network Firewall, Amazon Route 53 Resolver DNS Firewall, AWS Verified Access, AWS Client VPN, AWS Site-to-Site VPN, AWS Direct Connect (MACsec), AWS IoT Core (politicas, mencion). Elegir la defensa segun la amenaza (DDoS capas 3/4/7, OWASP Top 10, bots, exfiltracion por DNS); reglas de WAF (administradas, rate-based, geo, huellas de cliente), Shield Advanced (confirmar en doc oficial su alcance y costos); Network Firewall (reglas con estado, dominios, inspeccion de salida); VPN y Direct Connect cifrados; Verified Access para acceso sin VPN; integracion con reglas de terceros y OCSF.
12. **entrega-contenido** — SCS-3 (3.1.2), 5.1.1 · Amazon CloudFront, Amazon Route 53. Origin Access Control a S3, HTTPS forzado y politicas TLS, response headers (HSTS, CSP, CORS), URLs/cookies firmadas, restriccion geografica, WAF y Shield en el borde, logging de CloudFront, registros de Route 53 desde la seguridad. Global Accelerator no esta en la lista in-scope.
13. **api-gateway** — SCS-3 (3.1), 1.3.1 · Amazon API Gateway. Seguridad de la API: autorizadores (IAM, Lambda, Cognito), politicas de recurso, mTLS, WAF, throttling y planes de uso, logs de acceso y de ejecucion (y por que faltan: rol de CloudWatch de la cuenta), endpoints privados con VPC endpoint.
14. **escalado-balanceo** — SCS-3 (3.1), 5.1.1 · Elastic Load Balancing (ELB). Politicas de seguridad TLS del listener, redireccion HTTP a HTTPS, certificados de ACM, WAF en ALB, logs de acceso, SG del balanceador y del destino, autenticacion con Cognito/OIDC en ALB. Auto Scaling solo como mencion.
15. **ec2** — SCS-3 (3.2.2, 3.2.5), 5.1.3, 5.2.1 · Amazon EC2 (EC2 Instance Connect), Amazon EBS (cifrado), Amazon Data Lifecycle Manager. Instance profile vs roles de servicio, IMDSv2 y limitar el alcance de las credenciales de la instancia, cifrado de EBS por defecto y con KMS, snapshots y su proteccion/comparticion, **Nitro System y cifrado en transito entre instancias**, Data Lifecycle Manager para respaldos.
16. **endurecimiento-computo** (nuevo) — SCS-3 (3.2.1, 3.2.3, 3.2.4, 3.2.5, 3.2.6) · EC2 Image Builder, AWS Systems Manager (Patch Manager, Session Manager, State Manager), Amazon Inspector, Amazon GuardDuty (runtime), Amazon CodeGuru Security, Amazon Q Developer, EC2 Instance Connect. AMI endurecida y su canal de produccion, parchado automatico con ventanas y lineas base, escaneo continuo (EC2, imagenes de contenedor, Lambda), acceso administrativo sin SSH abierto (Session Manager con logs en S3/CloudWatch), escaneo de codigo e IaC en el pipeline. Sin hardening a nivel host ni firewalls del SO (eliminado en C03).
17. **contenedores** — SCS-3 (3.2), 5.1.3 · Amazon EKS (ECR, ECS y Fargate no figuran en la lista in-scope: solo mencion; no usarlos como correctas). Seguridad en EKS: acceso con IAM / EKS Pod Identity / IRSA, politicas de red entre pods, cifrado de secretos con KMS, escaneo de imagenes con Inspector, GuardDuty para EKS, cifrado entre nodos; imagenes endurecidas. Sin disenar el cluster.
18. **lambda** — SCS-3 (3.2.2, 3.2.3), 1.3.1 · AWS Lambda. Rol de ejecucion con minimo privilegio, resource-based policy (quien puede invocar), variables de entorno cifradas con KMS, escaneo con Inspector, logs en CloudWatch y por que faltan, funciones dentro de la VPC para acceso privado, uso de Lambda para remediacion y normalizacion de logs.
19. **ia-ml** — SCS-3 (3.2.7), 5.1.3, 6.1.3 · Amazon Bedrock, Amazon SageMaker AI, Amazon Q Business, Amazon Q Developer, Amazon CodeGuru Security. Solo la **seguridad de la IA generativa**: OWASP Top 10 for LLM (prompt injection, divulgacion de informacion sensible, salida insegura), Bedrock Guardrails, acceso por IAM y VPC endpoints, logs de invocaciones y su proteccion, cifrado de entrenamiento y notebooks, politicas de exclusion de IA de Organizations. Nada de entrenar modelos (fuera del trabajo del candidato).
20. **cifrado** — SCS-5 (5.1.1, 5.2.1, 5.3) · AWS KMS, AWS CloudHSM, AWS Secrets Manager, AWS Certificate Manager (ACM), AWS Private Certificate Authority, AWS Systems Manager (Parameter Store, mencion). El modulo de mayor peso en datos: key policy vs IAM vs grants; claves administradas por AWS vs del cliente vs material importado (diferencias de rotacion y expiracion; C03 lo exige), **external key store**, claves multi-region, rotacion automatica y bajo demanda, envelope encryption, contexto de cifrado, `kms:ViaService`, eliminar una clave (espera y riesgos), CloudHSM vs KMS (control exclusivo, FIPS: confirmar), rotacion de secretos con Secrets Manager, certificados privados con Private CA, **enmascarar datos** (politicas de proteccion de datos de CloudWatch Logs, proteccion de datos de mensajes de SNS). Sin disenar algoritmos.
21. **s3** — SCS-5 (5.2.2, 5.2.3), 3.1.2, 4.1.2 · Amazon S3. Bucket policy vs ACL vs Block Public Access vs access points, cifrado SSE-S3/SSE-KMS/DSSE-KMS/SSE-C y cifrado por defecto, `aws:SecureTransport`, **Object Lock** (gobernanza vs cumplimiento) y Glacier Vault Lock, versionado y MFA Delete, ciclo de vida, presigned URLs (credencial que las firma y vigencia), CORS, logs de acceso y eventos de datos de CloudTrail, replicacion con KMS, hallazgos de Macie. Sin alojamiento web estatico (eliminado en C03).
22. **almacenamiento-archivos** — SCS-5 (5.2.3, 5.2.4), 5.1.3 · Amazon EFS (incluidas lifecycle policies), Amazon FSx for Lustre, AWS Backup, AWS DataSync, Amazon Data Lifecycle Manager. Cifrado en reposo y en transito (EFS), politicas de acceso de EFS y access points, backups cifrados y copias entre cuentas/regiones, **Backup Vault Lock y proteccion contra ransomware**, DataSync cifrado en transito. Storage Gateway y Transfer Family no se listan: no usar como correctas.
23. **recuperacion-desastres** — SCS-2 (2.1.2, 2.2.4), SCS-5 (5.2.4) · AWS Backup, AWS Resilience Hub, Amazon Application Recovery Controller. Respaldos aislados e inmutables (cuenta de bovedas, Vault Lock), restaurar tras un incidente (a un punto previo a la infeccion), RPO/RTO desde la perspectiva del incidente y validacion de la recuperacion. Una tarjeta enlaza con respuesta-incidentes.

## Servicios in-scope sin modulo obvio (asignacion)

- Amazon Detective, Automated Forensics Orchestrator, Systems Manager OpsCenter, Fault Injection Service, Resilience Hub, Application Recovery Controller, Step Functions y Amazon SNS (remediacion y notificacion) -> respuesta-incidentes (SNS message data protection -> cifrado). AWS User Notifications, Managed Grafana y CloudTrail Lake -> monitoreo. Security Lake -> analitica. Amazon Verified Permissions -> iam (mencion en cognito). AWS Verified Access, Client VPN, Site-to-Site VPN, Direct Connect, Network Firewall, DNS Firewall, Shield, Shield Advanced y AWS IoT Core -> defensa-perimetral. Transit Gateway, Network Access Analyzer, Flow Logs, VPC endpoints -> vpc. Firewall Manager, Control Tower, Organizations -> organizations. Service Catalog, RAM, CloudFormation -> iac-plataforma. Artifact, Audit Manager, Config, Well-Architected Tool, Trusted Advisor -> cumplimiento-auditoria. EC2 Image Builder, Patch Manager, Session Manager, Inspector, CodeGuru Security, Q Developer -> endurecimiento-computo. Amazon EMR -> cifrado y vpc (cifrado entre nodos, 5.1.3; sin operar EMR). Amazon SageMaker AI y Q Business -> ia-ml. FSx for Lustre, EFS, DataSync, Backup -> almacenamiento-archivos (Data Lifecycle Manager tambien en ec2). CloudHSM, Private CA, ACM, Secrets Manager, KMS -> cifrado. Directory Service e IAM Identity Center -> iam. API Gateway -> api-gateway. EKS -> contenedores.

## Grupos de modulos por etapa de lecciones

| Etapa | Modulos | Cantidad | Tema |
|---|---|---|---|
| S2 | iam, cognito, organizations, iac-plataforma, cumplimiento-auditoria, monitoreo, analitica | 7 | Identidad, gobierno, cumplimiento y registros |
| S3 | servicios-seguridad, respuesta-incidentes, vpc, defensa-perimetral, entrega-contenido, api-gateway | 6 | Deteccion, respuesta y red/borde |
| S4 | escalado-balanceo, ec2, endurecimiento-computo, contenedores, lambda, ia-ml | 6 | Computo y aplicaciones |
| S5 | cifrado, s3, almacenamiento-archivos, recuperacion-desastres | 4 | Proteccion de datos y recuperacion |

Los nombres S2-S5 siguen a la etapa S1 (esta especificacion); Hector puede renumerar. `avance_siguiente` cruza etapas sin problema (7 analitica -> 8 servicios-seguridad; 13 api-gateway -> 14 escalado-balanceo; 19 ia-ml -> 20 cifrado). Por peso, IAM (20 %), infraestructura (18 %) y datos (18 %) mandan.

## Servicios out-of-scope y dudosos: no usar como respuesta correcta

Out-of-scope confirmados por la guia (solo como distractor marcado): Amazon Managed Workflows for Apache Airflow (Amazon MWAA) y AWS Payment Cryptography. La lista es no exhaustiva y excluye lo no relacionado con el rol; por lo tanto, tratar como fuera de alcance de hecho (no como correcta) todo servicio que no aparezca en la lista in-scope, salvo que la pregunta trate solo de su configuracion de seguridad (la guia: la seguridad de cada servicio esta en alcance aunque el servicio no figure; ej. una bucket policy si, la replicacion de S3 no).

Dudosos (ni in-scope ni out-of-scope; nunca como unica respuesta correcta, y confirmar en doc oficial si se mencionan):
- Amazon ECR, ECS, Fargate, RDS/Aurora, DynamoDB, Redshift, Kinesis, Glue: no estan en la lista; solo su seguridad (cifrado, IAM, red).
- AWS CodeBuild/CodePipeline/CodeCommit: la skill 3.2.6 habla de "pipeline" y nombra Q Developer y CodeGuru Security, no los servicios de CI/CD.
- AWS Security Incident Response (servicio gestionado) y otros servicios de seguridad recientes: no aparecen en la guia; POR CONFIRMAR antes de mencionarlos.
- Parameter Store: la guia nombra solo Secrets Manager (5.3.1); Parameter Store aparece solo bajo Systems Manager.
- Gateway Load Balancer: no figura; no usarlo como correcta.
- Kiro: no figura en la guia SCS; Amazon Q Developer sigue listado (POR CONFIRMAR vigencia).
- ASFF, TCP/IP basico, alojamiento web estatico de S3, hardening de SO y firewalls de host: eliminados del temario en C03; no preguntar a fondo.
- Si una pregunta SCS necesita uno de estos para ser correcta, no escribirla.

Distractores validos (in-scope pero equivocados en el caso): SCP vs boundary vs resource policy, Security Group vs NACL vs Network Firewall, KMS vs CloudHSM, SSE-KMS vs SSE-S3, Secrets Manager vs Parameter Store, GuardDuty vs Inspector vs Macie vs Detective, CloudTrail vs Config vs Flow Logs, WAF vs Shield Advanced vs Network Firewall, Object Lock gobernanza vs cumplimiento, Access Analyzer vs Policy Simulator, IAM Identity Center vs Cognito.

## Pendientes y dudas para Hector

- Aprobar imagenes y elementos de los 4 modulos nuevos (respuesta-incidentes, defensa-perimetral, endurecimiento-computo, cumplimiento-auditoria) antes de empezar S2 (cumplimiento-auditoria) y S3-S4 (los otros tres); `analogias.json` no se toca desde este documento. Agregar "SCS" al campo `examenes` de los 19 modulos reutilizados.
- POR CONFIRMAR: disponibilidad del examen en espanol despues del 2026-12-31; vigencia/nombre de Amazon Q Developer; si la app soportara preguntas de ordenar y relacionar.
- Re-verificar la guia SCS y `examenes.json` al empezar cada etapa (las revisiones de la guia se publican aprox. un mes antes de aplicar).
- SCS no esta en ACTIVOS de `tools\build.mjs` (X5); no cambiado.

---

# Estandar "facil al 100" para explicaciones de preguntas (bancos) — agregado 2026-12-23

Pedido de Hector: que las explicaciones de las preguntas se entiendan como si empezara de cero. Aplica a los bancos (`contenido/preguntas/<EXAMEN>/practica-test-*.json`); primero SCS. Solo cambian `explicacion`, `distractores` y `regla`. El enunciado, las opciones, las correctas, el dominio, los modulos, las referencias y la vigencia no se tocan.

**No se pierde lo anterior (decidido 2026-12-23):** antes de reescribir, la `explicacion` y los `distractores` viejos se copian tal cual a `explicacion_detalle` y `distractores_detalle` (justo despues de `regla`). La app los muestra plegados en "📖 Mas detalle" debajo de la regla. Script: `node vivo-tmp/agrega-detalle.js <ref-git-anterior> <ids...>` (o hacerlo dentro del mismo script de reescritura).

**Ajustes tras el piloto de 10 (2026-12-23):**
- Las siglas se explican una vez, de preferencia en `🏠 Imaginalo` o en su primer paso; no se repite la explicacion en cada paso.
- Distractores: hasta ~35 palabras (la forma "Si eliges esto → … → no cumple porque …" es una sola frase).
- Seleccion multiple: un solo paso a paso con numeracion continua, y `✅ Por eso gana:` nombra las letras ("B y E: …").
- Si la pregunta tiene dos modulos, la analogia es la del primer modulo.

La app ya muestra cada salto de linea (`\n`) de `explicacion` como una linea aparte, y pinta por su cuenta la palabra decisiva, "Por que tu opcion no era" (los distractores de lo que eligio) y la regla con 📌. Por eso no se repiten esos bloques dentro de `explicacion`.

## `explicacion` (en este orden, separado por `\n`)

1. `🏠 Imaginalo: ` + 1-2 frases con la analogia fisica del modulo (la misma de las tarjetas: `imagen` y `elementos` de `contenido/lecciones/<EXAMEN>/<modulo>.json`).
2. `⚙️ Paso a paso:` y de 2 a 5 lineas numeradas, cada una con forma causa -> efecto: `1. Si <haces X> → <AWS hace Y> (<Servicio o funcion de AWS>)`. La ultima linea es el resultado: `N. Resultado → <lo que pedia el enunciado queda cumplido>`.
3. `✅ Por eso gana: ` + 1 frase que une la opcion correcta con la palabra decisiva del enunciado (sin repetir la palabra decisiva entre comillas; ya sale arriba).

Reglas de escritura:
- Una idea por frase; frases de maximo ~20 palabras.
- Ninguna sigla ni termino tecnico sin explicar la primera vez (ej. "SCP (regla de la organizacion que pone el techo de permisos)").
- Nombres de servicios y funciones de AWS en ingles, entre parentesis o tal cual; el resto en espanol sencillo.
- Nada de "como se menciona", "cabe destacar", relleno o parrafos largos.
- En preguntas de seleccion multiple, un paso a paso que cubra todas las correctas (o un mini bloque por cada una, numerado aparte).

## `distractores` (letra -> texto)

- Forma: `Si eliges esto → <que pasaria> → no cumple porque <motivo en una frase>.`
- La opcion que es la trampa tipica empieza con `⚠️ Trampa: ` y luego la misma forma.

## `regla`

- Una linea `situacion → respuesta` (con la flecha `→`), facil de recordar.

## Ejemplo (AWS Service Catalog)

```
🏠 Imaginalo: un menu de restaurante. El cliente solo pide lo del menu y la cocina lo prepara con sus propios utensilios.
⚙️ Paso a paso:
1. Si el admin sube una plantilla de CloudFormation → se vuelve un producto (AWS Service Catalog).
2. Si mete el producto en un portafolio y lo comparte al equipo → el equipo solo ve eso en su menu.
3. Si el equipo pide el producto → se crea con un rol de lanzamiento (launch constraint), no con los permisos del usuario.
4. Resultado → el equipo lanza solo lo aprobado sin tener permisos de EC2 o S3.
✅ Por eso gana: es la unica opcion que da un menu de cosas aprobadas y lanza con permisos propios.
```

Distractor: `⚠️ Trampa: Si eliges esto → la SCP bloquea todo → no cumple porque bloquear no les da un menu para lanzar nada.`
Regla: `Lanzar solo lo aprobado sin dar permisos amplios → Service Catalog con launch constraint.`

## Validacion (node, antes de publicar)

Cada pregunta reescrita: `explicacion` empieza con `🏠 Imaginalo:`, contiene `⚙️ Paso a paso:`, de 2 a 5 lineas numeradas con `→`, y termina con una linea `✅ Por eso gana:`; ninguna frase de mas de ~30 palabras; cada letra incorrecta tiene distractor que empieza con `Si eliges esto →` o `⚠️ Trampa: Si eliges esto →`; `regla` contiene `→`; letras de distractores iguales a las incorrectas.
