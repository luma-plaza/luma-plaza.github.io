#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Vẽ ảnh thẻ, biểu tượng và logo LUMA SLICE từ chính quả 3D của game (Chrome ẩn): node tools/lam-anh-slice.js <thư-mục-xem-thử>
   Ghi PNG vào thư mục đó, rồi nén ra img/zone-slice.webp, img/game-slice.webp, slice/img/logo.webp bằng Python Pillow. Hình Codex về thì thay ba tệp này. */
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), http = require('http'), path = require('path'), cuaSo = require('./cua-so.js');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const OUT = path.resolve(process.argv[2] || '.'), GOC = path.join(__dirname, '..'), nghi = ms => new Promise(r => setTimeout(r, ms)), LOAI = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', woff2: 'font/woff2', json: 'application/json', m4a: 'audio/mp4' };
const VE = async () => {
  const T = await import('three'), { cat } = await import('slice/cat'), { KIEU } = await import('slice/qua'), { rd, canh: goc } = await import('slice/canh'), R = SLICE.R, ra = {};
  const V = (x, y, z) => new T.Vector3(x, y, z), tam = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let hat = 7; const rn = () => (hat = hat * 16807 % 2147483647) / 2147483647;
  const san = () => { const s = new T.Scene(); s.environment = goc.environment; s.add(new T.HemisphereLight('#fff1d8', '#2a3a44', 1.3)); const a = new T.DirectionalLight('#ffe6b8', 2.7), b = new T.DirectionalLight('#9fd6ff', 1.3); a.position.set(-260, 520, 620); b.position.set(420, 60, 180); s.add(a, b); return s; };
  const nua = (s, loai, x, y, r, goc, tach, ngua = .8) => {                 // quả bổ đôi: hai nửa tách theo đường chém, ngửa ruột ra trước
    const K = KIEU[loai], n = V(-Math.sin(goc), Math.cos(goc), 0), k = r / R.QUA[loai].r;
    cat(K.geo, n, 0).forEach((g, i) => { const o = new T.Mesh(g.clone(), K.vl), d = i ? -1 : 1; o.geometry.setDrawRange(g.drawRange.start, g.drawRange.count); o.scale.setScalar(k); o.frustumCulled = false;
      const truc = V(Math.cos(goc), Math.sin(goc), 0).multiplyScalar(-d); o.quaternion.setFromAxisAngle(truc, ngua + (i ? .12 : 0)); o.position.set(x + n.x * d * tach, y + n.y * d * tach, i * 5); s.add(o); }); };
  const qua = (s, loai, x, y, r, rx, rz) => { const K = KIEU[loai], o = new T.Mesh(K.geo, K.vl[0]); if (K.laGoc) o.add(K.laGoc.clone()); o.scale.setScalar(r / R.QUA[loai].r); o.position.set(x, y, 0); o.rotation.set(rx, 0, rz); s.add(o); };
  const chup = (s, w, h, k = 2) => {                                        // chụp trên nền đen và trắng để tách độ trong suốt
    const cam = new T.OrthographicCamera(0, w, h, 0, 1, 6000), doc = c => { s.background = new T.Color(c); rd.setPixelRatio(1); rd.setSize(w * k, h * k, false); rd.render(s, cam); const t = tam(w * k, h * k), x = t.getContext('2d'); x.drawImage(rd.domElement, 0, 0); return [t, x, x.getImageData(0, 0, w * k, h * k)]; }; cam.position.z = 3000;
    const [t, x, A] = doc('#000000'), B = doc('#ffffff')[2]; for (let i = 0; i < A.data.length; i += 4) { const a = 255 - (B.data[i + 1] - A.data[i + 1]); A.data[i + 3] = a; if (a > 0 && a < 255) for (let j = 0; j < 3; j++) A.data[i + j] = Math.min(255, A.data[i + j] * 255 / a); } x.putImageData(A, 0, 0); return t; };
  const vetVang = (x, x0, y0, x1, y1, day, cong = 0) => {                   // vệt lưỡi vàng: nhọn hai đầu, lõi trắng, quầng cam
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, mx = (x0 + x1) / 2 + nx * cong, my = (y0 + y1) / 2 + ny * cong;
    const la = (d, mau, mo) => { x.save(); x.globalCompositeOperation = 'lighter'; x.shadowColor = '#ff9a20'; x.shadowBlur = mo; x.fillStyle = mau; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx + nx * d, my + ny * d, x1, y1); x.quadraticCurveTo(mx - nx * d, my - ny * d, x0, y0); x.fill(); x.restore(); };
    la(day * 2.2, 'rgba(255,140,30,.28)', day * 3); la(day, 'rgba(255,196,84,.9)', day * 1.5); la(day * .38, '#fffbe6', 0); };
  const giot = (x, cx, cy, goc, dai, n, mau, to) => { for (let i = 0; i < n; i++) { const u = (rn() - .5) * dai, v = (rn() - .5) * dai * .5 * (1 - Math.abs(u) / dai), px = cx + Math.cos(goc) * u - Math.sin(goc) * v, py = cy + Math.sin(goc) * u + Math.cos(goc) * v, r = to * (.18 + Math.pow(rn(), 3)); x.fillStyle = mau[i % mau.length]; x.beginPath(); x.ellipse(px, py, r * 1.35, r, goc, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.arc(px - r * .3, py - r * .35, r * .25, 0, 7); x.fill(); } };
  { // thẻ 840×360 (vẽ gấp đôi): trái tối để đặt chữ
    const c = tam(1680, 720), x = c.getContext('2d'); let g = x.createRadialGradient(1180, 330, 20, 1120, 380, 1150); g.addColorStop(0, '#8a4a17'); g.addColorStop(.35, '#46230e'); g.addColorStop(.75, '#1a0e08'); g.addColorStop(1, '#0c0705'); x.fillStyle = g; x.fillRect(0, 0, 1680, 720);
    for (let i = 0; i < 9000; i++) { x.fillStyle = i % 3 ? 'rgba(0,0,0,.12)' : 'rgba(255,225,180,.04)'; x.fillRect(rn() * 1680, rn() * 720, 2.5, 2.5); }
    for (let i = 0; i < 26; i++) { const r = 5 + rn() * 34, px = 560 + rn() * 1100, py = rn() * 720; g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,196,96,.16)'); g.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    const s = san(), a = .42; nua(s, 'dua', 585, 178, 104, a, 58, .95); nua(s, 'cam', 382, 92, 47, a, 27, .9); nua(s, 'kiwi', 762, 270, 42, a, 24, .9); qua(s, 'dau', 412, 268, 40, .3, .5); qua(s, 'chanh', 768, 92, 36, .4, -.7); qua(s, 'xoai', 322, 192, 27, .4, 1);
    x.save(); x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowBlur = 40; x.shadowOffsetY = 26; x.drawImage(chup(s, 840, 360), 0, 0); x.restore();
    giot(x, 1170, 364, -a, 1000, 80, ['#e8283a', '#ff4a50', '#c9182c'], 15); giot(x, 764, 536, -a, 330, 26, ['#ff9a1c', '#ffb840'], 9); giot(x, 1524, 180, -a, 260, 20, ['#8fd130', '#b9e03c'], 8); vetVang(x, 560, 634, 1690, 130, 17, 0); ra.the = c.toDataURL(); }
  { // biểu tượng tròn 132 (vẽ 528)
    const c = tam(528, 528), x = c.getContext('2d'); x.save(); x.beginPath(); x.arc(264, 264, 246, 0, 7); x.clip(); let g = x.createRadialGradient(220, 170, 10, 264, 264, 270); g.addColorStop(0, '#ff9b3a'); g.addColorStop(.55, '#c2451a'); g.addColorStop(1, '#5c1508'); x.fillStyle = g; x.fillRect(0, 0, 528, 528);
    const s = san(); nua(s, 'dua', 66, 65, 40, .62, 19, .95); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 18; x.shadowOffsetY = 10; x.drawImage(chup(s, 132, 132, 4), 0, 0); x.shadowColor = 'transparent'; giot(x, 264, 264, -.62, 420, 22, ['#ff4a50', '#ffd0b0'], 11); vetVang(x, 40, 424, 488, 104, 15); x.restore();
    g = x.createLinearGradient(0, 0, 0, 528); g.addColorStop(0, '#fff0b8'); g.addColorStop(.45, '#e2a93a'); g.addColorStop(1, '#8a5510'); x.strokeStyle = g; x.lineWidth = 18; x.beginPath(); x.arc(264, 264, 250, 0, 7); x.stroke(); ra.nho = c.toDataURL(); }
  { // logo 640×180 (vẽ 1280×360): chữ vàng khối, SLICE bị chém chéo
    const W = 1280, H = 360, chu = tam(W, H), x = chu.getContext('2d'), P = '"Palatino Linotype","Book Antiqua",Georgia,serif'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    const ds = []; let X = 0; for (const [ch, f] of [['L', 226], ['UMA', 184], [' ', 120], ['S', 226], ['LICE', 184]]) { x.font = 'bold ' + f + 'px ' + P; for (const k of ch) { ds.push([k, f, X]); X += x.measureText(k).width + (k === ' ' ? 0 : 1); } }
    const tl = 1190 / X, y0 = 262; x.setTransform(tl, 0, 0, 1.0, (W - 1190) / 2, 0); const moi = fn => ds.forEach(([k, f, px]) => { x.font = 'bold ' + f + 'px ' + P; fn(k, px); });
    x.strokeStyle = '#2a0f04'; x.lineWidth = 30; moi((k, p) => x.strokeText(k, p, y0 + 5)); x.strokeStyle = '#7a3c08'; x.lineWidth = 17; moi((k, p) => x.strokeText(k, p, y0 + 2)); x.strokeStyle = '#ffe9a0'; x.lineWidth = 8; moi((k, p) => x.strokeText(k, p, y0 - 1));
    let g = x.createLinearGradient(0, 110, 0, 265); [[0, '#fff3b0'], [.3, '#ffcf3e'], [.52, '#f0a21a'], [.56, '#c26d08'], [.72, '#f3a81e'], [1, '#ffe27a']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; moi((k, p) => x.fillText(k, p, y0));
    const c = tam(W, H), z = c.getContext('2d'), ax = 640, ay = 306, bx = 1262, by = 66, l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l;      // đường chém qua SLICE
    const ph = (d, tr) => { z.save(); z.beginPath(); z.rect(630, 0, 700, H); z.clip(); z.beginPath(); const e = 900, tx = (bx - ax) / l, ty = (by - ay) / l; z.moveTo(ax - tx * e, ay - ty * e); z.lineTo(bx + tx * e, by + ty * e); z.lineTo(bx + tx * e + nx * d * e, by + ty * e + ny * d * e); z.lineTo(ax - tx * e + nx * d * e, ay - ty * e + ny * d * e); z.clip(); z.drawImage(chu, nx * d * tr + tx * d * -tr * .6, ny * d * tr + ty * d * -tr * .6); z.restore(); };
    z.save(); z.beginPath(); z.rect(0, 0, 630, H); z.clip(); z.drawImage(chu, 0, 0); z.restore(); ph(1, 6); ph(-1, 6);
    const s = san(); nua(s, 'cam', 604, 147, 21, .37, 9, .9); z.drawImage(chup(s, 640, 180), 0, 0); giot(z, 1190, 92, -.37, 170, 12, ['#ff9a1c', '#ffc04a'], 8); vetVang(z, ax - 30, ay + 12, bx + 12, by - 8, 7); ra.logo = c.toDataURL(); }
  return ra;
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const may = http.createServer((q, r) => { const f = DUONG.join(decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': LOAI[path.extname(f).slice(1)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }); await new Promise(r => may.listen(0, '127.0.0.1', r));
  const dir = cuaSo.dir('lpanh-'), p = spawn(CHROME, [...cuaSo(0), '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  try {
    let cong; for (let k = 0; k < 100 && !cong; k++) { await nghi(100); try { cong = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch (e) {} }
    const ws = new WebSocket((await (await fetch(`http://127.0.0.1:${cong}/json`)).json()).find(t => t.type === 'page').webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r); ws.onmessage = m => { const d = JSON.parse(m.data); if (cho.has(d.id)) { cho.get(d.id)(d.result); cho.delete(d.id); } };
    const goi = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), js = async e => { const r = await goi('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description); return r.result.value; };
    await goi('Page.enable'); await goi('Page.navigate', { url: `http://127.0.0.1:${may.address().port}/slice/index.html` }); for (let k = 0; k < 150 && !(await js('!!window.SLICE').catch(() => 0)); k++) await nghi(100); await nghi(1200);
    const ra = await js(`(${VE})()`); for (const k in ra) fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(ra[k].split(',')[1], 'base64')); ws.close();
    fs.mkdirSync(DUONG.join('slice/img'), { recursive: true });
    execFileSync('python', ['-c', `import sys;from PIL import Image\no,g=sys.argv[1:]\nfor a,b,s,m in [('the','img/zone-slice',(840,360),'RGB'),('nho','img/game-slice',(132,132),'RGBA'),('logo','slice/img/logo',(640,180),'RGBA')]: Image.open(o+'/'+a+'.png').convert(m).resize(s,Image.LANCZOS).save(g+'/'+b+'.webp',quality=86,method=6)`, OUT, GOC]); console.log('xong: ' + Object.keys(ra).join(', '));
  } catch (e) { console.log('LỖI', e.message); process.exitCode = 1; } finally { may.close(); p.kill(); setTimeout(() => process.exit(), 400); }
})();
