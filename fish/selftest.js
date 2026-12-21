/* Tự kiểm lõi LUMA Reef v2 (fish/core/aquarium.js) — chạy bằng Node */
'use strict';

const assert = require('assert');
const A = require('./core/aquarium.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('  ok  ', name);
}

console.log('Tự kiểm LUMA Reef (Hồ Cá v2):');

test('Khởi tạo có 3 loại bể, 3 loại thức ăn, 8 loài cá, mở sẵn Nước Ngọt 4 ô', () => {
  const st = A.freshState();
  assert.strictEqual(A.TANKS.length, 3);
  assert.strictEqual(A.FOODS.length, 3);
  assert.strictEqual(A.SPECIES.length, 8);
  assert.strictEqual(st.tanks.freshwater.owned, true);
  assert.strictEqual(st.tanks.tropical.owned, false);
  assert.strictEqual(st.tanks.royal.owned, false);
  assert.strictEqual(st.food.algae, 0);
});

test('Mua thức ăn bằng Vàng, cho ăn trừ kho và báo thiếu khi hết thức ăn', () => {
  const st = A.freshState();
  const t0 = 1000000;
  // Thả 1 Cá Bảy Màu (ăn Cám Tảo)
  const b = A.buyFish(st, 'guppy', 10, t0, 'freshwater');
  assert.strictEqual(b.ok, true);
  assert.strictEqual(b.goldAfter, 9);

  // Tới mốc 1/3 -> đói
  A.tick(st, t0 + 120000, () => 0.5);
  assert.strictEqual(A.fishStage(st.fish[0]).hungry, true);

  // Hết Cám Tảo -> không cho ăn được, báo missingFood = ['algae']
  const fFail = A.feedTank(st, 'freshwater', t0 + 120000, () => 0.5);
  assert.strictEqual(fFail.fed, 0);
  assert.deepStrictEqual(fFail.missingFood, ['algae']);

  // Mua 1 gói Cám Tảo (1 Vàng -> +10 phần) rồi cho ăn
  const bf = A.buyFood(st, 'algae', b.goldAfter);
  assert.strictEqual(bf.ok, true);
  assert.strictEqual(bf.goldAfter, 8);
  assert.strictEqual(st.food.algae, 10);

  const fOk = A.feedTank(st, 'freshwater', t0 + 120000, () => 0.5);
  assert.strictEqual(fOk.fed, 1);
  assert.strictEqual(st.food.algae, 9);
  assert.strictEqual(A.fishStage(st.fish[0]).hungry, false);
});

test('Mua bể mới (Thủy Sinh 80V, Hoàng Gia 250V) và chặn thả cá sai bể', () => {
  const st = A.freshState();
  st.xp = 2000; // cấp 12 mở hết loài
  // Chặn thả Cá Đĩa vào Nước Ngọt
  assert.strictEqual(A.buyFish(st, 'discus', 500, 0, 'freshwater').ok, false);
  // Chặn thả Cá Rồng vào Thủy Sinh chưa mua
  assert.strictEqual(A.buyFish(st, 'arowana', 500, 0, 'royal').ok, false);
  // Mua bể Thủy Sinh (80V)
  const bt = A.buyTank(st, 'tropical', 500);
  assert.strictEqual(bt.ok, true);
  assert.strictEqual(bt.goldAfter, 420);
  assert.strictEqual(A.buyFish(st, 'discus', bt.goldAfter, 0, 'tropical').ok, true);
  // Mua bể Hoàng Gia (250V)
  const br = A.buyTank(st, 'royal', bt.goldAfter);
  assert.strictEqual(br.ok, true);
  assert.strictEqual(br.goldAfter, 170);
  assert.strictEqual(A.buyFish(st, 'arowana', br.goldAfter, 0, 'royal').ok, true);
});

