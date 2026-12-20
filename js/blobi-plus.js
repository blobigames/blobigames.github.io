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
style.textContent = "  /* BLOBIGAMES SUCHE - places itself in the header, reads all games + pictures from the page */\n  :root {\n    --bs-bg: #ffffff;        /* field + dropdown background */\n    --bs-text: #1d1d1f;      /* text colour                 */\n    --bs-muted: #6b6b76;     /* descriptions, icon          */\n    --bs-accent: #e8508f;    /* focus ring + highlight      */\n    --bs-border: #d9d9e0;\n    --bs-hover: #f3eff6;     /* selected result row         */\n    --bs-height: 42px;       /* height of the search field  */\n  }\n  .bs-slot { z-index: 20; box-sizing: border-box; }\n  .bs-slot.bs-center { position: absolute; left: 50%; top: 50%; margin: 0; transform: translate(-50%, -50%); }\n  .bs-slot.bs-row { position: relative; clear: both; width: min(520px, calc(100% - 24px)); margin: 4px auto 12px; }\n  .bs-wrap { position: relative; width: 100%; font-family: inherit; }\n  .bs-wrap .bs-icon { position: absolute; left: 14px; top: 50%; width: 18px; height: 18px;\n    transform: translateY(-50%); color: var(--bs-muted); pointer-events: none; }\n  .bs-wrap input.bs-input { box-sizing: border-box; width: 100%; height: var(--bs-height); margin: 0;\n    padding: 0 14px 0 42px; border: 2px solid var(--bs-border); border-radius: 999px;\n    background: var(--bs-bg); color: var(--bs-text); font: inherit; font-size: 16px;\n    outline: none; -webkit-appearance: none; appearance: none; transition: border-color .15s, box-shadow .15s; }\n  .bs-wrap input.bs-input::placeholder { color: var(--bs-muted); opacity: 1; }\n  .bs-wrap input.bs-input:focus { border-color: var(--bs-accent); box-shadow: 0 0 0 4px rgba(232, 80, 143, .2); }\n  .bs-results { position: fixed; z-index: 2147483000; display: none; box-sizing: border-box; padding: 6px;\n    overflow-y: auto; background: var(--bs-bg); border: 1px solid var(--bs-border); border-radius: 14px;\n    box-shadow: 0 14px 36px rgba(0, 0, 0, .2); font-family: inherit; text-align: left; }\n  .bs-results.bs-open { display: block; }\n  .bs-results a.bs-item { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 10px;\n    color: var(--bs-text) !important; text-decoration: none !important; cursor: pointer; }\n  .bs-results a.bs-item.bs-active { background: var(--bs-hover); }\n  .bs-results .bs-thumb { flex: none; width: 52px; height: 52px; border-radius: 10px; object-fit: cover;\n    background: var(--bs-hover); }\n  .bs-results .bs-letter { display: flex; align-items: center; justify-content: center;\n    color: #fff; font-weight: 800; font-size: 22px; }\n  .bs-results .bs-txt { flex: 1; min-width: 0; }\n  .bs-results .bs-title { font-weight: 700; font-size: 15px; line-height: 1.25; }\n  .bs-results .bs-title mark { background: none; color: var(--bs-accent); }\n  .bs-results .bs-sub { font-size: 12.5px; line-height: 1.35; color: var(--bs-muted);\n    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n  .bs-results .bs-empty { padding: 12px; font-size: 14px; color: var(--bs-muted); }\n  .bs-results .bs-label { display: flex; justify-content: space-between; align-items: baseline; padding: 8px 10px 2px;\n    font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--bs-muted); }\n  .bs-results .bs-labellink { border: 0; background: none; padding: 0; margin: 0; cursor: pointer; font: inherit; font-size: 12px;\n    font-weight: 600; letter-spacing: 0; text-transform: none; color: var(--bs-muted); text-decoration: underline; }\n  .bs-results .bs-labellink:hover { color: var(--bs-accent); }\n  .bs-results .bs-chips { position: sticky; top: -6px; z-index: 1; display: flex; gap: 6px; margin: -6px -6px 4px;\n    padding: 8px 8px 8px; overflow-x: auto; background: var(--bs-bg); border-bottom: 1px solid var(--bs-hover);\n    scrollbar-width: none; -webkit-overflow-scrolling: touch; }\n  .bs-results .bs-chips::-webkit-scrollbar { display: none; }\n  @media (min-width: 576px) { .bs-results .bs-chips { flex-wrap: wrap; overflow: visible; } }\n  @media (max-width: 575px) { .bs-results .bs-chips { -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent);\n    mask-image: linear-gradient(90deg, #000 85%, transparent); padding-right: 32px; } }\n  .bs-results .bs-chip { flex: none; margin: 0; border: 0; border-radius: 999px; padding: 5px 10px; cursor: pointer;\n    background: #ffe3ea; color: #b0124c; font: inherit; font-size: 13px; font-weight: 600; line-height: 1.25;\n    white-space: nowrap; transition: background .15s; -webkit-tap-highlight-color: transparent; }\n  .bs-results .bs-chip:hover { background: #ffc5d3; }\n  .bs-results .bs-chip[aria-pressed=\"true\"] { background: var(--bs-accent); color: #fff; }\n  .bs-results .bs-chip:focus-visible { outline: 2px solid var(--bs-accent); outline-offset: 2px; }\n  .bs-results .bs-chip .bs-n { margin-left: 4px; font-size: 11.5px; opacity: .7; }\n  .bs-fab { position: fixed; right: 18px; bottom: 18px; z-index: 2147482000; width: 54px; height: 54px;\n    border: 0; border-radius: 50%; background: var(--bs-accent); color: #fff; cursor: pointer;\n    box-shadow: 0 6px 18px rgba(0, 0, 0, .25); display: flex; align-items: center; justify-content: center; }\n  .bs-fab svg { width: 24px; height: 24px; }\n  .bs-float { position: fixed; top: 14px; left: 50%; z-index: 2147482500; display: none;\n    width: min(560px, calc(100vw - 24px)); transform: translateX(-50%); }\n  .bs-float.bs-open { display: block; }\n  .bs-float input.bs-input { box-shadow: 0 10px 30px rgba(0, 0, 0, .25); }\n\n  /* MEINE SPIELE - favourites + recently played are shown in the search box; link to the new site */\n  .bm-newsite { clear: both; margin: 0; padding: 0 12px 16px; text-align: center; font-size: 0.875rem; line-height: 1.4; }\n  .bm-newsite a { text-decoration: underline !important; }\n  @media (max-width: 767px) { .bm-newsite { padding-bottom: 84px; } }\n  .bs-results a.bs-newsite { display: block; margin: 4px 0 0; padding: 9px 10px 4px; border-top: 1px solid var(--bs-hover); font-size: 13px; font-weight: 600; color: var(--bs-muted) !important; text-decoration: none !important; }\n  .bs-results a.bs-newsite:hover { color: var(--bs-accent) !important; }\n  .bm-heart:focus-visible { outline: 2px solid #ff5a92; outline-offset: 2px; }\n  /* heart on every game picture */\n  .bm-heart { position: absolute; z-index: 5; width: 30px; height: 30px; margin: 0; padding: 0; visibility: hidden;\n    display: flex; align-items: center; justify-content: center; border: 0; border-radius: 50%; cursor: pointer;\n    background: rgba(255, 255, 255, .72); color: #b0124c; transition: opacity .15s, transform .15s; -webkit-tap-highlight-color: transparent; }\n  .bm-heart.bm-placed { visibility: visible; }\n  .bm-heart svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.4; }\n  .bm-heart[aria-pressed=\"true\"] { background: #ff3d7f; color: #fff; }\n  .bm-heart[aria-pressed=\"true\"] svg { fill: currentColor; }\n  .bm-heart.bm-pop { animation: bm-pop .35s ease; }\n  @keyframes bm-pop { 40% { transform: scale(1.3); } }\n  @media (hover: hover) {   /* with a mouse: only on the card you point at (and on favourites) */\n    .bm-heart:not([aria-pressed=\"true\"]) { opacity: 0; }\n    img[data-href]:hover + .bm-heart, .bm-heart:hover, .bm-heart:focus-visible { opacity: 1; }\n    .bm-heart:hover { transform: scale(1.1); }\n  }\n  @media (max-width: 575px) { .bm-heart { width: 28px; height: 28px; } }\n  @media (prefers-reduced-motion: reduce) { .bm-heart { transition: none; } .bm-heart.bm-pop { animation: none; } }\n";
(document.head || document.documentElement).appendChild(style);

