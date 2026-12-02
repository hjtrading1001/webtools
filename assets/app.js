/* ==========================================================================
   Free Web Tools — shared app script
   Language switching (EN / 한국어) and small helpers used by every tool.
   No dependencies, no network requests.
   ========================================================================== */
(function () {
  'use strict';

  var SUPPORTED = ['en', 'ko'];
  var DEFAULT_LANG = 'en';
  var STORE_KEY = 'wt-lang-v1';
  var lang = DEFAULT_LANG;
  var langListeners = [];
  var titleEn = null;
  var descEn = null;

  /* ------------------------------------------------------------ language */

  function dict() {
    return (window.WT_I18N && typeof window.WT_I18N === 'object') ? window.WT_I18N : {};
  }

  function storedLang() {
    try {
      var s = window.localStorage.getItem(STORE_KEY);
      if (s && SUPPORTED.indexOf(s) !== -1) return s;
    } catch (e) { /* private mode */ }
    return null;
  }

  function paramLang() {
    try {
      var m = /[?&]lang=([a-zA-Z-]+)/.exec(window.location.search);
      if (m) {
        var v = m[1].toLowerCase().slice(0, 2);
        if (SUPPORTED.indexOf(v) !== -1) return v;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function t(text) {
    if (text === null || text === undefined) return '';
    if (lang === 'en') return String(text);
    var d = dict();
    return Object.prototype.hasOwnProperty.call(d, text) ? d[text] : String(text);
  }

  function setTitleAndDescription() {
    if (titleEn === null) titleEn = document.title;
    var meta = document.querySelector('meta[name="description"]');
    if (descEn === null && meta) descEn = meta.getAttribute('content') || '';
    if (titleEn) document.title = t(titleEn);
    if (meta && descEn) meta.setAttribute('content', t(descEn));
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt && titleEn) ogt.setAttribute('content', t(titleEn));
    var ogd = document.querySelector('meta[property="og:description"]');
    if (ogd && descEn) ogd.setAttribute('content', t(descEn));
  }

  function apply(l, persist) {
    lang = (SUPPORTED.indexOf(l) !== -1) ? l : DEFAULT_LANG;
    if (document.documentElement) document.documentElement.setAttribute('lang', lang);
    if (document.body) document.body.setAttribute('data-lang', lang);

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    nodes = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < nodes.length; j++) {
      nodes[j].innerHTML = t(nodes[j].getAttribute('data-i18n-html'));
    }
    nodes = document.querySelectorAll('[data-i18n-placeholder]');
    for (var k = 0; k < nodes.length; k++) {
      nodes[k].setAttribute('placeholder', t(nodes[k].getAttribute('data-i18n-placeholder')));
    }
    nodes = document.querySelectorAll('[data-i18n-title]');
    for (var m = 0; m < nodes.length; m++) {
      nodes[m].setAttribute('title', t(nodes[m].getAttribute('data-i18n-title')));
    }
    nodes = document.querySelectorAll('[data-i18n-aria-label]');
    for (var n = 0; n < nodes.length; n++) {
      nodes[n].setAttribute('aria-label', t(nodes[n].getAttribute('data-i18n-aria-label')));
    }
    nodes = document.querySelectorAll('[data-i18n-alt]');
    for (var a = 0; a < nodes.length; a++) {
      nodes[a].setAttribute('alt', t(nodes[a].getAttribute('data-i18n-alt')));
    }
    nodes = document.querySelectorAll('[data-i18n-value]');
    for (var p = 0; p < nodes.length; p++) {
      nodes[p].setAttribute('value', t(nodes[p].getAttribute('data-i18n-value')));
    }

    setTitleAndDescription();

    var btns = document.querySelectorAll('[data-lang-btn]');
    for (var q = 0; q < btns.length; q++) {
      var isOn = btns[q].getAttribute('data-lang-btn') === lang;
      btns[q].setAttribute('aria-pressed', isOn ? 'true' : 'false');
    }

    if (persist) {
      try { window.localStorage.setItem(STORE_KEY, lang); } catch (e) { /* ignore */ }
    }
    for (var r = 0; r < langListeners.length; r++) {
      try { langListeners[r](lang); } catch (e) {
        if (window.console && console.error) console.error(e);
      }
    }
    document.dispatchEvent(new CustomEvent('wt:lang', { detail: { lang: lang } }));
  }

  function onLang(fn) {
    if (typeof fn === 'function') langListeners.push(fn);
  }

  /* ------------------------------------------------------------- helpers */

  var toastEl = null, toastTimer = null;

  function toast(message) {
    if (!document.body) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    // force reflow so repeated messages re-animate
    void toastEl.offsetWidth;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copy(text) {
    var value = text === null || text === undefined ? '' : String(text);
    if (!value) { toast(t('Nothing to copy')); return Promise.resolve(false); }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(value).then(function () {
        toast(t('Copied to clipboard'));
        return true;
      }).catch(function () {
        var ok = legacyCopy(value);
        toast(ok ? t('Copied to clipboard') : t('Copy failed'));
        return ok;
      });
    }
    var ok = legacyCopy(value);
    toast(ok ? t('Copied to clipboard') : t('Copy failed'));
    return Promise.resolve(ok);
  }

  function download(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename || 'download';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function bytes(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    var u = ['B', 'KB', 'MB', 'GB'];
    var i = 0;
    var v = Number(n);
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    var d = v >= 100 || i === 0 ? 0 : (v >= 10 ? 1 : 2);
    return v.toFixed(d) + ' ' + u[i];
  }

  // Format a number with a sensible precision, trimming trailing zeros.
  function num(value, maxDigits) {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value !== 'number' || !isFinite(value)) return '—';
    var d = maxDigits === undefined ? 6 : maxDigits;
    var abs = Math.abs(value);
    if (abs !== 0 && (abs >= 1e15 || abs < 1e-9)) return value.toExponential(4);
    var s = value.toFixed(d);
    if (s.indexOf('.') !== -1) s = s.replace(/\.?0+$/, '');
    if (s === '-0') s = '0';
    return s;
  }

  function intFmt(value) {
    if (typeof value !== 'number' || !isFinite(value)) return '—';
    try { return value.toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US'); }
    catch (e) { return String(value); }
  }

  function debounce(fn, ms) {
    var id = null;
    return function () {
      var args = arguments, self = this;
      if (id) clearTimeout(id);
      id = setTimeout(function () { id = null; fn.apply(self, args); }, ms || 150);
    };
  }

  function $ (sel, root) { return (root || document).querySelector(sel); }
  function $$ (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* --------------------------------------------------------------- boot */

  function boot() {
    lang = paramLang() || storedLang() || DEFAULT_LANG;
    document.body.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);
    apply(lang, false);

    var btns = document.querySelectorAll('[data-lang-btn]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        apply(this.getAttribute('data-lang-btn'), true);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  /* -------------------------------------------------------------- public */

  window.WT = {
    t: t,
    copy: copy,
    toast: toast,
    download: download,
    bytes: bytes,
    num: num,
    intFmt: intFmt,
    debounce: debounce,
    escapeHtml: escapeHtml,
    onLang: onLang,
    applyLang: function (l) { apply(l, true); },
    get lang() { return lang; },
    $: $,
    $$: $$
  };
})();
