# علبة أجمل هدية — صفحة هبوط 3D عربية (RTL)

هدية مصحف مطرز + سجادة مخملية + سبحة في علبة فاخرة. السوق: المغرب، الطلب عبر واتساب، الدفع عند الاستلام.

## التشغيل
```bash
npm install
npm run dev      # تطوير
npm run build    # نشر (dist/)
npm run preview  # معاينة البناء
npm run images   # توليد WebP/AVIF (بعد وضع الأصل في public/images/src)
npm run models:optimize  # ضغط GLB (بعد وضعه في public/models/raw)
```

## الهيكل
- `index.html` — الصفحة كاملة (أقسام، SEO, JSON-LD)
- `src/config.js` — **مركز التحكم**: واتساب، أسعار، ألوان، مدن، تتبع، آراء، مقاسات
- `src/styles.css` — الهوية (زمردي/عنابي/ذهبي/كريمي/ليلي)
- `src/js/` — واتساب، نموذج، واجهة، تتبع، تمرير ناعم
- `src/3d/` — مشهد Three.js إجرائي (يعمل بلا أي أصول) + GLB اختياري
- `public/` — صور، فيديو، نماذج، robots, sitemap, manifest, صفحات السياسات
- `docs/` — PLAN, ASSETS, 3D-MODELS, VIDEO, SEO, TRACKING, CONTENT, DEPLOY, CHECKLIST

## تعديل سريع
- **الأسعار/الباقات**: `src/config.js` → `packages`
- **الألوان**: `CONFIG.colors` (يُحدّث النماذج 3D وأزرار الطلب تلقائيًا)
- **المدن**: `CONFIG.cities`
- **نصوص الأقسام**: `index.html` (انظر docs/CONTENT.md)
- **آراء الزبائن**: `CONFIG.reviews` — ⚠️ حاليًا نصوص تجريبية، استبدلها بآراء حقيقية من واتساب قبل الإطلاق

## الأداء
- أول تحميل ≈ 40KB JS (بلا 3D)، Three.js يُحمّل ديناميكيًا بعد أول رسم
- AdaptiveDPR عند FPS < 40، DPR ≤ 2
- Fallback كامل (صور + parallax) عند: لا WebGL، reduced-motion، جهاز ضعيف

## ⚠️ قبل الإطلاق
1. اسم العلامة والدومين (config.js + index.html + sitemap/robots)
2. الصور الحقيقية (docs/ASSETS.md)
3. الأسعار والمقاسات الفعلية
4. آراء حقيقية بدل التجريبية
5. IDs التتبع وتفعيله (docs/TRACKING.md)

راجع `docs/CHECKLIST.md` كاملة.
