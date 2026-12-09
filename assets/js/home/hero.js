/* Hero: вступление и точки-товары на фото комнаты */
(function () {
  'use strict';

  var Shop = window.Shop;
  var hero = document.querySelector('[data-hero]');
  if (!hero) return;

  var stage = hero.querySelector('.hero__stage');
  var img = hero.querySelector('.hero__img');
  var spots = hero.querySelectorAll('[data-hotspot]');
  var card = null;
  var active = null;

  // Вступление: после загрузки фото
  function ready() { requestAnimationFrame(function () { hero.classList.add('is-ready'); }); }
  if (!img || img.complete) ready();
  else { img.addEventListener('load', ready); img.addEventListener('error', ready); setTimeout(ready, 1500); }

  function close() {
    if (card) card.remove();
    card = null;
    if (active) {
      active.setAttribute('aria-expanded', 'false');
      active = null;
    }
  }

  function open(spot) {
    close();
    var p = Shop.cart.product(spot.getAttribute('data-hotspot'));
    if (!p) return;
    var color = spot.getAttribute('data-color') || p.colors[0];
    var href = p.id === 'dala' ? 'product.html' : 'product.html?id=' + p.id;

    card = document.createElement('div');
    card.className = 'hotspot-card';
    card.id = 'hotspot-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', Shop.pick(p.name));
    card.innerHTML =
      '<button class="hotspot-card__close" type="button" aria-label="×"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>' +
      '<p class="hotspot-card__name">' + Shop.escape(Shop.pick(p.name)) + '</p>' +
      '<p class="hotspot-card__dims">' + p.dims.w + ' × ' + p.dims.d + ' × ' + p.dims.h + ' ' + Shop.t('unit.cm') + '</p>' +
      '<div class="hotspot-card__row"><span class="hotspot-card__price price">' + Shop.money(p.price) + '</span>' +
      '<button class="button button--primary button--sm" type="button" data-card-add></button></div>' +
      '<a class="hotspot-card__link" href="' + href + '"></a>';

    // Тексты кнопок берутся из data-атрибутов шаблона (переведены при сборке)
    card.querySelector('[data-card-add]').textContent = hero.getAttribute('data-add-text');
    card.querySelector('.hotspot-card__link').textContent = hero.getAttribute('data-more-text');

    stage.appendChild(card);

    // Позиция карточки рядом с точкой, внутри видимой области
    var s = stage.getBoundingClientRect();
    var r = spot.getBoundingClientRect();
    var cw = card.offsetWidth, ch = card.offsetHeight;
    // правая граница — панель с заголовком (на десктопе она лежит поверх фото)
    var panel = hero.querySelector('.hero__panel');
    var pr = panel.getBoundingClientRect();
    var limit = pr.top < s.bottom - 1 && pr.left > s.left ? pr.left - s.left : s.width;
    var x = r.left - s.left + r.width / 2 + 24;
    var y = r.top - s.top - ch / 2 + r.height / 2;
    if (x + cw > limit - 12) x = r.left - s.left - cw - 12;
    x = Math.max(12, Math.min(x, s.width - cw - 12));
    y = Math.max(12, Math.min(y, s.height - ch - 12));
    card.style.left = x + 'px';
    card.style.top = y + 'px';

    active = spot;
    spot.setAttribute('aria-expanded', 'true');
    spot.setAttribute('aria-controls', 'hotspot-card');

    card.querySelector('.hotspot-card__close').addEventListener('click', function () { var s2 = active; close(); s2 && s2.focus(); });
    card.querySelector('[data-card-add]').addEventListener('click', function () {
      Shop.cart.add(p.id, { color: color });
      Shop.toast(Shop.t('cart.added'), { link: { href: 'cart.html', text: Shop.t('cart.view') } });
    });
    card.querySelector('[data-card-add]').focus({ preventScroll: true });
  }

  spots.forEach(function (spot) {
    spot.addEventListener('click', function (e) {
      e.stopPropagation();
      if (active === spot) close();
      else open(spot);
    });
  });

  document.addEventListener('click', function (e) {
    if (card && !card.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && card) { var s = active; close(); s && s.focus(); }
  });
  window.addEventListener('resize', close);
})();
