/* Cambio de idioma ES ⇄ EN. El contenido está escrito en español; en inglés se traduce por diccionario
   (texto exacto → traducción; para mensajes con partes variables se reemplazan fragmentos).
   Lo que no tenga traducción se queda en español. La elección se guarda en este navegador. */
(function () {
  'use strict';
  var D = __I18N_EN__, F = __I18N_FR__, KEY = 'jd-lang', mem = null;
  var FR = Object.keys(F).filter(function (k) { return k.length > 7; }).sort(function (a, b) { return b.length - a.length; });
  var ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  var lang = 'es', obs = null, busy = false;
  try { lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'es'; } catch (e) { lang = mem === 'en' ? 'en' : 'es'; }

  function tr(s) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2].replace(/\s+/g, ' ');
    if (!core) return null;
    var t = D[core]; if (t !== undefined) return m[1] + t + m[3];
    var out = core, hit = false;
    for (var i = 0; i < FR.length; i++) { if (out.indexOf(FR[i]) > -1) { out = out.split(FR[i]).join(F[FR[i]]); hit = true; } }
    return hit ? m[1] + out + m[3] : null;
  }
  function skip(el) { return !el || el.closest('script,style,noscript,[data-i18n-skip],[translate="no"]'); }
  function doText(n) {
    if (skip(n.parentElement)) return;
    if (n.__t === undefined || n.nodeValue !== n.__t) { n.__o = n.nodeValue; }
    var t = lang === 'en' ? tr(n.__o) : null, v = t === null ? n.__o : t;
    if (n.nodeValue !== v) n.nodeValue = v; n.__t = n.nodeValue;
  }
  function doAttrs(el) {
    if (skip(el)) return; var o = el.__oa || (el.__oa = {}), t2 = el.__ta || (el.__ta = {});
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i]; if (!el.hasAttribute(a)) continue; var cur = el.getAttribute(a);
      if (o[a] === undefined || cur !== t2[a]) o[a] = cur;
      var t = lang === 'en' ? tr(o[a]) : null, v = t === null ? o[a] : t;
      if (cur !== v) el.setAttribute(a, v); t2[a] = v;
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    if (root.matches && root.matches('[' + ATTRS.join('],[') + ']')) doAttrs(root);
    var w = document.createTreeWalker(root, 5), n; // 1 = elementos, 4 = texto
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else if (ATTRS.some(function (a) { return n.hasAttribute(a); })) doAttrs(n); }
  }
  function run(root) { busy = true; try { walk(root); } finally { busy = false; if (obs) obs.takeRecords(); } }
  function watch() {
    if (obs || lang !== 'en' || !window.MutationObserver) return;
    obs = new MutationObserver(function (list) {
      if (busy) return; busy = true;
      try { list.forEach(function (r) {
        if (r.type === 'characterData') doText(r.target);
        else if (r.type === 'attributes') doAttrs(r.target);
        else r.addedNodes.forEach(function (n) { walk(n); });
      }); } finally { busy = false; obs.takeRecords(); }
    });
    obs.observe(document.documentElement, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS });
  }
  function buttons() {
    var en = lang === 'en';
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-toggle]'), function (b) {
      b.setAttribute('data-i18n-skip', ''); b.textContent = en ? 'ES' : 'EN';
      b.setAttribute('aria-label', en ? 'ES: cambiar a español' : 'EN: switch to English'); b.setAttribute('title', b.getAttribute('aria-label')); b.setAttribute('lang', en ? 'es' : 'en');
    });
  }
  function apply() {
    document.documentElement.lang = lang === 'en' ? 'en' : (document.documentElement.getAttribute('data-lang-es') || 'es');
    buttons(); run(document.documentElement);
    if (lang === 'en') watch(); else if (obs) { obs.disconnect(); obs = null; }
    document.dispatchEvent(new CustomEvent('jd:lang', { detail: { lang: lang } }));
  }
  function set(l) {
    lang = l === 'en' ? 'en' : 'es'; mem = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-lang-toggle]'); if (b) set(lang === 'en' ? 'es' : 'en'); }, true);
  function start() { buttons(); if (lang === 'en') apply(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.JD_I18N = { t: function (s) { return lang === 'en' ? (tr(s) || s) : s; }, lang: function () { return lang; }, set: set, loc: function () { return lang === 'en' ? 'en-US' : 'es-MX'; }, refresh: apply };
})();
