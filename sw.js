// Service worker de "Estudio": guarda en caché los archivos de la app
// para que funcione sin conexión una vez instalada en el dispositivo.
// Sube el número de versión cada vez que publiques cambios en index.html
// para que los usuarios reciban la actualización.
const VERSION = "estudio-v1";
const ARCHIVOS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(ARCHIVOS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((nombre) => nombre !== VERSION)
          .map((nombre) => caches.delete(nombre))
      )
    )
  );
  self.clients.claim();
});

// Estrategia "cache primero, red de respaldo": así la app abre instantáneamente
// y sigue funcionando sin internet; si hay red, actualiza la caché en segundo plano.
self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") return;
  evento.respondWith(
    caches.match(evento.request).then((respuestaCache) => {
      const buscarEnRed = fetch(evento.request)
        .then((respuestaRed) => {
          caches.open(VERSION).then((cache) => cache.put(evento.request, respuestaRed.clone()));
          return respuestaRed;
        })
        .catch(() => respuestaCache);
      return respuestaCache || buscarEnRed;
    })
  );
});
