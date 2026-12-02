/* QR code generator — uses the vendored qrcode-generator encoder (MIT).
   Renders to canvas for PNG and to an SVG string for vector download. */
(function () {
  'use strict';

  var current = null;

  function init() {
    var text = document.getElementById('qr-text');
    if (!text || typeof qrcode !== 'function') return;

    // The library's default byte encoder is Latin-1; switch it to UTF-8 so
    // Korean, Japanese and emoji work.
    if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) {
      qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    }

    var ec = document.getElementById('qr-ec');
    var sizeEl = document.getElementById('qr-size');
    var fg = document.getElementById('qr-fg');
    var bg = document.getElementById('qr-bg');
    var marginEl = document.getElementById('qr-margin');
    var canvas = document.getElementById('qr-canvas');
    var note = document.getElementById('qr-note');
    var errorEl = document.getElementById('qr-error');

    function showError(msg) {
      errorEl.textContent = msg || '';
      errorEl.classList.toggle('hidden', !msg);
    }

    function build() {
      var value = text.value;
      if (!value) {
        showError(WT.t('Type something to generate a QR code.'));
        current = null;
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        note.textContent = '';
        return;
      }
      var qr;
      try {
        qr = qrcode(0, ec.value);
        qr.addData(value);
        qr.make();
      } catch (err) {
        showError(WT.t('The text is too long for a QR code.'));
        current = null;
        return;
      }
      showError('');

      var count = qr.getModuleCount();
      var margin = Math.max(0, Math.min(12, parseInt(marginEl.value, 10) || 0));
      var wanted = Math.max(64, Math.min(2048, parseInt(sizeEl.value, 10) || 360));
      var total = count + margin * 2;
      var scale = Math.max(1, Math.floor(wanted / total));
      var px = total * scale;

      canvas.width = px;
      canvas.height = px;
      canvas.style.width = '100%';
      canvas.style.maxWidth = px + 'px';
      canvas.style.height = 'auto';

      var ctx = canvas.getContext('2d');
      ctx.fillStyle = bg.value;
      ctx.fillRect(0, 0, px, px);
      ctx.fillStyle = fg.value;
      for (var r = 0; r < count; r++) {
        for (var c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
          }
        }
      }

      var version = (count - 17) / 4;
      current = { qr: qr, count: count, margin: margin, scale: scale, px: px, version: version };
      note.textContent = WT.t('Version') + ' ' + version + ' · ' + count + ' ' + WT.t('modules');
    }

    function svgString() {
      if (!current) return '';
      var count = current.count;
      var margin = current.margin;
      var scale = current.scale;
      var px = current.px;
      var parts = [];
      for (var r = 0; r < count; r++) {
        for (var c = 0; c < count; c++) {
          if (current.qr.isDark(r, c)) {
            parts.push('M' + ((c + margin) * scale) + ' ' + ((r + margin) * scale)
              + 'h' + scale + 'v' + scale + 'h-' + scale + 'z');
          }
        }
      }
      return '<?xml version="1.0" encoding="UTF-8"?>\n'
        + '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px
        + '" viewBox="0 0 ' + px + ' ' + px + '" shape-rendering="crispEdges">\n'
        + '<rect width="' + px + '" height="' + px + '" fill="' + bg.value + '"/>\n'
        + '<path fill="' + fg.value + '" d="' + parts.join('') + '"/>\n</svg>\n';
    }

    var update = WT.debounce(build, 120);
    text.addEventListener('input', update);
    [ec, sizeEl, fg, bg, marginEl].forEach(function (el) {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });

    document.getElementById('qr-png').addEventListener('click', function () {
      if (!current) { WT.toast(WT.t('Type something to generate a QR code.')); return; }
      canvas.toBlob(function (blob) {
        if (blob) WT.download(blob, 'qr-code.png');
      }, 'image/png');
    });

    document.getElementById('qr-svg').addEventListener('click', function () {
      if (!current) { WT.toast(WT.t('Type something to generate a QR code.')); return; }
      var svg = svgString();
      WT.download(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), 'qr-code.svg');
    });

    WT.onLang(function () {
      note.textContent = current
        ? WT.t('Version') + ' ' + current.version + ' · ' + current.count + ' ' + WT.t('modules')
        : '';
    });

    build();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.qrCode = {
    make: function (value, level) {
      var qr = qrcode(0, level || 'M');
      qr.addData(value);
      qr.make();
      return qr;
    }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
