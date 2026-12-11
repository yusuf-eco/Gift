# قائمة ما قبل الإطلاق

## المحتوى
- [ ] اسم العلامة بدل "أجمل هدية" (config.js + index.html + manifest)
- [ ] الدومين الحقيقي (config.js, canonical, og, sitemap, robots, JSON-LD)
- [ ] الأسعار الفعلية للباقات الثلاث في config.js
- [ ] خصم الكمية والحد الأدنى (config.js)
- [ ] مقاسات المصحف والسجادة الحقيقية (config.js → sizes)
- [ ] مدة التوصيل وسياسة الاستبدال النهائية (config.js → delivery)

## الصور (الأهم للثقة)
- [ ] صور حقيقية: real-green, real-burgundy, embroidery-macro, carpet-texture, tasbih-macro, box-window
- [ ] `npm run images` ونسخ srcset إلى index.html
- [ ] og-image.jpg (1200×630) + أيقونات 192/512 + apple-touch-icon
- [ ] alt عربي وصفي لكل صورة

## الآراء
- [ ] استبدال آراء config التجريبية بآراء وصور حقيقية من واتساب (بإذن أصحابها)
- [ ] عند توفر 3+ آراء: فعّل aggregateRating في JSON-LD Product

## الفيديو
- [ ] reel.mp4 + reel.webm في public/video + video-poster.jpg
- [ ] VideoObject JSON-LD بعد الرفع

## التتبع
- [ ] Meta Pixel ID, TikTok Pixel ID, GA4, Clarity في config.js
- [ ] tracking.enabled = true
- [ ] اختبار كل الأحداث بامتدادات Helper (انظر TRACKING.md)
- [ ] UTM في روابط الإعلانات (utm_source=meta / tiktok ...)

## التقنية
- [ ] `npm run build` بلا أخطاء
- [ ] Lighthouse ≥90 (أربعة) على الهاتف
- [ ] لا أخطاء console
- [ ] فحص على جهاز ضعيف (DevTools CPU 4x) — 3D يجب أن يهبط DPR
- [ ] prefers-reduced-motion: fallback صور
- [ ] WhatsApp: اختبار رسالة الطلب كاملة من الجوال
- [ ] 404، privacy، returns تعمل
- [ ] الدفع عند الاستلام مذكور في كل نقطة طلب

## الجملة والعمليات
- [ ] تسعير الجملة داخليًا قبل نشر قسم الجملة
- [ ] جهّز مخزون لكل لون (الأكثر طلبًا: أخضر وعنابي عادةً)
