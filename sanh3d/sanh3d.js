/* LUMA PLAZA — sảnh 3D, bản thử: MỘT CĂN PHÒNG, KHUNG NHÌN CỐ ĐỊNH (không xoay).
 * Chỉ/đặt tay vào món nào thì món đó sáng lên, bấm (chạm nhanh rồi nhấc) thì camera lao vào món đó rồi vào game.
 * Kéo quá 10px rồi nhả KHÔNG tính là bấm. Thiết kế: docs/SANH-3D.md. Chạy riêng ở /sanh3d/. */
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/addons/loaders/GLTFLoader.js';

const $ = id => document.getElementById(id);
const wrap = $('wrap'), cv = $('cv'), fade = $('fade'), toastEl = $('toast');
const Q = new URLSearchParams(location.search);
const STAY = Q.has('stay');                       // ?stay: không chuyển trang, bay xong thì lùi ra (để thử)
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches && !Q.has('motion');
const CU = Q.get('phong') === 'cu';                // ?phong=cu: xem lại phòng nướng sáng trước Đợt 3 (cũng là bản dự phòng khi phong.js không nạp được)
let bayVao = '', beViec = false, phong = null, bien = null, soiLan = 0;
const SLOW = Number(Q.get('slow')) || 1;           // ?slow=6: làm chậm để quay/chụp kiểm

/* ---------- bố cục phòng (mét, Y-lên; camera nhìn về -z) ---------- */
const RW = 7.8, Z_BACK = -9.1, Z_FRONT = 9.0, CH = 9.0;                   // phòng rộng rãi hơn (7.8m) cho 9 khu thoáng đẹp
const CAM_POS = new THREE.Vector3(0, 10.2, 12.6), CAM_LOOK = new THREE.Vector3(0, .5, -2.4), BASE_FOV = 57;
const STATIONS = [
  {id: 'poker',    name: 'LUMA CARD',          tag: 'Game bài VIP · Poker, Sit & Go', live: true,  url: '../poker/index.html',  fx: 'up',    fade: '#fff2c4', x: 0,     z: -1.7, to: [0, 9]},
  {id: 'reef',     name: 'LUMA REEF',          tag: 'Hồ cá VIP · săn biến dị',        live: true,  url: '../fish/index.html',   fx: 'glass', fade: '#2a9fd0', x: -2.55, z: -5.4, to: [.6, 9]},
  {id: 'blocks',   name: 'LUMA BLOCKS',        tag: 'Xếp hình kiếm Vàng',             live: true,  url: '../blocks/index.html', fx: 'screen',fade: '#6b2fc0', x: 2.55,  z: -5.4, to: [-.6, 9]},
  {id: 'runner',   name: 'LUMA SWIM',          tag: 'Bơi vô tận dưới nước · né lưới', live: true,  url: '../swim/index.html',   fx: 'dive',  fade: '#0b5f8a', x: 0,     z: -8.3, to: [0, 9]},
  {id: 'shop',     name: 'SHOP PLAZA',         tag: 'Khung ảnh đại diện, trả bằng Vàng', live: false, panel: 'shop',         fx: 'near',  fade: '#f2bb48', x: 2.45,  z: 2.4,  to: [-1.5, 9], note: 'Mở Shop Plaza'},
  {id: 'daily',    name: 'ĐIỂM DANH',          tag: 'Điểm danh tháng nhận Vàng',      live: false, panel: 'checkin',        fx: 'near',  fade: '#f2bb48', x: 3.3,   z: -2.1, to: [-2.2, 3.4], note: 'Mở Điểm danh (trong Plaza)'},
  {id: 'friends',  name: 'BẠN BÈ',             tag: 'Mời bạn, kết bạn',               live: false, panel: 'friends',        fx: 'near',  fade: '#c05a7a', x: -2.45, z: 2.4,  to: [1.5, 9], note: 'Mở Bạn bè (trong Plaza)'},
  {id: 'events',   name: 'NHIỆM VỤ',           tag: 'Kiếm Vàng từ mọi game',           live: false, panel: 'events',         fx: 'near',  fade: '#e85d75', x: -2.85, z: -1.4, to: [2.5, 4.0], note: 'Mở Sự kiện (trong Plaza)'},
  {id: 'lucky',    name: 'VÒNG QUAY',          tag: 'Vòng quay & Rương may mắn',      live: false, panel: 'lucky',          fx: 'near',  fade: '#f2bb48', x: -1.55, z: 5.7,  to: [.6, 12], note: 'Mở Vòng quay & Rương (trong Plaza)'},
  {id: 'settings', name: 'CÀI ĐẶT',            tag: 'Âm thanh, tài khoản, góp ý',     live: false, panel: 'settings',       fx: 'near',  fade: '#f2bb48', x: 2.1,   z: 5.35,  to: [-.8, 11], note: 'Mở Cài đặt (trong Plaza)'},
  {id: 'bonbon',   name: 'LUMA BONBON',        tag: 'Ghép kẹo sô-cô-la · 80 màn',      live: true,  url: '../bonbon/index.html', fx: 'rise',  fade: '#5a1a2a', x: 0,     z: -8.55, to: [0, 9], y: 4.75},   // đèn chùm treo trên cổng BƠI; y = độ cao tâm vật
  {id: 'board',    name: 'BẢNG ĐIỂM',          tag: 'So điểm với bạn bè',              live: false, panel: 'board',          fx: 'near',  fade: '#f2bb48', x: .42,   z: 5.5,  to: [.1, 12], note: 'Mở Bảng điểm (trong Plaza)'},
  {id: 'slice',    name: 'LUMA SLICE',         tag: 'Chém quả · Vô tận, 60 giây',      live: true,  url: '../slice/index.html',  fx: 'chem',  fade: '#2a1408', x: -.72,  z: 3.0, to: [-.1, 12]},
  {id: 'roe',      name: 'LUMA ROE',           tag: 'Bắn trứng cá · biển sâu',        live: true,  url: '../roe/index.html',    fx: 'dive',  fade: '#0a4a5c', x: .68,   z: 2.45,  to: [.2, 9]}   // tổ san hô đầy trứng phát sáng, trước bàn bài
];
const N = STATIONS.length;
STATIONS.forEach(s => {
  s.pos = new THREE.Vector3(s.x, 0, s.z);
  const f = new THREE.Vector3(s.to[0] - s.x, 0, s.to[1] - s.z).normalize();    // hướng mặt trước (về phía người xem)
  s.face = f; s.rotY = Math.atan2(f.x, f.z); s.dir = f.clone().negate();
});

/* ---------- dựng cảnh ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); }
catch (e) { $('nogl').style.display = 'grid'; setTimeout(() => location.replace('../index.html?lobby=2d&tam=1'), 1500); throw e; }
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0408);
const camera = new THREE.PerspectiveCamera(BASE_FOV, .5, .1, 80);

const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .6, metalness: .1}, o));
const gold = M(0xf2bb48, {roughness: .35, metalness: .35, emissive: 0x4a3208, emissiveIntensity: .8});
const gem = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// vỏ phòng: sàn, ba tường, trần (mặt trần hướng xuống nên nhìn từ trên cao là trong suốt), phào, thảm
const wallMat = M(0x7a2a40, {roughness: .85, emissive: 0x2a0a14, emissiveIntensity: .8});
const wall = (w, h, x, y, z, ry) => { const p = gem(new THREE.PlaneGeometry(w, h), wallMat, x, y, z); p.rotation.y = ry; scene.add(p); return p; };
const DEPTH = Z_FRONT - Z_BACK, ZC = (Z_FRONT + Z_BACK) / 2;
scene.add(gem(new THREE.PlaneGeometry(RW, DEPTH).rotateX(-Math.PI / 2), M(0x2a1219, {roughness: .3, metalness: .2}), 0, 0, ZC));
wall(RW, CH, 0, CH / 2, Z_BACK, 0); wall(DEPTH, CH, -RW / 2, CH / 2, ZC, Math.PI / 2); wall(DEPTH, CH, RW / 2, CH / 2, ZC, -Math.PI / 2);
scene.add(gem(new THREE.PlaneGeometry(RW, DEPTH).rotateX(Math.PI / 2), M(0x3a1424, {emissive: 0x1a0610, emissiveIntensity: .8}), 0, CH, ZC));
for (const y of [1.2, CH - .15]) {                              // phào vàng chạy quanh tường
  scene.add(gem(new THREE.BoxGeometry(RW, .07, .07), gold, 0, y, Z_BACK + .04));
  for (const sx of [-1, 1]) scene.add(gem(new THREE.BoxGeometry(.07, .07, DEPTH), gold, sx * (RW / 2 - .04), y, ZC));
}
for (const sx of [-1, 1]) scene.add(gem(new THREE.BoxGeometry(.1, 1.2, DEPTH), M(0x4a2218, {roughness: .5}), sx * (RW / 2 - .05), .6, ZC));   // ốp gỗ chân tường bên
scene.add(gem(new THREE.BoxGeometry(RW, 1.2, .1), M(0x4a2218, {roughness: .5}), 0, .6, Z_BACK + .05));
scene.add(gem(new THREE.BoxGeometry(1.3, .01, DEPTH - .2), M(0x5a0f20, {roughness: .95}), 0, .006, ZC));   // thảm dẫn đường từ cửa vào cổng
scene.add(gem(new THREE.CircleGeometry(2.4, 48).rotateX(-Math.PI / 2), M(0x4a0f1e, {roughness: .95}), STATIONS[0].x, .012, STATIONS[0].z));
for (let k = 0; k < 6; k++) for (const sx of [-1, 1]) {         // đèn tường
  const z = 8.0 - k * 2.6, b = gem(new THREE.SphereGeometry(.09, 10, 8), M(0xffe0a0, {emissive: 0xffc870, emissiveIntensity: 3}), sx * (RW / 2 - .15), 2.4, z);
  scene.add(b); scene.add(gem(new THREE.CylinderGeometry(.05, .05, .22, 8), gold, sx * (RW / 2 - .1), 2.25, z));
  const l = new THREE.PointLight(0xffc98a, 4, 5, 1.6); l.position.set(sx * (RW / 2 - .5), 2.4, z); scene.add(l);
}
scene.add(new THREE.HemisphereLight(0xffe2c0, 0x4a1a28, 1.3));
const spot = new THREE.SpotLight(0xffe2a8, 90, 12, .6, .6, 1.4);
spot.position.set(STATIONS[0].x, 4.6, STATIONS[0].z); spot.target.position.set(STATIONS[0].x, .9, STATIONS[0].z); scene.add(spot, spot.target);
const chand = new THREE.Group();                                // đèn chùm treo trên bàn Poker
chand.add(gem(new THREE.TorusGeometry(.9, .06, 8, 40).rotateX(Math.PI / 2), gold));
chand.add(gem(new THREE.TorusGeometry(.5, .05, 8, 32).rotateX(Math.PI / 2), gold, 0, -.25, 0));
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; chand.add(gem(new THREE.SphereGeometry(.07, 8, 8), M(0xfff1c8, {emissive: 0xffd88a, emissiveIntensity: 2}), Math.cos(a) * .9, -.05, Math.sin(a) * .9)); }
chand.add(gem(new THREE.CylinderGeometry(.025, .025, .8, 6), gold, 0, .4, 0));
chand.position.set(STATIONS[0].x, 3.9, STATIONS[0].z); scene.add(chand);
STATIONS.slice(1).filter(s => !s.y).forEach(s => { const l = new THREE.PointLight(0xffc98a, 10, 7, 1.5); l.position.set(s.x, 2.8, s.z).addScaledVector(s.face, 1.2); scene.add(l); });

/* ---------- các vật thể từng khu (khối đơn giản; mặt trước = +z cục bộ) ---------- */
const stationObjs = [], fishes = [], glowRings = [];
function place(g, s) {
  g.position.copy(s.pos); g.rotation.y = s.rotY; g.userData.id = s.id; scene.add(g); stationObjs.push(g);
  if (s.y) return g;
  const ring = gem(new THREE.RingGeometry(1.5, 1.62, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: 0xffd27a, transparent: true, opacity: .0, depthWrite: false, blending: THREE.AdditiveBlending}), s.x, .02, s.z);
  ring.userData = {id: s.id}; scene.add(ring); glowRings.push(ring); return g;
}

