/* Vẽ nhãn dán nhắn tin từ mô hình mèo đen và vẹt của Sảnh 3D (sanh3d/thu.js): chụp nền trong, thêm phụ kiện, viền trắng kiểu nhãn dán.
   Chạy: node tools/ve-nhan-dan.js   → img/stk/<mã>.webp. Đổi mô hình hay tư thế thì chạy lại. Danh sách mã: STICKER trong poker/core/economy.js */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const GOC = path.join(__dirname, '..'), OUT = path.join(GOC, 'img/stk');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', CONG = 9950, nghi = ms => new Promise(r => setTimeout(r, ms));
const TRANG = `<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/vendor/three.module.min.js"}}</script><script type="module">
import * as THREE from 'three';
import { dungThu } from '/sanh3d/thu.js';
const S = 480, R = new THREE.WebGLRenderer({alpha: true, antialias: true, preserveDrawingBuffer: true}); R.setSize(S, S); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; document.body.appendChild(R.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 50);
const hemi = new THREE.HemisphereLight(0xfff1dd, 0x5a4a78, 2.6), den = new THREE.DirectionalLight(0xffe6c0, 2.4), ven = new THREE.DirectionalLight(0x9fb8ff, 3); den.position.set(2, 3, 4); ven.position.set(-3, 2, -2); scene.add(hemi, den, ven);
const T = dungThu({scene, env: null, STATIONS: [{id: 'shop', x: 0, z: 0, rotY: 0}, {id: 'friends', x: 0, z: 0, rotY: 0}], giau: () => {}});
T.dat(['parrot', 'cat']);
for (const q of Object.values(T.con)) { q.ngoai.position.set(0, 0, 0); q.ngoai.scale.setScalar(1); q.nhom.position.set(0, 0, 0); q.nhom.rotation.set(0, 0, 0); q.nhom.scale.setScalar(1); q.nhom.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.visible = false; }); }
const goc = {}; for (const [id, q] of Object.entries(T.con)) goc[id] = Object.fromEntries(Object.entries(q.bone).map(([k, b]) => [k, [b.position.clone(), b.rotation.clone(), b.scale.clone()]]));
/* tư thế: {parrot: {xương: {r:[x,y,z], s:[..]}}, cat: {...}} */
window.chup = p => {
  for (const [id, q] of Object.entries(T.con)) { q.ngoai.visible = !!p[id]; for (const [k, b] of Object.entries(q.bone)) { b.position.copy(goc[id][k][0]); b.rotation.copy(goc[id][k][1]); b.scale.copy(goc[id][k][2]); } const t = p[id] || {};
    for (const [k, v] of Object.entries(t)) { const b = q.bone[k]; if (!b) continue; if (v.r) b.rotation.set(...v.r); if (v.s) b.scale.set(...v.s); } }
  const hai = p.parrot && p.cat; const P = T.con.parrot.nhom, C = T.con.cat.nhom;
  P.position.set(hai ? -.27 : 0, hai ? .06 : 0, 0); C.position.set(hai ? .17 : 0, 0, 0); P.rotation.y = hai ? .35 : .42; C.rotation.y = p.quay ?? (hai ? -.45 : -.78);
  if (p.cat && !p.parrot) { cam.position.set(.18, .7, 2.35); cam.lookAt(.04, .24, .05); }
  else if (p.parrot && !p.cat) { cam.position.set(.15, .42, 2.25); cam.lookAt(0, .25, 0); }
  else { cam.position.set(.1, .75, 3.1); cam.lookAt(-.02, .26, 0); }
  R.render(scene, cam); return R.domElement.toDataURL('image/png');
};
window.xong = 1;
</script>`;
const NHAM = { mat: { s: [1, .13, 1] } }, MO = { mat: { s: [1.35, 1.35, 1.2] } };
const CANH = (t, p) => ({ canhT: { r: [0, 0, -t] }, canhP: { r: [0, 0, p] } });
const DS = {
  'meo-chao': { cat: { dau: { r: [-.05, -.1, .28] }, d2: { r: [0, .12, .05] }, d3: { r: [0, .2, .22] } }, them: ['tia'] },
  'meo-thuong': { cat: { ...NHAM, dau: { r: [0, 0, -.25] } }, them: ['tim'] },
  'meo-ngu': { quay: -.3, cat: { ...NHAM, dau: { r: [.45, 0, .12] } }, them: ['z'] },
  'meo-ua': { cat: { ...MO, dau: { r: [-.15, .1, -.18] }, taiT: { r: [0, 0, .12] }, taiP: { r: [0, 0, -.12] } }, them: ['hoi'] },
  'meo-gg': { cat: { dau: { r: [-.22, -.15, .05] }, d3: { r: [0, .15, .28] }, d2: { r: [0, .08, .06] } }, them: ['sao'] },
  'meo-buon': { cat: { dau: { r: [.32, -.05, -.22] }, taiT: { r: [0, 0, .75] }, taiP: { r: [0, 0, -.75] }, mat: { s: [1, .5, 1] } }, them: ['le'] },
  'vet-vao': { parrot: { ...CANH(1.25, 1.25), dau: { r: [-.1, 0, .1] } }, them: ['tia'] },
  'vet-hay': { parrot: { ...CANH(.75, .75), dau: { r: [-.15, .1, -.15] } }, them: ['hoa'] },
  'vet-doi': { parrot: { dau: { r: [.05, .75, .22] }, duoi: { r: [.25, 0, 0] } }, them: ['cham'] },
  'vet-haha': { parrot: { ...NHAM, ...CANH(.35, .35), dau: { r: [-.25, 0, .28] } }, them: ['tia'] },
  'vet-dinh': { parrot: { dau: { r: [-.08, -.2, 0] }, ...CANH(.2, .2) }, them: ['mien'] },
  'vet-bye': { parrot: { canhP: { r: [0, 0, 2.1] }, dau: { r: [0, -.15, -.16] } }, them: [] },
  'doi-choi': { parrot: { ...CANH(.9, .9), dau: { r: [0, .2, -.15] } }, cat: { dau: { r: [-.1, -.1, .2] }, d3: { r: [0, .15, .25] } }, them: ['sao'] },
  'doi-on': { parrot: { ...NHAM, dau: { r: [.1, .35, -.2] } }, cat: { ...NHAM, dau: { r: [0, -.2, .28] } }, them: ['tim'] }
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
    if (t === 'tim') { tim(385, 105, 40, '#ff4d72'); tim(84, 130, 24, '#ff7d9a'); tim(120, 64, 15, '#ff9db4'); }
    if (t === 'z') { chu('Z', 345, 130, 56, '#9fd2ff'); chu('z', 392, 86, 46, '#bfe0ff'); chu('z', 420, 50, 34, '#dff0ff'); }
    if (t === 'hoi') { chu('?', 385, 105, 112, '#ffd34d'); chu('!', 86, 120, 76, '#ff9a4d'); }
    if (t === 'sao') { sao(78, 110, 38, '#ffd34d'); sao(410, 85, 46, '#ffe58a'); sao(400, 210, 20, '#fff2c0'); }
    if (t === 'tia') { x.strokeStyle = '#ffd34d'; x.lineWidth = 13; x.lineCap = 'round'; for (const [ax, ay, bx, by] of [[70, 150, 40, 130], [80, 110, 62, 74], [118, 92, 116, 54], [410, 150, 440, 130], [400, 110, 418, 74]]) { x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); } }
    if (t === 'le') { x.fillStyle = '#58b8ff'; for (const [cx, cy, r] of [[390, 215, 20], [412, 270, 13]]) { x.beginPath(); x.moveTo(cx, cy - r * 2); x.quadraticCurveTo(cx + r * 1.2, cy, cx, cy + r); x.quadraticCurveTo(cx - r * 1.2, cy, cx, cy - r * 2); x.fill(); } }
    if (t === 'hoa') { let z = 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647, M = ['#ff4d72', '#ffd34d', '#4dd2ff', '#8dff9a', '#c48aff']; for (let i = 0; i < 26; i++) { const g = i % 2, cx = g ? 40 + r() * 90 : 350 + r() * 90, cy = 40 + r() * 190; x.save(); x.translate(cx, cy); x.rotate(r() * 6); x.fillStyle = M[i % 5]; x.fillRect(-9, -5, 18, 10); x.restore(); } }
    if (t === 'cham') for (let i = 0; i < 3; i++) { x.fillStyle = '#fff6d8'; x.strokeStyle = '#2a1446'; x.lineWidth = 7; x.beginPath(); x.arc(340 + i * 45, 92 - i * 8, 15, 0, 7); x.stroke(); x.fill(); }
    if (t === 'mien') { const cx = S / 2 + 2, cy = Math.max(64, Y - 8); x.fillStyle = '#ffc93d'; x.strokeStyle = '#8a5a10'; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); [[-62, 30], [-74, -34], [-32, -2], [0, -52], [32, -2], [74, -34], [62, 30]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](cx + p[0], cy + p[1])); x.closePath(); x.fill(); x.stroke(); for (const [px, py, m] of [[0, 10, '#ff4d72'], [-36, 14, '#4dd2ff'], [36, 14, '#4dd2ff']]) { x.fillStyle = m; x.beginPath(); x.arc(cx + px, cy + py, 9, 0, 7); x.fill(); } }
  }
  // viền trắng quanh mọi nét rồi bóng mềm
  const tr = document.createElement('canvas'); tr.width = tr.height = S; const v = tr.getContext('2d'); for (let i = 0; i < 32; i++) { const t = i / 32 * 6.2832; v.drawImage(c, Math.cos(t) * 11, Math.sin(t) * 11); } v.globalCompositeOperation = 'source-in'; v.fillStyle = '#fffaf0'; v.fillRect(0, 0, S, S);
  const o = document.createElement('canvas'); o.width = o.height = 256; const z = o.getContext('2d'); z.imageSmoothingQuality = 'high'; z.shadowColor = 'rgba(0,0,0,.45)'; z.shadowBlur = 8; z.shadowOffsetY = 4; z.drawImage(tr, 4, 2, 248, 248); z.shadowColor = 'transparent'; z.drawImage(c, 4, 2, 248, 248);
  return o.toDataURL('image/webp', .9);
}`;
(async () => {
  const sv = require('http').createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(TRANG); } const p = path.join(GOC, decodeURIComponent(u)); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': 'text/javascript' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 1, '127.0.0.1');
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
