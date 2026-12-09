document.addEventListener("DOMContentLoaded", function () {
  const sumInput = document.getElementById("calc-sum");
  const zoneSelect = document.getElementById("calc-zone");
  const result = document.getElementById("calc-result");

  if (!sumInput || !zoneSelect || !result) return;

  const ZONES = {
    moscow: { price: 349, freeFrom: 3000 },
    region: { price: 299, freeFrom: 5000 },
    pickup: { price: 0, freeFrom: 0 },
  };

  const RUB = ' <span class="js-sum">₽</span>';

  function calc() {
    const sum = Math.max(0, parseInt(sumInput.value, 10) || 0);
    const zone = ZONES[zoneSelect.value] || ZONES.moscow;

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
  calc();
});
