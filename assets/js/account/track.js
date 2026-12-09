/*
  Отслеживание заказа по номеру и телефону (работает и без входа).
  В WooCommerce — шорткод [woocommerce_order_tracking]; проверка телефона вместо e-mail — свой обработчик.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var form = document.querySelector('[data-track-form]');
  var out = document.querySelector('[data-track-result]');
  if (!form || !out) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var number = form.elements.number;
    var phone = form.elements.phone;
    var ok = true;

    [[number, number.value.trim().length >= 4, Shop.t('form.required')], [phone, Shop.phone.isValid(phone.value), Shop.t('form.phone')]].forEach(function (c) {
      var wrap = c[0].closest('.field');
      wrap.classList.toggle('is-invalid', !c[1]);
      c[0].setAttribute('aria-invalid', String(!c[1]));
      wrap.querySelector('.field__error').textContent = c[1] ? '' : c[2];
      if (!c[1] && ok) { c[0].focus(); ok = false; }
    });
    if (!ok) return;

    var order = Shop.account.find(number.value, phone.value);
    if (!order) {
      out.innerHTML = '<p class="track-result__error" role="alert">' + Shop.t('track.notFound') + '</p>';
      return;
    }

    out.innerHTML =
      '<div class="track-result__card">' +
        '<div class="track-result__head"><div><p class="track-result__number">' + order.number + '</p>' +
        '<p class="track-result__meta">' + Shop.t('order.from', { date: Shop.account.date(order.history.accepted) }) +
        (order.eta && order.status !== 'delivered' && order.status !== 'cancelled' ? ' — ' + Shop.t('order.eta') + ': ' + Shop.account.date(order.eta) : '') + '</p></div>' +
        '<span class="status status--' + order.status + '">' + Shop.t('status.' + order.status) + '</span></div>' +
        Shop.timeline.html(order) +
        (order.track ? '<p class="track-result__meta">' + Shop.t('order.track') + ': <strong>' + order.track + '</strong></p>' : '') +
      '</div>';
    Shop.timeline.play(out);
    out.querySelector('.track-result__card').setAttribute('tabindex', '-1');
    out.querySelector('.track-result__card').focus({ preventScroll: true });
  });
})();
