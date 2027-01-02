/* ================= LANGUAGES =================
   Blobigames languages: the page is written in German and shown in English or Ukrainian with lang/<code>.json
   (made once by tools/translate.py, so visitors never call a translator). Runs first, before the game cards below.
   Language: ?lang=en in the address > the visitor's choice in the switcher > the browser's language > English. */
(function () {
  'use strict';
  if (window.blobiT) return;   // already running
  var LANGS = { de: 'Deutsch', en: 'English', uk: 'Українська' };
  var STORE = 'blobi-lang';
  var HOSTS = ['https://blobigames.github.io/', 'https://blobigames-games.blobigames.workers.dev/'];
  var me = document.currentScript && document.currentScript.src.replace(/js\/[^\/]*$/, '');
  if (me && me !== HOSTS[0]) HOSTS.unshift(me);   // the dictionary from where this script came from first (backup copy, test server)
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];   // the same list as in tools/translate.py
  var SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE|SELECT|OPTION)$/;
  var root = document.documentElement;

  function pick() {
    var q = /[?&]lang=([a-z]{2})\b/.exec(location.search), s = null;
    if (q && LANGS[q[1]]) return q[1];
    try { s = localStorage.getItem(STORE); } catch (e) {}
    if (LANGS[s]) return s;
    var list = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var p = String(list[i]).slice(0, 2).toLowerCase();
      if (LANGS[p]) return p;
    }
    return 'en';
  }
  var lang = pick(), dict = null, rev = {};
  // the page's HTML is there. (DOMContentLoaded comes only after Nicepage's big scripts have run, up to seconds later on a Chromebook)
  window.blobiParsed = new Promise(function (ok) {
    if (document.readyState !== 'loading') ok(); else document.addEventListener('readystatechange', ok, { once: true });
  });
  // copies kept in this browser, so that the next visit shows at once: blobiSaved(name) reads, blobiSaved(name, value) keeps
  window.blobiSaved = function (name, value) {
    try {
      if (value === undefined) return JSON.parse(localStorage.getItem('blobi-saved-' + name));
      localStorage.setItem('blobi-saved-' + name, JSON.stringify(value));
    } catch (e) { return null; }
  };
  window.blobiLang = lang;

  function norm(s) { return s.replace(/[​-‍﻿]/g, '').replace(/\s+/g, ' ').trim(); }
  function find(s) {
    var k = norm(s), t = dict && k && !rev[k] && dict[k];   // !rev[k]: never translate a translation again
    if (!t && dict && /\d/.test(k)) {   // "Schritt 2 von 5" is found as "Schritt {n} von {n}"
      var nums = k.match(/\d+/g), i = 0;
      t = dict[k.replace(/\d+/g, '{n}')];
      if (t) t = t.replace(/\{n\}/g, function () { return nums[i++]; });
    }
    return t && t !== k ? t : null;
  }
  window.blobiT = function (s) { return (s && find(s)) || s; };
  window.blobiDe = function (s) { return rev[s] || s; };     // blobi-plus.js reads the German text with this

  function keep(el) { return el.closest && el.closest('[translate="no"]'); }   // stays in its language (the English casting role sheets)
  function text(n) {
    var p = n.parentNode, t = p && !SKIP.test(p.nodeName) && !keep(p) && find(n.data);
    if (t) n.data = /^\s*/.exec(n.data)[0] + t + /\s*$/.exec(n.data)[0];
  }
  function attrs(el) {
    if (keep(el)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]), t = v && find(v);
      if (t) el.setAttribute(ATTRS[i], t);
    }
  }
  function walk(node) {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1 || SKIP.test(node.nodeName)) return;
    attrs(node);
    var w = document.createTreeWalker(node, 5), n;   // 5 = elements + texts
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else attrs(n); }
  }

  function switcher() {
    var css = document.createElement('style');
    css.textContent = '.bl-lang { position: fixed; left: 14px; bottom: calc(18px + var(--bl-up, 0px)); z-index: 2147481000; margin: 0; padding: 7px 10px;' +
      ' border: 2px solid #d9d9e0; border-radius: 999px; background: #fff; color: #1d1d1f; font: 600 14px/1.2 Roboto, Arial, sans-serif;' +
      ' box-shadow: 0 4px 12px rgba(0, 0, 0, .18); cursor: pointer; transition: transform .25s, opacity .25s }' +
      '.bl-lang.bl-away:not(:focus) { transform: translateY(160%); opacity: 0; pointer-events: none }' +
      '.bl-lang:focus-visible { outline: 2px solid #e8508f; outline-offset: 2px }' +
      'body:has(.bwn-fab.on) .bl-lang { bottom: calc(72px + var(--bl-up, 0px)) }';   /* above the "what's new" tour button */
    document.head.appendChild(css);
    var sel = document.createElement('select');
    sel.className = 'bl-lang';
    sel.setAttribute('aria-label', 'Sprache / Language / Мова');
    for (var k in LANGS) {
      var o = document.createElement('option');
      o.value = k; o.textContent = '🌐 ' + LANGS[k];
      sel.appendChild(o);
    }
    sel.value = lang;
    sel.addEventListener('change', function () {
      try { localStorage.setItem(STORE, sel.value); } catch (e) {}
      var u = location.href.replace(/([?&])lang=[a-z]{2}\b&?/, '$1').replace(/[?&](#|$)/, '$1');
      if (u !== location.href) location.href = u; else location.reload();
    });
    document.body.appendChild(sel);
    // out of the way while scrolling down (it would cover text), back when scrolling up or at the top
    var lastY = scrollY, foot = document.querySelector('footer.u-footer');
    var up = -1;
    function lift() {   // sit on top of the footer instead of covering its email (no extra padding under the footer)
      var now = Math.max(0, innerHeight - (foot ? foot.getBoundingClientRect().top : innerHeight));
      if (now !== up) sel.style.setProperty('--bl-up', (up = now) + 'px');
    }
    lift(); addEventListener('resize', lift); addEventListener('load', lift);
    addEventListener('scroll', function () {
      lift();
      var y = scrollY;
      if (Math.abs(y - lastY) < 8) return;
      sel.classList.toggle('bl-away', y > lastY && y > 80);
      lastY = y;
    }, { passive: true });
  }

  var domReady = window.blobiParsed;
  domReady.then(switcher);
  root.lang = lang;
  if (lang === 'de') { window.blobiLangReady = window.blobiLangFresh = Promise.resolve(); return; }

  root.classList.add('bl-wait');   // no German flash: the page shows once it is translated (at most 2 s)
  var hide = document.createElement('style');
  hide.textContent = 'html.bl-wait body { opacity: 0 }';
  document.head.appendChild(hide);
  function get(i) {
    return fetch(HOSTS[i] + 'lang/' + lang + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .catch(function (e) { if (HOSTS[i + 1]) return get(i + 1); throw e; });
  }
  function use(d) {
    dict = d;
    for (var k in dict) if (!rev[dict[k]]) rev[dict[k]] = k;
    walk(document.body);
  }
  // the translations of the last visit at once; new ones (new games) replace them as soon as they are here
  var saved = window.blobiSaved('lang-' + lang), fresh = get(0);
  window.blobiLangFresh = Promise.all([fresh, domReady]).then(function (r) {
    if (JSON.stringify(r[0]) === JSON.stringify(saved)) return;
    window.blobiSaved('lang-' + lang, r[0]);
    if (saved) use(r[0]);
  }).catch(function () {});
  var done = Promise.all([saved || fresh, domReady]).then(function (r) {
    use(r[0]);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'childList') for (var i = 0; i < m.addedNodes.length; i++) walk(m.addedNodes[i]);
        else if (m.type === 'characterData') text(m.target);
        else attrs(m.target);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  });
  var wait = new Promise(function (ok) { setTimeout(ok, 2000); });
  window.blobiLangReady = Promise.race([done, wait]).catch(function () {}).then(function () { root.classList.remove('bl-wait'); });
})();


/* ================= GAME CARDS ================= */
/* Blobigames game cards: builds every game card from games.json, in a masonry layout (each card goes into the
   shortest column). One file for both sites. To use it, put this line in the page's head, BEFORE blobi-plus.js:
     <script src="https://blobigames.github.io/js/blobi-grid.js" defer></script>
   It replaces the hand-placed cards in the PC carousel slides and the phone tabs (section 1 of games.json = slide 1
   and tab 1, and so on). If games.json cannot be loaded, the old cards stay as they are.
   Order + tags: NEU games (set by hand in games.json; "neu-top" ones before "neu" ones) come first, the newest on top; inside the same day and the rest, the games
   clicked most in the last 30 days come first. Automatic tags: HOT = top 2 of the last 7 days, FAVORIT = next top 2
   of the last 30 days (counts from short.io via the backup Worker's /popular.json).
   To add a game: edit games.json only (see ADD-A-GAME.md). */
