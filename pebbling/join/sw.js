// Pebbling's web page as a Home Screen app: nothing is cached (answers and the day always come
// fresh from the network); this worker is here so the page can be installed, and, from January,
// to show "your turn" pushes.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request));
});
