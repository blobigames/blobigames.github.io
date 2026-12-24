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
   (2 = face and arms, 3 = scarf too), throw to smash.
   Only December to February (the visitor's date), every year. Off for visitors who asked for less motion. */
(function () {
  'use strict';
  var month = new Date().getMonth();   // 0 = January
  if ((month > 1 && month < 11) || window.blobiSnow || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var canvas = window.blobiSnow = document.createElement('canvas'), ctx = canvas.getContext('2d');   // snowballs in hand and in the air
  if (!ctx) return;
  var sky = document.createElement('canvas');   // the falling flakes
  [sky, canvas].forEach(function (c) {
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147480000';   // under the language switcher
  });
  var w = 0, h = 0, last = 0, time = 0, seen = 0, slide = null, slideX = 0, painted = false, fall = null;

  // The falling flakes. Runs in a background thread where the browser can, so that a busy page cannot make the snow stutter:
  // it must use nothing from outside this function.
  function snowfall(port) {
    var canvas, ctx, DOT, STAR, flakes = [], w = 0, h = 0, last = 0, time = 0, scrolled = 0, swiped = 0;
    // each flake is drawn once here and then only copied; the lilac rim keeps white snow visible on the light pink pages
    function sprite(crystal) {
      var c = typeof document === 'undefined' ? new OffscreenCanvas(64, 64) : document.createElement('canvas');
      c.width = c.height = 64;
      var g = c.getContext('2d');
      g.translate(32, 32);
      if (crystal) {
        g.beginPath();
        for (var i = 0; i < 6; i++) {
          g.moveTo(0, 0); g.lineTo(0, -27);
          g.moveTo(-8, -24); g.lineTo(0, -16); g.lineTo(8, -24);
          g.rotate(Math.PI / 3);
        }
        g.lineCap = g.lineJoin = 'round';
        g.strokeStyle = 'rgba(150,140,215,.55)'; g.lineWidth = 7; g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.stroke();
      } else {
        var r = g.createRadialGradient(0, 0, 0, 0, 0, 30);
        r.addColorStop(0, '#fff'); r.addColorStop(.45, '#fff');
        r.addColorStop(.68, 'rgba(150,140,215,.6)'); r.addColorStop(1, 'rgba(150,140,215,0)');
        g.fillStyle = r;
        g.fillRect(-32, -32, 64, 64);
      }
      return c;
    }
    function flake() {
      var z = Math.random(), near = z > .9;   // z: how close, so bigger, faster and more solid
      return {
        x: Math.random() * w, y: Math.random() * h,
        size: near ? 15 + Math.random() * 9 : 5 + z * 8,
        star: near, fall: 22 + z * 48, sway: 6 + Math.random() * 18, phase: Math.random() * 7,
        deep: near ? 1 : .45 + z * .5,   // how much it moves with the page: far flakes less
        turn: (Math.random() - .5) * 1.2, alpha: .65 + z * .35
      };
    }
    function resize(W, H, dpr) {
      // keep the flakes where they are (phones resize whenever the address bar moves)
      flakes.forEach(function (f) { f.x *= W / (w || W); f.y *= H / (h || H); });
      w = W; h = H;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(160, Math.round(w * h / 9000));
      while (flakes.length < n) flakes.push(flake());
      flakes.length = n;
    }
    function frame(now) {
      var dt = last ? Math.max(0, Math.min((now - last) / 1000, .05)) : 0; last = now; time += dt;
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
        ctx.drawImage(STAR, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      });
      scrolled = swiped = 0;
      requestAnimationFrame(frame);
    }
    port.onmessage = function (e) {
      var m = e.data;
      if (m.canvas) {
        canvas = m.canvas; ctx = canvas.getContext('2d'); DOT = sprite(false); STAR = sprite(true);
        requestAnimationFrame(frame);
      }
      if (m.size) resize(m.size[0], m.size[1], m.size[2]);
      scrolled += m.scrolled || 0; swiped += m.swiped || 0;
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
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    w = W; h = H;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    painted = true;
    fall({ size: [W, H, dpr] });
  }

  /* ---- the pile on the footer; all positions are page coordinates, snow[] = height of each 4px column ---- */
  var COL = 4, TALL = 320, OVER = 24, GRAVITY = 1500, SMASH = 750;   // OVER: how far the snow hangs down over the footer
  var PACK = 4;   // a ball of 4 units of area takes 1 unit out of the (flat, side view) layer, or the layer could not make a big one
  var foot, pile, pctx, left = 0, top = 0, wide = 0, snow = [], goal = [], balls = [], bits = [];
  var grab = null, held = null, dirty = true, swallow = false, refill = 0, chip = null;

  function place() {
    var r = foot.getBoundingClientRect();
    left = r.left + scrollX; top = r.top + scrollY;
    if (r.width && Math.round(r.width) !== wide) shape(Math.round(r.width));
  }
  function shape(W) {
    var n = Math.ceil(W / COL) + 1, old = snow;
    snow = []; goal = [];
    for (var i = 0; i < n; i++) {
      var x = i * COL;   // a thin layer with a few soft mounds
      goal[i] = 7 + mound(x, .17 * W, 45, 20) + mound(x, .17 * W + 60, 22, 9) +
        mound(x, .68 * W, 110, 8) + mound(x, .93 * W, 40, 16);
      snow[i] = old.length ? old[Math.round(i * (old.length - 1) / (n - 1))] : goal[i];
    }
    wide = W; fit();
  }
  function fit() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    pile.width = wide * dpr; pile.height = TALL * dpr; pile.style.height = TALL + 'px';
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }
  function mound(x, at, width, high) { return high * Math.exp(-Math.pow((x - at) / width, 2)); }
  function inside(i) { return Math.max(0, Math.min(snow.length - 1, i)); }
  function col(x) { return inside(Math.round((x - left) / COL)); }
  function surface(x) { return top - snow[col(x)]; }
  function add(x, area, spread) {   // area < 0 takes snow away
    var c = col(x), each = area / COL / (spread * 2 + 1);
    for (var i = -spread; i <= spread; i++) { var j = inside(c + i); snow[j] = Math.max(0, snow[j] + each); }
    dirty = true;
  }
  function take(x, area, spread) {   // only snow that is really there; gives back how much that was
    var c = col(x), each = area / COL / (spread * 2 + 1), got = 0;
    for (var i = -spread; i <= spread; i++) {
      var j = inside(c + i), d = Math.min(snow[j], each);
      snow[j] -= d; got += d * COL;
    }
    if (got) dirty = true;
    return got;
  }
  function relax() {   // steep edges slide down
    for (var i = 1; i < snow.length; i++) {
      var d = snow[i] - snow[i - 1];
      if (Math.abs(d) <= 3) continue;
      var m = (d - (d > 0 ? 3 : -3)) / 2;
      snow[i] -= m; snow[i - 1] += m; dirty = true;
    }
  }
  function burst(x, y, size, count) {
    for (var i = 0; i < count && bits.length < 60; i++) {
      var a = Math.random() * 7, s = 40 + Math.random() * 200;
      bits.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, r: Math.min(11, size * (.12 + Math.random() * .2)), life: .4 + Math.random() * .4 });
    }
  }
  function splat(b) {   // a big ball does not turn into a mountain: most of it just flies off
    burst(b.x, b.y, b.r, Math.min(24, 10 + b.r / 8 | 0));
    add(b.x, Math.PI * b.r * b.r / PACK, Math.max(6, Math.min(150, b.r / 2 | 0)));   // its snow goes back into the layer
  }
  function breaks(b) { return SMASH + b.r * 4; }   // bigger balls survive a harder landing
  function remove(b) { var i = balls.indexOf(b); if (i >= 0) balls.splice(i, 1); }
  function smash(b) {   // the ball and, if it is part of a snowman, the whole snowman
    var base = b;
    while (base.on && balls.indexOf(base.on) >= 0) base = base.on;
    balls.filter(function (o) { var p = o; while (p && p !== base) p = p.on; return p === base; })
      .forEach(function (o) { splat(o); remove(o); });
  }
  function grow(b, rolled) {   // rolling picks up the snow under the ball; on bare ground it stays as it is
    var most = Math.max(40, Math.min(w, h) * .32), deep = snow[col(b.x)];
    if (b.r >= most || rolled <= 0 || deep < .5) return;
    var got = take(b.x, rolled * deep * .8, 2);
    b.r = Math.min(most, Math.sqrt(b.r * b.r + got * PACK / Math.PI));
  }
  function move1(b, dt) {
    if (b.on && balls.indexOf(b.on) < 0) b.on = null;   // what it stood on is gone: it falls
    if (b.on) {   // sits on another ball; dx/dy ease it into place
      var k = Math.exp(-14 * dt);
      b.dx *= k; b.dy *= k;
      b.x = b.on.x + b.dx; b.y = b.on.y - (b.on.r + b.r) * .82 + b.dy; b.air = false;
      return;
    }
    b.vy += GRAVITY * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    var speed = Math.hypot(b.vx, b.vy);
    for (var i = balls.length - 1; i >= 0; i--) {
      var o = balls[i];
      if (o === b || o.on === b) continue;
      var dx = b.x - o.x, far = Math.hypot(dx, b.y - o.y);
      if (far >= (b.r + o.r) * .95) continue;
      if (speed > breaks(b)) { smash(o); splat(b); remove(b); return; }
      var free = !balls.some(function (p) { return p.on === o; });
      if (free && b.vy > 0 && b.y < o.y - o.r * .3 && Math.abs(dx) < o.r * .9) {
        b.dx = dx; b.dy = b.y - (o.y - (o.r + b.r) * .82); b.hit = time;
        b.on = o; b.vx = b.vy = 0; b.air = false; dirty = true; return;
      }
      if (!o.on && b.y > o.y - o.r) b.vx += (dx < 0 ? -1 : 1) * 2000 * dt;   // side by side on the snow
    }
    var edge = b.x < scrollX + b.r && b.vx < 0 || b.x > scrollX + w - b.r && b.vx > 0;
    if (edge) {
      if (Math.abs(b.vx) > breaks(b)) { splat(b); remove(b); return; }
      b.vx *= -.4;
    }
    var ground = surface(b.x) - b.r + 2;
    var fell = b.air;
    b.air = ground - b.y > 4;
    if (b.y < ground) return;
    if (speed > breaks(b)) { splat(b); remove(b); return; }
    if (fell) b.hit = time;
    b.y = ground; b.vy = 0;
    var slope = surface(b.x + 6) - surface(b.x - 6);   // positive: lower on the right
    b.vx = (b.vx + (Math.abs(slope) > 2 ? slope * 40 * dt : 0)) * Math.exp(-2.5 * dt);
    if (Math.abs(b.vx) >= 8) grow(b, Math.abs(b.vx) * dt); else if (Math.abs(slope) <= 4) b.vx = 0;
  }
  // snow is drawn as all outlines first, then all white: whatever touches becomes one shape
  function round(g, x, y, r, s) { g.beginPath(); g.ellipse(x, y + r * s, r * (1 + s), r * (1 - s), 0, 0, 7); }
  function edge(g) { g.strokeStyle = 'rgba(150,140,215,.5)'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); }
  function ball(g, x, y, r) { round(g, x, y, r, 0); edge(g); g.fillStyle = '#fff'; g.fill(); }
  function squash(b) { var age = time - b.hit; return age < .6 ? .2 * Math.exp(-7 * age) * Math.cos(17 * age) : 0; }
  function line(g, color, width, points) {
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    points.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.stroke();
  }
  function part(since, from, length) { return Math.max(0, Math.min(1, (time - since - from) / length)); }
  function pop(p) { var q = p - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }   // 0 to 1 with a little overshoot
  function mix(a, b, p) { return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]; }
  function dress(g, x, y) {   // faces, arms and scarves; x/y turn page positions into canvas positions
    var busy = false, towers = [];
    balls.forEach(function (base) {
      if (base.on || base.air) return;
      var tower = [base], next;
      while ((next = balls.filter(function (b) { return b.on === tower[tower.length - 1]; })[0])) tower.push(next);
      if (tower.length > 1) towers.push(tower);
    });
    function since(b, key, wanted) {   // when this ball got its face/arms/scarf
      if (!wanted) return b[key] = null;
      if (b[key] == null) { b[key] = time; burst(b.x, b.y, b.r * .5, 7); }
      if (time - b[key] < 1.3) busy = true;
      return b[key];
    }
    balls.forEach(function (b) {
      var head = towers.some(function (t) { return t[t.length - 1] === b; });
      since(b, 'face', head);
      since(b, 'arms', towers.some(function (t) { return t[t.length - 2] === b; }));
      since(b, 'scarf', head && towers.some(function (t) { return t.length > 2 && t[t.length - 1] === b; }));
    });
    towers.forEach(function (tower) {
      var head = tower[tower.length - 1], body = tower[tower.length - 2], r = head.r, hx = x(head), hy = y(head), a = body.r, bx = x(body), by = y(body);
      var out = pop(part(body.arms, 0, .55)), age = time - body.arms, wave = .4 * Math.exp(-3 * age) * Math.sin(13 * age);
      if (out > 0) [-1, 1].forEach(function (s) {
        var from = [bx + s * a * .85, by - a * .2], tip = [bx + s * a * (.85 + .9 * out), by - a * (.2 + (.55 + wave) * out)];
        var fork = mix(from, tip, .62);
        line(g, '#6b4a3a', Math.max(2.5, Math.min(9, a * .11)), [from, tip]);
        line(g, '#6b4a3a', Math.max(2, Math.min(7, a * .08)), [fork, [fork[0] + s * a * .15 * out, fork[1] - a * .45 * out]]);
      });
      if (head.scarf != null) {
        var round1 = part(head.scarf, 0, .45), drop = pop(part(head.scarf, .35, .5));
        var l = [hx - r * .65, hy + r * .72], m = [hx, hy + r * .95], e = [hx + r * .65, hy + r * .72];
        if (round1 > 0) line(g, '#e0566f', r * .38, round1 < .5 ? [l, mix(l, m, round1 * 2)] : [l, m, mix(m, e, round1 * 2 - 1)]);
        if (drop > 0) line(g, '#e0566f', r * .34, [[hx + r * .35, hy + r * .9], [hx + r * (.35 + .1 * drop), hy + r * (.9 + .85 * drop)]]);
      }
      g.fillStyle = '#2b2b3a';
      [-.35, .2].forEach(function (s, i) {
        var size = pop(part(head.face, .2 + i * .1, .3));
        if (size <= 0) return;
        g.beginPath(); g.arc(hx + r * s, hy - r * .22, Math.max(1.4, r * .11) * size, 0, 7); g.fill();
      });
      var nose = pop(part(head.face, .45, .4));
      if (nose > 0) {
        g.fillStyle = '#ff8a1f';
        g.beginPath(); g.moveTo(hx, hy - r * .05); g.lineTo(hx + r * .9 * nose, hy + r * (.05 + .15 * nose)); g.lineTo(hx, hy + r * .28); g.fill();
      }
    });
    return busy;
  }
  function drawPile() {
    var g = pctx, base = TALL - OVER, n = snow.length, i, high = [], busy = false;
    for (i = 0; i < n; i++)   // drawn a bit smoother than it is, so it reads as one soft layer
      high[i] = (snow[inside(i - 2)] + 2 * snow[inside(i - 1)] + 3 * snow[i] + 2 * snow[inside(i + 1)] + snow[inside(i + 2)]) / 9;
    function lip(x) { return 11 + 4 * Math.sin(x * .021) + 3 * Math.sin(x * .057 + 1) + 2 * Math.sin(x * .11); }   // the soft edge hanging over the footer
    var x = function (b) { return b.x - left; }, y = function (b) { return base - (top - b.y); };
    var lying = balls.filter(function (b) { return !b.air; });
    // Where a ball lies, the layer itself swells up around it. It is one outline with the layer, so nothing can stick out of it.
    var shown = high.slice();
    lying.forEach(function (b) {
      if (b.on) return;
      var at = col(b.x), rise = Math.min(b.r * .4, 14), side = base - high[at] - rise;
      var half = Math.sqrt(Math.max(0, b.r * b.r - Math.pow(side - y(b), 2))) * .9, out = half + rise * 1.6;
      for (var i = inside(Math.floor((x(b) - out) / COL)); i <= inside(Math.ceil((x(b) + out) / COL)); i++) {
        var d = Math.abs(i * COL - x(b)), part = d <= half ? 1 : d < out ? Math.pow((out - d) / (out - half), 2) : 0;
        shown[i] = Math.max(shown[i], high[i] + rise * part * Math.min(1, high[i] / 5));   // nothing on bare ground
      }
    });
    function layer() {   // one closed shape for each stretch that has snow; bare stretches have nothing, not even a line
      g.beginPath();
      for (var from = 0; from < n; from++) {
        if (shown[from] <= .6) continue;
        var to = from;
        while (to + 1 < n && shown[to + 1] > .6) to++;
        var a = Math.max(0, from - 1), z = Math.min(n - 1, to + 1);
        g.moveTo(a * COL, base - shown[a]);
        for (var i = a + 1; i <= z; i++) g.lineTo(i * COL, base - shown[i]);
        for (i = z; i >= a; i--) g.lineTo(i * COL, base + lip(i * COL) * Math.min(1, shown[i] / 5));   // same x as above: they cannot cross
        g.closePath();
        from = to;
      }
    }
    g.clearRect(0, 0, wide, TALL);
    g.fillStyle = '#fff';
    [edge, function () { g.fill(); }].forEach(function (paint) {
      lying.forEach(function (b) { round(g, x(b), y(b), b.r, squash(b)); paint(g); });
      layer(); paint(g);
    });
    lying.forEach(function (b) {
      if (squash(b)) busy = true;
      if (!b.on) return;   // a soft shadow keeps the balls of a snowman apart
      g.strokeStyle = 'rgba(150,140,215,.32)'; g.lineWidth = Math.max(2, b.r * .09); g.lineCap = 'round';
      g.beginPath(); g.arc(x(b), y(b), b.r * .94, .2 * Math.PI, .8 * Math.PI); g.stroke();
    });
    dirty = dress(g, x, y) || busy;   // keep drawing while something is still moving into place
  }
  function play(dt) {
    var i, b;
    place();
    refill += dt;
    if (refill > .5) {   // the falling snow slowly fills the layer up again; twice a second, not every frame
      for (i = snow.length * refill; i > 0; i--) {
        var j = Math.random() * snow.length | 0;
        if (snow[j] < goal[j]) { snow[j] += .4; dirty = true; }
      }
      refill = 0;
    }
    relax();
    balls.slice().forEach(function (b) {
      if (balls.indexOf(b) < 0) return;
      var x = b.x, y = b.y, r = b.r, air = b.air;
      move1(b, dt);
      if (b.air !== air || !b.air && Math.abs(b.x - x) + Math.abs(b.y - y) + Math.abs(b.r - r) > .02) dirty = true;
    });
    for (i = bits.length - 1; i >= 0; i--) {
      b = bits[i];
      b.vy += GRAVITY * .6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0) bits.splice(i, 1);
    }
    var need = 320;   // room for the tallest tower
    for (i = 0; i < balls.length; i++) if (!balls[i].air) need = Math.max(need, top - balls[i].y + balls[i].r * 1.3 + OVER + 40);
    need = Math.ceil(need / 160) * 160;
    if (need > TALL) { TALL = need; fit(); }   // never shrinks: remaking the canvas in the middle of a crush stuttered
    if (dirty) drawPile();
    if (bits.length && !chip) {   // the flying bits are one ready-made picture, copied
      chip = document.createElement('canvas'); chip.width = chip.height = 32;
      ball(chip.getContext('2d'), 16, 16, 13);
    }
    bits.forEach(function (b) { var d = b.r * 32 / 13; ctx.drawImage(chip, b.x - scrollX - d / 2, b.y - scrollY - d / 2, d, d); });
    balls.forEach(function (b) { if (b.air) ball(ctx, b.x - scrollX, b.y - scrollY, b.r); });
    if (held) ball(ctx, held.x - scrollX, held.y - scrollY, held.r);
  }

  /* ---- mouse and touch ---- */
  function findBall(x, y) {
    for (var i = balls.length - 1; i >= 0; i--) if (Math.hypot(balls[i].x - x, balls[i].y - y) <= balls[i].r + 6) return balls[i];
    return null;
  }
  function onSnow(x, y, slack) { return x >= left && x <= left + wide && y <= top + 12 && y >= surface(x) - slack && snow[col(x)] > 1.5; }
  function cursor(c) { if (document.documentElement.style.cursor !== c) document.documentElement.style.cursor = c; }
  function down(e) {
    swallow = false;
    var t = e.target;
    if (grab || e.button || (t.closest && t.closest('a,button,input,select,textarea,label,[role="button"],.bc-ad'))) return;
    place();
    var x = e.clientX + scrollX, y = e.clientY + scrollY, b = findBall(x, y);
    if (!b && !onSnow(x, y, e.pointerType === 'touch' ? 22 : 10)) return;
    e.preventDefault();
    swallow = true;
    var ox = 0, oy = 0;
    if (b) { remove(b); ox = b.x - x; oy = b.y - y; dirty = true; }
    else {
      var r = Math.sqrt(take(x, Math.PI * 81 / PACK, 6) * PACK / Math.PI);
      if (r < 4) return;   // scraped bare: nothing to pick up here
      b = { r: r, x: x, y: y };
    }
    b.vx = b.vy = 0; b.on = null; b.air = true;
    held = b;
    grab = { id: e.pointerId, x: x, ox: ox, oy: oy, trail: [] };
    cursor('grabbing');
  }
  function move(e) {
    var x = e.clientX + scrollX, y = e.clientY + scrollY;
    if (!grab) {
      if (e.pointerType === 'mouse') cursor(findBall(x, y) || onSnow(x, y, 10) ? 'grab' : '');
      return;
    }
    if (e.pointerId !== grab.id) return;
    if (e.pointerType === 'mouse' && !e.buttons) return up(e);
    held.x = x + grab.ox; held.y = y + grab.oy;
    var ground = surface(held.x) - held.r + 2;
    if (held.y > ground) { held.y = ground; grow(held, Math.abs(x - grab.x)); }   // rolled along the snow
    grab.trail.push({ t: e.timeStamp, x: x, y: y });
    while (grab.trail.length > 8) grab.trail.shift();
    grab.x = x;
  }
  function up(e) {
    if (!grab || e.pointerId !== grab.id) return;
    var t = grab.trail.filter(function (p) { return e.timeStamp - p.t < 100; }), a = t[0], z = t[t.length - 1];
    if (t.length > 1) {   // the speed of the last moment is the throw
      var secs = Math.max(.016, (z.t - a.t) / 1000);
      held.vx = Math.max(-2200, Math.min(2200, (z.x - a.x) / secs));
      held.vy = Math.max(-2200, Math.min(2200, (z.y - a.y) / secs));
    }
    balls.push(held);
    if (balls.length > 25) balls.shift();
    held = grab = null;
    dirty = true;
    cursor('');
    setTimeout(function () { swallow = false; });
  }
  function slid() {   // how far the carousel slide moved since the last frame
    var now = document.querySelector('.u-carousel-item.u-active');
    if (!now) return 0;
    var x = now.getBoundingClientRect().left, by = now === slide ? x - slideX : 0;
    slide = now; slideX = x;
    return by;
  }

  function frame(now) {
    var dt = Math.max(0, Math.min((now - last) / 1000, .05)); last = now; time += dt;   // the browser stops calling this in hidden tabs
    var scrolled = scrollY - seen, swiped = slid(); seen = scrollY;
    if (scrolled || swiped) fall({ scrolled: scrolled, swiped: swiped });
    var busy = !!held || bits.length > 0 || balls.some(function (b) { return b.air; });
    if (busy || painted) { ctx.clearRect(0, 0, w, h); painted = busy; }   // most of the time there is nothing to draw here
    if (foot) play(dt);
    requestAnimationFrame(frame);
  }
  function start() {
    document.body.appendChild(sky);
    document.body.appendChild(canvas);
    fall = startSnowfall();
    resize();
    addEventListener('resize', resize);
    foot = document.querySelector('footer.u-footer');
    if (foot) {
      pile = document.createElement('canvas'); pctx = pile.getContext('2d');
      pile.setAttribute('aria-hidden', 'true');
      pile.style.cssText = 'position:absolute;left:0;bottom:calc(100% - ' + OVER + 'px);width:100%;pointer-events:none;z-index:1000';
      if (getComputedStyle(foot).position === 'static') foot.style.position = 'relative';
      foot.appendChild(pile);
      place();
      addEventListener('pointerdown', down, true);
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
      // a finger on the snow plays instead of scrolling; a click after playing does not reach the page
      addEventListener('touchstart', function (e) { if (grab) e.preventDefault(); }, { passive: false });
      addEventListener('contextmenu', function (e) { if (grab) e.preventDefault(); });
      addEventListener('click', function (e) { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); } }, true);
    }
    seen = scrollY;
    requestAnimationFrame(function (now) { last = now; frame(now); });
  }
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