(function () {
  'use strict';

  // Texts are shown in the visitor's language by the language part of blobi-grid.js; T('...') marks texts for tools/translate.py
  function T(s) { return window.blobiT ? window.blobiT(s) : s; }

  /* ================= settings ================= */
  var CONFIG = {
    placeholder: T('Spiel suchen \u2026'),
    emptyText: T('Kein Spiel gefunden'),   // + \ud83d\ude15
    loadingText: T('Spiele werden geladen \u2026'),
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
      { id: 'blobfisch', label: T('Blobfisch'), icon: '\ud83d\udc1f', section: /spiele von blobigames/, words: /blobfisch|blobfish/ },
      { id: 'shooter', label: T('Shooter'), icon: '\ud83d\udd2b', words: /schiess|shooter|waffe|panzer|pistole|bogen|sniper/,
        notWords: /fussball|tore\b/, games: ['blobfish-surivors'] },
      { id: 'minecraft', label: T('Minecraft'), icon: '\u26cf\ufe0f', words: /minecraft|blobcraft/ },
      { id: 'multiplayer', label: T('Multiplayer'), icon: '\ud83d\udc65', words: /multiplayer|online|gegen andere|im team|bots und spieler|freunde|1v1/,
        games: ['bs', 'mm', 'dti', 's'] },
      { id: 'autos', label: T('Autos'), icon: '\ud83c\udfce\ufe0f', words: /\bauto|\bfahr|rennen|motorrad|verfolgung|\bbike|\bdrive/,
        notWords: /panzer|weiche autos/ },
      { id: 'sport', label: T('Sport'), icon: '\u26bd', words: /fussball|basketball|soccer|sport|tennis|golf|hockey/ },
      { id: 'geschick', label: T('Geschick'), icon: '\ud83e\udd98', words: /spring|hupf|klick|leertaste|schwing|\brolle\b|zerschneide|plattform|tippe|poppe|jump/,
        games: ['ld', 'gs'] },
      { id: 'denken', label: T('Denken'), icon: '\ud83e\udde9', words: /puzzle|tetris|schach|chess|kombiniere|blocke|ratsel|2048|verteidig|spielfeld|quiz/ },
      { id: 'bauen', label: T('Bauen & Farmen'), icon: '\ud83c\udf31', words: /\bbaue|bauen|ernte|farm|garten|pflanz|sandkasten|sandbox|fabrik|grabe|verarbeite/,
        notWords: /battle royale|roboter|schiess/ },
      { id: 'abenteuer', label: T('Abenteuer'), icon: '\ud83d\udc7b', words: /horror|abenteuer|erkunde|morder|geheimnis/, notWords: /fahre/ },
      { id: 'apps', label: T('Apps'), icon: '\ud83d\udcf1', section: /\bapps\b/ }
    ],
    hintText: T('Tippe einen Namen oder w\u00e4hle eine Kategorie.'),
    mineTitle: T('Meine Spiele'),
    newSite: 'https://blobigames.nicepage.io/',   // "Zur neuen Seite" link; hidden on that site itself
    allText: T('Alle')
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
    s = (s || '').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\s+/g, ' ').trim();
    return window.blobiDe ? window.blobiDe(s) : s;   // translated page (language part of blobi-grid.js): read the German text, so categories still match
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
    var ph = c ? T('In \u00ab{}\u00bb suchen \u2026').replace('{}', T(c.label)) : T(CONFIG.placeholder);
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
  function newSiteUrl() {
    try { return CONFIG.newSite && new URL(CONFIG.newSite).hostname !== location.hostname ? CONFIG.newSite : ''; } catch (e) { return ''; }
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
    input.placeholder = T(CONFIG.placeholder);
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'search');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-label', T(CONFIG.placeholder));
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
      var subText = [T(g.cat), T(g.desc)].filter(Boolean).join(' · ');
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
      row.setAttribute('aria-label', T('Kategorien'));
      var counts = countCats();
      [{ id: '', label: CONFIG.allText }].concat(CONFIG.categories).forEach(function (c) {
        if (c.id && !counts[c.id]) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bs-chip';
        b.setAttribute('aria-pressed', c.id === catId ? 'true' : 'false');
        b.textContent = c.id ? c.icon + ' ' + T(c.label) : T(c.label);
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
      if (!ready) { if (q) { message(T(CONFIG.loadingText)); open(); } else close(); return; }
      chips();
      if (!catId) box.querySelector('.bs-chips').scrollLeft = chipScroll;
      var results;
      if (q) {
        results = search(query);
        if (!results.length) message(T(CONFIG.emptyText) + ' \ud83d\ude15');
      } else if (catId) {
        results = index.filter(function (g) { return inCat(g) && available(g); });
      } else {
        results = myGames();
        if (results.length) {
          label(T(CONFIG.mineTitle), stored('blobi-recent').length ? T('Verlauf l\u00f6schen') : '', function () {
            try { localStorage.removeItem('blobi-recent'); } catch (e) {}
                        render();
            input.focus();
          });
        } else message(T(CONFIG.hintText));
      }
      results.forEach(function (g) { addItem(g, query); });
      if (!q && !catId && newSiteUrl()) {          // small link to the new site at the bottom
        var ns = document.createElement('a');
        ns.className = 'bs-newsite';
        ns.href = CONFIG.newSite;
        ns.textContent = T('Zur neuen Blobigames-Seite') + ' \u2192';
        box.appendChild(ns);
      }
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
    newSite: newSiteUrl(),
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
      fab.setAttribute('aria-label', T('Spiele durchsuchen'));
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

  function start() {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
  // blobi-grid.js builds the cards from games.json first; read the page once they are in
  // and wait for the translations (language part of blobi-grid.js) when the page is shown in another language
  Promise.all([window.blobiGridReady, window.blobiLangReady]).then(start, start);
})();


/* ================= MEINE SPIELE: hearts + remembering played games (this device only); the search box shows them ================= */
(function () {
  'use strict';
  function T(s) { return window.blobiT ? window.blobiT(s) : s; }
  var MAX_RECENT = 12;
  var FAV_STORE = 'blobi-favs', RECENT_STORE = 'blobi-recent';   // the search box reads these too
  var HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linejoin="round" ' +
    'd="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.9 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.4 0 5.7 3.3 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg>';
  var LETTER_COLORS = ['#e8508f', '#7c5cff', '#2a9d8f', '#f4a261', '#3a86ff', '#ef476f', '#06a77d'];

  var api = window.blobiSearch;
  if (!api) return;
  var byKey = {}, favs = load(FAV_STORE), recent = load(RECENT_STORE), hearts = [];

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
  function reload() { favs = load(FAV_STORE); recent = load(RECENT_STORE); hearts.forEach(paintHeart); }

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
    b.setAttribute('aria-label', (on ? T('Aus Favoriten entfernen') : T('Zu Favoriten hinzufügen')) + ': ' + (g ? g.title : ''));
    b.title = on ? T('Aus Favoriten entfernen') : T('Zu Favoriten');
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

  function build(index) {
    index.forEach(function (g) { byKey[g.key] = g; });
    if (index.length < 5) return;            // not the games page
    heartsOnPage();
  }

  // remember a game when it is opened (cards, pictures, search results)
  function onOpen(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var t = e.target.closest && e.target.closest('a[href], [data-href]');
    if (!t || t.classList.contains('bm-heart') || !keyOfEl(t)) return;
    played(keyOfEl(t));
  }
  document.addEventListener('click', onOpen, true);
  document.addEventListener('auxclick', onOpen, true);
  window.addEventListener('pageshow', function (e) { if (e.persisted) reload(); });   // back button
  window.addEventListener('storage', function (e) {                                // another tab
    if (e.key === FAV_STORE || e.key === RECENT_STORE) reload();
  });

  api.onReady(build);
})();


/* ================= CASTING POPUP: ad for the Grand Theft Blobfish voice casting (it replaced the YouTube popup) =================
   First 30 s after a page opens, then every 3 minutes, at most once in 3 minutes across pages (this device).
   Not on the Kontakt page (the casting is there), not in the app or in frames, not while typing or in full screen.
   Never again once the visitor clicked through or sent an application (the casting form sets the same key). */
(function () {
  'use strict';
  function T(s) { return window.blobiT ? window.blobiT(s) : s; }
  var FIRST = 30000, EVERY = 180000, OFF = 'blobi-casting-ad', LAST = 'blobi-casting-ad-last', LINK = '/contact.html#casting';
  // the old YouTube popup: pages published before 2026-12-19 still have a timer that clicks this hidden button every 3 minutes
  // keep the button (Nicepage places the heading below it relative to it), only unhook it so the timer finds nothing to click
  function noYoutube() { [].forEach.call(document.querySelectorAll('a[href="#popup-569d"]'), function (b) { b.setAttribute('href', '#'); b.classList.remove('u-dialog-link'); }); }
  noYoutube();
  document.addEventListener('DOMContentLoaded', noYoutube);
  window.addEventListener('load', noYoutube);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (window.self !== window.top || /contact/i.test(location.pathname) || get(OFF) === 'off') return;
  if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return;

  var css = '.bc-ad{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(40,10,30,.55);animation:bc-fade .25s ease both}' +
    '.bc-card{position:relative;width:min(420px,100%);max-height:calc(100vh - 32px);overflow:auto;border-radius:22px;background:#fff;box-shadow:0 30px 80px rgba(60,10,40,.4);font-family:Roboto,Arial,sans-serif;text-align:left;animation:bc-pop .4s cubic-bezier(.2,1.4,.4,1) both}' +
    '.bc-sky{position:relative;overflow:hidden;padding:22px 22px 64px;background:linear-gradient(180deg,#ff9fae 0%,#ffb7a8 50%,#ffe2c4 100%)}' +
    '.bc-sun{position:absolute;right:8%;bottom:16px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,#fff7d6 0 42%,rgba(255,240,200,.55) 43%,rgba(255,230,200,0) 70%)}' +
    '.bc-city{position:absolute;left:0;bottom:0;width:100%;height:56px;color:#e46a8f;opacity:.5}' +
    '.bc-kick{position:relative;display:inline-flex;align-items:center;gap:7px;padding:4px 12px 4px 9px;border-radius:999px;background:rgba(255,255,255,.8);color:#b0124c;font:800 12px/1.5 Roboto,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase}' +
    '.bc-kick i{width:8px;height:8px;border-radius:50%;background:#ff3b6b;box-shadow:0 0 0 4px rgba(255,59,107,.2);animation:bc-rec 1.6s ease-in-out infinite}' +
    '.bc-title{position:relative;margin:12px 0 0;font:900 34px/1 Roboto,Arial,sans-serif;letter-spacing:-.02em;text-transform:uppercase;color:#2b1530}' +
    '.bc-title span{display:block;color:#fff;text-shadow:0 2px 0 #e4527f,0 4px 0 #b0124c,0 10px 24px rgba(176,18,76,.35)}' +
    '.bc-body{padding:18px 22px 22px}' +
    '.bc-body p{margin:0;color:#3d3443;font:600 16px/1.45 Roboto,Arial,sans-serif}' +
    '.bc-facts{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0;padding:0;list-style:none}' +
    '.bc-facts li{padding:5px 10px;border-radius:10px;background:#fde7f0;color:#8a1840;font:700 13px/1.3 Roboto,Arial,sans-serif}' +
    '.bc-go{display:flex;align-items:center;justify-content:center;gap:8px;margin:18px 0 0;padding:14px 18px;border-radius:12px;background:#0084ff;color:#fff!important;text-decoration:none!important;font:800 16px/1.2 Roboto,Arial,sans-serif;box-shadow:0 10px 24px rgba(0,132,255,.3)}' +
    '.bc-go:hover{background:#006fd6}' +
    '.bc-later{display:block;width:100%;margin:8px 0 0;padding:10px;border:0;border-radius:12px;background:none;color:#6c6372;font:600 14px/1.2 Roboto,Arial,sans-serif;cursor:pointer}' +
    '.bc-later:hover{background:#f3f2f6}' +
    '.bc-x{position:absolute;right:12px;top:12px;z-index:2;display:grid;place-items:center;width:34px;height:34px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.75);color:#5a2a40;font:400 22px/1 Arial,sans-serif;cursor:pointer}' +
    '.bc-x:hover{background:#fff}' +
    '.bc-card :focus-visible{outline:3px solid rgba(0,132,255,.5);outline-offset:2px}' +
    '@keyframes bc-fade{from{opacity:0}}@keyframes bc-pop{from{opacity:0;transform:translateY(16px) scale(.96)}}@keyframes bc-rec{50%{opacity:.25}}' +
    '@media (prefers-reduced-motion:reduce){.bc-ad,.bc-card,.bc-kick i{animation:none}}';
  var box = null, timer = 0, before = null;

  function busy() {   // typing, another popup or the search open, full screen, tab in the background
    var a = document.activeElement;
    return document.hidden || document.fullscreenElement || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !a.closest('.bc-ad')) ||
      document.querySelector('.u-dialog-visible, .bs-float.bs-open, .bs-results.bs-open');
  }
  function later(ms) { clearTimeout(timer); timer = setTimeout(show, ms); }
  function show() {
    if (get(OFF) === 'off' || box) return;
    var wait = (+get(LAST) || 0) + EVERY - Date.now();
    if (wait > 1000) return later(wait);              // just shown on another page
    if (busy()) return later(15000);
    set(LAST, String(Date.now()));
    open();
    later(EVERY);
  }
  function close() {
    if (!box) return;
    box.remove(); box = null;
    document.removeEventListener('keydown', onKey, true);
    if (before && before.focus) before.focus({ preventScroll: true });
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function el(tag, cls, to, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (to) to.appendChild(e); return e; }
  function open() {
    if (!document.getElementById('bc-css')) { var st = el('style', '', document.head); st.id = 'bc-css'; st.textContent = css; }
    before = document.activeElement;
    box = el('div', 'bc-ad', document.body);
    var card = el('div', 'bc-card', box);
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'bc-title');
    var x = el('button', 'bc-x', card, '×'); x.type = 'button'; x.setAttribute('aria-label', T('Schliessen'));
    var sky = el('div', 'bc-sky', card);
    el('div', 'bc-sun', sky);
    sky.insertAdjacentHTML('beforeend', '<svg class="bc-city" viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 150V112h40V84h26v28h22V58h18V40h8v18h18v92h20V96h30V70h14v26h24v54h22V30l14-14 14 14v120h26V88h40v62h18V64h30V48h10v16h26v86h20V104h36v46h24V24h6V8h6v16h6v126h28V80h34v70h22V100h24V60h16l12-14 12 14v90h30V92h28v58h20V70h36v80h22V40h20v-8h10v8h18v110h26V96h30v54h24V78h40v72h18V56h12v-6h10v6h12v94h28V100h32v50h26V86h30v64h22V118h40V150z"/></svg>');
    var k = el('span', 'bc-kick', sky); el('i', '', k); k.appendChild(document.createTextNode(T('Stimmen gesucht!')));
    var h = el('div', 'bc-title', sky, 'Grand Theft '); h.id = 'bc-title'; h.setAttribute('translate', 'no'); el('span', '', h, 'Blobfish');
    var body = el('div', 'bc-body', card);
    el('p', '', body, T('Leih einer Figur deine Stimme und komm in den Abspann.'));
    var facts = el('ul', 'bc-facts', body);
    el('li', '', facts, T('Freiwilliges Sprecher-Casting')); el('li', '', facts, T('6 Hauptrollen')); el('li', '', facts, T('Unbezahlt, mit Credit im Spiel'));
    var go = el('a', 'bc-go', body, T('Rollen ansehen und bewerben') + ' →'); go.href = LINK;
    var no = el('button', 'bc-later', body, T('Später')); no.type = 'button';
    go.addEventListener('click', function () { set(OFF, 'off'); });
    x.addEventListener('click', close); no.addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', onKey, true);
    go.focus({ preventScroll: true });
  }
  window.blobiCastingAd = open;   // for testing: blobiCastingAd()
  later(FIRST);
})();

})();
