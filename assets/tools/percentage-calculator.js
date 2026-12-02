/* Percentage calculator — percent of, percent ratio, percent change, discount. */
(function () {
  'use strict';

  function num(value, digits) {
    if (value === null || value === undefined || !isFinite(value)) return '—';
    var d = digits === undefined ? 2 : digits;
    try {
      return value.toLocaleString(WT.lang === 'ko' ? 'ko-KR' : 'en-US', {
        maximumFractionDigits: d,
        minimumFractionDigits: 0
      });
    } catch (e) { return String(value); }
  }

  function percentOf(percent, value) { return percent / 100 * value; }

  function whatPercent(part, whole) {
    if (!isFinite(part) || !isFinite(whole) || whole === 0) return NaN;
    return part / whole * 100;
  }

  function change(from, to) {
    if (!isFinite(from) || !isFinite(to) || from === 0) return NaN;
    return (to - from) / Math.abs(from) * 100;
  }

  function discount(price, off) {
    var finalPrice = price * (1 - off / 100);
    return { final: finalPrice, saved: price - finalPrice };
  }

  function init() {
    var p1 = document.getElementById('pc1-pct');
    if (!p1) return;

    function read(id) {
      var v = parseFloat(document.getElementById(id).value);
      return isFinite(v) ? v : NaN;
    }

    function el(id) { return document.getElementById(id); }

    function run1() {
      var a = read('pc1-pct'), b = read('pc1-val');
      el('pc1-out').textContent = (isFinite(a) && isFinite(b)) ? num(percentOf(a, b), 4) : '—';
    }

    function run2() {
      var a = read('pc2-part'), b = read('pc2-whole');
      var r = whatPercent(a, b);
      el('pc2-out').textContent = isFinite(r) ? num(r, 2) + '%' : '—';
    }

    function run3() {
      var a = read('pc3-from'), b = read('pc3-to');
      var r = change(a, b);
      var out = el('pc3-out'), sub = el('pc3-sub');
      if (!isFinite(r)) { out.textContent = '—'; sub.textContent = ''; return; }
      out.textContent = (r > 0 ? '+' : '') + num(r, 2) + '%';
      if (Math.abs(r) < 0.0000001) {
        sub.textContent = WT.t('The change is zero.');
      } else {
        sub.textContent = WT.t(r > 0 ? 'increase' : 'decrease') + ' · '
          + num(Math.abs(b - a), 2) + ' (' + num(Math.abs(r), 2) + '%)';
      }
    }

    function run4() {
      var price = read('pc4-price'), off = read('pc4-off');
      var out = el('pc4-out'), sub = el('pc4-sub');
      if (!isFinite(price) || !isFinite(off)) { out.textContent = '—'; sub.textContent = ''; return; }
      var r = discount(price, off);
      out.textContent = num(r.final, 2);
      sub.textContent = WT.t('You save') + ' ' + num(r.saved, 2) + ' (' + num(off, 2) + '%)';
    }

    var all = [run1, run2, run3, run4];
    [['pc1-pct', run1], ['pc1-val', run1], ['pc2-part', run2], ['pc2-whole', run2],
     ['pc3-from', run3], ['pc3-to', run3], ['pc4-price', run4], ['pc4-off', run4]]
      .forEach(function (pair) {
        var node = el(pair[0]);
        node.addEventListener('input', pair[1]);
      });

    WT.onLang(function () { all.forEach(function (fn) { fn(); }); });
    all.forEach(function (fn) { fn(); });
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.percentage = {
    percentOf: percentOf,
    whatPercent: whatPercent,
    change: change,
    discount: discount
  };

  document.addEventListener('DOMContentLoaded', init);
})();
