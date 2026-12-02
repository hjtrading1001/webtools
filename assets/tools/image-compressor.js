/* Image compressor — resize and re-encode images on a canvas, entirely locally. */
(function () {
  'use strict';

  var state = { file: null, image: null, blob: null, url: null, width: 0, height: 0 };

  var EXTS = { 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/png': 'png' };

  function loadImage(file) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () {
        return createImageBitmap(file);
      }).catch(function () {
        return loadViaTag(file);
      });
    }
    return loadViaTag(file);
  }

  function loadViaTag(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  function encode(canvas, type, quality) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) { resolve(blob); }, type, quality);
    });
  }

  function drawAt(img, width, height, type) {
    var canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    var ctx = canvas.getContext('2d');
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function makeCanvas(img, maxWidth, type) {
    var w = img.width || img.naturalWidth;
    var h = img.height || img.naturalHeight;
    if (maxWidth && maxWidth > 0 && maxWidth < w) {
      h = h * (maxWidth / w);
      w = maxWidth;
    }
    return drawAt(img, w, h, type);
  }

  async function compressToTarget(canvas, type, targetBytes) {
    var best = null;
    var lo = 0.05, hi = 0.98;
    for (var i = 0; i < 7; i++) {
      var q = (lo + hi) / 2;
      var blob = await encode(canvas, type, q);
      if (blob && blob.size <= targetBytes) { best = blob; lo = q; } else { hi = q; }
    }
    if (best) return best;

    // Still too large: shrink the image step by step.
    var scale = 0.9;
    var last = await encode(canvas, type, 0.9);
    for (var k = 0; k < 10 && scale > 0.05; k++) {
      var small = document.createElement('canvas');
      small.width = Math.max(1, Math.round(canvas.width * scale));
      small.height = Math.max(1, Math.round(canvas.height * scale));
      var ctx = small.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, 0, 0, small.width, small.height);
      last = await encode(small, type, 0.85);
      if (last && last.size <= targetBytes) return last;
      scale *= 0.85;
    }
    return last;
  }

  function init() {
    var drop = document.getElementById('ic-drop');
    if (!drop) return;
    var fileInput = document.getElementById('ic-file');
    var controls = document.getElementById('ic-controls');
    var resultBox = document.getElementById('ic-result');
    var errorEl = document.getElementById('ic-error');
    var preview = document.getElementById('ic-preview');
    var quality = document.getElementById('ic-quality');
    var qualityOut = document.getElementById('ic-quality-out');
    var format = document.getElementById('ic-format');
    var maxw = document.getElementById('ic-maxw');
    var target = document.getElementById('ic-target');
    var busy = false;

    function showError(msg) {
      if (!msg) { errorEl.classList.add('hidden'); errorEl.textContent = ''; return; }
      errorEl.textContent = msg;
      errorEl.classList.remove('hidden');
    }

    function pick() { fileInput.click(); }

    drop.addEventListener('click', pick);
    drop.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
    });
    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files[0]) accept(fileInput.files[0]);
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
    });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) accept(f);
    });

    async function accept(file) {
      showError('');
      if (!file.type || file.type.indexOf('image/') !== 0) {
        showError(WT.t('Please choose an image file.'));
        return;
      }
      try {
        state.image = await loadImage(file);
      } catch (err) {
        showError(WT.t('This image could not be read. Try a different file.'));
        return;
      }
      state.file = file;
      state.name = file.name || 'image';
      controls.classList.remove('hidden');
      resultBox.classList.add('hidden');
      var w = state.image.width || state.image.naturalWidth;
      var h = state.image.height || state.image.naturalHeight;
      state.width = w;
      state.height = h;
      maxw.value = '';
      maxw.placeholder = String(w);
      run();
    }

    function setQualityEnabled() {
      var isPng = format.value === 'image/png';
      quality.disabled = isPng;
      qualityOut.parentNode.style.opacity = isPng ? '0.5' : '1';
    }

    async function run() {
      if (!state.image || busy) return;
      busy = true;
      showError('');
      qualityOut.textContent = quality.value + '%';
      setQualityEnabled();
      var type = format.value;
      var q = parseInt(quality.value, 10) / 100;
      var mw = parseInt(maxw.value, 10);
      var tb = parseInt(target.value, 10);
      try {
        var canvas = makeCanvas(state.image, isNaN(mw) ? 0 : mw, type);
        var blob;
        if (!isNaN(tb) && tb > 0) {
          blob = await compressToTarget(canvas, type, tb * 1024);
          if (blob && blob.size > tb * 1024) {
            showError(WT.t('Could not reach the target size. Try a smaller width or a lower quality.'));
          }
        } else {
          blob = await encode(canvas, type, q);
          if (!blob && type !== 'image/png') {
            // Browser without WebP support: fall back to JPEG.
            type = 'image/jpeg';
            format.value = type;
            blob = await encode(canvas, type, q);
          }
        }
        if (!blob) {
          showError(WT.t('Something went wrong. Please check your input.'));
          return;
        }
        state.blob = blob;
        if (state.url) URL.revokeObjectURL(state.url);
        state.url = URL.createObjectURL(blob);
        preview.src = state.url;
        resultBox.classList.remove('hidden');

        document.getElementById('ic-orig').textContent = WT.bytes(state.file.size);
        document.getElementById('ic-size').textContent = WT.bytes(blob.size);
        var saved = state.file.size > 0 ? Math.round((1 - blob.size / state.file.size) * 100) : 0;
        document.getElementById('ic-saved').textContent = (saved > 0 ? '−' : '+') + Math.abs(saved) + '%';
        document.getElementById('ic-dims').innerHTML = canvas.width + '×' + canvas.height
          + (canvas.width < state.width ? ' <small>' + Math.round(canvas.width / state.width * 100) + '%</small>' : '');
      } catch (err) {
        showError(WT.t('Something went wrong. Please check your input.'));
      } finally {
        busy = false;
      }
    }

    format.addEventListener('change', run);
    quality.addEventListener('input', function () {
      qualityOut.textContent = quality.value + '%';
    });
    quality.addEventListener('change', run);
    maxw.addEventListener('change', run);
    target.addEventListener('change', run);
    document.getElementById('ic-run').addEventListener('click', run);
    document.getElementById('ic-reset').addEventListener('click', function () {
      fileInput.value = '';
      fileInput.click();
    });
    document.getElementById('ic-download').addEventListener('click', function () {
      if (!state.blob) return;
      var base = state.name.replace(/\.[^.]+$/, '') || 'image';
      var ext = EXTS[format.value] || 'jpg';
      WT.download(state.blob, base + '-compressed.' + ext);
    });

    WT.onLang(function () {
      var w = state.image ? (state.image.width || state.image.naturalWidth) : 0;
      if (w) maxw.placeholder = String(w);
    });

    drift();
  }

  // Keep the placeholder in sync when no file is loaded yet.
  function drift() {
    var maxw = document.getElementById('ic-maxw');
    if (maxw) maxw.placeholder = WT.t('Keep original size');
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.imageCompressor = {
    loadImage: loadImage,
    makeCanvas: makeCanvas,
    encode: encode,
    compressToTarget: compressToTarget
  };

  document.addEventListener('DOMContentLoaded', init);
})();
