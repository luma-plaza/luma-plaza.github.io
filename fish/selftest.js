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

test('Khung bể: mua một lần bằng Vàng, thiếu Vàng không mua, dùng và gỡ khung, dữ liệu hỏng bị loại', () => {
  const st = A.normalizeState(null);
  assert.deepStrictEqual(st.frames, []); assert.strictEqual(st.frame, '');
  assert.strictEqual(A.buyFrame(st, 'coral-gold', 29).ok, false);
  assert.strictEqual(A.buyFrame(st, 'khong-co', 999).ok, false);
  const r = A.buyFrame(st, 'coral-gold', 30);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.goldAfter, 0); assert.strictEqual(st.frame, 'coral-gold');
  assert.strictEqual(A.buyFrame(st, 'coral-gold', 999).ok, false);
  assert.strictEqual(A.setFrame(st, ''), true); assert.strictEqual(st.frame, '');
  const bad = A.normalizeState({frames: ['coral-gold', 'ma'], frame: 'ma'});
  assert.deepStrictEqual(bad.frames, ['coral-gold']); assert.strictEqual(bad.frame, '');
});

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
  const b2 = A.buyFish(st, 'guppy', b1.goldAfter, t0, 'tropical', () => .9);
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
  st.fish.forEach(f => { delete f.rolled; f.variant = 'normal'; });   // cá cũ trước bản Mở hộp: tung lúc lớn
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

