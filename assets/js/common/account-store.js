/*
  Демо-данные личного кабинета: заказы и профиль (localStorage).
  В WooCommerce не нужен: заказы — wc_get_orders(), профиль — WC_Customer.
  Статусы: accepted → production → shipping → delivered, либо cancelled.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var ORDERS_KEY = 'shanyraq-orders';
  var PROFILE_KEY = 'shanyraq-profile';
  var STATE_KEY = 'shanyraq-status'; // изменения статусов от курьера
  var ASM_KEY = 'shanyraq-assembly'; // состояние сборки от сборщика

  var STEPS = ['accepted', 'production', 'shipping', 'delivered'];

  var demoProfile = {
    name: 'Айгерім Сейітқызы',
    phone: '+7 701 234 56 78',
    email: 'aigerim@example.kz',
    city: 'almaty',
    address: 'Абай даңғылы, 150, 42',
    floor: '7',
    elevator: true
  };

  var demoOrders = [
    {
      number: 'SHN-105230', status: 'production', phone: '+7 701 234 56 78',
      customer: 'Айгерім Сейітқызы', floor: '7', elevator: true, time: '10:00–12:00',
      history: { accepted: '2026-12-06T11:20', production: '2026-12-07T09:05' },
      eta: '2026-12-19',
      items: [{ id: 'jaz', color: 'emerald', qty: 1, price: 359000, assembly: true }],
      method: 'courier', payment: 'cash', address: 'Алматы, Абай даңғылы, 150, 42',
      totals: { goods: 359000, assembly: 12000, delivery: 0, lift: 3000, discount: 0, total: 374000 }
    },
    {
      number: 'SHN-104821', status: 'shipping', phone: '+7 701 234 56 78',
      customer: 'Айгерім Сейітқызы', floor: '7', elevator: true, time: '14:00–16:00',
      history: { accepted: '2026-12-01T18:42', production: '2026-12-02T10:00', shipping: '2026-12-08T08:30' },
      eta: '2026-12-10', track: 'KZ 4471 0938 21',
      items: [
        { id: 'dala', color: 'cognac', qty: 1, price: 489000, assembly: true },
        { id: 'tumar', color: 'walnut', qty: 1, price: 46000, assembly: false }
      ],
      method: 'courier', payment: 'kaspi', address: 'Алматы, Абай даңғылы, 150, 42',
      totals: { goods: 535000, assembly: 15000, delivery: 0, lift: 3000, discount: 0, total: 553000 }
    },
    {
      number: 'SHN-103977', status: 'delivered', assembly: 'done', phone: '+7 701 234 56 78',
      customer: 'Айгерім Сейітқызы', floor: '7', elevator: true, time: '14:00–16:00',
      history: { accepted: '2026-10-14T12:10', production: '2026-10-15T09:00', shipping: '2026-10-27T08:15', delivered: '2026-10-29T15:40' },
      track: 'KZ 4470 1172 05',
      items: [
        { id: 'dastarkhan', color: 'white', qty: 1, price: 189000, assembly: true },
        { id: 'tal', color: 'grey', qty: 4, price: 54000, assembly: false }
      ],
      method: 'courier', payment: 'card', address: 'Алматы, Абай даңғылы, 150, 42',
      totals: { goods: 405000, assembly: 8000, delivery: 0, lift: 3000, discount: 40500, total: 375500 }
    },
    {
      number: 'SHN-102540', status: 'cancelled', phone: '+7 701 234 56 78',
      history: { accepted: '2026-08-03T20:05', cancelled: '2026-08-04T10:30' },
      items: [{ id: 'shyraq', color: 'black', qty: 1, price: 58000, assembly: false }],
      method: 'pickup', payment: 'cash', address: '',
      totals: { goods: 58000, assembly: 0, delivery: 0, lift: 0, discount: 0, total: 58000 }
    }
  ];

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  Shop.account = {
    STEPS: STEPS,

    orders: function () {
      var state = read(STATE_KEY, {});
      var asm = read(ASM_KEY, {});
      return read(ORDERS_KEY, []).concat(demoOrders).map(function (o) {
        var s = state[o.number];
        var out = s ? Object.assign({}, o, { status: s.status, history: Object.assign({}, o.history, s.history) }) : o;
        if (asm[o.number]) out = Object.assign({}, out, { assembly: asm[o.number] });
        return out;
      });
    },

    // Сборка: pending → progress → done. Есть только у заказов с позициями «со сборкой».
    assemblyItems: function (order) {
      return order.items.filter(function (i) { return i.assembly; });
    },
    assemblyOf: function (order) {
      if (order.status === 'cancelled' || !Shop.account.assemblyItems(order).length) return null;
      return order.assembly || 'pending';
    },
    // В WooCommerce: мета заказа _assembly_status, меняет роль assembler
    setAssembly: function (number, value) {
      var asm = read(ASM_KEY, {});
      asm[number] = value;
      write(ASM_KEY, asm);
    },

    // Смена статуса курьером. В WooCommerce: $order->update_status()
    setStatus: function (number, status) {
      var state = read(STATE_KEY, {});
      var entry = state[number] || { history: {} };
      entry.status = status;
      entry.history[status] = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      state[number] = entry;
      write(STATE_KEY, state);
    },

    resetStatuses: function () {
      try { localStorage.removeItem(STATE_KEY); localStorage.removeItem(ASM_KEY); } catch (e) { /* ignore */ }
    },

    // Код, который клиент называет курьеру. Только демо: на сайте код создаёт и проверяет сервер.
    code: function (order) {
      return String((Number(order.number.replace(/[^0-9]/g, '')) * 7919) % 9000 + 1000);
    },

    find: function (number, phone) {
      var n = String(number || '').trim().toUpperCase().replace(/^#/, '');
      if (/^\d+$/.test(n)) n = 'SHN-' + n;
      var order = Shop.account.orders().find(function (o) { return o.number === n; });
      if (!order) return null;
      if (phone !== undefined && Shop.phone.digits(order.phone) !== Shop.phone.digits(phone)) return null;
      return order;
    },

    addOrder: function (order) {
      var list = read(ORDERS_KEY, []);
      list.unshift(order);
      write(ORDERS_KEY, list.slice(0, 20));
    },

    nextNumber: function () {
      return 'SHN-' + (105300 + Math.floor(Math.random() * 600));
    },

    profile: function () {
      return Object.assign({}, demoProfile, read(PROFILE_KEY, {}));
    },
    saveProfile: function (data) {
      write(PROFILE_KEY, data);
    },

    // Дата для людей: «1 желтоқсан 2026, 18:42»
    date: function (iso, withTime) {
      if (!iso) return '';
      var d = new Date(iso);
      // В части браузеров нет данных казахской локали и месяц выходит как «M12»: считаем сами
      if (Shop.lang === 'kk') {
        var months = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
        var text = d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
        if (withTime) text += ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        return text;
      }
      var locale = { kk: 'kk-KZ', ru: 'ru-RU', en: 'en-GB' }[Shop.lang];
      var opts = { day: 'numeric', month: 'long', year: 'numeric' };
      if (withTime) { opts.hour = '2-digit'; opts.minute = '2-digit'; }
      try { return d.toLocaleString(locale, opts); } catch (e) { return iso.slice(0, 10); }
    }
  };
})();
