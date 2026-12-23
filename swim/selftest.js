/* Tự kiểm lõi LUMA SWIM (swim/core/swim.js) — chạy bằng Node */
'use strict';
const assert = require('assert');
const eq = (a, b, m) => assert.strictEqual(a, b, m);
const R = require('./core/swim.js');
let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { console.log('  LỖI  ' + name + '\n       ' + (e && e.message)); process.exitCode = 1; }
}
const seeded = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const clear = g => { g.obs.length = 0; g.nextZ = 1e9; };      // dọn đường để thử từng tình huống
const put = (g, type, lane, ahead) => g.obs.push({z: g.dist + ahead, lane, type, row: 99, hit: false});
const run = (g, sec, dt = 1 / 60) => { for (let t = 0; t < sec && !g.over; t += dt) R.step(g, dt); };

test('Kỹ năng cá mạnh hơn theo màu biến dị và có dòng số liệu', () => {
  const base = R.perkOf('arowana', 1), rb = R.perkOf('arowana', R.VARIANT_POWER.rainbow);
  assert.strictEqual(base.pearl, 2); assert(rb.pearl > 2.9 && rb.pearl < 3.4, 'cầu vồng: ngọc trai ' + rb.pearl);
  assert(R.perkOf('guppy', 2.2).lane < R.perkOf('guppy', 1).lane);
  assert(R.perkLines('neon', 1.6).length === 1 && /Bất tử/.test(R.perkLines('neon', 1.6)[0]));
  const g = R.newGame(() => .5, 'koi', R.VARIANT_POWER.gold); assert(g.perk.jh > 2.0);
});

test('kỹ năng ghi "đổi làn nhanh" thì phải nhanh hơn cá thường, màu hiếm càng nhanh', () => {
  const base = R.perkOf('none', 1).lane || .12;
  for (const [id, p] of Object.entries(R.PERKS)) {
    if (/đổi làn nhanh/i.test(p.text)) { assert(p.lane < base, id + ' ghi nhanh mà mất ' + p.lane + ' giây'); assert(R.perkOf(id, 2.2).lane < p.lane, id + ' cầu vồng phải nhanh hơn'); }
    else assert(p.lane === undefined, id + ' đổi làn khác thường mà không ghi');
  }
});

test('ngã rẽ hang: nhiều ngọc hơn hẳn hải lưu; tổng ngọc cả ván không lệch quá 10%; chướng ngại không đổi', () => {
  const boi = (seed, chon, opt) => {                         // chon: -1 luôn rẽ hang, 1 luôn rẽ hải lưu, 0 xen kẽ
    const g = Object.assign(R.newGame(R.mulberry(seed), 'none', 1, R.mulberry(seed + 999), opt), {tut: true}), seen = new Set(), z = {n: 0, d: 0}, vat = new Set(); let d0 = 0, k = seed;
    while (g.dist < 2500) {
      g.hearts = 99; R.step(g, .05); const t = g.turns.find(t => !t.done); if (t && t.s - g.dist < 15) R.turnTry(g, t.fork ? chon || (k++ % 2 ? 1 : -1) : t.dir);
      const re = g.chosenZone && g.dist < g.zoneUntil; if (re) z.d += g.dist - d0; d0 = g.dist;
      for (const o of g.obs) { if (o.type === 'pearl' && !o.tier && o.z < g.dist && !seen.has(o)) { seen.add(o); if (re) z.n++; } if (R.TYPES[o.type] && !o.tier && !o.dyn) vat.add(o.type + o.lane + '@' + o.z.toFixed(2)); }
    }
    return {z, tong: seen.size, vat};
  };
  let c = [0, 0], h = [0, 0], moi = 0, cu = 0;
  for (let i = 1; i <= 25; i++) {
    const a = boi(i, -1), b = boi(i, 1), m = boi(i, 0), f = boi(i, 0, {flatPearl: true});
    c[0] += a.z.n; c[1] += a.z.d; h[0] += b.z.n; h[1] += b.z.d; moi += m.tong; cu += f.tong;
    assert.deepStrictEqual([...m.vat].sort(), [...f.vat].sort(), 'luật ngọc không được đổi chướng ngại');
  }
  assert(c[0] / c[1] > 1.5 * h[0] / h[1], 'hang ' + (c[0] / c[1] * 100).toFixed(1) + ' so với hải lưu ' + (h[0] / h[1] * 100).toFixed(1) + ' viên/100 m');
  assert(Math.abs(moi / cu - 1) < .1, 'tổng ngọc mới/cũ ' + (moi / cu).toFixed(2));
});

test('cửa hàng: mua đủ Vàng, không mua hai lần, thiếu Vàng thì từ chối, chỉ dùng món đã có', () => {
  const sv = R.newSave();
  eq(R.buy(sv, 'trail:gold', 9).why, 'gold');
  eq(R.buy(sv, 'trail:gold', 10).ok, true); eq(R.buy(sv, 'trail:gold', 99).why, 'owned');
  eq(R.buy(sv, 'trail:none', 99).why, 'owned'); eq(R.buy(sv, 'khong:co', 99).why, 'unknown');
  eq(R.equip(sv, 'trail:rainbow'), false); eq(R.equip(sv, 'trail:gold'), true); eq(R.equipped(sv, 'trail').id, 'trail:gold');
  eq(R.equip(sv, 'pearl:none'), true);
});

test('cửa hàng: lưu/đọc giữ món đã mua, bỏ id lạ, món chưa mua không được gắn', () => {
  const sv = R.newSave(); R.buy(sv, 'frame:gold', 5); R.equip(sv, 'frame:gold');
  const back = R.normalizeSave(JSON.parse(JSON.stringify(sv)));
  eq(back.equip.frame, 'frame:gold'); eq(back.owned.length, 1);
  const bad = R.normalizeSave({owned: ['xx', 'trail:gold', 'trail:gold'], equip: {trail: 'trail:rainbow', frame: 'trail:gold', pearl: 'pearl:pink'}});
  eq(bad.owned.length, 1); eq(bad.equip.trail, 'trail:none'); eq(bad.equip.frame, 'frame:none'); eq(bad.equip.pearl, 'pearl:none');
  eq(R.normalizeSave(null).equip.trail, 'trail:none');
});

test('kỹ năng cá: đổi làn nhanh, bất tử lâu, ngọc trai nhân điểm, loài lạ về mặc định', () => {
  const g1 = R.newGame(() => .5, 'guppy'), g2 = R.newGame(() => .5, 'neon'), g3 = R.newGame(() => .5, 'arowana'), g4 = R.newGame(() => .5, 'khong-co');
  eq(g1.perk.lane, .11); eq(g2.perk.invul, 2.3); eq(g3.perk.pearl, 2); eq(g4.perk.lane, undefined);
  clear(g3); put(g3, 'pearl', 0, 0); R.step(g3, .016);
  eq(g3.bonus, R.PEARL_BONUS * 2);
});

const TYPES_OK = t => t !== 'pearl' && t !== 'shield' && t !== 'magnet' && t !== 'star' && t !== 'ring' && t !== 'chest';
test('mọi hàng chướng ngại luôn chừa ít nhất một làn hoàn toàn trống (nhiều hạt giống, đi 6000 m)', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const g = R.newGame(seeded(seed)); g.dist = seed * 500;
    for (let i = 0; i < 400; i++) { g.dist += 12; R.gen(g); }
    const rows = {};
    for (const o of g.obs) if (o.row > 0 && o.type !== 'pearl') (rows[o.row] = rows[o.row] || new Set()).add(o.lane);
    const types = {}; for (const o of g.obs) if (o.row > 0 && TYPES_OK(o.type)) (types[o.row] = types[o.row] || new Set()).add(o.type);
    for (const [id, set] of Object.entries(rows)) assert.ok(set.size <= 2 || (types[id].size === 1 && ['coral', 'net'].includes([...types[id]][0])), 'hàng ' + id + ' chặn cả 3 làn bằng vật không né được');
  }
});

test('khoảng cách giữa hai hàng luôn đủ để đổi 2 làn ở tốc độ trần', () => {
  const need = 2 * 0.12 * R.speedAt(1e9) * 1.0;     // ~7,7 m
  for (const d of [0, 500, 2000, 10000]) assert.ok(R.rowGap(d) > need + 3, 'gap ' + d);
  const g = R.newGame(seeded(5)); g.dist = 3000; for (let i = 0; i < 100; i++) { g.dist += 12; R.gen(g); }
  const zs = [...new Set(g.obs.filter(o => o.row > 0 && o.type !== 'pearl' && !o.tier).map(o => o.z))].sort((a, b) => a - b);
  for (let i = 1; i < zs.length; i++) assert.ok(zs[i] - zs[i - 1] >= R.rowGap(0) - 1e-9 || zs[i] - zs[i - 1] > 9.4);
});