(function () {
'use strict';
if (window.blobiGridStarted) return;
window.blobiGridStarted = true;

var me = document.currentScript;   // games.json and the pictures live next to this script's js/ folder
var HOME = me && me.src ? new URL('../', me.src).href : 'https://blobigames.github.io/';
var GAP = 20, COL_GAP = 19, RAIL = 174, RAIL_GAP = 13, MIN_COL = 230, COL = 260, MAX_COLS = 8, PAGE = 30, SLIDE_MS = 15000, DEEP = 1200, FILL_GAP = 400;   // DEEP: cards of a waiting slide further down than this (px) are not painted ahead
var POPULAR = 'https://blobigames-games.blobigames.workers.dev/popular.json';
var GAME_LINK = /blobigames\.short\.gy\/|blob-chat\.html|blobgpt\.vercel\.app/i;
// inside the app: installed from app.html (phone/PC browser) or the Windows tray app (blobigames-app, adds BlobigamesApp/ to its user agent)
var IN_APP = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || /BlobigamesApp\//.test(navigator.userAgent);

// ---- categories, for the filter bar of each section and for the search (blobi-plus.js)
// New games are sorted in by themselves: by their section (section), by words in name + description (words, minus notWords),
// plus extra link ends (games). Texts are compared in lower case without accents (ü = u, ä = a, ö = o).
// Category texts: T('Alle') T('Blobfisch') T('Shooter') T('Minecraft') T('Multiplayer') T('Autos') T('Sport') T('Geschick') T('Denken') T('Bauen & Farmen') T('Abenteuer') T('Apps')
var KEYWORDS = {   // extra search words, by the end of the game's link
      'c': 'schach',
      'blobcraft': 'minecraft',
      'dm': 'auto fahren',
      'fnab': 'fnaf horror',
      'blob-chat.html': 'chat',
      'blob-gpt': 'ki ai chatbot',
      'blobgpt.vercel.app': 'ki ai chatbot gpt'
};
var CATS = [
      { id: 'blobfisch', label: 'Blobfisch', section: /spiele von blobigames/, words: /blobfisch|blobfish/ },
      { id: 'shooter', label: 'Shooter', words: /schiess|shooter|waffe|panzer|pistole|bogen|sniper/,
        notWords: /fussball|tore\b/, games: ['blobfish-surivors'] },
      { id: 'minecraft', label: 'Minecraft', words: /minecraft|blobcraft/ },
      { id: 'multiplayer', label: 'Multiplayer', words: /multiplayer|online|gegen andere|im team|bots und spieler|freunde|1v1/,
        games: ['bs', 'mm', 'dti', 's'] },
      { id: 'autos', label: 'Autos', words: /\bauto|\bfahr|rennen|motorrad|verfolgung|\bbike|\bdrive/,
        notWords: /panzer|weiche autos/ },
      { id: 'sport', label: 'Sport', words: /fussball|basketball|soccer|sport|tennis|golf|hockey/ },
      { id: 'geschick', label: 'Geschick', words: /spring|hupf|klick|leertaste|schwing|\brolle\b|zerschneide|plattform|tippe|poppe|jump/,
        games: ['ld', 'gs'] },
      { id: 'denken', label: 'Denken', words: /puzzle|tetris|schach|chess|kombiniere|blocke|ratsel|2048|verteidig|spielfeld|quiz/ },
      { id: 'bauen', label: 'Bauen & Farmen', words: /\bbaue|bauen|ernte|farm|garten|pflanz|sandkasten|sandbox|fabrik|grabe|verarbeite/,
        notWords: /battle royale|roboter|schiess/ },
      { id: 'abenteuer', label: 'Abenteuer', words: /horror|abenteuer|erkunde|morder|geheimnis/, notWords: /fahre/ },
      { id: 'apps', label: 'Apps', section: /\bapps\b/ }
];
function plain(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\u00df/g, 'ss').replace(/\s+/g, ' ').trim(); }
window.blobiCats = { list: CATS, keywords: KEYWORDS, of: function (title, desc, section, slug) {
  var text = plain([title, desc, KEYWORDS[slug] || ''].join(' ')), sec = plain(section), isApp = /\bapps\b/.test(sec);
  return CATS.filter(function (c) {
    if ((c.games || []).indexOf(slug) !== -1) return true;
    if (isApp && c.id !== 'apps' && c.id !== 'minecraft') return false;    // apps are not games
    if (c.notWords && c.notWords.test(text)) return false;
    return !!((c.section && c.section.test(sec)) || (c.words && c.words.test(text)));
  }).map(function (c) { return c.id; });
} };

var css = document.createElement('style');
css.textContent = [
  /* no floating newsletter box on phones: it covers the bottom of the page, the footer and its snow (and its close button did nothing) */
  '@media (max-width: 767px), (pointer: coarse) and (max-height: 500px) { .formkit-slide-in { display: none !important } }',
  /* while loading: hide the old cards so they don't flash */
  '.bg-loading .u-carousel-item .u-sheet > :not(h1):not([href^="#"]):not(.bg-wrap), .bg-loading .u-tab-pane .u-container-layout > :not(.bg-wrap) { visibility: hidden }',
  '.bg-wrap { position: relative; box-sizing: border-box; display: flex; align-items: flex-start; gap: ' + RAIL_GAP + 'px; margin: 20px auto 40px; text-align: left }',
  '.u-carousel .bg-wrap { width: min(' + (MAX_COLS * 310 + (MAX_COLS - 1) * COL_GAP + 2 * (RAIL + RAIL_GAP)) + 'px, calc(100vw - 40px)); margin-left: 50%; transform: translateX(-50%) }',
  '.u-tab-pane .bg-wrap { width: 100%; margin: 12px 0 24px }',
  '.u-tabs > .u-tab-list > li { display: flex } .u-tabs > .u-tab-list > li > .u-tab-link { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center }',   // all tabs as tall as the longest label (2-3 lines in Ukrainian), label centred, active pink fills the tab
  '.u-carousel .bg-wrap { margin-top: 36px }',
  /* the three slide backgrounds are one gradient that joins edge to edge; "cover" cut the edges off on these tall slides */
  '.u-carousel .u-carousel-item.u-image.bg-slide { background-size: 100% 100% }',
  /* the waiting slides are laid out AND painted already, parked beside the visible one: sliding only moves finished pictures */
  '.u-carousel .u-carousel-item.bg-slide { will-change: transform }',
  '.u-carousel .u-carousel-item.bg-slide:not(.u-active):not(.u-carousel-item-next):not(.u-carousel-item-prev) { display: block; position: absolute; top: 0; left: 0; transform: translate3d(100%, 0, 0); transition: none }',
  '.u-carousel .u-carousel-item.bg-slide:not(.u-active):not(.u-carousel-item-next):not(.u-carousel-item-prev) .bg-deep { visibility: hidden }',
  /* and the incoming one jumps to the side before it slides in, so the two move side by side */
  '.u-carousel .u-carousel-item-next:not(.u-carousel-item-left), .u-carousel .u-carousel-item-prev:not(.u-carousel-item-right) { transition: none }',
  '@media (min-width: 992px) and (max-width: 1199px) { .u-carousel-item h1.bg-title { margin-top: 34px !important } }',   // that title\'s Nicepage margin there was -232px (it was never meant to show); 34px like "Andere Spiele"   // heading band: as much room below the big heading as above it (34px margin + font space above the letters)
  /* team page: name + role below the circle, the Greek letter centred in it (Nicepage pulled them over the circle with negative margins, which broke when texts wrap) */
  '.u-container-layout:has(> .u-image-circle) { display: grid; justify-items: center }',
  '.u-container-layout:has(> .u-image-circle) > .u-image-circle, .u-container-layout:has(> .u-image-circle) > .u-title { grid-area: 1 / 1; margin: 0 }',
  '.u-container-layout:has(> .u-image-circle) > .u-title { align-self: center }',
  '.u-container-layout:has(> .u-image-circle) > .u-group { grid-row: 2; width: 100%; margin: 16px 0 0 }',
  '.u-container-layout:has(> .u-image-circle) > .u-group .u-text { margin-left: 8px; margin-right: 8px; text-align: center }',
  /* team page, tablet + phone: the 8 "Code-Name" lines were placed with negative margins and overlapped/wrapped; a plain grid instead */
  '@media (max-width: 1199px) { .u-layout-cell > .u-container-layout:has(> p.u-text:nth-child(8)) { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 4px 24px; align-content: start } .u-layout-cell > .u-container-layout:has(> p.u-text:nth-child(8)) > p.u-text { margin: 0 !important } .u-layout-row:has(.u-rotation-parent) .u-layout-cell-1 .u-text-1 { font-size: 1.5rem } }',   // + smaller labels, "Code contributions:" ran into the links at 768px
  '.bg-rail { flex: none; width: ' + RAIL + 'px; display: none; flex-direction: column; gap: ' + GAP + 'px }',
  '.bg-wrap.bg-rails .bg-rail { display: flex }',
  '.bg-ad { display: block; width: ' + RAIL + 'px; height: 490px; box-sizing: border-box; border: 2px solid #b5b9bf; border-radius: 10px; overflow: hidden; background: #e0e5eb }',
  '.bg-ad img, .bg-ad video { display: block; width: 100%; height: 100%; object-fit: cover }',
  '.bg-ad-text { display: flex; align-items: center; justify-content: center; color: #555c66 !important; text-decoration: none !important; writing-mode: vertical-rl; line-height: 1.1; text-align: center; font-size: 20px }',
  '.bg-ad-text strong { font-size: 18px }',
  /* the newsletter form section: Kit moves the form into a slide-in, which left an empty pink strip above the footer */
  'section:has(> .u-sheet > .u-custom-html.u-hidden-lg.u-hidden-md.u-hidden-sm:only-child) { display: none }',
  '.bg-grid { flex: 1; min-width: 0; display: flex; align-items: flex-start; gap: ' + COL_GAP + 'px }',
  '.bg-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: ' + GAP + 'px }',
  '.bg-card { position: relative; contain: layout style; border-radius: 10px; background: #e0e5eb; color: #111 }',
  '.bg-pic { position: relative; display: block }',
  '.bg-pic img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 10px 10px 0 0; cursor: pointer; background: #cfd5dc }',
  '.bg-scratch { position: absolute; left: 10px; top: 10px; padding: 0 6px; border-radius: 5px; background: #ffcd35; color: #111; font: 16px/22.4px Roboto, sans-serif; text-transform: uppercase; letter-spacing: 1px; pointer-events: none }',
  '.bg-pic > .bm-heart { left: auto; right: 8px; top: 8px } @media (max-width: 575px) { .bg-pic > .bm-heart { right: 6px; top: 6px } }',   // blobi-plus.js
  '.bg-box { padding: 13px 17px 15px }',
  '.bg-head { display: flex; flex-wrap: wrap; align-items: flex-start; column-gap: 11px; row-gap: 4px }',
  '.bg-card h4.bg-name { margin: 0; font: 20px/1.2 Arial, sans-serif; color: #111 }',
  '.bg-tag { flex: none; margin-top: 2px; padding: 3.2px 8px 2.8px; border-radius: 6px; color: #fff; font: 700 12px/14px Roboto, sans-serif; text-transform: uppercase; letter-spacing: .5px }',   /* centred on the first line of the name (24px) */
  '.bg-tag-neu { background: #f00 } .bg-tag-favorit { background: #00c00d } .bg-tag-hot { background: #ff7a00 }',
  '.bg-card p.bg-text { margin: 1px 0 0; font: 16px/1.6 Roboto, sans-serif; color: #111 }',
  /* text paddings: the fonts leave more room above the letters than below, so top + bottom differ to centre them */
  '.bg-card a.bg-btn { display: inline-block; margin-top: 8px; padding: 12.85px 33px 13.15px; border-radius: 6px; background: #0084ff; color: #fff !important; font: 15px/1.4 "Open Sans", sans-serif; text-decoration: none !important }',
  '.bg-card a.bg-btn:hover { background: #006fd6 }',
  '.bg-app { clear: both; margin: 0; padding: 4px 12px 24px; text-align: center; font: 600 16px/1.4 Roboto, Arial, sans-serif } .bg-app a { color: #0067c7 !important; text-decoration: underline !important }',
  '.bg-card .bg-dl { display: block; margin: 8px 0 0; padding: 0; border: 0; background: none; color: #0067c7; font: 600 13.5px/1.4 Roboto, Arial, sans-serif; text-decoration: underline; cursor: pointer } .bg-card .bg-dl:disabled { color: #2a7d3f; text-decoration: none; cursor: default }',
  /* app offline: the playable games stay in the grid under a count; the others fold into a list of small pictures + names */
  '.bg-offhead { display: flex; align-items: center; gap: 8px; margin: 0 0 12px 2px; font: 700 13px/1.2 Roboto, sans-serif; letter-spacing: 1.5px; text-transform: uppercase; color: #b0124c }',
  '.bg-offhead::before { content: ""; flex: none; width: 8px; height: 8px; border-radius: 50%; background: #1f8a4c; box-shadow: 0 0 0 3px rgba(31, 138, 76, .2) }',
  '.bg-offn { flex: none; min-width: 22px; box-sizing: border-box; padding: 3px 7px; border-radius: 999px; background: #e8508f; color: #fff; font: 700 12px/1 Roboto, sans-serif; letter-spacing: 0; text-align: center }',
  '.bg-offempty { padding: 16px; border-radius: 14px; background: rgba(255, 255, 255, .55); box-shadow: 0 0 0 2px #ffc2d1 inset; text-align: center; font: 600 15px/1.45 Roboto, sans-serif; color: #77606a }',
  '.bg-offlist { margin: ' + GAP + 'px 0 0; border-radius: 14px; background: rgba(255, 255, 255, .45); box-shadow: 0 0 0 2px rgba(176, 18, 76, .12) inset }',
  '.bg-offempty + .bg-grid + .bg-offlist { margin-top: 10px }',
  '.bg-offlist > summary { display: flex; align-items: center; gap: 8px; padding: 11px 14px; cursor: pointer; list-style: none; font: 700 13px/1.2 Roboto, sans-serif; letter-spacing: 1px; text-transform: uppercase; color: #77606a; -webkit-tap-highlight-color: transparent }',
  '.bg-offlist > summary::-webkit-details-marker { display: none }',
  '.bg-offlist > summary .bg-offn { background: #e7dde1; color: #77606a }',
  '.bg-offlist > summary::after { content: ""; width: 7px; height: 7px; margin: -3px 4px 0 auto; border: solid currentColor; border-width: 0 2px 2px 0; transform: rotate(45deg); transition: transform .2s }',
  '.bg-offlist[open] > summary::after { margin-top: 3px; transform: rotate(-135deg) }',
  '.bg-offchips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 12px 12px }',
  '.bg-offname { display: inline-flex; align-items: center; gap: 7px; padding: 3px 11px 3px 3px; border-radius: 999px; background: rgba(255, 255, 255, .85); color: #77606a; font: 13px/1.3 Roboto, sans-serif }',
  '.bg-offname img { flex: none; width: 34px; height: 24px; border-radius: 999px; object-fit: cover; filter: grayscale(1); opacity: .7 }',
  '.bg-off .bg-pic, .bg-off .bg-tag, .bg-off .bg-btn, .bg-off .bg-dl { filter: grayscale(1); opacity: .45; pointer-events: none }',   /* app offline: game not saved (picture with its labels + heart, tags, button) */
  /* category bar of each section: one bar split into fields, in the footer pink (the search has the same one); "show more" to match */
  '.bg-cats { display: flex; gap: 1px; margin: 0 0 ' + GAP + 'px; overflow-x: auto; border: 1px solid #ffc8d2; border-radius: 10px; background: #ffc8d2 }',
  /* slim pink scrollbar where the bar is wider than the screen (the last rule is for Firefox) */
  '.bg-cats::-webkit-scrollbar { height: 9px } .bg-cats::-webkit-scrollbar-track { background: #fff7f9 } .bg-cats::-webkit-scrollbar-thumb { background: #ffc8d2; border: 2px solid #fff7f9; border-radius: 999px }',
  '@supports not selector(::-webkit-scrollbar) { .bg-cats { scrollbar-width: thin; scrollbar-color: #ffc8d2 #fff7f9 } }',
  '.bg-cats button { flex: 1 0 auto; margin: 0; padding: 11px 13px; border: 0; border-radius: 0; background: #fff7f9; color: #111; font: 600 14px/1.2 Roboto, Arial, sans-serif; letter-spacing: normal; text-transform: none; white-space: nowrap; cursor: pointer }',
  '.bg-cats button:hover { background: #ffe3ea } .bg-cats button[aria-pressed="true"] { background: #ffc8d2; color: #111 }',
  '.bg-cats button:focus-visible { outline: 2px solid #e8508f; outline-offset: -4px }',
  '.bg-more { display: block; margin: 24px auto 0; padding: 11px 30px; border: 1px solid #ffc8d2; border-radius: 10px; background: #fff7f9; color: #111; font: 600 15px/1.2 Roboto, Arial, sans-serif; cursor: pointer }',
  '.bg-more:hover { background: #ffc8d2; color: #111 }',
  /* pictures whose edges are as pink as the page (found by tools/small.py) would melt into it */
  '.bg-pink .bg-pic img { box-sizing: border-box; border: 1px solid #ffc8d2 }',
  '.bg-store, .bg-cats[hidden], .bg-more[hidden] { display: none }',   /* store: cards not shown now (the search still reads them) */
  /* Featured row on top of each slide/tab's games */
  '.bg-main { flex: 1; min-width: 0 }',
  '.bg-featured { margin: 0 0 ' + GAP + 'px; padding: 10px 12px 12px; border-radius: 14px; background: rgba(255, 255, 255, .55); box-shadow: 0 0 0 2px #ffc2d1 inset }',
  '.bg-flabel { margin: 0 0 8px 2px; font: 700 13px/1.2 Roboto, sans-serif; letter-spacing: 1.5px; text-transform: uppercase; color: #b0124c }',
  '.bg-frow { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px }',
  '.bg-frow .bg-card { display: flex; flex-direction: column } .bg-frow .bg-box { flex: 1; display: flex; flex-direction: column; align-items: flex-start } .bg-frow .bg-btn { margin-top: auto !important } .bg-frow p.bg-text { margin-bottom: 8px }',   /* auto margin drops the 8px gap above the button */
  '.bg-frow .bg-pic img { aspect-ratio: 16 / 10 !important }',   /* the 3 in a row: same picture height */
  '.bg-pic:has(.bg-badges) .bg-scratch { top: auto; bottom: 8px; left: 8px }',   /* tags are top-left on phone/tablet */
  '.u-tab-pane .bg-frow .bg-scratch, .u-tab-pane .bg-frow .bm-heart { display: none }',
  /* PC Featured cards are smaller: a smaller Scratch label (it covered the picture), and at most 2 lines of text so a short one leaves no big gap above Play (full text on hover) */
  '.bg-frow .bg-scratch { top: 8px; left: 8px; padding: 0 5px; border-radius: 4px; font-size: 12px; line-height: 18px; letter-spacing: .5px }',
  '.bg-frow p.bg-text { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden }',
  /* phone + tablet: Featured cards without the description, so 3 fit in a row */
  '.u-tab-pane .bg-frow .bg-text { display: none } .u-tab-pane .bg-frow .bg-box { padding: 8px 10px 10px } .u-tab-pane .bg-frow h4.bg-name { font-size: 16px; margin-bottom: 6px }',
  '.u-tab-pane .bg-frow a.bg-btn { padding: 6.75px 14px 6.25px; font-size: 13px }',
  '@media (max-width: 575px) { .bg-featured { padding: 8px 8px 10px } .bg-frow { gap: 6px } .u-tab-pane .bg-frow h4.bg-name { font-size: 13px } .u-tab-pane .bg-frow a.bg-btn { padding: 5.75px 10px 5.25px } .bg-featured .bm-heart { display: none } }',
  /* phone + tablet: tags as small pills on the picture (the heart is on the right) */
  '.bg-badges { position: absolute; left: 6px; top: 6px; right: 42px; display: flex; flex-wrap: wrap; gap: 4px; pointer-events: none }',
  '.bg-badges .bg-tag { margin: 0; padding: 3.2px 8px 2.8px; border-radius: 6px; font: 700 12px/14px Roboto, sans-serif; letter-spacing: .5px; box-shadow: 0 1px 4px rgba(0, 0, 0, .35) }',
  '@media (max-width: 575px) { .bg-badges .bg-tag { padding: 3.15px 6px 2.85px; font-size: 10px; line-height: 12px } }',
  /* tablet + small laptop header (576-1199px): fish, name and button on one row, no overlap */
  '@media (min-width: 576px) and (max-width: 1199px) {',
  '  #header .u-sheet-1 { min-height: 0 !important }',
  '  #header .u-group-1 { width: 230px !important; min-height: 58px !important; margin: 18px auto 0 84px !important }',
  '  #header .u-text-1 { font-size: 1.6rem !important; line-height: 32px !important; text-align: left !important; margin: 0 !important }',
  '  #header .u-text-2 { font-size: 1.1rem !important; line-height: 24px !important; text-align: left !important; margin: 0 0 0 1px !important }',
  '  #header .u-image-1 { width: 64px !important; height: 64px !important; margin: -61px auto 0 8px !important }',
  '  #header .u-btn-1 { margin: -48px 8px 20px auto !important }',
  '  #header .u-custom-html-1 { margin: 0 !important; min-height: 0 !important }',
  '  #header .bs-row { margin: 18px auto 16px !important }',
  '}',
  /* phones: compact cards like before (title + button) */
  '@media (max-width: 575px) {',
  '  :not(footer) > .u-sheet { width: calc(100% - 24px) !important }',   /* Nicepage keeps phones at 340px (wide empty sides on bigger phones); its footer is laid out for 340px */
  '  .bg-box { padding: 7px 8px 9px } .bg-card h4.bg-name { font-size: 15px; line-height: 1.25 }',
  '  .bg-card p.bg-text, .bg-scratch { display: none } .bg-tag { font-size: 11px; line-height: 16px; margin-top: 1px }',
  '  .bg-card a.bg-btn { margin-top: 6px; padding: 6.75px 16px 6.25px; font-size: 13px; line-height: 1.4 }',
  '  .bg-grid { gap: 10px } .bg-col { gap: 10px }',
  '}'
].join('\n');
(document.head || document.documentElement).appendChild(css);
document.documentElement.classList.add('bg-loading');

function slice(l) { return Array.prototype.slice.call(l); }
function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
function abs(u) { return new URL(u, HOME).href; }
// small WebP copy made by tools/small.py (GitHub Action); falls back to the original picture if it is missing
function picture(img, src) {
  img.onerror = function () { img.onerror = null; img.src = abs(src); };
  img.src = abs('images/small/' + src.split('/').pop().replace(/\.[^.]+$/, '') + '.webp');
}
function hasGames(e) { return slice(e.querySelectorAll('[data-href], a[href]')).some(function (a) { return GAME_LINK.test(a.getAttribute('data-href') || a.getAttribute('href')); }); }
function external(link) { return /^https?:/i.test(link) && new URL(link).host !== location.host; }

// Texts are shown in the visitor's language by the language part of blobi-grid.js; T('...') marks texts for tools/translate.py.
// Tag texts: T('Neu') T('Hot') T('Favorit')
function T(s) { return window.blobiT ? window.blobiT(s) : s; }
function card(g, sec, eager, tags, phone) {
  var c = el('div', 'bg-card' + ((SIZES[g.image] || [])[2] ? ' bg-pink' : ''));
  c.bgGame = g;                                    // for the app part at the end
  var pic = el('div', 'bg-pic', c), img = el('img', '', pic);
  // whole picture at its own proportions (sizes.json from tools/small.py); "format" in games.json overrides; else 16:10
  var wh = /^\d+:\d+$/.test(g.format || '') ? g.format.split(':') : SIZES[g.image];
  if (wh) img.style.aspectRatio = Math.min(2.4, Math.max(0.75, wh[0] / wh[1])).toFixed(3);
  picture(img, g.image);
  img.alt = g.name;
  if (!eager) img.loading = 'lazy';
  img.decoding = 'async';   // a picture still being unpacked must not hold up a sliding frame
  img.setAttribute('data-href', g.link);           // Nicepage opens data-href links on click
  if (external(g.link)) img.setAttribute('data-target', '_blank');
  if (g.scratch) el('span', 'bg-scratch', pic).textContent = T('Made with Scratch');
  var box = el('div', 'bg-box', c), head = el('div', 'bg-head', box);
  el('h4', 'bg-name', head).textContent = g.name;
  var tagHost = tags.length && phone ? el('div', 'bg-badges', pic) : head;
  tags.forEach(function (t) { el('span', 'bg-tag bg-tag-' + t.toLowerCase(), tagHost).textContent = T(t); });
  if (g.text) el('p', 'bg-text', box).textContent = g.text;
  var a = el('a', 'bg-btn', box);
  a.href = g.link;
  if (external(g.link)) { a.target = '_blank'; a.rel = 'noopener'; }
  a.textContent = T(g.button || sec.button || T('Spielen'));
  return c;
}
function ad(x) {
  var a = el('a', 'bg-ad' + (x.image ? '' : ' bg-ad-text'));
  a.href = x.link;
  if (external(x.link)) { a.target = '_blank'; a.rel = 'noopener sponsored'; }
  if (x.video) {                                   // moving ad: loaded and played only while it is on screen (moving())
    var v = el('video', '', a);
    v.muted = v.loop = v.playsInline = true; v.preload = 'none';
    v.poster = abs('images/small/' + x.image.split('/').pop().replace(/\.[^.]+$/, '') + '.webp');
    v.setAttribute('aria-label', T('Werbung'));
    v.bgSrc = abs(x.video);
  }
  else if (x.image) { var i = el('img', '', a); picture(i, x.image); i.alt = T('Werbung'); i.loading = 'lazy'; i.decoding = 'async'; }
  else {
    var p = el('span', '', a);   // one flex child, so the br makes a second column
    el('span', '', p).textContent = T(x.text || T('Hier könnte Ihre Werbung stehen'));
    if (/^mailto:/.test(x.link)) { el('br', '', p); el('strong', '', p).textContent = x.link.slice(7); }   // show the address, like the old Nicepage box
  }
  return a;
}

// Put the cards where they belong: Featured row, columns (each card into the one that is shortest), or the store
function layout(w) {
  var width = w.wrap.clientWidth;
  if (!width) return;                              // hidden (other slide/tab): done when it is shown
  if (w.rails) w.wrap.classList.toggle('bg-rails', width - 2 * (RAIL + RAIL_GAP) >= 3 * MIN_COL);
  var gw = w.grid.clientWidth, fit = function (min) { return Math.floor((gw + COL_GAP) / (min + COL_GAP)); };
  // 2-3 columns from MIN_COL; a 4th and more only while the cards stay COL wide
  var n = window.innerWidth < 576 ? 2 : Math.max(2, Math.min(MAX_COLS, Math.max(Math.min(3, fit(MIN_COL)), fit(COL))));
  if (w.n === n && w.gw === gw) return;
  w.n = n; w.gw = gw;
  var list = w.cards.filter(function (c) {
    return !(w.offline && c.classList.contains('bg-off')) && (!w.cat || c.bgCats.indexOf(w.cat) >= 0);
  });
  // Featured row: one card per column (at least 3, at most half the section); not while filtered or offline
  var picks = [], daily = w.daily.length;
  if (!w.cat && !w.offline) {
    var count = daily ? Math.max(3, Math.min(n, Math.floor(w.cards.length / 2))) : 0;
    picks = w.tops.concat(w.daily).slice(0, Math.max(count, w.tops.length));
    w.row.style.gridTemplateColumns = 'repeat(' + (daily ? Math.max(3, count) : Math.max(3, n)) + ', minmax(0, 1fr))';
  }
  var rest = list.filter(function (c) { return picks.indexOf(c) < 0; });
  var page = w.offline ? rest : rest.slice(0, w.shown);
  w.featured.hidden = !picks.length;
  picks.forEach(function (c) { w.row.appendChild(c); });
  if (w.cats) w.cats.hidden = !!w.offline;
  var cols = [], tall = [];
  w.grid.textContent = '';
  for (var i = 0; i < n; i++) { cols.push(el('div', 'bg-col', w.grid)); tall.push(0); }
  // new games stay in the left 1-2 columns; the others go anywhere, so they fill the right first and then below the new ones
  var isFresh = function (c) { return isNew(c.bgGame); };
  var left = Math.min(page.filter(isFresh).length, n >= 4 ? 2 : 1), gap = window.innerWidth < 576 ? 10 : GAP;
  // heights read once while all are in one column: reading them card by card gets slow with hundreds of games
  // "fill": older games behind "show more", pulled up while the columns are more than a card apart (many NEU games)
  var fill = rest.slice(page.length).filter(function (c) { return !isFresh(c); }), both = page.concat(fill);
  both.forEach(function (c) { cols[0].appendChild(c); });
  var heights = both.map(function (c) { return (c.bgH = c.offsetHeight); }), shown = 0;
  both.forEach(function (c, k) {
    if (k >= page.length && Math.max.apply(null, tall) - Math.min.apply(null, tall) < FILL_GAP) return;
    shown++;
    var best = 0, most = isFresh(c) ? left : n;
    for (var j = 1; j < most; j++) if (tall[j] < tall[best]) best = j;
    cols[best].appendChild(c);
    c.classList.toggle('bg-deep', tall[best] > DEEP);
    tall[best] += heights[k] + gap;
  });
  var on = page.concat(fill.slice(0, shown - page.length));
  w.cards.forEach(function (c) { if (picks.indexOf(c) < 0 && on.indexOf(c) < 0) w.store.appendChild(c); });
  w.extra = shown - page.length;
  w.more.hidden = shown >= rest.length;
  w.more.textContent = T('Mehr anzeigen ({n})').replace('{n}', rest.length - shown);
}

// ---- order + automatic tags from the click counts
function key(link) { return /short\.gy\//i.test(link) ? link.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop().toLowerCase() : ''; }
function clicks(pop, period, g) { return (pop && pop[period] && pop[period][key(g.link)]) || 0; }
// by the day the game first appeared (images/small/added.json): first week 2 ("neu-top", before the others), second week 1, then old
function newRank(g) { var days = (Date.now() - Date.parse(ADDED[g.link])) / 864e5; return days < 7 ? 2 : days < 14 ? 1 : 0; }
function isNew(g) { return newRank(g) > 0; }
function isTop(g) { return /^top$/i.test(g.tag); }   // seasonal games: above everything in their section, no label
// NEU games first, the newest on top; then most clicks in 30 days; same count keeps the order of games.json
function ordered(games, pop) {
  return games.map(function (g, i) { return { g: g, i: i }; }).sort(function (a, b) {
    return (newRank(b.g) - newRank(a.g)) || (isNew(a.g) && Date.parse(ADDED[b.g.link]) - Date.parse(ADDED[a.g.link])) || (clicks(pop, 'month', b.g) - clicks(pop, 'month', a.g)) || (a.i - b.i);
  }).map(function (x) { return x.g; });
}
// HOT = 2 most clicked games of the week, FAVORIT = next 2 of the month; only games this layout shows (phones: no PC-only games)
function awards(secs, pop, phone) {
  var pool = [], out = {};
  secs.forEach(function (s) { if (s.awards !== false) s.games.forEach(function (g) { if (!phone || g.phone !== false) pool.push(g); }); });
  function top(period, n) {
    return pool.filter(function (g) { return !out[g.link] && clicks(pop, period, g) > 0; })
      .sort(function (a, b) { return clicks(pop, period, b) - clicks(pop, period, a); }).slice(0, n);
  }
  top('week', 2).forEach(function (g) { out[g.link] = 'Hot'; });
  top('month', 2).forEach(function (g) { out[g.link] = 'Favorit'; });
  return out;
}
function tagsOf(g, won) {
  var t = [];
  if (isNew(g)) t.push('Neu');
  if (g.tag && !/^(hot|favorit|neu|neu-top|top)$/i.test(g.tag)) t.push(g.tag);
  if (won[g.link]) t.push(won[g.link]);
  return t;
}

// Featured: up to MAX_COLS of the section's less clicked games (lower half of the last 30 days; no NEU/HOT/FAVORIT),
// moving on by 3 every day (the same for everyone)
function featured(sec, games, pop, won) {
  var pool = games.filter(function (g) { return !isNew(g) && !isTop(g) && !won[g.link]; });
  if (pool.length < 6) return [];                   // too few to turn: no Featured row
  if (pop && pop.month) {
    var low = pool.slice().sort(function (a, b) { return clicks(pop, 'month', a) - clicks(pop, 'month', b); })
      .slice(0, Math.max(MAX_COLS, Math.ceil(pool.length / 2)));
    pool = sec.games.filter(function (g) { return low.indexOf(g) >= 0; });   // games.json order, so the daily turn is steady
  }
  var d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), out = [];
  for (var k = 0; k < Math.min(MAX_COLS, pool.length); k++) out.push(pool[(day * 3 + k) % pool.length]);
  return out;
}

function build(host, sec, opts) {
  var wrap = el('div', 'bg-wrap'), w = { wrap: wrap, rails: opts.rails, n: 0, gw: 0, cat: '', shown: PAGE };
  var left = el('div', 'bg-rail', wrap), main = el('div', 'bg-main', wrap);
  var right = el('div', 'bg-rail', wrap);
  if (opts.rails) {
    (sec.adsLeft || []).forEach(function (x) { left.appendChild(ad(x)); });
    (sec.adsRight || []).forEach(function (x) { right.appendChild(ad(x)); });
  }
  var games = ordered(sec.games, opts.pop).filter(function (g) { return !opts.phone || g.phone !== false; });
  // Featured row on top of this slide/tab's games (sections with "awards": false, like the apps, have no daily picks)
  var daily = sec.awards === false ? [] : featured(sec, games, opts.pop, opts.won);
  var cards = games.map(function (g, i) {
    var tags = tagsOf(g, opts.won), same = JSON.stringify([g, tags, SIZES[g.image], sec.button, isNew(g)]), old = opts.reuse && opts.reuse[same];
    if (old) { old.bgGame = g; return old; }        // unchanged since the saved copy: keep the card with its picture and heart
    var c = card(g, sec, opts.first && (i < MAX_COLS || daily.indexOf(g) >= 0), tags, opts.phone);
    c.bgSame = same;
    c.bgCats = window.blobiCats.of(g.name, g.text, sec.title, g.link.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop().toLowerCase());
    var p = c.querySelector('p.bg-text'); if (p) p.title = p.textContent;   // cut to 2 lines in the Featured row
    return c;
  });
  w.cards = cards;
  w.tops = cards.filter(function (c) { return isTop(c.bgGame); });     // "tag":"top": first places of the row
  w.daily = daily.map(function (g) { return cards[games.indexOf(g)]; });
  // category bar: only categories that pick out part of this section
  var found = CATS.filter(function (cat) {
    var k = cards.filter(function (c) { return c.bgCats.indexOf(cat.id) >= 0; }).length;
    return k && k < cards.length;
  });
  if (found.length) {
    w.cats = el('div', 'bg-cats', main);
    w.cats.setAttribute('role', 'group');
    w.cats.setAttribute('aria-label', T('Kategorien'));
    [{ id: '', label: 'Alle' }].concat(found).forEach(function (cat) {
      var b = el('button', '', w.cats);
      b.type = 'button'; b.bgCat = cat.id;
      b.textContent = T(cat.label);
      b.setAttribute('aria-pressed', cat.id ? 'false' : 'true');
      b.onclick = function () {
        w.cat = cat.id; w.shown = PAGE;
        slice(w.cats.children).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        redraw(w);
      };
    });
  }
  w.featured = el('div', 'bg-featured', main);
  el('div', 'bg-flabel', w.featured).textContent = T('Featured');
  w.row = el('div', 'bg-frow', w.featured);
  w.featured.hidden = true;                        // filled by layout()
  w.grid = el('div', 'bg-grid', main);
  var col = el('div', 'bg-col', w.grid);           // in the page right away (search + tour read them); sorted out once visible
  cards.forEach(function (c) { col.appendChild(c); });
  w.more = el('button', 'bg-more', main);
  w.more.type = 'button';
  w.more.hidden = true;
  w.more.onclick = function () { w.shown += PAGE + (w.extra || 0); redraw(w); };
  w.store = el('div', 'bg-store', main);
  host.appendChild(wrap);
  return w;
}
function redraw(w) {
  var y = window.pageYOffset;
  w.n = 0;
  relayoutAll();
  window.scrollTo({ top: y, behavior: 'instant' });   // the browser must not follow the moved button down
}
function unlock(e, stop) {                          // fixed heights from the old layout -> grow with the cards
  for (; e && e !== stop; e = e.parentElement) { e.style.minHeight = '0'; e.style.height = 'auto'; }
}

var allWraps = [], relayoutAll = function () {};   // for the app part at the end
var idle = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 1500 }); } : function (f) { setTimeout(f, 200); };
// the pictures of all slides and tabs are fetched and unpacked ahead (after the page is there), a few at a time, so switching does not have to do it
function preload() {
  if ((navigator.connection || {}).saveData) return;
  var pics = [];
  allWraps.forEach(function (w) { pics = pics.concat(slice(w.wrap.querySelectorAll('.bg-rail img, .bg-featured img, .bg-grid img'))); });
  pics = pics.filter(function (i) { return i.loading === 'lazy'; });
  (function some() {
    var now = pics.splice(0, 6);
    if (!now.length) return;
    Promise.all(now.map(function (i) {
      i.loading = 'eager';
      return Promise.race([i.decode ? i.decode().catch(function () {}) : 0, new Promise(function (ok) { setTimeout(ok, 3000); })]);
    })).then(function () { idle(some); });
  })();
}
// moving ads (videos): only the ones on screen play, and they hold still while the page scrolls or slides (weak computers cannot do both smoothly)
var still = 0, onScreen = [], movies = window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches && new IntersectionObserver(function (list) {
  list.forEach(function (e) {
    onScreen = onScreen.filter(function (v) { return v !== e.target; });
    if (e.isIntersecting) onScreen.push(e.target); else e.target.pause();
  });
  if (!still) play();
});
function play() {
  still = 0;
  onScreen.forEach(function (v) {
    if (!v.src) v.src = v.bgSrc;
    var p = v.play(); if (p) p.catch(function () {});
  });
}
function hold(e) {
  if (e.type === 'transitionstart' && !(e.target.classList && e.target.classList.contains('u-carousel-item'))) return;
  if (!still) onScreen.forEach(function (v) { v.pause(); });
  clearTimeout(still);
  still = setTimeout(play, e.type === 'scroll' ? 250 : 800);
}
if (movies) { window.addEventListener('scroll', hold, { passive: true }); document.addEventListener('transitionstart', hold, true); }
function moving() { if (movies) allWraps.forEach(function (w) { slice(w.wrap.querySelectorAll('video')).forEach(function (v) { movies.observe(v); }); }); }
// the other pages of the site (header + footer links), with their styles and pictures, so they open at once
function ahead() {
  if ((navigator.connection || {}).saveData || !window.fetch || window.self !== window.top) return;
  var seen = {}, got = {}, pages = [];
  slice(document.querySelectorAll('header a[href], footer a[href], a.bl-ahead[href]')).forEach(function (a) {
    var u = new URL(a.getAttribute('href'), location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname || /^\/(index\.html|home\.html)?$/i.test(u.pathname) || seen[u.pathname]) return;
    seen[u.pathname] = 1; pages.push(u.origin + u.pathname);
  });
  function once(src, base) { try { src = new URL(src, base).href; } catch (e) { return ''; } if (got[src] || !/^http/.test(src)) return ''; got[src] = 1; return src; }
  function pic(src, base) { src = once(src, base); if (src) { var i = new Image(); i.fetchPriority = 'low'; i.src = src; } }
  function urls(css, base) { (css.match(/url\((?!["']?data:)[^)]+\.(?:png|jpe?g|webp|gif|svg)[^)]*\)/gi) || []).forEach(function (m) { pic(m.slice(4, -1).replace(/["']/g, ''), base); }); }
  pages.slice(0, 6).reduce(function (p, page) {
    return p.then(function () { return fetch(page, { priority: 'low' }); }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      slice(doc.querySelectorAll('img[src]')).forEach(function (i) { pic(i.getAttribute('src'), page); });
      slice(doc.querySelectorAll('[style*="url("]')).forEach(function (e) { urls(e.getAttribute('style'), page); });
      return Promise.all(slice(doc.querySelectorAll('link[rel="stylesheet"]')).map(function (l) {
        var href = once(l.getAttribute('href'), page);
        // only this page's own small styles are searched for pictures; nicepage.css is here already
        return href && new URL(href).origin === location.origin && !/nicepage/.test(href) && fetch(href, { priority: 'low' }).then(function (r) { return r.text(); }).then(function (css) { urls(css, href); });
      }));
    }).catch(function () {});
  }, Promise.resolve());
}
function render(data, pop) {
  var secs = data.sections, all = allWraps, wonPc = awards(secs, pop, false), wonPhone = awards(secs, pop, true);
  var later = { pc: [], phone: [] }, ro = null;   // slides/tabs waiting for their cards
  var slots = [];                                 // every slide/tab, for a newer games list (swap)
  var carousel = slice(document.querySelectorAll('.u-carousel')).filter(hasGames)[0];
  if (carousel) slice(carousel.querySelectorAll('.u-carousel-item')).forEach(function (item, i) {
    if (!secs[i]) return;
    item.classList.add('bg-slide');
    var sheet = item.querySelector('.u-sheet') || item;
    slice(sheet.children).forEach(function (c) {
      if (c.tagName !== 'H1' && !(c.matches('a[href^="#"]'))) c.remove();
    });
    sheet.style.minHeight = '0';
    item.setAttribute('data-interval', SLIDE_MS);   // Nicepage slides on by itself; its own 5 s was too quick
    item.classList.remove('u-hidden-lg');           // also show the PC layout on small laptops (995-1199px)
    slice(item.querySelectorAll('h1.u-hidden-lg')).forEach(function (h) { h.classList.remove('u-hidden-lg'); h.classList.add('bg-title'); });   // the Apps title was hidden there: no title, and the arrows (placed beside it) jumped off the top
    later.pc.push({ i: i, host: sheet, box: item, sec: secs[i], opts: { rails: true, first: i === 0, pop: pop, won: wonPc } });
  });
  var tabs = slice(document.querySelectorAll('.u-tabs')).filter(hasGames)[0];
  if (tabs) {
    var section = tabs.closest('section');
    if (section) section.classList.remove('u-hidden-sm', 'u-hidden-md');   // phone layout also on tablets (576-994px)
    tabs.style.marginTop = '20px';                  // was up to 100px of empty space above the tabs
    slice(tabs.querySelectorAll('.u-tab-pane')).forEach(function (pane, i) {
      if (!secs[i]) return;
      var host = pane.querySelector('.u-container-layout') || pane;
      host.textContent = '';
      unlock(host, section);
      later.phone.push({ i: i, host: host, box: pane, sec: secs[i], opts: { phone: true, first: i === 0, pop: pop, won: wonPhone } });
    });
  }
  slots = later.pc.concat(later.phone);
  function make(x) {
    var w = x.w = build(x.host, x.sec, x.opts);
    w.box = x.box; w.inner = x.host;
    return w;
  }
  function buildLayout(key, first) {
    later[key].splice(0, first ? 1 : 9).forEach(function (x) {
      var w = make(x);
      all.push(w);
      if (ro) ro.observe(w.wrap);
      if (IN_APP) return;
      // "get the app" line under the cards of every slide/tab (both sites, not inside the app itself)
      var p = el('p', 'bg-app'), a = el('a', '', p);
      a.href = abs('app.html');
      a.textContent = T('📲 Blobigames als App holen – auch offline spielen');
      w.wrap.parentNode.insertBefore(p, w.wrap.nextSibling);
    });
  }
  // build whatever this screen shows now (first: only the open slide/tab); true if something was new
  function buildShown(first) {
    var shown = {
      pc: !!(carousel && (carousel.querySelector('.u-carousel-item.u-active') || carousel).getClientRects().length),
      phone: !!(tabs && tabs.getClientRects().length)
    };
    if (!shown.pc && !shown.phone && !all.length) shown.pc = shown.phone = true;
    var keys = ['pc', 'phone'].filter(function (k) { return shown[k] && later[k].length; });
    keys.forEach(function (k) { buildLayout(k, first); });
    return keys.length > 0;
  }
  // the old tablet view was a copy of the site in an iframe; the grid covers tablets now
  slice(document.querySelectorAll('section iframe')).forEach(function (f) {
    if (/^https?:\/\/blobigames\.(nicepage|github)\.io\/?$/i.test(f.src)) f.closest('section').remove();   // only the whole-site copy, not e.g. the poll on Kontakt
  });
  var arrows = carousel ? slice(carousel.querySelectorAll('.u-carousel-control')) : [];
  arrows.forEach(function (a) { a.classList.remove('u-hidden-lg'); });
  // arrows: in a gap under the first ad of each side, or beside the title when there is no room for ads
  var placeArrows = function () {
    var item = carousel && carousel.querySelector('.u-carousel-item.u-active'), wrap = item && item.querySelector('.bg-wrap');
    if (!wrap || !wrap.clientWidth || !arrows.length) return;
    var top = carousel.getBoundingClientRect().top, h = arrows[0].offsetHeight || 65;
    var rails = slice(wrap.querySelectorAll('.bg-rail'));
    slice(carousel.querySelectorAll('.bg-rail > :first-child')).forEach(function (x) { x.style.marginBottom = wrap.classList.contains('bg-rails') ? (h + GAP) + 'px' : ''; });
    arrows.forEach(function (a, i) {
      var r, y;
      if (wrap.classList.contains('bg-rails') && rails[i].firstChild) {
        r = rails[i].getBoundingClientRect();
        y = rails[i].firstChild.getBoundingClientRect().bottom + GAP;
      } else {
        var t = item.querySelector('h1'), wr = wrap.getBoundingClientRect(), tr = t ? t.getBoundingClientRect() : wr;
        r = { left: i ? wr.right - h : wr.left, width: h };
        y = tr.top + (tr.height - h) / 2;
      }
      a.style.top = (y - top) + 'px';
      a.style.left = (r.left + (r.width - a.offsetWidth) / 2 - carousel.getBoundingClientRect().left) + 'px';
      a.style.right = 'auto';
    });
  };
  if (carousel) {
    // the parked slides cannot be reached with Tab or by a screen reader; done after a slide has ended, not while it moves
    var settle = function () {
      if (carousel.querySelector('.u-carousel-item-next, .u-carousel-item-prev')) return;
      slice(carousel.querySelectorAll('.u-carousel-item')).forEach(function (item) {
        var wait = !item.classList.contains('u-active');
        if (item.inert !== wait) item.inert = wait;
      });
      placeArrows();
    };
    var soon = 0, watch = new MutationObserver(function () { clearTimeout(soon); soon = setTimeout(settle, 60); });
    slice(carousel.querySelectorAll('.u-carousel-item')).forEach(function (item) { watch.observe(item, { attributes: true, attributeFilter: ['class'] }); });
    settle();
    // as if the mouse went over it and left: restarts a timer that is already running with the new time
    ['mouseover', 'mouseout'].forEach(function (e) { carousel.dispatchEvent(new MouseEvent(e, { bubbles: true })); });
  }
  // every slide (PC) / tab (phone) as tall as the tallest one, so the page and its scroll bar don't jump when switching
  var groups = function () {
    return [true, false].map(function (pc) { return all.filter(function (w) { return !!(w.box && w.box.classList.contains('u-carousel-item')) === pc; }); });
  };
  var even = function (ws) {
    var vis = ws.filter(function (w) { return w.wrap.clientWidth; })[0];
    if (!vis) return;                               // this layout is not shown at this width
    var width = vis.box.clientWidth, shown = getComputedStyle(vis.box).display, max = 0;   // tabs are flex: margins don't collapse
    ws.forEach(function (w) {
      var st = w.box.style, hidden = !w.wrap.clientWidth, old = st.cssText;
      if (hidden) { st.display = shown; st.position = 'absolute'; st.visibility = 'hidden'; st.top = '0'; st.left = '0'; st.width = width + 'px'; }
      w.inner.style.minHeight = '0';
      layout(w);                                    // hidden ones get their columns now (picture heights are fixed by CSS)
      if (w.wrap.clientWidth) w.wrap.bgSize = w.wrap.clientWidth + 'x' + w.wrap.clientHeight;
      max = Math.max(max, w.inner.offsetHeight);
      if (hidden) st.cssText = old;
    });
    var own = document.documentElement.classList.contains('bg-offline');   // app offline: the slides differ a lot (Apps: nothing playable), no tall empty area
    ws.forEach(function (w) { w.inner.style.minHeight = own ? '0' : max + 'px'; });
  };
  var relayout = relayoutAll = function () { all.forEach(layout); groups().forEach(even); placeArrows(); };
  buildShown(true);
  relayout();
  var ready = function () { window.dispatchEvent(new Event('blobicards')); };   // tells the hearts + search
  // the other slides/tabs a moment later, once the first one is on the screen (at once if someone reaches for them)
  var built = false, allBuilt, restDone = new Promise(function (ok) { allBuilt = ok; });
  var rest = function (e) {                       // one per pause, so that no pause gets long
    if (buildShown(!(e && e.type))) { built = true; relayout(); return idle(rest); }
    [carousel, tabs].forEach(function (e) { if (e) e.removeEventListener('pointerdown', rest, true); });
    if (built) ready();
    built = false;
    allBuilt();
  };
  [carousel, tabs].forEach(function (e) { if (e) e.addEventListener('pointerdown', rest, true); });
  window.blobiGridAll = restDone;                 // the snow waits for it
  requestAnimationFrame(function () { idle(rest); });
  setTimeout(rest, 2000);                         // a hidden window gets no frames
  // only for a real change of size: a slide or tab that just shows again must not lay out everything mid-animation
  var resized = function (list) {
    var changed = false;
    list.forEach(function (e) {
      var t = e.target, size = t.clientWidth + 'x' + t.clientHeight;
      if (t.clientWidth && t.bgSize !== size) { t.bgSize = size; changed = true; }
    });
    if (changed) relayout();
  };
  if (window.ResizeObserver) { ro = new ResizeObserver(resized); all.forEach(function (w) { ro.observe(w.wrap); }); }
  else window.addEventListener('resize', relayout);
  // a turned tablet or a resized window can switch between slides and tabs: build those now, and tell the hearts + search
  window.addEventListener('resize', function () {
    if (!buildShown()) return;
    relayout();
    ready();
    preload();
    moving();
  });
  var extras = function () { restDone.then(function () { setTimeout(function () { idle(function () { preload(); moving(); idle(ahead); }); }, 300); }); };
  if (document.readyState === 'complete') extras(); else window.addEventListener('load', extras);
  // text got its real font: only if that made a card taller or smaller
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    if (!all.some(function (w) { return slice(w.grid.querySelectorAll('.bg-card')).some(function (c) { return c.bgH && c.bgH !== c.offsetHeight; }); })) return;
    all.forEach(function (w) { w.n = 0; }); relayout();
  });

  // A newer games list than the saved copy: exchange what changed. Cards that stay glide to their new place, new ones fade in.
  swap = function (data, pop) {
    var was = new Map(), wonPc = awards(data.sections, pop, false), wonPhone = awards(data.sections, pop, true), y = window.pageYOffset;
    var near = function (r) { return r.width && r.bottom > -300 && r.top < innerHeight + 300 && r.right > 0 && r.left < innerWidth; };
    all.forEach(function (w) { w.cards.forEach(function (c) { was.set(c, c.getBoundingClientRect()); }); });
    slots.forEach(function (x) {
      if (!data.sections[x.i]) return;
      x.sec = data.sections[x.i]; x.opts.pop = pop; x.opts.won = x.opts.phone ? wonPhone : wonPc;
      var old = x.w;
      if (!old) return;                             // not built yet: comes with the new list
      x.opts.reuse = {};
      old.cards.forEach(function (c) { x.opts.reuse[c.bgSame] = c; });
      var w = make(x);
      x.opts.reuse = null;
      old.wrap.parentNode.replaceChild(w.wrap, old.wrap);
      all[all.indexOf(old)] = w;
      if (ro) { ro.unobserve(old.wrap); ro.observe(w.wrap); }
      w.shown = old.shown; w.offline = old.offline;
      if (old.cat && w.cats) slice(w.cats.children).forEach(function (b) { if (b.bgCat === old.cat) { w.cat = old.cat; b.setAttribute('aria-pressed', 'true'); w.cats.firstChild.setAttribute('aria-pressed', 'false'); } });
    });
    relayout();
    window.scrollTo({ top: y, behavior: 'instant' });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && document.body.animate) all.forEach(function (w) {
      w.cards.forEach(function (c) {
        var a = was.get(c), b = c.getBoundingClientRect(), time = { duration: 350, easing: 'ease' };
        if (!near(b)) return;
        if (!a) c.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], time);
        else if (a.width && (a.left !== b.left || a.top !== b.top)) c.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], time);
      });
    });
    ready();
    if (document.readyState === 'complete') { preload(); moving(); }
  };
}
var swap = function () {};

