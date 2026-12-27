# Guía para traducir el contenido al inglés

Cómo se hace una parte (una lección o una tanda de 25 preguntas):

1. `node tools/ingles.mjs extraer <EX> <carpeta> <parte>` deja `<parte>.es.txt` con textos numerados: `[[1]] ...`.
2. Escribe `<parte>.en.txt` en la misma carpeta, con los mismos números y en el mismo orden.
3. `node tools/ingles.mjs unir <EX> <carpeta> <parte>` lo revisa y lo guarda en `contenido/en/<EX>/`. Lo que diga `MAL` se corrige y se repite; `aviso` se mira y se corrige solo si es un error real.

## Cómo se escribe

- Inglés sencillo y corto, para alguien que empieza de cero y no es nativo. Frases activas. Nada de palabra por palabra: que suene natural.
- Misma idea, misma analogía, mismos pasos. No agregues, no quites y no corrijas datos. Si algo te parece falso, tradúcelo igual y anótalo en tu informe.
- Conserva exactos: números, nombres de servicios, siglas, claves (`aws:PrincipalOrgID`), acciones (`s3:GetObject`), textos de error, `→`, `->`, saltos de línea, emojis y lo que ya viene en inglés entre comillas.
- Las etiquetas (`🏠 Picture this:`, `⚙️ Step by step:`, `✅ Why it wins:`, `⚠️ Trap:`, `If you choose this →`, `Result →`) ya vienen en inglés: cópialas igual.
- «no cumple porque» = `it fails because`. «el enunciado» = `the question`.
- Quita la aclaración entre paréntesis cuando en inglés solo repite la palabra: «tags (etiquetas)» = `tags`.

## La ciudad: siempre las mismas palabras

| Español | English |
|---|---|
| gafete | badge |
| credencial (de empleado) | badge / permanent credential |
| reglamento | rulebook |
| puerta tapiada | bricked-up door |
| techo del puesto | job ceiling |
| recepción / lista de recepción | reception / reception list |
| suplente confuso | confused deputy |
| casa matriz / holding | head office / the group |
| condominio cerrado | gated community |
| garita | guardhouse |
| portero | doorman |
| bodega de casilleros | locker warehouse |
| llave / candado / caja fuerte | key / padlock / safe |
| cerrajería | locksmith |
| libro de actas | record book |
| sala de control | control room |
| torniquete | turnstile |
| carnet (de socio) | member card |
| simulacro (de una política) | drill |
| lupa | magnifying glass |

Los nombres de temas, imágenes y dominios están en `nombres.txt`; los menús, en `menus.txt`; las siglas, en `glosario.json`.
