/* Trim whitespace — clean pasted text of extra spaces, tabs and blank lines. */
(function () {
  'use strict';

  function clean(text, opts) {
    opts = opts || {};
    var value = String(text).replace(/\r\n?/g, '\n');
    var before = Array.from(value).length;

    if (opts.nbsp) value = value.replace(/\u00a0/g, ' ');
    if (opts.tabs) value = value.replace(/\t/g, ' ');

    if (opts.allSpaces) {
      value = value.replace(/\s+/g, '');
    } else {
      if (opts.collapse) value = value.replace(/[ \u00a0]{2,}/g, ' ');
      if (opts.trim) {
        value = value.split('\n').map(function (line) { return line.replace(/^[ \u00a0]+|[ \u00a0]+$/g, ''); }).join('\n');
      }
      if (opts.blankLines) {
        value = value.split('\n').filter(function (line) { return line.trim() !== ''; }).join('\n');
      }
    }

    var after = Array.from(value).length;
    return { text: value, before: before, after: after, removed: before - after };
  }

  function init() {
    var input = document.getElementById('tw-input');
    if (!input) return;
    var output = document.getElementById('tw-output');
    var ids = {
      trim: 'tw-trim',
      collapse: 'tw-collapse',
      blankLines: 'tw-blank',
      tabs: 'tw-tabs',
      allSpaces: 'tw-all',
      nbsp: 'tw-nbsp'
    };
    var els = {};
    Object.keys(ids).forEach(function (k) { els[k] = document.getElementById(ids[k]); });

    function run() {
      var opts = {};
      Object.keys(els).forEach(function (k) { opts[k] = els[k].checked; });
      var result = clean(input.value, opts);
      output.value = result.text;
      document.getElementById('tw-before').textContent = WT.intFmt(result.before);
      document.getElementById('tw-after').textContent = WT.intFmt(result.after);
      document.getElementById('tw-removed').textContent = WT.intFmt(result.removed);
    }

    input.addEventListener('input', run);
    Object.keys(els).forEach(function (k) { els[k].addEventListener('change', run); });

    document.getElementById('tw-copy').addEventListener('click', function () {
      WT.copy(output.value);
    });
    document.getElementById('tw-download').addEventListener('click', function () {
      if (!output.value) { WT.toast(WT.t('Nothing to copy')); return; }
      WT.download(new Blob([output.value], { type: 'text/plain;charset=utf-8' }), 'cleaned.txt');
    });

    run();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.trimWhitespace = { clean: clean };

  document.addEventListener('DOMContentLoaded', init);
})();
