import { CONFIG } from '../config.js';

export async function initTracking() {
  if (!CONFIG.tracking.enabled) return;
  const { metaPixelId, tiktokPixelId, ga4Id, clarityId } = CONFIG.tracking;

  // Meta Pixel
  if (metaPixelId && metaPixelId !== 'YOUR_META_PIXEL_ID') {
    !function(f,b,e,v,n,t,s){
      if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)
    }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', metaPixelId);
    window.fbq('track', 'PageView');
    window.fbq('track', 'ViewContent', {
      content_name: 'علبة أجمل هدية',
      content_category: 'هدايا إسلامية',
      currency: 'MAD',
    });
  }

  // TikTok Pixel
  if (tiktokPixelId) {
    const s = document.createElement('script');
    s.innerHTML = `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};ttq.load('${tiktokPixelId}');ttq.page();}(window,document,'ttq');`;
    document.head.append(s);
  }

  // GA4
  if (ga4Id) {
    const g = document.createElement('script');
    g.async = true;
    g.src = `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`;
    document.head.append(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = (...args) => window.dataLayer.push(args);
    window.gtag('js', new Date());
    window.gtag('config', ga4Id);
  }

  // Clarity
  if (clarityId) {
    const c = document.createElement('script');
    c.innerHTML = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${clarityId}");`;
    document.head.append(c);
  }
}

export function track(event, data = {}) {
  if (window.fbq) window.fbq('trackCustom', event, data);
  if (window.ttq) window.ttq.track(event, data);
  if (window.gtag) window.gtag('event', event, data);
  if (import.meta.env?.DEV) console.debug('[track]', event, data);
}

export function bindEvents() {
  window.addEventListener('gift:whatsapp-click', e => {
    track('ClickWhatsApp', e.detail);
  });
  window.addEventListener('gift:select-color', e => {
    track('SelectColor', e.detail);
  });
  window.addEventListener('gift:change-package', e => {
    track('ChangePackage', e.detail);
    if (window.fbq) window.fbq('track', 'AddToCart', {
      currency: 'MAD',
      value: e.detail.price,
      content_name: e.detail.pkg,
    });
  });
  window.addEventListener('gift:submit-order', e => {
    track('SubmitOrderForm', e.detail);
    if (window.fbq) window.fbq('track', 'InitiateCheckout', {
      currency: 'MAD',
      value: CONFIG.packages.find(p => p.id === e.detail.pkg)?.price || 0,
    });
  });
  window.addEventListener('gift:lightbox-open', () => track('ViewGallery'));

  // ScrollDepth
  const marks = new Set();
  addEventListener('scroll', () => {
    const p = Math.round(scrollY / (document.body.scrollHeight - innerHeight) * 100);
    [25, 50, 75, 100].forEach(d => {
      if (p >= d && !marks.has(d)) {
        marks.add(d);
        track('ScrollDepth', { percent: d });
      }
    });
  }, { passive: true });
}
