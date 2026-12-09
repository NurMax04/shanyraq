/* Маска телефона: +7 7XX XXX XX XX. Поля с атрибутом data-phone. */
(function () {
  'use strict';

  var Shop = window.Shop;

  function digits(value) {
    var d = String(value).replace(/\D/g, '');
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d && d[0] !== '7') d = '7' + d;
    return d.slice(0, 11);
  }

  function format(value) {
    var d = digits(value);
    if (!d) return '';
    var out = '+7';
    if (d.length > 1) out += ' ' + d.slice(1, 4);
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += ' ' + d.slice(7, 9);
    if (d.length > 9) out += ' ' + d.slice(9, 11);
    return out;
  }

  Shop.phone = {
    format: format,
    digits: digits,
    isValid: function (value) { return digits(value).length === 11; }
  };

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('[data-phone]')) return;
    var atEnd = el.selectionStart === el.value.length;
    el.value = format(el.value);
    if (atEnd) el.setSelectionRange(el.value.length, el.value.length);
  });

  document.addEventListener('focusin', function (e) {
    var el = e.target;
    if (el.matches && el.matches('[data-phone]') && !el.value) el.value = '+7 ';
  });
  document.addEventListener('focusout', function (e) {
    var el = e.target;
    if (el.matches && el.matches('[data-phone]') && digits(el.value).length <= 1) el.value = '';
  });
})();
