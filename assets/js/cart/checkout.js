/*
  Шаги корзины и оформление заказа (демо). В WooCommerce — woocommerce/checkout/form-checkout.php,
  поля — через фильтр woocommerce_checkout_fields, подъём на этаж — WC()->cart->add_fee().
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var page = document.querySelector('[data-cart-page]');
  var form = document.querySelector('[data-checkout-form]');
  if (!page || !form) return;

  Shop.checkout = Shop.checkout || { step: 'cart', method: 'courier', city: 'almaty', lift: 0 };
  var st = Shop.checkout;

  var panels = page.querySelectorAll('[data-step-panel]');
  var indicators = page.querySelectorAll('[data-step-indicator]');
  var ORDER = ['cart', 'checkout', 'done'];

  // ---- Шаги ----
  function show(step, push) {
    if (step === 'checkout' && !Shop.cart.items().length) step = 'cart';
    st.step = step;
    panels.forEach(function (p) { p.hidden = p.getAttribute('data-step-panel') !== step; });
    document.querySelectorAll('[data-cart-aside]').forEach(function (a) { a.hidden = step === 'done'; });
    var idx = ORDER.indexOf(step);
    indicators.forEach(function (li, i) {
      li.classList.toggle('is-current', i === idx);
      li.classList.toggle('is-done', i < idx);
      if (i === idx) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (push) history.pushState({ step: step }, '', step === 'checkout' ? '#checkout' : location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    var heading = page.querySelector('[data-step-panel="' + step + '"] [data-step-focus]');
    if (heading && push !== undefined) heading.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('checkout:change'));
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-go-checkout]')) { e.preventDefault(); show('checkout', true); }
    if (e.target.closest('[data-go-cart]')) { e.preventDefault(); show('cart', true); }
  });
  window.addEventListener('popstate', function () { show(location.hash === '#checkout' ? 'checkout' : 'cart'); });
  document.addEventListener('cart:change', function () {
    if (st.step === 'checkout' && !Shop.cart.items().length) show('cart');
  });

  // ---- Даты доставки: ближайшие 6 дней, начиная с завтра ----
  var dateSelect = form.elements.date;
  var locale = { kk: 'kk-KZ', ru: 'ru-RU', en: 'en-GB' }[Shop.lang];
  for (var d = 1; d <= 6; d++) {
    var day = new Date();
    day.setDate(day.getDate() + d);
    var opt = document.createElement('option');
    opt.value = day.toISOString().slice(0, 10);
    try { opt.textContent = day.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'long' }); }
    catch (err) { opt.textContent = opt.value; }
    dateSelect.appendChild(opt);
  }

  // ---- Предзаполнение из профиля (демо) ----
  var profile = Shop.account ? Shop.account.profile() : null;
  if (profile) {
    form.elements.name.value = profile.name || '';
    form.elements.phone.value = profile.phone || '';
    form.elements.email.value = profile.email || '';
    form.elements.city.value = profile.city || 'almaty';
    form.elements.address.value = profile.address || '';
    form.elements.floor.value = profile.floor || '';
    form.elements.elevator.checked = profile.elevator !== false;
  }

  // ---- Доставка и подъём ----
  var addressBox = form.querySelector('[data-address]');
  var pickupBox = form.querySelector('[data-pickup]');
  var liftOut = form.querySelector('[data-lift-price]');

  function liftCost() {
    var floor = parseInt(form.elements.floor.value, 10) || 0;
    if (!form.elements.lift.checked || floor <= 1) return 0;
    return form.elements.elevator.checked ? 3000 : (floor - 1) * 1500;
  }

  function syncDelivery() {
    st.method = form.elements.method.value;
    st.city = form.elements.city.value;
    st.lift = liftCost();
    var courier = st.method === 'courier';
    addressBox.hidden = !courier;
    pickupBox.hidden = courier;
    liftOut.textContent = st.lift ? Shop.money(st.lift) : Shop.t('cart.free');
    document.dispatchEvent(new CustomEvent('checkout:change'));
  }
  form.addEventListener('change', syncDelivery);
  form.elements.floor.addEventListener('input', syncDelivery);

  // ---- Проверка ----
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(field, msg) {
    var wrap = field.closest('.field') || field.closest('.checkout__consent');
    if (!wrap) return;
    wrap.classList.toggle('is-invalid', !!msg);
    field.setAttribute('aria-invalid', String(!!msg));
    var err = wrap.querySelector('.field__error');
    if (err) err.textContent = msg || '';
  }

  function validate() {
    var f = form.elements, bad = [];
    function check(field, msg) { setError(field, msg); if (msg) bad.push(field); }

    check(f.name, f.name.value.trim().length < 2 ? Shop.t('form.required') : '');
    check(f.phone, !Shop.phone.isValid(f.phone.value) ? Shop.t('form.phone') : '');
    check(f.email, f.email.value.trim() && !emailRe.test(f.email.value.trim()) ? Shop.t('form.email') : '');
    if (f.method.value === 'courier') check(f.address, f.address.value.trim().length < 3 ? Shop.t('form.required') : '');
    else setError(f.address, '');
    check(f.consent, !f.consent.checked ? Shop.t('form.consent') : '');
    return bad;
  }

  form.addEventListener('input', function (e) {
    var wrap = e.target.closest('.field.is-invalid, .checkout__consent.is-invalid');
    if (wrap) setError(e.target, '');
  });

  // ---- Отправка ----
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad.length) {
      Shop.toast(Shop.t('form.fix'), { type: 'error' });
      bad[0].focus();
      return;
    }

    var f = form.elements;
    var totals = Shop.cart.totals({ method: st.method, city: st.city, lift: st.method === 'courier' ? st.lift : 0 });
    var number = Shop.account.nextNumber();
    var cityName = f.city.options[f.city.selectedIndex].text;
    var order = {
      number: number,
      status: 'accepted',
      phone: f.phone.value,
      customer: f.name.value.trim(),
      floor: st.method === 'courier' ? f.floor.value : '',
      elevator: f.elevator.checked,
      time: st.method === 'courier' ? f.time.value : '',
      comment: f.comment.value.trim(),
      history: { accepted: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) },
      eta: f.date.value,
      items: Shop.cart.items().map(function (i) {
        var p = Shop.cart.product(i.id);
        return { id: i.id, color: i.color, qty: i.qty, price: p.price, assembly: i.assembly };
      }),
      method: st.method,
      payment: f.payment.value,
      address: st.method === 'courier' ? cityName + ', ' + f.address.value.trim() : '',
      totals: totals
    };

    var btn = document.querySelector('[data-submit-order]');
    btn && btn.classList.add('is-loading');
    setTimeout(function () {
      Shop.account.addOrder(order);
      st.step = 'done';
      Shop.cart.clear();
      btn && btn.classList.remove('is-loading');
      document.querySelectorAll('[data-order-number]').forEach(function (el) { el.textContent = number; });
      document.querySelectorAll('[data-order-link]').forEach(function (el) { el.href = 'account.html#order-' + number; });
      history.replaceState(null, '', location.pathname);
      show('done');
      Shop.toast(Shop.t('order.placed'));
    }, 700);
  });

  syncDelivery();
  show(location.hash === '#checkout' ? 'checkout' : 'cart');
})();
