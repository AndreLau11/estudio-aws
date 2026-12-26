// Corre todas las pruebas (t*.js) en paralelo, cada una en su proceso. Sale con 1 si alguna falla.
// Uso: node pruebas/correr.mjs [filtro]   (ej.: node pruebas/correr.mjs t28)
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const filtro = process.argv[2] || '';
const cola = readdirSync(aqui)
  .filter(f => /^t\d\d-.*\.js$/.test(f) && f.includes(filtro))
  .sort();
const total = cola.length,
  LIMITE_MS = 170000;
if (!total) {
  console.log('No hay pruebas que coincidan con "' + filtro + '"');
  process.exit(1);
}
let malas = 0;

const una = f =>
  new Promise(fin => {
    let txt = '';
    const p = spawn(process.execPath, [join(aqui, f)], { timeout: LIMITE_MS });
    p.stdout.on('data', d => {
      txt += d;
    });
    p.stderr.on('data', d => {
      txt += d;
    });
    p.on('close', rc => {
      const bien = rc === 0 && /RESUMEN: todo PASA/.test(txt) && !/^FALLA /m.test(txt);
      if (bien) console.log('✅ ' + f);
      else {
        malas++;
        console.log(
          '❌ ' +
            f +
            ' (salida ' +
            rc +
            ')\n' +
            (txt
              .split('\n')
              .filter(l => /^FALLA |EXC|Error/.test(l))
              .slice(0, 15)
              .join('\n') || txt.slice(-800))
        );
      }
      fin();
    });
  });
const obrero = async () => {
  while (cola.length) await una(cola.shift());
};
await Promise.all(Array.from({ length: Math.min(10, Math.max(2, availableParallelism())) }, obrero));
console.log('RESULTADO: ' + (total - malas) + ' de ' + total + ' pruebas bien');
process.exit(malas ? 1 : 0);
