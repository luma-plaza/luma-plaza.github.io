#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Cân đối Vàng: mỗi kiểu người chơi kiếm bao nhiêu Vàng một ngày, từ nguồn nào, mua được gì. Chạy: node tools/mo-phong-vang.js
   Thưởng nhiệm vụ, thành tựu, điểm danh, giá Shop và trần từng game đọc từ mã thật; số ván mỗi ngày là GIẢ ĐỊNH (KIEU).
   Vòng quay và rương chép từ plaza/plaza.js (EV_SPIN_PRIZES, EV_CHEST_PRIZES): đổi bên đó thì sửa ở đây. */
'use strict';
const Q = require(DUONG.tep('kit/quests.js')), R = require(DUONG.tep('poker/core/rank.js')), E = require(DUONG.tep('poker/core/economy.js')), AI = require(DUONG.tep('poker/core/aitool.js')), S = require(DUONG.tep('swim/core/swim.js')), B = require(DUONG.tep('blocks/core/tetris.js')), N = require(DUONG.tep('bonbon/core/match3.js')), O = require(DUONG.tep('roe/core/roe.js')), P = require(DUONG.tep('core/plaza.js'));
const tb = a => a.reduce((x, y) => x + y, 0) / a.length, NGAY = 84;
const ngay = i => new Date(Date.UTC(2026, 11, 28) + i * 864e5).toISOString().slice(0, 10);
const QUAY = (30 * 1 + 20 * 2 + 12 * 3 + 7 * 5 + 3 * 10) / 100 + (1 + 2 + 0) / 3;                     // vòng quay + rương, trung bình một ngày
const dd = d => { let v = 0; for (let i = 1; i <= d; i++) v += i === 30 ? 5 : i % 7 === 0 ? 3 : 1; return (v + P.monthMilestones(30).filter(m => d >= m.need).reduce((a, m) => a + m.gold, 0)) / 30; };   // d ngày điểm danh trong tháng 30 ngày
// số ván mỗi ngày · việc ngày làm xong · số việc tuần xong · ngày vào mỗi tháng · lời Reef · thắng thử thách Bonbon · Tình huống Card · thưởng rank mỗi tuần (rank, hạng)
const KIEU = [
  { ten: 'Ghé chơi (~15 phút)', swim: 1, blocks: 1, reef: 2, bon: 0, th: 0, viec: 2, tuan: 0, vao: 15 },
  { ten: 'Chơi đều (~45 phút)', swim: 2, blocks: 2, reef: 10, bon: .5, th: 1, viec: 3, tuan: 2, vao: 26, rank: [18, 6] },
  { ten: 'Chăm (~2 giờ)', swim: 4, blocks: 4, reef: 24, bon: .8, th: 2, viec: 5, tuan: 4, vao: 30, rank: [12, 4] },
  { ten: 'Cày hết trần', swim: 99, blocks: 99, reef: 40, bon: 1, th: 3, viec: 5, tuan: 4, vao: 30, rank: [1, 1] }];
const swimVan = 4.2, blocksVan = 3;                                                                // Vàng mỗi ván: đo bằng tools/mo-phong-van.js, tay vừa
const gia = E.COSMETIC.filter(x => x.gold > 0).map(x => x.gold), shop = gia.reduce((a, b) => a + b, 0), f1 = x => x.toFixed(1).padStart(6);
const viecNgay = k => tb([...Array(NGAY)].map((_, i) => Q.dailyOf(ngay(i)).map(q => q.gold).sort((a, b) => a - b).slice(0, k).reduce((a, b) => a + b, 0))) + Q.MOC.filter(m => k >= m.need).reduce((a, m) => a + m.gold, 0);
const viecTuan = k => tb([...Array(NGAY / 7)].map((_, i) => Q.weeklyOf(ngay(i * 7)).map(q => q.gold).sort((a, b) => a - b).slice(0, k).reduce((a, b) => a + b, 0))) / 7;
const CU = { 2: 2.5, 3: 4, 5: 7.6 };                                                                // nhiệm vụ trước 22/12: 4 việc 1–2 Vàng, làm đủ cả 4 thêm 2
console.log('Vàng trung bình mỗi ngày'); console.log(''.padEnd(22), ['  Game', ' Đ.danh', '  Quay', ' Việc', '  Tuần', '  Rank', '  TỔNG', '    CŨ', '  Tăng', ' Món 300', ' Món 1800'].join(' '));
for (const k of KIEU) {
  const t = k.vao / 30, game = (Math.min(S.DAILY_GOLD_CAP, k.swim * swimVan) + Math.min(B.DAILY_GOLD_CAP, k.blocks * blocksVan) + k.reef + k.bon * N.DAILY_REWARD + k.th) * t, d = dd(k.vao), q = QUAY * t, v = viecNgay(k.viec) * t, w = viecTuan(k.tuan), r = k.rank ? R.reward(...k.rank).gold / 7 : 0;
  const tong = game + d + q + v + w + r, cu = game + d + q + CU[k.viec] * t + r;
  console.log(k.ten.padEnd(22), [game, d, q, v, w, r, tong, cu].map(f1).join(' '), ('+' + Math.round(100 * (tong / cu - 1)) + '%').padStart(6), (Math.ceil(300 / tong) + ' ngày').padStart(8), (Math.ceil(1800 / tong) + ' ngày').padStart(9));
}
const tt = Q.ACH.reduce((a, x) => a + x.gold, 0), g = {}; Q.ACH.forEach(a => { g[a.g] = (g[a.g] || 0) + a.gold; });
console.log(`\nThành tựu: ${Q.ACH.length} mục, ${tt} Vàng, một lần (${Math.round(100 * tt / shop)}% giá trị Shop Card)`, JSON.stringify(g));
console.log(`Shop Card: ${gia.length} món, ${shop} Vàng · VIP AI Tool: ${AI.PLANS.map(p => p.label + ' ' + p.gold).join(', ')}`);
console.log('Trần lý thuyết một ngày:', Math.round(S.DAILY_GOLD_CAP + B.DAILY_GOLD_CAP + N.DAILY_GOLD_CAP + O.DAILY_GOLD_CAP + 40 + 3 + viecNgay(5) + viecTuan(4) + dd(30) + 12 + R.reward(1, 1).gold / 7), '(Bonbon chỉ tới trần khi còn sao mới, riêng Hành trình cả đời 240 sao)');
