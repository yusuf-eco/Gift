import { CONFIG } from '../config.js';

// يُحمّل بعد موافقة/تأخير — لا IDs إلا في config
export async function initTracking() {
  if (!CONFIG.tracking.enabled) return;
  const { metaPixelId, tiktokPixelId, ga4Id, clarityId } = CONFIG.tracking;

  if (metaPixelId) {
    const s = document.createElement('script');
    s.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`;
    document.head.append(s);
  }
  if (tiktokPixelId) {
    const s = document.createElement('script');
    s.innerHTML = `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${tiktokPixelId}');ttq.page();}(window,document,'ttq');`;
    document.head.append(s);
  }
  if (ga4Id) {
    const g = document.createElement('script');
    g.async = true; g.src = `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`;
    document.head.append(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ga4Id);
  }
  if (clarityId) {
    const c = document.createElement('script');
    c.innerHTML = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`;
    document.head.append(c);
  }
}

// أحداث موحدة
export function track(event, data = {}) {
  if (window.fbq) window.fbq('trackCustom', event, data);
  if (window.ttq) window.ttq.track(event, data);
  if (window.gtag) window.gtag('event', event, data);
  // debug
  if (import.meta.env.DEV) console.debug('[track]', event, data);
}

export function bindEvents() {
  window.addEventListener('gift:whatsapp-click', e => {
    track('ClickWhatsApp', e.detail);           // Meta: custom / TikTok: custom
    if (window.fbq) window.fbq('track', 'Contact', e.detail); // Lead/Contact
  });
  window.addEventListener('gift:select-color', e => track('SelectColor', e.detail));
  window.addEventListener('gift:change-package', e => track('ChangePackage', e.detail));
  window.addEventListener('gift:submit-order', e => {
    track('SubmitOrderForm', e.detail);
    if (window.fbq) window.fbq('track', 'Lead', e.detail);
    if (window.ttq) window.ttq.track('SubmitForm', e.detail);
  });
  // ViewContent لكل قسم
  const seen = new Set();
  document.querySelectorAll('section[id]').forEach(sec => {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen.has(sec.id)) { seen.add(sec.id); track('ViewContent', { section: sec.id }); }
    }, { threshold: .4 }).observe(sec);
  });
  // ScrollDepth
  let depths = [25, 50, 75, 100].map(d => () => { track('ScrollDepth', { percent: d }); });
  const marks = new Set();
  addEventListener('scroll', () => {
    const p = Math.round(scrollY / (document.body.scrollHeight - innerHeight) * 100);
    [25, 50, 75, 100].forEach((d, i) => { if (p >= d && !marks.has(d)) { marks.add(d); depths[i](); } });
  }, { passive: true });
  // VideoPlay
  document.addEventListener('play', e => { if (e.target.matches('video')) track('VideoPlay', {}); }, true);
}
