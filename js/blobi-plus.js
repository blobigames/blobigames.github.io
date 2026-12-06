/* Blobigames search (with category filters) + Meine Spiele (favourites + recently played) + link to the new site.
   One file for both sites. To add it to a page, put this one line in the page's head
   (Nicepage: Site Settings > HTML in <head>), and remove an older copy of the search script if the page has one:
     <script src="https://blobigames.github.io/js/blobi-plus.js" defer></script>
   It reads the games from the page itself: game cards that link to blobigames.short.gy, so new games are picked up automatically. */
(function () {
'use strict';
if (window.blobiPlusLoaded) return;
window.blobiPlusLoaded = true;

var style = document.createElement('style');
style.textContent = "  /* BLOBIGAMES SUCHE - places itself in the header, reads all games + pictures from the page */\n  :root {\n    --bs-bg: #ffffff;        /* field + dropdown background */\n    --bs-text: #1d1d1f;      /* text colour                 */\n    --bs-muted: #6b6b76;     /* descriptions, icon          */\n    --bs-accent: #e8508f;    /* focus ring + highlight      */\n    --bs-border: #d9d9e0;\n    --bs-hover: #f3eff6;     /* selected result row         */\n    --bs-height: 42px;       /* height of the search field  */\n  }\n  .bs-slot { z-index: 20; box-sizing: border-box; }\n  .bs-slot.bs-center { position: absolute; left: 50%; top: 50%; margin: 0; transform: translate(-50%, -50%); }\n  .bs-slot.bs-row { position: relative; clear: both; width: min(520px, calc(100% - 24px)); margin: 4px auto 12px; }\n  .bs-wrap { position: relative; width: 100%; font-family: inherit; }\n  .bs-wrap .bs-icon { position: absolute; left: 14px; top: 50%; width: 18px; height: 18px;\n    transform: translateY(-50%); color: var(--bs-muted); pointer-events: none; }\n  .bs-wrap input.bs-input { box-sizing: border-box; width: 100%; height: var(--bs-height); margin: 0;\n    padding: 0 14px 0 42px; border: 2px solid var(--bs-border); border-radius: 999px;\n    background: var(--bs-bg); color: var(--bs-text); font: inherit; font-size: 16px;\n    outline: none; -webkit-appearance: none; appearance: none; transition: border-color .15s, box-shadow .15s; }\n  .bs-wrap input.bs-input::placeholder { color: var(--bs-muted); opacity: 1; }\n  .bs-wrap input.bs-input:focus { border-color: var(--bs-accent); box-shadow: 0 0 0 4px rgba(232, 80, 143, .2); }\n  .bs-results { position: fixed; z-index: 2147483000; display: none; box-sizing: border-box; padding: 6px;\n    overflow-y: auto; background: var(--bs-bg); border: 1px solid var(--bs-border); border-radius: 14px;\n    box-shadow: 0 14px 36px rgba(0, 0, 0, .2); font-family: inherit; text-align: left; }\n  .bs-results.bs-open { display: block; }\n  .bs-results a.bs-item { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 10px;\n    color: var(--bs-text) !important; text-decoration: none !important; cursor: pointer; }\n  .bs-results a.bs-item.bs-active { background: var(--bs-hover); }\n  .bs-results .bs-thumb { flex: none; width: 52px; height: 52px; border-radius: 10px; object-fit: cover;\n    background: var(--bs-hover); }\n  .bs-results .bs-letter { display: flex; align-items: center; justify-content: center;\n    color: #fff; font-weight: 800; font-size: 22px; }\n  .bs-results .bs-txt { flex: 1; min-width: 0; }\n  .bs-results .bs-title { font-weight: 700; font-size: 15px; line-height: 1.25; }\n  .bs-results .bs-title mark { background: none; color: var(--bs-accent); }\n  .bs-results .bs-sub { font-size: 12.5px; line-height: 1.35; color: var(--bs-muted);\n    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  .bs-results .bs-empty { padding: 12px; font-size: 14px; color: var(--bs-muted); }\n  .bs-results .bs-label { display: flex; justify-content: space-between; align-items: baseline; padding: 8px 10px 2px;\n    font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--bs-muted); }\n  .bs-results .bs-labellink { border: 0; background: none; padding: 0; margin: 0; cursor: pointer; font: inherit; font-size: 12px;\n    font-weight: 600; letter-spacing: 0; text-transform: none; color: var(--bs-muted); text-decoration: underline; }\n  .bs-results .bs-labellink:hover { color: var(--bs-accent); }\n  .bs-results .bs-chips { position: sticky; top: -6px; z-index: 1; display: flex; gap: 6px; margin: -6px -6px 4px;\n    padding: 8px 8px 8px; overflow-x: auto; background: var(--bs-bg); border-bottom: 1px solid var(--bs-hover);\n    scrollbar-width: none; -webkit-overflow-scrolling: touch; }\n  .bs-results .bs-chips::-webkit-scrollbar { display: none; }\n  @media (min-width: 576px) { .bs-results .bs-chips { flex-wrap: wrap; overflow: visible; } }\n  @media (max-width: 575px) { .bs-results .bs-chips { -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent);\n    mask-image: linear-gradient(90deg, #000 85%, transparent); padding-right: 32px; } }\n  .bs-results .bs-chip { flex: none; margin: 0; border: 0; border-radius: 999px; padding: 5px 10px; cursor: pointer;\n    background: #ffe3ea; color: #b0124c; font: inherit; font-size: 13px; font-weight: 600; line-height: 1.25;\n    white-space: nowrap; transition: background .15s; -webkit-tap-highlight-color: transparent; }\n  .bs-results .bs-chip:hover { background: #ffc5d3; }\n  .bs-results .bs-chip[aria-pressed=\"true\"] { background: var(--bs-accent); color: #fff; }\n  .bs-results .bs-chip:focus-visible { outline: 2px solid var(--bs-accent); outline-offset: 2px; }\n  .bs-results .bs-chip .bs-n { margin-left: 4px; font-size: 11.5px; opacity: .7; }\n  .bs-fab { position: fixed; right: 18px; bottom: 18px; z-index: 2147482000; width: 54px; height: 54px;\n    border: 0; border-radius: 50%; background: var(--bs-accent); color: #fff; cursor: pointer;\n    box-shadow: 0 6px 18px rgba(0, 0, 0, .25); display: flex; align-items: center; justify-content: center; }\n  .bs-fab svg { width: 24px; height: 24px; }\n  .bs-float { position: fixed; top: 14px; left: 50%; z-index: 2147482500; display: none;\n    width: min(560px, calc(100vw - 24px)); transform: translateX(-50%); }\n  .bs-float.bs-open { display: block; }\n  .bs-float input.bs-input { box-shadow: 0 10px 30px rgba(0, 0, 0, .25); }\n\n  /* MEINE SPIELE - one slim row under the header: my games (favourites + recently played) and the link to the new site */\n  .bm-section { box-sizing: border-box; width: 100%; padding: 8px 0; background: #fde8ee; font-family: inherit; color: #1d1530; }\n  .bm-section[hidden] { display: none !important; }\n  .bm-section * { box-sizing: border-box; }\n  .bm-inner { display: flex; align-items: center; gap: 10px; width: min(1140px, calc(100% - 24px)); margin: 0 auto; }\n  .bm-label { flex: none; font-size: 13px; font-weight: 700; color: #6b5f7d; }\n  .bm-pills { display: flex; gap: 6px; min-width: 0; flex: 1; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; }\n  .bm-pills::-webkit-scrollbar { display: none; }\n  .bm-section a.bm-pill { flex: none; display: inline-flex; align-items: center; gap: 6px; max-width: 190px; padding: 3px 10px 3px 3px;\n    border-radius: 999px; background: rgba(255, 255, 255, .7); color: #1d1530 !important; text-decoration: none !important;\n    font-size: 13px; line-height: 1.2; transition: background .15s; }\n  .bm-section a.bm-pill:hover { background: #fff; }\n  .bm-pill img, .bm-pill .bm-dot { flex: none; width: 26px; height: 26px; border-radius: 50%; object-fit: cover; margin: 0; }\n  .bm-pill .bm-dot { display: inline-flex; align-items: center; justify-content: center; color: #fff; font-size: 12px; font-weight: 800; }\n  .bm-pill span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n  .bm-pill .bm-fav { color: #ff3d7f; margin-right: -2px; }\n  .bm-section a.bm-new { flex: none; margin-left: auto; font-size: 13px; font-weight: 600; color: #b0124c !important; text-decoration: none !important; white-space: nowrap; }\n  .bm-section a.bm-new:hover { text-decoration: underline !important; }\n  .bm-section a:focus-visible, .bm-heart:focus-visible { outline: 2px solid #ff5a92; outline-offset: 2px; }\n  /* heart on every game picture */\n  .bm-heart { position: absolute; z-index: 5; width: 30px; height: 30px; margin: 0; padding: 0; visibility: hidden;\n    display: flex; align-items: center; justify-content: center; border: 0; border-radius: 50%; cursor: pointer;\n    background: rgba(255, 255, 255, .72); color: #b0124c; transition: opacity .15s, transform .15s; -webkit-tap-highlight-color: transparent; }\n  .bm-heart.bm-placed { visibility: visible; }\n  .bm-heart svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.4; }\n  .bm-heart[aria-pressed=\"true\"] { background: #ff3d7f; color: #fff; }\n  .bm-heart[aria-pressed=\"true\"] svg { fill: currentColor; }\n  .bm-heart.bm-pop { animation: bm-pop .35s ease; }\n  @keyframes bm-pop { 40% { transform: scale(1.3); } }\n  @media (hover: hover) {   /* with a mouse: only on the card you point at (and on favourites) */\n    .bm-heart:not([aria-pressed=\"true\"]) { opacity: 0; }\n    img[data-href]:hover + .bm-heart, .bm-heart:hover, .bm-heart:focus-visible { opacity: 1; }\n    .bm-heart:hover { transform: scale(1.1); }\n  }\n  @media (max-width: 575px) { .bm-label { display: none; } .bm-heart { width: 28px; height: 28px; } }\n  @media (prefers-reduced-motion: reduce) { .bm-heart { transition: none; } .bm-heart.bm-pop { animation: none; } }\n";
(document.head || document.documentElement).appendChild(style);

(function () {
  'use strict';

  /* ================= settings ================= */
  var CONFIG = {
    placeholder: 'Spiel suchen \u2026',
    emptyText: 'Kein Spiel gefunden \ud83d\ude15',
    loadingText: 'Spiele werden geladen \u2026',
    maxResults: 8,
    placement: 'header',   // 'header' = centred in the header automatically (no HTML element needed)
                           // 'snippet' = inside your HTML elements with class blobi-search
    barMaxWidth: 460,      // widest the bar gets in the header
    barMinWidth: 220,      // less room than this (phones) -> bar gets its own row under the header
    onlyGamesOnThisDevice: true,  // true = phones only find games that are in your phone layout
    gamesPage: './',       // the page with all the games; other pages (Team, Kontakt \u2026) search it
    linkPattern: /blobigames\.short\.gy\/|blob-chat\.html|blobgpt\.vercel\.app/i,  // which links count as games/apps
    ignorePattern: /referral-blobigames/i,                     // ad links to skip
    // Extra search words, keyed by the end of the game's link (\u2026short.gy/KEY)
    keywords: {
      'c': 'schach',
      'blobcraft': 'minecraft',
      'dm': 'auto fahren',
      'fnab': 'fnaf horror',
      'blob-chat.html': 'chat',
      'blob-gpt': 'ki ai chatbot',
      'blobgpt.vercel.app': 'ki ai chatbot gpt'
    },
    // Category filters in the search. New games are sorted in automatically: by the section they are in
    // (section), by words in their name + description (words, minus notWords), plus any extra link ends (games).
    // Texts are compared in lower case without accents (\u00fc = u, \u00e4 = a, \u00f6 = o).
    categories: [
      { id: 'blobfisch', label: 'Blobfisch', icon: '\ud83d\udc1f', section: /spiele von blobigames/, words: /blobfisch|blobfish/ },
      { id: 'shooter', label: 'Shooter', icon: '\ud83d\udd2b', words: /schiess|shooter|waffe|panzer|pistole|bogen|sniper/,
        notWords: /fussball|tore\b/, games: ['blobfish-surivors'] },
      { id: 'minecraft', label: 'Minecraft', icon: '\u26cf\ufe0f', words: /minecraft|blobcraft/ },
      { id: 'multiplayer', label: 'Multiplayer', icon: '\ud83d\udc65', words: /multiplayer|online|gegen andere|im team|bots und spieler|freunde|1v1/,
        games: ['bs', 'mm', 'dti', 's'] },
      { id: 'autos', label: 'Autos', icon: '\ud83c\udfce\ufe0f', words: /\bauto|\bfahr|rennen|motorrad|verfolgung|\bbike|\bdrive/,
        notWords: /panzer|weiche autos/ },
      { id: 'sport', label: 'Sport', icon: '\u26bd', words: /fussball|basketball|soccer|sport|tennis|golf|hockey/ },
      { id: 'geschick', label: 'Geschick', icon: '\ud83e\udd98', words: /spring|hupf|klick|leertaste|schwing|\brolle\b|zerschneide|plattform|tippe|poppe|jump/,
        games: ['ld', 'gs'] },
      { id: 'denken', label: 'Denken', icon: '\ud83e\udde9', words: /puzzle|tetris|schach|chess|kombiniere|blocke|ratsel|2048|verteidig|spielfeld|quiz/ },
      { id: 'bauen', label: 'Bauen & Farmen', icon: '\ud83c\udf31', words: /\bbaue|bauen|ernte|farm|garten|pflanz|sandkasten|sandbox|fabrik|grabe|verarbeite/,
        notWords: /battle royale|roboter|schiess/ },
      { id: 'abenteuer', label: 'Abenteuer', icon: '\ud83d\udc7b', words: /horror|abenteuer|erkunde|morder|geheimnis/, notWords: /fahre/ },
      { id: 'apps', label: 'Apps', icon: '\ud83d\udcf1', section: /\bapps\b/ }
    ],
    hintText: 'Tippe einen Namen oder w\u00e4hle eine Kategorie.',
    mineTitle: 'Meine Spiele',
    allText: 'Alle'
  };

  /* ================= internals ================= */
  var SEARCH_SVG = '\u003csvg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" ' +
    'stroke-linecap="round" aria-hidden="true">\u003ccircle cx="11" cy="11" r="7"/>' +
    '\u003cpath d="M20 20l-3.5-3.5"/>\u003c/svg>';
  var LETTER_COLORS = ['#e8508f', '#7c5cff', '#2a9d8f', '#f4a261', '#3a86ff', '#ef476f', '#06a77d'];
  var GENERIC = /^(spielen|jetzt spielen|spiel starten|play|play now|offnen|starten|start|los|mehr|hier|hot|neu|new|favorit|bald verfugbar)$/;
  var SWITCHER = '.u-tab-pane, [role="tabpanel"], .u-carousel-item, .u-slide';
  var STATE_CLASS = /^(u-active|u-tab-active|u-carousel-item|u-carousel-item-(next|prev|left|right)|u-tab-pane|u-slide|active|show|fade)$/;
  var BREAKPOINTS = [['xl', 1200], ['lg', 992], ['md', 768], ['sm', 576], ['xs', 0]];
  var ICON_STORE = 'blobiSearchIcons';
  var index = [], ready = false, livePage = true, uid = 0, widgets = [];
  var catId = '', catCounts = null, readyFns = [];   // chosen category filter
  var iconMap = loadIcons();

  function slice(list) { return Array.prototype.slice.call(list); }
  function clean(s) {
    return (s || '').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  }
  function norm(s) {
    return clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/\u00df/g, 'ss').replace(/sch/g, 'sh')            // "Blobfish" finds "Blobfisch"
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function absUrl(a) {
    try { return new URL(a.getAttribute('href'), location.href).href; } catch (e) { return a.href || ''; }
  }
  function linkKey(href) {
    return href.replace(/[?#].*$/, '').replace(/\/+$/, '').toLowerCase();
  }
  function slugOf(href) {
    var parts = linkKey(href).split('/');
    return parts[parts.length - 1];
  }
  function currentBp() {
    for (var i = 0; i !== BREAKPOINTS.length; i++) if (window.innerWidth >= BREAKPOINTS[i][1]) return BREAKPOINTS[i][0];
    return 'xs';
  }
  function loadIcons() {
    try { return JSON.parse(localStorage.getItem(ICON_STORE)) || {}; } catch (e) { return {}; }
  }
  function saveIcons() {
    try { localStorage.setItem(ICON_STORE, JSON.stringify(iconMap)); } catch (e) {}
  }
  function debounce(fn) {
    var t; return function () { clearTimeout(t); t = setTimeout(fn, 120); };
  }

  /* ================= reading the games ================= */
  function isGameLink(a) {
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) === '#') return false;
    if (a.closest('.bs-results, .bs-wrap')) return false;
    var url = absUrl(a);
    return CONFIG.linkPattern.test(url) && !CONFIG.ignorePattern.test(url);
  }
  function distinctLinks(el) {
    var seen = {}, n = 0;
    slice(el.querySelectorAll('a[href]')).forEach(function (a) {
      var h = (a.getAttribute('href') || '').trim();
      if (!h || h.charAt(0) === '#' || /^(javascript|mailto|tel):/i.test(h)) return;
      var k = linkKey(absUrl(a));
      if (!seen[k]) { seen[k] = 1; n++; }
    });
    return n;
  }
  // Widest box around the link that holds no *other* link = the game card.
  function findCard(a) {
    var el = a, body = a.ownerDocument.body;
    while (el.parentElement && el.parentElement !== body) {
      var p = el.parentElement;
      if (/^(SECTION|HEADER|FOOTER|MAIN)$/.test(p.tagName) || p.classList.contains('u-sheet')) break;
      if (distinctLinks(p) > 1) break;
      el = p;
    }
    return el;
  }
  function findTitle(card, a) {
    var hs = card.querySelectorAll('h1, h2, h3, h4, h5, h6');
    for (var i = 0; i !== hs.length; i++) {
      var t = clean(hs[i].textContent);
      if (t && t.length <= 70 && !GENERIC.test(norm(t))) return t;
    }
    var img = card.querySelector('img[alt]');
    if (img && clean(img.alt).length > 2 && !/^(bild|image|img)$/i.test(clean(img.alt))) return clean(img.alt);
    var lt = clean(a.textContent);
    if (lt && lt.length <= 70 && !GENERIC.test(norm(lt))) return lt;
    return null;
  }
  function findDesc(card, title) {
    var ps = card.querySelectorAll('p, .u-text');
    for (var i = 0; i !== ps.length; i++) {
      var t = clean(ps[i].textContent);
      if (t.length > 15 && t !== title && !ps[i].closest('a.u-btn, button')) return t.slice(0, 220);
    }
    return '';
  }
  function findCategory(a) {
    var pane = a.closest('.u-tab-pane, [role="tabpanel"]');
    if (!pane || !pane.id) return '';
    var id = window.CSS && CSS.escape ? CSS.escape(pane.id) : pane.id;
    var tab = a.ownerDocument.querySelector('a[href="#' + id + '"]');
    return tab ? clean(tab.textContent) : '';
  }
  function bgUrl(el) {
    var m = /url\(["']?(.*?)["']?\)/.exec(getComputedStyle(el).backgroundImage || '');
    return m ? m[1] : '';
  }
  // A picture that is the element itself or inside it (img tag or background image)
  function imageInside(el, live) {
    var img = el.tagName === 'IMG' ? el : el.querySelector('img');
    if (img) {
      var src = img.currentSrc || img.getAttribute('src');
      if (src) return new URL(src, location.href).href;
    }
    if (!live) return '';
    var els = [el].concat(slice(el.querySelectorAll('*')));
    for (var i = 0; i !== els.length; i++) { var u = bgUrl(els[i]); if (u) return u; }
    return '';
  }
  function hasHiddenClass(el, bp) {
    for (var n = el; n && n.classList; n = n.parentElement) if (n.classList.contains('u-hidden-' + bp)) return true;
    return false;
  }

  function scan(doc, live) {
    var byKey = {}, list = [];
    slice(doc.querySelectorAll('a[href]')).forEach(function (a) {
      if (!isGameLink(a)) return;
      var href = absUrl(a), key = linkKey(href), card = findCard(a), g = byKey[key];
      if (!g) {
        g = byKey[key] = { key: key, href: href, target: '', title: null, desc: '', cat: '', img: '', cards: [], bps: {} };
        list.push(g);
      }
      if (g.cards.indexOf(card) === -1) g.cards.push(card);
      if (!g.title) { g.title = findTitle(card, a); if (g.title) g.desc = findDesc(card, g.title); }
      if (!g.img) g.img = imageInside(card, live);
      if (!g.cat) g.cat = findCategory(a);
      if (!g.target && a.getAttribute('target')) g.target = a.getAttribute('target');
      BREAKPOINTS.forEach(function (bp) { if (!hasHiddenClass(a, bp[0])) g.bps[bp[0]] = 1; });
    });
    list.forEach(function (g) {
      var slug = slugOf(g.href);
      if (!g.title) g.title = slug.replace(/\.html?$/, '').replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      if (!g.img && !live && iconMap[g.key]) g.img = iconMap[g.key];
      g.nTitle = norm(g.title);
      g.cTitle = g.nTitle.replace(/ /g, '');
      g.init = g.nTitle.split(' ').map(function (w) { return w.charAt(0); }).join('');
      g.hay = ' ' + [g.nTitle, norm(g.desc), norm(g.cat), norm(CONFIG.keywords[slug] || '')].join(' ') + ' ';
      g.cats = categoriesOf(g, slug);
    });
    return list;
  }

  function plain(s) {
    return clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\u00df/g, 'ss');
  }
  function categoriesOf(g, slug) {
    var text = plain([g.title, g.desc, CONFIG.keywords[slug] || ''].join(' ')), sec = plain(g.cat), isApp = /\bapps\b/.test(sec);
    return CONFIG.categories.filter(function (c) {
      if ((c.games || []).indexOf(slug) !== -1) return true;
      if (isApp && c.id !== 'apps' && c.id !== 'minecraft') return false;    // apps are not games
      if (c.notWords && c.notWords.test(text)) return false;
      return !!((c.section && c.section.test(sec)) || (c.words && c.words.test(text)));
    }).map(function (c) { return c.id; });
  }
  function inCat(g) { return !catId || g.cats.indexOf(catId) !== -1; }

  /* --- pictures that sit next to (not inside) the card: pick the one right above it --- */
  function nearbyImage(card, key) {
    var parent = card.parentElement;
    if (!parent) return '';
    var c = card.getBoundingClientRect();
    if (!c.width || !c.height) return '';
    var best = '', bestGap = 1e9, bestOverlap = 0;
    slice(parent.children).forEach(function (el) {
      if (el === card || el.contains(card) || otherGameLink(el, key)) return;
      var url = imageInside(el, true);
      if (!url) return;
      var r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) return;
      var overlap = Math.min(c.right, r.right) - Math.max(c.left, r.left);
      if (overlap < 0.5 * Math.min(c.width, r.width)) return;   // must be in the same column
      if (r.top + r.height / 2 > c.bottom) return;               // must not be below the card
      var gap = Math.max(0, c.top - r.bottom, r.top - c.bottom);
      if (gap > 160) return;
      if (gap < bestGap || (gap === bestGap && overlap > bestOverlap)) { best = url; bestGap = gap; bestOverlap = overlap; }
    });
    return best;
  }
  function otherGameLink(el, key) {
    var links = el.tagName === 'A' ? [el] : slice(el.querySelectorAll('a[href]'));
    return links.some(function (a) {
      var h = a.getAttribute('href');
      return h && h.charAt(0) !== '#' && linkKey(absUrl(a)) !== key;
    });
  }
  function findNearbyIcons() {
    // Only measure layouts meant for this screen size (inactive tabs / slides are fine,
    // a phone-only block measured on a PC is not).
    var need = index.filter(function (g) { return !g.img; });
    need.forEach(function (g) { g.okCards = g.cards.filter(isShown); });
    var hidden = [];
    need.forEach(function (g) {
      g.okCards.forEach(function (card) {
        for (var n = card; n && n !== document.documentElement; n = n.parentElement) {
          if (hidden.indexOf(n) === -1 && getComputedStyle(n).display === 'none') hidden.push(n);
        }
      });
    });
    // show hidden tabs / slides for one instant so their pictures can be measured
    var saved = hidden.map(function (n) {
      var s = [n, n.style.getPropertyValue('display'), n.style.getPropertyPriority('display')];
      n.style.setProperty('display', 'block', 'important');
      return s;
    });
    try {
      need.forEach(function (g) {
        for (var i = 0; i !== g.okCards.length && !g.img; i++) g.img = nearbyImage(g.okCards[i], g.key);
      });
    } finally {
      saved.forEach(function (s) {
        if (s[1]) s[0].style.setProperty('display', s[1], s[2]); else s[0].style.removeProperty('display');
      });
    }
    index.forEach(function (g) {
      if (g.img) iconMap[g.key] = g.img;
      else if (iconMap[g.key]) g.img = iconMap[g.key];   // remembered from another screen size
    });
    saveIcons();   // so the other pages can show the pictures too
  }

  /* --- is the game in the layout for this screen size? --- */
  var probeCache = {};
  function hiddenForDevice(n) {
    var cls = slice(n.classList).filter(function (c) { return !STATE_CLASS.test(c); }).join(' ');
    if (!cls) return false;
    var key = cls + '|' + window.innerWidth;
    if (!(key in probeCache)) {
      var probe = document.createElement(n.tagName);   // same classes, minus the tab/slide state
      probe.className = cls;
      probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;visibility:hidden;';
      document.body.appendChild(probe);
      probeCache[key] = getComputedStyle(probe).display === 'none';
      document.body.removeChild(probe);
    }
    return probeCache[key];
  }
  function isShown(el) {
    for (var n = el; n && n !== document.documentElement; n = n.parentElement) {
      if (getComputedStyle(n).display !== 'none') continue;
      if (n.matches(SWITCHER) && !hiddenForDevice(n)) continue;
      return false;
    }
    return true;
  }
  function available(g) {
    if (!CONFIG.onlyGamesOnThisDevice) return true;
    return livePage ? g.cards.some(isShown) : !!g.bps[currentBp()];
  }

  /* ================= matching ================= */
  function isSubsequence(q, t) {
    var j = 0;
    for (var i = 0; i !== t.length && j !== q.length; i++) if (t.charAt(i) === q.charAt(j)) j++;
    return j === q.length;
  }
  function score(g, q) {
    var qc = q.replace(/ /g, '');
    if (!qc) return 0;
    if (g.cTitle === qc) return 100;
    if (g.cTitle.indexOf(qc) === 0) return 90;
    if ((' ' + g.nTitle).indexOf(' ' + q) !== -1) return 80;
    if (g.cTitle.indexOf(qc) !== -1) return 70;
    if (qc.length >= 2 && g.init.indexOf(qc) === 0) return 65;                    // "gd", "fnab"
    var words = q.split(' ');
    if (words.every(function (w) { return g.hay.indexOf(' ' + w) !== -1; })) return 50;
    if (words.every(function (w) { return g.hay.indexOf(w) !== -1; })) return 40;
    if (qc.length >= 4 && isSubsequence(qc, g.cTitle)) return 20;                   // typos / missing letters
    return 0;
  }
  function search(query) {
    var q = norm(query);
    if (!q) return [];
    var hits = [];
    index.forEach(function (g, i) {
      var s = score(g, q);
      if (s > 0 && inCat(g) && available(g)) hits.push({ g: g, s: s, i: i });
    });
    if (hits.some(function (h) { return h.s >= 40; })) hits = hits.filter(function (h) { return h.s >= 40; });
    hits.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    return hits.slice(0, CONFIG.maxResults).map(function (h) { return h.g; });
  }

  /* ================= categories + "Meine Spiele" in the search box ================= */
  function setCategory(id) {
    catId = id;
    var c = CONFIG.categories.filter(function (x) { return x.id === id; })[0];
    var ph = c ? 'In \u00ab' + c.label + '\u00bb suchen \u2026' : CONFIG.placeholder;
    widgets.forEach(function (w) {
      w.input.placeholder = ph;
      w.input.setAttribute('aria-label', ph);
      w.refresh();
    });
  }
  function countCats() {
    if (catCounts && catCounts.w === window.innerWidth) return catCounts.c;
    var c = {};
    index.forEach(function (g) {
      if (available(g)) g.cats.forEach(function (id) { c[id] = (c[id] || 0) + 1; });
    });
    catCounts = { w: window.innerWidth, c: c };
    return c;
  }
  function stored(k) {
    try { var v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  // favourites first, then recently played (saved by "Meine Spiele")
  function myGames() {
    var seen = {}, out = [];
    stored('blobi-favs').concat(stored('blobi-recent')).forEach(function (k) {
      if (seen[k]) return;
      seen[k] = 1;
      index.forEach(function (g) { if (g.key === k && available(g)) out.push(g); });
    });
    return out.slice(0, 6);
  }

  /* ================= the search box ================= */
  function highlight(el, text, query) {
    var q = clean(query).toLowerCase(), pos = q ? text.toLowerCase().indexOf(q) : -1;
    if (pos === -1) { el.textContent = text; return; }
    var mark = document.createElement('mark');
    mark.textContent = text.slice(pos, pos + q.length);
    el.appendChild(document.createTextNode(text.slice(0, pos)));
    el.appendChild(mark);
    el.appendChild(document.createTextNode(text.slice(pos + q.length)));
  }
  function letterBadge(title) {
    var ph = document.createElement('span');
    ph.className = 'bs-thumb bs-letter';
    ph.textContent = title.charAt(0).toUpperCase();
    ph.style.background = LETTER_COLORS[title.charCodeAt(0) % LETTER_COLORS.length];
    return ph;
  }

  function createWidget(host, onClose) {
    var id = 'bs-' + (++uid);
    var wrap = document.createElement('div');
    wrap.className = 'bs-wrap';
    wrap.innerHTML = SEARCH_SVG.replace('\u003csvg', '\u003csvg class="bs-icon"');
    var input = document.createElement('input');
    input.className = 'bs-input';
    input.type = 'search';
    input.placeholder = CONFIG.placeholder;
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'search');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-label', CONFIG.placeholder);
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', id + '-list');
    wrap.appendChild(input);
    host.appendChild(wrap);

    var box = document.createElement('div');
    box.className = 'bs-results';
    box.id = id + '-list';
    box.setAttribute('role', 'listbox');
    document.body.appendChild(box);

    var items = [], active = -1;

    function isOpen() { return box.classList.contains('bs-open'); }
    function place() {
      var r = input.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) { close(); return; }
      var w = Math.min(Math.max(r.width, 300), window.innerWidth - 16);
      var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - 8 - w);
      box.style.width = w + 'px';
      box.style.left = left + 'px';
      box.style.top = (r.bottom + 6) + 'px';
      box.style.maxHeight = Math.max(160, Math.min(460, window.innerHeight - r.bottom - 16)) + 'px';
    }
    function open() {
      box.classList.add('bs-open');
      input.setAttribute('aria-expanded', 'true');
      place();
    }
    function close() {
      box.classList.remove('bs-open');
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      active = -1;
    }
    function setActive(i) {
      if (!items.length) return;
      active = (i + items.length) % items.length;
      items.forEach(function (el, k) { el.classList.toggle('bs-active', k === active); });
      input.setAttribute('aria-activedescendant', items[active].id);
      items[active].scrollIntoView({ block: 'nearest' });
    }
    function message(text) {
      var m = document.createElement('div');
      m.className = 'bs-empty';
      m.textContent = text;
      box.appendChild(m);
    }
    function addItem(g, query) {
      var k = items.length;
      var a = document.createElement('a');
      a.className = 'bs-item';
      a.id = id + '-opt-' + k;
      a.href = g.href;
      a.setAttribute('role', 'option');
      if (g.target) { a.target = g.target; a.rel = 'noopener'; }
      if (g.img) {
        var im = document.createElement('img');
        im.className = 'bs-thumb'; im.alt = ''; im.loading = 'lazy';
        im.onerror = function () { if (im.parentNode) im.parentNode.replaceChild(letterBadge(g.title), im); };
        im.src = g.img;
        a.appendChild(im);
      } else {
        a.appendChild(letterBadge(g.title));
      }
      var txt = document.createElement('span'); txt.className = 'bs-txt';
      var t = document.createElement('div'); t.className = 'bs-title';
      highlight(t, g.title, query);
      txt.appendChild(t);
      var subText = [g.cat, g.desc].filter(Boolean).join(' · ');
      if (subText) {
        var s = document.createElement('div'); s.className = 'bs-sub'; s.textContent = subText;
        txt.appendChild(s);
      }
      a.appendChild(txt);
      a.addEventListener('mousemove', function () { if (active !== k) setActive(k); });
      box.appendChild(a);
      items.push(a);
    }
    function label(text, linkText, onLink) {
      var l = document.createElement('div');
      l.className = 'bs-label';
      l.textContent = text;
      if (linkText) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bs-labellink';
        b.textContent = linkText;
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
        b.addEventListener('click', onLink);
        l.appendChild(b);
      }
      box.appendChild(l);
    }
    function chips() {
      var row = document.createElement('div');
      row.className = 'bs-chips';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', 'Kategorien');
      var counts = countCats();
      [{ id: '', label: CONFIG.allText }].concat(CONFIG.categories).forEach(function (c) {
        if (c.id && !counts[c.id]) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bs-chip';
        b.setAttribute('aria-pressed', c.id === catId ? 'true' : 'false');
        b.textContent = c.id ? c.icon + ' ' + c.label : c.label;
        if (c.id) {
          var n = document.createElement('span'); n.className = 'bs-n'; n.textContent = counts[c.id];
          b.appendChild(n);
        }
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); });   // keep the keyboard open
        b.addEventListener('click', function () { setCategory(c.id === catId ? '' : c.id); input.focus(); });
        row.appendChild(b);
      });
      box.appendChild(row);
      var on = row.querySelector('[aria-pressed="true"]');
      if (on && on.offsetLeft + on.offsetWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - 8;
    }
    function render() {
      var query = input.value, q = clean(query);
      var keepScroll = box.querySelector('.bs-chips'), chipScroll = keepScroll ? keepScroll.scrollLeft : 0;
      box.innerHTML = '';
      items = [];
      active = -1;
      if (!ready) { if (q) { message(CONFIG.loadingText); open(); } else close(); return; }
      chips();
      if (!catId) box.querySelector('.bs-chips').scrollLeft = chipScroll;
      var results;
      if (q) {
        results = search(query);
        if (!results.length) message(CONFIG.emptyText);
      } else if (catId) {
        results = index.filter(function (g) { return inCat(g) && available(g); });
      } else {
        results = myGames();
        if (results.length) {
          label(CONFIG.mineTitle, stored('blobi-recent').length ? 'Verlauf l\u00f6schen' : '', function () {
            try { localStorage.removeItem('blobi-recent'); } catch (e) {}
            document.dispatchEvent(new Event('blobirecentcleared'));
            render();
            input.focus();
          });
        } else message(CONFIG.hintText);
      }
      results.forEach(function (g) { addItem(g, query); });
      open();
      if (items.length && q) setActive(0);
    }
    input.addEventListener('focus', render);
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!isOpen()) render(); else setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); var it = items[active >= 0 ? active : (clean(input.value) ? 0 : -1)]; if (it) it.click(); }
      else if (e.key === 'Escape') { close(); input.blur(); if (onClose) onClose(); }
    });
    document.addEventListener('pointerdown', function (e) {
      if (!wrap.contains(e.target) && !box.contains(e.target)) { close(); if (onClose) onClose(); }
    }, true);
    window.addEventListener('scroll', function () { if (isOpen()) place(); }, { passive: true, capture: true });
    window.addEventListener('resize', function () { if (isOpen()) render(); });

    return { input: input, refresh: function () { if (isOpen() || document.activeElement === input) render(); } };
  }

  /* ================= placing it in the header ================= */
  function textRect(el) {
    if (/^(P|H[1-6]|SPAN)$/.test(el.tagName)) {
      var rg = document.createRange();
      rg.selectNodeContents(el);
      return rg.getBoundingClientRect();
    }
    return el.getBoundingClientRect();
  }
  function layoutHeader(sheet, slot) {
    slot.className = 'bs-slot bs-center';
    slot.style.width = '';
    slot.style.top = '';
    var s = sheet.getBoundingClientRect();
    var mid = s.left + s.width / 2, left = s.left, right = s.right, top = 1e9, bottom = -1e9;
    slice(sheet.querySelectorAll('img, a, p, h1, h2, h3, h4, h5, h6, button, input, svg, .u-icon, .u-image')).forEach(function (el) {
      if (slot.contains(el)) return;
      var r = textRect(el);
      if (!r.width || !r.height || r.width > s.width * 0.7) return;     // skip hidden things and full-width backgrounds
      if (r.bottom <= s.top || r.top >= s.bottom) return;
      top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom);
      if (r.right <= mid) left = Math.max(left, r.right);
      else if (r.left >= mid) right = Math.min(right, r.left);
      else { left = mid; right = mid; }                                 // something already sits in the middle
    });
    var room = 2 * Math.min(mid - left, right - mid) - 40;
    if (room >= CONFIG.barMinWidth) {
      slot.style.width = Math.min(room, CONFIG.barMaxWidth) + 'px';
      if (bottom > top) slot.style.top = ((top + bottom) / 2 - s.top) + 'px';   // level with logo + buttons
    } else {
      slot.className = 'bs-slot bs-row';
    }
  }
  function mountInHeader() {
    var header = document.querySelector('header.u-header') || document.querySelector('header');
    if (!header) return false;
    var sheet = header.querySelector('.u-sheet') || header;
    if (getComputedStyle(sheet).position === 'static') sheet.style.position = 'relative';
    var slot = document.createElement('div');
    slot.className = 'bs-slot bs-center';
    // an old HTML element with the search box is no longer needed
    slice(document.querySelectorAll('#blobi-search, .blobi-search')).forEach(function (el) {
      var box = el.closest('.u-custom-html') || el;
      box.style.display = 'none';
    });
    sheet.appendChild(slot);
    widgets.push(createWidget(slot));
    var layout = function () { layoutHeader(sheet, slot); };
    layout();
    window.addEventListener('resize', debounce(layout));
    window.addEventListener('load', layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    return true;
  }

  /* ================= start ================= */
  function setReady(list, live) {
    index = list;
    livePage = live;
    ready = true;
    widgets.forEach(function (w) { w.refresh(); });
    readyFns.splice(0).forEach(function (fn) { fn(index); });
  }

  /* ================= for other scripts ("Meine Spiele") ================= */
  window.blobiSearch = {
    onReady: function (fn) { if (ready) fn(index); else readyFns.push(fn); },
    available: available,
    linkKey: function (href) { return linkKey(new URL(href, location.href).href); },
    slugOf: slugOf
  };
  function whenLoaded(fn) {
    if (document.readyState === 'complete') setTimeout(fn, 300);
    else window.addEventListener('load', function () { setTimeout(fn, 300); });
  }
  function loadIndex() {
    var here = scan(document, true);
    if (here.length >= 5) {                       // this is the games page
      setReady(here, true);
      whenLoaded(findNearbyIcons);
      return;
    }
    fetch(new URL(CONFIG.gamesPage, location.href).href, { credentials: 'same-origin' })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var list = scan(doc, false);
        setReady(list.length >= here.length ? list : here, list.length < here.length);
      })
      .catch(function () { setReady(here, true); });
  }

  function init() {
    var mounted = false;
    if (CONFIG.placement === 'header') mounted = mountInHeader();
    if (!mounted) {
      slice(document.querySelectorAll('#blobi-search, .blobi-search')).forEach(function (host) {
        if (host.getAttribute('data-bs-ready')) return;
        host.setAttribute('data-bs-ready', '1');
        widgets.push(createWidget(host));
      });
    }

    var openFloat = null;
    if (!widgets.length) {
      var panel = document.createElement('div');
      panel.className = 'bs-float';
      document.body.appendChild(panel);
      var fab = document.createElement('button');
      fab.type = 'button';
      fab.className = 'bs-fab';
      fab.setAttribute('aria-label', 'Spiele durchsuchen');
      fab.innerHTML = SEARCH_SVG;
      document.body.appendChild(fab);
      var w = createWidget(panel, function () { panel.classList.remove('bs-open'); fab.style.display = ''; });
      widgets.push(w);
      openFloat = function () {
        panel.classList.add('bs-open');
        fab.style.display = 'none';
        w.input.focus(); // must stay synchronous so phones open the keyboard
      };
      fab.addEventListener('click', openFloat);
    }

    // Press "/" anywhere to jump into the search
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (openFloat) { e.preventDefault(); openFloat(); return; }
      var target = widgets.filter(function (x) { return x.input.getClientRects().length; })[0];
      if (target) { e.preventDefault(); target.input.focus(); }
    });

    loadIndex();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


