/* PDF merge — combines PDFs with a locally vendored copy of pdf-lib.
   Nothing is uploaded; the merged file is built in the browser. */
(function () {
  'use strict';

  var items = [];
  var merged = null;
  var mergedPages = 0;
  var busy = false;

  function t(s) { return WT.t(s); }

  function init() {
    var drop = document.getElementById('pm-drop');
    if (!drop) return;
    if (!window.PDFLib) return;
    var fileInput = document.getElementById('pm-file');
    var list = document.getElementById('pm-list');
    var runBtn = document.getElementById('pm-run');
    var clearBtn = document.getElementById('pm-clear');
    var info = document.getElementById('pm-info');
    var resultBox = document.getElementById('pm-result');
    var summary = document.getElementById('pm-summary');
    var errorEl = document.getElementById('pm-error');
    var emptyHint = document.getElementById('pm-empty');

    function showError(msg) {
      errorEl.textContent = msg || '';
      errorEl.classList.toggle('hidden', !msg);
    }

    function refreshControls() {
      var valid = items.filter(function (i) { return !i.error; });
      var totalPages = valid.reduce(function (sum, i) { return sum + (i.pages || 0); }, 0);
      runBtn.disabled = valid.length < 2 || busy || valid.length !== items.length;
      clearBtn.disabled = items.length === 0 || busy;
      emptyHint.classList.toggle('hidden', items.length > 0);
      info.textContent = items.length
        ? WT.intFmt(items.length) + ' ' + t('files') + ' · ' + WT.intFmt(totalPages) + ' ' + t('pages')
        : '';
      if (valid.length < 2) resultBox.classList.add('hidden');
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
        name.textContent = item.name;
        var meta = document.createElement('div');
        meta.className = 'fi-meta';
        if (item.error === 'encrypted') {
          meta.textContent = t('This PDF is password-protected, so it cannot be merged.');
          meta.style.color = 'var(--err)';
        } else if (item.error) {
          meta.textContent = t('One of the files could not be read as a PDF.');
          meta.style.color = 'var(--err)';
        } else if (item.loading) {
          meta.textContent = '…';
        } else {
          meta.textContent = WT.bytes(item.size) + ' · ' + WT.intFmt(item.pages) + ' ' + t('pages');
        }
        body.appendChild(name);
        body.appendChild(meta);

        function iconBtn(label, text, disabled, onClick) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn sm';
          b.title = label;
          b.setAttribute('aria-label', label);
          b.textContent = text;
          b.disabled = disabled;
          if (onClick) b.addEventListener('click', onClick);
          return b;
        }

        var up = iconBtn(t('Move up'), '↑', index === 0 || busy, function () {
          var tmp = items[index - 1]; items[index - 1] = items[index]; items[index] = tmp;
          render(); refreshControls();
        });
        var down = iconBtn(t('Move down'), '↓', index === items.length - 1 || busy, function () {
          var tmp = items[index + 1]; items[index + 1] = items[index]; items[index] = tmp;
          render(); refreshControls();
        });
        var rm = iconBtn(t('Remove'), '×', busy, function () {
          items.splice(index, 1);
          render(); refreshControls();
        });
        rm.style.fontSize = '1.1rem';

        row.appendChild(body);
        row.appendChild(up);
        row.appendChild(down);
        row.appendChild(rm);
        list.appendChild(row);
      });
      refreshControls();
    }

    async function addFiles(fileList) {
      showError('');
      resultBox.classList.add('hidden');
      var pending = [];
      for (var i = 0; i < fileList.length; i++) {
        var f = fileList[i];
        var isPdf = (f.type === 'application/pdf') || /\.pdf$/i.test(f.name);
        if (!isPdf) {
          showError(t('This file is not a PDF.'));
          continue;
        }
        var item = { file: f, name: f.name, size: f.size, pages: 0, bytes: null, error: null, loading: true };
        items.push(item);
        pending.push(item);
      }
      render();
      for (var j = 0; j < pending.length; j++) {
        var it = pending[j];
        try {
          var buffer = await it.file.arrayBuffer();
          var bytes = new Uint8Array(buffer);
          var doc = await PDFLib.PDFDocument.load(bytes, { updateMetadata: false });
          it.bytes = bytes;
          it.pages = doc.getPageCount();
        } catch (err) {
          var msg = String((err && err.message) || err);
          it.error = /encrypt/i.test(msg) ? 'encrypted' : 'invalid';
        }
        it.loading = false;
        render();
      }
    }

    async function merge() {
      var valid = items.filter(function (i) { return !i.error && i.bytes; });
      if (valid.length < 2) { showError(t('Add at least two PDF files first.')); return; }
      busy = true;
      showError('');
      runBtn.disabled = true;
      runBtn.textContent = t('Merging…');
      try {
        var out = await PDFLib.PDFDocument.create();
        for (var i = 0; i < valid.length; i++) {
          var src = await PDFLib.PDFDocument.load(valid[i].bytes, { updateMetadata: false });
          var pages = await out.copyPages(src, src.getPageIndices());
          pages.forEach(function (p) { out.addPage(p); });
        }
        var bytes = await out.save();
        merged = new Blob([bytes], { type: 'application/pdf' });
        mergedPages = out.getPageCount();
        summary.textContent = WT.intFmt(valid.length) + ' ' + t('files') + ' · '
          + WT.intFmt(out.getPageCount()) + ' ' + t('pages') + ' · ' + WT.bytes(merged.size);
        resultBox.classList.remove('hidden');
      } catch (err) {
        showError(t('The merged file could not be created.'));
      }
      busy = false;
      runBtn.textContent = t('Merge PDFs');
      refreshControls();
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
      fileInput.value = '';
    });

    runBtn.addEventListener('click', merge);
    clearBtn.addEventListener('click', function () {
      items = [];
      merged = null;
      showError('');
      resultBox.classList.add('hidden');
      render();
    });
    document.getElementById('pm-download').addEventListener('click', function () {
      if (!merged) return;
      WT.download(merged, 'merged.pdf');
    });

    WT.onLang(function () {
      render();
      runBtn.textContent = t('Merge PDFs');
      if (merged) {
        var valid = items.filter(function (i) { return !i.error && i.bytes; });
        summary.textContent = WT.intFmt(valid.length) + ' ' + t('files') + ' · '
          + WT.intFmt(mergedPages) + ' ' + t('pages');
      }
    });

    render();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.pdfMerge = {
    reset: function () { items = []; merged = null; }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