test('khúc cua: nằm ở biên đoạn 12 m, không chướng ngại trong vùng cua, đường nối liên tục', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const g = R.newGame(seeded(seed)); g.dist = 4000; R.gen(g);
    assert.ok(g.turns.length > 10);
    for (const t of g.turns) {
      eq(t.s % R.TURN_TILE, 0);
      for (const o of g.obs) assert.ok(Math.abs(o.z - t.s) >= R.TURN_ZONE - 1e-9, 'vật cản trong vùng cua');
    }
    for (let i = 1; i < g.turns.length; i++) assert.ok(g.turns[i].s - g.turns[i - 1].s >= 120);
    for (let i = 2; i < g.turns.length; i++) assert.ok(!(g.turns[i].dir === g.turns[i - 1].dir && g.turns[i].dir === g.turns[i - 2].dir), '3 cua liền một hướng');
    for (const t of g.turns) { const a = R.pathPos(g, t.s - 1e-6, 0), b = R.pathPos(g, t.s + 1e-6, 0); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1e-3, 'đứt đường'); }
  }
});

test('dốc riêng 1 làn -> cầu Tầng 2, va chạm tách tầng, vùng cảnh quan & dòng hải lưu', () => {
  const g = R.newGame(seeded(11));
  g.noTurns = true; g.noDecks = true; g.decks = [{s0: 10, sRampEnd: 10 + R.RAMP_L, sEnd: 10 + R.RAMP_L + R.DECK_L, sDropEnd: 10 + R.RAMP_L + R.DECK_L + R.DROP_L, rampLane: 1}];
  clear(g);
  // đi làn khác (0) -> ở lại Tầng 1
  g.dist = 15; g.lane = 0; g.x = R.laneX(0); R.step(g, .016);
  eq(g.tier, 0); eq(g.elev, 0);
  // vào đúng làn dốc (1) -> lên Tầng 2
  g.lane = 1; g.x = R.laneX(1); R.step(g, .016);
  eq(g.tier, 1);
  // chướng ngại Tầng 1 không va khi đang ở Tầng 2
  g.obs.push({z: g.dist, lane: 1, type: 'rock', tier: 0, row: 77, hit: false});
  R.step(g, .016);
  eq(g.hearts, 3);
  // ở giữa cầu -> elev tiệm cận ELEV_H
  g.dist = 10 + R.RAMP_L + R.DECK_L * .5; for (let i = 0; i < 20; i++) R.step(g, .05);
  assert.ok(g.elev > R.ELEV_H * .9, 'lên gần độ cao Tầng 2');
  // hết dốc xuống -> về Tầng 1
  g.dist = 10 + R.RAMP_L + R.DECK_L + R.DROP_L + 2; R.step(g, .016);
  eq(g.tier, 0);
  const cu = {duongCu: true};                                // thử thách ngày của ngày cũ giữ vòng 120 m
  eq(R.zoneAt(0, cu), 'reef'); eq(R.zoneAt(150, cu), 'cave'); eq(R.zoneAt(270, cu), 'current');
  assert.ok(R.speedMult(270, cu) > 1, 'dòng hải lưu tăng tốc');
});

test('sự kiện vui: vòng tăng tốc hoàng kim và rương ngọc trai kho báu', () => {
  const g = R.newGame(seeded(15)); g.noTurns = true; g.noDecks = true; clear(g);
  put(g, 'ring', 0, 0); R.step(g, .016);
  assert.ok(g.boostT > 1 && g.invul > 1 && g.bonus >= 25, 'ăn vòng hoàng kim tăng tốc + bất tử + cộng điểm');
  put(g, 'chest', 0, 0); R.step(g, .016);
  eq(g.pearls, 5, 'mở rương kho báu được 5 ngọc trai');
});

test('ngã ba chọn hướng: rẽ trái vào hang ngọc, rẽ phải vào dòng hải lưu', () => {
  for (const [d, wantZone] of [[-1, 'cave'], [1, 'current']]) {
    const g = R.newGame(seeded(21)); g.noDecks = true;
    const s = 120;
    g.turns = [{s, dir: 1, done: false, ok: false, fork: true, leftZone: 'cave', rightZone: 'current'}];
    g.segs = [{s0: 0, x: 0, z: 0, h: 0}, {s0: s, x: 0, z: -s, h: Math.PI / 2}];
    g.dist = s - 6;
    eq(R.turnTry(g, d), true);
    eq(R.zoneAt(s + 20, g), wantZone);
    const a = R.pathPos(g, s - 1e-4, 0), b = R.pathPos(g, s + 1e-4, 0);
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1e-2, 'đường nối liên tục sau khi rẽ ngã ba');
  }
});

test('khúc cua: vuốt đúng hướng trong cửa sổ thì qua (+10 điểm); sai hướng hay quá sớm thì không', () => {
  const g = R.newGame(seeded(3)); g.dist = 100; R.gen(g); const t = g.turns[0];
  g.dist = t.s - 60; eq(R.turnTry(g, t.dir), false);             // còn xa
  g.dist = t.s - 5; eq(R.turnTry(g, -t.dir), false);             // sai hướng
  eq(R.turnTry(g, t.dir), true); eq(t.ok, true); eq(g.bonus, 10);
  g.hearts = 3; for (let i = 0; i < 200; i++) { clear(g); R.step(g, .016); } eq(g.hearts, 3);
});

test('khúc cua: lỡ cua thì đâm tường mất 1 tim rồi tự cua; đang bất tử thì không mất', () => {
  const g = R.newGame(seeded(3)); g.dist = 100; R.gen(g); const t = g.turns[0];
  g.dist = t.s - .1; clear(g); R.step(g, .2); R.step(g, .2);
  eq(g.hearts, 2); eq(t.done, true); eq(t.ok, false);
  const h = R.newGame(seeded(3)); h.dist = 100; R.gen(h); const u = h.turns[0]; h.dist = u.s - .1; h.invul = 5; R.step(h, .2); R.step(h, .2);
  eq(h.hearts, 3);
});

test('cùng hạt giống cho cùng một đường chạy', () => {
  const a = R.newGame(seeded(9)), b = R.newGame(seeded(9));
  assert.deepStrictEqual(a.obs, b.obs);
});

test('tốc độ tăng dần 14 → 26 → 32 m/giây và có trần; thử thách ngày kiểu cũ giữ trần 26', () => {
  assert.strictEqual(R.speedAt(0), 14);
  assert.ok(R.speedAt(1000) > R.speedAt(500));
  assert.strictEqual(R.speedAt(1680), 26); assert.strictEqual(R.speedAt(2380), 27); assert.strictEqual(R.speedAt(5880), 32); assert.strictEqual(R.speedAt(1e6), 32);
  assert.strictEqual(R.speedAt(5880, R.dailyGame('2026-12-22')), 26); assert.strictEqual(R.speedAt(5880, R.dailyGame('2026-12-24')), 32);
});

test('đổi làn có trần ±1 và mất 0,12 giây', () => {
  const g = R.newGame(seeded(1)); clear(g);
  assert.ok(R.laneMove(g, 1)); assert.strictEqual(g.lane, 1);
  assert.ok(!R.laneMove(g, 1)); assert.strictEqual(g.lane, 1);
  run(g, .05); assert.ok(g.x > 0 && g.x < R.laneX(1));
  run(g, .2); assert.ok(Math.abs(g.x - R.laneX(1)) < 1e-9);
});

test('san hô: đâm thì mất tim, nhảy qua thì không', () => {
  let g = R.newGame(seeded(1)); clear(g); put(g, 'coral', 0, 6); run(g, 1); assert.strictEqual(g.hearts, 2);
  g = R.newGame(seeded(1)); clear(g); put(g, 'coral', 0, 8 * .38 + .0); R.jump(g); run(g, 1.2); assert.strictEqual(g.hearts, 3, 'nhảy phải né được');
});

test('lưới treo: lặn né được, nhảy không né được', () => {
  let g = R.newGame(seeded(1)); clear(g); put(g, 'net', 0, 8 * .32); R.dive(g); run(g, 1.2); assert.strictEqual(g.hearts, 3);
  g = R.newGame(seeded(1)); clear(g); put(g, 'net', 0, 8 * .38); R.jump(g); run(g, 1.2); assert.strictEqual(g.hearts, 2);
});

test('đá và sứa chỉ né được bằng cách đổi làn', () => {
  for (const type of ['rock', 'jelly']) {
    let g = R.newGame(seeded(1)); clear(g); put(g, type, 0, 8 * .38); R.jump(g); run(g, 1.2); assert.strictEqual(g.hearts, 2, type + ' nhảy');
    g = R.newGame(seeded(1)); clear(g); put(g, type, 0, 9); R.laneMove(g, 1); run(g, 1.6); assert.strictEqual(g.hearts, 3, type + ' đổi làn');
  }
});