(function poker() {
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
  place(g, s);
})();
(function reef() {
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
let blocksScr, dailyScr;
let blocksTex = null, blocksCtx = null, blocksW = 160, blocksH = 240, blocksTick = 0, blocksPiece = 0;
const BLOCK_COLS = ['#e33', '#fb3', '#3c6', '#3be', '#a4e', '#f80', '#36f'];
const TETROMINOS = [[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[1,1],[2,1]],[[0,1],[1,1],[1,0],[2,0]]];
const oGach = (c, x, y, m) => { x = x * 16 + 1; y = y * 12 + 1; c.fillStyle = m; c.fillRect(x, y, 14, 10); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x, y, 14, 2); c.fillRect(x, y, 2, 10); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + 8, 14, 2); c.fillRect(x + 12, y, 2, 10); };
function drawBlocksScreen(step) {
  if (!blocksCtx) return;
  const c = blocksCtx, w = blocksW, h = blocksH;
  c.fillStyle = '#0d0622'; c.fillRect(0, 0, w, h);
  let n = 0;
  for (let y = 11; y < 20; y++) for (let x = 0; x < 10; x++) if (((x * 7 + y * 3) % 5) < 3) {
    oGach(c, x, y, BLOCK_COLS[(n++) % 7]);
  }
  const sh = TETROMINOS[blocksPiece % TETROMINOS.length];
  const px = 2 + (blocksPiece * 2) % 5, py = 3 + (step % 8);
  for (const [dx, dy] of sh) oGach(c, px + dx, py + dy, BLOCK_COLS[(blocksPiece + 2) % 7]);
  if (!phong) { c.fillStyle = '#f2bb48'; c.font = '800 20px sans-serif'; c.textAlign = 'center'; c.fillText('BLOCKS', w / 2, 32); }
  if (blocksTex) blocksTex.needsUpdate = true;
}
(function blocks() {
  const g = new THREE.Group(), s = STATIONS[2];
  g.add(gem(new THREE.BoxGeometry(1.25, 2.3, .95), M(0x2a1050, {roughness: .4}), 0, 1.15, 0));
  g.add(gem(new THREE.BoxGeometry(1.35, .16, 1.05), gold, 0, 2.38, 0));
  const cvB = document.createElement('canvas'); cvB.width = blocksW; cvB.height = blocksH;
  blocksCtx = cvB.getContext('2d');
  blocksTex = new THREE.CanvasTexture(cvB); blocksTex.colorSpace = THREE.SRGBColorSpace; blocksTex.anisotropy = 4;
  drawBlocksScreen(0);
  const scr = blocksScr = gem(new THREE.PlaneGeometry(.95, 1.4), new THREE.MeshBasicMaterial({map: blocksTex}), 0, 1.55, .5);
  scr.userData.dyn = true; g.add(scr);
  g.add(gem(new THREE.BoxGeometry(1.0, .12, .5), M(0x3a1a66), 0, .78, .55));
  for (let i = 0; i < 3; i++) g.add(gem(new THREE.CylinderGeometry(.06, .06, .05, 12), M([0xe33, 0xfb3, 0x3be][i]), -.25 + i * .25, .86, .6));
  place(g, s);
})();
let portalTex, swimHalo;
(function runner() {
  const g = new THREE.Group(), s = STATIONS[3];
  g.add(gem(new THREE.TorusGeometry(1.25, .16, 12, 48), gold, 0, 1.5, 0));
  portalTex = canvasTex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    gr.addColorStop(0, '#bff6ff'); gr.addColorStop(.5, '#1a8fc4'); gr.addColorStop(1, '#04304f'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.beginPath();
    for (let t = 0; t < 22; t += .05) { const r = 5 + t * 5.4, a = t * 1.1; const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r; t ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
  g.add(gem(new THREE.CircleGeometry(1.2, 40), new THREE.MeshBasicMaterial({map: portalTex}), 0, 1.5, .02));
  swimHalo = gem(new THREE.RingGeometry(1.32, 1.58, 48), new THREE.MeshBasicMaterial({color: 0x38d0ff, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}), 0, 1.5, .04);
  swimHalo.userData.dyn = true; g.add(swimHalo);
  g.add(gem(new THREE.BoxGeometry(.5, .3, .5), M(0x3a1a28), -1.5, .15, 0)); g.add(gem(new THREE.BoxGeometry(.5, .3, .5), M(0x3a1a28), 1.5, .15, 0));
  place(g, s);
})();
let bonbonChand;
(function bonbon() {           // đèn chùm bonbon: vòng vàng treo xích, bonbon thủy tinh 6 màu rủ xuống, xoay chậm
  const s = STATIONS.find(k => k.id === 'bonbon'), g = new THREE.Group(), c = new THREE.Group(), Y = s.y;
  c.add(gem(new THREE.TorusGeometry(.62, .045, 8, 40).rotateX(Math.PI / 2), gold, 0, Y + .3, 0));
  c.add(gem(new THREE.TorusGeometry(.34, .035, 8, 32).rotateX(Math.PI / 2), gold, 0, Y + .05, 0));
  c.add(gem(new THREE.SphereGeometry(.11, 12, 10), gold, 0, Y - .12, 0));
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, arm = gem(new THREE.CylinderGeometry(.012, .012, .66, 5), gold, Math.cos(a) * .3, Y + .62, Math.sin(a) * .3); arm.rotation.set(Math.sin(a) * .45, 0, -Math.cos(a) * .45); c.add(arm); }
  g.add(gem(new THREE.CylinderGeometry(.025, .025, CH - Y - 1.3, 6), gold, 0, (CH + Y + 1.3) / 2, 0));     // xích lên trần
  const COL = [0xc8102e, 0xf2b843, 0x2fc9b5, 0x7b3fc0, 0xe8812a, 0x4ea8e8];
  const GEO = [new THREE.SphereGeometry(.1, 14, 10), new THREE.BoxGeometry(.15, .15, .15), new THREE.OctahedronGeometry(.12),
    new THREE.DodecahedronGeometry(.1), new THREE.CylinderGeometry(.1, .1, .12, 6), new THREE.ConeGeometry(.09, .2, 12).rotateX(Math.PI)];
  const mats = COL.map(col => M(col, {roughness: .12, metalness: .05, emissive: col, emissiveIntensity: .55}));
  const strand = M(0xf2d79a, {roughness: .4, metalness: .5});
  const hang = (r, n, y0, len0, off) => { for (let i = 0; i < n; i++) {
    const a = (i + off) / n * Math.PI * 2, k = (i + (off ? 3 : 0)) % 6, len = len0 + (i % 2) * .16, x = Math.cos(a) * r, z = Math.sin(a) * r;
    c.add(gem(new THREE.CylinderGeometry(.006, .006, len, 3), strand, x, y0 - len / 2, z));
    const b = gem(GEO[k], mats[k], x, y0 - len - .09, z); b.rotation.y = a; c.add(b);
  } };
  hang(.62, 12, Y + .3, .34, 0); hang(.34, 6, Y + .05, .28, .5);
  const glow = gem(new THREE.SphereGeometry(.5, 16, 12), new THREE.MeshBasicMaterial({color: 0xffc070, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false}), 0, Y, 0);
  glow.userData.dyn = true; c.add(glow);
  c.scale.setScalar(1.5); c.position.y = Y * (1 - 1.5);     // phóng to quanh tâm treo để nhìn rõ từ xa
  bonbonChand = c; g.add(c); g.traverse(o => { o.userData.dyn = true; });   // không có trong phòng nướng sáng → giữ hiện sau khi room.glb nạp
  place(g, s);
})();
let vaultHalo;
(function vault() {
  const g = new THREE.Group(), s = STATIONS[4];
  g.add(gem(new THREE.BoxGeometry(1.5, 1.7, 1.1), M(0x9a7a2a, {metalness: .3, roughness: .45, emissive: 0x2a1c04}), 0, .85, 0));
  g.add(gem(new THREE.CylinderGeometry(.5, .5, .1, 28).rotateX(Math.PI / 2), gold, 0, 1.0, .58));
  g.add(gem(new THREE.CylinderGeometry(.08, .08, .16, 10).rotateX(Math.PI / 2), M(0x222222), 0, 1.0, .65));
  vaultHalo = gem(new THREE.RingGeometry(.46, .58, 32), new THREE.MeshBasicMaterial({color: 0xffe08a, transparent: true, opacity: .38, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}), 0, 1.0, .66);
  vaultHalo.userData.dyn = true; g.add(vaultHalo);
  for (let k = 0; k < 6; k++) g.add(gem(new THREE.CylinderGeometry(.12, .12, .04, 14), gold, 1.0 + (k % 2) * .05, .03 + Math.floor(k / 2) * .045, .1 + (k % 2) * .25));
  place(g, s);
})();
let dailyTex = null, dailyCtx = null, dailyPulseT = 0;
function drawDailyBoard(pulse) {
  if (!dailyCtx) return;
  const c = dailyCtx, w = 256, h = 192;
  c.fillStyle = '#0c1730'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#f2bb48'; c.font = '800 22px sans-serif'; c.textAlign = 'center'; c.fillText(window.LpT ? window.LpT('ĐIỂM DANH') : 'ĐIỂM DANH', w / 2, 34);
  for (let i = 0; i < 7; i++) {
    const isAct = i === 3;
    const rad = isAct ? 14 + pulse * 3 : 13;
    if (isAct) { c.fillStyle = 'rgba(255,224,120,' + (0.25 + pulse * 0.35).toFixed(2) + ')'; c.beginPath(); c.arc(30 + i * 33, 104, rad + 6, 0, 7); c.fill(); }
    c.fillStyle = i < 4 ? '#f2bb48' : '#2a3a5c'; c.beginPath(); c.arc(30 + i * 33, 104, rad, 0, 7); c.fill();
  }
  if (dailyTex) dailyTex.needsUpdate = true;
}
(function daily() {
  const g = new THREE.Group(), s = STATIONS[5];
  const cvD = document.createElement('canvas'); cvD.width = 256; cvD.height = 192;
  dailyCtx = cvD.getContext('2d');
  dailyTex = new THREE.CanvasTexture(cvD); dailyTex.colorSpace = THREE.SRGBColorSpace; dailyTex.anisotropy = 4;
  drawDailyBoard(0);
  g.add(gem(new THREE.BoxGeometry(2.0, 1.45, .1), gold, 0, 2.6, 0));
  const scr = dailyScr = gem(new THREE.PlaneGeometry(1.86, 1.32), new THREE.MeshBasicMaterial({map: dailyTex}), 0, 2.6, .08);
  scr.userData.dyn = true; g.add(scr);
  place(g, s);
})();
(function friends() {
  const g = new THREE.Group(), s = STATIONS[6], sofa = M(0x7a1f3d, {roughness: .9});
  g.add(gem(new THREE.BoxGeometry(2.4, .5, .95), sofa, 0, .3, 0));
  g.add(gem(new THREE.BoxGeometry(2.4, .75, .28), sofa, 0, .85, -.42));
  g.add(gem(new THREE.BoxGeometry(.28, .7, .95), sofa, -1.15, .6, 0)); g.add(gem(new THREE.BoxGeometry(.28, .7, .95), sofa, 1.15, .6, 0));
  g.add(gem(new THREE.CylinderGeometry(.4, .4, .06, 20), gold, 1.9, .55, .5)); g.add(gem(new THREE.CylinderGeometry(.05, .05, .55, 8), gold, 1.9, .27, .5));
  place(g, s);
})();
(function board() {            // cúp vàng trên bệ; phòng đêm dựng lại ở do-vat.js, khối này còn làm vùng chạm
  const g = new THREE.Group(), s = STATIONS.find(k => k.id === 'board'), B = (geo, c, y) => { const o = gem(geo, new THREE.MeshBasicMaterial({color: c, toneMapped: false}), 0, y, 0); o.userData.dyn = true; g.add(o); return o; };
  B(new THREE.CylinderGeometry(.5, .56, .14, 24), 0xd9a53a, .07); B(new THREE.CylinderGeometry(.4, .42, .8, 20), 0x1a2d5c, .52); B(new THREE.CylinderGeometry(.46, .46, .06, 24), 0xf2bb48, .94);
  B(new THREE.CylinderGeometry(.1, .2, .3, 16), 0xd9a53a, 1.1); B(new THREE.CylinderGeometry(.36, .14, .6, 24), 0xf2bb48, 1.52); B(new THREE.TorusGeometry(.44, .04, 8, 28), 0xd9a53a, 1.6);
  place(g, s);
})();
(function slice() {            // dưa hấu bổ đôi, lưỡi vàng cắm chéo trên thớt; phòng đêm dựng lại ở do-vat.js, khối này còn làm vùng chạm
  const g = new THREE.Group(), s = STATIONS.find(k => k.id === 'slice'), B = (geo, c, x, y, z = 0) => { const o = gem(geo, new THREE.MeshBasicMaterial({color: c, toneMapped: false}), x, y, z); o.userData.dyn = true; g.add(o); return o; };
  B(new THREE.CylinderGeometry(.66, .74, .62, 28), 0x1a1210, 0, .31); B(new THREE.CylinderGeometry(.72, .72, .05, 28), 0xd9a53a, 0, .64);
  for (const x of [-1, 1]) B(new THREE.SphereGeometry(.42, 20, 14), 0x2f7a34, x * .36, .95); B(new THREE.BoxGeometry(.07, 1.5, .03), 0xf2bb48, .1, 1.25, .1).rotation.z = -.6;
  g.scale.setScalar(.78); place(g, s);
})();
(function roe() {              // tổ trứng; phòng đêm dựng lại ở do-vat.js, khối này làm vùng chạm
  const g = new THREE.Group(), s = STATIONS.find(k => k.id === 'roe'), B = (geo, c, y) => { const o = gem(geo, new THREE.MeshBasicMaterial({color: c, toneMapped: false}), 0, y, 0); o.userData.dyn = true; g.add(o); };
  B(new THREE.CylinderGeometry(.2, .46, .7, 20), 0x1a2d5c, .35); B(new THREE.CylinderGeometry(.66, .3, .34, 24), 0xd9a53a, .84); B(new THREE.SphereGeometry(.52, 18, 12).scale(1, .5, 1), 0x4fe0d0, 1.02);
  place(g, s);
})();
let eventsStar, gearSpin;
(function events() {
  const g = new THREE.Group(), s = STATIONS[7];
  g.add(gem(new THREE.CylinderGeometry(.62, .62, .14, 24), gold, 0, .07, 0));
  g.add(gem(new THREE.CylinderGeometry(.48, .48, .92, 20), M(0x102248, {roughness: .45}), 0, .58, 0));
  g.add(gem(new THREE.BoxGeometry(.88, .76, .88), M(0xa01c38, {roughness: .4}), 0, 1.52, 0));
  g.add(gem(new THREE.BoxGeometry(.92, .14, .92), gold, 0, 1.92, 0));
  eventsStar = gem(new THREE.OctahedronGeometry(.22, 0), M(0xffe69a, {emissive: 0xf2bb48, emissiveIntensity: 1.6, roughness: .2}), 0, 2.38, 0);
  eventsStar.userData.dyn = true; g.add(eventsStar);
  place(g, s);
})();
(function settings() {
  const g = new THREE.Group(), s = STATIONS.find(k => k.id === 'settings');
  g.add(gem(new THREE.CylinderGeometry(.58, .58, .14, 24), gold, 0, .07, 0));
  g.add(gem(new THREE.CylinderGeometry(.42, .42, .84, 20), M(0x102248, {roughness: .45}), 0, .54, 0));
  gearSpin = new THREE.Group(); gearSpin.position.set(0, 1.52, 0);
  const ring = gem(new THREE.TorusGeometry(.36, .08, 10, 24), gold); ring.userData.dyn = true; gearSpin.add(ring);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const t = gem(new THREE.BoxGeometry(.12, .14, .09), gold, Math.cos(a) * .45, Math.sin(a) * .45, 0);
    t.rotation.z = a; t.userData.dyn = true; gearSpin.add(t);
  }
  const hub = gem(new THREE.CylinderGeometry(.16, .16, .1, 14).rotateX(Math.PI / 2), M(0x0c1730)); hub.userData.dyn = true; gearSpin.add(hub);
  g.add(gearSpin);
  place(g, s);
})();

