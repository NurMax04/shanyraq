# Shañyraq — вёрстка интернет-магазина мебели

Статичная вёрстка (HTML + CSS + JS, без сборщиков и фреймворков) под последующую натяжку на WordPress + WooCommerce.
Три языка, у каждого свои страницы, цены в тенге.

**Просмотр:** откройте `index.html` двойным кликом или запустите локальный сервер (нужен для 404 и ссылок `/ru/`, `/en/`):

```
powershell -ExecutionPolicy Bypass -File serve.ps1      →  http://localhost:5190/
```

## Языки

| Язык | Папка | URL |
|---|---|---|
| Қазақша (основной, `x-default`) | корень | `/`, `/catalog.html` … |
| Русский | `ru/` | `/ru/`, `/ru/catalog.html` … |
| English | `en/` | `/en/`, `/en/catalog.html` … |

- В каждой папке те же 7 страниц; стили и скрипты общие (`ru/` и `en/` подключают `../assets/`).
- На каждой странице: `<html lang>`, свой `canonical`, полный набор `hreflang` (kk/ru/en/x-default), `og:locale`, `inLanguage` в JSON-LD.
- Переключатель языка `.lang-switch` (`css/common/lang-switch.css`): в шапке (`--header`) и в мобильном меню (`--nav`), ведёт на ту же страницу на другом языке.
- Тексты, которые выводит JS (тосты, ошибки, корзина, статусы заказов), — в `js/common/i18n.js`, язык берётся из `<html lang>`: `Shop.t('cart.added')`. Названия товаров — `name: {kk, ru, en}` в `products.js`.
- `404.html` в каждой языковой папке содержит `<base href="/">` (`/ru/`, `/en/`). Сервер должен отдавать 404 своей языковой папки (`ErrorDocument` / `error_page` по префиксу; `serve.ps1` делает так же).
- WordPress: **Polylang** или **WPML** в режиме «язык в каталоге», казахский — по умолчанию без префикса. Переключатель → `pll_the_languages(['raw' => 1])`, строки из `i18n.js` → `wp_localize_script` + `pll__()`.

## Страницы

| Файл | Страница | Шаблон WordPress / WooCommerce |
|---|---|---|
| `index.html` | Басты бет (главная) | `front-page.php` |
| `catalog.html` | Каталог | `woocommerce/archive-product.php` |
| `product.html` | Тауар беті (товар) | `woocommerce/single-product.php` |
| `cart.html` | Себет / рәсімдеу (корзина + оформление) | `woocommerce/cart/cart.php` + `woocommerce/checkout/form-checkout.php` |
| `account.html` | Жеке кабинет (заказы, отслеживание, профиль) | `woocommerce/myaccount/*` |
| `courier.html` | Кабинет курьера и сборщика (для сотрудников, `noindex`) | свой шаблон страницы, доступ только ролям `courier` и `assembler` |
| `404.html` | 404 | `404.php` |

Шапка и подвал одинаковые на всех страницах → `header.php` / `footer.php`. Карточка товара (`.product-card`) → `woocommerce/content-product.php`.

## Что специфично для мебели

- **Hero «комната»** — фото интерьера с точками на товарах (`home/hero.css`, `home/hero.js`). Точки заданы в процентах от кадра (`style="--x: 40%; --y: 70%"`), сцена держит пропорции 3:2, поэтому точки не съезжают на любом экране. В WP — ACF-повторитель «товар + x + y».
- **Размеры везде:** на карточке `Ш × Г × В`, в каталоге фильтр «Ширина до N см» и сортировка «Сначала компактные».
- **Чертёж и «пройдёт ли в дверь»** на странице товара (`product/dimensions.*`): SVG строится по размерам товара, проверка сравнивает ширину двери с меньшим из «глубина/высота» + 2 см упаковки.
- **Сборка** — опция у товара и у позиции в корзине (цена из поля `assembly`), **подъём на этаж** — в оформлении (лифт 3 000 ₸, без лифта 1 500 ₸ за этаж). В WC: сборка — атрибут/доп. опция товара, подъём — `WC()->cart->add_fee()`.
- **Статусы заказа:** Қабылданды → Жасалуда (изготавливается) → Жолда → Жеткізілді, или «Отменён».

## Кабинет курьера (`courier.html`)

