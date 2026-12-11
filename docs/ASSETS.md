# دليل الأصول والصور

## قاعدة مهمة للصدق الإعلاني
قسم "صور حقيقية" في الصفحة يجب أن يعرض **فقط** صور المنتج الفعلي (real-green.jpg, real-burgundy.jpg...). الصور المولّدة بالذكاء الاصطناعي تُستعمل **للأجواء فقط** (خلفيات، أجواء رمضانية) ولا تُقدَّم على أنها المنتج الفعلي.

## أماكن الملفات في /public/images

| الملف | الغرض | المصدر |
|---|---|---|
| `real-green.jpg` | صورة المنتج الحقيقية (أخضر) | كاميرا/هاتف |
| `real-burgundy.jpg` | صورة المنتج الحقيقية (عنابي) | كاميرا/هاتف |
| `embroidery-macro.jpg` | ماكرو تطريز المصحف | حقيقي |
| `carpet-texture.jpg` | نسيج السجادة | حقيقي |
| `tasbih-macro.jpg` | حبات السبحة والشرابة | حقيقي |
| `box-window.jpg` | نافذة العلبة والشريط | حقيقي |
| `ai-hero-colors.jpg` | أجواء الألوان الستة | مولّدة (أجواء فقط) |
| `ai-hero-dark.jpg` | خلفية Hero داكنة | مولّدة (أجواء فقط) |
| `og-image.jpg` | 1200×630 للمشاركة | تصميم |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon` | أيقونات PWA | تصميم من favicon.svg |
| `video-poster.jpg` | غلاف الفيديو 405×720 | حقيقي |
| `placeholder-*.svg` | موجودة الآن كبدائل مؤقتة | — |

## المعالجة
1. ضع الأصل (jpg/png) في `public/images/src`
2. `npm run images` ← ينتج WebP/AVIF بمقاسات 480/900/1600 + srcset جاهز في `public/images/snippets.html`
3. انسخ المقاطع إلى مكان الصورة في index.html (width/height ثابتة + loading="lazy" + alt عربي وصفي)

## Prompts جاهزة لتوليد صور الأجواء (AI — للأجواء فقط، ليست المنتج)

**ai-hero-dark (خلفية داكنة):**
> Warm dark moody scene, deep espresso brown background, soft golden lantern glow from the side, subtle floating golden dust particles, velvet fabric texture visible in shadows, islamic geometric star pattern faintly embossed, cinematic lighting, no text, no people, 16:9

**ai-hero-colors (شريط ألوان المخمل):**
> Six folded velvet fabric swatches arranged in a fan, emerald green, royal burgundy, royal blue, soft rose pink, warm brown, royal purple, studio lighting with warm rim light, dark background, luxury product photography, no text, macro detail, 16:9

**أجواء رمضانية عامة:**
> Moroccan ramadan evening atmosphere, warm lantern light, crescent moon silhouette, golden bokeh, deep teal and gold palette, cinematic, no text, 9:16

## قبل الإطلاق
- [ ] صوّر المنتج بضوء طبيعي: العلبة مغلقة، مفتوحة، كل قطعة على حدة، ماكرو التطريز
- [ ] صورة 1200×630 للـ OG (منتج + شعار الاسم)
- [ ] أيقونات 192/512 (favicon.svg جاهزة — صدّرها PNG)
