# دليل الفيديو

الفيديوهات تُوضع في `/public/video` بصيغة MP4 (H.264) + WebM. المقطع الرئيسي `reel.mp4/webm` يظهر في قسم "شاهد الهدية". يبدأ عند الضغط فقط (muted + playsinline + preload=none).

## ضغط ffmpeg
```bash
# MP4 (H.264, عمودي)
ffmpeg -i raw.mp4 -vf scale=1080:1920:force_original_aspect_ratio=increase -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -c:a aac -b:a 96k reel.mp4
# WebM
ffmpeg -i reel.mp4 -c:v libvpx-vp9 -crf 34 -b:v 0 -c:a libopus reel.webm
```
الإعدادات العامة: 1080×1920 (9:16)، 30fps.

---

## سكريبت 1: Reel 20 ثانية (الرئيسي)
**الهدف:** Meta/TikTok ads — فتح العلبة ← العناصر ← الألوان ← CTA.

| زمن | اللقطة | النص على الشاشة |
|---|---|---|
| 0–3s | يد تفتح العلبة البيضاء، شريط ذهبي، نافذة شفافة | «هدية وحدة… فيها كل شي» |
| 3–7s | المصحف المخملي يُخرج ويُفتح صفحة، ماكرو التطريز | «مصحف مطرز، غلاف مخمل» |
| 7–10s | السجادة تنفتح على الأرض، ماكرو النقوش | «سجادة مخملية بنقوش بارزة» |
| 10–13s | السبحة تنسدل من اليد، لقطة الشرابة | «+ سبحة بشرابة» |
| 13–17s | النتقل السريع بين الألوان الستة (قط/كات) | «6 ألوان… اختر اللي كيشبهها» |
| 17–20s | العلبة مغلقة + رقم واتساب + «الدفع عند الاستلام» | «اطلب دابا — واتساب» |

**الصوت (دارجة مبسطة):** موسيقى هادئة بدون حقوق (Meta Sound Collection / Pixabay) + صوت فتح العلبة الطبيعي.
**UGC/voice-over اختياري:** «هدية نقطروا فيها… كاينة فأول كليك».

**Prompts تحريك (Runway/Kling) — من صور ثابتة:**
> camera slowly orbits the gift box, lid gently opens revealing velvet quran inside, warm cinematic lighting, subtle golden particles
> prayer beads fall in slow motion onto velvet, macro, shallow depth of field, warm light

---

## سكريبت 2: ردة فعل الأم (15 ثانية)
| زمن | اللقطة |
|---|---|
| 0–3s | يد تستلم العلبة من الموزع (POV) |
| 3–7s | أم تفتح العلبة، تلمس التطريز، تبسم |
| 7–11s | ترفع المصحف للكاميرا، دمعة فرح |
| 11–15s | تضم المُهدي/الهاتف، نص: «هديتك هي اللي كتبقى» + CTA |

نص صوتي: بدون تعليق — الموسيقى الهادئة وردة الفعل تكفي. التصوير: هاتف عمودي، ضوء طبيعي، بدون تمثيل مبالغ.
**Prompt تحريك:** elderly mother's hands gently opening white gift box with gold ribbon, warm home lighting, emotional, slow motion

---

## سكريبت 3: إعلان UGC 30 ثانية (صوت مغربي)
**الكلام (Darija):**
> «واش كتقلب على هدية تنفع؟ هاك الحل. مصحف مطرز، سجادة مخملية، وسبحة… كلشي فعلبة وحدة. ختار اللون، وكتب الاسم اللي بغيت. التوصيل لكل المغرب، والدفع كي توصلك. راسلنا دابا فواتساب.»

| زمن | المشهد |
|---|---|
| 0–5s | متحدث/متصلة بالهاتف تمسك العلبة أمام الكاميرا |
| 5–20s | قطع سريعة: فتح العلبة، كل قطعة قريبة، تبديل الألوان |
| 20–27s | نموذج الطلب على الهاتف: اختيار اللون ← إرسال واتساب |
| 27–30s | العلبة مغلقة + شعار + زر «اطلب دابا» |

النص على الشاشة: نفس الكلمات مختصرة. موسيقى: إيقاع هادئ بدون حقوق.
**Prompt تحريك:** young woman holding elegant white gift box, talking to camera, moroccan home background, warm lighting, subtle handheld camera feel

---

## التتبع
كل تشغيل للفيديو في الصفحة يطلق حدث `VideoPlay` (انظر TRACKING.md).