Отдельный интерфейс для телефона без меню магазина: адрес, этаж и лифт, звонок и 2GIS, состав и сборка, сумма к получению.
«Выехал» → статус «В пути», клиент видит код в «Моих заказах»; «Доставил» требует этот код.

**Сборщик** (переключатель «Курьер / Сборщик» вверху, адрес `courier.html#assembler`): видит заказы со сборкой, когда мебель уже в пути или у клиента.
Флоу: «Начал сборку» → отметить каждый собранный товар (без отметок кнопка «Собрал» не сработает) → по желанию фото готовой работы → «Собрал».
Клиент в «Моих заказах» видит строку «Сборка: ожидает / собирается / собрано».
На WordPress: роль `assembler`, мета заказа `_assembly_status`, фото сохраняется в медиатеку и прикрепляется к заказу (в демо файл никуда не загружается).

Демо работает на localStorage в одном браузере. На WordPress нужно: роль `courier` (`add_role`), поле «курьер» в заказе (назначает менеджер),
шаблон страницы, где выводятся только заказы текущего курьера, смена статуса через REST/AJAX с проверкой роли и nonce,
код подтверждения создаётся и проверяется на сервере (в демо он вычисляется в браузере и защиты не даёт), отправка кода клиенту по SMS/WhatsApp.

## Структура

```
assets/
  css/
    common/   variables, reset, base, button, header, lang-switch, footer, breadcrumbs, form, product-card, toast
    home/     hero, categories, new-arrivals, editorial, benefits, newsletter
    catalog/  page-head, toolbar, filters, grid, pagination, seo-text
    product/  layout, gallery, info, details, dimensions, related, buy-bar
    cart/     layout, steps, cart-list, checkout, summary, success
    account/  layout, orders, timeline, track, profile
    404/      not-found
  js/
    common/   i18n, products (демо-данные), cart-store, account-store, phone (маска), toast, header, reveal
    home/     hero, newsletter
    catalog/  filters, toolbar
    product/  hydrate, gallery, options, details, dimensions, buy-bar
    cart/     cart-list, summary, checkout
    account/  timeline, tabs, orders, track, profile
_src/         исходники страниц для правок (см. ниже) — на хостинг не нужен
```

Один файл = одна секция (один BEM-блок). Порядок подключения: `common/*` → файлы страницы.

## BEM

`блок__элемент--модификатор`: `product-card__price-old`, `button--primary`, `lang-switch--nav`.
Состояния от JS — классы `is-*` (`is-open`, `is-visible`, `is-active`, `is-invalid`).

## Как править тексты: `_src/`

21 HTML-файл собирается из 7 шаблонов, чтобы не править одно и то же трижды:

- `_src/pages/*.html` — шаблоны страниц, перевод пишется прямо в тексте: `[[қазақша|русский|english]]`;
- `_src/partials/*.html` — шапка, подвал, карточка товара, общие `<head>` и скрипты;
- `_src/data/products.json` — товары (из него же генерируется `assets/js/common/products.js`);
- сборка: `powershell -ExecutionPolicy Bypass -File _src/build.ps1`.

Готовые HTML — обычная статика, сборщик для работы сайта не нужен. При натяжке на WP папка `_src` не используется.

## Подключение в WordPress (functions.php)

```php
add_action('wp_enqueue_scripts', function () {
    $uri = get_template_directory_uri() . '/assets';
    $common = ['variables', 'reset', 'base', 'button', 'header', 'lang-switch', 'footer', 'breadcrumbs', 'form', 'product-card', 'toast'];
    foreach ($common as $f) wp_enqueue_style("shanyraq-$f", "$uri/css/common/$f.css", [], '1.0');
    wp_enqueue_style('shanyraq-fonts', 'https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&family=Geologica:wght@400;500&display=swap', [], null);

    if (is_front_page()) {
        foreach (['hero', 'categories', 'new-arrivals', 'editorial', 'benefits', 'newsletter'] as $f)
            wp_enqueue_style("shanyraq-home-$f", "$uri/css/home/$f.css", [], '1.0');
        wp_enqueue_script('shanyraq-hero', "$uri/js/home/hero.js", [], '1.0', ['strategy' => 'defer']);
    }
    if (is_shop() || is_product_category()) { /* css/catalog/*.css + js/catalog/*.js */ }
    if (is_product())  { /* css/product/*.css + js/product/{gallery,options,details,dimensions,buy-bar}.js */ }
    if (is_cart() || is_checkout()) { /* css/cart/*.css */ }
    if (is_account_page()) { /* css/account/*.css + js/account/{timeline,orders}.js */ }
    if (is_404()) { wp_enqueue_style('shanyraq-404', "$uri/css/404/not-found.css"); }
});
```

