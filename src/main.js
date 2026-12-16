import { inject } from '@vercel/analytics';
import { CONFIG } from './config.js';
import { initSmoothScroll } from './js/lenis.js';
import { bindWhatsAppButtons, state } from './js/whatsapp.js';
import { buildColors, buildAudience, buildPackages, buildGallery, buildReviews, buildFAQ, buildCTAElements } from './js/ui.js';
import { initForm } from './js/form.js';
import { initTracking, bindEvents, track } from './js/tracker.js';

import { initStoryVideo } from './js/story-video.js';

// Initialize Vercel Web Analytics
inject();

// إخفاء اللودر بعد أول رسم
requestAnimationFrame(() => setTimeout(() => document.getElementById('loader')?.remove(), 200));

// بناء الواجهة
let onColor3D = () => {};
buildColors(c => { onColor3D(c); track('SelectColor', { color: c.id }); });
buildAudience();
buildPackages(p => track('ChangePackage', { pkg: p.id, price: p.price }));
buildGallery();
buildReviews();
buildFAQ();
buildCTAElements();
initForm();
bindWhatsAppButtons();
initSmoothScroll();

// التتبع: بعد ثانيتين (أو بعد موافقة إن أردت إضافة CMP لاحقًا)
setTimeout(() => { initTracking(); bindEvents(); }, 2000);

// تأثير الميل مع المؤشر على صورة Hero
function initHeroTilt() {
  const img = document.getElementById('hero-product-img');
  if (!img || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const wrap = document.getElementById('hero-canvas-wrap');
  wrap.addEventListener('pointermove', e => {
    const r = wrap.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width  - 0.5) * 14; // ±7deg
    const y = ((e.clientY - r.top)  / r.height - 0.5) * 10;
    img.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${-y}deg) translateY(-6px)`;
  });
  wrap.addEventListener('pointerleave', () => {
    img.style.transform = '';
  });
}
initHeroTilt();
initStoryVideo();

// فيديو "شاهد الهدية": تشغيل تلقائي عند الظهور
(function initProductVideo() {
  const v = document.getElementById('product-video');
  if (!v) return;

  // حاول تشغيل فوري (يعمل إن كان muted)
  v.play().catch(() => {});

  // IntersectionObserver: شغّل عند الدخول، أوقف عند الخروج
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, { threshold: 0.3 }).observe(v);

  // بعد أي تفاعل بالصفحة: ارفع الصوت
  const unmute = () => {
    if (v.muted) {
      v.muted = false;
      v.volume = 0.85;
    }
    document.removeEventListener('click', unmute);
    document.removeEventListener('touchstart', unmute);
  };
  document.addEventListener('click', unmute, { once: true });
  document.addEventListener('touchstart', unmute, { once: true });
})();
document.getElementById('product-video')?.addEventListener('play', () => track('VideoPlay', { id: 'reel' }));

// ===== 3D: تحميل ديناميكي =====
async function init3D() {
  const supported = (() => {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
    catch { return false; }
  })();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!CONFIG.enable3D || !supported || reduced) return false;

  const { initHeroScene, initStoryScene, setColor } = await import('./3d/experience.js');
  onColor3D = c => setColor(c);
  setColor(CONFIG.colors.find(c => c.id === state.color) || CONFIG.colors[0]);
  // Hero 3D معطّل — نحتفظ فقط بمشهد السرد
  // await initHeroScene();
  await initStoryScene();
  return true;
}

init3D().then(ok => {
  if (!ok) {
    // Fallback: hero-visual CSS مرئي تلقائيًا — فقط نزيل الـ canvas
    document.getElementById('hero-canvas')?.remove();
    document.getElementById('story-canvas')?.remove();
    const fb = document.getElementById('story-fallback');
    if (fb) {
      fb.hidden = false;
      [...fb.children].forEach((img, i) => setTimeout(() => img.classList.add('show'), i * 1200));
    }
    // تبديل لون العلبة CSS عند اختيار الألوان
    onColor3D = c => {
      document.querySelectorAll('.hv-box').forEach(el => {
        el.style.background = `linear-gradient(145deg, ${c.hex}22, ${c.hex}44)`;
        el.style.boxShadow = `0 20px 60px rgba(0,0,0,.55), 0 0 0 1px ${c.hex}60, inset 0 1px 0 rgba(255,255,255,.35)`;
      });
    };
    import('./3d/fallback.js').then(m => m.initParallax());
  }
});
