/* LUMA SLICE — hình các loại quả và cầu gai: khối, vỏ, ruột đều vẽ bằng mã (chưa dùng ảnh ngoài). */
import * as THREE from 'three';

let hat = 11; const rnd = () => (hat = hat * 16807 % 2147483647) / 2147483647;
function tranh(w, h, ve) { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const cham = (x, w, h, n, mau, r0, r1) => { for (let i = 0; i < n; i++) { x.fillStyle = mau[i % mau.length]; const X = rnd() * w, Y = rnd() * h, r = r0 + rnd() * (r1 - r0); for (const d of [0, w, -w]) { x.beginPath(); x.ellipse(X + d, Y, r, r, 0, 0, 7); x.fill(); } } };
const doc = (x, w, h, ds) => { const g = x.createLinearGradient(0, 0, 0, h); ds.forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); };

/* ---------- vỏ ---------- */
const VO = {
  cam: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#d9660a'], [.12, '#ff8f12'], [.5, '#ff9a1c'], [.9, '#f57e08'], [1, '#c95a06']]); cham(x, w, h, 90, ['rgba(255,170,40,.22)', 'rgba(205,85,0,.2)'], 8, 22); cham(x, w, h, 2400, ['rgba(165,62,0,.55)', 'rgba(255,214,120,.5)', 'rgba(190,80,0,.4)'], .9, 2.4); x.fillStyle = '#5b7a24'; x.fillRect(0, 0, w, 7); }),
  chanh: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#4f7d12'], [.15, '#7cb518'], [.5, '#96cc22'], [.85, '#74ab16'], [1, '#b9c653']]); cham(x, w, h, 80, ['rgba(226,232,70,.3)', 'rgba(45,100,5,.25)'], 9, 24); cham(x, w, h, 2200, ['rgba(36,80,0,.55)', 'rgba(232,250,140,.45)', 'rgba(60,110,0,.4)'], .9, 2.2); }),
  kiwi: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#5d3f1c'], [.2, '#8a6130'], [.6, '#9a6e38'], [1, '#5b3c1a']]); x.lineWidth = 1; for (let i = 0; i < 2600; i++) { x.strokeStyle = i % 2 ? 'rgba(60,36,12,.45)' : 'rgba(215,170,105,.4)'; const X = rnd() * w, Y = rnd() * h; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + rnd() * 4 - 2, Y + 4 + rnd() * 6); x.stroke(); } cham(x, w, h, 70, ['rgba(55,30,8,.32)', 'rgba(198,150,85,.26)'], 7, 20); cham(x, w, h, 340, ['rgba(236,206,150,.5)', 'rgba(45,24,6,.6)'], .8, 2); }),
  dua: () => tranh(1024, 512, (x, w, h) => { doc(x, w, h, [[0, '#2f7a26'], [.5, '#4d9e35'], [1, '#2f7a26']]); for (let i = 0; i < 10; i++) { const X = (i + .5) * w / 10; for (let k = 0; k < 3; k++) { x.strokeStyle = ['#0f3d17', '#17521f', '#0c3112'][k]; x.lineWidth = [30, 18, 8][k]; x.beginPath(); for (let y = 0; y <= h; y += 14) { const j = X + Math.sin(y * .06 + i * 2 + k) * 7 + (rnd() - .5) * 14; y ? x.lineTo(j, y) : x.moveTo(j, y); } x.stroke(); } } cham(x, w, h, 500, ['rgba(180,225,130,.18)', 'rgba(5,30,8,.18)'], 2, 6); }),
  tao: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#8a1512'], [.12, '#b8231a'], [.5, '#d32a20'], [.85, '#c2321f'], [1, '#d8a23a']]); for (let i = 0; i < 900; i++) { x.strokeStyle = i % 3 ? 'rgba(255,190,90,.16)' : 'rgba(110,0,10,.22)'; x.lineWidth = 1 + rnd() * 2; const X = rnd() * w, Y = rnd() * h; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + rnd() * 4 - 2, Y + 14 + rnd() * 40); x.stroke(); } cham(x, w, h, 260, ['rgba(255,225,170,.5)'], .7, 1.5); }),
  dau: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#f0a08a'], [.1, '#ec3030'], [.5, '#e01c26'], [1, '#c40f1e']]); for (let j = 1; j < 11; j++) for (let i = 0; i < 22; i++) { const X = (i + (j % 2) / 2) * w / 22, Y = j * h / 11.5; x.fillStyle = 'rgba(120,0,12,.55)'; x.beginPath(); x.ellipse(X, Y, 5.5, 6.5, 0, 0, 7); x.fill(); x.fillStyle = '#ffd873'; x.beginPath(); x.ellipse(X, Y, 2.3, 4, 0, 0, 7); x.fill(); } }),
  xoai: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#d86a1c'], [.3, '#f4a01e'], [.7, '#fbbd2c'], [1, '#c9b432']]); const g = x.createRadialGradient(140, 70, 10, 140, 70, 170); g.addColorStop(0, 'rgba(226,54,30,.75)'); g.addColorStop(1, 'rgba(226,54,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); cham(x, w, h, 420, ['rgba(130,70,0,.3)', 'rgba(255,240,170,.4)'], .7, 1.8); }),
  long: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#d81b72'], [.5, '#ec2a82'], [1, '#c9166a']]); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const X = (i + (j % 2) / 2) * w / 9, Y = (j + .2) * h / 7; for (const d of [0, w]) { const g = x.createLinearGradient(0, Y, 0, Y + 46); g.addColorStop(0, 'rgba(255,120,175,.9)'); g.addColorStop(.6, '#b9cf52'); g.addColorStop(1, '#5d9a34'); x.fillStyle = g; x.beginPath(); x.moveTo(X - d - 19, Y); x.quadraticCurveTo(X - d - 9, Y + 22, X - d + 3, Y + 48); x.quadraticCurveTo(X - d + 12, Y + 20, X - d + 19, Y); x.closePath(); x.fill(); } } }),
  xiem: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#4b2f17'], [.5, '#7a5230'], [1, '#452a13']]); for (let i = 0; i < 3600; i++) { x.strokeStyle = ['rgba(40,20,6,.5)', 'rgba(190,140,85,.4)', 'rgba(95,60,30,.6)'][i % 3]; x.lineWidth = .8 + rnd() * 1.4; const X = rnd() * w, Y = rnd() * h; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + rnd() * 10 - 5, Y + 10 + rnd() * 26); x.stroke(); } x.fillStyle = '#1d0f05'; for (const X of [90, 118, 104]) { x.beginPath(); x.ellipse(X, X === 104 ? 40 : 26, 9, 7, 0, 0, 7); x.fill(); } }),
  phale: () => tranh(512, 256, (x, w, h) => { doc(x, w, h, [[0, '#ffd6fb'], [.5, '#e08cff'], [1, '#8f7bff']]); for (let i = 0; i < 90; i++) { x.fillStyle = ['rgba(255,255,255,.5)', 'rgba(140,60,230,.35)', 'rgba(120,220,255,.4)'][i % 3]; const X = rnd() * w, Y = rnd() * h, r = 16 + rnd() * 34; x.beginPath(); for (let k = 0; k < 3; k++) { const a = rnd() * 6.28; x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.fill(); } })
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
  dua: () => tranh(512, 512, x => { x.fillStyle = '#1d5c22'; x.fillRect(0, 0, 512, 512); tron(x, 246, '#8cc56a'); tron(x, 236, '#eef7d8'); tron(x, 222, toa(x, 222, [[0, '#ff5a5f'], [.6, '#f5333f'], [.9, '#ff5a58'], [1, '#ffc4b0']])); for (let i = 0; i < 260; i++) { const g = rnd() * 6.2832, r = rnd() * 195; x.fillStyle = i % 2 ? 'rgba(255,190,180,.22)' : 'rgba(170,0,20,.16)'; x.beginPath(); x.arc(256 + Math.cos(g) * r, 256 + Math.sin(g) * r, 2 + rnd() * 5, 0, 7); x.fill(); } hatQua(x, 13, 118, 135, 13, 7, '#1a0d08'); hatQua(x, 7, 60, 76, 12, 6, '#1a0d08'); }),
  tao: () => tranh(512, 512, x => { x.fillStyle = '#c4261c'; x.fillRect(0, 0, 512, 512); tron(x, 247, toa(x, 247, [[0, '#f3e6a8'], [.5, '#fdf5d2'], [.93, '#fbf0c4'], [1, '#e9d58c']])); x.strokeStyle = 'rgba(190,170,90,.55)'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832, r = 92 + Math.cos(a * 5) * 24; x.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } x.stroke(); for (let i = 0; i < 5; i++) { const g = i / 5 * 6.2832; x.save(); x.translate(256 + Math.cos(g) * 52, 256 + Math.sin(g) * 52); x.rotate(g); x.fillStyle = '#d9c27a'; x.beginPath(); x.ellipse(0, 0, 32, 15, 0, 0, 7); x.fill(); x.fillStyle = '#4a240d'; x.beginPath(); x.ellipse(3, 0, 17, 8, 0, 0, 7); x.fill(); x.restore(); } }),
  dau: () => tranh(512, 512, x => { x.fillStyle = '#8e0a17'; x.fillRect(0, 0, 512, 512); tron(x, 236, toa(x, 236, [[0, '#ff6a66'], [.55, '#e8212f'], [.86, '#cf1222'], [1, '#a50c1a']]));
    x.lineCap = 'round'; for (let i = 0; i < 22; i++) { const g = i / 22 * 6.2832 + rnd() * .14, r = 165 + rnd() * 40; x.strokeStyle = 'rgba(255,214,200,.85)'; x.lineWidth = 6; x.beginPath(); x.moveTo(256 + Math.cos(g) * 70, 256 + Math.sin(g) * 70); x.quadraticCurveTo(256 + Math.cos(g + .12) * r * .7, 256 + Math.sin(g + .12) * r * .7, 256 + Math.cos(g) * r, 256 + Math.sin(g) * r); x.stroke(); }
    x.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.2832, d = 82 + Math.sin(a * 6) * 9 + rnd() * 8; x.lineTo(256 + Math.cos(a) * d * .8, 256 + Math.sin(a) * d * 1.1); } x.fillStyle = toa(x, 100, [[0, '#ff9c93'], [.35, '#ffd8cc'], [1, '#fff0e6']]); x.fill();
    x.fillStyle = 'rgba(205,30,45,.7)'; x.beginPath(); x.ellipse(256, 256, 9, 52, 0, 0, 7); x.fill();
    hatQua(x, 24, 214, 224, 9, 5.5, '#ffcf5a'); }),
  xoai: () => tranh(512, 512, x => { x.fillStyle = '#e88a1a'; x.fillRect(0, 0, 512, 512); tron(x, 246, toa(x, 246, [[0, '#ffc53a'], [.6, '#ffb01f'], [1, '#ff9a12']])); for (let i = 0; i < 160; i++) { const g = rnd() * 6.2832, r = 110 + rnd() * 100; x.strokeStyle = i % 2 ? 'rgba(255,235,150,.35)' : 'rgba(225,110,0,.2)'; x.lineWidth = 2 + rnd() * 2; x.beginPath(); x.moveTo(256 + Math.cos(g) * r, 256 + Math.sin(g) * r); x.lineTo(256 + Math.cos(g) * (r + 26), 256 + Math.sin(g) * (r + 26)); x.stroke(); } x.fillStyle = '#e9cf8a'; x.beginPath(); x.ellipse(256, 256, 104, 58, .4, 0, 7); x.fill(); x.strokeStyle = '#c9a458'; x.lineWidth = 6; x.stroke(); }),
  long: () => tranh(512, 512, x => { x.fillStyle = '#d81b72'; x.fillRect(0, 0, 512, 512); tron(x, 244, '#ff8fc0'); tron(x, 228, toa(x, 228, [[0, '#ffffff'], [.8, '#faf6f8'], [1, '#ffdceb']])); for (let i = 0; i < 420; i++) { const g = rnd() * 6.2832, r = Math.sqrt(rnd()) * 212; x.fillStyle = '#1c1620'; x.beginPath(); x.ellipse(256 + Math.cos(g) * r, 256 + Math.sin(g) * r, 4.6, 3, g, 0, 7); x.fill(); } }),
  xiem: () => tranh(512, 512, x => { x.fillStyle = '#4a2c14'; x.fillRect(0, 0, 512, 512); tron(x, 232, '#6d4522'); tron(x, 220, '#fffdf6'); tron(x, 158, toa(x, 158, [[0, '#cfd6cf'], [.7, '#e4e8df'], [1, '#b9bdb2']])); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.arc(256, 256, 118, 3.5, 4.7); x.stroke(); }),
  phale: () => tranh(512, 512, x => { x.fillStyle = '#a35cf0'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, b = (i + 1) / 16 * 6.2832; x.fillStyle = ['#ffe3ff', '#e7a6ff', '#c7b8ff', '#f7c6ff'][i % 4]; x.beginPath(); x.moveTo(256, 256); x.lineTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250); x.lineTo(256 + Math.cos(b) * 250, 256 + Math.sin(b) * 250); x.fill(); } tron(x, 70, '#ffffff'); })
};
/* mau: nước quả · dang: tỉ lệ trục · cung: 0 mềm đến 1 cứng, dùng cho tiếng cắt */
export const KIEU = {
  cam:   {mau: '#ff9a1c', dang: [1, .95, 1], nham: .46, bump: .9, cung: .35, la: 'cuong'},
  chanh: {mau: '#b9e03c', dang: [.94, 1.12, .94], nham: .38, bump: .8, cung: .3, la: 'num'},
  kiwi:  {mau: '#8fd130', dang: [.93, 1.12, .93], nham: .92, bump: 1.3, cung: .15, la: 'num'},
  dua:   {mau: '#ff3d48', dang: [.97, 1.08, .97], nham: .3, bump: .2, cung: .8},
  tao:   {mau: '#ffe9a0', dang: [1.02, .94, 1.02], nham: .24, bump: .1, cung: .6, la: 'cuong'},
  dau:   {mau: '#ff2f3f', dang: [1, 1.12, 1], nham: .34, bump: .7, cung: .1, la: 'dai', hinh: 'dau'},
  xoai:  {mau: '#ffb21f', dang: [.86, 1.16, .8], nham: .36, bump: .15, cung: .25, la: 'cuong'},
  long:  {mau: '#ff5fa6', dang: [.9, 1.14, .9], nham: .42, bump: .4, cung: .3, la: 'vay'},
  xiem:  {mau: '#f4f7ee', dang: [1, 1.04, 1], nham: .95, bump: 1, cung: 1},
  phale: {mau: '#e9a8ff', dang: [1, 1.05, 1], nham: .08, bump: 0, cung: .9, hinh: 'phale', sang: .4}
};
/* cuống và lá: chỉ để nhìn, biến mất khi quả đứt */
function dungLa(kieu, r) {
  const n = new THREE.Group(), xanh = new THREE.MeshStandardMaterial({color: '#4f9a2c', roughness: .55, side: THREE.DoubleSide}), nau = new THREE.MeshStandardMaterial({color: '#5b3a1a', roughness: .8});
  const la = (dai, rong) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(rong, dai * .45, 0, dai); s.quadraticCurveTo(-rong, dai * .45, 0, 0); return new THREE.ShapeGeometry(s, 5); };
  if (kieu === 'cuong') { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * .045, r * .06, r * .42, 6), nau); c.position.y = r * 1.08; c.rotation.z = .15; const l = new THREE.Mesh(la(r * .72, r * .3), xanh); l.position.y = r * 1.08; l.rotation.set(.5, .3, -1.05); n.add(c, l); }
  if (kieu === 'num') { const c = new THREE.Mesh(new THREE.SphereGeometry(r * .11, 8, 6), nau); c.position.y = r * 1.11; c.scale.y = .75; n.add(c); }
  if (kieu === 'dai') { const g = la(r * .62, r * .24); for (let i = 0; i < 7; i++) { const p = new THREE.Group(), l = new THREE.Mesh(g, xanh); l.rotation.x = 1.75; p.rotation.y = i / 7 * 6.2832; p.position.y = r * .98; p.add(l); n.add(p); } const c = new THREE.Mesh(new THREE.CylinderGeometry(r * .05, r * .05, r * .3, 6), xanh); c.position.y = r * 1.1; n.add(c); }
  if (kieu === 'vay') { const g = la(r * .5, r * .17), hong = new THREE.MeshStandardMaterial({color: '#9cc24a', roughness: .5, side: THREE.DoubleSide}); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const p = new THREE.Group(), l = new THREE.Mesh(g, hong), a = -.55 + j * .5; l.position.set(0, Math.sin(a) * r * 1.1, Math.cos(a) * r * .88); l.rotation.x = .55 - a * .4; p.rotation.y = (i + (j % 2) / 2) / 6 * 6.2832; p.add(l); n.add(p); } }
  return n;
}
/* vết nứt quanh quả dừa sau nhát đầu */
export function vetNut(r) { const m = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * .035, 5, 26), new THREE.MeshBasicMaterial({color: '#fff6df'})); return m; }
/* dựng một lần: khối đã theo cỡ thật, vật liệu vỏ và ruột */
export function dungQua(QUA) {
  for (const k in KIEU) {
    const K = KIEU[k], r = QUA[k].r; let g = K.hinh === 'phale' ? new THREE.IcosahedronGeometry(r, 1) : new THREE.SphereGeometry(r, 26, 15).toNonIndexed(); g.scale(...K.dang);
    if (K.hinh === 'dau') { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / (r * 1.12), t = .74 + .3 * Math.sin((y + 1) * 1.15) - (y < 0 ? .16 * y * y : 0); p.setX(i, p.getX(i) * t); p.setZ(i, p.getZ(i) * t); } }
    if (K.hinh) g.computeVertexNormals();
    if (K.la) K.laGoc = dungLa(K.la, r); g.computeBoundingSphere();
    const map = VO[k](), vo = new THREE.MeshStandardMaterial({map, bumpMap: K.bump ? map : null, bumpScale: K.bump, roughness: K.nham, envMapIntensity: K.sang ? 2.2 : 1, flatShading: K.hinh === 'phale'}); if (K.sang) { vo.emissive.set('#b060ff'); vo.emissiveIntensity = K.sang; }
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
