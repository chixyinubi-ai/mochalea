document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("hero-form");
  if (!form) return;

  const input = form.querySelector(".hero-input");
  const note = document.createElement("p");
  note.className = "hero-form__note";
  note.setAttribute("role", "status");
  form.insertAdjacentElement("afterend", note);

  function show(text, isError) {
    note.textContent = text;
    note.classList.toggle("is-error", Boolean(isError));
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const value = (input.value || "").trim();
    if (value.length < 8) {
      show("Укажите город, улицу и дом — например: Москва, ул. Ленина, 5", true);
      input.focus();
      return;
    }

    if (typeof MokOrders === "undefined") {
      show("Не удалось сохранить адрес: хранилище недоступно", true);
      return;
    }

    MokOrders.saveProfile({ address: value });
    MokOrders.saveAddress({ value: value, label: "С главной страницы" });

    show("Адрес сохранён — он подставится при оформлении заказа в личном кабинете.", false);
    input.value = value;
  });

  /* если адрес уже сохранён в профиле — подставляем его в поле */
  if (typeof MokOrders !== "undefined") {
    const saved = MokOrders.profile().address;
    if (saved && !input.value) input.value = saved;
  }
});