test('Cá săn mồi (Betta) tự ăn cá mồi nhỏ (Bảy Màu) khi đói trong cùng bể', () => {
  const st = A.freshState();
  st.xp = 500; // đủ cấp thả Betta
  const t0 = 0;
  A.buyTank(st, 'tropical', 200);
  // Thả 1 Betta (săn mồi) + 1 Cá Bảy Màu (mồi sống — thả được vào mọi bể)
  const b1 = A.buyFish(st, 'betta', 120, t0, 'tropical');
  const b2 = A.buyFish(st, 'guppy', b1.goldAfter, t0, 'tropical');
  assert.strictEqual(b1.ok, true);
  assert.strictEqual(b2.ok, true);
  assert.strictEqual(st.fish.length, 2);

  // Tới mốc 1/3 của Betta (1200s = 1_200_000ms) -> Betta đói và ăn Cá Bảy Màu
  const res = A.tick(st, t0 + 1300000, () => 0.5);
  assert.strictEqual(res.predations.length, 1);
  assert.strictEqual(res.predations[0].predator.id, 'betta');
  assert.strictEqual(res.predations[0].prey.id, 'guppy');
  assert.strictEqual(st.fish.length, 1);
  assert.strictEqual(st.fish[0].speciesId, 'betta');
  assert.strictEqual(st.fish[0].feedCount, 1);
  assert.strictEqual(st.eatenTotal, 1);
});

test('Biến dị Hoàng kim (x3) và Cầu vồng (x8) & ghi Sách cá', () => {
  const st = A.freshState();
  A.buyFish(st, 'guppy', 100, 0, 'freshwater');
  A.buyFish(st, 'guppy', 99, 0, 'freshwater');
  st.fish[0].feedCount = 2;
  st.fish[1].feedCount = 2;
  const rolls = [0.03, 0.005];
  let ri = 0;
  const res = A.tick(st, 400000, () => rolls[ri++]);
  assert.strictEqual(res.newlyMature.length, 2);
  assert.strictEqual(st.fish[0].variant, 'gold');
  assert.strictEqual(A.sellPrice(st.fish[0]), 6); // 2 * 3
  assert.strictEqual(st.fish[1].variant, 'rainbow');
  assert.strictEqual(A.sellPrice(st.fish[1]), 16); // 2 * 8
  assert.strictEqual(st.book.guppy.gold, true);
  assert.strictEqual(st.book.guppy.rainbow, true);
});

test('Mở rộng ô từng bể từ 4 lên tối đa 8 ô đúng bảng giá', () => {
  const st = A.freshState();
  let g = 1000;
  for (let i = 0; i < 4; i++) {
    const r = A.expandTankSlot(st, 'freshwater', g);
    assert.strictEqual(r.ok, true);
    g = r.goldAfter;
  }
  assert.strictEqual(st.tanks.freshwater.slots, 8);
  assert.strictEqual(A.expandTankSlot(st, 'freshwater', g).ok, false);
});

test('Đơn hàng mỗi ngày cố định theo ngày & thưởng +5 Vàng khi xong cả 3 đơn', () => {
  const st = A.freshState();
  const o1 = A.ensureOrders(st, '2026-12-21');
  const o2 = A.ensureOrders(st, '2026-12-21');
  assert.strictEqual(o1.length, 3);
  assert.deepStrictEqual(o1, o2);

  let totalBonus = 0;
  for (const ord of st.orders) {
    for (let k = 0; k < ord.need; k++) {
      st.fish.push({ id: st.nextFishId++, speciesId: ord.speciesId, tankId: 'freshwater', elapsedMs: 99999999, lastTickAt: 0, feedCount: 2, mature: true, variant: ord.variant });
      const res = A.deliverToOrder(st, ord.id, st.fish[st.fish.length - 1].id, 0);
      assert.strictEqual(res.ok, true);
      totalBonus += res.goldReward;
    }
  }
  assert.strictEqual(st.ordersAllClaimed, true);
  assert(totalBonus >= 5);
});

console.log(`ĐẠT: ${passed} đạt, 0 lỗi`);
