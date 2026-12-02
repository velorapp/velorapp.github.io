// Pebbling's web page as a Home Screen app, and its pushes. Nothing is cached (answers and the day
// always come fresh from the network); the worker lets the page be installed and shows the server's
// "Mia answered" pushes (Firebase Cloud Messaging, data only: the title and words come in the push,
// never an answer). A tap brings the page back, or opens it on the last invite.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request));
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    const payload = event.data ? event.data.json() : {};
    data = payload.data || payload.notification || {};
  } catch (_) {}
  event.waitUntil(self.registration.showNotification(data.title || "Pebbling", {
    body: data.body || "",
    icon: "img/icon-192.png",
    tag: data.tag || "pebbling.day",
    data: { link: data.link || "./" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.link) || "./", self.registration.scope);
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const open = windows.find((client) => client.url.startsWith(self.registration.scope));
    if (open) {
      await open.focus();
      open.postMessage("refresh");
      return;
    }
    await self.clients.openWindow(target.href);
  })());
});
