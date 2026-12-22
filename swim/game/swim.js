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
const prefs = () => Object.assign({sfx: true, music: true, hap: true, calm: false, svol: .9, mvol: .8, swipe: 1, gfx: 0}, lsJ(K_PREFS) || {});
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
const Snd = (n, a) => { if (window.SwimSound) SwimSound.play(n, a); };
const unlock = () => { try { if (window.SwimSound) SwimSound.unlock(); if (bgmOn && bgm.paused && prefs().music !== false) musicSet(true); ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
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
for (const sx of [-1, 1]) scene.add(mesh(new THREE.PlaneGeometry(40, FLOOR_L).rotateX(-Math.PI / 2), M(0x9b8a62, {roughness: 1}), sx * (FLOOR_W / 2 + 20), -.25, -FLOOR_L / 2 + 8));

// hai bờ đá/san hô: dùng stripGeo hữu cơ gộp 1 lệnh vẽ mỗi đoạn lát (bỏ các khối nón/đá thô)
const decor = [];
const DECOR_STEP = 7, DECOR_L = 14 * DECOR_STEP;

// họa tiết bọt khí tròn trong, viền sáng mảnh, chấm phản quang (dùng chung cho bọt nền và bọt quanh cá)
const bubbleTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const fill = x.createRadialGradient(32, 32, 2, 32, 32, 27);
  fill.addColorStop(0, 'rgba(210,245,255,.04)');
  fill.addColorStop(.78, 'rgba(190,240,255,.09)');
  fill.addColorStop(1, 'rgba(190,240,255,0)');
  x.fillStyle = fill; x.beginPath(); x.arc(32, 32, 27, 0, Math.PI * 2); x.fill();
  x.strokeStyle = 'rgba(220,250,255,.72)'; x.lineWidth = 2.4;
  x.beginPath(); x.arc(32, 32, 25, 0, Math.PI * 2); x.stroke();
  const hi = x.createRadialGradient(22, 21, 0, 22, 21, 7);
  hi.addColorStop(0, 'rgba(255,255,255,.95)');
  hi.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = hi; x.beginPath(); x.arc(22, 21, 7, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

// bong bóng
const BUB = 70, bubPos = new Float32Array(BUB * 3), bubSpd = new Float32Array(BUB);
for (let i = 0; i < BUB; i++) { bubPos[i * 3] = (Math.random() - .5) * 14; bubPos[i * 3 + 1] = Math.random() * 7; bubPos[i * 3 + 2] = -Math.random() * 50 + 6; bubSpd[i] = .4 + Math.random() * .8; }
const bubGeo = new THREE.BufferGeometry(); bubGeo.setAttribute('position', new THREE.BufferAttribute(bubPos, 3));
const bubbles = new THREE.Points(bubGeo, new THREE.PointsMaterial({map: bubbleTex, size: .18, transparent: true, opacity: .65, depthWrite: false}));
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
const causticPlane = mesh(new THREE.PlaneGeometry(FLOOR_W + 14, FLOOR_L).rotateX(-Math.PI / 2), causticMat, 0, .03, -FLOOR_L / 2 + 8);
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

// rặng núi đá ngầm xa tạo đường chân trời có chiều sâu
{
  const hrP = [], hrC = [], hN = 36, cBot = new THREE.Color(0x03182a), cTop = new THREE.Color(0x0d3f5e);
  for (let i = 0; i < hN; i++) {
    const a0 = (i / hN) * Math.PI * 2, a1 = ((i + 1) / hN) * Math.PI * 2, r = 46;
    const h = 5 + ((Math.sin(i * 2.7) * .5 + .5) * 9) + ((Math.cos(i * 5.3) * .5 + .5) * 4);
    const x0 = Math.cos(a0) * r, z0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, z1 = Math.sin(a1) * r;
    const am = (a0 + a1) * .5, xm = Math.cos(am) * (r - 2.5), zm = Math.sin(am) * (r - 2.5);
    hrP.push(x0, -.5, z0, x1, -.5, z1, xm, h, zm);
    hrC.push(cBot.r, cBot.g, cBot.b, cBot.r, cBot.g, cBot.b, cTop.r, cTop.g, cTop.b);
  }
  const hGeo = new THREE.BufferGeometry();
  hGeo.setAttribute('position', new THREE.Float32BufferAttribute(hrP, 3));
  hGeo.setAttribute('color', new THREE.Float32BufferAttribute(hrC, 3));
  scene.add(new THREE.Mesh(hGeo, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide, fog: true})));
}
// rong biển hữu cơ được gộp chung vào stripGeo (bỏ mảng phẳng cũ)
const kelps = [];
const KELP_STEP = 7.5, KELP_L = 12 * KELP_STEP;

/* gộp nhiều khối cùng vật liệu thành một hình để giảm lệnh vẽ: parts = [[geometry, x, y, z], ...] */
function mergeParts(parts) {
  const pos = [], nor = [];
  for (const [geo, x, y, z] of parts) {
    const ng = geo.index ? geo.toNonIndexed() : geo, p = ng.attributes.position, n = ng.attributes.normal;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
  }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return m;
}
// 2 đàn cá nhỏ bơi ngang phía xa cho đại dương sống động
const ambSchools = [];
for (let s = 0; s < 4; s++) {
  const g = new THREE.Group();
  const col = [0xffd07a, 0x7ce6ff, 0xff8fb8, 0xb6ff8a][s];
  const fm = new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: .68});
  const parts = []; for (let j = 0; j < 7; j++) parts.push([new THREE.ConeGeometry(.12, .45, 5).rotateZ(Math.PI / 2), (j % 4) * .55 - .8, Math.floor(j / 4) * .38, (j % 3) * .35 - .35]);
  g.add(new THREE.Mesh(mergeParts(parts), fm));            // cả đàn gộp thành một mesh (1 lệnh vẽ thay vì 7)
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
  { const none = pe.id === 'pearl:none'; pearlCoreMat.color.set(none ? '#ffffff' : pe.color).lerp(new THREE.Color('#ffffff'), none ? 0 : .22); }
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
// cá đuối manta phát sáng lướt xa phía trên nền biển tạo chiều sâu kỳ ảo
const manta = new THREE.Group();
const mantaWings = [];
{
  const mBodyMat = new THREE.MeshBasicMaterial({color: 0x0d4f73, transparent: true, opacity: .62, side: THREE.DoubleSide});
  const mEdgeMat = new THREE.MeshBasicMaterial({color: 0x62f2ff, transparent: true, opacity: .45, side: THREE.DoubleSide});
  const core = new THREE.Mesh(new THREE.ConeGeometry(.75, 2.4, 4).rotateX(Math.PI / 2), mBodyMat);
  core.scale.set(1, .28, 1); manta.add(core);
  for (const sx of [-1, 1]) {
    const wg = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.9, 3).rotateZ(sx * Math.PI / 2), mBodyMat);
    sh.scale.set(1, .16, .62); sh.position.set(sx * 1.4, 0, .15); wg.add(sh);
    const ed = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .16).rotateX(-Math.PI / 2), mEdgeMat);
    ed.position.set(sx * 1.35, .02, .45); ed.rotation.y = sx * -.35; wg.add(ed);
    manta.add(wg); mantaWings.push(wg);
  }
  const mTail = new THREE.Mesh(new THREE.CylinderGeometry(.05, .01, 2.8, 5).rotateX(Math.PI / 2), mBodyMat);
  mTail.position.set(0, 0, 2.3); manta.add(mTail);
}
scene.add(manta);

// vệt gió/dòng nước hai bên màn hình khi tăng tốc hoàng kim hoặc vào dòng hải lưu
const STR_N = 16, strPos = new Float32Array(STR_N * 6);
for (let i = 0; i < STR_N; i++) {
  const sx = (i % 2 ? 1 : -1) * (2.6 + Math.random() * 2.8);
  const sy = .6 + Math.random() * 5.2, sz = -Math.random() * 34;
  strPos[i * 6] = sx; strPos[i * 6 + 1] = sy; strPos[i * 6 + 2] = sz;
  strPos[i * 6 + 3] = sx; strPos[i * 6 + 4] = sy; strPos[i * 6 + 5] = sz + 3.2;
}
const strGeo = new THREE.BufferGeometry(); strGeo.setAttribute('position', new THREE.BufferAttribute(strPos, 3));
const streams = new THREE.LineSegments(strGeo, new THREE.LineBasicMaterial({color: 0x9ef8ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false}));
streams.visible = false; scene.add(streams);

const shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14), new THREE.MeshStandardMaterial({color: 0x9fe8ff, emissive: 0x2a8cb8, emissiveIntensity: .7, transparent: true, opacity: .3, roughness: .1, depthWrite: false})); shieldMesh.visible = false; shieldMesh.position.y = .75; fish.add(shieldMesh);
const itemMats = {
  bub: new THREE.MeshStandardMaterial({color: 0x9fe8ff, emissive: 0x1a6a8c, emissiveIntensity: .8, transparent: true, opacity: .55, roughness: .1}),
  mag: new THREE.MeshStandardMaterial({color: 0xff4d5e, emissive: 0x7a0b18, emissiveIntensity: .8, roughness: .3, metalness: .5}),
  tip: new THREE.MeshStandardMaterial({color: 0xe8eef5, roughness: .3, metalness: .6}),
  star: new THREE.MeshStandardMaterial({color: 0xffd23a, emissive: 0xa86a00, emissiveIntensity: .9, roughness: .3})
};
function makeItem(kind) {
  const g = new THREE.Group(), y = 1.1;
  if (kind === 'shield') { const b = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 12), itemMats.bub); b.position.y = y; g.add(b); const c = new THREE.Mesh(new THREE.OctahedronGeometry(.2), itemMats.star); c.position.y = y; g.add(c); }
  else if (kind === 'magnet') { const t = new THREE.Mesh(new THREE.TorusGeometry(.38, .14, 8, 16, Math.PI), itemMats.mag); t.position.y = y + .1; g.add(t); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.28, .3, .28), itemMats.tip); e.position.set(sx * .38, y - .05, 0); g.add(e); } }
  else { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.55, 0), itemMats.star); s.position.y = y; s.scale.set(1, 1, .5); g.add(s); }
  g.userData.item = true; world.add(g); return g;
}
const sharkMat = {body: new THREE.MeshStandardMaterial({color: 0x6f8ea6, roughness: .5}), belly: new THREE.MeshStandardMaterial({color: 0xe3edf5, roughness: .6}), eye: new THREE.MeshBasicMaterial({color: 0x111111})};
const warnMat = new THREE.MeshBasicMaterial({color: 0xff3b3b, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide});
function build(o) {
  if (o.type === 'shield' || o.type === 'magnet' || o.type === 'star') return makeItem(o.type);
  if (o.type === 'pearl') return makePearl();
  if (o.type === 'ring') return makeRing();
  if (o.type === 'chest') return makeChest();
  const g = new THREE.Group();
  if (o.type === 'shark') {
    const body = mesh(new THREE.SphereGeometry(.5, 14, 10), sharkMat.body, 0, 1.0, 0); body.scale.set(.75, .7, 2.1); g.add(body);
    const belly = mesh(new THREE.SphereGeometry(.45, 12, 8), sharkMat.belly, 0, .88, .05); belly.scale.set(.72, .5, 1.9); g.add(belly);
    const fin = mesh(new THREE.ConeGeometry(.32, .7, 4), sharkMat.body, 0, 1.55, .1); fin.scale.x = .35; g.add(fin);
    const tl = mesh(new THREE.ConeGeometry(.3, .8, 4).rotateX(Math.PI / 2), sharkMat.body, 0, 1.05, -1.2); tl.scale.x = .3; g.add(tl);
    for (const sx of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(.07, 6, 6), sharkMat.eye, sx * .26, 1.12, .7));
    g.userData.spin = null; world.add(g); return g;
  }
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
const ROAD_L = 12, ROAD_N = 8, roadTiles = []; let roadInst = null, roadGfx = null;
const gfxSaved = () => lsJ('lpSwimGfxAuto');
function gfxTier() {                                   // mức chung ở kit/gfx.js: 0 tự động, 1 nhẹ, 2 đẹp, 3 vừa; Swim chỉ có hai bộ ảnh đường
  const p = (+prefs().gfx) | 0; if (p === 0 && gfxSaved() === 'sd') return 'sd';
  return LumaGfx.tier() === 'dep' ? 'hd' : 'sd';
}
const GFX_POS = [0, 1, 3, 2], GFX_NAME = ['Tự động', 'Nhẹ', 'Vừa', 'Đẹp'];           // vị trí thanh kéo → lpPrefs.gfx
let gfx = gfxTier();
LumaGfx.on(() => applyGfx());
function applyGfx() { const t = gfxTier(); if (t !== gfx) { gfx = t; if (roadGfx) roadGfx.swap(t); } }
function applyModels() {

  fish.clear(); fish.add(part('fish_body', MV.body)); tail = part('fish_tail', MV.body); fish.add(tail); fish.scale.setScalar(1.3);
  for (const v of views.values()) v.removeFromParent(); views.clear();      // dựng lại chướng ngại bằng mô hình mới
}
/* dải chi tiết hữu cơ hai bên đường (thềm đá hẻm núi, san hô nhánh, rong S-curve vuốt nhọn, hải quỳ phát sáng):
   gộp SẴN 1 lệnh vẽ / đoạn lát, bóng gốc đậm (AO) → đỉnh sáng dịu mắt */
