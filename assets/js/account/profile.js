/* Личные данные (демо: localStorage). Подставляются в форму оформления заказа.
   В WooCommerce — myaccount/form-edit-account.php и form-edit-address.php. */
(function () {
  'use strict';

  var Shop = window.Shop;
  var form = document.querySelector('[data-profile-form]');
  if (!form) return;

  var saved = form.querySelector('[data-profile-saved]');
  var data = Shop.account.profile();
  ['name', 'phone', 'email', 'city', 'address', 'floor'].forEach(function (k) {
    if (form.elements[k]) form.elements[k].value = data[k] || '';
  });
  form.elements.elevator.checked = data.elevator !== false;

  function error(field, msg) {
    var wrap = field.closest('.field');
    wrap.classList.toggle('is-invalid', !!msg);
    field.setAttribute('aria-invalid', String(!!msg));
    wrap.querySelector('.field__error').textContent = msg || '';
    return !msg;
  }

  form.addEventListener('input', function () { saved.hidden = true; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var checks = [
      error(f.name, f.name.value.trim().length < 2 ? Shop.t('form.required') : ''),
      error(f.phone, Shop.phone.isValid(f.phone.value) ? '' : Shop.t('form.phone')),
      error(f.email, !f.email.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()) ? '' : Shop.t('form.email'))
    ];
    var firstBad = [f.name, f.phone, f.email][checks.indexOf(false)];
    if (firstBad) { firstBad.focus(); return; }

    Shop.account.saveProfile({
      name: f.name.value.trim(), phone: f.phone.value, email: f.email.value.trim(),
      city: f.city.value, address: f.address.value.trim(), floor: f.floor.value, elevator: f.elevator.checked
    });
    saved.hidden = false;
    Shop.toast(Shop.t('profile.saved'));
    var hello = document.querySelector('[data-hello-name]');
    if (hello) hello.textContent = f.name.value.trim().split(' ')[0];
  });
})();
