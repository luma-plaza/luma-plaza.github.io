/* LUMA SWIM — lõi luật bơi vô tận dưới nước (thuần logic, không chạm DOM, chạy được trong Node).
 * Thiết kế: docs/LUMA-SWIM.md. Đơn vị mét; 3 làn; cá đứng yên ở z=0, thế giới trôi về phía cá (dist tăng dần).
 * Vàng: đạt mốc quãng đường (mét + thưởng ngọc trai) trong MỘT ván thì nhận Vàng ngay, có trần theo ngày (DAILY_GOLD_CAP). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SWIM_CORE = factory();
})(this, function () {
  'use strict';
  const LANES = 3, LANE_W = 1.7, LANE_TIME = .12;           // làn -1,0,1; đổi làn mất 0,12 giây
  const HEARTS = 3, INVUL = 1.5;
  const JUMP_T = .60, JUMP_H = 1.7, DIVE_T = .52;            // nhảy / lặn kéo dài bao lâu
  const V0 = 14, V_MAX = 26, V_RAMP = 140;                   // tốc độ: 14 + dist/140, trần 26 m/giây
  const SPAWN_AHEAD = 70, BEHIND = 6;
  /* Khúc cua kiểu Temple Run: cua 90° tại mốc chia hết cho 12 m (đúng biên một đoạn đường lát); vuốt đúng hướng trước khi tới góc, trễ là đâm tường mất 1 tim */
  const TURN_TILE = 12, TURN_FIRST = 156, TURN_ZONE = 14, TURN_GRACE = 2;
  /* kỹ năng theo loài cá trong Hồ Cá (chỉ nhỏ, không đổi số tim; lane = giây đổi làn, invul = giây bất tử sau va, jh = độ cao nhảy, pearl = nhân điểm ngọc) */
  const PERKS = {
    none:     {name: 'Cá mặc định',   text: 'Không có kỹ năng'},
    guppy:    {name: 'Cá Bảy Màu',    text: 'Đổi làn nhanh hơn',            lane: .11},
    goldfish: {name: 'Cá Vàng',       text: 'Ngọc trai đáng giá gấp rưỡi',  pearl: 1.5},
    neon:     {name: 'Cá Neon',       text: 'Bất tử lâu hơn sau va chạm',   invul: 2.3},
    betta:    {name: 'Cá Betta',      text: 'Bất tử lâu hơn, đổi làn nhanh', invul: 1.9, lane: .105},
    angel:    {name: 'Cá Thiên Thần', text: 'Nhảy cao hơn',                 jh: 2.1},
    koi:      {name: 'Cá Koi',        text: 'Nhảy cao, ngọc trai gấp rưỡi', jh: 2.0, pearl: 1.5},
    discus:   {name: 'Cá Đĩa',        text: 'Đổi làn nhanh, bất tử lâu',    lane: .10, invul: 1.9},
    arowana:  {name: 'Cá Rồng',       text: 'Ngọc trai gấp đôi',            pearl: 2}
  };
  /* Màu biến dị của cá làm kỹ năng mạnh hơn (Mở hộp ở Hồ Cá): hệ số nhân phần chênh so với mặc định */
  const VARIANT_POWER = {normal: 1, silver: 1.15, crystal: 1.3, gold: 1.6, rainbow: 2.2};
  function perkOf(id, power) {
    const p = Object.assign({}, PERKS[id] || PERKS.none), k = power || 1;
    if (k !== 1) {
      if (p.lane) p.lane = Math.max(.06, LANE_TIME - (LANE_TIME - p.lane) * k);
      if (p.invul) p.invul = INVUL + (p.invul - INVUL) * k;
      if (p.jh) p.jh = JUMP_H + (p.jh - JUMP_H) * k;
      if (p.pearl) p.pearl = 1 + (p.pearl - 1) * k;
    }
    return p;
  }
  const _n = (x, d) => String(+x.toFixed(d == null ? 2 : d)).replace('.', ',');
  /* Số liệu kỹ năng: mỗi dòng "nhãn: giá trị của cá này" kèm giá trị của cá thường cùng loài để so sánh */
  function perkStats(id, power) {
    const p = perkOf(id, power), b = perkOf(id, 1), o = [];
    if (p.lane) o.push({label: 'Đổi làn', val: _n(p.lane, 3) + ' giây', base: _n(b.lane, 3) + ' giây'});
    if (p.invul) o.push({label: 'Bất tử sau va chạm', val: _n(p.invul, 1) + ' giây', base: _n(b.invul, 1) + ' giây'});
    if (p.jh) o.push({label: 'Nhảy cao', val: _n(p.jh, 1) + ' m', base: _n(b.jh, 1) + ' m'});
    if (p.pearl) o.push({label: 'Ngọc trai', val: '×' + _n(p.pearl), base: '×' + _n(b.pearl)});
    return o;
  }
  const perkLines = (id, power) => perkStats(id, power).map(x => x.label + ' ' + x.val + (power && power > 1 ? ' (cá thường ' + x.base + ')' : ''));
  const PEARL_BONUS = 5;                                     // mỗi ngọc trai cộng 5 điểm quãng đường
  const REWARD_TIERS = [{score: 500, gold: 1}, {score: 1200, gold: 2}, {score: 2500, gold: 3}, {score: 4500, gold: 4}];
  const PEARL_TIERS = [{pearls: 15, gold: 1}, {pearls: 35, gold: 2}, {pearls: 60, gold: 3}, {pearls: 100, gold: 4}];
  const DAILY_GOLD_CAP = 35;
  // Loại chướng ngại: low = nhảy qua được, high = lặn qua được, block = phải đổi làn.
  const TYPES = {coral: 'low', net: 'high', rock: 'block', jelly: 'block', shark: 'block'};
  const SHARK_T = .6, ROLL_V = 7, WARN_T = 1.15;       // cá mập lao ngang trong 0,6 giây; đá lăn thêm 7 m/s; báo trước ≥ 1,15 giây
  const CHAM_T = .5, CHAM_K = .62;                     // va xong bơi chậm lại (còn 38% tốc độ) rồi hồi dần trong 0,5 giây
  const ROI_V = 15, NOI_V = 9;                         // nối lệnh: đang nhảy mà lặn thì rơi 15 m/giây; đang lặn mà nhảy thì nổi hết trong ~0,11 giây
  const NHIP_FROM = 1900, NHIP_L = 420;                // từ 1.900 m: cứ 420 m một nhịp căng → thở → dồn dập
  const obsX = o => o.mx !== undefined ? o.mx : o.lane * LANE_W;

  const speedAt = dist => Math.min(V_MAX, V0 + dist / V_RAMP);
  const rowGap = dist => Math.max(12.2, 20 - dist / 240);   // luôn đủ chỗ đổi 2 làn (2 × 0,12 giây × 26 m/s ≈ 6,24 m)
  /* Hệ thống cầu nước Tầng 2: dốc riêng Ở 1 TRONG 3 LÀN dẫn lên cầu kính xanh ngọc phía trên, Tầng 1 vẫn chạy bình thường bên dưới */
  const ELEV_H = 3.8, RAMP_L = 18, DECK_L = 56, DROP_L = 14;
  function deckY(d, s) {
    if (!d || s < d.s0 || s > d.sDropEnd) return 0;
    if (s < d.sRampEnd) { const t = (s - d.s0) / RAMP_L; return ELEV_H * t * t * (3 - 2 * t); }
    if (s <= d.sEnd) return ELEV_H;
    const t = 1 - (s - d.sEnd) / DROP_L; return ELEV_H * t * t * (3 - 2 * t);
  }
  function deckPitch(d, s) {
    if (!d || s < d.s0 || s > d.sDropEnd) return 0;
    return Math.atan2(deckY(d, s + .5) - deckY(d, s - .5), 1);
  }
  function deckAt(g, s) {
    if (!g || !g.decks) return null;
    for (const d of g.decks) if (s >= d.s0 && s <= d.sDropEnd) return d;
    return null;
  }
  const elevAt = (s, tier, g) => tier ? deckY(deckAt(g, s), s) : 0;
  const slopeAt = (s, tier, g) => tier ? deckPitch(deckAt(g, s), s) : 0;
  function zoneAt(s, g) {
    if (g && g.chosenZone && s < g.zoneUntil) return g.chosenZone;
    if (s < 120) return 'reef';
    const idx = Math.floor((s - 120) / 120) % 3;
    return idx === 0 ? 'cave' : idx === 1 ? 'current' : 'reef';
  }
  const speedMult = (s, g) => zoneAt(s, g) === 'current' ? 1.18 : 1;

  /* Ngọc trai theo vùng: hang nhiều hơn hẳn (đúng lời hứa ở ngã rẽ), nơi khác ít đi, tổng cả ván gần như cũ. trail = vệt n viên dẫn qua làn trống, side = viên lẻ làn bên.
     Chỉ đổi NGƯỠNG so với số ngẫu nhiên, không đổi số lần gọi rng: đường và chướng ngại giữ nguyên. */
  const PEARL_FLAT = {trail: .7, side: .5, n: 3}, PEARL_ZONE = {cave: {trail: .97, side: .7, n: 4}, reef: {trail: .42, side: .2, n: 3}, current: {trail: .42, side: .2, n: 3}};
  const DAILY_ZONE_FROM = '2026-12-24';                      // thử thách ngày dùng luật ngọc và nhịp đường mới từ ngày này, để không đổi đường giữa ngày
  const pearlRate = (g, z) => g.flatPearl ? PEARL_FLAT : PEARL_ZONE[zoneAt(z, g)];
  const nhipAt = (s, g) => { if (s < NHIP_FROM || (g && g.nhipCu)) return ''; const k = (s - NHIP_FROM) % NHIP_L; return k < 210 ? 'cang' : k < 260 ? 'tho' : 'don'; };

  function newGame(rng, perkId, power, rngS, opt) {
    rng = rng || Math.random;
    const g = {
      rng, rngS: rngS || rng, t: 0, dist: 0, bonus: 0, pearls: 0, hearts: HEARTS, invul: 0, over: false,
      lane: 0, x: 0, fromX: 0, moveT: 1,                     // x: vị trí ngang hiện tại (mét), moveT 0..1 trong lúc đổi làn
      jumpT: 0, diveT: 0, claimed: 0, pearlClaimed: 0, perk: perkOf(perkId, power),
      obs: [], nextZ: 22, events: [], rowId: 0,
      turns: [], segs: [{s0: 0, x: 0, z: 0, h: 0}], nextTurnS: TURN_FIRST, noTurns: false,
      tier: 0, elev: 0, pitch: 0, decks: [], nextDeckS: 96, boostT: 0,
      chosenZone: null, zoneUntil: 0, flatPearl: !!(opt && opt.flatPearl), nhipCu: !!(opt && opt.nhipCu), roi: 0, lan: 0, vx: 0, v0: 0, chamT: 0
    };
    gen(g);
    return g;
  }
  const score = g => Math.floor(g.dist) + g.bonus;
  /* Thử thách ngày: cùng hạt giống cho mọi người (hai bộ ngẫu nhiên riêng: hàng chướng ngại và cấu trúc cua/cầu, để không lệch theo nhịp khung hình) */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const daySeed = day => { let h = 2166136261; for (const ch of String(day)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function dailyGame(day) { const s = daySeed(day), g = newGame(mulberry(s), 'none', 1, mulberry(s ^ 0x9E3779B9), {flatPearl: String(day) < DAILY_ZONE_FROM, nhipCu: String(day) < DAILY_ZONE_FROM}); g.daily = true; return g; }
  const dailyAvailable = (save, day) => !save.daily || save.daily.day !== day || !save.daily.started;
  function dailyStart(save, day) { if (!dailyAvailable(save, day)) return false; save.daily = {day, started: true, score: 0, done: false}; return true; }
  const laneX = l => l * LANE_W;
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];

  /* Sinh các hàng chướng ngại phía trước. Mỗi hàng luôn chừa ÍT NHẤT MỘT làn hoàn toàn trống. */
  const inZone = (g, z) => g.turns.some(t => z > t.s - TURN_ZONE && z < t.s + 26);
  function genTurns(g) {
    if (g.noTurns) return;
    while (g.nextTurnS < g.dist + SPAWN_AHEAD + 60) {
      const r = g.rngS, n = g.turns.length; let dir = r() < .5 ? -1 : 1;
      if (n >= 2 && g.turns[n - 1].dir === dir && g.turns[n - 2].dir === dir) dir = -dir;      // tối đa 2 lần liền một hướng
      let s = g.nextTurnS;
      for (let k = 0; k < 6; k++) {
        const hitDeck = g.decks && g.decks.find(d => s >= d.s0 - 16 && s <= d.sDropEnd + 16);
        if (!hitDeck) break;
        s = Math.ceil((hitDeck.sDropEnd + 20) / TURN_TILE) * TURN_TILE;
      }
      const sg = segAt(g, s), c = pathPos(g, s, 0);
      const isFork = n % 2 === 1;
      g.turns.push(isFork ? {s, dir, done: false, ok: false, fork: true, leftZone: 'cave', rightZone: 'current'} : {s, dir, done: false, ok: false});
      g.segs.push({s0: s, x: c.x, z: c.z, h: sg.h + dir * Math.PI / 2});
      g.nextTurnS = s + TURN_TILE * (g.pTurn ? 5 + Math.floor(r() * 3) : 10 + Math.floor(r() * 7));                      // cách nhau 120–192 m
    }
  }
  /* đoạn thẳng chứa quãng s, và toạ độ thế giới (x,z) của điểm (s, ngang x): chiều tiến f=(sin h,-cos h), phải r=(cos h,sin h) */
  function segAt(g, s) { let i = g.segs.length - 1; while (i > 0 && g.segs[i].s0 > s) i--; return g.segs[i]; }
  function pathPos(g, s, x) {
    const q = segAt(g, s), d = s - q.s0;
    return {x: q.x + Math.sin(q.h) * d + Math.cos(q.h) * (x || 0), z: q.z - Math.cos(q.h) * d + Math.sin(q.h) * (x || 0), h: q.h};
  }
  const turnWindow = g => Math.max(14, speedAt(g.dist) * .8);
  function turnAhead(g, range) {
    const t = g.turns.find(t => !t.done && t.s + TURN_GRACE >= g.dist);
    return t && t.s - g.dist <= (range || 45) ? t : null;
  }
  function turnTry(g, dir) {
    if (g.over) return false;
    const t = g.turns.find(t => !t.done);
    if (!t || (!t.fork && t.dir !== dir) || (t.fork && dir !== -1 && dir !== 1) || g.dist < t.s - turnWindow(g) || g.dist > t.s + TURN_GRACE) return false;
    if (t.fork && t.dir !== dir) {
      t.dir = dir;
      const si = g.segs.findIndex(sg => sg.s0 === t.s);
      if (si > 0) {
        const prev = g.segs[si - 1];
        g.segs[si].h = prev.h + dir * Math.PI / 2;
        for (let k = si + 1; k < g.segs.length; k++) {
          const p = g.segs[k - 1], dLen = g.segs[k].s0 - p.s0;
          g.segs[k].x = p.x + Math.sin(p.h) * dLen;
          g.segs[k].z = p.z - Math.cos(p.h) * dLen;
          const tk = g.turns.find(tr => tr.s === g.segs[k].s0);
          g.segs[k].h = p.h + (tk ? tk.dir : 1) * Math.PI / 2;
        }
      }
    }
    if (t.fork) {
      g.chosenZone = dir < 0 ? t.leftZone : t.rightZone; g.zoneUntil = t.s + 140;
      if (g.chosenZone === 'cave' && !g.flatPearl) for (const w of g.rows || [])      // hàng sau ngã rẽ đã sinh trước khi chọn: bù vệt ngọc cho hang
        if (w.z > t.s && !g.obs.some(o => o.type === 'pearl' && o.row === -w.row)) trailPearls(g, w.z, w.free, w.row, PEARL_ZONE.cave.n);
    }
    t.done = t.ok = true; g.bonus += 10; g.events.push({e: 'turn', dir, fork: !!t.fork, zone: t.fork ? g.chosenZone : null}); return true;
  }
  function genDecks(g) {
    if (g.noDecks) return;
    while (g.nextDeckS < g.dist + SPAWN_AHEAD + 60) {
      let s0 = g.nextDeckS;
      const total = RAMP_L + DECK_L + DROP_L;
      for (let k = 0; k < 4; k++) {
        const ht = g.turns.find(t => t.s >= s0 - 16 && t.s <= s0 + total + 16);
        if (!ht) break;
        s0 = ht.s + TURN_ZONE + 12;
      }
      const rampLane = pick(g.rngS, [-1, 0, 1]);
      const d = {s0, sRampEnd: s0 + RAMP_L, sEnd: s0 + RAMP_L + DECK_L, sDropEnd: s0 + total, rampLane};
      g.decks.push(d);
      g.nextDeckS = d.sDropEnd + (g.pDeck ? 24 : 84) + Math.floor(g.rngS() * (g.pDeck ? 12 : 48));
      // chuỗi ngọc trai dẫn hướng trên dốc riêng & dọc cầu Tầng 2
      for (let s = d.s0 + 3; s < d.sRampEnd - 1; s += 3.5) g.obs.push({z: s, lane: rampLane, type: 'pearl', tier: 1, row: -99, hit: false});
      const deckLane = pick(g.rngS, [-1, 0, 1]);
      for (let s = d.sRampEnd + 6; s < d.sEnd - 4; s += 4.2) g.obs.push({z: s, lane: deckLane, type: 'pearl', tier: 1, row: -99, hit: false});
      // 1–2 chướng ngại nhẹ trên Tầng 2 (luôn chừa >= 2 làn trống) + rương ngọc trai kho báu
      const blockLane = pick(g.rngS, [-1, 0, 1].filter(l => l !== deckLane));
      g.obs.push({z: d.sRampEnd + DECK_L * .38, lane: blockLane, type: 'coral', tier: 1, row: ++g.rowId, hit: false});
      g.obs.push({z: d.sRampEnd + DECK_L * .52, lane: deckLane, type: 'chest', tier: 1, row: -98, hit: false});
      if (g.rngS() < .7) {
        const bl2 = pick(g.rngS, [-1, 0, 1].filter(l => l !== deckLane));
        g.obs.push({z: d.sRampEnd + DECK_L * .72, lane: bl2, type: 'net', tier: 1, row: ++g.rowId, hit: false});
      }
    }
  }
  const trailPearls = (g, z, lane, row, n) => { const d = n > 3 ? 1.7 : 2.2; for (let k = 1; k <= n; k++) if (!inZone(g, z - d * k - 1)) g.obs.push({z: z - d * k - 1, lane, type: 'pearl', row: -row, hit: false}); };
  const ITEM_P = .13;
  /* Thư viện mẫu hàng chướng ngại: mỗi mẫu là một dãy "làn trống" đi liền kề nhau để luôn có đường; sau mỗi mẫu có một hàng thở (thưa). */
  function nextRow(g) {
    const r = g.rng, dist = g.dist, d = nhipAt(g.nextZ, g) ? .92 : Math.min(.7, .15 + dist / 2200);
    if (!g.pat || !g.pat.length) {
      const q = r(), f0 = g.lastFree == null ? Math.floor(r() * 3) - 1 : g.lastFree, pat = [];
      const step = (f, dir) => { let n = f + dir; if (n > 1 || n < -1) { dir = -dir; n = f + dir; } return [n, dir]; };
      const w = dist < 200 ? 0 : dist < 500 ? 1 : 2;           // bậc độ khó theo quãng đường
      const nhip = nhipAt(g.nextZ, g), don = nhip === 'don' ? (Math.floor((g.nextZ - NHIP_FROM) / NHIP_L) % 2 ? 'sua' : 'map') : '';
      let kind = nhip === 'tho' ? 'nghi' : don || (dist < 200 ? (q < .5 ? 'hold' : 'stairs') : q < (nhip ? .1 : .3) ? 'hold' : q < .62 ? 'stairs' : (q < .82 && w >= 1) ? 'rhythm' : (w >= 2 ? 'zig' : 'stairs'));
      if (kind === 'nghi') { for (let i = 0; i < 2; i++) pat.push({free: f0, heavy: false, nghi: true}); }                    // đoạn thở: hàng thưa, vệt ngọc dài
      else if (kind === 'map') { let f = f0, dir = r() < .5 ? -1 : 1; for (let i = 0; i < 4; i++) { pat.push({free: f, heavy: false, dyn: 'shark', kem: i > 0}); [f, dir] = step(f, dir); } }      // cá mập đuổi: lao liên tiếp vào đúng làn đang trống
      else if (kind === 'sua') { let f = f0, dir = r() < .5 ? -1 : 1; for (let i = 0; i < 6; i++) { pat.push({free: f, heavy: true, loai: 'jelly'}); if (i % 2) [f, dir] = step(f, dir); } }      // hành lang sứa: khe uốn dần từng làn
      else if (kind === 'hold') { for (let i = 0; i < 3; i++) pat.push({free: f0, heavy: r() < d}); }
      else if (kind === 'stairs') { let f = f0, dir = r() < .5 ? -1 : 1; for (let i = 0; i < 4; i++) { pat.push({free: f, heavy: r() < d}); [f, dir] = step(f, dir); } }
      else if (kind === 'zig') { let f = f0; for (let i = 0; i < 4; i++) { pat.push({free: f, heavy: true}); f = f === 0 ? (r() < .5 ? -1 : 1) : -f; } }
      else { const first = r() < .5 ? 'coral' : 'net'; pat.push({free: f0, heavy: false, wide: true}); for (let i = 0; i < 3; i++) pat.push({free: f0, all: i % 2 ? (first === 'coral' ? 'net' : 'coral') : first}); }
      if (dist > 450 && kind !== 'rhythm' && !(nhip === 'tho' || don) && r() < .45) { const i = Math.floor(r() * pat.length); if (!g.nhipCu && r() < .4) pat[i].heavy = false; if (!pat[i].heavy) pat[i].dyn = r() < .55 ? 'shark' : 'roll'; }
      pat.push({free: pat[pat.length - 1].free, heavy: false});    // hàng thở
      g.pat = pat;
    }
    const sp = g.pat.shift(); g.lastFree = sp.free; return sp;
  }
  function gen(g) {
    genTurns(g);
    genDecks(g);
    while (g.nextZ < g.dist + SPAWN_AHEAD) {
      const zt = g.turns.find(t => g.nextZ > t.s - TURN_ZONE && g.nextZ < t.s + 26);
      if (zt) { g.nextZ = zt.s + 26; continue; }
      const z = g.nextZ, r = g.rng;
      const sp = nextRow(g);
      const free = sp.free;
      const blocked = [-1, 0, 1].filter(l => l !== free);
      const row = ++g.rowId;
      const use = sp.all ? [-1, 0, 1] : sp.heavy ? blocked : [pick(r, blocked)];
      const easy = g.dist < 150;                              // đoạn đầu chỉ có san hô và lưới
      const kinds = sp.all ? [sp.all] : sp.loai ? [sp.loai] : easy ? ['coral', 'net'] : ['coral', 'net', 'coral', 'net', 'rock', 'jelly'];
      for (const l of use) g.obs.push({z, lane: l, type: pick(r, kinds), row, hit: false});
      if (sp.dyn && use.length === 1 && !sp.all) {          // biến chướng ngại duy nhất của hàng thưa thành cá mập lao ngang / đá lăn
        const o = g.obs[g.obs.length - 1];
        if (sp.dyn === 'shark') { o.type = 'shark'; o.dyn = 'shark'; o.to = free; if (sp.kem) g.obs.push({z, lane: -o.lane - free, type: pick(r, ['coral', 'net', 'rock']), row, hit: false}); } else { o.type = 'rock'; o.dyn = 'roll'; }
      }
      (g.rows = g.rows || []).push({z, free, row, all: !!sp.all}); if (g.rows.length > 600) g.rows.shift();
      const pr = sp.nghi && !g.flatPearl ? {trail: 1, side: .6, n: 6} : pearlRate(g, z);
      for (const l of [-1, 0, 1]) if (!use.includes(l) && l !== free && r() < pr.side && !inZone(g, z)) g.obs.push({z, lane: l, type: 'pearl', row, hit: false});
      if (r() < pr.trail) trailPearls(g, z, free, row, pr.n);   // vệt ngọc dẫn qua làn trống
      if (g.dist > 40 && r() < .14 && !inZone(g, z)) g.obs.push({z, lane: free, type: 'ring', row: -row, hit: false});   // vòng tăng tốc hoàng kim ở làn trống
      if (g.dist > 100 && !inZone(g, z + 5.5) && r() < ITEM_P) {   // vật phẩm hỗ trợ trong ván (nhặt được, không mua)
        const q = r(), kind = q < .45 ? 'shield' : q < .9 ? 'magnet' : 'star';
        if (!(kind === 'shield' && g.shield)) g.obs.push({z: z + 5.5, lane: free, type: kind, row: -row, hit: false});
      }
      g.nextZ += Math.max(rowGap(g.dist) + r() * (nhipAt(z, g) ? 2 : 5), (sp.all || sp.wide) ? speedAt(z + 30) * 1.05 : 0) + (sp.dyn ? speedAt(z + 30) * .5 : 0);
    }
  }

  function laneMove(g, dir) {
    const to = Math.max(-1, Math.min(1, g.lane + dir));
    if (to === g.lane) return false;
    // đang lướt thì giữ đà (v0), không khựng lại rồi mới đi
    g.v0 = g.moveT < 1 ? g.vx : 0; g.fromX = g.x; g.lane = to; g.moveT = 0; g.laneT = g.t; g.events.push({e: 'lane'});
    return true;
  }
  /* Nối lệnh: đang nhảy vuốt xuống thì lao xuống lặn ngay, đang lặn vuốt lên thì bật lên ngay (roi, lan = phần cao/sâu còn lại, tan nhanh cho liền mạch).
     Đệm lệnh: vuốt lại đúng động tác đang làm thì nhớ BUF_T giây rồi làm khi xong (không "nuốt" lệnh). */
  const BUF_T = .14, MAGNET_T = 6;
  function jump(g) { if (g.over) return false; if (g.jumpT > 0) { g.buf = {k: 'jump', t: g.t}; return false; } if (g.diveT > 0) { g.lan = deep(g); g.diveT = 0; } g.buf = null; g.jumpT = JUMP_T; g.events.push({e: 'jump'}); return true; }
  function dive(g) { if (g.over) return false; if (g.diveT > 0) { g.buf = {k: 'dive', t: g.t}; return false; } if (g.jumpT > 0) { g.roi = air(g); g.jumpT = 0; } g.buf = null; g.diveT = DIVE_T; g.events.push({e: 'dive'}); return true; }
  const air = g => Math.max(g.roi || 0, g.jumpT > 0 ? Math.sin((1 - g.jumpT / JUMP_T) * Math.PI) * ((g.perk && g.perk.jh) || JUMP_H) : 0);     // độ cao (m)
  const deep = g => Math.max(g.lan || 0, g.diveT > 0 ? Math.sin((1 - g.diveT / DIVE_T) * Math.PI) : 0);               // độ sâu 0..1

  /* Có né được chướng ngại này không, ở thời điểm hiện tại? */
  function dodges(g, type) {
    const k = TYPES[type];
    if (k === 'low') return air(g) > .75;       // đang ở trên cao
    if (k === 'high') return deep(g) > .55;     // đang lặn sâu
    return false;
  }

  function step(g, dt) {
    if (g.over) return g;
    g.t += dt; g.invul = Math.max(0, g.invul - dt);
    if (g.boostT > 0) g.boostT = Math.max(0, g.boostT - dt);
    if (g.magnetT > 0) g.magnetT = Math.max(0, g.magnetT - dt);
    const boostMult = (g.boostT > 0 ? 1.28 : 1) * (1 - CHAM_K * (g.chamT || 0) / CHAM_T);
    if (g.chamT > 0) g.chamT = Math.max(0, g.chamT - dt);
    if (g.roi > 0) g.roi = Math.max(0, g.roi - ROI_V * dt); if (g.lan > 0) g.lan = Math.max(0, g.lan - NOI_V * dt);
    g.dist += speedAt(g.dist) * speedMult(g.dist, g) * boostMult * (g.speedK || 1) * dt;
    { const x0 = g.x;
      if (g.moveT < 1) { const T = (g.perk && g.perk.lane) || LANE_TIME; g.moveT = Math.min(1, g.moveT + dt / T); const m = g.moveT, k = m * m * (3 - 2 * m); g.x = g.fromX + (laneX(g.lane) - g.fromX) * k + (g.v0 || 0) * T * m * (1 - m) * (1 - m); }
      else g.x = laneX(g.lane);
      g.vx = dt > 0 ? (g.x - x0) / dt : 0; }
    if (g.jumpT > 0) g.jumpT = Math.max(0, g.jumpT - dt);
    if (g.diveT > 0) g.diveT = Math.max(0, g.diveT - dt);
    if (g.buf && g.jumpT <= 0 && g.diveT <= 0) { const b = g.buf; g.buf = null; if (g.t - b.t <= BUF_T) (b.k === 'jump' ? jump : dive)(g); }
    // dốc riêng 1 làn -> cầu nước Tầng 2
    const activeDeck = deckAt(g, g.dist);
    if (activeDeck && g.tier === 0 && g.dist >= activeDeck.s0 && g.dist <= activeDeck.sRampEnd && g.lane === activeDeck.rampLane) {
      g.tier = 1; g.events.push({e: 'rampUp', lane: activeDeck.rampLane});
    }
    let tgtY = 0, tgtPitch = 0;
    if (g.tier === 1 && activeDeck) {
      tgtY = deckY(activeDeck, g.dist); tgtPitch = deckPitch(activeDeck, g.dist);
    } else if (g.tier === 1 && !activeDeck) {
      g.tier = 0; g.events.push({e: 'rampDown'});
    }
    const lerpE = Math.min(1, dt * 12);
    g.elev += (tgtY - g.elev) * lerpE;
    g.pitch += (tgtPitch - g.pitch) * Math.min(1, dt * 10);
    for (const o of g.obs) {
      if (o.hit) continue;
      if ((o.tier || 0) !== g.tier) continue;
      if (o.dyn) {                                          // chướng ngại động: luôn có báo trước (cảnh báo hiện từ xa) rồi mới lao vào
        const sp = speedAt(g.dist) * speedMult(g.dist, g) * (g.speedK || 1), d0 = o.z - g.dist;
        if (o.dyn === 'shark') { if (!o.go && d0 < sp * WARN_T + 3) { o.go = true; o.mt = 0; g.events.push({e: 'shark'}); } if (o.go && o.mt < SHARK_T) { o.mt = Math.min(SHARK_T, o.mt + dt); o.mx = laneX(o.lane) + (laneX(o.to) - laneX(o.lane)) * (o.mt / SHARK_T); } }
        else if (o.dyn === 'roll') { if (!o.go && d0 < sp * WARN_T + 3) { o.go = true; g.events.push({e: 'rumble'}); } if (o.go) o.z -= ROLL_V * dt; }
      }
      const dz = o.z - g.dist;                              // >0: còn ở phía trước
      if (dz <= 0 && !o.passed && TYPES[o.type]) {          // vừa lướt qua một chướng ngại mà không va: "sát nút" nếu né rất gần
        o.passed = true;
        const dx = Math.abs(g.x - obsX(o)), k = TYPES[o.type];
        const closeUp = dx <= LANE_W * .45 && ((k === 'low' && air(g) < 1.15) || (k === 'high' && deep(g) < .8));
        const sideStep = dx > LANE_W * .45 && dx < LANE_W * 1.2 && (g.moveT < 1 || g.t - (g.laneT == null ? -9 : g.laneT) < .3);
        if (closeUp || sideStep) { g.near = (g.near || 0) + 1; g.events.push({e: 'near', type: o.type}); }
      }
      if (o.type === 'pearl' && g.magnetT > 0 && dz < 5 && dz > -.55) { o.hit = true; g.pearls++; g.bonus += Math.round(PEARL_BONUS * ((g.perk && g.perk.pearl) || 1)); g.events.push({e: 'pearl', mag: true}); continue; }
      if (dz > .55 || dz < -.55) continue;
      if (Math.abs(g.x - obsX(o)) > LANE_W * .45) continue;
      if (o.type === 'shield') { o.hit = true; g.shield = true; g.events.push({e: 'item', kind: 'shield'}); continue; }
      if (o.type === 'magnet') { o.hit = true; g.magnetT = MAGNET_T; g.events.push({e: 'item', kind: 'magnet'}); continue; }
      if (o.type === 'star') { o.hit = true; g.pearls += 10; g.bonus += Math.round(PEARL_BONUS * 10 * ((g.perk && g.perk.pearl) || 1)); g.events.push({e: 'item', kind: 'star'}); continue; }
      if (o.type === 'pearl') { o.hit = true; g.pearls++; g.bonus += Math.round(PEARL_BONUS * ((g.perk && g.perk.pearl) || 1)); g.events.push({e: 'pearl'}); continue; }
      if (o.type === 'ring') { o.hit = true; g.boostT = 2.2; g.invul = Math.max(g.invul, 2.2); g.bonus += 25; g.events.push({e: 'ring'}); continue; }
      if (o.type === 'chest') { o.hit = true; g.pearls += 5; g.bonus += Math.round(PEARL_BONUS * 5 * ((g.perk && g.perk.pearl) || 1)); g.events.push({e: 'chest'}); continue; }
      if (dodges(g, o.type)) continue;
      if (g.invul > 0) continue;
      if (g.shield) { o.hit = true; g.shield = false; g.invul = .9; g.chamT = CHAM_T * .5; g.events.push({e: 'shieldBreak', type: o.type}); continue; }
      o.hit = true; g.hearts--; g.hits = (g.hits || 0) + 1; g.lastHit = o.type; g.chamT = CHAM_T; g.invul = (g.perk && g.perk.invul) || INVUL; g.events.push({e: 'hit', type: o.type});
      if (g.hearts <= 0) { g.over = true; g.events.push({e: 'over'}); break; }
    }
    for (const t of g.turns) if (!t.done && g.dist > t.s + TURN_GRACE) {                 // lỡ cua: đâm tường, tự cua theo
      t.done = true; g.events.push({e: 'turnfail', dir: t.dir});
      if (g.invul <= 0 && !g.over) { g.hearts--; g.hits = (g.hits || 0) + 1; g.lastHit = 'wall'; g.chamT = CHAM_T; g.invul = (g.perk && g.perk.invul) || INVUL; g.events.push({e: 'hit', type: 'wall'}); if (g.hearts <= 0) { g.over = true; g.events.push({e: 'over'}); } }
    }
    g.obs = g.obs.filter(o => o.z > g.dist - BEHIND);
    if (g.decks) g.decks = g.decks.filter(d => d.sDropEnd > g.dist - 30);
    gen(g);
    return g;
  }
  const drain = g => g.events.splice(0);

  /* ---------- Vàng ---------- */
  const tierGold = s => REWARD_TIERS.reduce((best, t) => s >= t.score ? t.gold : best, 0);
  const nextTier = s => REWARD_TIERS.find(t => s < t.score) || null;
  const pearlGold = p => PEARL_TIERS.reduce((best, t) => p >= t.pearls ? t.gold : best, 0);
  const nextPearlTier = p => PEARL_TIERS.find(t => p < t.pearls) || null;
  /* ---------- cửa hàng trang trí: chỉ đổi vẻ ngoài, không món nào làm chơi dễ hơn ---------- */
  const SHOP_CATS = [{id: 'trail', name: 'Vệt nước'}, {id: 'frame', name: 'Khung điểm'}, {id: 'pearl', name: 'Ngọc trai'}];
  const SHOP = [
    {id: 'trail:none', cat: 'trail', name: 'Bong bóng trắng', price: 0, color: '#dff6ff'},
    {id: 'trail:teal', cat: 'trail', name: 'Xanh ngọc', price: 3, color: '#3be0c8'},
    {id: 'trail:coral', cat: 'trail', name: 'Hồng san hô', price: 6, color: '#ff7a9a'},
    {id: 'trail:gold', cat: 'trail', name: 'Ánh vàng', price: 10, color: '#ffd76a'},
    {id: 'trail:rainbow', cat: 'trail', name: 'Cầu vồng', price: 20, color: '#c58bff'},
    {id: 'frame:none', cat: 'frame', name: 'Không khung', price: 0, color: '#ffffff'},
    {id: 'frame:gold', cat: 'frame', name: 'Viền vàng', price: 5, color: '#f2bb48'},
    {id: 'frame:coral', cat: 'frame', name: 'Viền san hô', price: 5, color: '#ff6f91'},
    {id: 'frame:pearl', cat: 'frame', name: 'Viền ngọc trai', price: 10, color: '#cfeaff'},
    {id: 'frame:royal', cat: 'frame', name: 'Hoàng kim', price: 20, color: '#ffe08a'},
    {id: 'pearl:none', cat: 'pearl', name: 'Ngọc trắng', price: 0, color: '#ffffff'},
    {id: 'pearl:pink', cat: 'pearl', name: 'Ngọc hồng', price: 4, color: '#ff9ec7'},
    {id: 'pearl:violet', cat: 'pearl', name: 'Ngọc tím', price: 4, color: '#b48cff'},
    {id: 'pearl:gold', cat: 'pearl', name: 'Ngọc vàng', price: 8, color: '#ffd23a'},
    {id: 'pearl:black', cat: 'pearl', name: 'Ngọc đen', price: 12, color: '#3a3f55'}
  ];
  const itemById = id => SHOP.find(i => i.id === id) || null;
  const isOwned = (save, id) => { const it = itemById(id); return !!it && (it.price === 0 || save.owned.includes(id)); };
  /* Mua: trả {ok, price} hoặc {ok:false, why}. Gọi nơi giữ ví trừ Vàng khi ok. */
  function buy(save, id, gold) {
    const it = itemById(id);
    if (!it) return {ok: false, why: 'unknown'};
    if (isOwned(save, id)) return {ok: false, why: 'owned'};
    if (!(gold >= it.price)) return {ok: false, why: 'gold'};
    save.owned.push(id); return {ok: true, price: it.price};
  }
  function equip(save, id) { const it = itemById(id); if (!it || !isOwned(save, id)) return false; save.equip[it.cat] = id; return true; }
  const equipped = (save, cat) => { const id = save.equip[cat]; return itemById(id) && itemById(id).cat === cat && isOwned(save, id) ? itemById(id) : itemById(cat + ':none'); };
  const newSave = () => ({v: 2, daily: {day: '', started: false, score: 0, done: false}, best: 0, day: '', goldToday: 0, games: 0, pearls: 0, gold: 0, dist: 0, near: 0, combo: 0, clean: 0, fishUse: {}, tutor: 0, owned: [], equip: {trail: 'trail:none', frame: 'frame:none', pearl: 'pearl:none'}});
  function normalizeSave(o) {
    const s = newSave(), n = v => Math.max(0, Math.floor(Number(v) || 0));
    if (o && typeof o === 'object') { s.best = n(o.best); s.goldToday = n(o.goldToday); s.games = n(o.games); s.pearls = n(o.pearls); s.gold = n(o.gold); if (o.daily && typeof o.daily === 'object') s.daily = {day: String(o.daily.day || ''), started: !!o.daily.started, score: n(o.daily.score), done: !!o.daily.done};
      s.dist = n(o.dist); s.near = n(o.near); s.combo = n(o.combo); s.clean = n(o.clean); s.tutor = n(o.tutor);
      if (o.fishUse && typeof o.fishUse === 'object') for (const k of Object.keys(o.fishUse)) if (PERKS[k]) s.fishUse[k] = n(o.fishUse[k]);
      if (Array.isArray(o.owned)) s.owned = [...new Set(o.owned.filter(id => itemById(id) && itemById(id).price > 0))];
      if (o.equip && typeof o.equip === 'object') for (const c of SHOP_CATS) { const it = itemById(o.equip[c.id]); if (it && it.cat === c.id && (it.price === 0 || s.owned.includes(it.id))) s.equip[c.id] = it.id; }
       s.day = typeof o.day === 'string' ? o.day : ''; }
    return s;
  }
  function rollDay(save, day) { if (save.day !== day) { save.day = day; save.goldToday = 0; } return save; }
  /* Gọi mỗi khung: trả số Vàng được cộng thêm ngay (có thể 0). */
  function claim(save, g, day) {
    rollDay(save, day);
    const wantDist = Math.max(0, tierGold(score(g)) - g.claimed);
    const wantPearl = Math.max(0, pearlGold(g.pearls) - (g.pearlClaimed || 0));
    const want = wantDist + wantPearl;
    if (want <= 0) return {granted: 0, wanted: 0, left: Math.max(0, DAILY_GOLD_CAP - save.goldToday), fromPearl: 0};
    g.claimed += wantDist;
    g.pearlClaimed = (g.pearlClaimed || 0) + wantPearl;
    const granted = Math.max(0, Math.min(want, DAILY_GOLD_CAP - save.goldToday));
    save.goldToday += granted; save.gold += granted;
    return {granted, wanted: want, left: DAILY_GOLD_CAP - save.goldToday, fromPearl: wantPearl};
  }
  function endGame(save, g, extra) {
    save.best = Math.max(save.best, score(g)); save.games++; save.pearls += g.pearls; save.dist += Math.floor(g.dist); save.near += g.near || 0;
    if (g.daily && save.daily && save.daily.started) { save.daily.done = true; save.daily.score = Math.max(save.daily.score, score(g)); }
    const x = extra || {}; save.combo = Math.max(save.combo || 0, x.combo | 0); if (g.dist >= 1000 && !g.hits) save.clean = (save.clean || 0) + 1;
    if (x.fish && PERKS[x.fish]) { save.fishUse = save.fishUse || {}; save.fishUse[x.fish] = (save.fishUse[x.fish] || 0) + 1; }
    return save;
  }

  return {
    CHAM_T, NHIP_FROM, NHIP_L, nhipAt, BUF_T, MAGNET_T, SHARK_T, ROLL_V, WARN_T, obsX, dailyGame, dailyAvailable, dailyStart, daySeed, mulberry, PERKS, perkOf, perkLines, perkStats, VARIANT_POWER, LANES, LANE_W, HEARTS, INVUL, JUMP_T, JUMP_H, DIVE_T, REWARD_TIERS, PEARL_TIERS, DAILY_GOLD_CAP, TYPES, PEARL_BONUS,
    TURN_TILE, TURN_ZONE, TURN_GRACE, turnWindow, turnAhead, turnTry, segAt, pathPos, ELEV_H, RAMP_L, DECK_L, DROP_L, deckY, deckPitch, deckAt, elevAt, slopeAt, zoneAt, speedMult, newGame, step, laneMove, jump, dive, air, deep, dodges, drain, score, speedAt, rowGap, laneX, gen,
    SHOP_CATS, SHOP, itemById, isOwned, buy, equip, equipped, tierGold, nextTier, pearlGold, nextPearlTier, newSave, normalizeSave, rollDay, claim, endGame
  };
});
