// App única de Eurored: la app funciona sin cobertura con los últimos datos bajados.
const CACHE = "eurored-unica-v1";
const BASE = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE).catch(() => {}))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // datos y página: primero la red (lo más nuevo); sin cobertura, lo guardado
  const clave = u.pathname.endsWith(".enc") ? new Request(u.origin + u.pathname) : e.request;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(clave, c)); }
    return r;
  }).catch(() => caches.match(clave).then(r => r || caches.match("index.html"))));
});
