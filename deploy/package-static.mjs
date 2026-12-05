// Pregătește folderul publish/ pentru varianta statică pe IIS:
// conținutul din dist/autenticul/browser plus deploy/web.config.
// Rulezi după `ng build`: npm run package
import { cpSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const browser = join(root, 'dist', 'autenticul', 'browser');
const out = join(root, 'publish');

if (!existsSync(join(browser, 'index.csr.html'))) {
  console.error('Lipsește dist/autenticul/browser/index.csr.html. Rulează întâi: npx ng build');
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
cpSync(browser, out, { recursive: true });
cpSync(join(root, 'deploy', 'web.config'), join(out, 'web.config'));
console.log('Gata: publish/ conține site-ul. Urcă tot conținutul lui în /wwwroot.');
