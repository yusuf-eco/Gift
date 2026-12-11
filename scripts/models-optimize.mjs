// npm run models:optimize — ضغط وتحسين ملفات GLB قبل النشر
// المتطلبات: npx @gltf-transform/cli متوفر عالميًا، أو شغّل:
//   npm i -g @gltf-transform/cli
// الاستعمال: ضع ملفات glb في public/models/raw ثم شغّل السكريبت
import { execSync } from 'node:child_process';
import { readdirSync, existsSync, mkdirSync } from 'node:fs';

const RAW = 'public/models/raw';
const OUT = 'public/models';

if (!existsSync(RAW)) {
  console.error('ضع ملفات GLB الأصلية في public/models/raw أولاً.');
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

for (const f of readdirSync(RAW).filter(f => f.endsWith('.glb'))) {
  const inPath = `${RAW}/${f}`;
  const outPath = `${OUT}/${f}`;
  const tmp = `${RAW}/tmp-${f}`;
  execSync(`npx @gltf-transform optimize ${inPath} ${tmp} --compress draco --texture-compress webp`, { stdio: 'inherit' });
  execSync(`npx @gltf-transform dedup ${tmp} ${outPath} `, { stdio: 'inherit' });
  console.log('✔', f);
}
console.log('تم التحسين. الملفات في public/models — تأكد: أقل من 3MB و50 ألف مثلث.');