const STRIP_N = 8;
function stripGeo(seed) {
  let a = seed; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const P = [], C = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), c1 = new THREE.Color(), c2 = new THREE.Color(), c = new THREE.Color();
  const base = {
    rock: new THREE.IcosahedronGeometry(.85, 1).toNonIndexed(),
    branch: new THREE.CylinderGeometry(.04, .11, 1, 5).translate(0, .5, 0).toNonIndexed(),
    bud: new THREE.SphereGeometry(.16, 7, 5).toNonIndexed()
  };
  const pal = {
    rock: [0x092434, 0x30586e],
    coral: [0x4a1f2d, 0xe88b68],
    amber: [0x593418, 0xf2b562],
    teal: [0x0a3846, 0x45d6d6],
    glow: [0x1c7fa8, 0x9cfaff],
    kelp: [0x072c2a, 0x24b88d]
  };
  const put = (kind, x, y, z, sx, sy, sz, rx, ry, rz, pk) => {
    const g = base[kind], pa = g.attributes.position; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, hh = g.boundingBox.max.y - y0 || 1;
    e.set(rx, ry, rz); q.setFromEuler(e); m4.compose(v.set(x, y, z), q, new THREE.Vector3(sx, sy, sz));
    c1.set(pal[pk][0]); c2.set(pal[pk][1]);
    for (let i = 0; i < pa.count; i++) {
      const h = (pa.getY(i) - y0) / hh; v.fromBufferAttribute(pa, i).applyMatrix4(m4); P.push(v.x, v.y, v.z);
      c.copy(c1).lerp(c2, Math.pow(Math.max(0, Math.min(1, h)), 1.15)); C.push(c.r, c.g, c.b);
    }
  };
  const addFrond = (x0, z0, h, ang) => {
    const SEGS = 4, ca = Math.cos(ang), sa = Math.sin(ang);
    c1.set(pal.kelp[0]); c2.set(pal.kelp[1]);
    for (let s = 0; s < SEGS; s++) {
      const t0 = s / SEGS, t1 = (s + 1) / SEGS;
      const w0 = .20 * (1 - t0 * .78), w1 = .20 * (1 - t1 * .78);
      const sw0 = Math.sin(t0 * Math.PI * 1.4) * .28, sw1 = Math.sin(t1 * Math.PI * 1.4) * .28;
      const y0 = t0 * h, y1 = t1 * h;
      const p0x = x0 + sw0 * ca - w0 * sa, p0z = z0 + sw0 * sa + w0 * ca;
      const p1x = x0 + sw0 * ca + w0 * sa, p1z = z0 + sw0 * sa - w0 * ca;
      const p2x = x0 + sw1 * ca - w1 * sa, p2z = z0 + sw1 * sa + w1 * ca;
      const p3x = x0 + sw1 * ca + w1 * sa, p3z = z0 + sw1 * sa - w1 * ca;
      P.push(p0x, y0, p0z, p1x, y0, p1z, p2x, y1, p2z, p1x, y0, p1z, p3x, y1, p3z, p2x, y1, p2z);
      const cl0 = c.copy(c1).lerp(c2, t0), r0 = cl0.r, g0 = cl0.g, b0 = cl0.b;
      const cl1 = c.copy(c1).lerp(c2, t1), r1 = cl1.r, g1 = cl1.g, b1 = cl1.b;
      C.push(r0, g0, b0, r0, g0, b0, r1, g1, b1, r0, g0, b0, r1, g1, b1, r1, g1, b1);
    }
  };
  for (const side of [-1, 1]) {
    // 2–3 thềm đá hẻm núi lớp ngoài
    for (let i = 0; i < 3; i++) {
      const rx = side * (FLOOR_W / 2 + 2.8 + rnd() * 4.5), rz = -5.5 + i * 4.5 + (rnd() - .5) * 1.8;
      put('rock', rx, .1 + rnd() * .3, rz, 1.4 + rnd() * 1.2, .7 + rnd() * .9, 1.4 + rnd() * 1.1, rnd() * .3, rnd() * 6, rnd() * .3, 'rock');
      if (rnd() < .65) put('bud', rx - side * .45, .85 + rnd() * .5, rz, .8 + rnd() * .6, .7, .8 + rnd() * .6, 0, 0, 0, 'glow');
    }
    // san hô nhánh hữu cơ + rong S-curve vuốt nhọn
    for (let i = 0; i < 5; i++) {
      const x0 = side * (FLOOR_W / 2 + 1.0 + rnd() * 4.8), z0 = (rnd() - .5) * 11.4, pk = rnd() < .4 ? 'coral' : rnd() < .7 ? 'amber' : 'teal';
      const th = .8 + rnd() * .75;
      put('branch', x0, 0, z0, 1.15, th, 1.15, (rnd() - .5) * .25, rnd() * 6, (rnd() - .5) * .25, pk);
      for (let b = 0; b < 3; b++) {
        const ang = b * 2.1 + rnd() * .7, bh = .5 + rnd() * .55;
        put('branch', x0 + Math.cos(ang) * .08, th * (.55 + b * .12), z0 + Math.sin(ang) * .08, .75, bh, .75, Math.sin(ang) * .65, ang, -Math.cos(ang) * .65, pk);
      }
      addFrond(x0 + side * (.35 + rnd() * .6), z0 + (rnd() - .5) * .9, 2.0 + rnd() * 1.8, rnd() * 6);
    }
  }
  const gm = new THREE.BufferGeometry();
  gm.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gm.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return gm;
}
const stripMat = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide});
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
// dốc riêng 1 làn -> cầu kính xanh ngọc Tầng 2 -> dốc xuống cả 3 làn
const rampTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 128, 0);
  bg.addColorStop(0, 'rgba(70,220,255,.32)'); bg.addColorStop(.5, 'rgba(20,120,175,.18)'); bg.addColorStop(1, 'rgba(70,220,255,.32)');
  x.fillStyle = bg; x.fillRect(0, 0, 128, 512);
  x.fillStyle = '#ffe28a'; x.fillRect(0, 0, 6, 512); x.fillRect(122, 0, 6, 512);
  x.strokeStyle = '#7bf5ff'; x.lineWidth = 10; x.lineCap = 'round'; x.lineJoin = 'round';
  for (let y = 70; y < 512; y += 110) {
    x.beginPath(); x.moveTo(26, y + 32); x.lineTo(64, y); x.lineTo(102, y + 32); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
const rampMat = new THREE.MeshBasicMaterial({map: rampTex, transparent: true, side: THREE.DoubleSide, opacity: .9});
const bridgeMat = new THREE.MeshStandardMaterial({color: 0x3ec8e8, emissive: 0x0c4a66, emissiveIntensity: .6, roughness: .22, metalness: .15, transparent: true, opacity: .78});
const railMat = new THREE.MeshStandardMaterial({color: 0xffd670, emissive: 0x5c3c08, roughness: .28, metalness: .72});
const pillarMat = new THREE.MeshStandardMaterial({color: 0x165a78, emissive: 0x062538, roughness: .4, metalness: .3});
const deckProps = new Map();
function buildDeck(d) {
  const grp = new THREE.Group();
  // dốc riêng 1 làn (chỉ nằm ở d.rampLane)
  const rLen = Math.hypot(R.RAMP_L, R.ELEV_H), rAng = Math.atan2(R.ELEV_H, R.RAMP_L);
  const ramp = new THREE.Mesh(new THREE.PlaneGeometry(LW * .92, rLen).rotateX(-Math.PI / 2), rampMat);
  ramp.position.set(R.laneX(d.rampLane), R.ELEV_H * .5, -R.RAMP_L * .5);
  ramp.rotation.x = rAng;
  grp.add(ramp);
  // cầu kính Tầng 2 rộng cả 3 làn + lan can vàng + 4 trụ cột xuống đáy
  const deck = new THREE.Mesh(new THREE.BoxGeometry(FLOOR_W + .55, .26, R.DECK_L), bridgeMat);
  deck.position.set(0, R.ELEV_H - .13, -(R.RAMP_L + R.DECK_L * .5));
  grp.add(deck);
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(.16, .34, R.DECK_L), railMat);
    rail.position.set(sx * (FLOOR_W / 2 + .24), R.ELEV_H + .14, -(R.RAMP_L + R.DECK_L * .5));
    grp.add(rail);
    for (const fz of [.12, .5, .88]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, R.ELEV_H, 8), pillarMat);
      p.position.set(sx * (FLOOR_W / 2 + .18), R.ELEV_H * .5, -(R.RAMP_L + R.DECK_L * fz));
      grp.add(p);
    }
  }
  // dốc trượt xuống (rộng cả 3 làn)
  const dLen = Math.hypot(R.DROP_L, R.ELEV_H), dAng = Math.atan2(R.ELEV_H, R.DROP_L);
  const drop = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_W + .3, dLen).rotateX(-Math.PI / 2), bridgeMat);
  drop.position.set(0, R.ELEV_H * .5, -(R.RAMP_L + R.DECK_L + R.DROP_L * .5));
  drop.rotation.x = -dAng;
  grp.add(drop);
  world.add(grp);
  return grp;
}
function syncDecks(gg, dist) {
  const active = new Set();
  for (const d of (gg.decks || [])) {
    if (d.s0 > dist + 100 || d.sDropEnd < dist - 20) continue;
    active.add(d);
    let grp = deckProps.get(d);
    if (!grp) {
      grp = buildDeck(d);
      const q = R.pathPos(gg, d.s0, 0);
      grp.position.set(q.x, 0, q.z); grp.rotation.y = -q.h;
      deckProps.set(d, grp);
    }
    grp.visible = true;
  }
  for (const [d, grp] of deckProps) if (!active.has(d)) { grp.removeFromParent(); deckProps.delete(d); }
}
// vòng hang san hô phát sáng & dòng hải lưu xoáy (6 vòng đặt dọc phía trước cá)
const zoneRings = [];
const caveArchGeo = new THREE.TorusGeometry(FLOOR_W * .78, .28, 8, 28, Math.PI);
const caveArchMat = new THREE.MeshBasicMaterial({color: 0xa274ff, transparent: true, opacity: .72});
const curRingGeo = new THREE.TorusGeometry(FLOOR_W * .74, .14, 8, 32);
const curRingMat = new THREE.MeshBasicMaterial({color: 0x5ff2ff, transparent: true, opacity: .68, blending: THREE.AdditiveBlending, depthWrite: false});
for (let i = 0; i < 6; i++) {
  const gZ = new THREE.Group();
  const ca = new THREE.Mesh(caveArchGeo, caveArchMat); ca.position.y = .8; gZ.add(ca);
  const cr = new THREE.Mesh(curRingGeo, curRingMat); cr.position.y = 2.0; cr.visible = false; gZ.add(cr);
  gZ.userData = {i, ca, cr}; gZ.visible = false; zoneRings.push(gZ); world.add(gZ);
}
const stripGeos = [];
function attachStrips(tile, i) { const rb = new THREE.Mesh(ribbonGeo, ribbonMat); rb.position.y = .07; tile.add(rb); if (!stripGeos[i % STRIP_N]) stripGeos[i % STRIP_N] = stripGeo(1000 + i * 977); const m = new THREE.Mesh(stripGeos[i % STRIP_N], stripMat); tile.add(m); tile.userData.strip = m; }
/* đường cát nướng sáng bằng Blender (models/road.glb + img/road_bake.webp): 8 đoạn lát nối đuôi, trôi về phía cá; ẩn sàn vẽ tạm khi nạp xong, lỗi thì giữ sàn tạm */
new GLTFLoader().load('models/road.glb', gl => {
  /* Chất lượng đồ họa: 'hd' = ảnh đường 2048×1536 + lớp hạt mịn + lọc dị hướng 8; 'sd' = ảnh 1024×768 như cũ (máy yếu). Tự chọn theo máy, tự hạ khi tụt khung, chỉnh tay trong Cài đặt. */
  const loadRoad = (u, an) => { const t = new THREE.TextureLoader().load(u); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; };
  const tex = loadRoad(gfx === 'hd' ? 'img/road_bake.webp' : 'img/road_bake_sd.webp', gfx === 'hd' ? 8 : 4);
  const detTex = new THREE.TextureLoader().load('img/road_detail.webp'); detTex.wrapS = detTex.wrapT = THREE.RepeatWrapping; detTex.flipY = false; detTex.anisotropy = 4;
  const nrmTex = new THREE.TextureLoader().load('img/road_normal.webp'); nrmTex.wrapS = nrmTex.wrapT = THREE.RepeatWrapping; nrmTex.flipY = false; nrmTex.anisotropy = 4;
  const detU = {value: gfx === 'hd' ? .24 : 0}, nrmU = {value: gfx === 'hd' ? .85 : 0};
  const gMat = new THREE.MeshBasicMaterial({map: tex, toneMapped: false, color: 0xd4d4d4});
  gMat.onBeforeCompile = sh => {                      // lớp hạt cát lặp lại nhân lên ảnh nướng: thêm chi tiết mịn mà không tốn thêm tam giác
    sh.uniforms.dMap = {value: detTex}; sh.uniforms.uDet = detU; sh.uniforms.nMap = {value: nrmTex}; sh.uniforms.uNrm = nrmU;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform sampler2D dMap, nMap; uniform float uDet, uNrm;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n  if (uDet > .001) diffuseColor.rgb *= 1.0 + (texture2D(dMap, vMapUv * vec2(16., 12.)).r - .5) * uDet * 2.0;\n  if (uNrm > .001) { vec3 nn = normalize(texture2D(nMap, vMapUv * vec2(16., 12.)).xyz * 2.0 - 1.0); vec3 Ld = normalize(vec3(-.5, .45, .74)); diffuseColor.rgb *= 1.0 + (dot(nn, Ld) / Ld.z - 1.0) * uNrm; }');
  };
  roadGfx = {mat: gMat, detU, an: t => { tex.anisotropy = t === 'hd' ? 8 : 4; }, swap: t => { const nt = loadRoad(t === 'hd' ? 'img/road_bake.webp' : 'img/road_bake_sd.webp', t === 'hd' ? 8 : 4); gMat.map.dispose(); gMat.map = nt; gMat.needsUpdate = true; detU.value = t === 'hd' ? .24 : 0; nrmU.value = t === 'hd' ? .85 : 0; }};
  let ground = null, peb = null; gl.scene.traverse(o => { if (o.isMesh) { if (o.name.startsWith('road_ground')) ground = o; else if (o.name.startsWith('road_pebbles')) peb = o; } });
  if (!ground) return;
  /* 8 đoạn lát đường vẽ bằng InstancedMesh: mặt đường, sỏi, dải lụa, 2 kiểu dải trang trí = 5 lệnh vẽ (trước là 32) */
  const mk = (geo, mat, n) => { const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(im); return im; };
  roadInst = {ground: mk(ground.geometry, gMat, ROAD_N), peb: peb ? mk(peb.geometry, MV.solid, ROAD_N) : null, rib: mk(ribbonGeo, ribbonMat, ROAD_N), strip: [0, 1].map(j => mk(stripGeo(1000 + j * 977), stripMat, ROAD_N / 2))};
  for (let i = 0; i < ROAD_N; i++) roadTiles.push({userData: {i}});
  floor.visible = false;
}, undefined, e => console.warn('Không nạp được đường nướng sáng, dùng sàn tạm', e));
new GLTFLoader().load('models/swim.glb', gl => {
  tpl = {}; gl.scene.traverse(o => { if (o.isMesh) { tpl[o.name.replace(/\.?0\d\d$/, '')] = o; o.position.set(o.name.startsWith('fish_tail') ? o.position.x : 0, o.name.startsWith('fish_tail') ? o.position.y : 0, o.name.startsWith('fish_tail') ? o.position.z : 0); } });
  applyModels();
}, undefined, e => console.warn('Không nạp được mô hình, dùng hình khối tạm', e));


