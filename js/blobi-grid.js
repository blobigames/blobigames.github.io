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
    function lift() {   // sit on top of the footer instead of covering its email (no extra padding under the footer)
      var top = foot ? foot.getBoundingClientRect().top : innerHeight;
      sel.style.setProperty('--bl-up', Math.max(0, innerHeight - top) + 'px');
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

  var domReady = new Promise(function (ok) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ok); else ok();
  });
  domReady.then(switcher);
  root.lang = lang;
  if (lang === 'de') { window.blobiLangReady = Promise.resolve(); return; }

  root.classList.add('bl-wait');   // no German flash: the page shows once it is translated (at most 2 s)
  var hide = document.createElement('style');
  hide.textContent = 'html.bl-wait body { opacity: 0 }';
  document.head.appendChild(hide);
  function get(i) {
    return fetch(HOSTS[i] + 'lang/' + lang + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .catch(function (e) { if (HOSTS[i + 1]) return get(i + 1); throw e; });
  }
  var done = Promise.all([get(0), domReady]).then(function (r) {
    dict = r[0];
    for (var k in dict) if (!rev[dict[k]]) rev[dict[k]] = k;
    walk(document.body);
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
   Order + tags: NEU games (set by hand in games.json; "neu-top" ones before "neu" ones) come first; inside the NEU group and the rest, the games
   clicked most in the last 30 days come first. Automatic tags: HOT = top 2 of the last 7 days, FAVORIT = next top 2
   of the last 30 days (counts from short.io via the backup Worker's /popular.json).
   To add a game: edit games.json only (see ADD-A-GAME.md). */
(function () {
'use strict';
if (window.blobiGridStarted) return;
window.blobiGridStarted = true;

var me = document.currentScript;   // games.json and the pictures live next to this script's js/ folder
var HOME = me && me.src ? new URL('../', me.src).href : 'https://blobigames.github.io/';
var GAP = 20, COL_GAP = 19, RAIL = 174, RAIL_GAP = 13, MIN_COL = 230;
var POPULAR = 'https://blobigames-games.blobigames.workers.dev/popular.json';
var GAME_LINK = /blobigames\.short\.gy\/|blob-chat\.html|blobgpt\.vercel\.app/i;
// inside the app: installed from app.html (phone/PC browser) or the Windows tray app (blobigames-app, adds BlobigamesApp/ to its user agent)
var IN_APP = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || /BlobigamesApp\//.test(navigator.userAgent);

var css = document.createElement('style');
css.textContent = [
  /* no floating newsletter box on phones: it covers the bottom of the page, the footer and its snow (and its close button did nothing) */
  '@media (max-width: 767px), (pointer: coarse) and (max-height: 500px) { .formkit-slide-in { display: none !important } }',
  /* while loading: hide the old cards so they don't flash */
  '.bg-loading .u-carousel-item .u-sheet > :not(h1):not([href^="#"]):not(.bg-wrap), .bg-loading .u-tab-pane .u-container-layout > :not(.bg-wrap) { visibility: hidden }',
  '.bg-wrap { position: relative; box-sizing: border-box; display: flex; align-items: flex-start; gap: ' + RAIL_GAP + 'px; margin: 20px auto 40px; text-align: left }',
  '.u-carousel .bg-wrap { width: min(' + (3 * 310 + 2 * COL_GAP + 2 * (RAIL + RAIL_GAP)) + 'px, calc(100vw - 40px)); margin-left: 50%; transform: translateX(-50%) }',
  '.u-tab-pane .bg-wrap { width: 100%; margin: 12px 0 24px }',
  '.u-tabs > .u-tab-list > li { display: flex } .u-tabs > .u-tab-list > li > .u-tab-link { flex: 1; display: flex; align-items: center; justify-content: center; text-align: center }',   // all tabs as tall as the longest label (2-3 lines in Ukrainian), label centred, active pink fills the tab
  '.u-carousel .bg-wrap { margin-top: 36px }',
  /* the three slide backgrounds are one gradient that joins edge to edge; "cover" cut the edges off on these tall slides */
  '.u-carousel .u-carousel-item.u-image:has(.bg-wrap) { background-size: 100% 100% }',
  /* the waiting slides are laid out already (only unseen): building 5000px of cards as a slide started made it stutter */
  '.u-carousel .u-carousel-item:not(.u-active):not(.u-carousel-item-next):not(.u-carousel-item-prev):has(.bg-wrap) { display: block; position: absolute; top: 0; left: 0; visibility: hidden; transition: none }',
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
  '.bg-ad img { display: block; width: 100%; height: 100%; object-fit: cover }',
  '.bg-ad-text { display: flex; align-items: center; justify-content: center; color: #555c66 !important; text-decoration: none !important; writing-mode: vertical-rl; line-height: 1.1; text-align: center; font-size: 20px }',
  '.bg-ad-text strong { font-size: 18px }',
  /* the newsletter form section: Kit moves the form into a slide-in, which left an empty pink strip above the footer */
  'section:has(> .u-sheet > .u-custom-html.u-hidden-lg.u-hidden-md.u-hidden-sm:only-child) { display: none }',
  '.bg-grid { flex: 1; min-width: 0; display: flex; align-items: flex-start; gap: ' + COL_GAP + 'px }',
  '.bg-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: ' + GAP + 'px }',
  '.bg-card { position: relative; border-radius: 10px; background: #e0e5eb; color: #111 }',
  '.bg-pic { position: relative; display: block }',
  '.bg-pic img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 10px 10px 0 0; cursor: pointer; background: #cfd5dc }',
  '.bg-scratch { position: absolute; left: 10px; top: 10px; padding: 0 6px; border-radius: 5px; background: #ffcd35; color: #111; font: 16px/22.4px Roboto, sans-serif; text-transform: uppercase; letter-spacing: 1px; pointer-events: none }',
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
  var c = el('div', 'bg-card');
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
  if (x.image) { var i = el('img', '', a); picture(i, x.image); i.alt = T('Werbung'); i.loading = 'lazy'; i.decoding = 'async'; }
  else {
    var p = el('span', '', a);   // one flex child, so the br makes a second column
    el('span', '', p).textContent = T(x.text || T('Hier könnte Ihre Werbung stehen'));
    if (/^mailto:/.test(x.link)) { el('br', '', p); el('strong', '', p).textContent = x.link.slice(7); }   // show the address, like the old Nicepage box
  }
  return a;
}

// Put the cards into columns: each card goes into the column that is shortest right now
function layout(w) {
  var width = w.wrap.clientWidth;
  if (!width) return;                              // hidden (other slide/tab): done when it is shown
  if (w.rails) w.wrap.classList.toggle('bg-rails', width - 2 * (RAIL + RAIL_GAP) >= 3 * MIN_COL);
  var gw = w.grid.clientWidth, n = window.innerWidth < 576 ? 2 : Math.max(2, Math.min(3, Math.floor((gw + COL_GAP) / (MIN_COL + COL_GAP))));
  if (w.n === n && w.gw === gw) return;
  w.n = n; w.gw = gw;
  var cols = [];
  w.grid.textContent = '';
  for (var i = 0; i < n; i++) cols.push(el('div', 'bg-col', w.grid));
  w.cards.forEach(function (c) {
    var best = cols[0];
    cols.forEach(function (col) { if (col.offsetHeight < best.offsetHeight) best = col; });
    best.appendChild(c);
  });
}

// ---- order + automatic tags from the click counts
function key(link) { return /short\.gy\//i.test(link) ? link.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop().toLowerCase() : ''; }
function clicks(pop, period, g) { return (pop && pop[period] && pop[period][key(g.link)]) || 0; }
// "neu-top" looks like NEU but goes before the other NEU games (a game added after a big update)
function newRank(g) { return { 'neu-top': 2, neu: 1 }[String(g.tag || '').toLowerCase()] || 0; }
function isNew(g) { return newRank(g) > 0; }
// NEU-top first, then NEU, then most clicks in 30 days; same count keeps the order of games.json
function ordered(games, pop) {
  return games.map(function (g, i) { return { g: g, i: i }; }).sort(function (a, b) {
    return (newRank(b.g) - newRank(a.g)) || (clicks(pop, 'month', b.g) - clicks(pop, 'month', a.g)) || (a.i - b.i);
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
  if (g.tag && !/^(hot|favorit)$/i.test(g.tag)) t.push(isNew(g) ? 'Neu' : g.tag);
  if (won[g.link]) t.push(won[g.link]);
  return t;
}

// Featured: 3 of the section's less clicked games (lower half of the last 30 days; no NEU/HOT/FAVORIT),
// a different 3 every day (the same for everyone)
function featured(sec, games, pop, won) {
  var pool = games.filter(function (g) { return !isNew(g) && !won[g.link]; });
  if (pool.length < 6) return [];                   // too few to turn: no Featured row
  if (pop && pop.month) {
    var low = pool.slice().sort(function (a, b) { return clicks(pop, 'month', a) - clicks(pop, 'month', b); })
      .slice(0, Math.max(3, Math.ceil(pool.length / 2)));
    pool = sec.games.filter(function (g) { return low.indexOf(g) >= 0; });   // games.json order, so the daily turn is steady
  }
  var d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), out = [];
  for (var k = 0; k < 3; k++) out.push(pool[(day * 3 + k) % pool.length]);
  return out;
}

function build(host, sec, opts) {
  var wrap = el('div', 'bg-wrap'), w = { wrap: wrap, rails: opts.rails, n: 0, gw: 0 };
  var left = el('div', 'bg-rail', wrap), main = el('div', 'bg-main', wrap);
  var right = el('div', 'bg-rail', wrap);
  if (opts.rails) {
    (sec.adsLeft || []).forEach(function (x) { left.appendChild(ad(x)); });
    (sec.adsRight || []).forEach(function (x) { right.appendChild(ad(x)); });
  }
  var games = ordered(sec.games, opts.pop).filter(function (g) { return !opts.phone || g.phone !== false; });
  // Featured row on top of this slide/tab's games (sections with "awards": false, like the apps, have none)
  var picks = sec.awards === false ? [] : featured(sec, games, opts.pop, opts.won);
  if (picks.length) {
    var f = el('div', 'bg-featured', main);
    el('div', 'bg-flabel', f).textContent = T('Featured');
    var row = el('div', 'bg-frow', f);
    picks.forEach(function (g) {
      var c = row.appendChild(card(g, sec, opts.first, tagsOf(g, {}), opts.phone)), p = c.querySelector('p.bg-text');
      if (p) p.title = p.textContent;               // the text is cut to 2 lines here
    });
    games = games.filter(function (g) { return picks.indexOf(g) < 0; });   // not twice on the same slide
  }
  w.grid = el('div', 'bg-grid', main);
  w.cards = games.map(function (g, i) { return card(g, sec, opts.first && i < 6, tagsOf(g, opts.won), opts.phone); });
  var col = el('div', 'bg-col', w.grid);           // in the page right away (search + tour read them); sorted into columns once visible
  w.cards.forEach(function (c) { col.appendChild(c); });
  host.appendChild(wrap);
  return w;
}
function unlock(e, stop) {                          // fixed heights from the old layout -> grow with the cards
  for (; e && e !== stop; e = e.parentElement) { e.style.minHeight = '0'; e.style.height = 'auto'; }
}

var allWraps = [], relayoutAll = function () {};   // for the app part at the end
function render(data, pop) {
  var secs = data.sections, all = allWraps, wonPc = awards(secs, pop, false), wonPhone = awards(secs, pop, true);
  var carousel = slice(document.querySelectorAll('.u-carousel')).filter(hasGames)[0];
  if (carousel) slice(carousel.querySelectorAll('.u-carousel-item')).forEach(function (item, i) {
    if (!secs[i]) return;
    var sheet = item.querySelector('.u-sheet') || item;
    slice(sheet.children).forEach(function (c) {
      if (c.tagName !== 'H1' && !(c.matches('a[href^="#"]'))) c.remove();
    });
    sheet.style.minHeight = '0';
    item.classList.remove('u-hidden-lg');           // also show the PC layout on small laptops (995-1199px)
    slice(item.querySelectorAll('h1.u-hidden-lg')).forEach(function (h) { h.classList.remove('u-hidden-lg'); h.classList.add('bg-title'); });   // the Apps title was hidden there: no title, and the arrows (placed beside it) jumped off the top
    var w = build(sheet, secs[i], { rails: true, first: i === 0, pop: pop, won: wonPc });
    w.box = item; w.inner = sheet;
    all.push(w);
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
      var w = build(host, secs[i], { phone: true, first: i === 0, pop: pop, won: wonPhone });
      w.box = pane; w.inner = host;
      all.push(w);
    });
  }
  // "get the app" line under the cards of every slide/tab (both sites, not inside the app itself)
  if (!IN_APP) all.forEach(function (w) {
    var p = el('p', 'bg-app'), a = el('a', '', p);
    a.href = abs('app.html');
    a.textContent = T('📲 Blobigames als App holen – auch offline spielen');
    w.wrap.parentNode.insertBefore(p, w.wrap.nextSibling);
  });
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
  if (carousel) carousel.addEventListener('transitionend', placeArrows);
  // every slide (PC) / tab (phone) as tall as the tallest one, so the page and its scroll bar don't jump when switching
  var groups = [all.filter(function (w) { return w.box && w.box.classList.contains('u-carousel-item'); }),
                all.filter(function (w) { return w.box && !w.box.classList.contains('u-carousel-item'); })];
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
  var relayout = relayoutAll = function () { all.forEach(layout); groups.forEach(even); placeArrows(); };
  relayout();
  // only for a real change of size: a slide or tab that just shows again must not lay out everything mid-animation
  var resized = function (list) {
    var changed = false;
    list.forEach(function (e) {
      var t = e.target, size = t.clientWidth + 'x' + t.clientHeight;
      if (t.clientWidth && t.bgSize !== size) { t.bgSize = size; changed = true; }
    });
    if (changed) relayout();
  };
  if (window.ResizeObserver) { var ro = new ResizeObserver(resized); all.forEach(function (w) { ro.observe(w.wrap); }); }
  else window.addEventListener('resize', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { all.forEach(function (w) { w.n = 0; }); relayout(); });
}

// the loader in the page head may have started these already (blocked github.io: fetch again from this script's host)
var SIZES = {};
var sizesReq = (window.blobiSizesReq || Promise.reject()).catch(function () {
  return fetch(HOME + 'images/small/sizes.json').then(function (r) { return r.json(); });
}).then(function (s) { SIZES = s || {}; }, function () {});
var dataReq = (window.blobiGamesReq || Promise.reject()).catch(function () {
  return fetch(HOME + 'games.json', { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error('games.json ' + r.status);
    return r.json();
  });
});
var domReady = new Promise(function (ok) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ok); else ok();
});
// click counts are optional: without them (no key yet, blocked, slow) the order of games.json is used
var popReq = Promise.race([
  window.blobiPopularReq || fetch(POPULAR).then(function (r) { return r.json(); }).catch(function () { return null; }),
  new Promise(function (ok) { setTimeout(ok, 1500, null); })   // the Worker answers from its cache in ~0.2 s
]);
var done = Promise.all([dataReq, domReady, popReq, sizesReq]).then(function (r) { render(r[0], r[2]); })
  .catch(function (e) { if (window.console) console.warn('blobi-grid: keeping the old cards', e); })
  .then(function () { document.documentElement.classList.remove('bg-loading'); });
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
  var inApp = IN_APP;
  // Windows tray app (site-preload.js): other sites' games with "download" in games.json can be saved there by playing them once
  var APP = window.blobiApp;
  // offline: the grid shows only the playable games (Featured ones too) under a count; the others fold into a list of small pictures + names.
  // Back online everything returns from w.allCards / w.featCards.
  var compact = function () {
    var offline = !navigator.onLine, changed = false;
    document.documentElement.classList.toggle('bg-offline', offline);
    allWraps.forEach(function (w) {
      var f = w.wrap.querySelector('.bg-featured'), row = f && f.querySelector('.bg-frow'), main = w.grid.parentNode;
      w.allCards = w.allCards || w.cards;
      w.featCards = w.featCards || (row ? slice(row.children) : []);
      var isOff = function (c) { return c.classList.contains('bg-off'); };
      var both = w.featCards.concat(w.allCards), off = offline ? both.filter(isOff) : [], sig = offline + '/' + off.length;
      if (sig === w.sig) return;
      w.sig = sig; w.n = 0; changed = true;
      w.cards = offline ? both.filter(function (c) { return !isOff(c); }) : w.allCards;
      if (f) { f.hidden = offline; if (!offline) w.featCards.forEach(function (c) { row.appendChild(c); }); }
      if (w.offHead) w.offHead.remove();
      if (w.offList) w.offList.remove();
      w.offHead = w.offList = null;
      if (!offline) return;
      w.offHead = el('div', w.cards.length ? 'bg-offhead' : 'bg-offempty');
      main.insertBefore(w.offHead, w.grid);
      if (!w.cards.length) w.offHead.textContent = T('Ohne Internet ist hier nichts spielbar.');
      else { el('span', '', w.offHead).textContent = T('Ohne Internet spielbar'); el('span', 'bg-offn', w.offHead).textContent = w.cards.length; }
      if (!off.length) return;
      w.offList = el('details', 'bg-offlist', main);
      w.offList.open = !w.cards.length;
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
    allWraps.forEach(function (w) { (w.allCards || []).forEach(function (c) { if (cards.indexOf(c) < 0) cards.push(c); }); });   // + the ones compact() took out of the page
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
  addEventListener('offline', mark);
  addEventListener('online', function () { mark(); dataReq.then(save).catch(function () {}); });
}
})();

/* ================= SNOW =================
   Falling snow that belongs to the page (it moves with scrolling and with the sliding carousel), and a layer of
   snow on top of the footer: grab it for a snowball, roll it to make it bigger, stack balls into a snowman
   (2 = face, buttons, arms and scarf, 3 = hat too), throw to smash or out of the screen.
   Only December to February (the visitor's date), every year. Off for visitors who asked for less motion. */
(function () {
  'use strict';
  var month = new Date().getMonth();   // 0 = January
  if ((month > 1 && month < 11) || window.blobiSnow || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sky = window.blobiSnow = document.createElement('canvas');   // the falling flakes and the flying crumbs
  if (!sky.getContext) return;
  sky.setAttribute('aria-hidden', 'true');
  sky.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147480000';   // under the language switcher
  var last = 0, time = 0, seen = 0, slide = null, slideX = 0, fall = null;

  // The falling flakes. Runs in a background thread where the browser can, so that a busy page cannot make the snow stutter:
  // it must use nothing from outside this function.
  function snowfall(port) {
    var canvas, ctx, DOT, STARS, CRUMB, flakes = [], crumbs = [], w = 0, h = 0, sharp = 1, last = 0, time = 0, scrolled = 0, swiped = 0;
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
        x: Math.random() * w, y: Math.random() * h,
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
    function frame(now) {
      var real = last ? (now - last) / 1000 : 0, dt = Math.max(0, Math.min(real, .05)); last = now; time += dt;
      if (real < .5) usual += (real - usual) * .02;
      if (time > judge && usual > 1 / 38 && share > .3) {   // this computer cannot keep up: fewer flakes, then look again
        share *= .65; judge = time + 4; usual = 1 / 60;
        resize(w, h, sharp);
      }
      var wind = Math.sin(time * .13) * 14 + Math.sin(time * .37) * 8;       // slow gusts
      ctx.clearRect(0, 0, w, h);
      flakes.forEach(function (f) {
        f.y += f.fall * dt - scrolled * f.deep;
        f.x += (wind * f.fall / 45 + Math.sin(time + f.phase) * f.sway) * dt + swiped * f.deep;
        if (f.y > h + f.size || f.y < -f.size) {   // back in on the other side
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
        c.vy += 1000 * dt; c.vx *= 1 - dt; c.x += c.vx * dt; c.y += c.vy * dt; c.life -= dt;
        if (c.life <= 0 || c.y > c.floor + c.r) { crumbs.splice(i, 1); continue; }
        var d = c.r * 2 * Math.min(1, c.life * 4);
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
      scrolled += m.scrolled || 0; swiped += m.swiped || 0;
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
  var PACK = 4;   // a ball of 4 units of area takes 1 unit out of the (flat, side view) layer, or the layer could not make a big one
  var foot, stage, pile, pctx, strip, sharp = 1, wide = 0, snow = [], goal = [], under = [], balls = [], doomed = [];
  var held = null, grab = null, skin = null, light = [];
  var raf = 0, timer = 0, rained = 0, lacking = false, footSeen = false;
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
      snow[i] = old.length ? old[Math.round(i * (old.length - 1) / (n - 1))] : goal[i];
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
  function ground(b) { return 2 - snow[col(b.x)] - b.r; }   // where the middle of a ball lying here is

  // snow goes on and comes off most in the middle and fades out to the sides, so it never leaves steps
  function add(x, area, spread) {
    var c = col(x);
    for (var i = -spread; i <= spread; i++) {
      var j = inside(c + i);
      snow[j] = Math.max(snow[j], Math.min(MOST, snow[j] + area / COL * (1 - Math.abs(i) / (spread + 1)) / (spread + 1)));
    }
    markCols(c - spread, c + spread);
  }
  function take(x, area, spread) {   // only snow that is really there; gives back how much that was
    var c = col(x), got = 0;
    for (var i = -spread; i <= spread; i++) {
      var j = inside(c + i), d = Math.min(snow[j], area / COL * (1 - Math.abs(i) / (spread + 1)) / (spread + 1));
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
      var d = snow[i] - snow[i - 1], over = Math.abs(d) - 6;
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
  function recover() {   // every hole rises evenly, deep ones faster: no grains, no jumps
    var now = performance.now(), dt = (now - rained) / 1000, a = -1, z = 0, full = goal.slice();
    rained = now;
    balls.forEach(function (b) {   // it does not bury a ball, only its foot
      if (b.hand || !lies(b)) return;
      for (var i = col(b.x - b.r); i <= col(b.x + b.r); i++) full[i] = Math.min(full[i], b.r * .35 - b.y - b.r);
    });
    for (var i = 0; i < snow.length; i++) {
      var d = full[i] - snow[i];
      if (d <= 0) continue;
      snow[i] += Math.min(d, (.3 + d * .06) * dt);
      if (a < 0) a = i;
      z = i;
    }
    lacking = a >= 0;
    if (!lacking || !footSeen) { clearInterval(timer); timer = 0; }
    if (lacking) markCols(a, z);
  }

  /* ---- the balls ---- */
  function burst(x, y, r, count, push, vx, vy) {
    var at = foot.getBoundingClientRect();
    if (at.top + y < innerHeight + 200)
      fall({ burst: { x: at.left + x, y: at.top + y, r: r, count: Math.ceil(count), push: push, vx: vx || 0, vy: vy || 0, floor: at.top - snow[col(x)] } });
  }
  function make(x, y, r) {
    var b = { x: x, y: y, r: r, vx: 0, vy: 0, turn: Math.random() * 6, on: [], awake: true, hand: false, low: false, level: 0, still: 0, seed: Math.random(), look: '', until: 0 };
    b.el = document.createElement('div');
    b.el.style.cssText = 'position:absolute;left:-50px;top:' + (HIGH - 50) + 'px;width:100px;height:100px;border-radius:50%;pointer-events:auto;touch-action:none;cursor:grab;will-change:transform';
    b.el.ball = b;
    b.skin = square(256); b.skin.getContext('2d').drawImage(skin, 0, 0);   // the lumps: only turned, never drawn again
    b.pic = document.createElement('canvas');                              // light, shadow and clothes: drawn when they change
    b.skin.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;max-width:none;will-change:transform';
    b.pic.style.cssText = 'position:absolute;pointer-events:none;max-width:none';
    b.el.appendChild(b.skin); b.el.appendChild(b.pic);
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
    if (lies(b)) markFoot(b);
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
    add(b.x, Math.PI * b.r * b.r / PACK, Math.max(6, Math.min(150, b.r / 2 | 0)));   // its snow goes back into the layer
    remove(b);
  }
  function crash(b, o) {   // the thrown ball and the whole snowman it hits, one ball after the other
    var all = [o];
    for (var i = 0; i < all.length; i++)
      all[i].on.concat(riders(all[i])).forEach(function (p) { if (all.indexOf(p) < 0) all.push(p); });
    all.forEach(function (p, i) { if (!doomed.some(function (d) { return d.b === p; })) doomed.push({ b: p, at: time + i * .07 }); });
    splat(b);
  }
  function breaks(b) { return SMASH + b.r * 3; }   // bigger balls survive a harder landing
  function rest(b, on) {   // snow thuds and stays where it lands: no sliding, rolling or bouncing
    if (b.vy > 260) burst(b.x, b.y + b.r * .8, b.r * .5, 5, 90);
    b.awake = false; b.on = on; b.vx = b.vy = 0; b.still = 0;
    b.level = on.reduce(function (n, o) { return Math.max(n, o.level + 1); }, 0);
    b.dirty = true;
    on.forEach(function (o) { o.dirty = true; });   // the shadow on it
    if (!on.length) markFoot(b);
    dress();
  }
  function apart(b, o) { return b.r + o.r - Math.min(b.r, o.r) * SEAT; }
  function gap(b, o) { return Math.hypot(b.x - o.x, b.y - o.y) - apart(b, o); }   // below 0: they are in each other
  function crowded(b, group) { return balls.some(function (o) { return o !== b && group.indexOf(o) < 0 && gap(b, o) < -.5; }); }
  function shift(group, x, y) { for (var i = 0; i < group.length; i++) { group[i].x += x; group[i].y += y; } }
  // Moves balls together, around the others and never below the snow. If that leaves one inside another ball they do not
  // move at all, so balls can never go through each other. Gives back whether they moved.
  function go(group, x, y) {
    var lead = group[0], x0 = lead.x, y0 = lead.y, busy = true;
    shift(group, x, y);
    lead.low = false;
    for (var pass = 0; busy && pass < 8; pass++) {
      busy = false;
      for (var m = 0; m < group.length; m++) {
        var b = group[m];
        for (var i = 0; i < balls.length; i++) {
          var o = balls[i], dx = b.x - o.x, dy = b.y - o.y, far = b.r + o.r;
          if (dx > far || dx < -far || dy > far || dy < -far || group.indexOf(o) >= 0) continue;
          var d = Math.hypot(dx, dy) || 1, deep = apart(b, o) - d;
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
    b.turn += b.vx * dt / b.r;
    var n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / (Math.min(b.r, 30) * .4))), x0 = b.x, y0 = b.y, near;
    for (var k = 0; k < n; k++) {
      var x = b.vx * dt / n, y = b.vy * dt / n;
      for (var i = 0; i < balls.length; i++) {
        var o = balls[i], dx = b.x + x - o.x, dy = b.y + y - o.y, d = Math.hypot(dx, dy) || 1;
        if (o === b || d >= apart(b, o)) continue;
        var nx = dx / d, ny = dy / d, speed = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny;
        if (speed > breaks(b) && !o.hand) return crash(b, o);
        if (speed > 0) { b.vx += nx * speed; b.vy += ny * speed; }   // it does not bounce, it only slides along
      }
      var hard = Math.hypot(b.vx, b.vy) > breaks(b);
      if (!go([b], x, y)) { b.vx = b.vy = 0; break; }
      if (b.x + b.r < 0 || b.x - b.r > wide) return remove(b);   // thrown off the screen: gone
      near = balls.filter(function (o) { return o !== b && !o.hand && !o.awake && o.y > b.y && gap(b, o) < .5; });
      var left = near.some(function (o) { return o.x > b.x; }), right = near.some(function (o) { return o.x <= b.x; });
      var top = near.filter(function (o) { return (o.y - b.y) / apart(b, o) > .66; })[0];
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
    var x0 = b.x, y0 = b.y, low = b.low, rolled = 0, d = 0;
    for (var i = 0; i < 60; i++) {
      var x = b.x, y = b.y;
      d = Math.hypot(tx - x, ty - y);
      if (d < .1) break;
      var s = Math.min(1, Math.max(3, b.r * .3) / d);
      var moved = go(group, (tx - x) * s, (ty - y) * s);
      if (b.low) { rolled += Math.abs(b.x - x); b.turn += (b.x - x) / b.r; grow(b, Math.abs(b.x - x)); }
      if (!moved || Math.hypot(b.x - x, b.y - y) < .3) { d = 0; break; }   // another ball is in the way
    }
    if (b.low !== low) b.dirty = true;
    if (b.low || low) { mark(x0 - b.r - 34, x0 + b.r + 34); markFoot(b); }
    if (rolled > 6 && Math.random() < .3) burst(b.x, b.y + b.r * .9, b.r * .3, 1, 60);
    var now = performance.now();
    grab.trail.push({ t: now, x: b.x, y: b.y });
    while (grab.trail.length > 8) grab.trail.shift();
    if (d > .5 && Math.hypot(b.x - x0, b.y - y0) > .3) wake();   // not there yet
  }
  function grow(b, rolled) {   // rolling picks up the snow under the ball; on bare ground it stays as it is
    var most = Math.max(40, Math.min(innerWidth, innerHeight) * .3), deep = snow[col(b.x)], r = b.r;
    if (r >= most || rolled <= 0 || deep < .5) return;
    var got = take(b.x, rolled * deep * .8, 3);
    b.r = Math.min(most, Math.sqrt(r * r + got * PACK / Math.PI));
    if (crowded(b, [])) b.r = r;   // no room to grow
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
  // the light from the upper left and the soft blue side that make a ball round. A ball lying in the snow is white at its foot.
  function shading(lying) {
    var c = square(256), g = c.getContext('2d');
    circle(g, 128, 128, 127); g.clip();
    var r = g.createRadialGradient(92, 80, 20, 112, 104, 172);
    r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(.3, 'rgba(255,255,255,.15)'); r.addColorStop(.5, 'rgba(150,165,230,.04)');
    r.addColorStop(.8, 'rgba(146,160,230,.3)'); r.addColorStop(1, 'rgba(140,148,226,.55)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    r = g.createRadialGradient(128, 128, 104, 128, 128, 127);   // light coming back from the snow around it
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(255,240,250,.5)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    if (lying) {
      r = g.createLinearGradient(0, 150, 0, 240);
      r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, '#fff');
      g.fillStyle = r; g.fillRect(0, 150, 256, 106);
    }
    return c;
  }
  function drawBall(b) {
    var r = b.r, dressed = b.face != null || b.arms != null, k = dressed ? 2.3 : r < 30 ? 1.4 : 1.12;   // k: how far the picture reaches, in radii
    var size = Math.min(640, Math.ceil(2 * k * r * sharp / 64) * 64), g = b.g || (b.g = b.pic.getContext('2d')), s = size / (2 * k * r);
    if (b.pic.width !== size) b.pic.width = b.pic.height = size; else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, size, size); }
    if (b.k !== k) { b.k = k; b.pic.style.left = b.pic.style.top = 50 - 50 * k + 'px'; b.pic.style.width = b.pic.style.height = 100 * k + 'px'; }
    g.setTransform(s, 0, 0, s, size / 2, size / 2);
    b.drawn = r;
    circle(g, 0, 0, r + .5); g.strokeStyle = 'rgba(150,140,215,.5)'; g.lineWidth = 1.8; g.stroke();
    g.drawImage(light[lies(b) ? 1 : 0], -r, -r, r * 2, r * 2);
    var above = riders(b);
    if (above.length) {   // the soft shadow of what stands on it
      g.save();
      circle(g, 0, 0, r); g.clip();
      above.forEach(function (o) {
        g.beginPath(); g.ellipse(o.x - b.x + o.r * .06, o.y - b.y + o.r * .24, o.r * 1.04, o.r * .95, 0, 0, 7);
        g.fillStyle = 'rgba(140,150,220,.3)'; g.fill();
      });
      g.restore();
    }
    if (dressed) outfit(g, b, r);
    b.dirty = time < b.until;   // still appearing: draw again
  }
  function showBall(b) {
    var z = b.level + (b.hand ? 400 : 1), turn = 'rotate(' + b.turn.toFixed(2) + 'rad)', t = 'translate3d(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px,0) scale(' + (b.r / 50).toFixed(4) + ')';
    if (b.dirty && (time >= b.until || (b.odd = !b.odd))) drawBall(b);   // clothes appear at half the frame rate, which nobody sees
    if (b.z !== z) b.el.style.zIndex = b.z = z;
    if (b.t !== t) b.el.style.transform = b.t = t;
    if (b.turned !== turn) b.skin.style.transform = b.turned = turn;
  }

  function drawPile() {
    var x0 = Math.floor(Math.max(0, from) * sharp) / sharp, x1 = Math.ceil(Math.min(wide, to) * sharp) / sharp, i;
    from = 1e9; to = -1e9;
    if (x1 <= x0) return;
    var g = pctx, first = inside(Math.floor(x0 / COL) - 3), end = inside(Math.ceil(x1 / COL) + 3), shown = [];
    var lying = balls.filter(function (b) {
      return lies(b) && b.x + b.r + 34 > x0 && b.x - b.r - 34 < x1;
    });
    for (i = first; i <= end; i++)   // drawn a bit smoother than it is, so it reads as one soft layer
      shown[i] = (snow[inside(i - 2)] + 2 * snow[inside(i - 1)] + 3 * snow[i] + 2 * snow[inside(i + 1)] + snow[inside(i + 2)]) / 9;
    // Where a ball lies, the layer itself swells up around its foot.
    var flat = shown.slice();
    lying.forEach(function (b) {
      var at = col(b.x), high = flat[at] === undefined ? snow[at] : flat[at], rise = Math.min(b.r * .4, 14);
      var half = Math.sqrt(Math.max(0, b.r * b.r - Math.pow(-high - rise - b.y, 2))) * .9, out = half + rise * 1.6;
      for (var i = Math.max(first, Math.floor((b.x - out) / COL)); i <= Math.min(end, Math.ceil((b.x + out) / COL)); i++) {
        var d = Math.abs(i * COL - b.x), part = d <= half ? 1 : d < out ? Math.pow((out - d) / (out - half), 2) : 0;
        shown[i] = Math.max(shown[i], flat[i] + rise * part * Math.min(1, flat[i] / 5));   // nothing on bare ground
      }
    });
    function layer() {   // one closed shape for each stretch that has snow; bare stretches have nothing, not even a line
      g.beginPath();
      for (var s = first; s <= end; s++) {
        if (shown[s] <= .6) continue;
        var t = s;
        while (t < end && shown[t + 1] > .6) t++;
        var a = Math.max(first, s - 1), z = Math.min(end, t + 1);
        g.moveTo(a * COL, -shown[a]);
        for (var i = a + 1; i <= z; i++) g.lineTo(i * COL, -shown[i]);
        for (i = z; i >= a; i--) g.lineTo(i * COL, under[i] * Math.min(1, shown[i] / 5));
        g.closePath();
        s = t;
      }
    }
    g.save();
    g.beginPath(); g.rect(x0, -ROOM, x1 - x0, ROOM + OVER); g.clip();
    g.clearRect(x0, -ROOM, x1 - x0, ROOM + OVER);
    layer(); g.strokeStyle = 'rgba(150,140,215,.5)'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
    g.globalCompositeOperation = 'destination-out';   // no line across a ball: it and the snow are one shape
    lying.forEach(function (b) { dot(g, b.x, b.y, b.r, '#000'); });
    g.globalCompositeOperation = 'source-over';
    var blue = g.createLinearGradient(0, -8, 0, 18);
    blue.addColorStop(0, '#fff'); blue.addColorStop(1, '#dfe4fb');
    g.fillStyle = blue;
    layer(); g.fill();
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

  /* ---- the snowman: two balls give it a face, buttons, arms and a scarf; a third one a hat ---- */
  function dress() {
    var heads = [], bodies = [];
    balls.forEach(function (b) {
      if (b.awake || b.on.length !== 1 || riders(b).length || riders(b.on[0]).length !== 1) return;
      for (var o = b, n = 1; o.on.length === 1; o = o.on[0]) n++;
      heads.push(b); bodies.push(b.on[0]);
      if (b.face == null) { b.face = time; burst(b.x, b.y, b.r * .5, 7, 110); show(b); }
      if (n > 2 && b.hat == null) { b.hat = time; show(b); }
      if (b.on[0].arms == null) { b.on[0].arms = time; show(b.on[0]); }
    });
    balls.forEach(function (b) {
      if (b.awake || b.hand) return;   // keeps its things while it falls or is carried
      if (b.face != null && heads.indexOf(b) < 0) { b.face = b.hat = null; b.dirty = true; }
      if (b.arms != null && bodies.indexOf(b) < 0) { b.arms = null; b.dirty = true; }
    });
    wake();
  }
  function show(b) { b.until = time + 1.05; b.dirty = true; }
  function watch() {   // snowmen look at the ball in your hand or in the air, and get scared of a fast one
    var fast = balls.filter(function (b) { return b.awake && !b.hand && Math.hypot(b.vx, b.vy) > 500; })[0], it = held || fast;
    balls.forEach(function (b) {
      if (b.face == null) return;
      var look = '';
      if (it && it !== b) {
        var a = Math.round(Math.atan2(it.y - b.y, it.x - b.x) / Math.PI * 6);
        look = a + (it === fast && Math.hypot(it.x - b.x, it.y - b.y) < 450 ? '!' : '');
      }
      if (look !== b.look) { b.look = look; b.dirty = true; }
    });
  }
  function outfit(g, b, r) {
    var tint = [['#de4a65', '#c23652', '#f6b3bf'], ['#2fa58d', '#238270', '#b8ecdf'], ['#7a63d6', '#5f4ab5', '#d3c9fa'], ['#f08a32', '#cf6f1c', '#ffdcb8']][b.seed * 4 | 0], p;
    if (b.arms != null) {
      p = ease(b.arms, 0, .5);
      if (p) [-1, 1].forEach(function (side) { arm(g, 0, 0, r, side, p); });
      [-.3, .06, .42].forEach(function (s, i) {
        var q = ease(b.arms, .2 + i * .1, .25), size = Math.max(1.6, Math.min(9, r * .08)) * q;
        if (!q) return;
        dot(g, 0, r * s, size, '#32323f');
        dot(g, size * .3, r * s - size * .35, size * .25, '#fff');
      });
    }
    if (b.face == null) return;
    p = ease(b.face, .5, .5);
    if (p) scarf(g, 0, 0, r, p, tint);
    var a = parseInt(b.look, 10) * Math.PI / 6;
    face(g, 0, 0, r, b.face, b.look ? [Math.cos(a) * r * .07, Math.sin(a) * r * .07] : [0, 0], b.look.slice(-1) === '!');
    if (b.hat != null && (p = ease(b.hat, .15, .5))) hat(g, 0, 0, r, p, tint, b.seed * 12 % 3 | 0);
  }
  function ease(since, delay, length) { var p = Math.max(0, Math.min(1, (time - since - delay) / length)); return 1 - Math.pow(1 - p, 3); }
  function twig(g, width, points) {   // thinner towards its end
    g.strokeStyle = '#76503c'; g.lineCap = 'round';
    for (var i = 1; i < points.length; i++) {
      g.lineWidth = width * (1 - .28 * (i - 1));
      g.beginPath(); g.moveTo(points[i - 1][0], points[i - 1][1]); g.lineTo(points[i][0], points[i][1]); g.stroke();
    }
  }
  function arm(g, x, y, a, side, p) {
    var at = function (dx, dy) { return [x + side * a * (.84 + dx * p), y + a * (-.12 + dy * p)]; };
    var width = Math.max(2, Math.min(7, a * .085));
    twig(g, width, [at(0, 0), at(.42, -.28), at(.82, -.36)]);
    twig(g, width * .6, [at(.42, -.28), at(.46, -.66)]);
    twig(g, width * .45, [at(.66, -.33), at(.86, -.58)]);
  }
  function scarf(g, x, y, r, p, tint) {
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
    [-.45, -.05, .35].forEach(function (dx) {
      var top = at(dx, .7), low = at(dx + .1, 1.3);
      g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(low[0], low[1]); g.stroke();
    });
    g.restore();
  }
  function face(g, x, y, r, since, look, scared) {
    var coal = '#32323f', p;
    g.save();
    g.globalAlpha = .4 * ease(since, .5, .4);
    [-.52, .52].forEach(function (s) { g.beginPath(); g.ellipse(x + r * s, y + r * .12, r * .15, r * .09, 0, 0, 7); g.fillStyle = '#ff7f9c'; g.fill(); });
    g.restore();
    [-.3, .26].forEach(function (s, i) {
      p = ease(since, .1 + i * .08, .25);
      if (!p) return;
      dot(g, x + r * s + look[0], y - r * .24 + look[1], Math.max(1.5, r * (scared ? .15 : .115)) * p, coal);
      dot(g, x + r * (s + .035) + look[0] * 1.3, y - r * .275 + look[1] * 1.3, r * .036 * p, '#fff');
    });
    if (scared) { g.beginPath(); g.ellipse(x, y + r * .48, r * .12, r * .16, 0, 0, 7); g.fillStyle = coal; g.fill(); }
    else for (var i = -2; i <= 2; i++) {   // the smile, one coal at a time
      p = ease(since, .35 + (i + 2) * .05, .2);
      if (p) dot(g, x + r * i * .17, y + r * (.5 - i * i * .048), Math.max(1, r * .055) * p, coal);
    }
    p = ease(since, .25, .35);
    if (!p) return;
    var tip = [x + r * (.9 * p), y + r * (.02 + .16 * p)];
    g.beginPath(); g.moveTo(x - r * .06, y - r * .13); g.quadraticCurveTo(x + r * .4 * p, y - r * .06, tip[0], tip[1]);
    g.lineTo(x - r * .04, y + r * .2); g.quadraticCurveTo(x - r * .14, y + r * .03, x - r * .06, y - r * .13);
    g.fillStyle = '#ff9326'; g.fill();
    g.beginPath(); g.moveTo(x - r * .09, y + r * .06); g.lineTo(tip[0], tip[1]); g.lineTo(x - r * .04, y + r * .2); g.fillStyle = '#e9701a'; g.fill();
    g.strokeStyle = 'rgba(180,80,10,.5)'; g.lineWidth = Math.max(1, r * .035); g.lineCap = 'round';
    [.2, .45].forEach(function (s) { g.beginPath(); g.moveTo(x + r * s * p, y - r * .05); g.lineTo(x + r * (s + .03) * p, y + r * .05); g.stroke(); });
  }
  function hat(g, x, y, r, p, tint, kind) {
    var pom;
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

  /* ---- mouse and touch: the browser itself knows what is under the pointer, so nothing runs while nobody plays ---- */
  function down(e) {
    if (grab || e.button) return;
    var at = foot.getBoundingClientRect(), x = e.clientX - at.left, y = e.clientY - at.top, b = e.target.ball;
    e.preventDefault();
    if (b) { if (balls.indexOf(b) < 0) return; }
    else {
      var r = Math.sqrt(take(x, Math.PI * 81 / PACK, 6) * PACK / Math.PI);
      if (r < 4) return;   // scraped bare: nothing to pick up here
      b = make(x, Math.min(y, -snow[col(x)] - r + 2), r);
      if (!go([b], 0, 0) || crowded(b, [])) return remove(b);   // no room between the balls lying here
    }
    var group = above(b);   // whatever stands on it comes along: a snowman can be carried around
    loose(b);
    group.forEach(function (o, i) { o.hand = true; o.awake = false; o.vx = o.vy = 0; o.level = i; });
    doomed = doomed.filter(function (d) { return group.indexOf(d.b) < 0; });
    held = b;
    dress();
    grab = { group: group, id: e.pointerId, x: e.clientX, y: e.clientY, ox: b.x - x, oy: b.y - y, trail: [] };
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}   // the cards under the hand do not react (and cost nothing) meanwhile
    wake();
  }
  function move(e) {
    if (!grab || e.pointerId !== grab.id) return;
    if (e.pointerType === 'mouse' && !e.buttons) return up(e);
    grab.x = e.clientX; grab.y = e.clientY;
    wake();
  }
  function up(e) {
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
    relax();
    watch();
    balls.forEach(showBall);
    if (to >= from) drawPile();
    if (doomed.length || balls.some(function (b) { return b.awake || b.dirty; })) wake();
    if (!raf && outline) drawStrip();
  }
  // the flakes move along with the carousel: looked up only while a slide is moving
  var sliding = 0;
  function follow() {
    var now = document.querySelector('.u-carousel-item.u-active');
    if (now) {
      var x = now.getBoundingClientRect().left;
      if (now === slide && x !== slideX) fall({ swiped: x - slideX });
      slide = now; slideX = x;
    }
    if (performance.now() < sliding) requestAnimationFrame(follow);
  }
  function build() {
    skin = lumps(); light = [shading(false), shading(true)];
    stage = document.createElement('div'); pile = document.createElement('canvas'); strip = document.createElement('div'); pctx = pile.getContext('2d');
    stage.setAttribute('aria-hidden', 'true');
    stage.style.cssText = 'position:absolute;left:0;bottom:calc(100% - ' + OVER + 'px);width:100%;height:' + (HIGH + OVER) + 'px;overflow:hidden;pointer-events:none;z-index:1000;cursor:grabbing;user-select:none;-webkit-user-select:none';
    pile.style.cssText = 'position:absolute;left:0;top:' + (HIGH - ROOM) + 'px;width:100%;height:' + (ROOM + OVER) + 'px;pointer-events:none;z-index:900;max-width:none';
    strip.style.cssText = 'position:absolute;left:0;top:' + (HIGH - ROOM) + 'px;width:100%;height:' + (ROOM + 12) + 'px;pointer-events:auto;touch-action:none;cursor:grab;clip-path:inset(100%)';
    stage.appendChild(strip); stage.appendChild(pile);
    if (getComputedStyle(foot).position === 'static') foot.style.position = 'relative';
    foot.appendChild(stage);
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
      var idle = performance.now() >= sliding;
      sliding = performance.now() + 1000;
      if (idle) { slide = null; follow(); }
    }, true);
  }
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);   // the footer has to be there
})();
