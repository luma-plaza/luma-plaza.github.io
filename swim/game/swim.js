/* LUMA SWIM — phần hiển thị 3D, điều khiển, Vàng. Luật ở core/swim.js. Bản thử R0/R1: hình khối đơn giản, chưa có nhạc. Thiết kế điện thoại dọc. */
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/addons/loaders/GLTFLoader.js';

const R = window.SWIM_CORE;
const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const K_SAVE = 'lpSwimState', K_SW = 'lpSharedWallet', K_PREFS = 'lpPrefs';
const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const todayIso = () => new Date().toLocaleDateString('sv-SE');
const fmt = n => Number(n).toLocaleString('vi-VN');
const prefs = () => Object.assign({sfx: true, music: true, hap: true, calm: false, svol: .9, mvol: .8}, lsJ(K_PREFS) || {});
const setPref = (k, v) => lsSet(K_PREFS, Object.assign(lsJ(K_PREFS) || {}, {[k]: v}));
const calm = () => { const c = prefs().calm; return c === undefined || c === null ? matchMedia('(prefers-reduced-motion: reduce)').matches && !Q.has('motion') : !!c; };   // chưa chọn thì theo hệ điều hành; đã chọn trong Cài đặt thì theo lựa chọn

/* ---------- ví chung (cùng khóa với Plaza, Poker, Reef, Blocks) ---------- */
function readWallet() {
  const sw = lsJ(K_SW);
  if (sw && typeof sw.gold === 'number') return {chips: Math.max(0, Math.floor(sw.chips || 0)), gold: Math.max(0, Math.floor(sw.gold || 0))};
  return {chips: 20000, gold: 5};
}
function addGold(n) {
  const cur = readWallet();
  lsSet(K_SW, {chips: cur.chips, gold: cur.gold + n, updatedAt: Date.now(), source: 'swim'});
  $('goldNum').textContent = fmt(cur.gold + n);
}
let save = R.normalizeSave(lsJ(K_SAVE));
R.rollDay(save, todayIso());
const persist = () => lsSet(K_SAVE, save);

/* ---------- âm thanh đơn giản (WebAudio), theo lpPrefs ---------- */
let ac = null;
const unlock = () => { try { if (bgmOn && bgm.paused && prefs().music !== false) musicSet(true); ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
function beep(f, d, type, v, delay) {
  const p = prefs(); if (!p.sfx || !ac) return;
  const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), gn = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); gn.gain.setValueAtTime((v || .08) * (p.svol ?? .9), t); gn.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + d);
}
/* nhạc nền (swim/audio/bgm-swim.m4a, vòng lặp): chỉ bắt đầu sau lần chạm đầu; nhanh dần theo tốc độ; theo lpPrefs.music */
const bgm = new Audio('audio/bgm-swim.m4a'); bgm.loop = true; bgm.preload = 'auto';
let bgmOn = false;
function musicSet(on, quiet) {
  bgmOn = on;
  const p = prefs(); bgm.volume = Math.max(0, Math.min(1, (p.mvol ?? .8) * (quiet ? .35 : .7)));
  if (on && p.music !== false) { const pr = bgm.play(); if (pr && pr.catch) pr.catch(() => {}); } else bgm.pause();
}
const buzz = ms => { if (prefs().hap && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); };

/* ---------- cảnh 3D ---------- */
const stage = $('stage'), cv = $('cv');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); }
catch (e) { document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:30px">Máy này chưa hỗ trợ 3D (WebGL).<br><a href="../index.html" style="color:#ffe69a">Về Plaza</a></p>'); throw e; }
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const FOG_NEAR = new THREE.Color(0x1e8fc0), FOG_MID = new THREE.Color(0x0b3a78), FOG_DEEP = new THREE.Color(0x031428), fogCol = new THREE.Color();
const SUN_NEAR = new THREE.Color(0xfff3d0), SUN_MID = new THREE.Color(0x9bd2ff), SUN_DEEP = new THREE.Color(0x4a78c8);
scene.background = new THREE.Color(0x1e8fc0); scene.fog = new THREE.Fog(0x1e8fc0, 10, 58);
const camera = new THREE.PerspectiveCamera(62, .5, .1, 80);
scene.add(new THREE.HemisphereLight(0xbfeaff, 0x1a4a60, 1.6));
const sun = new THREE.DirectionalLight(0xfff3d0, 1.6); sun.position.set(-3, 9, 4); scene.add(sun);

const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .7, metalness: 0}, o));
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const LW = R.LANE_W;

// sàn cát có vạch làn trôi
const floorTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#c9b27a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(' + (i % 2 ? '255,245,200' : '120,95,50') + ',.18)'; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 6, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.35)'; for (const px of [256 / 3 * 1 - 3, 256 / 3 * 2 - 3]) x.fillRect(px, 0, 6, 90);   // vạch phân làn
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
const FLOOR_W = LW * 3, FLOOR_L = 90;
floorTex.repeat.set(1, FLOOR_L / 6);
const floor = mesh(new THREE.PlaneGeometry(FLOOR_W, FLOOR_L).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({map: floorTex, roughness: 1}), 0, 0, -FLOOR_L / 2 + 8);
scene.add(floor);
const world = new THREE.Group(); scene.add(world);     // toàn bộ đường/trang trí/chướng ngại đứng yên trong 'world'; khung hình xoay/dời ngược lại theo cá nên khúc cua chỉ là phép xoay
const G0 = {segs: [{s0: 0, x: 0, z: 0, h: 0}], turns: []}, AY = new THREE.Vector3(0, 1, 0);
let hs = 0;
for (const sx of [-1, 1]) scene.add(mesh(new THREE.PlaneGeometry(40, FLOOR_L).rotateX(-Math.PI / 2), M(0x9b8a62, {roughness: 1}), sx * (FLOOR_W / 2 + 20), -.08, -FLOOR_L / 2 + 8));

// hai bờ san hô / đá trôi theo
const decor = [];
const decorMats = [M(0xff6f91), M(0xff9a3d), M(0xb56cff), M(0x6e7b8a), M(0xe84a5f)];
for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 14; i++) {
  const g = new THREE.Group(), h = 1.2 + Math.random() * 2.6, m = decorMats[(i + (side > 0 ? 2 : 0)) % 5];
  if (i % 3 === 0) g.add(mesh(new THREE.DodecahedronGeometry(.8 + Math.random() * .8), m, 0, .5, 0));
  else for (let k = 0; k < 3; k++) g.add(mesh(new THREE.ConeGeometry(.28 + Math.random() * .25, h * (1 - k * .22), 6), m, (k - 1) * .5, h * (1 - k * .22) / 2, (k % 2) * .3));
  g.userData = {i, side, off: FLOOR_W / 2 + 1.2 + Math.random() * 3.5}; decor.push(g); world.add(g);
}
const DECOR_STEP = 7, DECOR_L = 14 * DECOR_STEP;

// bong bóng
const BUB = 70, bubPos = new Float32Array(BUB * 3), bubSpd = new Float32Array(BUB);
for (let i = 0; i < BUB; i++) { bubPos[i * 3] = (Math.random() - .5) * 14; bubPos[i * 3 + 1] = Math.random() * 7; bubPos[i * 3 + 2] = -Math.random() * 50 + 6; bubSpd[i] = .4 + Math.random() * .8; }
const bubGeo = new THREE.BufferGeometry(); bubGeo.setAttribute('position', new THREE.BufferAttribute(bubPos, 3));
const bubbles = new THREE.Points(bubGeo, new THREE.PointsMaterial({color: 0xdff6ff, size: .14, transparent: true, opacity: .7, depthWrite: false}));
scene.add(bubbles);

