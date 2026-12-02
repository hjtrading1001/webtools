/* Color converter — HEX, RGB, HSL, CMYK, tints, harmony and WCAG contrast. */
(function () {
  'use strict';

  function clamp255(v) { return Math.max(0, Math.min(255, Math.round(v))); }

  function parseHex(input) {
    var s = String(input).trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(s)) {
      s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
    }
    if (/^[0-9a-fA-F]{8}$/.test(s)) s = s.slice(0, 6);
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
    return {
      r: parseInt(s.slice(0, 2), 16),
      g: parseInt(s.slice(2, 4), 16),
      b: parseInt(s.slice(4, 6), 16)
    };
  }

  function toHex(c) {
    function h(n) { return ('0' + clamp255(n).toString(16)).slice(-2); }
    return '#' + h(c.r) + h(c.g) + h(c.b);
  }

  function rgbToHsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var l = (max + min) / 2;
    var h = 0, s = 0, d = max - min;
    if (d !== 0) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    s = s / 100; l = l / 100;
    if (s === 0) {
      var v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    function hue(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    return {
      r: Math.round(hue(p, q, h + 1 / 3) * 255),
      g: Math.round(hue(p, q, h) * 255),
      b: Math.round(hue(p, q, h - 1 / 3) * 255)
    };
  }

  function rgbToCmyk(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var k = 1 - Math.max(r, g, b);
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    return {
      c: Math.round((1 - r - k) / (1 - k) * 100),
      m: Math.round((1 - g - k) / (1 - k) * 100),
      y: Math.round((1 - b - k) / (1 - k) * 100),
      k: Math.round(k * 100)
    };
  }

  function luminance(c) {
    var a = [c.r, c.g, c.b].map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }

  function contrast(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function mix(c, target, amount) {
    return {
      r: Math.round(c.r + (target.r - c.r) * amount),
      g: Math.round(c.g + (target.g - c.g) * amount),
      b: Math.round(c.b + (target.b - c.b) * amount)
    };
  }

  function init() {
    var picker = document.getElementById('co-picker');
    if (!picker) return;
    var hexInput = document.getElementById('co-hex');
    var rgbInput = document.getElementById('co-rgb');
    var hslInput = document.getElementById('co-hsl');
    var cmykInput = document.getElementById('co-cmyk');
    var rEl = document.getElementById('co-r');
    var gEl = document.getElementById('co-g');
    var bEl = document.getElementById('co-b');
    var shadesBox = document.getElementById('co-shades');
    var harmonyBox = document.getElementById('co-harmony');
    var current = { r: 47, g: 78, b: 216 };

    function swatches(box, colors, label) {
      box.textContent = '';
      colors.forEach(function (c) {
        var item = document.createElement('div');
        item.className = 'swatch';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.title = toHex(c) + (label ? ' · ' + label : '');
        btn.setAttribute('aria-label', toHex(c));
        var chip = document.createElement('div');
        chip.className = 'sw-c';
        chip.style.background = toHex(c);
        var lbl = document.createElement('div');
        lbl.className = 'sw-l';
        lbl.textContent = toHex(c).replace('#', '');
        btn.appendChild(chip);
        btn.appendChild(lbl);
        btn.addEventListener('click', function () { setColor(c); });
        item.appendChild(btn);
        box.appendChild(item);
      });
    }

    function setColor(c, fromInput) {
      current = { r: clamp255(c.r), g: clamp255(c.g), b: clamp255(c.b) };
      var hex = toHex(current);
      picker.value = hex;
      if (!fromInput || fromInput !== 'hex') hexInput.value = hex.toUpperCase();
      rgbInput.value = 'rgb(' + current.r + ', ' + current.g + ', ' + current.b + ')';
      var hsl = rgbToHsl(current);
      hslInput.value = 'hsl(' + hsl.h + ', ' + hsl.s + '%, ' + hsl.l + '%)';
      var cmyk = rgbToCmyk(current);
      cmykInput.value = 'cmyk(' + cmyk.c + ', ' + cmyk.m + ', ' + cmyk.y + ', ' + cmyk.k + ')';
      rEl.value = current.r;
      gEl.value = current.g;
      bEl.value = current.b;

      // tints (towards white) and shades (towards black)
      var tints = [];
      for (var i = 1; i <= 5; i++) tints.push(mix(current, { r: 255, g: 255, b: 255 }, i * 0.15));
      var shades = [];
      for (var j = 1; j <= 5; j++) shades.push(mix(current, { r: 0, g: 0, b: 0 }, j * 0.15));
      swatches(shadesBox, tints.concat([current], shades), '');

      var h = rgbToHsl(current);
      swatches(harmonyBox, [
        current,
        hslToRgb(h.h + 180, h.s, h.l),
        hslToRgb(h.h - 30, h.s, h.l),
        hslToRgb(h.h + 30, h.s, h.l),
        hslToRgb(h.h + 120, h.s, h.l),
        hslToRgb(h.h + 240, h.s, h.l)
      ], '');

      var white = { r: 255, g: 255, b: 255 };
      var black = { r: 0, g: 0, b: 0 };
      var cw = contrast(current, white);
      var cb = contrast(current, black);
      function label(ratio) {
        return ratio.toFixed(2) + ' : 1 · AA ' + WT.t(ratio >= 4.5 ? 'Pass' : 'Fail')
          + ' · AAA ' + WT.t(ratio >= 7 ? 'Pass' : 'Fail');
      }
      document.getElementById('co-cw').textContent = label(cw);
      document.getElementById('co-cb').textContent = label(cb);
    }

    picker.addEventListener('input', function () {
      var c = parseHex(picker.value);
      if (c) setColor(c, 'picker');
    });

    hexInput.addEventListener('input', function () {
      var c = parseHex(hexInput.value);
      if (c) setColor(c, 'hex');
      else hexInput.setAttribute('aria-invalid', 'true');
      if (c) hexInput.removeAttribute('aria-invalid');
    });

    [rEl, gEl, bEl].forEach(function (el) {
      el.addEventListener('input', function () {
        setColor({
          r: parseInt(rEl.value, 10) || 0,
          g: parseInt(gEl.value, 10) || 0,
          b: parseInt(bEl.value, 10) || 0
        });
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
      btn.addEventListener('click', function () {
        var map = { hex: hexInput, rgb: rgbInput, hsl: hslInput, cmyk: cmykInput };
        WT.copy((map[btn.getAttribute('data-copy')] || {}).value || '');
      });
    });

    var initial = parseHex(hexInput.value) || current;
    setColor(initial, 'hex');
  }

  window.WTTools = window.WTTools || {};
  window.WTTools.colorConverter = {
    parseHex: parseHex, toHex: toHex, rgbToHsl: rgbToHsl, hslToRgb: hslToRgb,
    rgbToCmyk: rgbToCmyk, contrast: contrast, luminance: luminance, mix: mix
  };

  document.addEventListener('DOMContentLoaded', init);
})();
