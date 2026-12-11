import * as THREE from 'three';

function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

/* نسيج مخملي: ضوضاء خفيفة على لون صلب */
export function velvetTexture(hex = '#0F3D2E', size = 256) {
  const [c, ctx] = mkCanvas(size, size);
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, size, size);
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 20;
    d[i]     = Math.max(0, Math.min(255, d[i]     + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* normal map للنقوش: نجمة ثمانية متكررة */
export function patternNormal(size = 512) {
  const [c, ctx] = mkCanvas(size, size);
  ctx.fillStyle = '#8080ff';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#a8a8ff';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const cx = 85 + col * 170;
      const cy = 85 + row * 170;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const rad = i % 2 === 0 ? 55 : 32;
        const a = (i / 16) * Math.PI * 2;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* alpha map: زخرفة دائرية للتطريز */
export function medallionAlpha(size = 512) {
  const [c, ctx] = mkCanvas(size, size);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2, cy = size / 2;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 6;

  [0.42, 0.34, 0.26].forEach((r, i) => {
    ctx.beginPath();
    ctx.arc(cx, cy, size * r, 0, Math.PI * 2);
    ctx.stroke();
    if (i === 0) {
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * size * r, cy + Math.sin(a) * size * r);
        ctx.lineTo(cx + Math.cos(a) * size * (r - 0.05), cy + Math.sin(a) * size * (r - 0.05));
        ctx.stroke();
      }
    }
  });

  // نجمة ثمانية مركزية
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const rad = i % 2 === 0 ? size * 0.14 : size * 0.08;
    const a = (i / 16) * Math.PI * 2;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#fff';
  ctx.fill();

  return new THREE.CanvasTexture(c);
}

/* نص "أجمل هدية" للعلبة */
export function giftLabelTexture(size = 512) {
  const [c, ctx] = mkCanvas(size, size / 2);
  ctx.clearRect(0, 0, size, size / 2);
  ctx.fillStyle = '#D4AF37';
  ctx.font = `700 ${Math.floor(size / 6)}px Cairo, Tahoma, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('\u0623\u062C\u0645\u0644 \u0647\u062F\u064A\u0629', size / 2, size / 5);
  ctx.font = `400 ${Math.floor(size / 15)}px Cairo, Tahoma, sans-serif`;
  ctx.fillText('\u0645\u0635\u062D\u0641 \u2022 \u0633\u062C\u0627\u062F\u0629 \u2022 \u0633\u0628\u062D\u0629', size / 2, size / 2.4);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