/* ---------- ngọc trai pha lê đa sắc (hồng–ngọc lam–tím vàng), bỏ quầng sáng to, chỉ giữ vòng vàng mảnh + chấm sáng nhỏ ---------- */
const pearlTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(44, 38, 4, 64, 64, 72);
  gr.addColorStop(0, '#fff9fe'); gr.addColorStop(.26, '#ffb8df'); gr.addColorStop(.54, '#7be8ff'); gr.addColorStop(.82, '#8f7aff'); gr.addColorStop(1, '#3b2e78');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const sheen = x.createLinearGradient(0, 20, 128, 108);
  sheen.addColorStop(0, 'rgba(255,220,120,0)'); sheen.addColorStop(.48, 'rgba(255,236,158,.45)'); sheen.addColorStop(1, 'rgba(130,255,230,0)');
  x.fillStyle = sheen; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.ellipse(44, 38, 14, 9, -.55, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const starTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.translate(32, 32); x.shadowColor = '#fff6c8'; x.shadowBlur = 5; x.fillStyle = '#fff'; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 26; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
  return new THREE.CanvasTexture(c);
})();
const pearlGeo = new THREE.SphereGeometry(.32, 24, 18);
const pearlCoreMat = new THREE.MeshStandardMaterial({map: pearlTex, roughness: .18, metalness: .32, emissive: 0x3b2860, emissiveIntensity: .35});
const pearlRingGeo = new THREE.TorusGeometry(.39, .024, 8, 28);
const pearlRingMat = new THREE.MeshStandardMaterial({color: 0xffd670, emissive: 0x6b4408, roughness: .25, metalness: .78});
function makePearl() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(pearlGeo, pearlCoreMat); core.position.y = 1;
  const ring = new THREE.Mesh(pearlRingGeo, pearlRingMat); ring.position.y = 1; ring.rotation.x = 1.15;
  const star = new THREE.Sprite(new THREE.SpriteMaterial({map: starTex, color: 0xfff8d8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .72}));
  star.position.set(.18, 1.18, .12); star.scale.setScalar(.36);
  g.add(core, ring, star); g.userData.pf = {ring, star}; world.add(g); return g;
}
/* Ngọc trai vẽ bằng InstancedMesh: tất cả ngọc (lõi, vòng vàng, ánh sao) chỉ tốn 3 lệnh vẽ dù có hàng chục viên */
const PEARL_MAX = 160;
const iCore = new THREE.InstancedMesh(pearlGeo, pearlCoreMat, PEARL_MAX), iRing = new THREE.InstancedMesh(pearlRingGeo, pearlRingMat, PEARL_MAX);
const iGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: starTex, color: 0xfff8d8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .72}), PEARL_MAX);
for (const im of [iCore, iRing, iGlow]) { im.frustumCulled = false; im.count = 0; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(im); }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _bq = new THREE.Quaternion();
let pn = 0;
function pearlBegin() { pn = 0; camera.getWorldQuaternion(_bq); world.getWorldQuaternion(_qi).invert(); _bq.premultiply(_qi); }   // hướng nhìn của camera trong hệ toạ độ "world" để ánh sao luôn quay mặt về phía người chơi
function pearlAdd(x, y, z, dz, tt, seed) {
  if (pn >= PEARL_MAX) return;
  _p.set(x, y, z); _q.identity(); _m.compose(_p, _q, _one); iCore.setMatrixAt(pn, _m);
  const rs = dz < 16 ? 1 : 0; _e.set(1.15, tt * 1.4 + seed, 0); _q.setFromEuler(_e); _s.set(rs, rs, rs); _m.compose(_p, _q, _s); iRing.setMatrixAt(pn, _m);
  const gs = dz < 30 ? .34 + (Math.sin(tt * 5 + seed * 2) * .5 + .5) * .12 : 0; _p.set(x + .18, y + .18, z + .12); _s.set(gs, gs, gs); _m.compose(_p, _bq, _s); iGlow.setMatrixAt(pn, _m);
  pn++;
}
function pearlEnd() { for (const im of [iCore, iRing, iGlow]) { im.count = pn; im.instanceMatrix.needsUpdate = true; } }
// vòng tăng tốc hoàng kim & rương ngọc trai kho báu
const boostRingGeo = new THREE.TorusGeometry(.78, .08, 10, 28);
const boostInnerGeo = new THREE.TorusGeometry(.64, .035, 8, 28);
const boostRingMat = new THREE.MeshStandardMaterial({color: 0xffd666, emissive: 0x8c5608, emissiveIntensity: .85, roughness: .22, metalness: .82});
const boostInnerMat = new THREE.MeshBasicMaterial({color: 0x70f8ff, transparent: true, opacity: .82, blending: THREE.AdditiveBlending, depthWrite: false});
function makeRing() {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(boostRingGeo, boostRingMat); outer.position.y = 1.15;
  const inner = new THREE.Mesh(boostInnerGeo, boostInnerMat); inner.position.y = 1.15;
  g.add(outer, inner); g.userData.rf = {outer, inner}; world.add(g); return g;
}
const clamShellGeo = new THREE.SphereGeometry(.48, 14, 10, 0, Math.PI * 2, 0, Math.PI * .55);
const clamShellMat = new THREE.MeshStandardMaterial({color: 0xd49bff, emissive: 0x421a6e, emissiveIntensity: .45, roughness: .32, metalness: .35, side: THREE.DoubleSide});
function makeChest() {
  const g = new THREE.Group();
  const bot = new THREE.Mesh(clamShellGeo, clamShellMat); bot.rotation.x = Math.PI; bot.position.y = .75;
  const top = new THREE.Mesh(clamShellGeo, clamShellMat); top.rotation.x = -.62; top.position.set(0, .95, -.15);
  const gem = new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 12), pearlCoreMat); gem.position.y = .92;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.50, .035, 8, 20), boostRingMat); rim.rotation.x = Math.PI / 2; rim.position.y = .76;
  g.add(bot, top, gem, rim); g.userData.cf = {top, gem}; world.add(g); return g;
}
let combo = 0, lastPearl = -9, gulp = 0, fovKick = 0, renderMs = 0;
const speedFx = $('speedFx'), frameRing = new Float32Array(300); let frameI = 0;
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
  gulp = .2; fovKick = 3.2; for (let i = 0; i < 10; i++) spawnBub(fish.position.x, fish.position.y + .7, -.8, 1.2);
}
const v3p = new THREE.Vector3();


/* ---------- cá của người chơi: dùng đúng ảnh con cá đang nuôi ở Hồ Cá (kèm màu biến dị); chưa chọn cá thì dùng mô hình mặc định ---------- */
const fishSpr = new THREE.Group(); scene.add(fishSpr);
// vòng bảo vệ trong suốt khi bất tử sau va chạm (thay kiểu nháy tắt/bật gắt)
const invulAura = new THREE.Mesh(
  new THREE.SphereGeometry(.96, 18, 14),
  new THREE.MeshBasicMaterial({color: 0x7ef6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false})
);
invulAura.scale.set(.85, .85, 1.25); fishSpr.add(invulAura);
let hitAnim = 0, hitSlow = 0;
let sprMesh = null, sprKey = '', sprFlip = 1, sprDir = 1;
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,25,40,.65)'); gr.addColorStop(1, 'rgba(0,25,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
/* Bóng mềm dưới chướng ngại: một InstancedMesh (1 lệnh vẽ) quầng tối mờ dưới san hô, đá, cọc lưới, sứa, cá mập; sứa bay nên bóng nhạt hơn */
const SHADOW_MAX = 40;
const iShadow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -2}), SHADOW_MAX);
iShadow.frustumCulled = false; iShadow.count = 0; iShadow.instanceMatrix.setUsage(THREE.DynamicDrawUsage); iShadow.renderOrder = 1; world.add(iShadow);
const SHADOW_SZ = {coral: [2.1, 1.9], rock: [2.4, 2.1], net: [LW * 1.0, 1.1], jelly: [1.5, 1.5], shark: [1.8, 3.4]};
let sn = 0;
function shadowAdd(x, z, h, o, dz) {
  const sz = SHADOW_SZ[o.type]; if (!sz || sn >= SHADOW_MAX) return;
  const fade = dz > 38 ? Math.max(0, 1 - (dz - 38) / 14) : 1, f = (o.type === 'jelly' ? .6 : 1) * fade;
  _p.set(x, .075, z); _q.setFromAxisAngle(AY, -h); _s.set(sz[0] * f, 1, sz[1] * f); _m.compose(_p, _q, _s); iShadow.setMatrixAt(sn++, _m);
}

const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false})); blob.position.y = .05; scene.add(blob);
const sprTint = {silver: 0xe6eeff, crystal: 0xb8f2ff};
/* Cá 3D dựng NGAY LÚC CHẠY bằng hình học tròn kín (watertight loft) + vây/đuôi liền mạch,
   chỉ lấy màu & hoa văn từ chính ảnh cá đang nuôi. Mũi ở -z, đuôi ở +z, vẫy hai bên bằng shader thống nhất. */
