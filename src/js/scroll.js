import { state } from './whatsapp.js';

// ينتقل لقسم الطلب ويحدد اللون اختياريًا
export function scrollToOrder(colorId) {
  if (colorId) {
    state.color = colorId;
    localStorage.setItem('gift-color', colorId);
    const sel = document.getElementById('f-color');
    if (sel) sel.value = colorId;
  }
  const orderSection = document.getElementById('order');
  if (!orderSection) return;
  orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => {
    const first = orderSection.querySelector('input:not([type=hidden]), select');
    if (first) first.focus();
  }, 650);
}
