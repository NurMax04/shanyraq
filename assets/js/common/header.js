/* Шапка: мобильное меню, тень при прокрутке, счётчик корзины, кнопки «в корзину» на карточках */
(function () {
  'use strict';

  var Shop = window.Shop;
  var header = document.querySelector('[data-header]');
  var nav = document.querySelector('[data-nav]');
  var overlay = document.querySelector('[data-nav-overlay]');
  var openBtn = document.querySelector('[data-nav-open]');
  var closeBtn = document.querySelector('[data-nav-close]');

  // Мобильное меню
  function setNav(open) {
    if (!nav) return;
    nav.classList.toggle('is-open', open);
    overlay && overlay.classList.toggle('is-visible', open);
    document.body.classList.toggle('is-locked', open);
    openBtn && openBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      var first = nav.querySelector('a, button, input');
      first && first.focus();
    } else if (openBtn) {
      openBtn.focus();
    }
  }
  openBtn && openBtn.addEventListener('click', function () { setNav(true); });
  closeBtn && closeBtn.addEventListener('click', function () { setNav(false); });
  overlay && overlay.addEventListener('click', function () { setNav(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) setNav(false);
  });
  window.matchMedia('(min-width: 1025px)').addEventListener('change', function (m) {
    if (m.matches && nav && nav.classList.contains('is-open')) setNav(false);
  });

  // Граница шапки при прокрутке
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Счётчик корзины
  var counters = document.querySelectorAll('[data-cart-count]');
  var last = null;
  function renderCount() {
    var n = Shop.cart ? Shop.cart.count() : 0;
    counters.forEach(function (el) {
      el.textContent = n > 99 ? '99+' : n;
      el.classList.toggle('is-visible', n > 0);
      if (last !== null && n > last) {
        el.classList.remove('is-bump');
        void el.offsetWidth;
        el.classList.add('is-bump');
      }
    });
    last = n;
  }
  document.addEventListener('cart:change', renderCount);
  renderCount();

  // Кнопки «в корзину» на карточках товара (делегирование)
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-add-to-cart]');
    if (!btn || !Shop.cart) return;
    e.preventDefault();
    Shop.cart.add(btn.getAttribute('data-add-to-cart'));
    btn.classList.add('is-added');
    setTimeout(function () { btn.classList.remove('is-added'); }, 1400);
    Shop.toast(Shop.t('cart.added'), { link: { href: 'cart.html', text: Shop.t('cart.view') } });
  });
})();
