/*
  Чертёж товара по размерам (вид спереди + сбоку) и проверка «пройдёт ли в дверь».
  Мебель проносят боком, поэтому сравниваем ширину двери с меньшим из «глубина / высота» + 2 см упаковки.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var root = document.querySelector('[data-product]');
  var svgBox = document.querySelector('[data-drawing]');
  if (!root || !svgBox) return;

  var p = Shop.cart.product(root.getAttribute('data-product'));
  if (!p) return;

  var W = p.dims.w, D = p.dims.d, H = p.dims.h;
  var PACK = 2;
  var cm = Shop.t('unit.cm');

  // ---- Чертёж ----
  var VW = 640, VH = 320, BASE = 250;
  var s = Math.min(470 / (W + D), 200 / H);
  var fx = 70, fw = W * s, h = H * s;
  var sx = fx + fw + 60, sw = D * s;

  function rect(x, y, w, hh, r) {
    return '<rect class="drawing__shape" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(w, 1).toFixed(1) +
      '" height="' + Math.max(hh, 1).toFixed(1) + '" rx="' + (r || 0) + '"/>';
  }

  // Силуэт по категории: x — левый край, w — ширина вида
  function silhouette(x, w, side) {
    var c = p.category, out = '', leg = Math.max(h * 0.07, 4);
    if (c === 'sofas' || c === 'armchairs') {
      out += rect(x + 4, BASE - leg, 4, leg) + rect(x + w - 8, BASE - leg, 4, leg);
      if (side) {
        out += rect(x, BASE - h * 0.45, w, h * 0.45 - leg, 4) + rect(x, BASE - h, w * 0.26, h * 0.6, 6);
      } else {
        var arm = Math.min(w * 0.12, 26);
        out += rect(x, BASE - h * 0.45, w, h * 0.45 - leg, 4);
        out += rect(x + arm, BASE - h, w - arm * 2, h * 0.58, 6);
        out += rect(x, BASE - h * 0.7, arm, h * 0.7 - leg, 6) + rect(x + w - arm, BASE - h * 0.7, arm, h * 0.7 - leg, 6);
      }
    } else if (c === 'tables') {
      out += rect(x, BASE - h, w, Math.max(h * 0.06, 4), 2);
      out += rect(x + w * 0.08, BASE - h, 5, h) + rect(x + w * 0.92 - 5, BASE - h, 5, h);
    } else if (c === 'chairs') {
      out += rect(x, BASE - h * 0.55, w, h * 0.07, 2);
      out += rect(x + 3, BASE - h * 0.55, 4, h * 0.55) + rect(x + w - 7, BASE - h * 0.55, 4, h * 0.55);
      out += side ? rect(x + w - 7, BASE - h, 6, h * 0.5) : rect(x + w * 0.05, BASE - h, w * 0.9, h * 0.32, 4);
    } else if (c === 'lighting') {
      out += rect(x + w * 0.2, BASE - 6, w * 0.6, 6, 3) + rect(x + w / 2 - 2, BASE - h * 0.85, 4, h * 0.85);
      out += rect(x, BASE - h, w, h * 0.17, 4);
    } else if (c === 'beds') {
      out += rect(x, BASE - h * 0.4, w, h * 0.4 - leg, 3) + rect(x + 4, BASE - leg, 4, leg) + rect(x + w - 8, BASE - leg, 4, leg);
      out += side ? rect(x, BASE - h, w * 0.06, h - leg, 3) : rect(x, BASE - h, w, h * 0.62, 8);
    } else {
      out += rect(x, BASE - h, w, h, 2);
      var shelves = h > 120 * s ? 4 : 1;
      for (var i = 1; i <= shelves; i++) {
        var y = BASE - h + (h / (shelves + 1)) * i;
        out += '<line class="drawing__line" x1="' + x + '" y1="' + y.toFixed(1) + '" x2="' + (x + w) + '" y2="' + y.toFixed(1) + '"/>';
      }
    }
    return out;
  }

  // Размерная линия с засечками и подписью
  function dimH(x1, x2, y, text) {
    return '<path class="drawing__line" d="M' + x1 + ' ' + (y - 6) + 'v12M' + x2 + ' ' + (y - 6) + 'v12M' + x1 + ' ' + y + 'H' + x2 + '"/>' +
      '<text class="drawing__text" x="' + ((x1 + x2) / 2) + '" y="' + (y + 20) + '" text-anchor="middle">' + text + '</text>';
  }
  function dimV(x, y1, y2, text) {
    var my = (y1 + y2) / 2;
    return '<path class="drawing__line" d="M' + (x - 6) + ' ' + y1 + 'h12M' + (x - 6) + ' ' + y2 + 'h12M' + x + ' ' + y1 + 'V' + y2 + '"/>' +
      '<text class="drawing__text" x="' + (x - 12) + '" y="' + my + '" text-anchor="middle" transform="rotate(-90 ' + (x - 12) + ' ' + my + ')">' + text + '</text>';
  }

  var svg =
    '<svg class="drawing__svg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' +
      Shop.escape(svgBox.dataset.label + ': ' + W + ' × ' + D + ' × ' + H + ' ' + cm) + '">' +
    '<text class="drawing__caption" x="' + fx + '" y="28">' + Shop.escape(svgBox.dataset.front) + '</text>' +
    '<text class="drawing__caption" x="' + sx + '" y="28">' + Shop.escape(svgBox.dataset.side) + '</text>' +
    silhouette(fx, fw, false) + silhouette(sx, sw, true) +
    '<line class="drawing__line" x1="20" y1="' + BASE + '" x2="' + (VW - 20) + '" y2="' + BASE + '" stroke-dasharray="4 4"/>' +
    dimH(fx, fx + fw, BASE + 22, W + ' ' + cm) +
    dimH(sx, sx + sw, BASE + 22, D + ' ' + cm) +
    dimV(fx - 22, BASE - h, BASE, H + ' ' + cm) +
    '</svg>';
  svgBox.innerHTML = svg;

  // Таблица размеров
  var table = document.querySelector('[data-dim-table]');
  if (table) {
    var vals = [W, D, H, Math.min(D, H) + PACK];
    table.querySelectorAll('[data-dim-value]').forEach(function (el, i) { el.textContent = vals[i] + ' ' + cm; });
  }

  // ---- Пройдёт ли в дверь ----
  var fit = document.querySelector('[data-fit]');
  if (!fit) return;
  var input = fit.querySelector('input');
  var result = fit.querySelector('[data-fit-result]');

  fit.addEventListener('submit', function (e) {
    e.preventDefault();
    var door = parseFloat(String(input.value).replace(',', '.'));
    result.className = 'fit__result';
    if (!door || door < 30 || door > 300) {
      result.textContent = Shop.t('fit.enter');
      result.classList.add('is-tight');
      input.focus();
      return;
    }
    var gap = Math.round(door - (Math.min(D, H) + PACK));
    if (gap >= 6) { result.textContent = Shop.t('fit.ok', { gap: gap }); result.classList.add('is-ok'); }
    else if (gap >= 0) { result.textContent = Shop.t('fit.tight', { gap: gap }); result.classList.add('is-tight'); }
    else { result.textContent = Shop.t('fit.no', { gap: -gap }); result.classList.add('is-no'); }
  });
})();
