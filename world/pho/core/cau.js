/* PHỐ LUMA — câu cá ở bến đêm, thuần logic (Node/Worker), không chạm DOM. Một ngón: giữ lấy đà, thả quăng, phao chìm thì chạm, giữ để thu dây, cá giật thì thả.
 * tao(hạt) → ván câu g; g.nhan(true|false) đặt/nhấc ngón; g.buoc(dt) → các việc vừa xảy ra ['quang','cham nước','rỉa','cắn','giật','được','đứt','tuột','hụt','sợ'].
 * g.pha: cho (chờ quăng) | lay (lấy đà) | bay | doi (đợi cá) | can (cá cắn) | keo | duoc | truot.
 * docLuu(s) → bản lưu sạch · cong(luu, cá, ngày) → {luu, vang}. Mỗi con được điểm, đủ 10 điểm đổi 1 Vàng, trần TRAN Vàng mỗi ngày; hết trần vẫn câu và ghi sổ cá. */
(function (root, lam) { const m = lam(); if (typeof module === 'object' && module.exports) module.exports = m; else root.PhoCau = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const TRAN = 60, DOI = 10, H = 1 / 60;
  /* vung: tỉ lệ gặp ở gần, vừa, xa · suc: sức kéo 0..1 · kg: nhỏ nhất, lớn nhất · diem */
  const CA = [
    { id: 'guppy', ten: 'Cá Bảy Màu', vung: [40, 8, 0], suc: .12, kg: [.05, .2], diem: 2 },
    { id: 'neon', ten: 'Cá Neon', vung: [34, 14, 0], suc: .16, kg: [.03, .12], diem: 2 },
    { id: 'goldfish', ten: 'Cá Vàng', vung: [22, 24, 6], suc: .3, kg: [.2, 1.1], diem: 3 },
    { id: 'betta', ten: 'Cá Betta', vung: [4, 22, 10], suc: .4, kg: [.1, .4], diem: 4 },
    { id: 'angel', ten: 'Cá Thiên Thần', vung: [0, 18, 18], suc: .48, kg: [.3, 1.2], diem: 5 },
    { id: 'koi', ten: 'Cá Koi', vung: [0, 10, 28], suc: .62, kg: [1, 6], diem: 6 },
    { id: 'discus', ten: 'Cá Đĩa', vung: [0, 4, 24], suc: .7, kg: [.5, 2.2], diem: 7 },
    { id: 'arowana', ten: 'Cá Rồng', vung: [0, 0, 12], suc: .88, kg: [3, 12], diem: 10 }
  ];
  const TRA = Object.fromEntries(CA.map(c => [c.id, c])), LOP = { normal: 1, gold: 3, rainbow: 8 };
  const kep = (v, a, b) => v < a ? a : v > b ? b : v;

  function tao(hat) {
    let h = (hat >>> 0) || 1; const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    let du = 0, giu = false, viec = [], ria = 0, so = 0;
    const g = { pha: 'cho', t: 0, luc: 0, xa: 0, vung: 0, cho: 0, ca: null, cang: 0, gan: 0, giat: false, doiGiat: 0, chung: 0, lyDo: '', get giu() { return giu; }, rnd,
      nhan(x) {
        x = !!x; if (x === giu) return; giu = x;
        if (x && g.pha === 'cho') { doi('lay'); g.luc = 0; }
        else if (!x && g.pha === 'lay') { g.xa = kep(g.luc, .06, 1); g.vung = g.xa < .36 ? 0 : g.xa < .74 ? 1 : 2; doi('bay'); viec.push('quang'); }
        else if (x && g.pha === 'doi' && g.t > .25) { if (so++ < 3) { g.cho += 1.3; viec.push('so'); } }
        else if (x && g.pha === 'can') { doi('keo'); g.cang = .32; g.gan = .12; g.giat = false; g.doiGiat = 1.2 + rnd() * .8; g.chung = 0; viec.push('moc'); }
        else if (x && (g.pha === 'duoc' || g.pha === 'truot') && g.t > .7) { doi('cho'); giu = true; }
      },
      buoc(dt) { du += Math.min(dt, .1); viec = viec.slice(); while (du >= H) { du -= H; mot(); } const r = viec; viec = []; return r; },
      thoi() { giu = false; if (g.pha !== 'duoc') doi('cho'); }
    };
    function doi(p) { g.pha = p; g.t = 0; }
    function chonCa() { const v = g.vung, tong = CA.reduce((a, c) => a + c.vung[v], 0); let r = rnd() * tong, c = CA[0]; for (const x of CA) { r -= x.vung[v]; if (r < 0) { c = x; break; } } const l = rnd(), lop = l < .01 ? 'rainbow' : l < .06 ? 'gold' : 'normal', u = Math.pow(rnd(), 1.7); return { id: c.id, lop, kg: Math.round((c.kg[0] + (c.kg[1] - c.kg[0]) * u) * 100) / 100, suc: kep(c.suc + (lop === 'normal' ? 0 : .08) + (u - .4) * .1, .08, .98), diem: c.diem * LOP[lop] }; }
    function truot(vi) { g.lyDo = vi; viec.push(vi); doi('truot'); }
    function mot() {
      g.t += H;
      if (g.pha === 'lay') { const u = (g.t * .85) % 2; g.luc = u < 1 ? u : 2 - u; }
      else if (g.pha === 'bay') { if (g.t > .55 + g.xa * .45) { doi('doi'); g.cho = 1.6 + rnd() * 3; ria = g.cho > 2.6 ? 1 : 0; so = 0; g.ca = chonCa(); viec.push('nuoc'); } }
      else if (g.pha === 'doi') { if (ria && g.t > g.cho * .55) { ria = 0; viec.push('ria'); } if (g.t >= g.cho) { doi('can'); viec.push('can'); } }
      else if (g.pha === 'can') { if (g.t > 1.25 - .35 * g.ca.suc) truot('hut'); }
      else if (g.pha === 'keo') {
        const s = g.ca.suc; g.doiGiat -= H; if (g.doiGiat < 0) { g.giat = !g.giat; g.doiGiat = g.giat ? .5 + s * .6 + rnd() * .3 : 1.1 + (1 - s) * 1.1 + rnd() * .9; if (g.giat) viec.push('giat'); }
        const f = g.giat ? .7 + s * 1.75 : s * .3; g.cang += (giu ? .34 + .8 * f : -(.72 - .22 * f)) * H; if (g.cang <= 0) { g.cang = 0; g.chung += H; } else g.chung = Math.max(0, g.chung - H * 2);
        g.gan += (giu ? (.17 - .055 * s) * (g.cang < .2 ? .55 : 1) * (g.giat ? .25 : 1) : -(g.giat ? .012 + .035 * s : .006)) * H; g.gan = Math.max(0, g.gan);
        if (g.cang >= 1) truot('dut'); else if (g.chung > 1.8) truot('tuot'); else if (g.gan >= 1) { doi('duoc'); viec.push('duoc'); }
      }
    }
    return g;
  }

  const so = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0, moi = () => ({ v: 1, ca: 0, diem: 0, day: '', goldToday: 0, vang: 0, so: {} });
  function docLuu(s) {
    const r = moi(); if (!s || typeof s !== 'object') return r; r.ca = so(s.ca); r.diem = so(s.diem) % DOI; r.vang = so(s.vang); if (typeof s.day === 'string') { r.day = s.day.slice(0, 10); r.goldToday = Math.min(TRAN, so(s.goldToday)); }
    if (s.so && typeof s.so === 'object') for (const c of CA) { const x = s.so[c.id]; if (x && so(x.n)) r.so[c.id] = { n: so(x.n), kg: Number.isFinite(x.kg) ? Math.min(c.kg[1], Math.max(0, x.kg)) : 0, gold: so(x.gold), rainbow: so(x.rainbow) }; } return r;
  }
  const conLai = (luu, ngay) => luu.day === ngay ? Math.max(0, TRAN - luu.goldToday) : TRAN;
  function cong(luu, ca, ngay) {
    const r = docLuu(luu); if (!TRA[ca && ca.id]) return { luu: r, vang: 0, moi: false, kyLuc: false }; if (r.day !== ngay) { r.day = ngay; r.goldToday = 0; }
    const cu = r.so[ca.id] || { n: 0, kg: 0, gold: 0, rainbow: 0 }, moi_ = !cu.n, kyLuc = !moi_ && ca.kg > cu.kg; r.so[ca.id] = { n: cu.n + 1, kg: Math.max(cu.kg, ca.kg), gold: cu.gold + (ca.lop === 'gold'), rainbow: cu.rainbow + (ca.lop === 'rainbow') }; r.ca++;
    let vang = 0; if (r.goldToday < TRAN) { const d = r.diem + ca.diem; vang = Math.min(TRAN - r.goldToday, Math.floor(d / DOI)); r.goldToday += vang; r.vang += vang; r.diem = r.goldToday >= TRAN ? 0 : d % DOI; }
    return { luu: r, vang, moi: moi_, kyLuc };
  }

  /* máy tự câu, dùng cho mô phỏng và bài kiểm. tay: {phan (giây phản xạ), nham (0..1 hay giữ quá tay), xa (0..1)} */
  function mayCau(g, tay) { let cho = 0, y = false, t = 0; return dt => { t += dt; cho -= dt; if (cho > 0) return; const p = g.pha;
    if (p === 'cho') { g.nhan(!g.giu); cho = tay.phan; } else if (p === 'lay') { if (g.luc >= tay.xa - .06 + (g.rnd() - .5) * tay.nham * .5 && g.t > .15) g.nhan(false); }
    else if (p === 'can') { if (g.t > tay.phan * (.7 + g.rnd() * .9)) { g.nhan(false); g.nhan(true); } }
    else if (p === 'keo') { const nen = g.giat ? g.cang < .18 : g.cang < .78 - tay.nham * .1; if (nen !== y || nen !== g.giu) { y = nen; g.nhan(nen); cho = tay.phan * (.6 + g.rnd() * .7); } }
    else if (p === 'duoc' || p === 'truot') { if (g.t > 1.6) { g.nhan(false); g.nhan(true); cho = tay.phan; } } else g.nhan(false); }; }
  return { TRAN, DOI, CA, TRA, LOP, tao, docLuu, conLai, cong, mayCau };
});
