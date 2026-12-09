/*
  Итоги заказа и промокод. Разметка строк — в HTML (переведена), JS заполняет суммы.
  Shop.checkout — общее состояние оформления: шаг, способ доставки, город, подъём.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var box = document.querySelector('[data-summary]');
  if (!box) return;

  Shop.checkout = Shop.checkout || { step: 'cart', method: 'courier', city: 'almaty', lift: 0 };

  function row(name) { return box.querySelector('[data-sum="' + name + '"]'); }
  function set(name, value, show) {
    var r = row(name);
    if (!r) return;
    r.hidden = show === false;
    r.querySelector('dd').textContent = value;
  }

  var promoForm = box.querySelector('[data-promo-form]');
  var promoInput = promoForm && promoForm.querySelector('input');
  var promoApplied = box.querySelector('[data-promo-applied]');
  var promoDetails = box.querySelector('[data-promo]');
  var itemsBox = box.querySelector('[data-summary-items]');

  function render() {
    var st = Shop.checkout;
    var t = Shop.cart.totals({ method: st.method, city: st.city, lift: st.step === 'checkout' && st.method === 'courier' ? st.lift : 0 });
    var inCheckout = st.step === 'checkout';

    set('goods', Shop.money(t.goods));
    row('goods').querySelector('[data-sum-count]').textContent = t.count;
    set('save', '−' + Shop.money(t.saved), t.saved > 0);
    set('assembly', Shop.money(t.assembly), t.assembly > 0);
    var promo = Shop.cart.promo();
    set('discount', '−' + Shop.money(t.discount), t.discount > 0);
    if (promo) row('discount').querySelector('[data-sum-code]').textContent = promo.code;

    var del = row('delivery');
    if (!inCheckout && st.city !== 'other') {
      set('delivery', t.delivery === 0 ? Shop.t('cart.free') : Shop.t('cart.calcLater'));
    } else {
      set('delivery', t.delivery === 0 ? Shop.t('cart.free') : Shop.money(t.delivery));
    }
    del.classList.toggle('summary__row--free', t.delivery === 0);
    set('lift', Shop.money(t.lift), inCheckout && t.lift > 0);

    // В корзине доставку не прибавляем к итогу, если она «на следующем шаге»
    var total = inCheckout ? t.total : t.total - t.delivery;
    if (!inCheckout && t.delivery === 0) total = t.total;
    box.querySelector('[data-sum-total]').textContent = Shop.money(total);

    // Шкала бесплатной доставки
    var free = box.querySelector('[data-free]');
    if (free) {
      var base = t.goods - t.discount;
      var left = Shop.cart.FREE_FROM - base;
      free.hidden = st.method === 'pickup' || st.city === 'other';
      free.querySelector('[data-free-text]').textContent = left > 0 ? Shop.t('cart.freeLeft', { price: Shop.money(left) }) : Shop.t('cart.freeReached');
      free.querySelector('.summary__bar-fill').style.width = Math.min(100, (base / Shop.cart.FREE_FROM) * 100) + '%';
    }

    // Промокод
    if (promoApplied) {
      promoApplied.hidden = !promo;
      if (promo) promoApplied.querySelector('[data-promo-code]').textContent = promo.code + ' −' + promo.percent + '%';
      if (promoForm) promoForm.hidden = !!promo;
    }

    // Состав (в оформлении)
    if (itemsBox) {
      itemsBox.hidden = !inCheckout;
      if (inCheckout) {
        itemsBox.innerHTML = Shop.cart.items().map(function (i) {
          var p = Shop.cart.product(i.id);
          return '<li class="summary__item"><img src="' + Shop.img(p.img, 96) + '" width="48" height="48" alt="">' +
            '<span>' + Shop.escape(Shop.pick(p.name)) + ' <span class="summary__item-qty">× ' + i.qty + '</span></span>' +
            '<span class="price">' + Shop.money(p.price * i.qty) + '</span></li>';
        }).join('');
      }
    }

    box.querySelectorAll('[data-summary-step]').forEach(function (el) {
      el.hidden = el.getAttribute('data-summary-step') !== st.step;
    });
  }

  if (promoForm) {
    promoForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var code = promoInput.value.trim();
      if (!code) { Shop.toast(Shop.t('promo.empty'), { type: 'error' }); promoInput.focus(); return; }
      if (Shop.cart.applyPromo(code)) {
        var p = Shop.cart.promo();
        Shop.toast(Shop.t('promo.applied', { code: p.code, percent: p.percent }));
        promoInput.value = '';
      } else {
        Shop.toast(Shop.t('promo.invalid'), { type: 'error' });
        promoInput.select();
      }
    });
  }
  var removeBtn = box.querySelector('[data-promo-remove]');
  removeBtn && removeBtn.addEventListener('click', function () {
    Shop.cart.removePromo();
    Shop.toast(Shop.t('promo.removed'));
    if (promoDetails) promoDetails.open = true;
  });

  document.addEventListener('cart:change', render);
  document.addEventListener('checkout:change', render);
  Shop.renderSummary = render;
  render();
})();