/* Vòng quay may mắn: vẽ bằng vật liệu không cần đèn (Basic) vì phòng dùng ánh sáng nướng sẵn; tự quay chậm */
let luckyWheel; const luckyMats = [];
(function lucky() {
  const g = new THREE.Group(), s = STATIONS.find(k => k.id === 'lucky');
  const B = (c, o = {}) => { const m = new THREE.MeshBasicMaterial(Object.assign({color: c, toneMapped: false}, o)); luckyMats.push({m, c: m.color.clone()}); return m; };
  const dyn = o => { o.userData.dyn = true; return o; };
  const face = canvasTex(512, 512, (c, w, h) => {
    const cols = ['#c8203c', '#f2bb48', '#5b2fb8', '#f2bb48', '#c8203c', '#f2bb48', '#1d6fb8', '#f2bb48'];
    for (let i = 0; i < 8; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, w / 2, i * Math.PI / 4, (i + 1) * Math.PI / 4); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(255,240,190,.9)'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.cos(a) * w / 2, h / 2 + Math.sin(a) * h / 2); c.stroke(); }
    c.fillStyle = '#fff3c2'; c.font = '800 44px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    ['+3', '+1', '5K', '+2', '+1', '10K', '+5', '+8'].forEach((t, i) => { const a = (i + .5) * Math.PI / 4; c.save(); c.translate(w / 2 + Math.cos(a) * 170, h / 2 + Math.sin(a) * 170); c.rotate(a + Math.PI / 2); c.fillText(t, 0, 0); c.restore(); });
    const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  });
  g.add(dyn(gem(new THREE.CircleGeometry(1.15, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: 0x4a0f1e, toneMapped: false}), 0, .015, 0)));
  const ring = dyn(gem(new THREE.RingGeometry(1.1, 1.17, 48).rotateX(-Math.PI / 2), B(0xf2bb48, {side: THREE.DoubleSide}), 0, .02, 0)); g.add(ring);
  g.add(dyn(gem(new THREE.CylinderGeometry(.5, .6, .14, 24), B(0xd9a53a), 0, .07, 0)));
  g.add(dyn(gem(new THREE.CylinderGeometry(.2, .26, 1.0, 16), B(0x1a2d5c), 0, .62, 0)));
  g.add(dyn(gem(new THREE.BoxGeometry(.16, .9, .12), B(0x8a6a22), -.62, .5, -.3)));   // hai chân đỡ trục
  g.add(dyn(gem(new THREE.BoxGeometry(.16, .9, .12), B(0x8a6a22), .62, .5, -.3)));
  luckyWheel = new THREE.Group(); luckyWheel.position.set(0, 1.45, -.3); g.add(luckyWheel);
  const disc = dyn(gem(new THREE.CylinderGeometry(.82, .82, .16, 48), B(0xffffff, {map: face}), 0, 0, 0)); disc.rotation.x = Math.PI / 2; disc.rotation.y = 0;
  luckyWheel.add(disc);
  luckyWheel.add(dyn(gem(new THREE.TorusGeometry(.84, .07, 10, 48), B(0xf2bb48), 0, 0, 0)));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; luckyWheel.add(dyn(gem(new THREE.SphereGeometry(.05, 8, 6), B(0xfff3b8), Math.cos(a) * .84, Math.sin(a) * .84, .1))); }
  luckyWheel.add(dyn(gem(new THREE.CylinderGeometry(.1, .1, .22, 14).rotateX(Math.PI / 2), B(0xf2bb48), 0, 0, .03)));
  const pt = dyn(gem(new THREE.ConeGeometry(.11, .26, 4), B(0xff4d5e), 0, 1.42 + .05, -.3 + .1)); pt.rotation.z = Math.PI; g.add(pt);   // kim chỉ phía trên
  place(g, s);
})();

