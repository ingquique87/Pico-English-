// Arma movil/www (lo que va dentro del APK) a partir de la app web.
// Uso: node prepare.mjs   (antes: python3 ../src/build.py para regenerar ../index.html)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const WWW = path.join(HERE, 'www');
const NM = path.join(HERE, 'node_modules');

fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(path.join(WWW, 'fb'), { recursive: true });

// 1) index.html con el puente nativo antes del código de la app
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const anchor = '<script id="cfg">';
if (html.split(anchor).length !== 2) throw new Error('No encontré <script id="cfg"> en index.html (¿corriste src/build.py?)');
html = html.replace(anchor, '<script src="capacitor.js"></script>\n<script src="native.js"></script>\n' + anchor);
html = html.replace(/<link rel="manifest"[^>]*>\n?/, '');
fs.writeFileSync(path.join(WWW, 'index.html'), html);

// 2) archivos propios
for (const f of ['privacidad.html', 'eliminar-cuenta.html', 'icon.svg', 'icon-192.png', 'icon-512.png']) {
  fs.copyFileSync(path.join(ROOT, f), path.join(WWW, f));
}
fs.copyFileSync(path.join(HERE, 'native.js'), path.join(WWW, 'native.js'));
fs.copyFileSync(path.join(NM, '@capacitor/core/dist/capacitor.js'), path.join(WWW, 'capacitor.js'));

// 3) librerías de Firebase dentro de la app (misma versión que FBV en la plantilla)
const fbv = JSON.parse(fs.readFileSync(path.join(NM, 'firebase/package.json'), 'utf8')).version;
const want = (html.match(/const FBV='([^']+)'/) || [])[1];
if (want && want !== fbv) throw new Error(`La plantilla usa Firebase ${want} pero movil/package.json tiene ${fbv}`);
for (const f of ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js']) {
  // sin el comentario del mapa de código, que apunta a un archivo que no incluimos
  const js = fs.readFileSync(path.join(NM, 'firebase', f), 'utf8').replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n');
  fs.writeFileSync(path.join(WWW, 'fb', f), js);
}

const ver = (html.match(/const APPV='([^']+)'/) || [])[1];
console.log(`www listo (${ver}, Firebase ${fbv})`);
