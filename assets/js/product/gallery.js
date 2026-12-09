/* Галерея товара: стрелки, миниатюры, свайп (scroll-snap), клавиши ← → */
(function () {
  'use strict';

  var Shop = window.Shop;
  var gallery = document.querySelector('[data-gallery]');
  if (!gallery) return;

  var track = gallery.querySelector('.gallery__track');
  var slides = gallery.querySelectorAll('[data-gallery-slide]');
  var thumbs = gallery.querySelectorAll('[data-gallery-thumb]');
  var prev = gallery.querySelector('[data-gallery-prev]');
  var next = gallery.querySelector('[data-gallery-next]');
  var counter = gallery.querySelector('[data-gallery-counter]');
  var current = 0;

  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: 'smooth' });
  }

  function mark(i) {
    current = i;
    thumbs.forEach(function (t, k) { t.setAttribute('aria-current', String(k === i)); });
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
    counter.textContent = (i + 1) + ' / ' + slides.length;
    counter.setAttribute('aria-label', Shop.t('gallery.photo', { i: i + 1, n: slides.length }));
  }

  var raf;
  track.addEventListener('scroll', function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== current) mark(i);
    });
  }, { passive: true });

  thumbs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
  prev.addEventListener('click', function () { go(current - 1); });
  next.addEventListener('click', function () { go(current + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
  });

  mark(0);
})();
