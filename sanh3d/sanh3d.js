/* LUMA PLAZA — sảnh 3D, BẢN THỬ S0 (khối trắng/đơn sắc, chưa nướng ánh sáng).
 * Mục đích: thử cảm giác vuốt xoay, bay vào từng khu, ngửa lên vào Poker, và đo khung hình.
 * Thiết kế: docs/SANH-3D.md. Chưa thay sảnh thật; trang này chạy riêng ở /sanh3d/. */
import * as THREE from 'three';

const $ = id => document.getElementById(id);
const wrap = $('wrap'), cv = $('cv'), fade = $('fade'), toastEl = $('toast');
const Q = new URLSearchParams(location.search);
const STAY = Q.has('stay');                       // ?stay: không chuyển trang, bay xong thì lùi ra (để thử)
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches && !Q.has('motion');

/* ---------- khu trong phòng ---------- */
const STATIONS = [
  {id: 'poker',  name: 'LUMA POKER',        tag: 'Texas Hold’em · Sit & Go', live: true,  url: '../poker/index.html',  fx: 'up',    fade: '#fff2c4'},
  {id: 'reef',   name: 'LUMA REEF',         tag: 'Hồ cá VIP · săn biến dị',  live: true,  url: '../fish/index.html',   fx: 'glass', fade: '#2a9fd0'},
  {id: 'blocks', name: 'LUMA BLOCKS',       tag: 'Xếp hình kiếm Vàng',       live: true,  url: '../blocks/index.html', fx: 'screen',fade: '#6b2fc0'},
  {id: 'runner', name: 'CÁ CHẠY (tên tạm)', tag: 'Chạy vô tận dưới nước',    live: false, url: '',                     fx: 'dive',  fade: '#0b5f8a'},
  {id: 'vault',  name: 'KHO VÀNG',          tag: 'Ví Vàng và Chip',          live: false, url: '../index.html',        fx: 'near',  fade: '#f2bb48', note: 'Mở Kho Vàng (trong Plaza)'},
  {id: 'daily',  name: 'ĐIỂM DANH',         tag: '7 ngày nhận quà',          live: false, url: '../index.html',        fx: 'near',  fade: '#f2bb48', note: 'Mở Điểm danh (trong Plaza)'},
  {id: 'friends',name: 'BẠN BÈ',            tag: 'Mời bạn, kết bạn',         live: false, url: '../index.html',        fx: 'near',  fade: '#c05a7a', note: 'Mở Bạn bè (trong Plaza)'}
];
const N = STATIONS.length, STEP = Math.PI * 2 / N, RS = 6.2, EYE = 1.6;
STATIONS.forEach((s, i) => { s.a = i * STEP; s.dir = new THREE.Vector3(Math.sin(s.a), 0, -Math.cos(s.a)); s.pos = s.dir.clone().multiplyScalar(RS); });

