# دليل التتبع

## الإعداد
كل IDs في `src/config.js` → `tracking`. ضع IDs حقيقية ثم فعّل `enabled: true`. الأدوات تُحمّل بعد 2 ثانية من فتح الصفحة (وليس فورًا) — إن أضفت لاحقًا CMP/إشعار كوكيز، حرّك نداء `initTracking()` وراء الموافقة.

الأدوات: Meta Pixel، TikTok Pixel، GA4، Microsoft Clarity.

## الأحداث (مُنفّذة في src/js/tracker.js)
| الحدث | متى | أين يظهر |
|---|---|---|
| PageView | فتح الصفحة | Meta تلقائيًا |
| ViewContent | ظهور أي قسم (مرة) | الكل |
| SelectColor | اختيار لون (كل مرة) | Meta/TikTok/GA4 |
| ChangePackage | اختيار باقة | الكل |
| ClickWhatsApp | كل زر واتساب (يطلق أيضًا Contact/Lead في Meta) | الكل |
| SubmitOrderForm | إرسال النموذج (Lead/SubmitForm) | الكل |
| ScrollDepth | 25/50/75/100% | GA4 |
| VideoPlay | تشغيل الفيديو | الكل |

## UTM
أي `?utm_source=...` في رابط الإعلان يُضاف تلقائيًا كسطر «مصدر الإعلان» في رسالة الواتساب — هكذا تعرف مصدر كل طلب حتى بدون Pixel (انظر src/js/whatsapp.js).

## اختبار الأحداث
1. `npm run dev` وافتح console — كل حدث يظهر `[track] ...`
2. Meta: امتداد Meta Pixel Helper على Chrome، تحقق من ClickWhatsApp
3. TikTok: TikTok Pixel Helper
4. GA4: DebugView بالـ ga4Id
5. Clarity: لوحة الرقابة بعد ساعة من الزيارات

## ربط الإعلانات
- Meta: استعمل البكسل + Conversions API لاحقًا عند الحجم
- TikTok: Events API عبر الخادم عند التوسع
- قارن: تكلفة الرسالة على واتساب (ClickWhatsApp) مقابل تكلفة Lead
