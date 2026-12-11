// npm run images — تحويل صور public/images إلى WebP/AVIF بثلاث مقاسات + srcset جاهز
// المتطلبات: ضع الصور الأصلية (jpg/png) في public/images/src ثم شغّل السكريبت
import sharp from 'sharp';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const SRC = 'public/images/src';
const OUT = 'public/images';
const SIZES = [480, 900, 1600];

if (!existsSync(SRC)) {
  console.error('ضع الصور الأصلية في public/images/src أولاً (jpg/png)');
  process.exit(1);
}

let html = [];
for (const file of await readdir(SRC)) {
  if (!/\.(jpe?g|png)$/i.test(file)) continue;
  const name = file.replace(/\.[^.]+$/, '');
  const src = `${SRC}/${file}`;
  for (const size of SIZES) {
    const img = sharp(src).resize({ width: size, withoutEnlargement: true });
    await img.webp({ quality: 80 }).toFile(`${OUT}/${name}-${size}.webp`);
    await img.avif({ quality: 60 }).toFile(`${OUT}/${name}-${size}.avif`);
  }
  const meta = await sharp(src).metadata();
  html.push(`<picture>
  <source type="image/avif" srcset="/images/${name}-480.avif 480w, /images/${name}-900.avif 900w, /images/${name}-1600.avif 1600w" sizes="(max-width:700px) 90vw, 30vw">
  <img src="/images/${name}-900.webp" srcset="/images/${name}-480.webp 480w, /images/${name}-900.webp 900w, /images/${name}-1600.webp 1600w" sizes="(max-width:700px) 90vw, 30vw" width="${meta.width}" height="${meta.height}" loading="lazy" alt="ضع وصفًا عربيًا هنا">
</picture>`);
  console.log('✔', name);
}
await mkdir(OUT, { recursive: true });
await writeFile(`${OUT}/snippets.html`, html.join('\n'), 'utf8');
console.log('تم. مقاطع HTML جاهزة في public/images/snippets.html');
