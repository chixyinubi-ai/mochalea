document.addEventListener("DOMContentLoaded", function () {
  let selectedPet = null;
  let selectedNeeds = [];

  const step1 = document.getElementById("step-1");
  const step2 = document.getElementById("step-2");
  const step3 = document.getElementById("step-3");

  const nextBtn1 = document.getElementById("next-btn-1");
  const backBtn2 = document.getElementById("back-btn-2");
  const nextBtn2 = document.getElementById("next-btn-2");
  const resultContainer = document.getElementById("result-container");

  // --- ШАГ 1: Выбор питомца ---
  const petCards = step1.querySelectorAll(".quiz-card");
  petCards.forEach((card) => {
    card.addEventListener("click", function () {
      petCards.forEach((c) => c.classList.remove("selected"));
      this.classList.add("selected");
      selectedPet = this.getAttribute("data-value");
      nextBtn1.disabled = false;
    });
  });

  nextBtn1.addEventListener("click", function () {
    step1.classList.remove("active");
    step2.classList.add("active");
  });

  // --- ШАГ 2: Выбор потребностей (можно несколько) ---
  const needCards = step2.querySelectorAll(".quiz-card");
  needCards.forEach((card) => {
    card.addEventListener("click", function () {
      this.classList.toggle("selected");
      const value = this.getAttribute("data-value");

      if (this.classList.contains("selected")) {
        selectedNeeds.push(value);
      } else {
        selectedNeeds = selectedNeeds.filter((item) => item !== value);
      }

      nextBtn2.disabled = selectedNeeds.length === 0;
    });
  });

  backBtn2.addEventListener("click", function () {
    step2.classList.remove("active");
    step1.classList.add("active");
  });

  nextBtn2.addEventListener("click", function () {
    step2.classList.remove("active");
    step3.classList.add("active");

    resultContainer.innerHTML = "";

    const recommendedProduct = products.find(
      (p) =>
        p.category === selectedPet &&
        p.type === "food" &&
        selectedNeeds.includes(p.need),
    );

    if (recommendedProduct) {
      resultContainer.innerHTML = `
        <div class="result-wrapper">
          <article class="result-card">
            <div class="product-image">
              <img src="${recommendedProduct.image}" alt="${recommendedProduct.title}" />
            </div>
            <h3 class="product-title">${recommendedProduct.title}</h3>
            <p class="product-desc">${recommendedProduct.desc}</p>
            <div class="product-price">${recommendedProduct.price} <span class="js-sum">₽</span></div>
          </article>
          
          <button
            type="button"
            class="btn btn-primary result-btn"
            data-add="${recommendedProduct.id}"
            aria-pressed="false"
          >В корзину</button>
        </div>
      `;
    } else {
      resultContainer.innerHTML =
        "<p>К сожалению, мы не нашли идеальный вариант. Посмотрите каталог.</p>";
    }
  });
});
