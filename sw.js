// Guarda la app en el teléfono para que funcione sin conexión.
const CACHE = 'pico-v25';
const FILES = ['./', './index.html', './firebase-config.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
// Si la red tarda más que esto y ya hay una copia guardada, se abre la copia (la versión nueva se guarda para la próxima vez).
const WAIT_MS = 2000;
// Librerías de Firebase (misma versión que FBV en la plantilla): se guardan al instalar, si hay conexión.
const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
const LIBS = ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js'].map(f => FB + f);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() =>
    Promise.all(LIBS.map(u => c.match(u).then(hit => hit || fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => {})))))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const keep = (req, res) => {
  if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
};

const saved = req => caches.match(req, { ignoreSearch: req.mode === 'navigate' })
  .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));

// Primero la red (para recibir actualizaciones), pero sin esperar de más:
// sin conexión se usa la copia al instante y con conexión lenta, a los WAIT_MS.
function appFile(req) {
  if (self.navigator && self.navigator.onLine === false) {
    return saved(req).then(hit => hit || fetch(req));
  }
  return new Promise(resolve => {
    let done = false;
    const finish = r => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => saved(req).then(finish), WAIT_MS);
    fetch(req).then(res => { clearTimeout(timer); finish(keep(req, res)); })
      .catch(() => { clearTimeout(timer); saved(req).then(hit => { if (hit) finish(hit); else if (!done) { done = true; resolve(Response.error()); } }); });
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    e.respondWith(appFile(req));
    return;
  }

  // Tipografía y librerías de Firebase (con versión fija): primero la copia guardada.
  const lib = (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'))
    || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (lib) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => keep(req, res))));
  }
  // Todo lo demás (inicio de sesión y base de datos) va directo a la red.
});