/* ---------- không khí đại dương: caustic lấp lánh, tia nắng (god rays), mặt nước, vòm san hô, rong biển, đàn cá ---------- */
const causticTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 36; i++) {
    const cx = Math.random() * 256, cy = Math.random() * 256, r = 18 + Math.random() * 34;
    const gr = x.createRadialGradient(cx, cy, r * .55, cx, cy, r);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.82, 'rgba(130,235,255,.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 10); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const causticMat = new THREE.MeshBasicMaterial({map: causticTex, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false});
const causticPlane = mesh(new THREE.PlaneGeometry(FLOOR_W + 14, FLOOR_L).rotateX(-Math.PI / 2), causticMat, 0, .05, -FLOOR_L / 2 + 8);
scene.add(causticPlane);

const surfacePlane = mesh(new THREE.PlaneGeometry(56, FLOOR_L).rotateX(Math.PI / 2),
  new THREE.MeshBasicMaterial({map: causticTex, color: 0x7ae6ff, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false}),
  0, 13.5, -FLOOR_L / 2 + 8);
scene.add(surfacePlane);

const rayTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(200,248,255,.36)'); gr.addColorStop(.55, 'rgba(110,220,255,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr;
  const hgr = x.createRadialGradient(64, 0, 10, 64, 128, 128);
  hgr.addColorStop(0, 'rgba(255,250,210,.30)'); hgr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillRect(0, 0, 128, 256); x.fillStyle = hgr; x.fillRect(0, 0, 128, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const sunbeams = [];
for (let i = 0; i < 6; i++) {
  const sm = new THREE.MeshBasicMaterial({map: rayTex, transparent: true, opacity: .24, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
  const ray = mesh(new THREE.PlaneGeometry(3.4 + (i % 2) * 1.4, 18), sm, (i % 2 ? 1 : -1) * (1.8 + (i % 3) * 1.4), 7.8, -6 - i * 8.5);
  ray.rotation.z = (i % 2 ? -.22 : .22);
  ray.userData = {i, baseX: ray.position.x, baseRot: ray.rotation.z};
  sunbeams.push(ray); scene.add(ray);
}

// 3 cổng vòm san hô – đá vàng bắc ngang qua 3 làn bơi
const arches = [];
const archStone = M(0x1f5f7a, {roughness: .85}), archGold = M(0xf2bb48, {roughness: .35, metalness: .55, emissive: 0x3b2606});
for (let i = 0; i < 3; i++) {
  const g = new THREE.Group();
  const arc = mesh(new THREE.TorusGeometry(FLOOR_W * .66, .34, 10, 32, Math.PI), archStone, 0, 2.2, 0);
  const rim = mesh(new THREE.TorusGeometry(FLOOR_W * .66, .11, 8, 32, Math.PI), archGold, 0, 2.2, .26);
  g.add(arc, rim);
  for (const sx of [-1, 1]) {
    g.add(mesh(new THREE.CylinderGeometry(.42, .54, 2.3, 10), archStone, sx * FLOOR_W * .66, 1.15, 0));
    g.add(mesh(new THREE.TorusGeometry(.46, .08, 8, 16).rotateX(Math.PI / 2), archGold, sx * FLOOR_W * .66, 2.15, 0));
    const lamp = mesh(new THREE.SphereGeometry(.18, 10, 8), new THREE.MeshBasicMaterial({color: 0xffe8a0}), sx * FLOOR_W * .66, 2.55, .36);
    g.add(lamp);
  }
  g.userData = {i}; arches.push(g); world.add(g);
}
const ARCH_STEP = 32, ARCH_L = arches.length * ARCH_STEP;

// rong biển lắc lư theo dòng nước hai bên hẻm
const kelps = [];
const kelpMat = M(0x188f68, {roughness: .65, emissive: 0x052e22, side: THREE.DoubleSide});
for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 12; i++) {
  const h = 2.6 + (i % 4) * .85;
  const k = mesh(new THREE.PlaneGeometry(.42, h, 1, 3).translate(0, h / 2, 0), kelpMat, 0, 0, 0);
  k.rotation.y = (i * .9) % Math.PI;
  k.userData = {i, side, off: FLOOR_W / 2 + .95 + (i % 3) * 1.1, ph: i * 1.1 + (side > 0 ? 2 : 0)};
  kelps.push(k); world.add(k);
}
const KELP_STEP = 7.5, KELP_L = 12 * KELP_STEP;

// 2 đàn cá nhỏ bơi ngang phía xa cho đại dương sống động
const ambSchools = [];
for (let s = 0; s < 4; s++) {
  const g = new THREE.Group();
  const col = [0xffd07a, 0x7ce6ff, 0xff8fb8, 0xb6ff8a][s];
  const fm = new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: .68});
  for (let j = 0; j < 7; j++) {
    const f = mesh(new THREE.ConeGeometry(.12, .45, 5).rotateZ(Math.PI / 2), fm, (j % 4) * .55 - .8, Math.floor(j / 4) * .38, (j % 3) * .35 - .35);
    g.add(f);
  }
  g.userData = {s, y: 2.4 + (s % 2) * 1.7 + s * .25, z: -16 - s * 13, spd: 2 + s * .6, dir: s % 2 ? -1 : 1};
  ambSchools.push(g); scene.add(g);
}

// hạt sáng nổ khi ăn ngọc trai (18 hạt additive)
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15);
  gr.addColorStop(0, '#fff'); gr.addColorStop(.55, '#ffffffcc'); gr.addColorStop(1, '#ffffff00'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
const SPK_N = 18, spkPos = new Float32Array(SPK_N * 3), spkVel = new Float32Array(SPK_N * 3);
for (let i = 0; i < SPK_N; i++) spkPos[i * 3 + 1] = -99;
const spkGeo = new THREE.BufferGeometry(); spkGeo.setAttribute('position', new THREE.BufferAttribute(spkPos, 3));
const spk = new THREE.Points(spkGeo, new THREE.PointsMaterial({color: 0xffe89a, size: .22, map: dotTex, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false}));
spk.frustumCulled = false; scene.add(spk);
let spkLife = 0;
function spawnSpark(x, y) {
  if (calm()) return;
  spkLife = .48;
  for (let i = 0; i < SPK_N; i++) {
    const a = (i / SPK_N) * Math.PI * 2 + Math.random() * .3, sp = 1.6 + Math.random() * 2.2;
    spkPos[i * 3] = x; spkPos[i * 3 + 1] = y; spkPos[i * 3 + 2] = 0;
    spkVel[i * 3] = Math.cos(a) * sp; spkVel[i * 3 + 1] = Math.sin(a) * sp + .6; spkVel[i * 3 + 2] = (Math.random() - .5) * 1.8;
  }
  spkGeo.attributes.position.needsUpdate = true;
}

/* ---------- trang trí đã mua: vệt nước sau cá, khung số mét, màu ngọc trai ---------- */
const TRAIL_N = 48, trPos = new Float32Array(TRAIL_N * 3), trCol = new Float32Array(TRAIL_N * 3), trLife = new Float32Array(TRAIL_N);
const trGeo = new THREE.BufferGeometry();
trGeo.setAttribute('position', new THREE.BufferAttribute(trPos, 3)); trGeo.setAttribute('color', new THREE.BufferAttribute(trCol, 3));
const trail = new THREE.Points(trGeo, new THREE.PointsMaterial({size: .17, map: dotTex, vertexColors: true, transparent: true, opacity: .95, depthWrite: false}));
trail.frustumCulled = false; trail.visible = false; scene.add(trail);
let trailId = 'trail:none', trI = 0, trAcc = 0;
const tmpC = new THREE.Color();
function applyCosmetics() {
  trailId = R.equipped(save, 'trail').id;
  const fr = R.equipped(save, 'frame').id.split(':')[1], m = $('meters').parentNode;
  m.className = 'rnMeters' + (fr === 'none' ? '' : ' fr-' + fr);
  const pe = R.equipped(save, 'pearl');
  { const none = pe.id === 'pearl:none'; pearlCoreMat.color.set(none ? '#ffffff' : pe.color).lerp(new THREE.Color('#ffffff'), none ? 0 : .35); pearlHaloMat.color.set(none ? '#bfe9ff' : pe.color); }
  if (typeof MV !== 'undefined' && MV.pearl) { const none = pe.id === 'pearl:none'; MV.pearl.color.set(none ? '#ffffff' : pe.color); MV.pearl.emissive.set(none ? 0xaedcff : pe.color); MV.pearl.emissiveIntensity = none ? .7 : .45; }
}
function trailStep(dt, x, y, speed, tt) {
  trail.visible = trailId !== 'trail:none' && !calm() && mode === 'play';
  if (!trail.visible) return;
  trAcc += dt;
  while (trAcc > .025) {
    trAcc -= .025; const i = trI++ % TRAIL_N;
    trPos[i * 3] = x + (Math.random() - .5) * .3; trPos[i * 3 + 1] = y + .1 + Math.random() * .3; trPos[i * 3 + 2] = 1.3; trLife[i] = 1;
    if (trailId === 'trail:rainbow') tmpC.setHSL((tt * .6 + i * .07) % 1, .9, .62); else tmpC.set(R.itemById(trailId).color);
    trCol[i * 3] = tmpC.r; trCol[i * 3 + 1] = tmpC.g; trCol[i * 3 + 2] = tmpC.b;
  }
  for (let i = 0; i < TRAIL_N; i++) { if (trLife[i] > 0) { trLife[i] -= dt * 1.4; trPos[i * 3 + 2] += speed * dt; trPos[i * 3 + 1] += dt * .4; } else trPos[i * 3 + 1] = -99; }
  trGeo.attributes.position.needsUpdate = true; trGeo.attributes.color.needsUpdate = true;
}


// cá của người chơi (mặt quay về phía -z)
const fish = new THREE.Group(); let tail = new THREE.Group();
{
  const body = mesh(new THREE.SphereGeometry(.5, 14, 10), M(0xff8a3d, {roughness: .5, emissive: 0x4a1a00}));
  body.scale.set(.62, .75, 1.35); fish.add(body);
  { const fin = mesh(new THREE.ConeGeometry(.3, .6, 4).rotateX(Math.PI), M(0xffd23a), 0, .62, .1); fin.scale.x = .3; fish.add(fin); }
  for (const sx of [-1, 1]) { fish.add(mesh(new THREE.SphereGeometry(.09, 8, 6), M(0xffffff), sx * .24, .15, -.5)); fish.add(mesh(new THREE.SphereGeometry(.05, 8, 6), M(0x111111), sx * .29, .15, -.55)); }
  tail.position.set(0, 0, .6);
  { const t = mesh(new THREE.ConeGeometry(.45, .8, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4).translate(0, 0, .35), M(0xffb347)); t.scale.x = .4; tail.add(t); }
  fish.add(tail);
}
fish.scale.setScalar(.85);
scene.add(fish);

// chướng ngại và ngọc trai
const geo = {
  cone: new THREE.ConeGeometry(.3, 1.05, 6), post: new THREE.CylinderGeometry(.07, .07, 3, 6), rock: new THREE.DodecahedronGeometry(.85),
  jelly: new THREE.SphereGeometry(.55, 14, 10, 0, Math.PI * 2, 0, Math.PI * .62), tent: new THREE.CylinderGeometry(.03, .02, .9, 5), pearl: new THREE.SphereGeometry(.22, 12, 8), buoy: new THREE.SphereGeometry(.16, 8, 6)
};
const mat = {
  coral: [M(0xff4f7a, {emissive: 0x3a0612}), M(0xff9a3d, {emissive: 0x3a1a00})], net: new THREE.MeshBasicMaterial({color: 0xcfe9d0, transparent: true, opacity: .55, side: THREE.DoubleSide}),
  post: M(0x5a4630), rock: M(0x6b7684, {roughness: 1}), jelly: M(0xc27bff, {emissive: 0x7a2ad0, emissiveIntensity: .9, transparent: true, opacity: .85}), pearl: M(0xffffff, {emissive: 0xaedcff, emissiveIntensity: .9, roughness: .2}), buoy: M(0xff7a33, {emissive: 0x552200})
};
const netTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#e8f6e0'; x.lineWidth = 6;
  for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
mat.net.map = netTex; mat.net.alphaTest = .2;
function build(o) {
  if (o.type === 'pearl') return makePearl();
  const g = new THREE.Group();
  if (tpl) return buildModel(o);
  if (o.type === 'coral') { for (let k = 0; k < 3; k++) g.add(mesh(geo.cone, mat.coral[k % 2], (k - 1) * .42, .52 + (k === 1 ? .25 : 0), (k % 2) * .18).translateY(0)); g.children[1].scale.y = 1.35; }
  else if (o.type === 'net') {
    for (const sx of [-1, 1]) g.add(mesh(geo.post, mat.post, sx * (LW * .48), 1.5, 0));
    g.add(mesh(new THREE.PlaneGeometry(LW * .95, 2.1), mat.net, 0, 2.05, 0));
    for (const sx of [-1, 1]) g.add(mesh(geo.buoy, mat.buoy, sx * (LW * .48), 3.05, 0));
  } else if (o.type === 'rock') { const r = mesh(geo.rock, mat.rock, 0, .8, 0); r.scale.set(1, .9, 1); r.rotation.y = o.z * 1.7; g.add(r); }
  else if (o.type === 'jelly') { g.add(mesh(geo.jelly, mat.jelly, 0, 1.2, 0)); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.add(mesh(geo.tent, mat.jelly, Math.cos(a) * .3, .75, Math.sin(a) * .3)); } }
  else if (o.type === 'pearl') g.add(mesh(geo.pearl, mat.pearl, 0, 1.0, 0));
  world.add(g); return g;
}
const views = new Map();

/* ---------- mô hình dựng bằng Blender (swim/models/swim.glb); lỗi thì giữ hình khối tạm ở trên ---------- */
let tpl = null;
const vmat = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({vertexColors: true, roughness: .75, metalness: 0}, o));
const MV = {body: vmat({roughness: .5}), solid: vmat(), baked: new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false, color: 0xd8d8d8}), road: vmat({roughness: 1}), jelly: vmat({emissive: 0x6a22b8, emissiveIntensity: .55, transparent: true, opacity: .92, roughness: .35}), pearl: vmat({roughness: .15, emissive: 0xaedcff, emissiveIntensity: .7})};
for (const k in MV) MV[k].color.setScalar(1.0);   // màu đỉnh nướng hơi tối: nhân sáng lên
MV.baked.color.setScalar(.85);
const BAKED = new Set(['coral', 'net_posts', 'rock', 'decor_a', 'decor_b', 'decor_d']);   // đã nướng sáng trong Blender: dùng vật liệu không đèn
const part = (name, material) => { const m = tpl[name].clone(); m.material = BAKED.has(name) ? MV.baked : material; return m; };
function buildModel(o) {
  const g = new THREE.Group();
  if (o.type === 'coral') g.add(part('coral', MV.solid));
  else if (o.type === 'net') { g.add(part('net_posts', MV.solid)); g.add(mesh(new THREE.PlaneGeometry(LW * .82, 2.0), mat.net, 0, 2.05, 0)); }
  else if (o.type === 'rock') { g.add(part('rock', MV.solid)); }
  else if (o.type === 'jelly') g.add(part('jelly', MV.jelly));
  else if (o.type === 'pearl') { const p = part('pearl', MV.pearl); p.position.y = 1.0; g.add(p); }
  world.add(g); return g;
}
const ROAD_L = 12, ROAD_N = 8, roadTiles = [];
function applyModels() {

  fish.clear(); fish.add(part('fish_body', MV.body)); tail = part('fish_tail', MV.body); fish.add(tail); fish.scale.setScalar(1.3);
  for (const d of decor) d.removeFromParent();
  decor.length = 0;
  const names = ['decor_a', 'decor_b', 'decor_c', 'decor_d', 'decor_a', 'decor_b'];
  for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 14; i++) {
    const g = new THREE.Group(), m = part(names[(i * 5 + (side > 0 ? 2 : 0)) % names.length], MV.solid), sc = (names[(i * 5 + (side > 0 ? 2 : 0)) % names.length] === 'decor_c' ? .55 : .9) + Math.random() * (names[(i * 5 + (side > 0 ? 2 : 0)) % names.length] === 'decor_c' ? .4 : 1.1);
    m.scale.setScalar(sc); g.add(m);
    g.userData = {i, side, off: FLOOR_W / 2 + 1.4 + Math.random() * 3.5}; decor.push(g); world.add(g);
  }
  for (const v of views.values()) v.removeFromParent(); views.clear();      // dựng lại chướng ngại bằng mô hình mới
}
/* dải chi tiết hai bên đường (san hô, rong, hải quỳ, sò): dựng SẴN 1 lần thành 8 hình gộp (mỗi hình 1 lệnh vẽ, màu đỉnh có sẵn đậm→sáng),
   gắn vào từng đoạn lát nên trôi theo đường mà không tốn tính toán mỗi khung */
