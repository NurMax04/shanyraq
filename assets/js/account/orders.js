/*
  Список заказов (демо, рендер из account-store.js). В WooCommerce разметку отдаёт PHP
  (myaccount/orders.php, view-order.php), а здесь остаётся только раскрытие и анимация шкалы.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var list = document.querySelector('[data-orders]');
  if (!list) return;

  var chevron = '<svg class="order__chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 8l5 5 5-5"/></svg>';

  function itemsHtml(order) {
    return order.items.map(function (i) {
      var p = Shop.cart.product(i.id);
      if (!p) return '';
      var col = Shop.colors[i.color];
      var href = p.id === 'dala' ? 'product.html' : 'product.html?id=' + p.id;
      return '<li class="order__item"><img src="' + Shop.img(p.img, 128) + '" width="64" height="64" alt="" loading="lazy">' +
        '<div><a class="order__item-name" href="' + href + '">' + Shop.escape(Shop.pick(p.name)) + '</a>' +
        '<div class="order__item-meta">' + Shop.escape(Shop.pick(col.name)) + (i.assembly ? ', ' + Shop.t('order.withAssembly') : '') + ', ' + i.qty + ' × ' + Shop.money(i.price) + '</div></div>' +
        '<span class="price">' + Shop.money(i.price * i.qty) + '</span></li>';
    }).join('');
  }

  function sumRow(label, value, cls) {
    return '<div' + (cls ? ' class="' + cls + '"' : '') + '><dt>' + label + '</dt><dd class="price">' + value + '</dd></div>';
  }

  function orderHtml(order) {
    var t = order.totals;
    var thumbs = order.items.slice(0, 3).map(function (i) {
      var p = Shop.cart.product(i.id);
      return p ? '<img src="' + Shop.img(p.img, 88) + '" width="44" height="44" alt="" loading="lazy">' : '';
    }).join('');

    var info = '<dl class="order__info">' +
      '<dt>' + Shop.t('order.delivery') + '</dt><dd>' + Shop.t('method.' + order.method) + (order.address ? '<br>' + Shop.escape(order.address) : '') + '</dd>' +
      (order.eta && order.status !== 'delivered' && order.status !== 'cancelled' ? '<dt>' + Shop.t('order.eta') + '</dt><dd>' + Shop.account.date(order.eta) + '</dd>' : '') +
      '<dt>' + Shop.t('order.payment') + '</dt><dd>' + Shop.t('pay.' + order.payment) + '</dd>' +
      (Shop.account.assemblyOf(order) ? '<dt>' + Shop.t('order.assembly') + '</dt><dd>' + Shop.t('assembler.' + Shop.account.assemblyOf(order)) + '</dd>' : '') +
      (order.track ? '<dt>' + Shop.t('order.track') + '</dt><dd><span class="copy">' + order.track +
        ' <button class="copy__button" type="button" data-copy="' + order.track.replace(/\s/g, '') + '">⧉</button></span></dd>' : '') +
      '</dl>';

    var sums = '<dl class="order__sum">' +
      sumRow(Shop.t('order.goods'), Shop.money(t.goods)) +
      (t.assembly ? sumRow(Shop.t('order.assembly'), Shop.money(t.assembly)) : '') +
      (t.lift ? sumRow(Shop.t('order.lift'), Shop.money(t.lift)) : '') +
      (t.discount ? sumRow(Shop.t('order.discount'), '−' + Shop.money(t.discount)) : '') +
      sumRow(Shop.t('order.shipping'), t.delivery ? Shop.money(t.delivery) : Shop.t('cart.free')) +
      sumRow(Shop.t('order.total'), Shop.money(t.total), 'order__sum-total') + '</dl>';

    var bodyId = 'order-body-' + order.number;
    return '<article class="order" id="order-' + order.number + '" data-order="' + order.number + '">' +
      '<button class="order__head" type="button" aria-expanded="false" aria-controls="' + bodyId + '" aria-label="' + Shop.t('order.details', { n: order.number }) + '">' +
        '<span><span class="order__number">' + order.number + '</span><span class="order__date">' + Shop.t('order.from', { date: Shop.account.date(order.history.accepted) }) + '</span></span>' +
        '<span class="status status--' + order.status + '">' + Shop.t('status.' + order.status) + '</span>' +
        '<span class="order__thumbs" aria-hidden="true">' + thumbs + '</span>' +
        '<span class="order__total price">' + Shop.money(t.total) + '</span>' + chevron +
      '</button>' +
      '<div class="order__body" id="' + bodyId + '" hidden>' +
        Shop.timeline.html(order) +
        (order.status === 'shipping' && order.method === 'courier' ? '<p class="order__code">' + Shop.t('order.code') + ' <strong>' + Shop.account.code(order) + '</strong></p>' : '') +
        '<div><h3 class="order__section-title">' + Shop.t('order.items') + '</h3><ul class="order__items">' + itemsHtml(order) + '</ul></div>' +
        '<div class="order__grid">' + info + sums + '</div>' +
        '<div class="order__actions"><button class="button button--outline button--sm" type="button" data-repeat>' + Shop.t('order.again') + '</button></div>' +
      '</div>' +
    '</article>';
  }

  function toggle(article, open) {
    var head = article.querySelector('.order__head');
    var body = article.querySelector('.order__body');
    open = open === undefined ? body.hidden : open;
    body.hidden = !open;
    head.setAttribute('aria-expanded', String(open));
    article.classList.toggle('is-open', open);
    if (open) Shop.timeline.play(article);
  }

  function render() {
    var orders = Shop.account.orders();
    list.innerHTML = orders.length
      ? orders.map(orderHtml).join('')
      : '<div class="orders-empty"><p>' + Shop.t('order.empty') + '</p><a class="button button--primary" href="catalog.html">' + document.querySelector('[data-empty-cta]').textContent + '</a></div>';
    // Первый активный заказ раскрыт
    var first = list.querySelector('.order');
    if (first) toggle(first, true);
  }

  list.addEventListener('click', function (e) {
    var article = e.target.closest('.order');
    if (!article) return;
    if (e.target.closest('.order__head')) toggle(article);

    if (e.target.closest('[data-repeat]')) {
      var order = Shop.account.find(article.dataset.order);
      order.items.forEach(function (i) { Shop.cart.add(i.id, { color: i.color, qty: i.qty, assembly: i.assembly }); });
      Shop.toast(Shop.t('order.repeat'), { link: { href: 'cart.html', text: Shop.t('cart.view') } });
    }

    var copy = e.target.closest('[data-copy]');
    if (copy && navigator.clipboard) {
      navigator.clipboard.writeText(copy.dataset.copy).then(function () { Shop.toast(Shop.t('copy.done')); });
    }
  });

  document.addEventListener('account:open-order', function (e) {
    var article = document.getElementById('order-' + e.detail);
    if (!article) return;
    list.querySelectorAll('.order.is-open').forEach(function (a) { if (a !== article) toggle(a, false); });
    toggle(article, true);
    article.scrollIntoView({ behavior: 'smooth', block: 'center' });
    article.classList.add('is-highlight');
    setTimeout(function () { article.classList.remove('is-highlight'); }, 1700);
  });

  render();
})();