let m3d = null, sprFail = false;   // sprFail: ảnh cá không tải được → mới hiện hình khối tạm
const fishU = {uT: {value: 0}, uAmp: {value: .24}, uSpd: {value: 8}};
function applySwimShader(mat) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, fishU);
    sh.vertexShader = 'uniform float uT,uAmp,uSpd;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float w = smoothstep(-0.45, 1.15, position.z);
      float sway = sin(uT * uSpd - position.z * 3.4) * uAmp * (0.10 + 0.90 * w * w);
      transformed.x += sway;
      transformed.y += sin(uT * uSpd * 0.5 + position.z * 2.0) * 0.015 * w;`);
  };
  return mat;
}
function makeFish3D(tex, tint) {
  const img = tex.image, W = 128, H = Math.max(8, Math.round(W * img.height / img.width));
  const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
  const cx = cv2.getContext('2d', {willReadFrequently: true}); cx.drawImage(img, 0, 0, W, H);
  const px = cx.getImageData(0, 0, W, H).data;
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (px[(y * W + x) * 4 + 3] / 255 > .35) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  if (x1 <= x0 || y1 <= y0) { x0 = 0; x1 = W - 1; y0 = 0; y1 = H - 1; }
  const colTop = new Int16Array(W), colBot = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    let top = -1, bot = -1;
    for (let y = 0; y < H; y++) {
      if (px[(y * W + x) * 4 + 3] / 255 > .35) { if (top < 0) top = y; bot = y; }
    }
    colTop[x] = top; colBot[x] = bot;
  }
  // nội suy cột trống để không bao giờ bị hổng UV
  for (let x = x0; x <= x1; x++) if (colTop[x] < 0) {
    let lx = x - 1, rx = x + 1;
    while (lx >= x0 && colTop[lx] < 0) lx--;
    while (rx <= x1 && colTop[rx] < 0) rx++;
    const ref = lx >= x0 ? lx : (rx <= x1 ? rx : -1);
    colTop[x] = ref >= 0 ? colTop[ref] : y0;
    colBot[x] = ref >= 0 ? colBot[ref] : y1;
  }
  // màu nhấn cho đuôi và vây: trung bình có trọng số ưu tiên pixel bão hòa trên vùng đục của ảnh cá, chuyển sRGB -> linear
  let sr = 0, sg = 0, sb = 0, sw = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const o = (y * W + x) * 4;
    if (px[o + 3] / 255 > .35) {
      const r = px[o], g = px[o + 1], b = px[o + 2];
      const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
      const w = .2 + (maxC - minC) / 255 * 3.0;
      sr += r * w; sg += g * w; sb += b * w; sw += w;
    }
  }
  const finCol = new THREE.Color(sw ? (sr / sw) / 255 : 1, sw ? (sg / sw) / 255 : .55, sw ? (sb / sw) / 255 : .18);
  finCol.convertSRGBToLinear();
  if (tint) finCol.multiply(new THREE.Color(tint));
  const finTip = finCol.clone().lerp(new THREE.Color(0xffffff), .30);

  const holder = new THREE.Group();
  const xBody0 = x0 + .28 * (x1 - x0);
  const zNose = -.78, zTail = .52, lenZ = zTail - zNose;
  const NZ = 28, NR = 24;
  const bP = [], bUV = [], bI = [];
  for (let iz = 0; iz <= NZ; iz++) {
    const s = iz / NZ;
    const z = zNose + s * lenZ;
    const rx = iz === 0 ? 0 : (.28 * Math.pow(Math.max(0, Math.sin(Math.pow(s, .72) * Math.PI)), .85) + .035 * s * s);
    const ry = iz === 0 ? 0 : (.38 * Math.pow(Math.max(0, Math.sin(Math.pow(s, .68) * Math.PI)), .78) + .065 * s * s);
    const yc = .03 * Math.sin(s * Math.PI);
    const pxf = Math.max(x0, Math.min(x1, Math.round(x1 - s * (x1 - xBody0))));
    const top = colTop[pxf], bot = colBot[pxf];
    const span = Math.max(2, bot - top);
    const pad = Math.max(1, span * .08);
    const yMin = top + pad, yMax = Math.max(yMin + 1, bot - pad);
    const u = (pxf + .5) / W;
    for (let ir = 0; ir <= NR; ir++) {
      const a = (ir / NR) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      bP.push(ca * rx, yc + sa * ry, z);
      const tV = (.5 - .5 * sa);   // sa=+1 (lưng) → yMin, sa=-1 (bụng) → yMax
      const py = yMin + tV * (yMax - yMin);
      bUV.push(u, 1 - py / H);
    }
  }
  const stride = NR + 1;
  for (let iz = 0; iz < NZ; iz++) for (let ir = 0; ir < NR; ir++) {
    const a = iz * stride + ir, b = a + 1, c = a + stride, d = c + 1;
    bI.push(a, b, c, b, d, c);
  }
  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(bP, 3));
  bodyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bUV, 2));
  bodyGeo.setIndex(bI);
  bodyGeo.computeVertexNormals();
  const bodyMat = applySwimShader(new THREE.MeshStandardMaterial({map: tex, color: tint || 0xffffff, roughness: .35, metalness: .08}));
  holder.add(new THREE.Mesh(bodyGeo, bodyMat));

  // mắt 3D hai bên đầu
  const eyeWGeo = new THREE.SphereGeometry(.065, 12, 10), eyePGeo = new THREE.SphereGeometry(.038, 10, 8);
  const eyeWMat = applySwimShader(new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .18, metalness: .05}));
  const eyePMat = applySwimShader(new THREE.MeshStandardMaterial({color: 0x0e1318, roughness: .12, metalness: .1}));
  for (const sx of [-1, 1]) {
    const ew = new THREE.Mesh(eyeWGeo, eyeWMat); ew.position.set(sx * .17, .09, -.46); holder.add(ew);
    const ep = new THREE.Mesh(eyePGeo, eyePMat); ep.position.set(sx * .215, .095, -.49); holder.add(ep);
  }

  // vật liệu chung cho vây/đuôi (có vertex color gradient từ màu thân/đuôi sang mép sáng + emissive nhẹ để không bị xám)
  const finMat = applySwimShader(new THREE.MeshStandardMaterial({vertexColors: true, emissive: finCol, emissiveIntensity: .45, roughness: .35, metalness: .05, transparent: true, opacity: .90, side: THREE.DoubleSide}));

  // đuôi quạt cong liền mạch (12×12 đoạn) cắm sâu vào cuống đuôi (z=0.46) để không có khe hở
  const TU = 12, TV = 12, tP = [], tC = [], tI = [], tmpCol = new THREE.Color();
  for (let iu = 0; iu <= TU; iu++) {
    const u = iu / TU;
    tmpCol.copy(finCol).lerp(finTip, Math.pow(u, .85));
    for (let iv = 0; iv <= TV; iv++) {
      const v = (iv / TV) * 2 - 1;
      const y = v * (.06 + .26 * Math.pow(u, .85));
      const z = .46 + u * (.56 - .14 * (1 - v * v) * u);
      const x = Math.sin(v * Math.PI) * .02 * u;
      tP.push(x, y, z);
      tC.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }
  const tStride = TV + 1;
  for (let iu = 0; iu < TU; iu++) for (let iv = 0; iv < TV; iv++) {
    const a = iu * tStride + iv, b = a + 1, c = a + tStride, d = c + 1;
    tI.push(a, c, b, b, c, d);
  }
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.Float32BufferAttribute(tP, 3));
  tailGeo.setAttribute('color', new THREE.Float32BufferAttribute(tC, 3));
  tailGeo.setIndex(tI);
  tailGeo.computeVertexNormals();
  holder.add(new THREE.Mesh(tailGeo, finMat));

  // vây lưng (8×4 đoạn) dọc theo lưng từ z=-0.18 đến z=+0.34
  const DU = 8, DV = 4, dP = [], dC = [], dI = [];
  for (let iu = 0; iu <= DU; iu++) {
    const u = iu / DU;
    const z = -.18 + u * .52;
    const sBody = Math.max(0, Math.min(1, (z - zNose) / lenZ));
    const yBase = .03 * Math.sin(sBody * Math.PI) + .38 * Math.pow(Math.max(0, Math.sin(Math.pow(sBody, .68) * Math.PI)), .78) * .88;
    const hFin = (.20 + .08 * u) * Math.sin(Math.pow(u, .75) * Math.PI) + .04 * (1 - u);
    for (let iv = 0; iv <= DV; iv++) {
      const v = iv / DV;
      const y = yBase + v * hFin;
      const zOff = v * (.06 + .10 * u);
      const x = Math.sin(u * Math.PI * 2) * .012 * v;
      dP.push(x, y, z + zOff);
      tmpCol.copy(finCol).lerp(finTip, v * .9);
      dC.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }
  const dStride = DV + 1;
  for (let iu = 0; iu < DU; iu++) for (let iv = 0; iv < DV; iv++) {
    const a = iu * dStride + iv, b = a + 1, c = a + dStride, d = c + 1;
    dI.push(a, c, b, b, c, d);
  }
  const dorsalGeo = new THREE.BufferGeometry();
  dorsalGeo.setAttribute('position', new THREE.Float32BufferAttribute(dP, 3));
  dorsalGeo.setAttribute('color', new THREE.Float32BufferAttribute(dC, 3));
  dorsalGeo.setIndex(dI);
  dorsalGeo.computeVertexNormals();
  holder.add(new THREE.Mesh(dorsalGeo, finMat));

  // hai vây ngực hai bên (lượn mềm về sau và hơi chúc xuống)
  for (const sx of [-1, 1]) {
    const PU = 5, PV = 4, pP = [], pC = [], pI = [];
    for (let iu = 0; iu <= PU; iu++) {
      const u = iu / PU;
      tmpCol.copy(finCol).lerp(finTip, u * .9);
      for (let iv = 0; iv <= PV; iv++) {
        const v = iv / PV;
        const spread = Math.sin(v * Math.PI);
        const x = sx * (.20 + u * .28 * (.55 + .45 * spread));
        const y = -.06 - u * .14 + (v - .5) * (.08 + .16 * u);
        const z = -.22 + u * .30 + (v - .5) * .06;
        pP.push(x, y, z);
        pC.push(tmpCol.r, tmpCol.g, tmpCol.b);
      }
    }
    const pStride = PV + 1;
    for (let iu = 0; iu < PU; iu++) for (let iv = 0; iv < PV; iv++) {
      const a = iu * pStride + iv, b = a + 1, c = a + pStride, d = c + 1;
      pI.push(a, c, b, b, c, d);
    }
    const pecGeo = new THREE.BufferGeometry();
    pecGeo.setAttribute('position', new THREE.Float32BufferAttribute(pP, 3));
    pecGeo.setAttribute('color', new THREE.Float32BufferAttribute(pC, 3));
    pecGeo.setIndex(pI);
    pecGeo.computeVertexNormals();
    holder.add(new THREE.Mesh(pecGeo, finMat));
  }

  holder.scale.setScalar(1.05);
  return holder;
}
function applySprite() {
  const id = pickId();
  const isDef = id === 'none';
  const vr = isDef ? 'normal' : (bestVar[id] || 'normal');
  const sheet = vr === 'silver' || vr === 'crystal' ? 'normal' : vr;
  const spriteId = isDef ? 'guppy' : id;
  const key = isDef ? 'default' : (id + '|' + vr);
  if (key === sprKey) { if (m3d) m3d.visible = true; return; }
  sprKey = key;
  new THREE.TextureLoader().load('../fish/sprites/' + spriteId + '-' + sheet + '.webp', tex => {
    if (sprKey !== key) return;
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    if (m3d) { fishSpr.remove(m3d); m3d.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
    m3d = makeFish3D(tex, isDef ? undefined : sprTint[vr]); fishSpr.add(m3d); sprFail = false;
  }, undefined, () => { if (sprKey === key) { sprFail = true; sprKey = ''; } });
}

/* bọt khí quanh cá: nhỏ, trong, viền sáng mảnh, chấm phản quang, nhiều kích cỡ, bay lên chậm và thưa */
const BUB_N = 40, fbPos = new Float32Array(BUB_N * 3), fbLife = new Float32Array(BUB_N), fbVel = new Float32Array(BUB_N * 3), fbSz = new Float32Array(BUB_N), fbAl = new Float32Array(BUB_N), fbPh = new Float32Array(BUB_N);
for (let i = 0; i < BUB_N; i++) fbPos[i * 3 + 1] = -99;
const fbGeo = new THREE.BufferGeometry();
fbGeo.setAttribute('position', new THREE.BufferAttribute(fbPos, 3));
fbGeo.setAttribute('aSize', new THREE.BufferAttribute(fbSz, 1));
fbGeo.setAttribute('aAlpha', new THREE.BufferAttribute(fbAl, 1));
const fbMat = new THREE.ShaderMaterial({
  uniforms: {uMap: {value: bubbleTex}, uPr: {value: renderer.getPixelRatio()}},
  vertexShader: `attribute float aSize, aAlpha; varying float vAlpha; uniform float uPr;
    void main() {
      vAlpha = aAlpha;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aSize * uPr * (360.0 / max(1.0, -mv.z));
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `uniform sampler2D uMap; varying float vAlpha;
    void main() {
      vec4 col = texture2D(uMap, gl_PointCoord);
      float a = col.a * vAlpha;
      if (a < 0.01) discard;
      gl_FragColor = vec4(col.rgb, a);
    }`,
  transparent: true, depthWrite: false, blending: THREE.NormalBlending
});
const fishBub = new THREE.Points(fbGeo, fbMat);
fishBub.frustumCulled = false; scene.add(fishBub);
let fbI = 0, fbAcc = 0, fbTime = 0;
function spawnBub(x, y, z, vy) {
  const i = fbI++ % BUB_N;
  fbPos[i * 3] = x + (Math.random() - .5) * .22;
  fbPos[i * 3 + 1] = y + (Math.random() - .5) * .08;
  fbPos[i * 3 + 2] = z + (Math.random() - .5) * .12;
  fbVel[i * 3] = (Math.random() - .5) * .2;
  fbVel[i * 3 + 1] = (vy != null ? Math.max(.55, vy * .75) : .65) + Math.random() * .4;
  fbVel[i * 3 + 2] = 0;
  fbSz[i] = .08 + Math.random() * .09;
  fbPh[i] = Math.random() * Math.PI * 2;
  fbLife[i] = 1;
  fbAl[i] = 0;
}
function bubbleStep(dt, x, y, speed, on) {
  fishBub.visible = !calm();
  if (!fishBub.visible) return;
  fbTime += dt;
  fbMat.uniforms.uPr.value = renderer.getPixelRatio();
  if (on) {
    fbAcc += dt;
    while (fbAcc > .13) {
      fbAcc -= .13;
      spawnBub(x, y + .08, -.78, .65);
      if (Math.random() < .35) spawnBub(x, y - .02, .88, .75);
    }
  }
  for (let i = 0; i < BUB_N; i++) {
    if (fbLife[i] > 0) {
      fbLife[i] -= dt * .62;
      fbPos[i * 3] += (fbVel[i * 3] + Math.sin(fbTime * 4.5 + fbPh[i]) * .18) * dt;
      fbPos[i * 3 + 1] += fbVel[i * 3 + 1] * dt;
      fbPos[i * 3 + 2] += speed * dt;
      const l = Math.max(0, fbLife[i]);
      const fadeIn = Math.min(1, (1 - l) * 6.5);
      fbAl[i] = Math.min(fadeIn, l * 1.15) * .85;
    } else {
      fbPos[i * 3 + 1] = -99;
      fbAl[i] = 0;
    }
  }
  fbGeo.attributes.position.needsUpdate = true;
  fbGeo.attributes.aSize.needsUpdate = true;
  fbGeo.attributes.aAlpha.needsUpdate = true;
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
  const gl = $('goals'); if (gl) gl.style.visibility = html ? 'hidden' : 'visible';
  stage.classList.toggle('menuOn', !!html && (mode === 'ready' || mode === 'over'));       // đang ở menu: ẩn thanh tim/mét/mốc phía sau cho đỡ rối
  const o = $('overlay'); o.hidden = !html; o.innerHTML = html ? '<div>' + html + '</div>' : '';
  o.querySelectorAll('.sets input[type=range]').forEach(i => { i.oninput = () => { setPref(i.dataset.k, i.dataset.k === 'gfx' ? GFX_POS[+i.value] : +i.value); if (i.dataset.k === 'gfx') { if (!+i.value) lsSet('lpSwimGfxAuto', null); LumaGfx.refresh(); applyGfx(); } const em = o.querySelector('em[data-v="' + i.dataset.k + '"]'); if (em) { const v = +i.value; em.textContent = i.dataset.k === 'gfx' ? GFX_NAME[v | 0] : i.dataset.k === 'svol' ? Math.round(v * 100) + '%' : v < .95 ? 'Chậm' : v > 1.05 ? 'Nhạy ×' + String(v).replace('.', ',') : 'Vừa'; } }; });
  o.querySelectorAll('.sets input[type=checkbox]').forEach(i => { i.onchange = () => { setPref(i.dataset.k, i.checked); unlock(); if (i.dataset.k === 'music') musicSet(mode === 'play' || mode === 'paused', mode !== 'play'); }; });
}
const settingsHtml = () => {
  const p = prefs(), row = (k, label) => '<label>' + label + '<input type="checkbox" data-k="' + k + '"' + (p[k] !== false ? ' checked' : '') + '></label>';
  const rng = (k, label, min, max, step, fmtv, val = p[k]) => '<label class="rng"><span>' + label + '<em data-v="' + k + '">' + fmtv(val) + '</em></span><input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';
  return '<div class="sets">' + row('music', 'Nhạc nền') + row('sfx', 'Âm thanh') + rng('svol', 'Âm lượng hiệu ứng', 0, 1, .05, v => Math.round(v * 100) + '%') + row('hap', 'Rung') + rng('gfx', 'Đồ họa', 0, 3, 1, v => GFX_NAME[v | 0], GFX_POS.indexOf(p.gfx | 0)) + rng('swipe', 'Độ nhạy vuốt', .6, 1.6, .1, v => v < .95 ? 'Chậm' : v > 1.05 ? 'Nhạy ×' + String(v).replace('.', ',') : 'Vừa') + '<label>Giảm chuyển động<input type="checkbox" data-k="calm"' + (calm() ? ' checked' : '') + '></label></div>';
};
/* chọn cá từ Hồ Cá (lpFishState): mỗi loài một kỹ năng nhỏ, màu thân theo loài */
const FISH_COL = {guppy: '#ff8a5b', goldfish: '#ff9f1c', neon: '#38bdf8', betta: '#a855f7', angel: '#e2e8f0', koi: '#ef4444', discus: '#14b8a6', arowana: '#f59e0b'};
const K_PICK = 'lpSwimFish';
const bestVar = {}, bestPower = {};   // loài → hệ số kỹ năng cao nhất trong số cá đang có (màu biến dị mạnh hơn)
const owned = () => { const st = lsJ('lpFishState'), set = new Set(); for (const k in bestPower) { delete bestPower[k]; delete bestVar[k]; } for (const f of (st && Array.isArray(st.fish) ? st.fish : [])) if (f && R.PERKS[f.speciesId]) { set.add(f.speciesId); const pw = R.VARIANT_POWER[f.variant] || 1; if (pw >= (bestPower[f.speciesId] || 1)) { bestPower[f.speciesId] = pw; bestVar[f.speciesId] = f.variant || 'normal'; } } return Object.keys(R.PERKS).filter(k => set.has(k)); };
const powerOf = id => (owned(), bestPower[id] || 1);
const pickId = () => { const p = lsJ(K_PICK); const o = owned(); return p && o.includes(p) ? p : o.includes('guppy') ? 'guppy' : 'none'; };   // mặc định = Cá Bảy Màu; đã nuôi thật thì có luôn kỹ năng
function paintFish() { applySprite(); if (typeof MV === 'undefined' || !MV.body) return; const id = pickId(); MV.body.color.set(FISH_COL[id] || '#ffffff').lerp(new THREE.Color('#ffffff'), id === 'none' ? 1 : .3); }
function pickerHtml() {
  const own = owned(), ids = own.includes('guppy') ? own : ['none'].concat(own), cur = pickId(), p = R.PERKS[cur], pw = powerOf(cur), ln = cur === 'none' ? [] : R.perkLines(cur, pw);
  const sheet = v => (v === 'silver' || v === 'crystal' ? 'normal' : (v || 'normal'));
  const face = id => '<img src="../fish/sprites/' + (id === 'none' ? 'guppy' : id) + '-' + sheet(bestVar[id]) + '.webp" alt="" draggable="false">';
  return '<div class="fishPick" role="group" aria-label="Chọn cá">' + ids.map(id => '<button type="button" data-f="' + id + '" class="' + (id === cur ? 'on' : '') + '" aria-pressed="' + (id === cur) + '" aria-label="' + (id === 'none' ? R.PERKS.guppy.name : R.PERKS[id].name) + '" style="--c:' + (FISH_COL[id] || '#cfe3f2') + '">' + face(id) + '</button>').join('') + '</div>' +
    '<p class="perk"><b>' + (cur === 'none' ? R.PERKS.guppy.name : p.name) + '</b>' + (cur === 'none' ? (ids.length === 1 ? ' · nuôi cá ở Reef để mở kỹ năng' : '') : ' · ' + p.text + (pw > 1 ? ' · hiếm' : '') + (ln.length ? ' · ' + ln.join(' · ') : '')) + '</p>';
}
function statsHtml() {
  if (!save.games) return '';
  const fu = Object.entries(save.fishUse || {}).sort((a, b) => b[1] - a[1])[0], nm = fu && R.PERKS[fu[0]] && (R.PERKS[fu[0]].name || fu[0]);
  return '<p class="menuStat">' + fmt(save.games) + ' ván · ' + fmt(save.dist) + ' m · ' + fmt(save.pearls) + ' ngọc · ' + fmt(save.near) + ' lần sát nút' + (nm ? ' · hay dùng: ' + nm : '') + '</p>';
}
function showReady() {
  mode = 'ready'; musicSet(false);
  const row = (arr, f) => arr.map(f).join('<i>·</i>');
  const dist = row(R.REWARD_TIERS, t => '<span>' + fmt(t.score) + ' m <b>+' + t.gold + '</b></span>'), pearl = row(R.PEARL_TIERS, t => '<span>' + t.pearls + ' ngọc <b>+' + t.gold + '</b></span>');
  const cap = R.DAILY_GOLD_CAP, got = Math.min(cap, save.goldToday), pct = Math.round(got / cap * 100);
  overlay('<div class="menuHero"><h2>LUMA SWIM</h2></div>' +
    '<p class="rdyTag">Chọn cá để nhận kỹ năng thưởng</p>' + pickerHtml() +
    '<div class="rdyDay"><div class="rdyDayRow"><span>Vàng hôm nay</span><b>' + got + '<small> / ' + cap + '</small></b></div><div class="rdyBar"><i style="width:' + pct + '%"></i></div>' +
    '<button type="button" class="rdyLink" id="tierTog" aria-expanded="false">Xem mốc thưởng</button>' +
    '<div class="rdyTiers" id="rdyTiers" hidden><div class="rdyTl"><em>Quãng đường</em>' + dist + '</div><div class="rdyTl"><em>Ngọc trai</em>' + pearl + '</div></div></div>' +
    '<button class="btnGold" id="goBtn">BẮT ĐẦU</button>' +
    '<div class="rdyMore"><button type="button" id="dayBtn">' + (R.dailyAvailable(save, todayIso()) ? 'Thử thách ngày' : 'Hôm nay ' + fmt(save.daily.score) + ' m') + '</button><button type="button" id="prBtn">Tập luyện</button><button type="button" id="tutBtn">Hướng dẫn</button></div>' +
    '<p class="rdyStat">' + (save.games ? 'Kỷ lục ' + fmt(save.best) + ' m · ' + fmt(save.games) + ' ván · ' + fmt(save.pearls) + ' ngọc' : 'Kỷ lục ' + fmt(save.best) + ' m') + '</p>');
  $('goBtn').onclick = () => { if (!save.tutor && !save.games) tutStart(); else start(); };
  $('tutBtn').onclick = tutStart;
  $('prBtn').onclick = showPractice;
  $('dayBtn').onclick = () => { if (R.dailyAvailable(save, todayIso())) showDailyIntro(); else toast('Hôm nay bạn đã bơi thử thách rồi: ' + fmt(save.daily.score) + ' m. Mai có đường mới!'); };
  $('tierTog').onclick = () => { const t = $('rdyTiers'), open = t.hidden; t.hidden = !open; $('tierTog').setAttribute('aria-expanded', open); $('tierTog').textContent = open ? 'Ẩn mốc thưởng' : 'Xem mốc thưởng'; };
  document.querySelectorAll('.fishPick button').forEach(b => b.onclick = () => { lsSet(K_PICK, b.dataset.f); paintFish(); showReady(); });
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
  overlay('<h2>Tạm dừng</h2>' + settingsHtml() + '<button class="btnGold" id="goBtn">TIẾP TỤC</button>' + (g && g.daily ? '' : g && g.practice ? '<button class="btnGhost" id="endPr">Kết thúc tập luyện</button>' : '<button class="btnGhost" id="reBtn">Chơi lại từ đầu</button>') + '<a class="btnGhost" href="../index.html">Về Plaza</a>');
  $('goBtn').onclick = () => { overlay(''); mode = 'play'; last = 0; unlock(); musicSet(true); };
  if ($('reBtn')) $('reBtn').onclick = () => LumaConfirm.lose({title: 'Chơi lại từ đầu?', okText: 'CHƠI LẠI'}).then(ok => { if (ok) start(); });
  if ($('endPr')) $('endPr').onclick = () => { g = null; mode = 'ready'; showReady(); };
}
const DEATH_TIP = {
  coral: ['San hô', 'San hô thấp: vuốt lên để NHẢY qua, hoặc đổi làn.'],
  net: ['Lưới', 'Lưới treo cao: vuốt xuống để LẶN qua bên dưới.'],
  rock: ['Đá', 'Đá chắn cả làn: không nhảy được, hãy đổi làn sớm.'],
  jelly: ['Sứa', 'Sứa trôi ngang: nhìn trước làn và đổi làn sớm một nhịp.'],
  wall: ['Tường khúc cua', 'Khúc cua: vuốt đúng hướng mũi tên khi vạch sáng tới gần.']
};
function practiceGame(kind) {
  const g = R.newGame(null, pickId(), powerOf(pickId()));
  g.practice = kind; g.hearts = 99;
  g.turns.length = 0; g.segs = [{s0: 0, x: 0, z: 0, h: 0}]; g.obs.length = 0; g.nextZ = 22; g.decks = []; g.rows = [];
  g.pTurn = kind === 'turn'; g.pDeck = kind === 'deck';
  g.noTurns = kind === 'deck'; g.noDecks = kind === 'turn';
  g.nextTurnS = 50; g.nextDeckS = 40; R.gen(g); return g;
}
function showPractice() {
  mode = 'ready';
  overlay('<h2>Tập luyện</h2><p class="menuSub">Không mất tim, không Vàng, không tính kỷ lục. Tập thoải mái.</p>' +
    '<button class="btnGold" data-p="free">Bơi tự do</button><button class="btnGold" data-p="turn">Tập khúc cua</button><button class="btnGold" data-p="deck">Tập cầu tầng 2</button><button class="btnGhost" id="backBtn">Quay lại</button>');
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => start({practice: b.dataset.p}));
  $('backBtn').onclick = showReady;
}
function showDailyIntro() {
  mode = 'ready';
  overlay('<h2>Thử thách ngày</h2><p class="menuSub">Hôm nay mọi người bơi <b>cùng một đường</b>. Chỉ một lượt, dùng cá mặc định để công bằng. Vàng tính theo mốc quãng đường như ván thường (trong trần ' + R.DAILY_GOLD_CAP + '/ngày). Điểm của bạn hiện ở bảng điểm bạn bè.</p>' +
    '<button class="btnGold" id="goBtn">BƠI LUÔN</button><button class="btnGhost" id="backBtn">Quay lại</button>');
  $('goBtn').onclick = () => start('daily'); $('backBtn').onclick = showReady;
}
function showOver() {
  mode = 'over'; musicSet(true, true);
  const sc = R.score(g), record = sc > save.best, prevBest = save.best;
  R.endGame(save, g, {combo: run.combo, fish: pickId()}); persist(); updateHud();
  const dt = DEATH_TIP[g.lastHit] || ['—', ''], goalsDone = run.goals.filter(o => o.done).length;
  const it = (ic, v, t, ok) => '<div' + (ok ? ' class="ok"' : '') + ' title="' + t + '" aria-label="' + t + ': ' + v + '">' + LpIc(ic) + '<b>' + v + '</b></div>';
  const cap = R.DAILY_GOLD_CAP, got = Math.min(cap, save.goldToday);
  overlay('<p class="endTag' + (record && sc > 0 ? ' rec' : '') + '">' + (record && sc > 0 ? 'Kỷ lục mới' : g.daily ? 'Thử thách ngày' : 'Hết ván') + '</p>' +
    '<div class="endBig">' + fmt(sc) + '<small>m</small></div>' +
    '<p class="endSub">' + (!record && prevBest ? 'Còn thiếu <b>' + fmt(prevBest - sc) + ' m</b> để phá kỷ lục' : record && prevBest ? 'Cũ ' + fmt(prevBest) + ' m' : '&nbsp;') + '</p>' +
    '<div class="endIcons">' + it('pearl', g.pearls, 'Ngọc trai') + it('bolt', '×' + run.combo, 'Ngọc liên tiếp tối đa') + it('near', g.near || 0, 'Né sát nút') + it('goal', goalsDone + '/3', 'Mục tiêu', goalsDone === 3) + '</div>' +
    '<p class="endCause">' + LpIc('skull') + dt[0] + '</p>' + (dt[1] ? '<p class="endTip">' + LpIc('bulb') + '<span>' + dt[1] + '</span></p>' : '<div style="height:8px"></div>') +
    '<div class="endGold">' + LpIc('coin') + '<span>Hôm nay <b>' + got + '</b> / ' + cap + '</span></div>' +
    '<button class="btnGold" id="goBtn">CHƠI LẠI</button><div class="rdyMore"><button type="button" id="homeBtn">' + LpIc('home') + ' Về Plaza</button></div>');
  $('homeBtn').onclick = () => LumaScene.go('../index.html');
  $('goBtn').onclick = () => start();
  if (g.daily) $('goBtn').textContent = 'VỀ MÀN CHỜ', $('goBtn').onclick = showReady;
}
function start(kind) {
  stopTut(); paintFish(); R.rollDay(save, todayIso());
  if (kind === 'daily' && R.dailyStart(save, todayIso())) { g = R.dailyGame(todayIso()); persist(); }
  else if (kind && typeof kind.practice === 'string') g = practiceGame(kind.practice);
  else g = R.newGame(null, pickId(), powerOf(pickId())); mode = 'play'; last = 0; shake = 0; blink = 0; overlay('');
  for (const v of views.values()) v.removeFromParent(); views.clear();
  for (const pr of tProps.values()) pr.g.removeFromParent(); tProps.clear();
  for (const grp of deckProps.values()) grp.removeFromParent(); deckProps.clear();
  lastZone = 'reef'; hs = 0; run.combo = run.rings = run.turns = run.chests = 0; combo = 0; newGoals(); if (g.practice) { run.goals = []; paintGoals(); }
  paintHearts(); updateHud(); musicSet(true); try { bgm.currentTime = 0; } catch (e) {} unlock(); $('hint').classList.remove('off'); setTimeout(() => $('hint').classList.add('off'), 4500);
}
$('pauseBtn').onclick = () => { if (mode === 'play') showPause(); else if (mode === 'paused') { overlay(''); mode = 'play'; last = 0; } };
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') showPause(); });
// đang có gì để mất (kit/confirm.js): ván đang bơi hoặc tạm dừng; màn chờ, hết ván, tập luyện thì không
LumaConfirm.risk(() => !g || g.practice || (mode !== 'play' && mode !== 'paused') ? null : {lines: [g.daily ? 'Thử thách ngày chỉ chơi một lần mỗi ngày: thoát bây giờ là mất lượt hôm nay.' : 'Ván đang chơi sẽ bị bỏ.', 'Vàng đã nhận vẫn giữ.']});
// nút Back của điện thoại: đang bơi → tạm dừng → (hỏi) về màn chờ
LumaBack.add(() => {
  if (mode === 'play') { showPause(); return true; }
  if (mode === 'over') { g = null; showReady(); return true; }
  if (mode !== 'paused' || !g || g.practice) return false;
  LumaConfirm.lose({title: 'Về màn chờ?', okText: 'VỀ MÀN CHỜ'})
    .then(ok => { if (ok) { stopTut(); g = null; showReady(); } });
  return true;
});

