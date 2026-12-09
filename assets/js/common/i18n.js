/*
  Переводы строк, которые выводит JS. Язык берётся из <html lang>.
  Использование: Shop.t('cart.added'), Shop.t('cart.count', { n: 3 }), Shop.money(489000).
  В WordPress: wp_localize_script('shanyraq-i18n', 'ShopStrings', [...pll__()...]) и брать строки оттуда.
*/
(function () {
  'use strict';

  var Shop = (window.Shop = window.Shop || {});
  var lang = (document.documentElement.lang || 'kk').slice(0, 2);
  if (['kk', 'ru', 'en'].indexOf(lang) === -1) lang = 'kk';

  var dict = {
    kk: {
      'cart.added': 'Себетке қосылды',
      'cart.view': 'Себетке өту',
      'cart.removed': 'Тауар себеттен алынды',
      'cart.undo': 'Қайтару',
      'cart.count': '{n} тауар',
      'cart.assembly': 'Құрастыру',
      'cart.assemblyPrice': 'Құрастыру {price}',
      'cart.color': 'Түсі',
      'cart.remove': 'Жою',
      'cart.decrease': 'Азайту',
      'cart.increase': 'Көбейту',
      'cart.free': 'Тегін',
      'cart.freeLeft': 'Тегін жеткізуге дейін {price} қалды',
      'cart.freeReached': 'Жеткізу тегін',
      'cart.calcLater': 'Келесі қадамда',
      'cart.lift': 'Қабатқа көтеру',
      'promo.applied': '{code} промокоды қосылды: −{percent}%',
      'promo.invalid': 'Мұндай промокод жоқ немесе мерзімі өткен',
      'promo.removed': 'Промокод алынды',
      'promo.empty': 'Промокодты енгізіңіз',
      'form.required': 'Бұл жолды толтырыңыз',
      'form.phone': 'Нөмірді толық енгізіңіз: +7 7XX XXX XX XX',
      'form.email': 'E-mail мекенжайы дұрыс емес, мысалы: name@mail.kz',
      'form.consent': 'Жалғастыру үшін келісім беріңіз',
      'form.fix': 'Белгіленген жолдарды тексеріңіз',
      'order.placed': 'Тапсырыс рәсімделді',
      'order.repeat': 'Тауарлар себетке қосылды',
      'newsletter.ok': 'Жазылдыңыз. Алғашқы хат осы аптада келеді',
      'newsletter.invalid': 'E-mail мекенжайын тексеріңіз',
      'track.notFound': 'Мұндай нөмір мен телефонға тапсырыс табылмады. Нөмірді тапсырыс хатынан тексеріңіз',
      'profile.saved': 'Деректер сақталды',
      'status.accepted': 'Қабылданды',
      'status.production': 'Жасалуда',
      'status.shipping': 'Жолда',
      'status.delivered': 'Жеткізілді',
      'status.cancelled': 'Тоқтатылды',
      'fit.ok': 'Сыяды: өту үшін {gap} см артық қор бар',
      'fit.tight': 'Әрең сыяды: қор небәрі {gap} см. Қаптаманы есікте ашуды ұсынамыз',
      'fit.no': 'Сыймайды: есік {gap} см тар. Бізге жазыңыз, бөлшектеп жеткіземіз',
      'fit.enter': 'Есіктің енін сантиметрмен енгізіңіз',
      'catalog.found': '{n} тауар',
      'catalog.empty': 'Сүзгіге сай тауар жоқ',
      'filter.price': '{from}–{to} ₸',
      'filter.width': 'Ені {n} см дейін',
      'filter.search': 'Іздеу: «{q}»',
      'filter.remove': 'Сүзгіні алып тастау: {name}',
      'page.label': '{n}-бет',
      'gallery.photo': '{i}-фото, барлығы {n}',
      'unit.cm': 'см',
      'order.items': 'Құрамы',
      'order.delivery': 'Жеткізу',
      'order.payment': 'Төлем',
      'order.track': 'Жүк нөмірі',
      'order.eta': 'Күтілетін күн',
      'order.goods': 'Тауарлар',
      'order.assembly': 'Құрастыру',
      'order.lift': 'Қабатқа көтеру',
      'order.discount': 'Жеңілдік',
      'order.shipping': 'Жеткізу құны',
      'order.total': 'Барлығы',
      'order.again': 'Қайта тапсырыс беру',
      'order.details': 'Тапсырыс {n} толығырақ',
      'order.from': '{date} күнгі тапсырыс',
      'order.withAssembly': 'құрастырумен',
      'order.empty': 'Әзірге тапсырыс жоқ',
      'method.courier': 'Курьер, үйге дейін',
      'method.pickup': 'Шоурумнан алу',
      'pay.kaspi': 'Kaspi.kz',
      'pay.installment': 'Бөліп төлеу 0-0-12',
      'pay.card': 'Картамен онлайн',
      'pay.cash': 'Алған кезде',
      'logout': 'Демо: кабинеттен шығу кейін WooCommerce арқылы жұмыс істейді',
      'order.code': 'Курьерге айтатын код:',
      'courier.title': 'Курьер',
      'courier.active': 'Бүгінгі',
      'courier.done': 'Жеткізілгендер',
      'courier.empty': 'Тапсырыс жоқ',
      'courier.start': 'Жолға шықтым',
      'courier.finish': 'Жеткіздім',
      'courier.call': 'Қоңырау шалу',
      'courier.map': '2GIS-тен ашу',
      'courier.collect': 'Клиенттен алынатын сома: {sum}',
      'courier.paid': 'Төленген',
      'courier.lift': '{n}-қабат, жүк лифті бар',
      'courier.nolift': '{n}-қабат, лифт жоқ',
      'courier.assembly': 'Құрастыру керек',
      'courier.askcode': 'Клиенттен 4 таңбалы кодты сұраңыз',
      'courier.badcode': 'Код сәйкес келмейді',
      'courier.delivered': '{n} жеткізілді',
      'courier.started': '{n}: жолға шықтыңыз',
      'courier.reset': 'Демо статустары қалпына келтірілді',
      'copy.done': 'Көшірілді'
    },
    ru: {
      'cart.added': 'Добавлено в корзину',
      'cart.view': 'Перейти в корзину',
      'cart.removed': 'Товар удалён из корзины',
      'cart.undo': 'Вернуть',
      'cart.count': '{n} {items}',
      'cart.assembly': 'Сборка',
      'cart.assemblyPrice': 'Сборка {price}',
      'cart.color': 'Цвет',
      'cart.remove': 'Удалить',
      'cart.decrease': 'Уменьшить',
      'cart.increase': 'Увеличить',
      'cart.free': 'Бесплатно',
      'cart.freeLeft': 'До бесплатной доставки осталось {price}',
      'cart.freeReached': 'Доставка бесплатная',
      'cart.calcLater': 'На следующем шаге',
      'cart.lift': 'Подъём на этаж',
      'promo.applied': 'Промокод {code} применён: −{percent}%',
      'promo.invalid': 'Такого промокода нет или он истёк',
      'promo.removed': 'Промокод удалён',
      'promo.empty': 'Введите промокод',
      'form.required': 'Заполните это поле',
      'form.phone': 'Введите номер полностью: +7 7XX XXX XX XX',
      'form.email': 'Неверный e-mail, например: name@mail.kz',
      'form.consent': 'Чтобы продолжить, дайте согласие',
      'form.fix': 'Проверьте отмеченные поля',
      'order.placed': 'Заказ оформлен',
      'order.repeat': 'Товары добавлены в корзину',
      'newsletter.ok': 'Вы подписаны. Первое письмо придёт на этой неделе',
      'newsletter.invalid': 'Проверьте e-mail',
      'track.notFound': 'Заказ с таким номером и телефоном не найден. Сверьте номер с письмом о заказе',
      'profile.saved': 'Данные сохранены',
      'status.accepted': 'Принят',
      'status.production': 'Изготавливается',
      'status.shipping': 'В пути',
      'status.delivered': 'Доставлен',
      'status.cancelled': 'Отменён',
      'fit.ok': 'Пройдёт: запас {gap} см',
      'fit.tight': 'Пройдёт впритык: запас всего {gap} см. Советуем распаковать у двери',
      'fit.no': 'Не пройдёт: дверь уже на {gap} см. Напишите нам — привезём в разобранном виде',
      'fit.enter': 'Введите ширину двери в сантиметрах',
      'catalog.found': '{n} {items}',
      'catalog.empty': 'Нет товаров под эти фильтры',
      'filter.price': '{from}–{to} ₸',
      'filter.width': 'Ширина до {n} см',
      'filter.search': 'Поиск: «{q}»',
      'filter.remove': 'Убрать фильтр: {name}',
      'page.label': 'Страница {n}',
      'gallery.photo': 'Фото {i} из {n}',
      'unit.cm': 'см',
      'order.items': 'Состав',
      'order.delivery': 'Доставка',
      'order.payment': 'Оплата',
      'order.track': 'Трек-номер',
      'order.eta': 'Ожидаемая дата',
      'order.goods': 'Товары',
      'order.assembly': 'Сборка',
      'order.lift': 'Подъём на этаж',
      'order.discount': 'Скидка',
      'order.shipping': 'Доставка',
      'order.total': 'Итого',
      'order.again': 'Повторить заказ',
      'order.details': 'Подробнее о заказе {n}',
      'order.from': 'Заказ от {date}',
      'order.withAssembly': 'со сборкой',
      'order.empty': 'Заказов пока нет',
      'method.courier': 'Курьером до двери',
      'method.pickup': 'Самовывоз из шоурума',
      'pay.kaspi': 'Kaspi.kz',
      'pay.installment': 'Рассрочка 0-0-12',
      'pay.card': 'Картой онлайн',
      'pay.cash': 'При получении',
      'logout': 'Демо: выход заработает после подключения WooCommerce',
      'order.code': 'Код для курьера:',
      'courier.title': 'Курьер',
      'courier.active': 'Сегодня',
      'courier.done': 'Доставленные',
      'courier.empty': 'Заказов нет',
      'courier.start': 'Выехал',
      'courier.finish': 'Доставил',
      'courier.call': 'Позвонить',
      'courier.map': 'Открыть в 2GIS',
      'courier.collect': 'Взять с клиента: {sum}',
      'courier.paid': 'Оплачено',
      'courier.lift': '{n} этаж, есть грузовой лифт',
      'courier.nolift': '{n} этаж, без лифта',
      'courier.assembly': 'Нужна сборка',
      'courier.askcode': 'Спросите у клиента 4-значный код',
      'courier.badcode': 'Код не совпадает',
      'courier.delivered': '{n} доставлен',
      'courier.started': '{n}: вы в пути',
      'courier.reset': 'Демо-статусы сброшены',
      'copy.done': 'Скопировано'
    },
    en: {
      'cart.added': 'Added to cart',
      'cart.view': 'View cart',
      'cart.removed': 'Item removed from cart',
      'cart.undo': 'Undo',
      'cart.count': '{n} {items}',
      'cart.assembly': 'Assembly',
      'cart.assemblyPrice': 'Assembly {price}',
      'cart.color': 'Colour',
      'cart.remove': 'Remove',
      'cart.decrease': 'Decrease',
      'cart.increase': 'Increase',
      'cart.free': 'Free',
      'cart.freeLeft': '{price} more for free delivery',
      'cart.freeReached': 'Delivery is free',
      'cart.calcLater': 'Next step',
      'cart.lift': 'Carry to floor',
      'promo.applied': 'Promo code {code} applied: −{percent}%',
      'promo.invalid': 'This promo code does not exist or has expired',
      'promo.removed': 'Promo code removed',
      'promo.empty': 'Enter a promo code',
      'form.required': 'Fill in this field',
      'form.phone': 'Enter the full number: +7 7XX XXX XX XX',
      'form.email': 'Invalid e-mail, for example: name@mail.kz',
      'form.consent': 'Give your consent to continue',
      'form.fix': 'Check the highlighted fields',
      'order.placed': 'Order placed',
      'order.repeat': 'Items added to cart',
      'newsletter.ok': 'You are subscribed. The first letter arrives this week',
      'newsletter.invalid': 'Check your e-mail',
      'track.notFound': 'No order matches this number and phone. Check the number in your order e-mail',
      'profile.saved': 'Details saved',
      'status.accepted': 'Accepted',
      'status.production': 'In production',
      'status.shipping': 'On the way',
      'status.delivered': 'Delivered',
      'status.cancelled': 'Cancelled',
      'fit.ok': 'It fits with {gap} cm to spare',
      'fit.tight': 'A tight fit: only {gap} cm to spare. Unpack it at the door',
      'fit.no': 'It won’t fit: the door is {gap} cm too narrow. Message us and we’ll deliver it disassembled',
      'fit.enter': 'Enter the door width in centimetres',
      'catalog.found': '{n} {items}',
      'catalog.empty': 'No products match these filters',
      'filter.price': '{from}–{to} ₸',
      'filter.width': 'Up to {n} cm wide',
      'filter.search': 'Search: “{q}”',
      'filter.remove': 'Remove filter: {name}',
      'page.label': 'Page {n}',
      'gallery.photo': 'Photo {i} of {n}',
      'unit.cm': 'cm',
      'order.items': 'Items',
      'order.delivery': 'Delivery',
      'order.payment': 'Payment',
      'order.track': 'Tracking number',
      'order.eta': 'Expected',
      'order.goods': 'Items',
      'order.assembly': 'Assembly',
      'order.lift': 'Carrying up',
      'order.discount': 'Discount',
      'order.shipping': 'Delivery',
      'order.total': 'Total',
      'order.again': 'Order again',
      'order.details': 'Order {n} details',
      'order.from': 'Placed {date}',
      'order.withAssembly': 'with assembly',
      'order.empty': 'No orders yet',
      'method.courier': 'Courier to your door',
      'method.pickup': 'Showroom collection',
      'pay.kaspi': 'Kaspi.kz',
      'pay.installment': '0-0-12 instalments',
      'pay.card': 'Card online',
      'pay.cash': 'On delivery',
      'logout': 'Demo: signing out will work once WooCommerce is connected',
      'order.code': 'Code for the driver:',
      'courier.title': 'Driver',
      'courier.active': 'Today',
      'courier.done': 'Delivered',
      'courier.empty': 'No orders',
      'courier.start': 'On my way',
      'courier.finish': 'Delivered it',
      'courier.call': 'Call',
      'courier.map': 'Open in 2GIS',
      'courier.collect': 'Collect from customer: {sum}',
      'courier.paid': 'Already paid',
      'courier.lift': 'Floor {n}, service lift',
      'courier.nolift': 'Floor {n}, no lift',
      'courier.assembly': 'Assembly needed',
      'courier.askcode': 'Ask the customer for the 4-digit code',
      'courier.badcode': 'The code does not match',
      'courier.delivered': '{n} delivered',
      'courier.started': '{n}: you are on the way',
      'courier.reset': 'Demo statuses reset',
      'copy.done': 'Copied'
    }
  };

  // Склонение «товар» для ru/en; в казахском форма одна
  function items(n) {
    if (lang === 'en') return n === 1 ? 'item' : 'items';
    if (lang === 'ru') {
      var m10 = n % 10, m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return 'товар';
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'товара';
      return 'товаров';
    }
    return 'тауар';
  }

  Shop.lang = lang;

  Shop.t = function (key, vars) {
    var str = (dict[lang] && dict[lang][key]) || dict.kk[key] || key;
    vars = vars || {};
    if (vars.n !== undefined && vars.items === undefined) vars.items = items(vars.n);
    return str.replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] !== undefined ? vars[k] : '';
    });
  };

  // 489000 → «489 000 ₸» (неразрывные пробелы)
  Shop.money = function (value) {
    var n = Math.round(Number(value) || 0);
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸';
  };

  // Название из объекта { kk, ru, en }
  Shop.pick = function (obj) {
    if (!obj || typeof obj === 'string') return obj || '';
    return obj[lang] || obj.kk || '';
  };

  Shop.escape = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // Картинка Unsplash нужного размера
  Shop.img = function (id, w, ar, extra) {
    return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&ar=' + (ar || '1:1') +
      '&w=' + w + '&q=75' + (extra || '');
  };
})();
