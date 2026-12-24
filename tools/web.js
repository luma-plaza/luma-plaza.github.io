#!/usr/bin/env node
/* Máy chủ thử (thay cho python -m http.server): node tools/web.js [goc|world|card] [cổng]
   goc (mặc định, cổng 8741): World ở gốc, Card ở /poker/. world, card: đúng như trang riêng của mỗi app. */
const http = require('http'), fs = require('fs'), path = require('path'), D = require('./duong.js');
const kieu = process.argv[2] || 'goc', cong = +(process.argv[3] || 8741);
const KIEU = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4', mp3: 'audio/mpeg', glb: 'model/gltf-binary' };
http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400); return r.end(); }
  let p = D.tep(u + (u.endsWith('/') ? 'index.html' : ''), kieu);
  if (!p.startsWith(D.GOC + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, b) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': (KIEU[p.split('.').pop()] || 'application/octet-stream'), 'cache-control': 'no-cache' }); r.end(b);
  });
}).listen(cong, '127.0.0.1', () => console.log(`Trang ${kieu}: http://localhost:${cong}/`));