/* ================= MEINE SPIELE: favourites + recently played (this device only), link to the new site ================= */
(function () {
  'use strict';
  var NEW_SITE = 'https://blobigames.nicepage.io/';   // shown as "Zur neuen Seite", except on that site itself
  var MAX_RECENT = 12, MAX_PILLS = 10;
  var FAV_STORE = 'blobi-favs', RECENT_STORE = 'blobi-recent';   // the search box reads these too
  var HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linejoin="round" ' +
    'd="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.9 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.4 0 5.7 3.3 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg>';
  var LETTER_COLORS = ['#e8508f', '#7c5cff', '#2a9d8f', '#f4a261', '#3a86ff', '#ef476f', '#06a77d'];

  var api = window.blobiSearch;
  if (!api) return;
  var byKey = {}, imgMap = {}, favs = load(FAV_STORE), recent = load(RECENT_STORE);
  var root, pills, hearts = [];

  function slice(l) { return Array.prototype.slice.call(l); }
  function load(k) {
    try { var v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function keyOfEl(a) {
    var h = a.getAttribute('href') || a.getAttribute('data-href');
    if (!h || h.charAt(0) === '#') return null;
    try { var k = api.linkKey(h); return byKey[k] ? k : null; } catch (e) { return null; }
  }
  function reload() { favs = load(FAV_STORE); recent = load(RECENT_STORE); hearts.forEach(paintHeart); render(); }

  /* ---------- saving ---------- */
  function toggleFav(k) {
    favs = load(FAV_STORE);
    var i = favs.indexOf(k);
    if (i === -1) favs.unshift(k); else favs.splice(i, 1);
    save(FAV_STORE, favs);
    return i === -1;
  }
  function played(k) {
    recent = load(RECENT_STORE).filter(function (x) { return x !== k; });
    recent.unshift(k);
    save(RECENT_STORE, recent.slice(0, MAX_RECENT));
    recent = recent.slice(0, MAX_RECENT);
  }

  /* ---------- hearts: top-right corner of every game picture (new games get one automatically) ---------- */
  function paintHeart(b) {
    var k = b.getAttribute('data-bm-key'), on = favs.indexOf(k) !== -1, g = byKey[k];
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', (on ? 'Aus Favoriten entfernen: ' : 'Zu Favoriten hinzufügen: ') + (g ? g.title : ''));
    b.title = on ? 'Aus Favoriten entfernen' : 'Zu Favoriten';
  }
  function heartsOnPage() {
    var ro = window.ResizeObserver ? new ResizeObserver(function (list) { list.forEach(function (x) { place(x.target); }); }) : null;
    var imgs = slice(document.querySelectorAll('img[data-href]')).filter(function (img) { return keyOfEl(img) && img.parentNode; });
    imgs.forEach(function (img) {
      var k = keyOfEl(img), b = el('button', 'bm-heart');
      b.type = 'button';
      b.innerHTML = HEART_SVG;
      b.setAttribute('data-bm-key', k);
      paintHeart(b);
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var on = toggleFav(k);
        hearts.forEach(paintHeart);
        if (on) { b.classList.remove('bm-pop'); void b.offsetWidth; b.classList.add('bm-pop'); }
        render();
      });
      hearts.push(b);
      img.bmHeart = b;
      img.parentNode.insertBefore(b, img.nextSibling);
      place(img);
      if (ro) ro.observe(img);
    });
    function placeAll() { imgs.forEach(place); }
    window.addEventListener('resize', placeAll);
    window.addEventListener('load', placeAll);
    function place(img) {
      var b = img.bmHeart, w = img.offsetWidth, h = img.offsetHeight;
      if (!b) return;
      if (!w || !h || b.offsetParent !== img.offsetParent) { b.classList.remove('bm-placed'); return; }
      var gap = w < 220 ? 6 : 8;
      b.style.left = (img.offsetLeft + w - b.offsetWidth - gap) + 'px';
      b.style.top = (img.offsetTop + gap) + 'px';
      b.classList.add('bm-placed');
    }
  }

  /* ---------- the slim row ---------- */
  function pill(g, fav) {
    var a = el('a', 'bm-pill', null, pills);
    a.href = g.href;
    if (g.target) { a.target = g.target; a.rel = 'noopener'; }
    a.title = g.title;
    var src = imgMap[g.key] || g.img;
    var dot = function () {
      var d = el('span', 'bm-dot', g.title.charAt(0).toUpperCase());
      d.style.background = LETTER_COLORS[g.title.charCodeAt(0) % LETTER_COLORS.length];
      return d;
    };
    if (src) {
      var im = el('img', null, null, a);
      im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
      im.onerror = function () { a.replaceChild(dot(), im); };
      im.src = src;
    } else a.appendChild(dot());
    if (fav) el('span', 'bm-fav', '♥', a).setAttribute('aria-label', 'Favorit');
    el('span', null, g.title, a);
  }
  function render() {
    if (!root) return;
    pills.innerHTML = '';
    var seen = {}, n = 0;
    favs.concat(recent).forEach(function (k) {
      var g = byKey[k];
      if (seen[k] || !g || !api.available(g) || n >= MAX_PILLS) return;
      seen[k] = 1; n++;
      pill(g, favs.indexOf(k) !== -1);
    });
    root.querySelector('.bm-label').style.display = n ? '' : 'none';
    root.hidden = !n && !root.querySelector('.bm-new');
  }

  function build(index) {
    index.forEach(function (g) { byKey[g.key] = g; });
    if (index.length < 5) return;            // not the games page
    slice(document.querySelectorAll('img[data-href]')).forEach(function (img) {   // the card pictures
      var k = keyOfEl(img), src = img.getAttribute('src');
      if (k && src && !imgMap[k]) imgMap[k] = new URL(src, location.href).href;
    });
    root = el('section', 'bm-section');
    root.id = 'meine-spiele';
    root.setAttribute('aria-label', 'Meine Spiele');
    var inner = el('div', 'bm-inner', null, root);
    el('span', 'bm-label', 'Meine Spiele', inner);
    pills = el('div', 'bm-pills', null, inner);
    if (location.hostname !== new URL(NEW_SITE).hostname) {
      var nl = el('a', 'bm-new', 'Zur neuen Seite →', inner);
      nl.href = NEW_SITE;
    }
    var header = document.querySelector('header.u-header') || document.querySelector('header');
    if (header && header.parentNode) header.parentNode.insertBefore(root, header.nextSibling);
    else document.body.insertBefore(root, document.body.firstChild);
    render();
    heartsOnPage();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(render, 250); });   // phone and PC show different games
  }

  // remember a game when it is opened (cards, pictures, search results, the row above)
  function onOpen(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var t = e.target.closest && e.target.closest('a[href], [data-href]');
    if (!t || t.classList.contains('bm-heart') || !keyOfEl(t)) return;
    played(keyOfEl(t));
    if (root) setTimeout(render, 400);
  }
  document.addEventListener('click', onOpen, true);
  document.addEventListener('auxclick', onOpen, true);
  window.addEventListener('pageshow', function (e) { if (e.persisted && root) reload(); });   // back button
  window.addEventListener('storage', function (e) {                                       // another tab
    if (root && (e.key === FAV_STORE || e.key === RECENT_STORE)) reload();
  });
  document.addEventListener('blobirecentcleared', function () { if (root) reload(); });

  api.onReady(build);
})();

})();
