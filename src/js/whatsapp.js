import { CONFIG } from '../config.js';
import { scrollToOrder } from './scroll.js';

export const state = {
  color: localStorage.getItem('gift-color') || CONFIG.colors[0].id,
  pkg: 'deluxe',
  qty: 1,
  customName: '',
  name: '',
  city: '',
};

export function selectedColor() {
  return CONFIG.colors.find(c => c.id === state.color) || CONFIG.colors[0];
}

export function buildMessage(overrides = {}) {
  const s = { ...state, ...overrides };
  const color = CONFIG.colors.find(c => c.id === s.color) || CONFIG.colors[0];
  const pkg   = CONFIG.packages.find(p => p.id === s.pkg) || CONFIG.packages[1];
  const lines = [
    'السلام عليكم 🌙',
    '',
    'أريد طلب علبة أجمل هدية',
    `اللون: ${color.name}`,
    `الباقة: ${pkg.name} — ${pkg.price} ${CONFIG.currency}`,
    `الكمية: ${s.qty || 1}`,
    `الاسم للتخصيص: ${s.customName || 'لا'}`,
    `الاسم: ${s.name || 'لم يُذكر'}`,
    `المدينة: ${s.city || 'لم تُذكر'}`,
    'الدفع عند الاستلام ✅',
  ];
  const utms = new URLSearchParams(location.search);
  if (utms.toString()) lines.push(`مصدر الإعلان: ${location.search}`);
  return encodeURIComponent(lines.join('\n'));
}

export function waHref(overrides = {}) {
  if (overrides.variant === 'bulk') {
    return `https://wa.me/${CONFIG.whatsapp.number}?text=${encodeURIComponent('السلام عليكم 🌙\nأريد عرض أسعار الجملة لهدايا أجمل هدية (محلات/جمعيات/شركات).')}`;
  }
  return `https://wa.me/${CONFIG.whatsapp.number}?text=${buildMessage(overrides)}`;
}

// حفظ الطلب في Google Sheet (اختياري)
async function saveToSheet(data) {
  if (!CONFIG.googleSheetUrl) return;
  try {
    await fetch(CONFIG.googleSheetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        ...data,
      }),
    });
  } catch { /* لا نوقف المستخدم لو فشل */ }
}

// الأزرار التي تفتح واتساب مباشرة
const DIRECT_WA_SOURCES = new Set(['bulk', 'float', 'mobile-bar', 'final', 'video-cta']);

export function bindWhatsAppButtons() {
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const source  = a.dataset.source  || '';
      const variant = a.dataset.variant || '';
      const isBulk  = variant === 'bulk';

      if (isBulk || DIRECT_WA_SOURCES.has(source)) {
        // فتح واتساب مباشرة مع رسالة جاهزة
        const href = waHref({ variant });
        openWA(href, source);
      } else {
        // ينزل للنموذج أولاً
        scrollToOrder(null);
      }
    });
  });
}

export function openWA(href, source = 'unknown') {
  // حفظ في Sheet قبل الفتح
  saveToSheet({
    source,
    color: selectedColor().name,
    pkg: CONFIG.packages.find(p => p.id === state.pkg)?.name || state.pkg,
    name: state.name,
    city: state.city,
    qty: state.qty,
  });

  // Meta Pixel — حدث Lead
  if (window.fbq) {
    window.fbq('track', 'Lead', {
      content_name: 'علبة أجمل هدية',
      content_category: source,
      currency: 'MAD',
      value: CONFIG.packages.find(p => p.id === state.pkg)?.price || 0,
    });
    window.fbq('track', 'Contact');
  }

  window.dispatchEvent(new CustomEvent('gift:whatsapp-click', {
    detail: { source, color: state.color },
  }));

  // فتح واتساب
  window.open(href, '_blank', 'noopener,noreferrer');
}
