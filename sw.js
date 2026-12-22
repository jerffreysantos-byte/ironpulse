const CACHE_NAME = 'ironpulse-v6';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css?v=6',
  './js/data.js?v=6',
  './js/engine.js?v=6',
  './js/animations.js?v=6',
  './js/viewer3d.js?v=6',
  './js/body-svg.js?v=6',
  './js/charts.js?v=6',
  './js/audio.js?v=6',
  './js/ai.js?v=6',
  './js/store.js?v=6',
  './js/app.js?v=6',
  './assets/3d/incline_press.jpg',
  './assets/3d/flat_bench.jpg',
  './assets/3d/peck_deck.jpg',
  './assets/3d/cable_fly.jpg',
  './assets/3d/shoulder_press.jpg',
  './assets/3d/lateral_raise.jpg',
  './assets/3d/triceps_pushdown.jpg',
  './assets/3d/triceps_overhead.jpg',
  './assets/3d/lat_pulldown.jpg',
  './assets/3d/bent_row.jpg',
  './assets/3d/seated_row.jpg',
  './assets/3d/dumbbell_row.jpg',
  './assets/3d/bicep_curl.jpg',
  './assets/3d/hammer_curl.jpg',
  './assets/3d/barbell_squat.jpg',
  './assets/3d/leg_press.jpg',
  './assets/3d/leg_extension.jpg',
  './assets/3d/stiff_rdl.jpg',
  './assets/3d/leg_curl.jpg',
  './assets/3d/hip_thrust.jpg',
  './assets/3d/calf_raise.jpg',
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
