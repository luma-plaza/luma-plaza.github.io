/* Tự kiểm lõi LUMA Hồ Cá (fish/core/aquarium.js) — chạy bằng Node */
'use strict';

const assert = require('assert');
const A = require('./core/aquarium.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('  ok  ', name);
}

console.log('Tự kiểm LUMA Hồ Cá:');

test('Khởi tạo bể 4 ô, cấp 1, có 8 loài cá', () => {
  const st = A.freshState();
  assert.strictEqual(st.slots, 4);
  assert.strictEqual(st.level, 1);
  assert.strictEqual(A.SPECIES.length, 8);
  assert.strictEqual(A.unlockedSpecies(1).length, 2); // Cá Bảy Màu, Cá Vàng
});

test('Mua cá trừ đúng Vàng, chặn khi thiếu Vàng / chưa đủ cấp / đầy bể', () => {
  const st = A.freshState();
  assert.strictEqual(A.buyFish(st, 'koi', 500, 1000).ok, false); // cần cấp 7
  assert.strictEqual(A.buyFish(st, 'guppy', 1, 1000).ok, false); // thiếu vàng
  let g = 20;
  for (let i = 0; i < 4; i++) {
    const r = A.buyFish(st, 'guppy', g, 1000);
    assert.strictEqual(r.ok, true);
    g = r.goldAfter;
  }
  assert.strictEqual(g, 12);
  assert.strictEqual(A.buyFish(st, 'guppy', g, 1000).ok, false); // đầy 4/4 ô
});

test('Cá dừng lớn khi đói ở 1/3 và 2/3, không chết, cho ăn xong lớn tiếp tới trưởng thành', () => {
  const st = A.freshState();
  const t0 = 1000000;
  A.buyFish(st, 'guppy', 10, t0); // 180s = 180_000ms

  // Sau 10 phút nhưng chưa cho ăn -> dừng ở 1/3 (60_000ms), đói, không chết
  A.tick(st, t0 + 600000, () => 0.5);
  let info = A.fishStage(st.fish[0]);
  assert.strictEqual(info.hungry, true);
  assert.strictEqual(info.mature, false);
  assert(Math.abs(info.pct - 1 / 3) < 0.01);

  // Cho ăn lần 1 -> hết đói, lớn tiếp tới 2/3 rồi dừng tiếp
  const f1 = A.feedAll(st, t0 + 600000, () => 0.5);
  assert.strictEqual(f1.fed, 1);
  A.tick(st, t0 + 1200000, () => 0.5);
  info = A.fishStage(st.fish[0]);
  assert.strictEqual(info.hungry, true);
  assert(Math.abs(info.pct - 2 / 3) < 0.01);

  // Cho ăn lần 2 -> lớn nốt 1/3 cuối -> trưởng thành
  A.feedAll(st, t0 + 1200000, () => 0.5);
  const done = A.tick(st, t0 + 1265000, () => 0.5);
  assert.strictEqual(done.length, 1);
  assert.strictEqual(st.fish[0].mature, true);
  assert.strictEqual(st.fish[0].variant, 'normal');
});

test('Biến dị Hoàng kim (5% -> x3) và Cầu vồng (1% -> x10) & ghi Sách cá', () => {
  const st = A.freshState();
  const t0 = 0;
  A.buyFish(st, 'guppy', 100, t0);
  A.buyFish(st, 'guppy', 100, t0);
  // Ép cho ăn đủ 2 lần
  st.fish[0].feedCount = 2;
  st.fish[1].feedCount = 2;
  const rolls = [0.03, 0.005]; // con 1: gold (0.01..0.06), con 2: rainbow (<0.01)
  let ri = 0;
  A.tick(st, t0 + 200000, () => rolls[ri++]);
  assert.strictEqual(st.fish[0].variant, 'gold');
  assert.strictEqual(A.sellPrice(st.fish[0]), 12); // 4 * 3
  assert.strictEqual(st.fish[1].variant, 'rainbow');
  assert.strictEqual(A.sellPrice(st.fish[1]), 40); // 4 * 10
  assert.strictEqual(st.book.guppy.gold, true);
  assert.strictEqual(st.book.guppy.rainbow, true);
});

test('Bán cá nhận Vàng + XP lên cấp & nhận thưởng Sách cá đủ 3 màu', () => {
  const st = A.freshState();
  st.book.guppy = { normal: true, gold: true, rainbow: true, claimed: false };
  const rBook = A.claimBookReward(st, 'guppy');
  assert.strictEqual(rBook.ok, true);
  assert.strictEqual(rBook.reward, 15);
  assert.strictEqual(A.claimBookReward(st, 'guppy').ok, false); // không nhận 2 lần

  // Bán Cá Vàng đủ lên cấp 2 (cần 10 XP, mỗi Cá Vàng +5 XP)
  A.buyFish(st, 'goldfish', 100, 0);
  A.buyFish(st, 'goldfish', 100, 0);
  st.fish[0].feedCount = 2;
  st.fish[1].feedCount = 2;
  A.tick(st, 1000000, () => 0.5);
  const s1 = A.sellFish(st, st.fish[0].id, 1000000);
  assert.strictEqual(s1.earned, 10);
  assert.strictEqual(s1.leveledUp, false);
  const s2 = A.sellFish(st, st.fish[0].id, 1000000);
  assert.strictEqual(s2.leveledUp, true);
  assert.strictEqual(st.level, 2);
});

test('Mở rộng bể từ 4 lên tối đa 10 ô đúng bảng giá', () => {
  const st = A.freshState();
  let g = 5000;
  for (let i = 0; i < 6; i++) {
    const r = A.expandSlot(st, g);
    assert.strictEqual(r.ok, true);
    g = r.goldAfter;
  }
  assert.strictEqual(st.slots, 10);
  assert.strictEqual(A.expandSlot(st, g).ok, false);
});

test('Đơn hàng mỗi ngày cố định theo ngày & thưởng +20 Vàng khi xong cả 3 đơn', () => {
  const st = A.freshState();
  const o1 = A.ensureOrders(st, '2026-12-21');
  const o2 = A.ensureOrders(st, '2026-12-21');
  assert.strictEqual(o1.length, 3);
  assert.deepStrictEqual(o1, o2);

  let totalBonus = 0;
  for (const ord of st.orders) {
    for (let k = 0; k < ord.need; k++) {
      st.fish.push({ id: st.nextFishId++, speciesId: ord.speciesId, elapsedMs: 99999999, lastTickAt: 0, feedCount: 2, mature: true, variant: ord.variant });
      const res = A.deliverToOrder(st, ord.id, st.fish[st.fish.length - 1].id, 0);
      assert.strictEqual(res.ok, true);
      totalBonus += res.goldReward;
    }
  }
  assert.strictEqual(st.ordersAllClaimed, true);
  assert(totalBonus >= 20);
});

console.log(`ĐẠT: ${passed} đạt, 0 lỗi`);
