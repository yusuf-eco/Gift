// Fallback: صور مع parallax خفيف (بلا WebGL)
export function initParallax() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = [
    [document.querySelector('.hero-fallback img'), 0.15],
    ...[...document.querySelectorAll('.story-fallback img')].map((el, i) => [el, 0.05 + i * 0.03]),
  ].filter(([el]) => el);
  addEventListener('scroll', () => {
    items.forEach(([el, k]) => {
      const r = el.getBoundingClientRect();
      const off = (r.top - innerHeight / 2) * k;
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
  }, { passive: true });
}
