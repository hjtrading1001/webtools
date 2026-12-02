/* Remove duplicate lines, with options for case, trimming, blanks and sorting. */
(function () {
  'use strict';

  function dedupe(text, opts) {
    opts = opts || {};
    var lines = String(text).replace(/\r\n?/g, '\n').split('\n');
    var seen = Object.create(null);
    var out = [];
    var removed = 0;
    lines.forEach(function (line) {
      var value = opts.trim ? line.trim() : line;
      if (opts.dropEmpty && value.trim() === '') {
        return;
      }
      var key = opts.ignoreCase ? value.toLowerCase() : value;
      if (seen[key]) {
        removed++;
        return;
      }
      seen[key] = true;
      out.push(value);
    });
    if (opts.sort) {
      out.sort(function (a, b) {
        return a.localeCompare(b, undefined, { numeric: true, sensitivity: opts.ignoreCase ? 'base' : 'variant' });
      });
    }
    return { lines: out, kept: out.length, removed: removed };
  }

  function init() {
    var input = document.getElementById('rd-input');
    if (!input) return;
    var output = document.getElementById('rd-output');
    var kept = document.getElementById('rd-kept');
    var removedEl = document.getElementById('rd-removed');
    var opts = {
      ignoreCase: document.getElementById('rd-ignorecase'),
      trim: document.getElementById('rd-trim'),
      dropEmpty: document.getElementById('rd-dropempty'),
      sort: document.getElementById('rd-sort')
    };

    function run() {
      var result = dedupe(input.value, {
        ignoreCase: opts.ignoreCase.checked,
        trim: opts.trim.checked,
        dropEmpty: opts.dropEmpty.checked,
        sort: opts.sort.checked
      });
      output.value = result.lines.join('\n');
      kept.textContent = WT.intFmt(result.kept);
      removedEl.textContent = WT.intFmt(result.removed);
    }

    input.addEventListener('input', run);
    Object.keys(opts).forEach(function (k) { opts[k].addEventListener('change', run); });

    document.getElementById('rd-copy').addEventListener('click', function () {
      WT.copy(output.value);
    });
    document.getElementById('rd-download').addEventListener('click', function () {
      if (!output.value) { WT.toast(WT.t('Nothing to copy')); return; }
      WT.download(new Blob([output.value], { type: 'text/plain;charset=utf-8' }), 'deduplicated.txt');
    });

    run();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.removeDuplicates = { dedupe: dedupe };

  document.addEventListener('DOMContentLoaded', init);
})();
