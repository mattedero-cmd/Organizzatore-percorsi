const CACHE_NAME = "percorsi-lavoro-v459";
const STATIC_ASSETS = [
  "/styles.css?v=20261223-1030",
  "/app.js?v=20261223-1030",
  "/manifest.webmanifest?v=20261223-1030",
  "/icons/icon-180.svg",
  "/icons/icon-192.svg",
  "/icons/icon-512.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const requestUrl = new URL(event.request.url);

  // API, mappe e altri siti: ci pensa il browser, senza passare da qui
  if (event.request.method !== "GET" || requestUrl.origin !== self.location.origin || requestUrl.pathname.startsWith("/api/")) return;

  // Pagina dell'app: sempre dal server (contiene il tema SSR). La copia serve SOLO senza rete, così
  // si vede "Il server non risponde — Riprova" invece della pagina di errore del browser.
  const isAppPage = requestUrl.pathname === "/" || requestUrl.pathname === "/index.html" || requestUrl.pathname.startsWith("/share/");
  if (isAppPage) {
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .then((response) => {
          if (response.ok && !response.redirected) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put("/index.html", copy)));
          }
          return response;
        })
        .catch(async (err) => {
          const copy = await caches.match("/index.html");
          if (copy) return copy;
          throw err;
        })
    );
    return;
  }

  // Tutti gli altri asset: network-first con fallback cache
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)));
        }
        return response;
      })
      .catch(async (err) => {
        const copy = await caches.match(event.request);
        if (copy) return copy;
        throw err;
      })
  );
});
