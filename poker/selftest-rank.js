/* Kiểm luật Rank: node poker/selftest-rank.js */
const R = require('./core/rank.js'); let bad = 0, n = 0;
const ok = (c, t, x) => { n++; if (!c) { bad++; console.log('FAIL ' + t, x === undefined ? '' : x); } };
const mon = Date.parse('2026-12-28T00:00:00+07:00'), H = 3600e3, D = 24 * H, e = (o, t) => Object.assign({ t: t || mon + H, m: 'h', b: 0, c: 4 }, o);
ok(R.week(mon) === '2026-12-28' && R.week(mon - 1) === '2026-12-21' && R.week(mon + 7 * D - 1) === '2026-12-28', 'tuần đổi đúng 00:00 thứ Hai giờ Việt Nam');
ok(R.weekStart('2026-12-28') === mon && R.weekEnd('2026-12-28') === mon + 7 * D && R.addWeek('2026-12-28', 1) === '2027-01-04', 'đầu tuần, cuối tuần, qua năm');
ok([20, 17, 16, 13, 12, 9, 8, 5, 4, 1].map(R.tier).join('') === '0011223344' && R.sub(20) === 0 && R.sub(1) === 3, 'năm bậc, mỗi bậc bốn rank');
{ const s = R.fresh(20, mon + H); ok(R.score(s, e({ b: 10 })) === 11 && s.p === 1011, 'thắng 10 BB = +11'); ok(R.score(s, e({ b: -10 })) === -9, 'thua 10 BB = −9');
  ok(R.score(s, e({ b: 500 })) === 51 && R.score(s, e({ b: -500 })) === -49, 'trần 50 BB mỗi chiều'); ok(R.score(s, e({ b: -1, x: 1 })) === -1, 'hết giờ tự bỏ: không có +1'); ok(s.n === 5 && s.dn === 5, 'đếm ván');
  ok(R.score(s, e({ m: 's', b: 27, n: 40 })) === 100 && s.n === 45, 'giải: trần +100, tính số ván'); ok(R.score(s, e({ m: 's', b: -1, n: 8 })) === -10, 'giải thua −10'); ok(R.score(s, e({ b: NaN })) === 1, 'số lạ không làm hỏng điểm'); }
{ const s = R.fresh(12, mon + H); ok(R.score(s, e({ b: 9, c: 0 })) === 5 && R.score(s, e({ b: -9, c: 0 })) === -8 && R.score(s, e({ b: 9, c: 1 })) === 10, 'phòng thấp hơn rank: thắng còn nửa, thua đủ'); }
{ const s = R.fresh(20, mon + H); for (let i = 0; i < 150; i++) R.score(s, e({})); const p = s.p; ok(p === 1150 && R.score(s, e({ b: 30 })) === 0 && R.score(s, e({ b: -5 })) === 0 && R.score(s, e({ m: 's', b: -1, n: 8 })) === 0 && s.p === p, 'quá 150 ván một ngày: không cộng, không trừ'); ok(R.score(s, e({ b: 5 }, mon + 26 * H)) === 6, 'sang ngày mới tính đủ lại'); }
{ const s = R.fresh(20, mon + H); let t = 0; for (let i = 0; i < 9; i++) t += R.score(s, e({ m: 'o', b: 20 })); ok(t === 50 && R.score(s, e({ m: 'o', b: -20 })) === -19, 'bàn mời bạn: một ngày cộng tối đa 50, thua vẫn trừ'); }
{ const z = r => { const c = { 1: 0, 0: 0, '-1': 0 }; for (let p = 1; p <= 50; p++) c[R.zone(r, p, 50)]++; return c[1] + '/' + c[0] + '/' + c[-1]; };
  ok(z(10) === '10/25/15', '50 người: 10 lên, 25 giữ, 15 tụt', z(10)); ok(z(1) === '0/35/15' && z(20) === '10/40/0', 'rank 1 không lên, rank 20 không tụt');
  ok(R.next(20, 1, 50) === 18 && R.next(11, 3, 50) === 9 && R.next(10, 1, 50) === 9 && R.next(20, 4, 50) === 19 && R.next(5, 36, 50) === 6 && R.next(5, 35, 50) === 5, 'top 3 của rank 20–11 lên hai rank');
  const c = R.cut(1000); ok(c.up === 200 && c.down === 300, '1000 người thật: 200 lên, 300 tụt'); }
{ let up = true; for (let r = 1; r < 20; r++) for (let p = 1; p <= 10; p++) { const a = R.reward(r, p), b = R.reward(r + 1, p); if (a.chips <= b.chips || a.gold < b.gold) up = false; if (p < 10 && R.reward(r, p + 1).chips >= a.chips) up = false; }
  ok(up, 'thưởng tăng theo rank và theo hạng'); ok(R.reward(1, 1).chips === 3e6 && R.reward(1, 1).gold === 120 && R.reward(20, 1).chips === 30000 && R.reward(20, 10).gold === 1 && !R.reward(5, 11), 'mức thưởng đúng bảng'); }
{ const s = R.fresh(15, mon + H); s.n = 40; s.p = 1300; const o = R.roll(s, { pos: 5, n: 50 }, mon + 7 * D); ok(o && o.nr === 14 && s.r === 14 && o.chips === 30000 && s.p === 1000 && s.n === 0 && s.best === 14, 'chốt tuần: lên rank, nhận thưởng, điểm về 1000', JSON.stringify(o)); ok(R.roll(s, null, mon + 8 * D) === null, 'cùng tuần thì không chốt lần nữa'); }
{ const s = R.fresh(15, mon + H); s.n = 10; ok(R.roll(s, null, mon + 7 * D) === null && s.r === 15 && s.idle === 1, 'nghỉ một tuần: giữ rank'); const o = R.roll(s, null, mon + 14 * D); ok(s.r === 16 && o.idle === 2 && o.nr === 16, 'nghỉ tuần thứ hai: tụt 1'); }
{ const s = R.fresh(5, mon + H); s.n = 40; const o = R.roll(s, { pos: 20, n: 50 }, mon + 30 * D); ok(s.r === 7 && o.r === 5 && o.nr === 7 && o.pos === 20, 'chơi một tuần rồi vắng ba tuần: tuần đầu giữ, sau đó tụt 2', s.r); s.r = 20; s.wk = '2027-01-04'; R.roll(s, null, mon + 400 * D); ok(s.r === 20, 'không tụt quá 20'); }
{ const s = R.fresh(20, mon - D); s.n = 99; s.p = 2000; ok(R.roll(s, { pos: 1, n: 50 }, mon + 1) === null && s.r === 20 && s.wk === '2026-12-28' && s.p === 1000, 'tuần chạy thử không chốt'); }
{ const wk = '2026-12-28', a = R.bots(wk, 7, 50, mon + 3 * D), b = R.bots(wk, 7, 50, mon + 3 * D); ok(JSON.stringify(a) === JSON.stringify(b) && new Set(a.map(x => x.name)).size === 50, 'người lấp bảng: ổn định, không trùng tên');
  const med = r => { let v = []; for (let w = 0; w < 12; w++) v = v.concat(R.bots(R.addWeek(wk, w), r, 50, mon + 400 * D).map(x => x.p)); v.sort((x, y) => y - x); return [v[v.length * .2 | 0], v[v.length * .7 | 0]]; };
  const m = [20, 15, 10, 5, 1].map(med); ok(m.every((x, i) => !i || x[0] > m[i - 1][0]), 'rank cao thì mốc lên rank cao hơn', JSON.stringify(m)); console.log('mốc lên / mốc tụt ở rank 20,15,10,5,1:', JSON.stringify(m));
  const bd = R.board(wk, 7, [{ id: 'a', name: 'Tôi', av: 'p1', p: 99999, t: 5 }, { id: 'b', name: 'Kia', av: 'p1', p: 0, t: 5 }], mon + 3 * D);
  ok(bd.length === 50 && bd[0].id === 'a' && bd.every((x, i) => x.pos === i + 1), 'bảng luôn đủ 50, xếp đúng'); const s = R.slice(bd, 'a'); ok(s[0].me === 1 && !('id' in s[0]) && s.filter(x => x.me).length === 1, 'bảng gửi đi không lộ mã người chơi');
  const big = R.board(wk, 7, Array.from({ length: 500 }, (_, i) => ({ id: 'u' + i, name: 'N' + i, av: 'p1', p: i })), mon + D); ok(big.length === 500 && R.slice(big, 'u200').length < 70 && R.slice(big, 'u200').some(x => x.me), '500 người thật: hết người lấp, chỉ gửi phần cần xem'); }
{ const s = R.fresh(12, mon + H); ok(R.frames(s).length === 0, 'chưa có tuần nào đủ ván: chưa có khung thưởng'); s.n = 40; R.roll(s, { pos: 1, n: 50 }, mon + 7 * D); ok(R.frames(s).join() === 'frame-rk0,frame-rk1,frame-rk2', 'lên rank 11: có khung Đồng, Bạc, Vàng', R.frames(s)); }
{ const E = require('./core/economy.js'), w = E.fresh(); ok([0, 1, 2, 3, 4].every(t => E.item('frame-rk' + t) && E.buy(w, 'frame-rk' + t) !== null), 'khung thưởng không mua được');
  w.owned['frame-rk0'] = 1; E.equip(w, 'frame-rk0'); w.owned['frame-champ'] = Date.now() + 60000; ok(E.equip(w, 'frame-champ') === null && E.unpack(E.pack(w)).eq.frame === 'frame-champ', 'khung Quán quân: đeo được trong tuần');
  w.owned['frame-champ'] = Date.now() - 1; ok(!E.owns(w, 'frame-champ') && E.unpack(E.pack(w)).eq.frame === 'frame-rk0', 'hết tuần: trả khung Quán quân, đeo lại khung cũ'); }
console.log(bad ? `RANK: ${bad}/${n} hỏng` : `RANK: ${n} bài đạt`); process.exit(bad ? 1 : 0);
