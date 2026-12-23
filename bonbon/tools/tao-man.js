#!/usr/bin/env node
/* Sinh 80 màn LUMA BONBON và tự chỉnh độ khó bằng bot (bonbon/core/bot.js).
 * Chạy: node bonbon/tools/tao-man.js        → ghi bonbon/core/levels.js + in bảng tỉ lệ thắng
 *       node bonbon/tools/tao-man.js --xem  → chỉ in, không ghi
 *       MAN=47,50 node bonbon/tools/tao-man.js → chỉ tính lại các màn đó, màn khác giữ nguyên
 * Mỗi màn có tỉ lệ thắng mục tiêu (đường răng cưa: khó dần, cứ 5 màn có 1 màn khó, sau màn khó là màn dễ thở).
 * Màn có mục tiêu khác điểm: tìm SỐ LƯỢT ít nhất để bot thắng ≥ mục tiêu. Màn chỉ có điểm: giữ số lượt, đặt điểm cần đạt theo phân bố điểm của bot.
 * Mốc sao: 1 sao = thắng; 2 sao / 3 sao = phân vị 5% / 20% điểm các ván bot thắng: khoảng 4 trong 5 ván thắng được 3 sao (Sếp chốt 23/12/2026: Hành trình là chế độ DỄ, thử thách để cho chế độ khác; trước là 20% / 50%). */
'use strict';
const fs = require('fs'), path = require('path');
const M = require('../core/match3.js');
const B = require('../core/bot.js');
const N = 400, SKILL = .75, LUONG = 8;      // 160 ván thì có màn gặp may: đo lại bằng dãy ván khác thấp hơn mục tiêu gần 30%

/* ---------- dựng bản đồ ---------- */
const full = (w = 8, h = 8) => Array.from({length: h}, () => '.'.repeat(w));
const grid = (rows) => rows.map(r => r.replace(/[^ ]/g, c => c));      // giữ nguyên, chỉ để dễ đọc
const floorRect = (w, h, x0, y0, x1, y1, ch = '1') => Array.from({length: h}, (_, y) => Array.from({length: w}, (_, x) => (x >= x0 && x <= x1 && y >= y0 && y <= y1 ? ch : '.')).join(''));
const floorAll = (map, ch = '1') => map.map(r => r.replace(/[^ ]/g, ch));
const merge = (a, b) => a.map((r, y) => r.split('').map((c, x) => (b[y][x] !== '.' ? b[y][x] : c)).join(''));   // chồng chướng ngại lên map

// Hình bàn
const SH = {
  bevel: [' ...... ', '........', '........', '........', '........', '........', '........', ' ...... '],
  cross: ['  ....  ', '  ....  ', '........', '........', '........', '........', '  ....  ', '  ....  '],
  diamond: ['   ..   ', '  ....  ', ' ...... ', '........', '........', ' ...... ', '  ....  ', '   ..   '],
  hour: ['........', ' ...... ', '  ....  ', '   ..   ', '   ..   ', '  ....  ', ' ...... ', '........'],
  twin: ['...  ...', '...  ...', '........', '........', '........', '........', '...  ...', '...  ...'],
  ring: ['........', '........', '..    ..', '..    ..', '..    ..', '..    ..', '........', '........'],
  wide: full(9, 8),
  tall: full(7, 9),
  big: full(9, 9)
};

