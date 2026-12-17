import { CONFIG } from './config.js';
import { bindWhatsAppButtons, state } from './js/whatsapp.js';
import { buildColors, buildAudience, buildWhyList, buildOfferItems,
         buildGallery, buildReviews, buildFAQ, buildCTAElements } from './js/ui.js';
import { initForm } from './js/form.js';
import { initTracking, bindEvents } from './js/tracker.js';
import { initStoryVideo } from './js/story-video.js';

/* ---- loader ---- */
requestAnimationFrame(() =>
  setTimeout(() => {
    const l = document.getElementById('loader');
    if (l) { l.classList.add('gone'); setTimeout(() => l.remove(), 450); }
  }, 180)
);

/* ---- build UI ---- */
buildColors(c => {
  window.dispatchEvent(new CustomEvent('gift:select-color', { detail: { color: c } }));
});
buildAudience();
buildWhyList();
buildOfferItems();
buildGallery();
buildReviews();
buildFAQ();
buildCTAElements();
initForm();
bindWhatsAppButtons();
initStoryVideo();

/* ---- tracking (delayed) ---- */
setTimeout(() => { initTracking(); bindEvents(); }, 1800);

/* ---- hero image tilt on desktop ---- */
(function initHeroTilt() {
  const img  = document.getElementById('hero-product-img');
  const wrap = img?.parentElement;
  if (!img || !wrap) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (matchMedia('(pointer: coarse)').matches) return; // skip on touch

  wrap.addEventListener('pointermove', e => {
    const r = wrap.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width  - 0.5) * 12;
    const y = ((e.clientY - r.top)  / r.height - 0.5) *  9;
    img.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${-y}deg) translateY(-6px)`;
  });
  wrap.addEventListener('pointerleave', () => { img.style.transform = ''; });
})();

/* ---- product video autoplay ---- */
(function initProductVideo() {
  const v = document.getElementById('product-video');
  if (!v) return;
  v.play().catch(() => {});
  new IntersectionObserver(([e]) => {
    e.isIntersecting ? v.play().catch(() => {}) : v.pause();
  }, { threshold: 0.3 }).observe(v);
  // unmute on first interaction
  const unmute = () => { v.muted = false; v.volume = 0.8; };
  document.addEventListener('click',      unmute, { once: true });
  document.addEventListener('touchstart', unmute, { once: true, passive: true });
})();

/* ---- gold dust particles ---- */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const dust = document.createElement('div');
  dust.className = 'gold-dust';
  dust.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('span');
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDelay    = (Math.random() * 11) + 's';
    s.style.animationDuration = (8 + Math.random() * 7) + 's';
    dust.append(s);
  }
  document.body.append(dust);
}