/* ---------- làm sáng (highlight) ---------- */
// mỗi vật thể lưu màu phát sáng gốc rồi cộng thêm màu vàng khi đang được chỉ vào
const hlMeshes = new Map();
stationObjs.forEach(g => { const list = []; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive) list.push({m: o.material, e: o.material.emissive.clone(), i: o.material.emissiveIntensity}); }); hlMeshes.set(g.userData.id, list); });
let hl = null;
const hlAmt = {};                  // độ sáng từng khu (mượt)
function setHL(id) {
  if (id === hl) return; hl = id; if (id && window.LumaSound && mode === 'idle') LumaSound.hover();
  const s = id && STATIONS.find(k => k.id === id);
  $('name').innerHTML = s ? s.name + '<small>' + s.tag + '</small>' : '<small></small>';
  $('name').classList.toggle('on', !!s);
}
const GLOW = new THREE.Color(0xffc860);
function applyHL(dt, tt) {
  for (const s of STATIONS) {
    const tgt = s.id === hl ? 1 : 0, a = hlAmt[s.id] || 0, n = a + (tgt - a) * Math.min(1, dt * 12); hlAmt[s.id] = n;
    const pulse = .75 + .25 * Math.sin(tt * 6);
    const bm = bakedBy[s.id]; if (bm) bm.material.color.setScalar(1 + n * .9 * pulse);
    if (s.id === 'lucky') luckyMats.forEach(r => r.m.color.copy(r.c).multiplyScalar(1 + n * .6 * pulse));
    (hlMeshes.get(s.id) || []).forEach(r => { r.m.emissive.copy(r.e).lerp(GLOW, n * .85 * pulse * (r.k || 1)); r.m.emissiveIntensity = Math.max(r.i, .6) + n * 1.2 * (r.k || 1); });
  }
  glowRings.forEach(r => { const a = hlAmt[r.userData.id] || 0; r.material.opacity = a * .9 + (phong ? 0 : 1 - a) * (.1 + .08 * Math.sin(tt * 2 + r.position.x)); r.scale.setScalar(1 + a * .15 + .03 * Math.sin(tt * 3)); });
}

/* ---------- màn chờ (hình, tiến độ và cảnh mở cửa nằm trong index.html, LpCho): ở đây chỉ báo phần dựng phòng, xoay mẹo, và gọi mở cửa khi phòng nhìn được ---------- */
const loaderEl = $('loader'), ldTip = $('ldTip');
const LD_TIPS = [
  'Mẹo: Chạm trực tiếp vào đồ vật hoặc nhãn nổi để vào nhanh từng khu.',
  'Mẹo: Vàng chung LUMA Plaza kiếm từ Điểm danh, Blocks, Swim, Reef và Card.',
  'Mẹo: Trong LUMA Blocks, bấm nút vàng Thả để hạ khối tức thì và giữ nhịp combo.',
  'Mẹo: Nuôi cá trong LUMA Reef để mở kỹ năng đặc biệt khi bơi trong LUMA Swim.',
  'Mẹo: Đăng nhập Google trong Cài đặt để đồng bộ ví Vàng & Bạn bè trên mọi máy.'
];
let ldTipIdx = 0, ldTipT = null, ldDone = false;
if (ldTip) ldTipT = setInterval(() => { if (ldDone) return; ldTipIdx = (ldTipIdx + 1) % LD_TIPS.length; ldTip.classList.add('doi'); setTimeout(() => { ldTip.textContent = LD_TIPS[ldTipIdx]; ldTip.classList.remove('doi'); }, 300); }, 4200);
const ldState = {glb: 0, tS: 0, tP: 0, compiled: 0, panel: 0};
function updateLoader() { LpCho.toi('room.glb', ldState.glb); LpCho.toi('bake_shell.webp', ldState.tS); LpCho.toi('dung', ldState.compiled); LpCho.toi('bang', ldState.panel); }
function warm2DAssets() {
  const go = () => ['../img/zone-blocks.webp?v=2', '../img/zone-swim.webp?v=2', '../img/zone-bonbon.webp?v=2', '../img/zone-slice.webp?v=2', '../img/zone-roe.webp', '../img/hero-reef.jpg'].forEach(u => { const im = new Image(); im.src = u; });
  if (window.requestIdleCallback) requestIdleCallback(go, {timeout: 2000}); else setTimeout(go, 900);
}
// phòng đã sẵn sàng để nhìn: màn chuyển cảnh (kit/scene.js) chờ hứa này rồi mới mở; cảnh bay chỉ bắt đầu khi người chơi thật sự thấy phòng
let phongXong; const phongSan = new Promise(r => { phongXong = r; }), denTuCanh = !!(window.LumaScene && LumaScene.covering);
if (denTuCanh) { LumaScene.wait(phongSan); if (loaderEl) { loaderEl.classList.add('off'); loaderEl.style.display = 'none'; } }
const khiThay = fn => denTuCanh ? LumaScene.opened(fn) : phongSan.then(fn);
let ngungVe = false; addEventListener('lumakin', () => { ngungVe = true; }); addEventListener('lumamo', () => { ngungVe = false; });      // đã phủ kín để sang game: thôi vẽ, nhường máy cho trang mới
function hideLoader() {
  if (ldDone) return; ldDone = true; performance.mark('s3-xong'); clearInterval(ldTipT); Object.keys(ldState).forEach(k => ldState[k] = 1);
  if (loaderEl && !loaderEl.classList.contains('off')) {
    setTimeout(() => { loaderEl.style.display = 'none'; }, LpCho.xong(reduced));
    setTimeout(phongXong, reduced ? 0 : 300);            // cửa hé rồi camera mới bước vào
  } else { LpCho.xong(true); phongXong(); }      // từ game về, màn chờ đã giấu sẵn: vẫn phải tắt bộ đếm 25 giây trong index.html, không thì nó đá sang Sảnh 2D
  warm2DAssets();
}
function tryFinishLoader() {
  if (ldState.compiled && (ldState.panel || ldWaitExpired)) hideLoader();
}
let ldWaitExpired = denTuCanh;                  // vào từ game: không bắt lớp phủ chờ khung bảng Plaza
setTimeout(() => { ldWaitExpired = true; tryFinishLoader(); }, 3200);
setTimeout(hideLoader, 12000);      // chốt an toàn khi mạng hỏng; bình thường mở ngay lúc phòng xong

/* ---------- phòng nướng sáng từ Blender (room/room.glb + 2 ảnh nướng); chờ đủ 2 texture rồi biên dịch shader sẵn ---------- */
const bakedBy = {};
(function loadBaked() {
  if (Q.has('whitebox')) { ldState.glb = ldState.tS = ldState.tP = ldState.compiled = 1; updateLoader(); return tryFinishLoader(); }
  const tl = new THREE.TextureLoader();
  // giải mã ảnh ngoài luồng chính (ảnh nướng lớn, giải mã lúc nạp lên GPU làm đứng hình ~0,3 giây); máy không có thì nạp kiểu thường
  const loadTex = (u, key) => new Promise((res, rej) => {
    if (!window.createImageBitmap) return rej();
    new THREE.ImageBitmapLoader().setOptions({premultiplyAlpha: 'none', colorSpaceConversion: 'none'}).load(u, bm => { const t = new THREE.Texture(bm); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; ldState[key] = 1; updateLoader(); res(t); }, undefined, rej);
  }).catch(() => loadTexThuong(u, key));
  const loadTexThuong = (u, key) => new Promise(res => {
    const t = tl.load(u, () => { ldState[key] = 1; updateLoader(); res(t); }, undefined, () => { ldState[key] = 1; res(t); });
    t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  });
  updateLoader();
  const choTai = Promise.all([loadTex('./room/bake_shell.webp?v=91', 'tS'), CU ? null : import('./phong.js?v=11').catch(e => { console.warn('Không nạp được phong.js, dùng phòng cũ', e); return null; })]);      // tải song song với mô hình
  new GLTFLoader().load('./room/room.glb?v=91', gltf => {
    performance.mark('s3-glb'); ldState.glb = 1; updateLoader();
    choTai.then(async ([tS, mau]) => {
      const tP = mau ? (ldState.tP = 1, null) : await loadTex('./room/bake_props.webp?v=91', 'tP');
      performance.mark('s3-anh+ma'); const boDi = [];
      gltf.scene.traverse(o => {
        if (!o.isMesh) return;
        const nm = o.name.replace(/\.?\d+$/, '');       // Blender thêm đuôi .001
        if (mau && nm !== 'shell') { boDi.push(o); return; }        // phòng mới dựng lại đồ vật bằng mã
        o.material = new THREE.MeshBasicMaterial({map: nm === 'shell' ? tS : tP, toneMapped: false});
        if (nm !== 'shell') bakedBy[nm] = o;
      });
      fishes.forEach(f => f.traverse(o => o.userData.dyn = true));
      scene.traverse(o => {                           // ẩn khối dựng tạm, chỉ giữ phần động: kính, cá, màn hình, vòng sáng
        if (o.isLight && !o.isHemisphereLight) o.visible = false;
        if (o.isMesh && !o.userData.dyn && !o.material.transparent && !o.material.isMeshBasicMaterial) o.visible = false;
      });
      chand.visible = false; scene.add(gltf.scene);
      boDi.forEach(o => { o.removeFromParent(); o.geometry.dispose(); });
      if (mau) {
        if (Q.get('beca') === 'mau') beMau = mau.MAU; const beCa = docBeCa(); beKhoa = JSON.stringify(beCa); const t0 = performance.now(); phong = await mau.dungPhong({renderer, scene, camera, STATIONS, room: gltf.scene, stationObjs, giuLai: [blocksScr, dailyScr], dong: {fishes, bonbonChand, gearSpin, luckyWheel, eventsStar}, motes, RW, Z_BACK, Z_FRONT, be: boBe(), beCa}); if (Q.has('fps')) console.info('dung phong ' + Math.round(performance.now() - t0) + ' ms: ' + phong.moc.join(' · '));
        phong.noiThat(boNoiThat()); datThu(); lamMoiBe();
        try { bien = (await import('./bien-hieu.js?v=2')).dungBien({scene, env: phong.env, giau: phong.giau, Z_BACK}); datBien(); } catch (e) { console.warn('Không nạp được bien-hieu.js', e); }
        document.body.classList.add('dem'); Object.assign(TAGS, TAGS_DEM); refreshTags(); drawBlocksScreen(0);
      }
      document.body.classList.add('baked');
      updateLoader();
      performance.mark('s3-dung'); const nhip = () => new Promise(r => setTimeout(r, 30));
      const hien = {traverse: f => scene.traverseVisible(f), traverseVisible() {}};      // chỉ biên dịch thứ đang hiện: three mặc định làm cả khối cũ đang ẩn, tốn thêm 1,5 giây ở máy yếu
      const dich = rt => { renderer.setRenderTarget(rt || null); const p = renderer.compileAsync(hien, camera, scene); renderer.setRenderTarget(null); return p; };      // gương dùng bộ shader riêng (không chỉnh màu cuối)
      (async () => {                                   // chia việc nặng của GPU ra từng nhịp: shader biên dịch nền, mỗi nhịp nạp một ảnh
        try { await Promise.race([Promise.all([dich(), phong && !lite && dich(phong.guong)]), new Promise(r => setTimeout(r, 3000))]); performance.mark('s3-shader'); for (const t of [tS, tP].filter(Boolean)) { await nhip(); renderer.initTexture(t); } await nhip(); if (phong) phong.veGuong(lite); renderer.render(scene, camera); } catch (_) {}
        performance.mark('s3-ve1'); ldState.compiled = 1; updateLoader();
        setTimeout(() => { ldWaitExpired = true; tryFinishLoader(); }, 1200);
        tryFinishLoader();
      })();
    });
  }, ev => {
    if (ev && ev.total) { ldState.glb = Math.min(.98, ev.loaded / ev.total); updateLoader(); }
  }, e => { console.warn('Không nạp được phòng nướng sáng, dùng bản khối', e); ldState.glb = ldState.tS = ldState.tP = ldState.compiled = 1; hideLoader(); });
})();