const STRIP_N = 8;
function stripGeo(seed) {
  let a = seed; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const P = [], C = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), c1 = new THREE.Color(), c2 = new THREE.Color(), c = new THREE.Color();
  const base = {
    kelp: new THREE.ConeGeometry(.13, 1, 4).translate(0, .5, 0).toNonIndexed(), cone: new THREE.ConeGeometry(.3, 1, 5).translate(0, .5, 0).toNonIndexed(),
    fan: new THREE.ConeGeometry(.55, .9, 3).translate(0, .45, 0).toNonIndexed(), brain: new THREE.IcosahedronGeometry(.5, 0).toNonIndexed(), shell: new THREE.ConeGeometry(.22, .3, 6).translate(0, .15, 0).toNonIndexed()
  };
  const pal = {kelp: [0x0b5a45, 0x58f0a0], cone: [0x7a1d4e, 0xff6f9b], fan: [0x6a2a86, 0xd68bff], brain: [0x8a4a1c, 0xffb15a], shell: [0xb9a88a, 0xfff2d8], glow: [0x0f5a78, 0x7cf6ff]};
  const put = (kind, x, z, sx, sy, sz, ry, tilt, pk) => {
    const g = base[kind], pa = g.attributes.position; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, hh = g.boundingBox.max.y - y0 || 1;
    e.set(tilt, ry, 0); q.setFromEuler(e); m4.compose(v.set(x, 0, z), q, new THREE.Vector3(sx, sy, sz));
    c1.set(pal[pk || kind][0]); c2.set(pal[pk || kind][1]);
    for (let i = 0; i < pa.count; i++) {
      const h = (pa.getY(i) - y0) / hh; v.fromBufferAttribute(pa, i).applyMatrix4(m4); P.push(v.x, v.y, v.z);
      c.copy(c1).lerp(c2, Math.pow(h, 1.2)); C.push(c.r, c.g, c.b);
    }
  };
  for (const side of [-1, 1]) for (let i = 0; i < 17; i++) {
    const x0 = side * (FLOOR_W / 2 + .9 + Math.pow(rnd(), .8) * 6.5), z0 = (rnd() - .5) * 11.6, r = rnd(), n = 1 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const x = x0 + (rnd() - .5) * .9, z = z0 + (rnd() - .5) * .9, sc = .7 + rnd() * .8;
      if (r < .34) put('kelp', x, z, 1, 1.6 + rnd() * 1.9, 1, rnd() * 6, (rnd() - .5) * .25);
      else if (r < .58) put('cone', x, z, sc, .8 + rnd() * 1.1, sc, rnd() * 6, (rnd() - .5) * .2, rnd() < .3 ? 'glow' : 'cone');
      else if (r < .76) put('fan', x, z, sc * 1.3, sc * 1.1, .28, rnd() * 3, 0, 'fan');
      else if (r < .9) put('brain', x, z, sc * 1.1, sc * .7, sc * 1.1, rnd() * 6, 0);
      else put('shell', x, z, sc, sc, sc, rnd() * 6, 0);
    }
  }
  const gm = new THREE.BufferGeometry();
  gm.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gm.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return gm;
}
const stripMat = new THREE.MeshBasicMaterial({vertexColors: true});
/* dải dẫn đường: viền sáng hai bên + vạch ngăn làn đứt nét + nền làn hơi sáng, phủ lên mỗi đoạn lát để luôn thấy rõ 3 làn */
const ribbonTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(120,235,255,.20)'); gr.addColorStop(.5, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(120,235,255,.20)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
  x.shadowColor = '#6fe9ff'; x.shadowBlur = 14; x.fillStyle = '#f2fdff'; x.fillRect(2, 0, 9, 512); x.fillRect(245, 0, 9, 512);
  x.shadowBlur = 8; x.fillStyle = 'rgba(255,240,190,.85)';
  for (let y = 0; y < 512; y += 160) for (const px of [85.3, 170.6]) x.fillRect(px - 3, y + 8, 6, 96);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
