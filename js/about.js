document.addEventListener("DOMContentLoaded", function () {
  const counter = document.getElementById("stat-orders");
  if (!counter) return;

  const target = MokOrders.all().length;
  if (!target) {
    counter.textContent = "0";
    return;
  }

  let current = 0;
  const step = Math.max(1, Math.ceil(target / 20));
  const timer = setInterval(function () {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    counter.textContent = String(current);
  }, 40);
});
