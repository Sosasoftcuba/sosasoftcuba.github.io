/* Service Worker · SosaSoftCuba · Portal Digital
   - Precacha el app shell en la instalación.
   - stale-while-revalidate para GET (sirve offline y refresca en segundo plano).
   Requisito para que Chrome/Edge/Android ofrezcan "Instalar". */
var CACHE = 'sosasoftcuba-portal-v1';
var APP_SHELL = [
    './index.html',
    './manifest.webmanifest',
    './imagen/logo_sosasoftcuba.png',
    './imagen/icon-192.png',
    './imagen/icon-512.png',
    './imagen/card-fallback.svg'
];

self.addEventListener('install', function (e) {
    self.skipWaiting();
    e.waitUntil(
        caches.open(CACHE).then(function (c) { return c.addAll(APP_SHELL); })
    );
});

self.addEventListener('activate', function (e) {
    e.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(
                keys.filter(function (k) { return k !== CACHE; })
                    .map(function (k) { return caches.delete(k); })
            );
        }).then(function () { return self.clients.claim(); })
    );
});

self.addEventListener('fetch', function (e) {
    if (e.request.method !== 'GET') return;

    e.respondWith(
        caches.match(e.request).then(function (cached) {
            var network = fetch(e.request).then(function (resp) {
                if (resp && resp.status === 200 && resp.type === 'basic') {
                    var copy = resp.clone();
                    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
                }
                return resp;
            }).catch(function () { return cached; });

            return cached || network;
        })
    );
});