const ribbonMat = new THREE.MeshBasicMaterial({map: ribbonTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: .9});
const ribbonGeo = new THREE.PlaneGeometry(FLOOR_W, ROAD_L).rotateX(-Math.PI / 2);
const stripGeos = [];
function attachStrips(tile, i) { const rb = new THREE.Mesh(ribbonGeo, ribbonMat); rb.position.y = .04; tile.add(rb); if (!stripGeos[i % STRIP_N]) stripGeos[i % STRIP_N] = stripGeo(1000 + i * 977); const m = new THREE.Mesh(stripGeos[i % STRIP_N], stripMat); tile.add(m); tile.userData.strip = m; }
/* đường cát nướng sáng bằng Blender (models/road.glb + img/road_bake.webp): 8 đoạn lát nối đuôi, trôi về phía cá; ẩn sàn vẽ tạm khi nạp xong, lỗi thì giữ sàn tạm */
new GLTFLoader().load('models/road.glb', gl => {
  const tex = new THREE.TextureLoader().load('img/road_bake.webp'); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const gMat = new THREE.MeshBasicMaterial({map: tex, toneMapped: false, color: 0xd4d4d4});
  let ground = null, peb = null; gl.scene.traverse(o => { if (o.isMesh) { if (o.name.startsWith('road_ground')) ground = o; else if (o.name.startsWith('road_pebbles')) peb = o; } });
  if (!ground) return;
  for (let i = 0; i < ROAD_N; i++) {
    const t = new THREE.Group(); const gm = ground.clone(); gm.material = gMat; gm.position.set(0, 0, 0); gm.rotation.set(0, 0, 0); gm.scale.set(1, 1, 1); t.add(gm);
    if (peb) { const pm = peb.clone(); pm.material = MV.solid; pm.position.set(0, 0, 0); pm.rotation.set(0, 0, 0); pm.scale.set(1, 1, 1); t.add(pm); }
    t.userData.i = i; attachStrips(t, i); roadTiles.push(t); world.add(t);
  }
  floor.visible = false;
}, undefined, e => console.warn('Không nạp được đường nướng sáng, dùng sàn tạm', e));
new GLTFLoader().load('models/swim.glb', gl => {
  tpl = {}; gl.scene.traverse(o => { if (o.isMesh) { tpl[o.name.replace(/\.?0\d\d$/, '')] = o; o.position.set(o.name.startsWith('fish_tail') ? o.position.x : 0, o.name.startsWith('fish_tail') ? o.position.y : 0, o.name.startsWith('fish_tail') ? o.position.z : 0); } });
  applyModels();
}, undefined, e => console.warn('Không nạp được mô hình, dùng hình khối tạm', e));


/* ---------- ngọc trai: lõi ánh xà cừ + quầng sáng + sao lấp lánh; ăn thì nổ tia, vòng sóng, bay vào bộ đếm ---------- */
const pearlTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(46, 42, 4, 64, 64, 70); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, '#f4f1ff'); gr.addColorStop(.7, '#cfe6ff'); gr.addColorStop(1, '#8fb7e8');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const bands = [['rgba(255,150,210,.34)', 20], ['rgba(140,255,230,.30)', 52], ['rgba(170,160,255,.32)', 84], ['rgba(255,230,150,.28)', 112]];
  for (const [col, y] of bands) { const g2 = x.createLinearGradient(0, y - 18, 128, y + 18); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.5, col); g2.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g2; x.fillRect(0, y - 18, 128, 36); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const starTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.translate(32, 32); x.shadowColor = '#fff'; x.shadowBlur = 8; x.fillStyle = '#fff'; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 30; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
  return new THREE.CanvasTexture(c);
})();
const pearlGeo = new THREE.SphereGeometry(.34, 24, 18);
const pearlCoreMat = new THREE.MeshBasicMaterial({map: pearlTex, toneMapped: false});
const pearlHaloMat = new THREE.SpriteMaterial({map: dotTex, color: 0xbfe9ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8});
function makePearl() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(pearlGeo, pearlCoreMat); core.position.y = 1;
  const halo = new THREE.Sprite(pearlHaloMat); halo.position.y = 1; halo.scale.setScalar(1.6);
  const star = new THREE.Sprite(new THREE.SpriteMaterial({map: starTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .95})); star.position.set(.16, 1.16, .12); star.scale.setScalar(.7);
  g.add(core, halo, star); g.userData.pf = {halo, star}; world.add(g); return g;
}
const RING_N = 4, rings = [];
for (let i = 0; i < RING_N; i++) {
  const m = new THREE.Mesh(new THREE.RingGeometry(.34, .44, 44), new THREE.MeshBasicMaterial({color: 0xfff1b8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, side: THREE.DoubleSide}));
  m.visible = false; m.userData.t = 0; rings.push(m); scene.add(m);
}
let ringI = 0, combo = 0, lastPearl = -9, gulp = 0, fovKick = 0;
const PENT = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
function sweep(f0, f1, d, v, delay) {
  const p = prefs(); if (!p.sfx || !ac) return;
  const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), gn = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
  gn.gain.setValueAtTime((v || .06) * (p.svol ?? .9), t); gn.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + d);
}
function pearlSfx(cb) {
  const f = PENT[Math.min(cb - 1, PENT.length - 1)];
  beep(f, .22, 'sine', .08); beep(f * 2, .26, 'sine', .035, .015); beep(f * 3, .3, 'triangle', .016, .03); beep(f * 1.5, .2, 'sine', .04, .07);   // chuông + hoạ âm
  sweep(240, 640, .09, .05);                                                                                                              // "bóp" bong bóng
  beep(2093, .09, 'sine', .02, .1); beep(2637, .09, 'sine', .02, .13); beep(3136, .16, 'sine', .018, .16);                                 // lấp lánh
  if (cb >= 4) { beep(f / 2, .35, 'sine', .05, .02); beep(f * 4, .3, 'sine', .014, .2); }
}
const vproj = new THREE.Vector3();
function toStage(pos) { vproj.copy(pos).project(camera); return {x: (vproj.x * .5 + .5) * stage.offsetWidth, y: (-vproj.y * .5 + .5) * stage.offsetHeight}; }
function pearlFx(cb, pts) {
  const p0 = toStage(v3p.set(fish.position.x, fish.position.y + .7, 0));
  const pop = document.createElement('div'); pop.className = 'pPop' + (cb >= 3 ? ' big' : ''); pop.style.left = p0.x + 'px'; pop.style.top = p0.y + 'px';
  pop.innerHTML = '+' + pts + (cb >= 2 ? '<small>COMBO ×' + cb + '</small>' : ''); stage.appendChild(pop); setTimeout(() => pop.remove(), 950);
  if (calm()) return;
  const hud = document.querySelector('.pearlI'), sr = stage.getBoundingClientRect();
  if (hud && sr.width) {
    const hr = hud.getBoundingClientRect(), k = stage.offsetWidth / sr.width, tx = (hr.left + hr.width / 2 - sr.left) * k, ty = (hr.top + hr.height / 2 - sr.top) * k;
    const fl = document.createElement('div'); fl.className = 'pFly'; fl.style.left = p0.x + 'px'; fl.style.top = p0.y + 'px'; stage.appendChild(fl);
    const an = fl.animate([{transform: 'translate(-50%,-50%) scale(1.4)', opacity: 1}, {transform: 'translate(' + (tx - p0.x) * .35 + 'px,' + ((ty - p0.y) * .35 - 40) + 'px) translate(-50%,-50%) scale(1.1)', opacity: 1, offset: .4}, {transform: 'translate(' + (tx - p0.x) + 'px,' + (ty - p0.y) + 'px) translate(-50%,-50%) scale(.45)', opacity: .9}], {duration: 560, easing: 'cubic-bezier(.35,.1,.3,1)'});
    an.onfinish = () => { fl.remove(); const pb = $('pearls').parentNode; pb.classList.remove('pop'); void pb.offsetWidth; pb.classList.add('pop'); beep(1568, .06, 'sine', .03); };
  }
  const r = rings[ringI++ % RING_N]; r.position.set(fish.position.x, fish.position.y + .25, 1.2); r.userData.t = .42; r.visible = true;
  gulp = .2; fovKick = 3.2; for (let i = 0; i < 10; i++) spawnBub(fish.position.x, fish.position.y + .7, -.8, 1.2);
}
const v3p = new THREE.Vector3();


