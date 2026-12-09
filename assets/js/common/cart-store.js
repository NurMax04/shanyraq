/*
  Демо-корзина в localStorage. В WooCommerce заменяется самим WC
  (или Store API: /wp-json/wc/store/v1/cart). Событие 'cart:change' — на document.
  Позиция: { key, id, color, qty, assembly }.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var KEY = 'shanyraq-cart';
  var PROMO_KEY = 'shanyraq-promo';
  var PROMOS = { SHANYRAQ10: 10 };

  // Условия доставки (демо): бесплатно от 300 000 ₸, иначе 9 900 ₸
  var FREE_FROM = 300000;
  var DELIVERY = 9900;
  var OTHER_CITY = 24900;

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* приватный режим */ }
  }
  function emit() {
    document.dispatchEvent(new CustomEvent('cart:change', { detail: api }));
  }

  function product(id) {
    return (Shop.products || []).find(function (p) { return p.id === id; });
  }

  var api = {
    FREE_FROM: FREE_FROM,
    DELIVERY: DELIVERY,

    product: product,

    items: function () {
      return read(KEY, []).filter(function (i) { return product(i.id); });
    },

    add: function (id, opts) {
      opts = opts || {};
      var p = product(id);
      if (!p) return;
      var color = opts.color || p.colors[0];
      var key = id + ':' + color;
      var items = api.items();
      var found = items.find(function (i) { return i.key === key; });
      if (found) {
        found.qty = Math.min(found.qty + (opts.qty || 1), 20);
        if (opts.assembly !== undefined) found.assembly = !!opts.assembly;
      } else {
        items.push({ key: key, id: id, color: color, qty: opts.qty || 1, assembly: !!opts.assembly && p.assembly > 0 });
      }
      write(KEY, items);
      emit();
    },

    restore: function (item, index) {
      var items = api.items();
      items.splice(Math.min(index, items.length), 0, item);
      write(KEY, items);
      emit();
    },

    update: function (key, changes) {
      var items = api.items();
      var item = items.find(function (i) { return i.key === key; });
      if (!item) return;
      Object.keys(changes).forEach(function (k) { item[k] = changes[k]; });
      item.qty = Math.max(1, Math.min(20, item.qty));
      write(KEY, items);
      emit();
    },

    remove: function (key) {
      write(KEY, api.items().filter(function (i) { return i.key !== key; }));
      emit();
    },

    clear: function () {
      write(KEY, []);
      localStorage.removeItem(PROMO_KEY);
      emit();
    },

    count: function () {
      return api.items().reduce(function (s, i) { return s + i.qty; }, 0);
    },

    // Суммы: товары, сборка, скидка, доставка (без подъёма — он считается в оформлении)
    totals: function (extra) {
      extra = extra || {};
      var items = api.items();
      var goods = 0, oldGoods = 0, assembly = 0;
      items.forEach(function (i) {
        var p = product(i.id);
        goods += p.price * i.qty;
        oldGoods += (p.oldPrice || p.price) * i.qty;
        if (i.assembly) assembly += p.assembly * i.qty;
      });
      var promo = api.promo();
      var discount = promo ? Math.round(goods * promo.percent / 100) : 0;
      var delivery = 0;
      if (items.length && extra.method !== 'pickup') {
        // в другие города — транспортной компанией, фиксированно (демо)
        delivery = extra.city === 'other' ? OTHER_CITY : (goods - discount >= FREE_FROM ? 0 : DELIVERY);
      }
      var lift = extra.lift || 0;
      return {
        count: items.reduce(function (s, i) { return s + i.qty; }, 0),
        goods: goods,
        saved: oldGoods - goods,
        assembly: assembly,
        discount: discount,
        delivery: delivery,
        lift: lift,
        total: goods - discount + assembly + delivery + lift
      };
    },

    applyPromo: function (code) {
      code = String(code || '').trim().toUpperCase();
      if (!PROMOS[code]) return false;
      write(PROMO_KEY, { code: code, percent: PROMOS[code] });
      emit();
      return true;
    },
    removePromo: function () {
      localStorage.removeItem(PROMO_KEY);
      emit();
    },
    promo: function () { return read(PROMO_KEY, null); }
  };

  Shop.cart = api;

  // Синхронизация между вкладками
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === PROMO_KEY) emit();
  });
})();
