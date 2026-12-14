import { CONFIG } from '../config.js';
import { state, selectedColor } from './whatsapp.js';
import { scrollToOrder } from './scroll.js';

const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};

export function buildColors(onPick) {
  const grid = document.getElementById('color-grid');
  CONFIG.colors.forEach(c => {
    const card = el('div', 'color-card');
    card.dataset.color = c.id;
    card.setAttribute('aria-pressed', String(c.id === state.color));
    const sw = el('div', 'color-swatch');
    sw.style.background = `linear-gradient(135deg, ${c.hex}, ${c.hex}cc 60%, #00000030)`;
    card.append(sw, el('h3', null, c.name));
    const btn = el('button', 'btn btn-ghost btn-sm', 'اطلبه بهذا اللون');
    btn.addEventListener('click', () => {
      state.color = c.id;
      localStorage.setItem('gift-color', c.id);
      grid.querySelectorAll('.color-card').forEach(x =>
        x.setAttribute('aria-pressed', String(x.dataset.color === c.id))
      );
      document.documentElement.style.setProperty('--picked-color', c.hex);
      onPick && onPick(c);
      window.dispatchEvent(new CustomEvent('gift:select-color', { detail: { color: c } }));
      // ← ينزل للنموذج مع تحديد اللون
      scrollToOrder(c.id);
    });
    card.append(btn);
    grid.append(card);
  });
  document.documentElement.style.setProperty('--picked-color', selectedColor().hex);
}

export function buildAudience() {
  const items = [
    ['👩', 'لأمك', 'هدية ينفع بها قلبها كل يوم'],
    ['👨', 'لأبيك', 'رفيق صلاته وقراءته'],
    ['💍', 'لزوجتك', 'هدية روحانية راقية'],
    ['👰', 'للعروس', 'هدية العمر في ليلة العمر'],
    ['🕋', 'للمعتمر والحاج', 'زاد الطريق'],
    ['🌙', 'رمضان والعيد', 'هدية الموسم'],
    ['🎉', 'النجاح والمولود', 'فرحة تُخلَّد'],
    ['🏢', 'الشركات والجمعيات', 'هدايا موسمية للموظفين والمستفيدين'],
  ];
  const grid = document.getElementById('audience-grid');
  items.forEach(([icon, title, text]) => {
    const c = el('article', 'aud-card');
    c.append(el('span', 'tilt-icon', icon), el('h3', null, title), el('p', null, text));
    grid.append(c);
  });
}

export function buildPackages(onPick) {
  const grid = document.getElementById('package-grid');
  if (!grid) return;
  CONFIG.packages.forEach(p => {
    const card = el('article', 'pkg-card');
    if (p.id === 'deluxe') card.dataset.featured = 'true';
    if (p.badge) card.append(el('span', 'pkg-badge', p.badge));
    card.append(el('h3', null, p.name));

    // سعر قبل/بعد التخفيض
    const priceWrap = el('div', 'pkg-price-wrap');
    if (p.priceBefore) {
      priceWrap.append(el('span', 'pkg-price-before', `${p.priceBefore} ${CONFIG.currency}`));
    }
    priceWrap.append(el('div', 'pkg-price', `${p.price} <small>${CONFIG.currency}</small>`));
    if (p.priceBefore) {
      const saved = p.priceBefore - p.price;
      priceWrap.append(el('span', 'pkg-saved', `وفّر ${saved} ${CONFIG.currency}`));
    }
    card.append(priceWrap);
    card.append(el('p', null, p.desc));

    const ul = el('ul');
    p.features.forEach(f => ul.append(el('li', null, f)));
    card.append(ul);

    const btn = el('button', 'btn ' + (p.id === 'deluxe' ? 'btn-gold' : 'btn-ghost'), 'اطلب هذه الباقة');
    btn.addEventListener('click', () => {
      state.pkg = p.id;
      window.dispatchEvent(new CustomEvent('gift:change-package', { detail: { pkg: p.id, price: p.price } }));
      const pkgSel = document.getElementById('f-pkg');
      if (pkgSel) pkgSel.value = p.id;
      scrollToOrder(null);
      onPick && onPick(p);
    });
    card.append(btn);
    grid.append(card);
  });
  const bulkNote = document.getElementById('bulk-note');
  if (bulkNote) bulkNote.textContent =
    `خصم ${CONFIG.bulkDiscount.percent}% عند طلب ${CONFIG.bulkDiscount.minQty} علب أو أكثر`;
}

