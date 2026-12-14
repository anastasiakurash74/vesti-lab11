/* Vesti — ЛР9. Клієнтська валідація форми зворотного зв'язку (Vanilla JS, без бібліотек).
   Події: input (оновлення стану), blur (фінальна перевірка поля), submit (перевірка всіх полів). */
(function () {
  'use strict';

  /* ---------- RegEx ---------- */
  // email: ^ початок, + один або більше, \. крапка, {2,} мінімум 2 літери в домені, $ кінець
  const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  // телефон: +380 і рівно 9 цифр, без пробілів, дужок, дефісів і літер
  const REGEX_PHONE = /^\+380\d{9}$/;

  const form = document.getElementById('feedbackForm');
  if (!form) return;

  const modal = document.getElementById('successModal');
  const modalClose = document.getElementById('modalClose');
  const submitBtn = document.getElementById('submitBtn');
  const statusEl = document.getElementById('formStatus');

  const fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    message: document.getElementById('message'),
    agree: document.getElementById('agree'),
  };

  // Помилки показуємо лише після взаємодії з полем (touched) або спроби надіслати форму
  const touched = {};
  let isSubmitting = false;
  let lastFocus = null;

  /* ---------- UI-функції ---------- */
  function errEl(id) { return document.getElementById(id + 'Error'); }
  function okEl(id) { return form.querySelector('[data-ok="' + id + '"]'); }

  function clearError(id) {
    const el = fields[id];
    const err = errEl(id);
    el.classList.remove('border-red-500', 'border-green-600');
    el.setAttribute('aria-invalid', 'false');
    err.textContent = '';
    err.classList.add('hidden');
    const ok = okEl(id);
    if (ok) ok.classList.add('hidden');
  }

  function showError(id, message) {
    clearError(id);
    const el = fields[id];
    el.classList.add('border-red-500');
    el.setAttribute('aria-invalid', 'true');
    const err = errEl(id);
    err.textContent = message;
    err.classList.remove('hidden');
  }

  function showSuccess(id) {
    clearError(id);
    if (id === 'agree') return; // для чекбокса достатньо прибрати помилку
    fields[id].classList.add('border-green-600');
    const ok = okEl(id);
    if (ok) ok.classList.remove('hidden');
  }

  /* ---------- Валідатори: повертають текст помилки або '' ---------- */
  function validateName() {
    const v = fields.name.value.trim();
    if (!v) return 'Вкажіть ім’я.';
    if (v.length < 2) return 'Ім’я має містити щонайменше 2 символи.';
    return '';
  }
  function validateEmail() {
    const v = fields.email.value.trim();
    if (!v) return 'Вкажіть email.';
    if (!REGEX_EMAIL.test(v)) return 'Введіть коректний email, наприклад name@example.com.';
    return '';
  }
  function validatePhone() {
    const v = fields.phone.value.replace(/\s+/g, ''); // пробіли перед перевіркою прибираємо
    if (!v) return 'Вкажіть телефон.';
    if (!REGEX_PHONE.test(v)) return 'Телефон має бути у форматі +380XXXXXXXXX (9 цифр після +380).';
    return '';
  }
  function validateMessage() {
    const v = fields.message.value.trim();
    if (!v) return 'Напишіть повідомлення.';
    if (v.length < 10) return 'Повідомлення має містити щонайменше 10 символів.';
    return '';
  }
  function validateAgreement() {
    return fields.agree.checked ? '' : 'Потрібна згода на обробку даних.';
  }

  const validators = {
    name: validateName, email: validateEmail, phone: validatePhone,
    message: validateMessage, agree: validateAgreement,
  };

  /** Перевіряє одне поле і оновлює його стан. Повертає true, якщо поле коректне. */
  function checkField(id) {
    const message = validators[id]();
    if (message) { showError(id, message); return false; }
    showSuccess(id);
    return true;
  }

  /* ---------- Телефон: допомога користувачу без агресивного блокування ---------- */
  // 0501234567 -> +380501234567; пробіли, дужки, дефіси прибираються. Про зміну повідомляємо у статусі.
  function normalizePhone() {
    const raw = fields.phone.value;
    if (!raw.trim()) return;
    const compact = raw.replace(/[\s()\-]/g, '');
    let next = compact;
    if (/^0\d{9}$/.test(compact)) next = '+38' + compact;
    else if (/^380\d{9}$/.test(compact)) next = '+' + compact;
    if (next !== raw) {
      fields.phone.value = next;
      statusEl.textContent = 'Номер телефону приведено до формату ' + next + '.';
    }
  }

  /* ---------- Динамічна валідація: input та blur ---------- */
  Object.keys(fields).forEach(function (id) {
    const el = fields[id];
    const evt = id === 'agree' ? 'change' : 'input';
    el.addEventListener(evt, function () {
      // під час введення: якщо поле вже «торкались» — оновлюємо стан одразу
      if (touched[id]) checkField(id);
    });
    el.addEventListener('blur', function () {
      if (id === 'phone') normalizePhone();
      if (id === 'agree' && !touched[id]) { touched[id] = true; checkField(id); return; }
      if (el.value !== '' || touched[id]) { touched[id] = true; checkField(id); }
    });
  });

  /* ---------- Модальне вікно ---------- */
  function focusables() {
    return modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  }
  function openModal() {
    lastFocus = submitBtn; // після закриття фокус повертається на кнопку відправки
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('overflow-hidden');
    modalClose.focus();
  }
  function closeModal() {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.classList.remove('overflow-hidden');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (modal.classList.contains('hidden')) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'Tab') { // фокус не виходить за межі модального вікна
      const f = focusables();
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Submit ---------- */
  form.addEventListener('submit', function (event) {
    event.preventDefault(); // без бекенду сторінку не перезавантажуємо
    if (isSubmitting) return; // захист від швидкого повторного натискання
    let firstInvalid = null;
    Object.keys(fields).forEach(function (id) {
      touched[id] = true;
      if (id === 'phone') normalizePhone();
      if (!checkField(id) && !firstInvalid) firstInvalid = fields[id];
    });
    if (firstInvalid) { // хоча б одне поле невалідне — не «надсилаємо»
      statusEl.textContent = 'Форму не надіслано: виправте помилки у полях.';
      firstInvalid.focus();
      return;
    }
    isSubmitting = true;
    submitBtn.disabled = true;
    // Імітація успішного надсилання (бекенду немає)
    setTimeout(function () {
      statusEl.textContent = 'Форма успішно пройшла клієнтську валідацію.';
      openModal();
      form.reset();
      Object.keys(fields).forEach(function (id) { touched[id] = false; clearError(id); });
      submitBtn.disabled = false;
      isSubmitting = false;
    }, 400);
  });
})();