/* bụi vàng lơ lửng nhẹ (1 lệnh vẽ, tự tắt khi máy yếu) */
const motes = (() => {
  const cnt = 36, pos = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) { pos[i * 3] = (Math.random() - .5) * (RW - 1); pos[i * 3 + 1] = .6 + Math.random() * 4.5; pos[i * 3 + 2] = Z_BACK + 1 + Math.random() * (DEPTH - 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({color: 0xffe49a, size: .09, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending}));
  p.userData.dyn = true; scene.add(p); return p;
})();

/* ---------- chọn bằng ngón tay / chuột ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = v3();
function trenNhan(x, y) {
  let gan = null, gd = 1e9;                                    // đang chạm lên nhãn = đúng khu đó (nhãn nằm trên vật thể, chỗ sát mép màn hình bị kẹp vẫn trúng); hai nhãn sát nhau thì lấy cái gần ngón tay hơn
  for (const k of STATIONS) { const e = tagEls[k.id], t = (phong ? e.firstChild : e).getBoundingClientRect(), le = phong ? Math.max(0, 22 - t.width / 2) : 0;   // phòng đêm giấu chữ nên chỉ tính biểu tượng, nới cho đủ 44px
    if (x >= t.left - le && x <= t.right + le && y >= t.top - le && y <= t.bottom + le) { const d = Math.hypot(x - (t.left + t.right) / 2, y - (t.top + t.bottom) / 2); if (d < gd) { gd = d; gan = k.id; } } }
  return gan;
}
function pick(x, y) {
  const r = cv.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  const nhan = trenNhan(x, y);
  if (nhan) return nhan;
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(stationObjs, true)[0];
  if (hit) { let o = hit.object; while (o && !o.userData.id) o = o.parent; if (o) return o.userData.id; }
  let best = null, bd = 52;                                    // không trúng khối: lấy khu có tâm gần nhất trong ~52px (món nhỏ vẫn dễ chỉ)
  for (const s of STATIONS) { tmp.set(s.x, s.y || 1.0, s.z).project(camera); const px = (tmp.x + 1) / 2 * r.width + r.left, py = (1 - tmp.y) / 2 * r.height + r.top; const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = s.id; } }
  return best;
}
let pt = null, hideT;
cv.addEventListener('pointerdown', e => {
  if (mode !== 'idle') return; cv.setPointerCapture(e.pointerId); clearTimeout(hideT);
  const vat = thu && !trenNhan(e.clientX, e.clientY) ? thu.trung(e.clientX, e.clientY, camera, cv.getBoundingClientRect()) : null;       // chạm thú nuôi: nó phản ứng, không mở khu bên dưới
  pt = {id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, vat}; setHL(vat ? null : pick(e.clientX, e.clientY)); hideHint();
});
let tiltTX = 0, tiltTY = 0, tiltX = 0, tiltY = 0;
cv.addEventListener('pointermove', e => {
  if (mode !== 'idle') return;
  const r = cv.getBoundingClientRect();
  tiltTX = ((e.clientX - r.left) / r.width - .5) * .45;
  tiltTY = ((e.clientY - r.top) / r.height - .5) * .22;
  if (pt && pt.id === e.pointerId) { if (Math.hypot(e.clientX - pt.x, e.clientY - pt.y) > 10) pt.moved = true; setHL(pt.vat && !pt.moved ? null : pick(e.clientX, e.clientY)); }
  else if (e.pointerType === 'mouse') setHL(pick(e.clientX, e.clientY));      // di chuột trên máy tính: sáng theo con trỏ
});
cv.addEventListener('pointerleave', e => { tiltTX = 0; tiltTY = 0; if (e.pointerType === 'mouse' && !pt) setHL(null); });
const up = e => {
  if (!pt || pt.id !== e.pointerId) return;
  const p = pt; pt = null;
  if (p.vat && !p.moved) { if (e.type === 'pointerup' && mode === 'idle') { thu.vui(p.vat); docCalm(); if (window.LumaSound) LumaSound.hover(); } return setHL(null); }
  if (e.type === 'pointerup' && !p.moved && hl && mode === 'idle') { const s = STATIONS.find(k => k.id === hl); enter(s); }
  else if (e.pointerType !== 'mouse') hideT = setTimeout(() => setHL(null), 500);        // kéo rồi nhả: không vào, chỉ tắt sáng
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
const sr = $('sr');            // danh sách nút cho bàn phím và trình đọc màn hình
STATIONS.forEach(s => { const b = document.createElement('button'); b.textContent = s.name; b.onclick = () => { if (mode === 'idle') enter(s); }; b.onfocus = () => setHL(s.id); b.onblur = () => setHL(null); sr.appendChild(b); });
let toastT; function toast(t, ms = 1600) { toastEl.textContent = t; toastEl.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => toastEl.style.opacity = 0, ms); }
const hint = $('hint'); let hintGone = false; const hideHint = () => { if (!hintGone) { hintGone = true; hint.style.opacity = 0; } };
setTimeout(hideHint, 5000);

/* ---------- camera ---------- */
let tagSig = '', mode = 'idle', anim = null, idleMix = 1, curBx = 0, curBy = 0;                 // idle | fly | out
const camPos = CAM_POS.clone(), camLook = CAM_LOOK.clone();
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const ease5 = t => t < .5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
const easeIO = t => t * t * t * (t * (t * 6 - 15) + 10);   // smootherstep: êm cả lúc bắt đầu lẫn kết thúc
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeOut4 = t => 1 - Math.pow(1 - t, 4);
const fadeTo = (col, op, ms) => { fade.style.background = col; fade.style.transition = 'opacity ' + ms + 'ms ease'; fade.style.opacity = op; };
function run(dur, tick, done) { anim = {t0: performance.now(), dur: (reduced ? Math.min(dur, 250) : dur) * SLOW, tick, done}; }

