/* Blobigames app (PWA): keeps the site and our own games for offline play.
   Site files: network first (updates show at once), the saved copy when offline.
   play/<path> = the game at https://robotik0.github.io/<path>, from the saved copy (blobi-grid.js downloads them in the app). */
var GAME_HOST = 'https://robotik0.github.io/';
var BACK = '<a href="HOME" aria-label="Blobigames" style="position:fixed;left:6px;top:6px;z-index:2147483647;width:34px;height:34px;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font:22px/34px Arial,sans-serif;text-align:center;text-decoration:none">&#8592;</a>';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url), base = new URL('./', self.registration.scope);
  if (r.method !== 'GET' || u.origin !== base.origin) return;
  if (u.pathname.indexOf(base.pathname + 'play/') === 0) {
    return e.respondWith(game(GAME_HOST + u.pathname.slice(base.pathname.length + 5), base.href));
  }
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open('site').then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || Response.error(); });
  }));
});

// served as our own page (not the robotik0 one), so the game runs the same online and offline; plus a back button (the iPhone app has none)
function game(src, home) {
  return caches.match(src).then(function (m) { return m || fetch(src); }).then(function (res) {
    if (!res.ok) return res;
    return res.text().then(function (html) {
      return new Response(html + BACK.replace('HOME', home), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    });
  });
}
