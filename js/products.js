/* ================================================================
   KAMINSSSKYI — дані магазину.

   ЯК ДОДАТИ РІЧ:
   1. Покладіть фото в папку images (наприклад images/nike-1.jpg).
   2. Скопіюйте один блок { ... } у PRODUCTS і змініть поля.
      price: null      — покаже «Ціна в Telegram»
      size / condition: null — покаже «Уточнюйте»
   ЯК ПРИБРАТИ ПРОДАНЕ: видаліть блок товару (або поставте sold: true —
   річ лишиться на сайті з позначкою «Продано»).
   ================================================================ */

const SHOP = {
  name: "KAMINSSSKYI",
  manager: "andreykmn13",                              // кому пишуть замовлення
  channel: "https://t.me/kaminssskyi",
  reviews: "https://t.me/kaminssskyividguk",
  instagram: "https://instagram.com/kaminssskyi"
};

const PRODUCTS = [
  {
    id: "levis-monogram",
    brand: "Levi's",
    name: "Сорочка Monogram",
    type: "Сорочка з коротким рукавом",
    size: "M – L",
    condition: "Ідеальний",
    price: 300,
    photos: ["images/levis-1.jpg", "images/levis-2.jpg", "images/levis-3.jpg", "images/levis-4.jpg"],
    desc: "Сорочка з коротким рукавом і фірмовим монограм-принтом Levi's по всій поверхні. Нагрудна кишеня, ґудзики, оригінальна бирка."
  },
  {
    id: "stone-island-stripe",
    brand: "Stone Island",
    name: "Футболка в смужку",
    type: "Футболка",
    // ЗАГЛУШКА для перегляду: розмір, стан і ціну замінити на справжні
    size: "L",
    condition: "Дуже добрий",
    price: 400,
    photos: ["images/stone-1.jpg"],
    desc: "Смугаста футболка Stone Island з контрастною горловиною."
  }
];