function endPose(s) {             // điểm đến + điểm nhìn trung gian theo kiểu từng khu (dir hướng ra xa người xem)
  const d = s.dir, base = s.pos.clone();
  switch (s.fx) {
    case 'up':     return {pos: base.clone().addScaledVector(d, -2.9).setY(1.5), look: base.clone().setY(.95), fov: 46};
    case 'glass':  return {pos: base.clone().addScaledVector(d, -2.4).setY(1.7), look: base.clone().setY(1.65), fov: 42};
    case 'screen': return {pos: base.clone().addScaledVector(d, -2.4).setY(1.55), look: base.clone().setY(1.55), fov: 40};
    case 'dive':   return {pos: base.clone().addScaledVector(d, -2.5).setY(1.7), look: base.clone().setY(1.5), fov: 46};
    case 'chem':   return {pos: base.clone().addScaledVector(d, -2.3).setY(2.5), look: base.clone().setY(.95), fov: 44};
    case 'rise':   return {pos: base.clone().addScaledVector(d, -3.4).setY(2.6), look: base.clone().setY(s.y), fov: 44};
    default:       return {pos: base.clone().addScaledVector(d, -3.0).setY(1.6), look: base.clone().setY(1.5), fov: 46};
  }
}
function finalPose(s) {           // điểm sát cuối cùng của cú lao camera vào từng khu
  const d = s.dir, base = s.pos.clone(), fx = s.fx;
  if (fx === 'up')     return {pos: base.clone().addScaledVector(d, -1.5).setY(1.2), look: base.clone().setY(4.6), fov: 46};
  if (fx === 'glass')  return {pos: base.clone().addScaledVector(d, -.85).setY(1.7), look: base.clone().setY(1.65), fov: 34};
  if (fx === 'screen') return {pos: base.clone().addScaledVector(d, -.78).setY(1.55), look: base.clone().setY(1.55), fov: 22};
  if (fx === 'dive')   return {pos: base.clone().setY(2.6), look: base.clone().setY(-1), fov: 46};
  if (fx === 'chem')   return {pos: base.clone().addScaledVector(d, -.75).setY(1.75), look: base.clone().setY(.85), fov: 36};
  if (fx === 'rise')   return {pos: base.clone().addScaledVector(d, -.9).setY(s.y - .15), look: base.clone().setY(s.y + .05), fov: 30};
  return {pos: base.clone().addScaledVector(d, -1.8).setY(1.5), look: base.clone().setY(1.5), fov: 46};
}
/* Lần đầu tới một khu: cảnh bay đầy đủ. Các lần sau: khoảng 1,2 giây (Đợt C). Nhớ theo máy, lượt vào và lượt ra tính riêng. */
const daBay = (() => { try { return JSON.parse(localStorage.getItem('lpDaBay') || '{}') || {}; } catch (_) { return {}; } })();
function nhipBay(khoa, day) { const quen = daBay[khoa]; if (!quen) { daBay[khoa] = 1; try { localStorage.setItem('lpDaBay', JSON.stringify(daBay)); } catch (_) {} } return quen ? 1200 : day; }
function enter(s) {
  if (window.LumaSound) LumaSound.pick();
  if (s.panel) return openPanel(s.panel);
  if (s.id === 'reef' && beViec) { try { localStorage.setItem('lpReefCua', 'canh'); } catch (e) {} }      // bể đang cần chăm: cửa Reef đứng sẵn ở Bể Cảnh
  mode = 'fly'; bayVao = s.id; hideHint(); document.body.classList.add('busy');
  // Bắt đầu từ đúng vị trí mắt hiện tại (kể cả độ thở/nghiêng) để không bị giật 1 khung
  const P0 = camPos.clone().add(v3(curBx, curBy, 0)), L0 = camLook.clone();
  curBx = 0; curBy = 0; idleMix = 0; camPos.copy(P0);
  const E = endPose(s), F = finalPose(s);
  const C1 = P0.clone().lerp(E.pos, .5).add(v3(0, -.5, 0)), fov0 = camera.fov;
  const dur = nhipBay(s.id, s.fx === 'up' ? 2600 : 2400), hop = (s.live || s.go) && !STAY; let hopped = false;
  if (hop && LumaScene.prep) LumaScene.prep(s.url);                          // vẽ sẵn lớp phủ trước khi camera chạy, lúc phủ khỏi khựng
  run(dur, u => {                                        // 1 đường cong Bezier bậc 3 liên tục — không khựng giữa chừng
    const t = easeIO(u), a = 1 - t, a2 = a * a, t2 = t * t;
    camPos.set(0, 0, 0)
      .addScaledVector(P0, a2 * a)
      .addScaledVector(C1, 3 * a2 * t)
      .addScaledVector(E.pos, 3 * a * t2)
      .addScaledVector(F.pos, t2 * t);
    const tl = s.fx === 'up' ? Math.pow(t, 1.35) : easeOut(u);
    camLook.copy(L0).lerp(E.look, Math.min(1, tl * 1.4)).lerp(F.look, tl);
    camera.fov = fov0 + (F.fov - fov0) * t; camera.updateProjectionMatrix();
    if (u > .78) { if (hop) { if (!hopped) { hopped = true; try { if (s.live) sessionStorage.setItem('lpEnter', s.id); } catch (_) {} LumaScene.go(s.url); } } else fadeTo(s.fade, easeOut(Math.min(1, (u - .78) / .22)), 0); }   // màn chất liệu của game phủ lên lúc camera còn đang lao tới
  }, () => {
    if (hop) return;
    fade.style.opacity = 1;
    toast(s.live ? 'Đã vào ' + s.name + ' (chế độ thử, không chuyển trang)' : (s.note || s.name));
    setTimeout(() => leave(s, F.pos, F.look), 900);
  });
}
function leave(s, fromPos, fromLook) {               // lùi ra theo đường cong Bezier mượt về khung nhìn phòng
  const P0 = fromPos.clone(), L0 = fromLook.clone(), f0 = camera.fov;
  const Cback = P0.clone().lerp(CAM_POS, .5).add(v3(0, .9, .6));
  if (!denTuCanh || fade.style.opacity !== '0') fadeTo(s.fade, 0, reduced ? 100 : 900);
  run(nhipBay('ra-' + s.id, 2300), u => {
    const t = easeIO(u), a = 1 - t;
    camPos.set(0, 0, 0).addScaledVector(P0, a * a).addScaledVector(Cback, 2 * a * t).addScaledVector(CAM_POS, t * t);
    camLook.lerpVectors(L0, CAM_LOOK, t);
    camera.fov = f0 + (BASE_FOV - f0) * t; camera.updateProjectionMatrix();
  }, () => { mode = 'idle'; setHL(null); document.body.classList.remove('busy'); });
}
// vào trang từ game về: ?from=poker (hoặc cờ lpExit) thì ẩn màn tải ngay và lướt mượt từ đúng khu đó ra
try { sessionStorage.setItem('lpSanh', '3d'); } catch (_) {}      // từ game về thì về lại phòng 3D (index.html đọc)
// ?open=settings|friends|quests… hoặc ?chat=MÃ: mở bảng ngay trong phòng, bỏ cảnh lướt
const MOBANG = Q.get('chat') && /^[A-Z0-9]{8}$/.test(Q.get('chat')) ? 'chat:' + Q.get('chat') : ({quests: 'events'})[Q.get('open')] || Q.get('open');
(function intro() {
  let from = Q.get('from'); try { from = from || sessionStorage.getItem('lpExit'); sessionStorage.removeItem('lpExit'); } catch (_) {}
  if (MOBANG) return;
  const s = STATIONS.find(k => k.id === from);
  if (s) {
    mode = 'out'; idleMix = 0; document.body.classList.add('busy'); const E = endPose(s); camPos.copy(E.pos); camLook.copy(E.look); camera.fov = E.fov; camera.updateProjectionMatrix();
    fade.style.transition = 'none'; fade.style.background = s.fade; fade.style.opacity = denTuCanh ? 0 : 1;       // có lớp phủ rồi thì không cần thêm màn màu
    khiThay(() => leave(s, E.pos, E.look));
    return;
  }
  if (!reduced) {
    const startP = CAM_POS.clone().add(v3(0, 1.3, 1.6));
    camPos.copy(startP); idleMix = 0;
    khiThay(() => { if (mode === 'idle' || mode === 'panel') run(950, u => { camPos.lerpVectors(startP, CAM_POS, easeOut4(u)); }); });
  }
})();