// the loader in the page head may have started these already (blocked github.io: fetch again from this script's host)
var SIZES = {}, ADDED = {};
var addedReq = fetch(HOME + 'images/small/added.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })
  .catch(function () { return {}; });
var sizesReq = (window.blobiSizesReq || Promise.reject()).catch(function () {
  return fetch(HOME + 'images/small/sizes.json').then(function (r) { return r.json(); });
}).catch(function () { return {}; });
var dataReq = (window.blobiGamesReq || Promise.reject()).catch(function () {
  return fetch(HOME + 'games.json', { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error('games.json ' + r.status);
    return r.json();
  });
});
// click counts are optional: without them (no key yet, blocked, slow) the order of games.json is used
var popReq = Promise.race([
  window.blobiPopularReq || fetch(POPULAR).then(function (r) { return r.json(); }).catch(function () { return null; }),
  new Promise(function (ok) { setTimeout(ok, 800, null); })   // the Worker answers from its cache in ~0.2 s
]);
// Seen before: the cards of the last visit are there at once, and a newer list is exchanged in place when it has arrived.
// Only new, changed or removed games do that; new click counts wait for the next visit, so the cards don't move about every time.
var saved = window.blobiSaved('games'), fresh = Promise.all([dataReq, popReq, sizesReq, addedReq]);
if (saved && !(saved[0] && saved[0].sections)) saved = null;
function show(r) { SIZES = r[2] || {}; ADDED = r[3] || {}; }
var done = Promise.all([saved || fresh, window.blobiParsed]).then(function (r) { show(r[0]); render(r[0][0], r[0][1]); })
  .catch(function (e) { if (window.console) console.warn('blobi-grid: keeping the old cards', e); })
  .then(function () { document.documentElement.classList.remove('bg-loading'); });
Promise.all([fresh, done, window.blobiLangFresh]).then(function (x) {
  var r = x[0], what = function (v) { return JSON.stringify([v[0], v[2], v[3]]); };
  if (saved && !r[1]) r[1] = saved[1];              // click counts did not arrive: keep the last ones
  window.blobiSaved('games', r);
  if (saved && what(saved) !== what(r)) { show(r); swap(r[0], r[1]); }
}).catch(function () {});
// the loader in the page head may already have promised blobiGridReady to the search and the tour
if (window.blobiGridDone) done.then(window.blobiGridDone); else window.blobiGridReady = done;

// App (PWA, sw.js), only on the site that hosts these scripts (github.io), not on Nicepage.
// Games with "offline" in games.json are saved in the installed app and then open as play/... (also without internet);
// while offline, games that are not saved are greyed out.
var GAME_HOST = 'https://robotik0.github.io/';
if (location.origin === new URL(HOME).origin && 'serviceWorker' in navigator && window.caches) {
  [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'images/app-icon-192.png']].forEach(function (x) {
    var l = el('link', '', document.head); l.rel = x[0]; l.href = HOME + x[1];
  });
  navigator.serviceWorker.register(HOME + 'sw.js').catch(function () {});
  // first visit: sw.js was not there yet, so keep this page and its files now; the next visit then needs no network to show
  window.addEventListener('load', function () { setTimeout(function () { idle(function () {
    if ((navigator.connection || {}).saveData) return;
    var files = performance.getEntriesByType('resource').map(function (r) { return r.name; }).concat(location.origin + location.pathname)
      .filter(function (u) { return u.indexOf(location.origin + '/') === 0 && !/\.(json|mp4)$|\/sw\.js/.test(u); });
    caches.open('site').then(function (c) { files.forEach(function (u) { c.match(u).then(function (m) { return m || c.add(u); }).catch(function () {}); }); }).catch(function () {});
  }); }, 1500); });
  var inApp = IN_APP;
  // Windows tray app (site-preload.js): other sites' games with "download" in games.json can be saved there by playing them once
  var APP = window.blobiApp;
  // offline: the grid shows only the playable games under a count; the others fold into a list of small pictures + names.
  var compact = function () {
    var offline = !navigator.onLine, changed = false;
    document.documentElement.classList.toggle('bg-offline', offline);
    allWraps.forEach(function (w) {
      var main = w.grid.parentNode, off = offline ? w.cards.filter(function (c) { return c.classList.contains('bg-off'); }) : [];
      var sig = offline + '/' + off.length, playable = w.cards.length - off.length;
      if (sig === w.sig) return;
      w.sig = sig; w.n = 0; w.offline = offline; changed = true;
      if (w.offHead) w.offHead.remove();
      if (w.offList) w.offList.remove();
      w.offHead = w.offList = null;
      if (!offline) return;
      w.offHead = el('div', playable ? 'bg-offhead' : 'bg-offempty');
      main.insertBefore(w.offHead, w.grid);
      if (!playable) w.offHead.textContent = T('Ohne Internet ist hier nichts spielbar.');
      else { el('span', '', w.offHead).textContent = T('Ohne Internet spielbar'); el('span', 'bg-offn', w.offHead).textContent = playable; }
      if (!off.length) return;
      w.offList = el('details', 'bg-offlist', main);
      w.offList.open = !playable;
      var sum = el('summary', '', w.offList), chips = el('div', 'bg-offchips', w.offList);
      el('span', '', sum).textContent = T('Brauchen Internet');
      el('span', 'bg-offn', sum).textContent = off.length;
      off.forEach(function (c) {
        var s = el('span', 'bg-offname', chips), pic = c.querySelector('.bg-pic img'), i = el('img', '', s);
        i.alt = ''; i.loading = 'lazy'; i.onerror = function () { i.remove(); };   // picture not saved: name only
        i.src = pic.currentSrc || pic.src;
        s.appendChild(document.createTextNode(c.bgGame.name));
      });
    });
    if (changed) relayoutAll();
  };
  var mark = function () {
    var appSaved = APP ? APP.saved() : [];
    var cards = slice(document.querySelectorAll('.bg-card'));
    Promise.all(cards.map(function (c) {
      var g = c.bgGame, off = g && g.offline && g.offline.indexOf(GAME_HOST) === 0 && g.offline;
      if (!g) return;
      return (off ? caches.match(off) : Promise.resolve()).then(function (saved) {
        var local = saved && (inApp || !navigator.onLine), link = local ? HOME + 'play/' + off.slice(GAME_HOST.length) : g.link;
        var blank = !local && external(g.link);
        slice(c.querySelectorAll('img[data-href], a.bg-btn')).forEach(function (a) {
          var isA = a.tagName === 'A';
          a.setAttribute(isA ? 'href' : 'data-href', link);
          if (blank) a.setAttribute(isA ? 'target' : 'data-target', '_blank'); else a.removeAttribute(isA ? 'target' : 'data-target');
        });
        var k = key(g.link), inAppStore = appSaved.indexOf(k) >= 0;
        c.classList.toggle('bg-off', !navigator.onLine && !saved && !inAppStore);
        if (!APP || !g.download || !k) return;
        var b = c.querySelector('.bg-dl') || el('button', 'bg-dl', c.querySelector('.bg-box'));
        b.type = 'button';
        b.textContent = inAppStore ? T('✓ Offline gespeichert') : T('⬇ Für offline speichern');
        b.disabled = inAppStore || !navigator.onLine;
        b.onclick = function () { APP.save(k, g.name); location.href = g.link; };   // the app saves what the game loads while it is played
      });
    })).then(compact);
  };
  // in the app on Wi-Fi: download new/changed games one by one (~150 MB the first time) and all game pictures
  // shortcut: a game removed from games.json stays saved; clear the 'games' cache (new name) if that ever matters
  var save = function (data) {
    var conn = navigator.connection;
    if (!inApp || !navigator.onLine || (conn && (conn.saveData || conn.type === 'cellular'))) return;
    var games = [];
    data.sections.forEach(function (s) { s.games.forEach(function (g) {
      if (g.offline && g.offline.indexOf(GAME_HOST) === 0) games.push(g.offline);
      var pic = abs('images/small/' + g.image.split('/').pop().replace(/\.[^.]+$/, '') + '.webp');
      caches.open('site').then(function (c) { return c.match(pic).then(function (m) { return m || c.add(pic); }); }).catch(function () {});
    }); });
    caches.open('games').then(function (c) {
      return games.reduce(function (p, src) {
        return p.then(function () {
          return Promise.all([c.match(src), fetch(src, { method: 'HEAD', cache: 'no-store' })]).then(function (r) {
            if (r[0] && r[1].ok && r[0].headers.get('Last-Modified') === r[1].headers.get('Last-Modified')) return;
            return fetch(src, { cache: 'no-store' }).then(function (res) { if (res.ok) return c.put(src, res).then(mark); });
          }).catch(function () {});
        });
      }, Promise.resolve());
    });
  };
  done.then(function () { mark(); return dataReq; }).then(save).catch(function () {});
  addEventListener('blobicards', mark);
  addEventListener('offline', mark);
  addEventListener('online', function () { mark(); dataReq.then(save).catch(function () {}); });
}
})();

