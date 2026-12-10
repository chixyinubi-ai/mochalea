document.addEventListener("DOMContentLoaded", function () {
  const sumInput = document.getElementById("calc-sum");
  const zoneSelect = document.getElementById("calc-zone");
  const result = document.getElementById("calc-result");

  if (!sumInput || !zoneSelect || !result) return;

  /* ставки по городам — те же, что в корзине */
  const CITY_RATES = {
    "Москва и МО": { price: 349, freeFrom: 3000 },
    "Санкт-Петербург и Ленобласть": { price: 299, freeFrom: 3000 },
    "Казань": { price: 299, freeFrom: 3500 },
    "Тверь": { price: 299, freeFrom: 3500 },
    "Нижний Новгород": { price: 399, freeFrom: 4000 },
    "Новосибирск": { price: 499, freeFrom: 5000 },
    "Екатеринбург": { price: 449, freeFrom: 4500 },
    "Краснодарский край": { price: 449, freeFrom: 4500 },
    "Ростов-на-Дону": { price: 399, freeFrom: 4000 },
    "Иркутск": { price: 549, freeFrom: 5000 },
  };

  const PICKUP = { price: 0, freeFrom: 0 };

  function cityZone() {
    const name = typeof MokOrders !== "undefined" ? MokOrders.city() : "Москва и МО";
    return CITY_RATES[name] || CITY_RATES["Москва и МО"];
  }

  const RUB = ' <span class="js-sum">₽</span>';

  function calc() {
    const sum = Math.max(0, parseInt(sumInput.value, 10) || 0);
    const zone = zoneSelect.value === "pickup" ? PICKUP : cityZone();

    let delivery = zone.price;
    if (zone.freeFrom && sum >= zone.freeFrom) delivery = 0;

    const deliveryText =
      delivery === 0 ? "бесплатно" : delivery.toLocaleString("ru-RU") + RUB;

    let hint = "";
    if (zoneSelect.value === "pickup") {
      hint = "Заберите в пункте выдачи через час";
    } else if (zone.freeFrom && sum >= zone.freeFrom) {
      hint = "Порог бесплатной доставки пройден";
    } else if (zone.freeFrom) {
      hint =
        "Сумма заказа " +
        sum.toLocaleString("ru-RU") +
        RUB +
        ' <span class="js-sep" aria-hidden="true"></span> до бесплатной доставки осталось ' +
        (zone.freeFrom - sum).toLocaleString("ru-RU") +
        RUB;
    }

    result.innerHTML =
      "Доставка: <strong>" +
      deliveryText +
      '</strong><br /><span class="calc__hint">' +
      hint +
      "</span>";
  }

  sumInput.addEventListener("input", calc);
  zoneSelect.addEventListener("change", calc);
  document.addEventListener("mok:citychange", calc);
  calc();
});