/* ---------- vòng lặp, đo FPS, tự co độ phân giải ---------- */
const MAXDPR = Math.min(devicePixelRatio || 1, 2); let scale = Math.min(MAXDPR, 1.5);
function resize() {
  const w = wrap.clientWidth, h = wrap.clientHeight; renderer.setPixelRatio(scale); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  datBien();
}
/* chữ LUMA PLAZA nằm giữa hai đường phào. Thanh trên che mất (màn thấp 360×640, máy có tai thỏ) thì đẩy cả cảnh xuống vừa đủ hở, tối đa 5,5% chiều cao vì đáy phòng còn trống; vẫn thiếu mới hạ chữ */
function datBien() {
  if (!bien) return; const w = wrap.clientWidth, h = wrap.clientHeight, che = $('top').getBoundingClientRect().bottom - wrap.getBoundingClientRect().top + 9, c = new THREE.PerspectiveCamera(BASE_FOV, w / h, .1, 80), q = v3();
  c.position.copy(CAM_POS); c.lookAt(CAM_LOOK); c.updateMatrixWorld();
  const dinh = y => (1 - q.set(0, y + bien.cao, bien.nhom.position.z).project(c).y) / 2 * h; let y = bien.y0;
  const day = Math.round(Math.max(0, Math.min(h * .055, che - dinh(y))));
  while (y > 4 && dinh(y) + day < che) y -= .04;
  bien.nhom.position.y = y; if (day) camera.setViewOffset(w, h, 0, -day, w, h); else camera.clearViewOffset(); tagSig = '';
}
new ResizeObserver(resize).observe(wrap); resize();
const fpsEl = $('fps'), showFps = Q.has('fps');
let last = performance.now(), acc = 0, frames = 0, worst = 0, fpsT = performance.now(), slow = 0, fast = 0, lastDraw = 0, lite = Q.has('nhe'), liteN = 0;   // lite: máy quá yếu, độ nét đã xuống đáy mà vẫn chậm → vẽ 30 khung/giây và tắt màn hình động trong phòng
function frame(now) {
  requestAnimationFrame(frame);
  if (ngungVe || (!ldState.compiled && !ldDone)) { last = now; frame.p = 0; return; }      // phòng chưa nạp xong hoặc đã bị phủ kín: vẽ chỉ tốn GPU
  const settled = (mode === 'idle' || mode === 'panel') && !pt && !hl && Object.values(hlAmt).every(v => v < .01);
  if ((settled || lite) && now - lastDraw < 33) return;             // đứng yên: hạ còn ~30 khung/giây cho đỡ pin
  const dt = Math.min(.05, (now - last) / 1000); last = now; lastDraw = now;
  if (anim) { const u = Math.min(1, (now - anim.t0) / anim.dur); anim.tick(u); if (u >= 1) { const dn = anim.done; anim = null; dn && dn(); } }
  const tt = now / 1000;
  applyHL(dt, tt);
  fishes.forEach(f => { const d = f.userData, a = tt * d.sp + d.ph; f.position.set(Math.cos(a) * d.r, d.y + Math.sin(tt + d.ph) * .08, Math.sin(a) * d.r); f.rotation.y = -a; });
  if (portalTex) { portalTex.center.set(.5, .5); portalTex.rotation = -tt * .7; }
  if (swimHalo) { const sH = 1 + .05 * Math.sin(tt * 2.4); swimHalo.scale.setScalar(sH); swimHalo.material.opacity = .28 + .22 * (Math.sin(tt * 2.4) * .5 + .5); }
  if (bonbonChand) bonbonChand.rotation.y = tt * .22;
  if (vaultHalo) { vaultHalo.rotation.z = tt * .4; vaultHalo.material.opacity = .22 + .2 * (Math.sin(tt * 1.9) * .5 + .5); }
  if (eventsStar) { eventsStar.rotation.y = tt * 1.1; eventsStar.position.y = 2.38 + Math.sin(tt * 2.2) * .08; }
  if (gearSpin) { gearSpin.rotation.z = -tt * .45; }
  if (luckyWheel) luckyWheel.rotation.z = -tt * .35;
  if (!reduced && !lite && mode !== 'panel') {
    if (now - blocksTick > 450) { blocksTick = now; const st = Math.floor(now / 450); if (st % 8 === 0) blocksPiece++; drawBlocksScreen(st); }
    if (now - dailyPulseT > 180) { dailyPulseT = now; drawDailyBoard(Math.sin(tt * 3.2) * .5 + .5); }
  }
  chand.rotation.y = tt * .1;
  if (motes.visible) { const pa = motes.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { let y = pa.getY(i) + dt * .14; if (y > 5.2) y = .6; pa.setY(i, y); } pa.needsUpdate = true; }
  if (!anim) {
    const tf = mode === 'panel' ? BASE_FOV - 3 : BASE_FOV;
    if (Math.abs(camera.fov - tf) > .02) { camera.fov += (tf - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
  }
  idleMix += (((mode === 'idle' && !reduced) ? 1 : 0) - idleMix) * Math.min(1, dt * 5);
  tiltX += (tiltTX - tiltX) * Math.min(1, dt * 4); tiltY += (tiltTY - tiltY) * Math.min(1, dt * 4);
  curBx = (Math.sin(tt * .7) * .07 + tiltX) * idleMix;
  curBy = (Math.cos(tt * .5) * .05 - tiltY) * idleMix;
  camera.position.set(camPos.x + curBx, camPos.y + curBy, camPos.z); camera.lookAt(camLook);
  if (phong) { phong.buoc(tt, dt, mode === 'fly' && bayVao === 'poker', mode === 'fly' && bayVao === 'reef'); phong.sang(hlAmt, .75 + .25 * Math.sin(tt * 6)); if (thu) thu.buoc(dt, calm || reduced); if (bien) bien.buoc(tt, dt, calm || reduced || lite, mode === 'panel'); soiLan = phong.veGuong(lite); }
  renderer.render(scene, camera);
  placeTags();
  frames++; const dtm = now - (frame.p || now); acc += dtm; worst = Math.max(worst, dtm); frame.p = now;
  if (now - fpsT > 1000) {
    const fps = frames * 1000 / (now - fpsT), avg = acc / frames; fpsT = now;
    if (!settled) { if (avg > 22 && scale > .75) { if (++slow >= 2) { scale = Math.max(.75, scale - .15); resize(); slow = 0; } } else slow = 0;
      if (avg < 13 && scale < MAXDPR) { if (++fast >= 4) { scale = Math.min(MAXDPR, scale + .15); resize(); fast = 0; } } else fast = 0; }
    if (!settled && !lite && scale <= .75 && avg > 26) { if (++liteN >= 3) { lite = true; if (showFps) console.info('Sảnh 3D: chế độ nhẹ tự bật'); } } else if (!lite) liteN = 0;
    motes.visible = scale > .8 && !reduced && !lite;
    if (showFps) { const i = renderer.info.render, lv = i.calls + soiLan; fpsEl.textContent = fps.toFixed(0) + ' fps  ' + avg.toFixed(1) + ' ms (tệ nhất ' + worst.toFixed(0) + ')\n' + lv + ' lệnh vẽ  ' + (i.triangles / 1000).toFixed(1) + 'k tam giác\nđộ nét ' + scale.toFixed(2) + 'x' + (settled ? '  [đứng yên 30]' : '') + (lite ? '  [nhẹ]' : ''); }
    frames = 0; acc = 0; worst = 0;
  }
}
/* ---------- bộ nội thất đang dùng: Shop ghi lpPhongSanh ('jade'; không có là bộ gốc), kể cả từ bảng nhúng bên dưới ---------- */
function boNoiThat() { try { return localStorage.getItem('lpPhongSanh') || 'none'; } catch (e) { return 'none'; } }
addEventListener('storage', e => { if ((e.key === 'lpPhongSanh' || e.key === null) && phong) phong.noiThat(boNoiThat()); });
/* ---------- dáng bể kính đang dùng: Shop ghi lpBeSanh ('cong', 'cau'; không có là Trụ kính). ?be= để soi thử một dáng ---------- */
function boBe() { try { return Q.get('be') || localStorage.getItem('lpBeSanh') || 'tru'; } catch (e) { return 'tru'; } }
addEventListener('storage', e => { if ((e.key === 'lpBeSanh' || e.key === null) && phong) phong.datBe(boBe()); });
/* ---------- cá trong bể kính là cá thật ở Bể Cảnh (lpCanhState): đúng loài, màu, tuổi, no đói, nước trong hay đục. Chỉ đọc, không lưu. ?beca=mau: đàn mẫu tám con ---------- */
let beKhoa = '', beMau = null;
function docBeCa() {
  const C = window.CANH_CORE, may = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }; beViec = false;
  if (beMau) return {ds: beMau, duc: 0}; if (!C) return {ds: [], duc: 0};
  const st = C.nay({doc: may}, Date.now()), c = C.can(st), ds = C.song(st).map(f => ({sp: f.sp, v: f.v, tuoi: Math.round(f.doi * 40) / 40, buon: f.no < C.KHA || f.vui < C.KHA ? 1 : 0}));
  C.kyNang({doc: may, ghi: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }}, Date.now());      // lần đầu gặp luật mới: bắt đầu đếm 14 ngày chuyển tiếp
  beViec = !!(c.an || c.nuoc || c.reu || c.tay); return {ds, duc: ds.length ? Math.round(Math.max(0, .8 - C.trong(st)) / .8 * 20) / 20 : 0};
}
function lamMoiBe() { if (!phong) return; const b = docBeCa(), k = JSON.stringify(b); if (tagDot.reef !== beViec) { tagDot.reef = beViec; refreshTags(); } if (k === beKhoa) return; beKhoa = k; phong.datCa(b.ds, b.duc); }
addEventListener('storage', e => { if (e.key === 'lpCanhState' || e.key === null) lamMoiBe(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) lamMoiBe(); }); addEventListener('pageshow', lamMoiBe); setInterval(() => { if (!document.hidden) lamMoiBe(); }, 60000);
/* ---------- thú nuôi đang dùng: Shop ghi lpThuSanh ('parrot', 'cat' hoặc 'parrot,cat'). Chưa dùng con nào thì không nạp thu.js ---------- */
let thu = null, thuNap = null, calm = false;
const boThu = () => { try { return (localStorage.getItem('lpThuSanh') || '').split(',').filter(Boolean); } catch (e) { return []; } };
const docCalm = () => { try { calm = !!(JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}).calm; } catch (e) {} };
function datThu() {
  if (!phong) return; docCalm(); if (thu) return thu.dat(boThu()); if (!boThu().length || thuNap) return;
  thuNap = import('./thu.js?v=3').then(m => { thu = m.dungThu({scene, env: phong.env, STATIONS, giau: phong.giau}); thu.dat(boThu()); window.SANH3D.thu = thu; }).catch(e => { thuNap = null; console.warn('Không nạp được thu.js', e); });
}
addEventListener('storage', e => { if (e.key === 'lpThuSanh' || e.key === 'lpPrefs' || e.key === null) datThu(); });

/* ---------- HUD, lối tắt, bảng Plaza nhúng (iframe ../index.html?embed=1: dùng đúng giao diện + luật của sảnh 2D, không rời phòng 3D) ---------- */
const panel = $('panel'); let panelReady = false, panelQ = null;
const fmt = n => window.PLAZA_CORE ? PLAZA_CORE.fmt(n) : String(n);
function openPanel(id) {
  if (mode !== 'idle') return; mode = 'panel'; hideHint(); setHL(null);
  panel.classList.add('on'); wrap.classList.add('panelOn'); document.body.classList.add('busy');
  if (panelReady) panel.contentWindow.postMessage({lp: 1, open: id}, location.origin); else panelQ = id;
}
function closePanel() { if (mode !== 'panel') return; mode = 'idle'; apCaiDat(); panel.classList.remove('on'); wrap.classList.remove('panelOn'); document.body.classList.remove('busy'); panelQ = null; }
let hudKey = '';
function veVi(h) { $('vGold').textContent = fmt(h.gold); $('vChips').textContent = fmt(h.chips); }
function apCaiDat() {                                      // đóng bảng: kiểu số đổi thì vẽ lại ví, ngôn ngữ đổi thì nạp lại sảnh (chữ trong phòng vẽ bằng canvas)
  const d = window.LpLang && LpLang.docLai ? LpLang.docLai() : {}; if (d.so && hudKey) veVi(JSON.parse(hudKey));
  if (d.ngu) { const u = new URL(location.href); ['lang', 'open', 'chat'].forEach(k => u.searchParams.delete(k)); setTimeout(() => location.replace(u.href), 60); }
}
addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data || !e.data.lp) return; const m = e.data;
  if (m.ready) {
    panelReady = true; ldState.panel = 1; updateLoader(); tryFinishLoader();
    if (!panelQ && mode === 'panel') panelQ = 'settings';      // khung tự nạp lại vì vừa đổi ngôn ngữ hoặc kiểu số ở Cài đặt: phải mở lại, không thì khung trống phủ kín sảnh, bấm gì cũng không ăn
    if (panelQ) { panel.contentWindow.postMessage({lp: 1, open: panelQ}, location.origin); panelQ = null; } }
  else if (m.closed) closePanel();
  else if (m.tour) { closePanel(); setTimeout(startTour3d, 350); }
  else if (typeof m.guide === 'number') paintGuideGem();
  else if (m.nav) { LumaBack.bang = m.mo || ''; LumaScene.go(m.nav); }      // kit/back.js ghi khu sắp vào để lúc về lướt ra đúng chỗ
  else if (m.hud) {
    const h = m.hud, k = JSON.stringify(h); if (k === hudKey) return;
    const old = hudKey ? JSON.parse(hudKey) : null; hudKey = k;
    veVi(h); if (+$('meLv').dataset.r !== h.rk) { $('meLv').dataset.r = h.rk; $('meLv').innerHTML = LumaHuy.html(h.rk, 'nho'); }
    document.documentElement.style.setProperty('--khung', h.khung ? `url(${h.khung})` : 'none'); document.body.classList.toggle('coKhung', !!h.khung);
    if ($('meName')) $('meName').textContent = h.name || 'Bạn';
    if ($('meXp')) $('meXp').style.width = h.xpPct || '0%';
    if ($('meSub')) $('meSub').textContent = h.sub || ('Cấp ' + h.lv);
    $('btnMe').style.setProperty('background-image', 'url(' + h.avatar + ')', 'important'); // important: luật nút chung của aaa.css đặt nền none!important
    if (old && old.gold !== h.gold) { const b = $('btnGold'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    if ($('dotDaily')) $('dotDaily').hidden = !h.dailyReady;
    if ($('dotFr')) { $('dotFr').hidden = !h.friendsN; $('dotFr').textContent = h.friendsN || ''; }
    tagDot.daily = !!h.dailyReady; tagDot.friends = !!h.friendsN; tagDot.events = !!h.questN; tagDot.lucky = !!h.luckyN; refreshTags();
  }
});
if (MOBANG) { Q.delete('open'); Q.delete('chat'); history.replaceState(history.state, '', location.pathname + (String(Q) ? '?' + Q : '')); openPanel(MOBANG); }
// lùi từ game về: bay ra tới giữa phòng rồi mở lại đúng bảng đã đi ra; người chơi đã tự làm việc khác thì thôi
if (LumaBack.moLai && !MOBANG) { const doi = setInterval(() => { if (mode === 'out') return; clearInterval(doi); if (mode === 'idle') openPanel('mo:' + LumaBack.moLai); }, 80); }
panel.src = '../index.html?embed=1&lobby=2d' + (/[?&]srv=dev/.test(location.search) ? '&srv=dev' : '');
// thông báo bạn bè (kit/friends-live.js): mở bảng ngay trong phòng 3D, không chuyển trang
if (window.LumaFriendsLive) { LumaFriendsLive.api.all = () => openPanel('friends'); LumaFriendsLive.api.chat = c => openPanel('chat:' + c); }
$('btnPho').onclick = () => { if (mode === 'idle') LumaScene.go('../pho/index.html'); };
$('btnMe').onclick = () => openPanel('profile'); if ($('btnWho')) $('btnWho').onclick = () => openPanel('profile'); $('btnChip').onclick = () => toast('Chip chỉ dùng trong LUMA CARD. Vào Card, chạm số Vàng để đổi ra Chip.', 3600); $('btnGold').onclick = () => openPanel('shop');
document.querySelectorAll('#dock [data-p]').forEach(b => { b.onclick = () => openPanel(b.dataset.p); });
addEventListener('keydown', e => { if (e.key === 'Escape' && mode === 'panel') panel.contentWindow.postMessage({lp: 1, close: 1}, location.origin); });

