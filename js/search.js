document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("search-page-form");
  const input = document.getElementById("search-query");
  const grid = document.getElementById("search-grid");
  const empty = document.getElementById("search-empty");
  const statusEl = document.getElementById("search-status");
  const chips = document.getElementById("search-chips");
  const recentBox = document.getElementById("search-recent");
  const recentList = document.getElementById("search-recent-list");
  const clearBtn = document.getElementById("search-clear");

  const HISTORY_KEY = "mokkalea-search-history";
  const MAX_HISTORY = 6;

  if (!form || !grid) return;

  function readHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
    } catch (e) {
      /* без истории поиск работает */
    }
  }

  function pushHistory(query) {
    const q = query.trim();
    if (!q) return;
    const list = readHistory().filter((item) => item.toLowerCase() !== q.toLowerCase());
    list.unshift(q);
    writeHistory(list);
    renderRecent();
  }

  function renderRecent() {
    const list = readHistory();
    recentBox.hidden = list.length === 0;
    recentList.innerHTML = list
      .map(
        (q) =>
          '<button type="button" class="chip chip--ghost" data-chip="' +
          MokUtil.esc(q) +
          '">' +
          MokUtil.esc(q) +
          "</button>"
      )
      .join("");
  }

  /* синонимы: пользователь ищет "хомяк", а в каталоге "грызуны" */
  const ALIASES = {
    rodents: "хомяк хомячок мышь крыса дегу морская свинка кролик",
    cats: "кот кошка котёнок котенок",
    dogs: "пёс пес собака щенок щенок",
    birds: "птица попугай канарейка",
  };

  function matches(p, q) {
    const haystack = [
      p.title,
      p.desc,
      MokUtil.CATEGORY_TITLES[p.category],
      MokUtil.TYPE_TITLES[p.type],
      MokUtil.NEED_TITLES[p.need],
      ALIASES[p.category] || "",
    ]
      .join(" ")
      .toLowerCase();
    return q
      .split(/\s+/)
      .filter(Boolean)
      .every((word) => haystack.includes(word));
  }

  function run(query) {
    const q = query.trim().toLowerCase();
    input.value = query;

    if (!q) {
      grid.innerHTML = "";
      empty.hidden = true;
      statusEl.textContent = "Введите запрос или выберите подсказку выше.";
      return;
    }

    const found = products.filter((p) => matches(p, q));
    grid.innerHTML = found.map((p) => MokUtil.cardHtml(p, { wish: true })).join("");
    empty.hidden = found.length !== 0;
    statusEl.textContent = found.length
      ? "Найдено товаров: " + found.length + ' по запросу «' + query.trim() + "»"
      : "";
    MokCart.updateBadges();
  }

  function applyQueryFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") || "";
    if (q) {
      run(q);
      pushHistory(q);
    } else {
      run("");
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const q = input.value.trim();
    pushHistory(q);
    const url = new URL(window.location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    window.history.replaceState({}, "", url);
    run(q);
  });

  document.addEventListener("click", function (e) {
    const chip = e.target.closest("[data-chip]");
    if (!chip) return;
    input.value = chip.dataset.chip;
    form.dispatchEvent(new Event("submit"));
  });

  clearBtn.addEventListener("click", function () {
    writeHistory([]);
    renderRecent();
  });

  /* живой поиск с задержкой */
  let timer = null;
  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(() => run(input.value), 250);
  });

  renderRecent();
  applyQueryFromUrl();
});
