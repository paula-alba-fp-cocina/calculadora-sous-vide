// Guarda la calculadora en el dispositivo para que funcione sin conexión.
// Con conexión se descarga siempre la versión más reciente; sin ella, se usa la guardada.
const CACHE = "sous-vide-v1";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono-180.png", "icono-192.png", "icono-512.png"];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", ev => {
  ev.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", ev => {
  if(ev.request.method !== "GET" || new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith(
    fetch(ev.request)
      .then(resp => {
        if(resp.ok){ const copia = resp.clone(); caches.open(CACHE).then(c => c.put(ev.request, copia)); }
        return resp;
      })
      .catch(() => caches.match(ev.request, {ignoreSearch: true}).then(r => r || caches.match("index.html")))
  );
});
