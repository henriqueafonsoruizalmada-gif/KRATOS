const version = "kratos-v6";
const assets = [
  "./",
  "index.html",
  "app.js",
  "style.css",
  "library.js",
  "illustrations.js",
  "engine.js",
  "gym.js",
  "backup.js",
  "icon.png",
  "app.webmanifest",
  ...[10, 11, 13, 14, 16].map((i) => "media/" + i + ".mp4"),
];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll(assets.map((a) => new Request(a, { cache: "reload" }))),
      ),
  );
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("kratos-v") && k !== version) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
self.onfetch = (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(version);
      const saved = await cache.match(req.url, { ignoreSearch: true });
      if (!saved) return fetch(req);
      const range = req.headers.get("range");
      if (!range) return saved;
      const bytes = await saved.arrayBuffer(),
        total = bytes.byteLength;
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!m) return saved;
      const start = m[1] ? +m[1] : Math.max(0, total - Number(m[2]));
      const end = m[1] && m[2] ? Math.min(+m[2], total - 1) : total - 1;
      if (start > end || start >= total)
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": "bytes */" + total },
        });
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
          "Content-Type": saved.headers.get("Content-Type"),
          "Accept-Ranges": "bytes",
          "Content-Length": String(end - start + 1),
          "Content-Range": "bytes " + start + "-" + end + "/" + total,
        },
      });
    })(),
  );
};