// banner vùng & hiệu ứng nháy đỏ viền khi mất tim
const zoneBanner = document.createElement('div'); zoneBanner.id = 'zoneBanner'; stage.appendChild(zoneBanner);
const hitVig = document.createElement('div'); hitVig.id = 'hitVignette'; stage.appendChild(hitVig);
let lastZone = 'reef', zbTimer = 0;
function showZoneBanner(title, sub) {
  zoneBanner.innerHTML = '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '');
  zoneBanner.classList.remove('on'); void zoneBanner.offsetWidth; zoneBanner.classList.add('on');
  clearTimeout(zbTimer); zbTimer = setTimeout(() => zoneBanner.classList.remove('on'), 1900);
}
/* Mục tiêu nhỏ mỗi ván (chỉ để vui, không có Vàng) + số liệu ván cho màn tổng kết */
const run = {combo: 0, rings: 0, turns: 0, chests: 0, goals: []};
const GOAL_POOL = [
  {k: 'pearls', v: [15, 25, 40], t: n => 'Nhặt ' + n + ' ngọc trai', p: () => g ? g.pearls : 0},
  {k: 'near', v: [2, 4, 6], t: n => 'Né sát nút ' + n + ' lần', p: () => g ? g.near || 0 : 0},
  {k: 'combo', v: [5, 8, 12], t: n => 'Ngọc liên tiếp ×' + n, p: () => run.combo},
  {k: 'dist', v: [500, 800, 1200], t: n => 'Bơi ' + fmt(n) + ' m', p: () => g ? Math.floor(g.dist) : 0},
  {k: 'rings', v: [1, 2, 3], t: n => 'Lấy ' + n + ' vòng tăng tốc', p: () => run.rings},
  {k: 'turns', v: [2, 3, 5], t: n => 'Qua ' + n + ' khúc cua', p: () => run.turns}
];
function newGoals() {
  const pool = GOAL_POOL.slice().sort(() => Math.random() - .5).slice(0, 3);
  run.goals = pool.map((d, i) => ({d, n: d.v[Math.min(2, i)] , done: false}));
  run.goals.sort((a, b) => a.d.k === 'dist' ? 1 : b.d.k === 'dist' ? -1 : 0);
  paintGoals();
}
function paintGoals() {
  const el = $('goals'); if (!el) return;
  el.innerHTML = run.goals.map(o => '<span class="' + (o.done ? 'ok' : '') + '">' + (o.done ? '✓ ' : '') + o.d.t(o.n) + (o.done ? '' : ' <i>' + Math.min(o.n, o.d.p()) + '/' + o.n + '</i>') + '</span>').join('');
}
function checkGoals() {
  let ch = false;
  for (const o of run.goals) { const p = o.d.p(); if (!o.done && p >= o.n) { o.done = true; ch = true; Snd('gold'); buzz([12, 30, 12]); toast('Mục tiêu: ' + o.d.t(o.n)); } }
  if (ch || (g && mode === 'play' && ((g.pearls + (g.near || 0) + run.combo + run.rings + run.turns) !== checkGoals.sig || (checkGoals.d | 0) !== (g.dist / 25 | 0)))) { if (g) { checkGoals.sig = g.pearls + (g.near || 0) + run.combo + run.rings + run.turns; checkGoals.d = g.dist / 25 | 0; } paintGoals(); }
}
/* Hướng dẫn nhanh: cảnh thật, chạy chậm, không mất tim; làm đúng mới qua bài */
let tut = null;
const TUT = [
  {title: 'ĐỔI LÀN', text: 'Vuốt TRÁI hoặc PHẢI để tránh đá', need: 2, place: () => put('rock', g.lane), ok: (ev, st) => ev.e === 'passed'},
  {title: 'NHẢY', text: 'San hô thấp: vuốt LÊN để nhảy qua', need: 2, place: () => put('coral', g.lane), ok: (ev, st) => ev.e === 'passed' && st.did.jump},
  {title: 'LẶN', text: 'Lưới treo cao: vuốt XUỐNG để lặn qua', need: 2, place: () => put('net', g.lane), ok: (ev, st) => ev.e === 'passed' && st.did.dive},
  {title: 'KHÚC CUA', text: 'Khi mũi tên hiện, vuốt đúng hướng cua', need: 1, turn: true, ok: ev => ev.e === 'turn'}
];
function put(type, lane) { const o = {z: g.dist + 34, lane, type, row: ++g.rowId, hit: false}; g.obs.push(o); tut.cur = o; tut.did = {}; }
function tutPaint() {
  const bar = $('tutBar'); bar.hidden = !tut; if (!tut) return;
  const d = TUT[tut.i];
  $('tutStep').textContent = 'HƯỚNG DẪN ' + (tut.i + 1) + '/' + TUT.length + (d.need > 1 ? ' · ' + tut.n + '/' + d.need : '');
  $('tutTitle').textContent = d.title; $('tutText').textContent = tut.msg || d.text;
}
function tutSetup() {
  const d = TUT[tut.i]; tut.n = tut.n || 0; tut.msg = '';
  if (d.turn) { g.noTurns = false; g.nextTurnS = g.dist + 60; tut.cur = null; } else d.place();
  tutPaint();
}
function tutStart() {
  stopTut(); g = R.newGame(null, pickId(), powerOf(pickId())); g.tut = true; g.noTurns = true; g.noDecks = true; g.obs.length = 0; g.nextZ = 1e9; g.speedK = .55; g.hearts = 9;
  tut = {i: 0, n: 0, did: {}, cur: null, msg: ''};
  mode = 'play'; last = 0; shake = 0; blink = 0; overlay(''); $('goals').innerHTML = '';
  for (const v of views.values()) v.removeFromParent(); views.clear();
  for (const pr of tProps.values()) pr.g.removeFromParent(); tProps.clear();
  for (const grp of deckProps.values()) grp.removeFromParent(); deckProps.clear();
  lastZone = 'reef'; hs = 0; paintHearts(); updateHud(); musicSet(true); unlock(); $('hint').classList.add('off');
  tutSetup();
}
function stopTut() { tut = null; const b = $('tutBar'); if (b) b.hidden = true; }
function tutEvent(ev) {
  if (!tut || !g) return;
  if (ev.e === 'jump') tut.did.jump = true; else if (ev.e === 'dive') tut.did.dive = true;
  const d = TUT[tut.i];
  if (ev.e === 'hit' && d.turn) return;                      // đâm tường do lỡ cua: đã xử lý ở sự kiện turnfail
  if (ev.e === 'hit' || ev.e === 'turnfail') {
    tut.msg = ev.e === 'turnfail' ? 'Chưa kịp cua — thử lại nhé' : 'Chưa được — thử lại nhé'; g.hearts = 9; paintHearts(); tutPaint();
    if (ev.e === 'turnfail') { g.noTurns = false; g.nextTurnS = g.dist + 60; } else { g.obs = g.obs.filter(o => o !== tut.cur); d.place(); }
    return;
  }
  if (d.ok(ev, tut)) {
    tut.n++; Snd('gold'); buzz([10, 24, 10]);
    if (tut.n >= d.need) { tut.i++; tut.n = 0; if (tut.i >= TUT.length) { tutDone(); return; } toast('Bài ' + tut.i + ' xong!'); }
    else toast('Tốt lắm!');
    g.noTurns = true; tut.msg = ''; tutSetup();
  } else if (ev.e === 'passed') { tut.msg = 'Chưa đúng cách — làm theo hướng dẫn nhé'; d.place(); tutPaint(); }
}
function tutTick() {
  if (!tut || !g) return;
  const d = TUT[tut.i];
  if (tut.cur && !tut.cur.hit && tut.cur.z < g.dist - .5) { const o = tut.cur; tut.cur = null; tutEvent({e: 'passed'}); }
  if (g && g.hearts < 9) { g.hearts = 9; paintHearts(); }
}