/* ---------- cá của người chơi: dùng đúng ảnh con cá đang nuôi ở Hồ Cá (kèm màu biến dị); chưa chọn cá thì dùng mô hình mặc định ---------- */
const fishSpr = new THREE.Group(); scene.add(fishSpr);
let sprMesh = null, sprKey = '', sprFlip = 1, sprDir = 1;
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,25,40,.65)'); gr.addColorStop(1, 'rgba(0,25,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false})); blob.position.y = .05; scene.add(blob);
const sprTint = {silver: 0xe6eeff, crystal: 0xb8f2ff};
/* mô hình 3D dựng từ ảnh cá bằng Xưởng Asset (TripoSR): dài theo trục x, mũi về +x. Thân uốn, đuôi vẫy ngang như cần gạt nước = làm trong shader (không cần xương). */
const FISH3D = {goldfish: 'models/fish-goldfish.glb'};
let m3d = null, m3dKey = '';
const fishU = {uT: {value: 0}, uAmp: {value: .3}, uSpd: {value: 8}, uHue: {value: 0}, uSat: {value: 1}, uTint: {value: new THREE.Vector3(1, 1, 1)}};
const VAR3D = {normal: {sat: 1, tint: [1, 1, 1]}, silver: {sat: .35, tint: [1.12, 1.17, 1.28]}, crystal: {sat: .8, tint: [.85, 1.12, 1.3]}, gold: {sat: 1.3, tint: [1.3, 1.08, .5]}, rainbow: {sat: 1.4, tint: [1.05, 1.05, 1.05]}};
function load3d(id, vr, key) {
  new GLTFLoader().load(FISH3D[id], gl => {
    if (m3dKey !== key) return;
    let src = null; gl.scene.traverse(o => { if (o.isMesh && !src) src = o; });
    if (!src) return;
    const mt = new THREE.MeshBasicMaterial({map: src.material.map, side: THREE.DoubleSide, toneMapped: false, fog: false});
    if (mt.map) { mt.map.colorSpace = THREE.SRGBColorSpace; mt.map.anisotropy = 4; }
    mt.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, fishU);
      sh.vertexShader = 'uniform float uT,uAmp,uSpd;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float dx = position.x, tw = smoothstep(.35, -1.1, dx);
        float bm = exp(-pow((dx - .2) / .75, 2.)) * exp(-pow((position.y - .75) / .6, 2.));
        transformed.z *= 1. + 1.2 * bm;
        float a = uAmp * tw * sin(uT * uSpd - dx * 2.4);
        transformed.z += min(dx - .35, 0.) * sin(a) * 1.15;
        transformed.x -= min(dx - .35, 0.) * (1. - cos(a)) * .4;
        transformed.y += sin(uT * uSpd * .5 + dx * 2.) * .02 * tw;`);
      sh.fragmentShader = 'uniform float uHue,uSat; uniform vec3 uTint;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 c = diffuseColor.rgb; const vec3 k = vec3(.57735); float ca = cos(uHue);
          c = c * ca + cross(k, c) * sin(uHue) + k * dot(k, c) * (1. - ca);
          c = mix(vec3(dot(c, vec3(.299, .587, .114))), c, uSat); diffuseColor.rgb = c * uTint; }`);
    };
    const sc = 1.75 / 2.2, holder = new THREE.Group(), body = new THREE.Mesh(src.geometry, mt);
    body.rotation.y = Math.PI / 2; body.scale.setScalar(sc); body.position.set(0, -.55, 0);   // mũi +x → -z (hướng chạy)
    holder.add(body);
    if (m3d) { fishSpr.remove(m3d); }
    m3d = holder; fishSpr.add(holder); const v = VAR3D[vr] || VAR3D.normal; fishU.uSat.value = v.sat; fishU.uTint.value.set(...v.tint);
    if (sprMesh) sprMesh.visible = false;
  }, undefined, () => { m3dKey = ''; });
}
function applySprite() {
  const id = pickId();
  if (id === 'none') { if (sprMesh) sprMesh.visible = false; if (m3d) m3d.visible = false; sprKey = ''; m3dKey = ''; return; }
  if (FISH3D[id] && Q.has('fish3d')) {      // thử nghiệm: thêm ?fish3d vào địa chỉ
    const vr3 = bestVar[id] || 'normal', k3 = id + '|' + vr3;
    if (sprMesh) sprMesh.visible = false;
    if (k3 !== m3dKey) { m3dKey = k3; load3d(id, vr3, k3); } else if (m3d) m3d.visible = true;
    return;
  }
  if (m3d) { m3d.visible = false; m3dKey = ''; }
  const vr = bestVar[id] || 'normal', sheet = vr === 'silver' || vr === 'crystal' ? 'normal' : vr, key = id + '|' + vr;
  if (key === sprKey) { if (sprMesh) sprMesh.visible = true; return; }
  sprKey = key;
  new THREE.TextureLoader().load('../fish/sprites/' + id + '-' + sheet + '.webp', tex => {
    if (sprKey !== key) return;
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; const asp = tex.image.width / tex.image.height;
    if (sprMesh) { fishSpr.remove(sprMesh); sprMesh.material.dispose(); sprMesh.geometry.dispose(); }
    sprMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0 / asp, 16, 4), new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: .04, side: THREE.DoubleSide, toneMapped: false, fog: false, color: sprTint[vr] || 0xffffff}));
    sprMesh.userData.p0 = Float32Array.from(sprMesh.geometry.attributes.position.array); fishSpr.add(sprMesh);
  });
}

