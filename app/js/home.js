const menuToggle = document.querySelector('.menu-toggle');
const siteMenu = document.querySelector('#site-menu');
const callbackDialog = document.querySelector('#callback');
const callbackForm = document.querySelector('#callback-form');
const callbackName = callbackForm.elements.name;
const callbackNameError = document.querySelector('#callback-name-error');
const callbackPhone = callbackForm.elements.phone;
const callbackPhoneError = document.querySelector('#callback-phone-error');

function setMenuOpen(open) {
  siteMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false');
});

siteMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.querySelectorAll('[data-callback]').forEach((button) => {
  button.addEventListener('click', () => callbackDialog.showModal());
});

callbackDialog.querySelector('.close-dialog').addEventListener('click', () => {
  callbackDialog.close();
});

function normalizePhone(value) {
  const phone = value.trim();
  if (!/^\+?\d(?:[\d\s.-]*\d)?$/.test(phone.replace(/\((\d+)\)/g, '$1'))) {
    return null;
  }

  const digits = phone.replace(/\D/g, '');
  if (phone.startsWith('+')) {
    if (digits.startsWith('996')) {
      return /^996[1-9]\d{8}$/.test(digits) ? '+' + digits : null;
    }
    return /^[1-9]\d{7,14}$/.test(digits) ? '+' + digits : null;
  }

  if (/^996[1-9]\d{8}$/.test(digits)) {
    return '+' + digits;
  }

  return /^0?[1-9]\d{8}$/.test(digits) ? '+996' + digits.slice(-9) : null;
}

function showFieldError(field, feedback, message) {
  feedback.textContent = message;
  field.classList.toggle('is-invalid', Boolean(message));
  field.setAttribute('aria-invalid', String(Boolean(message)));
}

callbackName.addEventListener('input', () => {
  if (callbackNameError.textContent && callbackName.value.trim()) {
    showFieldError(callbackName, callbackNameError, '');
  }
});

const disallowedPhoneCharacter = /[^\d+\s().-]/;

callbackPhone.addEventListener('beforeinput', (event) => {
  if (event.inputType === 'insertText' && event.data?.length === 1 && disallowedPhoneCharacter.test(event.data)) {
    event.preventDefault();
  }
});

callbackPhone.addEventListener('input', () => {
  const value = callbackPhone.value;
  const stripInvalid = (text) => text.replace(new RegExp(disallowedPhoneCharacter.source, 'g'), '');
  const sanitized = stripInvalid(value);
  if (value !== sanitized) {
    const start = stripInvalid(value.slice(0, callbackPhone.selectionStart)).length;
    const end = stripInvalid(value.slice(0, callbackPhone.selectionEnd)).length;
    callbackPhone.value = sanitized;
    callbackPhone.setSelectionRange(start, end);
  }

  if (callbackPhoneError.textContent && normalizePhone(callbackPhone.value)) {
    showFieldError(callbackPhone, callbackPhoneError, '');
  }
});

callbackForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = callbackName.value.trim();
  const phone = normalizePhone(callbackPhone.value);

  showFieldError(callbackName, callbackNameError, name ? '' : 'Введите ваше имя.');
  showFieldError(callbackPhone, callbackPhoneError, phone ? '' : 'Введите корректный номер, например +996 555 123 456.');

  if (!name || !phone) {
    (name ? callbackPhone : callbackName).focus();
    return;
  }

  const subject = encodeURIComponent('Запрос обратного звонка');
  const body = encodeURIComponent(['Здравствуйте! Прошу перезвонить.', '', 'Имя: ' + name, 'Телефон: ' + phone].join('\n'));
  window.location.href = 'mailto:balkan.kgz@gmail.com?subject=' + subject + '&body=' + body;
});
