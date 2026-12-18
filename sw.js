/* GMB-DubSireM service worker: app instalable y funciona offline (la radio necesita red). */
const CACHE = 'gmb-dubsirem-v11';  // v5: promo alternante galaxia/flyer  // v4: busto/cubo WebP solidos + fix pausa de radio

self.addEventListener('install', (e) => { self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Streams que NUNCA se cachean (necesitan red viva)
const STREAM_HOSTS = [
  'radio.co', 'infomaniak', 'citrus3', 'ntslive', 'radioking', 'subfm', 'radiomast',
  'streamnerd', 'rinse.fm', 'streamupsolutions', 'internet-radio.com', 'brol.tech',
  'conceptradio', 'dubforce', 'github.io/gmb-dubsirem-demo/radio-cube'
];

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;

  if (STREAM_HOSTS.some((h) => url.includes(h))) return;

  // Navegación: red primero, caché de respaldo (así las actualizaciones llegan)
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((resp) => {
          if (resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return resp;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./')))
    );
    return;
  }

  // Resto: caché primero, red de respaldo
  e.respondWith(
    caches.match(req).then(
      (r) =>
        r ||
        fetch(req).then((resp) => {
          if (resp.ok && resp.type === 'basic') {
            const copy = resp.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return resp;
        })
    )
  );
});
