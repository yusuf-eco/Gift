# دليل SEO

## On-page (مُنفّذ في index.html)
- **Title (≤60):** هدية مصحف وسجادة وسبحة | علبة أجمل هدية - توصيل المغرب
- **Meta description (≤155):** علبة هدية إسلامية فاخرة: مصحف مطرز + سجادة مخملية + سبحة. 6 ألوان، تخصيص الاسم، توصيل لكل المغرب والدفع عند الاستلام.
- H1 واحد، H2 لكل قسم، alt وصفي لكل صورة (بالplaceholders حاليًا)
- Canonical + hreflang ar-MA + theme-color + robots + Open Graph + Twitter Card

## الكلمات المستهدفة (كثافة طبيعية دون حشو)
- هدية مصحف وسجادة صلاة
- علبة هدية إسلامية
- هدية للعروس / هدية للأم / هدية العمرة والحج
- هدايا رمضان المغرب
- هدية دينية فاخرة
- هدية بالجملة المغرب
تظهر هذه طبيعيًا في: H2، نصوص البطاقات، alt الصور، أسماء الباقات، FAQ.

## JSON-LD (مُنفّذ)
- `Product` + Offer (MAD, InStock) — بلا aggregateRating حتى تتوفر آراء حقيقية
- `FAQPage` (8 أسئلة، يُبنى ديناميكيًا من ui.js)
- `Organization`, `BreadcrumbList`
- `VideoObject`: أضفه بعد رفع الفيديو:
```json
{"@context":"https://schema.org","@type":"VideoObject","name":"علبة أجمل هدية - فتح العلبة",
"thumbnailUrl":"https://example.com/images/video-poster.jpg",
"uploadDate":"2025-01-01","contentUrl":"https://example.com/video/reel.mp4",
"embedUrl":"https://example.com/#video"}
```

## Technical (مُنفّذ)
- manifest.webmanifest، robots.txt، sitemap.xml، 404.html، privacy.html
- الخطوط self-hosted مع swap، CSS حرج مضمّن
- Three.js/GSAP lazy (dynamic import) — أول تحميل بلا 3D
- Core Web Vitals هدف: LCP < 2.5s (أصبح متحققًا: أول JS ≈ 40KB)، CLS < 0.05 (width/height ثابتة على الصور)، INP < 200ms (لا JS ثقيل على الخيط الرئيسي)

## قبل النشر
- [ ] استبدل `example.com` بالدومين الحقيقي (index.html، sitemap، robots، JSON-LD)
- [ ] استبدل `أجمل هدية` باسم العلامة في config.js وindex.html وOG

## خارج الصفحة
- Google Business Profile (تاجر محلي بالمغرب) + ربط الدومين
- صفحة فيسبوك/إنستغرام باسم العلامة، روابط للصفحة
- Search Console: أضف الخاصية، أرسل sitemap، راقب الكلمات
- باك لينكات: أدلة مغربية، منتديات الهدايا، تعاون مع مؤثري ديني/هدايا
