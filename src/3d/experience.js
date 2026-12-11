import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { makeMaterials, makeBox, makeQuran, makeRug, makeTasbih } from './procedural/parts.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const targetColor = new THREE.Color(CONFIG.colors[0].hex);

/* ---- GLB اختياري ---- */
async function tryGLB(name) {
  try {
    const r = await fetch(`/models/${name}.glb`, { method: 'HEAD' });
    if (!r.ok) return null;
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    const loader = new GLTFLoader();
    try {
      const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js');
      const d = new DRACOLoader();
      d.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
      loader.setDRACOLoader(d);
    } catch { /* no draco */ }
    const gltf = await loader.loadAsync(`/models/${name}.glb`);
    return gltf.scene;
  } catch { return null; }
}

async function buildProduct() {
  const mats = makeMaterials(CONFIG.colors[0].hex);
  const product = { mats };
  product.box    = (await tryGLB('box'))          || makeBox(mats);
  product.quran  = (await tryGLB('quran'))        || makeQuran(mats);
  product.rug    = (await tryGLB('prayer-rug'))   || makeRug(mats);
  product.tasbih = (await tryGLB('tasbih'))       || makeTasbih(mats);
  return product;
}

/* ---- تحريك الألوان بـ lerp ---- */
export function setColor(c) { targetColor.set(c.hex); }

function tickColor(mats) {
  const targets = [mats.fabric_main, mats.beads, mats.tassel, mats.rugMat].filter(Boolean);
  for (const m of targets) {
    if (m.color) m.color.lerp(targetColor, 0.07);
    if (m.emissive) m.emissive.set(targetColor).multiplyScalar(0.08);
  }
}

/* ---- إضاءة قوية وواضحة ---- */
function addLights(scene) {
  // ضوء محيطي قوي جداً — يضمن رؤية المجسم حتى بلا توجيه
  scene.add(new THREE.AmbientLight(0xffe8c0, 3.5));

  // Key light من الأمام والأعلى
  const key = new THREE.DirectionalLight(0xfff0cc, 5.0);
  key.position.set(2, 4, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  scene.add(key);

  // ضوء من اليسار
  const left = new THREE.DirectionalLight(0xffd070, 3.0);
  left.position.set(-5, 2, 3);
  scene.add(left);

  // ضوء من اليمين ذهبي
  const right = new THREE.DirectionalLight(0xd4af37, 2.5);
  right.position.set(5, 1, 2);
  scene.add(right);

  // ضوء من الأسفل للملء
  const fill = new THREE.DirectionalLight(0xffffff, 1.5);
  fill.position.set(0, -3, 4);
  scene.add(fill);

  // PointLight مباشر على المجسم
  const pnt1 = new THREE.PointLight(0xfff0cc, 4.0, 20);
  pnt1.position.set(0, 5, 5);
  scene.add(pnt1);

  const pnt2 = new THREE.PointLight(0xd4af37, 2.0, 15);
  pnt2.position.set(-3, 2, 3);
  scene.add(pnt2);
}

function addGround(scene) {
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(5, 48),
    new THREE.ShadowMaterial({ opacity: 0.3 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
}

/* ---- AdaptiveDPR ---- */
function makeAdaptive(renderer) {
  const base = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(base);
  let frames = 0, t0 = performance.now(), low = false;
  return {
    tick() {
      frames++;
      const t = performance.now();
      if (t - t0 >= 2000) {
        const fps = frames / ((t - t0) / 1000);
        frames = 0; t0 = t;
        if (fps < 40 && !low)  { low = true;  renderer.setPixelRatio(Math.max(1, base * 0.6)); }
        else if (fps > 55 && low) { low = false; renderer.setPixelRatio(base); }
      }
    },
  };
}

/* ---- وضع البداية: المجسمات داخل العلبة ---- */
function placeInBox(product) {
  product.quran.position.set(0, 0.35, 0);
  product.quran.rotation.set(-Math.PI / 2, 0, 0);
  product.rug.position.set(0, 0.18, 0);
  product.rug.scale.setScalar(0.8);
  product.tasbih.position.set(0, 1.15, 0);
  product.tasbih.scale.setScalar(0.8);
}

/* ================================================================
   مشهد Hero
================================================================ */
export async function initHeroScene() {
  const wrap   = document.getElementById('hero-canvas-wrap');
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || !wrap) return;

  /* renderer بخلفية داكنة دافئة (بدل alpha شفاف) */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setClearColor(0x8B4513, 1); /* يطابق خلفية .hero-3d */
  renderer.setSize(wrap.clientWidth, wrap.clientHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.6;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const adaptive = makeAdaptive(renderer);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8B4513);
  // ضوء بيئي قوي جداً كـ fallback
  scene.add(new THREE.AmbientLight(0xffffff, 6.0));
  const camera = new THREE.PerspectiveCamera(45, wrap.clientWidth / wrap.clientHeight, 0.1, 50);
  camera.position.set(0, 2.0, 8.0);
  camera.lookAt(0, 0.5, 0);

  addLights(scene);
  addGround(scene);

  const product = await buildProduct();
  const group = new THREE.Group();
  group.add(product.box, product.quran, product.rug, product.tasbih);
  placeInBox(product);
  group.scale.setScalar(1.0);  // حجم طبيعي — لا تكبير مفرط
  group.position.set(0, -0.5, 0);
  scene.add(group);

  /* ميل مع المؤشر */
  const tilt = { x: 0, y: 0 };
  if (!reduceMotion) {
    addEventListener('pointermove', e => {
      tilt.x = (e.clientX / innerWidth  - 0.5) * 0.3;
      tilt.y = (e.clientY / innerHeight - 0.5) * 0.2;
    }, { passive: true });
    addEventListener('deviceorientation', async e => {
      if (e.gamma == null) return;
      if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
        try { await DeviceOrientationEvent.requestPermission(); } catch { return; }
      }
      tilt.x = Math.max(-0.3, Math.min(0.3,  e.gamma / 60));
      tilt.y = Math.max(-0.3, Math.min(0.3, (e.beta - 45) / 90));
    });
  }

  let visible = true;
  const loop = () => {
    if (visible) {
      const t = performance.now() / 1000;
      group.rotation.y  = t * 0.25;
      group.rotation.x += (tilt.y  - group.rotation.x) * 0.05;
      group.rotation.z += (-tilt.x - group.rotation.z) * 0.05;
      tickColor(product.mats);
      adaptive.tick();
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
  };
  loop();

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 }).observe(wrap);

  new ResizeObserver(() => {
    renderer.setSize(wrap.clientWidth, wrap.clientHeight, false);
    camera.aspect = wrap.clientWidth / wrap.clientHeight;
    camera.updateProjectionMatrix();
  }).observe(wrap);
}

