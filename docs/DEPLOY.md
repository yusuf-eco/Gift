# النشر (Deployment)

## قبل النشر
1. ضع الدومين الحقيقي في `src/config.js` → `brand.domain` وفي `index.html` (canonical, og:url, JSON-LD) و`public/robots.txt` و`public/sitemap.xml`
2. ضع اسم العلامة في config.js وindex.html وmanifest
3. الأسعار والآراء الحقيقية والصور — انظر CHECKLIST.md

## Netlify
```
Build command: npm run build
Publish directory: dist
```
- أضف `public/_headers` (موجود) لـ Cache-Control
- ضع الدومين: Domain settings → Add domain، SSL تلقائي (Let's Encrypt)

## Vercel
```
Framework: Vite (كشف تلقائي)
Build: npm run build
Output: dist
```
- أضف الدومين من Project → Settings → Domains

## Cloudflare Pages
```
Build command: npm run build
Output: dist
```
- الدومين: Custom domains → Set up، DNS عبر Cloudflare تلقائي، SSL تلقائي

## Headers الكاش
`public/_headers` (يعمل على Netlify/CF Pages):
```
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/*.html
  Cache-Control: public, max-age=0, must-revalidate
```
(لـ Vercel أنشئ `vercel.json` مكافئًا.)

## بعد النشر
- Search Console: أضف الخاصية + أرسل sitemap.xml
- PageSpeed Insights: تحقق من Lighthouse (هدف ≥90 ×4)
- فحص اهتزاز الواتساب من الجوال، و OG عبر metatags.io
