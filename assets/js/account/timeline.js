/*
  Шкала этапов заказа. Shop.timeline.html(order) → разметка, Shop.timeline.play(root) → анимация заполнения.
  В WP: свой шаблон-часть в view-order.php, даты этапов — из мета заказа (хук woocommerce_order_status_changed).
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var check = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3L9.5 3.8"/></svg>';
  var cross = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9"/></svg>';

  function step(cls, label, date, icon) {
    return '<li class="timeline__step ' + cls + '"' + (cls.indexOf('is-current') !== -1 ? ' aria-current="step"' : '') + '>' +
      '<span class="timeline__dot">' + (icon || '') + '</span>' +
      '<span class="timeline__label">' + label + '</span>' +
      '<span class="timeline__date">' + (date ? Shop.account.date(date) : '&nbsp;') + '</span></li>';
  }

  Shop.timeline = {
    html: function (order) {
      var h = order.history || {};
      if (order.status === 'cancelled') {
        return '<ol class="timeline timeline--cancelled" style="--steps: 2" data-progress="1">' +
          '<li class="timeline__track" aria-hidden="true"></li><li class="timeline__fill" aria-hidden="true"></li>' +
          step('is-done', Shop.t('status.accepted'), h.accepted, check) +
          step('is-cancelled', Shop.t('status.cancelled'), h.cancelled, cross) + '</ol>';
      }
      var steps = Shop.account.STEPS;
      var idx = steps.indexOf(order.status);
      var out = '<ol class="timeline" style="--steps: ' + steps.length + '" data-progress="' + (idx / (steps.length - 1)).toFixed(3) + '">' +
        '<li class="timeline__track" aria-hidden="true"></li><li class="timeline__fill" aria-hidden="true"></li>';
      steps.forEach(function (s, i) {
        var cls = i < idx || (i === idx && s === 'delivered') ? 'is-done' : i === idx ? 'is-done is-current' : '';
        var date = h[s];
        out += step(cls, Shop.t('status.' + s), date, i <= idx ? check : '');
      });
      return out + '</ol>';
    },

    play: function (root) {
      root.querySelectorAll('.timeline').forEach(function (tl) {
        tl.style.setProperty('--p', 0);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { tl.style.setProperty('--p', tl.getAttribute('data-progress')); });
        });
      });
    }
  };
})();
