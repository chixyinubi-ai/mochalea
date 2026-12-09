/* ==========================================================
   Утилиты: цены, даты, экранирование, пути к картинкам
   ========================================================== */

const MokUtil = (function () {
  const CATEGORY_TITLES = {
    cats: "Кошки",
    dogs: "Собаки",
    rodents: "Грызуны",
    birds: "Птицы",
  };

  const TYPE_TITLES = {
    food: "Корма",
    clothes: "Одежда",
    accessory: "Аксессуары",
    care: "Уход",
  };

  const NEED_TITLES = {
    wool: "Красивая шерсть",
    active: "Активность",
    digestion: "Пищеварение",
    weight: "Контроль веса",
  };

  function price(value) {
    return (
      Number(value).toLocaleString("ru-RU") +
      ' <span class="js-sum">₽</span>'
    );
  }

  function date(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function esc(str) {
    return String(str == null ? "" : str).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c]
    );
  }

  function img(src) {
    if (!src) return "";
    if (/^(https?:|data:|\.\.\/|\.\/|\/)/.test(src)) return src;
    return "../" + src;
  }

  function find(id) {
    if (typeof products === "undefined") return null;
    return products.find((p) => p.id === Number(id)) || null;
  }

  function byType(type) {
    if (typeof products === "undefined") return [];
    return type ? products.filter((p) => p.type === type) : products.slice();
  }

  function cardHtml(p, options) {
    const opts = options || {};
    const inCart = typeof MokCart !== "undefined" && MokCart.has(p.id);
    const inWish = typeof MokCart !== "undefined" && MokCart.wishIds().includes(p.id);
    return `
      <article class="product-card" data-id="${p.id}">
        <div class="product-image">
          <img src="${img(p.image)}" alt="${esc(p.title)}" loading="lazy" />
          ${
            opts.wish
              ? `<button type="button" class="wish-btn ${
                  inWish ? "is-active" : ""
                }" data-wish="${p.id}" aria-label="В избранное" aria-pressed="${inWish}"><span class="wish-btn__icon" aria-hidden="true"></span></button>`
              : ""
          }
        </div>
        <h3 class="product-title">${esc(p.title)}</h3>
        <p class="product-desc">${esc(p.desc || "")}</p>
        <div class="product-price">${price(p.price)}</div>
        <button
          type="button"
          class="btn btn-primary product-add ${inCart ? "is-added" : ""}"
          data-add="${p.id}"
          aria-pressed="${inCart}"
        >${inCart ? "В корзине" : "В корзину"}</button>
      </article>`;
  }

  return {
    CATEGORY_TITLES,
    TYPE_TITLES,
    NEED_TITLES,
    price,
    date,
    esc,
    img,
    find,
    byType,
    cardHtml,
  };
})();
