/* Подписка на рассылку (демо: без отправки). В WP — форма плагина рассылки или admin-ajax. */
(function () {
  'use strict';

  var Shop = window.Shop;
  var form = document.querySelector('[data-newsletter]');
  if (!form) return;

  var input = form.querySelector('input[type="email"]');
  var done = form.parentElement.querySelector('[data-newsletter-done]');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    input.classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    if (!ok) {
      Shop.toast(Shop.t('newsletter.invalid'), { type: 'error' });
      input.focus();
      return;
    }
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });

  input.addEventListener('input', function () {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
  });
})();
