/* Date calculator — day counts, business days, months-and-days, date arithmetic. */
(function () {
  'use strict';

  var DAY = 86400000;

  function parse(str) {
    if (!str) return null;
    var p = str.split('-');
    if (p.length !== 3) return null;
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return isNaN(d.getTime()) ? null : d;
  }

  function toInput(d) {
    var y = d.getUTCFullYear();
    var m = ('0' + (d.getUTCMonth() + 1)).slice(-2);
    var day = ('0' + d.getUTCDate()).slice(-2);
    return y + '-' + m + '-' + day;
  }

  function today() {
    var n = new Date();
    return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
  }

  function addDays(d, n) {
    return new Date(d.getTime() + n * DAY);
  }

  function daysInMonth(year, monthIndex) {
    return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  }

  function addMonths(d, n) {
    var total = d.getUTCFullYear() * 12 + d.getUTCMonth() + n;
    var y = Math.floor(total / 12);
    var m = total % 12;
    if (m < 0) { m += 12; y -= 1; }
    var day = Math.min(d.getUTCDate(), daysInMonth(y, m));
    return new Date(Date.UTC(y, m, day));
  }

  function businessDaysBetween(a, b) {
    var start = a <= b ? a : b;
    var end = a <= b ? b : a;
    var total = Math.round((end - start) / DAY);
    var count = 0;
    var cur = new Date(start.getTime());
    for (var i = 0; i < total; i++) {
      var dow = cur.getUTCDay();
      if (dow !== 0 && dow !== 6) count++;
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return count;
  }

  function addBusinessDays(d, n) {
    var cur = new Date(d.getTime());
    var step = n >= 0 ? 1 : -1;
    var left = Math.abs(n);
    var guard = 0;
    while (left > 0 && guard < 100000) {
      cur.setUTCDate(cur.getUTCDate() + step);
      var dow = cur.getUTCDay();
      if (dow !== 0 && dow !== 6) left--;
      guard++;
    }
    return cur;
  }

  function breakdown(a, b) {
    if (a > b) { var t = a; a = b; b = t; }
    var y = b.getUTCFullYear() - a.getUTCFullYear();
    var m = b.getUTCMonth() - a.getUTCMonth();
    var d = b.getUTCDate() - a.getUTCDate();
    if (d < 0) {
      m--;
      var prevMonth = b.getUTCMonth() - 1;
      var prevYear = b.getUTCFullYear();
      if (prevMonth < 0) { prevMonth = 11; prevYear--; }
      d += daysInMonth(prevYear, prevMonth);
    }
    if (m < 0) { y--; m += 12; }
    return { years: y, months: m, days: d };
  }

  function fmtDate(d) {
    return d.toLocaleDateString(WT.lang === 'ko' ? 'ko-KR' : 'en-US', {
      year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'UTC'
    });
  }

  function init() {
    var start = document.getElementById('dc-start');
    if (!start) return;
    var end = document.getElementById('dc-end');
    var inclusive = document.getElementById('dc-inclusive');
    var base = document.getElementById('dc-base');
    var amount = document.getElementById('dc-amount');
    var unit = document.getElementById('dc-unit');
    var dir = document.getElementById('dc-dir');
    var result = document.getElementById('dc-result');
    var weekday = document.getElementById('dc-weekday');
    var fields = {
      days: document.getElementById('dc-days'),
      weeks: document.getElementById('dc-weeks'),
      biz: document.getElementById('dc-biz'),
      md: document.getElementById('dc-md')
    };

    var t = today();
    start.value = toInput(t);
    end.value = toInput(addDays(t, 30));
    base.value = toInput(t);

    function runRange() {
      var a = parse(start.value);
      var b = parse(end.value);
      if (!a || !b) {
        Object.keys(fields).forEach(function (k) { fields[k].textContent = '—'; });
        return;
      }
      var days = Math.round((b - a) / DAY);
      if (inclusive.checked) days += (b >= a ? 1 : -1);
      var absDays = Math.abs(days);
      fields.days.textContent = WT.intFmt(absDays);
      fields.weeks.textContent = WT.num(absDays / 7, 1);
      var biz = businessDaysBetween(a, b);
      if (inclusive.checked && b >= a) {
        var dowEnd = b.getUTCDay();
        if (dowEnd !== 0 && dowEnd !== 6) biz++;
      }
      fields.biz.textContent = WT.intFmt(biz);
      var parts = breakdown(a, b);
      var bits = [];
      if (parts.years) bits.push(WT.intFmt(parts.years) + ' ' + WT.t('years'));
      if (parts.months) bits.push(WT.intFmt(parts.months) + ' ' + WT.t('months'));
      if (parts.days || !bits.length) bits.push(WT.intFmt(parts.days) + ' ' + WT.t('days'));
      fields.md.textContent = bits.join(' ');
    }

    function runAdd() {
      var d = parse(base.value);
      var n = parseInt(amount.value, 10);
      if (!d || isNaN(n)) { result.textContent = '—'; weekday.textContent = ''; return; }
      var signed = dir.value === 'sub' ? -n : n;
      var out;
      if (unit.value === 'days') out = addDays(d, signed);
      else if (unit.value === 'weeks') out = addDays(d, signed * 7);
      else if (unit.value === 'months') out = addMonths(d, signed);
      else if (unit.value === 'years') out = addMonths(d, signed * 12);
      else out = addBusinessDays(d, signed);
      result.textContent = fmtDate(out);
      var diff = Math.round((out - d) / DAY);
      weekday.textContent = out.toLocaleDateString(WT.lang === 'ko' ? 'ko-KR' : 'en-US', {
        weekday: 'long', timeZone: 'UTC'
      }) + ' · ' + (diff >= 0 ? '+' : '') + WT.intFmt(diff) + ' ' + WT.t('days');
      if (unit.value === 'business') {
        weekday.textContent += ' · ' + WT.t('Business days are Monday to Friday; holidays are not excluded.');
      }
    }

    [start, end, inclusive].forEach(function (el) {
      el.addEventListener('change', runRange);
      el.addEventListener('input', runRange);
    });
    [base, amount, unit, dir].forEach(function (el) {
      el.addEventListener('change', runAdd);
      el.addEventListener('input', runAdd);
    });

    WT.onLang(function () { runRange(); runAdd(); });
    runRange();
    runAdd();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.dateCalculator = {
    parse: parse, addDays: addDays, addMonths: addMonths,
    businessDaysBetween: businessDaysBetween, breakdown: breakdown, addBusinessDays: addBusinessDays
  };

  document.addEventListener('DOMContentLoaded', init);
})();
