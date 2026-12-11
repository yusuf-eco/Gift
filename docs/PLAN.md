# خطة مشروع "علبة أجمل هدية"

صفحة هبوط عربية RTL بمنتج 3D تفاعلي، موجّهة لإعلانات الهاتف (Meta/TikTok) في السوق المغربي.

## هيكل المشروع

```
gift/
├── index.html            # الصفحة الوحيدة (SEO, JSON-LD, أقسام)
├── 404.html
├── vite.config.js
├── package.json
├── README.md
├── public/
│   ├── models/           # ملفات GLB اختيارية (fallback إجرائي تلقائي)
│   ├── images/           # placeholders SVG + صور حقيقية لاحقًا
│   ├── video/
│   ├── fonts/            # خطوط self-hosted (woff2)
│   ├── robots.txt, sitemap.xml, manifest.webmanifest
│   └── favicon.svg
├── scripts/
│   └── images.mjs        # npm run images (sharp → WebP/AVIF)
└── src/
    ├── main.js           # نقطة الدخول
    ├── config.js         # مركز التحكم (أسعار، ألوان، مدن، تتبع)
    ├── styles.css        # CSS variables, clamp, container queries
    ├── js/
    │   ├── whatsapp.js   # بناء الرسالة + UTM
    │   ├── form.js       # نموذج الطلب + تحقق
    │   ├── ui.js         # تفعيل الأقسام (بطاقات، lightbox، FAQ)
    │   ├── tracker.js    # أحداث التتبع (lazy)
    │   └── lenis.js      # تمرير ناعم (مع reduced-motion)
    └── 3d/
        ├── experience.js # مشهد Three.js + حلقة الرسم + AdaptiveDPR
        ├── procedural/  # box.js, quran.js, rug.js, tasbih.js
        └── scroll.js    # ScrollTrigger scrub
```

## الأقسام (بالمحتوى)
Hero 3D → شريط ثقة → ما بداخل العلبة → معرض الألوان (6) → لمن تهديها (8) → لماذا (5) → صور حقيقية (lightbox) → الباقات (3) → نموذج الطلب → آراء (placeholder واضح) → الجملة → FAQ (8 + FAQPage schema) → دعوة أخيرة → Footer. زر واتساب عائم + شريط CTA ثابت للهاتف.

## قرارات التقنية
- **Vite + Vanilla ES modules**: لا إطار، JS أولي < 200KB قبل 3D.
- **Three.js يُحمّل ديناميكيًا** (dynamic import) عند ظهور قسم 3D (IntersectionObserver)، أو فورًا في Hero بعد أول رسم (idle).
- **مجسمات إجرائية 100%**: يعمل الموقع بلا أي أصول خارجية. إن وُجد `public/models/*.glb` يُستعمل تلقائيًا (GLTFLoader + DRACO).
- **GSAP ScrollTrigger** لسرد التمرير (فتح العلبة ← المصحف ← السجادة ← السبحة)، **Lenis** للنعومة.
- **خامات**: MeshPhysicalMaterial (transmission للنافذة، sheen للمخمل)، InstancedMesh لـ 99 حبة السبحة.
- **Post-processing**: Bloom خفيف فقط، ويُعطّل عند ضعف FPS أو mobile ضعيف.
- **Fallback**: لا WebGL أو reduced-motion أو ضعف ← صور + parallax + تبديل ألوان بالصور.
- **الأداء**: DPR≤2، AdaptiveDPR عند FPS<40، dispose عند مغادرة القسم (في صفحة واحدة: إيقاف الحلقة فقط).
- **الخطوط**: Cairo/Tajawal للنص، Reem Kufi للعناوين، self-hosted woff2 مع font-display: swap.
- **الواتساب**: كل الأزرار تمرّر اللون المختار، يُحفظ في localStorage، UTM يُضاف للرسالة.

## المهام بالأولوية
1. ✅ هيكل Vite + package.json + config.js
2. index.html بكل الأقسام + SEO + JSON-LD
3. styles.css (هوية بصرية، RTL، mobile-first)
4. تفاعل UI (ألوان، نموذج، واتساب، lightbox، FAQ، آراء)
5. مشهد 3D إجرائي + سرد التمرير + مبدّل الألوان + نقرة العناصر
6. Fallback + تتبع + عدّاد
7. أصول placeholders + سكريبت الصور
8. الوثائق (ASSETS, 3D-MODELS, VIDEO, SEO, TRACKING, CONTENT, DEPLOY, CHECKLIST)
9. build + تحقق + تقرير نهائي