Что заменяется при натяжке:
- `products.js`, `cart-store.js`, `account-store.js`, `js/cart/*.js`, `product/hydrate.js`, `account/tabs.js` — демо-логика. Корзину, купоны и заказы ведёт WooCommerce (или Store API `/wp-json/wc/store/v1/cart`).
- Фильтры каталога работают по `data-*` атрибутам карточек. В WP — фильтры WooCommerce (`?filter_color=…`, `?min_price=…`) или AJAX; ширину хранить в атрибуте товара `pa_width`.
- Размеры товара — стандартные поля WC «Габариты» (`get_width()`, `get_length()`, `get_height()`), чертёж строится из них же через `data-*`.
- Статус «Изготавливается» и «В пути» — свои статусы (`register_post_status('wc-production', …)`, `wc-shipped` + фильтр `wc_order_statuses`), даты этапов — из мета заказа (хук `woocommerce_order_status_changed`).
- Отслеживание: шорткод `[woocommerce_order_tracking]`; по умолчанию WC сверяет e-mail — для телефона нужен свой обработчик (`$order->get_billing_phone()`).

## Демо-данные для проверки

- Промокод: `SHANYRAQ10` (−10%).
- Отслеживание заказа: `SHN-104821` + `+7 701 234 56 78`.
- В кабинете 4 демо-заказа (во всех статусах); оформленный в корзине заказ тоже попадает в кабинет (localStorage).
- Товар по ссылке `product.html?id=jaz` и т. п. — статичная разметка страницы описывает Dala, остальные подставляет `hydrate.js` (только для демо).

## SEO

- Уникальные `title`/`description`, `canonical`, `hreflang`, Open Graph, Twitter Card.
- JSON-LD: `FurnitureStore` + `WebSite` с `SearchAction` (главная), `BreadcrumbList`, `CollectionPage` + `ItemList` + `FAQPage` (каталог), `Product` с размерами, `Offer`, доставкой и политикой возврата (товар).
- Семантика: один `h1`, `nav` с `aria-label`, хлебные крошки на `ol`, `address`, `dl`.
- Картинки: `srcset/sizes`, `width/height`, `loading="lazy"` везде, кроме главного фото (`preload` + `fetchpriority="high"`).
- `cart.html`, `account.html`, `404.html` — `noindex, follow`. Есть `robots.txt`, `sitemap.xml` (все языки с `xhtml:link`), `site.webmanifest`, `favicon.svg`.
- **Перед запуском** замените `https://example.kz` на реальный домен (в `_src/build.ps1` → пересобрать, плюс `robots.txt`, `sitemap.xml`). В WP это сделает Yoast / Rank Math.

## Дизайн

- Цвета: светлый «войлок» `#f6f6f3` / `#e9eae4`, сланцевые чернила `#1e2428`, кобальт `#2d46b9` (акцент и линии чертежей), лиственница `#a8743f`. Все токены — `css/common/variables.css`.
- Шрифты: **Geologica** (заголовки) + **Onest** (текст). У обоих есть все казахские буквы (ә, ғ, қ, ң, ө, ұ, ү, һ, і) и знак ₸. Unbounded не подошёл: в нём нет Ә Ғ Қ Ң Ө Ұ Ү Һ, браузер подставлял другой шрифт. Новый шрифт всегда проверяйте на этих буквах до подключения.
- Логотип — шаңырақ (венец юрты) в SVG, он же favicon.

## Фото

Unsplash (бесплатная лицензия), грузятся по ссылке с нужной обрезкой (`ar=1:1`, `ar=4:3`, крупные планы через `crop=focalpoint&fp-z=…`).
Для продакшна загрузите свои фото товаров в медиатеку WordPress.

## Анимации и доступность

Вступление hero (фото, панель, точки по очереди), появление при прокрутке (`data-reveal`), плавные аккордеоны, шторка фильтров, шкала заказа.
Всё отключается при `prefers-reduced-motion`. Видимый фокус, skip-link, `aria-expanded`/`aria-current`, управление с клавиатуры (галерея, вкладки кабинета), маска телефона.
