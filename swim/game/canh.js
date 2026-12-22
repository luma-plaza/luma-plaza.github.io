/* LUMA SWIM — cảnh 3D: máy vẽ, ánh sáng, nước, bọt khí, cổng vòm, cá nền. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { S, $, R, calm } from 'swim/chung';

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
/* Hình học dùng chung: dựng một lần rồi dùng lại mãi, để bơi xa không đầy bộ nhớ. Vật liệu nhân bản riêng (nhấp nháy từng cái) thì ghi userData.rieng để bo() giải phóng. */
const khoGeo = {}, geoC = (k, f) => khoGeo[k] || (khoGeo[k] = f());
const matRieng = m => { const c = m.clone(); c.userData.rieng = true; return c; };
function bo(o) { o.removeFromParent(); o.traverse(x => { if (x.material && x.material.userData.rieng) x.material.dispose(); }); }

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
S.hs = 0;
for (const sx of [-1, 1]) scene.add(mesh(new THREE.PlaneGeometry(40, FLOOR_L).rotateX(-Math.PI / 2), M(0x9b8a62, {roughness: 1}), sx * (FLOOR_W / 2 + 20), -.25, -FLOOR_L / 2 + 8));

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
S.spkLife = 0;
function spawnSpark(x, y) {
  if (calm()) return;
  S.spkLife = .48;
  for (let i = 0; i < SPK_N; i++) {
    const a = (i / SPK_N) * Math.PI * 2 + Math.random() * .3, sp = 1.6 + Math.random() * 2.2;
    spkPos[i * 3] = x; spkPos[i * 3 + 1] = y; spkPos[i * 3 + 2] = 0;
    spkVel[i * 3] = Math.cos(a) * sp; spkVel[i * 3 + 1] = Math.sin(a) * sp + .6; spkVel[i * 3 + 2] = (Math.random() - .5) * 1.8;
  }
  spkGeo.attributes.position.needsUpdate = true;
}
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

export { M, geoC, world, mesh, LW, camera, AY, FLOOR_W, bo, floor, matRieng, dotTex, scene, bubbleTex, renderer, stage, spawnSpark, G0, arches,
  ARCH_STEP, ARCH_L, ambSchools, causticTex, sunbeams, SPK_N, spkPos, spkVel, spkGeo, spk, fogCol, FOG_NEAR, FOG_MID, sun, SUN_NEAR, SUN_MID,
  causticMat, FOG_DEEP, SUN_DEEP, bubbles, BUB, bubPos, bubSpd, bubGeo, manta, mantaWings, streams, STR_N, strPos, strGeo };
