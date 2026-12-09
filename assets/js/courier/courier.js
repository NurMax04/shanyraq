/*
  Кабинет курьера (демо на localStorage). На сайте:
  - доступ только роли courier, выводить только назначенные ему заказы;
  - смена статуса — запрос на сервер с проверкой роли и nonce;
  - код подтверждения создаёт и проверяет сервер, в браузер курьера он не передаётся.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var list = document.querySelector('[data-courier-list]');
  if (!list) return;

  var tabs = document.querySelectorAll('[data-view]');
  var view = 'active';

  function ofView(name) {
    return Shop.account.orders().filter(function (o) {
      if (o.method !== 'courier' || o.status === 'cancelled') return false;
      return name === 'done' ? o.status === 'delivered' : o.status !== 'delivered';
    }).sort(function (a, b) {
      return String(a.eta || '').localeCompare(String(b.eta || '')) || String(a.time || '').localeCompare(String(b.time || ''));
    });
  }

  function stopHtml(o) {
    var e = Shop.escape;
    var items = o.items.map(function (i) {
      var p = Shop.cart.product(i.id);
      if (!p) return '';
      return '<li>' + e(Shop.pick(p.name)) + ' × ' + i.qty +
        (i.assembly ? ' <span class="stop__assembly">(' + Shop.t('courier.assembly') + ')</span>' : '') + '</li>';
    }).join('');

    var floor = o.floor ? Shop.t(o.elevator ? 'courier.lift' : 'courier.nolift', { n: e(o.floor) }) : '';
    var details = [o.customer ? e(o.customer) : '', floor, o.comment ? e(o.comment) : ''].filter(Boolean).join('<br>');

    var money = o.payment === 'cash'
      ? '<p class="stop__money stop__money--collect">' + Shop.t('courier.collect', { sum: Shop.money(o.totals.total) }) + '</p>'
      : '<p class="stop__money">' + Shop.t('courier.paid') + '</p>';

    var action = '';
    if (o.status === 'shipping') {
      action = '<form class="stop__confirm" data-confirm novalidate>' +
        '<label class="field"><span class="field__label">' + Shop.t('courier.askcode') + '</span>' +
        '<input class="field__input" name="code" inputmode="numeric" maxlength="4" autocomplete="off">' +
        '<span class="field__error" role="alert"></span></label>' +
        '<button class="button button--primary button--lg button--block" type="submit">' + Shop.t('courier.finish') + '</button></form>';
    } else if (o.status !== 'delivered') {
      action = '<button class="button button--dark button--lg button--block" type="button" data-start>' + Shop.t('courier.start') + '</button>';
    }

    return '<article class="stop" data-order="' + e(o.number) + '">' +
      '<div class="stop__head"><div><p class="stop__time">' + e(o.time || '') + '</p>' +
        '<p class="stop__number">' + e(o.number) + (o.eta ? ', ' + Shop.account.date(o.eta) : '') + '</p></div>' +
        '<span class="status status--' + o.status + '">' + Shop.t('status.' + o.status) + '</span></div>' +
      '<p class="stop__address">' + e(o.address) + '</p>' +
      '<p class="stop__details">' + details + '</p>' +
      '<div class="stop__links">' +
        '<a class="button button--outline button--sm" href="tel:+' + Shop.phone.digits(o.phone) + '">' + Shop.t('courier.call') + '</a>' +
        '<a class="button button--outline button--sm" href="https://2gis.kz/search/' + encodeURIComponent(o.address) + '" target="_blank" rel="noopener">' + Shop.t('courier.map') + '</a>' +
      '</div>' +
      '<ul class="stop__items" role="list">' + items + '</ul>' +
      money + action +
    '</article>';
  }

  function render() {
    tabs.forEach(function (t) {
      var name = t.dataset.view;
      t.textContent = Shop.t('courier.' + name) + ' (' + ofView(name).length + ')';
      t.setAttribute('aria-pressed', String(name === view));
    });
    var orders = ofView(view);
    list.innerHTML = orders.length ? orders.map(stopHtml).join('') : '<p class="courier__empty">' + Shop.t('courier.empty') + '</p>';
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { view = t.dataset.view; render(); });
  });

  list.addEventListener('click', function (e) {
    if (!e.target.closest('[data-start]')) return;
    var number = e.target.closest('.stop').dataset.order;
    Shop.account.setStatus(number, 'shipping');
    render();
    Shop.toast(Shop.t('courier.started', { n: number }));
  });

  list.addEventListener('submit', function (e) {
    e.preventDefault();
    var form = e.target;
    var number = form.closest('.stop').dataset.order;
    var order = Shop.account.find(number);
    var input = form.elements.code;
    if (input.value.trim() !== Shop.account.code(order)) {
      var field = input.closest('.field');
      field.classList.add('is-invalid');
      field.querySelector('.field__error').textContent = Shop.t('courier.badcode');
      input.setAttribute('aria-invalid', 'true');
      input.select();
      return;
    }
    Shop.account.setStatus(number, 'delivered');
    render();
    Shop.toast(Shop.t('courier.delivered', { n: number }));
  });

  document.querySelector('[data-courier-reset]').addEventListener('click', function () {
    Shop.account.resetStatuses();
    view = 'active';
    render();
    Shop.toast(Shop.t('courier.reset'));
  });

  window.addEventListener('storage', render);
  render();
})();
