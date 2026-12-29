// Offline helper: keeps a copy of the page, the data and the posters.
var V = "pw-v1", POSTERS = "pw-posters-v1";

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(["./", "index.html"]).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    // only tidy up this screen's own caches (other screens may share the same web address)
    return Promise.all(ks.filter(function (k) { return k.indexOf("pw-") === 0 && k !== V && k !== POSTERS; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function match(req, opts) { return caches.open(V).then(function (c) { return c.match(req, opts); }); }
function networkFirst(req, ms) {
  return new Promise(function (resolve) {
    var settled = false;
    function fallback() { return match(req, { ignoreSearch: true }).then(function (r) { return r || Response.error(); }); }
    var t = setTimeout(function () { if (!settled) { settled = true; fallback().then(resolve); } }, ms);
    fetch(req).then(function (r) {
      if (r && r.ok) { var copy = r.clone(); caches.open(V).then(function (c) { c.put(req.url.split("?")[0], copy); }); }
      if (!settled) { settled = true; clearTimeout(t); resolve(r); }
    }).catch(function () { if (!settled) { settled = true; clearTimeout(t); fallback().then(resolve); } });
  });
}
function cacheFirst(req) {
  return caches.open(POSTERS).then(function (c) {
    return c.match(req).then(function (hit) {
      return hit || fetch(req).then(function (r) {
        if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone());
        return r;
      });
    });
  });
}
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin === location.origin) {
    if (/\/(posters|ratings)\//.test(u.pathname)) { e.respondWith(cacheFirst(req)); return; }
    if (/(films|settings)\.json$/.test(u.pathname) || /\/$|index\.html$/.test(u.pathname)) e.respondWith(networkFirst(req, 6000));
  } else if (/parkwaycinemas\.co\.uk$/.test(u.hostname) && /\.(png|jpg|jpeg|gif|webp)$/i.test(u.pathname)) {
    e.respondWith(cacheFirst(req));   // age rating logos and fallback posters
  }
});
self.addEventListener("message", function (e) {
  if (!e.data || e.data.type !== "keep-posters") return;
  var keep = e.data.urls || [];
  e.waitUntil(caches.open(POSTERS).then(function (c) {
    return c.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) {
        return k.url.indexOf("/posters/") !== -1 && !keep.some(function (u) { return k.url.indexOf(u) !== -1; });
      }).map(function (k) { return c.delete(k); }));
    });
  }));
});
