document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("profile-form");
  const status = document.getElementById("profile-status");
  const nameEl = document.getElementById("profile-name");
  const hintEl = document.getElementById("profile-hint");
  const avatarEl = document.getElementById("profile-avatar");
  const ordersList = document.getElementById("orders-list");
  const ordersEmpty = document.getElementById("orders-empty");
  const ordersCount = document.getElementById("orders-count");
  const wishGrid = document.getElementById("wish-grid");
  const wishEmpty = document.getElementById("wish-empty");
  const addressBox = document.getElementById("profile-addresses");

  function initial() {
    return {
      name: "",
      phone: "",
      email: "",
      address: "",
      pet: "",
      subscribed: false,
    };
  }

  function fillForm() {
    const p = MokOrders.profile();
    form.elements.name.value = p.name || "";
    form.elements.phone.value = p.phone || "";
    form.elements.email.value = p.email || "";
    form.elements.address.value = p.address || "";
    form.elements.pet.value = p.pet || "";
    form.elements.subscribed.checked = Boolean(p.subscribed);
    renderHead(p);
  }

  function renderHead(p) {
    const name = (p.name || "").trim();
    nameEl.textContent = name || "Гость";
    avatarEl.textContent = name ? name.charAt(0).toUpperCase() : "М";
    const filled = [p.phone, p.email, p.address].filter(Boolean).length;
    hintEl.textContent = filled
      ? "Данные будут подставлены при оформлении заказа."
      : "Заполните данные — и мы подставим их при оформлении заказа.";
  }

  function orderCard(o) {
    const items = (o.items || [])
      .map((i) => {
        const qty = i.qty > 1 ? `<span class="order-item__qty">&times; ${i.qty}</span>` : "";
        return `
          <li class="order-item">
            <img src="${MokUtil.img(i.image)}" alt="" loading="lazy" />
            <span class="order-item__info">
              <span class="order-item__title">${MokUtil.esc(i.title)}</span>
              ${i.desc ? `<span class="order-item__desc">${MokUtil.esc(i.desc)}</span>` : ""}
            </span>
            <span class="order-item__price">${MokUtil.price(i.price)} ${qty}</span>
          </li>`;
      })
      .join("");

    return `
      <article class="order-card" data-order="${MokUtil.esc(o.number)}">
        <header class="order-card__head">
          <div>
            <span class="order-card__number">№ ${MokUtil.esc(o.number)}</span>
            <span class="order-card__date">${MokUtil.date(o.date)}</span>
          </div>
          <span class="order-status">${MokUtil.esc(o.status)}</span>
        </header>
        <ul class="order-items">${items}</ul>
        <footer class="order-card__foot">
          <span>Итого: <strong>${MokUtil.price(o.total)}</strong></span>
          <div class="order-card__actions">
            <button type="button" class="order-repeat" data-repeat="${MokUtil.esc(o.number)}">
              Повторить
            </button>
            <button type="button" class="order-delete" data-delete="${MokUtil.esc(o.number)}">
              Удалить
            </button>
          </div>
        </footer>
      </article>`;
  }

  function renderOrders() {
    const list = MokOrders.all();
    ordersList.innerHTML = list.map(orderCard).join("");
    ordersEmpty.hidden = list.length !== 0;
    ordersCount.textContent = list.length ? "Всего: " + list.length : "";
  }

  function renderWish() {
    const items = MokCart.wishItems();
    wishGrid.innerHTML = items.map((p) => MokUtil.cardHtml(p, { wish: true })).join("");
    wishEmpty.hidden = items.length !== 0;
  }

  function renderAddresses() {
    const list = MokOrders.addresses();
    if (!list.length) {
      addressBox.innerHTML = "";
      return;
    }
    addressBox.innerHTML =
      '<h3 class="profile-addresses__title">Последние адреса</h3><ul class="address-list">' +
      list
        .map(
          (a, idx) =>
            `<li><button type="button" class="address-item" data-address="${MokUtil.esc(
              a.value
            )}">${MokUtil.esc(a.value)}</button></li>`
        )
        .join("") +
      "</ul>";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: form.elements.email.value.trim(),
      address: form.elements.address.value.trim(),
      pet: form.elements.pet.value,
      subscribed: form.elements.subscribed.checked,
    };

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      status.textContent = "Проверьте e-mail.";
      status.classList.add("is-error");
      return;
    }

    MokOrders.saveProfile(data);
    if (data.address) MokOrders.saveAddress({ value: data.address, label: "Из профиля" });

    status.textContent = "Сохранено";
    status.classList.remove("is-error");
    renderHead(data);
    renderAddresses();
    setTimeout(() => (status.textContent = ""), 2500);
  });

  ordersList.addEventListener("click", function (e) {
    const delBtn = e.target.closest("[data-delete]");
    if (delBtn) {
      const num = delBtn.dataset.delete;
      if (window.confirm("Удалить заказ № " + num + "?")) {
        MokOrders.remove(num);
        renderOrders();
      }
      return;
    }

    const btn = e.target.closest("[data-repeat]");
    if (!btn) return;
    const order = MokOrders.find(btn.dataset.repeat);
    if (!order) return;
    (order.items || []).forEach((i) => MokCart.add(i.id));
    window.location.href = "basket.html";
  });

  addressBox.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-address]");
    if (!btn) return;
    form.elements.address.value = btn.dataset.address;
    form.dispatchEvent(new Event("submit"));
  });

  document.addEventListener("mok:wishchange", renderWish);

  fillForm();
  renderOrders();
  renderWish();
  renderAddresses();
});
