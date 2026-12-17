import { CONFIG } from '../config.js';
import { scrollToOrder } from './scroll.js';

export const state = {
  color: localStorage.getItem('gift-color') || CONFIG.colors[0].id,
  qty:   1,
  name:  '',
  city:  '',
  note:  '',
};

export function selectedColor() {
  return CONFIG.colors.find(c => c.id === state.color) || CONFIG.colors[0];
}

export function buildMessage() {
  const color = selectedColor();
  const lines = [
    'السلام عليكم 🌙',
    '',
    'أريد طلب علبة أجمل هدية',
    `اللون: ${color.name}`,
    `الباقة: ${CONFIG.offer.name} — ${CONFIG.offer.price} ${CONFIG.currency}`,
    `الكمية: ${state.qty || 1}`,
    `الاسم: ${state.name || 'لم يُذكر'}`,
    `المدينة: ${state.city || 'لم تُذكر'}`,
    state.note ? `ملاحظة: ${state.note}` : null,
    'الدفع عند الاستلام ✅',
  ].filter(Boolean);

  const utms = new URLSearchParams(location.search);
  if (utms.toString()) lines.push(`مصدر: ${location.search}`);
  return encodeURIComponent(lines.join('\n'));
}

export function waHref(variant) {
  if (variant === 'bulk') {
    return `https://wa.me/${CONFIG.whatsapp.number}?text=${encodeURIComponent('السلام عليكم 🌙\nأريد عرض أسعار الجملة لهدايا أجمل هدية.')}`;
  }
  return `https://wa.me/${CONFIG.whatsapp.number}?text=${buildMessage()}`;
}

async function saveToSheet(data) {
  if (!CONFIG.googleSheetUrl) return;
  try {
    await fetch(CONFIG.googleSheetUrl, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timestamp: new Date().toISOString(), ...data }),
    });
  } catch { /* silent fail */ }
}

export function openWA(href, source = 'unknown') {
  // save to sheet
  saveToSheet({
    source, color: selectedColor().name,
    offer: CONFIG.offer.name, price: CONFIG.offer.price,
    name: state.name, city: state.city, qty: state.qty,
  });

  // Meta Pixel
  if (window.fbq) {
    window.fbq('track', 'Lead', {
      content_name: CONFIG.offer.name,
      currency: 'MAD',
      value: CONFIG.offer.price,
    });
    window.fbq('track', 'Contact');
  }

  window.dispatchEvent(new CustomEvent('gift:whatsapp-click', { detail: { source } }));
  window.open(href, '_blank', 'noopener,noreferrer');
}

const DIRECT = new Set(['bulk','float','mobile-bar','final','video-cta']);

export function bindWhatsAppButtons() {
  document.querySelectorAll('[data-wa]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const source  = btn.dataset.source  || '';
      const variant = btn.dataset.variant || '';

      if (variant === 'bulk' || DIRECT.has(source)) {
        openWA(waHref(variant || null), source);
      } else {
        // scroll to form first
        scrollToOrder(null);
      }
    });
  });
}