function tutDone() {
  save.tutor = 1; persist(); stopTut(); g = null; mode = 'ready'; Snd('level'); buzz([20, 40, 20]);
  toast('Hoàn thành hướng dẫn! Giỏi lắm'); showReady();
}
$('tutSkip').onclick = () => { if (save.tutor !== 1) { save.tutor = 2; persist(); } stopTut(); g = null; mode = 'ready'; showReady(); };
let heartT = 0;                                              // còn 1 tim: tiếng tim đập nhắc nguy hiểm
function nearPop() {
  if (calm()) return;
  const el = document.createElement('div'); el.className = 'nearPop'; el.textContent = 'SÁT NÚT!'; stage.appendChild(el);
  setTimeout(() => el.remove(), 700);
}
function handleEvents() {
  for (const ev of R.drain(g)) {
    if (tut) { tutEvent(ev); if (!g) break; }
    if (ev.e === 'pearl') { const nw = performance.now(); combo = nw - lastPearl < 1500 ? combo + 1 : 1; lastPearl = nw; run.combo = Math.max(run.combo, combo); Snd('pearl', {combo}); buzz(combo >= 3 ? [10, 20, 14] : 8); spawnSpark(g ? g.x : 0, fish.position.y); pearlFx(combo, Math.round(R.PEARL_BONUS * ((g && g.perk && g.perk.pearl) || 1))); }
    else if (ev.e === 'ring') { run.rings++; Snd('ring'); buzz(18); fovKick = 6; spawnSpark(g ? g.x : 0, fish.position.y + .4); showZoneBanner('TĂNG TỐC HOÀNG KIM', '+25 m · Bất tử 2 giây'); }
    else if (ev.e === 'chest') { run.chests++; Snd('chest'); buzz([14, 24, 18]); spawnSpark(g ? g.x : 0, fish.position.y + .3); pearlFx(combo + 2, Math.round(R.PEARL_BONUS * 5 * ((g && g.perk && g.perk.pearl) || 1))); showZoneBanner('KHO BÁU ĐẠI DƯƠNG', '+5 Ngọc Trai'); }
    else if (ev.e === 'hit') {
      Snd('hit'); buzz(ev.type === 'wall' ? [60, 30, 60] : 90); if (g && g.hearts === 1) heartT = .6;
      shake = calm() ? 0 : .42; hitAnim = calm() ? 0 : .55; hitSlow = calm() ? 0 : .14;
      spawnSpark(g ? g.x : 0, fish.position.y + .3);
      hitVig.classList.remove('on'); void hitVig.offsetWidth; hitVig.classList.add('on'); paintHearts();
    }
    else if (ev.e === 'rampUp') { Snd('rampUp'); buzz(8); showZoneBanner('TẦNG 2 · CẦU NGỌC', 'Đường trên cao · nhiều ngọc trai hơn'); }
    else if (ev.e === 'rampDown') { Snd('rampDown'); }
    else if (ev.e === 'item') { Snd(ev.kind === 'star' ? 'chest' : 'ring'); buzz(16); spawnSpark(g ? g.x : 0, fish.position.y + .4); toast(ev.kind === 'shield' ? 'Khiên bong bóng: chặn 1 lần va!' : ev.kind === 'magnet' ? 'Nam châm: hút ngọc trai 6 giây!' : 'Sao biển! +10 ngọc trai'); if (ev.kind === 'star') { combo = 0; } }
    else if (ev.e === 'shieldBreak') { Snd('hit'); buzz([30, 20, 30]); shake = Math.max(shake, .25); spawnSpark(g ? g.x : 0, fish.position.y + .6); toast('Khiên vỡ!'); }
    else if (ev.e === 'shark') { Snd('shark'); buzz(8); }
    else if (ev.e === 'rumble') { Snd('rumble'); buzz([6, 20, 6]); }
    else if (ev.e === 'near') { Snd('near'); buzz(12); nearPop(); }
    else if (ev.e === 'jump') { Snd('jump'); buzz(5); }
    else if (ev.e === 'dive') { Snd('dive'); buzz(5); }
    else if (ev.e === 'lane') Snd('lane');
    else if (ev.e === 'turn') {
      Snd('turn'); buzz(10); run.turns++;
      if (ev.fork) showZoneBanner(ev.zone === 'cave' ? 'HANG SAN HÔ PHÁT SÁNG' : 'DÒNG HẢI LƯU', ev.zone === 'cave' ? 'Hướng bạn chọn · nhiều ngọc trai' : 'Hướng bạn chọn · tăng tốc +18%');
    }
    else if (ev.e === 'over') { Snd('over'); buzz([40, 40, 120]); setTimeout(showOver, 650); }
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
  if (Math.hypot(dx, dy) < 26 / Math.max(.5, Math.min(1.8, +prefs().swipe || 1))) return;      // độ nhạy vuốt chỉnh trong Cài đặt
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
      const patch = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.2, W + 1.2).rotateX(-Math.PI / 2), patchMat); patch.position.set(0, -.02, 0); gr.add(patch);
      const wall = new THREE.Group(); wall.position.set(0, 0, -(W / 2 + .5));
      wall.add(mesh(new THREE.BoxGeometry(W + 3, 3.4, .9), wallMat, 0, 1.7, 0), mesh(new THREE.BoxGeometry(W + 3.3, .28, 1.2), wallTopMat, 0, 3.5, 0));
      for (const sx of [-1, 1]) wall.add(mesh(new THREE.CylinderGeometry(.34, .44, 3.9, 8), wallTopMat, sx * (W / 2 + 1.5), 1.95, 0));
      if (t.fork) {
        const arL = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), arrowMat.clone());
        arL.position.set(-1.35, 1.8, .5); arL.scale.x = -1; arL.material.color.set(0xd2a8ff); wall.add(arL);
        const arR = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), arrowMat.clone());
        arR.position.set(1.35, 1.8, .5); arR.scale.x = 1; arR.material.color.set(0x7cf5ff); wall.add(arR);
        const fa = new THREE.Mesh(new THREE.PlaneGeometry(W * .9, W * .9).rotateX(-Math.PI / 2), arrowMat.clone()); fa.position.set(0, .09, 0); fa.visible = false; gr.add(fa);
        gr.add(wall); world.add(gr); pr = {g: gr, ar: arL, ar2: arR, fa}; tProps.set(idx, pr);
      } else {
        const ar = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), arrowMat.clone()); ar.position.set(0, 1.75, .5); ar.scale.x = t.dir; wall.add(ar);
        const fa = new THREE.Mesh(new THREE.PlaneGeometry(W * .9, W * .9).rotateX(-Math.PI / 2), arrowMat.clone()); fa.position.set(0, .09, 0); fa.scale.x = t.dir; gr.add(fa);   // mũi tên lớn trên sàn góc
        gr.add(wall); world.add(gr); pr = {g: gr, ar, fa}; tProps.set(idx, pr);
      }
    }
    pr.g.visible = true; const pu = t.done ? .3 : .7 + Math.sin(tt * 8) * .3; pr.ar.material.opacity = pu; if (pr.ar2) pr.ar2.material.opacity = pu; pr.fa.material.opacity = pu;
  });
}
const cue = document.createElement('div'); cue.id = 'turnCue'; stage.appendChild(cue);
function turnCue(dist) {
  const t = g && mode === 'play' ? R.turnAhead(g, 60) : null;
  const on = !!t && t.s - dist < 58, hot = on && dist >= t.s - R.turnWindow(g), key = on ? ((t.fork ? 'F' : t.dir) + ':' + (hot ? 1 : 0)) : '';
  if (cue.dataset.k === key) return; cue.dataset.k = key;
  cue.className = on ? (hot ? 'on hot' : 'on') : '';
  if (on) cue.innerHTML = t.fork ? '<b>‹‹</b><span>HANG NGỌC · HẢI LƯU</span><b>››</b>' : (t.dir < 0 ? '<b>‹‹</b><span>VUỐT TRÁI</span>' : '<span>VUỐT PHẢI</span><b>››</b>');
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
  if (g && mode === 'play' && !((window.LumaGuide && LumaGuide.running()) || (window.LumaConfirm && LumaConfirm.isOpen()))) { // hướng dẫn gợi ý đang hiện: ván đứng yên
    // chia nhỏ để va chạm không xuyên qua khi máy giật; chậm nhẹ lúc vừa va chạm (hit-stop)
    const effDt = hitSlow > 0 ? dt * .35 : dt;
    hitSlow = Math.max(0, hitSlow - dt);
    let left = effDt; while (left > 0) { const s = Math.min(left, 1 / 60); R.step(g, s); left -= s; }
    const c = g.tut || g.practice ? {granted: 0} : R.claim(save, g, todayIso());
    if (c.granted > 0) { addGold(c.granted); if (window.LumaGold) LumaGold.gain(c.granted, { from: { x: innerWidth / 2, y: innerHeight * .4 } }); persist(); toast(c.fromPearl > 0 ? 'Thưởng ngọc trai +' + c.granted + ' Vàng!' : '+' + c.granted + ' Vàng'); beep(1040, .1, 'sine', .08); beep(1560, .16, 'sine', .07, .08); }
    handleEvents(); tutTick(); if (g) updateHud();
  }
  // thế giới trôi về phía cá
  floor.material.map.offset.y = (dist / 6) % 1;
  const gg = g || G0, pp = R.pathPos(gg, dist, 0), tgtH = pp.h;
  hs += (tgtH - hs) * (1 - Math.exp(-dt * (mode === 'play' ? 6 : 20)));         // camera xoay mượt qua góc cua
  world.rotation.y = hs; world.position.set(-pp.x, 0, -pp.z).applyAxisAngle(AY, hs);
  const baseK = Math.floor((dist - ROAD_L) / ROAD_L);
  for (const m of roadTiles) {
    const k = baseK + (((m.userData.i - baseK) % ROAD_N) + ROAD_N) % ROAD_N, sMid = k * ROAD_L + ROAD_L / 2;
    const q = R.pathPos(gg, sMid, 0);
    const i = m.userData.i, showStrip = !gg.turns.some(t => t.s === (k + 1) * ROAD_L || t.s === k * ROAD_L);
    _p.set(q.x, 0, q.z); _q.setFromAxisAngle(AY, -q.h); _m.compose(_p, _q, _one); roadInst.ground.setMatrixAt(i, _m); if (roadInst.peb) roadInst.peb.setMatrixAt(i, _m);
    _p.y = .07; _m.compose(_p, _q, _one); roadInst.rib.setMatrixAt(i, _m);
    _p.y = 0; const sc = showStrip ? 1 : 0; _s.set(sc, sc, sc); _m.compose(_p, _q, _s); roadInst.strip[i % 2].setMatrixAt(i >> 1, _m);
  }
  if (roadInst) { roadInst.ground.instanceMatrix.needsUpdate = true; if (roadInst.peb) roadInst.peb.instanceMatrix.needsUpdate = true; roadInst.rib.instanceMatrix.needsUpdate = true; for (const s of roadInst.strip) s.instanceMatrix.needsUpdate = true; }
  syncDecks(gg, dist);
  const nearTurn = s => { for (const t of gg.turns) if (Math.abs(s - t.s) < R.TURN_ZONE) return true; return false; };
  const nearDeck = s => (gg.decks || []).some(d => s >= d.s0 - 12 && s <= d.sDropEnd + 12);
  for (const d of decor) { const s = dist - 8 + ((((d.userData.i * DECOR_STEP - dist) % DECOR_L) + DECOR_L) % DECOR_L); d.visible = !nearTurn(s); if (d.visible) { const q = R.pathPos(gg, s, d.userData.side * d.userData.off); d.position.set(q.x, 0, q.z); d.rotation.y = -q.h; } }
  for (const a of arches) { const s = dist - 12 + ((((a.userData.i * ARCH_STEP - dist) % ARCH_L) + ARCH_L) % ARCH_L); a.visible = !nearTurn(s) && !nearDeck(s); if (a.visible) { const q = R.pathPos(gg, s, 0); a.position.set(q.x, 0, q.z); a.rotation.y = -q.h; } }
  for (const zR of zoneRings) {
    const s = dist - 6 + ((((zR.userData.i * 12 - dist) % 72) + 72) % 72), zn = R.zoneAt(s, g), onD = nearDeck(s);
    zR.visible = (zn === 'cave' || zn === 'current') && !nearTurn(s);
    if (zR.visible) {
      const q = R.pathPos(gg, s, 0); zR.position.set(q.x, onD ? 1.6 : 0, q.z); zR.rotation.y = -q.h; zR.scale.setScalar(onD ? 1.45 : 1);
      zR.userData.ca.visible = zn === 'cave'; zR.userData.cr.visible = zn === 'current';
      if (zn === 'current') zR.userData.cr.rotation.z = tt * 2.2 + zR.userData.i;
    }
  }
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
    const seen = new Set(); pearlBegin(); sn = 0;
    for (const o of g.obs) {
      const dz = o.z - dist; if (dz > 52 || dz < -7) continue;
      if (o.type === 'pearl') { if (!o.hit) { const qp = R.pathPos(gg, o.z, R.laneX(o.lane)), opy = o.tier ? R.elevAt(o.z, 1, gg) : 0; pearlAdd(qp.x, opy + 1 + Math.sin(tt * 3 + o.z) * .08, qp.z, dz, tt, o.z); } continue; }
      let v = views.get(o); if (!v) { v = build(o); views.set(o, v); }
      seen.add(o); v.visible = !o.hit || o.type !== 'pearl';
      const q = R.pathPos(gg, o.z, R.obsX(o)), oy = o.tier ? R.elevAt(o.z, 1, gg) : 0;
      if (o.dyn) {                                         // báo trước: vệt đỏ trên sàn làn sẽ bị lao vào / làn đá đang lăn tới
        let w = v.userData.warn;
        if (!w) { w = new THREE.Mesh(new THREE.PlaneGeometry(LW * .85, 7).rotateX(-Math.PI / 2), warnMat.clone()); w.position.y = .06; v.add(w); v.userData.warn = w; }
        w.position.x = o.dyn === 'shark' ? R.laneX(o.to) - R.obsX(o) : 0; w.position.z = o.dyn === 'shark' ? 0 : 3.5;
        w.visible = !o.hit && dz > 0 && (o.dyn === 'roll' || !(o.mt >= R.SHARK_T)); w.material.opacity = .22 + (Math.sin(tt * (o.go ? 18 : 7)) * .5 + .5) * .35;
        if (o.dyn === 'roll' && o.go && v.children[0]) v.children[0].rotation.x = -tt * 7;
        if (o.dyn === 'shark') v.rotation.z = 0;
      }
      const isItem = o.type === 'pearl' || o.type === 'ring' || o.type === 'chest';
      v.visible = !o.hit || !isItem;
      if (!o.hit && !o.tier) shadowAdd(q.x, q.z, q.h, o, dz);
      v.position.set(q.x, oy + (o.type === 'pearl' ? Math.sin(tt * 3 + o.z) * .08 : o.type === 'chest' ? Math.sin(tt * 2.2 + o.z) * .06 : 0), q.z);
      v.rotation.y = o.type === 'pearl' ? tt * 2 : o.type === 'ring' ? -q.h : o.type === 'chest' ? Math.sin(tt * 1.4 + o.z) * .25 : -q.h;
      if (o.type === 'jelly') v.position.y = oy + Math.sin(tt * 2 + o.z) * .15;
      if (o.type === 'pearl' && v.visible) { const pf = v.userData.pf; pf.ring.visible = dz < 16; pf.star.visible = dz < 30; pf.ring.rotation.y = tt * 1.4 + o.z; pf.star.material.rotation = tt * 1.4 + o.z; pf.star.scale.setScalar(.34 + (Math.sin(tt * 5 + o.z * 2) * .5 + .5) * .12); }
      if (v.userData.item && v.visible) { v.rotation.y = tt * 2.2; v.position.y = Math.sin(tt * 3 + o.z) * .12; }
      if (o.type === 'ring' && v.visible) { v.userData.rf.inner.rotation.z = tt * 3.5; v.userData.rf.outer.rotation.z = -tt * .8; }
      if (o.type === 'chest' && v.visible) { v.userData.cf.top.rotation.x = -.62 + Math.sin(tt * 2.5) * .12; }
    }
    pearlEnd(); iShadow.count = sn; iShadow.instanceMatrix.needsUpdate = true;
    for (const [o, v] of views) if (!seen.has(o)) { v.removeFromParent(); views.delete(o); }
  } else { if (pn) { pn = 0; pearlEnd(); } if (sn) { sn = 0; iShadow.count = 0; } }
  // cá (theo độ cao Tầng 1 hoặc cầu Tầng 2 sau khi lên dốc riêng 1 làn; hết ván ẩn hẳn để không nháy)
  const air = g ? R.air(g) : 0, deep = g ? R.deep(g) : 0, x = g ? g.x : 0, baseY = g ? g.elev : 0, pitch = g ? g.pitch : 0;
  fish.position.set(x, baseY + .95 + air - deep * .68 + Math.sin(tt * 4) * .03, 0);
  fish.rotation.z = g ? -(R.laneX(g.lane) - g.x) * .18 : 0;
  fish.rotation.x = (g ? (g.jumpT > 0 ? -.25 : g.diveT > 0 ? .3 : 0) : 0) - pitch * .8;
  if (bgmOn && g && mode === 'play') bgm.playbackRate = 1 + Math.max(0, (R.speedAt(dist) - 14)) / 12 * .14;
  tail.rotation.y = Math.sin(tt * (g && mode === 'play' ? 16 : 6)) * .38;
  const isOver = mode === 'over' || (g && g.over);
  fish.visible = !isOver && (sprFail || !!(m3d && m3d.visible));   // đang chờ tải thì ẩn, không lộ cá tạm
  blob.visible = !isOver;
  blob.position.set(x, baseY + .05, 0); blob.scale.setScalar(Math.max(.5, 1 - air * .35)); blob.material.opacity = Math.max(.35, 1 - air * .4);
  if (hitAnim > 0) hitAnim = Math.max(0, hitAnim - dt);
  const hu = hitAnim / .55;
  invulAura.material.opacity = !isOver && g && g.invul > 0 ? (.16 + .12 * Math.sin(tt * 10)) : 0;
  if (m3d && m3d.visible && !isOver) {
    const vis = fish.visible; fish.visible = false; fishSpr.visible = vis; const play = g && mode === 'play', lat = g ? R.laneX(g.lane) - g.x : 0, gp = 1 + Math.sin(Math.min(1, gulp / .2) * Math.PI) * .2;
    const recZ = hu > 0 ? Math.sin(hu * Math.PI) * .55 : 0;
    const wobZ = hu > 0 ? Math.sin(hu * 24) * .35 * hu : 0;
    fishU.uT.value = tt; fishU.uSpd.value = play ? 13 : 6; fishU.uAmp.value = play ? .30 : .18; 
    fishSpr.position.set(x, fish.position.y + .5, recZ); fishSpr.rotation.set((g ? (g.jumpT > 0 ? .32 : g.diveT > 0 ? -.4 : 0) : 0) + pitch * .8, -lat * .2, -lat * .16 + wobZ); fishSpr.scale.setScalar(gp);
  } else fishSpr.visible = false;
  bubbleStep(dt, x, fish.position.y + .5, g && mode === 'play' ? R.speedAt(dist) : 2, !isOver && !!(m3d && m3d.visible));
  // camera sau lưng cá (bám mượt theo tầng 1/2, nghiêng nhẹ theo làn + mở rộng FOV khi bơi nhanh/hải lưu)
  shake = Math.max(0, shake - dt * 1.6);
  const sh = shake > 0 ? (Math.random() - .5) * shake * .35 : 0;
  const camY = baseY + 3.5 + air * .25;
  camera.position.set(x * .55 + sh, camY + sh, 6.6);
  camera.lookAt(x * .3, camY - 2.5, -9);
  camera.rotation.z += (g ? -(R.laneX(g.lane) - g.x) * .022 : 0) - (tgtH - hs) * .1;
  const curZone = R.zoneAt(dist, g), spd = g && mode === 'play' ? R.speedAt(dist) : 14;
  if (mode === 'play' && curZone !== lastZone) {
    lastZone = curZone;
    if (curZone === 'cave') showZoneBanner('HANG SAN HÔ PHÁT SÁNG', 'Tầm nhìn huyền ảo · tập trung né chướng ngại');
    else if (curZone === 'current') showZoneBanner('DÒNG HẢI LƯU', 'Tăng tốc +18%');
  }
  fovKick = Math.max(0, fovKick - dt * 14); gulp = Math.max(0, gulp - dt);
  const tFov = 63 + Math.min(8, Math.max(0, spd - 14) * .67) + air * .8 + fovKick + (curZone === 'current' ? 4 : 0);
  if (Math.abs(camera.fov - tFov) > .05) { camera.fov += (tFov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  // 3 tầng độ sâu (Biome) + sắc thái vùng (hang san hô phát sáng tím xanh, hải lưu xanh ngọc)
  if (dist < 600) {
    const t = dist / 600; fogCol.copy(FOG_NEAR).lerp(FOG_MID, t); sun.color.copy(SUN_NEAR).lerp(SUN_MID, t);
    causticMat.opacity = .45 - t * .15;
  } else {
    const t = Math.min(1, (dist - 600) / 800); fogCol.copy(FOG_MID).lerp(FOG_DEEP, t); sun.color.copy(SUN_MID).lerp(SUN_DEEP, t);
    causticMat.opacity = Math.max(.12, .30 - t * .18);
  }
  if (curZone === 'cave') fogCol.lerp(tmpC.set(0x140b38), .42);
  else if (curZone === 'current') fogCol.lerp(tmpC.set(0x0c789c), .28);
  scene.background.copy(fogCol); scene.fog.color.copy(fogCol);
  // bong bóng
  if (!calm()) { bubbles.visible = true; for (let i = 0; i < BUB; i++) { bubPos[i * 3 + 1] += bubSpd[i] * dt; bubPos[i * 3 + 2] += (g && mode === 'play' ? R.speedAt(dist) : 2) * dt; if (bubPos[i * 3 + 1] > 7 || bubPos[i * 3 + 2] > 7) { bubPos[i * 3 + 1] = 0; bubPos[i * 3 + 2] = -52; bubPos[i * 3] = (Math.random() - .5) * 14; } } bubGeo.attributes.position.needsUpdate = true; } else bubbles.visible = false;
  // cá đuối manta phát sáng lướt ngang nền trời nước
  manta.visible = !calm();
  if (manta.visible) {
    const mx = ((tt * 2.1) % 34) - 17;
    manta.position.set(mx, 9.2 + Math.sin(tt * .7) * 1.1, -30 + Math.cos(tt * .35) * 4);
    manta.rotation.y = Math.PI / 2;
    const flap = Math.sin(tt * 1.8) * .22;
    mantaWings[0].rotation.z = flap; mantaWings[1].rotation.z = -flap;
  }
  // vệt nước tốc độ khi đang tăng tốc hoàng kim / dòng hải lưu
  const fastMode = g && mode === 'play' && !calm() && (g.boostT > 0 || curZone === 'current');
  streams.visible = !!fastMode;
  if (fastMode) {
    for (let i = 0; i < STR_N; i++) {
      strPos[i * 6 + 2] += dt * 42; strPos[i * 6 + 5] += dt * 42;
      if (strPos[i * 6 + 2] > 6) { const sz = -34 - Math.random() * 10; strPos[i * 6 + 2] = sz; strPos[i * 6 + 5] = sz + 3.2; }
    }
    strGeo.attributes.position.needsUpdate = true;
  }
  trailStep(dt, x, fish.position.y, g && mode === 'play' ? R.speedAt(dist) : 0, tt);
  shieldMesh.visible = !!(g && g.shield && mode !== 'ready'); if (shieldMesh.visible) { shieldMesh.rotation.y = tt; shieldMesh.scale.setScalar(1 + Math.sin(tt * 5) * .03); }
  { const b = $('buffs'), txt = g && mode === 'play' && g.magnetT > 0 ? 'NAM CHÂM ' + Math.ceil(g.magnetT) + 's' : g && mode === 'play' && g.practice ? 'TẬP LUYỆN' : g && mode === 'play' && g.daily ? 'THỬ THÁCH NGÀY' : ''; if (b.textContent !== txt) b.textContent = txt; }
  const r0 = performance.now(); renderer.render(scene, camera); renderMs = renderMs * .9 + (performance.now() - r0) * .1;
  if (g && mode === 'play') checkGoals();
  if (g && mode === 'play') {                                  // hiệu ứng theo tốc độ + tim đập khi còn 1 tim
    const sp = R.speedAt(dist) * (R.zoneAt(dist, g) === 'current' ? 1.18 : 1);
    speedFx.style.opacity = calm() ? 0 : Math.max(0, Math.min(.9, (sp - 19) / 7)).toFixed(2);
    if (g.hearts === 1 && !calm() && !g.over) { heartT -= dt; if (heartT <= 0) { Snd('heart'); buzz(14); heartT = 1.05; } }
  } else speedFx.style.opacity = 0;
  // đo khung hình, tự co độ nét
  if (dt > 0) { fpsAcc += dt; fpsN++; frameRing[frameI++ % 300] = dt * 1000; }
  if (now - fpsT > 1000) {
    const avg = fpsN ? fpsAcc / fpsN * 1000 : 0; fpsT = now;
    if (mode === 'play') { if (avg > 22 && scale > .6) { if (++slow >= 2) { scale = Math.max(.6, scale - .12); resize(); slow = 0; if (scale <= .72 && gfx === 'hd' && !((+prefs().gfx) | 0)) { lsSet('lpSwimGfxAuto', 'sd'); applyGfx(); } } } else slow = 0; if (avg < 13 && scale < MAXK) { if (++fast >= 5) { scale = Math.min(1, scale + .1); resize(); fast = 0; } } else fast = 0; }
    if (Q.has('fps')) $('fps').textContent = (fpsN).toFixed(0) + ' fps ' + avg.toFixed(1) + ' ms\n' + renderer.info.render.calls + ' lệnh vẽ ' + (renderer.info.render.triangles / 1000).toFixed(1) + 'k tg  nét ' + scale.toFixed(2);
    fpsAcc = 0; fpsN = 0;
  }
}
if (Q.has('fps')) window.__swim = {get g() { return g; }, R, fishU, scene, camera, get spr() { return [sprKey, !!m3d, m3d && m3d.visible, pickId()]; }};      // chỉ để kiểm thử (?fps)
applyCosmetics(); paintHearts(); updateHud(); paintFish(); showReady();
requestAnimationFrame(frame);
/* đo hiệu năng thật: LUMA_SWIM.perf() sau vài giây chơi → fps, khung chậm nhất, thời gian vẽ, độ nét */
window.LUMA_SWIM = {perf() {
  const n = Math.min(300, frameI), a = Array.from(frameRing.slice(0, n)).filter(x => x > 0).sort((x, y) => x - y);
  if (!a.length) return null; const avg = a.reduce((s, x) => s + x, 0) / a.length;
  return {frames: a.length, fps: +(1000 / avg).toFixed(1), avgMs: +avg.toFixed(2), p95Ms: +a[Math.floor(a.length * .95)].toFixed(1), worstMs: +a[a.length - 1].toFixed(1), renderMs: +renderMs.toFixed(2), scale: +scale.toFixed(2), calls: renderer.info.render.calls, tris: renderer.info.render.triangles, jank: a.filter(x => x > 33).length};
}, game: () => g, mode: () => mode, gfx: () => gfx, over: () => showOver()};
window.SWIM = {bgm, get g() { return g; }, get mode() { return mode; }, start, R, info: () => renderer.info.render};
