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
  const pkg = CONFIG.packages.find(p => p.id === s.pkg) || CONFIG.packages[0];
  const lines = [
    'السلام عليكم 🌙',
    '',
    'أريد طلب علبة أجمل هدية',
    `اللون: ${color.name}`,
    `الباقة: ${pkg.name}`,
    `الكمية: ${s.qty}`,
    `الاسم للتخصيص: ${s.customName || 'لا'}`,
    `الاسم: ${s.name}`,
    `المدينة: ${s.city}`,
    'الدفع عند الاستلام',
  ];
  // UTM: مصدر الإعلان يُمرَّر في الرسالة
  const utms = new URLSearchParams(location.search);
  if (utms.toString()) lines.push(`مصدر الإعلان: ${location.search}`);
  return encodeURIComponent(lines.join('\n'));
}

export function waHref(overrides = {}) {
  const base = overrides.variant === 'bulk'
    ? encodeURIComponent('السلام عليكم 🌙\nأريد عرض أسعار الجملة لهدايا أجمل هدية (محلات/جمعيات/شركات).')
    : buildMessage(overrides);
  return `https://wa.me/${CONFIG.whatsapp.number}?text=${base}`;
}

// ربط أزرار الطلب — بعضها ينزل للنموذج، بعضها يفتح واتساب مباشرة
export function bindWhatsAppButtons() {
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();

      const source = a.dataset.source || '';
      const variant = a.dataset.variant || '';

      // هذه الأزرار تفتح واتساب مباشرة (جملة، float، شريط ثابت، الدعوة الأخيرة)
      const directWA = ['bulk', 'float', 'mobile-bar', 'final'];
      const isBulk   = variant === 'bulk';

      if (isBulk || directWA.includes(source)) {
        const href = waHref({ name: state.name, city: state.city, variant });
        window.open(href, '_blank', 'noopener');
      } else {
        // باقي الأزرار (hero, colors, packages) تنزل للنموذج
        scrollToOrder(null);
      }

      window.dispatchEvent(new CustomEvent('gift:whatsapp-click', {
        detail: { source, color: state.color },
      }));
    });
  });
}