/* bọt khí: nhả ở miệng cá và sau đuôi, nổi lên rồi tan (additive, màu mờ dần theo tuổi) */
const BUB_N = 56, fbPos = new Float32Array(BUB_N * 3), fbCol = new Float32Array(BUB_N * 3), fbLife = new Float32Array(BUB_N), fbVel = new Float32Array(BUB_N * 3), fbSz = new Float32Array(BUB_N);
for (let i = 0; i < BUB_N; i++) fbPos[i * 3 + 1] = -99;
const fbGeo = new THREE.BufferGeometry(); fbGeo.setAttribute('position', new THREE.BufferAttribute(fbPos, 3)); fbGeo.setAttribute('color', new THREE.BufferAttribute(fbCol, 3));
const fishBub = new THREE.Points(fbGeo, new THREE.PointsMaterial({size: .2, map: dotTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}));
fishBub.frustumCulled = false; scene.add(fishBub);
let fbI = 0, fbAcc = 0;
function spawnBub(x, y, z, vy) { const i = fbI++ % BUB_N; fbPos[i * 3] = x + (Math.random() - .5) * .25; fbPos[i * 3 + 1] = y; fbPos[i * 3 + 2] = z; fbVel[i * 3] = (Math.random() - .5) * .5; fbVel[i * 3 + 1] = vy + Math.random() * .5; fbVel[i * 3 + 2] = 0; fbLife[i] = 1; }
function bubbleStep(dt, x, y, speed, on) {
  fishBub.visible = !calm();
  if (!fishBub.visible) return;
  if (on) { fbAcc += dt; while (fbAcc > .07) { fbAcc -= .07; spawnBub(x, y + .1, -.85, .35); if (Math.random() < .6) spawnBub(x, y - .05, .9, .5); } }
  for (let i = 0; i < BUB_N; i++) {
    if (fbLife[i] > 0) { fbLife[i] -= dt * .8; fbPos[i * 3] += fbVel[i * 3] * dt; fbPos[i * 3 + 1] += fbVel[i * 3 + 1] * dt; fbPos[i * 3 + 2] += speed * dt; const l = Math.max(0, fbLife[i]); fbCol[i * 3] = .55 * l; fbCol[i * 3 + 1] = .8 * l; fbCol[i * 3 + 2] = l; }
    else fbPos[i * 3 + 1] = -99;
  }
  fbGeo.attributes.position.needsUpdate = true; fbGeo.attributes.color.needsUpdate = true;
}
/* ---------- vòng chơi ---------- */
let g = null, mode = 'ready', last = 0, shake = 0, blink = 0;
const hearts = $('hearts');
function paintHearts() {
  const n = g ? g.hearts : R.HEARTS; let h = '';
  for (let i = 0; i < R.HEARTS; i++) h += '<svg class="' + (i < n ? '' : 'lost') + '"><use href="#i-heart"/></svg>';
  hearts.innerHTML = h;
}
function updateHud() {
  const sc = g ? R.score(g) : 0, nt = R.nextTier(sc), prev = R.REWARD_TIERS.filter(t => t.score <= sc).pop();
  $('meters').textContent = fmt(sc); $('pearls').textContent = g ? g.pearls : 0;
  const from = prev ? prev.score : 0;
  $('tierBar').style.width = nt ? Math.min(100, (sc - from) / (nt.score - from) * 100) + '%' : '100%';
  $('tierNote').textContent = nt ? 'Mốc ' + fmt(nt.score) + ' m → ' + nt.gold + ' Vàng' : 'Đã đạt mốc cao nhất';
  $('goldToday').textContent = 'Vàng ngày ' + save.goldToday + '/' + R.DAILY_GOLD_CAP;
  $('goldNum').textContent = fmt(readWallet().gold);
}
function toast(t) { const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 1700); }
function overlay(html) {
  const o = $('overlay'); o.hidden = !html; o.innerHTML = html ? '<div>' + html + '</div>' : '';
  o.querySelectorAll('.sets input').forEach(i => { i.onchange = () => { setPref(i.dataset.k, i.checked); unlock(); if (i.dataset.k === 'music') musicSet(mode === 'play' || mode === 'paused', mode !== 'play'); }; });
}
const settingsHtml = () => {
  const p = prefs(), row = (k, label) => '<label>' + label + '<input type="checkbox" data-k="' + k + '"' + (p[k] !== false ? ' checked' : '') + '></label>';
  return '<div class="sets">' + row('music', 'Nhạc nền') + row('sfx', 'Âm thanh') + row('hap', 'Rung') + '<label>Giảm chuyển động<input type="checkbox" data-k="calm"' + (calm() ? ' checked' : '') + '></label></div>';
};
/* chọn cá từ Hồ Cá (lpFishState): mỗi loài một kỹ năng nhỏ, màu thân theo loài */
const FISH_COL = {guppy: '#ff8a5b', goldfish: '#ff9f1c', neon: '#38bdf8', betta: '#a855f7', angel: '#e2e8f0', koi: '#ef4444', discus: '#14b8a6', arowana: '#f59e0b'};
const K_PICK = 'lpSwimFish';
const bestVar = {}, bestPower = {};   // loài → hệ số kỹ năng cao nhất trong số cá đang có (màu biến dị mạnh hơn)
const owned = () => { const st = lsJ('lpFishState'), set = new Set(); for (const k in bestPower) { delete bestPower[k]; delete bestVar[k]; } for (const f of (st && Array.isArray(st.fish) ? st.fish : [])) if (f && R.PERKS[f.speciesId]) { set.add(f.speciesId); const pw = R.VARIANT_POWER[f.variant] || 1; if (pw >= (bestPower[f.speciesId] || 1)) { bestPower[f.speciesId] = pw; bestVar[f.speciesId] = f.variant || 'normal'; } } return Object.keys(R.PERKS).filter(k => set.has(k)); };
const powerOf = id => (owned(), bestPower[id] || 1);
const pickId = () => { const p = lsJ(K_PICK); return p && owned().includes(p) ? p : 'none'; };
function paintFish() { applySprite(); if (typeof MV === 'undefined' || !MV.body) return; const id = pickId(); MV.body.color.set(FISH_COL[id] || '#ffffff').lerp(new THREE.Color('#ffffff'), id === 'none' ? 1 : .3); }
function pickerHtml() {
  const ids = ['none'].concat(owned()), cur = pickId(), p = R.PERKS[cur], pw = powerOf(cur), ln = cur === 'none' ? [] : R.perkLines(cur, pw);
  return '<div class="pick">' + ids.map(id => '<button data-f="' + id + '" class="' + (id === cur ? 'on' : '') + '" style="--c:' + (FISH_COL[id] || '#fff') + '">' + (id === 'none' ? 'Mặc định' : R.PERKS[id].name.replace('Cá ', '')) + '</button>').join('') + '</div>' +
    '<p class="perk"><b>' + p.name + '</b> · ' + p.text + (pw > 1 ? ' <em>(cá hiếm)</em>' : '') + '</p>' + (ln.length ? '<p class="perk">' + ln.join(' · ') + '</p>' : '') + (ids.length === 1 ? '<p class="perk">Nuôi cá trong LUMA Hồ Cá để mở kỹ năng.</p>' : '');
}
function showReady() {
  mode = 'ready'; musicSet(false);
  const distGrid = R.REWARD_TIERS.map(t => '<div class="tierPill"><span>' + fmt(t.score) + ' m</span><b><i class="gCoin"></i>+' + t.gold + '</b></div>').join('');
  const pearlGrid = R.PEARL_TIERS.map(t => '<div class="tierPill"><span><svg class="pCoin" aria-hidden="true"><use href="#i-pearl"/></svg>' + t.pearls + '</span><b><i class="gCoin"></i>+' + t.gold + '</b></div>').join('');
  overlay('<div class="menuHero"><h2>LUMA SWIM</h2></div>' +
    '<p class="menuSub">Bơi dưới nước, né chướng ngại, ăn ngọc trai.</p>' + pickerHtml() +
    '<div class="tierSec">Mốc quãng đường</div><div class="tierGrid">' + distGrid + '</div>' +
    '<div class="tierSec">Thưởng Ngọc Trai</div><div class="tierGrid">' + pearlGrid + '</div>' +
    '<p class="menuMeta">Tối đa <b>' + R.DAILY_GOLD_CAP + ' Vàng/ngày</b> · Kỷ lục: <b>' + fmt(save.best) + ' m</b></p>' +
    '<button class="btnGold" id="goBtn">BẮT ĐẦU</button>' +
    '<p class="menuHint"><span class="onTouch">Vuốt trái/phải đổi làn · lên nhảy · xuống lặn</span><span class="onKeys">← → đổi làn · ↑ nhảy · ↓ lặn</span></p>');
  $('goBtn').onclick = start;
  document.querySelectorAll('.pick:not(.tabs) button').forEach(b => b.onclick = () => { lsSet(K_PICK, b.dataset.f); paintFish(); showReady(); });
}
let shopCat = 'trail', confirmId = null, confirmT = 0;
function showShop() {
  mode = 'shop';
  const gold = readWallet().gold;
  overlay('<h2>Cửa hàng</h2><p>Chỉ đổi vẻ ngoài, không món nào làm chơi dễ hơn. Bạn có <b style="color:#ffe69a">' + fmt(gold) + ' Vàng</b>.</p>' +
    '<div class="pick tabs">' + R.SHOP_CATS.map(c => '<button data-c="' + c.id + '" class="' + (c.id === shopCat ? 'on' : '') + '" style="--c:#f2bb48">' + c.name + '</button>').join('') + '</div>' +
    '<div class="shop">' + R.SHOP.filter(i => i.cat === shopCat).map(i => {
      const own = R.isOwned(save, i.id), on = R.equipped(save, i.cat).id === i.id;
      const btn = on ? '<span class="tag">Đang dùng</span>' : own ? '<button data-u="' + i.id + '" class="sm">Dùng</button>'
        : '<button data-b="' + i.id + '" class="sm buy' + (gold < i.price ? ' no' : '') + '">' + (confirmId === i.id ? 'Chắc chắn?' : i.price + ' Vàng') + '</button>';
      return '<div class="item"><i style="background:' + i.color + '"></i><span>' + i.name + '</span>' + btn + '</div>';
    }).join('') + '</div><button class="btnGhost" id="shopBack">Quay lại</button>');
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { shopCat = b.dataset.c; confirmId = null; showShop(); });
  document.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { R.equip(save, b.dataset.u); persist(); applyCosmetics(); beep(660, .08, 'sine', .05); showShop(); });
  document.querySelectorAll('[data-b]').forEach(b => b.onclick = async () => {
    const id = b.dataset.b, it = R.itemById(id);
    if (readWallet().gold < it.price) { toast('Chưa đủ Vàng'); return; }
    if (!await LumaConfirm.ask({kicker:'MUA TRONG CỬA HÀNG', title:it.name, lines:['Chỉ đổi vẻ ngoài, mua xong dùng ngay.'], cost:it.price, gold:readWallet().gold, okText:'MUA & DÙNG'})) return;
    const res = R.buy(save, id, readWallet().gold);
    if (res.ok) { addGold(-res.price); R.equip(save, id); persist(); applyCosmetics(); beep(880, .1, 'sine', .07); beep(1320, .14, 'sine', .06, .08); toast('Đã mua ' + it.name); }
    confirmId = null; showShop();
  });
  $('shopBack').onclick = () => { confirmId = null; showReady(); };
}
function showPause() {
  mode = 'paused'; musicSet(true, true);
  overlay('<h2>Tạm dừng</h2>' + settingsHtml() + '<button class="btnGold" id="goBtn">TIẾP TỤC</button><button class="btnGhost" id="reBtn">Chơi lại từ đầu</button><a class="btnGhost" href="../index.html">Về Plaza</a>');
  $('goBtn').onclick = () => { overlay(''); mode = 'play'; last = 0; unlock(); musicSet(true); };
  $('reBtn').onclick = start;
}
function showOver() {
  mode = 'over'; musicSet(true, true);
  const sc = R.score(g), record = sc > save.best;
  R.endGame(save, g); persist(); updateHud();
  overlay('<h2>Hết ván</h2>' + (record && sc > 0 ? '<p style="color:#ffe9a8;font-weight:700">Kỷ lục mới!</p>' : '') + '<div class="big">' + fmt(sc) + ' m</div><p>' + g.pearls + ' ngọc trai</p>' +
    '<p>Vàng hôm nay: <b style="color:#ffe69a">' + save.goldToday + '/' + R.DAILY_GOLD_CAP + '</b></p><button class="btnGold" id="goBtn">CHƠI LẠI</button><a class="btnGhost" href="../index.html">Về Plaza</a>');
  $('goBtn').onclick = start;
}
function start() {
  paintFish(); g = R.newGame(null, pickId(), powerOf(pickId())); R.rollDay(save, todayIso()); mode = 'play'; last = 0; shake = 0; blink = 0; overlay('');
  for (const v of views.values()) v.removeFromParent(); views.clear(); hs = 0;
  paintHearts(); updateHud(); musicSet(true); try { bgm.currentTime = 0; } catch (e) {} unlock(); $('hint').classList.remove('off'); setTimeout(() => $('hint').classList.add('off'), 4500);
}
$('pauseBtn').onclick = () => { if (mode === 'play') showPause(); else if (mode === 'paused') { overlay(''); mode = 'play'; last = 0; } };
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') showPause(); });

function handleEvents() {
  for (const ev of R.drain(g)) {
    if (ev.e === 'pearl') { const nw = performance.now(); combo = nw - lastPearl < 1500 ? combo + 1 : 1; lastPearl = nw; pearlSfx(combo); buzz(combo >= 3 ? [10, 20, 14] : 8); spawnSpark(g ? g.x : 0, fish.position.y); pearlFx(combo, Math.round(R.PEARL_BONUS * ((g && g.perk && g.perk.pearl) || 1))); }
    else if (ev.e === 'hit') { beep(150, .3, 'sawtooth', .08); buzz(120); shake = calm() ? 0 : .5; paintHearts(); }
    else if (ev.e === 'jump') beep(520, .12, 'triangle', .05);
    else if (ev.e === 'dive') beep(300, .14, 'triangle', .05);
    else if (ev.e === 'lane') beep(420, .05, 'sine', .035);
    else if (ev.e === 'turn') { beep(620, .07, 'sine', .06); beep(930, .1, 'sine', .05, .05); buzz(10); }
    else if (ev.e === 'over') { beep(200, .4, 'sawtooth', .07); beep(140, .5, 'sawtooth', .07, .25); setTimeout(showOver, 650); }
  }
}

/* ---------- điều khiển: vuốt, chạm nửa màn, bàn phím ---------- */
let ptr = null;
const steer = d => { if (!R.turnTry(g, d)) R.laneMove(g, d); };      // đang tới khúc cua thì vuốt cùng hướng = cua, còn lại = đổi làn
stage.addEventListener('pointerdown', e => {
  if (e.target.closest('button,a,#overlay')) return;
  unlock(); ptr = {id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), done: false};
});
stage.addEventListener('pointermove', e => {
  if (!ptr || ptr.id !== e.pointerId || ptr.done || mode !== 'play') return;
  const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
  if (Math.hypot(dx, dy) < 26) return;
  ptr.done = true;                                         // vuốt: làm ngay khi đủ xa, mỗi lần chạm một lệnh
  if (Math.abs(dx) > Math.abs(dy)) steer(dx > 0 ? 1 : -1); else if (dy < 0) R.jump(g); else R.dive(g);
});
const endPtr = e => {
  if (!ptr || ptr.id !== e.pointerId) return;
  const p = ptr; ptr = null;
  if (e.type === 'pointerup' && !p.done && mode === 'play' && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 10 && performance.now() - p.t < 400) {
    const r = stage.getBoundingClientRect(); steer(e.clientX < r.left + r.width / 2 ? -1 : 1);      // chạm nhanh: nửa trái/phải
  }
};
stage.addEventListener('pointerup', endPtr); stage.addEventListener('pointercancel', endPtr);
addEventListener('keydown', e => {
  if (mode === 'ready' && (e.key === 'Enter' || e.key === ' ')) { start(); return; }
  if (mode !== 'play') return;
  const k = e.key; if (k === 'ArrowLeft' || k === 'a') steer(-1); else if (k === 'ArrowRight' || k === 'd') steer(1);
  else if (k === 'ArrowUp' || k === 'w' || k === ' ') R.jump(g); else if (k === 'ArrowDown' || k === 's') R.dive(g); else if (k === 'Escape' || k === 'p') showPause();
  if (k.startsWith('Arrow') || k === ' ') e.preventDefault();
});


