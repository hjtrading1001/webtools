/* Sort lines alphabetically, numerically, by length or randomly. */
(function () {
  'use strict';

  function firstNumber(line) {
    var m = line.match(/-?\d+(?:[.,]\d+)*/);
    if (!m) return null;
    var raw = m[0];
    // Treat "1,234" / "1.234.567" as thousands separators, "1,5" as a decimal.
    if (/^-?\d{1,3}([.,]\d{3})+$/.test(raw)) raw = raw.replace(/[.,]/g, '');
    else raw = raw.replace(/,/g, '.');
    var n = parseFloat(raw);
    return isNaN(n) ? null : n;
  }

  function sortLines(text, opts) {
    opts = opts || {};
    var lines = String(text).replace(/\r\n?/g, '\n').split('\n');
    lines = lines.map(function (l) { return opts.trim ? l.trim() : l; });
    if (opts.dropEmpty) lines = lines.filter(function (l) { return l.trim() !== ''; });

    if (opts.dedupe) {
      var seen = Object.create(null);
      lines = lines.filter(function (l) {
        var key = opts.ignoreCase ? l.toLowerCase() : l;
        if (seen[key]) return false;
        seen[key] = true;
        return true;
      });
    }

    if (opts.type === 'random') {
      for (var i = lines.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = lines[i]; lines[i] = lines[j]; lines[j] = tmp;
      }
      return lines;
    }

    var dir = opts.order === 'desc' ? -1 : 1;
    // Alphabetical mode compares as text; numbers only matter in numeric mode.
    var collator = opts.ignoreCase
      ? new Intl.Collator(undefined, { numeric: false, sensitivity: 'base' })
      : new Intl.Collator(undefined, { numeric: false, sensitivity: 'variant' });

    if (opts.type === 'numeric') {
      lines.sort(function (a, b) {
        var na = firstNumber(a), nb = firstNumber(b);
        if (na === null && nb === null) return collator.compare(a, b) * dir;
        if (na === null) return 1;
        if (nb === null) return -1;
        return (na - nb) * dir;
      });
    } else if (opts.type === 'length') {
      lines.sort(function (a, b) {
        var d = Array.from(a).length - Array.from(b).length;
        return (d !== 0 ? d : collator.compare(a, b)) * dir;
      });
    } else {
      lines.sort(function (a, b) { return collator.compare(a, b) * dir; });
    }
    return lines;
  }

  function init() {
    var input = document.getElementById('sl-input');
    if (!input) return;
    var output = document.getElementById('sl-output');
    var counter = document.getElementById('sl-count');

    function run() {
      var lines = sortLines(input.value, {
        order: document.getElementById('sl-order').value,
        type: document.getElementById('sl-type').value,
        ignoreCase: document.getElementById('sl-ignorecase').checked,
        trim: document.getElementById('sl-trim').checked,
        dropEmpty: document.getElementById('sl-dropempty').checked,
        dedupe: document.getElementById('sl-dedupe').checked
      });
      output.value = lines.join('\n');
      var n = lines.filter(function (l) { return l.trim() !== ''; }).length;
      counter.textContent = n ? WT.intFmt(n) + ' ' + WT.t('lines') : '';
    }

    ['sl-order', 'sl-type', 'sl-ignorecase', 'sl-trim', 'sl-dropempty', 'sl-dedupe']
      .forEach(function (id) {
        var el = document.getElementById(id);
        el.addEventListener('change', run);
      });
    input.addEventListener('input', run);

    document.getElementById('sl-copy').addEventListener('click', function () {
      WT.copy(output.value);
    });
    document.getElementById('sl-download').addEventListener('click', function () {
      if (!output.value) { WT.toast(WT.t('Nothing to copy')); return; }
      WT.download(new Blob([output.value], { type: 'text/plain;charset=utf-8' }), 'sorted-lines.txt');
    });

    WT.onLang(run);
    run();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.sortLines = { sortLines: sortLines, firstNumber: firstNumber };

  document.addEventListener('DOMContentLoaded', init);
})();
