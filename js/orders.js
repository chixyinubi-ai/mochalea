/* ==========================================================
   Заказы и профиль в localStorage
   ========================================================== */

const MokOrders = (function () {
  const ORDERS_KEY = "mokkalea-orders";
  const PROFILE_KEY = "mokkalea-profile";
  const ADDRESS_KEY = "mokkalea-addresses";
  const CITY_KEY = "mokkalea-city";

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function all() {
    const list = read(ORDERS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function create(payload) {
    if (typeof MokCart === "undefined") return null;
    const items = MokCart.items().map((p) => ({
      id: p.id,
      title: p.title,
      price: p.price,
      image: p.image,
      desc: p.desc || "",
      qty: p.qty || 1,
    }));
    if (!items.length) return null;

    const order = {
      number: "MK-" + Date.now().toString().slice(-8),
      date: new Date().toISOString(),
      status: "Собираем",
      total: items.reduce((s, i) => s + i.price * i.qty, 0),
      items: items,
      customer: (payload && payload.customer) || {},
      delivery: (payload && payload.delivery) || {},
    };

    const list = all();
    list.unshift(order);
    write(ORDERS_KEY, list);
    MokCart.clear();
    return order;
  }

  function find(number) {
    return all().find((o) => o.number === number) || null;
  }

  function setStatus(number, status) {
    write(
      ORDERS_KEY,
      all().map((o) => (o.number === number ? Object.assign({}, o, { status }) : o))
    );
  }

  function remove(number) {
    write(ORDERS_KEY, all().filter((o) => o.number !== number));
  }

  /* ---------- Профиль ---------- */
  function profile() {
    return read(PROFILE_KEY, {
      name: "",
      phone: "",
      email: "",
      address: "",
      pet: "",
      subscribed: false,
    });
  }

  function saveProfile(data) {
    write(PROFILE_KEY, Object.assign(profile(), data));
  }

  /* ---------- Адреса доставки ---------- */
  function addresses() {
    const list = read(ADDRESS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveAddress(address) {
    if (!address || !address.value) return addresses();
    const list = addresses().filter((a) => a.value !== address.value);
    list.unshift(address);
    const sliced = list.slice(0, 5);
    write(ADDRESS_KEY, sliced);
    return sliced;
  }

  /* ---------- Город доставки ---------- */
  function city() {
    try {
      return localStorage.getItem(CITY_KEY) || "Москва и МО";
    } catch (e) {
      return "Москва и МО";
    }
  }

  function saveCity(name) {
    if (!name) return;
    try {
      localStorage.setItem(CITY_KEY, name);
    } catch (e) {
      /* город не сохранится - работаем с текущим */
    }
    document.dispatchEvent(new CustomEvent("mok:citychange", { detail: { city: name } }));
  }

  return {
    all,
    create,
    find,
    setStatus,
    remove,
    profile,
    saveProfile,
    addresses,
    saveAddress,
    city,
    saveCity,
  };
})();