// nút Back của điện thoại: lùi trong bảng nhúng trước, hết lớp thì đóng bảng; đang bay thì bỏ qua
LumaBack.add(() => {
  if (mode !== 'panel') return mode !== 'idle';
  const w = panel.contentWindow; if (!(w.LumaBack && w.LumaBack.step())) closePanel();
  return true;
});

/* nhãn nổi trên từng khu: chạm nhãn = chạm khu */
const TAGS = {poker: ['ĐÁNH BÀI', .9], reef: ['NUÔI CÁ', 1.5], blocks: ['XẾP HÌNH', 1.5], runner: ['BƠI', 2.0], shop: ['SHOP', 1.0], daily: ['ĐIỂM DANH', 1.5], friends: ['BẠN BÈ', .7], lucky: ['VÒNG QUAY', 1.5], events: ['NHIỆM VỤ', 1.0], settings: ['CÀI ĐẶT', 1.0], bonbon: ['KẸO', 5.1], board: ['BẢNG ĐIỂM', 1.0], slice: ['CHÉM QUẢ', .85], roe: ['BẮN TRỨNG', 1.0]};  // độ cao đặt TÂM nhãn nằm ngay trên thân vật thể: chạm nhãn = chạm vật thể
const TAGS_DEM = {poker: ['ĐÁNH BÀI', .5, 1.95], reef: ['NUÔI CÁ', .3, 1.15], blocks: ['XẾP HÌNH', .42, .75], runner: ['BƠI', .3, 1.7], shop: ['SHOP', .42, .75, -.55], daily: ['ĐIỂM DANH', 1.0, .2], friends: ['BẠN BÈ', .45, .7, -.25], lucky: ['VÒNG QUAY', .3, .75], events: ['NHIỆM VỤ', .5, .6], settings: ['CÀI ĐẶT', .5, .6], bonbon: ['KẸO', 3.6], board: ['BẢNG ĐIỂM', .5, .62], slice: ['CHÉM QUẢ', .24, .6], roe: ['BẮN TRỨNG', .32, .6]};   // phòng đêm: nhãn nằm ở chân món đồ, không che món đồ; số thứ ba = lùi về phía người xem
const GLYPH = {
  poker: 'M12 3c3 4 7 6 7 10a4 4 0 0 1-7 2.5A4 4 0 0 1 5 13c0-4 4-6 7-10zM12 15v5M9 20h6',
  reef: 'M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2zM8 11h.01',
  blocks: 'M4 4h6v6H4zM14 4h6v6h-6zM14 14h6v6h-6zM4 14h6v6H4z',
  runner: 'M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0',
  shop: 'M6 8h12l1 12H5zM9 10.5V7a3 3 0 0 1 6 0v3.5',
  daily: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
  friends: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 3-5 6-5s6 2 6 5M17 10a2.5 2.5 0 1 0 0-5M16 14c3 0 5 2 5 5',
  events: 'M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 9h6M9 13h6M9 17h3',
  lucky: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4',
  settings: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  bonbon: 'M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0zM8 12L3 9v6zM16 12l5-3v6z',
  board: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v3M8.5 20h7M10 17h4v3h-4z',
  slice: 'M6.2 17.8A8.2 8.2 0 0 1 17.8 6.2M18.9 8.3A8.2 8.2 0 0 1 8.3 18.9M3 21L21 3',
  roe: 'M8 14a3.5 3.5 0 1 0 0 .01zM16 14a3.5 3.5 0 1 0 0 .01zM12 7.500a3.500 3.500 0 1 0 0 .01z'
};
const tagDot = {}, tagEls = {};
const tagsBox = $('tags');
for (const s of STATIONS) { const el = document.createElement('div'); el.className = 'tag'; el.dataset.st = s.id; tagsBox.appendChild(el); tagEls[s.id] = el; }
function refreshTags() { for (const s of STATIONS) { const el = tagEls[s.id]; el.innerHTML = '<span class="gem"><svg viewBox="0 0 24 24"><path d="' + GLYPH[s.id] + '"/></svg>' + (tagDot[s.id] ? '<i class="dot">!</i>' : '') + '</span><b>' + TAGS[s.id][0] + '</b>'; } tagSig = ''; }

refreshTags();
function placeTags() {
  const r = cv.getBoundingClientRect(); const sig = camPos.x + ',' + camPos.y + ',' + camPos.z + ',' + camera.fov + ',' + r.width + ',' + hl; if (sig === tagSig) return; tagSig = sig;
  for (const s of STATIONS) { tmp.set(s.x + (TAGS[s.id][3] || 0), TAGS[s.id][1], s.z + (TAGS[s.id][2] || 0)).project(camera); const el = tagEls[s.id];
    const hw = el.offsetWidth / 2 + 8, px = Math.max(hw, Math.min(r.width - hw, (tmp.x + 1) / 2 * r.width));
    el.style.transform = 'translate(' + px.toFixed(1) + 'px,' + ((1 - tmp.y) / 2 * r.height).toFixed(1) + 'px) translate(-50%,-50%)'; el.classList.toggle('on', s.id === hl); }
}
setHL(null); lamMoiBe();
requestAnimationFrame(frame);
window.SANH3D = {STATIONS, get mode() { return mode; }, get hl() { return hl; }, hover: id => setHL(id), enter: id => enter(STATIONS.find(s => s.id === id)), info: () => renderer.info.render, be: () => phong && phong.be(), soCa: () => phong && phong.soCa(), beViec: () => beViec,
  screen: id => { const s = STATIONS.find(k => k.id === id); tmp.set(s.x, s.y || 1.0, s.z).project(camera); const r = cv.getBoundingClientRect(); return [(tmp.x + 1) / 2 * r.width + r.left, (1 - tmp.y) / 2 * r.height + r.top]; }};


/* ---------- hướng dẫn người mới (kit/guide.js): nút NHIỆM VỤ + tour tự chạy lần đầu ---------- */
const GD = window.LumaGuide;
if (window.LumaSound) LumaSound.music('../audio/bgm-plaza.m4a');   // nhạc sảnh dùng chung với Plaza 2D (nhớ vị trí khi đổi qua lại)
function paintGuideGem() {
  const b = $('btnGuide'); if (!b || !GD) return; b.hidden = !GD.enabled();
  const p = GD.progress(), ready = GD.TASKS.some(t => GD.isDone(t.id) && !GD.isClaimed(t.id)) || (p.done >= p.total && !p.bonus);
  b.querySelector('.gdGem').classList.toggle('glow', ready);
  b.lastChild.textContent = p.done >= p.total && p.bonus ? 'HƯỚNG DẪN' : 'HÀNH TRÌNH ' + p.done + '/' + p.total;
}
const TOUR_3D = [
  {sel: '.tag[data-st="settings"]', title: 'Đăng nhập Google trước khi chơi', text: 'Mở Cài đặt và đăng nhập tài khoản Google để bảo vệ toàn bộ dữ liệu game (Vàng, Chip, cá, kỷ lục) không bị mất khi đổi máy hay xóa trình duyệt.'},
  {title: 'Chào mừng đến LUMA Plaza', text: 'Mỗi vật thể trong phòng là một khu. Chạm vào vật thể (hoặc tên của nó) để vào. Mình chỉ nhanh cho bạn, chạm “Tiếp” nhé.'},
  {sel: '#btnGold', title: 'Vàng và Chip', text: 'Chơi game, điểm danh, làm nhiệm vụ đều có Vàng: dùng mua đồ đẹp, mở hồ cá hoặc đổi sang Chip để chơi LUMA CARD. Đổi Chip về Vàng mất phí 10%.'},
  {sel: '.tag[data-st="daily"]', title: 'Điểm danh mỗi ngày', text: 'Vào đều mỗi ngày là có Vàng, đủ 7 ngày thưởng lớn. Chấm đỏ nghĩa là hôm nay bạn chưa nhận.'},
  {sel: '.tag[data-st="blocks"]', title: 'Game kiếm Vàng', text: 'Máy xếp hình, hồ cá, vòng bơi đều thưởng Vàng; bàn bài và Shop Plaza nằm ở các vật thể khác trong phòng. Thoát game là quay lại đúng phòng này.'},
];
function startTour3d(auto) {
  if (!GD || mode !== 'idle') return;
  GD.tour(TOUR_3D, 'lobby3d', {laterText: 'Để sau', onEnd: ok => { paintGuideGem(); if (ok) openPanel('guide'); }});
}
if (GD) {
  if ($('btnGuide')) $('btnGuide').onclick = () => openPanel('guide');
  document.addEventListener('lpguide', paintGuideGem);
  paintGuideGem();
  if (GD.enabled() && !GD.tourSeen('lobby3d')) {
    let tries = 0; const wait = setInterval(() => {      // chờ phòng 3D dựng xong (hết màn tải) rồi mới chạy
      const ld = $('loader');
      if (window.LumaNgoai && LumaNgoai.mo) return;      // đang hỏi mở bằng Chrome/Safari (kit/ngoai.js)
      if ((!ld || ld.classList.contains('off') || ld.hidden || getComputedStyle(ld).display === 'none' || getComputedStyle(ld).opacity === '0') && mode === 'idle') { clearInterval(wait); setTimeout(() => { if (!GD.tourSeen('lobby3d') && GD.enabled() && mode === 'idle') startTour3d(true); }, 900); }
      else if (++tries > 80) clearInterval(wait);
    }, 500);
  }
}
