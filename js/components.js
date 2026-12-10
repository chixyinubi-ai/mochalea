document.addEventListener("DOMContentLoaded", async function () {
  const isSubpage = window.location.pathname.includes("/pages/");
  const pathPrefix = isSubpage ? "../" : "";

  try {
    const headerResponse = await fetch(`${pathPrefix}components/header.html`);
    let headerHTML = await headerResponse.text();

    const footerResponse = await fetch(`${pathPrefix}components/footer.html`);
    let footerHTML = await footerResponse.text();

    /* Пути внутри компонентов исправляем до вставки в документ,
       чтобы браузер не запрашивал несуществующие адреса. */
    if (isSubpage) {
      headerHTML = headerHTML.split('src="img/').join('src="../img/');
      footerHTML = footerHTML.split('src="img/').join('src="../img/');
    }

    document.getElementById("header-placeholder").innerHTML = headerHTML;
    document.getElementById("footer-placeholder").innerHTML = footerHTML;

    if (isSubpage) {
      document.querySelectorAll(".header a, .footer a").forEach((a) => {
        const href = a.getAttribute("href");
        if (href) {
          if (href.startsWith("pages/")) {
            a.setAttribute("href", href.replace("pages/", ""));
          } else if (
            !href.startsWith("http") &&
            !href.startsWith("tel:") &&
            !href.startsWith("#") &&
            !href.startsWith("../")
          ) {
            a.setAttribute("href", "../" + href);
          }
        }
      });
    }
    initHeaderLogic();
  } catch (error) {
    console.error("Ошибка при загрузке компонентов:", error);
  }
});
function initHeaderLogic() {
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

  const headerSearch = document.getElementById("search-form");
  if (headerSearch) {
    const onSubpage = window.location.pathname.includes("/pages/");
    headerSearch.setAttribute("action", onSubpage ? "search.html" : "pages/search.html");
  }
  if (headerSearch) {
    const input = headerSearch.querySelector("input[name='q']");
    const params = new URLSearchParams(window.location.search);
    if (input && params.get("q")) input.value = params.get("q");
  }

  const selectTrigger = document.querySelector(".custom-select__trigger");
  const selectOptions = document.querySelectorAll(".custom-select__options li");

  if (selectTrigger && selectOptions.length > 0) {
    /* восстановить сохранённый город */
    if (typeof MokOrders !== "undefined") {
      const saved = MokOrders.city();
      if (saved) {
        const found = [...selectOptions].find((li) => li.textContent.trim() === saved);
        if (found) selectTrigger.querySelector("span").textContent = saved;
      }
    }

    selectOptions.forEach((option) => {
      option.addEventListener("click", function () {
        const selectedCity = this.textContent.trim();
        selectTrigger.querySelector("span").textContent = selectedCity;
        if (typeof MokOrders !== "undefined") MokOrders.saveCity(selectedCity);
      });
    });
  }

  initMobileMenu();
  if (typeof MokCart !== "undefined") MokCart.updateBadges();
}

function initMobileMenu() {
  const burger = document.getElementById("burger-toggle");
  const menu = document.getElementById("mobile-menu");
  const header = document.getElementById("site-header");

  if (!burger || !menu || !header) return;

  function closeMenu() {
    menu.classList.remove("is-open");
    header.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
    document.body.classList.remove("no-scroll");
    menu.hidden = true;
  }

  function openMenu() {
    menu.hidden = false;
    menu.classList.add("is-open");
    header.classList.add("menu-open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Закрыть меню");
    document.body.classList.add("no-scroll");
  }

  burger.setAttribute("aria-expanded", "false");

  burger.addEventListener("click", function () {
    if (menu.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 1023 && menu.classList.contains("is-open")) {
      closeMenu();
    }
  });
}
