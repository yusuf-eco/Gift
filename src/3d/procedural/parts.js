import * as THREE from 'three';
import { velvetTexture, patternNormal, medallionAlpha, giftLabelTexture } from './textures.js';

export function makeMaterials(defaultHex) {
  const c = new THREE.Color(defaultHex);
  // emissive قوي يضمن الرؤية حتى بلا GPU
  const emStr = c.clone().multiplyScalar(0.55);
  return {
    fabric_main: new THREE.MeshLambertMaterial({
      color: c.clone().multiplyScalar(1.4),
      emissive: emStr,
    }),
    embroidery: new THREE.MeshLambertMaterial({
      color: 0xFFD700,
      emissive: 0x886600,
    }),
    beads: new THREE.MeshLambertMaterial({
      color: c.clone().multiplyScalar(1.3),
      emissive: c.clone().multiplyScalar(0.4),
    }),
    tassel: new THREE.MeshLambertMaterial({
      color: c.clone().multiplyScalar(1.2),
      emissive: c.clone().multiplyScalar(0.35),
    }),
    boxWhite: new THREE.MeshLambertMaterial({
      color: 0xFAF5EC,
      emissive: 0x302820,
    }),
    boxGold: new THREE.MeshLambertMaterial({
      color: 0xFFD700,
      emissive: 0x665500,
    }),
    window: new THREE.MeshLambertMaterial({
      color: 0xDDEEFF,
      emissive: 0x112233,
      transparent: true,
      opacity: 0.55,
    }),
    pages: new THREE.MeshLambertMaterial({
      color: 0xFFFEF0,
      emissive: 0x1a1810,
    }),
  };
}

/* ---- علبة الهدية ---- */
export function makeBox(mats) {
  const g = new THREE.Group();
  const W = 3, H = 1.1, D = 2.1;

  const base = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mats.boxWhite);
  base.position.y = H / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // نافذة شفافة أمامية
  const win = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.78, D * 0.68), mats.window);
  win.position.set(0, H * 0.6, D / 2 + 0.005);
  g.add(win);

  // الغطاء بمفصل خلفي
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, H, -D / 2);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, 0.18, D + 0.08), mats.boxWhite);
  lid.position.set(0, 0.09, D / 2);
  lid.castShadow = true;
  lidPivot.add(lid);
  g.add(lidPivot);
  g.userData.lidPivot = lidPivot;

  // شريط ذهبي عمودي
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, H + 0.02, D + 0.06), mats.boxGold);
  r1.position.y = H / 2;
  // شريط أفقي
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, H + 0.02, 0.16), mats.boxGold);
  r2.position.y = H / 2;
  g.add(r1, r2);

  // عقدة الشريط
  const knot = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 12, 24), mats.boxGold);
  knot.position.y = H + 0.2;
  g.add(knot);

  // ملصق النص
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.6),
    new THREE.MeshBasicMaterial({ map: giftLabelTexture(), transparent: true })
  );
  label.position.set(0, H * 0.5, D / 2 + 0.007);
  g.add(label);

  return g;
}

/* ---- المصحف ---- */
export function makeQuran(mats) {
  const g = new THREE.Group();
  const W = 1.15, H = 0.1, D = 1.55;

  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mats.fabric_main);
  body.castShadow = true;
  g.add(body);

  // حافة الأوراق
  const pages = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, H * 0.88, D * 0.97), mats.pages);
  pages.position.x = W * 0.045;
  g.add(pages);

  // تطريز دائري
  const alpha = medallionAlpha();
  const med = new THREE.Mesh(
    new THREE.CircleGeometry(0.34, 48),
    new THREE.MeshStandardMaterial({
      color: 0xFFD700, metalness: 0.9, roughness: 0.2,
      alphaMap: alpha, transparent: true,
      emissive: new THREE.Color(0x8B6914), emissiveIntensity: 0.3,
    })
  );
  med.rotation.x = -Math.PI / 2;
  med.position.y = H / 2 + 0.004;
  g.add(med);

  return g;
}

/* ---- السجادة ---- */
export function makeRug(mats) {
  const g = new THREE.Group();
  const nrm = patternNormal();
  nrm.wrapS = nrm.wrapT = THREE.RepeatWrapping;
  nrm.repeat.set(2, 3);

  const rugMat = new THREE.MeshLambertMaterial({
    color: mats.fabric_main.color.clone(),
    emissive: new THREE.Color(0x0a0804),
  });
  mats.rugMat = rugMat;

  const L = 2.4, W2 = 1.5, TH = 0.055;

  const fold = new THREE.Group();
  // النصف الخلفي (تحت)
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(L, TH, W2 / 2), rugMat);
  bottom.position.z = W2 / 4;
  bottom.castShadow = true;
  bottom.receiveShadow = true;
  fold.add(bottom);

  // النصف الأمامي (مطوي للأعلى)
  const top = new THREE.Mesh(new THREE.BoxGeometry(L, TH, W2 / 2), rugMat);
  top.position.set(0, TH, W2 / 4);
  top.rotation.x = Math.PI; // مطوي
  top.castShadow = true;
  fold.add(top);

  g.add(fold);
  g.userData.fold = fold;
  return g;
}

/* ---- السبحة ---- */
export function makeTasbih(mats) {
  const g = new THREE.Group();
  const N = 99, R = 0.55;

  const beads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.036, 14, 10),
    mats.beads,
    N
  );
  beads.castShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const a = (i / (N - 1)) * Math.PI * 1.75 - Math.PI * 0.87;
    dummy.position.set(Math.cos(a) * R, Math.sin(a) * R * 0.8, 0);
    dummy.updateMatrix();
    beads.setMatrixAt(i, dummy.matrix);
  }
  g.add(beads);
  g.userData.beads = beads;

  // الإمام الذهبي
  const imam = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.17, 16), mats.embroidery);
  imam.position.set(0, -R * 0.8 - 0.12, 0);
  g.add(imam);

  // الشرابة
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 20, 1, true), mats.tassel);
  tassel.position.set(0, -R * 0.8 - 0.35, 0);
  tassel.rotation.x = Math.PI;
  g.add(tassel);

  g.position.y = 1.2;
  return g;
}
