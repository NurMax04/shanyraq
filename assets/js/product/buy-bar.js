/* Нижняя панель покупки: видна, когда основная кнопка «В корзину» ушла за экран */
(function () {
  'use strict';

  var Shop = window.Shop;
  var bar = document.querySelector('[data-buy-bar]');
  var target = document.querySelector('[data-buy-form]');
  if (!bar || !target || !('IntersectionObserver' in window)) return;

  document.body.classList.add('has-buy-bar');
  var footer = document.querySelector('.footer');
  var formVisible = true, footerVisible = false;

  function update() {
    var show = !formVisible && !footerVisible && target.getBoundingClientRect().top < 0;
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', String(!show));
    bar.querySelectorAll('a, button').forEach(function (el) { el.tabIndex = show ? 0 : -1; });
  }

  new IntersectionObserver(function (e) { formVisible = e[0].isIntersecting; update(); }).observe(target);
  if (footer) new IntersectionObserver(function (e) { footerVisible = e[0].isIntersecting; update(); }).observe(footer);

  bar.querySelector('[data-buy-bar-add]').addEventListener('click', function () {
    if (Shop.addCurrentProduct) Shop.addCurrentProduct();
  });
  update();
})();