/* ---------- khúc cua: sàn góc, tường chắn và mũi tên chỉ hướng; chỉ dựng cho vài khúc gần cá ---------- */
const arrowTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  x.shadowColor = '#ffcf5a'; x.shadowBlur = 26; x.fillStyle = '#ffe9a8'; x.beginPath();
  x.moveTo(36, 100); x.lineTo(138, 100); x.lineTo(138, 52); x.lineTo(224, 128); x.lineTo(138, 204); x.lineTo(138, 156); x.lineTo(36, 156); x.closePath(); x.fill(); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const wallMat = new THREE.MeshBasicMaterial({color: 0x2aa6cc}), wallTopMat = new THREE.MeshBasicMaterial({color: 0xffd46a});
const patchMat = new THREE.MeshBasicMaterial({color: 0xb9a572, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2});
const arrowMat = new THREE.MeshBasicMaterial({map: arrowTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending});
const tProps = new Map();
function turnProps(gg, dist, tt) {
  gg.turns.forEach((t, idx) => {
    const near = Math.abs(t.s - dist) < 90;
    let pr = tProps.get(idx);
    if (!near) { if (pr) { pr.g.visible = false; } return; }
    if (!pr) {
      const q = R.pathPos(gg, t.s - 1e-4, 0), gr = new THREE.Group(), W = FLOOR_W;      // hướng TRƯỚC góc cua
      gr.position.set(q.x, 0, q.z); gr.rotation.y = -q.h;                          // trục -z của nhóm = hướng chạy trước góc cua
      const patch = new THREE.Mesh(new THREE.PlaneGeometry(W + .3, W + .3).rotateX(-Math.PI / 2), patchMat); patch.position.set(0, -.02, 0); gr.add(patch);
      const wall = new THREE.Group(); wall.position.set(0, 0, -(W / 2 + .5));
      wall.add(mesh(new THREE.BoxGeometry(W + 3, 3.4, .9), wallMat, 0, 1.7, 0), mesh(new THREE.BoxGeometry(W + 3.3, .28, 1.2), wallTopMat, 0, 3.5, 0));
      for (const sx of [-1, 1]) wall.add(mesh(new THREE.CylinderGeometry(.34, .44, 3.9, 8), wallTopMat, sx * (W / 2 + 1.5), 1.95, 0));
      const ar = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), arrowMat.clone()); ar.position.set(0, 1.75, .5); ar.scale.x = t.dir; wall.add(ar);
      const fa = new THREE.Mesh(new THREE.PlaneGeometry(W * .9, W * .9).rotateX(-Math.PI / 2), arrowMat.clone()); fa.position.set(0, .06, 0); fa.scale.x = t.dir; gr.add(fa);   // mũi tên lớn trên sàn góc
      gr.add(wall); world.add(gr); pr = {g: gr, ar, fa}; tProps.set(idx, pr);
    }
    pr.g.visible = true; const pu = t.done ? .3 : .7 + Math.sin(tt * 8) * .3; pr.ar.material.opacity = pu; pr.fa.material.opacity = pu;
  });
}
const cue = document.createElement('div'); cue.id = 'turnCue'; stage.appendChild(cue);
function turnCue(dist) {
  const t = g && mode === 'play' ? R.turnAhead(g, 60) : null;
  const on = !!t && t.s - dist < 58, hot = on && dist >= t.s - R.turnWindow(g), key = on ? (t.dir + ':' + (hot ? 1 : 0)) : '';
  if (cue.dataset.k === key) return; cue.dataset.k = key;
  cue.className = on ? (hot ? 'on hot' : 'on') : '';
  if (on) cue.innerHTML = t.dir < 0 ? '<b>‹‹</b><span>VUỐT TRÁI</span>' : '<span>VUỐT PHẢI</span><b>››</b>';
}