test('Đơn hàng mỗi ngày cố định theo ngày & thưởng thêm khi xong cả 3 đơn', () => {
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

test('đủ ảnh WebP cho mọi loài và biến thể trong cache ngoại tuyến', () => {
  const fs = require('fs');
  const sw = fs.readFileSync(__dirname + '/../sw.js', 'utf8');
  for (const sp of A.SPECIES) for (const v of ['normal', 'gold', 'rainbow']) {
    const file = 'sprites/' + sp.id + '-' + v + '.webp';
    assert(sw.includes("'fish/" + file + "'"), file);
    assert.strictEqual(fs.readFileSync(__dirname + '/' + file).toString('ascii', 8, 12), 'WEBP');
  }
});

test('Mở hộp: độ hiếm tung lúc mua, tỉ lệ 70/15/9/5/1, cá cũ chưa tung thì tung lúc lớn', () => {
  const at = r => A.rollVariant(() => r);
  assert.strictEqual(at(0.005), 'rainbow'); assert.strictEqual(at(0.03), 'gold'); assert.strictEqual(at(0.10), 'crystal');
  assert.strictEqual(at(0.20), 'silver'); assert.strictEqual(at(0.60), 'normal');
  let n = 0, N = 100000, c = {}; for (let i = 0; i < N; i++) { const v = A.rollVariant(Math.random); c[v] = (c[v] || 0) + 1; n++; }
  const near = (v, p) => assert(Math.abs(c[v] / N - p) < 0.01, v + ' ' + c[v] / N);
  near('normal', .70); near('silver', .15); near('crystal', .09); near('gold', .05); near('rainbow', .01);
  const pct = ['normal', 'silver', 'crystal', 'gold', 'rainbow'].map(v => A.variantPct(v));
  assert.deepStrictEqual(pct, [70, 15, 9, 5, 1]); assert.strictEqual(pct.reduce((a, b) => a + b, 0), 100); // số hiện ở màn Mở hộp = tỉ lệ thật
  const st = A.normalizeState({});
  const b = A.buyFish(st, 'guppy', 10, 0, 'freshwater', () => 0.03);
  assert.strictEqual(b.variant, 'gold'); assert.strictEqual(st.fish[0].variant, 'gold'); assert.strictEqual(st.fish[0].rolled, true);
  const old = { id: 99, speciesId: 'guppy', tankId: 'freshwater', elapsedMs: 0, lastTickAt: 0, feedCount: 0, mature: false, variant: 'normal' };
  assert.strictEqual(old.rolled, undefined);
  assert.strictEqual(A.isMutant('silver'), false); assert.strictEqual(A.isMutant('rainbow'), true);
  assert.strictEqual(A.sellPrice({ speciesId: 'koi', variant: 'crystal' }), 76);
});

test('Đồ trang trí chỉ mua một lần, bố cục từng bể lưu riêng và cất được', () => {
  const st = A.normalizeState({tanks:{freshwater:{owned:true,slots:4}}});
  const d = {x:23,y:88,size:20,flip:true,front:true,mode:1};
  assert(!A.placeDecor(st,'shell',d));
  assert(!A.buyDecor(st,'shell',1).ok);
  for (const item of A.DECOR) {
    assert.strictEqual(A.buyDecor(st,item.id,20).goldAfter,20-item.cost);
    assert(!A.buyDecor(st,item.id,20).ok);
    assert(A.placeDecor(st,item.id,d));
    assert(require('fs').existsSync(__dirname+'/decor/'+item.id+'.webp'));
  }
  assert(A.buyTank(st,'tropical',100).ok);
  assert.deepStrictEqual(st.tanks.tropical.layout,{});
  assert(A.placeDecor(st,'shell',{...d,x:77}));
  const saved = A.normalizeState(JSON.parse(JSON.stringify(st)));
  assert.strictEqual(saved.tanks.tropical.layout.shell.x,77);
  assert(A.placeDecor(saved,'shell',null));
  assert(!saved.tanks.tropical.layout.shell);
  assert.deepStrictEqual(saved.tanks.freshwater.layout.shell,d);
  assert(saved.decor.includes('shell'));
});

test('Mỗi lần thả chỉ trừ một phần đúng loại cho đúng cá đói', () => {
  const st = A.freshState();
  for (let i=0;i<2;i++) A.buyFish(st,'guppy',10,1000,'freshwater');
  st.food.algae = 3;
  st.food.worm = 2;
  const give = (food,tank='freshwater') => A.feedTank(st,tank,121000,()=>.5,{id:st.fish[1].id,food}).fed;
  assert.strictEqual(give('worm'),0);
  assert.strictEqual(give('algae','tropical'),0);
  assert.strictEqual(give('algae'),1);
  assert.strictEqual(give('algae'),0);
  assert.strictEqual(st.food.algae,2);
  assert.strictEqual(st.food.worm,2);
  assert(A.fishStage(st.fish[0]).hungry);
});

test('Mồi chờ dưới đáy qua tải lại, đổi bể và chỉ trừ kho lúc thả', () => {
  const st = A.normalizeState({tanks:{freshwater:{owned:true,slots:4}}});
  A.buyFish(st,'guppy',10,1000,'freshwater');
  st.food.algae = 2;
  st.food.worm = 1;
  assert(!A.dropFood(st,'algae',1.5,1100));
  assert(A.dropFood(st,'algae',.2,1100));
  assert(A.dropFood(st,'algae',.8,1200));
  assert(!A.dropFood(st,'algae',.5,1300));
  assert(A.dropFood(st,'worm',.6,1400));
  const saved = A.normalizeState(JSON.parse(JSON.stringify(st)));
  const id = saved.fish[0].id, food = saved.tanks.freshwater.pellets;
  assert.strictEqual(food.length,3);
  assert(!A.eatPellet(saved,id,food[0],2000));
  for (let t=11000;t<=121000;t+=10000) A.tick(saved,t);   // đang mở màn hình: cá không tự ăn, chờ cảnh đớp mồi
  A.buyTank(saved,'tropical',100);
  assert(!A.eatPellet(saved,id,food[0],121001));
  assert.deepStrictEqual(saved.tanks.tropical.pellets,[]);
  saved.activeTank='freshwater';
  assert(!A.eatPellet(saved,id,food[2],121002));
  assert(A.eatPellet(saved,id,food[0],121003));
  assert.strictEqual(saved.food.algae,0);
  assert.strictEqual(food.length,2);
  assert(!A.eatPellet(saved,id,food[0],121004));
  assert.strictEqual(food[0].x,.8);
});

test('Trần lời: tiền giống luôn trả đủ, xem trước khớp số nhận, sang ngày mới tính lại', () => {
  const st = A.freshState(), D = '2026-12-22';
  for (const sp of A.SPECIES) for (const v of Object.keys(A.VARIANTS)) for (const used of [0, 39, 40]) {
    st.reefDay = D; st.reefGold = used;
    const price = A.sellPrice({speciesId: sp.id, variant: v}), q = A.reefQuote(st, price, D, sp.cost), before = st.reefGold;
    assert.strictEqual(st.reefGold, before);                        // xem trước không ghi gì
    assert.strictEqual(A.reefPay(st, price, D, sp.cost).paid, q.paid);
    assert(q.paid >= sp.cost && q.paid <= price && Number.isInteger(q.paid), sp.id + v);
  }
  st.reefGold = 0;
  assert.strictEqual(A.reefPay(st, 150, D, 120).paid, 150);         // Cá Rồng: trước đây chỉ nhận 62
  assert.strictEqual(st.reefGold, 30);
  assert.deepStrictEqual(A.reefPay(st, 150, D, 120), {paid: 134, capped: true});   // 120 vốn + 10 + 20% của 20
  assert.strictEqual(A.reefQuote(st, 150, '2026-12-23', 120).paid, 150);
  assert.strictEqual(A.sellPrice({speciesId: 'guppy', variant: 'silver'}), 2);
});

test('Cá săn mồi không ăn cá đã lớn, cá hiếm; vẫn ăn cá mồi thường còn bé', () => {
  const run = prey => {
    const st = A.freshState(); st.tanks.tropical.owned = true;
    st.fish = [{id: 1, speciesId: 'betta', tankId: 'tropical', elapsedMs: 0, lastTickAt: 0, feedCount: 0, variant: 'normal', rolled: true},
      Object.assign({id: 2, speciesId: 'neon', tankId: 'tropical', elapsedMs: 0, lastTickAt: 0, feedCount: 0, variant: 'normal', rolled: true}, prey)];
    return A.tick(st, 3600e3).predations.length;
  };
  assert.strictEqual(run({}), 1);
  assert.strictEqual(run({mature: true, elapsedMs: 1800e3, feedCount: 2}), 0);
  assert.strictEqual(run({feedCount: 2}), 0);                        // kịp lớn trong lúc vắng mặt
  for (const variant of ['silver', 'crystal', 'gold', 'rainbow']) assert.strictEqual(run({variant}), 0);
});

test('Thả qua đêm: mồi thả sẵn được ăn đúng lúc đói, thiếu mồi hoặc sai loại thì dừng', () => {
  const night = (drops, active) => {
    const st = A.freshState(); st.tanks.tropical.owned = true; st.activeTank = 'tropical'; st.food = {algae: 9, worm: 9, meat: 9};
    st.fish = [{id: 1, speciesId: 'discus', tankId: 'tropical', elapsedMs: 0, lastTickAt: 0, feedCount: 0, variant: 'normal', rolled: true}];
    drops.forEach(d => assert(A.dropFood(st, d, .5, 0)));
    if (active) { st.activeTank = active; for (let s = 1; s <= 28800; s += 10) A.tick(st, s * 1000); }
    return {r: A.tick(st, 10 * 3600e3), st, pct: Math.round(A.fishStage(st.fish[0]).pct * 100)};
  };
  const ok = night(['algae', 'algae', 'algae']);
  assert.strictEqual(ok.pct, 100); assert.strictEqual(ok.r.autoFed, 2); assert.strictEqual(ok.r.newlyMature.length, 1);
  assert.strictEqual(ok.st.tanks.tropical.pellets.length, 1);
  assert.strictEqual(night(['algae']).pct, 67);
  assert.strictEqual(night(['worm', 'worm']).pct, 33);
  assert.strictEqual(night(['algae', 'algae'], 'freshwater').pct, 100);   // bể không hiện trên màn cũng tự ăn
});

test('Đơn hàng chỉ đòi cá nuôi được ở bể đang có', () => {
  for (const own of [[], ['tropical'], ['tropical', 'royal']]) for (let d = 0; d < 200; d++) {
    const st = A.freshState(); st.xp = 9999; own.forEach(t => { st.tanks[t].owned = true; });
    for (const o of A.ensureOrders(st, 'ngay-' + d)) assert(['freshwater'].concat(own).some(t => A.canPlaceInTank(t, o.speciesId)), o.speciesId);
  }
});

test('Giao đơn chọn con rẻ nhất hợp lệ và báo khi con đó quý hơn đơn cần', () => {
  const st = A.freshState(), koi = (id, variant, mature = true) => ({id, speciesId: 'koi', variant, mature});
  st.fish = [koi(1, 'rainbow'), koi(2, 'gold'), koi(3, 'normal', false), koi(4, 'normal')];
  const n = {speciesId: 'koi', variant: 'normal'}, g = {speciesId: 'koi', variant: 'gold'};
  assert.strictEqual(A.orderPick(st, n).fish.id, 4); assert.strictEqual(A.orderPick(st, n).better, false);
  assert.strictEqual(A.orderPick(st, g).fish.id, 2); assert.strictEqual(A.orderPick(st, g).better, false);
  st.fish = [koi(1, 'rainbow')];
  assert.strictEqual(A.orderPick(st, n).better, true); assert.strictEqual(A.orderPick(st, g).better, true);
  assert.strictEqual(A.orderPick(st, {speciesId: 'guppy', variant: 'normal'}), null);
});

test('Mỗi loài đủ ảnh 5 độ hiếm; ba màu gốc có dải khung đuôi quẫy (thiếu thì chạy tools/fish_swim.py, tools/lam-mau-ca.js)', () => {
  const fs = require('fs'), path = require('path');
  const dir = path.join(__dirname,'sprites');
  const names = fs.readdirSync(dir).filter(n => n.endsWith('.webp'));
  assert.strictEqual(names.length,40);
  for (const sp of A.SPECIES) for (const v of Object.keys(A.VARIANTS)) assert(names.includes(sp.id+'-'+v+'.webp'),'thiếu ảnh '+sp.id+'-'+v);
  for (const n of names.filter(n => !/-(silver|crystal)\./.test(n))) assert(fs.existsSync(path.join(dir,'swim',n)),'thiếu dải '+n);
});

test('Chia mồi mọi bể: bể đang mở trước, trừ mồi thả sẵn, thiếu thì báo đúng số, không trừ kho', () => {
  const st = A.freshState(1), g = A.byId('guppy').food, moi = (id, tankId) => ({id, speciesId: 'guppy', tankId, variant: 'normal', feedCount: 0, elapsedMs: 1e5, lastTickAt: 1, rolled: true});
  st.tanks.tropical.owned = true; st.activeTank = 'freshwater';
  st.fish = [moi(1, 'tropical'), moi(2, 'tropical'), moi(3, 'freshwater'), moi(4, 'freshwater')]; st.food[g] = 2;
  assert(st.fish.every(f => A.fishStage(f).hungry));
  let r = A.chiaMoi(st);
  assert.deepStrictEqual(r.chia.map(m => m.tank), ['freshwater', 'freshwater']); assert.strictEqual(r.thieu[g], 2); assert.strictEqual(st.food[g], 2);
  st.tanks.tropical.pellets.push({food: g, x: .5, time: 1}); assert.strictEqual(A.chiaMoi(st).thieu[g], 1);
  assert(A.dropFood(st, g, .5, 2, 'tropical')); assert.strictEqual(st.tanks.tropical.pellets.length, 2); assert.strictEqual(st.tanks.freshwater.pellets.length, 0); assert.strictEqual(st.food[g], 1);
  st.tanks.royal.owned = false; assert.strictEqual(A.dropFood(st, g, .5, 2, 'royal'), false); assert.strictEqual(st.food[g], 1);
});

test('Đàn tám cá bơi trong bể, theo cầu và bắt mồi sát hai mép', () => {
  const school = require('./core/shoal')(()=>.26);
  school.sync([1,2,3,4,5,6,7,8]);
  for (const x of [.012,.988]) {
    school.call(.5,.8);
    let caught = false;
    for (let i=0;i<480;i++) {
      const meal = {x,y:Math.min(.84,i/60*.24),id:1};
      const list = school.step(1/60,360,250,90,true,meal);
      assert(list.every(p=>p.x>=.125 && p.x<=.875 && p.y>0 && p.y<1));
      const p = list[0];
      if (Math.hypot((p.x-x)*360,(p.y-meal.y)*250) < 90*.515) caught = true;
    }
    assert(caught);
  }
});

console.log(`ĐẠT: ${passed} đạt, 0 lỗi`);
