# دليل نماذج 3D

## الحالة الحالية
الموقع يعمل **بالنماذج الإجرائية** (src/3d/procedural) فورًا بلا أي ملفات. عند وضع GLB في `/public/models` تُستعمل تلقائيًا (GLTFLoader + DRACO من CDN الرسمي).

## مواصفات GLB
- أقل من **3MB** لكل مجسم، أقل من **50 ألف مثلث**
- خامات PBR: baseColor + normal + roughness، بدقة 1024–2048
- أسماء الملفات: `box.glb`, `quran.glb`, `prayer-rug.glb`, `tasbih.glb`
- أسماء الخامات **ثابتة** لتغيير اللون برمجيًا:
  - `fabric_main` (المخمل الرئيسي: غلاف المصحف + السجادة + الشرابة)
  - `embroidery` (التطريز/الذهبي)
  - `beads` (حبات السبحة)
  - `tassel` (الشرابة)
- للعلبة: `box_white`, `box_gold`, `window_glass`

## Prompts جاهزة (Meshy / Tripo / Rodin)

**quran.glb:**
> Closed velvet Quran book, rounded corners, circular silver and gold embroidery medallion on the front cover, white page edge on one side, deep green velvet texture, PBR, clean topology, front view, studio lighting

**prayer-rug.glb:**
> Folded velvet prayer rug, deep emerald green with raised geometric islamic pattern, gold border, soft sheen fabric, folded in half lengthwise, PBR, clean topology, three-quarter view

**tasbih.glb:**
> Islamic prayer beads (tasbih), 99 pearl beads arranged in an open loop, gold imam separator bead, matching fabric tassel hanging below, PBR, clean topology, front view

**box.glb:**
> Elegant white gift box with hinged lid slightly ajar, transparent acetate window on top, gold satin ribbon cross with bow, small engraved label area on front, PBR, clean topology, three-quarter view

## سير العمل
1. ولّد/انمذج بالمجسم (Meshy/Tripo أو Blender)
2. Blender: نظّف الطوبولوجيا، سمّ الخامات بالأسماء أعلاه، صدّر glTF (.glb)
3. ضع الملف في `public/models/raw/`
4. `npm run models:optimize` (يتطلب `npm i -g @gltf-transform/cli`):
   ```
   npx @gltf-transform optimize in.glb out.glb --compress draco --texture-compress webp
   npx @gltf-transform dedup out.glb final.glb
   ```
5. تحقق: أقل من 3MB وأقل من 50k مثلث (افحص في https://gltf.report)

## ملاحظة تغيير الألوان
الكود (src/3d/experience.js → tickColor) يعمل lerp على ألوان الخامات المسماة أعلاه في كل إطار، لذا أي GLB يحترم الأسماء يتبدل لونه فوريًا مع مبدّل الألوان.
