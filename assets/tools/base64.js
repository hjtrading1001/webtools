/* Base64 encoder / decoder for text and files (UTF-8 safe, URL-safe option). */
(function () {
  'use strict';

  var MIME_EXT = {
    'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif',
    'application/pdf': 'pdf', 'text/plain': 'txt', 'application/json': 'json',
    'application/zip': 'zip', 'audio/mpeg': 'mp3', 'video/mp4': 'mp4'
  };

  function bytesToB64(bytes, urlSafe) {
    var binary = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    var b64 = btoa(binary);
    if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return b64;
  }

  function b64ToBytes(text) {
    var clean = String(text).replace(/[\s\r\n]+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (!clean) return null;
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) return null;
    while (clean.length % 4 !== 0) clean += '=';
    var binary;
    try { binary = atob(clean); } catch (e) { return null; }
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function encodeText(text, urlSafe) {
    return bytesToB64(new TextEncoder().encode(text), urlSafe);
  }

  function decodeText(text) {
    var bytes = b64ToBytes(text);
    if (!bytes) return null;
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch (e) {
      // Not valid UTF-8: fall back to a lossy read so users still see something.
      return new TextDecoder('utf-8').decode(bytes);
    }
  }

  function init() {
    var tabs = document.getElementById('b64-tabs');
    if (!tabs) return;
    var chips = Array.prototype.slice.call(tabs.querySelectorAll('.chip'));
    var textPanel = document.getElementById('b64-text-panel');
    var filePanel = document.getElementById('b64-file-panel');
    var input = document.getElementById('b64-input');
    var inputLabel = document.getElementById('b64-input-label');
    var fileInput = document.getElementById('b64-file');
    var fileInfo = document.getElementById('b64-file-info');
    var urlSafe = document.getElementById('b64-urlsafe');
    var prefix = document.getElementById('b64-prefix');
    var output = document.getElementById('b64-output');
    var outputWrap = output.closest('.field');
    var note = document.getElementById('b64-note');
    var errorEl = document.getElementById('b64-error');
    var downloadBtn = document.getElementById('b64-download');

    var mode = 'encode';
    var fileBytes = null;
    var fileType = '';
    var fileName = '';
    var decoded = null;

    function showError(msg) {
      errorEl.textContent = msg || '';
      errorEl.classList.toggle('hidden', !msg);
    }

    function setMode(next) {
      mode = next;
      showError('');
      chips.forEach(function (c) {
        var on = c.getAttribute('data-mode') === mode;
        c.classList.toggle('active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var usesFile = mode === 'fileencode';
      filePanel.classList.toggle('hidden', !usesFile);
      textPanel.classList.toggle('hidden', usesFile);
      outputWrap.classList.toggle('hidden', mode === 'filedecode');
      input.closest('.field').classList.toggle('hidden', mode === 'filedecode');
      downloadBtn.classList.toggle('hidden', false);
      note.textContent = '';

      if (mode === 'encode') {
        inputLabel.textContent = WT.t('Text to encode');
        input.placeholder = WT.t('Type or paste here…');
      } else if (mode === 'decode' || mode === 'filedecode') {
        inputLabel.textContent = WT.t('Base64 to decode');
        input.placeholder = WT.t('Paste Base64 here…');
      }
      run();
    }

    function run() {
      showError('');
      note.textContent = '';
      decoded = null;

      if (mode === 'encode') {
        output.value = input.value ? encodeText(input.value, urlSafe.checked) : '';
        if (!input.value) note.textContent = WT.t('Nothing to encode yet.');
      } else if (mode === 'decode') {
        if (!input.value.trim()) { output.value = ''; note.textContent = WT.t('Paste Base64 text first.'); return; }
        var text = decodeText(input.value);
        if (text === null) { output.value = ''; showError(WT.t('This is not valid Base64.')); return; }
        output.value = text;
        note.textContent = WT.bytes(new TextEncoder().encode(text).length);
      } else if (mode === 'fileencode') {
        if (!fileBytes) { output.value = ''; return; }
        var b64 = bytesToB64(fileBytes, urlSafe.checked);
        output.value = prefix.checked
          ? 'data:' + (fileType || 'application/octet-stream') + ';base64,' + b64
          : b64;
        note.textContent = WT.bytes(fileBytes.length);
      } else if (mode === 'filedecode') {
        if (!input.value.trim()) { note.textContent = WT.t('Paste Base64 text first.'); return; }
        var raw = input.value.trim();
        var mime = 'application/octet-stream';
        var m = /^data:([^;,]+)[^,]*;base64,/.exec(raw);
        if (m) { mime = m[1]; raw = raw.slice(m[0].length); }
        var bytes = b64ToBytes(raw);
        if (!bytes) { showError(WT.t('This is not valid Base64.')); return; }
        var ext = MIME_EXT[mime] || 'bin';
        decoded = { bytes: bytes, name: 'decoded.' + ext };
        note.textContent = WT.t('Decoded file') + ' · ' + WT.bytes(bytes.length) + ' · ' + mime;
      }
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function () { setMode(c.getAttribute('data-mode')); });
    });
    input.addEventListener('input', run);
    urlSafe.addEventListener('change', run);
    prefix.addEventListener('change', run);

    function pick() { fileInput.click(); }
    var drop = document.getElementById('b64-drop');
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
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files[0]) readFile(fileInput.files[0]);
    });

    function readFile(file) {
      fileName = file.name;
      fileType = file.type;
      var reader = new FileReader();
      reader.onload = function () {
        fileBytes = new Uint8Array(reader.result);
        fileInfo.textContent = fileName + ' · ' + WT.bytes(fileBytes.length);
        run();
      };
      reader.onerror = function () {
        showError(WT.t('Something went wrong. Please check your input.'));
      };
      reader.readAsArrayBuffer(file);
    }

    document.getElementById('b64-copy').addEventListener('click', function () {
      WT.copy(mode === 'filedecode' ? '' : output.value);
    });

    downloadBtn.addEventListener('click', function () {
      if (mode === 'filedecode') {
        if (!decoded) { WT.toast(WT.t('Paste Base64 text first.')); return; }
        WT.download(new Blob([decoded.bytes], { type: 'application/octet-stream' }), decoded.name);
        return;
      }
      if (!output.value) { WT.toast(WT.t('Nothing to copy')); return; }
      var type = mode === 'fileencode' && fileType ? 'text/plain;charset=utf-8' : 'text/plain;charset=utf-8';
      var name = mode === 'fileencode' && fileName ? fileName + '.base64.txt'
        : mode === 'decode' ? 'decoded.txt' : 'base64.txt';
      WT.download(new Blob([output.value], { type: type }), name);
    });

    WT.onLang(function () {
      var current = mode;
      setMode(current);
    });

    setMode('encode');
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.base64 = {
    encode: encodeText,
    decode: decodeText,
    bytesToB64: bytesToB64,
    b64ToBytes: b64ToBytes
  };

  document.addEventListener('DOMContentLoaded', init);
})();
