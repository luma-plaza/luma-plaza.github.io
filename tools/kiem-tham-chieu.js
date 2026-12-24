// Kiểm tham chiếu tệp & số phiên bản (?v=) giữa các trang HTML. Chạy: node tools/kiem-tham-chieu.js
// Bắt: tệp HTML trỏ tới tệp không tồn tại; cùng một tệp nhưng mỗi trang một số ?v= (người dùng giữ bản cache cũ);
// #lpVer của Plaza/Sảnh 3D khác BAN trong sw.js.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), skip = new Set(['node_modules', '.git', '.claude', 'vendor', 'tools']);
const htmls = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
  if (skip.has(f.name)) continue; const p = path.join(d, f.name);
  if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) htmls.push(p); } })(root);
const errs = [], vers = {};
for (const h of htmls) {
  const s = fs.readFileSync(h, 'utf8'), base = path.dirname(h);
  for (const m of s.matchAll(/(?:(?:src|href)=|"(?:swim|slice)\/[a-z-]+":)"([^"#?:]+)(?:\?v=(\d+))?"/g)) {
    const u = m[1]; if (/^(https?:|\/\/|data:|mailto)/.test(u) || !/\.(js|css|png|jpg|webp|m4a|mp3|svg|json|woff2?)$/.test(u)) continue;
    const p = path.normalize(path.join(base, u));
    if (!fs.existsSync(p)) errs.push('TỆP KHÔNG TỒN TẠI: ' + path.relative(root, h) + ' → ' + u);
    if (m[2]) ((vers[p] = vers[p] || {})[m[2]] = vers[p][m[2]] || []).push(path.relative(root, h));
  }
}
for (const [p, d] of Object.entries(vers)) if (Object.keys(d).length > 1)
  errs.push('LỆCH ?v= ' + path.relative(root, p).replace(/\\/g, '/') + ': ' + Object.entries(d).map(([v, hs]) => v + ' (' + hs.join(', ') + ')').join(' | '));
const ban = (fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/BAN\s*=\s*'([^']+)'/) || [])[1];
for (const h of ['index.html', 'sanh3d/index.html']) {
  const m = fs.readFileSync(path.join(root, h), 'utf8').match(/build (lpz-v\d+)/);
  if (!m || m[1] !== ban) errs.push('#lpVer ' + h + ' = ' + (m && m[1]) + ' khác BAN sw.js = ' + ban);
}
const nb = +(ban || '').slice(5), so = '0.' + Math.floor(nb / 100) + '.' + nb % 100;       // số phiên bản đi theo build (tools/bump.py)
for (const [h, re] of [['index.html', /v([\d.]+) · build/], ['sanh3d/index.html', /v([\d.]+) · build/], ['poker/index.html', /version: '([^']*)', build: 'lpz-v/]]) {
  const m = fs.readFileSync(path.join(root, h), 'utf8').match(re); if (!m || m[1] !== so) errs.push('Phiên bản ' + h + ' = ' + (m && m[1]) + ', phải là ' + so);
}
console.log(errs.length ? errs.join('\n') + '\n\n' + errs.length + ' LỖI' : 'ĐẠT: ' + htmls.length + ' trang HTML, tham chiếu đủ, ?v= đồng nhất, #lpVer = ' + ban);
process.exit(errs.length ? 1 : 0);