/* ---------- dựng cảnh ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); }
catch (e) { $('nogl').style.display = 'grid'; throw e; }
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x12060c);
scene.fog = new THREE.Fog(0x1a0810, 12, 26);
const camera = new THREE.PerspectiveCamera(60, 0.5, 0.1, 60);

const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .6, metalness: .1}, o));
const gold = M(0xf2bb48, {roughness: .35, metalness: .35, emissive: 0x4a3208, emissiveIntensity: .8});
const gem = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// phòng: sàn, tường, vòm
const R = 9, H = 6;
scene.add(gem(new THREE.CircleGeometry(R, 64).rotateX(-Math.PI / 2), M(0x241018, {roughness: .35, metalness: .25})));
scene.add(gem(new THREE.RingGeometry(2.0, 2.15, 64).rotateX(-Math.PI / 2), gold, 0, .01, 0));
scene.add(gem(new THREE.RingGeometry(5.2, 5.35, 64).rotateX(-Math.PI / 2), gold, 0, .01, 0));
scene.add(gem(new THREE.CylinderGeometry(R, R, H, 56, 1, true), M(0x7a2a40, {side: THREE.BackSide, roughness: .85, emissive: 0x2a0a14, emissiveIntensity: .8}), 0, H / 2, 0));
scene.add(gem(new THREE.SphereGeometry(R, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(0x3a1424, {side: THREE.BackSide, emissive: 0x1a0610, emissiveIntensity: .8}), 0, H, 0));
scene.add(gem(new THREE.TorusGeometry(R - .05, .12, 8, 64).rotateX(Math.PI / 2), gold, 0, H, 0));
for (let i = 0; i < N * 2; i++) {            // cột giữa các khu
  const a = (i + .5) * STEP / 2, c = gem(new THREE.CylinderGeometry(.22, .26, H, 12), M(0x8a3a4c, {roughness: .5}), Math.sin(a) * (R - .35), H / 2, -Math.cos(a) * (R - .35));
  scene.add(c);
  scene.add(gem(new THREE.CylinderGeometry(.3, .3, .12, 12), gold, c.position.x, .06, c.position.z));
  scene.add(gem(new THREE.CylinderGeometry(.3, .3, .12, 12), gold, c.position.x, H - .06, c.position.z));
}
// thảm tròn dưới bàn Poker
scene.add(gem(new THREE.CircleGeometry(2.3, 48).rotateX(-Math.PI / 2), M(0x4a0f1e, {roughness: .9}), STATIONS[0].pos.x, .015, STATIONS[0].pos.z));

// đèn
scene.add(new THREE.HemisphereLight(0xffe2c0, 0x4a1a28, 1.5));
const spot = new THREE.SpotLight(0xffe2a8, 80, 14, .55, .6, 1.4);
spot.position.set(STATIONS[0].pos.x, 5.4, STATIONS[0].pos.z); spot.target.position.copy(STATIONS[0].pos).setY(.9);
scene.add(spot, spot.target);
// đèn chùm trên bàn Poker
const chand = new THREE.Group();
chand.add(gem(new THREE.TorusGeometry(.9, .06, 8, 40).rotateX(Math.PI / 2), gold));
chand.add(gem(new THREE.TorusGeometry(.5, .05, 8, 32).rotateX(Math.PI / 2), gold, 0, -.25, 0));
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; chand.add(gem(new THREE.SphereGeometry(.07, 8, 8), M(0xfff1c8, {emissive: 0xffd88a, emissiveIntensity: 2}), Math.cos(a) * .9, -.05, Math.sin(a) * .9)); }
chand.add(gem(new THREE.CylinderGeometry(.03, .03, 1.2, 6), gold, 0, .6, 0));
chand.position.set(STATIONS[0].pos.x, 4.7, STATIONS[0].pos.z); scene.add(chand);
STATIONS.slice(1).forEach(s => { const l = new THREE.PointLight(0xffc98a, 14, 9, 1.4); l.position.copy(s.pos).setY(3.2).addScaledVector(s.dir, -1.2); scene.add(l); });

/* ---------- các vật thể từng khu (khối đơn giản) ---------- */
const stationObjs = [], fishes = [];
function place(g, s) { g.position.copy(s.pos); g.rotation.y = -s.a; g.userData.id = s.id; scene.add(g); stationObjs.push(g); return g; }

(function poker() {                           // bàn Poker
  const g = new THREE.Group(), s = STATIONS[0];
  g.add(gem(new THREE.CylinderGeometry(1.55, 1.55, .14, 40), M(0x0b6a43, {roughness: .9}), 0, .92, 0));
  g.add(gem(new THREE.TorusGeometry(1.55, .11, 10, 48).rotateX(Math.PI / 2), M(0x4a1a22, {roughness: .5}), 0, .98, 0));
  g.add(gem(new THREE.TorusGeometry(1.2, .015, 6, 48).rotateX(Math.PI / 2), gold, 0, 1.0, 0));
  g.add(gem(new THREE.CylinderGeometry(.18, .5, .9, 16), M(0x2a1218), 0, .45, 0));
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + Math.PI / 6, x = Math.sin(a) * 2.1, z = Math.cos(a) * 2.1;
    g.add(gem(new THREE.CylinderGeometry(.32, .32, .1, 16), M(0x6e1d2c), x, .5, z));
    g.add(gem(new THREE.CylinderGeometry(.04, .04, .5, 8), gold, x, .25, z));
  }
  const chipCols = [0xd83333, 0x22aa66, 0x3366cc, 0x222222, 0xeeeeee];
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, rr = .35 + (k % 3) * .35;
    for (let j = 0; j < 2 + k % 4; j++) g.add(gem(new THREE.CylinderGeometry(.09, .09, .035, 14), M(chipCols[k % 5]), Math.sin(a) * rr, 1.02 + j * .036, Math.cos(a) * rr)); }
  for (let k = 0; k < 5; k++) g.add(gem(new THREE.BoxGeometry(.2, .01, .28), M(0xf4efe0), -.5 + k * .25, 1.0, 0));
  g.position.y = 0; place(g, s);
})();

