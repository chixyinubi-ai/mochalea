document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("product-grid");
  const countEl = document.getElementById("catalog-count");
  const emptyEl = document.getElementById("catalog-empty");
  const moreWrap = document.getElementById("catalog-more");
  const moreBtn = document.getElementById("show-more");
  const sortSelect = document.getElementById("sort-select");
  const filtersForm = document.getElementById("filters-form");

  if (!grid || typeof products === "undefined") return;

  const PAGE_SIZE = 8;
  let visibleCount = PAGE_SIZE;

  function selectedCategories() {
    return Array.from(
      filtersForm.querySelectorAll('input[name="cat"]:checked')
    ).map((el) => el.value);
  }

  function priceBounds() {
    const minRaw = parseInt(filtersForm.elements.priceMin.value, 10);
    const maxRaw = parseInt(filtersForm.elements.priceMax.value, 10);
    return {
      min: isNaN(minRaw) ? 0 : minRaw,
      max: isNaN(maxRaw) ? Infinity : maxRaw,
    };
  }

  function searchQuery() {
    const params = new URLSearchParams(window.location.search);
    return (params.get("q") || "").trim().toLowerCase();
  }

  function filteredProducts() {
    const cats = selectedCategories();
    const bounds = priceBounds();
    const q = searchQuery();

    return products.filter((p) => {
      if (cats.length && !cats.includes(p.category)) return false;
      if (p.price < bounds.min || p.price > bounds.max) return false;
      if (
        q &&
        !(
          p.title.toLowerCase().includes(q) ||
          (p.desc || "").toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }

  function sortedProducts(list) {
    const sorted = list.slice();
    switch (sortSelect.value) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "title-asc":
        sorted.sort((a, b) => a.title.localeCompare(b.title, "ru"));
        break;
      default:
        sorted.sort((a, b) => a.id - b.id);
    }
    return sorted;
  }

  function render() {
    const list = sortedProducts(filteredProducts());
    const shown = list.slice(0, visibleCount);

    grid.innerHTML = shown.map((p) => MokUtil.cardHtml(p)).join("");

    countEl.textContent = list.length
      ? "Найдено товаров: " + list.length
      : "Товаров не найдено";
    emptyEl.hidden = list.length !== 0;
    moreWrap.hidden = list.length <= visibleCount;

    MokCart.updateBadges();
  }

  filtersForm.addEventListener("change", function () {
    visibleCount = PAGE_SIZE;
    render();
  });

  filtersForm.addEventListener("input", function (e) {
    if (e.target.classList.contains("price-input")) {
      visibleCount = PAGE_SIZE;
      render();
    }
  });

  sortSelect.addEventListener("change", render);

  moreBtn.addEventListener("click", function () {
    visibleCount += PAGE_SIZE;
    render();
  });

  /* поиск в шапке открывает каталог, а на каталоге — фильтрует без перезагрузки */
  const headerSearch = document.getElementById("search-form");
  if (headerSearch) {
    headerSearch.addEventListener("submit", function (e) {
      e.preventDefault();
      const value = headerSearch.querySelector(".search-input").value.trim();
      const url = new URL(window.location.href);
      if (value) url.searchParams.set("q", value);
      else url.searchParams.delete("q");
      window.history.replaceState({}, "", url);
      visibleCount = PAGE_SIZE;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  render();
});
