/* ==========================================================
   Подбор количества корма по весу животного и сроку
   Формула: норма на 100 г живого веса в сутки × вес × дни
   ========================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("food-calc");
  const result = document.getElementById("food-calc-result");
  if (!form || !result) return;

  /* Нормы сухого корма, г на 100 г веса в сутки */
  const RATES = {
    cat: { low: 3.5, normal: 4.5, high: 5.5 },
    dog: { low: 3.0, normal: 4.0, high: 5.0 },
    rodent: { low: 6.0, normal: 8.0, high: 10.0 },
    bird: { low: 2.5, normal: 3.0, high: 3.5 },
  };

  const PET_TITLES = {
    cat: "кошки",
    dog: "собаки",
    rodent: "грызуна",
    bird: "птицы",
  };

  /* Максимальный вес покупки 150 кг */
  const MAX_TOTAL_KG = 150;

  const PACKS = [0.4, 0.9, 1.5, 2, 3, 5];

  /* Знак «·» не отображается в FoglihtenNo06 — рисуем SVG-иконку */
  const SEP = ' <span class="js-sep" aria-hidden="true"></span> ';

  function plural(n, one, few, many) {
    const abs = Math.abs(Math.round(n)) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return many;
    if (last > 1 && last < 5) return few;
    if (last === 1) return one;
    return many;
  }

  function setError(name, text) {
    const box = form.querySelector('[data-error-for="' + name + '"]');
    const field = form.elements[name];
    if (box) box.textContent = text || "";
    if (field) field.classList.toggle("is-invalid", Boolean(text));
  }

  function validate() {
    let ok = true;

    const weight = parseFloat(String(form.elements.weight.value).replace(",", "."));
    if (isNaN(weight) || weight < 0.1 || weight > 100) {
      setError("weight", "Введите вес от 0,1 до 100 кг");
      ok = false;
    } else {
      setError("weight", "");
    }

    const days = parseInt(form.elements.days.value, 10);
    if (isNaN(days) || days < 1 || days > 365) {
      setError("days", "Срок — от 1 до 365 дней");
      ok = false;
    } else {
      setError("days", "");
    }

    return ok;
  }

  function pickPackage(grams) {
    const kg = grams / 1000;
    for (let i = 0; i < PACKS.length; i++) {
      if (PACKS[i] >= kg) return PACKS[i];
    }
    return PACKS[PACKS.length - 1];
  }

  function packagePlan(totalKg) {
    const grams = totalKg * 1000;
    const packSize = pickPackage(grams);
    let packs = Math.ceil(totalKg / packSize);
    if (packs < 1) packs = 1;
    return { packSize, packs };
  }

  function calculate() {
    if (!validate()) return;

    const pet = form.elements.pet.value;
    const activity = form.elements.activity.value;
    const foodType = form.elements.foodType.value;
    const weight = parseFloat(String(form.elements.weight.value).replace(",", "."));
    const days = parseInt(form.elements.days.value, 10);

    const rate = RATES[pet][activity];
    const gramsPerDay = rate * weight * 10;
    let totalGrams = gramsPerDay * days;

    /* влажный корм примерно на 75% состоит из влаги */
    if (foodType === "wet") totalGrams = totalGrams * 3.5;

    let totalKg = totalGrams / 1000;
    let limited = false;
    if (totalKg > MAX_TOTAL_KG) {
      totalKg = MAX_TOTAL_KG;
      limited = true;
    }

    const plan = packagePlan(totalKg);

    const perDayText =
      Math.round(gramsPerDay) +
      " г в день" +
      SEP +
      (gramsPerDay / 1000).toFixed(2) +
      " кг в сутки";

    let html =
      '<div class="food-calc__answer">' +
      "Нужно купить <strong>" +
      totalKg.toFixed(1) +
      " кг</strong> " +
      (foodType === "wet" ? "влажного" : "сухого") +
      " корма" +
      "</div>" +
      '<div class="food-calc__details">' +
      "<span>Норма для " +
      PET_TITLES[pet] +
      " весом " +
      String(weight).replace(".", ",") +
      " кг: " +
      perDayText +
      "</span>" +
      "<span>На " +
      days +
      " " +
      plural(days, "день", "дня", "дней") +
      " советуем " +
      plan.packs +
      " " +
      plural(plan.packs, "упаковку", "упаковки", "упаковок") +
      " по " +
      plan.packSize +
      " кг</span>";

    if (limited) {
      html +=
        "<span class=\"food-calc__limit\">Больше 150 кг за раз не продаём — " +
        "купите остальное отдельным заказом.</span>";
    }

    html += "</div>";

    result.innerHTML = html;
    result.classList.add("is-filled");

    fillCatalog(pet);
  }

  /* Подсказываем каталогу: показать корм для выбранного животного */
  function fillCatalog(pet) {
    const map = { cat: "cats", dog: "dogs", rodent: "rodents", bird: "birds" };
    const value = map[pet];
    const box = document.querySelector('input[name="cat"][value="' + value + '"]');
    if (!box) return;
    document.querySelectorAll('input[name="cat"]').forEach(function (el) {
      el.checked = el === box;
    });
    box.dispatchEvent(new Event("change", { bubbles: true }));
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    calculate();
  });

  form.addEventListener("reset", function () {
    setTimeout(function () {
      result.innerHTML =
        '<span class="food-calc__placeholder">Результат появится здесь.</span>';
      result.classList.remove("is-filled");
      setError("weight", "");
      setError("days", "");
      document.querySelectorAll('input[name="cat"]').forEach(function (el) {
        el.checked = false;
      });
      const first = document.querySelector('input[name="cat"]');
      if (first) first.dispatchEvent(new Event("change", { bubbles: true }));
    }, 0);
  });

  form.addEventListener("input", function (e) {
    if (e.target.name === "weight" || e.target.name === "days") {
      setError(e.target.name, "");
    }
  });
});