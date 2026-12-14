/* Blobigames app (PWA): keeps the site and our own games for offline play.
   Site files: network first (updates show at once), the saved copy when offline.
   play/<path> = the game at https://robotik0.github.io/<path>, from the saved copy (blobi-grid.js downloads them in the app). */
var GAME_HOST = 'https://robotik0.github.io/';
var BACK = '<a href="HOME" aria-label="Blobigames" style="position:fixed;left:calc(8px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top));z-index:2147483647;display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:36px;height:36px;border:2px solid #ffc2d1;border-radius:50%;background:rgba(255,247,249,.92);box-shadow:0 2px 8px rgba(176,18,76,.25);-webkit-tap-highlight-color:transparent"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b0124c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>';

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