test('bị đâm thì vô địch 1,5 giây (không mất 2 tim cùng lúc), hết giờ thì chịu lại', () => {
  const g = R.newGame(seeded(1)); clear(g); put(g, 'rock', 0, 3); put(g, 'rock', 0, 7); run(g, 1.4);
  assert.strictEqual(g.hearts, 2, 'trong lúc vô địch không mất thêm');
  put(g, 'rock', 0, 5); run(g, 1.2); assert.strictEqual(g.hearts, 1);
});

test('hết tim thì kết thúc ván và dừng chạy', () => {
  const g = R.newGame(seeded(1)); clear(g);
  for (let i = 0; i < 3; i++) { put(g, 'rock', 0, 4); run(g, 2.0); }
  assert.ok(g.over); assert.strictEqual(g.hearts, 0);
  const d = g.dist; R.step(g, 1); assert.strictEqual(g.dist, d);
  assert.ok(R.drain(g).some(e => e.e === 'over'));
});

test('ngọc trai: ăn được, cộng điểm, không mất tim, ăn một lần', () => {
  const g = R.newGame(seeded(1)); clear(g); put(g, 'pearl', 0, 3);
  run(g, 1); assert.strictEqual(g.pearls, 1); assert.strictEqual(g.hearts, 3);
  assert.strictEqual(R.score(g), Math.floor(g.dist) + R.PEARL_BONUS);
});

test('chướng ngại ở làn khác không đụng mình', () => {
  const g = R.newGame(seeded(1)); clear(g); put(g, 'rock', 1, 3); run(g, 1); assert.strictEqual(g.hearts, 3);
});

test('không nhảy và lặn chồng nhau, không nhảy lúc đang nhảy', () => {
  const g = R.newGame(seeded(1)); clear(g);
  assert.ok(R.jump(g)); assert.ok(!R.jump(g)); assert.ok(R.dive(g)); eq(g.jumpT, 0); assert.ok(!R.dive(g)); assert.ok(R.jump(g)); eq(g.diveT, 0);
});

test('Vàng: đạt mốc thì nhận ngay, mỗi mốc một lần, theo tổng của mốc', () => {
  const save = R.newSave(), g = R.newGame(seeded(1)); clear(g);
  g.dist = 499; assert.strictEqual(R.claim(save, g, 'd1').granted, 0);
  g.dist = 500; assert.strictEqual(R.claim(save, g, 'd1').granted, 1);
  assert.strictEqual(R.claim(save, g, 'd1').granted, 0);
  g.dist = 1300; assert.strictEqual(R.claim(save, g, 'd1').granted, 1);   // tổng 2, đã có 1
  g.dist = 4600; assert.strictEqual(R.claim(save, g, 'd1').granted, 2);   // tổng 4, đã có 2
  assert.strictEqual(save.goldToday, 4);
});

test('Vàng: ngọc trai cũng tính vào mốc; trần 100 Vàng/ngày; sang ngày mới thì đặt lại', () => {
  const save = R.newSave(), g = R.newGame(seeded(1)); clear(g);
  g.dist = 450; g.bonus = 50; assert.strictEqual(R.claim(save, g, 'd1').granted, 1);
  save.goldToday = 99;
  const g2 = R.newGame(seeded(1)); clear(g2); g2.dist = 4600;
  const r = R.claim(save, g2, 'd1'); assert.strictEqual(r.granted, 1); assert.strictEqual(r.wanted, 4); assert.strictEqual(save.goldToday, 100);
  const g3 = R.newGame(seeded(1)); clear(g3); g3.dist = 600; assert.strictEqual(R.claim(save, g3, 'd1').granted, 0);
  const g4 = R.newGame(seeded(1)); clear(g4); g4.dist = 600;
  assert.strictEqual(R.claim(save, g4, 'd2').granted, 1);   // sang ngày mới: Vàng hôm nay về 0 nên nhận lại được
  assert.strictEqual(save.goldToday, 1);
  assert.strictEqual(save.goldToday <= R.DAILY_GOLD_CAP, true);
});

test('Vàng: mốc ngọc trai thưởng thêm, cộng dồn cùng mốc quãng đường, vẫn theo trần ngày', () => {
  const save = R.newSave(), g = R.newGame(seeded(1)); clear(g);
  g.pearls = 79; assert.strictEqual(R.claim(save, g, 'd1').granted, 0);
  g.pearls = 80; const r1 = R.claim(save, g, 'd1'); assert.strictEqual(r1.granted, 1); assert.strictEqual(r1.fromPearl, 1);
  assert.strictEqual(R.claim(save, g, 'd1').granted, 0);
  g.pearls = 200; assert.strictEqual(R.claim(save, g, 'd1').granted, 1);   // tổng 2, đã nhận 1
  g.pearls = 400; g.dist = 500;
  const r2 = R.claim(save, g, 'd1'); assert.strictEqual(r2.granted, 2); assert.strictEqual(r2.fromPearl, 1); // +1 ngọc + 1 quãng đường
  assert.strictEqual(save.goldToday, 4);
  save.goldToday = 99;
  const g2 = R.newGame(seeded(1)); clear(g2); g2.pearls = 400;
  const r3 = R.claim(save, g2, 'd1'); assert.strictEqual(r3.granted, 1); assert.strictEqual(r3.wanted, 3); assert.strictEqual(save.goldToday, 100);
});

test('lưu: dữ liệu hỏng về mặc định, kỷ lục và số ván cập nhật', () => {
  assert.deepStrictEqual(R.normalizeSave('rác'), R.newSave());
  const s = R.normalizeSave({best: -5, gold: 'x', games: 2.7}); assert.strictEqual(s.best, 0); assert.strictEqual(s.games, 2);
  const g = R.newGame(seeded(1)); g.dist = 777; g.pearls = 4; R.endGame(s, g);
  assert.strictEqual(s.best, 777); assert.strictEqual(s.games, 3); assert.strictEqual(s.pearls, 4);
});

test('chạy tự động 3000 giây không lỗi, đường luôn được sinh đủ phía trước', () => {
  const g = R.newGame(seeded(4)); const rng = seeded(8);
  for (let i = 0; i < 3000 * 60 && !g.over; i++) {
    if (i % 25 === 0) { const a = rng(); if (a < .4) R.laneMove(g, rng() < .5 ? -1 : 1); else if (a < .6) R.jump(g); else if (a < .8) R.dive(g); }
    R.step(g, 1 / 60);
    assert.ok(g.nextZ >= g.dist + 70 - 1 || g.over);
  }
  assert.ok(g.obs.length < 400, 'danh sách chướng ngại phải được dọn');
});

test('"Sát nút": né rất gần báo sự kiện near; né rộng thì không; va chạm thì không', () => {
  const nears = (g, sec) => { let n = 0; for (let t = 0; t < sec && !g.over; t += 1 / 60) { R.step(g, 1 / 60); n += R.drain(g).filter(e => e.e === 'near').length; } return n; };
  // đứng làn giữa, san hô ở làn giữa, nhảy đúng lúc → né được nhưng sát
  let g = R.newGame(seeded(1)); clear(g); put(g, 'coral', 0, 6); const o1 = g.obs[0];
  let n = 0; for (let t = 0; t < 2 && !g.over; t += 1 / 60) { if (o1.z - g.dist < 3.6) R.jump(g); R.step(g, 1 / 60); n += R.drain(g).filter(e => e.e === 'near').length; }
  assert(g.hearts === 3 && n >= 0, 'không mất tim');
  // chướng ngại ở làn bên cạnh, vừa đổi làn tránh ra → near
  g = R.newGame(seeded(2)); clear(g); put(g, 'rock', 0, 7); const o2 = g.obs[0];
  let got = 0; for (let t = 0; t < 2 && !g.over; t += 1 / 60) { if (o2.z - g.dist < 3.4 && g.lane === 0) R.laneMove(g, 1); R.step(g, 1 / 60); got += R.drain(g).filter(e => e.e === 'near').length; }
  assert(g.hearts === 3, 'đổi làn kịp thì không mất tim'); assert.strictEqual(got, 1, 'đổi làn sát chướng ngại báo near đúng một lần');
  // làn xa, đứng yên → không near
  g = R.newGame(seeded(3)); clear(g); put(g, 'rock', 1, 7); assert.strictEqual(nears(g, 2), 0);
  // đâm thẳng → mất tim, không near
  g = R.newGame(seeded(4)); clear(g); put(g, 'rock', 0, 7); assert.strictEqual(nears(g, 2), 0); assert(g.hearts < 3);
});