(function reef() {                            // bể cá trụ
  const g = new THREE.Group(), s = STATIONS[1];
  g.add(gem(new THREE.CylinderGeometry(1, 1.1, .35, 32), gold, 0, .17, 0));
  g.add(gem(new THREE.CylinderGeometry(.92, .92, 2.5, 32, 1, true), M(0x7fd8ff, {transparent: true, opacity: .32, roughness: .05, metalness: 0, side: THREE.DoubleSide}), 0, 1.6, 0));
  g.add(gem(new THREE.CylinderGeometry(.9, .9, 2.4, 32), M(0x0a5f9a, {transparent: true, opacity: .25}), 0, 1.6, 0));
  g.add(gem(new THREE.CylinderGeometry(1.0, 1.0, .18, 32), gold, 0, 2.95, 0));
  g.add(gem(new THREE.CylinderGeometry(.9, .9, .1, 32), M(0xc9b27a, {roughness: 1}), 0, .4, 0));
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Group();
    f.add(gem(new THREE.ConeGeometry(.09, .3, 6).rotateZ(-Math.PI / 2), M([0xff7a30, 0xffd23a, 0x3acbff][i % 3], {emissive: 0x331100})));
    f.add(gem(new THREE.ConeGeometry(.08, .14, 4).rotateZ(Math.PI / 2), M(0xff9a50), -.2, 0, 0));
    f.userData = {r: .35 + (i % 3) * .15, y: 1.0 + i * .22, sp: .4 + i * .07, ph: i * 1.3};
    g.add(f); fishes.push(f);
  }
  place(g, s);
})();

(function blocks() {                          // máy arcade
  const g = new THREE.Group(), s = STATIONS[2];
  g.add(gem(new THREE.BoxGeometry(1.25, 2.3, .95), M(0x2a1050, {roughness: .4}), 0, 1.15, 0));
  g.add(gem(new THREE.BoxGeometry(1.35, .16, 1.05), gold, 0, 2.38, 0));
  const tex = canvasTex(160, 240, (c, w, h) => { c.fillStyle = '#12082a'; c.fillRect(0, 0, w, h);
    const cols = ['#e33', '#fb3', '#3c6', '#3be', '#a4e', '#f80', '#36f']; let n = 0;
    for (let y = 10; y < 20; y++) for (let x = 0; x < 10; x++) if (((x * 7 + y * 3) % 5) < 3) { c.fillStyle = cols[(n++) % 7]; c.fillRect(x * 16 + 1, y * 12 + 1, 14, 10); }
    c.fillStyle = '#f2bb48'; c.font = '800 20px sans-serif'; c.textAlign = 'center'; c.fillText('BLOCKS', w / 2, 34); });
  const scr = gem(new THREE.PlaneGeometry(.95, 1.4), new THREE.MeshBasicMaterial({map: tex}), 0, 1.55, .48); scr.name = 'screen'; g.add(scr);
  g.add(gem(new THREE.BoxGeometry(1.0, .12, .5), M(0x3a1a66), 0, .78, .55));
  for (let i = 0; i < 3; i++) g.add(gem(new THREE.CylinderGeometry(.06, .06, .05, 12), M([0xe33, 0xfb3, 0x3be][i]), -.25 + i * .25, .86, .6));
  place(g, s);
})();

