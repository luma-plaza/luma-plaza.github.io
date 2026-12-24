const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Vẽ nhãn dán nhắn tin từ mô hình mèo đen và vẹt của Sảnh 3D (sanh3d/thu.js): chụp nền trong, thêm phụ kiện, viền trắng kiểu nhãn dán.
   Chạy: node tools/ve-nhan-dan.js   → img/stk/<mã>.webp. Đổi mô hình hay tư thế thì chạy lại. Danh sách mã: STICKER trong poker/core/economy.js */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const GOC = path.join(__dirname, '..'), OUT = DUONG.join('img/stk');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', CONG = 9950, nghi = ms => new Promise(r => setTimeout(r, ms));
const TRANG = `<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/vendor/three.module.min.js"}}</script><script type="module">
import * as THREE from 'three';
import { dungThu, lien } from '/sanh3d/thu.js';
const S = 480, R = new THREE.WebGLRenderer({alpha: true, antialias: true, preserveDrawingBuffer: true}); R.setSize(S, S); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; document.body.appendChild(R.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 50);
const hemi = new THREE.HemisphereLight(0xfff1dd, 0x5a4a78, 2.6), den = new THREE.DirectionalLight(0xffe6c0, 2.4), ven = new THREE.DirectionalLight(0x9fb8ff, 3); den.position.set(2, 3, 4); ven.position.set(-3, 2, -2); scene.add(hemi, den, ven);
const T = dungThu({scene, env: null, STATIONS: [{id: 'shop', x: 0, z: 0, rotY: 0}, {id: 'friends', x: 0, z: 0, rotY: 0}], giau: () => {}});
T.dat(['parrot', 'cat']);
for (const q of Object.values(T.con)) { q.ngoai.position.set(0, 0, 0); q.ngoai.scale.setScalar(1); q.nhom.position.set(0, 0, 0); q.nhom.rotation.set(0, 0, 0); q.nhom.scale.setScalar(1); q.nhom.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.visible = false; }); }
const goc = {}; for (const [id, q] of Object.entries(T.con)) goc[id] = Object.fromEntries(Object.entries(q.bone).map(([k, b]) => [k, [b.position.clone(), b.rotation.clone(), b.scale.clone()]]));
/* đồ chỉ nhãn dán mới có: chân mèo giơ lên vẫy (có đệm hồng), mắt nhắm là một nét cong */
const C0 = T.con.cat, P0 = T.con.parrot;
const longMeo = C0.nhom.children.find(o => o.isSkinnedMesh).material;
const to = (g, mau) => { const c = new THREE.Color(mau), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const bong = new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false}), tay = new THREE.Group();
tay.add(new THREE.Mesh(to(lien([[.25, .1, .1, 0, 0], [.3, .15, .13, .05, .05], [.41, .22, .17, .044, .044], [.462, .3, .19, .064, .066], [.472, .37, .195, .06, .058], [.474, .41, .195, 0, 0]], 18, 14), 0x070a1c), longMeo));
const dem = (x, y, rx, ry) => { const m = new THREE.Mesh(to(new THREE.SphereGeometry(1, 12, 8).scale(rx, ry, .012), 0xf08ba6), bong); m.position.set(x, y, .256); tay.add(m); };
dem(.465, .312, .032, .025); for (const [x, y] of [[.427, .354], [.452, .38], [.484, .38], [.507, .354]]) dem(x, y, .0125, .014);
C0.nhom.add(tay);
const net = (q, goc, diem, r, mau) => { const b = q.bone.dau, m = new THREE.Mesh(to(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(diem.map(p => new THREE.Vector3(p[0] - goc[0], p[1] - goc[1], p[2] - goc[2]))), 12, r, 6), mau), bong); b.add(m); return m; };
const NHAMAT = {cat: {}, parrot: {}};
for (const [ten, cong] of [['vui', 1], ['ngu', -1]]) {
  NHAMAT.cat[ten] = [-1, 1].map(s => { const x = .22 + s * .049; return net(C0, [.2, .25, .06], [[x - .027, .348 - cong * .009, .226], [x, .348 + cong * .011, .236], [x + .027, .348 - cong * .009, .226]], .0055, 0xffd36a); });
  NHAMAT.parrot[ten] = [-1, 1].map(s => { const c = [s * .0725, .434, .11], t = [s * .0135, 0, -.012]; return net(P0, [0, .33, .02], [[c[0] - t[0], c[1] - cong * .006, c[2] - t[2]], [c[0] + s * .004, c[1] + cong * .009, c[2] + .004], [c[0] + t[0], c[1] - cong * .006, c[2] + t[2]]], .0042, 0x17131a); });
}
/* tư thế: {parrot: {xương: {r:[x,y,z], s:[..]}}, cat: {...}, nham: 'vui' | 'ngu', tay: chân mèo giơ} */
window.chup = p => {
  for (const [id, q] of Object.entries(T.con)) { q.ngoai.visible = !!p[id]; for (const [k, b] of Object.entries(q.bone)) { b.position.copy(goc[id][k][0]); b.rotation.copy(goc[id][k][1]); b.scale.copy(goc[id][k][2]); } const t = p[id] || {};
    // đầu to hơn thật (kiểu nhãn dán) để thu còn 90px vẫn đọc được mặt
    q.bone.dau.scale.setScalar(id === 'cat' ? 1.6 : 1.55); if (id === 'parrot') q.bone.duoi.scale.setScalar(.62); else q.bone.than.scale.set(.88, 1, 1);
    for (const [k, v] of Object.entries(t)) { const b = q.bone[k]; if (!b) continue; if (v.r) b.rotation.set(...v.r); if (v.s) b.scale.set(...v.s); }
    for (const [ten, ds] of Object.entries(NHAMAT[id])) ds.forEach(m => m.visible = p.nham === ten);
    if (p.nham) q.bone.mat.scale.setScalar(.001); }
  tay.visible = !!p.tay; if (p.tay) C0.bone.tay.scale.setScalar(.001);
  const hai = p.parrot && p.cat, P = P0.nhom, C = C0.nhom;
  P.position.set(hai ? -.17 : 0, hai ? .02 : 0, hai ? .2 : 0); C.position.set(hai ? .06 : 0, 0, hai ? -.08 : 0);
  P.scale.setScalar(hai ? 1.05 : 1); P.rotation.y = p.xoayP ?? (hai ? .25 : .16); C.rotation.y = p.xoayC ?? (hai ? -.95 : -.66);
  if (p.cat && !p.parrot) { cam.position.set(.1, .62, 2.5); cam.lookAt(.06, .26, .05); }
  else if (p.parrot && !p.cat) { cam.position.set(.1, .42, 2.3); cam.lookAt(0, .25, 0); }
  else { cam.position.set(.1, .66, 3.1); cam.lookAt(0, .26, 0); }
  R.render(scene, cam); return R.domElement.toDataURL('image/png');
};
window.xong = 1;
</script>`;
const CANH = (t, p) => ({ canhT: { r: [0, 0, -t] }, canhP: { r: [0, 0, p] } });
const DS = {
  'meo-chao': { tay: 1, cat: { dau: { r: [0, .34, .14] } }, them: ['vay'] },
  'meo-thuong': { nham: 'vui', cat: { dau: { r: [0, .36, -.24] } }, them: ['tim'] },
  'meo-ngu': { nham: 'ngu', cat: { dau: { r: [.24, .3, .16] } }, them: ['z', 'trang'] },
  'meo-ua': { cat: { mat: { s: [1.3, 1.3, 1.2] }, dau: { r: [-.1, .42, -.3] } }, them: ['hoi'] },
  'meo-gg': { nham: 'vui', cat: { dau: { r: [-.1, .3, .1] } }, them: ['cup', 'sao'] },
  'meo-buon': { cat: { dau: { r: [.28, .34, -.16] }, taiT: { r: [0, 0, .32] }, taiP: { r: [0, 0, -.32] }, mat: { s: [1, .62, 1] } }, them: ['mua', 'le'] },
  'vet-vao': { parrot: { ...CANH(1.3, 1.3), dau: { r: [-.05, 0, .1] } }, them: ['game'] },
  'vet-hay': { nham: 'vui', parrot: { ...CANH(2.2, 2.2), dau: { r: [-.12, 0, -.08] } }, them: ['hoa'] },
  'vet-doi': { parrot: { dau: { r: [.08, .35, .26] } }, them: ['cat'] },
  'vet-haha': { nham: 'vui', parrot: { ...CANH(.6, .6), dau: { r: [-.22, 0, .34] } }, them: ['haha', 'le2'] },
  'vet-dinh': { parrot: { dau: { r: [-.06, -.1, 0] }, ...CANH(.55, .55) }, them: ['mien', 'sao'] },
  'vet-bye': { parrot: { canhP: { r: [0, 0, 2.25] }, dau: { r: [0, -.1, -.2] } }, them: ['chao2'] },
  'doi-choi': { parrot: { ...CANH(.5, .9), dau: { r: [0, .1, -.1] } }, cat: { dau: { r: [-.06, .72, .08] } }, them: ['lai'] },
  'doi-on': { nham: 'vui', parrot: { dau: { r: [.06, .2, -.22] } }, cat: { dau: { r: [.04, .66, .2] } }, them: ['hoahong'] }
};
// phụ kiện và viền nhãn dán vẽ bằng canvas
const VE = `async (url, them) => {
  const S = 480, im = new Image(); im.src = url; await im.decode();
  const c = document.createElement('canvas'); c.width = c.height = S; let x = c.getContext('2d');
  const d = document.createElement('canvas'); d.width = d.height = S; const y = d.getContext('2d'); y.drawImage(im, 0, 0);
  // khung bao của hình để đặt phụ kiện sát vào
  const a = y.getImageData(0, 0, S, S).data; let x0 = S, y0 = S, x1 = 0, y1 = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) if (a[(j * S + i) * 4 + 3] > 20) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const w = x1 - x0, h = y1 - y0, k = Math.min(360 / w, 340 / h), W = w * k, H = h * k, X = (S - W) / 2, Y = S - 40 - H;
  x.drawImage(d, x0, y0, w, h, X, Y, W, H);
  const tim = (cx, cy, r, m) => { x.fillStyle = m; x.beginPath(); x.moveTo(cx, cy + r); x.bezierCurveTo(cx - r * 1.6, cy, cx - r, cy - r * 1.3, cx, cy - r * .35); x.bezierCurveTo(cx + r, cy - r * 1.3, cx + r * 1.6, cy, cx, cy + r); x.fill(); };
  const sao = (cx, cy, r, m) => { x.fillStyle = m; x.beginPath(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, l = i % 2 ? r * .3 : r; x.lineTo(cx + Math.sin(t) * l, cy - Math.cos(t) * l); } x.fill(); };
  const chu = (s, cx, cy, co, m) => { x.font = '900 ' + co + 'px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = '#2a1446'; x.lineWidth = co * .16; x.strokeText(s, cx, cy); x.fillStyle = m; x.fillText(s, cx, cy); };
  for (const t of them) {
    const vien = (ve, mau, day = 9) => { x.beginPath(); ve(); x.fillStyle = mau; x.strokeStyle = '#2a1446'; x.lineWidth = day; x.lineJoin = 'round'; x.stroke(); x.fill(); };
    const giot = (cx, cy, r) => vien(() => { x.moveTo(cx, cy - r * 1.9); x.quadraticCurveTo(cx + r * 1.3, cy, cx, cy + r); x.quadraticCurveTo(cx - r * 1.3, cy, cx, cy - r * 1.9); }, '#58c4ff', 8);
    const cung = (cx, cy, r, a, b) => { x.lineCap = 'round'; for (const [m, d] of [['#2a1446', 24], ['#ffd34d', 14]]) { x.strokeStyle = m; x.lineWidth = d; x.beginPath(); x.arc(cx, cy, r, a, b); x.stroke(); } };
    if (t === 'tim') { tim(388, 122, 64, '#ff3d67'); tim(86, 130, 38, '#ff7d9a'); tim(150, 56, 24, '#ff9db4'); }
    if (t === 'z') { chu('Z', 330, 150, 96, '#9fd2ff'); chu('z', 392, 92, 72, '#c4e3ff'); chu('z', 432, 46, 50, '#e4f2ff'); }
    if (t === 'trang') vien(() => { x.arc(82, 98, 52, .55, 5.2); x.quadraticCurveTo(62, 112, 126, 126); }, '#ffd95e');
    if (t === 'hoi') { chu('?', 392, 112, 170, '#ffd34d'); chu('!', 84, 130, 100, '#ff9a4d'); }
    if (t === 'sao') { sao(70, 110, 50, '#ffd34d'); sao(416, 86, 56, '#ffe58a'); }
    if (t === 'vay') { const px = Math.min(S - 82, X + W - 30), py = Y + H * .42; cung(px, py, 48, -.8, .65); cung(px, py, 76, -.7, .55); }
    if (t === 'chao2') { const px = Math.min(S - 84, X + W - 24), py = Y + H * .26; cung(px, py, 52, -1.15, .35); cung(px, py, 80, -1.05, .25); }
    if (t === 'cup') { const cx = 100, cy = 340; vien(() => x.arc(cx - 58, cy - 26, 26, 0, 7), '#ffc93d'); vien(() => x.arc(cx + 58, cy - 26, 26, 0, 7), '#ffc93d');
      vien(() => { x.moveTo(cx - 64, cy - 62); x.lineTo(cx + 64, cy - 62); x.quadraticCurveTo(cx + 56, cy + 26, cx, cy + 34); x.quadraticCurveTo(cx - 56, cy + 26, cx - 64, cy - 62); }, '#ffc93d');
      vien(() => x.rect(cx - 14, cy + 32, 28, 34), '#e8a524'); vien(() => x.roundRect(cx - 48, cy + 62, 96, 30, 8), '#8a4fd0'); sao(cx, cy - 20, 32, '#fff6cf'); }
    if (t === 'mua') { const cx = 112, cy = 84; vien(() => { x.arc(cx - 44, cy + 10, 36, 1.57, 4.5); x.arc(cx, cy - 14, 48, 3.5, 5.9); x.arc(cx + 46, cy + 10, 36, 4.9, 1.57); x.closePath(); }, '#9fb0cc'); for (const [a, b] of [[-46, 76], [2, 92], [50, 76]]) giot(cx + a, cy + b, 11); }
    if (t === 'le') { giot(X + W - 18, Y + H * .66, 30); giot(X + W + 2, Y + H * .9, 18); }
    if (t === 'le2') { for (const [cx, cy, g] of [[96, 208, .75], [392, 190, -.75]]) { x.save(); x.translate(cx, cy); x.rotate(g); giot(0, 0, 24); x.restore(); } }
    if (t === 'haha') { chu('HA', 82, 96, 74, '#ffd34d'); chu('HA', 396, 74, 84, '#ffd34d'); }
    if (t === 'game') { const cx = 356, cy = 368; vien(() => x.roundRect(cx - 96, cy - 50, 192, 100, 50), '#7b4fe0'); x.fillStyle = '#fff'; x.fillRect(cx - 66, cy - 9, 46, 18); x.fillRect(cx - 52, cy - 23, 18, 46); for (const [a, b, m] of [[34, 14, '#4dd2ff'], [62, -14, '#ff4d72']]) vien(() => x.arc(cx + a, cy + b, 14, 0, 7), m, 6);
      cung(392, 190, 40, -1.3, .1); cung(90, 190, 40, 3.05, 4.45); }
    if (t === 'cat') { const cx = 384, cy = 122; for (const s of [-1, 1]) vien(() => x.roundRect(cx - 60, cy + s * 82 - 12, 120, 24, 8), '#c98a2e');
      vien(() => { x.moveTo(cx - 46, cy - 70); x.lineTo(cx + 46, cy - 70); x.quadraticCurveTo(cx + 44, cy - 24, cx + 10, cy); x.quadraticCurveTo(cx + 44, cy + 24, cx + 46, cy + 70); x.lineTo(cx - 46, cy + 70); x.quadraticCurveTo(cx - 44, cy + 24, cx - 10, cy); x.quadraticCurveTo(cx - 44, cy - 24, cx - 46, cy - 70); }, '#dff4ff');
      x.fillStyle = '#ffc93d'; x.beginPath(); x.moveTo(cx - 30, cy - 36); x.lineTo(cx + 30, cy - 36); x.lineTo(cx, cy - 4); x.fill(); x.beginPath(); x.moveTo(cx - 38, cy + 66); x.quadraticCurveTo(cx, cy + 10, cx + 38, cy + 66); x.fill(); x.fillRect(cx - 3, cy - 6, 6, 50); }
    if (t === 'hoa') { let z = 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647, M = ['#ff4d72', '#ffd34d', '#4dd2ff', '#8dff9a', '#c48aff']; for (let i = 0; i < 22; i++) { const g = i % 2, cx = g ? 30 + r() * 100 : 350 + r() * 100, cy = 30 + r() * 280; x.save(); x.translate(cx, cy); x.rotate(r() * 6); vien(() => x.rect(-17, -10, 34, 20), M[i % 5], 5); x.restore(); } sao(240, Math.max(46, Y - 26), 42, '#ffe58a'); }
    if (t === 'mien') { const cx = S / 2 + 2, cy = Math.max(70, Y - 26), k2 = 1.2; vien(() => { [[-62, 30], [-74, -34], [-32, -2], [0, -52], [32, -2], [74, -34], [62, 30]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](cx + p[0] * k2, cy + p[1] * k2)); x.closePath(); }, '#ffc93d'); for (const [px, py, m] of [[0, 10, '#ff4d72'], [-44, 16, '#4dd2ff'], [44, 16, '#4dd2ff']]) vien(() => x.arc(cx + px, cy + py, 11, 0, 7), m, 5); }
    if (t === 'lai') { const cx = 240, cy = 82; for (const g of [0, Math.PI]) { cung(cx, cy, 52, g + .35, g + 2.6); const a = g + 2.6, px = cx + Math.cos(a) * 52, py = cy + Math.sin(a) * 52; x.save(); x.translate(px, py); x.rotate(a + 1.571); vien(() => { x.moveTo(-28, -4); x.lineTo(28, -4); x.lineTo(0, 34); x.closePath(); }, '#ffd34d', 8); x.restore(); } sao(62, 130, 40, '#ffd34d'); sao(422, 120, 46, '#ffe58a'); }
    if (t === 'hoahong') { const cx = 240, cy = 366; x.lineCap = 'round'; x.strokeStyle = '#2f9e57'; x.lineWidth = 18; x.beginPath(); x.moveTo(cx, cy + 20); x.lineTo(cx, cy + 92); x.stroke(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; vien(() => x.arc(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36, 28, 0, 7), '#ff5c8a', 8); } vien(() => x.arc(cx, cy, 27, 0, 7), '#ffd34d', 7); tim(92, 100, 34, '#ff7d9a'); tim(398, 90, 44, '#ff4d72'); }
  }
  // viền trắng quanh mọi nét rồi bóng mềm
  // bào mỏng trước khi nở viền: ria và nét mảnh không được mang viền riêng
  const loi = document.createElement('canvas'); loi.width = loi.height = S; const l = loi.getContext('2d'); l.drawImage(c, 0, 0); l.globalCompositeOperation = 'destination-in'; for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) l.drawImage(c, a, b);
  const tr = document.createElement('canvas'); tr.width = tr.height = S; const v = tr.getContext('2d'); for (let i = 0; i < 32; i++) { const t = i / 32 * 6.2832; v.drawImage(loi, Math.cos(t) * 13, Math.sin(t) * 13); } v.globalCompositeOperation = 'source-in'; v.fillStyle = '#fffaf0'; v.fillRect(0, 0, S, S);
  const o = document.createElement('canvas'); o.width = o.height = 256; const z = o.getContext('2d'); z.imageSmoothingQuality = 'high'; z.shadowColor = 'rgba(0,0,0,.45)'; z.shadowBlur = 8; z.shadowOffsetY = 4; z.drawImage(tr, 4, 2, 248, 248); z.shadowColor = 'transparent'; z.drawImage(c, 4, 2, 248, 248);
  return o.toDataURL('image/webp', .9);
}`;
(async () => {
  const sv = require('http').createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(TRANG); } const p = DUONG.join(decodeURIComponent(u)); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': 'text/javascript' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 1, '127.0.0.1');
  const ch = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=' + CONG, '--user-data-dir=' + require('./cua-so.js').dir('lpstk-'), '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  try {
    let tg; for (let i = 0; i < 80 && !tg; i++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') console.log('LỖI TRANG', d.params.exceptionDetails.exception.description); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description); return r.result.value; };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (CONG + 1) + '/' });
    for (let i = 0; i < 80 && !await js('!!window.xong').catch(() => 0); i++) await nghi(150);
    fs.mkdirSync(OUT, { recursive: true });
    for (const [ma, t] of Object.entries(DS)) {
      const { them, ...tu } = t, u = await js(`(${VE})(chup(${JSON.stringify(tu)}), ${JSON.stringify(them)})`);
      fs.writeFileSync(path.join(OUT, ma + '.webp'), Buffer.from(u.split(',')[1], 'base64'));
    }
    console.log('đã vẽ', Object.keys(DS).length, 'nhãn dán vào img/stk'); ws.close();
  } catch (e) { console.log('LỖI', e.message); process.exitCode = 1; } finally { ch.kill(); sv.close(); setTimeout(() => process.exit(), 300); }
})();
