/*
  Разделы кабинета по хешу: #orders, #track, #profile; #order-SHN-104821 — открыть заказ.
  В WooCommerce разделы — endpoints (/my-account/orders/ и т. д.), этот файл не нужен.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var tabs = document.querySelectorAll('[data-tab]');
  var panels = document.querySelectorAll('[data-panel]');
  if (!tabs.length) return;

  function activate(name, focus) {
    var found = false;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tab') === name;
      found = found || on;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (!found) return activate('orders', focus);
    panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
    document.dispatchEvent(new CustomEvent('account:tab', { detail: name }));
    if (focus) document.querySelector('[data-panel="' + name + '"]').focus({ preventScroll: true });
  }

  function fromHash() {
    var h = location.hash.slice(1);
    if (h.indexOf('order-') === 0) {
      activate('orders');
      document.dispatchEvent(new CustomEvent('account:open-order', { detail: h.slice(6) }));
      return;
    }
    activate(h || 'orders');
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      var name = t.getAttribute('data-tab');
      history.replaceState(null, '', '#' + name);
      activate(name, true);
    });
    // Стрелки ← → между вкладками
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      next.click();
    });
  });

  window.addEventListener('hashchange', fromHash);

  // Приветствие по имени из профиля
  var hello = document.querySelector('[data-hello-name]');
  if (hello && Shop.account) hello.textContent = (Shop.account.profile().name || '').split(' ')[0];

  var logout = document.querySelector('[data-logout]');
  logout && logout.addEventListener('click', function () { Shop.toast(Shop.t('logout')); });

  // Ссылки внутри страницы на разделы (из подвала и т. п.)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="account.html#"]');
    if (!a) return;
    e.preventDefault();
    location.hash = a.getAttribute('href').split('#')[1];
  });

  // Ждём orders.js, чтобы событие открытия заказа было кому принять
  window.addEventListener('DOMContentLoaded', fromHash);
})();
