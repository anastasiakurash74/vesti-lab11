/* Vesti — ЛР11. Віджет «Вартість одного вдягання» (Cost per Wear).
   Vanilla JS, без jQuery. Код ізольований в IIFE: у window не з’являється жодної змінної.
   Захист на трьох рівнях: атрибути HTML (min, max, step, required), перевірка в JS до розрахунку,
   безпечне виведення (тільки textContent). Гроші рахуються в копійках (цілі числа). */
(function () {
  "use strict";

  const root = document.querySelector("[data-cpw]");
  if (!root) return; // віджета немає на сторінці — тихо виходимо, без TypeError

  // ---- Бізнес-правила ----
  const LIMITS = {
    price: { min: 1, max: 1000000 },
    discount: { min: 0, max: 95 },
    wears: { min: 1, max: 60 },
    months: { min: 1, max: 120 },
  };
  const NAME_MAX = 40;
  const NAME_RE = /^[\p{L}\p{N} .,'’()№\-]+$/u;
  // Догляд за річчю: ключ → гривень на місяць; підгонка — одноразово
  const CARE = { none: 0, home: 20, dry: 80 };
  const TAILOR_KOP = 35000;
  const GOOD_LIMIT = 50; // грн за вдягання: «дуже вигідно»
  const OK_LIMIT = 150; // грн за вдягання: «нормально»

  const MSG = {
    priceEmpty: "Вкажіть ціну речі.",
    priceBad: "Введіть число, наприклад 4500 або 1299.90.",
    priceRange: "Ціна має бути від 1 до 1 000 000 грн.",
    priceDec: "Ціна — не більше двох знаків після коми.",
    discountBad: "Знижка — ціле число від 0 до 95.",
    wearsEmpty: "Вкажіть, скільки разів на місяць носитимете.",
    wearsBad: "Вдягань на місяць — ціле число від 1 до 60.",
    monthsEmpty: "Вкажіть термін носіння в місяцях.",
    monthsBad: "Термін — ціле число від 1 до 120 місяців.",
    resaleBad: "Ціна перепродажу — число від 0 до ціни зі знижкою.",
    resaleHigh: "Перепродаж не може бути дорожчим за ціну зі знижкою.",
    careBad: "Оберіть варіант догляду зі списку.",
    nameBad: "Лише літери, цифри, пробіл і . , ’ - ( ) № — до 40 символів.",
  };

  // ---- Елементи (шукаємо всередині кореня віджета) ----
  const fields = {};
  const errors = {};
  ["name", "price", "discount", "wears", "months", "care", "tailor", "resale"].forEach((key) => {
    fields[key] = root.querySelector(`[data-cpw-field="${key}"]`);
    errors[key] = root.querySelector(`#cpw-${key}-error`);
  });
  const out = {
    result: root.querySelector('[data-cpw="result"]'),
    verdict: root.querySelector('[data-cpw="verdict"]'),
    discounted: root.querySelector('[data-cpw="discounted"]'),
    net: root.querySelector('[data-cpw="net"]'),
    extra: root.querySelector('[data-cpw="extra"]'),
    wears: root.querySelector('[data-cpw="wears"]'),
    note: root.querySelector('[data-cpw="note"]'),
  };
  const status = root.querySelector("#cpw-status");
  const touched = new Set();

  // Обов’язкові елементи: без них віджет не запускаємо
  if (!fields.price || !fields.wears || !fields.months || !out.result) return;

  // ---- Допоміжні функції ----
  const money = new Intl.NumberFormat("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatUAH = (kop) => `${money.format(kop / 100)} грн`;
  const clean = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

  function setError(key, message) {
    const input = fields[key];
    const box = errors[key];
    if (!input) return;
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (box) box.textContent = message || "";
  }

  // Читання числового поля: порожнє / нечислове / Infinity / NaN розрізняємо явно
  function readNumber(input) {
    if (!input) return { empty: true };
    if (input.validity && input.validity.badInput) return { bad: true };
    const raw = clean(input.value);
    if (raw === "") return { empty: true };
    const num = Number(raw.replace(",", "."));
    if (!Number.isFinite(num)) return { bad: true };
    return { num };
  }

  // ---- Перевірка кожного поля (повертає { value } або { error }) ----
  function checkPrice() {
    const r = readNumber(fields.price);
    if (r.empty) return { empty: true, error: MSG.priceEmpty };
    if (r.bad) return { error: MSG.priceBad };
    if (r.num < LIMITS.price.min || r.num > LIMITS.price.max) return { error: MSG.priceRange };
    if (Math.abs(r.num * 100 - Math.round(r.num * 100)) > 1e-6) return { error: MSG.priceDec };
    return { value: Math.round(r.num * 100) }; // копійки
  }
  function checkDiscount() {
    const r = readNumber(fields.discount);
    if (r.empty) return { value: 0 };
    if (r.bad || !Number.isInteger(r.num) || r.num < LIMITS.discount.min || r.num > LIMITS.discount.max)
      return { error: MSG.discountBad };
    return { value: r.num };
  }
  function checkInt(key, emptyMsg, badMsg) {
    const r = readNumber(fields[key]);
    if (r.empty) return { empty: true, error: emptyMsg };
    const { min, max } = LIMITS[key];
    if (r.bad || !Number.isInteger(r.num) || r.num < min || r.num > max) return { error: badMsg };
    return { value: r.num };
  }
  function checkResale(discountedKop) {
    const r = readNumber(fields.resale);
    if (r.empty) return { value: 0 };
    if (r.bad || r.num < 0 || r.num > LIMITS.price.max || Math.abs(r.num * 100 - Math.round(r.num * 100)) > 1e-6)
      return { error: MSG.resaleBad };
    const kop = Math.round(r.num * 100);
    if (discountedKop != null && kop > discountedKop) return { error: MSG.resaleHigh };
    return { value: kop };
  }
  // Select: значення має бути одним із відомих варіантів (захист від підміни в DevTools)
  function checkCare() {
    if (!fields.care) return { value: 0 };
    const key = fields.care.value;
    if (!Object.prototype.hasOwnProperty.call(CARE, key)) return { error: MSG.careBad };
    return { value: CARE[key] };
  }
  function checkName() {
    if (!fields.name) return { value: "" };
    const value = clean(fields.name.value);
    if (!value) return { value: "" };
    if (value.length > NAME_MAX || !NAME_RE.test(value)) return { error: MSG.nameBad };
    return { value };
  }

  function verdictFor(cpwKop) {
    const grn = cpwKop / 100;
    if (grn <= GOOD_LIMIT) return "Дуже вигідно: річ швидко «відпрацює» свою ціну.";
    if (grn <= OK_LIMIT) return "Нормально: вартість одного виходу помірна.";
    return "Дорого в розрахунку на вдягання. Подумайте, чи справді носитимете частіше.";
  }

  function showEmpty(note) {
    out.result.textContent = "—";
    out.verdict.textContent = "";
    out.discounted.textContent = "—";
    out.net.textContent = "—";
    if (out.extra) out.extra.textContent = "—";
    out.wears.textContent = "—";
    out.note.textContent = note || "";
  }

  // ---- Головна функція: перевірка → розрахунок → безпечне виведення ----
  function update() {
    const price = checkPrice();
    const discount = checkDiscount();
    const wears = checkInt("wears", MSG.wearsEmpty, MSG.wearsBad);
    const months = checkInt("months", MSG.monthsEmpty, MSG.monthsBad);
    const name = checkName();
    const care = checkCare();

    let discountedKop = null;
    if (price.value != null && discount.value != null) {
      discountedKop = Math.round((price.value * (100 - discount.value)) / 100);
    }
    const resale = checkResale(discountedKop);

    // Помилки показуємо тільки в полях, до яких користувачка вже торкалась
    const show = (key, res) => setError(key, touched.has(key) && res.error ? res.error : "");
    show("price", price);
    show("discount", discount);
    show("wears", wears);
    show("months", months);
    show("resale", resale);
    show("care", care);
    show("name", name);

    const hasError = [price, discount, wears, months, resale, name, care].some((r) => r.error);
    const incomplete = price.value == null || wears.value == null || months.value == null;

    if (hasError || incomplete) {
      showEmpty(
        hasError
          ? "Виправте підсвічені поля — і результат з’явиться."
          : "Заповніть ціну, кількість вдягань і термін носіння."
      );
      if (status) status.textContent = "";
      return;
    }

    const totalWears = wears.value * months.value;
    if (!Number.isFinite(totalWears) || totalWears <= 0) {
      showEmpty("Не вдалося порахувати: перевірте кількість вдягань.");
      return;
    }
    const extraKop = care.value * 100 * months.value + (fields.tailor && fields.tailor.checked ? TAILOR_KOP : 0);
    const netKop = discountedKop - resale.value + extraKop;
    const cpwKop = Math.round(netKop / totalWears);
    if (!Number.isFinite(cpwKop) || cpwKop < 0) {
      showEmpty("Не вдалося порахувати: перевірте введені дані.");
      return;
    }

    out.result.textContent = formatUAH(cpwKop);
    out.verdict.textContent = verdictFor(cpwKop);
    out.discounted.textContent = formatUAH(discountedKop);
    out.net.textContent = formatUAH(netKop);
    if (out.extra) out.extra.textContent = extraKop ? formatUAH(extraKop) : "—";
    out.wears.textContent = String(totalWears);
    out.note.textContent = name.value ? `Річ: ${name.value}` : ""; // тільки textContent
    if (status) status.textContent = `Вартість одного вдягання: ${formatUAH(cpwKop)}`;
  }

  // ---- Події ----
  Object.keys(fields).forEach((key) => {
    const input = fields[key];
    if (!input) return;
    input.addEventListener("input", () => {
      touched.add(key);
      update();
    });
    input.addEventListener("change", () => {
      touched.add(key);
      update();
    });
    input.addEventListener("blur", () => {
      touched.add(key);
      update();
    });
  });

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cpw-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-cpw-action");
    if (action === "reset") {
      Object.keys(fields).forEach((k) => {
        const f = fields[k];
        if (!f) return;
        if (f.type === "checkbox") f.checked = false;
        else f.value = k === "care" ? "none" : "";
      });
      touched.clear();
    } else if (action === "example") {
      const sample = { name: "Тренч бежевий", price: "4500", discount: "30", wears: "8", months: "12", care: "none", resale: "500" };
      Object.keys(sample).forEach((k) => fields[k] && (fields[k].value = sample[k]));
      if (fields.tailor) fields.tailor.checked = false;
      Object.keys(sample).forEach((k) => touched.add(k));
    }
    update();
  });

  const form = root.querySelector("#cpw-form");
  if (form) form.addEventListener("submit", (e) => e.preventDefault()); // Enter не перезавантажує сторінку

  update();
})();
