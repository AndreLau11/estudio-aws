# EstudioAWS

App de estudio **offline** para certificaciones de AWS, en español, con lecciones basadas en analogías ("la ciudad"), repaso espaciado, simulacros por dominio y medición en frío.

HTML + CSS + JavaScript sin dependencias ni CDNs. Funciona abriendo el archivo directamente (`file://`), sin servidor ni internet.

## Certificaciones

| Examen | Código | Lecciones | Estado |
|---|---|---|---|
| Cloud Practitioner | CLF-C02 | 29 | Activo |
| Solutions Architect – Associate | SAA-C03 | 28 | Activo |
| Developer – Associate | DVA-C03 | 24 | Activo |
| Security – Specialty | SCS-C03 | 23 | Activo |
| AI Practitioner | AIF-C01 | 13 | Activo (medición en frío pendiente) |
| CloudOps Engineer – Associate | SOA-C03 | 23 | Activo (banco de práctica y medición en frío pendientes) |
| Solutions Architect – Professional | SAP-C03 | 31 | Activo (banco de práctica y medición en frío pendientes) |
| DevOps Engineer – Professional | DOP-C02 | 19 | Activo (banco de práctica y medición en frío pendientes) |
| Data Engineer – Associate | DEA-C01 | 19 | Activo (banco de práctica y medición en frío pendientes) |
| Generative AI Developer – Professional | AIP-C01 | 20 | Activo (banco de práctica y medición en frío pendientes) |
| Machine Learning Engineer – Associate | MLA-C02 | 25 | Activo (banco de práctica y medición en frío pendientes) |
| AI Business Strategist | AIB-C01 | 15 | Activo (banco de práctica y medición en frío pendientes) |
| HashiCorp Terraform Associate | 004 | 13 | Activo (60 preguntas de práctica propias; versión en inglés pendiente) |
| HashiCorp Terraform Infrastructure Engineer Professional | 002 | 19 | Activo (60 preguntas de práctica propias; versión en inglés pendiente) |
| Ruta práctica: Linux y redes | — | 18 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |
| Ruta práctica: Git | — | 5 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |
| Ruta práctica: Python para automatizar | — | 8 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |
| Ruta práctica: Trabajar con IA | — | 7 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |
| Ruta práctica: Windows Server, IIS y PowerShell | — | 10 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |
| Ruta práctica: Docker y Kubernetes | — | 10 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |
| Ruta práctica: GitHub Actions | — | 5 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |
| Ruta práctica: Prometheus y Grafana | — | 5 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |
| Ruta práctica: Costos en la nube | — | 4 | Activo (para el trabajo, sin examen oficial; versión en inglés pendiente) |

## Cómo usarla

1. Descarga o clona el repo.
2. Abre `app/index.html` con doble clic (Chrome o Edge).
3. Crea un perfil y elige un examen.

El avance se guarda en el navegador (localStorage). Desde **Perfil → Datos** se puede exportar e importar para cambiar de equipo.

## Qué trae cada examen

- **Recorrido:** una lección por módulo, con calentamiento, tarjetas, práctica, pares y mini examen, cada dato con fuente oficial (AWS o HashiCorp).
- **Simulacros:** banco de práctica + mini exámenes, con los pesos por dominio de la guía oficial.
- **Repaso:** repetición espaciada de lo fallado.
- **Plan con fecha de examen:** reparte las lecciones por día, avisa si vas atrasado y reserva los últimos días para simulacros.
- **Puntos débiles:** 10 preguntas de tus dominios más flojos y de tu error más repetido.
- **Pregúntale a ChatGPT:** abre el chat con la pregunta y tu razonamiento ya escritos (sin claves; la app no se conecta a ninguna IA).
- **¿Dudas?:** botón flotante en todas las pantallas de estudio; manda tu duda y lo que estás viendo. Si aún no respondes la pregunta, pide una pista y no la respuesta. No sale en los simulacros.
- **Reportar:** marca las preguntas mal hechas o confusas.
- **¿Cuál es cuál?:** servicios que se confunden, con la pregunta que los separa; en Security, 15 grupos con preguntas rápidas.
- **Ordenar y relacionar:** en Security, 25 preguntas de poner pasos en orden y de unir columnas, los otros dos formatos del examen.
- **Buscador:** lecciones, reglas, comparaciones, tarjetas y preguntas de un examen.
- **Resumen de la semana:** qué mejoró, qué bajó y qué atacar después.
- **Medición en frío:** 65 preguntas reservadas que nunca se ven en la práctica, para medir si estás listo.
- **Cheat-sheet y estadísticas** por dominio y por módulo.
- Botón **ES** para ver en español las preguntas que están en inglés.

## Estructura

```
app/          la app (index.html, js/, css/, data/ generada por el build)
contenido/    fuente editable: analogias.json, examenes.json, lecciones/<EXAMEN>/, preguntas/<EXAMEN>/
docs/         especificaciones (ESPEC-CONTENIDO, ESPEC-APP), guía de la app (APP.md) y progreso
tools/        build.mjs: valida el contenido y genera app/data/
```

## Regenerar los datos

Requiere Node.js.

```
node tools/build.mjs --estricto
```

Valida todos los JSON de `contenido/` (estructura, ids, cuotas por dominio, solapes) y regenera `app/data/*.js`.

## Fuentes

Las lecciones y la medición en frío se apoyan solo en documentación oficial (`docs.aws.amazon.com`, `aws.amazon.com`), verificada a diciembre de 2026. Lo no confirmado se marca como tal y no se afirma.

Los bancos de práctica provienen de simulaciones personales y son de **uso privado**; no redistribuir.
