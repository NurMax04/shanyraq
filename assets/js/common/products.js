/* Демо-каталог. Генерируется из _src/data/products.json — правьте JSON и пересоберите. В WooCommerce не нужен: товары выводит WC. */
(function () {
  'use strict';
  var data = {
  "colors": {
    "cognac":  { "hex": "#9a5a2e", "name": { "kk": "Коньяк", "ru": "Коньяк", "en": "Cognac" } },
    "graphite":{ "hex": "#3b3d40", "name": { "kk": "Графит", "ru": "Графит", "en": "Graphite" } },
    "sand":    { "hex": "#c9b79c", "name": { "kk": "Құм түсі", "ru": "Песочный", "en": "Sand" } },
    "emerald": { "hex": "#1f5446", "name": { "kk": "Зүмірет", "ru": "Изумрудный", "en": "Emerald" } },
    "ochre":   { "hex": "#c08a2b", "name": { "kk": "Охра", "ru": "Охра", "en": "Ochre" } },
    "ink":     { "hex": "#2a3146", "name": { "kk": "Қаракөк", "ru": "Тёмно-синий", "en": "Ink blue" } },
    "sky":     { "hex": "#9eb6c9", "name": { "kk": "Аспан көк", "ru": "Небесный", "en": "Sky blue" } },
    "rose":    { "hex": "#d6a9a9", "name": { "kk": "Раушан", "ru": "Пудровый", "en": "Rose" } },
    "grey":    { "hex": "#9a9c9e", "name": { "kk": "Сұр", "ru": "Серый", "en": "Grey" } },
    "mustard": { "hex": "#d9a23b", "name": { "kk": "Қыша сары", "ru": "Горчичный", "en": "Mustard" } },
    "olive":   { "hex": "#6b7046", "name": { "kk": "Зәйтүн", "ru": "Оливковый", "en": "Olive" } },
    "beige":   { "hex": "#d8cbb5", "name": { "kk": "Беж", "ru": "Бежевый", "en": "Beige" } },
    "black":   { "hex": "#222222", "name": { "kk": "Қара", "ru": "Чёрный", "en": "Black" } },
    "white":   { "hex": "#f4f4f1", "name": { "kk": "Ақ", "ru": "Белый", "en": "White" } },
    "oak":     { "hex": "#c49a6c", "name": { "kk": "Емен", "ru": "Дуб", "en": "Oak" } },
    "walnut":  { "hex": "#6e4a32", "name": { "kk": "Жаңғақ", "ru": "Орех", "en": "Walnut" } },
    "linen":   { "hex": "#d9d2c3", "name": { "kk": "Зығыр", "ru": "Лён", "en": "Linen" } },
    "milk":    { "hex": "#ece5d6", "name": { "kk": "Сүт түсі", "ru": "Молочный", "en": "Milk" } },
    "stone":   { "hex": "#8d8a80", "name": { "kk": "Тас сұр", "ru": "Каменный", "en": "Stone" } },
    "rust":    { "hex": "#b9562e", "name": { "kk": "Тот түсі", "ru": "Терракотовый", "en": "Rust" } },
    "brass":   { "hex": "#b8964f", "name": { "kk": "Жез", "ru": "Латунь", "en": "Brass" } }
  },
  "categories": {
    "sofas":     { "kk": "Дивандар", "ru": "Диваны", "en": "Sofas" },
    "armchairs": { "kk": "Креслолар", "ru": "Кресла", "en": "Armchairs" },
    "chairs":    { "kk": "Орындықтар", "ru": "Стулья", "en": "Chairs" },
    "tables":    { "kk": "Үстелдер", "ru": "Столы", "en": "Tables" },
    "beds":      { "kk": "Төсектер", "ru": "Кровати", "en": "Beds" },
    "storage":   { "kk": "Сөрелер мен шкафтар", "ru": "Стеллажи и шкафы", "en": "Storage" },
    "lighting":  { "kk": "Шамдар", "ru": "Освещение", "en": "Lighting" }
  },
  "products": [
    {
      "id": "dala", "img": "1540574163026-643ea20ade25", "category": "sofas", "room": "living", "material": "leather",
      "price": 489000, "oldPrice": 549000, "isNew": false, "assembly": 15000,
      "dims": { "w": 228, "d": 96, "h": 84 }, "colors": ["cognac", "graphite", "sand"],
      "name": { "kk": "Dala үш орындық диваны", "ru": "Диван Dala трёхместный", "en": "Dala three-seat sofa" },
      "desc": { "kk": "Қайың қаңқасы мен өсімдік илеуіндегі былғары. Отырғыштары тығыз, арқасы жұмсақ.", "ru": "Каркас из берёзы и кожа растительного дубления. Плотное сиденье, мягкая спинка.", "en": "Birch frame and vegetable-tanned leather. A firm seat and a soft back." },
      "alt": { "kk": "Жарық бөлмедегі коньяк түсті былғары диван", "ru": "Кожаный диван цвета коньяк в светлой комнате", "en": "Cognac leather sofa in a bright room" }
    },
    {
      "id": "jaz", "img": "1555041469-a586c61ea9bc", "category": "sofas", "room": "living", "material": "velvet",
      "price": 359000, "oldPrice": null, "isNew": true, "assembly": 12000,
      "dims": { "w": 214, "d": 92, "h": 80 }, "colors": ["emerald", "ochre", "ink"],
      "name": { "kk": "Jaz барқыт диваны", "ru": "Диван Jaz бархатный", "en": "Jaz velvet sofa" },
      "desc": { "kk": "Тозуға төзімді барқыт, алынатын жастық қаптары, емен аяқтар.", "ru": "Износостойкий бархат, съёмные чехлы подушек, ножки из дуба.", "en": "Hard-wearing velvet, removable cushion covers, oak legs." },
      "alt": { "kk": "Жасыл барқыт диван", "ru": "Зелёный бархатный диван", "en": "Green velvet sofa" }
    },
    {
      "id": "kok", "img": "1484101403633-562f891dc89a", "category": "sofas", "room": "living", "material": "fabric",
      "price": 299000, "oldPrice": null, "isNew": false, "assembly": 10000,
      "dims": { "w": 200, "d": 90, "h": 86 }, "colors": ["sky", "grey"],
      "name": { "kk": "Kök диваны", "ru": "Диван Kök", "en": "Kök sofa" },
      "desc": { "kk": "Рогожка матасы, жайылатын механизмі бар: қонақ келгенде төсек болады.", "ru": "Рогожка и механизм раскладывания: диван становится спальным местом для гостей.", "en": "Woven upholstery with a pull-out mechanism that turns it into a guest bed." },
      "alt": { "kk": "Ақ қабырға алдындағы көгілдір диван", "ru": "Голубой диван у белой стены", "en": "Light blue sofa against a white wall" }
    },
    {
      "id": "alma", "img": "1567016432779-094069958ea5", "category": "sofas", "room": "living", "material": "velvet",
      "price": 279000, "oldPrice": null, "isNew": true, "assembly": 10000,
      "dims": { "w": 176, "d": 88, "h": 78 }, "colors": ["rust", "mustard"],
      "name": { "kk": "Alma екі орындық диваны", "ru": "Диван Alma двухместный", "en": "Alma two-seat sofa" },
      "desc": { "kk": "Шағын пәтерге арналған ықшам диван. Бір кісі көтере алады.", "ru": "Компактный диван для небольшой квартиры. Поднимает один человек.", "en": "A compact sofa for a small flat, light enough for one person to lift." },
      "alt": { "kk": "Терракота түсті екі орындық диван", "ru": "Терракотовый двухместный диван", "en": "Rust two-seat sofa" }
    },
    {
      "id": "bulut", "img": "1512212621149-107ffe572d2f", "category": "sofas", "room": "living", "material": "fabric",
      "price": 529000, "oldPrice": 589000, "isNew": false, "assembly": 18000,
      "dims": { "w": 286, "d": 180, "h": 82 }, "colors": ["milk", "stone"],
      "name": { "kk": "Bulut бұрыштық диваны", "ru": "Угловой диван Bulut", "en": "Bulut corner sofa" },
      "desc": { "kk": "Терең отырғыш, бұрышын оңға да, солға да қоюға болады.", "ru": "Глубокая посадка, угол ставится и слева, и справа.", "en": "Deep seat; the corner section fits on either side." },
      "alt": { "kk": "Беж түсті жұмсақ диван", "ru": "Бежевый мягкий диван", "en": "Beige soft sofa" }
    },
    {
      "id": "aspan", "img": "1611967164521-abae8fba4668", "category": "armchairs", "room": "living", "material": "fabric",
      "price": 149000, "oldPrice": null, "isNew": true, "assembly": 0,
      "dims": { "w": 82, "d": 80, "h": 78 }, "colors": ["sky", "rose", "grey"],
      "name": { "kk": "Aspan креслосы", "ru": "Кресло Aspan", "en": "Aspan armchair" },
      "desc": { "kk": "Дөңгелек пішінді кресло, букле матасы. Жиналған күйде жеткізіледі.", "ru": "Округлое кресло в ткани букле. Привозим в собранном виде.", "en": "A rounded armchair in bouclé, delivered fully assembled." },
      "alt": { "kk": "Көгілдір жұмсақ кресло", "ru": "Голубое мягкое кресло", "en": "Light blue soft armchair" }
    },
    {
      "id": "kun", "img": "1550226891-ef816aed4a98", "category": "armchairs", "room": "living", "material": "fabric",
      "price": 129000, "oldPrice": 152000, "isNew": false, "assembly": 0,
      "dims": { "w": 76, "d": 82, "h": 94 }, "colors": ["mustard", "olive"],
      "name": { "kk": "Kün креслосы", "ru": "Кресло Kün", "en": "Kün armchair" },
      "desc": { "kk": "Биік арқалы оқу креслосы, аяқтары — қатырылған емен.", "ru": "Кресло для чтения с высокой спинкой, ножки из тонированного дуба.", "en": "A high-back reading chair on stained oak legs." },
      "alt": { "kk": "Сары кресло мен шағын үстел", "ru": "Жёлтое кресло и столик", "en": "Yellow armchair with a side table" }
    },
    {
      "id": "tal", "img": "1598300042247-d088f8ab3a91", "category": "chairs", "room": "dining", "material": "fabric",
      "price": 54000, "oldPrice": null, "isNew": false, "assembly": 0,
      "dims": { "w": 50, "d": 56, "h": 86 }, "colors": ["grey", "beige"],
      "name": { "kk": "Tal орындығы", "ru": "Стул Tal", "en": "Tal chair" },
      "desc": { "kk": "Жұмсақ асхана орындығы, матасы дақ сіңірмейді.", "ru": "Мягкий обеденный стул, ткань не впитывает пятна.", "en": "An upholstered dining chair with stain-resistant fabric." },
      "alt": { "kk": "Сұр жұмсақ орындық", "ru": "Серый мягкий стул", "en": "Grey upholstered chair" }
    },
    {
      "id": "qara", "img": "1592078615290-033ee584e267", "category": "chairs", "room": "dining", "material": "wood",
      "price": 32000, "oldPrice": null, "isNew": false, "assembly": 0,
      "dims": { "w": 48, "d": 54, "h": 82 }, "colors": ["black", "white"],
      "name": { "kk": "Qara орындығы", "ru": "Стул Qara", "en": "Qara chair" },
      "desc": { "kk": "Пішінді отырғыш және емен аяқтар. Төртеуі бір-біріне қойылады.", "ru": "Анатомическое сиденье и ножки из дуба. Штабелируются по четыре.", "en": "A moulded seat on oak legs. Stacks four high." },
      "alt": { "kk": "Емен аяқты қара орындық", "ru": "Чёрный стул на дубовых ножках", "en": "Black chair on oak legs" }
    },
    {
      "id": "tobylgy", "img": "1503602642458-232111445657", "category": "chairs", "room": "dining", "material": "wood",
      "price": 38000, "oldPrice": null, "isNew": true, "assembly": 0,
      "dims": { "w": 40, "d": 40, "h": 75 }, "colors": ["oak"],
      "name": { "kk": "Tobylǵy бар орындығы", "ru": "Барный табурет Tobylǵy", "en": "Tobylǵy bar stool" },
      "desc": { "kk": "Тұтас еменнен, майлы балауызбен өңделген.", "ru": "Массив дуба, покрытие — масло с воском.", "en": "Solid oak with an oil-wax finish." },
      "alt": { "kk": "Көк фондағы емен бар орындығы", "ru": "Дубовый барный табурет на голубом фоне", "en": "Oak bar stool on a blue background" }
    },
    {
      "id": "dastarkhan", "img": "1533090481720-856c6e3c1fdc", "category": "tables", "room": "dining", "material": "wood",
      "price": 189000, "oldPrice": null, "isNew": false, "assembly": 8000,
      "dims": { "w": 110, "d": 110, "h": 75 }, "colors": ["white", "oak"],
      "name": { "kk": "Dastarkhan дөңгелек үстелі", "ru": "Круглый стол Dastarkhan", "en": "Dastarkhan round table" },
      "desc": { "kk": "Алты адамға арналған дөңгелек ас үстелі. Бетінде ыстыққа төзімді жабын.", "ru": "Круглый обеденный стол на шестерых. Столешница с термостойким покрытием.", "en": "A round dining table for six with a heat-resistant top." },
      "alt": { "kk": "Ақ дөңгелек үстел мен орындықтар", "ru": "Белый круглый стол со стульями", "en": "White round table with chairs" }
    },
    {
      "id": "tumar", "img": "1611486212557-88be5ff6f941", "category": "tables", "room": "living", "material": "wood",
      "price": 46000, "oldPrice": null, "isNew": false, "assembly": 0,
      "dims": { "w": 45, "d": 35, "h": 55 }, "colors": ["walnut", "oak"],
      "name": { "kk": "Tumar журнал үстелі", "ru": "Журнальный столик Tumar", "en": "Tumar side table" },
      "desc": { "kk": "Кітап сөресі бар шағын үстел, диван жанына сыяды.", "ru": "Столик с полкой для книг, встаёт у края дивана.", "en": "A small table with a book shelf that tucks beside the sofa." },
      "alt": { "kk": "Кітап сөресі бар ағаш үстел", "ru": "Деревянный столик с полкой для книг", "en": "Wooden side table with a book shelf" }
    },
    {
      "id": "tun", "img": "1582582621959-48d27397dc69", "category": "beds", "room": "bedroom", "material": "fabric",
      "price": 319000, "oldPrice": null, "isNew": true, "assembly": 14000,
      "dims": { "w": 176, "d": 214, "h": 120 }, "colors": ["linen", "grey"],
      "name": { "kk": "Tün төсегі 160×200", "ru": "Кровать Tün 160×200", "en": "Tün bed 160×200" },
      "desc": { "kk": "Тігілген жұмсақ бастық, көтергіш механизм және ішінде заттарға орын.", "ru": "Мягкое стёганое изголовье, подъёмный механизм и место для хранения.", "en": "A quilted headboard, a lift-up base and storage underneath." },
      "alt": { "kk": "Жұмсақ бастығы бар ақшыл төсек", "ru": "Светлая кровать с мягким изголовьем", "en": "Light bed with an upholstered headboard" }
    },
    {
      "id": "sagat", "img": "1499933374294-4584851497cc", "category": "storage", "room": "bedroom", "material": "wood",
      "price": 42000, "oldPrice": null, "isNew": false, "assembly": 0,
      "dims": { "w": 45, "d": 40, "h": 55 }, "colors": ["white", "walnut"],
      "name": { "kk": "Saǵat түнгі үстелі", "ru": "Прикроватная тумба Saǵat", "en": "Saǵat bedside table" },
      "desc": { "kk": "Тартпасы баяу жабылады, аяқтары еменнен.", "ru": "Ящик с доводчиком, ножки из дуба.", "en": "A soft-close drawer on oak legs." },
      "alt": { "kk": "Төсек жанындағы ақ түнгі үстел", "ru": "Белая прикроватная тумба у кровати", "en": "White bedside table next to a bed" }
    },
    {
      "id": "sore", "img": "1594026112284-02bb6f3352fe", "category": "storage", "room": "office", "material": "wood",
      "price": 68000, "oldPrice": null, "isNew": false, "assembly": 6000,
      "dims": { "w": 120, "d": 25, "h": 30 }, "colors": ["oak", "walnut"],
      "name": { "kk": "Söre ілмелі сөресі", "ru": "Навесная полка Söre", "en": "Söre wall shelf" },
      "desc": { "kk": "Жасырын бекіткіш, бір сөреге 25 кг дейін.", "ru": "Скрытый крепёж, до 25 кг на полку.", "en": "Hidden fixings, holds up to 25 kg per shelf." },
      "alt": { "kk": "Қабырғадағы ағаш сөрелер", "ru": "Деревянные полки на стене", "en": "Wooden shelves on a wall" }
    },
    {
      "id": "qoima", "img": "1595428774223-ef52624120d2", "category": "storage", "room": "office", "material": "wood",
      "price": 98000, "oldPrice": 115000, "isNew": false, "assembly": 9000,
      "dims": { "w": 80, "d": 35, "h": 190 }, "colors": ["oak", "white"],
      "name": { "kk": "Qoima кітап сөресі", "ru": "Стеллаж Qoima", "en": "Qoima bookcase" },
      "desc": { "kk": "Бес сөрелі биік стеллаж, қабырғаға бекітіледі.", "ru": "Высокий стеллаж на пять полок, крепится к стене.", "en": "A tall five-shelf bookcase that fixes to the wall." },
      "alt": { "kk": "Биік ағаш стеллаж", "ru": "Высокий деревянный стеллаж", "en": "Tall wooden bookcase" }
    },
    {
      "id": "shyraq", "img": "1507473885765-e6ed057f782c", "category": "lighting", "room": "office", "material": "metal",
      "price": 58000, "oldPrice": null, "isNew": false, "assembly": 0,
      "dims": { "w": 30, "d": 30, "h": 165 }, "colors": ["black", "brass"],
      "name": { "kk": "Shyraq еден шамы", "ru": "Торшер Shyraq", "en": "Shyraq floor lamp" },
      "desc": { "kk": "Бұрылатын плафон, жарығы жылы, E27 шамы.", "ru": "Поворотный плафон, тёплый свет, цоколь E27.", "en": "A swivelling shade, warm light, E27 bulb." },
      "alt": { "kk": "Ақ фондағы қара еден шамы", "ru": "Чёрный торшер на белом фоне", "en": "Black floor lamp on a white background" }
    }
  ]
};
  window.Shop = window.Shop || {};
  Shop.products = data.products;
  Shop.colors = data.colors;
  Shop.categories = data.categories;
})();
