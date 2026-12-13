/* Blobigames languages: the page is written in German and shown in English or Ukrainian with lang/<code>.json
   (made once by tools/translate.py, so visitors never call a translator). Must load in the head before blobi-grid.js.
   Language: ?lang=en in the address > the visitor's choice in the switcher > the browser's language > English. */
(function () {
  'use strict';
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
    return t && t !== k ? t : null;
  }
  window.blobiT = function (s) { return (s && find(s)) || s; };
  window.blobiDe = function (s) { return rev[s] || s; };     // blobi-plus.js reads the German text with this

  function text(n) {
    var p = n.parentNode, t = p && !SKIP.test(p.nodeName) && find(n.data);
    if (t) n.data = /^\s*/.exec(n.data)[0] + t + /\s*$/.exec(n.data)[0];
  }
  function attrs(el) {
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
    css.textContent = '.bl-lang { position: fixed; left: 14px; bottom: 18px; z-index: 2147481000; margin: 0; padding: 7px 10px;' +
      ' border: 2px solid #d9d9e0; border-radius: 999px; background: #fff; color: #1d1d1f; font: 600 14px/1.2 Roboto, Arial, sans-serif;' +
      ' box-shadow: 0 4px 12px rgba(0, 0, 0, .18); cursor: pointer }' +
      '.bl-lang:focus-visible { outline: 2px solid #e8508f; outline-offset: 2px }' +
      'body:has(.bwn-fab.on) .bl-lang { bottom: 72px }';   /* above the "what's new" tour button */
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
