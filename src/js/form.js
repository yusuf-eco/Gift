import { CONFIG } from '../config.js';
import { state, buildMessage, openWA, waHref } from './whatsapp.js';

const nameRe = /^[\u0600-\u06FF\s\w]{2,60}$/;

export function initForm() {
  const $ = id => document.getElementById(id);

  // ملء القوائم
  const citySel  = $('f-city');
  const colorSel = $('f-color');
  const pkgSel   = $('f-pkg');

  if (!citySel || !colorSel || !pkgSel) return;

  CONFIG.cities.forEach(c => citySel.append(new Option(c, c)));
  CONFIG.colors.forEach(c => colorSel.append(new Option(c.name, c.id)));
  CONFIG.packages.forEach(p => {
    const label = `${p.name} — ${p.price} ${CONFIG.currency}`;
    pkgSel.append(new Option(label, p.id));
  });

  // استعادة آخر قيم
  colorSel.value = state.color;
  pkgSel.value   = state.pkg;
  if (localStorage.getItem('gift-name')) $('f-name').value = localStorage.getItem('gift-name');
  if (localStorage.getItem('gift-city')) citySel.value = localStorage.getItem('gift-city');

  // مزامنة state
  const sync = () => {
    state.name       = $('f-name').value.trim();
    state.city       = citySel.value;
    state.color      = colorSel.value;
    state.pkg        = pkgSel.value;
    state.qty        = Math.max(1, parseInt($('f-qty').value) || 1);
    state.customName = $('f-custom').value.trim();
    // حفظ للاسترداد لاحقاً
    if (state.name) localStorage.setItem('gift-name', state.name);
    if (state.city) localStorage.setItem('gift-city', state.city);
  };

  ['f-name','f-city','f-color','f-pkg','f-qty','f-custom','f-note'].forEach(id => {
    $(id)?.addEventListener('change', sync);
    $(id)?.addEventListener('input', sync);
  });

  $('order-form').addEventListener('submit', e => {
    e.preventDefault();
    sync();

    const err = $('form-error');
    err.hidden = true;
    const fail = msg => {
      err.textContent = msg;
      err.hidden = false;
      err.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    // تحقق بسيط
    if (state.name.length < 2) {
      fail('اكتب اسمك (حرفان على الأقل).');
      $('f-name').focus();
      return;
    }
    if (!state.city || state.city === '') {
      fail('اختر مدينتك.');
      citySel.focus();
      return;
    }

    // ملاحظة اختيارية
    state.note = $('f-note')?.value.trim() || '';

    // فتح واتساب برسالة كاملة
    const href = waHref();
    openWA(href, 'order-form');

    window.dispatchEvent(new CustomEvent('gift:submit-order', { detail: { ...state } }));
  });
}
