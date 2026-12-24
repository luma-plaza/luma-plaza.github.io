/* LUMA SWIM — đường đua, cá máy, bóng mờ (thuần logic, chạy được trong Node). Luật tốc độ khi đua nằm ở DUA trong core/swim.js; thiết kế: docs/KE-HOACH-SWIM-4.md.
   Cả đường được dựng sẵn từ một hạt giống, mỗi con cá giữ một bản sao: chung đường, chung luật, va chạm của ai người nấy chịu. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./swim.js'));
  else root.SWIM_DUA = factory(root.SWIM_CORE);
})(this, function (R) {
  'use strict';
  const DUA_L = 1200, NR_L = 1000, NR_GIONG = 20261222, BONG_V = 1, BONG_NHIP = .1;
  /* Vàng: Đua cá theo hạng ở từng mức đối thủ, Nước rút theo giây. Bơi quá DUA_CHAM giây thì không có thưởng (buông tay cũng trôi tới đích sau khoảng 107 giây). */
  const GOLD = [[2, 1, 1, 1], [3, 2, 1, 1], [5, 3, 2, 1]], DUA_CHAM = 90, NR_MOC = [{giay: 75, gold: 1}, {giay: 50, gold: 2}, {giay: 38, gold: 3}];
  const nrVang = ms => NR_MOC.reduce((a, m) => ms <= m.giay * 1000 ? m.gold : a, 0);
  const VUNG = [['reef', 'cave', 'current', 'reef'], ['reef', 'current', 'wreck', 'cave'], ['current', 'reef', 'abyss', 'wreck'], ['cave', 'wreck', 'current', 'reef'], ['reef', 'abyss', 'cave', 'current']];
  /* tay bơi của cá máy: rt giây thấy và phản ứng, miss tỉ lệ bỏ sót, khon 0..1 biết dùng luật đua (cua sát góc, đổi làn sát nút, núp sau đuôi). Không con nào được chỉnh tốc độ giữa cuộc. */
  const TAY = [
    [{rt: .46, miss: .17, khon: 0}, {rt: .5, miss: .22, khon: 0}, {rt: .55, miss: .27, khon: 0}],
    [{rt: .36, miss: .075, khon: .15}, {rt: .4, miss: .11, khon: .1}, {rt: .45, miss: .15, khon: 0}],
    [{rt: .28, miss: .02, khon: .5}, {rt: .31, miss: .04, khon: .35}, {rt: .35, miss: .07, khon: .2}]
  ];
  const TEN = [['Bống', 'Cốm', 'Mít'], ['Sóng', 'Vây Bạc', 'Lướt'], ['Bão', 'Kình Ngư', 'Tia Chớp']];

  function duong(giong, L, vung) {
    const dua = {L, vung}, g = R.newGame(R.mulberry(giong), 'none', 1, R.mulberry(giong ^ 0x9E3779B9), {dua});
    for (let d = 0; d <= L; d += 4) { g.dist = d; R.gen(g); }
    const cau = g.decks.filter(d => d.sDropEnd < L - 12), cuoi = cau.length ? cau[cau.length - 1].sDropEnd : 0;
    const cua = g.turns.filter(t => t.s < L - 40), sMax = cua.length ? cua[cua.length - 1].s : 0;
    return {dua, obs: g.obs.filter(o => o.z < L - 12 && (!o.tier || o.z < cuoi)).sort((a, b) => a.z - b.z), turns: cua, segs: g.segs.filter(q => q.s0 <= sMax), decks: cau};
  }
  function caBoi(D, perk, power, lane, dist) {
    const g = R.newGame(() => .5, perk, power, null, {dua: D.dua}), sao = a => a.map(o => Object.assign({}, o));
    g.obs = sao(D.obs); g.turns = sao(D.turns); g.segs = sao(D.segs); g.decks = sao(D.decks); g.rows = [];
    g.nextZ = g.nextTurnS = g.nextDeckS = 1e9; g.lane = lane; g.x = g.fromX = R.laneX(lane); g.dist = dist || 0; g.events.length = 0; return g;
  }

  /* máy lái: nhìn hàng chướng ngại kế tiếp như người, trễ rt giây, đôi khi sót */
  function lai(g, b, rnd, khac) {
    const v = R.speedNow(g), T = R.TYPES;
    for (const t of g.turns) {
      if (t.done) continue; const con = t.s - g.dist, w = R.turnWindow(g); if (con > w) break;
      if (b.cua !== t) { b.cua = t; b.cuaT = g.t + (rnd() < b.miss ? 9 : b.rt * (.4 + rnd() * .8)); b.sat = rnd() < b.khon; }
      if (g.t >= b.cuaT && (!b.sat || con < w * .42)) R.turnTry(g, t.dir); break;
    }
    const xa = v * (b.rt + .35); let z = 1e9, dau = -1;
    for (let i = 0; i < g.obs.length; i++) { const o = g.obs[i]; if (o.z - g.dist > xa) break; if (!o.hit && (o.tier || 0) === g.tier && T[o.type] && o.z > g.dist - .5) { z = o.z; dau = i; break; } }
    if (dau >= 0) {
      const row = g.obs[dau].row; let chan = 0, tai = null;       // chan: bit các làn bị chặn
      for (let i = dau; i < g.obs.length && g.obs[i].z < z + 1; i++) { const o = g.obs[i]; if (o.hit || !T[o.type] || (o.tier || 0) !== g.tier) continue; chan |= 1 << o.lane + 1; if (o.dyn === 'neo') chan |= 1 << o.to + 1; if (o.lane === g.lane || o.dyn === 'neo' && o.to === g.lane) tai = o; }
      if (b.hang !== row) { b.hang = row; b.hangT = g.t + (rnd() < b.miss ? 9 : b.rt * (.5 + rnd() * .7)); b.sat2 = rnd() < b.khon; }
      if (g.t >= b.hangT && tai) {
        let f = null; for (const l of [-1, 0, 1]) if (!(chan >> l + 1 & 1) && (f === null || Math.abs(l - g.lane) < Math.abs(f - g.lane))) f = l;
        if (f !== null) { if (g.moveT >= 1 && (!b.sat2 || Math.abs(f - g.lane) > 1 || z - g.dist < v * .24)) R.laneMove(g, Math.sign(f - g.lane)); }
        else if (z - g.dist < v * .28) (T[tai.type] === 'low' ? R.jump : R.dive)(g);
      }
    } else if (khac && b.khon && g.moveT >= 1 && !g.hut && g.t > (b.nupT || 0)) {     // đường trống: con khôn tìm đuôi để núp
      b.nupT = g.t + .6; if (rnd() < b.khon) for (const o of khac) { const d = o.dist - g.dist; if (o !== g && d > 3 && d < 9 && o.tier === g.tier && Math.abs(o.lane - g.lane) === 1) { R.laneMove(g, o.lane - g.lane); break; } }
    }
  }

  const HUT_GAN = 1.4, HUT_XA = 9.5;
  function hutDuoi(ds, dt) {                                    // bơi sát sau đuôi một con khác, cùng làn cùng tầng
    for (const g of ds) {
      let h = null; if (!g.xong && g.chamT <= 0) for (const o of ds) { const d = o.dist - g.dist; if (o !== g && d > HUT_GAN && d < HUT_XA && o.tier === g.tier && Math.abs(o.x - g.x) < R.LANE_W * .55) { h = o; break; } }
      if (h && !g.hut) g.events.push({e: 'hut'}); g.hut = !!h; if (h) { R.themDa(g, R.DUA.hutDa * dt); g.nHut = (g.nHut || 0) + dt; }
    }
  }

  const LOAI = ['goldfish', 'neon', 'betta', 'angel', 'koi', 'discus', 'arowana', 'guppy'];
  /* o: {che: 'dua'|'nr', cap, perk, power, loai (cá người chơi, để cá máy khác loài), giong, rnd} */
  function tao(o) {
    const nr = o.che === 'nr', giong = nr ? NR_GIONG : (o.giong || Math.floor(Math.random() * 2 ** 31)), rnd = R.mulberry(giong ^ 0x51ED270B), L = nr ? NR_L : DUA_L;
    const D = duong(giong, L, nr ? ['reef', 'current', 'cave', 'reef'] : VUNG[giong % VUNG.length]), cap = Math.max(0, Math.min(2, o.cap | 0));
    const g = caBoi(D, nr ? 'none' : o.perk, nr ? 1 : o.power, 0, 0), d = {che: nr ? 'nr' : 'dua', cap, L, g, ban: [], cho: 0, bong: nr && o.bong && o.bong.v === BONG_V ? o.bong : null, ghi: [], hang: 0};
    if (!nr) {
      const ds = LOAI.filter(l => l !== (o.loai || 'guppy')), ten = TEN[cap].slice();
      TAY[cap].map((t, i) => ({t, i})).sort(() => rnd() - .5).forEach(({t}, i) => {
        d.ban.push({g: caBoi(D, 'none', 1, [-1, 1, 0][i], [1, 1, 5][i]), b: Object.assign({}, t), loai: ds.splice(Math.floor(rnd() * ds.length), 1)[0], ten: ten.splice(Math.floor(rnd() * ten.length), 1)[0], rnd: R.mulberry(giong + 77 * (i + 1))});
      });
    }
    d.ds = [g].concat(d.ban.map(b => b.g)); d.hang = d.ds.length; return d;
  }
  function buoc(d, dt) {
    const g = d.g; hutDuoi(d.ds, dt); R.step(g, dt);
    for (const b of d.ban) { lai(b.g, b.b, b.rnd, d.ds); R.step(b.g, dt); b.g.events.length = 0; }
    if (d.che === 'nr' && !g.xong) while (d.ghi.length / 3 * BONG_NHIP <= g.t) d.ghi.push(Math.round(g.dist * 100), Math.round(g.x * 100), Math.round(cao(g) * 100));
    d.hang = 1 + d.ban.reduce((n, b) => n + (truoc(b.g, g) ? 1 : 0), 0);
  }
  const cao = g => g.elev + R.air(g) - R.deep(g) * .68;
  const truoc = (a, b) => a.xong && b.xong ? a.tDich < b.tDich : a.xong !== b.xong ? !!a.xong : a.dist > b.dist;      // a đang trước b?
  /* chạy nốt phần còn lại của cá máy (không vẽ) để có đủ giờ về đích; trả bảng xếp hạng [{toi, ten, loai, t}] */
  function bang(d) {
    for (let i = 0; i < 60 * 180 && d.ban.some(b => !b.g.xong); i++) { hutDuoi(d.ds, 1 / 60); for (const b of d.ban) if (!b.g.xong) { lai(b.g, b.b, b.rnd, null); R.step(b.g, 1 / 60); b.g.events.length = 0; } }
    return [{toi: true, t: d.g.tDich}].concat(d.ban.map(b => ({ten: b.ten, loai: b.loai, t: b.g.tDich}))).sort((a, b) => a.t - b.t);
  }

  /* ---------- bóng mờ ---------- */
  function bongLuc(B, t, ra) {                                  // chỗ của bóng ở giây t: {dist, x, y, het}
    const a = B.d, n = a.length / 3, f = Math.max(0, t / BONG_NHIP), i = Math.min(n - 1, Math.floor(f)), j = Math.min(n - 1, i + 1), k = Math.min(1, f - i), o = ra || {}, m = q => (a[i * 3 + q] + (a[j * 3 + q] - a[i * 3 + q]) * k) / 100;
    o.dist = m(0); o.x = m(1); o.y = m(2); o.het = f >= n - 1; return o;
  }
  function bongQua(B, dist) {                                   // bóng tới quãng dist lúc giây thứ mấy
    const a = B.d, c = dist * 100; let lo = 0, hi = a.length / 3 - 1; if (c >= a[hi * 3]) return hi * BONG_NHIP + (c - a[hi * 3]) / 100 / 24;
    while (hi - lo > 1) { const m = lo + hi >> 1; if (a[m * 3] <= c) lo = m; else hi = m; } return (lo + (c - a[lo * 3]) / Math.max(1, a[hi * 3] - a[lo * 3])) * BONG_NHIP;
  }
  function bongDoc(o) { return o && o.v === BONG_V && o.ms > 0 && Array.isArray(o.d) && o.d.length > 30 && o.d.length % 3 === 0 && o.d.every(Number.isFinite) ? o : null; }

  /* ---------- kết quả: cộng thống kê, trao Vàng ---------- */
  function ketThuc(save, d, day) {                              // gọi một lần khi người chơi đã về đích
    const g = d.g, r = {hang: 1, vang: 0, ms: Math.round(g.tDich * 1000), cu: save.nr, moi: false, tran: false};
    const thuong = muon => { r.vang = R.traVang(save, muon, day); r.tran = r.vang < muon; return r; };
    if (d.xongSo) return r; d.xongSo = true; R.rollDay(save, day);
    save.games++; save.pearls += g.pearls; save.dist += Math.floor(d.L); save.near += g.near || 0;
    if (d.che === 'nr') { if (!save.nr || r.ms < save.nr) { save.nr = r.ms; r.moi = true; r.bong = {v: BONG_V, ms: r.ms, d: d.ghi.slice()}; } return thuong(nrVang(r.ms)); }
    r.bang = bang(d); r.hang = r.bang.findIndex(x => x.toi) + 1; save.dua.tran++;
    if (r.hang === 1) save.dua.thang[d.cap]++;
    return thuong(g.tDich <= DUA_CHAM ? GOLD[d.cap][r.hang - 1] : 0);
  }
  return {DUA_L, NR_L, GOLD, DUA_CHAM, NR_MOC, nrVang, TAY, duong, caBoi, lai, hutDuoi, tao, buoc, bang, cao, bongLuc, bongQua, bongDoc, ketThuc};
});
