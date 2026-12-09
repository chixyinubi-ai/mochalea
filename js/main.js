document.addEventListener("DOMContentLoaded", function () {
  const cards = document.querySelectorAll(".card-step");
  const stickyTops = [100, 147, 194, 241];

  if (cards.length > 0) {
    window.addEventListener("scroll", function () {
      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        const currentTop = stickyTops[index];

        if (rect.top <= currentTop) {
          let scrollProgress = (currentTop - rect.top) / 100;
          if (scrollProgress > 1) scrollProgress = 1;
          if (scrollProgress < 0) scrollProgress = 0;

          let scaleValue = 1 - scrollProgress * 0.05;
          card.style.transform = `scale(${scaleValue})`;
        } else {
          card.style.transform = "scale(1)";
        }
      });
    });
  }

  const searchToggle = document.getElementById("search-toggle");
  const searchForm = document.getElementById("search-form");

  if (searchToggle && searchForm) {
    searchToggle.addEventListener("click", function () {
      searchForm.classList.toggle("active");
      if (searchForm.classList.contains("active")) {
        searchForm.querySelector(".search-input").focus();
      }
    });
  }

  const selectTrigger = document.querySelector(".custom-select__trigger");
  const selectOptions = document.querySelectorAll(".custom-select__options li");

  if (selectTrigger && selectOptions.length > 0) {
    selectOptions.forEach((option) => {
      option.addEventListener("click", function () {
        const selectedCity = this.textContent;
        selectTrigger.querySelector("span").textContent = selectedCity;
      });
    });
  }
});
