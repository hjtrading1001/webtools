/* Unit converter — length, weight, temperature, volume, area and speed. */
(function () {
  'use strict';

  var CATS = {
    length: {
      units: [
        { id: 'm', en: 'Meter', abbr: 'm', factor: 1 },
        { id: 'km', en: 'Kilometer', abbr: 'km', factor: 1000 },
        { id: 'cm', en: 'Centimeter', abbr: 'cm', factor: 0.01 },
        { id: 'mm', en: 'Millimeter', abbr: 'mm', factor: 0.001 },
        { id: 'mi', en: 'Mile', abbr: 'mi', factor: 1609.344 },
        { id: 'yd', en: 'Yard', abbr: 'yd', factor: 0.9144 },
        { id: 'ft', en: 'Foot', abbr: 'ft', factor: 0.3048 },
        { id: 'in', en: 'Inch', abbr: 'in', factor: 0.0254 },
        { id: 'nmi', en: 'Nautical mile', abbr: 'nmi', factor: 1852 }
      ]
    },
    weight: {
      units: [
        { id: 'kg', en: 'Kilogram', abbr: 'kg', factor: 1 },
        { id: 'g', en: 'Gram', abbr: 'g', factor: 0.001 },
        { id: 'mg', en: 'Milligram', abbr: 'mg', factor: 0.000001 },
        { id: 't', en: 'Metric ton', abbr: 't', factor: 1000 },
        { id: 'lb', en: 'Pound', abbr: 'lb', factor: 0.45359237 },
        { id: 'oz', en: 'Ounce', abbr: 'oz', factor: 0.028349523125 },
        { id: 'st', en: 'Stone', abbr: 'st', factor: 6.35029318 }
      ]
    },
    temperature: {
      special: 'temperature',
      units: [
        { id: 'c', en: 'Celsius', abbr: '°C' },
        { id: 'f', en: 'Fahrenheit', abbr: '°F' },
        { id: 'k', en: 'Kelvin', abbr: 'K' }
      ]
    },
    volume: {
      units: [
        { id: 'l', en: 'Liter', abbr: 'L', factor: 1 },
        { id: 'ml', en: 'Milliliter', abbr: 'mL', factor: 0.001 },
        { id: 'm3', en: 'Cubic meter', abbr: 'm³', factor: 1000 },
        { id: 'gal', en: 'US gallon', abbr: 'gal', factor: 3.785411784 },
        { id: 'qt', en: 'US quart', abbr: 'qt', factor: 0.946352946 },
        { id: 'pt', en: 'US pint', abbr: 'pt', factor: 0.473176473 },
        { id: 'cup', en: 'US cup', abbr: 'cup', factor: 0.2365882365 },
        { id: 'floz', en: 'US fluid ounce', abbr: 'fl oz', factor: 0.0295735295625 },
        { id: 'tbsp', en: 'US tablespoon', abbr: 'tbsp', factor: 0.01478676478125 },
        { id: 'tsp', en: 'US teaspoon', abbr: 'tsp', factor: 0.00492892159375 },
        { id: 'impgal', en: 'Imperial gallon', abbr: 'imp gal', factor: 4.54609 }
      ]
    },
    area: {
      units: [
        { id: 'm2', en: 'Square meter', abbr: 'm²', factor: 1 },
        { id: 'km2', en: 'Square kilometer', abbr: 'km²', factor: 1000000 },
        { id: 'cm2', en: 'Square centimeter', abbr: 'cm²', factor: 0.0001 },
        { id: 'ha', en: 'Hectare', abbr: 'ha', factor: 10000 },
        { id: 'ac', en: 'Acre', abbr: 'ac', factor: 4046.8564224 },
        { id: 'ft2', en: 'Square foot', abbr: 'ft²', factor: 0.09290304 },
        { id: 'in2', en: 'Square inch', abbr: 'in²', factor: 0.00064516 },
        { id: 'yd2', en: 'Square yard', abbr: 'yd²', factor: 0.83612736 },
        { id: 'mi2', en: 'Square mile', abbr: 'mi²', factor: 2589988.110336 }
      ]
    },
    speed: {
      units: [
        { id: 'mps', en: 'Meter per second', abbr: 'm/s', factor: 1 },
        { id: 'kmh', en: 'Kilometer per hour', abbr: 'km/h', factor: 1 / 3.6 },
        { id: 'mph', en: 'Mile per hour', abbr: 'mph', factor: 0.44704 },
        { id: 'kn', en: 'Knot', abbr: 'kn', factor: 0.514444444444 },
        { id: 'fps', en: 'Foot per second', abbr: 'ft/s', factor: 0.3048 }
      ]
    }
  };

  // Readable precision for the side-by-side table: about six significant digits.
  function fmtValue(v) {
    if (!isFinite(v)) return '—';
    if (v === 0) return '0';
    var abs = Math.abs(v);
    var digits;
    if (abs >= 1000) digits = 0;
    else if (abs >= 1) digits = Math.max(0, 5 - Math.floor(Math.log10(abs)));
    else digits = 8;
    return WT.num(v, digits);
  }

  function unitOf(cat, id) {
    var list = CATS[cat].units;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  function tempToC(id, v) {
    if (id === 'f') return (v - 32) * 5 / 9;
    if (id === 'k') return v - 273.15;
    return v;
  }

  function tempFromC(id, c) {
    if (id === 'f') return c * 9 / 5 + 32;
    if (id === 'k') return c + 273.15;
    return c;
  }

  function convert(cat, fromId, toId, value) {
    if (!isFinite(value)) return NaN;
    if (CATS[cat].special === 'temperature') {
      return tempFromC(toId, tempToC(fromId, value));
    }
    var from = unitOf(cat, fromId);
    var to = unitOf(cat, toId);
    return value * from.factor / to.factor;
  }

  function init() {
    var chips = Array.prototype.slice.call(document.querySelectorAll('#uc-cats .chip'));
    if (!chips.length) return;
    var fromSel = document.getElementById('uc-from');
    var toSel = document.getElementById('uc-to');
    var valueEl = document.getElementById('uc-value');
    var resultEl = document.getElementById('uc-result');
    var table = document.getElementById('uc-table');
    var formula = document.getElementById('uc-formula');
    var cat = 'length';

    function fill(select, units) {
      select.textContent = '';
      units.forEach(function (u) {
        var o = document.createElement('option');
        o.value = u.id;
        o.textContent = WT.t(u.en) + ' (' + u.abbr + ')';
        select.appendChild(o);
      });
    }

    function rebuild() {
      var units = CATS[cat].units;
      var keepFrom = fromSel.value;
      var keepTo = toSel.value;
      fill(fromSel, units);
      fill(toSel, units);
      if (units.some(function (u) { return u.id === keepFrom; })) fromSel.value = keepFrom;
      if (units.some(function (u) { return u.id === keepTo; })) toSel.value = keepTo;
      if (fromSel.value === toSel.value) toSel.selectedIndex = units.length > 1 ? 1 : 0;
      update();
    }

    function update() {
      var raw = parseFloat(valueEl.value);
      var hasValue = valueEl.value.trim() !== '' && isFinite(raw);
      var out = hasValue ? convert(cat, fromSel.value, toSel.value, raw) : NaN;
      resultEl.value = hasValue ? WT.num(out, 8) : '';

      var fromUnit = unitOf(cat, fromSel.value);
      var toUnit = unitOf(cat, toSel.value);
      var one = convert(cat, fromSel.value, toSel.value, 1);
      formula.textContent = '1 ' + fromUnit.abbr + ' = ' + WT.num(one, 6) + ' ' + toUnit.abbr;

      table.textContent = '';
      CATS[cat].units.forEach(function (u) {
        var tr = document.createElement('tr');
        var nameCell = document.createElement('td');
        nameCell.textContent = WT.t(u.en) + ' (' + u.abbr + ')';
        var valueCell = document.createElement('td');
        valueCell.className = 'num';
        valueCell.textContent = hasValue ? fmtValue(convert(cat, fromSel.value, u.id, raw)) : '—';
        tr.appendChild(nameCell);
        tr.appendChild(valueCell);
        table.appendChild(tr);
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        cat = chip.getAttribute('data-cat');
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        rebuild();
      });
    });

    fromSel.addEventListener('change', update);
    toSel.addEventListener('change', update);
    valueEl.addEventListener('input', update);
    document.getElementById('uc-swap').addEventListener('click', function () {
      var a = fromSel.value;
      fromSel.value = toSel.value;
      toSel.value = a;
      update();
    });
    document.getElementById('uc-copy').addEventListener('click', function () {
      WT.copy(resultEl.value);
    });

    WT.onLang(rebuild);

    chips[0].classList.add('active');
    chips[0].setAttribute('aria-pressed', 'true');
    rebuild();
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.unitConverter = { convert: convert, CATS: CATS };

  document.addEventListener('DOMContentLoaded', init);
})();
