/*
  Кабинет курьера и сборщика (демо на localStorage). На сайте:
  - доступ только ролям courier и assembler, каждому выводятся только назначенные ему заказы;
  - смена статуса — запрос на сервер с проверкой роли и nonce;
  - код подтверждения создаёт и проверяет сервер, в браузер курьера он не передаётся;
  - фото готовой сборки загружается в медиатеку и прикрепляется к заказу (в демо не сохраняется).
  Роль переключается хешем: #courier (по умолчанию) и #assembler.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var list = document.querySelector('[data-courier-list]');
  if (!list) return;

  var tabs = document.querySelectorAll('[data-view]');
  var roleButtons = document.querySelectorAll('[data-role]');
  var title = document.querySelector('[data-courier-title]');
  var role = location.hash === '#assembler' ? 'assembler' : 'courier';
  var view = 'active';
  var e = Shop.escape;

  function byTime(a, b) {
    return String(a.eta || '').localeCompare(String(b.eta || '')) || String(a.time || '').localeCompare(String(b.time || ''));
  }

  function ofView(name) {
    return Shop.account.orders().filter(function (o) {
      if (o.method !== 'courier' || o.status === 'cancelled') return false;
      if (role === 'assembler') {
        // Сборщик видит заказ, когда мебель уже у клиента или в пути
        var state = Shop.account.assemblyOf(o);
        if (!state || (o.status !== 'shipping' && o.status !== 'delivered')) return false;
        return name === 'done' ? state === 'done' : state !== 'done';
      }
      return name === 'done' ? o.status === 'delivered' : o.status !== 'delivered';
    }).sort(byTime);
  }

  function place(o) {
    var floor = o.floor ? Shop.t(o.elevator ? 'courier.lift' : 'courier.nolift', { n: e(o.floor) }) : '';
    var details = [o.customer ? e(o.customer) : '', floor, o.comment ? e(o.comment) : ''].filter(Boolean).join('<br>');
    return '<p class="stop__address">' + e(o.address) + '</p>' +
      '<p class="stop__details">' + details + '</p>' +
      '<div class="stop__links">' +
        '<a class="button button--outline button--sm" href="tel:+' + Shop.phone.digits(o.phone) + '">' + Shop.t('courier.call') + '</a>' +
        '<a class="button button--outline button--sm" href="https://2gis.kz/search/' + encodeURIComponent(o.address) + '" target="_blank" rel="noopener">' + Shop.t('courier.map') + '</a>' +
      '</div>';
  }

  function head(o, chip) {
    return '<div class="stop__head"><div><p class="stop__time">' + e(o.time || '') + '</p>' +
      '<p class="stop__number">' + e(o.number) + (o.eta ? ', ' + Shop.account.date(o.eta) : '') + '</p></div>' + chip + '</div>';
  }

  function courierStop(o) {
    var items = o.items.map(function (i) {
      var p = Shop.cart.product(i.id);
      if (!p) return '';
      return '<li>' + e(Shop.pick(p.name)) + ' × ' + i.qty +
        (i.assembly ? ' <span class="stop__assembly">(' + Shop.t('courier.assembly') + ')</span>' : '') + '</li>';
    }).join('');

    var money = o.payment === 'cash'
      ? '<p class="stop__money stop__money--collect">' + Shop.t('courier.collect', { sum: Shop.money(o.totals.total) }) + '</p>'
      : '<p class="stop__money">' + Shop.t('courier.paid') + '</p>';

    var action = '';
    if (o.status === 'shipping') {
      action = '<form class="stop__confirm" data-confirm novalidate>' +
        '<label class="field"><span class="field__label">' + Shop.t('courier.askcode') + '</span>' +
        '<input class="field__input" name="code" inputmode="numeric" maxlength="4" autocomplete="off">' +
        '<span class="field__error" role="alert"></span></label>' +
        '<button class="button button--primary button--lg button--block" type="submit">' + Shop.t('courier.finish') + '</button></form>';
    } else if (o.status !== 'delivered') {
      action = '<button class="button button--dark button--lg button--block" type="button" data-start>' + Shop.t('courier.start') + '</button>';
    }

    return '<article class="stop" data-order="' + e(o.number) + '">' +
      head(o, '<span class="status status--' + o.status + '">' + Shop.t('status.' + o.status) + '</span>') +
      place(o) + '<ul class="stop__items" role="list">' + items + '</ul>' + money + action + '</article>';
  }

  function assemblerStop(o) {
    var state = Shop.account.assemblyOf(o);
    var mine = Shop.account.assemblyItems(o);
    var others = o.items.filter(function (i) { return !i.assembly; });

    function row(i, withBox, idx) {
      var p = Shop.cart.product(i.id);
      if (!p) return '';
      var col = Shop.colors[i.color];
      var label = e(Shop.pick(p.name)) + ' × ' + i.qty + ', ' + e(Shop.pick(col.name));
      return withBox
        ? '<li><label class="checkbox"><input class="checkbox__input" type="checkbox" data-part="' + idx + '"><span>' + label + '</span></label></li>'
        : '<li>' + label + '</li>';
    }

    var list1 = mine.map(function (i, idx) { return row(i, state === 'progress', idx); }).join('');
    var skipped = others.length
      ? '<p class="stop__muted">' + Shop.t('assembler.none') + ': ' + others.map(function (i) {
          var p = Shop.cart.product(i.id); return p ? e(Shop.pick(p.name)) : '';
        }).join(', ') + '</p>'
      : '';

    var action = '';
    if (state === 'pending') {
      action = '<button class="button button--dark button--lg button--block" type="button" data-asm-start>' + Shop.t('assembler.start') + '</button>';
    } else if (state === 'progress') {
      action = '<form class="stop__confirm" data-asm-form novalidate>' +
        '<p class="field__label">' + Shop.t('assembler.checklist') + '</p>' +
        '<div class="field"><span class="field__label">' + Shop.t('assembler.photo') + '</span>' +
        '<label class="button button--outline button--sm stop__file"><input class="visually-hidden" type="file" name="photo" accept="image/*" capture="environment" data-asm-photo>' +
        '<span data-asm-photo-name>' + Shop.t('assembler.addphoto') + '</span></label></div>' +
        '<span class="field__error" role="alert" data-asm-error></span>' +
        '<button class="button button--primary button--lg button--block" type="submit">' + Shop.t('assembler.finish') + '</button>' +
        '<p class="stop__muted">' + Shop.t('assembler.packaging') + '</p></form>';
    }

    // Список для отметок живёт внутри формы, чтобы отметки и кнопка были рядом
    var itemsBlock = '<ul class="stop__items stop__items--check" role="list">' + list1 + '</ul>';
    if (state === 'progress') {
      action = action.replace('<div class="field">', itemsBlock + '<div class="field">');
      itemsBlock = '';
    }

    var chipClass = state === 'done' ? 'delivered' : state === 'progress' ? 'accepted' : 'production';
    return '<article class="stop" data-order="' + e(o.number) + '">' +
      head(o, '<span class="status status--' + chipClass + '">' + Shop.t('assembler.' + state) + '</span>') +
      place(o) + itemsBlock + skipped + action + '</article>';
  }

  function render() {
    tabs.forEach(function (t) {
      var name = t.dataset.view;
      t.textContent = Shop.t('courier.' + name) + ' (' + ofView(name).length + ')';
      t.setAttribute('aria-pressed', String(name === view));
    });
    roleButtons.forEach(function (b) {
      b.textContent = Shop.t(b.dataset.role === 'courier' ? 'courier.title' : 'assembler.title');
      b.setAttribute('aria-pressed', String(b.dataset.role === role));
    });
    title.textContent = Shop.t(role === 'courier' ? 'courier.heading' : 'assembler.heading');

    var orders = ofView(view);
    var empty = Shop.t(role === 'courier' ? 'courier.empty' : 'assembler.empty');
    list.innerHTML = orders.length
      ? orders.map(role === 'courier' ? courierStop : assemblerStop).join('')
      : '<p class="courier__empty">' + empty + '</p>';
  }

  roleButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      role = b.dataset.role;
      view = 'active';
      history.replaceState(null, '', role === 'assembler' ? '#assembler' : location.pathname);
      render();
    });
  });
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { view = t.dataset.view; render(); });
  });

  list.addEventListener('click', function (ev) {
    var stop = ev.target.closest('.stop');
    if (!stop) return;
    var number = stop.dataset.order;

    if (ev.target.closest('[data-start]')) {
      Shop.account.setStatus(number, 'shipping');
      render();
      Shop.toast(Shop.t('courier.started', { n: number }));
    }
    if (ev.target.closest('[data-asm-start]')) {
      Shop.account.setAssembly(number, 'progress');
      render();
      Shop.toast(Shop.t('assembler.started', { n: number }));
    }
  });

  list.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var form = ev.target;
    var number = form.closest('.stop').dataset.order;

    if (form.hasAttribute('data-asm-form')) {
      var boxes = form.querySelectorAll('[data-part]');
      var all = Array.prototype.every.call(boxes, function (b) { return b.checked; });
      if (!all) {
        form.querySelector('[data-asm-error]').textContent = Shop.t('assembler.needall');
        form.querySelector('[data-part]:not(:checked)').focus();
        return;
      }
      Shop.account.setAssembly(number, 'done');
      render();
      Shop.toast(Shop.t('assembler.finished', { n: number }));
      return;
    }

    var order = Shop.account.find(number);
    var input = form.elements.code;
    if (input.value.trim() !== Shop.account.code(order)) {
      var field = input.closest('.field');
      field.classList.add('is-invalid');
      field.querySelector('.field__error').textContent = Shop.t('courier.badcode');
      input.setAttribute('aria-invalid', 'true');
      input.select();
      return;
    }
    Shop.account.setStatus(number, 'delivered');
    render();
    Shop.toast(Shop.t('courier.delivered', { n: number }));
  });

  list.addEventListener('change', function (ev) {
    if (ev.target.matches('[data-asm-photo]')) {
      var file = ev.target.files[0];
      ev.target.parentElement.querySelector('[data-asm-photo-name]').textContent = file ? file.name : Shop.t('assembler.addphoto');
    }
    if (ev.target.matches('[data-part]')) {
      var err = ev.target.closest('form').querySelector('[data-asm-error]');
      if (err) err.textContent = '';
    }
  });

  document.querySelector('[data-courier-reset]').addEventListener('click', function () {
    Shop.account.resetStatuses();
    view = 'active';
    render();
    Shop.toast(Shop.t('courier.reset'));
  });

  window.addEventListener('storage', render);
  render();
})();
