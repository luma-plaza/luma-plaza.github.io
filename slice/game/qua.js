/* LUMA SLICE — hình các loại quả và cầu gai: khối, vỏ, ruột đều vẽ bằng mã (chưa dùng ảnh ngoài). */
import * as THREE from 'three';

let hat = 11; const rnd = () => (hat = hat * 16807 % 2147483647) / 2147483647;
function tranh(w, h, ve) { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const cham = (x, w, h, n, mau, r0, r1) => { for (let i = 0; i < n; i++) { x.fillStyle = mau[i % mau.length]; const X = rnd() * w, Y = rnd() * h, r = r0 + rnd() * (r1 - r0); for (const d of [0, w, -w]) { x.beginPath(); x.ellipse(X + d, Y, r, r, 0, 0, 7); x.fill(); } } };
const doc = (x, w, h, ds) => { const g = x.createLinearGradient(0, 0, 0, h); ds.forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); };

/* ---------- vỏ ---------- */
const VO = {
  cam: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#d9660a'], [.12, '#ff8f12'], [.5, '#ff9a1c'], [.9, '#f57e08'], [1, '#c95a06']]); cham(x, w, h, 1500, ['rgba(190,80,0,.35)', 'rgba(255,200,90,.35)'], .8, 1.9); x.fillStyle = '#5b7a24'; x.fillRect(0, 0, w, 7); }),
  chanh: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#4f7d12'], [.15, '#7cb518'], [.5, '#96cc22'], [.85, '#74ab16'], [1, '#b9c653']]); cham(x, w, h, 1300, ['rgba(50,95,0,.35)', 'rgba(220,245,120,.3)'], .8, 1.8); }),
  kiwi: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#5d3f1c'], [.2, '#8a6130'], [.6, '#9a6e38'], [1, '#5b3c1a']]); x.lineWidth = 1; for (let i = 0; i < 2600; i++) { x.strokeStyle = i % 2 ? 'rgba(60,36,12,.45)' : 'rgba(215,170,105,.4)'; const X = rnd() * w, Y = rnd() * h; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + rnd() * 4 - 2, Y + 4 + rnd() * 6); x.stroke(); } }),
  dua: () => tranh(1024, 512, (x, w, h) => { doc(x, w, h, [[0, '#2f7a26'], [.5, '#4d9e35'], [1, '#2f7a26']]); for (let i = 0; i < 10; i++) { const X = (i + .5) * w / 10; for (let k = 0; k < 3; k++) { x.strokeStyle = ['#0f3d17', '#17521f', '#0c3112'][k]; x.lineWidth = [30, 18, 8][k]; x.beginPath(); for (let y = 0; y <= h; y += 14) { const j = X + Math.sin(y * .06 + i * 2 + k) * 7 + (rnd() - .5) * 14; y ? x.lineTo(j, y) : x.moveTo(j, y); } x.stroke(); } } cham(x, w, h, 500, ['rgba(180,225,130,.18)', 'rgba(5,30,8,.18)'], 2, 6); })
};
/* ---------- ruột: tranh tròn, tâm ở giữa ---------- */
const tron = (x, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(256, 256, r, 0, 7); x.fill(); };
const toa = (x, r, ds) => { const g = x.createRadialGradient(256, 256, 0, 256, 256, r); ds.forEach(([a, c]) => g.addColorStop(a, c)); return g; };
function mui(x, vo, cui, tep, dam, nhat, n) {                             // cam, chanh: các múi
  x.fillStyle = vo; x.fillRect(0, 0, 512, 512); tron(x, 238, cui); 
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, h = .035; x.save(); x.beginPath(); x.moveTo(256 + Math.cos((a + b) / 2) * 20, 256 + Math.sin((a + b) / 2) * 20); x.arc(256, 256, 214, a + h, b - h); x.closePath(); x.lineJoin = 'round';
    x.fillStyle = toa(x, 214, [[0, nhat], [.5, tep], [1, dam]]); x.fill(); x.strokeStyle = tep; x.lineWidth = 9; x.stroke(); x.clip();
    for (let k = 0; k < 60; k++) { const g = a + rnd() * (b - a), r = 40 + rnd() * 165, l = 14 + rnd() * 26; x.strokeStyle = k % 2 ? 'rgba(255,255,255,.28)' : 'rgba(150,60,0,.14)'; x.lineWidth = 2 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(256 + Math.cos(g) * r, 256 + Math.sin(g) * r); x.lineTo(256 + Math.cos(g) * (r + l), 256 + Math.sin(g) * (r + l)); x.stroke(); }
    x.restore();
  }
  tron(x, 13, cui);
}
const hatQua = (x, n, r0, r1, dai, rong, mau) => { for (let i = 0; i < n; i++) { const g = i / n * 6.2832 + rnd() * .12, r = r0 + rnd() * (r1 - r0); x.save(); x.translate(256 + Math.cos(g) * r, 256 + Math.sin(g) * r); x.rotate(g); x.fillStyle = mau; x.beginPath(); x.ellipse(0, 0, dai, rong, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(-dai * .2, -rong * .35, dai * .3, rong * .2, 0, 0, 7); x.fill(); x.restore(); } };
const RUOT = {
  cam: () => tranh(512, 512, x => mui(x, '#ff8a10', '#ffe9c0', '#ff9a1f', '#ff7d08', '#ffc255', 10)),
  chanh: () => tranh(512, 512, x => mui(x, '#7db51a', '#f0f7cf', '#b7dd4a', '#93c728', '#dcf08c', 9)),
  kiwi: () => tranh(512, 512, x => { x.fillStyle = '#7a5427'; x.fillRect(0, 0, 512, 512); tron(x, 246, '#8fc63a'); tron(x, 238, toa(x, 238, [[0, '#f6f8cf'], [.2, '#eff4bd'], [.32, '#a6d64a'], [.7, '#7cc02a'], [1, '#5fa21c']])); for (let i = 0; i < 90; i++) { const g = rnd() * 6.2832; x.strokeStyle = 'rgba(235,250,170,.3)'; x.lineWidth = 2 + rnd() * 3; x.beginPath(); x.moveTo(256 + Math.cos(g) * 70, 256 + Math.sin(g) * 70); x.lineTo(256 + Math.cos(g) * 215, 256 + Math.sin(g) * 215); x.stroke(); } hatQua(x, 30, 98, 112, 12, 5, '#17120a'); hatQua(x, 26, 122, 140, 12, 5, '#1d160c'); }),
  dua: () => tranh(512, 512, x => { x.fillStyle = '#1d5c22'; x.fillRect(0, 0, 512, 512); tron(x, 246, '#8cc56a'); tron(x, 236, '#eef7d8'); tron(x, 222, toa(x, 222, [[0, '#ff5a5f'], [.6, '#f5333f'], [.9, '#ff5a58'], [1, '#ffc4b0']])); for (let i = 0; i < 260; i++) { const g = rnd() * 6.2832, r = rnd() * 195; x.fillStyle = i % 2 ? 'rgba(255,190,180,.22)' : 'rgba(170,0,20,.16)'; x.beginPath(); x.arc(256 + Math.cos(g) * r, 256 + Math.sin(g) * r, 2 + rnd() * 5, 0, 7); x.fill(); } hatQua(x, 13, 118, 135, 13, 7, '#1a0d08'); hatQua(x, 7, 60, 76, 12, 6, '#1a0d08'); })
};
/* mau: nước quả · dang: tỉ lệ trục · cung: 0 mềm đến 1 cứng, dùng cho tiếng cắt */
export const KIEU = {
  cam:   {mau: '#ff9a1c', dang: [1, .95, 1], nham: .46, bump: .5, cung: .35},
  chanh: {mau: '#b9e03c', dang: [.94, 1.12, .94], nham: .38, bump: .4, cung: .3},
  kiwi:  {mau: '#8fd130', dang: [.93, 1.12, .93], nham: .92, bump: .8, cung: .15},
  dua:   {mau: '#ff3d48', dang: [.97, 1.08, .97], nham: .3, bump: .2, cung: .8}
};
/* dựng một lần: khối đã theo cỡ thật, vật liệu vỏ và ruột */
export function dungQua(QUA) {
  for (const k in KIEU) {
    const K = KIEU[k], r = QUA[k].r, g = new THREE.SphereGeometry(r, 26, 15).toNonIndexed(); g.scale(...K.dang); g.computeBoundingSphere();
    const map = VO[k](), vo = new THREE.MeshStandardMaterial({map, bumpMap: map, bumpScale: K.bump, roughness: K.nham, envMapIntensity: 1});
    const ruot = new THREE.MeshStandardMaterial({map: RUOT[k](), roughness: .62, envMapIntensity: .35, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0}); ruot.emissiveMap = ruot.map; ruot.emissiveIntensity = .12;
    K.geo = g; K.vl = [vo, ruot]; K.c = new THREE.Color(K.mau);
  }
  return KIEU;
}
/* cầu gai: lõi thép đen, gai nhọn, viền đỏ rực để phân biệt cả hình lẫn màu */
export function dungGai(r) {
  const nhom = new THREE.Group(), den = new THREE.MeshStandardMaterial({color: '#23262e', metalness: .85, roughness: .34}), vien = new THREE.MeshBasicMaterial({color: '#ff2a1c', side: THREE.BackSide});
  const lo = new THREE.SphereGeometry(r * .66, 18, 12), lv = new THREE.SphereGeometry(r * .86, 18, 12), nh = new THREE.ConeGeometry(r * .17, r * .58, 7), nv = new THREE.ConeGeometry(r * .37, r * .95, 7);
  nhom.add(new THREE.Mesh(lo, den), new THREE.Mesh(lv, vien));
  const pg = (1 + Math.sqrt(5)) / 2, y = new THREE.Vector3(0, 1, 0), ds = []; for (const a of [-1, 1]) for (const b of [-pg, pg]) ds.push([0, a, b], [a, b, 0], [b, 0, a]);
  const M = new THREE.Matrix4(), mot = new THREE.Vector3(1, 1, 1), I1 = new THREE.InstancedMesh(nh, den, 12), I2 = new THREE.InstancedMesh(nv, vien, 12);
  ds.forEach((v, i) => { const d = new THREE.Vector3(...v).normalize(), q = new THREE.Quaternion().setFromUnitVectors(y, d); I1.setMatrixAt(i, M.compose(d.clone().multiplyScalar(r * .86), q, mot)); I2.setMatrixAt(i, M.compose(d.clone().multiplyScalar(r * .8), q, mot)); });
  I1.frustumCulled = I2.frustumCulled = false; nhom.add(I1, I2);
  const dom = new THREE.Mesh(new THREE.SphereGeometry(r * .2, 12, 8), new THREE.MeshBasicMaterial({color: '#ff5a36'})); dom.position.z = r * .56; nhom.add(dom);
  return nhom;
}
