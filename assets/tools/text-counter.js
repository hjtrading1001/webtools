/* Character counter — counts characters, words, sentences, lines, paragraphs,
   reading/speaking time and the most frequent words. */
(function () {
  'use strict';

  var STOP = ('the a an and or but if then than that this these those of in on at to for from by with '
    + 'as is are was were be been being it its it\'s i you he she we they them his her their our your my '
    + 'me us do does did done not no yes so can could will would should may might must have has had '
    + 'about into over under more most other some such only own same very just also there here what which '
    + 'who whom when where why how all any both each few many much').split(' ');

  var STOP_KO = ('그리고 하지만 그래서 그러나 또한 그것 이것 저것 있는 없는 합니다 입니다 했다 한다 된다 이다 에서 에게 으로 로서 '
    + '까지 부터 보다 처럼 만큼 이나 도 의 가 은 는 을 를 에 와 과 로').split(' ');

  function isHangul(ch) {
    var c = ch.codePointAt(0);
    return (c >= 0xAC00 && c <= 0xD7A3) || (c >= 0x1100 && c <= 0x11FF) || (c >= 0x3130 && c <= 0x318F);
  }

  function countText(text) {
    var chars = Array.from(text);
    var noSpaces = 0;
    var hangul = 0;
    for (var i = 0; i < chars.length; i++) {
      if (!/\s/.test(chars[i])) noSpaces++;
      if (isHangul(chars[i])) hangul++;
    }
    var trimmed = text.trim();
    var words = trimmed ? trimmed.split(/\s+/).length : 0;
    var sentences = text.split(/[.!?…。！？]+/).map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 0; }).length;
    var lines = text === '' ? 0 : text.split(/\r\n|\r|\n/).length;
    var paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(function (p) { return p.trim(); }).length : 0;
    var koreanShare = chars.length ? hangul / chars.length : 0;
    var readMin = koreanShare > 0.2 ? noSpaces / 500 : words / 220;
    var speakMin = koreanShare > 0.2 ? noSpaces / 350 : words / 140;
    return {
      chars: chars.length,
      charsNoSpaces: noSpaces,
      words: words,
      sentences: sentences,
      lines: lines,
      paragraphs: paragraphs,
      readingMin: readMin,
      speakingMin: speakMin
    };
  }

  function topWords(text, limit) {
    var map = Object.create(null);
    var tokens = text.toLowerCase().split(/[^\p{L}\p{N}'’-]+/u);
    tokens.forEach(function (tok) {
      if (!tok) return;
      if (tok.length < 2) return;
      if (STOP.indexOf(tok) !== -1 || STOP_KO.indexOf(tok) !== -1) return;
      if (/^[\d'’-]+$/.test(tok)) return;
      map[tok] = (map[tok] || 0) + 1;
    });
    var list = Object.keys(map).map(function (k) { return { word: k, count: map[k] }; });
    list.sort(function (a, b) { return b.count - a.count || a.word.localeCompare(b.word); });
    return list.slice(0, limit);
  }

  function fmtMinutes(m) {
    if (m <= 0) return '0';
    if (m < 1) return '<1';
    return String(Math.round(m));
  }

  function init() {
    var input = document.getElementById('tc-input');
    if (!input) return;
    var els = {
      chars: document.getElementById('tc-chars'),
      charsNs: document.getElementById('tc-chars-ns'),
      words: document.getElementById('tc-words'),
      sentences: document.getElementById('tc-sentences'),
      lines: document.getElementById('tc-lines'),
      paragraphs: document.getElementById('tc-paragraphs'),
      reading: document.getElementById('tc-reading'),
      speaking: document.getElementById('tc-speaking'),
      freq: document.getElementById('tc-freq')
    };

    function renderFreq(text) {
      var rows = topWords(text, 10);
      els.freq.textContent = '';
      if (!rows.length) {
        var tr = document.createElement('tr');
        var td = document.createElement('td');
        td.colSpan = 2;
        td.className = 'hint';
        td.textContent = WT.t('Type something to see word frequency.');
        tr.appendChild(td);
        els.freq.appendChild(tr);
        return;
      }
      rows.forEach(function (row) {
        var tr = document.createElement('tr');
        var td1 = document.createElement('td');
        td1.textContent = row.word;
        var td2 = document.createElement('td');
        td2.className = 'num';
        td2.textContent = WT.intFmt(row.count);
        tr.appendChild(td1);
        tr.appendChild(td2);
        els.freq.appendChild(tr);
      });
    }

    function update() {
      var text = input.value;
      var r = countText(text);
      els.chars.textContent = WT.intFmt(r.chars);
      els.charsNs.textContent = WT.intFmt(r.charsNoSpaces);
      els.words.textContent = WT.intFmt(r.words);
      els.sentences.textContent = WT.intFmt(r.sentences);
      els.lines.textContent = WT.intFmt(r.lines);
      els.paragraphs.textContent = WT.intFmt(r.paragraphs);
      els.reading.innerHTML = fmtMinutes(r.readingMin) + ' <small>' + WT.t('min') + '</small>';
      els.speaking.innerHTML = fmtMinutes(r.speakingMin) + ' <small>' + WT.t('min') + '</small>';
      renderFreq(text);
    }

    input.addEventListener('input', update);
    document.getElementById('tc-clear').addEventListener('click', function () {
      input.value = '';
      input.focus();
      update();
    });
    document.getElementById('tc-copy').addEventListener('click', function () {
      WT.copy(input.value);
    });
    WT.onLang(update);
    update();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.textCounter = { countText: countText, topWords: topWords };

  document.addEventListener('DOMContentLoaded', init);
})();
