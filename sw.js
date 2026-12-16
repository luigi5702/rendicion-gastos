/* Service worker — Caja Chica CSA
 * Guarda solo la "cáscara" de la app (página, íconos, logo) para que abra al instante.
 * Los datos y la app de Apps Script SIEMPRE se cargan en línea (no se guardan aquí).
 * Al cambiar cualquier archivo de este repositorio, sube el número de VERSION. */
const VERSION = 'caja-chica-v1';
const ARCHIVOS = [
  './', './index.html', './manifest.webmanifest', './logo-csa.png',
  './icons/icon-48.png', './icons/icon-96.png', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // Google: siempre en línea
  // Red primero (siempre la versión más nueva); si no hay internet, usa la copia guardada
  e.respondWith(
    fetch(e.request)
      .then((r) => { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
