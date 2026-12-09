/* Всплывающие уведомления: Shop.toast('Текст', { type: 'error', link: { href, text }, action: { text, onClick } }) */
(function () {
  'use strict';

  var Shop = window.Shop;
  var region;

  var icons = {
    ok: '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    error: '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.5"/></svg>'
  };

  function ensureRegion() {
    if (region) return region;
    region = document.createElement('div');
    region.className = 'toast-region';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    document.body.appendChild(region);
    return region;
  }

  function close(el) {
    if (!el.isConnected) return;
    el.classList.add('is-leaving');
    setTimeout(function () { el.remove(); }, 260);
  }

  Shop.toast = function (text, opts) {
    opts = opts || {};
    var el = document.createElement('div');
    el.className = 'toast' + (opts.type === 'error' ? ' toast--error' : '');
    el.innerHTML = (opts.type === 'error' ? icons.error : icons.ok) +
      '<span class="toast__text">' + Shop.escape(text) + '</span>';

    if (opts.link) {
      var a = document.createElement('a');
      a.className = 'toast__link';
      a.href = opts.link.href;
      a.textContent = opts.link.text;
      el.appendChild(a);
    }
    if (opts.action) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'toast__link';
      b.textContent = opts.action.text;
      b.addEventListener('click', function () { opts.action.onClick(); close(el); });
      el.appendChild(b);
    }

    var r = ensureRegion();
    while (r.children.length >= 3) r.firstChild.remove();
    r.appendChild(el);
    setTimeout(function () { close(el); }, opts.duration || 4000);
    return el;
  };
})();
