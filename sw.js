const version = "kratos-v3";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll([
          "./",
          "index.html",
          "app.js",
          "style.css",
          "library.js",
          "illustrations.js",
          "engine.js",
          "backup.js",
          "icon.png",
          "app.webmanifest",
        ]),
      ),
  );
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("kratos-v") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      ),
  );
self.onfetch = (e) => {
  if (e.request.url.startsWith(self.registration.scope))
    e.respondWith(
      caches
        .open(version)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
};
