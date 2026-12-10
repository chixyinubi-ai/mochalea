document.addEventListener("DOMContentLoaded", function () {
  const listEl = document.getElementById("basket-items");
  const layout = document.getElementById("basket-layout");
  const emptyEl = document.getElementById("basket-empty");
  const checkoutEl = document.getElementById("checkout");
  const doneEl = document.getElementById("order-done");
  const alsoWrap = document.getElementById("also");
  const alsoGrid = document.getElementById("also-grid");

  const countEl = document.getElementById("summary-count");
  const deliveryEl = document.getElementById("summary-delivery");
  const totalEl = document.getElementById("summary-total");
  const checkoutTotalEl = document.getElementById("checkout-total");
  const checkoutBtn = document.getElementById("checkout-btn");
  const cancelBtn = document.getElementById("cancel-checkout");
  const form = document.getElementById("checkout-form");

  /* условия доставки по городам */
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

  function currentRate() {
    const name = typeof MokOrders !== "undefined" ? MokOrders.city() : "Москва и МО";
    return CITY_RATES[name] || CITY_RATES["Москва и МО"];
  }

  function deliveryCost(subtotal) {
    if (!subtotal) return 0;
    const rate = currentRate();
    return subtotal >= rate.freeFrom ? 0 : rate.price;
  }

  function itemRow(p) {
    return `
      <article class="basket-item" data-id="${p.id}">
        <a href="catalog.html" class="basket-item__image">
          <img src="${MokUtil.img(p.image)}" alt="${MokUtil.esc(p.title)}" loading="lazy" />
        </a>
        <div class="basket-item__info">
          <h3 class="basket-item__title">${MokUtil.esc(p.title)}</h3>
          <p class="basket-item__desc">${MokUtil.esc(p.desc || "")}</p>
          <div class="qty" role="group" aria-label="Количество ${MokUtil.esc(p.title)}">
            <button type="button" class="qty__btn" data-qty="minus" data-id="${p.id}" aria-label="Уменьшить количество">−</button>
            <input
              type="number"
              class="qty__input"
              data-qty="input"
              data-id="${p.id}"
              value="${p.qty}"
              min="1"
              max="99"
              aria-label="Количество"
            />
            <button type="button" class="qty__btn" data-qty="plus" data-id="${p.id}" aria-label="Увеличить количество">+</button>
          </div>
        </div>
        <div class="basket-item__price">${MokUtil.price(p.sum)}</div>
        <button type="button" class="basket-item__remove" data-remove="${p.id}" aria-label="Удалить ${MokUtil.esc(p.title)}">
          Удалить
        </button>
      </article>`;
  }

  function subAndDelivery() {
    const subtotal = MokCart.total();
    return { subtotal, delivery: deliveryCost(subtotal) };
  }

  function render() {
    const items = MokCart.items();
    const { subtotal, delivery } = subAndDelivery();

    listEl.innerHTML = items.map(itemRow).join("");

    const isEmpty = items.length === 0;
    layout.hidden = isEmpty || !checkoutEl.hidden;
    emptyEl.hidden = !isEmpty || !doneEl.hidden;

    countEl.textContent = MokCart.count();
    deliveryEl.innerHTML = items.length
      ? delivery === 0
        ? "бесплатно"
        : MokUtil.price(delivery)
      : "—";
    totalEl.innerHTML = MokUtil.price(subtotal + delivery);
    checkoutTotalEl.innerHTML = MokUtil.price(subtotal + delivery);

    renderAlso(items);
  }

  function renderAlso(current) {
    const ids = new Set(current.map((p) => p.id));
    const pool = typeof products !== "undefined" ? products : [];
    const suggestions = pool.filter((p) => !ids.has(p.id)).slice(0, 4);
    alsoWrap.hidden = suggestions.length === 0;
    alsoGrid.innerHTML = suggestions.map((p) => MokUtil.cardHtml(p)).join("");
  }

  listEl.addEventListener("click", function (e) {
    const removeBtn = e.target.closest("[data-remove]");
    if (removeBtn) {
      MokCart.remove(Number(removeBtn.dataset.remove));
      render();
      return;
    }
    const qtyBtn = e.target.closest("[data-qty]");
    if (qtyBtn && qtyBtn.tagName === "BUTTON") {
      const id = Number(qtyBtn.dataset.id);
      const current = MokCart.qtyOf(id);
      MokCart.setQty(id, qtyBtn.dataset.qty === "plus" ? current + 1 : current - 1);
      updateRow(id);
      refreshTotals();
    }
  });

  listEl.addEventListener("change", function (e) {
    const input = e.target.closest(".qty__input");
    if (!input) return;
    const id = Number(input.dataset.id);
    MokCart.setQty(id, input.value);
    updateRow(id);
    refreshTotals();
  });

  function updateRow(id) {
    const line = MokCart.items().find(function (p) {
      return p.id === id;
    });
    const row = listEl.querySelector('[data-id="' + id + '"]');
    if (!row) return;
    if (!line) {
      row.remove();
      return;
    }
    const input = row.querySelector(".qty__input");
    if (input) input.value = line.qty;
    const priceEl = row.querySelector(".basket-item__price");
    if (priceEl) priceEl.innerHTML = MokUtil.price(line.sum);
  }

  function refreshTotals() {
    const items = MokCart.items();
    const { subtotal, delivery } = subAndDelivery();
    countEl.textContent = MokCart.count();
    deliveryEl.innerHTML = items.length
      ? delivery === 0
        ? "бесплатно"
        : MokUtil.price(delivery)
      : "—";
    totalEl.innerHTML = MokUtil.price(subtotal + delivery);
    checkoutTotalEl.innerHTML = MokUtil.price(subtotal + delivery);

    if (!items.length) {
      layout.hidden = true;
      emptyEl.hidden = false;
      return;
    }
  }

  document.addEventListener("mok:cartchange", render);
  document.addEventListener("mok:citychange", refreshTotals);

  checkoutBtn.addEventListener("click", function () {
    const prof = MokOrders.profile();
    form.elements.name.value = prof.name || "";
    form.elements.phone.value = prof.phone || "";
    form.elements.address.value = prof.address || "";
    checkoutEl.hidden = false;
    layout.hidden = true;
    checkoutEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  cancelBtn.addEventListener("click", function () {
    checkoutEl.hidden = true;
    layout.hidden = MokCart.items().length === 0;
  });

  function setError(name, text) {
    const box = form.querySelector('[data-error-for="' + name + '"]');
    const field = form.elements[name];
    if (box) box.textContent = text || "";
    if (field) field.classList.toggle("is-invalid", Boolean(text));
  }

  function validate() {
    let ok = true;

    const name = form.elements.name.value.trim();
    if (name.length < 2) {
      setError("name", "Укажите имя (минимум 2 символа)");
      ok = false;
    } else setError("name", "");

    const phone = form.elements.phone.value.trim();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("phone", "Введите телефон в формате +7 (999) 000-00-00");
      ok = false;
    } else setError("phone", "");

    const address = form.elements.address.value.trim();
    if (address.length < 8) {
      setError("address", "Укажите город, улицу и дом");
      ok = false;
    } else setError("address", "");

    return ok;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) {
      const firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const customer = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      pay: form.elements.pay.value,
    };
    const address = form.elements.address.value.trim();

    const order = MokOrders.create({ customer, delivery: { address } });
    if (!order) return;

    MokOrders.saveProfile({ name: customer.name, phone: customer.phone, address });
    MokOrders.saveAddress({ value: address, label: "Последний адрес" });

    checkoutEl.hidden = true;
    doneEl.hidden = false;
    layout.hidden = true;
    nothingHidden();
    document.getElementById("order-number").textContent = order.number;

    MokCart.updateBadges();
    render();
    doneEl.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  function nothingHidden() {
    emptyEl.hidden = true;
  }

  form.addEventListener("input", function (e) {
    if (e.target.name) setError(e.target.name, "");
  });

  render();
});
