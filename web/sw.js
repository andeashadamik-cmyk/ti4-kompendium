// Offline-Unterstützung: erst Netz (damit Updates ankommen), sonst Zwischenspeicher
const CACHE = 'ti4-kompendium-v4';
const START = ['./', './index.html', './design.css', './app.js', './manifest.webmanifest', './symbol-48.png', './symbol-192.png', './symbol-512.png'/*@bilder*/];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(START))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.endsWith('.mp4')) return; // Filme nur online, offline bleibt das Standbild
  // Seite, Gestaltung und Programm immer beim Server nachfragen, sonst zeigt der Browser bis zu 10 Minuten die alte Fassung
  const frisch = e.request.mode === 'navigate' || /\.(css|js)$/.test(new URL(e.request.url).pathname);
  e.respondWith((frisch ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request)).then(r => { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