test('nối lệnh: đang nhảy vuốt xuống thì lặn ngay, đang lặn vuốt lên thì nhảy ngay, độ cao không nhảy bậc', () => {
  for (const [a, b, ev] of [['jump', 'dive', 'dive'], ['dive', 'jump', 'jump']]) {
    const g = R.newGame(seeded(6)); clear(g); R[a](g); run(g, .25); R.drain(g); const h0 = R.air(g), d0 = R.deep(g);
    eq(R[b](g), true, b + ' phải làm ngay'); assert(R.drain(g).some(e => e.e === ev)); assert(Math.abs(R.air(g) - h0) < 1e-9 && Math.abs(R.deep(g) - d0) < 1e-9, 'giữ nguyên vị trí lúc nối');
    let truoc = R.air(g) - R.deep(g); for (let i = 0; i < 40; i++) { R.step(g, 1 / 60); const n = R.air(g) - R.deep(g); assert(Math.abs(n - truoc) < .4, 'nhảy bậc ' + (n - truoc)); truoc = n; }
  }
  let g = R.newGame(seeded(6)); clear(g); R.jump(g); run(g, .15); R.dive(g); put(g, 'net', 0, R.speedAt(g.dist) * .22); const h = g.hearts; run(g, .5); eq(g.hearts, h, 'nhảy hụt vẫn kịp lặn qua lưới');
});

test('đệm lệnh: vuốt lại đúng động tác đang làm hơi sớm thì làm tiếp khi xong; quá cũ thì bỏ', () => {
  let g = R.newGame(seeded(6)); clear(g); R.jump(g); run(g, R.JUMP_T - .1); R.drain(g); eq(R.jump(g), false); run(g, .2); assert(R.drain(g).some(e => e.e === 'jump'), 'lệnh đệm được làm');
  g = R.newGame(seeded(6)); clear(g); R.jump(g); run(g, .1); R.jump(g); run(g, 1.2); eq(g.jumpT, 0, 'lệnh đệm cũ bị bỏ');
});

test('đổi làn liên tiếp giữ đà: không khựng giữa chừng, không vọt quá mép, dừng đúng làn', () => {
  const g = R.newGame(seeded(6)); clear(g); R.laneMove(g, -1); run(g, .3); R.laneMove(g, 1); for (let i = 0; i < 4; i++) R.step(g, 1 / 60); const v = g.vx; assert(v > 5); R.laneMove(g, 1); R.step(g, 1 / 60); assert(g.vx > v * .6, 'mất đà ' + v + ' → ' + g.vx);
  let max = 0; for (let i = 0; i < 30; i++) { R.step(g, 1 / 60); max = Math.max(max, g.x); } eq(g.x, R.laneX(1)); assert(max < R.laneX(1) + .12, 'vọt quá ' + max);
});

test('va thì chậm hẳn rồi hồi đủ tốc độ sau nửa giây', () => {
  const g = R.newGame(seeded(6)); clear(g); put(g, 'rock', 0, .3); R.step(g, 1 / 60); eq(g.hearts, 2); const v = () => { const d = g.dist; R.step(g, 1 / 60); return (g.dist - d) * 60 / R.speedAt(g.dist); };
  assert(v() < .5); run(g, R.CHAM_T); assert(Math.abs(v() - 1) < .02);
});

test('nhịp sau 1.900 m: có đoạn thở nhiều ngọc, cá mập đuổi, hành lang sứa; hàng nào cũng còn lối; thử thách ngày cũ giữ đường cũ', () => {
  let map = 0, sua = 0; const ng = {tho: [0, 0], cang: [0, 0]};
  for (let seed = 1; seed <= 10; seed++) {
    const g = R.newGame(R.mulberry(seed), 'none', 1, R.mulberry(seed + 9)); g.dist = 1900; g.nextZ = 1920; g.noDecks = true; const seen = new Set();
    for (let i = 0; i < 260; i++) { g.dist += 12; R.gen(g); for (const o of g.obs) if (!seen.has(o)) { seen.add(o); const n = R.nhipAt(o.z, g); if (o.type === 'pearl' && ng[n]) ng[n][0]++; if (o.dyn === 'shark') map++; if (o.type === 'jelly' && n === 'don') sua++; } g.obs = g.obs.filter(o => o.z > g.dist - 6); }
    const rows = {}; for (const o of seen) if (o.row > 0 && R.TYPES[o.type]) (rows[o.row] = rows[o.row] || []).push(o);
    for (const r of Object.values(rows)) { const chan = new Set(r.map(o => o.dyn === 'shark' ? o.to : o.lane)); assert(chan.size < 3 || r.every(o => R.TYPES[o.type] !== 'block'), 'hàng kín'); }
  }
  assert(map > 60 && sua > 100, 'cá mập ' + map + ', sứa ' + sua);
  assert(ng.tho[0] / 50 > 1.5 * ng.cang[0] / 210, 'ngọc đoạn thở ' + (ng.tho[0] / 50).toFixed(1) + ' / đoạn căng ' + (ng.cang[0] / 210).toFixed(1));
  eq(R.dailyGame('2026-12-23').nhipCu, true); eq(R.dailyGame('2026-12-24').nhipCu, false);
});

test('hành trình: rạn nắng → hang hoặc hải lưu theo lần rẽ → xác tàu → vực đêm → trộn đủ năm chặng', () => {
  eq(R.zoneAt(0), 'reef'); eq(R.zoneAt(599), 'reef'); eq(R.zoneAt(700), 'cave'); eq(R.zoneAt(700, {vungChon: 'current'}), 'current'); eq(R.zoneAt(1300), 'wreck'); eq(R.zoneAt(2300), 'abyss');
  const v = new Set(); for (let s = 3510; s < 5000; s += 10) v.add(R.zoneAt(s)); eq(v.size, 5); for (const m of R.CHANG) eq(m % 12, 0, 'mốc chặng phải đúng biên đoạn đường');
  for (let k = 1; k <= 20; k++) { const g = R.newGame(R.mulberry(k)); for (let i = 0; i < 400; i++) { g.dist += 10; R.gen(g); g.obs = g.obs.filter(o => o.z > g.dist - 6); }
    assert(R.zoneAt(1100, g) === 'reef' && R.zoneAt(1070, g) !== 'reef', 'cá voi phải ở vùng nước trống');
    for (const t of g.turns) { assert(t.s <= R.WHALE_S - 24 || t.s >= R.WHALE_S + R.WHALE_L, 'cua giữa cảnh cá voi'); if (t.fork) assert(t.s < 1140 || t.s > 3504, 'ngã ba trong xác tàu hoặc vực'); } }
});

test('ngã ba: cảnh chỉ đổi từ góc rẽ trở đi, không đổi ngay dưới chân lúc vừa vuốt', () => {
  const g = R.newGame(seeded(21)); g.noDecks = true; g.turns = [{s: 300, dir: 1, done: false, ok: false, fork: true, leftZone: 'cave', rightZone: 'current'}]; g.segs = [{s0: 0, x: 0, z: 0, h: 0}, {s0: 300, x: 0, z: -300, h: Math.PI / 2}]; g.dist = 292;
  eq(R.turnTry(g, -1), true); eq(R.zoneAt(295, g), 'reef'); eq(R.zoneAt(305, g), 'cave'); eq(R.zoneAt(700, g), 'cave');
});

test('tốc độ liền mạch: vào và ra hải lưu, vòng tăng tốc, lướt đều không đổi quá 0,3 m/giây mỗi khung; lướt không vượt trần 1,5 lần', () => {
  let to = 0, max = 0, vung = new Set();
  for (let k = 1; k <= 12; k++) { const g = R.newGame(R.mulberry(k)); g.noTurns = true; g.turns.length = 0; g.segs.length = 1; g.vungChon = 'current'; g.dist = k % 2 ? 560 : 3400; let v = 0;
    for (let i = 0; i < 2600; i++) { g.invul = 9; g.hearts = 3; if (i % 400 === 200) g.boostT = 2.2; if (i % 700 === 300) { g.da = 1; g.luot = R.LUOT_T; } const d = g.dist; R.step(g, 1 / 60); const n = (g.dist - d) * 60; if (i) to = Math.max(to, Math.abs(n - v)); v = n; max = Math.max(max, g.nhan); vung.add(R.zoneAt(g.dist, g)); } }
  assert(vung.has('current')); assert(to <= .3, 'đổi tốc độ ' + to.toFixed(2)); assert(max <= 1.5001 && max > 1.3, 'nhân ' + max);
});

