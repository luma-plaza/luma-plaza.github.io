/* LUMA SWIM — cảnh 3D: máy vẽ, ánh sáng, nước, bọt khí, cổng vòm, cá nền. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { N, nuoc, them, vom, vomU, nuocStep } from 'swim/nuoc';
import { S, $, R, calm } from 'swim/chung';
import { Dan, MH, VL, khiCo } from 'swim/mo-hinh';

/* ---------- cảnh 3D ---------- */
const stage = $('stage'), cv = $('cv');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); }
catch (e) { document.body.insertAdjacentHTML('beforeend', '<p style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:30px">Máy này chưa hỗ trợ 3D (WebGL).<br><a href="../index.html" style="color:#ffe69a">Về Plaza</a></p>'); throw e; }
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const FOG_NEAR = new THREE.Color(0x1e8fc0), FOG_MID = new THREE.Color(0x0b3a78), FOG_DEEP = new THREE.Color(0x031428), fogCol = new THREE.Color();
const SUN_NEAR = new THREE.Color(0xfff3d0), SUN_MID = new THREE.Color(0x9bd2ff), SUN_DEEP = new THREE.Color(0x4a78c8);
scene.background = new THREE.Color(0x1e8fc0); scene.fog = new THREE.Fog(0x1e8fc0, 9, 49); scene.add(vom);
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

// sàn cát tạm (khi đường nướng sáng chưa nạp) và cát hai bên; chia ô dọc để cong theo mặt biển
const FLOOR_W = LW * 3, FLOOR_L = 96;
const floor = mesh(new THREE.PlaneGeometry(16, FLOOR_L, 1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: 0xc9b584}), 0, -.02, -FLOOR_L / 2 + 8); scene.add(floor);
const catMat = nuoc(new THREE.MeshBasicMaterial({color: 0x9f9068}), {cau: 1, vien: 0});
const world = new THREE.Group(); scene.add(world);     // toàn bộ đường/trang trí/chướng ngại đứng yên trong 'world'; khung hình xoay/dời ngược lại theo cá nên khúc cua chỉ là phép xoay
const G0 = {segs: [{s0: 0, x: 0, z: 0, h: 0}], turns: []}, AY = new THREE.Vector3(0, 1, 0);
S.hs = 0;
for (const sx of [-1, 1]) scene.add(mesh(new THREE.PlaneGeometry(50, FLOOR_L, 1, 24).rotateX(-Math.PI / 2), catMat, sx * 32, .12, -FLOOR_L / 2 + 8));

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

