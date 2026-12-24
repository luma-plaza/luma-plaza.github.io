#!/usr/bin/env node
/* LÊN THẬT: đưa đúng bản Sếp vừa thử lên https://luma-plaza.github.io cho mọi người chơi. CHỈ chạy khi Sếp vừa nói "lên thật" cho đúng số bản đó.
   Chạy: node tools/len-that.js lpz-v395            → chỉ kiểm, in ra sẽ làm gì
         node tools/len-that.js lpz-v395 --len      → làm thật: máy chủ trước (nếu đổi), web sau, rồi so từng tệp
   Thêm [commit] nếu không phải HEAD. Từ chối khi commit khác bản đang ở trang thử (tài liệu, bộ kiểm khác nhau thì không sao). docs/TRANG-THU.md */
const path = require('path'), L = require('./len-chung.js');
const a = process.argv.slice(2), LEN = a.includes('--len'), ban = a.find(x => /^lpz-v\d+$/.test(x)), ref = a.find(x => !x.startsWith('--') && x !== ban) || 'HEAD';
(async () => {
  if (!ban) L.dung('ghi rõ số bản Sếp đã duyệt, ví dụ: node tools/len-that.js lpz-v395');
  L.git('fetch', '-q', 'origin', 'master'); try { L.git('fetch', '-q', 'origin', 'nguon'); } catch (e) {}   // mã nguồn của bản đang chạy; lần đầu chưa có nhánh này
  const t = L.thongTin(ref), cu = L.thongTin('origin/master');
  const r = await L.lay(L.THU + '/ban-thu.json?' + Date.now()); if (!r.ok) L.dung('trang thử chưa có bản nào.'); const thu = await r.json();
  if (t.ban !== ban) L.dung(`commit ${t.commit.slice(0, 7)} là ${t.ban}, không phải ${ban}.`);
  if (thu.web !== t.web || thu.mayChu !== t.mayChu) L.dung(`bản này khác bản đang ở trang thử (${thu.ban}, commit ${thu.commit.slice(0, 7)}). Chạy node tools/len-thu.js, Sếp thử lại rồi mới lên thật.`);
  if (L.soBan(t.ban) <= L.soBan(cu.ban)) L.dung(`số bản ${t.ban} chưa lớn hơn trang thật (${cu.ban}).`);
  if (cu.chia && !t.chia) L.dung('trang thật đã dựng từ mã chia thư mục mà bản này còn kiểu cũ. Gộp vào, lên thử lại.');
  try { L.git('merge-base', '--is-ancestor', cu.commit, t.commit); } catch (e) { L.dung('origin/master có commit mà bản này chưa có. Gộp vào, lên thử lại.'); }
  const doi = t.ds.filter(x => L.laWeb(x.f) && !cu.ds.some(y => y.f === x.f && y.h === x.h)), mc = t.mayChu !== cu.mayChu;
  console.log(`Trang thật ${cu.ban}, Card ${cu.card} → ${t.ban}, Card ${t.card}: ${doi.length} tệp đổi, máy chủ ${mc ? 'CÓ đổi' : 'không đổi'}. Khớp bản đã thử lúc ${thu.luc}.`);
  if (doi.some(x => x.f.startsWith('poker/')) && t.card === cu.card) console.log('Lưu ý: có tệp Card đổi mà số bản Card vẫn là ' + t.card + '.');
  if (!LEN) return console.log('Chỉ kiểm, chưa đưa gì lên. Sếp duyệt rồi thì thêm --len.');
  if (mc) { const x = L.trai(t.commit); try { console.log('Máy chủ thật…'); const s = L.wrangler(path.join(x.ra, 'server'), 'deploy'); console.log((s.match(/Version ID: .*/) || ['đã lên'])[0]); } finally { x.xoa(); } if ((await L.lay(L.MC_THAT + '/cau')).status !== 200) L.dung('máy chủ thật không trả lời đúng, CHƯA đẩy web.'); }
  console.log('Đẩy web…'); if (t.chia) {   // GitHub Pages đọc master ở dạng phẳng: đẩy mã nguồn sang nhánh nguon, rồi đẩy bản dựng lên master
    L.git('push', 'origin', t.commit + ':refs/heads/nguon');
    L.git('push', 'origin', L.dungCay(t, L.git('rev-parse', 'origin/master')) + ':refs/heads/master');
  } else L.git('push', 'origin', t.commit + ':refs/heads/master');
  let co = false; for (let i = 0; i < 60 && !co; i++) { await L.nghi(10000); try { co = (await (await L.lay(L.THAT + '/sw.js?' + Date.now())).text()).includes("'" + t.ban + "'"); } catch (e) {} }
  if (!co) L.dung('đã đẩy nhưng sau 10 phút trang thật chưa đổi, xem mục Actions của GitHub.');
  const s = await L.soWeb(L.THAT, doi);
  if (s.lech.length) { process.exitCode = 1; console.log('HỎNG: ' + s.lech.length + '/' + s.n + ' tệp lệch: ' + s.lech.slice(0, 10).join(', ')); } else console.log(`ĐẠT: ${t.ban} đã lên trang thật, ${s.n} tệp đổi đều khớp.`);
})().catch(L.hong);