/* ================= SNOW =================
   Falling snow that belongs to the page (it moves with scrolling and with the sliding carousel), and a layer of
   snow on top of the footer: grab it for a snowball, roll it to make it bigger, stack balls into all kinds of figures,
   bump the cursor into a ball to shape it, throw to smash or out of the screen.
   Only December to February (the visitor's date), every year. Off for visitors who asked for less motion. */
(function () {
  'use strict';
  var month = new Date().getMonth();   // 0 = January
  if ((month > 1 && month < 11) || window.blobiSnow || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sky = window.blobiSnow = document.createElement('canvas');   // the falling flakes and the flying crumbs
  if (!sky.getContext) return;
  sky.setAttribute('aria-hidden', 'true');
  sky.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147480000';   // under the language switcher
  var last = 0, time = 0, seen = 0, fall = null;

  // The falling flakes. Runs in a background thread where the browser can, so that a busy page cannot make the snow stutter:
  // it must use nothing from outside this function.
  function snowfall(port) {
    var canvas, ctx, DOT, STARS, CRUMB, flakes = [], crumbs = [], w = 0, h = 0, sharp = 1, last = 0, time = 0, scrolled = 0, swiped = 0, glide = null;
    var share = 1, usual = 1 / 60, judge = 4;   // share: how many of the flakes this computer can take
    // each flake is drawn once here and then only copied; the lilac rim keeps white snow visible on the light pink pages
    function sprite(kind) {
      var c = typeof document === 'undefined' ? new OffscreenCanvas(64, 64) : document.createElement('canvas');
      c.width = c.height = 64;
      var g = c.getContext('2d'), r;
      g.translate(32, 32);
      if (kind === 'dot') {
        r = g.createRadialGradient(0, 0, 0, 0, 0, 30);
        r.addColorStop(0, '#fff'); r.addColorStop(.45, '#fff');
        r.addColorStop(.68, 'rgba(150,140,215,.6)'); r.addColorStop(1, 'rgba(150,140,215,0)');
        g.fillStyle = r;
        g.fillRect(-32, -32, 64, 64);
      } else if (kind === 'crumb') {
        r = g.createRadialGradient(-8, -10, 4, 0, 0, 30);
        r.addColorStop(0, '#fff'); r.addColorStop(.5, '#fff'); r.addColorStop(1, '#d9def8');
        g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fillStyle = r; g.fill();
        g.strokeStyle = 'rgba(150,140,215,.5)'; g.lineWidth = 4; g.stroke();
      } else {
        g.beginPath();
        for (var i = 0; i < 6; i++) {
          g.moveTo(0, 0); g.lineTo(0, -27);
          if (kind === 'fern') { g.moveTo(-8, -24); g.lineTo(0, -16); g.lineTo(8, -24); }
          else { g.moveTo(-5, -26); g.lineTo(5, -26); g.moveTo(0, -13); g.lineTo(11.3, -6.5); }   // a small hexagon inside
          g.rotate(Math.PI / 3);
        }
        g.lineCap = g.lineJoin = 'round';
        g.strokeStyle = 'rgba(150,140,215,.55)'; g.lineWidth = 7; g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.stroke();
      }
      return c;
    }
    function flake() {
      var z = Math.random(), near = z > .9;   // z: how close, so bigger, faster and more solid
      return {
        x: Math.random() * w, y: -30 - Math.random() * h, above: true,   // every flake starts over the screen and falls in, none just appears
        size: near ? 15 + Math.random() * 9 : 5 + z * 8,
        star: near ? STARS[Math.random() * 2 | 0] : null, fall: 22 + z * 48, sway: 6 + Math.random() * 18, phase: Math.random() * 7,
        deep: near ? 1 : .45 + z * .5,   // how much it moves with the page: far flakes less
        turn: (Math.random() - .5) * 1.2, alpha: .65 + z * .35
      };
    }
    function amount() {
      var n = Math.round(Math.min(90, w * h / 12000) * share);   // few enough for a school Chromebook
      while (flakes.length < n) flakes.push(flake());
      flakes.length = n;
    }
    function resize(W, H, dpr) {
      // keep the flakes where they are (phones resize whenever the address bar moves)
      flakes.forEach(function (f) { f.x *= W / (w || W); f.y *= H / (h || H); });
      w = W; h = H; sharp = dpr;
      if (share < 1) dpr = 1;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      amount();
    }
    // how far a slide has moved after the part t of its time: CSS "ease" = cubic-bezier(.25, .1, .25, 1)
    function ease(t) {
      var a = 0, b = 1, m = t;
      for (var i = 0; i < 14; i++) { if (.75 * m * (1 - m) * (1 - m) + .75 * m * m * (1 - m) + m * m * m < t) a = m; else b = m; m = (a + b) / 2; }
      return .3 * m * (1 - m) * (1 - m) + 3 * m * m * (1 - m) + m * m * m;
    }
    function frame(now) {
      if (glide) {   // the carousel slides: the flakes go with it
        if (!glide.start) glide.start = now;
        var part = Math.min(1, (now - glide.start) / glide.ms), at = ease(part) * glide.by;
        swiped += at - glide.at; glide.at = at;
        if (part === 1) glide = null;
      }
      var real = last ? (now - last) / 1000 : 0, dt = Math.max(0, Math.min(real, .05)); last = now; time += dt;
      if (real < .5) usual += (real - usual) * .02;
      if (time > judge && usual > 1 / 38 && share > .3) {   // this computer cannot keep up: fewer flakes, then look again
        share *= .65; judge = time + 4; usual = 1 / 60;
        resize(w, h, sharp);
      }
      var wind = Math.sin(time * .13) * 14 + Math.sin(time * .37) * 8;       // slow gusts
      ctx.clearRect(0, 0, w, h);
      flakes.forEach(function (f) {
        f.y += f.fall * dt - (f.above ? 0 : scrolled * f.deep);
        if (f.y >= -f.size) f.above = false;
        f.x += (wind * f.fall / 45 + Math.sin(time + f.phase) * f.sway) * dt + swiped * f.deep;
        if (!f.above && (f.y > h + f.size || f.y < -f.size)) {   // back in on the other side
          var span = h + f.size * 2;
          f.y = ((f.y + f.size) % span + span) % span - f.size;
          f.x = Math.random() * w;
        }
        var across = w + f.size * 2;
        f.x = ((f.x + f.size) % across + across) % across - f.size;
        ctx.globalAlpha = f.alpha;
        if (!f.star) return ctx.drawImage(DOT, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(time * f.turn + f.phase);
        ctx.drawImage(f.star, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      });
      for (var i = crumbs.length - 1; i >= 0; i--) {   // they fall into the snow and are gone, or melt away on the way
        var c = crumbs[i];
        c.floor -= scrolled; c.y -= scrolled;
        if (c.age === undefined) c.vy += 1000 * dt; else c.age += dt;   // a flake sinks evenly and fades in
        c.vx *= 1 - dt; c.x += c.vx * dt; c.y += c.vy * dt; c.life -= dt;
        if (c.life <= 0 || c.y > c.floor + c.r) { crumbs.splice(i, 1); continue; }
        var d = c.r * 2 * Math.min(1, c.life * 4, c.age === undefined ? 1 : c.age * 3);
        ctx.globalAlpha = 1;
        ctx.drawImage(CRUMB, c.x - d / 2, c.y - d / 2, d, d);
      }
      scrolled = swiped = 0;
      requestAnimationFrame(frame);
    }
    port.onmessage = function (e) {
      var m = e.data, b = m.burst;
      if (m.canvas) {
        canvas = m.canvas; ctx = canvas.getContext('2d');
        DOT = sprite('dot'); STARS = [sprite('fern'), sprite('hexagon')]; CRUMB = sprite('crumb');
        requestAnimationFrame(frame);
      }
      if (m.size) resize(m.size[0], m.size[1], m.size[2]);
      scrolled += m.scrolled || 0;
      if (m.glide) glide = { by: m.glide, ms: m.ms, at: 0, start: 0 };
      if (m.flake && crumbs.length < 90) crumbs.push(m.flake);
      if (b) for (var i = 0; i < b.count && crumbs.length < 90; i++) {
        var a = Math.random() * 6.283, s = b.push * (.25 + Math.random()), from = Math.random() * b.r * .8;
        crumbs.push({
          x: b.x + Math.cos(a) * from, y: b.y + Math.sin(a) * from, floor: b.floor,
          vx: Math.cos(a) * s + b.vx, vy: Math.sin(a) * s * .8 - b.push * .6 + b.vy,
          r: Math.max(1.5, Math.min(13, b.r * (.05 + Math.random() * Math.random() * .24))), life: .5 + Math.random() * .7
        });
      }
    };
  }
  function startSnowfall() {   // gives back a function that sends it messages
    try {
      if (window.Worker && window.OffscreenCanvas && sky.transferControlToOffscreen) {
        var worker = new Worker(URL.createObjectURL(new Blob(['(' + snowfall + ')(self)'], { type: 'text/javascript' })));
        var off = sky.transferControlToOffscreen();
        worker.postMessage({ canvas: off }, [off]);
        return function (m) { worker.postMessage(m); };
      }
    } catch (e) {}
    var here = {};   // older browsers: on the page itself
    snowfall(here);
    here.onmessage({ data: { canvas: sky } });
    return function (m) { here.onmessage({ data: m }); };
  }
  function resize() {
    var W = sky.clientWidth, H = sky.clientHeight;
    if (W && H) fall({ size: [W, H, Math.min(window.devicePixelRatio || 1, 1.25)] });
  }

  /* ---- the snow on the footer ----
     Made to cost nothing while nothing happens (school Chromebooks):
     - every ball is its own small picture that the browser only has to move, never a redraw of the others;
     - the layer is a low strip drawn IN FRONT of the balls (so they sit in it), redrawn only where its height changes;
     - a ball that has come to rest is asleep: it is not calculated again until something it stands on goes away.
     Positions are measured from the footer's top left corner, up is negative. snow[] = height of each 4px column. */
  var COL = 4, OVER = 24, HIGH = 6000, ROOM = 120, MOST = 86;   // OVER: how far the snow hangs down; ROOM: height of the strip; MOST: deepest snow
  var GRAVITY = 1500, SMASH = 950, SEAT = .1;   // SEAT: balls sit this much (of the smaller one) in each other, like packed snow
  var PACK = 3;   // a ball of 3 units of area takes 1 unit out of the (flat, side view) layer, or the layer could not make a big one
  var HARD = .002;   // how far a ball gives way (in radii) for each px the hand rubs along it: packed snow is hard
  var foot, stage, pile, pctx, strip, sharp = 1, wide = 0, snow = [], goal = [], under = [], balls = [], doomed = [], heaps = [], flakes = [];
  var held = null, grab = null, skin = null, light = [];
  var raf = 0, timer = 0, rained = 0, lacking = false, footSeen = false, bare = false;
  var from = 1e9, to = -1e9, outline = false;   // the stretch of the strip (px) that has to be drawn again

  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  function mark(a, b) { if (a < from) from = a; if (b > to) to = b; wake(); }
  function markCols(a, b) { outline = true; mark(a * COL - 12, b * COL + 12); }
  function markFoot(b) { mark(b.x - b.r - 34, b.x + b.r + 34); }

  function shape(W) {
    var n = Math.ceil(W / COL) + 1, old = snow, shift = wide ? (W - wide) / 2 : 0;
    snow = []; goal = []; under = [];
    for (var i = 0; i < n; i++) {
      var x = i * COL;   // a thin layer with a few soft mounds
      goal[i] = 7 + mound(x, .17 * W, 45, 20) + mound(x, .17 * W + 60, 22, 9) +
        mound(x, .68 * W, 110, 8) + mound(x, .93 * W, 40, 16);
      snow[i] = old.length ? old[Math.round(i * (old.length - 1) / (n - 1))] : bare ? 0 : goal[i];
      under[i] = 11 + 4 * Math.sin(x * .021) + 3 * Math.sin(x * .057 + 1) + 2 * Math.sin(x * .11);   // the soft edge hanging over the footer
    }
    wide = W;
    balls.forEach(function (b) { b.x += shift; b.awake = true; });   // the window changed: snowmen stay together
    fit();
  }
  function fit() {
    sharp = Math.min(window.devicePixelRatio || 1, 1.5);
    pile.width = Math.round(wide * sharp); pile.height = Math.round((ROOM + OVER) * sharp);
    pctx.setTransform(sharp, 0, 0, sharp, 0, ROOM * sharp);
    outline = true;
    mark(0, wide);
  }
  function mound(x, at, width, high) { return high * Math.exp(-Math.pow((x - at) / width, 2)); }
  function inside(i) { return Math.max(0, Math.min(snow.length - 1, i)); }
  function col(x) { return inside(Math.round(x / COL)); }
  function ground(b) {   // where the middle of a ball lying here is: it sinks in a little
    return sink(b) - snow[col(b.x)] - lowest(b);
  }
  function sink(b) { return Math.min(2 + b.r * .06, 8, snow[col(b.x)] + 1); }
  function part(p) { return Math.max(0, Math.min(1, p)); }

  function soft(i, spread) { return .5 + .5 * Math.cos(Math.PI * i / (spread + 1)); }   // a rounded hill or hollow
  // snow goes on and comes off most in the middle and fades out to the sides, so it never leaves steps
  function add(x, area, spread) {
    var c = col(x);
    for (var i = -spread; i <= spread; i++) {
      var j = inside(c + i);
      snow[j] = Math.max(snow[j], Math.min(MOST, snow[j] + area / COL * soft(i, spread) / (spread + 1)));
    }
    markCols(c - spread, c + spread);
  }
  function take(x, area, spread) {   // only snow that is really there; gives back how much that was
    var c = col(x), got = 0;
    for (var i = -spread; i <= spread; i++) {
      var j = inside(c + i), d = Math.min(snow[j], area / COL * soft(i, spread) / (spread + 1));
      snow[j] -= d; got += d * COL;
    }
    if (got) {
      markCols(c - spread, c + spread); snowing();
      balls.forEach(function (b) { if (!b.hand && lies(b) && ground(b) - b.y > 4) rouse(b); });   // dug out from under it
    }
    return got;
  }
  function relax() {   // steep edges slump down, a little each frame
    var a = -1, z = 0;
    for (var i = 1; i < snow.length; i++) {
      var d = snow[i] - snow[i - 1], over = Math.abs(d) - 2.4;
      if (over <= .05) continue;
      var m = (d > 0 ? over : -over) * .25;
      snow[i] -= m; snow[i - 1] += m;
      if (a < 0) a = i - 1;
      z = i;
    }
    if (a >= 0) markCols(a, z);
  }
  function snowing() {   // the falling snow slowly fills the holes again
    if (!lacking) { lacking = true; rained = performance.now(); }
    if (!timer && footSeen) timer = setInterval(recover, 200);
  }
  function recover() {   // flakes fall into the holes and each one that lands adds a little: no snow without a flake
    var now = performance.now(), dt = (now - rained) / 1000, full = goal.slice(), holes = [], total = 0, i;
    rained = now;
    balls.forEach(function (b) {   // nothing falls under a ball
      if (b.hand || !lies(b)) return;
      for (var i = col(b.x - b.r); i <= col(b.x + b.r); i++) full[i] = Math.min(full[i], snow[i]);
    });
    if (dt > 5) {   // nobody looked
      for (i = 0; i < snow.length; i++) snow[i] += Math.max(0, Math.min(full[i] - snow[i], dt * .6));
      markCols(0, snow.length);
    }
    flakes = flakes.filter(function (f) {
      if (f.at > now) return true;
      var c = col(f.x);
      for (var i = -8; i <= 8; i++) {
        var j = inside(c + i);
        snow[j] = Math.max(snow[j], Math.min(full[j], snow[j] + 16 / COL * soft(i, 8) / 9));
      }
      markCols(c - 8, c + 8);
    });
    for (i = 0; i < snow.length; i++) if (full[i] - snow[i] > .5) { holes.push(i); total += (full[i] - snow[i]) * COL; }
    if (holes.length && footSeen) for (i = total > 800 ? 2 : 1; i > 0; i--) {
      var a = holes[Math.random() * holes.length | 0], b = holes[Math.random() * holes.length | 0];
      if (full[b] - snow[b] > full[a] - snow[a]) a = b;   // more into the deep ones
      var at = foot.getBoundingClientRect(), high = 130 + Math.random() * 130, speed = 130 + Math.random() * 60, floor = at.top - snow[a];
      flakes.push({ x: a * COL, at: now + high / speed * 1000 });
      if (floor - high < innerHeight) fall({ flake: { x: at.left + a * COL, y: floor - high, floor: floor, vx: 0, vy: speed, r: 2 + Math.random() * 1.5, life: 9, age: 0 } });
    }
    lacking = holes.length > 0 || flakes.length > 0;
    if (!lacking || !footSeen) { clearInterval(timer); timer = 0; }
  }

  /* ---- shapes ----
     form[] = how far the snow reaches in each of 72 directions (1 = the full radius); no form = a perfectly round ball.
     Bumping the cursor into a ball presses it in. When it looks like something, it slowly becomes a neat one. */
  var N = 72, STEP = Math.PI * 2 / N, LEAST = .36;
  function polar(points) {   // the outline given by corner points, as distances from 0,0
    var out = [];
    for (var i = 0; i < N; i++) {
      var c = Math.cos(i * STEP), s = Math.sin(i * STEP), best = 0;
      for (var j = 0; j < points.length; j++) {
        var p = points[j], q = points[(j + 1) % points.length], ex = q[0] - p[0], ey = q[1] - p[1], det = ex * s - ey * c;
        if (Math.abs(det) < 1e-9) continue;
        var t = (ex * p[1] - ey * p[0]) / det, u = (c * p[1] - s * p[0]) / det;
        if (t > best && u >= -1e-6 && u <= 1 + 1e-6) best = t;
      }
      out[i] = best;
    }
    return out;
  }
  function corners(form) { return form.map(function (r, i) { return [Math.cos(i * STEP) * r, Math.sin(i * STEP) * r]; }); }
  function centred(form) {   // seen from its own middle and with area 1, so that size and place do not matter when comparing
    var p = corners(form), a = 0, x = 0, y = 0, i;
    for (i = 0; i < N; i++) {
      var q = p[(i + 1) % N], k = p[i][0] * q[1] - q[0] * p[i][1];
      a += k; x += (p[i][0] + q[0]) * k; y += (p[i][1] + q[1]) * k;
    }
    x /= 3 * a; y /= 3 * a;
    var out = polar(p.map(function (c) { return [c[0] - x, c[1] - y]; })), sum = 0;
    for (i = 0; i < N; i++) sum += out[i] * out[i];
    sum = Math.sqrt(sum / N);
    return out.map(function (r) { return r / sum; });
  }
  function star(count, inner, start) {
    var p = [];
    for (var i = 0; i < count * 2; i++) { var a = start + Math.PI * i / count, r = i % 2 ? inner : 1; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
    return polar(p);
  }
  var SHAPES = {   // as they stand on the page, 1 = the full radius
    cube: polar([[1, 1], [-1, 1], [-1, -1], [1, -1]]).map(function (r) { return Math.min(1, r / 1.36); }),
    tree: star(3, .5, -Math.PI / 2).map(function (r) { return Math.min(.96, r); }),
    star: star(5, .52, -Math.PI / 2),
    heart: (function () {
      var p = [];
      for (var i = 0; i < 90; i++) {
        var t = i * Math.PI / 45;
        p.push([16 * Math.pow(Math.sin(t), 3) / 16.6, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 1.2) / 16.6]);
      }
      return polar(p).map(function (r) { return Math.min(1, r); });   // the light and the lumps end at the full radius
    })()
  }, MODELS = {};
  Object.keys(SHAPES).forEach(function (name) { MODELS[name] = centred(SHAPES[name]); });
  function alike(a, b, turn) {   // how much of both outlines is common to both: 1 = the same
    var both = 0, all = 0;
    for (var i = 0; i < N; i++) {
      var p = a[i], q = b[(i + turn + N) % N];
      both += Math.min(p, q) * Math.min(p, q); all += Math.max(p, q) * Math.max(p, q);
    }
    return both / all;
  }
  function near(c, degrees, width, how) {   // the smallest or largest distance around a direction
    var at = Math.round(degrees / 360 * N), out = c[(at + N) % N];
    for (var i = -width; i <= width; i++) out = how(out, c[(at + i + N * 2) % N]);
    return out;
  }
  function hearty(c, based) {   // based: the point is still in the snow. A dip on top between two bumps, one point below, sides that run towards it: only then it is a heart
    var dip = near(c, -90, 3, Math.min), l = near(c, -135, 5, Math.max), r = near(c, -45, 5, Math.max), tip = near(c, 90, 3, Math.max);
    return dip < .83 * Math.min(l, r) && Math.min(l, r) > .8 * Math.max(l, r) &&
      (based || tip > 1.12 * near(c, 45, 1, Math.max) && tip > 1.12 * near(c, 135, 1, Math.max));
  }
  function starry(c) {   // four dips between a point on top, two at the sides and the feet (the dip below lies in the snow)
    var points = Math.min(near(c, -90, 2, Math.max), near(c, -18, 3, Math.max), near(c, 198, 3, Math.max), near(c, 54, 3, Math.max), near(c, 126, 3, Math.max));
    return [-54, -126, 18, 162].every(function (a) { return near(c, a, 2, Math.min) < .78 * points; });
  }
  function even(c, model, most) {   // no other dents or corners: apart from the dip, the outline runs close to that of the model
    for (var t = -2; t <= 2; t++) {
      var ok = true;
      for (var i = 0; i < N && ok; i++) if (Math.abs(i - N * .75) > 5) ok = Math.abs(c[i] - model[(i + t + N) % N]) < most;
      if (ok) return true;
    }
    return false;
  }
  function carved(world, model) {   // how much of what has to go is really gone (the side in the snow does not count): 1 = all of it
    for (var i = 0, gone = 0, all = 0; i < N; i++) {
      if (Math.abs(i - N / 4) <= N / 12) continue;
      all += 1 - model[i]; gone += Math.min(1 - model[i], 1 - Math.min(1, world[i]));
    }
    return gone / all;
  }
  function hearted(world) {   // a heart still standing on its base: a deep dip on top and both lower sides cut away
    function mean(from, to) { for (var a = from, sum = 0; a <= to; a += 5) sum += near(world, a, 0, Math.min); return sum / ((to - from) / 5 + 1); }
    if (near(world, -90, 3, Math.min) > .74 || near(world, -90, 0, Math.min) > .85 || mean(25, 50) > .86 || mean(130, 155) > .86) return false;
    var c = centred(world.map(function (r, i) { return Math.abs(i - N / 4) <= 8 ? SHAPES.heart[i] : r; }));   // the hand cannot make the point, it is in the snow
    return hearty(c, true) && even(c, MODELS.heart, .27);
  }
  function recognize(form, turn) {   // only a shape somebody really worked out, never a ball with a few dents
    if (!form) return '';
    for (var i = 0, world = []; i < N; i++) world[i] = reach(form, i * STEP - turn);
    var name = resembles(form, turn);
    return name && carved(world, SHAPES[name]) > .68 ? name : hearted(world) ? 'heart' : '';
  }
  function resembles(form, turn) {   // the name of the shape, or '' if it looks like none of them
    if (!form) return '';
    var world = [], best = '', most = 0, plain = [];
    for (var i = 0; i < N; i++) { world[i] = reach(form, i * STEP - turn); plain[i] = 1; }
    var c = centred(world);
    if (starry(c)) return 'star';
    // The hand cannot get at the side that lies in the snow, so for the others it may also count as flat.
    [2, .72, .5].forEach(function (floor) {
      var d = floor > 1 ? c : centred(world.map(function (r, i) { var s = Math.sin(i * STEP); return s > 0 ? Math.min(r, floor / s) : r; })), round = alike(d, plain, 0);
      for (var name in MODELS) {
        if (name === 'heart' && floor < 1) continue;
        for (var t = -2; t <= 2; t++) {
          var same = alike(d, MODELS[name], t) - Math.abs(t) * .004;
          if (same > most && (name === 'heart' || same > round + .025)) { most = same; best = name; }
        }
      }
    });
    if (best === 'heart') return most > .8 && hearty(c) && even(c, MODELS.heart, .23) ? best : '';
    return most > (best === 'star' ? .86 : .9) ? best : '';
  }
  function reach(form, angle) {   // how far the snow reaches in this direction
    if (!form) return 1;
    var at = angle / STEP; at = (at % N + N) % N;
    var i = Math.floor(at), part = at - i;
    return form[i] * (1 - part) + form[(i + 1) % N] * part;
  }
  /* ---- end of shapes ---- */
  function extent(b, angle) { return b.form ? b.r * reach(b.form, angle - b.turn) : b.r; }
  function lowest(b) {   // how far below its middle the ball ends
    if (!b.form) return b.r;
    for (var i = 0, low = 0; i < N; i++) low = Math.max(low, b.form[i] * Math.sin(i * STEP + b.turn));
    return low * b.r;
  }
  function rolls(b) { return !b.form || Math.min.apply(null, b.form) > .87; }   // cubes, hearts and the like only slide
  function outlined(g, b, x, y, more) {   // the outline of a ball as a soft path, x,y = its middle
    if (!b.form) return circle(g, x, y, b.r + more);
    var p = b.form.map(function (f, i) { var a = i * STEP + b.turn, r = f * b.r + more; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
    g.beginPath(); g.moveTo((p[N - 1][0] + p[0][0]) / 2, (p[N - 1][1] + p[0][1]) / 2);
    for (var i = 0; i < N; i++) { var q = p[(i + 1) % N]; g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); }
    g.closePath();
  }
  function press(b, x, y, way) {   // a round fingertip at x,y (seen from the middle of the ball) presses the snow in, a little for each px of its way
    var d = Math.hypot(x, y) || 1, tip = Math.max(6, Math.min(24, b.r * .18)), cx = x + x / d * tip, cy = y + y / d * tip, hit = false;
    var form = b.form || new Array(N).fill(1), low = lies(b) ? -snow[col(b.x)] - 4 - b.y : 1e9;
    for (var i = 0; i < N; i++) {
      var c = Math.cos(i * STEP + b.turn), s = Math.sin(i * STEP + b.turn), along = cx * c + cy * s, aside = cx * s - cy * c;
      if (along <= 0 || Math.abs(aside) >= tip || s * form[i] * b.r > low) continue;   // the foot in the snow stays whole
      var r = Math.max(LEAST, (along - Math.sqrt(tip * tip - aside * aside)) / b.r);
      if (r < form[i] - .002) { form[i] = Math.max(r, form[i] - HARD * way * (1 - aside * aside / tip / tip)); hit = true; }
    }
    if (hit) { b.form = form; b.goal = null; reshaped(b); }
    return hit;
  }
  function reshaped(b) {
    b.cut = b.dirty = true;
    if (lies(b)) markFoot(b);
    if (!b.awake && !b.hand) {   // what lost its hold through this sinks down
      if (lies(b) ? ground(b) - b.y > 2 : b.on.every(function (o) { return gap(b, o) > 2; })) rouse(b);
      riders(b).forEach(function (o) { if (gap(o, b) > 2) rouse(o); });
    }
    wake();
  }
  var looking = 0, mending = 0;
  function lookSoon() {   // only once the hand has paused
    clearTimeout(looking); looking = setTimeout(nameShapes, 1200);
    clearTimeout(mending); mending = setTimeout(function () {   // left alone, a dented part of a snowman becomes round again
      balls.forEach(function (b) { if (!b.awake && !b.hand && (b.on.length || riders(b).length)) rounded(b); });
      wake();
    }, 6000);
  }
  function nameShapes() {
    balls.forEach(function (b) {
      if (!b.touched || b.awake) return;
      b.touched = false;
      var kind = rolls(b) ? '' : recognize(b.form, b.turn);
      if (kind === b.kind) return;
      b.kind = kind; b.dirty = true;
      if (kind) b.goal = b.form.map(function (f, i) { return reach(SHAPES[kind], i * STEP + b.turn); });
    });
    dress();
  }
  function rounded(b) {   // a dented ball without a real shape becomes round again when it is built into a snowman
    if (b.form && !b.kind) b.goal = new Array(N).fill(1);
  }
  function settleForm(b) {   // the shape becomes neat, a little each frame
    var old = b.form, off = 0, up = 0, group = above(b), on = group.slice(1);
    b.form = old.map(function (f, i) { off = Math.max(off, Math.abs(b.goal[i] - f)); return f + (b.goal[i] - f) * .03; });
    if (off < .012) { b.form = b.goal; b.goal = null; }
    if (!b.kind) {   // growing round again it lifts itself off the ball below, and what it carries
      while (up < 8 && b.on.some(function (o) { return gap(b, o) < -.4; })) { shift(group, 0, -.5); up++; }
      for (var i = 0; i < 8 && riders(b).some(function (o) { return gap(o, b) < -.4; }); i++) shift(on, 0, -.5);
    }
    if (crowded(b, group) || riders(b).some(function (o) { return gap(o, b) < -2; })) { b.form = old; b.goal = null; }   // no room: it stays as you made it
    else if (!b.kind && !b.goal) b.form = null;
    reshaped(b);
  }

  /* ---- the balls ---- */
  function burst(x, y, r, count, push, vx, vy) {
    var at = foot.getBoundingClientRect();
    if (at.top + y < innerHeight + 200)
      fall({ burst: { x: at.left + x, y: at.top + y, r: r, count: Math.ceil(count), push: push, vx: vx || 0, vy: vy || 0, floor: at.top - snow[col(x)] } });
  }
  function make(x, y, r) {
    var b = { x: x, y: y, r: r, vx: 0, vy: 0, turn: Math.random() * 6, on: [], form: null, goal: null, kind: '', as: '', since: 0, cut: false, touched: false, awake: true, born: time, way: 0, push: 0, pushed: 0, sunk: 0, drift: 0, white: 0, hand: false, low: false, level: 0, still: 0, seed: Math.random(), look: '', until: 0 };
    b.el = document.createElement('div');
    b.el.style.cssText = 'position:absolute;left:-50px;top:' + (HIGH - 50) + 'px;width:100px;height:100px;border-radius:50%;pointer-events:auto;touch-action:none;cursor:grab;will-change:transform';
    b.el.ball = b;
    b.skin = square(256); b.skin.getContext('2d').drawImage(skin, 0, 0);   // the lumps: only turned, never drawn again
    b.pic = document.createElement('canvas');                              // light, shadow and clothes: drawn when they change
    b.skin.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;max-width:none;will-change:transform';
    b.pic.style.cssText = 'position:absolute;pointer-events:none;max-width:none';
    b.el.appendChild(b.skin); b.el.appendChild(b.pic);
    if (matchMedia('(pointer: coarse)').matches) {   // a finger may start pressing just outside the ball
      var rim = document.createElement('div'); rim.ball = b;
      rim.style.cssText = 'position:absolute;inset:-12%;border-radius:50%;pointer-events:auto;touch-action:none';
      b.el.insertBefore(rim, b.skin);
    }
    stage.appendChild(b.el);
    b.dirty = true;
    balls.push(b);
    return b;
  }
  function lies(b) { return b.hand ? b.low : !b.awake && !b.on.length; }   // in the snow, not on another ball
  function riders(o) { return balls.filter(function (b) { return b.on.indexOf(o) >= 0; }); }
  function above(b) {   // b and everything it carries
    var all = [b];
    for (var i = 0; i < all.length; i++) riders(all[i]).forEach(function (p) { if (all.indexOf(p) < 0) all.push(p); });
    return all;
  }
  function loose(b) {   // it no longer stands on anything
    if (lies(b)) { markFoot(b); snowing(); }   // now it can snow there again
    b.on.forEach(function (o) { o.dirty = true; });   // its shadow goes
    b.on = []; b.still = 0; b.dirty = true;
  }
  function rouse(b) {   // it falls, and so does everything standing on it
    above(b).forEach(function (o) { if (o.hand) return; loose(o); o.awake = true; });
    wake();
  }
  function remove(b) {
    var i = balls.indexOf(b);
    if (i < 0) return;
    rouse(b);
    balls.splice(i, 1);
    b.el.remove();
    dress();
  }
  function splat(b) {   // a big ball does not turn into a mountain: most of it just flies off
    burst(b.x, b.y, b.r, Math.min(26, 9 + b.r / 5), 150 + b.r * 2, b.vx * .25, b.vy * .1);
    var area = Math.PI * b.r * b.r / PACK;
    heaps.push({ x: b.x, area: area, left: area, spread: Math.max(6, Math.min(150, b.r / 2 | 0)) });   // its snow goes back into the layer while the crumbs come down
    remove(b);
  }
  function linked(o) {   // o and everything it stands on or carries
    var all = [o];
    for (var i = 0; i < all.length; i++)
      all[i].on.concat(riders(all[i])).forEach(function (p) { if (all.indexOf(p) < 0) all.push(p); });
    return all;
  }
  function crash(b, o) {   // the thrown ball and the whole snowman it hits, one ball after the other
    linked(o).forEach(function (p, i) { if (!doomed.some(function (d) { return d.b === p; })) doomed.push({ b: p, at: time + i * .07 }); });
    splat(b);
  }
  function crush(b, group, tx, ty) {   // a big ball rolled on over a much smaller snowman flattens it; just touching it does nothing
    if (ty < ground(b) - b.r * .4) return;
    balls.slice().forEach(function (o) {
      if (group.indexOf(o) >= 0 || balls.indexOf(o) < 0 || (o.x - b.x) * (tx - b.x) <= 0) return;
      if (Math.abs(tx - b.x) < Math.min(40, o.r * .8) + 4 || gap(b, o) > 3) return;
      var all = linked(o);
      if (all.some(function (p) { return p.r > b.r * .72 || p.hand; })) return;
      all.forEach(function (p) { p.vx = (tx > b.x ? 1 : -1) * 260; p.vy = 0; splat(p); });
    });
  }
  function breaks(b) { return SMASH + b.r * 3; }   // bigger balls survive a harder landing
  function rest(b, on) {   // snow thuds and stays where it lands: no sliding, rolling or bouncing
    if (b.vy > 260) burst(b.x, b.y + b.r * .8, b.r * .5, 5, 90);
    b.awake = false; b.on = on; b.vx = b.vy = 0; b.still = 0;
    b.level = on.reduce(function (n, o) { return Math.max(n, o.level + 1); }, 0);
    b.dirty = true;
    on.forEach(function (o) { o.dirty = true; });   // the shadow on it
    if (!on.length) markFoot(b);
    if (b.touched) nameShapes();   // carried off right after shaping it
    if (on.length) [b].concat(on).forEach(rounded);
    dress();
  }
  function apart(b, o) { return b.r + o.r - Math.min(b.r, o.r) * SEAT; }
  function inTo(b, o) {   // how far the outline of b is away from the snow of o, at the nearest place
    var least = 1e9;
    for (var i = 0; i < N; i++) {
      var a = i * STEP, r = extent(b, a), x = b.x + Math.cos(a) * r - o.x, y = b.y + Math.sin(a) * r - o.y;
      least = Math.min(least, Math.hypot(x, y) - extent(o, Math.atan2(y, x)));
    }
    return least;
  }
  function gap(b, o) {   // below 0: they are in each other
    var d = Math.hypot(b.x - o.x, b.y - o.y) - apart(b, o);
    return d > 4 || !b.form && !o.form ? d : Math.min(inTo(b, o), inTo(o, b)) + Math.min(b.r, o.r) * SEAT;
  }
  function crowded(b, group) { return balls.some(function (o) { return o !== b && group.indexOf(o) < 0 && gap(b, o) < -.5; }); }
  function shift(group, x, y) { for (var i = 0; i < group.length; i++) { group[i].x += x; group[i].y += y; } }
  // Moves balls together, around the others and never below the snow. If that leaves one inside another ball they do not
  // move at all, so balls can never go through each other. Gives back whether they moved.
  function go(group, x, y) {
    var lead = group[0], x0 = lead.x, y0 = lead.y, busy = true;
    shift(group, x, y);
    lead.low = false;
    for (var pass = 0; busy && pass < 14; pass++) {
      busy = false;
      for (var m = 0; m < group.length; m++) {
        var b = group[m];
        for (var i = 0; i < balls.length; i++) {
          var o = balls[i], dx = b.x - o.x, dy = b.y - o.y, far = b.r + o.r;
          if (dx > far || dx < -far || dy > far || dy < -far || group.indexOf(o) >= 0) continue;
          var d = Math.hypot(dx, dy) || 1, deep = -gap(b, o);
          if (deep < .01) continue;
          shift(group, dx / d * deep, (dy || -.01) / d * deep);
          busy = true;
        }
        var under = b.y - ground(b);
        if (under >= 0 && b === lead) lead.low = true;
        if (under > .01) { shift(group, 0, -under); busy = true; }
      }
    }
    if (busy && group.some(function (b) { return crowded(b, group); })) { shift(group, x0 - lead.x, y0 - lead.y); return false; }
    return true;
  }
  function fly(b, dt) {   // in steps shorter than the ball, so that even a hard throw cannot jump over anything
    b.vy += GRAVITY * dt;
    if (rolls(b)) { b.turn += b.vx * dt / b.r; if (b.form) b.dirty = true; }
    var n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / (Math.min(b.r, 30) * .4))), x0 = b.x, y0 = b.y, near;
    for (var k = 0; k < n; k++) {
      var x = b.vx * dt / n, y = b.vy * dt / n;
      for (var i = 0; i < balls.length; i++) {
        var o = balls[i], dx = b.x + x - o.x, dy = b.y + y - o.y, d = Math.hypot(dx, dy) || 1;
        if (o === b || d >= apart(b, o) || (b.form || o.form) && gap(b, o) > Math.hypot(x, y) + 1) continue;
        var nx = dx / d, ny = dy / d, speed = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny;
        if (speed > breaks(b) && !o.hand) return crash(b, o);
        if (speed > 0) { b.vx += nx * speed; b.vy += ny * speed; }   // it does not bounce, it only slides along
      }
      var hard = Math.hypot(b.vx, b.vy) > breaks(b);
      if (!go([b], x, y)) { b.vx = b.vy = 0; break; }
      if (b.x + b.r < 0 || b.x - b.r > wide) return remove(b);   // thrown off the screen: gone
      near = balls.filter(function (o) { return o !== b && !o.hand && !o.awake && o.y > b.y && gap(b, o) < .5; });
      var left = near.some(function (o) { return o.x > b.x; }), right = near.some(function (o) { return o.x <= b.x; });
      var top = near.filter(function (o) { return (o.y - b.y) / Math.hypot(o.x - b.x, o.y - b.y) > .66; })[0];
      if (left && right) return rest(b, near);   // lies between two balls
      if (top) return rest(b, [top]);            // on top of one: it stays exactly where it touched
      if (b.low) return hard ? splat(b) : rest(b, []);
    }
    // squeezed in somewhere and not getting any further: that is a place to lie too
    b.still = Math.hypot(b.x - x0, b.y - y0) < .5 ? b.still + 1 : 0;
    if (b.still > 6) {
      near = balls.filter(function (o) { return o !== b && !o.hand && !o.awake && gap(b, o) < 1 && (o.y > b.y || b.still > 60); });
      if (near.length || ground(b) - b.y < 4) return rest(b, near);
    }
    if (Math.hypot(b.vx, b.vy) > 900 && Math.random() < .5) burst(b.x, b.y, b.r * .5, 1, 30, b.vx * .3, b.vy * .3);   // a trail of crumbs
  }
  function carry() {   // the ball follows the hand, but goes around other balls and rolls on the snow instead of going through
    var at = foot.getBoundingClientRect(), b = held, group = grab.group, tx = grab.x - at.left + grab.ox, ty = grab.y - at.top + grab.oy;
    var x0 = b.x, y0 = b.y, rolled = 0, d = 0;
    var hand = ty, slack = 8 + b.r * .1;
    for (var i = 0; i < 60; i++) {
      var x = b.x, y = b.y, high = ground(b) - hand;   // the ball clings to the snow a little, so it keeps rolling while the hand goes up and down
      if (high > 0) ty = high < slack ? ground(b) + .5 : hand + slack * Math.exp(1 - high / slack);
      d = Math.hypot(tx - x, ty - y);
      if (d < .1) break;
      if (b.low || b.y > ground(b) - b.r * .8) crush(b, group, tx, ty);
      var s = Math.min(1, Math.max(3, b.r * .3) / d);
      var moved = go(group, (tx - x) * s, (ty - y) * s);
      if (b.low && rolls(b)) { rolled += Math.abs(b.x - x); b.turn += (b.x - x) / b.r; if (b.form) b.dirty = true; grow(b, Math.abs(b.x - x)); }
      if (!moved || Math.hypot(b.x - x, b.y - y) < .3) { d = 0; break; }   // another ball is in the way
    }
    b.pushed = rolled > .5 && snow[col(b.x + (b.x > x0 ? b.r : -b.r))] > 2 ? Math.max(-1, Math.min(1, (b.x - x0) / 5)) : 0;   // it pushes a little snow along in front
    grab.dust += b.pushed ? rolled : 0;
    if (grab.dust > 26) {   // crumbs fly up behind it
      burst(b.x - b.pushed * b.r * .5, b.y + b.r * .85, Math.min(22, b.r * .4), Math.min(3, grab.dust / 26), 45, -b.pushed * 70, -45);
      grab.dust = 0;
    }
    var now = performance.now();
    grab.trail.push({ t: now, x: b.x, y: b.y });
    while (grab.trail.length > 8) grab.trail.shift();
    if (d > .5 && Math.hypot(b.x - x0, b.y - y0) > .3) wake();   // not there yet
  }
  function stick(b) {   // a fresh clump on the ball where it touches the snow; it turns along, so you see the snow being rolled up
    var g = b.skin.getContext('2d'), a = Math.PI / 2 - b.turn + (Math.random() - .5) * .5, d = 122 - Math.random() * 46, r = 9 + Math.random() * 13, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d;
    g.save(); g.globalCompositeOperation = 'source-atop';   // never over the edge
    [[r * .22, 1.3, '140,155,226', .3], [0, 1.1, '255,255,255', 1]].forEach(function (c) {   // its soft shadow, then the snow
      var soft = g.createRadialGradient(x + c[0], y + c[0], r * .35, x + c[0], y + c[0], r * c[1]);
      soft.addColorStop(0, 'rgba(' + c[2] + ',' + c[3] + ')'); soft.addColorStop(1, 'rgba(' + c[2] + ',0)');
      g.fillStyle = soft; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    });
    g.restore();
  }
  function grow(b, rolled) {   // rolling picks up the snow under the ball and leaves a track; on bare ground it stays as it is
    var most = Math.max(40, Math.min(innerWidth, innerHeight) * .3), deep = snow[col(b.x)], r = b.r;
    if (r >= most || rolled <= 0 || deep < .5) return;
    var got = take(b.x, rolled * deep * .9, Math.max(5, b.r * .13 | 0));
    b.r = Math.min(most, Math.sqrt(r * r + got * PACK / Math.PI));
    b.way += rolled;
    if (b.way > 9 + b.r * .12) { b.way = 0; stick(b); }
    if (crowded(b, [])) b.r = r;   // no room to grow
    if (b.form) {   // the new snow fills small dents
      b.form = b.form.map(function (f) { return f + (1 - f) * Math.min(1, (b.r / r - 1) * 5); });
      if (Math.min.apply(null, b.form) > .985 && !crowded(b, [])) b.form = null;
      b.cut = b.dirty = true;
    }
    if (Math.abs(b.r / b.drawn - 1) > .12) b.dirty = true;
  }

  /* ---- drawing ---- */
  function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); }
  function dot(g, x, y, r, color) { circle(g, x, y, r); g.fillStyle = color; g.fill(); }
  function square(size) { var c = document.createElement('canvas'); c.width = c.height = size; return c; }
  // The snow of a ball: soft lumps, dents and glitter. Drawn once, then copied and turned, so you see the ball roll.
  function lumps() {
    var c = square(256), g = c.getContext('2d'), n = 5, i, a, d;
    function random() { n = n * 16807 % 2147483647; return n / 2147483647; }
    circle(g, 128, 128, 127); g.fillStyle = '#fff'; g.fill(); g.clip();
    for (i = 0; i < 30; i++) {
      a = i * 2.4 + random() * .5; d = Math.sqrt((i + .5) / 30) * 116;
      var x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, r = 10 + random() * 14, s = g.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, 'rgba(150,165,230,.12)'); s.addColorStop(.55, 'rgba(150,165,230,.07)'); s.addColorStop(1, 'rgba(150,165,230,0)');
      g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (i = 0; i < 46; i++) {
      a = random() * 6.28; d = Math.sqrt(random()) * 118;
      dot(g, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, .8 + random() * 1.5, i % 3 ? 'rgba(130,150,225,.42)' : 'rgba(235,150,205,.45)');
    }
    return c;
  }
  // the light from the upper left and the soft blue side that make a ball round
  function shading() {
    var c = square(256), g = c.getContext('2d');
    circle(g, 128, 128, 127); g.clip();
    var r = g.createRadialGradient(92, 80, 20, 112, 104, 172);
    r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(.3, 'rgba(255,255,255,.15)'); r.addColorStop(.5, 'rgba(150,165,230,.04)');
    r.addColorStop(.8, 'rgba(146,160,230,.3)'); r.addColorStop(1, 'rgba(140,148,226,.55)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    r = g.createRadialGradient(128, 128, 104, 128, 128, 127);   // light coming back from the snow around it
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(255,240,250,.5)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    return c;
  }
  function footlight() {   // a ball near the snow is white at its foot: laid over the shading, more the closer it is
    var c = square(256), g = c.getContext('2d'), r = g.createLinearGradient(0, 140, 0, 226);
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, '#fff');
    g.fillStyle = r; g.fillRect(0, 140, 256, 116);
    return c;
  }
  function drawBall(b) {
    var r = b.r, k = /^(head|face|body|base)/.test(b.as) ? 2.3 : /tree|cube/.test(b.as) ? 1.7 : r < 30 ? 1.4 : 1.12;   // k: how far the picture reaches, in radii
    var size = Math.min(640, Math.ceil(2 * k * r * sharp / 64) * 64), g = b.g || (b.g = b.pic.getContext('2d')), s = size / (2 * k * r);
    if (b.pic.width !== size) b.pic.width = b.pic.height = size; else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, size, size); }
    if (b.k !== k) { b.k = k; b.pic.style.left = b.pic.style.top = 50 - 50 * k + 'px'; b.pic.style.width = b.pic.style.height = 100 * k + 'px'; }
    if (b.cut) {   // the lumps, cut to the shape of the ball
      var l = b.skin.getContext('2d');
      l.clearRect(0, 0, 256, 256); l.save();
      outlined(l, { form: b.form, turn: 0, r: 128 }, 128, 128, 0); l.clip();
      l.drawImage(skin, 0, 0); l.restore();
      b.cut = false;
    }
    g.setTransform(s, 0, 0, s, size / 2, size / 2);
    b.drawn = r;
    outlined(g, b, 0, 0, .5); g.strokeStyle = 'rgba(150,140,215,.5)'; g.lineWidth = 1.8; g.stroke();
    g.save();
    outlined(g, b, 0, 0, 0); g.clip();
    if (b.as || b.kind) paintSnow(g, b, r);
    g.drawImage(light[0], -r, -r, r * 2, r * 2);
    if (b.form) {   // the missing snow casts a soft shadow into its dent; where nothing is missing the ball looks as before
      g.save();
      outlined(g, b, 0, 0, 0); g.moveTo(r, 0); g.arc(0, 0, r, 0, 7);
      g.shadowColor = 'rgba(120,130,215,.6)'; g.shadowBlur = r * .3 * s; g.shadowOffsetX = g.shadowOffsetY = -r * .03 * s;
      g.fillStyle = '#8c94e2'; g.fill('evenodd');
      g.restore();
    }
    if (b.white) { g.globalAlpha = b.white; g.drawImage(light[1], -r, -r, r * 2, r * 2); g.globalAlpha = 1; }
    b.whited = b.white;
    riders(b).forEach(function (o) {   // the soft shadow of what stands on it
      outlined(g, o, o.x - b.x + o.r * .05, o.y - b.y + o.r * .13, o.r * .02); g.fillStyle = 'rgba(140,150,220,.3)'; g.fill();
    });
    g.restore();
    if (b.as) outfit(g, b);
    b.dirty = time < b.until;   // still appearing: draw again
  }
  function showBall(b) {
    // How deep it is in the snow decides how its foot looks, so nothing jumps when it is clicked, lifted or set down.
    var lift = Math.max(0, ground(b) - b.y), sunk = part(1 - lift / sink(b)), drift = Math.min(sunk, b.drift + .07), white = part(1 - lift / (b.r * .6 + 8));
    white = b.white + Math.max(-.08, Math.min(.08, white - b.white));
    if (white !== b.white) { b.white = white; wake(); }
    if (Math.abs(white - b.whited) > .05 || white !== b.whited && (!white || white === 1)) b.dirty = true;
    if (!b.hand || held !== b) b.pushed = 0;
    var push = b.push + Math.max(-.07, Math.min(.07, b.pushed - b.push));
    if (push || b.push) { b.push = push; if (sunk) markFoot(b); wake(); }   // goes back down once the hand stops
    var pop = .4 + .6 * ease(b.born, 0, .3);   // a new ball grows in the hand
    if (pop < 1) wake();
    var z = b.level + (b.hand ? 400 : 1), turn = 'rotate(' + b.turn.toFixed(2) + 'rad)', t = 'translate3d(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px,0) scale(' + (b.r * pop / 50).toFixed(4) + ')';
    if (b.dirty && (time >= b.until || (b.odd = !b.odd))) drawBall(b);   // clothes appear at half the frame rate, which nobody sees
    if (b.z !== z) b.el.style.zIndex = b.z = z;
    if ((sunk || b.sunk) && (b.t !== t || sunk !== b.sunk || drift !== b.drift)) { mark(b.footX - b.r - 34, b.footX + b.r + 34); markFoot(b); }
    b.sunk = sunk; b.drift = drift; b.footX = b.x;
    if (b.t !== t) b.el.style.transform = b.t = t;
    if (b.turned !== turn) b.skin.style.transform = b.turned = turn;
  }

  function drawPile() {
    var x0 = Math.floor(Math.max(0, from) * sharp) / sharp, x1 = Math.ceil(Math.min(wide, to) * sharp) / sharp, i;
    from = 1e9; to = -1e9;
    if (x1 <= x0) return;
    var g = pctx, first = inside(Math.floor(x0 / COL) - 5), end = inside(Math.ceil(x1 / COL) + 5), shown = [];
    var lying = balls.filter(function (b) {
      return b.sunk && b.x + b.r + 34 > x0 && b.x - b.r - 34 < x1;
    });
    for (i = first; i <= end; i++) {   // drawn smoother than it is, so it reads as one soft layer
      for (var sum = 0, j = -4; j <= 4; j++) sum += (5 - Math.abs(j)) * snow[inside(i + j)];
      shown[i] = sum / 25;
    }
    // Where a ball lies, the snow runs up to it in a round curve that touches both, so there is no sharp corner.
    var drifts = [];
    lying.forEach(function (b) {
      [-1, 1].forEach(function (side) {
        var f, X = b.r * .8, at, x, h, level;
        for (var again = 0; again < 3; again++) {
          var w = (b.x + side * X) / COL, j = inside(Math.floor(w)), k = inside(j + 1), p = shown[j] === undefined ? snow[j] : shown[j], q = shown[k] === undefined ? snow[k] : shown[k];
          level = p + (q - p) * part(w - j);   // the snow where the curve ends
          f = Math.max(3, Math.min(11, b.r * .13)) * Math.min(1, level / 6) * b.drift * (1 + Math.max(0, b.push * side) * 1.3); X = 0; at = -1;
          if (f < .4) return;   // nothing on bare ground
          for (var i = 0; i < N; i++) {
            var a = i * STEP, r = extent(b, a); x = Math.cos(a) * r * side; h = -b.y - Math.sin(a) * r - level;
            if (x <= 0 || h <= 0 || h >= f * 2) continue;
            x += Math.sqrt(f * f - (h - f) * (h - f));
            if (x > X) { X = x; at = i; }
          }
          if (at < 0) return;
        }
        drifts.push({ b: b, side: side, f: f, X: X, at: at, level: level });
      });
    });
    function drift(d, edge) {   // edge: only the curve itself
      var b = d.b, before = 1e9, a = d.at * STEP, r = extent(b, a), cx = b.x + d.side * d.X, cy = -d.level - d.f, end = Math.atan2(b.y + Math.sin(a) * r - cy, b.x + Math.cos(a) * r - cx);
      g.beginPath(); g.arc(cx, cy, d.f, Math.PI / 2, end, d.side < 0);
      if (edge) return;
      for (var c = a > Math.PI ? a - Math.PI * 2 : a, n = 0; n < N / 2; n++, c += d.side * STEP) {   // back down along the ball, just inside it, until it is in the snow
        var q = extent(b, c) - 2, y = b.y + Math.sin(c) * q;
        g.lineTo(b.x + Math.cos(c) * q, y);
        if (y > -d.level + 1 || y < before && d.side * (Math.PI / 2 - c) < 0) break;
        before = y;
      }
      g.lineTo(cx, -d.level + 3); g.closePath();
    }
    function layer() {   // one closed shape for each stretch that has snow; bare stretches have nothing, not even a line
      g.beginPath();
      for (var s = first; s <= end; s++) {
        if (shown[s] <= .6) continue;
        var t = s;
        while (t < end && shown[t + 1] > .6) t++;
        var a = Math.max(first, s - 1), z = Math.min(end, t + 1);
        g.moveTo(a * COL, -shown[a]);
        for (var i = a + 1; i < z; i++) g.quadraticCurveTo(i * COL, -shown[i], (i + .5) * COL, -(shown[i] + shown[i + 1]) / 2);
        g.lineTo(z * COL, -shown[z]);
        for (i = z; i >= a; i--) g.lineTo(i * COL, under[i] * Math.min(1, shown[i] / 5));
        g.closePath();
        s = t;
      }
    }
    g.save();
    g.beginPath(); g.rect(x0, -ROOM, x1 - x0, ROOM + OVER); g.clip();
    g.clearRect(x0, -ROOM, x1 - x0, ROOM + OVER);
    g.strokeStyle = 'rgba(150,140,215,.5)'; g.lineWidth = 3; g.lineJoin = 'round';
    drifts.forEach(function (d) { drift(d, true); g.stroke(); });
    layer(); g.stroke();
    g.globalCompositeOperation = 'destination-out';   // no line across a ball: it and the snow are one shape
    lying.forEach(function (b) { outlined(g, b, b.x, b.y, 0); g.fill(); });
    g.globalCompositeOperation = 'source-over';
    var blue = g.createLinearGradient(0, -8, 0, 18);
    blue.addColorStop(0, '#fff'); blue.addColorStop(1, '#dfe4fb');
    g.fillStyle = blue;
    layer(); g.fill();
    drifts.forEach(function (d) { drift(d); g.fill(); });
    lying.forEach(function (b) {   // snow fills small gaps under a dented ball
      if (!b.form || b.kind) return;
      var level = snow[col(b.x)], low = [0, 0], high = [[0, 0], [0, 0]];
      for (var i = 0; i < N; i++) {
        var r = extent(b, i * STEP), x = Math.cos(i * STEP) * r, y = b.y + Math.sin(i * STEP) * r, k = x < 0 ? 0 : 1;
        if (y >= -level - 1 && Math.abs(x) > Math.abs(low[k])) low[k] = x;
        if (y >= -level - b.r * .14 * b.drift && y > b.y && Math.abs(x) > Math.abs(high[k][0])) high[k] = [x, y];
      }
      if (!high[0][0] || !high[1][0]) return;
      g.beginPath(); g.moveTo(b.x + low[0], -level + 2); g.lineTo(b.x + high[0][0], high[0][1]); g.lineTo(b.x + high[1][0], high[1][1]); g.lineTo(b.x + low[1], -level + 2);
      g.closePath(); g.fill();
    });
    ['rgba(235,150,205,.6)', 'rgba(130,150,225,.5)'].forEach(function (color, blue) {   // glitter, always in the same places
      g.beginPath();
      for (var i = first; i <= end; i++) {
        var n = Math.sin(i * 127.1) * 43758.5; n -= Math.floor(n);
        if (n > .34 || n > .1 !== !!blue || shown[i] < 4) continue;
        var size = 1.1 + n * 3;
        g.rect(i * COL, n * 7.3 % 1 * (shown[i] * .85 + under[i] * .5) - shown[i] * .85, size, size);
      }
      g.fillStyle = color; g.fill();
    });
    g.restore();
  }
  function drawStrip() {   // the part of the page where the hand can take snow
    outline = false;
    var top = '', points = [], bottom = ROOM + 12;
    for (var i = 0; i < snow.length; i += 4) points.push(i);
    if (points[points.length - 1] !== snow.length - 1) points.push(snow.length - 1);
    points.forEach(function (i) { top += i * COL + 'px ' + (snow[i] > 1.5 ? ROOM - snow[i] - 14 : bottom).toFixed(0) + 'px,'; });
    strip.style.clipPath = 'polygon(' + top + wide + 'px ' + bottom + 'px,0 ' + bottom + 'px)';
  }

  /* ---- the figures ----
     What balls become depends on how many are stacked, on their sizes and shapes, and on chance (each ball has its own seed):
     round balls on top of each other are always a snowman, however many and of whatever size; two small ones on top side by side: bear;
     cube head: robot, triangle head: gnome, heart head: in love, cube below: present, triangles: fir tree;
     four of one size in a row: caterpillar; a heart between two others in a row: I [heart] R. */
  var COAL = '#32323f';
  var TINTS = [['#de4a65', '#c23652', '#f6b3bf'], ['#2fa58d', '#238270', '#b8ecdf'], ['#7a63d6', '#5f4ab5', '#d3c9fa'], ['#f08a32', '#cf6f1c', '#ffdcb8'],
    ['#3f8fe0', '#2b70b8', '#c2defa'], ['#e35fa8', '#bf4389', '#fbcbe4'], ['#e8b62c', '#c4940f', '#fff0b8'], ['#4d5a80', '#38425f', '#c5cde6']];
  function pick(b, what, count) { var n = Math.sin((b.seed + what) * 127.1) * 43758.5; return (n - Math.floor(n)) * count | 0; }
  function figure(chain) {   // chain = the stacked balls, top one first
    var k = chain[0].kind;
    if ((k === 'tree' || k === 'star') && chain.slice(1).every(function (b) { return b.kind === 'tree'; })) return 'tree';
    if (k === 'cube') return 'robot';
    if (k === 'tree') return 'gnome';
    if (k === 'heart') return 'love';
    return 'man';
  }
  function dress() {
    var want = new Map(), calm = balls.filter(function (b) { return !b.awake && !b.hand; });
    calm.forEach(function (b) {
      var on = riders(b);
      if (on.length === 2 && (on[0].x - b.x) * (on[1].x - b.x) < 0 && on.every(function (o) { return o.on.length === 1 && o.r < b.r * .62 && !riders(o).length; })) {
        want.set(b, 'face:bear'); want.set(on[0], 'ear:bear'); want.set(on[1], 'ear:bear');
      }
      if (on.length || b.on.length !== 1 || riders(b.on[0]).length !== 1) return;
      for (var chain = [b], o = b; o.on.length === 1 && riders(o.on[0]).length === 1; o = o.on[0]) chain.push(o.on[0]);
      var f = figure(chain);
      chain.forEach(function (c, i) {
        var hat = !i && (f === 'man' || f === 'love') && (chain.length > 2 || !pick(b, 2, 3));
        want.set(c, (i ? i === 1 ? 'body:' : 'base:' : 'head:') + f + (hat ? ':hat' : ''));
      });
    });
    // side by side on the snow
    var row = calm.filter(function (b) { return !b.on.length && !riders(b).length; }).sort(function (a, b) { return a.x - b.x; }), rows = [];
    row.forEach(function (b, i) {
      var a = row[i - 1];
      if (a && b.x - extent(b, Math.PI) - a.x - extent(a, 0) < Math.min(a.r, b.r) * .7 + 8) rows[rows.length - 1].push(b); else rows.push([b]);
      if (b.kind) want.set(b, 'alone:' + b.kind);
    });
    rows.forEach(function (r) {
      r.forEach(function (b, i) {
        if (b.kind !== 'heart' || !i || i === r.length - 1 || r[i - 1].kind === 'heart' || r[i + 1].kind === 'heart') return;
        want.set(r[i - 1], 'letter:I'); want.set(b, 'letter:heart'); want.set(r[i + 1], 'letter:R');
      });
      var sizes = r.map(function (b) { return b.r; });
      if (r.length > 3 && Math.max.apply(null, sizes) < Math.min.apply(null, sizes) * 1.6 && !r.some(function (b) { return b.kind; }))
        r.forEach(function (b, i) { want.set(b, (i ? 'part:' : 'face:') + 'caterpillar' + (i % 2 ? ':odd' : '')); });
    });
    calm.forEach(function (b) {   // balls that fall or are carried keep their things
      var as = want.get(b) || '';
      if (as === b.as) return;
      if (/^(head|face)/.test(as)) burst(b.x, b.y, b.r * .5, 7, 110);
      if (as.split(':')[1] !== b.as.split(':')[1]) b.since = time; else b.since = Math.min(b.since, time - .3);
      b.as = as; b.look = ''; show(b);
    });
    wake();
  }
  function show(b) { b.until = time + 1.05; b.dirty = true; }
  function watch() {   // the figures look at the ball in your hand or in the air, and get scared of a fast one
    var fast = balls.filter(function (b) { return b.awake && !b.hand && Math.hypot(b.vx, b.vy) > 500; })[0], it = held || fast;
    balls.forEach(function (b) {
      if (!/^(head|face)|alone:star/.test(b.as)) return;
      var look = '';
      if (it && it !== b) {
        var a = Math.round(Math.atan2(it.y - b.y, it.x - b.x) / Math.PI * 6);
        look = a + (it === fast && Math.hypot(it.x - b.x, it.y - b.y) < 450 ? '!' : '');
      }
      if (look !== b.look) { b.look = look; b.dirty = true; }
    });
  }
  function ease(since, delay, length) { var p = Math.max(0, Math.min(1, (time - since - delay) / length)); return 1 - Math.pow(1 - p, 3); }

  // small drawing helpers; everything is drawn around 0,0
  function line(g, color, width, points, curved) {
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(points[0][0], points[0][1]);
    if (curved) g.quadraticCurveTo(points[1][0], points[1][1], points[2][0], points[2][1]);
    else for (var i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
    g.stroke();
  }
  function area(g, color, points) { g.beginPath(); points.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = color; g.fill(); }
  function oval(g, x, y, w, h, color, turn) { g.beginPath(); g.ellipse(x, y, Math.max(0, w), Math.max(0, h), turn || 0, 0, 7); g.fillStyle = color; g.fill(); }
  function heart(g, x, y, s, color) {
    g.beginPath(); g.moveTo(x, y + s);
    g.bezierCurveTo(x - s * 1.7, y - s * .1, x - s * .8, y - s * 1.3, x, y - s * .45);
    g.bezierCurveTo(x + s * .8, y - s * 1.3, x + s * 1.7, y - s * .1, x, y + s);
    g.fillStyle = color; g.fill();
  }
  function spark(g, x, y, s, color) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .48 : s; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    area(g, color, p); line(g, color, s * .2, p.concat([p[0]]));
  }

  function eyes(g, r, style, p, look, scared, y) {
    y = y === undefined ? -.24 : y;
    if (scared && style !== 2) style = 0;
    [-.3, .28].forEach(function (s, i) {
      var x = r * s + look[0], z = r * y + look[1], big = Math.max(1.5, r * (scared ? .15 : .115)) * p;
      if (style === 3 || style === 5 && i) return line(g, COAL, Math.max(1.5, r * .06) * p, [[x - r * .12, z + r * .04], [x, z - r * .13], [x + r * .12, z + r * .04]], true);   // happy, or a wink
      if (style === 2) { dot(g, r * s, r * y, r * .2 * p, 'rgba(140,148,226,.8)'); dot(g, r * s, r * y, r * .18 * p, '#fff'); big = r * .1 * p; }
      if (style === 6) return heart(g, r * s, r * y, r * .16 * p, '#e0344f');
      dot(g, x, z, big, COAL);
      dot(g, x + big * .3 + look[0] * .3, z - big * .3 + look[1] * .3, big * .32, '#fff');
      if (style === 1) line(g, COAL, Math.max(1, r * .035) * p, [[x - r * .02, z - r * .05], [x + (i ? .19 : -.19) * r, z - r * .15]]);   // lashes
      if (style === 4) line(g, '#76503c', Math.max(1.5, r * .06) * p, [[r * (s - .12), r * (y - (i ? .26 : .19))], [r * (s + .12), r * (y - (i ? .19 : .26))]]);   // brows
    });
  }
  function carrot(g, r, p, long, side) {
    var tip = [r * long * p, r * (.02 + .16 * p)];
    g.save(); g.scale(side, 1);
    g.beginPath(); g.moveTo(-r * .06, -r * .13); g.quadraticCurveTo(r * .4 * long * p, -r * .06, tip[0], tip[1]);
    g.lineTo(-r * .04, r * .2); g.quadraticCurveTo(-r * .14, r * .03, -r * .06, -r * .13);
    g.fillStyle = '#ff9326'; g.fill();
    area(g, '#e9701a', [[-r * .09, r * .06], tip, [-r * .04, r * .2]]);
    [.2, .45].forEach(function (s) { line(g, 'rgba(180,80,10,.5)', Math.max(1, r * .035), [[r * s * long * p, -r * .04], [r * (s + .03) * long * p, r * .05]]); });
    g.restore();
  }
  function mouth(g, r, style, p, scared) {
    if (scared) return oval(g, 0, r * .48, r * .12 * p, r * .16 * p, COAL);
    if (style === 1) return line(g, COAL, Math.max(1.5, r * .06), [[-r * .3 * p, r * .38], [0, r * (.38 + .28 * p)], [r * .3 * p, r * .38]], true);
    if (style === 2) {   // a big grin with a tooth
      g.beginPath(); g.moveTo(-r * .32 * p, r * .36); g.quadraticCurveTo(0, r * .46, r * .32 * p, r * .36); g.quadraticCurveTo(0, r * (.4 + .5 * p), -r * .32 * p, r * .36);
      g.fillStyle = '#8c2f45'; g.fill();
      g.fillStyle = '#fff'; g.fillRect(-r * .07, r * .405, r * .13 * p, r * .11 * p);
      return;
    }
    if (style === 3) return line(g, COAL, Math.max(1.5, r * .055), [[-r * .08, r * .5], [r * .1, r * (.5 + .06 * p)], [r * .3 * p, r * .36]], true);   // a smirk
    if (style === 4) return [-1, 1].forEach(function (s) { line(g, COAL, Math.max(1, r * .045), [[0, r * .3], [s * r * .1, r * .46 * p], [s * r * .2, r * .33]], true); });   // w, for animals
    for (var i = -2; i <= 2; i++) dot(g, r * i * .17, r * (.5 - i * i * .048), Math.max(1, r * .055) * p, COAL);   // pieces of coal
  }
  function blush(g, r, p, color) { g.save(); g.globalAlpha = .4 * p; [-.54, .54].forEach(function (s) { oval(g, r * s, r * .13, r * .15, r * .09, color || '#ff7f9c'); }); g.restore(); }
  function faceOf(g, b, r, p, look, scared) {   // the face of a snowman: every part is chosen on its own
    var nose = pick(b, 4, 7), extra = pick(b, 6, 9), e = extra === 0 ? 0 : [0, 0, 1, 2, 3, 4, 5][pick(b, 3, 7)];
    if (pick(b, 7, 4)) blush(g, r, p(.4, .4));
    eyes(g, r, e, p(.1, .25), look, scared);
    mouth(g, r, extra === 1 ? 1 : pick(b, 5, 4), p(.35, .3), scared);
    if (extra === 1 && !scared) [-1, 1].forEach(function (s) {   // a moustache
      g.beginPath(); g.moveTo(0, r * .24); g.bezierCurveTo(s * r * .2, r * .12, s * r * .45 * p(.4, .3), r * .22, s * r * .5 * p(.4, .3), r * .1);
      g.bezierCurveTo(s * r * .5, r * .42, s * r * .15, r * .46, 0, r * .3); g.fillStyle = '#76503c'; g.fill();
    });
    var q = p(.25, .35);
    if (nose < 4) carrot(g, r, q, nose === 1 ? .5 : .88, nose === 2 ? -1 : 1);
    else if (nose === 4) { dot(g, 0, r * .08, r * .16 * q, '#e0344f'); dot(g, -r * .05, r * .02, r * .045 * q, 'rgba(255,255,255,.7)'); }
    else if (nose === 5) dot(g, 0, r * .06, Math.max(1.5, r * .08) * q, COAL);
    else area(g, '#ff9326', [[-r * .1 * q, -r * .02], [r * .1 * q, -r * .02], [0, r * .22 * q]]);
    q = p(.5, .3);
    if (extra === 0 && q) {   // sunglasses
      [-.3, .3].forEach(function (s) { oval(g, r * s, -r * .22, r * .24 * q, r * .18 * q, '#26263a'); line(g, 'rgba(255,255,255,.5)', r * .04, [[r * (s - .1), -r * .22], [r * (s + .02), -r * .32]]); });
      line(g, '#26263a', r * .06, [[-r * .85 * q, -r * .3], [r * .85 * q, -r * .3]]);
    } else if (extra === 2 && q) {   // round glasses
      [-.3, .28].forEach(function (s) { circle(g, r * s, -r * .24, r * .22 * q); g.strokeStyle = '#c4940f'; g.lineWidth = Math.max(1, r * .045); g.stroke(); });
      line(g, '#c4940f', Math.max(1, r * .045), [[-r * .09, -r * .25], [r * .07, -r * .25]]);
    }
  }
  function twig(g, width, points) {   // thinner towards its end
    for (var i = 1; i < points.length; i++) line(g, '#76503c', width * (1 - .28 * (i - 1)), [points[i - 1], points[i]]);
  }
  function arm(g, a, side, p, lift, mitten) {   // lift: 1 = up, -1 = hanging down
    var at = function (dx, dy) { return [side * a * (.84 + dx * p), a * (-.12 + dy * p * lift)]; }, width = Math.max(2, Math.min(7, a * .085));
    twig(g, width, [at(0, 0), at(.42, -.28), at(.82, lift > 0 ? -.36 : -.5)]);
    if (mitten) { var m = at(.86, lift > 0 ? -.42 : -.56); dot(g, m[0], m[1], a * .15 * p, mitten[0]); dot(g, m[0] - side * a * .13, m[1] - a * .06, a * .07 * p, mitten[0]); return; }
    twig(g, width * .6, [at(.42, -.28), at(.46, -.66)]);
    twig(g, width * .45, [at(.66, -.33), at(.86, -.58)]);
  }
  function neck(g, b, r, p) {
    var kind = pick(b, 8, 10), tint = TINTS[pick(b, 9, TINTS.length)];
    if (kind < 7) return scarf(g, 0, 0, r, p, tint, kind % 3);
    if (kind < 9) {   // bow tie
      [-1, 1].forEach(function (s) { area(g, tint[0], [[0, r * .98], [s * r * .42 * p, r * .8], [s * r * .42 * p, r * 1.18]]); line(g, tint[1], r * .05, [[s * r * .1, r * .98], [s * r * .28 * p, r * .98]]); });
      return dot(g, 0, r * .98, r * .1, tint[1]);
    }
    line(g, tint[0], r * .15, [[-r * .66 * p, r * .72], [0, r * 1.22], [r * .66 * p, r * .72]], true);   // a collar with a bell
    dot(g, 0, r * 1.08, r * .15 * p, '#c4940f'); dot(g, 0, r * 1.06, r * .13 * p, '#ffd34d'); dot(g, 0, r * 1.1, r * .035, COAL);
  }
  function scarf(g, x, y, r, p, tint, kind) {
    var at = function (dx, dy) { return [x + r * dx, y + r * dy]; };
    function curve(c, d) { g.quadraticCurveTo(c[0], c[1], d[0], d[1]); }
    g.save();
    g.globalAlpha = Math.min(1, p * 2);
    var drop = .2 + .8 * p, s = at(.16, .98);
    g.beginPath();   // the end that hangs down
    g.moveTo(s[0], s[1]);
    var t = at(.52, .9), u = at(.66, .9 + .9 * drop), v = at(.28, .98 + .9 * drop);
    g.lineTo(t[0], t[1]); g.lineTo(u[0], u[1]); g.lineTo(v[0], v[1]); g.closePath();
    g.fillStyle = tint[1]; g.fill();
    g.strokeStyle = tint[1]; g.lineWidth = Math.max(1, r * .06); g.lineCap = 'round';
    for (var i = 0; i < 4; i++) {   // fringe
      var fx = v[0] + (u[0] - v[0]) * (i + .5) / 4, fy = v[1] + (u[1] - v[1]) * (i + .5) / 4;
      g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + r * .02, fy + r * .16); g.stroke();
    }
    var a = at(-.78, .6), b = at(.78, .6), c = at(.7, .9), d = at(-.7, .9);
    function band() { g.beginPath(); g.moveTo(a[0], a[1]); curve(at(0, 1.12), b); curve(at(.86, .76), c); curve(at(0, 1.44), d); curve(at(-.86, .76), a); g.closePath(); }
    band(); g.fillStyle = tint[0]; g.fill();
    g.clip();
    g.strokeStyle = tint[2]; g.lineWidth = Math.max(1, r * .09);
    if (kind === 1) [-.6, -.38, -.13, .13, .38, .6].forEach(function (dx, i) { dot(g, x + r * dx, y + r * (1.02 - dx * dx * .5 + (i % 2 ? .07 : -.05)), r * .055, tint[2]); });   // dots
    if (!kind) [-.45, -.05, .35].forEach(function (dx) {
      var top = at(dx, .7), low = at(dx + .1, 1.3);
      g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(low[0], low[1]); g.stroke();
    });
    g.restore();
  }
  function hat(g, b, r, up, p) {
    var pom, kind = pick(b, 17, 9), tint = TINTS[pick(b, 18, TINTS.length)], x = 0, y = up;
    g.save();
    g.globalAlpha = p;
    g.translate(x + r * .06, y - r * .8 - r * .4 * (1 - p));
    g.rotate(.13);
    if (kind === 0) {   // top hat
      g.fillStyle = '#34354d';
      g.beginPath(); g.ellipse(0, 0, r * .92, r * .17, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(-r * .54, 0); g.lineTo(-r * .48, -r * .76); g.quadraticCurveTo(0, -r * .9, r * .48, -r * .76); g.lineTo(r * .54, 0);
      g.quadraticCurveTo(0, r * .14, -r * .54, 0); g.fill();
      g.fillStyle = tint[0];
      g.beginPath(); g.moveTo(-r * .535, -r * .06); g.quadraticCurveTo(0, r * .08, r * .535, -r * .06); g.lineTo(r * .52, -r * .25);
      g.quadraticCurveTo(0, -r * .11, -r * .52, -r * .25); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = r * .09; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-r * .33, -r * .34); g.lineTo(-r * .3, -r * .66); g.stroke();
      return g.restore();
    }
    if (kind === 3) {   // party hat
      area(g, tint[0], [[-r * .42, r * .02], [r * .42, r * .02], [0, -r * .95]]);
      [[-.12, -.18], [.14, -.32], [-.03, -.55], [.24, -.06]].forEach(function (c) { dot(g, r * c[0], r * c[1], r * .06, tint[2]); });
      line(g, tint[2], r * .1, [[-r * .42, r * .02], [0, r * .14], [r * .42, r * .02]], true);
      spark(g, 0, -r * .98, r * .17, '#ffc93d');
      return g.restore();
    }
    if (kind === 4) {   // earmuffs
      g.rotate(-.13);
      g.beginPath(); g.arc(0, r * .74, r * 1.02, Math.PI * 1.06, Math.PI * 1.94); g.strokeStyle = tint[1]; g.lineWidth = r * .12; g.lineCap = 'round'; g.stroke();
      [-1, 1].forEach(function (s) { oval(g, s * r * .98, r * .74, r * .2, r * .29, tint[0]); oval(g, s * r * 1.01, r * .7, r * .1, r * .17, tint[2]); });
      return g.restore();
    }
    if (kind === 5) {   // crown
      area(g, '#ffc93d', [[-r * .5, r * .06], [-r * .56, -r * .46], [-r * .26, -r * .16], [0, -r * .58], [r * .26, -r * .16], [r * .56, -r * .46], [r * .5, r * .06]]);
      line(g, '#e0a21c', r * .1, [[-r * .5, r * .04], [0, r * .14], [r * .5, r * .04]], true);
      [[-.56, -.46], [0, -.58], [.56, -.46]].forEach(function (c, i) { dot(g, r * c[0], r * c[1], r * .08, i === 1 ? '#e0344f' : '#3f8fe0'); });
      return g.restore();
    }
    if (kind === 6) {   // bucket
      area(g, tint[0], [[-r * .56, r * .06], [r * .56, r * .06], [r * .42, -r * .68], [-r * .42, -r * .68]]);
      line(g, tint[1], r * .1, [[-r * .57, r * .05], [0, r * .14], [r * .57, r * .05]], true); line(g, tint[2], r * .06, [[-r * .3, -r * .1], [-r * .25, -r * .52]]);
      g.beginPath(); g.arc(0, r * .02, r * .6, .5, Math.PI - .5); g.strokeStyle = 'rgba(80,80,100,.5)'; g.lineWidth = r * .04; g.stroke();
      return g.restore();
    }
    if (kind === 7) {   // holly
      [-1, 1].forEach(function (s) { oval(g, s * r * .27, -r * .1, r * .3, r * .13, '#238270', s * -.35); line(g, '#b8ecdf', r * .03, [[s * r * .08, -r * .04], [s * r * .46, -r * .16]]); });
      [[-.07, -.05], [.09, -.06], [0, -.18]].forEach(function (c) { dot(g, r * c[0], r * c[1], r * .09, '#e0344f'); dot(g, r * (c[0] - .03), r * (c[1] - .03), r * .025, '#fff'); });
      return g.restore();
    }
    if (kind === 8) {   // cap
      g.rotate(-.13);
      oval(g, r * .62, r * .08, r * .5, r * .1, tint[1], .08);
      g.beginPath(); g.moveTo(-r * .66, r * .1); g.bezierCurveTo(-r * .66, -r * .72, r * .66, -r * .72, r * .66, r * .1); g.closePath(); g.fillStyle = tint[0]; g.fill();
      dot(g, 0, -r * .5, r * .07, tint[1]); spark(g, r * .1, -r * .16, r * .15, tint[2]);
      return g.restore();
    }
    g.beginPath(); g.moveTo(-r * .68, r * .08);
    if (kind === 1) {   // Santa hat, its tip hanging to the side
      g.bezierCurveTo(-r * .6, -r * .75, r * .1, -r * 1.12, r * .86, -r * .5);
      g.quadraticCurveTo(r * .5, -r * .56, r * .68, r * .08);
      g.fillStyle = '#e0344f'; pom = [r * .88, -r * .42];
    } else {            // woolly hat
      g.bezierCurveTo(-r * .66, -r * .95, r * .66, -r * .95, r * .68, r * .08);
      g.fillStyle = tint[0]; pom = [0, -r * .74];
    }
    g.quadraticCurveTo(0, r * .2, -r * .68, r * .08); g.fill();
    if (kind === 2) {
      g.save(); g.clip();
      g.strokeStyle = tint[2]; g.lineWidth = r * .1;
      g.beginPath(); g.moveTo(-r * .7, -r * .26); g.quadraticCurveTo(0, -r * .1, r * .7, -r * .26); g.stroke();
      g.restore();
    } else {
      g.strokeStyle = 'rgba(150,20,45,.35)'; g.lineWidth = r * .04; g.lineCap = 'round';
      g.beginPath(); g.moveTo(r * .5, -r * .5); g.quadraticCurveTo(r * .3, -r * .42, r * .26, -r * .24); g.stroke();
    }
    g.strokeStyle = 'rgba(150,140,215,.7)'; g.lineWidth = r * .3; g.lineCap = 'round';   // the brim: a lilac rim, then the colour
    function brim() { g.beginPath(); g.moveTo(-r * .62, r * .02); g.quadraticCurveTo(0, r * .18, r * .62, r * .02); g.stroke(); }
    brim(); g.strokeStyle = kind === 1 ? '#fff' : tint[1]; g.lineWidth = r * .25; brim();
    dot(g, pom[0], pom[1], r * .19, 'rgba(150,140,215,.7)'); dot(g, pom[0], pom[1], r * .165, kind === 1 ? '#fff' : tint[2]);
    g.restore();
  }
  function buttons(g, b, a, p) {
    var kind = pick(b, 10, 5), tint = TINTS[pick(b, 11, TINTS.length)], count = 2 + pick(b, 12, 3);
    for (var i = 0; i < count; i++) {
      var y = a * (-.3 + i * (count > 3 ? .27 : .36)), s = Math.max(1.6, Math.min(9, a * .08)) * p(.2 + i * .08, .25);
      if (!s) continue;
      if (kind === 3) heart(g, 0, y, s * 1.2, tint[0]); else if (kind === 4) spark(g, 0, y, s * 1.3, '#ffc93d');
      else { dot(g, 0, y, s, kind ? kind === 1 ? tint[0] : tint[1] : COAL); dot(g, s * .3, y - s * .35, s * .25, '#fff'); }
    }
  }

  // colour in the snow itself, inside the outline (called with the outline as clip)
  function paintSnow(g, b, r) {
    var as = b.as.split(':'), f = as[1], part = as[0], p = ease(b.since, 0, .7), tint = null;
    if (b.kind === 'heart') tint = f === 'heart' && part === 'letter' ? 'rgba(236,60,100,.8)' : 'rgba(255,140,175,.5)';
    else if (b.kind === 'star') tint = 'rgba(255,214,84,.62)';
    else if (f === 'tree') tint = 'rgba(70,160,120,.72)';
    else if (f === 'caterpillar') tint = as[2] ? 'rgba(120,200,110,.6)' : 'rgba(170,222,120,.6)';
    else if (f === 'robot') tint = 'rgba(150,170,195,.55)';
    else if (f === 'bear') tint = 'rgba(190,140,100,.5)';
    if (tint) { g.globalAlpha = p; g.fillStyle = tint; g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); }
    g.globalAlpha = p;
    if (f === 'gnome' && part === 'head') { g.fillStyle = TINTS[pick(b, 9, 6)][0]; g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 1.02); }
    else if (part === 'body' && b.kind === 'cube' || b.as === 'base:man' && b.kind === 'cube' || b.as === 'alone:cube') {   // a present
      tint = TINTS[pick(b, 9, 6)];
      g.fillStyle = tint[2]; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = tint[0]; g.fillRect(-r * .13, -r, r * .26, r * 2); g.fillRect(-r, -r * .13, r * 2, r * .26);
    }
    g.globalAlpha = 1;
  }
  function outfit(g, b) {   // what sticks out or lies on top
    var as = b.as.split(':'), part = as[0], f = as[1], scared = b.look.slice(-1) === '!', a = parseInt(b.look, 10) * Math.PI / 6;
    var p = function (delay, length) { return ease(b.since, delay, length); }, r = b.r, top = 0, s, q = p(0, .5);
    for (s = -9; s <= 9; s++) top = Math.max(top, extent(b, s * STEP - Math.PI / 2) * Math.cos(s * STEP));   // a hat lies on the highest snow, not in a dent
    if (b.form) { for (s = 0, r = 0; s < N; s++) r += b.form[s] / N; r *= b.r; }   // a carved ball has less room
    var look = b.look ? [Math.cos(a) * r * .07, Math.sin(a) * r * .07] : [0, 0], up = r - top, tint = TINTS[pick(b, 9, TINTS.length)];
    if (part === 'letter' && f !== 'heart') return letter(g, f, r * .5, p(.1, .7), tint);
    if (part === 'letter' || b.as === 'alone:heart') return oval(g, -r * .42, -r * .42, r * .16 * q, r * .1 * q, 'rgba(255,255,255,.75)', -.6);
    if (b.as === 'alone:star') { eyes(g, r, 0, p(.1, .25), look, scared, -.06); blush(g, r, q); return mouth(g, r * .8, 1, p(.3, .3), scared); }
    if (f === 'cube') return bow(g, 0, -top, r, q, tint);
    if (f === 'tree') {
      if (b.kind === 'star') return;
      [[-.32, .28], [.05, .36], [.36, .22], [-.1, -.12], [.17, -.3]].forEach(function (c, i) { dot(g, r * c[0], r * c[1], r * .09 * p(.2 + i * .1, .25), TINTS[(i + pick(b, 14, 8)) % 8][0]); });
      line(g, 'rgba(255,240,180,.9)', Math.max(1, r * .035), [[-r * .5 * q, r * .05], [0, r * .26], [r * .5 * q, r * .02]], true);
      if (part === 'head' || part === 'alone') spark(g, 0, -top, r * .26 * q, '#ffc93d');
      return;
    }
    if (f === 'bear' && part === 'ear') return oval(g, 0, 0, r * .5 * q, r * .5 * q, '#ff9fb5');
    if (part === 'head' || part === 'face') {
      if (f === 'man') { if ((s = p(.5, .5))) neck(g, b, r, s); faceOf(g, b, r, p, look, scared); if (as[2] && (s = p(.15, .5))) hat(g, b, r, up, s); return; }
      if (f === 'love') { eyes(g, r, 6, p(.1, .3), look, false, -.12); blush(g, r, q, '#e0344f'); mouth(g, r, 1, p(.3, .3), scared); if ((s = p(.5, .5))) neck(g, b, r, s); return; }
      if (f === 'robot') {
        line(g, '#6d7a90', r * .07, [[0, up - r], [0, up - r - r * .4 * q]]); dot(g, 0, up - r - r * .45 * q, r * .12 * q, '#ff5a6e');
        g.fillStyle = '#2b3348'; g.fillRect(-r * .58 * q, -r * .42, r * 1.16 * q, r * .48);
        [-.28, .28].forEach(function (x) { g.fillStyle = scared ? '#ff8a5a' : '#6df0ff'; g.fillRect(r * (x - .1) + look[0], -r * .28 + look[1], r * .2 * q, r * (scared ? .26 : .18)); });
        g.fillStyle = '#6d7a90'; for (s = -2; s <= 2; s++) g.fillRect(r * (s * .14 - .045), r * .26, r * .09, r * .24 * p(.3, .3));
        [-1, 1].forEach(function (x) { dot(g, x * r * .84, 0, r * .12 * q, '#6d7a90'); });
        return;
      }
      if (f === 'gnome') {
        g.beginPath(); g.moveTo(-r * .62, r * .1); g.quadraticCurveTo(-r * .55, r * (.3 + .8 * q), 0, r * (.35 + 1.1 * q)); g.quadraticCurveTo(r * .55, r * (.3 + .8 * q), r * .62, r * .1); g.quadraticCurveTo(0, r * .34, -r * .62, r * .1);
        g.fillStyle = '#fff'; g.fill(); g.strokeStyle = 'rgba(150,140,215,.6)'; g.lineWidth = Math.max(1, r * .03); g.stroke();
        eyes(g, r * .8, 0, p(.2, .25), look, scared, -.02); dot(g, 0, r * .2, r * .17 * q, '#ffb59a');
        return dot(g, 0, -top, r * .15 * q, '#fff');
      }
      if (f === 'bear') { oval(g, 0, r * .3, r * .4 * q, r * .3 * q, '#fff'); eyes(g, r, 0, p(.1, .25), look, scared, -.16); oval(g, 0, r * .16, r * .13 * q, r * .1 * q, COAL); blush(g, r, q); return mouth(g, r * .9, 4, p(.3, .3), scared); }
      if (f === 'caterpillar') { [-1, 1].forEach(function (x) { line(g, '#5a8f4e', r * .07, [[x * r * .3, up - r * .85], [x * r * .36, up - r * 1.2], [x * r * .6 * q, up - r * (1 + .4 * q)]], true); dot(g, x * r * .6 * q, up - r * (1 + .4 * q), r * .11, '#de4a65'); }); eyes(g, r, 2, p(.1, .25), look, scared, -.14); blush(g, r, q); return mouth(g, r, 1, p(.3, .3), scared); }
      return;
    }
    if (part !== 'body') return;
    if (f === 'man' || f === 'love' || f === 'gnome') {
      var pose = pick(b, 15, 4), mitten = pick(b, 16, 3) ? null : tint;
      if (q) [-1, 1].forEach(function (x) { arm(g, r, x, q, pose === 1 || pose === 2 && x < 0 ? -1 : 1, mitten); });
      if (f === 'gnome') { g.save(); outlined(g, b, 0, 0, 0); g.clip(); g.fillStyle = '#76503c'; g.fillRect(-r * 1.1, r * .16, r * 2.2, r * .2); g.fillStyle = '#ffd34d'; g.fillRect(-r * .16, r * .12, r * .32 * q, r * .28); g.restore(); return; }
      if (b.kind !== 'cube') buttons(g, b, r, p);
      return;
    }
    if (f === 'robot') {
      [-1, 1].forEach(function (x) { line(g, '#6d7a90', r * .13, [[x * r * .86, -r * .1], [x * r * (.86 + .4 * q), r * .12], [x * r * (.86 + .55 * q), -r * .3 * q]]); dot(g, x * r * (.86 + .55 * q), -r * .36 * q, r * .13 * q, '#ff5a6e'); });
      g.fillStyle = '#2b3348'; g.fillRect(-r * .45 * q, -r * .3, r * .9 * q, r * .62);
      ['#ff5a6e', '#ffd34d', '#6df0a0'].forEach(function (c, i) { dot(g, r * (i - 1) * .26, -r * .1, r * .08 * p(.2 + i * .1, .25), c); });
      return line(g, '#6df0ff', Math.max(1, r * .05), [[-r * .32 * q, r * .18], [-r * .1, r * .18], [0, r * .04], [r * .08, r * .24], [r * .14, r * .16], [r * .32 * q, r * .16]]);
    }
  }
  function bow(g, x, y, r, p, tint) {
    [-1, 1].forEach(function (s) { oval(g, x + s * r * .26 * p, y - r * .14, r * .27 * p, r * .15 * p, tint[1], s * -.45); oval(g, x + s * r * .27 * p, y - r * .14, r * .15 * p, r * .07 * p, tint[2], s * -.45); });
    dot(g, x, y - r * .05, r * .12 * p, tint[0]);
  }
  function letter(g, which, s, p, tint) {   // pressed into the snow, written stroke by stroke
    var strokes = which === 'I' ? [[[0, -1], [0, 1]], [[-.45, -1], [.45, -1]], [[-.45, 1], [.45, 1]]] : [[[-.5, 1], [-.5, -1]], [[-.5, -1], [.15, -1], [.55, -.8], [.62, -.5], [.55, -.2], [.15, 0], [-.5, 0]], [[.05, 0], [.62, 1]]];
    [[s * .06, 'rgba(255,255,255,.95)', .5], [0, '#c23652', .42], [-s * .035, '#de4a65', .32]].forEach(function (layer) {
      strokes.forEach(function (st, i) {
        var part = Math.max(0, Math.min(1, p * strokes.length - i)), n = (st.length - 1) * part, points = [];
        if (!part) return;
        for (var j = 0; j <= Math.floor(n); j++) points.push(st[j]);
        if (n % 1) { var a = st[Math.floor(n)], c = st[Math.floor(n) + 1]; points.push([a[0] + (c[0] - a[0]) * (n % 1), a[1] + (c[1] - a[1]) * (n % 1)]); }
        line(g, layer[1], s * layer[2], points.map(function (q) { return [q[0] * s, q[1] * s + layer[0]]; }));
      });
    });
  }

  /* ---- mouse and touch: the browser itself knows what is under the pointer, so nothing runs while nobody plays ---- */
  var stroke = null, poke = null;   // stroke: the cursor at a ball, poke: a finger that started at the edge of one
  function down(e) {
    if (grab || poke || e.button) return;
    var at = foot.getBoundingClientRect(), x = e.clientX - at.left, y = e.clientY - at.top, b = e.target.ball;
    e.preventDefault();
    if (b) {
      if (balls.indexOf(b) < 0) return;
      if (stroke && stroke.b === b && stroke.since && e.timeStamp - stroke.since < 500) { b.form = stroke.saved; reshaped(b); }   // it was only on its way to grab the ball
      if (e.pointerType !== 'mouse' && b.r >= 22 && Math.hypot(x - b.x, y - b.y) > extent(b, Math.atan2(y - b.y, x - b.x)) - Math.max(8, b.r * .16)) {
        poke = { b: b, id: e.pointerId, x: x, y: y, on: false };
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
        return;
      }
    } else {
      var r = Math.sqrt(take(x, Math.PI * 81 / PACK, 9) * PACK / Math.PI);
      if (r < 4) return;   // scraped bare: nothing to pick up here
      b = make(x, Math.min(y, -snow[col(x)] - r + 2), r);
      if (!go([b], 0, 0) || crowded(b, [])) return remove(b);   // no room between the balls lying here
    }
    seize(b, x, y, e);
  }
  function seize(b, x, y, e) {
    stroke = null;
    var low = lies(b), group = above(b);   // whatever stands on it comes along: a snowman can be carried around
    loose(b);
    group.forEach(function (o, i) { o.hand = true; o.awake = false; o.vx = o.vy = 0; o.level = i; });
    doomed = doomed.filter(function (d) { return group.indexOf(d.b) < 0; });
    b.low = low; held = b;
    dress();
    grab = { group: group, id: e.pointerId, x: e.clientX, y: e.clientY, ox: b.x - x, oy: b.y - y, dust: 0, trail: [] };
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}   // the cards under the hand do not react (and cost nothing) meanwhile
    wake();
  }
  function along(b, x0, y0, x1, y1) {   // presses along the way of the hand, so that quick moves leave no gaps
    var way = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(way / 4) || 1, hit = false;
    for (var i = 1; i <= n; i++) hit = press(b, x0 + (x1 - x0) * i / n - b.x, y0 + (y1 - y0) * i / n - b.y, way / n) || hit;
    if (hit) { b.touched = true; lookSoon(); }
    return hit;
  }
  function bump(e) {   // Rubbing the cursor along the edge of a ball, without a button, shapes it. One that is quick or on its way to the middle glides over it.
    var b = e.target.ball;
    if (!b || b.awake || b.hand || b.r < 22) { stroke = null; return; }
    var at = foot.getBoundingClientRect(), x = e.clientX - at.left, y = e.clientY - at.top, d = Math.hypot(x - b.x, y - b.y), edge = extent(b, Math.atan2(y - b.y, x - b.x));
    if (!stroke || stroke.b !== b) {   // just arrived: how fast is not known yet
      stroke = { b: b, saved: b.form && b.form.slice(), since: 0, x: x, y: y, t: e.timeStamp, way: 0, over: edge - d > 14 };
      return;
    }
    var way = Math.hypot(x - stroke.x, y - stroke.y), speed = way / Math.max(4, e.timeStamp - stroke.t);   // px per ms
    if (d >= edge) stroke.over = false; else if (speed > .6 || edge - d > Math.max(12, b.r * .3)) stroke.over = true; else stroke.way += way;
    if (!stroke.over && d < edge && stroke.way > 10 && along(b, stroke.x, stroke.y, x, y) && !stroke.since) stroke.since = e.timeStamp;
    stroke.x = x; stroke.y = y; stroke.t = e.timeStamp;
  }
  function finger(e) {
    var at = foot.getBoundingClientRect(), x = e.clientX - at.left, y = e.clientY - at.top, b = poke.b, dx = x - poke.x, dy = y - poke.y, d = Math.hypot(dx, dy);
    if (balls.indexOf(b) < 0) { poke = null; return; }
    if (!poke.on) {
      if (d < 6) return;
      var ox = b.x - poke.x, oy = b.y - poke.y;
      if ((dx * ox + dy * oy) / d / (Math.hypot(ox, oy) || 1) < .6) { ox = poke.x; oy = poke.y; poke = null; seize(b, ox, oy, e); return; }   // not towards the middle: it wants to carry it
      poke.on = true;
    }
    along(b, poke.x, poke.y, x, y);
    poke.x = x; poke.y = y;
  }
  function move(e) {
    if (poke && e.pointerId === poke.id) return finger(e);
    if (!grab) return e.pointerType === 'mouse' && !e.buttons && !poke ? bump(e) : undefined;
    if (e.pointerId !== grab.id) return;
    if (e.pointerType === 'mouse' && !e.buttons) return up(e);
    grab.x = e.clientX; grab.y = e.clientY;
    wake();
  }
  function up(e) {
    if (poke && e.pointerId === poke.id) { poke = null; return; }
    if (!grab || e.pointerId !== grab.id) return;
    var b = held, now = performance.now();
    if (e.type === 'pointerup') { grab.x = e.clientX; grab.y = e.clientY; }
    carry();
    // The speed of the ball itself in the last moment is the throw, so setting it down on another one never smashes it.
    var t = grab.trail.filter(function (p) { return now - p.t < 100; }), a = t[0], z = t[t.length - 1], secs = Math.max(.016, (z.t - a.t) / 1000);
    var vx = Math.max(-2200, Math.min(2200, (z.x - a.x) / secs)), vy = Math.max(-2200, Math.min(2200, (z.y - a.y) / secs));
    grab.group.forEach(function (o) { loose(o); o.hand = false; o.awake = true; o.vx = vx; o.vy = vy; });
    held = grab = null;
    if (balls.length > 20) {   // the oldest one that carries nothing crumbles
      var old = balls.filter(function (o) { return o !== b && !riders(o).length; })[0];
      if (old) splat(old);
    }
    wake();
  }

  function frame(now) {
    raf = 0;
    var dt = last && now - last < 100 ? Math.min((now - last) / 1000, .05) : 1 / 60; last = now; time += dt;
    if (held) carry();
    if (doomed.length) {
      var due = doomed.filter(function (d) { return d.at <= time; });
      doomed = doomed.filter(function (d) { return d.at > time; });
      due.forEach(function (d) { if (balls.indexOf(d.b) >= 0) splat(d.b); });
    }
    // the one in front moves first, so that balls flying together do not get in each other's way
    var up = balls.some(function (b) { return b.awake && b.vy < 0; }) ? -1 : 1;
    balls.filter(function (b) { return b.awake; }).sort(function (a, b) { return (b.y - a.y) * up; }).forEach(function (b) { if (b.awake && balls.indexOf(b) >= 0) fly(b, dt); });
    balls.forEach(function (b) { if (b.goal) settleForm(b); });
    heaps = heaps.filter(function (h) { var more = Math.min(h.left, h.area * dt / .6); add(h.x, more, h.spread); return (h.left -= more) > .01; });
    relax();
    watch();
    balls.forEach(showBall);
    if (to >= from) drawPile();
    if (doomed.length || heaps.length || balls.some(function (b) { return b.awake || b.dirty || b.goal; })) wake();
    if (!raf && outline) drawStrip();
  }
  function build() {
    skin = lumps(); light = [shading(), footlight()];
    stage = document.createElement('div'); pile = document.createElement('canvas'); strip = document.createElement('div'); pctx = pile.getContext('2d');
    stage.setAttribute('aria-hidden', 'true');
    stage.style.cssText = 'position:absolute;left:0;bottom:calc(100% - ' + OVER + 'px);width:100%;height:' + (HIGH + OVER) + 'px;overflow:hidden;pointer-events:none;z-index:1000;cursor:grabbing;user-select:none;-webkit-user-select:none';
    pile.style.cssText = 'position:absolute;left:0;top:' + (HIGH - ROOM) + 'px;width:100%;height:' + (ROOM + OVER) + 'px;pointer-events:none;z-index:900;max-width:none';
    strip.style.cssText = 'position:absolute;left:0;top:' + (HIGH - ROOM) + 'px;width:100%;height:' + (ROOM + 12) + 'px;pointer-events:auto;touch-action:none;cursor:grab;clip-path:inset(100%)';
    stage.appendChild(strip); stage.appendChild(pile);
    if (getComputedStyle(foot).position === 'static') foot.style.position = 'relative';
    foot.appendChild(stage);
    // footer on the screen already (short pages): no snow on it yet, it piles up once the first flakes are down there
    var top = foot.getBoundingClientRect().top;
    bare = top < innerHeight;
    if (bare) setTimeout(snowing, Math.max(0, top) / 70 * 1000);
    new ResizeObserver(function () {
      var W = Math.round(foot.getBoundingClientRect().width);
      if (W && W !== wide) shape(W);
    }).observe(foot);
    new IntersectionObserver(function (list) {
      footSeen = list[list.length - 1].isIntersecting;
      if (footSeen && lacking) snowing();   // what fell while nobody looked is added at once
    }, { rootMargin: '300px' }).observe(foot);
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('pointerout', function (e) { if (stroke && !(e.relatedTarget && e.relatedTarget.ball === stroke.b)) stroke = null; });
    ['mousedown', 'contextmenu', 'dragstart'].forEach(function (type) { stage.addEventListener(type, function (e) { e.preventDefault(); }); });
    stage.addEventListener('click', function (e) { e.stopPropagation(); });   // playing is not a click on the page
  }
  function start() {
    document.body.appendChild(sky);
    fall = startSnowfall();
    resize();
    foot = document.querySelector('footer.u-footer');
    if (foot) build();
    addEventListener('resize', function () {
      resize();
      if (foot && wide && sharp !== Math.min(window.devicePixelRatio || 1, 1.5)) fit();
    });
    seen = scrollY;
    addEventListener('scroll', function () {
      var by = scrollY - seen; seen = scrollY;
      if (by) fall({ scrolled: by });
      if (held) wake();
    }, { passive: true });
    document.addEventListener('transitionstart', function (e) {
      if (!e.target.classList || !e.target.classList.contains('u-carousel-item')) return;
      if (e.propertyName !== 'transform' || !e.target.classList.contains('u-active')) return;   // the outgoing one
      fall({ glide: (e.target.classList.contains('u-carousel-item-left') ? -1 : 1) * e.target.clientWidth, ms: (parseFloat(getComputedStyle(e.target).transitionDuration) || .6) * 1000 });
    }, true);
  }
  // after the page is loaded and the cards are there, so the snow does not slow them down
  var loaded = new Promise(function (ok) { if (document.readyState === 'complete') ok(); else window.addEventListener('load', ok); });
  Promise.all([window.blobiGridReady, Promise.race([loaded, new Promise(function (ok) { setTimeout(ok, 4000); })]), window.blobiParsed]).then(function () { return window.blobiGridAll; }).then(function () { setTimeout(start, 300); });
})();
