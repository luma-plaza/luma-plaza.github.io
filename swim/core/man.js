/* LUMA SWIM — Hành trình 30 màn và Săn ngọc 60 giây (thuần logic, chạy được trong Node). Thiết kế: docs/KE-HOACH-SWIM-4.md.
   Cả đường của một màn được dựng sẵn từ hạt giống cố định nên chơi lại vẫn đúng đường cũ; luật bơi, va, nhặt ngọc dùng chung core/swim.js. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./swim.js'));
  else root.SWIM_MAN = factory(root.SWIM_CORE);
})(this, function (R) {
  'use strict';
  const CHANG = [{id: 'reef', ten: 'Rạn nắng'}, {id: 'cave', ten: 'Hang phát sáng'}, {id: 'current', ten: 'Hải lưu'}, {id: 'wreck', ten: 'Xác tàu đắm'}, {id: 'abyss', ten: 'Vực đêm'}];
  /* Mỗi màn xoáy vào một điều. L: mét · v: tốc độ đầu, cuối · nhip: giây giữa hai hàng · mau: kiểu hàng (giu: đứng yên một làn, bac: bậc thang, zic: đổi qua đổi lại, nhay/lan/nl: bít cả ba làn phải nhảy, lặn, xen kẽ, sua: hành lang sứa, map: cá mập lao liền)
     vat: loại chướng ngại · nang: tỉ lệ hàng bít hai làn · dyn: tỉ lệ có vật động · cua, cau: khoảng cách khúc cua, cầu (mét, 0 = không) · ngoc, vong: tỉ lệ vệt ngọc, vòng tăng tốc · mt: mục tiêu riêng [số đo, số cần] · ruot: cuộc rượt đuổi */
  const TH = ['coral', 'net'], CH = ['coral', 'net', 'rock'], DU = ['coral', 'net', 'rock', 'jelly'];
  const M = [
    // Rạn nắng
    {ten: 'Ra khơi', L: 600, v: [13, 15], nhip: 1.7, mau: ['giu', 'bac'], vat: TH, nang: 0, ngoc: .9, mt: ['pearls', 120]},
    {ten: 'Vườn san hô', L: 650, v: [13, 15], nhip: 1.6, mau: ['nhay', 'giu'], vat: ['coral'], nang: .1, ngoc: .7, mt: ['luot', 1]},
    {ten: 'Lưới giăng', L: 650, v: [13.5, 15.5], nhip: 1.6, mau: ['lan', 'bac'], vat: ['net'], nang: .1, ngoc: .7, mt: ['chuoi', 40]},
    {ten: 'Khúc quanh đầu tiên', L: 720, v: [13.5, 16], nhip: 1.7, mau: ['giu', 'bac'], vat: TH, nang: .15, cua: 108, ngoc: .6, mt: ['dep', 3]},
    {ten: 'Cầu kính', L: 760, v: [14, 16], nhip: 1.55, mau: ['giu', 'bac'], vat: CH, nang: .2, cau: 96, ngoc: .5, mt: ['cau', 2]},
    {ten: 'Bóng đen sau lưng', L: 800, v: [15, 18], nhip: 1.58, mau: ['giu', 'bac', 'nhay'], vat: TH, nang: .25, cua: 216, ngoc: .6, ruot: 1, mt: ['near', 3]},
    // Hang phát sáng
    {ten: 'Lối vào hang', L: 850, v: [15, 18], nhip: 1.35, mau: ['bac', 'giu'], vat: CH, nang: .45, ngoc: .9, mt: ['pearls', 190]},
    {ten: 'Bậc đá', L: 850, v: [15.5, 18], nhip: 1.2, mau: ['bac'], vat: ['rock'], nang: .9, ngoc: .8, mt: ['near', 6]},
    {ten: 'Nhịp trống', L: 850, v: [15, 17.5], nhip: 1.2, mau: ['nl'], vat: TH, nang: 0, ngoc: .8, mt: ['chuoi', 60]},
    {ten: 'Đá lăn', L: 900, v: [16, 18.5], nhip: 1.35, mau: ['giu', 'bac'], vat: CH, nang: .35, dyn: ['roll', .5], ngoc: .7, mt: ['pearls', 140]},
    {ten: 'Mê cung', L: 950, v: [16, 18.5], nhip: 1.25, mau: ['bac', 'zic'], vat: CH, nang: .5, cua: 96, ngoc: .7, mt: ['dep', 5]},
    {ten: 'Thoát khỏi hang', L: 1000, v: [17, 20.5], nhip: 1.2, mau: ['bac', 'nl', 'giu'], vat: CH, nang: .5, cua: 204, dyn: ['roll', .2], ngoc: .7, ruot: 1, mt: ['luot', 2]},
    // Hải lưu
    {ten: 'Nước xiết', L: 1150, v: [18.5, 22], nhip: 1.02, mau: ['giu', 'bac'], vat: CH, nang: .6, ngoc: .6, mt: ['pearls', 170]},
    {ten: 'Vòng xoáy vàng', L: 1200, v: [18, 21], nhip: 1.08, mau: ['bac', 'giu'], vat: CH, nang: .45, vong: .16, ngoc: .5, mt: ['vong', 5]},
    {ten: 'Đường rắn lượn', L: 1200, v: [18, 21], nhip: 1.2, mau: ['giu', 'bac'], vat: TH, nang: .4, cua: 84, ngoc: .6, mt: ['dep', 8]},
    {ten: 'Trái, phải, trái', L: 1200, v: [18.5, 21.5], nhip: 1.02, mau: ['zic', 'bac'], vat: DU, nang: .9, ngoc: .6, mt: ['near', 15]},
    {ten: 'Cầu trên thác', L: 1250, v: [19, 22], nhip: 1.12, mau: ['nl', 'bac'], vat: DU, nang: .5, cau: 72, cua: 240, ngoc: .5, mt: ['cau', 5]},
    {ten: 'Đua với hàm răng', L: 1300, v: [20.5, 24], nhip: 1.05, mau: ['bac', 'zic', 'giu'], vat: DU, nang: .55, cua: 180, vong: .12, ngoc: .6, ruot: 1, mt: ['luot', 2]},
    // Xác tàu đắm
    {ten: 'Bãi neo', L: 1300, v: [18.5, 21.5], nhip: 1.2, mau: ['giu', 'bac'], vat: CH, nang: .7, dyn: ['neo', .8], ngoc: .6, mt: ['near', 10]},
    {ten: 'Bầy cá mập', L: 1300, v: [18.5, 21.5], nhip: 1.2, mau: ['map', 'giu'], vat: CH, nang: .3, dyn: ['shark', .5], ngoc: .5, mt: ['pearls', 110]},
    {ten: 'Khoang hàng', L: 1350, v: [19, 22], nhip: 1.05, mau: ['sua', 'bac'], vat: DU, nang: .75, ngoc: .7, mt: ['chuoi', 60]},
    {ten: 'Cột buồm gãy', L: 1400, v: [19.5, 22.5], nhip: 1.08, mau: ['nl', 'giu', 'bac'], vat: DU, nang: .55, cau: 84, dyn: ['neo', .4], ngoc: .5, mt: ['cau', 3]},
    {ten: 'Boong tàu nghiêng', L: 1450, v: [20, 23], nhip: 1.08, mau: ['zic', 'bac'], vat: DU, nang: .6, cua: 108, dyn: ['neo', .5], ngoc: .6, mt: ['dep', 8]},
    {ten: 'Kẻ gác kho báu', L: 1500, v: [21.5, 25], nhip: 1, mau: ['bac', 'zic', 'nl'], vat: DU, nang: .6, cua: 204, dyn: ['shark', .25], ngoc: .6, ruot: 1, mt: ['near', 10]},
    // Vực đêm
    {ten: 'Đèn trong đêm', L: 1500, v: [19.5, 22.5], nhip: 1, mau: ['giu', 'bac'], vat: DU, nang: .55, dyn: ['den', .6], ngoc: .7, mt: ['pearls', 210]},
    {ten: 'Rừng sứa', L: 1550, v: [20, 23], nhip: .98, mau: ['sua', 'zic'], vat: ['jelly'], nang: .95, ngoc: .7, mt: ['chuoi', 80]},
    {ten: 'Hẻm sâu', L: 1600, v: [20.5, 23.5], nhip: 1.1, mau: ['bac', 'nl'], vat: DU, nang: .55, cua: 144, dyn: ['den', .3], ngoc: .6, mt: ['dep', 8]},
    {ten: 'Bão ngầm', L: 1700, v: [22, 25.5], nhip: .98, mau: ['zic', 'bac', 'giu'], vat: DU, nang: .6, vong: .06, dyn: ['roll', .3], ngoc: .6, mt: ['luot', 3]},
    {ten: 'Đáy vực', L: 1800, v: [21.5, 25.5], nhip: 1.04, mau: ['nl', 'zic', 'sua', 'map'], vat: DU, nang: .6, cua: 216, cau: 260, dyn: ['den', .3], ngoc: .6, mt: ['near', 10]},
    {ten: 'Chúa tể vực đêm', L: 2000, v: [22.5, 27], nhip: 1.02, mau: ['zic', 'bac', 'nl', 'giu'], vat: DU, nang: .6, cua: 192, dyn: ['den', .2], vong: .08, ngoc: .6, ruot: 1, mt: ['luot', 3]}
  ];
  const CHU = {pearls: 'Nhặt {0} ngọc', near: 'Né sát nút {0} lần', chuoi: 'Ăn ngọc liền ×{0}', dep: 'Cua sát góc {0} lần', cau: 'Lên cầu {0} lần', luot: 'Lướt {0} lần', vong: 'Lấy {0} vòng tăng tốc'};
  const MAN = M.map((m, i) => Object.assign({cua: 0, cau: 0, vong: .06, dyn: null, ruot: 0}, m, {id: i + 1, chang: i / 6 | 0, vung: CHANG[i / 6 | 0].id, giong: 7919 * (i + 1) + 20261223}));
  const chuMt = m => CHU[m.mt[0]].replace('{0}', m.mt[1]);
  const doMt = (g, k) => k === 'pearls' ? g.pearls : k === 'near' ? g.near || 0 : k === 'chuoi' ? g.maxChuoi : k === 'dep' ? g.nDep : k === 'cau' ? g.nCau : k === 'luot' ? g.nLuot : g.nVong;

  /* ---------- dựng đường ---------- */
  const DAI = R.RAMP_L + R.DECK_L + R.DROP_L;
  function dungDuong(m) {
    const r = R.mulberry(m.giong), rs = R.mulberry(m.giong ^ 0x9E3779B9), D = {obs: [], turns: [], segs: [{s0: 0, x: 0, z: 0, h: 0}], decks: []}, chon = (f, a) => a[Math.floor(f() * a.length) % a.length], v = z => m.v[0] + (m.v[1] - m.v[0]) * Math.min(1, z / m.L);
    let row = 0; const vat = (z, lane, type, them) => { const o = Object.assign({z, lane, type, row, hit: false}, them); D.obs.push(o); return o; };
    if (m.cau) for (let s = 84; s + DAI < m.L - 20; s += DAI + m.cau + Math.floor(rs() * 24)) D.decks.push({s0: s, sRampEnd: s + R.RAMP_L, sEnd: s + R.RAMP_L + R.DECK_L, sDropEnd: s + DAI, rampLane: chon(rs, [-1, 0, 1])});
    if (m.cua) for (let s = 96, sau = 0, n = 0; ; s += Math.round((m.cua + (rs() - .5) * 36) / 12) * 12) {
      const d = D.decks.find(d => s >= d.s0 - 16 && s <= d.sDropEnd + 16); if (d) s = Math.ceil((d.sDropEnd + 20) / 12) * 12; if (D.decks.some(d => s >= d.s0 - 16 && s <= d.sDropEnd + 16)) continue; if (s > m.L - 48) break;
      let dir = rs() < .5 ? -1 : 1; if (dir === sau && n >= 2) dir = -dir; n = dir === sau ? n + 1 : 1; sau = dir;
      const q = D.segs[D.segs.length - 1], c = s - q.s0; D.segs.push({s0: s, x: q.x + Math.sin(q.h) * c, z: q.z - Math.cos(q.h) * c, h: q.h + dir * Math.PI / 2}); D.turns.push({s, dir, done: false, ok: false});
    }
    const gocGan = z => D.turns.find(t => z > t.s - R.TURN_ZONE && z < t.s + 26);
    /* vệt ngọc: từ hàng trước tới hàng này trên làn trống, bỏ đoạn đầu cho kịp đổi làn */
    const ngoc = (tu, den, lane, them) => { for (let z = Math.max(tu + v(tu) * .3, den - 13); z < den + 1; z += 2.2) if (!gocGan(z)) vat(z, lane, 'pearl', Object.assign({row: -row}, them)); };
    const buoc = (f, d) => { let n = f + d; if (n > 1 || n < -1) { d = -d; n = f + d; } return [n, d]; };
    let f = 0, pat = [], z = 26, truoc = 12, lk = '';
    while (z < m.L - 14) {
      const g = gocGan(z); if (g) { z = g.s + 26; truoc = z - 4; continue; }
      const x = D.decks.find(d => z > d.sDropEnd - 5 && z < d.sDropEnd + 17); if (x) { z = x.sDropEnd + 17; truoc = z - 9; continue; }      // vừa xuống cầu: chừa chỗ nhìn đường
      if (!pat.length) {
        let k = chon(r, m.mau); if (k === lk && m.mau.length > 1) k = chon(r, m.mau); lk = k; let d = r() < .5 ? -1 : 1;
        if (k === 'giu') for (let i = 0; i < 3; i++) pat.push({f, nang: r() < m.nang, dyn: 1});
        else if (k === 'bac') for (let i = 0; i < 4; i++) { [f, d] = buoc(f, d); pat.push({f, nang: r() < m.nang, dyn: i === 3}); }
        else if (k === 'zic') for (let i = 0; i < 4; i++) { f = f === 0 ? d : f === d && i % 2 ? 0 : -f; pat.push({f, nang: true, xa: 1}); }
        else if (k === 'nhay' || k === 'lan') for (let i = 0; i < 3; i++) pat.push(i === 1 ? {f, nang: false} : {f, all: k === 'nhay' ? 'coral' : 'net'});
        else if (k === 'nl') for (let i = 0; i < 4; i++) pat.push({f, all: (i + (d > 0 ? 1 : 0)) % 2 ? 'coral' : 'net'});
        else if (k === 'sua') for (let i = 0; i < 6; i++) { pat.push({f, nang: true, loai: 'jelly'}); if (i % 2) [f, d] = buoc(f, d); }
        else if (k === 'map') for (let i = 0; i < 3; i++) { pat.push({f, map: 1, kem: i > 0}); }
        pat.push({f, nghi: 1});
      }
      const p = pat.shift(); f = p.f; row++; const chan = [-1, 0, 1].filter(l => l !== f), T = v(z);
      let them = 0;
      if (p.map) { const l = chon(r, chan); vat(z, l, 'shark', {dyn: 'shark', to: f}); if (p.kem) vat(z, -l - f, chon(r, m.vat)); f = l; them = .5; if (pat.length) for (const q of pat) q.f = f; }      // cá mập lao vào làn đang trống, chỗ nó vừa rời là làn an toàn
      else if (p.all) for (const l of [-1, 0, 1]) vat(z, l, p.all);
      else if (p.nghi) vat(z, chon(r, chan), chon(r, m.vat));
      else {
        const dung = p.nang ? chan : [chon(r, chan)], dy = p.dyn && m.dyn && r() < m.dyn[1] ? m.dyn[0] : '';
        if (dy === 'neo' && f) vat(z, 0, 'anchor', {to: -f, dyn: 'neo', go: true});
        else if (dy === 'shark') { const l = chon(r, chan); vat(z, l, 'shark', {dyn: 'shark', to: f}); f = l; for (const q of pat) q.f = f; them = .5; }
        else if (dy === 'roll' || dy === 'den') { vat(z, chon(r, chan), dy === 'roll' ? 'rock' : 'lantern', {dyn: dy}); them = .5; }
        else for (const l of dung) vat(z, l, p.loai || chon(r, m.vat));
      }
      if (r() < (p.nghi ? 1 : m.ngoc)) ngoc(truoc, z, p.f);
      const ke = z + Math.max(12.2, T * (m.nhip + them + (r() - .5) * .16 + (p.all || (pat[0] && pat[0].all) ? .12 : 0))), giua = (z + ke) / 2 + 1;
      if (!gocGan(giua) && giua < m.L - 14) { const q = r(); if (q < m.vong) vat(giua, f, 'ring', {row: -row}); else if (q < m.vong + .05 && row > 4) vat(giua, f, chon(r, m.ruot ? ['magnet'] : ['shield', 'magnet']), {row: -row}); }
      truoc = z; z = ke;
    }
    for (const d of D.decks) {
      row++; for (let s = d.s0 + 3; s < d.sRampEnd - 1; s += 3.5) vat(s, d.rampLane, 'pearl', {tier: 1, row: -99});
      const l = chon(rs, [-1, 0, 1]), kh = chon(rs, [-1, 0, 1].filter(x => x !== l)); for (let s = d.sRampEnd + 6; s < d.sEnd - 4; s += 4.2) vat(s, l, 'pearl', {tier: 1, row: -99});
      vat(d.sRampEnd + R.DECK_L * .38, kh, 'coral', {tier: 1}); vat(d.sRampEnd + R.DECK_L * .52, l, 'chest', {tier: 1, row: -98}); row++; if (rs() < .7) vat(d.sRampEnd + R.DECK_L * .72, chon(rs, [-1, 0, 1].filter(x => x !== l)), 'net', {tier: 1});
    }
    D.obs.sort((a, b) => a.z - b.z); return D;
  }
  function moVan(m, perk, power) {
    const D = dungDuong(m), g = R.newGame(() => .5, perk, power, null, {man: m}); g.obs = D.obs; g.turns = D.turns; g.segs = D.segs; g.decks = D.decks; g.rows = []; g.nextZ = g.nextTurnS = g.nextDeckS = 1e9; g.lien = 0; g.nhanNgoc = 1; g.events.length = 0; return g;
  }

  /* ---------- Săn ngọc 60 giây ---------- */
  const SAN_T = 60, SAN_V = [15, 21];
  const SAN = {id: 0, san: SAN_T, L: 1250, v: SAN_V, nhip: 1.02, mau: ['bac', 'zic', 'giu', 'nl'], vat: DU, nang: .7, cua: 0, cau: 0, vong: 0, dyn: null, ngoc: 0, ruot: 0, chang: 0, vung: 'cave', mt: ['pearls', 1]};
  /* đường ngọc liền mạch: đi qua làn trống của mọi hàng, chỗ đổi làn hở một nhịp; vật phẩm bỏ hết để ai cũng cùng điều kiện */
  function moSan(giong) {
    const m = Object.assign({}, SAN, {giong: giong >>> 0 || 1, vung: CHANG[(giong >>> 0) % 4].id}), g = moVan(m, 'none', 1), hang = new Map();
    g.obs = g.obs.filter(o => R.TYPES[o.type]); for (const o of g.obs) { if (!hang.has(o.row)) hang.set(o.row, {z: o.z, chan: new Set(), all: 0}); const h = hang.get(o.row); h.chan.add(o.lane); if (R.TYPES[o.type] !== 'block' ) h.all++; }
    let l = 0, tu = 8; const r = R.mulberry(m.giong ^ 0x2545F491), ds = [...hang.values()].sort((a, b) => a.z - b.z);
    for (const h of ds) {
      const tr = [-1, 0, 1].filter(x => !h.chan.has(x)), cu = l; if (tr.length) l = tr.includes(l) && r() < .45 ? l : tr[Math.floor(r() * tr.length)];
      const v = SAN_V[0] + (SAN_V[1] - SAN_V[0]) * Math.min(1, h.z / m.L), ho = Math.abs(l - cu) * v * .17;
      for (let z = tu + (l !== cu ? ho : 0); z < h.z - (tr.length ? -1.2 : v * .3); z += 2.3) g.obs.push({z, lane: l, type: 'pearl', row: -1, hit: false, lien: true}); tu = h.z + (tr.length ? 3.4 : v * .3);
    }
    g.obs.sort((a, b) => a.z - b.z); g.san = true; return g;
  }

  /* ---------- máy lái để thử màn: thấy hàng sau rt giây, bỏ sót với xác suất miss; khon = cố tình né sát nút và cua sát góc ---------- */
  function lai(g, b, rnd) {
    const v = R.speedNow(g), T = R.TYPES; b.thay = b.thay || new Map();
    const biet = (k, he) => { if (!b.thay.has(k)) b.thay.set(k, g.t + (rnd() < b.miss ? 9 : b.rt * he)); return g.t >= b.thay.get(k); };
    for (const t of g.turns) { if (t.done) continue; if (g.dist >= t.s - R.turnWindow(g) && biet(t, .4 + rnd() * .8) && (!b.khon || t.s - g.dist < R.turnWindow(g) * .45)) R.turnTry(g, t.dir); break; }
    let z = 1e9, dau = -1; for (let i = 0; i < g.obs.length; i++) { const o = g.obs[i]; if (o.z - g.dist > v * (b.rt + .45)) break; if (!o.hit && (o.tier || 0) === g.tier && T[o.type] && o.z > g.dist - .5) { z = o.z; dau = i; break; } }
    let chan = null;
    if (dau >= 0) {
      const row = []; for (let i = dau; i < g.obs.length && g.obs[i].z < z + 1; i++) { const o = g.obs[i]; if (!o.hit && T[o.type] && (o.tier || 0) === g.tier) row.push(o); }
      chan = new Set(row.flatMap(o => o.dyn === 'shark' ? [o.to] : o.dyn === 'neo' ? [o.lane, o.to] : [o.lane]));
      if (chan.has(g.lane) && biet('h' + row[0].row + '|' + g.tier, .5 + rnd() * .7)) { const f = [-1, 0, 1].filter(l => !chan.has(l)).sort((x, y) => Math.abs(x - g.lane) - Math.abs(y - g.lane))[0];
        if (f !== undefined) { if (g.moveT >= 1 && (!b.khon || Math.abs(f - g.lane) > 1 || z - g.dist < v * .24)) R.laneMove(g, Math.sign(f - g.lane)); } else { const o = row.find(x => x.lane === g.lane || x.to === g.lane); if (o && z - g.dist < v * .28) (T[o.type] === 'low' ? R.jump : R.dive)(g); } return; }
    }
    if (g.moveT < 1) return;                                     // rảnh tay: theo ngọc, dốc lên cầu
    const d = g.decks.find(d => d.s0 > g.dist && d.s0 - g.dist < v * 1.2), dich = d ? d.rampLane : (g.obs.find(o => o.type === 'pearl' && !o.hit && (o.tier || 0) === g.tier && o.z > g.dist + .5 && o.z - g.dist < v * (b.rt + .25)) || {lane: g.lane}).lane;
    if (dich !== g.lane) { const s = g.lane + Math.sign(dich - g.lane), k = 'n' + dich + '|' + Math.floor((b.nT || 0)); if (b.nD !== dich) { b.nD = dich; b.nG = g.t + (rnd() < b.miss * 2 ? .5 : 0) + b.rt * (.3 + rnd() * .5); } if (g.t >= b.nG && !(chan && chan.has(s) && z - g.dist < v * .3)) { R.laneMove(g, Math.sign(dich - g.lane)); b.nD = null; } } else b.nD = null;
  }

  /* ---------- sao, mở màn, Vàng ---------- */
  const SAO = {dich: 1, mt: 2, sach: 4}, dem = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1);
  const saoMan = (save, id) => dem(save.man[id] || 0), tongSao = save => Object.values(save.man).reduce((a, b) => a + dem(b), 0);
  const moKhoa = (save, id) => id === 1 || !!((save.man[id - 1] || 0) & 1);      // về đích màn trước là mở, không khóa bằng sao
  const manKe = save => { for (const m of MAN) if (!(save.man[m.id] & 1)) return m.id; const c = MAN.find(m => saoMan(save, m.id) < 3); return c ? c.id : MAN.length; };
  /* Vàng Hành trình: lần nào về đích cũng có công bơi theo độ dài màn, cộng 1 Vàng mỗi sao mới (một lần trong đời; hôm nay chạm trần thì phần sao còn thiếu trả ở lần sau).
     Hết tim khi đã qua nửa đường vẫn được 1, trừ ba màn tập đầu. Săn ngọc theo mốc điểm; buông tay chỉ được khoảng 340 điểm. */
  const vangVe = m => m.L < 700 ? 1 : m.L < 1500 ? 2 : 3, vangThua = (m, dist) => vangVe(m) > 1 && dist >= m.L / 2 ? 1 : 0;
  const SAN_MOC = [{diem: 400, gold: 1}, {diem: 700, gold: 2}, {diem: 1000, gold: 3}, {diem: 1300, gold: 4}];
  const sanVang = d => SAN_MOC.reduce((a, m) => d >= m.diem ? m.gold : a, 0);
  /* gọi một lần khi hết màn (về đích hoặc hết tim) */
  function ketMan(save, g, day) {
    const m = g.man, r = {ve: !!g.xong && !g.over, sao: 0, moi: 0, vang: 0, no: 0, tran: false, mt: doMt(g, m.mt[0]), dat: false}; if (g.daTinh) return r; g.daTinh = true;
    R.rollDay(save, day); save.games++; save.pearls += g.pearls; save.dist += Math.floor(Math.min(g.dist, m.L)); save.near += g.near || 0; r.dat = r.mt >= m.mt[1];
    if (r.ve) { save.ve++; const b = SAO.dich | (r.dat ? SAO.mt : 0) | (g.hits ? 0 : SAO.sach), cu = save.man[m.id] || 0; r.sao = b; r.moi = b & ~cu; save.man[m.id] = cu | b; r.dau = !cu; }
    const cong = r.ve ? vangVe(m) : vangThua(m, g.dist); r.vang = R.traVang(save, cong, day); r.tran = r.vang < cong;
    const no = tongSao(save) - save.manTra; if (r.ve && no > 0) { const v = R.traVang(save, no, day); save.manTra += v; r.vang += v; r.no = no - v; }
    return r;
  }
  function ketSan(save, g, day) { const r = {diem: g.bonus, cu: save.san, moi: false, vang: 0, tran: false}; if (g.daTinh) return r; g.daTinh = true; save.games++; save.pearls += g.pearls; save.dist += Math.floor(g.dist); save.near += g.near || 0; if (g.bonus > save.san) { save.san = g.bonus; r.moi = true; } const muon = sanVang(g.bonus); r.vang = R.traVang(save, muon, day); r.tran = r.vang < muon; return r; }
  return {CHANG, MAN, CHU, chuMt, doMt, dungDuong, moVan, moSan, SAN_T, lai, SAO, dem, saoMan, tongSao, moKhoa, manKe, vangVe, vangThua, SAN_MOC, sanVang, ketMan, ketSan};
});
