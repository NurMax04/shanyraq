/*
  Фильтры каталога по data-* атрибутам карточек + постраничный вывод.
  В WordPress заменяются фильтрами WooCommerce (?filter_color=…, ?min_price=…) или AJAX.
  Форма [data-filters]: name = category | room | material | color, price-min, price-max, width, new, sale.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var form = document.querySelector('[data-filters]');
  var grid = document.querySelector('[data-catalog-grid]');
  if (!form || !grid) return;

  var PER_PAGE = 9;
  var LIST_KEYS = ['category', 'room', 'material', 'color'];

  var countEl = document.querySelector('[data-catalog-count]');
  var activeEl = document.querySelector('[data-active-filters]');
  var emptyEl = document.querySelector('[data-catalog-empty]');
  var pager = document.querySelector('[data-pagination]');
  var applyBtnCount = document.querySelector('[data-filters-apply-count]');
  var badge = document.querySelector('[data-filters-badge]');
  var chips = document.querySelectorAll('[data-chip]');
  var widthInput = form.querySelector('[name="width"]');
  var widthOut = form.querySelector('[data-width-value]');
  var WIDTH_MAX = widthInput ? Number(widthInput.max) : 0;

  var params = new URLSearchParams(location.search);
  var query = (params.get('q') || '').trim();
  var page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  // Начальное состояние из адреса: ?category=sofas,beds&sale=1&q=…
  LIST_KEYS.forEach(function (key) {
    (params.get(key) || '').split(',').filter(Boolean).forEach(function (v) {
      var input = form.querySelector('[name="' + key + '"][value="' + CSS.escape(v) + '"]');
      if (input) input.checked = true;
    });
  });
  ['new', 'sale'].forEach(function (key) {
    if (params.get(key) === '1' && form.elements[key]) form.elements[key].checked = true;
  });
  ['price-min', 'price-max', 'width'].forEach(function (key) {
    if (params.get(key) && form.elements[key]) form.elements[key].value = params.get(key);
  });
  document.querySelectorAll('input[type="search"][name="q"]').forEach(function (i) { i.value = query; });

  function state() {
    var s = {};
    LIST_KEYS.forEach(function (key) {
      s[key] = Array.prototype.map.call(form.querySelectorAll('[name="' + key + '"]:checked'), function (i) { return i.value; });
    });
    s.min = Number(form.elements['price-min'].value) || 0;
    s.max = Number(form.elements['price-max'].value) || 0;
    s.width = widthInput ? Number(widthInput.value) : 0;
    s.isNew = form.elements.new.checked;
    s.sale = form.elements.sale.checked;
    return s;
  }

  function matches(card, s) {
    var d = card.dataset;
    if (s.category.length && s.category.indexOf(d.category) === -1) return false;
    if (s.room.length && s.room.indexOf(d.room) === -1) return false;
    if (s.material.length && s.material.indexOf(d.material) === -1) return false;
    if (s.color.length && !d.colors.split(' ').some(function (c) { return s.color.indexOf(c) !== -1; })) return false;
    var price = Number(d.price);
    if (s.min && price < s.min) return false;
    if (s.max && price > s.max) return false;
    if (s.width && s.width < WIDTH_MAX && Number(d.width) > s.width) return false;
    if (s.isNew && d.new !== '1') return false;
    if (s.sale && d.sale !== '1') return false;
    if (query) {
      var text = (card.querySelector('.product-card__title').textContent + ' ' + d.category + ' ' + d.material).toLowerCase();
      if (text.indexOf(query.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function labelOf(input) {
    var label = input.closest('label');
    var text = label && label.querySelector('[data-label]');
    return text ? text.textContent.trim() : (input.title || input.value);
  }

  function renderActive(s) {
    var items = [];
    LIST_KEYS.forEach(function (key) {
      form.querySelectorAll('[name="' + key + '"]:checked').forEach(function (input) {
        items.push({ name: labelOf(input), clear: function () { input.checked = false; } });
      });
    });
    if (s.min || s.max) {
      items.push({
        name: Shop.t('filter.price', { from: s.min ? Shop.money(s.min).replace(/\s₸$/, '') : '0', to: s.max ? Shop.money(s.max).replace(/\s₸$/, '') : '∞' }),
        clear: function () { form.elements['price-min'].value = ''; form.elements['price-max'].value = ''; }
      });
    }
    if (s.width && s.width < WIDTH_MAX) {
      items.push({ name: Shop.t('filter.width', { n: s.width }), clear: function () { widthInput.value = WIDTH_MAX; } });
    }
    if (s.isNew) items.push({ name: labelOf(form.elements.new), clear: function () { form.elements.new.checked = false; } });
    if (s.sale) items.push({ name: labelOf(form.elements.sale), clear: function () { form.elements.sale.checked = false; } });
    if (query) items.push({ name: Shop.t('filter.search', { q: query }), clear: function () { query = ''; } });

    activeEl.innerHTML = '';
    items.forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'active-filters__item';
      b.setAttribute('aria-label', Shop.t('filter.remove', { name: item.name }));
      b.innerHTML = '<span></span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
      b.firstChild.textContent = item.name;
      b.addEventListener('click', function () { item.clear(); page = 1; update(); });
      activeEl.appendChild(b);
    });
    if (items.length > 1) {
      var reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'active-filters__reset';
      reset.textContent = form.querySelector('[data-filters-reset]').textContent.trim();
      reset.addEventListener('click', resetAll);
      activeEl.appendChild(reset);
    }
    if (badge) {
      badge.textContent = items.length;
      badge.hidden = !items.length;
    }
  }

  function renderPager(total) {
    var pages = Math.ceil(total / PER_PAGE);
    pager.hidden = pages < 2;
    if (pages < 2) { pager.innerHTML = ''; return; }
    var arrow = function (dir) {
      return '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="' +
        (dir < 0 ? 'M11 4L6 9l5 5' : 'M7 4l5 5-5 5') + '"/></svg>';
    };
    var html = '<ul class="pagination__list">';
    html += '<li><a class="pagination__link" href="?page=' + (page - 1) + '" data-page="' + (page - 1) + '" aria-label="' + pager.dataset.prev + '"' +
      (page === 1 ? ' aria-disabled="true" tabindex="-1"' : '') + '>' + arrow(-1) + '</a></li>';
    for (var i = 1; i <= pages; i++) {
      html += '<li><a class="pagination__link" href="?page=' + i + '" data-page="' + i + '" aria-label="' + Shop.t('page.label', { n: i }) + '"' +
        (i === page ? ' aria-current="page"' : '') + '>' + i + '</a></li>';
    }
    html += '<li><a class="pagination__link" href="?page=' + (page + 1) + '" data-page="' + (page + 1) + '" aria-label="' + pager.dataset.next + '"' +
      (page === pages ? ' aria-disabled="true" tabindex="-1"' : '') + '>' + arrow(1) + '</a></li></ul>';
    pager.innerHTML = html;
  }

  function syncUrl(s) {
    var p = new URLSearchParams();
    LIST_KEYS.forEach(function (key) { if (s[key].length) p.set(key, s[key].join(',')); });
    if (s.min) p.set('price-min', s.min);
    if (s.max) p.set('price-max', s.max);
    if (s.width && s.width < WIDTH_MAX) p.set('width', s.width);
    if (s.isNew) p.set('new', '1');
    if (s.sale) p.set('sale', '1');
    if (query) p.set('q', query);
    if (page > 1) p.set('page', page);
    var qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  }

  function update() {
    var s = state();
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.product-card'));
    var visible = cards.filter(function (c) { return matches(c, s); });
    var pages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
    if (page > pages) page = pages;

    cards.forEach(function (c) { c.classList.add('is-hidden'); });
    visible.slice((page - 1) * PER_PAGE, page * PER_PAGE).forEach(function (c) {
      c.classList.remove('is-hidden');
      c.classList.add('is-visible');
    });

    var label = Shop.t('catalog.found', { n: visible.length });
    countEl.textContent = label;
    if (applyBtnCount) applyBtnCount.textContent = label;
    emptyEl.hidden = visible.length > 0;
    grid.hidden = visible.length === 0;

    if (widthOut && widthInput) {
      var w = Number(widthInput.value);
      widthOut.textContent = w >= WIDTH_MAX ? widthOut.dataset.any : Shop.t('filter.width', { n: w });
    }

    chips.forEach(function (chip) {
      var v = chip.getAttribute('data-chip');
      chip.setAttribute('aria-pressed', String(v === '' ? !s.category.length : (s.category.length === 1 && s.category[0] === v)));
    });

    renderActive(s);
    renderPager(visible.length);
    syncUrl(s);
  }

  function resetAll() {
    form.reset();
    if (widthInput) widthInput.value = WIDTH_MAX;
    query = '';
    document.querySelectorAll('input[type="search"][name="q"]').forEach(function (i) { i.value = ''; });
    page = 1;
    update();
  }

  form.addEventListener('change', function () { page = 1; update(); });
  form.addEventListener('input', function (e) {
    if (e.target === widthInput) { page = 1; update(); }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.querySelector('[data-filters-reset]').addEventListener('click', resetAll);

  // Быстрые чипы категорий над каталогом: выбирают одну категорию
  chips.forEach(function (chip) {
    chip.addEventListener('click', function (e) {
      e.preventDefault();
      var v = chip.getAttribute('data-chip');
      form.querySelectorAll('[name="category"]').forEach(function (i) { i.checked = i.value === v; });
      page = 1;
      update();
    });
  });

  pager.addEventListener('click', function (e) {
    var link = e.target.closest('[data-page]');
    if (!link) return;
    e.preventDefault();
    page = Number(link.dataset.page);
    update();
    document.querySelector('[data-catalog-top]').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Сортировка (toolbar.js) меняет порядок карточек — пересчитываем страницы
  document.addEventListener('catalog:sorted', update);

  Shop.catalog = { update: update, reset: resetAll };
  update();
})();
