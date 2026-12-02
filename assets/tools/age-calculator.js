/* Age calculator — exact age, totals, next birthday, weekday and star sign. */
(function () {
  'use strict';

  var DAY = 86400000;

  var CUTOFF = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22];
  var NAMES = [
    { en: 'Capricorn' }, { en: 'Aquarius' }, { en: 'Pisces' }, { en: 'Aries' },
    { en: 'Taurus' }, { en: 'Gemini' }, { en: 'Cancer' }, { en: 'Leo' },
    { en: 'Virgo' }, { en: 'Libra' }, { en: 'Scorpio' }, { en: 'Sagittarius' }
  ];

  function parse(str) {
    if (!str) return null;
    var p = str.split('-');
    if (p.length !== 3) return null;
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return isNaN(d.getTime()) ? null : d;
  }

  function toInput(d) {
    return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
  }

  function daysInMonth(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }

  function ageBetween(birth, on) {
    var years = on.getUTCFullYear() - birth.getUTCFullYear();
    var months = on.getUTCMonth() - birth.getUTCMonth();
    var days = on.getUTCDate() - birth.getUTCDate();
    if (days < 0) {
      months--;
      var pm = on.getUTCMonth() - 1;
      var py = on.getUTCFullYear();
      if (pm < 0) { pm = 11; py--; }
      days += daysInMonth(py, pm);
    }
    if (months < 0) { years--; months += 12; }
    return { years: years, months: months, days: days };
  }

  function starSign(month, day) {
    var entry = day < CUTOFF[month] ? NAMES[month] : NAMES[(month + 1) % 12];
    return WT.t(entry.en);
  }

  function nextBirthday(birth, on) {
    var y = on.getUTCFullYear();
    var month = birth.getUTCMonth();
    var day = birth.getUTCDate();
    var candidate = new Date(Date.UTC(y, month, Math.min(day, daysInMonth(y, month))));
    if (candidate < on) {
      y += 1;
      candidate = new Date(Date.UTC(y, month, Math.min(day, daysInMonth(y, month))));
    }
    return candidate;
  }

  function fmtDate(d) {
    return d.toLocaleDateString(WT.lang === 'ko' ? 'ko-KR' : 'en-US', {
      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
    });
  }

  function init() {
    var dob = document.getElementById('ac-dob');
    if (!dob) return;
    var on = document.getElementById('ac-on');
    var today = new Date();
    var t = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    on.value = toInput(t);
    dob.value = '';

    var els = {
      age: document.getElementById('ac-age'),
      born: document.getElementById('ac-born'),
      months: document.getElementById('ac-months'),
      weeks: document.getElementById('ac-weeks'),
      days: document.getElementById('ac-days'),
      hours: document.getElementById('ac-hours'),
      next: document.getElementById('ac-next'),
      until: document.getElementById('ac-until'),
      facts: document.getElementById('ac-facts')
    };

    function clearAll() {
      els.age.textContent = '—';
      els.born.textContent = '';
      ['months', 'weeks', 'days', 'hours', 'next', 'until'].forEach(function (k) { els[k].textContent = '—'; });
      els.facts.textContent = '';
    }

    function run() {
      var b = parse(dob.value);
      var o = parse(on.value);
      if (!b) { clearAll(); return; }
      if (!o) o = t;
      if (b > o) {
        clearAll();
        els.age.textContent = WT.t('The date of birth is in the future.');
        return;
      }
      var a = ageBetween(b, o);
      var totalDays = Math.round((o - b) / DAY);
      els.age.textContent = WT.intFmt(a.years) + ' ' + WT.t('years') + ' '
        + WT.intFmt(a.months) + ' ' + WT.t('months') + ' ' + WT.intFmt(a.days) + ' ' + WT.t('days');
      els.born.textContent = WT.t('Age at date') + ': ' + fmtDate(o);
      els.months.textContent = WT.intFmt(a.years * 12 + a.months);
      els.weeks.textContent = WT.intFmt(Math.floor(totalDays / 7));
      els.days.textContent = WT.intFmt(totalDays);
      els.hours.textContent = WT.intFmt(totalDays * 24);
      var nb = nextBirthday(b, o);
      els.next.textContent = fmtDate(nb);
      els.until.textContent = WT.intFmt(Math.round((nb - o) / DAY));

      els.facts.textContent = '';
      var weekday = b.toLocaleDateString(WT.lang === 'ko' ? 'ko-KR' : 'en-US', {
        weekday: 'long', timeZone: 'UTC'
      });
      var signName = starSign(b.getUTCMonth(), b.getUTCDate());
      [
        WT.t('You were born on a {d}').replace('{d}', weekday),
        WT.t('Star sign: {s}').replace('{s}', signName)
      ].forEach(function (text) {
        var li = document.createElement('li');
        li.textContent = text;
        els.facts.appendChild(li);
      });
    }

    dob.addEventListener('change', run);
    dob.addEventListener('input', run);
    on.addEventListener('change', run);
    on.addEventListener('input', run);
    WT.onLang(run);
    run();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.ageCalculator = {
    ageBetween: ageBetween, starSign: starSign, nextBirthday: nextBirthday, parse: parse
  };

  document.addEventListener('DOMContentLoaded', init);
})();
