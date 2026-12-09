/* Плавные аккордеоны на <details>: анимация высоты при открытии/закрытии */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-accordion] details').forEach(function (item) {
    var summary = item.querySelector('summary');
    var content = item.querySelector('.accordion__content');
    if (!summary || !content || reduce) return;

    summary.addEventListener('click', function (e) {
      e.preventDefault();
      var opening = !item.open;
      if (opening) item.open = true;
      var full = content.scrollHeight;
      var anim = content.animate(
        { height: opening ? ['0px', full + 'px'] : [full + 'px', '0px'], opacity: opening ? [0, 1] : [1, 0] },
        { duration: 280, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' }
      );
      anim.onfinish = function () { if (!opening) item.open = false; };
    });
  });
})();
