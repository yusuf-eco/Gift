import { CONFIG } from '../config.js';
import { state, waHref, openWA } from './whatsapp.js';

export function initForm() {
  const $ = id => document.getElementById(id);
  const citySel  = $('f-city');
  const colorSel = $('f-color');
  if (!citySel || !colorSel) return;

  CONFIG.cities.forEach(c => citySel.append(new Option(c, c)));
  CONFIG.colors.forEach(c => colorSel.append(new Option(c.name, c.id)));

  colorSel.value = state.color;
  if (localStorage.getItem('gift-name')) $('f-name').value = localStorage.getItem('gift-name');
  if (localStorage.getItem('gift-city')) citySel.value     = localStorage.getItem('gift-city');

  const sync = () => {
    state.name  = $('f-name')?.value.trim() || '';
    state.city  = citySel.value;
    state.color = colorSel.value;
    state.qty   = Math.max(1, parseInt($('f-qty')?.value) || 1);
    state.note  = $('f-note')?.value.trim() || '';
    if (state.name) localStorage.setItem('gift-name', state.name);
    if (state.city) localStorage.setItem('gift-city', state.city);
    // sync color selector with color grid
    document.querySelectorAll('.color-card').forEach(x =>
      x.setAttribute('aria-pressed', String(x.dataset.color === state.color))
    );
  };

  ['f-name','f-city','f-color','f-qty','f-note'].forEach(id =>
    $(id)?.addEventListener('change', sync)
  );

  $('order-form')?.addEventListener('submit', e => {
    e.preventDefault();
    sync();
    const err = $('form-error');
    if (err) err.hidden = true;
    const fail = msg => {
      if (!err) return;
      err.textContent = msg; err.hidden = false;
      err.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    if (state.name.length < 2) { fail('اكتب اسمك (حرفان على الأقل).'); $('f-name')?.focus(); return; }
    if (!state.city)            { fail('اختر مدينتك.');                 citySel?.focus();  return; }

    openWA(waHref(), 'order-form');
    window.dispatchEvent(new CustomEvent('gift:submit-order', { detail: { ...state } }));
  });
}
