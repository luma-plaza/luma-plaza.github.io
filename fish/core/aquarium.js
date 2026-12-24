/* LUMA HỒ CÁ (LUMA Reef) — lõi luật thuần (không chạm DOM, chạy được cả Node & trình duyệt).
 * Phiên bản v2: nhiều loại bể, thức ăn mua bằng Vàng, cơ chế sinh thái cá săn mồi ăn cá mồi nhỏ,
 * kinh tế Vàng quý hiếm (1 Vàng có giá trị cao toàn Plaza).
 * Nhận `now` (ms) và `rng` (() => 0..1) từ ngoài để test chính xác và dễ đưa lên máy chủ sau này.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AQUARIUM_CORE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MIN_SLOTS = 4;
  var MAX_SLOTS = 8;
  var SLOT_COSTS = [25, 60, 120, 250]; // mở ô thứ 5..8 cho từng bể

  var LEVEL_XP = [0, 0, 8, 22, 50, 95, 160, 250, 380, 560, 800, 1120, 1550]; // cấp 1..12

  var TANKS = [
    {
      id: 'freshwater',
      name: 'Bể Nước Ngọt',
      short: 'Nước Ngọt',
      cost: 0,
      minSlots: MIN_SLOTS,
      maxSlots: MAX_SLOTS,
      allows: ['guppy', 'goldfish', 'koi'],
      filter: 'none',
      desc: 'Mở sẵn · nuôi Cá Bảy Màu, Cá Vàng, Cá Koi'
    },
    {
      id: 'tropical',
      name: 'Bể Thủy Sinh',
      short: 'Thủy Sinh',
      cost: 80,
      minSlots: MIN_SLOTS,
      maxSlots: MAX_SLOTS,
      allows: ['neon', 'betta', 'angel', 'discus'],
      filter: 'hue-rotate(-14deg) saturate(1.18) brightness(1.04)',
      desc: 'Môi trường nhiệt đới · Cá Neon, Betta, Thiên Thần, Đĩa'
    },
    {
      id: 'royal',
      name: 'Bể Hoàng Gia',
      short: 'Hoàng Gia',
      cost: 250,
      minSlots: MIN_SLOTS,
      maxSlots: MAX_SLOTS,
      allows: ['koi', 'discus', 'arowana'],
      filter: 'sepia(0.18) hue-rotate(8deg) saturate(1.22) contrast(1.05)',
      desc: 'Bể VIP dát vàng · Cá Koi, Cá Đĩa, Cá Rồng'
    }
  ];

  var FOODS = [
    { id: 'algae', name: 'Cám Tảo',     short: 'Tảo',  cost: 1, qty: 10, desc: 'Cá Bảy Màu, Cá Vàng, Cá Đĩa' },
    { id: 'worm',  name: 'Trùn Huyết',  short: 'Trùn', cost: 3, qty: 10, desc: 'Cá Neon, Betta, Thiên Thần, Koi' },
    { id: 'meat',  name: 'Tép Thịt',    short: 'Tép',  cost: 8, qty: 10, desc: 'Cá Rồng (cá săn mồi lớn)' }
  ];

  var SPECIES = [
    { id: 'guppy',    name: 'Cá Bảy Màu',    lv: 1,  tank: 'freshwater', food: 'algae', prey: true,  predator: false, cost: 1,   growSec: 300,   sell: 2,   bookBonus: 4,   color: '#ff8a5b', accent: '#ffd166' },
    { id: 'goldfish', name: 'Cá Vàng',       lv: 1,  tank: 'freshwater', food: 'algae', prey: false, predator: false, cost: 3,   growSec: 1200,  sell: 4,   bookBonus: 6,  color: '#ff9f1c', accent: '#ffe082' },
    { id: 'neon',     name: 'Cá Neon',       lv: 2,  tank: 'tropical',   food: 'worm',  prey: true,  predator: false, cost: 4,   growSec: 1800,  sell: 5,   bookBonus: 9,  color: '#38bdf8', accent: '#f43f5e' },
    { id: 'betta',    name: 'Cá Betta',      lv: 3,  tank: 'tropical',   food: 'worm',  prey: false, predator: true,  cost: 8,   growSec: 3600,  sell: 10,  bookBonus: 14,  color: '#a855f7', accent: '#f472b6' },
    { id: 'angel',    name: 'Cá Thiên Thần', lv: 5,  tank: 'tropical',   food: 'worm',  prey: false, predator: true,  cost: 15,  growSec: 7200,  sell: 19,  bookBonus: 22,  color: '#e2e8f0', accent: '#60a5fa' },
    { id: 'koi',      name: 'Cá Koi',        lv: 7,  tank: 'freshwater', food: 'worm',  prey: false, predator: false, cost: 30,  growSec: 14400, sell: 38,  bookBonus: 35,  color: '#ef4444', accent: '#fef3c7' },
    { id: 'discus',   name: 'Cá Đĩa',        lv: 9,  tank: 'tropical',   food: 'algae', prey: false, predator: false, cost: 55,  growSec: 28800, sell: 70,  bookBonus: 55, color: '#14b8a6', accent: '#fde047' },
    { id: 'arowana',  name: 'Cá Rồng',       lv: 12, tank: 'royal',      food: 'meat',  prey: false, predator: true,  cost: 120, growSec: 43200, sell: 150, bookBonus: 100, color: '#f59e0b', accent: '#fef08a' }
  ];

  var VARIANTS = {
    normal:  { id: 'normal',  name: 'Thường',    mult: 1 },
    silver:  { id: 'silver',  name: 'Ánh bạc',   mult: 1.25, odds: 0.15 },
    crystal: { id: 'crystal', name: 'Pha lê',    mult: 2,    odds: 0.09 },
    gold:    { id: 'gold',    name: 'Hoàng kim', mult: 3,    odds: 0.05 },
    rainbow: { id: 'rainbow', name: 'Cầu vồng',  mult: 8,    odds: 0.01 }
  };
  // Chỉ 2 màu biến dị lớn (Hoàng kim, Cầu vồng) tính là "biến dị" cho đơn hàng và Sách cá; Ánh bạc và Pha lê là màu phụ.
  function isMutant(v) { return v === 'gold' || v === 'rainbow'; }

  var ORDER_ALL_BONUS = 3;
  // Trần LỜI Reef mỗi ngày (bán cá + giao đơn), Sếp chốt 22/12/2026: tiền giống (`cost`) luôn trả đủ,
  // phần lời vượt trần chỉ nhận 20%. Nhờ vậy nuôi cá đắt không bao giờ bị lỗ vì trần.
  var REEF_DAILY_CAP = 40, REEF_OVER_RATE = 0.2;
  // Xem trước số Vàng sẽ nhận, không ghi gì: nút Bán và lúc trả tiền dùng chung hàm này nên luôn khớp nhau.
  function reefQuote(st, amount, day, cost) {
    var used = st.reefDay === day ? (st.reefGold || 0) : 0;
    var back = Math.min(amount, cost || 0), profit = amount - back;
    var full = Math.min(profit, Math.max(0, REEF_DAILY_CAP - used));
    return { paid: Math.floor(back + full + (profit - full) * REEF_OVER_RATE + 1e-9), capped: profit > full, full: full, used: used };
  }
  function reefPay(st, amount, day, cost) {
    var q = reefQuote(st, amount, day, cost);
    st.reefDay = day; st.reefGold = q.used + q.full;
    return { paid: q.paid, capped: q.capped };
  }

  function byId(id) {
    for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i].id === id) return SPECIES[i];
    return null;
  }
  function tankById(id) {
    for (var i = 0; i < TANKS.length; i++) if (TANKS[i].id === id) return TANKS[i];
    return null;
  }
  function foodById(id) {
    for (var i = 0; i < FOODS.length; i++) if (FOODS[i].id === id) return FOODS[i];
    return null;
  }

  function levelFromXp(xp) {
    var x = Math.max(0, Math.floor(xp || 0));
    var lv = 1;
    for (var i = 2; i < LEVEL_XP.length; i++) {
      if (x >= LEVEL_XP[i]) lv = i;
      else break;
    }
    return lv;
  }

  function xpForNextLevel(lv) {
    if (lv >= LEVEL_XP.length - 1) return null;
    return LEVEL_XP[lv + 1];
  }

  function unlockedSpecies(lv) {
    var out = [];
    for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i].lv <= lv) out.push(SPECIES[i]);
    return out;
  }

  function canPlaceInTank(tankId, speciesId) {
    var t = tankById(tankId);
    var sp = byId(speciesId);
    if (!t || !sp) return false;
    // Cá mồi nhỏ (Bảy Màu, Neon) có thể thả vào bất kỳ bể nào để làm mồi sống
    if (sp.prey) return true;
    return t.allows.indexOf(sp.id) >= 0;
  }

  var DECOR = [
    {id:'shell', name:'Trai ngọc', cost:2, effect:'Nhả bong bóng'},
    {id:'coral', name:'San hô lửa', cost:3, effect:'Đung đưa theo dòng'},
    {id:'bridge', name:'Cầu rêu', cost:4, effect:'Gọi cá về cầu'},
    {id:'lamp', name:'Đèn đá', cost:5, effect:'Bật, tắt ánh đèn'},
    {id:'chest', name:'Rương cổ', cost:7, effect:'Tung ánh vàng'},
    {id:'crystal', name:'Pha lê', cost:9, effect:'Đổi màu tinh thể'}
  ];

  // Khung bể: đồ trang trí mua một lần bằng Vàng (giá tạm, chờ Sếp chốt). frame '' = bể không khung.
  var FRAMES = [{id:'coral-gold', name:'Khung Vàng San Hô', cost:30, effect:'Viền vàng, san hô và ngọc trai quanh bể'}];

  function buyFrame(st, id, gold) {
    var f = FRAMES.find(x => x.id === id);
    if (!f || st.frames.includes(id) || !Number.isFinite(gold) || gold < f.cost) return {ok:false};
    st.frames.push(id); st.frame = id;
    return {ok:true, goldAfter:gold-f.cost};
  }

  function setFrame(st, id) {
    if (id && !st.frames.includes(id)) return false;
    st.frame = id || '';
    return true;
  }

  function buyDecor(st, id, gold) {
    var item = DECOR.find(d => d.id === id);
    if (!item || st.decor.includes(id) || !Number.isFinite(gold) || gold < item.cost) return {ok:false};
    st.decor.push(id);
    return {ok:true, goldAfter:gold-item.cost};
  }

  function placeDecor(st, id, value) {
    if (!st.decor.includes(id)) return false;
    var layout = st.tanks[st.activeTank].layout;
    if (!value) { delete layout[id]; return true; }
    if (![value.x, value.y, value.size].every(Number.isFinite)) return false;
    var size = Math.max(12, Math.min(34, value.size));
    layout[id] = {
      size, x:Math.max(size/2, Math.min(100-size/2, value.x)),
      y:Math.max(45, Math.min(100, value.y)), flip:!!value.flip, front:!!value.front,
      mode:[1,2,3].includes(value.mode) ? value.mode : 0
    };
    return true;
  }

  function freshState() {
    return {
      v: 2,
      activeTank: 'freshwater',
      decor: [], frames: [], frame: '',
      tanks: {
        freshwater: { pellets: [], layout: {}, owned: true, slots: MIN_SLOTS },
        tropical:   { pellets: [], layout: {}, owned: false, slots: MIN_SLOTS },
        royal:      { pellets: [], layout: {}, owned: false, slots: MIN_SLOTS }
      },
      food: { algae: 0, worm: 0, meat: 0 },
      xp: 0,
      level: 1,
      nextFishId: 1,
      fish: [],
      book: {},         // { speciesId: { normal, gold, rainbow, claimed } }
      ordersDay: '',
      orders: [],
      ordersAllClaimed: false,
      soldTotal: 0,
      eatenTotal: 0
    };
  }

  // Nâng cấp tự động dữ liệu cũ v1 -> v2 không làm mất cá/cấp người chơi
  function normalizeState(raw) {
    var base = freshState();
    var st = Object.assign(base, raw || {});
    st.v = 2;
    st.decor = DECOR.filter(d => Array.isArray(st.decor) && st.decor.includes(d.id)).map(d => d.id);
    st.frames = FRAMES.filter(f => Array.isArray(st.frames) && st.frames.includes(f.id)).map(f => f.id);
    if (!st.frames.includes(st.frame)) st.frame = '';
    if (!st.tanks || typeof st.tanks !== 'object') st.tanks = base.tanks;
    TANKS.forEach(function (t) {
      if (!st.tanks[t.id]) st.tanks[t.id] = { owned: t.id === 'freshwater', slots: MIN_SLOTS };
      var drops = st.tanks[t.id].pellets;
      st.tanks[t.id].pellets = Array.isArray(drops) ? drops.filter(p =>
        p && foodById(p.food) && Number.isFinite(p.x) && p.x >= 0 && p.x <= 1 && Number.isFinite(p.time)) : [];
      var layout = st.tanks[t.id].layout || {};
      st.tanks[t.id].layout = {};
      st.decor.forEach(id => {
        if (layout[id]) placeDecor({decor:st.decor, tanks:st.tanks, activeTank:t.id}, id, layout[id]);
      });
      if (typeof st.tanks[t.id].slots !== 'number') st.tanks[t.id].slots = MIN_SLOTS;
    });
    if (!st.activeTank || !st.tanks[st.activeTank] || !st.tanks[st.activeTank].owned) st.activeTank = 'freshwater';
    st.food = Object.assign({ algae: 0, worm: 0, meat: 0 }, st.food || {});
    if (!Array.isArray(st.fish)) st.fish = [];
    st.fish.forEach(function (f) { if (!f.tankId) f.tankId = 'freshwater'; });
    if (typeof st.eatenTotal !== 'number') st.eatenTotal = 0;
    return st;
  }

  function fishInTank(st, tankId) {
    return (st.fish || []).filter(function (f) { return (f.tankId || 'freshwater') === tankId; });
  }

  // Hash đơn giản cố định theo ngày để sinh 3 đơn/ngày
  function hashSeed(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return function () {
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
      return h / 4294967296;
    };
  }

  function ensureOrders(st, todayIso) {
    var day = String(todayIso || '2026-12-21');
    if (st.ordersDay === day && Array.isArray(st.orders) && st.orders.length === 3) return st.orders;
    var lv = levelFromXp(st.xp);
    // Chỉ ra đơn cho cá nuôi được ở bể đang có
    var pool = unlockedSpecies(lv).filter(function (sp) {
      return TANKS.some(function (t) { return st.tanks[t.id] && st.tanks[t.id].owned && canPlaceInTank(t.id, sp.id); });
    });
    var rnd = hashSeed('luma-reef-v2-' + day);
    var orders = [];
    for (var i = 0; i < 3; i++) {
      var sp = pool[Math.floor(rnd() * pool.length)];
      var need = i === 2 && rnd() < 0.35 ? 1 : (1 + Math.floor(rnd() * 3));
      var wantGold = i === 2 && need === 1 && rnd() < 0.25;
      var variant = wantGold ? 'gold' : 'normal';
      var baseSell = sp.sell * VARIANTS[variant].mult * need;
      var extra = 1 + Math.floor(rnd() * 3); // 1..3 Vàng (giữ Vàng quý)
      var reward = Math.round(baseSell * 1.15) + extra;
      orders.push({
        id: day + '-' + (i + 1),
        speciesId: sp.id,
        variant: variant,
        need: need,
        done: 0,
        reward: reward,
        claimed: false
      });
    }
    st.ordersDay = day;
    st.orders = orders;
    st.ordersAllClaimed = false;
    return orders;
  }

  function fishStage(f) {
    var sp = byId(f.speciesId);
    if (!sp) return { pct: 0, hungry: false, mature: false, remainSec: 0 };
    var totalMs = sp.growSec * 1000;
    var pct = Math.min(1, Math.max(0, (f.elapsedMs || 0) / totalMs));
    var mature = !!f.mature || pct >= 1;
    var hungry = false;
    if (!mature) {
      if (pct >= 1 / 3 - 1e-6 && (f.feedCount || 0) < 1) hungry = true;
      else if (pct >= 2 / 3 - 1e-6 && (f.feedCount || 0) < 2) hungry = true;
    }
    var remainSec = mature ? 0 : Math.max(0, Math.ceil((totalMs - (f.elapsedMs || 0)) / 1000));
    return { pct: pct, hungry: hungry, mature: mature, remainSec: remainSec };
  }

  function recordBook(st, speciesId, variant) {
    if (!st.book) st.book = {};
    if (!st.book[speciesId]) st.book[speciesId] = { normal: false, gold: false, rainbow: false, claimed: false };
    if (st.book[speciesId][variant] === undefined) st.book[speciesId][variant] = false;
    var isNew = !st.book[speciesId][variant];
    st.book[speciesId][variant] = true;
    return isNew;
  }

  // Tỉ lệ độ hiếm lấy từ một bảng duy nhất (VARIANTS.odds): 1% Cầu vồng · 5% Hoàng kim · 9% Pha lê · 15% Ánh bạc · còn lại Thường.
  // Màn Mở hộp hiển thị đúng các con số này (variantPct), nên tung và hiển thị không bao giờ lệch nhau.
  var ROLL_ORDER = ['rainbow', 'gold', 'crystal', 'silver'];
  function variantPct(id) {
    if (id === 'normal') { var s = 0; ROLL_ORDER.forEach(function (k) { s += VARIANTS[k].odds; }); return Math.round((1 - s) * 100); }
    return Math.round((VARIANTS[id] && VARIANTS[id].odds || 0) * 100);
  }
  function rollVariant(rng) {
    var r = typeof rng === 'function' ? rng() : Math.random(), acc = 0;
    for (var i = 0; i < ROLL_ORDER.length; i++) { acc += VARIANTS[ROLL_ORDER[i]].odds; if (r < acc) return ROLL_ORDER[i]; }
    return 'normal';
  }

  // Vắng mặt quá lâu (tắt máy, đổi ứng dụng), hoặc bể không hiện trên màn: không ai thấy cá đớp mồi,
  // nên cá tự ăn mồi đã thả sẵn đúng lúc nó đói rồi lớn tiếp.
  var AWAY_MS = 15000;
  function takePellet(st, tankId, foodId) {
    var p = st.tanks[tankId].pellets;
    for (var i = 0; i < p.length; i++) if (p[i].food === foodId) { p.splice(i, 1); return true; }
    return false;
  }

  // Cập nhật toàn bộ cá tới thời điểm `now` (ms).
  // Xử lý luôn sinh thái "cá ăn cá": cá săn mồi đang đói sẽ tự ăn 1 con cá mồi nhỏ cùng bể!
  function tick(st, now, rng) {
    var t = typeof now === 'number' ? now : Date.now();
    var newlyMature = [];
    var predations = [];
    var eatenIds = {};
    var autoFed = 0;

    // Cá hiền tính trước cá săn mồi: con nào kịp lớn trong lúc vắng mặt thì không bị ăn
    var isPred = function (f) { var s = f && byId(f.speciesId); return s && s.predator ? 1 : 0; };
    var line = st.fish.slice().sort(function (a, b) { return isPred(a) - isPred(b); });
    for (var i = 0; i < line.length; i++) {
      var f = line[i];
      if (!f || eatenIds[f.id]) continue;
      if (f.mature) { f.lastTickAt = t; continue; }
      var sp = byId(f.speciesId);
      if (!sp) continue;

      var totalMs = sp.growSec * 1000;
      var prevTick = typeof f.lastTickAt === 'number' ? f.lastTickAt : t;
      var dt = Math.max(0, t - prevTick);
      var home = f.tankId || 'freshwater', left = dt;
      var alone = dt > AWAY_MS || home !== st.activeTank;
      for (;;) {
        var capMs = (f.feedCount || 0) < 1 ? totalMs / 3 : (f.feedCount || 0) < 2 ? totalMs * 2 / 3 : totalMs;
        var from = f.elapsedMs || 0;
        f.elapsedMs = Math.max(from, Math.min(capMs, from + left));
        left -= f.elapsedMs - from;
        if (!alone || !fishStage(f).hungry || !takePellet(st, home, sp.food)) break;
        f.feedCount = (f.feedCount || 0) + 1;
        autoFed++;
      }
      f.lastTickAt = t;

      // Cơ chế cá săn mồi ăn cá mồi nhỏ cùng bể khi đói
      var stg = fishStage(f);
      // Ưu tiên thức ăn đã thả trong cùng bể trước khi săn mồi.
      if (sp.predator && stg.hungry && !st.tanks[f.tankId || 'freshwater'].pellets.some(p => p.food === sp.food)) {
        var preyIdx = -1;
        for (var j = 0; j < st.fish.length; j++) {
          var pf = st.fish[j];
          if (!pf || pf.id === f.id || eatenIds[pf.id]) continue;
          if ((pf.tankId || 'freshwater') !== (f.tankId || 'freshwater')) continue;
          var psp = byId(pf.speciesId);
          // Chỉ ăn cá mồi thường còn bé: không bao giờ đụng cá đã lớn hoặc cá hiếm
          if (psp && psp.prey && !fishStage(pf).mature && (pf.variant || 'normal') === 'normal') { preyIdx = j; break; }
        }
        if (preyIdx >= 0) {
          var victim = st.fish[preyIdx];
          var victimSp = byId(victim.speciesId);
          eatenIds[victim.id] = true;
          f.feedCount = (f.feedCount || 0) + 1;
          st.eatenTotal = (st.eatenTotal || 0) + 1;
          predations.push({ predator: sp, prey: victimSp, tankId: f.tankId || 'freshwater' });
        }
      }

      if (f.elapsedMs >= totalMs - 1) {
        f.elapsedMs = totalMs;
        f.mature = true;
        if (!f.rolled) f.variant = rollVariant(rng);   // cá mua trước bản Mở hộp thì tung lúc lớn như cũ
        var isNewBook = recordBook(st, f.speciesId, f.variant);
        newlyMature.push({ fish: f, species: sp, variant: f.variant, isNewBook: isNewBook, revealed: !!f.rolled });
      }
    }

    if (Object.keys(eatenIds).length > 0) {
      st.fish = st.fish.filter(function (f) { return !eatenIds[f.id]; });
    }

    return { newlyMature: newlyMature, predations: predations, autoFed: autoFed };
  }

  function buyTank(st, tankId, gold) {
    var t = tankById(tankId);
    if (!t) return { ok: false, err: 'Không thấy loại bể này.' };
    if (st.tanks[tankId] && st.tanks[tankId].owned) return { ok: false, err: 'Bạn đã sở hữu ' + t.name + '.' };
    if ((gold || 0) < t.cost) return { ok: false, err: 'Chưa đủ Vàng (cần ' + t.cost + ' Vàng).' };
    st.tanks[tankId] = { owned: true, slots: t.minSlots, layout: {}, pellets: [] };
    st.activeTank = tankId;
    return { ok: true, tank: t, cost: t.cost, goldAfter: gold - t.cost };
  }

  function buyFood(st, foodId, gold) {
    var fd = foodById(foodId);
    if (!fd) return { ok: false, err: 'Không thấy loại thức ăn này.' };
    if ((gold || 0) < fd.cost) return { ok: false, err: 'Chưa đủ Vàng (cần ' + fd.cost + ' Vàng).' };
    if (!st.food) st.food = { algae: 0, worm: 0, meat: 0 };
    st.food[foodId] = (st.food[foodId] || 0) + fd.qty;
    return { ok: true, food: fd, qtyAdded: fd.qty, total: st.food[foodId], goldAfter: gold - fd.cost };
  }

  function buyFish(st, speciesId, gold, now, tankId, rng) {
    var sp = byId(speciesId);
    if (!sp) return { ok: false, err: 'Không thấy loài cá này.' };
    var targetTank = tankId || st.activeTank || 'freshwater';
    var tk = tankById(targetTank);
    var tkState = st.tanks && st.tanks[targetTank];
    if (!tk || !tkState || !tkState.owned) return { ok: false, err: 'Bạn chưa mở ' + (tk ? tk.name : 'bể này') + '.' };
    if (!canPlaceInTank(targetTank, speciesId)) {
      var home = tankById(sp.tank);
      return { ok: false, err: sp.name + ' cần nuôi ở ' + (home ? home.name : 'bể khác') + '.' };
    }
    st.level = levelFromXp(st.xp);
    if (sp.lv > st.level) return { ok: false, err: 'Cần cấp ' + sp.lv + ' để mở ' + sp.name + '.' };
    var curCount = fishInTank(st, targetTank).length;
    if (curCount >= tkState.slots) return { ok: false, err: tk.name + ' đã đầy (' + tkState.slots + '/' + tkState.slots + ' ô).' };
    if ((gold || 0) < sp.cost) return { ok: false, err: 'Chưa đủ Vàng (cần ' + sp.cost + ' Vàng).' };

    var t = typeof now === 'number' ? now : Date.now();
    var fish = {
      id: st.nextFishId++,
      speciesId: sp.id,
      tankId: targetTank,
      elapsedMs: 0,
      lastTickAt: t,
      feedCount: 0,
      mature: false,
      variant: rollVariant(rng),   // Mở hộp: biết ngay độ hiếm lúc mua
      rolled: true
    };
    st.fish.push(fish);
    return { ok: true, fish: fish, cost: sp.cost, goldAfter: gold - sp.cost, variant: fish.variant };
  }

  // Cho ăn có tính phí theo đúng loại thức ăn của từng loài cá trong bể
  // Chia mồi trong kho cho mọi con đang đói ở mọi bể: bể đang mở trước. Mồi đã thả sẵn thì trừ ra.
  function chiaMoi(st) {
    var kho = Object.assign({}, st.food), chia = [], thieu = {};
    var be = TANKS.map(function (t) { return t.id; }).sort(function (a, b) { return (b === st.activeTank) - (a === st.activeTank); });
    be.forEach(function (id) {
      if (!st.tanks[id] || !st.tanks[id].owned) return;
      var san = {}; st.tanks[id].pellets.forEach(function (p) { san[p.food] = (san[p.food] || 0) + 1; });
      fishInTank(st, id).forEach(function (f) {
        var food = byId(f.speciesId).food;
        if (!fishStage(f).hungry) return;
        if (san[food] > 0) { san[food]--; return; }
        if (kho[food] >= 1) { kho[food]--; chia.push({ tank: id, food: food }); }
        else thieu[food] = (thieu[food] || 0) + 1;
      });
    });
    return { chia: chia, thieu: thieu };
  }
  function dropFood(st, food, x, time, tankId) {
    var tank = st.tanks[tankId || st.activeTank];
    if (!tank || !tank.owned || !foodById(food) || !(st.food[food] >= 1) ||
        !Number.isFinite(x) || x < 0 || x > 1 || !Number.isFinite(time)) return false;
    tank.pellets.push({ food, x, time });
    st.food[food]--;
    return true;
  }

  function eatPellet(st, id, pellet, now) {
    var tank = st.tanks[st.activeTank];
    var index = tank.pellets.indexOf(pellet);
    var f = fishInTank(st, st.activeTank).find(f => f.id === id);
    if (index < 0 || !f || !fishStage(f).hungry || byId(f.speciesId).food !== pellet.food) return false;
    tank.pellets.splice(index, 1);
    f.feedCount = (f.feedCount || 0) + 1;
    f.lastTickAt = now;
    return true;
  }

  function feedTank(st, tankId, now, rng, target) {
    var targetTank = tankId || st.activeTank || 'freshwater';
    tick(st, now, rng);
    var t = typeof now === 'number' ? now : Date.now();
    var fed = 0;
    var missingMap = {};
    var used = {};
    var list = fishInTank(st, targetTank);

    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      var info = fishStage(f);
      if (!info.hungry) continue;
      var sp = byId(f.speciesId);
      if (!sp) continue;
      var foodId = sp.food;
      if (target && (target.id !== f.id || target.food !== foodId)) continue;
      if ((st.food[foodId] || 0) > 0) {
        st.food[foodId]--;
        used[foodId] = (used[foodId] || 0) + 1;
        f.feedCount = (f.feedCount || 0) + 1;
        f.lastTickAt = t;
        fed++;
      } else {
        missingMap[foodId] = true;
      }
    }
    return { ok: true, fed: fed, used: used, missingFood: Object.keys(missingMap) };
  }

  function sellPrice(f) {
    var sp = byId(f.speciesId);
    if (!sp) return 0;
    var v = VARIANTS[f.variant || 'normal'] || VARIANTS.normal;
    return Math.floor(sp.sell * v.mult);   // ví chỉ giữ số nguyên
  }

  // Cá để giao một đơn: con rẻ nhất hợp lệ. `better` = con này quý hơn thứ đơn cần, phải hỏi trước khi giao.
  function orderPick(st, ord) {
    var best = null;
    st.fish.forEach(function (f) {
      if (!f.mature || f.speciesId !== ord.speciesId || (ord.variant === 'gold' && !isMutant(f.variant))) return;
      if (!best || sellPrice(f) < sellPrice(best)) best = f;
    });
    return best && { fish: best, better: (best.variant || 'normal') !== ord.variant };
  }

  function sellFish(st, fishId, now, rng) {
    tick(st, now, rng);
    var idx = -1;
    for (var i = 0; i < st.fish.length; i++) if (st.fish[i].id === fishId) { idx = i; break; }
    if (idx < 0) return { ok: false, err: 'Không thấy con cá này trong bể.' };
    var f = st.fish[idx];
    if (!f.mature) return { ok: false, err: 'Cá chưa trưởng thành.' };

    var sp = byId(f.speciesId);
    var earned = sellPrice(f);
    var xpGain = Math.max(1, sp.sell - sp.cost);
    var oldLv = levelFromXp(st.xp);
    st.fish.splice(idx, 1);
    st.xp = (st.xp || 0) + xpGain;
    st.level = levelFromXp(st.xp);
    st.soldTotal = (st.soldTotal || 0) + 1;

    return {
      ok: true,
      earned: earned,
      cost: sp.cost,
      xpGain: xpGain,
      leveledUp: st.level > oldLv,
      level: st.level,
      variant: f.variant,
      species: sp
    };
  }

  function deliverToOrder(st, orderId, fishId, now, rng) {
    tick(st, now, rng);
    var ord = null;
    for (var i = 0; i < (st.orders || []).length; i++) if (st.orders[i].id === orderId) { ord = st.orders[i]; break; }
    if (!ord) return { ok: false, err: 'Không thấy đơn hàng này.' };
    if (ord.claimed) return { ok: false, err: 'Đơn hàng đã xong.' };

    var idx = -1;
    for (var j = 0; j < st.fish.length; j++) if (st.fish[j].id === fishId) { idx = j; break; }
    if (idx < 0) return { ok: false, err: 'Không thấy con cá này trong bể.' };
    var f = st.fish[idx];
    if (!f.mature) return { ok: false, err: 'Cá chưa trưởng thành.' };
    if (f.speciesId !== ord.speciesId) return { ok: false, err: 'Sai loài cá cho đơn hàng.' };
    if (ord.variant === 'gold' && !isMutant(f.variant)) return { ok: false, err: 'Đơn này cần cá biến dị.' };

    var sp = byId(f.speciesId);
    var xpGain = Math.max(1, sp.sell - sp.cost);
    var oldLv = levelFromXp(st.xp);
    st.fish.splice(idx, 1);
    st.xp = (st.xp || 0) + xpGain;
    st.level = levelFromXp(st.xp);
    st.soldTotal = (st.soldTotal || 0) + 1;
    ord.done++;

    var goldReward = 0;
    var orderCompleted = false;
    var allCompleted = false;
    if (ord.done >= ord.need) {
      ord.claimed = true;
      orderCompleted = true;
      st.ordersDone = (st.ordersDone || 0) + 1;
      goldReward += ord.reward;
      if (!st.ordersAllClaimed && st.orders.every(function (o) { return o.claimed; })) {
        st.ordersAllClaimed = true;
        allCompleted = true;
        goldReward += ORDER_ALL_BONUS;
      }
    }
    return {
      ok: true,
      goldReward: goldReward,
      cost: orderCompleted ? sp.cost * ord.need : 0,
      xpGain: xpGain,
      leveledUp: st.level > oldLv,
      level: st.level,
      orderCompleted: orderCompleted,
      allCompleted: allCompleted
    };
  }

  function nextSlotCost(slots) {
    var idx = (slots || MIN_SLOTS) - MIN_SLOTS;
    if (idx < 0 || idx >= SLOT_COSTS.length) return null;
    return SLOT_COSTS[idx];
  }

  function expandTankSlot(st, tankId, gold) {
    var targetTank = tankId || st.activeTank || 'freshwater';
    var tkState = st.tanks && st.tanks[targetTank];
    var tk = tankById(targetTank);
    if (!tk || !tkState || !tkState.owned) return { ok: false, err: 'Bạn chưa mở bể này.' };
    var cost = nextSlotCost(tkState.slots);
    if (cost === null) return { ok: false, err: tk.name + ' đã đạt tối đa ' + MAX_SLOTS + ' ô.' };
    if ((gold || 0) < cost) return { ok: false, err: 'Chưa đủ Vàng (cần ' + cost + ' Vàng).' };
    tkState.slots++;
    return { ok: true, slots: tkState.slots, cost: cost, goldAfter: gold - cost };
  }

  function claimBookReward(st, speciesId) {
    var sp = byId(speciesId);
    if (!sp) return { ok: false, err: 'Không thấy loài cá.' };
    var entry = st.book && st.book[speciesId];
    if (!entry || !entry.normal || !entry.gold || !entry.rainbow) {
      return { ok: false, err: 'Cần sưu tầm đủ 3 màu (Thường, Hoàng kim, Cầu vồng).' };
    }
    if (entry.claimed) return { ok: false, err: 'Đã nhận thưởng loài này.' };
    entry.claimed = true;
    return { ok: true, reward: sp.bookBonus };
  }

  return {
    MIN_SLOTS: MIN_SLOTS,
    MAX_SLOTS: MAX_SLOTS,
    SLOT_COSTS: SLOT_COSTS,
    LEVEL_XP: LEVEL_XP,
    TANKS: TANKS,
    FOODS: FOODS,
    SPECIES: SPECIES,
    VARIANTS: VARIANTS,
    isMutant: isMutant,
    rollVariant: rollVariant,
    variantPct: variantPct,
    ORDER_ALL_BONUS: ORDER_ALL_BONUS,
    byId: byId,
    tankById: tankById,
    foodById: foodById,
    levelFromXp: levelFromXp,
    xpForNextLevel: xpForNextLevel,
    unlockedSpecies: unlockedSpecies,
    canPlaceInTank: canPlaceInTank,
    DECOR, buyDecor, placeDecor, FRAMES, buyFrame, setFrame,
    freshState: freshState,
    normalizeState: normalizeState,
    reefPay: reefPay, reefQuote: reefQuote, orderPick: orderPick, REEF_DAILY_CAP: REEF_DAILY_CAP,
    fishInTank: fishInTank,
    ensureOrders: ensureOrders,
    fishStage: fishStage,
    tick: tick,
    buyTank: buyTank,
    buyFood: buyFood,
    buyFish: buyFish,
    dropFood, eatPellet, chiaMoi,
    feedTank: feedTank,
    sellPrice: sellPrice,
    sellFish: sellFish,
    deliverToOrder: deliverToOrder,
    nextSlotCost: nextSlotCost,
    expandTankSlot: expandTankSlot,
    claimBookReward: claimBookReward
  };
});
