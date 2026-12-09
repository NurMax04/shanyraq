/* Список товаров в корзине (демо). В WooCommerce — woocommerce/cart/cart.php. */
(function () {
  'use strict';

  var Shop = window.Shop;
  var list = document.querySelector('[data-cart-list]');
  if (!list) return;

  var filled = document.querySelectorAll('[data-cart-filled]');
  var empty = document.querySelector('[data-cart-empty]');
  var countEl = document.querySelector('[data-cart-heading-count]');

  function itemHtml(item) {
    var p = Shop.cart.product(item.id);
    var col = Shop.colors[item.color];
    var href = p.id === 'dala' ? 'product.html' : 'product.html?id=' + p.id;
    var name = Shop.escape(Shop.pick(p.name));
    var line = p.price * item.qty;

    var assembly = p.assembly > 0
      ? '<label class="checkbox cart-item__assembly"><input class="checkbox__input" type="checkbox" data-assembly' + (item.assembly ? ' checked' : '') + '>' +
        '<span>' + Shop.t('cart.assemblyPrice', { price: Shop.money(p.assembly * item.qty) }) + '</span></label>'
      : '';

    return '<li class="cart-item" data-key="' + item.key + '">' +
      '<a class="cart-item__media" href="' + href + '" tabindex="-1" aria-hidden="true"><img class="cart-item__img" src="' + Shop.img(p.img, 240) + '" width="120" height="120" alt="" loading="lazy"></a>' +
      '<div><a class="cart-item__name" href="' + href + '">' + name + '</a>' +
        '<div class="cart-item__meta">' +
          '<span class="cart-item__color"><span class="cart-item__dot" style="--swatch: ' + col.hex + '"></span>' + Shop.t('cart.color') + ': ' + Shop.escape(Shop.pick(col.name)) + '</span>' +
          '<span>' + p.dims.w + ' × ' + p.dims.d + ' × ' + p.dims.h + ' ' + Shop.t('unit.cm') + '</span>' +
        '</div></div>' +
      '<div class="cart-item__prices">' +
        '<div class="cart-item__total price">' + Shop.money(line) + '</div>' +
        (p.oldPrice ? '<s class="cart-item__old price">' + Shop.money(p.oldPrice * item.qty) + '</s>' : '') +
        (item.qty > 1 ? '<div class="cart-item__unit price">' + item.qty + ' × ' + Shop.money(p.price) + '</div>' : '') +
      '</div>' +
      '<div class="cart-item__controls">' +
        '<div class="qty">' +
          '<button class="qty__button" type="button" data-dec aria-label="' + Shop.t('cart.decrease') + ': ' + name + '"' + (item.qty <= 1 ? ' disabled' : '') + '>−</button>' +
          '<input class="qty__value" type="number" min="1" max="20" value="' + item.qty + '" inputmode="numeric" data-qty aria-label="' + name + '">' +
          '<button class="qty__button" type="button" data-inc aria-label="' + Shop.t('cart.increase') + ': ' + name + '"' + (item.qty >= 20 ? ' disabled' : '') + '>+</button>' +
        '</div>' + assembly +
        '<button class="cart-item__remove" type="button" data-remove><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/></svg>' + Shop.t('cart.remove') + '</button>' +
      '</div>' +
    '</li>';
  }

  function render() {
    var items = Shop.cart.items();
    var hasItems = items.length > 0;
    filled.forEach(function (el) { el.hidden = !hasItems; });
    if (empty) empty.hidden = hasItems;
    if (countEl) countEl.textContent = hasItems ? Shop.t('cart.count', { n: Shop.cart.count() }) : '';

    // Сохраняем фокус на поле количества при перерисовке
    var active = document.activeElement;
    var focusKey = active && active.closest && active.closest('.cart-item') ? active.closest('.cart-item').dataset.key : null;
    var focusSel = active && active.matches && (active.matches('[data-qty]') ? '[data-qty]' : active.matches('[data-inc]') ? '[data-inc]' : active.matches('[data-dec]') ? '[data-dec]' : active.matches('[data-assembly]') ? '[data-assembly]' : null);

    list.innerHTML = items.map(itemHtml).join('');

    if (focusKey && focusSel) {
      var el = list.querySelector('[data-key="' + focusKey + '"] ' + focusSel);
      if (el && !el.disabled) el.focus();
    }
  }

  list.addEventListener('click', function (e) {
    var row = e.target.closest('.cart-item');
    if (!row) return;
    var key = row.dataset.key;
    var item = Shop.cart.items().find(function (i) { return i.key === key; });
    if (!item) return;

    if (e.target.closest('[data-inc]')) Shop.cart.update(key, { qty: item.qty + 1 });
    if (e.target.closest('[data-dec]')) Shop.cart.update(key, { qty: item.qty - 1 });
    if (e.target.closest('[data-remove]')) {
      var index = Shop.cart.items().findIndex(function (i) { return i.key === key; });
      row.classList.add('is-removing');
      setTimeout(function () {
        Shop.cart.remove(key);
        Shop.toast(Shop.t('cart.removed'), {
          duration: 6000,
          action: { text: Shop.t('cart.undo'), onClick: function () { Shop.cart.restore(item, index); } }
        });
      }, 220);
    }
  });

  list.addEventListener('change', function (e) {
    var row = e.target.closest('.cart-item');
    if (!row) return;
    if (e.target.matches('[data-assembly]')) Shop.cart.update(row.dataset.key, { assembly: e.target.checked });
    if (e.target.matches('[data-qty]')) Shop.cart.update(row.dataset.key, { qty: parseInt(e.target.value, 10) || 1 });
  });

  document.addEventListener('cart:change', render);
  render();
})();
