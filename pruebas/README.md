# Pruebas de la app

Abren `app/` en un navegador simulado (jsdom) y hacen lo mismo que una persona: responder, repasar, cambiar de día.

```bash
cd pruebas && npm ci --ignore-scripts && cd ..
node pruebas/correr.mjs        # todas
node pruebas/correr.mjs t28    # solo una
```

Corren solas en cada PR (`.github/workflows/pruebas.yml`), junto con el build estricto del contenido.
`lib.js` abre la app, `h.js` trae las ayudas comunes y `fake-claude.js` simula la base de datos del artifact.
