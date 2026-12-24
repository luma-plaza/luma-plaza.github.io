/* node world/pho/selftest-den.js — luật thắp đèn: số bóng, mức, thay đổi, và khớp với điểm cấp World thật */
const DUONG = require('../../tools/duong.js'), D = require('./core/den.js'); let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('HỎNG', t); } };
ok(D.bong(0) === 0 && D.bong(-5) === 0 && D.bong(NaN) === 0 && D.bong(undefined) === 0, 'chưa chơi là chưa sáng');
ok(D.bong(1) === 1, 'ván đầu sáng bóng đầu'); ok(D.bong(1e9) === D.BONG, 'không vượt 25 bóng');
for (let k = 1; k <= D.BONG; k++) { ok(D.bong(D.can(k)) === k, 'đủ điểm bóng ' + k); ok(D.bong(D.can(k) - 1) === k - 1, 'thiếu một điểm bóng ' + k); }
ok(D.can(5) === 10 && D.can(15) === 90 && D.can(25) === 250, 'mốc mức 1, 3, 5'); ok(D.muc(4) === 0 && D.muc(5) === 1 && D.muc(24) === 4 && D.muc(25) === 5, 'mức');
const t = D.thayDoi({ reef: 4, blocks: 9, swim: 25, roe: 'x' }, { reef: 6, bonbon: 0, blocks: 9, slice: 1, swim: 20, roe: 2 });
ok(t.map(x => x.khu).join() === 'reef,slice,roe', 'chỉ khu tăng: ' + t.map(x => x.khu)); ok(t[0].len && t[0].muc === 1 && !t[1].len && t[2].tu === 0, 'lên mức'); ok(D.thayDoi(null, { reef: 1 }).length === 1, 'chưa có sổ nhớ');
const Q = require(DUONG.join('kit/quests.js')), kho = {}, S = { getItem: k => k in kho ? kho[k] : null, setItem: (k, v) => { kho[k] = String(v); }, removeItem: k => { delete kho[k]; } };
let s = Q.stats(S); ok(D.tong(D.tuSo(s)) === 0, 'người mới: phố chưa sáng'); kho.lpBlocksState = JSON.stringify({ games: 12, lines: 300 }); s = Q.stats(S);
ok(s['khu.blocks'] === 42 && D.tuSo(s).blocks === 10, 'Blocks 12 ván, 300 dòng: 10 bóng, đang ' + s['khu.blocks']); ok(D.KHU.every(k => Number.isFinite(s['khu.' + k])), 'đủ sáu khu có điểm'); ok(D.tuSo(s).reef === 0, 'khu khác không đổi');
console.log(bad ? bad + ' HỎNG' : 'ĐẠT ' + n + ' phép'); process.exit(bad ? 1 : 0);