/* ---------- tia nắng xuyên nước ---------- */
const rayTex = (() => {                                       // mép mềm hai bên, tắt dần xuống dưới
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), im = x.createImageData(64, 128);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const u = (i - 31.5) / 32, v = j / 127, a = Math.exp(-u * u * 5.5) * (1 - u * u) * Math.pow(1 - v, 1.3) * Math.min(1, v * 8), o = (j * 64 + i) * 4; im.data[o] = 255 * a; im.data[o + 1] = 246 * a; im.data[o + 2] = 214 * a; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const rayMat = new THREE.MeshBasicMaterial({map: rayTex, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
const sunbeams = [];
for (let i = 0; i < 6; i++) {
  const ray = mesh(new THREE.PlaneGeometry(2.6 + (i % 3) * 1.3, 20), rayMat, (i % 2 ? 1 : -1) * (2.4 + (i % 3) * 2.1), 8.5, -10 - i * 7);
  ray.rotation.z = -.3 - (i % 3) * .05; ray.userData = {i, baseX: ray.position.x, baseRot: ray.rotation.z}; sunbeams.push(ray); scene.add(ray);
}
// đàn cá nhỏ bơi ngang phía xa: cả bốn đàn là một lệnh vẽ, từng con có nhịp riêng
const DAN_N = 52, danMat = them(nuoc(new THREE.MeshBasicMaterial({vertexColors: true}), {cau: .6, vien: .5}), 'dan', sh => { sh.uniforms.uNT = N.uNT; sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.x += sin(uNT * 11. + instanceMatrix[3].x * 3. - position.z * 9.) * .05 * (position.z + .3);'); });
const dan = new Dan(scene, 'ca_con', danMat, DAN_N), danM = new THREE.Matrix4(), danQ = new THREE.Quaternion(), danP = new THREE.Vector3(), danS = new THREE.Vector3(), danE = new THREE.Euler();
for (let i = 0; i < DAN_N; i++) dan.im.setColorAt(i, new THREE.Color([0xffc65a, 0x6fe4ff, 0xff8a9c, 0xfff0a8][i % 4]).lerp(new THREE.Color(0xffffff), (i * 37 % 10) / 40));
function danStep(tt) {
  dan.xoa(); for (let i = 0; i < DAN_N; i++) {
    const s = i % 4, h = s % 2 ? -1 : 1, j = i >> 2, v = 1.5 + s * .5, a = ((tt * v * h + s * 11) % 44 + 44) % 44 - 22, r = j * 2.4;
    danP.set(a + Math.cos(r) * (.5 + j * .13), 2.6 + s * 1.15 + Math.sin(r) * .7 + Math.sin(tt * 1.3 + j * .7) * .16, -13 - s * 11 + Math.sin(r * 1.7) * 1.2);
    danE.set(Math.sin(tt + j) * .1, -h * Math.PI / 2 + Math.sin(tt * .7 + j) * .15, 0); danQ.setFromEuler(danE); danS.setScalar(1 + (j % 4) * .14); danM.compose(danP, danQ, danS); dan.dat(danM);
  } dan.xong();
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
// cá đuối lướt trên cao, cánh vỗ bằng mã vẽ
const manta = new THREE.Mesh(MH.duoi_o, them(nuoc(new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}), {cau: .8, vien: .5}), 'manta', sh => { sh.uniforms.uNT = N.uNT; sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.y += sin(uNT * 1.9 - abs(position.x) * .9) * position.x * position.x * .13; transformed.x += sin(uNT * 1.9 - position.z * 1.2) * .12 * max(0., position.z - 1.);'); }));
khiCo(() => { manta.geometry = MH.duoi_o; }); scene.add(manta);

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

/* cá voi lướt ngang trên đầu ở quãng R.WHALE_S (đường ở đó luôn thẳng): bơi nhanh hơn mình, từ sau lưng vượt lên rồi tan vào xa; bóng nó phủ xuống đường */
const voi = new THREE.Mesh(MH.ca_voi, VL.voi); khiCo(() => { voi.geometry = MH.ca_voi; }); voi.visible = false; voi.frustumCulled = false; world.add(voi);
const voiBong = new THREE.Mesh(new THREE.PlaneGeometry(11, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(0,18,36,.8)'); g.addColorStop(.6, 'rgba(0,18,36,.55)'); g.addColorStop(1, 'rgba(0,18,36,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -3})); voiBong.renderOrder = 1; voiBong.visible = false; world.add(voiBong);
const _vp = {};
function voiStep(gg, dist, tt) {                             // trả 0..1: đang bị bóng che bao nhiêu
  const k = gg.duongCu || gg.dua || gg.practice || gg === G0 ? -1 : (dist - R.WHALE_S) / (R.WHALE_L - 26), co = k > 0 && k < 1; voi.visible = voiBong.visible = co; if (!co) return 0;
  const xa = -22 + 88 * (k * .55 + k * k * .45), q = R.pathPos(gg, R.WHALE_S + 1, 0, _vp), d = dist - R.WHALE_S - 1 + xa, ngang = Math.sin(k * 2.6 - .5) * 2.2, x = q.x + Math.sin(q.h) * d + Math.cos(q.h) * ngang, z = q.z - Math.cos(q.h) * d + Math.sin(q.h) * ngang;
  voi.position.set(x, 9.4 + Math.sin(tt * .8) * .35, z); voi.rotation.set(-.05 + Math.sin(tt * .8) * .04, -q.h - .06, Math.sin(tt * .55) * .1, 'YXZ'); voiBong.position.set(x, .085, z); voiBong.rotation.y = -q.h;
  return Math.max(0, 1 - Math.abs(xa - 1) / 13);
}

export { voi, voiBong, voiStep, N, vomU, nuocStep, VL, M, geoC, world, mesh, LW, camera, AY, FLOOR_W, bo, floor, catMat, matRieng, dotTex, scene, bubbleTex, renderer, stage, spawnSpark, G0,
  danStep, dan, sunbeams, rayMat, SPK_N, spkPos, spkVel, spkGeo, spk, fogCol, FOG_NEAR, FOG_MID, sun, SUN_NEAR, SUN_MID, FOG_DEEP, SUN_DEEP, bubbles, BUB, bubPos, bubSpd,
  bubGeo, manta, streams, STR_N, strPos, strGeo };
