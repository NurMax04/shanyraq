/* Панель каталога: сортировка и шторка фильтров на мобильных */
(function () {
  'use strict';

  var grid = document.querySelector('[data-catalog-grid]');
  var sort = document.querySelector('[data-sort]');
  var filters = document.querySelector('[data-filters-panel]');
  var overlay = document.querySelector('[data-filters-overlay]');
  var openBtn = document.querySelector('[data-filters-open]');
  if (!grid) return;

  // Исходный порядок = «по популярности»
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.product-card'));
  cards.forEach(function (c, i) { c.dataset.order = i; });

  var sorters = {
    popular: function (a, b) { return a.dataset.order - b.dataset.order; },
    'price-asc': function (a, b) { return a.dataset.price - b.dataset.price; },
    'price-desc': function (a, b) { return b.dataset.price - a.dataset.price; },
    new: function (a, b) { return (b.dataset.new - a.dataset.new) || (a.dataset.order - b.dataset.order); },
    'width-asc': function (a, b) { return a.dataset.width - b.dataset.width; }
  };

  function applySort() {
    var fn = sorters[sort.value] || sorters.popular;
    cards.slice().sort(fn).forEach(function (c) { grid.appendChild(c); });
    document.dispatchEvent(new CustomEvent('catalog:sorted'));
  }

  if (sort) {
    var initial = new URLSearchParams(location.search).get('sort');
    if (initial && sorters[initial]) sort.value = initial;
    sort.addEventListener('change', applySort);
    if (sort.value !== 'popular') applySort();
  }

  // Шторка фильтров
  function setOpen(open) {
    if (!filters) return;
    filters.classList.toggle('is-open', open);
    overlay && overlay.classList.toggle('is-visible', open);
    document.body.classList.toggle('is-locked', open);
    openBtn && openBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      var first = filters.querySelector('button, summary');
      first && first.focus();
    } else if (openBtn) {
      openBtn.focus();
    }
  }
  openBtn && openBtn.addEventListener('click', function () { setOpen(true); });
  overlay && overlay.addEventListener('click', function () { setOpen(false); });
  document.querySelectorAll('[data-filters-close]').forEach(function (b) {
    b.addEventListener('click', function () { setOpen(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && filters && filters.classList.contains('is-open')) setOpen(false);
  });
  window.matchMedia('(min-width: 1001px)').addEventListener('change', function (m) {
    if (m.matches && filters.classList.contains('is-open')) setOpen(false);
  });
})();
