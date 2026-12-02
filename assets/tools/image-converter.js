/* Image converter — convert one or many images to JPG, PNG or WebP locally. */
(function () {
  'use strict';

  var EXTS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  var items = [];

  function loadImage(file) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () {
        return createImageBitmap(file);
      }).catch(function () { return loadViaTag(file); });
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

  function init() {
    var drop = document.getElementById('iv-drop');
    if (!drop) return;
    var fileInput = document.getElementById('iv-file');
    var list = document.getElementById('iv-list');
    var format = document.getElementById('iv-format');
    var quality = document.getElementById('iv-quality');
    var qualityOut = document.getElementById('iv-quality-out');
    var bg = document.getElementById('iv-bg');
    var errorEl = document.getElementById('iv-error');

    function showError(msg) {
      errorEl.textContent = msg || '';
      errorEl.classList.toggle('hidden', !msg);
    }

    function render() {
      list.textContent = '';
      items.forEach(function (item, index) {
        var row = document.createElement('div');
        row.className = 'fileitem';

        var body = document.createElement('div');
        body.className = 'fi-body';
        var name = document.createElement('div');
        name.className = 'fi-name';
        name.textContent = item.file.name;
        var meta = document.createElement('div');
        meta.className = 'fi-meta';
        meta.textContent = item.status === 'working' ? WT.t('Converting…')
          : item.status === 'error' ? WT.t('Conversion failed')
          : WT.bytes(item.file.size) + ' → ' + WT.bytes(item.blob ? item.blob.size : 0)
            + (item.width ? ' · ' + item.width + '×' + item.height : '');
        body.appendChild(name);
        body.appendChild(meta);

        var dl = document.createElement('button');
        dl.type = 'button';
        dl.className = 'btn sm';
        dl.textContent = WT.t('Download');
        dl.disabled = !item.blob;
        dl.addEventListener('click', function () {
          if (!item.blob) return;
          var base = item.file.name.replace(/\.[^.]+$/, '') || 'image';
          WT.download(item.blob, base + '.' + (EXTS[format.value] || 'jpg'));
        });

        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'btn sm ghost';
        rm.setAttribute('aria-label', WT.t('Remove'));
        rm.title = WT.t('Remove');
        rm.textContent = '×';
        rm.style.fontSize = '1.1rem';
        rm.addEventListener('click', function () {
          if (item.url) URL.revokeObjectURL(item.url);
          items.splice(index, 1);
          render();
        });

        row.appendChild(body);
        row.appendChild(dl);
        row.appendChild(rm);
        list.appendChild(row);
      });
    }

    async function convert(item) {
      item.status = 'working';
      render();
      try {
        var img = await loadImage(item.file);
        var w = img.width || img.naturalWidth;
        var h = img.height || img.naturalHeight;
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        if (format.value === 'image/jpeg') {
          ctx.fillStyle = bg.value;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        var type = format.value;
        var q = parseInt(quality.value, 10) / 100;
        var blob = await new Promise(function (resolve) {
          canvas.toBlob(resolve, type, q);
        });
        if (!blob) throw new Error('encode');
        item.blob = blob;
        item.width = w;
        item.height = h;
        item.status = 'done';
      } catch (err) {
        item.status = 'error';
      }
      render();
    }

    async function convertAll() {
      showError('');
      qualityOut.textContent = quality.value + '%';
      var snapshot = items.slice();
      for (var i = 0; i < snapshot.length; i++) {
        await convert(snapshot[i]);
      }
    }

    async function addFiles(fileList) {
      var accepted = 0;
      for (var i = 0; i < fileList.length; i++) {
        var f = fileList[i];
        if (!f.type || f.type.indexOf('image/') !== 0) {
          showError(WT.t('This file is not an image.'));
          continue;
        }
        items.push({ file: f, blob: null, status: 'new', url: null });
        accepted++;
      }
      if (accepted) render();
      if (items.length) await convertAll();
    }

    function pick() { fileInput.click(); }
    drop.addEventListener('click', pick);
    drop.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
    });
    drop.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files.length) addFiles(fileInput.files);
    });

    format.addEventListener('change', convertAll);
    quality.addEventListener('input', function () {
      qualityOut.textContent = quality.value + '%';
    });
    quality.addEventListener('change', convertAll);
    bg.addEventListener('change', function () {
      if (format.value === 'image/jpeg') convertAll();
    });

    WT.onLang(render);
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.imageConverter = { loadImage: loadImage };

  document.addEventListener('DOMContentLoaded', init);
})();
