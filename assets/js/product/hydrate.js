/*
  Демо: одна страница product.html показывает любой товар по ?id=… (данные из products.js).
  Статичная разметка — товар Dala (для SEO). В WooCommerce файл не нужен: каждую страницу рендерит single-product.php.
*/
(function () {
  'use strict';

  var Shop = window.Shop;
  var root = document.querySelector('[data-product]');
  if (!root || !Shop.products) return;

  var id = new URLSearchParams(location.search).get('id');
  var p = id && Shop.cart.product(id);
  if (!p || p.id === root.getAttribute('data-product')) return;

  var ROOM_PHOTOS = {
    living: '1556228453-efd6c1ff04f6',
    bedroom: '1505693416388-ac5ce068fe85',
    dining: '1617806118233-18e1de247200',
    office: '1524758631624-e2822e304c36'
  };

  root.setAttribute('data-product', p.id);
  var name = Shop.pick(p.name);
  var category = Shop.pick(Shop.categories[p.category]);

  document.title = name + ' — Shañyraq';
  document.querySelectorAll('[data-p-name]').forEach(function (el) { el.textContent = name; });
  document.querySelectorAll('[data-p-desc]').forEach(function (el) { el.textContent = Shop.pick(p.desc); });
  document.querySelectorAll('[data-p-sku]').forEach(function (el) { el.textContent = 'SHN-' + p.id.toUpperCase(); });
  document.querySelectorAll('[data-p-category]').forEach(function (el) {
    el.textContent = category;
    el.setAttribute('href', 'catalog.html?category=' + p.category);
  });
  document.querySelectorAll('[data-p-extra]').forEach(function (el) { el.hidden = true; });
  document.querySelectorAll('[data-p-thumb]').forEach(function (el) { el.src = Shop.img(p.img, 120); el.removeAttribute('srcset'); });

  // Цвета
  var swatches = document.querySelector('[data-swatches]');
  if (swatches) {
    swatches.innerHTML = p.colors.map(function (c, i) {
      var col = Shop.colors[c];
      return '<label class="swatch" title="' + Shop.escape(Shop.pick(col.name)) + '">' +
        '<input class="swatch__input" type="radio" name="color" value="' + c + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span class="swatch__dot" style="--swatch: ' + col.hex + '"></span>' +
        '<span class="visually-hidden">' + Shop.escape(Shop.pick(col.name)) + '</span></label>';
    }).join('');
  }

  // Сборка: у части товаров не нужна
  var assembly = document.querySelector('[data-assembly-block]');
  if (assembly) assembly.hidden = !p.assembly;

  // Галерея: основное фото, два крупных плана и фото комнаты
  var photos = [
    Shop.img(p.img, 1200, '4:3'),
    Shop.img(p.img, 1200, '4:3', '&crop=focalpoint&fp-x=0.3&fp-y=0.6&fp-z=2'),
    Shop.img(p.img, 1200, '4:3', '&crop=focalpoint&fp-x=0.7&fp-y=0.45&fp-z=1.6'),
    Shop.img(ROOM_PHOTOS[p.room] || ROOM_PHOTOS.living, 1200, '4:3')
  ];
  var alt = Shop.pick(p.alt);
  document.querySelectorAll('[data-gallery-slide] img').forEach(function (img, i) {
    if (!photos[i]) return;
    img.src = photos[i];
    img.srcset = photos[i].replace('w=1200', 'w=800') + ' 800w, ' + photos[i] + ' 1200w';
    img.alt = i === 0 ? alt : name;
  });
  document.querySelectorAll('[data-gallery-thumb] img').forEach(function (img, i) {
    if (photos[i]) { img.src = photos[i].replace('w=1200', 'w=200').replace('ar=4:3', 'ar=1:1'); img.removeAttribute('srcset'); }
  });
})();
