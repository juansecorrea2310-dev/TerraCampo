// TerraCampo – funciona sin internet. Cambia VERSION cada vez que subas una versión nueva.
const VERSION = 'terracampo-1.2', TESELAS = 'terracampo-teselas';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^terracampo-\d/.test(k) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), base = new URL('./', self.registration.scope).pathname;
  if (u.origin === location.origin) {
    if (!u.pathname.startsWith(base)) return; // solo lo de TerraCampo
    if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); } return res; }).catch(() => caches.match('./index.html'))); return; }
    e.respondWith(caches.match(r).then(m => m || fetch(r)));
  } else if (u.hostname === 'server.arcgisonline.com' || u.hostname.endsWith('tile.openstreetmap.org')) {
    // fondo del mapa: lo ya visto queda guardado para usarlo sin señal
    e.respondWith(caches.open(TESELAS).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }))));
  }
});