let portalTex, portalMesh;
(function runner() {                          // cổng xoáy nước
  const g = new THREE.Group(), s = STATIONS[3];
  g.add(gem(new THREE.TorusGeometry(1.25, .16, 12, 48), gold, 0, 1.5, 0));
  portalTex = canvasTex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    gr.addColorStop(0, '#bff6ff'); gr.addColorStop(.5, '#1a8fc4'); gr.addColorStop(1, '#04304f'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.beginPath();
    for (let t = 0; t < 22; t += .05) { const r = 5 + t * 5.4, a = t * 1.1; const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r; t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
  portalMesh = gem(new THREE.CircleGeometry(1.2, 40), new THREE.MeshBasicMaterial({map: portalTex}), 0, 1.5, .02); g.add(portalMesh);
  g.add(gem(new THREE.BoxGeometry(.5, .3, .5), M(0x3a1a28), -1.5, .15, 0)); g.add(gem(new THREE.BoxGeometry(.5, .3, .5), M(0x3a1a28), 1.5, .15, 0));
  place(g, s);
})();

(function vault() {                           // két vàng
  const g = new THREE.Group(), s = STATIONS[4];
  g.add(gem(new THREE.BoxGeometry(1.5, 1.7, 1.1), M(0x9a7a2a, {metalness: .3, roughness: .45, emissive: 0x2a1c04}), 0, .85, 0));
  g.add(gem(new THREE.CylinderGeometry(.5, .5, .1, 28).rotateX(Math.PI / 2), gold, 0, 1.0, .58));
  g.add(gem(new THREE.CylinderGeometry(.08, .08, .16, 10).rotateX(Math.PI / 2), M(0x222222), 0, 1.0, .65));
  for (let k = 0; k < 6; k++) g.add(gem(new THREE.CylinderGeometry(.12, .12, .04, 14), gold, 1.2 + (k % 2) * .05, .03 + Math.floor(k / 2) * .045, .1 + (k % 2) * .25));
  place(g, s);
})();

(function daily() {                           // bảng điểm danh
  const g = new THREE.Group(), s = STATIONS[5];
  const tex = canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#1b0d16'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2bb48'; c.font = '800 22px sans-serif'; c.textAlign = 'center'; c.fillText('ĐIỂM DANH', w / 2, 32);
    for (let i = 0; i < 7; i++) { c.fillStyle = i < 4 ? '#f2bb48' : '#4a2a38'; c.beginPath(); c.arc(30 + i * 33, 100, 13, 0, 7); c.fill(); } });
  g.add(gem(new THREE.BoxGeometry(2.1, 1.6, .1), gold, 0, 1.7, 0));
  g.add(gem(new THREE.PlaneGeometry(1.95, 1.46), new THREE.MeshBasicMaterial({map: tex}), 0, 1.7, .06));
  g.add(gem(new THREE.BoxGeometry(.1, 1.0, .1), gold, -.7, .5, 0)); g.add(gem(new THREE.BoxGeometry(.1, 1.0, .1), gold, .7, .5, 0));
  place(g, s);
})();

(function friends() {                         // sofa
  const g = new THREE.Group(), s = STATIONS[6], sofa = M(0x7a1f3d, {roughness: .9});
  g.add(gem(new THREE.BoxGeometry(2.4, .5, .95), sofa, 0, .3, 0));
  g.add(gem(new THREE.BoxGeometry(2.4, .75, .28), sofa, 0, .85, -.42));
  g.add(gem(new THREE.BoxGeometry(.28, .7, .95), sofa, -1.15, .6, 0)); g.add(gem(new THREE.BoxGeometry(.28, .7, .95), sofa, 1.15, .6, 0));
  g.add(gem(new THREE.CylinderGeometry(.4, .4, .06, 20), gold, 1.9, .55, .5)); g.add(gem(new THREE.CylinderGeometry(.05, .05, .55, 8), gold, 1.9, .27, .5));
  place(g, s);
})();

/* ---------- trạng thái camera ---------- */
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PITCH = -.1;
const lookAtYaw = (yaw, pitch = PITCH) => v3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
let yaw = 0, yawVel = 0, dragging = false, mode = 'idle';   // idle | fly | out
const camPos = v3(0, EYE, 0), camLook = v3(0, EYE, -5);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const norm = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
const nearest = () => { let b = 0, d = 9; STATIONS.forEach((s, i) => { const k = Math.abs(norm(s.a - yaw)); if (k < d) { d = k; b = i; } }); return b; };

/* ---------- giao diện ---------- */
let cur = -1;
const dots = $('dots');
STATIONS.forEach((s, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', s.name); b.innerHTML = '<i></i>';
  b.onclick = () => { if (mode === 'idle') snapTo = s.a; }; dots.appendChild(b); });