export function buildGallery() {
  const images = [
    ['/images/1.jpeg', 'صورة المنتج الأولى — علبة أجمل هدية'],
    ['/images/2.jpeg', 'صورة المنتج الثانية — علبة أجمل هدية'],
    ['/images/3.jpeg', 'صورة المنتج الثالثة — علبة أجمل هدية'],
    ['/images/4.jpeg', 'صورة المنتج الرابعة — علبة أجمل هدية'],
    ['/images/5.jpeg', 'صورة المنتج الخامسة — علبة أجمل هدية'],
    ['/images/6.jpeg', 'صورة المنتج السادسة — علبة أجمل هدية'],
  ];
  const grid = document.getElementById('gallery-grid');
  images.forEach(([src, alt]) => {
    const item = el('button', 'gal-item');
    item.setAttribute('aria-label', alt);
    const img = new Image();
    img.loading = 'lazy'; img.width = 480; img.height = 360; img.alt = alt;
    img.src = src;
    img.onerror = () => { img.onerror = null; img.src = '/images/placeholder-product.svg'; };
    item.append(img);
    item.addEventListener('click', () => openLightbox(img.currentSrc || src, alt));
    grid.append(item);
  });
}

export function openLightbox(src, alt) {
  const lb = document.getElementById('lightbox');
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox-img').alt = alt || '';
  lb.hidden = false;
  window.dispatchEvent(new CustomEvent('gift:lightbox-open'));
}

export function buildReviews() {
  const grid = document.getElementById('reviews-grid');
  CONFIG.reviews.forEach(r => {
    const card = el('article', 'review-card');
    if (r.placeholder) card.dataset.placeholder = 'true';
    card.append(
      el('div', 'stars', '★'.repeat(r.rating)),
      el('p', null, r.text),
      el('div', 'who', `${r.name} — ${r.city}`)
    );
    grid.append(card);
  });
}

export function buildFAQ() {
  const faqs = [
    ['كم مدة التوصيل؟',                       `عادة ${CONFIG.delivery.time}.`],
    ['هل الدفع عند الاستلام؟',                 'نعم، تعاين الطلب وتدفع للموزع.'],
    ['هل يمكن كتابة اسم على المصحف أو العلبة؟','نعم في باقة VIP.'],
    ['هل يمكن اختيار لون مختلف لكل قطعة؟',    'الألوان منسقة، وللطلبات الخاصة راسلنا عبر واتساب.'],
    ['هل أستطيع الاستبدال؟',                   CONFIG.delivery.exchange],
    ['ما مقاس المصحف والسجادة؟',              `المصحف: ${CONFIG.sizes.quran}. السجادة: ${CONFIG.sizes.rug}.`],
    ['هل تتوفر عروض للكميات؟',                `نعم، خصم ${CONFIG.bulkDiscount.percent}% عند ${CONFIG.bulkDiscount.minQty} علب أو أكثر.`],
    ['هل التوصيل لكل مدن المغرب؟',            'نعم، مع اختلاف الكلفة والمدة حسب المدينة.'],
  ];
  const list = document.getElementById('faq-list');
  faqs.forEach(([q, a]) => {
    const item = el('details', 'faq-item');
    item.append(el('summary', 'faq-q', q), el('div', 'faq-a', a));
    list.append(item);
  });
  // FAQPage schema
  const ld = document.getElementById('ld-faq');
  if (ld) ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  });
}

export function buildCTAElements() {
  const priceEl = document.getElementById('cta-price');
  if (priceEl) priceEl.textContent = CONFIG.packages.find(p => p.id === 'deluxe').price;
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // شريط CTA يختفي عند ظهور النموذج
  const bar = document.getElementById('cta-bar');
  const form = document.getElementById('order');
  if (bar && form) {
    new IntersectionObserver(([e]) =>
      bar.classList.toggle('hidden', e.isIntersecting), { threshold: .2 }
    ).observe(form);
  }

  // عدّاد المخزون
  const note = document.getElementById('stock-note');
  if (note) {
    if (CONFIG.counter.enabled) {
      if (CONFIG.counter.realStock) {
        let n = CONFIG.counter.realStock;
        note.innerHTML = `بقي فقط <span class="count">${n}</span> ${CONFIG.counter.label}`;
      } else {
        note.textContent = CONFIG.counter.label;
      }
    } else {
      note.remove();
    }
  }

  // جزيئات ذهبية
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const dust = el('div', 'gold-dust');
    dust.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 14; i++) {
      const s = el('span');
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDelay = (Math.random() * 12) + 's';
      s.style.animationDuration = (9 + Math.random() * 8) + 's';
      dust.append(s);
    }
    document.body.append(dust);
  }

  // tilt للبطاقات
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(600px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // lightbox
  const closeLightbox = () => {
    const lb = document.getElementById('lightbox');
    if (lb) lb.hidden = true;
  };
  document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox')?.addEventListener('click', e => {
    if (e.target.id === 'lightbox') closeLightbox();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
}
