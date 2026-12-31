/* Carcasa PWA Taller TI-DIGITAL — offline de la propia app.
   Sube la versión (v1 -> v2) cada vez que se publique un index.html nuevo. */
const CACHE = "taller-ti-digital-v10";
const ARCHIVOS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.svg",
  "./icon-512.svg",
  "./icon-maskable-512.svg",
  "./apple-touch-icon.svg",
  "./favicon-64.svg"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // WhatsApp y externos: red normal
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((guardado) => {
      const red = fetch(e.request)
        .then((resp) => {
          if (resp && resp.ok) {
            const copia = resp.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copia));
          }
          return resp;
        })
        .catch(() => guardado);
      // La página principal se refresca de red si hay; sin red, la guardada.
      if (e.request.mode === "navigate") {
        return red.then((r) => r || caches.match("./index.html"));
      }
      return guardado || red;
    })
  );
});
