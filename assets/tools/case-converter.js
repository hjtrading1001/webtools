/* Case converter — upper, lower, title, sentence, camel, pascal, snake, kebab,
   constant, alternating and inverse. */
(function () {
  'use strict';

  var SMALL = ['a', 'an', 'the', 'and', 'but', 'or', 'nor', 'for', 'so', 'yet',
    'at', 'by', 'in', 'of', 'on', 'to', 'up', 'as', 'per', 'via', 'vs'];

  function words(text) {
    return text
      .replace(/([\p{Ll}\d])([\p{Lu}])/gu, '$1 $2')
      .split(/[^\p{L}\p{N}]+/u)
      .filter(function (w) { return w.length > 0; });
  }

  function titleCase(text) {
    var parts = text.split(/(\s+)/);
    var total = 0;
    parts.forEach(function (p) { if (p && !/^\s+$/.test(p)) total++; });
    var seen = 0;
    return parts.map(function (p) {
      if (!p || /^\s+$/.test(p)) return p;
      var first = seen === 0;
      var last = seen === total - 1;
      seen++;
      var lower = p.toLowerCase();
      var bare = lower.replace(/[^\p{L}]/gu, '');
      if (!first && !last && SMALL.indexOf(bare) !== -1) return lower;
      return lower.replace(/[\p{L}]/u, function (c) { return c.toUpperCase(); });
    }).join('');
  }

  function sentenceCase(text) {
    var lower = text.toLowerCase();
        return lower.replace(/(^\s*|[.!?…]\s+)([\p{L}])/gu, function (m, pre, ch) {
      return pre + ch.toUpperCase();
    });
  }

  function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }

  var CONVERTERS = {
    upper: function (t) { return t.toUpperCase(); },
    lower: function (t) { return t.toLowerCase(); },
    title: titleCase,
    sentence: sentenceCase,
    camel: function (t) {
      return words(t).map(function (w, i) {
        return i === 0 ? w.toLowerCase() : capitalize(w);
      }).join('');
    },
    pascal: function (t) { return words(t).map(capitalize).join(''); },
    snake: function (t) { return words(t).map(function (w) { return w.toLowerCase(); }).join('_'); },
    kebab: function (t) { return words(t).map(function (w) { return w.toLowerCase(); }).join('-'); },
    constant: function (t) { return words(t).map(function (w) { return w.toUpperCase(); }).join('_'); },
    alternating: function (t) {
      var out = '';
      var upper = false;
      for (var ch of t) {
        if (/\p{L}/u.test(ch)) {
          out += upper ? ch.toUpperCase() : ch.toLowerCase();
          upper = !upper;
        } else {
          out += ch;
        }
      }
      return out;
    },
    inverse: function (t) {
      var out = '';
      for (var ch of t) {
        var up = ch.toUpperCase();
        var low = ch.toLowerCase();
        if (up !== low) out += (ch === up) ? low : up;
        else out += ch;
      }
      return out;
    }
  };

  function convert(text, mode) {
    var fn = CONVERTERS[mode];
    return fn ? fn(text) : text;
  }

  function init() {
    var input = document.getElementById('cc-input');
    if (!input) return;
    var output = document.getElementById('cc-output');
    var buttons = Array.prototype.slice.call(document.querySelectorAll('#cc-buttons .chip'));
    var counter = document.getElementById('cc-count');
    var mode = null;

    function apply(m) {
      mode = m;
      var result = convert(input.value, m);
      output.value = result;
      counter.textContent = result ? WT.intFmt(Array.from(result).length) + ' ' + WT.t('characters') : '';
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        apply(btn.getAttribute('data-case'));
      });
    });

    input.addEventListener('input', function () {
      if (mode) apply(mode);
    });

    document.getElementById('cc-copy').addEventListener('click', function () {
      WT.copy(output.value);
    });

    document.getElementById('cc-swap').addEventListener('click', function () {
      if (!output.value) return;
      input.value = output.value;
      if (mode) apply(mode);
      input.focus();
    });

    document.getElementById('cc-download').addEventListener('click', function () {
      if (!output.value) { WT.toast(WT.t('Nothing to copy')); return; }
      WT.download(new Blob([output.value], { type: 'text/plain;charset=utf-8' }), 'case-converted.txt');
    });

    WT.onLang(function () {
      if (mode) apply(mode);
    });
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.caseConverter = { convert: convert, titleCase: titleCase, sentenceCase: sentenceCase };

  document.addEventListener('DOMContentLoaded', init);
})();