/* ================================================================
   مشهد السرد بالتمرير
================================================================ */
export async function initStoryScene() {
  const stage  = document.getElementById('story-stage');
  const canvas = document.getElementById('story-canvas');
  if (!canvas || !stage) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setClearColor(0x8B4513, 1); /* يطابق خلفية section داكنة دافئة */
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.6;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const adaptive = makeAdaptive(renderer);
  const scene2 = new THREE.Scene();
  scene2.background = new THREE.Color(0x8B4513);
  scene2.add(new THREE.AmbientLight(0xffffff, 6.0));
  const camera = new THREE.PerspectiveCamera(40, stage.clientWidth / stage.clientHeight, 0.1, 50);
  camera.position.set(0, 2.2, 7);
  camera.lookAt(0, 0.5, 0);
  const scene = scene2;

  addLights(scene);
  addGround(scene);

  const product = await buildProduct();
  const group = new THREE.Group();
  group.add(product.box, product.quran, product.rug, product.tasbih);
  placeInBox(product);
  group.position.y = -0.6;
  scene.add(group);

  /* تعليقات السرد */
  const captions = [
    'العلبة البيضاء بالنافذة الشفافة والشريط الذهبي… أول ما تراه العين.',
    'المصحف المخملي بتطريزه الدائري — كتاب يرافق صاحبه كل يوم.',
    'السجادة المخملية بنقوشها البارزة — دفء ومكان للسجود أينما كنت.',
    'السبحة: 99 حبة لؤلؤية وشرابة بلون المجموعة… رفيقة الذكر.',
    'ستة ألوان منسقة بعناية… اختر ما يشبه من تحب.',
  ];
  const capEl = document.getElementById('story-caption');
  let capIdx = -1;
  const setCaption = i => { if (i !== capIdx && capEl) { capIdx = i; capEl.textContent = captions[i] ?? ''; } };

  /* GSAP ScrollTrigger */
  const { gsap }         = await import('gsap');
  const { ScrollTrigger } = await import('gsap/ScrollTrigger');
  gsap.registerPlugin(ScrollTrigger);

  const lid = product.box.userData?.lidPivot;
  const proxy = { p: 0 };

  function update(p) {
    if (lid) lid.rotation.x = -THREE.MathUtils.clamp(p / 0.25, 0, 1) * Math.PI * 0.75;

    const q = THREE.MathUtils.smoothstep(p, 0.2, 0.45);
    product.quran.position.set(0, 0.35 + q * 1.5, q * 1.6);
    product.quran.rotation.z = -q * 0.3;
    product.quran.rotation.x = -Math.PI / 2 + q * 0.5;

    const r = THREE.MathUtils.smoothstep(p, 0.4, 0.65);
    const fold = product.rug.userData?.fold;
    if (fold && fold.children[0]) fold.children[0].rotation.x = Math.PI - r * Math.PI;
    product.rug.position.set(0, 0.18, -r * 2.2);
    product.rug.scale.setScalar(0.8 + r * 0.55);

    const t = THREE.MathUtils.smoothstep(p, 0.6, 0.85);
    product.tasbih.position.set(0, 1.15 + t * 1.2, -t * 0.8);
    product.tasbih.rotation.y = t * Math.PI * 3;
    product.tasbih.scale.setScalar(0.8 + t * 0.45);

    camera.position.z = 7 - Math.sin(p * Math.PI) * 2.6;
    camera.position.y = 2.2 - Math.sin(p * Math.PI) * 1.0;
    camera.lookAt(0, 0.3 + Math.sin(p * Math.PI) * 0.8, 0);

    setCaption(p < 0.18 ? 0 : p < 0.45 ? 1 : p < 0.65 ? 2 : p < 0.85 ? 3 : 4);
  }

  update(0);

  ScrollTrigger.create({
    trigger: '#story',
    start: 'top 80%',
    end: 'bottom 20%',
    scrub: 0.6,
    animation: gsap.to(proxy, { p: 1, ease: 'none', onUpdate: () => update(proxy.p) }),
  });

  /* نقر على عنصر للاقتراب */
  const descs = {
    quran:  'المصحف المطرز: غلاف مخملي ناعم بتطريز دائري أنيق، حجم مناسب للحمل والقراءة اليومية.',
    rug:    'السجادة المخملية: نقوش بارزة، ملمس دافئ ومريح للسجود، تُطوى بسهولة وتُحمل في السفر.',
    tasbih: 'السبحة بالشرابة: حبات لؤلؤية أنيقة بشرابة بلون المجموعة، رفيقة الذكر في كل مكان.',
  };
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let zoomed = null;
  canvas.addEventListener('click', e => {
    if (zoomed) {
      gsap.to(camera.position, { z: 7, y: 2.2, duration: 0.8, ease: 'power2.out' });
      zoomed = null;
      setCaption(Math.min(4, Math.round(proxy.p * 4)));
      return;
    }
    const r0 = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r0.left) / r0.width) * 2 - 1, -((e.clientY - r0.top) / r0.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hits = ray.intersectObjects([product.quran, product.rug, product.tasbih], true);
    if (!hits.length) return;
    let obj = hits[0].object;
    let name = null;
    while (obj) {
      if (obj === product.quran)  { name = 'quran';  break; }
      if (obj === product.rug)    { name = 'rug';    break; }
      if (obj === product.tasbih) { name = 'tasbih'; break; }
      obj = obj.parent;
    }
    if (!name) return;
    zoomed = name;
    if (capEl) capEl.textContent = descs[name];
    const tgt = { quran: product.quran, rug: product.rug, tasbih: product.tasbih }[name];
    const wp = new THREE.Vector3();
    tgt.getWorldPosition(wp);
    gsap.to(camera.position, { x: wp.x, y: wp.y + 0.6, z: wp.z + 2.6, duration: 1, ease: 'power2.inOut' });
  });

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 }).observe(stage);

  const loop = () => {
    if (visible) {
      group.rotation.y += 0.002;
      tickColor(product.mats);
      adaptive.tick();
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
  };
  loop();

  new ResizeObserver(() => {
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
  }).observe(stage);
}