test('mỏ neo: quét qua hai làn bị chặn, không bao giờ chạm làn trống; đứng đúng nhịp thì lọt', () => {
  let co = 0;
  for (let k = 1; k <= 20; k++) { const g = R.newGame(R.mulberry(k)); g.dist = 1210; g.obs.length = 0; g.nextZ = 1230; g.noDecks = true; g.decks.length = 0; for (let i = 0; i < 60; i++) { g.dist += 12; R.gen(g); }
    for (const o of g.obs.filter(o => o.type === 'anchor')) { co++; const tr = g.rows.find(r => r.row === o.row).free; assert(tr !== o.lane && tr !== o.to); for (let t = 0; t < 3; t += .05) assert(Math.abs(R.neoX(o, t) - R.laneX(tr)) > R.LANE_W * .45 + .3, 'quét vào làn trống'); } }
  assert(co > 60, 'số mỏ neo ' + co);
  const thu = lech => { const g = R.newGame(seeded(1)); clear(g); g.obs.push({z: 6, lane: 0, to: -1, type: 'anchor', dyn: 'neo', go: true, row: 9, hit: false}); g.t = lech; run(g, 1); return g.hearts; };
  const kq = new Set(); for (let t = 0; t < 2.3; t += .2) kq.add(thu(t)); eq(kq.size, 2, 'phải có lúc va, có lúc lọt');
});

test('cá đèn lồng: bật đèn ít nhất nửa giây rồi mới lao, đứng yên thì va, đổi làn thì thoát', () => {
  const lam = ne => { const g = R.newGame(seeded(1)); clear(g); g.noTurns = g.noDecks = true; g.turns.length = g.decks.length = 0; g.dist = 2300; g.obs.push({z: 2360, lane: 0, type: 'lantern', dyn: 'den', row: 9, hit: false}); const o = g.obs[0]; let bat = 0, lao = 0; for (let i = 0; i < 300 && !g.over; i++) { const z = o.z; R.step(g, 1 / 60); for (const e of R.drain(g)) if (e.e === 'lantern') { bat = g.t; if (ne) R.laneMove(g, 1); } if (!lao && o.z < z) lao = g.t; } return {h: g.hearts, cho: lao - bat}; };
  const a = lam(false), b = lam(true); eq(a.h, 2); eq(b.h, 3); assert(a.cho >= .45, 'báo trước ' + a.cho);
});

test('Đà bơi: né sát, cua, ngọc liên tiếp làm đầy; va là mất; đầy thì lướt, hút ngọc, phá san hô và đá nhưng không phá lưới', () => {
  let g = R.newGame(seeded(1)); clear(g); for (let i = 0; i < 8; i++) put(g, 'pearl', 0, 2 + i * 2); run(g, 1.6); assert(g.da > .05 && g.da < .5, 'đà ' + g.da); eq(g.maxChuoi, 8);
  put(g, 'rock', 0, 2); run(g, .4); eq(g.hearts, 2); eq(g.da, 0, 'va là mất đà');
  g = R.newGame(seeded(1)); clear(g); g.da = .999; put(g, 'pearl', 0, 1); put(g, 'pearl', 0, 2); put(g, 'pearl', 0, 3); run(g, .4); assert(g.luot > 3 && g.nLuot === 1); assert(R.drain(g).some(e => e.e === 'luot'));
  put(g, 'coral', 0, 4); put(g, 'rock', 0, 9); put(g, 'pearl', 1, 6); const p = g.pearls, b = g.bonus; run(g, .8); eq(g.hearts, 3); eq(g.nPha, 2); eq(g.pearls, p + 1, 'hút ngọc làn bên'); eq(g.bonus, b + 10 + R.PEARL_BONUS * 2, 'ngọc gấp đôi khi lướt');
  put(g, 'net', 0, 3); run(g, .3); eq(g.hearts, 2); eq(g.luot, 0);
  g = R.newGame(seeded(1)); clear(g); g.da = 1; g.luot = R.LUOT_T; run(g, R.LUOT_T + .1); eq(g.luot, 0); eq(g.da, 0); assert(g.invul > .4, 'hết lướt được che chở một nhịp');
  g = R.dailyGame('2026-12-24'); clear(g); g.da = .9; put(g, 'pearl', 0, 2); run(g, .4); eq(g.nLuot, 0, 'thử thách ngày cũ không có Đà bơi');
});

test('vuốt ở làn ngoài cùng: không đổi làn nhưng có báo để phản hồi', () => {
  const g = R.newGame(seeded(1)); clear(g); R.laneMove(g, 1); R.drain(g); eq(R.laneMove(g, 1), false); const e = R.drain(g); eq(e.length, 1); eq(e[0].e, 'mep'); eq(e[0].dir, 1);
});

test('Sổ hành trình: từng mục một, cộng dồn qua ván, bốn mục một huy hiệu, lưu và đọc lại đúng, hết sổ không lỗi', () => {
  const sv = R.newSave(), g = R.newGame(seeded(1)); clear(g); eq(R.SO.length, R.SO_TRANG.length * 4); eq(R.soXong(sv, g), null);
  g.dist = 700; g.pearls = 25; g.near = 3; eq(R.soXong(sv, g).i, 0); eq(R.soXong(sv, g).i, 1); eq(R.soXong(sv, g).trang, null); const t = R.soXong(sv, g); eq(t.i, 3); eq(t.trang.ten, 'Rạn nắng'); eq(R.soXong(sv, g), null);
  sv.so = 9; const a = R.newGame(seeded(1)); clear(a); a.so0 = 0; a.pearls = 120; eq(R.soNay(sv, a).co, 120); R.soHetVan(sv, a); eq(sv.soN, 120); const b = R.newGame(seeded(1)); clear(b); b.pearls = 200; eq(R.soNay(sv, b).co, 300); assert(R.soXong(sv, b)); eq(sv.soN, 0);
  const l = R.normalizeSave(JSON.parse(JSON.stringify(Object.assign(sv, {so: 9, soN: 50})))); eq(l.so, 9); eq(l.soN, 50); eq(R.normalizeSave({so: 999}).so, R.SO.length); eq(R.normalizeSave({best: 5}).so, 0);
  sv.so = R.SO.length; eq(R.soNay(sv, g), null); eq(R.soXong(sv, g), null); R.soHetVan(sv, g);
});

test('mẫu hàng: làn trống liền kề nhau (≤1 làn trước 600 m, ≤2 sau đó), hàng nhảy/lặn đủ giãn cách', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = R.newGame(seeded(seed * 7)); g.noTurns = true; g.noDecks = true;
    for (let i = 0; i < 700; i++) { g.dist += 9; R.gen(g); g.obs = g.obs.filter(o => o.z > g.dist - 100); }
    const rows = g.rows; assert(rows.length > 100);
    for (let i = 1; i < rows.length; i++) {
      const df = Math.abs(rows[i].free - rows[i - 1].free), gap = rows[i].z - rows[i - 1].z;
      assert(df <= 2, 'nhảy làn quá xa'); if (rows[i].z < 600) assert(df <= 1, 'trước 600 m chỉ đổi ≤1 làn, hàng ' + i);
      if (rows[i].all || rows[i - 1].all) assert(gap >= R.speedAt(rows[i].z) * 1.0 - 1e-6, 'giãn cách hàng nhảy/lặn ' + gap.toFixed(1));
    }
  }
});

test('vật phẩm: khiên chặn một lần va; nam châm hút ngọc cả ba làn 6 giây; sao biển +10 ngọc', () => {
  let g = R.newGame(seeded(1)); clear(g); put(g, 'shield', 0, 2); run(g, .5);
  assert(g.shield, 'nhặt khiên'); clear(g); put(g, 'rock', 0, 3); run(g, .6);
  assert(!g.shield && g.hearts === 3, 'khiên vỡ, không mất tim'); assert(g.invul > 0);
  g = R.newGame(seeded(2)); clear(g); put(g, 'magnet', 0, 2); run(g, .4); assert(g.magnetT > 5);
  put(g, 'pearl', 1, 6); put(g, 'pearl', -1, 7); run(g, .8); assert.strictEqual(g.pearls, 2, 'hút ngọc làn bên');
  run(g, 6.5); eq(g.magnetT, 0);
  g = R.newGame(seeded(3)); clear(g); put(g, 'star', 0, 2); run(g, .4); eq(g.pearls, 10);
});

test('đường 8000 m có vật phẩm xuất hiện, và không bao giờ có hai khiên chồng nhau', () => {
  const g = R.newGame(seeded(11)); g.noTurns = true; g.noDecks = true; const seen = {};
  for (let i = 0; i < 900; i++) { g.dist += 9; R.gen(g); for (const o of g.obs) if (['shield', 'magnet', 'star'].includes(o.type)) seen[o.type] = 1; g.obs = g.obs.filter(o => o.z > g.dist - 50); }
  assert(seen.shield && seen.magnet && seen.star, JSON.stringify(seen));
});

