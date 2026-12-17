import { CONFIG } from '../config.js';
import { state, selectedColor } from './whatsapp.js';
import { scrollToOrder } from './scroll.js';

const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls)      e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};

/* ---- Colors ---- */
export function buildColors(onPick) {
  const grid = document.getElementById('color-grid');
  if (!grid) return;

  CONFIG.colors.forEach(c => {
    const card = el('button', 'color-card');
    card.setAttribute('aria-pressed', String(c.id === state.color));
    card.setAttribute('aria-label', c.name);
    card.dataset.color = c.id;

    const swatch = el('div', 'color-swatch');
    swatch.style.background = c.hex;
    swatch.style.boxShadow  = `0 3px 10px ${c.hex}88`;

    card.append(swatch, el('span', 'color-name', c.name));
    card.addEventListener('click', () => {
      state.color = c.id;
      localStorage.setItem('gift-color', c.id);
      grid.querySelectorAll('.color-card').forEach(x =>
        x.setAttribute('aria-pressed', String(x.dataset.color === c.id))
      );
      onPick && onPick(c);
    });
    grid.append(card);
  });
}

/* ---- Offer items ---- */
export function buildOfferItems() {
  const ul = document.getElementById('offer-items');
  if (!ul) return;
  CONFIG.offer.items.forEach(item => {
    const li = el('li', 'offer-item');
    li.append(
      el('span', 'offer-item-check', '✓'),
      el('span', null, item)
    );
    ul.append(li);
  });
}

/* ---- Audience ---- */
export function buildAudience() {
  const grid = document.getElementById('audience-grid');
  if (!grid) return;
  const items = [
    ['👩','لأمك',          'هدية ينفع بها قلبها كل يوم'],
    ['👨','لأبيك',         'رفيق صلاته وقراءته'],
    ['💍','لزوجتك',        'هدية روحانية راقية'],
    ['👰','للعروس',         'هدية العمر في ليلة العمر'],
    ['🕋','للمعتمر والحاج', 'زاد الطريق'],
    ['🌙','رمضان والعيد',   'هدية الموسم'],
    ['🎉','النجاح والمولود','فرحة تُخلَّد'],
    ['🏢','الشركات',        'هدايا موسمية للموظفين'],
  ];
  items.forEach(([icon, title, text]) => {
    const c = el('article', 'aud-card');
    c.append(el('span', 'tilt-icon', icon), el('h3', null, title), el('p', null, text));
    grid.append(c);
  });
}

/* ---- Why list ---- */
export function buildWhyList() {
  const list = document.getElementById('why-list');
  if (!list) return;
  const items = [
    'هدية تُذكّر بك مع كل صلاة وقراءة، وأجرها يتجدد بإذن الله',
    'كل شيء جاهز في علبة واحدة — لا تحتار ولا تبحث',
    'فخامة تبدو أغلى من سعرها',
    'تصل إليك وتدفع عند الاستلام',
    'توصيل سريع لكل مدن المغرب',
  ];
  items.forEach(text => {
    const item = el('div', 'why-item');
    item.append(el('div', 'why-check', '✦'), el('span', 'why-text', text));
    list.append(item);
  });
}

/* ---- Gallery ---- */
export function buildGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  const images = [
    ['/images/1.jpeg', 'صورة المنتج 1'],
    ['/images/2.jpeg', 'صورة المنتج 2'],
    ['/images/3.jpeg', 'صورة المنتج 3'],
    ['/images/4.jpeg', 'صورة المنتج 4'],
    ['/images/5.jpeg', 'صورة المنتج 5'],
    ['/images/6.jpeg', 'صورة المنتج 6'],
  ];
  images.forEach(([src, alt]) => {
    const btn = el('button', 'gal-item');
    btn.setAttribute('aria-label', alt);
    const img = new Image();
    img.loading = 'lazy'; img.width = 400; img.height = 400; img.alt = alt;
    img.src = src;
    img.onerror = () => { img.onerror = null; img.src = '/images/placeholder-product.svg'; };
    btn.append(img);
    btn.addEventListener('click', () => openLightbox(img.currentSrc || src, alt));
    grid.append(btn);
  });
}

/* ---- Lightbox ---- */
export function openLightbox(src, alt) {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox-img').alt = alt || '';
  lb.hidden = false;
}

/* ---- Reviews ---- */
export function buildReviews() {
  const grid = document.getElementById('reviews-grid');
  if (!grid) return;
  CONFIG.reviews.forEach(r => {
    const card = el('article', 'review-card');
    card.append(
      el('div', 'stars', '★'.repeat(r.rating || 5)),
      el('p',   null,    r.text),
      el('div', 'who',   `${r.name} — ${r.city}`)
    );
    grid.append(card);
  });
}

/* ---- FAQ ---- */
export function buildFAQ() {
  const faqs = [
    ['كم مدة التوصيل؟',                       CONFIG.delivery.time + '.'],
    ['هل الدفع عند الاستلام؟',                 'نعم، تعاين الطلب وتدفع للموزع. لا شيء مسبقًا.'],
    ['ما اللون الأكثر طلبًا؟',                 'الأخضر الزمردي والعنابي الملكي الأكثر مبيعًا.'],
    ['هل يمكن اختيار لون مختلف؟',              'الألوان منسقة داخل كل مجموعة. للطلبات الخاصة راسلنا.'],
    ['هل أستطيع الاستبدال؟',                   CONFIG.delivery.exchange + '.'],
    ['هل التوصيل لكل مدن المغرب؟',            'نعم، مع اختلاف الكلفة والمدة حسب المدينة.'],
    ['كيف أطلب أكثر من علبة؟',               'ضع الكمية المطلوبة في النموذج، أو راسلنا لعروض الجملة.'],
    ['ما مقاس السجادة والمصحف؟',              'المصحف: 17×24سم. السجادة: 70×110سم تقريبًا.'],
  ];
  const list = document.getElementById('faq-list');
  if (!list) return;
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

/* ---- CTA Elements ---- */
export function buildCTAElements() {
  // year
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // stock note
  const note = document.getElementById('stock-note');
  if (note) note.textContent = 'الكمية المتوفرة محدودة — اطلب قبل النفاذ';

  // sticky bar: hide when order section visible
  const bar  = document.getElementById('cta-bar');
  const form = document.getElementById('order');
  if (bar && form) {
    new IntersectionObserver(([e]) =>
      bar.classList.toggle('hidden', e.isIntersecting), { threshold: .15 }
    ).observe(form);
  }

  // lightbox close
  const closeLB = () => {
    const lb = document.getElementById('lightbox');
    if (lb) lb.hidden = true;
  };
  document.getElementById('lightbox-close')?.addEventListener('click', closeLB);
  document.getElementById('lightbox')?.addEventListener('click', e => {
    if (e.target.id === 'lightbox') closeLB();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLB(); });

  // tilt cards
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !matchMedia('(pointer: coarse)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - .5;
        const y = (e.clientY - r.top)  / r.height - .5;
        card.style.transform = `perspective(600px) rotateX(${-y*7}deg) rotateY(${x*7}deg)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }
}