/* ---------- vẽ mỗi khung ---------- */
const MAXK = 1.5; let scale = 1, fpsAcc = 0, fpsN = 0, fpsT = 0, slow = 0, fast = 0;
function resize() {
  const w = stage.offsetWidth, h = stage.offsetHeight, k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1;
  const pr = Math.min(devicePixelRatio || 1, 2) * k * scale;
  renderer.setPixelRatio(Math.max(.6, Math.min(pr, 2))); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); addEventListener('resize', () => setTimeout(resize, 50)); resize();

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
  const tt = now / 1000;
  const dist = g ? g.dist : 0;
  if (g && mode === 'play') {
    // chia nhỏ để va chạm không xuyên qua khi máy giật
    let left = dt; while (left > 0) { const s = Math.min(left, 1 / 60); R.step(g, s); left -= s; }
    const c = R.claim(save, g, todayIso());
    if (c.granted > 0) { addGold(c.granted); if (window.LumaGold) LumaGold.gain(c.granted, { from: { x: innerWidth / 2, y: innerHeight * .4 } }); persist(); toast(c.fromPearl > 0 ? 'Thưởng ngọc trai +' + c.granted + ' Vàng!' : '+' + c.granted + ' Vàng'); beep(1040, .1, 'sine', .08); beep(1560, .16, 'sine', .07, .08); }
    handleEvents(); updateHud();
  }
  // thế giới trôi về phía cá
  floor.material.map.offset.y = (dist / 6) % 1;
  const gg = g || G0, pp = R.pathPos(gg, dist, 0), tgtH = pp.h;
  hs += (tgtH - hs) * (1 - Math.exp(-dt * (mode === 'play' ? 6 : 20)));         // camera xoay mượt qua góc cua
  world.rotation.y = hs; world.position.set(-pp.x, 0, -pp.z).applyAxisAngle(AY, hs);
  const baseK = Math.floor((dist - ROAD_L) / ROAD_L);
  for (const m of roadTiles) { const k = baseK + (((m.userData.i - baseK) % ROAD_N) + ROAD_N) % ROAD_N, q = R.pathPos(gg, k * ROAD_L + ROAD_L / 2, 0); m.position.set(q.x, 0, q.z); m.rotation.y = -q.h; m.userData.strip.visible = !gg.turns.some(t => t.s === (k + 1) * ROAD_L || t.s === k * ROAD_L); }
  const nearTurn = s => { for (const t of gg.turns) if (Math.abs(s - t.s) < R.TURN_ZONE) return true; return false; };
  for (const d of decor) { const s = dist - 8 + ((((d.userData.i * DECOR_STEP - dist) % DECOR_L) + DECOR_L) % DECOR_L); d.visible = !nearTurn(s); if (d.visible) { const q = R.pathPos(gg, s, d.userData.side * d.userData.off); d.position.set(q.x, 0, q.z); d.rotation.y = -q.h; } }
  for (const a of arches) { const s = dist - 12 + ((((a.userData.i * ARCH_STEP - dist) % ARCH_L) + ARCH_L) % ARCH_L); a.visible = !nearTurn(s); if (a.visible) { const q = R.pathPos(gg, s, 0); a.position.set(q.x, 0, q.z); a.rotation.y = -q.h; } }
  for (const k of kelps) {
    const s = dist - 8 + ((((k.userData.i * KELP_STEP - dist) % KELP_L) + KELP_L) % KELP_L); k.visible = !nearTurn(s);
    if (k.visible) { const q = R.pathPos(gg, s, k.userData.side * k.userData.off); k.position.set(q.x, 0, q.z); k.rotation.y = ((k.userData.i * .9) % Math.PI) - q.h; }
    if (!calm()) k.rotation.z = Math.sin(tt * 2.1 + k.userData.ph) * .16;
  }
  turnProps(gg, dist, tt);
  turnCue(dist);
  for (const sc_ of ambSchools) sc_.visible = !calm();            // đàn cá nền chỉ chạy khi không bật "Giảm chuyển động" (nếu không chúng đứng yên ngay chỗ cá)
  if (!calm()) {
    causticTex.offset.y = (dist / 8 + tt * .04) % 1; causticTex.offset.x = Math.sin(tt * .35) * .12;
    for (const r of sunbeams) { r.rotation.z = r.userData.baseRot + Math.sin(tt * .6 + r.userData.i) * .05; r.position.x = r.userData.baseX + Math.sin(tt * .4 + r.userData.i) * .45; }
    for (const sc_ of ambSchools) {
      const d = sc_.userData; let sx = ((tt * d.spd * d.dir + d.s * 9) % 28 + 28) % 28 - 14;
      sc_.position.set(sx, d.y + Math.sin(tt * 1.4 + d.s) * .28, d.z);
      sc_.rotation.y = d.dir > 0 ? 0 : Math.PI;
    }
    if (spkLife > 0) {
      spkLife = Math.max(0, spkLife - dt);
      for (let i = 0; i < SPK_N; i++) { spkPos[i * 3] += spkVel[i * 3] * dt; spkPos[i * 3 + 1] += spkVel[i * 3 + 1] * dt; spkPos[i * 3 + 2] += spkVel[i * 3 + 2] * dt; spkVel[i * 3 + 1] -= 2.5 * dt; }
      spkGeo.attributes.position.needsUpdate = true; spk.material.opacity = spkLife / .48;
      if (spkLife <= 0) { for (let i = 0; i < SPK_N; i++) spkPos[i * 3 + 1] = -99; spkGeo.attributes.position.needsUpdate = true; }
    }
  }
  if (g) {
    const seen = new Set();
    for (const o of g.obs) {
      const dz = o.z - dist; if (dz > 62 || dz < -7) continue;
      let v = views.get(o); if (!v) { v = build(o); views.set(o, v); }
      seen.add(o); v.visible = !o.hit || o.type !== 'pearl';
      const q = R.pathPos(gg, o.z, R.laneX(o.lane));
      v.position.set(q.x, o.type === 'pearl' ? Math.sin(tt * 3 + o.z) * .08 : 0, q.z); v.rotation.y = o.type === 'pearl' ? tt * 2 : -q.h;
      if (o.type === 'jelly') v.position.y = Math.sin(tt * 2 + o.z) * .15;
      if (o.type === 'pearl' && v.visible) { const pf = v.userData.pf; pf.halo.scale.setScalar(1.5 + Math.sin(tt * 5 + o.z) * .25); pf.star.material.rotation = tt * 1.6 + o.z; pf.star.scale.setScalar(.55 + (Math.sin(tt * 6 + o.z * 2) * .5 + .5) * .35); }
    }
    for (const [o, v] of views) if (!seen.has(o)) { v.removeFromParent(); views.delete(o); }
  }
  // cá
  const air = g ? R.air(g) : 0, deep = g ? R.deep(g) : 0, x = g ? g.x : 0;
  fish.position.set(x, .95 + air - deep * .68 + Math.sin(tt * 4) * .03, 0);
  fish.rotation.z = g ? -(R.laneX(g.lane) - g.x) * .18 : 0;
  fish.rotation.x = g ? (g.jumpT > 0 ? -.25 : g.diveT > 0 ? .3 : 0) : 0;
  if (bgmOn && g && mode === 'play') bgm.playbackRate = 1 + Math.max(0, (R.speedAt(dist) - 14)) / 12 * .14;
  tail.rotation.y = Math.sin(tt * (g && mode === 'play' ? 16 : 6)) * .38;
  fish.visible = !(g && g.invul > 0 && Math.floor(tt * 14) % 2 === 0);
  blob.position.x = x; blob.scale.setScalar(Math.max(.5, 1 - air * .35)); blob.material.opacity = Math.max(.35, 1 - air * .4);
  if (m3d && m3d.visible) {
    const vis = fish.visible; fish.visible = false; fishSpr.visible = vis; const play = g && mode === 'play', lat = g ? R.laneX(g.lane) - g.x : 0, gp = 1 + Math.sin(Math.min(1, gulp / .2) * Math.PI) * .2;
    fishU.uT.value = tt; fishU.uSpd.value = play ? 13 : 6; fishU.uAmp.value = play ? .7 : .4; fishU.uHue.value = bestVar[pickId()] === 'rainbow' ? tt * 1.1 : 0;
    fishSpr.position.set(x, fish.position.y + .5, 0); fishSpr.rotation.set(g ? (g.jumpT > 0 ? .32 : g.diveT > 0 ? -.4 : 0) : 0, -lat * .2, -lat * .16); fishSpr.scale.setScalar(gp);
  } else if (sprMesh && sprMesh.visible) {
    const vis = fish.visible; fish.visible = false; fishSpr.visible = vis;
    const lat = g ? R.laneX(g.lane) - g.x : 0; if (Math.abs(lat) > .12) sprDir = lat > 0 ? 1 : -1;
    sprFlip += (sprDir - sprFlip) * (1 - Math.exp(-dt * 12));
    const gp = 1 + Math.sin(Math.min(1, gulp / .2) * Math.PI) * .22, wob = Math.sin(tt * (g && mode === 'play' ? 14 : 5));
    fishSpr.position.set(x, fish.position.y + .5, 0);
    sprMesh.scale.set(Math.max(.03, Math.abs(sprFlip)) * Math.sign(sprFlip || 1) * gp, gp * (1 + wob * .03), 1);
    // bơi thật: thân uốn lượn từ đầu về đuôi (đuôi ở bên trái ảnh), vây rung, nhanh hơn khi đang chạy
    { const pa = sprMesh.geometry.attributes.position, p0 = sprMesh.userData.p0, sp = g && mode === 'play' ? 15 : 6, am = g && mode === 'play' ? .16 : .08;
      for (let i = 0; i < pa.count; i++) { const ox = p0[i * 3], oy = p0[i * 3 + 1], u = (1 - (ox + 1) / 2), w = u * u;       // u: 0 ở đầu → 1 ở đuôi
        pa.setY(i, oy + Math.sin(tt * sp - u * 4.2) * am * w * (.6 + Math.abs(oy))); pa.setZ(i, Math.sin(tt * sp - u * 4.2 + 1.2) * am * .6 * w); }
      pa.needsUpdate = true; }
    sprMesh.rotation.y = .5 * sprFlip; sprMesh.rotation.z = (sprFlip > 0 ? 1 : -1) * ((g && g.jumpT > 0 ? .3 : g && g.diveT > 0 ? -.35 : 0) + wob * .05) - lat * .12;
  } else fishSpr.visible = false;
  bubbleStep(dt, x, fish.position.y + .5, g && mode === 'play' ? R.speedAt(dist) : 2, !!(m3d && m3d.visible || sprMesh && sprMesh.visible));
  // camera sau lưng cá (nghiêng nhẹ theo làn + mở rộng FOV khi bơi nhanh)
  shake = Math.max(0, shake - dt * 1.6);
  const sh = shake > 0 ? (Math.random() - .5) * shake * .35 : 0;
  camera.position.set(x * .55 + sh, 3.5 + air * .25 + sh, 6.6);
  camera.lookAt(x * .3, 1.0, -9);
  camera.rotation.z += (g ? -(R.laneX(g.lane) - g.x) * .022 : 0) - (tgtH - hs) * .1;
  const spd = g && mode === 'play' ? R.speedAt(dist) : 14;
  fovKick = Math.max(0, fovKick - dt * 14); gulp = Math.max(0, gulp - dt);
  const tFov = 63 + Math.min(8, Math.max(0, spd - 14) * .67) + air * .8 + fovKick;
  if (Math.abs(camera.fov - tFov) > .05) { camera.fov += (tFov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  // 3 tầng độ sâu (Biome): Rạn san hô ngọc → Vực Sapphire hoàng gia → Đáy biển phát quang
  if (dist < 600) {
    const t = dist / 600; fogCol.copy(FOG_NEAR).lerp(FOG_MID, t); sun.color.copy(SUN_NEAR).lerp(SUN_MID, t);
    causticMat.opacity = .45 - t * .15;
  } else {
    const t = Math.min(1, (dist - 600) / 800); fogCol.copy(FOG_MID).lerp(FOG_DEEP, t); sun.color.copy(SUN_MID).lerp(SUN_DEEP, t);
    causticMat.opacity = Math.max(.12, .30 - t * .18);
  }
  scene.background.copy(fogCol); scene.fog.color.copy(fogCol);
  // bong bóng
  if (!calm()) { bubbles.visible = true; for (let i = 0; i < BUB; i++) { bubPos[i * 3 + 1] += bubSpd[i] * dt; bubPos[i * 3 + 2] += (g && mode === 'play' ? R.speedAt(dist) : 2) * dt; if (bubPos[i * 3 + 1] > 7 || bubPos[i * 3 + 2] > 7) { bubPos[i * 3 + 1] = 0; bubPos[i * 3 + 2] = -52; bubPos[i * 3] = (Math.random() - .5) * 14; } } bubGeo.attributes.position.needsUpdate = true; } else bubbles.visible = false;
  for (const r of rings) if (r.visible) { r.userData.t -= dt; const u = Math.max(0, r.userData.t / .42); r.scale.setScalar(1 + (1 - u) * 4.2); r.material.opacity = u * .9; if (u <= 0) r.visible = false; }
  trailStep(dt, x, fish.position.y, g && mode === 'play' ? R.speedAt(dist) : 0, tt);
  renderer.render(scene, camera);
  // đo khung hình, tự co độ nét
  if (dt > 0) { fpsAcc += dt; fpsN++; }
  if (now - fpsT > 1000) {
    const avg = fpsN ? fpsAcc / fpsN * 1000 : 0; fpsT = now;
    if (mode === 'play') { if (avg > 22 && scale > .6) { if (++slow >= 2) { scale = Math.max(.6, scale - .12); resize(); slow = 0; } } else slow = 0; if (avg < 13 && scale < MAXK) { if (++fast >= 5) { scale = Math.min(1, scale + .1); resize(); fast = 0; } } else fast = 0; }
    if (Q.has('fps')) $('fps').textContent = (fpsN).toFixed(0) + ' fps ' + avg.toFixed(1) + ' ms\n' + renderer.info.render.calls + ' lệnh vẽ ' + (renderer.info.render.triangles / 1000).toFixed(1) + 'k tg  nét ' + scale.toFixed(2);
    fpsAcc = 0; fpsN = 0;
  }
}
if (Q.has('fps')) window.__swim = {get g() { return g; }, R, fishU, VAR3D, scene, camera, get spr() { return [sprKey, !!sprMesh, sprMesh && sprMesh.visible, pickId()]; }};      // chỉ để kiểm thử (?fps)
applyCosmetics(); paintHearts(); updateHud(); showReady();
requestAnimationFrame(frame);
window.SWIM = {bgm, get g() { return g; }, get mode() { return mode; }, start, R, info: () => renderer.info.render};