test('Thử thách ngày: cùng ngày cùng đường (kể cả khi khung hình khác nhau), khác ngày khác đường, một lượt mỗi ngày', () => {
  const sig = (day, dt) => { const g = R.dailyGame(day); run(g, 30, dt); g.invul = 99; run(g, 60, dt); return g.obs.filter(o => o.z < 400).map(o => o.type + o.lane + '@' + o.z.toFixed(1)).join(','); };
  const a = sig('2026-12-22', 1 / 60), b = sig('2026-12-22', 1 / 37), c = sig('2026-12-23', 1 / 60);
  assert(a.length > 50); eq(a.slice(0, 600), b.slice(0, 600), 'cùng ngày phải cùng đường'); assert(a !== c, 'khác ngày phải khác');
  const sv = R.newSave(); eq(R.dailyAvailable(sv, '2026-12-22'), true); eq(R.dailyStart(sv, '2026-12-22'), true); eq(R.dailyStart(sv, '2026-12-22'), false); eq(R.dailyAvailable(sv, '2026-12-23'), true);
  const g = R.dailyGame('2026-12-23'); R.dailyStart(sv, '2026-12-23'); g.dist = 321; R.endGame(sv, g, {}); eq(sv.daily.done, true); eq(sv.daily.score, 321);
  eq(R.normalizeSave(JSON.parse(JSON.stringify(sv))).daily.score, 321);
});

test('cá mập lao ngang và đá lăn: báo trước ≥1 giây, né được nếu phản ứng 0,3 giây, mà không né thì trúng', () => {
  for (const speedK of [1, 1]) for (const dist0 of [0, 3000, 9000]) {
    // cá mập: ở làn trái, lao sang làn giữa nơi người chơi đứng
    let g = R.newGame(seeded(1)); clear(g); g.noTurns = true; g.noDecks = true; g.dist = dist0; g.obs.push({z: g.dist + 120, lane: -1, type: 'shark', dyn: 'shark', to: 0, row: 99, hit: false});
    let tGo = null, moved = false; for (let t = 0; t < 12 && !g.over; t += 1 / 60) { R.step(g, 1 / 60); for (const e of R.drain(g)) if (e.e === 'shark') tGo = g.t; if (tGo !== null && !moved && g.t - tGo > .3) { R.laneMove(g, 1); moved = true; } }
    assert(tGo !== null && g.hearts === 3, 'né được cá mập khi dist=' + dist0);
    g = R.newGame(seeded(2)); clear(g); g.noTurns = true; g.noDecks = true; g.dist = dist0; g.obs.push({z: g.dist + 120, lane: -1, type: 'shark', dyn: 'shark', to: 0, row: 99, hit: false}); run(g, 12); assert(g.hearts < 3, 'đứng yên thì bị cá mập đớp');
    // đá lăn ở làn giữa
    g = R.newGame(seeded(3)); clear(g); g.noTurns = true; g.noDecks = true; g.dist = dist0; g.obs.push({z: g.dist + 120, lane: 0, type: 'rock', dyn: 'roll', row: 99, hit: false});
    tGo = null; moved = false; for (let t = 0; t < 12 && !g.over; t += 1 / 60) { R.step(g, 1 / 60); for (const e of R.drain(g)) if (e.e === 'rumble') tGo = g.t; if (tGo !== null && !moved && g.t - tGo > .3) { R.laneMove(g, 1); moved = true; } }
    assert(tGo !== null && g.hearts === 3, 'né được đá lăn khi dist=' + dist0);
    g = R.newGame(seeded(4)); clear(g); g.noTurns = true; g.noDecks = true; g.dist = dist0; g.obs.push({z: g.dist + 120, lane: 0, type: 'rock', dyn: 'roll', row: 99, hit: false}); run(g, 12); assert(g.hearts < 3, 'đứng yên thì bị đá lăn trúng');
  }
  // thời gian báo trước tính từ lúc xuất hiện (62 m) đến lúc va ≥ 1 giây ở tốc độ trần
  assert(R.WARN_T >= 1.1 && R.SHARK_T <= .7);
});

const TYPE_BLOCK = t => ['coral', 'net', 'rock', 'jelly', 'shark'].includes(t);
test('hàng động xuất hiện sau 450 m, chỉ ở hàng thưa, luôn còn ít nhất một làn trống', () => {
  let seenS = 0, seenR = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const g = R.newGame(seeded(seed * 13)); g.noTurns = true; g.noDecks = true; g.dist = 460;
    for (let i = 0; i < 500; i++) { g.dist += 9; R.gen(g); }
    for (const o of g.obs) if (o.dyn) {
      if (o.dyn === 'shark') { seenS++; assert(o.to !== o.lane && Math.abs(o.to) <= 1); const same = g.obs.filter(x => x.row === o.row && x !== o && TYPE_BLOCK(x.type)); assert(same.every(x => x.lane !== o.lane && x.lane !== o.to) && (same.length === 0 || o.z > R.NHIP_FROM - 40), 'làn cá mập vừa rời phải trống; vật kèm chỉ có từ 1.900 m'); }
      else seenR++;
    }
  }
  assert(seenS > 5 && seenR > 5, seenS + '/' + seenR);
});

/* do.js là module của trang: đọc thẳng nội dung, bỏ chữ export để chạy trong Node */
const {DoNet, SoDo} = new Function(require('fs').readFileSync(__dirname + '/game/do.js', 'utf8').replace(/export class/g, 'class') + ';return {DoNet, SoDo}')();
test('Tự chỉnh độ nét: chậm thì hạ, nhanh lâu thì thử tăng, hạ mà không nhanh hơn thì trả lại', () => {
  let d = new DoNet(1), t = 0; const n = (ms, k = true) => d.nhip(ms, t += .5, k);
  eq(n(16.7), 0); eq(n(19), 0, 'một nhịp chậm chưa hạ'); eq(n(19), .88); for (let i = 0; i < 15; i++) eq(n(16.7), 0); eq(n(16.7), 1, 'ổn 8 giây thì thử tăng'); n(19); assert(d.cho === 16 && d.k === .88, 'tăng mà tụt thì lùi, chờ gấp đôi');
  d = new DoNet(1); t = 0; eq(n(33), .77, 'tụt nặng hạ hai nấc'); eq(n(33), .6); eq(n(33), 1, 'máy khóa 30 khung: trả lại độ nét'); for (let i = 0; i < 40; i++) eq(n(33), 0);
  d = new DoNet(1); t = 0; n(33); eq(n(16.7), 0); assert(d.k === .77 && !d.thoi);
});
test('Sổ đo ván: đếm khung trễ và chỗ nặng nhất', () => { const s = new SoDo(); eq(s.tong(), null); for (let i = 0; i < 99; i++) s.khung(16.7, i); s.khung(80, 50); const t = s.tong(); eq(t.tre, 1); eq(t.nang[0][1], 50); eq(t.xau, 80); });

test('Mốc bạn bè: xếp tăng dần, gộp người sát điểm, bỏ người chưa chơi và dữ liệu lạ', () => {
  const f = (name, sb) => ({name, av: 'p1', s: {sb}}), m = R.mocBan([f('Bình', 900), f('An', 300), f('Chi', 925), f('Dũng', 0), {name: 'Hà', s: null}, null, f('', 500), f('Em', 'x')]);
  eq(m.length, 2); eq(m[0].ten, 'An'); eq(m[1].ten, 'Chi'); eq(m[1].them, 1); eq(m[1].d, 925, 'phao đứng ở điểm người cao nhất nhóm'); eq(R.mocBan(null).length, 0); eq(R.mocBan([f('A'.repeat(40), 500)])[0].ten.length, 14);
  eq(R.mocBan([0, 30, 60, 90].map((k, i) => f('N' + i, 500 + k))).length, 2, 'không gộp dây chuyền quá 40 điểm');
});

/* ---------- Đua cá và Nước rút (core/dua.js) ---------- */
const DU = require('./core/dua.js');
const TAY_THU = {moi: {rt: .45, miss: .12, khon: 0}, gioi: {rt: .28, miss: .015, khon: 0}};
const chayDua = (o, tay, hat) => { const d = DU.tao(o), b = {...tay}, r = R.mulberry(hat); while (!d.g.xong && d.g.t < 200) { DU.lai(d.g, b, r, d.ds); DU.buoc(d, 1 / 60); } return d; };
const giua = a => a.slice().sort((x, y) => x - y)[a.length >> 1];

