const CACHE_NAME = 'ironpulse-v5';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css?v=5',
  './js/data.js?v=5',
  './js/engine.js?v=5',
  './js/animations.js?v=5',
  './js/viewer3d.js?v=5',
  './js/body-svg.js?v=5',
  './js/charts.js?v=5',
  './js/audio.js?v=5',
  './js/ai.js?v=5',
  './js/store.js?v=5',
  './js/app.js?v=5',
  './assets/3d/incline_press.jpg',
  './assets/3d/seated_row.jpg',
  './assets/3d/lateral_raise.jpg',
  './assets/3d/bicep_curl.jpg',
  './assets/3d/triceps_pushdown.jpg',
  './assets/3d/barbell_squat.jpg',
  './assets/3d/leg_press.jpg',
  './assets/3d/stiff_rdl.jpg',
  './assets/3d/hip_thrust.jpg',
  './assets/3d/ab_crunch.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  if (url.pathname.includes('/assets/3d/')) {
    e.respondWith(
      caches.match(e.request).then((cached) => {
        const net = fetch(e.request).then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.status === 200) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
