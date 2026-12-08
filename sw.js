/* Service worker de la Super Guía de inglés.
   Guarda la guía en el teléfono la primera vez que se abre con internet;
   después abre sin conexión. Caché versionada: al publicar una versión
   nueva se cambia CACHE_NAME y la vieja se borra al activar. */
var CACHE_NAME = 'super-guia-v1';
var PRECACHE = [
  './',
  'index.html',
  'guias-5.html',
  'manifest.webmanifest',
  'icon.svg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        if (response && response.ok && new URL(event.request.url).origin === self.location.origin) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copy); });
        }
        return response;
      }).catch(function () {
        // Sin conexión y sin caché: la navegación cae en la guía principal.
        if (event.request.mode === 'navigate') {
          return caches.match('index.html');
        }
        throw new Error('offline');
      });
    })
  );
});
