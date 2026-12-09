/* Опции товара: цвет, сборка, количество, цены, рассрочка, кнопка «В корзину» */
(function () {
  'use strict';

  var Shop = window.Shop;
  var root = document.querySelector('[data-product]');
  var form = document.querySelector('[data-buy-form]');
  if (!root || !form) return;

  var p = Shop.cart.product(root.getAttribute('data-product'));
  if (!p) return;

  var qtyInput = form.querySelector('[data-qty]');
  var colorOut = document.querySelector('[data-color-name]');
  var assemblyInput = form.querySelector('[name="assembly"]');

  function q(sel) { return document.querySelectorAll(sel); }
  function setText(sel, text) { q(sel).forEach(function (el) { el.textContent = text; }); }

  function color() {
    var c = form.querySelector('[name="color"]:checked');
    return c ? c.value : p.colors[0];
  }
  function qty() { return Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1)); }

  function render() {
    var n = qty();
    var withAssembly = assemblyInput && assemblyInput.checked && p.assembly > 0;
    var total = p.price * n + (withAssembly ? p.assembly * n : 0);

    setText('[data-p-price]', Shop.money(p.price));
    q('[data-p-price]').forEach(function (el) { el.classList.toggle('product-info__price-now--sale', !!p.oldPrice); });
    q('[data-p-old]').forEach(function (el) { el.hidden = !p.oldPrice; el.textContent = p.oldPrice ? Shop.money(p.oldPrice) : ''; });
    q('[data-p-save]').forEach(function (el) {
      el.hidden = !p.oldPrice;
      if (p.oldPrice) el.textContent = '−' + Shop.money(p.oldPrice - p.price);
    });
    setText('[data-p-monthly]', Shop.money(Math.ceil(p.price / 12)));
    setText('[data-p-assembly]', '+' + Shop.money(p.assembly));
    setText('[data-p-dims]', p.dims.w + ' × ' + p.dims.d + ' × ' + p.dims.h + ' ' + Shop.t('unit.cm'));
    setText('[data-p-total]', Shop.money(total));
    q('[data-total-row]').forEach(function (el) { el.hidden = n === 1 && !withAssembly; });

    var col = Shop.colors[color()];
    if (colorOut && col) colorOut.textContent = Shop.pick(col.name);

    form.querySelector('[data-qty-dec]').disabled = n <= 1;
    form.querySelector('[data-qty-inc]').disabled = n >= 20;
  }

  form.addEventListener('change', render);
  form.querySelector('[data-qty-dec]').addEventListener('click', function () { qtyInput.value = qty() - 1; render(); });
  form.querySelector('[data-qty-inc]').addEventListener('click', function () { qtyInput.value = qty() + 1; render(); });
  qtyInput.addEventListener('input', render);
  qtyInput.addEventListener('blur', function () { qtyInput.value = qty(); render(); });

  function addToCart() {
    Shop.cart.add(p.id, { color: color(), qty: qty(), assembly: assemblyInput ? assemblyInput.checked : false });
    Shop.toast(Shop.t('cart.added'), { link: { href: 'cart.html', text: Shop.t('cart.view') } });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('[type="submit"]');
    btn.classList.add('is-loading');
    setTimeout(function () { btn.classList.remove('is-loading'); addToCart(); }, 350);
  });
  Shop.addCurrentProduct = addToCart;

  render();
})();
