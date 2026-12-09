/* ==========================================================
   Общие обработчики карточек товара (корзина + избранное)
   Работает на любой странице, где есть .product-card
   ========================================================== */

document.addEventListener("click", function (e) {
  const addBtn = e.target.closest("[data-add]");
  if (addBtn && typeof MokCart !== "undefined") {
    const id = Number(addBtn.dataset.add);
    if (MokCart.has(id)) {
      addBtn.classList.add("is-added");
      addBtn.setAttribute("aria-pressed", "true");
      addBtn.textContent = "В корзине";
      window.location.href = "basket.html";
      return;
    }
    MokCart.add(id);
    addBtn.classList.add("is-added");
    addBtn.setAttribute("aria-pressed", "true");
    addBtn.textContent = "В корзине";
    return;
  }

  const wishBtn = e.target.closest("[data-wish]");
  if (wishBtn && typeof MokCart !== "undefined") {
    const id = Number(wishBtn.dataset.wish);
    const added = MokCart.toggleWish(id);
    wishBtn.classList.toggle("is-active", added);
    wishBtn.setAttribute("aria-pressed", String(added));
    document.dispatchEvent(
      new CustomEvent("mok:wishchange", { detail: { id, added } })
    );
  }
});

document.addEventListener("mok:cartchange", function () {
  document.querySelectorAll("[data-add]").forEach((btn) => {
    const inCart = MokCart.has(Number(btn.dataset.add));
    btn.classList.toggle("is-added", inCart);
    btn.setAttribute("aria-pressed", String(inCart));
    btn.textContent = inCart ? "В корзине" : "В корзину";
  });
});

document.addEventListener("DOMContentLoaded", function () {
  if (typeof MokCart !== "undefined") MokCart.updateBadges();
});
