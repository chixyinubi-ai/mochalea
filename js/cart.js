/* ==========================================================
   Корзина и избранное в localStorage (общие для всех страниц)
   ========================================================== */

const MokCart = (function () {
  const CART_KEY = "mokkalea-cart";
  const WISH_KEY = "mokkalea-wishlist";

  function readList(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {
      /* хранилище недоступно — работаем в памяти */
    }
  }

  /* Элементы корзины: массив { id, qty }.
     Старый формат (массив чисел) поддерживается. */
  function readCart() {
    return readList(CART_KEY).map(function (item) {
      if (typeof item === "number") return { id: item, qty: 1 };
      if (item && typeof item === "object" && item.id) {
        return { id: Number(item.id), qty: Math.max(1, Number(item.qty) || 1) };
      }
      return null;
    }).filter(Boolean);
  }

  function save(list) {
    writeList(CART_KEY, list);
    updateBadges();
    document.dispatchEvent(
      new CustomEvent("mok:cartchange", { detail: { ids: ids() } })
    );
  }

  function ids() {
    return readCart().map(function (i) {
      return i.id;
    });
  }

  function qtyOf(id) {
    const found = readCart().find(function (i) {
      return i.id === id;
    });
    return found ? found.qty : 0;
  }

  function setQty(id, qty) {
    const value = Math.max(1, Math.min(99, Number(qty) || 1));
    const list = readCart();
    const found = list.find(function (i) {
      return i.id === id;
    });
    if (found) found.qty = value;
    else list.push({ id: id, qty: value });
    save(list);
    return value;
  }

  function updateBadges() {
    const n = count();
    document.querySelectorAll(".cart-count").forEach(function (el) {
      el.textContent = n;
    });
  }

  function items() {
    if (typeof products === "undefined") return [];
    return readCart()
      .map(function (line) {
        const p = products.find(function (x) {
          return x.id === line.id;
        });
        if (!p) return null;
        const copy = Object.assign({}, p);
        copy.qty = line.qty;
        copy.sum = line.qty * p.price;
        return copy;
      })
      .filter(Boolean);
  }

  function add(id) {
    const list = readCart();
    const found = list.find(function (i) {
      return i.id === id;
    });
    if (found) {
      found.qty = Math.min(99, found.qty + 1);
    } else {
      list.push({ id: id, qty: 1 });
    }
    save(list);
  }

  function remove(id) {
    save(
      readCart().filter(function (i) {
        return i.id !== id;
      })
    );
  }

  function toggle(id) {
    const existed = readCart().some(function (i) {
      return i.id === id;
    });
    if (existed) remove(id);
    else add(id);
    return !existed;
  }

  function has(id) {
    return readCart().some(function (i) {
      return i.id === id;
    });
  }

  function clear() {
    save([]);
  }

  function count() {
    return readCart().reduce(function (sum, i) {
      return sum + i.qty;
    }, 0);
  }

  function total() {
    return items().reduce(function (sum, p) {
      return sum + p.price * p.qty;
    }, 0);
  }

  /* ---------- Избранное ---------- */
  function wishIds() {
    return readList(WISH_KEY);
  }

  function toggleWish(id) {
    const list = wishIds();
    const idx = list.indexOf(id);
    if (idx === -1) list.push(id);
    else list.splice(idx, 1);
    writeList(WISH_KEY, list);
    document.dispatchEvent(new CustomEvent("mok:wishchange"));
    return idx === -1;
  }

  function wishItems() {
    if (typeof products === "undefined") return [];
    return wishIds()
      .map(function (id) {
        return products.find(function (p) {
          return p.id === id;
        });
      })
      .filter(Boolean);
  }

  return {
    CART_KEY,
    ids,
    items,
    add,
    remove,
    toggle,
    has,
    setQty,
    qtyOf,
    clear,
    count,
    total,
    updateBadges,
    wishIds,
    toggleWish,
    wishItems,
  };
})();
