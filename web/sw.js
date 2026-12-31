// Offline-Unterstützung: erst Netz (damit Updates ankommen), sonst Zwischenspeicher
const CACHE = 'ti4-kompendium-v5';
const START = ['./', './index.html', './design.css', './app.js', './manifest.webmanifest', './symbol-48.png', './symbol-192.png', './symbol-512.png'];
const BILDER = [''/*@bilder*/].filter(Boolean);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(START))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Die Seite meldet sich nach dem Laden (nicht bei eingeschaltetem Datensparen): Dann kommen die fehlenden Bilder nach und nach in den Speicher
let laeuft = null;
self.addEventListener('message', e => {
  if (e.data !== 'bilder') return;
  laeuft = laeuft || (async () => {
    const c = await caches.open(CACHE), da = new Set((await c.keys()).map(r => r.url));
    const L = BILDER.filter(p => !da.has(new URL(p, self.registration.scope).href));
    while (L.length) await Promise.all(L.splice(0, 6).map(p => c.add(p).catch(() => {})));
    laeuft = null;
  })();
  e.waitUntil(laeuft);
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.endsWith('.mp4')) return; // Filme nur online, offline bleibt das Standbild
  // Seite, Gestaltung und Programm immer beim Server nachfragen, sonst zeigt der Browser bis zu 10 Minuten die alte Fassung
  const seite = e.request.mode === 'navigate', frisch = seite || /\.(css|js)$/.test(u.pathname);
  const netz = (frisch ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request)).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, k)).catch(() => {})); } // nie eine Fehlerseite speichern
    return r;
  });
  const lager = () => caches.match(e.request).then(r => r || (seite ? caches.match('./index.html') : undefined));
  // Bei schlechtem Empfang höchstens 3 Sekunden auf das Netz warten, falls etwas gespeichert ist
  const warten = new Promise(ja => setTimeout(ja, 3000)).then(lager).then(r => r || netz);
  e.respondWith(Promise.race([netz, warten]).catch(() => lager().then(r => r || Response.error())));
});
