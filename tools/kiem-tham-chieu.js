// Kiểm tham chiếu tệp & số phiên bản (?v=) giữa các trang HTML. Chạy: node tools/kiem-tham-chieu.js
// Bắt: tệp HTML trỏ tới tệp không có trên trang (xét cả ba trang: goc, world, card — tools/duong.js); cùng một tệp nhưng mỗi trang một số ?v=
// (người dùng giữ bản cache cũ); #lpVer của Plaza/Sảnh 3D khác BAN trong sw.js.
const fs = require('fs'), path = require('path'), D = require('./duong.js'), { danhSach } = require('./dong-goi.js');
const errs = new Set(), vers = {}, doc = f => fs.readFileSync(path.join(D.GOC, f), 'utf8');
let so_trang = 0;
for (const kieu of D.KIEU) {
  const ds = danhSach(kieu);
  for (const [trang, f] of ds) {
    if (!trang.endsWith('.html') || /(^|\/)(vendor|tools)\//.test(trang)) continue;
    so_trang++;
    for (const m of doc(f).matchAll(/(?:(?:src|href)=|"(?:swim|slice)\/[a-z-]+":)"([^"#?:]+)(?:\?v=(\d+))?"/g)) {
      const u = m[1]; if (/^(https?:|\/\/|data:|mailto)/.test(u) || !/\.(js|css|png|jpg|webp|m4a|mp3|svg|json|woff2?)$/.test(u)) continue;
      const dich = path.posix.join('/', path.posix.dirname(trang), u).slice(1), tep = ds.get(dich);   // '..' quá gốc thì trình duyệt giữ ở gốc
      if (!tep) errs.add('TỆP KHÔNG CÓ trên trang ' + kieu + ': ' + f + ' → ' + u);
      else if (m[2]) ((vers[tep] = vers[tep] || {})[m[2]] = vers[tep][m[2]] || new Set()).add(f);
    }
  }
}
// World là app 13+: không mang theo hình đồ bàn bài (mặt bàn, lưng bài, chip bán trong Shop của Card)
for (const u of danhSach('world').keys()) if (/^img\/(felt|back|chip|room-[cs]\d|throw)-/.test(u)) errs.add('World kèm hình bàn bài: ' + u + ' (dời sang card/)');
for (const [p, d] of Object.entries(vers)) if (Object.keys(d).length > 1)
  errs.add('LỆCH ?v= ' + p + ': ' + Object.entries(d).map(([v, hs]) => v + ' (' + [...hs].join(', ') + ')').join(' | '));
const ban = (doc('world/sw.js').match(/BAN\s*=\s*'([^']+)'/) || [])[1];
for (const h of ['world/index.html', 'world/sanh3d/index.html']) {
  const m = doc(h).match(/build (lpz-v\d+)/);
  if (!m || m[1] !== ban) errs.add('#lpVer ' + h + ' = ' + (m && m[1]) + ' khác BAN sw.js = ' + ban);
}
const nb = +(ban || '').slice(5), so = '0.' + Math.floor(nb / 100) + '.' + nb % 100;       // số phiên bản đi theo build (tools/bump.py)
for (const [h, re] of [['world/index.html', /v([\d.]+) · build/], ['world/sanh3d/index.html', /v([\d.]+) · build/], ['card/index.html', /version: '([^']*)', build: 'lpz-v/]]) {
  const m = doc(h).match(re); if (!m || m[1] !== so) errs.add('Phiên bản ' + h + ' = ' + (m && m[1]) + ', phải là ' + so);
}
console.log(errs.size ? [...errs].join('\n') + '\n\n' + errs.size + ' LỖI' : 'ĐẠT: ' + so_trang + ' lượt trang HTML, tham chiếu đủ, ?v= đồng nhất, #lpVer = ' + ban);
process.exit(errs.size ? 1 : 0);