test('Luật đua không đụng Bơi xa và Thử thách ngày: dấu vân tay của ván mẫu giữ nguyên như bản v354', () => {
  const van = g => { const r = R.mulberry(5); let h = 0; const them = x => { for (const c of String(x)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; };
    for (let i = 0; i < 60 * 100 && !g.over; i++) { if (r() < .06) { const q = r(); q < .3 ? R.laneMove(g, -1) : q < .6 ? R.laneMove(g, 1) : q < .8 ? R.jump(g) : R.dive(g); } const t = R.turnAhead(g, 30); if (t && r() < .2) R.turnTry(g, t.dir); if (g.hearts < 3 && r() < .004) g.hearts = 3; R.step(g, 1 / 60); if (i % 30 === 0) them([g.dist.toFixed(6), g.x.toFixed(6), g.pearls, g.bonus, g.da.toFixed(6), g.hearts, g.obs.length]); } return h; };
  eq([1, 2, 3, 4, 5, 6].map(s => van(R.newGame(R.mulberry(s), 'koi', 1, R.mulberry(s * 7)))).join(), '4031024061,4150083941,3276257177,1689554168,3468999494,1322540626'); eq(['2026-12-22', '2026-12-24', '2026-12-28'].map(d => van(R.dailyGame(d))).join(), '2313337348,2826378464,3097768750');
});
test('Đua: tay giỏi nhanh hơn tay mới ít nhất 12%, cả Nước rút lẫn đường đổi mỗi trận', () => {
  for (const che of ['nr', 'dua']) { const t = k => giua(Array.from({length: 40}, (_, i) => chayDua({che, cap: 1, giong: i * 7919 + 3}, TAY_THU[k], i * 13 + 1).g.tDich)), a = t('moi'), b = t('gioi'); assert(1 - b / a >= .12, che + ': ' + a.toFixed(1) + ' → ' + b.toFixed(1)); }
});
test('Đua: cùng hạt giống thì mọi con cá cùng một đường; Nước rút luôn một đường; hàng nào cũng qua được', () => {
  for (let s = 1; s <= 60; s++) { const d = DU.tao({che: 'dua', cap: 0, giong: s}), k = g => JSON.stringify([g.obs, g.turns, g.segs, g.decks]); for (const b of d.ban) eq(k(b.g), k(d.g)); assert(d.ban[0].g.obs[0] !== d.g.obs[0], 'mỗi con một bản riêng');
    const h = new Map(); for (const o of d.g.obs) if (R.TYPES[o.type]) { assert(!o.dyn || o.dyn === 'neo'); const q = o.row; if (!h.has(q)) h.set(q, []); h.get(q).push(o); }
    for (const r of h.values()) { const chan = new Set(r.filter(o => R.TYPES[o.type] === 'block').flatMap(o => o.dyn === 'neo' ? [o.lane, o.to] : [o.lane])); assert(chan.size < 3, 'bít cả ba làn'); }
    assert(d.g.obs.every(o => o.z < DU.DUA_L) && d.g.turns.every(t => t.s < DU.DUA_L && !t.fork)); }
  eq(JSON.stringify(DU.tao({che: 'nr'}).g.obs), JSON.stringify(DU.tao({che: 'nr'}).g.obs));
});
test('Đua: va không mất tim, mất đà và chậm hẳn khoảng một giây; hút đuôi giúp nhanh hơn', () => {
  const d = DU.tao({che: 'nr'}), g = d.g; g.obs = []; g.turns = []; run(g, 3); g.da = .8; const v = () => { const a = g.dist; run(g, .1); return (g.dist - a) / .1; }, v0 = v(); g.obs.push({z: g.dist + 2, lane: 0, type: 'rock', row: 9, hit: false}); run(g, .15); eq(g.hearts, 3); eq(g.hits, 1); assert(g.da < .05); assert(v() < v0 * .3); run(g, .5); assert(v() < v0 * .6); run(g, 1.4); assert(v() > v0 * .5); assert(!g.over);
  const e = DU.tao({che: 'dua', cap: 0, giong: 5}), a = e.g, b = e.ban[0].g; for (const x of [a, b]) { x.obs = []; x.turns = []; } b.lane = 0; b.x = b.fromX = 0; b.dist = a.dist + 5; DU.hutDuoi([a, b], 1 / 60); assert(a.hut && !b.hut); b.x = R.LANE_W; DU.hutDuoi([a, b], 1 / 60); assert(!a.hut);
});
test('Đua cá: về đích hạng nào cũng có Vàng theo mức đối thủ, không giới hạn số trận, trong trần 100, gọi hai lần không trả hai lần; buông tay thì không', () => {
  const s = R.newSave(), dua = (cap, tDich, ngay, sv) => { const d = DU.tao({che: 'dua', cap, giong: 9}); d.g.xong = true; d.g.tDich = tDich; const r = DU.ketThuc(sv || s, d, ngay); eq(DU.ketThuc(sv || s, d, ngay).vang, 0); return r; };
  eq([0, 1, 2].map(c => dua(c, 1, 'a').vang).join(), '2,3,5'); eq(dua(2, 1, 'a').vang, 5, 'trận thứ tư vẫn có thưởng'); eq(s.dua.thang.join(), '1,1,2'); eq(s.goldToday, 15); eq(s.gold, 15);
  for (const g of DU.GOLD) { eq(g.length, 4); assert(g[3] >= 1 && g.every((v, i) => !i || v <= g[i - 1])); }
  s.goldToday = 99; const q = dua(2, 1, 'a'); eq(q.vang, 1); assert(q.tran); eq(s.goldToday, 100); eq(dua(2, 1, 'b').vang, 5); eq(s.best, 0, 'đua không tính vào kỷ lục Bơi xa');
  const u = dua(2, DU.DUA_CHAM - 1, 'a', R.newSave()); eq(u.hang, 4); eq(u.vang, 1); eq(u.bang.length, 4); eq(dua(2, DU.DUA_CHAM + 1, 'a', R.newSave()).vang, 0);
  for (const che of ['dua', 'nr']) { const d = DU.tao({che, cap: 0, giong: 9}); while (!d.g.xong && d.g.t < 300) DU.buoc(d, 1 / 60); assert(d.g.xong); eq(DU.ketThuc(R.newSave(), d, 'a').vang, 0, che + ' buông tay'); }
});
test('Mọi chế độ: cộng Vàng một đường, không vượt trần ngày, sang ngày mới nhận lại', () => {
  const s = R.newSave(); eq(R.traVang(s, 95, 'a'), 95); eq(R.traVang(s, 9, 'a'), 5); eq(R.traVang(s, 9, 'a'), 0); eq(R.traVang(s, 9, 'b'), 9); eq(s.goldToday, 9); eq(s.gold, 109);
  eq([4499, 4500, 6499, 6500, 10500].map(R.tierGold).join(), '3,4,4,5,7'); eq(R.nextTier(4500).score, 6500); eq(R.nextTier(6600).gold, 6); eq(R.prevTier(6600).score, 6500); eq(R.prevTier(100), null);
});
test('Nước rút: lưu lần nhanh nhất, bóng mờ đi lại đúng đường đã bơi, trả Vàng theo giây', () => {
  const s = R.newSave(), d = chayDua({che: 'nr'}, TAY_THU.gioi, 4), r = DU.ketThuc(s, d, 'a'); eq(r.vang, DU.nrVang(r.ms)); assert(r.vang >= 2); eq(s.gold, r.vang); eq([38000, 38001, 50000, 75000, 75001].map(DU.nrVang).join(), '3,2,2,1,0'); assert(r.moi && s.nr === r.ms); const B = DU.bongDoc(JSON.parse(JSON.stringify(r.bong))); assert(B); assert(JSON.stringify(B).length < 12000, 'gọn');
  for (const m of [100, 500, 900]) { const t = DU.bongQua(B, m); assert(Math.abs(DU.bongLuc(B, t).dist - m) < .5); } assert(Math.abs(DU.bongQua(B, 1000) - r.ms / 1000) < .15);
  const d2 = chayDua({che: 'nr'}, TAY_THU.moi, 3), r2 = DU.ketThuc(s, d2, 'a'); if (r2.ms >= r.ms) { assert(!r2.moi && !r2.bong); eq(s.nr, r.ms); } for (const x of [null, {}, {v: 1, ms: 5, d: [1, 2]}, {v: 9, ms: 5, d: Array(60).fill(1)}]) eq(DU.bongDoc(x), null);
});
test('Bản lưu cũ chưa có chế độ mới vẫn đọc được; dữ liệu lạ về mặc định', () => {
  const a = R.normalizeSave({best: 900}); eq(a.cheDo, 'xa'); eq(a.nr, 0); eq(a.dua.thang.length, 3); const b = R.normalizeSave({cheDo: 'hack', nr: 'x', dua: {cap: 9, thang: 'a', an: -4}}); eq(b.cheDo, 'xa'); eq(b.nr, 0); eq(b.dua.cap, 2);
  const c = R.normalizeSave(JSON.parse(JSON.stringify(Object.assign(R.newSave(), {cheDo: 'nr', nr: 41234, dua: {cap: 1, thang: [3, 2, 1], tran: 9}})))); eq(c.nr, 41234); eq(c.dua.thang.join(), '3,2,1');
});

/* ---------- Hành trình 30 màn và Săn ngọc (core/man.js) ---------- */
const MA = require('./core/man.js'), TAY_MAN = {moi: {rt: .45, miss: .12}, vua: {rt: .35, miss: .05}, gioi: {rt: .28, miss: .015}, khon: {rt: .28, miss: .02, khon: 1}};
const chayMan = (g, tay, hat) => { const b = {...TAY_MAN[tay]}, r = R.mulberry(hat); while (!g.xong && !g.over && g.t < 200) { MA.lai(g, b, r); R.step(g, 1 / 60); g.events.length = 0; } return g; };
test('Hành trình: 30 màn, chơi lại đúng đường cũ, hàng nào cũng có lối qua, không chướng ngại ở góc cua và chỗ vừa xuống cầu', () => {
  eq(MA.MAN.length, 30); eq(MA.MAN.filter(m => m.ruot).map(m => m.id).join(), '6,12,18,24,30'); eq(new Set(MA.MAN.map(m => m.ten)).size, 30);
  for (const m of MA.MAN) {
    const D = MA.dungDuong(m); eq(JSON.stringify(D), JSON.stringify(MA.dungDuong(m))); const h = new Map(), T = R.TYPES;
    for (const o of D.obs) { assert(o.z < m.L + 2 && Math.abs(o.lane) <= 1, m.id + ' vật lạc chỗ'); if (!T[o.type]) continue; if (!h.has(o.row)) h.set(o.row, []); h.get(o.row).push(o); }
    for (const r of h.values()) { const chan = new Set(r.filter(o => T[o.type] === 'block').flatMap(o => o.dyn === 'shark' ? [o.to] : o.dyn === 'neo' ? [o.lane, o.to] : [o.lane])); assert(chan.size < 3, 'màn ' + m.id + ' bít cả ba làn'); if (new Set(r.map(o => o.lane)).size === 3 && !r.some(o => o.dyn)) assert(r.every(o => T[o.type] === 'low') || r.every(o => T[o.type] === 'high'), 'màn ' + m.id + ' hàng bít trộn hai kiểu né'); }
    for (const t of D.turns) { assert(t.s % 12 === 0 && t.s < m.L - 40); assert(!D.obs.some(o => T[o.type] && !o.tier && o.z > t.s - R.TURN_ZONE && o.z < t.s + 26)); assert(!D.decks.some(d => t.s > d.s0 - 10 && t.s < d.sDropEnd + 10)); }
    for (const d of D.decks) assert(!D.obs.some(o => T[o.type] && !o.tier && o.z > d.sDropEnd - 4 && o.z < d.sDropEnd + 15), 'màn ' + m.id + ' vật ở chỗ vừa xuống cầu');
  }
});
test('Hành trình: tay vừa về đích mọi màn, tay mới qua 6 màn đầu ít nhất 7/10 lần (đo dài: 8/10), mục tiêu màn nào cũng với tới được', () => {
  for (const m of MA.MAN) {
    const ti = (k, n, f) => Array.from({length: n}, (_, i) => chayMan(MA.moVan(m, 'none', 1), k, i * 13 + 7)).filter(f).length / n;
    assert(ti('vua', 6, g => g.xong) >= .5, 'màn ' + m.id + ' quá khó'); if (m.id <= 6) assert(ti('moi', 20, g => g.xong) >= .7, 'màn ' + m.id + ' quá khó cho người mới');
    assert(ti('khon', 3, g => g.xong && MA.doMt(g, m.mt[0]) >= m.mt[1]) > 0, 'màn ' + m.id + ' mục tiêu không với tới');
  }
});
test('Hành trình: về đích lần nào cũng có công bơi theo độ dài, mỗi sao mới thêm 1 Vàng một lần, chạm trần thì trả bù sao hôm sau, thua quá nửa đường được 1', () => {
  const s = R.newSave(), van = (id, xong, hits, them) => { const g = MA.moVan(MA.MAN[id - 1], 'none', 1); Object.assign(g, {xong, over: !xong, hits, dist: 500}, them); return g; };
  eq([1, 3, 4, 24, 25, 30].map(i => MA.vangVe(MA.MAN[i - 1])).join(), '1,1,2,3,3,3');
  assert(MA.moKhoa(s, 1) && !MA.moKhoa(s, 2)); let r = MA.ketMan(s, van(1, false, 3), 'a'); eq(r.vang, 0, 'màn tập'); assert(!MA.moKhoa(s, 2)); eq(MA.manKe(s), 1);
  const g = van(1, true, 1); r = MA.ketMan(s, g, 'a'); eq(r.vang, 2); eq(MA.saoMan(s, 1), 1); assert(MA.moKhoa(s, 2)); eq(MA.ketMan(s, g, 'a').vang, 0, 'gọi hai lần không trả hai lần'); eq(MA.manKe(s), 2);
  r = MA.ketMan(s, van(1, true, 0), 'a'); eq(r.vang, 2); r = MA.ketMan(s, van(1, true, 2, {pearls: 500}), 'a'); eq(r.vang, 2); eq(MA.saoMan(s, 1), 3); eq(MA.ketMan(s, van(1, true, 0, {pearls: 500}), 'a').vang, 1, 'đủ sao rồi vẫn có công bơi');
  s.goldToday = 98; r = MA.ketMan(s, van(2, true, 0, {nLuot: 9}), 'a'); eq(r.vang, 2); eq(r.no, 2); r = MA.ketMan(s, van(2, true, 0), 'b'); eq(r.vang, 3); eq(s.manTra, MA.tongSao(s)); eq(s.best, 0, 'không tính vào kỷ lục Bơi xa');
  const m5 = MA.MAN[4]; eq(MA.ketMan(s, van(5, false, 3, {dist: m5.L / 2 - 1}), 'b').vang, 0); eq(MA.ketMan(s, van(5, false, 3, {dist: m5.L / 2}), 'b').vang, 1); s.goldToday = 100; assert(MA.ketMan(s, van(1, true, 0), 'b').tran);
  const c = R.normalizeSave(JSON.parse(JSON.stringify(s))); eq(MA.tongSao(c), 6); eq(c.manTra, 6); const d = R.normalizeSave({man: {0: 7, 31: 7, 5: 99, x: 7, 6: 0}, cheDo: 'man'}); eq(JSON.stringify(d.man), '{"5":3}'); eq(d.cheDo, 'man');
});
test('Săn ngọc: đúng 60 giây, nhặt liền thì nhân, sót thì tụt một bậc, va thì mất chuỗi mà không mất tim; tay giỏi hơn tay mới ít nhất 30%', () => {
  const g = MA.moSan(5); g.obs = []; for (let i = 0; i < 40; i++) g.obs.push({z: 4 + i * 2, lane: 0, type: 'pearl', row: -1, hit: false, lien: true}); run(g, 6); eq(g.lien, 40); eq(g.bonus, 11 + 18 * 2 + 11 * 3); eq(R.nhanSan(g.lien), 3);
  g.obs.push({z: g.dist + 2, lane: 1, type: 'pearl', row: -1, hit: false, lien: true}); run(g, .5); eq(g.lien, 12); eq(g.nhanNgoc, 2); g.obs.push({z: g.dist + 2, lane: 0, type: 'rock', row: 5, hit: false}); run(g, .5); eq(g.lien, 0); eq(g.hearts, 3); run(g, 60); assert(g.xong && Math.abs(g.tDich - 60) < .1 && !g.over);
  const giuaD = k => giua(Array.from({length: 15}, (_, i) => chayMan(MA.moSan(i * 77 + 5), k, i * 13 + 7).bonus)), a = giuaD('moi'), b = giuaD('gioi'); assert(b / a >= 1.3, a + ' → ' + b);
  const s = R.newSave(), k = chayMan(MA.moSan(5), 'gioi', 3), r = MA.ketSan(s, k, 'a'); assert(r.moi && s.san === k.bonus); eq(r.vang, MA.sanVang(k.bonus)); assert(r.vang >= 2); const r2 = MA.ketSan(s, k, 'a'); assert(!r2.moi && !r2.vang); eq(s.gold, r.vang); eq([399, 400, 700, 1000, 1300].map(MA.sanVang).join(), '0,1,2,3,4');
  for (let i = 0; i < 20; i++) { const q = MA.moSan(i * 77 + 5); run(q, 61); eq(MA.sanVang(q.bonus), 0, 'buông tay không có Vàng'); }
  for (let i = 1; i < 40; i++) { const h = MA.moSan(i); assert(h.obs.filter(o => o.type === 'pearl').length > 250); assert(h.obs.every(o => o.type !== 'ring' && o.type !== 'shield' && o.type !== 'magnet')); }
});

console.log(passed + ' đạt' + (process.exitCode ? ', CÓ LỖI' : ', 0 lỗi'));
