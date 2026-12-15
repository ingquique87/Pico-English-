// Guarda la app en el teléfono para que abra al instante, con o sin internet.
const CACHE = 'pico-v40';
const FILES = ['./', './index.html', './firebase-config.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
// Librerías de Firebase (misma versión que FBV en la plantilla): se guardan al instalar, si hay conexión.
const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
const LIBS = ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js'].map(f => FB + f);

self.addEventListener('install', e => {
  // cache:'reload' para guardar la versión recién publicada y no una copia vieja del navegador.
  // Solo index.html es obligatorio: si otro archivo falla por mala señal, se copia el de la versión anterior.
  const get = (c, u) => fetch(new Request(u, { cache: 'reload' })).then(r => { if (!r.ok) throw r; return c.put(u, r); });
  e.waitUntil(caches.open(CACHE).then(c => get(c, './index.html').then(() => Promise.all(FILES.filter(u => u !== './index.html').map(u => get(c, u).catch(() => caches.match(u).then(h => h && c.put(u, h))).catch(() => {}))))
    .then(() =>
    Promise.all(LIBS.map(u => c.match(u).then(hit => hit || fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => {})))))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const keep = (req, res) => {
  if (res && res.ok) { const copy = res.clone(); return caches.open(CACHE).then(c => c.put(req, copy)).then(() => res); }
  return Promise.resolve(res);
};

const saved = req => caches.match(req, { ignoreSearch: req.mode === 'navigate' })
  .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));

// Archivos propios: se abre al instante la copia guardada y, en segundo plano,
// se descarga la versión nueva para la próxima vez. Sin copia guardada, va a la red.
function appFile(e) {
  const req = e.request;
  // La navegación se pide tal cual (algunos Chrome de Android rechazan copiarla con opciones).
  const net = (req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' })).then(res => keep(req.mode === 'navigate' ? req.url.split(/[?#]/)[0] : req, res));
  return saved(req).then(hit => {
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(() => fetch(req));
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.endsWith('/sw.js')) return;
    e.respondWith(appFile(e));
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