/* ---------- 80 màn ---------- */
// t: tỉ lệ thắng mục tiêu (bot), sẽ được tính tự động nếu không ghi.
const S = [];
const add = o => S.push(o);
// Chương 1: làm quen (1–10)
add({colors: 4, map: full(), goals: {score: 1}, moves: 15, note: 'Điểm, 4 màu'});
add({colors: 4, map: full(), goals: {collect: {0: 15, 1: 15}}, note: 'Thu thập 2 màu'});
add({colors: 5, map: full(), goals: {score: 1}, moves: 18, note: 'Điểm, 5 màu'});
add({colors: 5, map: full(), floor: floorRect(8, 8, 2, 2, 5, 5), goals: {cream: true}, note: 'Kem giữa bàn'});
add({colors: 5, map: SH.bevel, floor: floorRect(8, 8, 1, 1, 6, 6), goals: {cream: true}, note: 'Kem, bàn vát góc'});
add({colors: 5, map: full(), goals: {collect: {2: 20, 3: 20, 4: 20}}, note: 'Thu thập 3 màu'});
add({colors: 5, map: SH.cross, floor: floorRect(8, 8, 2, 1, 5, 6), goals: {cream: true}, note: 'Kem chữ thập'});
add({colors: 5, map: full(), goals: {drops: 1}, dropsOnBoard: 1, note: 'Hạt cacao đầu tiên'});
add({colors: 5, map: SH.wide, goals: {collect: {0: 25, 5: 0}}, note: 'Bàn rộng 9 cột'});
add({colors: 5, map: full(), floor: floorAll(full()), goals: {cream: true}, hard: true, note: 'KHÓ: kem cả bàn'});
// Chương 2: băng (11–20)
add({colors: 5, map: merge(full(), ['........', '........', '........', '..iiii..', '..iiii..', '........', '........', '........']), floor: floorRect(8, 8, 2, 3, 5, 4), goals: {cream: true}, note: 'Băng phủ kem'});
add({colors: 5, map: merge(full(), ['........', '........', '.i....i.', '.i....i.', '.i....i.', '.i....i.', '........', '........']), goals: {collect: {1: 25, 3: 25}}, note: 'Băng 2 cột'});
add({colors: 5, map: merge(SH.diamond, ['        ', '        ', '        ', '..IIII..', '..IIII..', '        ', '        ', '        '].map(r => r.replace(/ /g, '.'))), floor: floorRect(8, 8, 1, 2, 6, 5), goals: {cream: true}, note: 'Kim cương, băng dày'});
add({colors: 5, map: merge(full(), ['........', '........', '........', '........', 'iiiiiiii', '........', '........', '........']), goals: {drops: 2}, dropsOnBoard: 1, note: 'Cacao qua hàng băng'});
add({colors: 5, map: merge(full(), ['iiiiiiii', 'i......i', 'i......i', 'i......i', 'i......i', 'i......i', 'i......i', 'iiiiiiii']), floor: floorRect(8, 8, 1, 1, 6, 6), goals: {cream: true}, hard: true, note: 'KHÓ: viền băng, kem bên trong'});
add({colors: 5, map: SH.twin, goals: {collect: {0: 30, 2: 30}}, note: 'Bàn đôi'});
add({colors: 5, map: merge(full(), ['........', '..bbbb..', '........', '........', '........', '........', '..bbbb..', '........']), goals: {score: 1}, moves: 20, note: 'Hộp quà đầu tiên'});
add({colors: 5, map: merge(full(), ['........', '........', 'bb....bb', 'bb....bb', 'bb....bb', 'bb....bb', '........', '........']), floor: floorRect(8, 8, 2, 2, 5, 5), goals: {cream: true}, note: 'Hộp 2 bên, kem giữa'});
add({colors: 5, map: merge(full(), ['........', '........', '........', '.BBBBBB.', '........', '........', '........', '........']), goals: {drops: 2}, dropsOnBoard: 1, note: 'Cacao qua hàng hộp dày'});
add({colors: 5, map: merge(full(), ['........', '.bbbbbb.', '.b....b.', '.b....b.', '.b....b.', '.b....b.', '.bbbbbb.', '........']), floor: floorRect(8, 8, 2, 2, 5, 5, '2'), goals: {cream: true}, hard: true, note: 'KHÓ: khung hộp, kem 2 lớp'});
// Chương 3: sô-cô-la (21–30)
add({colors: 5, map: merge(full(), ['........', '........', '........', '........', '........', '........', '...xx...', '...xx...']), goals: {choc: true}, note: 'Sô-cô-la đầu tiên'});
add({colors: 5, map: merge(full(), ['x......x', '........', '........', '........', '........', '........', '........', 'x......x']), goals: {choc: true, collect: {4: 20}}, note: 'Sô-cô-la 4 góc'});
add({colors: 5, map: merge(full(), ['........', '........', '........', '...xx...', '...xx...', '........', '........', '........']), floor: floorAll(full()), goals: {cream: true}, note: 'Sô-cô-la giữa kem'});
add({colors: 5, map: merge(SH.bevel, ['        ', '        ', '        ', '        ', '        ', 'xx    xx', 'xx    xx', '        '].map(r => r.replace(/ /g, '.'))), goals: {drops: 2}, dropsOnBoard: 1, note: 'Cacao + sô-cô-la'});
add({colors: 5, map: merge(full(), ['........', '........', '........', '........', '........', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx']), goals: {choc: true}, hard: true, note: 'KHÓ: ba hàng sô-cô-la'});
add({colors: 6, map: full(), goals: {score: 1}, moves: 20, note: '6 màu'});
add({colors: 5, map: SH.hour, floor: floorRect(8, 8, 1, 0, 6, 2), goals: {cream: true}, note: 'Đồng hồ cát'});
add({colors: 5, map: SH.ring, goals: {collect: {1: 30, 5: 0}, drops: 1}, dropsOnBoard: 1, note: 'Bàn vòng'});
add({colors: 6, map: merge(full(), ['........', '........', '..iiii..', '..ibbi..', '..ibbi..', '..iiii..', '........', '........']), floor: floorRect(8, 8, 2, 2, 5, 5), goals: {cream: true}, note: 'Lõi hộp + băng'});
add({colors: 5, map: SH.tall, floor: floorAll(SH.tall), goals: {cream: true}, hard: true, note: 'KHÓ: bàn cao 9 hàng'});
// Chương 4: tổng hợp (31–40)
add({colors: 5, map: SH.big, goals: {collect: {0: 35, 2: 35}}, note: 'Bàn 9×9'});
add({colors: 5, map: merge(full(), ['........', '.x....x.', '........', '...bb...', '...bb...', '........', '.x....x.', '........']), floor: floorAll(full()), goals: {cream: true, choc: true}, note: 'Kem + sô-cô-la + hộp'});
add({colors: 5, map: merge(SH.cross, ['        ', '        ', 'ii    ii', '        ', '        ', 'ii    ii', '        ', '        '].map(r => r.replace(/ /g, '.'))), goals: {drops: 2}, dropsOnBoard: 2, note: '2 hạt cacao, bàn chữ thập'});
add({colors: 6, map: full(), goals: {collect: {0: 20, 1: 20, 2: 20, 3: 20}}, note: 'Thu thập 4 màu'});
add({colors: 6, map: merge(full(), ['bbbbbbbb', '........', '........', '........', '........', '........', '........', 'bbbbbbbb']), floor: floorRect(8, 8, 0, 1, 7, 6), goals: {cream: true}, hard: true, note: 'KHÓ: tường hộp trên dưới'});
add({colors: 5, map: SH.diamond, floor: merge(floorRect(8, 8, 1, 2, 6, 5), floorRect(8, 8, 3, 3, 4, 4, '2')), goals: {cream: true}, note: 'Kim cương, lõi kem 2 lớp'});
add({colors: 5, map: merge(SH.wide, ['.........', '.........', '.........', '.........', '.........', '.........', '.........', 'xx.....xx']), goals: {drops: 2}, dropsOnBoard: 1, note: 'Cacao giữa sô-cô-la'});
add({colors: 6, map: merge(full(), ['iiiiiiii', 'iiiiiiii', '........', '........', '........', '........', 'IIIIIIII', 'IIIIIIII']), goals: {collect: {4: 30, 5: 30}}, note: 'Băng hai đầu'});
add({colors: 6, map: merge(SH.twin, ['...  ...', '...  ...', '..bbbb..', '........', '........', '..bbbb..', '...  ...', '...  ...'].map(r => r.replace(/ /g, '.'))), floor: floorRect(8, 8, 0, 2, 7, 5), goals: {cream: true}, note: 'Bàn đôi, hộp giữa'});
add({colors: 6, map: merge(SH.big, ['.........', '.........', '..xxxxx..', '..x...x..', '..x.B.x..', '..x...x..', '..xxxxx..', '.........', '.........']), floor: floorRect(9, 9, 1, 1, 7, 7), goals: {cream: true, choc: true}, hard: true, note: 'KHÓ: thành sô-cô-la, kem cả bàn'});

// Chương 5: hũ mứt (41–50). Chữ mnopst = hũ màu 0–5, chỉ mở khi ghép đúng màu ngay cạnh
const O = '........';
add({colors: 5, map: [O, O, O, '..m..m..', O, O, O, O], goals: {hu: true}, note: 'Hũ mứt đầu tiên'});
add({colors: 5, map: [O, O, '.n....n.', O, O, '.o....o.', O, O], goals: {hu: true}, note: 'Hũ hai màu'});
add({colors: 5, map: SH.bevel.map((r, y) => y === 3 ? '...mp...' : y === 4 ? '...pm...' : r), floor: floorRect(8, 8, 2, 2, 5, 5), goals: {cream: true}, note: 'Kem quanh cụm hũ'});
add({colors: 5, map: [O, O, O, O, '.n.n.n..', O, O, O], goals: {hu: true, collect: {1: 20}}, note: 'Hũ vàng, thu vàng'});
add({colors: 5, map: [O, '.m.n.o..', O, O, O, '..p.s.m.', O, O], goals: {hu: true}, hard: true, note: 'KHÓ: sáu hũ năm màu'});
add({colors: 5, map: SH.wide, floor: floorRect(9, 8, 2, 2, 6, 5), goals: {cream: true}, note: 'Bàn rộng, kem giữa'});
add({colors: 5, map: [O, O, O, '.o....o.', O, '.m....m.', O, O], goals: {hu: true, drops: 1}, dropsOnBoard: 1, note: 'Bốn hũ, cacao'});
add({colors: 5, map: [O, O, '..i..i..', '..ommo..', '..i..i..', O, O, O], goals: {hu: true}, note: 'Hũ kẹp băng'});
add({colors: 5, map: SH.cross.map((r, y) => y === 3 ? '..n..n..' : y === 4 ? '..p..p..' : r), floor: floorRect(8, 8, 2, 2, 5, 5), goals: {cream: true, hu: true}, note: 'Chữ thập, hũ và kem'});
add({colors: 5, map: [O, '.mm..oo.', O, O, O, O, '.nn..pp.', O], goals: {hu: true}, hard: true, note: 'KHÓ: tám hũ bốn góc'});
// Chương 6: bánh quy (51–60). q/Q = bánh 1/2 lớp, rơi theo kẹo
add({colors: 5, map: [O, O, '..q..q..', O, O, O, O, O], goals: {quy: true}, note: 'Bánh quy đầu tiên'});
add({colors: 5, map: [O, '.qq..qq.', O, O, O, '.qq..qq.', O, O], goals: {quy: true}, note: 'Tám chiếc bánh'});
add({colors: 5, map: ['q......q', O, 'q......q', O, 'q......q', O, O, O], goals: {quy: true, collect: {2: 20}}, note: 'Bánh sát mép'});
add({colors: 5, map: [O, O, '..Q..Q..', O, '..Q..Q..', O, O, O], goals: {quy: true}, note: 'Bánh phủ sô-cô-la'});
add({colors: 5, map: ['qqqqqqqq', O, O, O, O, O, O, O], floor: floorRect(8, 8, 0, 5, 7, 7), goals: {cream: true, quy: true}, hard: true, note: 'KHÓ: hàng bánh rơi xuống kem'});
add({colors: 5, map: SH.twin.map((r, y) => y === 1 ? '.q.  .q.' : r), goals: {quy: true, collect: {0: 20}}, note: 'Bàn đôi, bánh'});
add({colors: 5, map: [O, '..qqqq..', O, O, O, O, O, O], goals: {drops: 2}, dropsOnBoard: 1, note: 'Cacao kẹt bánh'});
add({colors: 5, map: SH.diamond.map((r, y) => y === 3 ? '..Q..Q..' : r), floor: floorRect(8, 8, 1, 2, 6, 5), goals: {cream: true}, note: 'Kim cương, bánh và kem'});
add({colors: 5, map: SH.tall.map((r, y) => y === 2 ? '.q.q.q.' : r), goals: {quy: true, collect: {3: 25}}, note: 'Bàn cao, ba bánh'});
add({colors: 5, map: [O, '.QQQQQQ.', O, O, O, O, O, O], goals: {quy: true}, hard: true, note: 'KHÓ: sáu bánh phủ'});
// Chương 7: tiệc trà (61–70): hũ và bánh cùng vật cản cũ
add({colors: 5, map: [O, O, '.q....q.', O, '..m..n..', O, O, O], goals: {hu: true, quy: true}, note: 'Hũ và bánh'});
add({colors: 5, map: [O, O, O, '.o.xx.o.', O, O, O, O], goals: {hu: true, choc: true}, note: 'Hũ và sô-cô-la'});
add({colors: 5, map: SH.hour.map((r, y) => y === 1 ? ' q....q ' : r), floor: floorRect(8, 8, 2, 5, 5, 7), goals: {cream: true}, note: 'Đồng hồ cát, kem đáy'});
add({colors: 5, map: [O, O, '..bqqb..', O, O, O, O, O], goals: {quy: true, collect: {4: 25}}, note: 'Bánh kẹp hộp quà'});
add({colors: 5, map: [O, '.m....p.', O, '..iiii..', '..iiii..', O, '.n....o.', O], floor: floorRect(8, 8, 2, 3, 5, 4), goals: {cream: true, hu: true}, hard: true, note: 'KHÓ: băng giữa bốn hũ'});
add({colors: 4, map: full(), goals: {score: 1}, moves: 15, note: 'Bốn màu, nghỉ tay'});
add({colors: 5, map: SH.ring.map((r, y) => y === 0 ? '.q....q.' : y === 1 ? '..m..m..' : r), goals: {hu: true, quy: true}, note: 'Bàn vòng'});
add({colors: 5, map: SH.wide.map((r, y) => y === 6 ? '.n.....n.' : r), goals: {hu: true, drops: 2}, dropsOnBoard: 1, note: 'Bàn rộng, cacao và hũ'});
add({colors: 5, map: [O, O, 'Q......Q', O, O, 'x......x', O, O], goals: {quy: true, choc: true}, note: 'Bánh và sô-cô-la hai bên'});
add({colors: 5, map: SH.big.map((r, y) => y === 2 ? '..m...n..' : y === 6 ? '..o...p..' : r), floor: floorRect(9, 9, 3, 3, 5, 5, '2'), goals: {cream: true, hu: true}, hard: true, note: 'KHÓ: bàn 9×9, lõi kem 2 lớp'});
// Chương 8: đêm hội (71–80)
add({colors: 5, map: ['..q..q..', O, O, O, O, '..q..q..', O, O], goals: {quy: true, collect: {1: 20, 5: 0}}, note: 'Mở hội'});
add({colors: 5, map: SH.bevel.map((r, y) => y === 3 ? '.m.oo.m.' : r), goals: {hu: true}, note: 'Bốn hũ một hàng'});
add({colors: 5, map: [O, O, O, 'ii.qq.ii', O, O, O, O], floor: floorRect(8, 8, 0, 3, 7, 3), goals: {cream: true, quy: true}, note: 'Hàng băng và bánh'});
add({colors: 5, map: SH.twin.map((r, y) => y === 3 ? '.n....n.' : r), floor: floorRect(8, 8, 2, 2, 5, 5), goals: {cream: true, hu: true}, note: 'Bàn đôi, hũ và kem'});
add({colors: 5, map: ['.q.q.q.q', O, O, '..bbbb..', O, O, O, O], goals: {quy: true, drops: 2}, dropsOnBoard: 1, hard: true, note: 'KHÓ: bánh trên hộp, cacao'});
add({colors: 6, map: full(), goals: {collect: {0: 18, 5: 18}}, note: 'Sáu màu, thu hai màu'});
add({colors: 5, map: SH.cross.map((r, y) => y === 3 ? '.s....s.' : y === 1 ? '  q..q  ' : r), goals: {hu: true, quy: true}, note: 'Chữ thập đủ món'});
add({colors: 5, map: SH.tall.map((r, y) => y === 4 ? '.o...o.' : r), floor: floorRect(7, 9, 2, 3, 4, 5), goals: {cream: true, hu: true}, note: 'Bàn cao, kem và hũ'});
add({colors: 5, map: [O, '.q....q.', O, '...xx...', '...xx...', O, '.p....p.', O], goals: {hu: true, choc: true}, note: 'Sô-cô-la giữa tiệc'});
add({colors: 5, map: SH.big.map((r, y) => y === 1 ? '.q..Q..q.' : y === 4 ? '.m..b..n.' : y === 7 ? '.o.....p.' : r), floor: floorRect(9, 9, 3, 3, 5, 5), goals: {cream: true, hu: true, quy: true}, hard: true, note: 'KHÓ: tiệc lớn đủ món'});

/* ---------- đường độ khó ---------- */
function target(i, lv) {
  if (i < 5) return .97;
  let t = i < 40 ? .97 - (i / 39) * .12 : .92 - ((i - 40) / 39) * .07;   // .97 → .85, chương 5 dễ thở lại: .92 → .85
  if (lv.hard) t -= .07;                          // màn khó (màn 10, 15, 20…)
  else if (S[i - 1] && S[i - 1].hard) t += .04;   // màn sau màn khó: dễ thở
  return Math.round(Math.max(.75, Math.min(.97, t)) * 100) / 100;
}

function mk(i, spec, moves, score) {
  const goals = JSON.parse(JSON.stringify(spec.goals));
  if (goals.collect) for (const k in goals.collect) if (!goals.collect[k]) delete goals.collect[k];
  if (goals.score) goals.score = score || 1;
  const lv = {id: 'L' + (i + 1), colors: spec.colors, moves, map: spec.map, goals, stars: [1, 2, 3]};
  if (spec.floor) lv.floor = spec.floor;
  if (spec.dropsOnBoard) lv.dropsOnBoard = spec.dropsOnBoard;
  return lv;
}

function run(lv) {
  const wins = [], all = [];
  let w = 0;
  for (let k = 0; k < N; k++) {
    const r = B.playGame(lv, 1000 + k * 7919, SKILL);
    all.push(r.score);
    if (r.won) { w++; wins.push(r.score); }
  }
  return {rate: w / N, wins: wins.sort((a, b) => a - b), all: all.sort((a, b) => a - b)};
}
const pct = (arr, p) => arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * p))] : 0;
const round = (v, step) => Math.max(step, Math.round(v / step) * step);

const out = [], rows = [], CHI = process.env.MAN ? process.env.MAN.split(',').map(n => n - 1) : null;
function lam(spec, i) {
  const t = target(i, spec);
  let lv, res;
  if (spec.goals.score) {
    lv = mk(i, spec, spec.moves, 1);
    const r0 = run(lv);
    let goal = round(pct(r0.all, 1 - t), 500);
    for (;;) { lv = mk(i, spec, spec.moves, goal); res = run(lv); if (res.rate >= t || goal <= 500) break; goal -= 500; }
  } else {
    let lo = i < 5 ? 16 : 12, hi = 45;              // không để màn quá ngắn, bot giỏi hơn người mới
    while (lo < hi) {                              // số lượt ít nhất để đạt tỉ lệ thắng mục tiêu
      const mid = (lo + hi) >> 1;
      const r = run(mk(i, spec, mid));
      if (r.rate >= t) hi = mid; else lo = mid + 1;
    }
    lv = mk(i, spec, lo);
    res = run(lv);
  }
  const s1 = lv.goals.score || round(pct(res.wins, .02), 500);
  let s2 = Math.max(s1 + 500, round(pct(res.wins, .05), 500));
  const s3 = Math.max(s2 + 500, Math.floor(pct(res.wins, .2) / 500) * 500);
  if (i >= 40) s2 = Math.max(s2, Math.floor((s1 + s3) / 1000) * 500);      // mốc 1 và 2 sát nhau thì hai ngôi sao trên thanh điểm đè lên nhau
  lv.stars = [s1, s2, s3];
  lv.t = t;
  return {lv, dong: `${String(i + 1).padStart(2)}  lượt ${String(lv.moves).padStart(2)}  mục tiêu ${Math.round(t * 100)}%  bot thắng ${Math.round(res.rate * 100)}%  sao ${lv.stars.join('/')}  ${spec.note}`};
}
// mỗi tiến trình con làm các màn i % LUONG rồi in JSON, tiến trình chính gom lại
if (process.env.PHAN !== undefined) { S.forEach((s, i) => { if (CHI ? CHI.indexOf(i) % LUONG === +process.env.PHAN : i % LUONG === +process.env.PHAN) console.log(JSON.stringify([i, lam(s, i)])); }); process.exit(0); }
Promise.all(Array.from({length: LUONG}, (_, k) => new Promise((ok, hong) => require('child_process').execFile(process.execPath, [__filename], {env: Object.assign({}, process.env, {PHAN: k}), maxBuffer: 1e8}, (e, r) => e ? hong(e) : ok(r))))).then(rs => {
const cu = [];
if (CHI) { const t = fs.readFileSync(path.join(__dirname, '..', 'core', 'levels.js'), 'utf8').match(/^ \* +\d+  lượt .*$/gm).map(l => l.replace(/^ \*   /, '').trimEnd()); require('../core/levels.js').forEach((lv, i) => { if (!CHI.includes(i)) cu.push([i, {lv, dong: t[i]}]); }); }
rs.join('').split('\n').filter(Boolean).map(l => JSON.parse(l)).concat(cu).sort((a, b) => a[0] - b[0]).forEach(([, r]) => { out.push(r.lv); rows.push(r.dong); console.log(r.dong); });


if (!process.argv.includes('--xem')) {
  const body = out.map(lv => '    ' + JSON.stringify(lv)).join(',\n');
  const src = `/* LUMA BONBON — 80 màn. TỆP SINH TỰ ĐỘNG bởi bonbon/tools/tao-man.js (sửa thiết kế ở đó rồi chạy lại, đừng sửa tay).
 * Ký hiệu map/floor: xem đầu bonbon/core/match3.js. stars = mốc điểm 1/2/3 sao. t = tỉ lệ thắng mục tiêu của bot (skill ${SKILL}).
 * Bảng chỉnh độ khó lần chạy gần nhất:
${rows.map(r => ' *   ' + r).join('\n')}
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BONBON_LEVELS = factory();
})(this, function () {
  'use strict';
  return [
${body}
  ];
});
`;
  fs.writeFileSync(path.join(__dirname, '..', 'core', 'levels.js'), src);
  console.log('Đã ghi bonbon/core/levels.js (' + out.length + ' màn)');
}
});
