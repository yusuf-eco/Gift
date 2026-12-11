import { CONFIG } from '../config.js';
import { state, buildMessage } from './whatsapp.js';

const RE = /[\u0600-\u06FF]/; // عربية أو أرقام
const nameRe = /^[\u0600-\u06FF\s]{3,60}$/;

export function initForm() {
  const $ = id => document.getElementById(id);
  // املأ القوائم
  const citySel = $('f-city'), colorSel = $('f-color'), pkgSel = $('f-pkg');
  CONFIG.cities.forEach(c => citySel.append(new Option(c, c)));
  CONFIG.colors.forEach(c => colorSel.append(new Option(c.name, c.id)));
  CONFIG.packages.forEach(p => pkgSel.append(new Option(`${p.name} — ${p.price} ${CONFIG.currency}`, p.id)));

  // قيم مبدئية من state
  colorSel.value = state.color;
  pkgSel.value = state.pkg;
  if (localStorage.getItem('gift-name')) $('f-name').value = localStorage.getItem('gift-name');

  const sync = () => {
    state.name = $('f-name').value.trim();
    state.city = citySel.value;
    state.color = colorSel.value;
    state.pkg = pkgSel.value;
    state.qty = Math.max(1, parseInt($('f-qty').value) || 1);
    state.customName = $('f-custom').value.trim();
    localStorage.setItem('gift-name', state.name);
  };
  ['f-name', 'f-city', 'f-color', 'f-pkg', 'f-qty', 'f-custom'].forEach(id => $(id).addEventListener('change', sync));

  $('order-form').addEventListener('submit', e => {
    e.preventDefault();
    sync();
    const err = $('form-error');
    err.hidden = true;
    const fail = msg => { err.textContent = msg; err.hidden = false; };
    if (!nameRe.test(state.name)) { fail('اكتب اسمك الكامل بالعربية (3 أحرف على الأقل).'); $('f-name').setAttribute('aria-invalid', 'true'); return; }
    if (!state.city) { fail('اختر مدينتك.'); citySel.setAttribute('aria-invalid', 'true'); return; }
    $('f-name').removeAttribute('aria-invalid');

    window.dispatchEvent(new CustomEvent('gift:submit-order', { detail: { ...state } }));
    const url = `https://wa.me/${CONFIG.whatsapp.number}?text=${buildMessage()}`;
    window.open(url, '_blank', 'noopener');
  });
}
