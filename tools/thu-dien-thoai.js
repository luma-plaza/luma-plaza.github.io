#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Mở bản đang làm trên điện thoại cùng Wi-Fi: node tools/thu-dien-thoai.js [trang]   (mặc định phố mới). Ctrl+C là tắt.
   Chỉ đưa ra tệp của game: đúng các thư mục trong MO và đúng các đuôi trong KIEU. Không bao giờ đưa server/, .git, tài liệu, công cụ. Đừng thay bằng python -m http.server: lệnh đó đưa cả dự án, gồm tệp bí mật, ra mạng.
   Trang mở kiểu này không gọi máy chủ thật (chốt ở kit/bao-loi.js), nên không sinh "Khách" giả. */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), GOC = path.join(__dirname, '..'), CONG = +process.env.CONG || 8742;
const MO = ['pho', 'sanh3d', 'kit', 'vendor', 'img', 'fonts', 'plaza', 'core', 'poker', 'fish', 'blocks', 'swim', 'bonbon', 'slice', 'roe'], GOCMO = /^(index|cai-dat|xem|privacy)\.html$|^manifest\.webmanifest$|^manifest\.json$/;
const KIEU = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', ico: 'image/x-icon', woff2: 'font/woff2', glb: 'model/gltf-binary', bin: 'application/octet-stream', wasm: 'application/wasm', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
function tep(url) { let u; try { u = decodeURIComponent(url.split(/[?#]/)[0]); } catch (e) { return null; } if (/[\\\0:]/.test(u)) return null; if (u.endsWith('/')) u += 'index.html'; const p = u.split('/').filter(Boolean); if (!p.length || p.some(x => x.startsWith('.') || x === 'tools' || x === 'node_modules')) return null; if (p.length === 1 ? !GOCMO.test(p[0]) : !MO.includes(p[0])) return null; const k = KIEU[p[p.length - 1].split('.').pop().toLowerCase()]; return k ? { f: DUONG.join(...p), k } : null; }
module.exports = { tep };
if (require.main === module) {
  const trang = process.argv[2] || 'pho/index.html?moi&fps';
  http.createServer((q, r) => { const t = (q.method === 'GET' || q.method === 'HEAD') && tep(q.url); if (!t) { r.writeHead(404); return r.end(); } fs.readFile(t.f, (e, d) => { r.writeHead(e ? 404 : 200, e ? {} : { 'content-type': t.k, 'cache-control': 'no-store' }); r.end(e ? '' : d); }); })
    .on('error', e => { console.log(e.code === 'EADDRINUSE' ? 'Cổng ' + CONG + ' đang bận, có thể máy chủ thử đã mở sẵn.' : e.message); process.exit(1); })
    .listen(CONG, '0.0.0.0', () => { const ds = Object.entries(os.networkInterfaces()).flatMap(([n, a]) => a.filter(x => x.family === 'IPv4' && !x.internal && /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(x.address)).map(x => [n, x.address])); console.log('Điện thoại nối cùng Wi-Fi rồi mở:'); for (const [n, a] of ds) console.log('  http://' + a + ':' + CONG + '/' + trang + '   (' + n + ')'); if (!ds.length) console.log('  (máy chưa nối mạng trong nhà)'); console.log('Ctrl+C để tắt.'); });
}