function setCur(i) {
  if (i === cur) return; cur = i; const s = STATIONS[i];
  $('name').innerHTML = s.name + '<small>' + s.tag + '</small>';
  const go = $('go'); go.textContent = s.live ? 'VÀO CHƠI' : (s.fx === 'dive' ? 'SẮP MỞ' : 'XEM'); go.disabled = s.id === 'runner';
  [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
}
$('go').onclick = () => { if (mode === 'idle' && cur >= 0 && !STATIONS[cur].id.startsWith('runner')) enter(STATIONS[cur]); };
let toastT; function toast(t) { toastEl.textContent = t; toastEl.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => toastEl.style.opacity = 0, 1600); }
const hint = $('hint'); let hintGone = false; const hideHint = () => { if (!hintGone) { hintGone = true; hint.style.opacity = 0; } };
setTimeout(hideHint, 4500);

/* ---------- vuốt xoay / chạm chọn (kéo quá 10px không tính là chạm) ---------- */
let snapTo = null, pt = null;
cv.addEventListener('pointerdown', e => {
  if (mode !== 'idle') return;
  cv.setPointerCapture(e.pointerId);
  pt = {id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, t: performance.now(), moved: false};
  dragging = true; yawVel = 0; snapTo = null;
});
cv.addEventListener('pointermove', e => {
  if (!pt || pt.id !== e.pointerId) return;
  if (Math.hypot(e.clientX - pt.x, e.clientY - pt.y) > 10) { pt.moved = true; hideHint(); }
  if (!pt.moved) return;
  const dx = e.clientX - pt.lx; pt.lx = e.clientX;
  const k = (Math.PI / 180) * 30 / (wrap.clientWidth);   // cả bề rộng màn ≈ 30° (≈ vừa đúng góc nhìn ngang)
  const d = -dx * k * 1.9; yaw += d; yawVel = Math.max(-.04, Math.min(.04, d));   // trần vận tốc: vuốt dài không quay nhiều vòng
});
const up = e => {
  if (!pt || pt.id !== e.pointerId) return;
  const p = pt; pt = null; dragging = false;
  if (e.type === 'pointerup' && !p.moved && performance.now() - p.t < 400 && mode === 'idle') tap(e.clientX, e.clientY);
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('keydown', e => { if (mode !== 'idle') return;
  if (e.key === 'ArrowLeft') snapTo = STATIONS[(nearest() + N - 1) % N].a; else if (e.key === 'ArrowRight') snapTo = STATIONS[(nearest() + 1) % N].a;
  else if (e.key === 'Enter' && cur >= 0 && STATIONS[cur].id !== 'runner') enter(STATIONS[cur]); });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function tap(x, y) {
  const r = cv.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(stationObjs, true)[0]; if (!hit) return;
  let o = hit.object; while (o && !o.userData.id) o = o.parent;
  const s = STATIONS.find(k => k.id === o.userData.id);
  if (s.id === 'runner') return toast('Game chạy dưới nước: sắp mở');
  if (s.a !== STATIONS[nearest()].a) { snapTo = s.a; return; }
  enter(s);
}

/* ---------- bay vào khu ---------- */
const fadeTo = (col, op, ms) => { fade.style.background = col; fade.style.transition = 'opacity ' + ms + 'ms ease'; fade.style.opacity = op; };
let anim = null;
const SLOW = Number(Q.get('slow')) || 1;           // ?slow=6: làm chậm 6 lần để quay/chụp kiểm
function run(dur, tick, done) { anim = {t0: performance.now(), dur: (reduced ? Math.min(dur, 250) : dur) * SLOW, tick, done}; }

function endPose(s) {             // điểm đến + điểm nhìn của pha 1 theo kiểu từng khu
  const d = s.dir, base = s.pos.clone();
  switch (s.fx) {
    case 'up':     return {pos: base.clone().addScaledVector(d, -2.7).setY(1.45), look: base.clone().setY(.95), fov: 46};
    case 'glass':  return {pos: base.clone().addScaledVector(d, -2.3).setY(1.7),  look: base.clone().setY(1.65), fov: 42};
    case 'screen': return {pos: base.clone().addScaledVector(d, -2.4).setY(1.55), look: base.clone().setY(1.55), fov: 40};
    case 'dive':   return {pos: base.clone().addScaledVector(d, -2.4).setY(1.7),  look: base.clone().setY(1.5),  fov: 46};
    default:       return {pos: base.clone().addScaledVector(d, -3.0).setY(1.6),  look: base.clone().setY(1.5),  fov: 46};
  }
}
function enter(s) {
  mode = 'fly'; hideHint(); document.body.classList.add('busy');
  const P0 = camPos.clone(), L0 = camPos.clone().add(lookAtYaw(yaw).multiplyScalar(5)), E = endPose(s);
  const C = P0.clone().lerp(E.pos, .5).add(v3(0, .5, 0)), fov0 = camera.fov;
  run(1100, u => {                                       // pha 1: lao tới theo đường cong
    const t = ease(u), a = 1 - t;
    camPos.set(0, 0, 0).addScaledVector(P0, a * a).addScaledVector(C, 2 * a * t).addScaledVector(E.pos, t * t);
    camLook.copy(L0).lerp(E.look, easeOut(u));
    camera.fov = fov0 + (E.fov - fov0) * t; camera.updateProjectionMatrix();
  }, () => phase2(s, E));
}
function phase2(s, E) {
  const P1 = camPos.clone(), L1 = camLook.clone(), base = s.pos.clone();
  let P2, L2, dur = 900, fx = s.fx;
  if (fx === 'up') { P2 = base.clone().addScaledVector(s.dir, -1.5).setY(1.2); L2 = base.clone().setY(5.2); dur = 1100; }   // ngửa lên đèn chùm
  else if (fx === 'glass') { P2 = base.clone().addScaledVector(s.dir, -.85).setY(1.7); L2 = base.clone().setY(1.65); }
  else if (fx === 'screen') { P2 = base.clone().addScaledVector(s.dir, -.78).setY(1.55); L2 = base.clone().setY(1.55); dur = 800; }
  else if (fx === 'dive') { P2 = base.clone().setY(2.6); L2 = base.clone().setY(-1); }
  else { P2 = base.clone().addScaledVector(s.dir, -1.8).setY(1.5); L2 = base.clone().setY(1.5); dur = 600; }
  const f1 = camera.fov, f2 = fx === 'screen' ? 22 : fx === 'glass' ? 34 : camera.fov;
  run(dur, u => {
    const t = ease(u);
    camPos.lerpVectors(P1, P2, t);
    camLook.lerpVectors(L1, L2, fx === 'up' ? ease(Math.max(0, (u - .12) / .88)) : t);
    camera.fov = f1 + (f2 - f1) * t; camera.updateProjectionMatrix();
    if (u > .45) fadeTo(s.fade, Math.min(1, (u - .45) / .55), 0);
  }, () => {
    fade.style.opacity = 1;
    if (s.live && !STAY) { try { sessionStorage.setItem('lpEnter', s.id); } catch (_) {} location.href = s.url; return; }
    toast(s.live ? 'Đã vào ' + s.name + ' (chế độ thử, không chuyển trang)' : (s.note || s.name));
    setTimeout(() => leave(s, P2, L2), 1100);
  });
}
function leave(s, fromPos, fromLook) {               // lùi ra về giữa phòng (hiệu ứng chiều về)
  const P0 = fromPos.clone(), L0 = fromLook.clone(), P1 = v3(0, EYE, 0), L1 = camPos.clone().setY(EYE); const f0 = camera.fov;
  yaw = s.a; const look1 = v3(0, EYE, 0).add(lookAtYaw(yaw).multiplyScalar(5));
  fadeTo(s.fade, 0, reduced ? 100 : 700);
  run(1000, u => { const t = easeOut(u); camPos.lerpVectors(P0, P1, t); camLook.lerpVectors(L0, look1, t); camera.fov = f0 + (60 - f0) * t; camera.updateProjectionMatrix(); },
    () => { mode = 'idle'; document.body.classList.remove('busy'); });
}
// vào trang từ game về: ?from=poker (hoặc cờ lpExit) thì chạy ngược khỏi đúng khu đó
(function intro() {
  let from = Q.get('from'); try { from = from || sessionStorage.getItem('lpExit'); sessionStorage.removeItem('lpExit'); } catch (_) {}
  const s = STATIONS.find(k => k.id === from);
  if (!s) return;
  mode = 'out'; document.body.classList.add('busy'); const E = endPose(s); camPos.copy(E.pos); camLook.copy(E.look); camera.fov = E.fov; camera.updateProjectionMatrix();
  fade.style.background = s.fade; fade.style.opacity = 1; fade.style.transition = 'none';
  requestAnimationFrame(() => setTimeout(() => leave(s, E.pos, E.look), 150));
})();

/* ---------- vòng lặp, đo FPS, tự co độ phân giải ---------- */
const MAXDPR = Math.min(devicePixelRatio || 1, 2); let scale = Math.min(MAXDPR, 1.5);
function resize() {
  const w = wrap.clientWidth, h = wrap.clientHeight; renderer.setPixelRatio(scale); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(wrap); resize();
const fpsEl = $('fps'), showFps = !Q.has('nofps');
let last = performance.now(), acc = 0, frames = 0, worst = 0, fpsT = performance.now(), slow = 0, fast = 0, lastDraw = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const idle = mode === 'idle' && !dragging && Math.abs(yawVel) < .0005 && snapTo === null;
  if (idle && now - lastDraw < 33) return;               // đứng yên: hạ còn ~30 khung/giây cho đỡ pin
  const dt = Math.min(.05, (now - last) / 1000); last = now; lastDraw = now;
  // tiến độ hoạt cảnh
  if (anim) { const u = Math.min(1, (now - anim.t0) / anim.dur); anim.tick(u); if (u >= 1) { const d = anim.done; anim = null; d && d(); } }
  if (mode === 'idle') {
    if (!dragging) {
      if (snapTo !== null) { const d = norm(snapTo - yaw); yaw += d * Math.min(1, dt * 8); if (Math.abs(d) < .002) { yaw = snapTo; snapTo = null; } }
      else if (Math.abs(yawVel) > .0005) { yaw += yawVel; yawVel *= Math.pow(.0015, dt); if (Math.abs(yawVel) < .004) snapTo = STATIONS[nearest()].a; }
    }
    camPos.set(0, EYE, 0); camLook.copy(camPos).add(lookAtYaw(yaw).multiplyScalar(5));
    setCur(nearest());
  }
  // hoạt cảnh nền: cá bơi, xoáy nước, đèn chùm
  const tt = now / 1000;
  fishes.forEach(f => { const d = f.userData, a = tt * d.sp + d.ph; f.position.set(Math.cos(a) * d.r, d.y + Math.sin(tt + d.ph) * .08, Math.sin(a) * d.r); f.rotation.y = -a; });
  if (portalTex) { portalTex.center.set(.5, .5); portalTex.rotation = -tt * .7; }
  chand.rotation.y = tt * .1;
  camera.position.copy(camPos); camera.lookAt(camLook);
  renderer.render(scene, camera);
  // đo
  frames++; acc += now - (frame.p || now); worst = Math.max(worst, now - (frame.p || now)); frame.p = now;
  if (now - fpsT > 1000) {
    const fps = frames * 1000 / (now - fpsT), avg = acc / frames; fpsT = now;
    if (!idle) { if (avg > 22 && scale > .75) { if (++slow >= 2) { scale = Math.max(.75, scale - .15); resize(); slow = 0; } } else slow = 0;
      if (avg < 13 && scale < MAXDPR) { if (++fast >= 4) { scale = Math.min(MAXDPR, scale + .15); resize(); fast = 0; } } else fast = 0; }
    if (showFps) { const i = renderer.info.render; fpsEl.textContent = fps.toFixed(0) + ' fps  ' + avg.toFixed(1) + ' ms (tệ nhất ' + worst.toFixed(0) + ')\n' + i.calls + ' lệnh vẽ  ' + (i.triangles / 1000).toFixed(1) + 'k tam giác\nđộ nét ' + scale.toFixed(2) + 'x' + (idle ? '  [đứng yên 30]' : ''); }
    frames = 0; acc = 0; worst = 0;
  }
}
requestAnimationFrame(frame);
window.SANH3D = {STATIONS, get mode() { return mode; }, get yaw() { return yaw; }, enter: id => enter(STATIONS.find(s => s.id === id)), info: () => renderer.info.render};
