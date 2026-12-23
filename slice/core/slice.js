/* LUMA SLICE — luật thuần: không DOM, không hình. Chạy được trong Node và Worker.
 * Sân rộng 450, trục y hướng LÊN, y = 0 là đáy màn. Gọi step(g, DT) với bước cố định 1/60 giây; vuốt thì gọi slash() từng đoạn rồi endStroke().
 * Mọi chuyện xảy ra được đẩy vào g.ev ({t: 'cut' | 'combo' | 'miss' | ...}); giao diện đọc rồi xóa. Thiết kế: docs/superpowers/specs/2026-12-23-luma-slice-design.md
 * Pha: 'dot' (đang ra quả) → 'trum' (cứ 3 đợt một lần) → 'chon' (chờ pick) → 'dot'… → over. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.SLICE_CORE = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const W = 450, DT = 1 / 60, G = 700, LE = 36;      // LE: quả luôn cách mép màn ít nhất chừng này, để vuốt không chạm vùng Back của điện thoại
  const KHUNG = 26;                                  // hai vạch sáng hai bên: vuốt ngoài khung không cắt
  const TIM = 3, VMIN = 260, VMOI = .35;             // tốc độ vuốt tối thiểu (px/giây) · quả trong một nhát phải cách nhau dưới VMOI giây mới tính chung
  const GAI = {r: 30, bao: .6};                      // cầu gai: bán kính, số giây báo trước khi bay lên
  const MIEN = .8;                                   // vừa mất tim vì rớt quả thì trong MIEN giây rớt thêm không mất nữa

  const VNHANH = 2400;                               // vuốt nhanh từ chừng này và sát tâm thì quả vỡ luôn 4 miếng
  const G_MANH = G * .8, TUOI = .12, MANH_DIEM = 5, BAO = 170;      // mảnh rơi chậm hơn quả nguyên · mảnh mới chưa chém được ngay · bán kính vỡ lan của combo từ 6 quả

  /* tu: đợt đầu tiên xuất hiện · hp: số nhát mới đứt · diem: điểm gốc (mặc định 10) · nhe: rớt không mất tim */
  const QUA = {
    cam:   {ten: 'Cam',        r: 35, tile: 5, tu: 1},
    chanh: {ten: 'Chanh',      r: 30, tile: 4, tu: 1},
    kiwi:  {ten: 'Kiwi',       r: 30, tile: 4, tu: 1},
    dua:   {ten: 'Dưa hấu',    r: 47, tile: 3, tu: 1},
    tao:   {ten: 'Táo',        r: 34, tile: 4, tu: 2},
    dau:   {ten: 'Dâu',        r: 29, tile: 4, tu: 2},
    xoai:  {ten: 'Xoài',       r: 38, tile: 3, tu: 3},
    long:  {ten: 'Thanh long', r: 40, tile: 3, tu: 4},
    xiem:  {ten: 'Dừa',        r: 42, tile: 2, tu: 5, hp: 2, diem: 20},
    phale: {ten: 'Pha lê',     r: 32, tile: .45, tu: 2, diem: 50, nhe: true}
  };
  const TRUM = ['dua', 'xoai', 'long', 'cam'];       // trùm lần lượt là quả nào
  const PHEP = {
    rong: {ten: 'Lưỡi rộng', max: 3, mo: ['Chém sượt cạnh quả vẫn đứt', 'Lưỡi rộng hơn nữa', 'Lưỡi rất rộng']},
    song: {ten: 'Song kiếm', max: 3, mo: ['Thêm một nhát chạy song song', 'Thêm nhát ở cả hai bên', 'Hai nhát phụ vươn xa hơn']},
    hut:  {ten: 'Nam châm',  max: 3, mo: ['Quả ở gần bị hút vào lưỡi dao', 'Hút từ xa hơn', 'Hút rất xa']},
    bang: {ten: 'Băng',      max: 3, mo: ['Cứ 10 quả liên tiếp, chậm lại 1,5 giây', 'Chậm lại 2 giây', 'Chậm lại 2,5 giây']},
    lua:  {ten: 'Lửa',       max: 3, mo: ['Nhát đẹp nổ, cắt quả ở gần', 'Nổ rộng hơn', 'Nổ rất rộng']},
    set:  {ten: 'Sét',       max: 3, mo: ['Nhát 3 quả đánh lan 1 quả', 'Đánh lan 2 quả', 'Đánh lan 3 quả']},
    khien:{ten: 'Khiên',     max: 3, mo: ['Mỗi đợt đỡ 1 lần trúng gai', 'Mỗi đợt đỡ 2 lần', 'Mỗi đợt đỡ 3 lần']},
    luoi: {ten: 'Lưới đỡ',   max: 2, mo: ['Mỗi đợt cứu 1 quả rớt', 'Mỗi đợt cứu 2 quả rớt']},
    mua:  {ten: 'Mưa quả',   max: 3, mo: ['Đầu đợt có thêm 5 quả, rớt không sao', 'Đầu đợt có thêm 8 quả', 'Đầu đợt có thêm 11 quả']},
    phale:{ten: 'Pha lê',    max: 3, mo: ['Mỗi đợt thêm 1 quả pha lê 50 điểm', 'Mỗi đợt thêm 2 quả pha lê', 'Mỗi đợt thêm 3 quả pha lê']},
    trum: {ten: 'Phá trùm',  max: 2, mo: ['Mỗi nhát vào trùm mạnh gấp rưỡi', 'Mỗi nhát vào trùm mạnh gấp đôi']},
    lieu: {ten: 'Liều',      max: 2, mo: ['Còn 1 tim thì điểm gấp đôi', 'Còn 1 tim thì điểm gấp ba']}
  };
  /* ghép đôi: có đủ hai phép (bậc nào cũng được) là tự có thêm đòn */
  const GHEP = {
    hoaloi:   {ten: 'Hỏa lôi',       can: ['lua', 'set'],    mo: 'Sét đánh tới đâu nổ tới đó'},
    thaptu:   {ten: 'Thập tự trảm',  can: ['song', 'rong'],  mo: 'Nhát đẹp chém thêm một đường bắt chéo'},
    hobang:   {ten: 'Hố băng',       can: ['bang', 'hut'],   mo: 'Lúc thời gian chậm, quả bị gom vào giữa'},
    muaphale: {ten: 'Mưa pha lê',    can: ['mua', 'phale'],  mo: 'Đầu đợt có thêm 2 quả pha lê'},
    thanhdong:{ten: 'Gai hóa vàng',  can: ['khien', 'luoi'], mo: 'Khiên đỡ gai thì gai nổ, cắt quả ở gần'},
    loitram:  {ten: 'Lôi trảm',      can: ['trum', 'set'],   mo: 'Cứ 3 nhát vào trùm, sét giáng thêm một đòn'}
  };
  /* votan: 3 tim, có phép, có trùm · ngay: như votan, cả Plaza chung loạt quả · gio: 60 giây, không tim, không phép */
  const CHE_DO = {votan: {ten: 'Vô tận'}, gio: {ten: '60 giây'}, ngay: {ten: 'Thử thách ngày'}}, GIO = 60, GAI_TRU = 5;

  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const kep = (v, a, b) => v < a ? a : v > b ? b : v;

  /* độ khó theo đợt w (từ 1): mọi con số cân bằng nằm ở đây */
  function doKho(w) {
    return {
      dai: 18,                                        // giây ra quả
      gap: Math.max(.6, 2.75 - .15 * w),              // giây giữa hai loạt
      it: Math.min(6, 1 + Math.floor(w / 3)), nhieu: Math.min(9, 1 + Math.floor(w * .5)),
      gai: w < 2 ? 0 : Math.min(.75, .2 + .05 * w),   // xác suất một loạt có cầu gai
      gai2: w < 6 ? 0 : Math.min(.8, .14 * (w - 5)),   // xác suất thêm cầu gai thứ hai
      kieu: w < 2 ? 0 : .5,                             // xác suất loạt có đội hình
      chum: w < 4 ? 0 : Math.min(.45, .07 * (w - 2)),    // xác suất loạt là chùm quanh gai
      sat: w < 3 ? 0 : Math.max(16, 70 - 8 * w),        // cầu gai bay sát quả chừng nào (px)
      don: Math.min(9, 3 + Math.floor(w / 2)),          // số quả của loạt chót
      nhanh: Math.min(5, .88 + .045 * (w - 1) + .1 * Math.max(0, w - 10))       // nhịp thời gian của cả sân
    };
  }

  function newGame(o = {}) {
    const seed = o.seed === undefined ? Math.floor(Math.random() * 2 ** 32) : o.seed;
    const g = {seed, rnd: rng(seed), rndP: rng(seed ^ 0x5bd1e995), rndX: rng(seed ^ 0x2f6e2b1), mode: CHE_DO[o.mode] ? o.mode : 'votan', con: GIO, t: 0, pha: 'dot', w: 0, tw: 0, next: 0, tim: TIM, diem: 0, chuoi: 0, caoChuoi: 0, cat: 0, dep: 0, hut: 0, trumHa: 0,
      qua: [], manh: [], cho: [], echo: [], ev: [], id: 0, phep: {}, chon: null, trum: null, khien: 0, luoi: 0, bong: [], cham: 0, mien: 0, st: null, over: false};
    vaoDot(g); return g;
  }
  const bac = (g, p) => g.phep[p] || 0;
  const coGhep = (g, k) => GHEP[k].can.every(p => bac(g, p) > 0);
  const demGhep = g => g.phep ? Object.keys(GHEP).filter(k => coGhep(g, k)).length : 0;      // số đôi phép đã ghép ra trong ván
  const he = g => 1 + Math.min(4, Math.floor(g.chuoi / 12));      // hệ số ×1 đến ×5
  const lieu = g => g.tim === 1 && g.mode !== 'gio' ? 1 + bac(g, 'lieu') : 1;
  function vaoDot(g) {
    g.w++; g.pha = 'dot'; g.tw = 0; g.next = .5; g.khien = bac(g, 'khien'); g.luoi = bac(g, 'luoi'); g.ev.push({t: 'dot', w: g.w});
    if (g.mode === 'gio') { g.rnd = rng(g.seed); g.bong = []; return; }
    lapLich(g); const m = bac(g, 'mua'), p = bac(g, 'phale');
    if (m) for (let i = 0; i < 2 + 3 * m; i++) them(g, loaiNgau(g, g.rndX), .3 + i * .09);
    for (let i = 0; i < p; i++) them(g, 'phale', 3 + (i + g.rndX()) * 14 / p);
    if (coGhep(g, 'muaphale')) for (let i = 0; i < 2; i++) them(g, 'phale', .7 + i * .35);
  }
  /* quả tặng: rớt không mất tim, né mọi đường gai của đợt; vướng thì ra muộn hơn chút */
  function them(g, loai, cho) {
    const gai = []; for (const L of g.lich) for (const q of L.vat) if (q.loai === 'gai') gai.push(Object.assign({}, q, {cho: L.t + q.cho}));
    let q; for (let i = 0; i < 12; i++) { const c = cho + i * .25, gan = gai.filter(b => Math.abs(b.cho - c) < 3.2); q = nem(g, loai, c, gan, null, g.rndX); if (!gan.length || q.ho > 6) break; }
    q.free = true; g.cho.push(q);
  }

  /* ---------- ném quả ---------- */
  const luc = (q, t) => [q.x + q.vx * t, q.y + q.vy * t - G * t * t / 2];
  /* giây tới lúc rơi khuất đáy */
  const roi = q => (q.vy + Math.sqrt(q.vy * q.vy + 2 * G * (q.y + q.r + 6))) / G;
  /* khoảng hở nhỏ nhất giữa hai đường bay (âm: đè lên nhau), cho là số giây còn chờ. Hai vật cùng rơi thì vị trí tương đối đi thẳng đều, nên tính được chính xác */
  function ho(a, b) {
    const ta = a.cho || 0, tb = b.cho || 0, t0 = Math.max(ta, tb), t1 = Math.min(ta + roi(a), tb + roi(b)); if (t1 <= t0) return 1e9;
    const [ax, ay] = luc(a, t0 - ta), [bx, by] = luc(b, t0 - tb), px = ax - bx, py = ay - by, vx = a.vx - b.vx, vy = (a.vy - G * (t0 - ta)) - (b.vy - G * (t0 - tb)), vv = vx * vx + vy * vy, t = vv ? kep(-(px * vx + py * vy) / vv, 0, t1 - t0) : 0;
    return Math.hypot(px + vx * t, py + vy * t) - a.r - b.r;
  }
  const bay = (q, t) => { q.x += q.vx * t; q.y += q.vy * t - G * t * t / 2; q.vy -= G * t; };
  /* thử vài đường bay, lấy đường thoáng nhất. Số lần gọi rnd cố định để cùng hạt giống ra cùng loạt quả */
  function nem(g, loai, cho, ne, tu, rnd = g.rnd, sat = 0) {      // sat > 0 (cầu gai): trong các đường không đè quả, chọn đường hở gần sat px nhất, để người chơi phải chọn hướng chém
    const r = loai === 'gai' ? GAI.r : QUA[loai].r, lo = LE + r, hi = W - LE - r; let hay = null, hm = -1e9, hd = -1e9;
    for (let i = 0; i < 12; i++) {
      const xs = lo + rnd() * (hi - lo), xe = kep(xs + (rnd() - .5) * 300, lo, hi), h = 430 + rnd() * 210 + r, vy = Math.sqrt(2 * G * h);
      const q = {loai, r, x: xs, y: -r, vx: 0, vy, cho}; q.vx = (xe - xs) / roi(q);
      if (tu) { q.x = tu.x; q.y = tu.y; q.vy = 260 + rnd() * 260; q.vx = (xe - tu.x) / roi(q); }
      const m = ne.length ? Math.min(...ne.map(b => ho(q, b))) : 0, d = sat && m > 10 ? 1e6 - Math.abs(m - sat) : m; if (d > hd) { hd = d; hm = m; hay = q; }
    }
    hay.vr = (rnd() - .5) * 5; hay.id = ++g.id; hay.ho = hm; return hay;
  }
  /* kiểu ném có chủ ý, để cả nhóm chém được bằng một nhát. Trả về [{x0, x1: chỗ bay lên và rơi xuống, 0 đến 1 trong lề; h: độ cao đỉnh; cho: trễ}] */
  const KIEU = {
    hang: (n, a) => dan(n, i => ({x0: .5 + (i - (n - 1) / 2) * .19, h: 520 + a * 90})),                                                     // hàng ngang: vuốt ngang
    quat: (n, a) => dan(n, i => { const k = i / (n - 1) - .5; return {x0: .5 + k * .3, x1: .5 + k * 1.7, h: 610 - Math.abs(k) * 190}; }),      // quạt xòe từ giữa: vuốt vòng cung
    cot:  (n, a) => dan(Math.min(4, n), (i, m) => ({x0: .12 + a * .76, h: 450 + i * 190 / (m - 1)})),                                        // cột: vuốt dọc
    duoi: (n, a) => dan(n, i => ({x0: a < .5 ? .04 : .96, x1: a < .5 ? .96 : .04, h: 570, cho: i * .13})),                                    // đuổi nhau thành chuỗi: vuốt theo vòng cung
    giao: (n, a) => dan(n, i => ({x0: i % 2 ? .97 : .03, x1: i % 2 ? .2 : .8, h: 480 + (i >> 1) * 70, cho: (i >> 1) * .1}))                    // hai bên bay chéo qua nhau: chờ lúc gặp ở giữa
  };
  const dan = (n, f) => Array.from({length: n}, (_, i) => f(i, n));
  function nemKieu(g, loai, k) {
    const r = loai === 'gai' ? GAI.r : QUA[loai].r, lo = LE + r, hi = W - LE - r, cho = x => lo + kep(x, 0, 1) * (hi - lo), q = {loai, r, x: cho(k.x0), y: -r, vx: 0, vy: Math.sqrt(2 * G * (k.h + r)), cho: k.cho || 0};
    q.vx = (cho(k.x1 === undefined ? k.x0 : k.x1) - q.x) / roi(q); q.vr = (g.rnd() - .5) * 5; q.id = ++g.id; return q;
  }
  function loaiNgau(g, rnd = g.rnd) { const w = g.mode === 'gio' ? 9 : g.w, ds = Object.keys(QUA).filter(k => QUA[k].tu <= w); let x = rnd() * ds.reduce((a, k) => a + QUA[k].tile, 0); for (const k of ds) if ((x -= QUA[k].tile) < 0) return k; return 'cam'; }
  /* soạn một loạt ở giờ t. bong: đường bay của mọi vật đã ném trong đợt, kể cả vật đã bị chém, để việc né nhau không phụ thuộc người chơi */
  function soanLoat(g, w, t, don) {
    const d = doKho(w), n = don ? d.don : d.it + Math.floor(g.rnd() * (d.nhieu - d.it + 1)), sole = g.rnd() < .35 ? .22 : .07;      // loạt so le hoặc tung cùng lúc (dễ chém một nhát nhiều quả)
    g.bong = g.bong.filter(b => b.tb + roi(b) > t); const gan = b => Object.assign({}, b, {cho: b.tb - t}), L = {t, vat: [], bao: [], don: !!don};
    const ne = g.bong.map(gan), gai = ne.filter(b => b.gai);
    const tung = q => { const b = {x: q.x, y: q.y, vx: q.vx, vy: q.vy, r: q.r, gai: q.loai === 'gai', tb: t + q.cho}; g.bong.push(b); ne.push(gan(b)); L.vat.push(q); };
    const a = g.rnd(), c = g.rnd(), ten = Object.keys(KIEU).slice(0, w < 3 ? 2 : 5), e = g.rnd(); let da = 0;
    /* chùm quanh gai: gai ở giữa, quả kèm hai bên và bay song song, phải chém từng quả chứ không vuốt ngang */
    if (!don && n >= 2 && e < d.chum) {
      const cho = (GAI.bao + .02 + g.rnd() * .3) * d.nhanh, s = nemKieu(g, 'gai', {x0: .3 + a * .4, h: 500 + c * 90, cho});
      if (!ne.length || Math.min(...ne.map(b => ho(s, b))) > 10) {
        const ben = [-1, 1].map(h => { const q = nemKieu(g, loaiNgau(g), {x0: .5, h: 500 + c * 90, cho}); q.x = s.x + h * (GAI.r + q.r + 24); q.y = s.y; q.vy = s.vy; q.vx = s.vx; return q; });
        if (ben.every(q => q.x - q.r >= LE && q.x + q.r <= W - LE && gai.every(b => ho(q, b) > 6))) { tung(s); gai.push(ne[ne.length - 1]); L.bao.push({x: s.x, trong: s.cho / d.nhanh}); ben.forEach(tung); da = 2; }
      }
    } else if (n >= 3 && (don || e < d.chum + d.kieu)) {
      const ks = KIEU[ten[Math.floor(c * ten.length)]](Math.min(n, 5), a);
      for (const k of ks) { const q = nemKieu(g, loaiNgau(g), k); if (gai.every(b => ho(q, b) > 6)) tung(q); } da = ks.length;
    }
    for (let i = da; i < n; i++) { const q = nem(g, loaiNgau(g), (da ? .3 : 0) + (i - da) * sole, gai); if (!gai.length || q.ho > 6) tung(q); }      // quả nào cũng đè đường gai thì bớt quả đó
    for (const p of [d.gai, d.gai2]) {
      const co = g.rnd() < p, s = nem(g, 'gai', (GAI.bao + .02 + g.rnd() * .3) * d.nhanh, ne, null, g.rnd, d.sat);
      if (co && s.ho > 10) { tung(s); L.bao.push({x: s.x, trong: s.cho / d.nhanh}); }      // không có đường bay thoáng thì thôi, không bao giờ để gai che quả
    }
    return L;
  }
  /* soạn sẵn cả đợt lúc vào đợt: ai chơi cũng gặp đúng loạt này, và quả tặng biết trước mọi đường gai để né. Mỗi đợt một bộ số riêng (Thử thách ngày cần vậy) */
  function lapLich(g) {
    const d = doKho(g.w); g.rnd = rng(g.seed + g.w * 0x9E3779B1); g.bong = []; g.lich = []; g.lichW = g.w;
    /* hình cung của đợt: mở nhẹ, giữa dồn, chót là một loạt lớn */
    for (let t = .5; t < d.dai - 2.4; t += d.gap * (t < 4 ? 1.2 : t > 10 ? .85 : 1)) g.lich.push(soanLoat(g, g.w, t));
    g.lich.push(soanLoat(g, g.w, d.dai - .3, true));
  }
  function raLoat(g) {
    let L; if (g.mode === 'gio') { L = soanLoat(g, g.w, g.next); g.next += doKho(g.w).gap; } else { if (g.lichW !== g.w) lapLich(g); L = g.lich.shift(); g.next = g.lich.length ? g.lich[0].t : 1e9; if (!L) return; }
    for (const q of L.vat) { q.cho -= g.tw - L.t; g.cho.push(q); }
    for (const b of L.bao) g.ev.push({t: 'bao', x: b.x, trong: b.trong});
  }

  /* ---------- một bước ---------- */
  function step(g, dt = DT) {
    if (g.over || g.pha === 'chon') return;
    const d = doKho(g.w); let ds = dt * d.nhanh;
    if (g.cham > 0) { g.cham -= dt; ds *= .38; if (g.cham <= 0) g.ev.push({t: 'hetCham'}); }
    if (g.mode === 'gio') { g.con -= dt; g.w = 3 + Math.floor((GIO - g.con) / 9); if (g.con <= 0) return hetGio(g); }
    g.t += dt; g.mien = Math.max(0, g.mien - dt);
    if (g.st && g.st.n && g.t - g.st.tc > VMOI) dongCombo(g, g.st);
    for (let i = g.echo.length - 1; i >= 0; i--) { const e = g.echo[i]; if ((e.cho -= dt) <= 0) { g.echo.splice(i, 1); g.ev.push({t: 'echo', x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1}); quet(g, e.x0, e.y0, e.x1, e.y1, null); } }
    for (let i = g.cho.length - 1; i >= 0; i--) { const q = g.cho[i]; if ((q.cho -= ds) <= 0) { g.cho.splice(i, 1); const x = q.x; bay(q, -q.cho - ds); q.cho = 0; g.qua.push(q);      // lùi phần giờ chờ dư, để đường bay đúng như lúc đã tính
      g.ev.push({t: 'ra', id: q.id, loai: q.loai, x}); } }
    for (let i = g.qua.length - 1; i >= 0; i--) {
      const q = g.qua[i]; bay(q, ds);
      if (q.y < -q.r - 6 && q.vy < 0) { g.qua.splice(i, 1); if (q.loai !== 'gai' && !doLuoi(g, q)) rot(g, q); if (g.over) return; }
    }
    bayManh(g, g.cham > 0 ? dt * .4 : dt);
    if (g.cham > 0 && coGhep(g, 'hobang')) for (const q of g.qua) if (q.loai !== 'gai' && q.y > 0) { const k = Math.min(1, dt * 2.6); q.x += (W / 2 - q.x) * k; q.y += (430 - q.y) * k * .6; q.vy *= 1 - k; giuTrong(q); }
    if (g.pha === 'dot') {
      g.tw += ds;
      if (g.lich && g.lich.length === 1 && g.lich[0].don && !g.lich[0].bao1 && g.lich[0].t - g.tw < .9 * d.nhanh) { g.lich[0].bao1 = true; g.ev.push({t: 'don'}); }
      if (g.tw < d.dai + .1 || g.mode === 'gio') { if (g.tw >= g.next) raLoat(g); }
      else if (!g.qua.length && !g.cho.length && !g.manh.length) g.w % 3 === 0 ? vaoTrum(g) : vaoChon(g);
    } else if (g.pha === 'trum') {
      const b = g.trum; b.vao = Math.min(1, b.vao + dt * 2.2); if (b.vao >= 1 && b.hp > 0) netTrum(g, b, dt);
      if (b.vao >= 1 && b.hp > 0 && (b.con -= dt) <= 0) { b.hp = -1; g.ev.push({t: 'trumThoat'}); }
      if (b.hp <= 0 && !g.qua.length && !g.cho.length && !g.manh.length && (b.nghi += dt) > .7) { g.trum = null; vaoChon(g); }
    }
  }
  function hetGio(g) { g.con = 0; if (g.st) dongCombo(g, g.st); g.over = true; g.ev.push({t: 'het', gio: true}); }
  function doLuoi(g, q) { if (q.free || QUA[q.loai].nhe || !g.luoi) return false; g.luoi--; q.y = -q.r; q.vy = 820; q.vx = (W / 2 - q.x) * .25; q.nay = true; g.qua.push(q); g.ev.push({t: 'luoi', x: q.x}); return true; }
  function rot(g, q) {
    if (q.free || QUA[q.loai].nhe) { g.ev.push({t: 'rotFree', x: q.x}); return; }
    g.hut++; g.chuoi = 0; const mat = g.mien <= 0 && g.mode !== 'gio'; g.ev.push({t: 'miss', x: q.x, mat});
    if (mat) { g.mien = MIEN; matTim(g, 'rot'); }
  }
  function matTim(g, vi) {
    if (g.mode === 'gio') { g.con = Math.max(.01, g.con - GAI_TRU); g.ev.push({t: 'truGio', giay: GAI_TRU}); return; }
    g.tim--; g.ev.push({t: 'tim', tim: g.tim, vi}); if (g.tim <= 0) { if (g.st) dongCombo(g, g.st); g.over = true; g.ev.push({t: 'het'}); } }

  /* ---------- trùm ---------- */
  /* mỗi trùm một nết; số là giây có để hạ. dua: đứng yên · xoai: lắc ngang · long: chốc chốc xòe vảy, lúc đó chém không ăn · cam: bóc ba lớp, càng bóc càng nhỏ và nhanh */
  const NET = {dua: 5, xoai: 5.5, long: 7, cam: 6.5}, XOE = {ky: 2.1, dai: .8}, LOP = [{r: 92, bien: 0, v: 0}, {r: 76, bien: 70, v: 2.2}, {r: 60, bien: 105, v: 3}];
  function netTrum(g, b, dt) {
    b.tt += dt;
    if (b.loai === 'xoai') b.x = W / 2 + Math.sin(b.tt * 2.1) * 92;
    else if (b.loai === 'long') { const x = b.tt % XOE.ky > XOE.ky - XOE.dai; if (x && !b.xoe) g.ev.push({t: 'trumXoe', x: b.x, y: b.y}); b.xoe = x; }
    else if (b.loai === 'cam') {
      const lop = b.hp > b.max * 2 / 3 ? 0 : b.hp > b.max / 3 ? 1 : 2; if (lop > b.lop) { b.lop = lop; b.tl = 0; g.ev.push({t: 'trumBoc', loai: b.loai, lop, x: b.x, y: b.y}); }
      const L = LOP[b.lop]; b.r += (L.r - b.r) * Math.min(1, dt * 12); b.tl = (b.tl || 0) + dt; b.x += (W / 2 + Math.sin(b.tl * L.v) * L.bien - b.x) * Math.min(1, dt * 10);
    }
  }
  function vaoTrum(g) { const k = g.w / 3, hp = 12 + 3 * k, loai = TRUM[(k - 1) % TRUM.length]; g.pha = 'trum'; g.trum = {loai, k, x: W / 2, y: 430, r: 92, hp, max: hp, con: NET[loai], con0: NET[loai], tt: 0, lop: 0, xoe: false, vao: 0, nghi: 0, di: 0}; g.ev.push({t: 'trum', k, loai: g.trum.loai}); }
  function danhTrum(g, x0, y0, x1, y1) {
    const b = g.trum; if (!b || b.hp <= 0 || b.vao < 1) return;
    if (cach(b.x, b.y, x0, y0, x1, y1) > b.r) return;
    if (b.xoe) { if (g.t - (b.tDo || 0) > .25) { b.tDo = g.t; g.ev.push({t: 'trumDo', x: (x0 + x1) / 2, y: (y0 + y1) / 2}); } return; }
    b.di += Math.hypot(x1 - x0, y1 - y0); let n = 0;
    while (b.di >= 105 && b.hp > 0) { b.di -= 105; b.hp = Math.max(0, b.hp - 1 - .5 * bac(g, 'trum')); n++; g.diem += 10 * lieu(g); g.ev.push({t: 'trumTrung', x: (x0 + x1) / 2, y: (y0 + y1) / 2, goc: Math.atan2(y1 - y0, x1 - x0), hp: b.hp / b.max, loai: b.loai});
      b.nhat = (b.nhat || 0) + 1; if (b.nhat % 3 === 0 && b.hp > 0 && coGhep(g, 'loitram')) { b.hp = Math.max(0, b.hp - 1); g.diem += 10 * lieu(g); g.ev.push({t: 'set', x0: b.x + 40, y0: b.y + 300, x1: b.x, y1: b.y}); } }
    if (n && b.hp <= 0) {
      g.trumHa++; g.diem += 100 * he(g); const hoi = g.tim < TIM && b.k % 2 === 1; if (hoi) g.tim++;      // hạ trùm thứ 1, 3, 5… mới hồi tim, để tay giỏi không chơi mãi
     
      g.ev.push({t: 'trumVo', x: b.x, y: b.y, hoi, tim: g.tim});
      for (let i = 0; i < 9; i++) { const q = nem(g, loaiNgau(g, g.rndX), .05 + i * .03, [], b, g.rndX); q.free = true; g.cho.push(q); }
    }
  }

  /* ---------- chọn phép ---------- */
  function vaoChon(g) {
    if (g.w <= 3 && g.tim < TIM) { g.tim++; g.ev.push({t: 'hoi', tim: g.tim}); }      // ba đợt đầu nương tay: qua đợt được hồi 1 tim
    const co = Object.keys(PHEP).filter(p => bac(g, p) < PHEP[p].max), ra = [];
    while (ra.length < 3 && co.length) ra.push(co.splice(Math.floor(g.rndP() * co.length), 1)[0]);
    g.echo.length = 0; if (g.st) dongCombo(g, g.st); g.manh.length = 0; if (g.cham > 0) { g.cham = 0; g.ev.push({t: 'hetCham'}); }
    if (!ra.length) return vaoDot(g);
    g.pha = 'chon'; g.chon = ra; g.ev.push({t: 'chon', ds: ra.map(p => ({id: p, bac: bac(g, p) + 1}))});      // ghép đôi: giao diện tự tra GHEP
  }
  function pick(g, i) { if (g.pha !== 'chon' || !g.chon[i]) return false; const p = g.chon[i], truoc = Object.keys(GHEP).filter(k => coGhep(g, k)); g.phep[p] = bac(g, p) + 1; g.chon = null; g.st = null; vaoDot(g);
    for (const k in GHEP) if (coGhep(g, k) && !truoc.includes(k)) g.ev.push({t: 'ghep', id: k}); return true; }

  /* ---------- chém ---------- */
  function cach(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy, t = l ? kep(((px - x0) * dx + (py - y0) * dy) / l, 0, 1) : 0; return Math.hypot(px - x0 - dx * t, py - y0 - dy * t); }
  /* một đoạn vuốt dài dt giây. Đoạn nằm ngoài khung chém (sát mép) không tính */
  function slash(g, x0, y0, x1, y1, dt) {
    if (g.over || g.pha === 'chon') return;
    const l = Math.hypot(x1 - x0, y1 - y0); if (!l) return;
    dt = Math.max(dt, .004); const wx = (x1 - x0) / dt, wy = (y1 - y0) / dt; if (!g.st) g.st = {wx: 0, wy: 0, v: 0, n: 0, tc: 0, dx: 0, dy: 0, zap: false, gai: false};
    const s = g.st; s.wx = s.wx * .55 + wx * .45; s.wy = s.wy * .55 + wy * .45; s.v = Math.hypot(s.wx, s.wy);      // làm mượt theo véc-tơ: ngón đè yên mà cảm ứng rung thì triệt tiêu nhau
    s.dx = s.dx * .5 + (x1 - x0); s.dy = s.dy * .5 + (y1 - y0);      // hướng chém: làm mượt theo vài đoạn gần nhất
    if (s.v < VMIN) return;
    if (Math.max(x0, x1) < KHUNG || Math.min(x0, x1) > W - KHUNG) return;
    const kh = bac(g, 'hut');
    if (kh) for (const q of g.qua) { if (q.loai === 'gai') continue; const c = cach(q.x, q.y, x0, y0, x1, y1), tam = q.r + 26 + 26 * kh; if (c < tam && c > q.r * .5) { const k = Math.min(1, dt * (9 + 4 * kh)); q.x = kep(q.x + (x1 - q.x) * k, LE + q.r, W - LE - q.r); q.y += (y1 - q.y) * k; giuTrong(q); } }
    danhTrum(g, x0, y0, x1, y1);
    chemManh(g, x0, y0, x1, y1, s);      // trước quét: mảnh vừa sinh ra ở đoạn này chưa bị chém luôn
    quet(g, x0, y0, x1, y1, s);
    const k = bac(g, 'song');
    if (k && g.pha !== 'chon') { const xa = k > 2 ? 66 : 46, m = Math.hypot(s.dx, s.dy) || 1, nx = -s.dy / m * xa, ny = s.dx / m * xa; for (const h of k > 1 ? [1, -1] : [1]) g.echo.push({cho: .11, x0: x0 + nx * h, y0: y0 + ny * h, x1: x1 + nx * h, y1: y1 + ny * h}); }
  }
  /* sau khi bị hút: chỉnh vận tốc ngang để lúc rơi xuống quả vẫn ở trong lề */
  function giuTrong(q) { const t = (q.vy + Math.sqrt(Math.max(0, q.vy * q.vy + 2 * G * (q.y + q.r)))) / G; if (t > .01) q.vx = (kep(q.x + q.vx * t, LE + q.r, W - LE - q.r) - q.x) / t; }
  function quet(g, x0, y0, x1, y1, s) {
    const noi = 9 * bac(g, 'rong');
    for (let i = g.qua.length - 1; i >= 0; i--) {
      const q = g.qua[i]; if (!q) continue;
      if (q.loai === 'gai') {
        if (!s || q.da || cach(q.x, q.y, x0, y0, x1, y1) > q.r * .72) continue;      // vùng trúng gai nhỏ hơn hình; nhát phụ không trúng gai
        q.da = true; g.qua.splice(i, 1); g.ev.push({t: 'gai', x: q.x, y: q.y, id: q.id, do: g.khien > 0});
        if (g.khien > 0) { g.khien--; if (coGhep(g, 'thanhdong')) { noLan(g, q.x, q.y, 150, s); i = Math.min(i, g.qua.length); } continue; }
        g.chuoi = 0; matTim(g, 'gai'); if (g.over) return; continue;
      }
      if (cach(q.x, q.y, x0, y0, x1, y1) > q.r * .92 + noi) { if (s && q.ke === s) q.ke = null; continue; }
      if (s && q.ke === s) continue;      // dừa vừa nứt: ngón phải rời quả rồi mới tính nhát hai
      const dx = s ? s.dx : x1 - x0, dy = s ? s.dy : y1 - y0, l = Math.hypot(dx, dy) || 1, lech = ((q.x - x1) * dy - (q.y - y1) * dx) / l;      // tâm quả lệch đường chém bao nhiêu
      cat(g, q, Math.atan2(dy, dx), lech, s, s ? 'tay' : 'phu');
    }
  }
  function cat(g, q, goc, lech, s, boi) {
    const i = g.qua.indexOf(q), Q = QUA[q.loai]; if (i < 0) return;
    if (Q.hp > 1 && !q.nut) { q.nut = g.t; q.ke = s; g.ev.push({t: 'nut', id: q.id, loai: q.loai, x: q.x, y: q.y, goc, lech}); return; }      // dừa: nhát đầu chỉ nứt
    if (q.nut && g.t - q.nut < .13) return;
    g.qua.splice(i, 1);
    const dep = boi === 'tay' && Math.abs(lech) < q.r * .24; g.cat++; g.chuoi++; g.caoChuoi = Math.max(g.caoChuoi, g.chuoi);
    let d = Q.diem || 10; if (dep) { d += 5; g.dep++; } d *= he(g) * lieu(g); g.diem += d;
    const vo = !!(s && boi === 'tay' && dep && s.v >= VNHANH), ho = {so: vo ? 4 : 2, max: q.loai === 'dua' || q.loai === 'long' ? 6 : 4};
    const nua = [1, -1].map(d => manhMoi(g, q, q.loai, q.r * .62, goc, d, ho, s)), ra = vo ? nua.flatMap(m => [1, -1].map(d => manhMoi(g, m, q.loai, q.r * .5, goc + Math.PI / 2, d, ho, s))) : nua;
    g.manh.push(...ra); if (vo) g.diem += 2 * MANH_DIEM * he(g) * lieu(g);
    g.ev.push({t: 'cut', manh: ra.map(m => m.id), vo, id: q.id, loai: q.loai, x: q.x, y: q.y, vx: q.vx, vy: q.vy, r: q.r, goc, lech, dep, boi, diem: d, chuoi: g.chuoi, he: he(g)});
    if (s) { if (s.n && g.t - s.tc > VMOI) dongCombo(g, s); if (!s.n) s.sx = s.sy = s.m = 0; s.n++; s.m++; s.sx += q.x; s.sy += q.y; s.tc = g.t; s.x = q.x; s.y = q.y; }
    const b = bac(g, 'bang'), l = bac(g, 'lua'), z = bac(g, 'set');
    if (b && g.chuoi % 10 === 0) { g.cham = 1 + .5 * b; g.ev.push({t: 'cham', giay: g.cham}); }
    if (l && dep) noLan(g, q.x, q.y, 85 + 35 * l, s);
    if (dep && coGhep(g, 'thaptu')) { const nx = -Math.sin(goc) * 110, ny = Math.cos(goc) * 110; g.echo.push({cho: .08, x0: q.x - nx, y0: q.y - ny, x1: q.x + nx, y1: q.y + ny}); }
    if (z && s && s.n >= 3 && !s.zap) { s.zap = true; const gan = g.qua.filter(o => o.loai !== 'gai').sort((a, c) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(c.x - q.x, c.y - q.y)).slice(0, z); for (const o of gan) { g.ev.push({t: 'set', x0: q.x, y0: q.y, x1: o.x, y1: o.y}); if (cat(g, o, 1.2, 0, null, 'set')) { s.n++; if (coGhep(g, 'hoaloi')) noLan(g, o.x, o.y, 80, s); } } }
    return true;
  }
  function noLan(g, x, y, R, s) { g.ev.push({t: 'no', x, y, r: R}); for (const o of g.qua.slice()) if (o.loai !== 'gai' && Math.hypot(o.x - x, o.y - y) < R + o.r * .5 && cat(g, o, Math.atan2(o.y - y, o.x - x) + Math.PI / 2, 0, null, 'lua') && s) s.n++; }
  /* ---------- mảnh quả đang bay: ngón tay chém tiếp được ---------- */
  function manhMoi(g, q, loai, r, goc, d, ho, s) {
    const nx = -Math.sin(goc) * d, ny = Math.cos(goc) * d;
    return {id: ++g.id, loai, r, ho, ke: s, t: g.t, x: q.x + nx * r * .7, y: q.y + ny * r * .7, vx: kep((q.vx || 0) * .4 + nx * 85 + Math.cos(goc) * 50, -120, 120), vy: Math.max((q.vy || 0) * .3, -60) + ny * 85 + Math.sin(goc) * 50 + 110};
  }
  function bayManh(g, dt) { for (let i = g.manh.length - 1; i >= 0; i--) { const m = g.manh[i]; m.x += m.vx * dt; m.y += m.vy * dt - G_MANH * dt * dt / 2; m.vy -= G_MANH * dt; if (m.y < -m.r && m.vy < 0) g.manh.splice(i, 1); } }
  function chemManh(g, x0, y0, x1, y1, s) {
    for (let i = g.manh.length - 1; i >= 0; i--) {
      const m = g.manh[i];
      if (cach(m.x, m.y, x0, y0, x1, y1) > m.r + 9 * bac(g, 'rong')) { if (m.ke === s) m.ke = null; continue; }
      if (m.ke === s || g.t - m.t < TUOI || m.ho.so >= m.ho.max) continue;      // ngón phải rời mảnh rồi mới tính nhát mới
      const l = Math.hypot(s.dx, s.dy) || 1, lech = ((m.x - x1) * s.dy - (m.y - y1) * s.dx) / l, goc = Math.atan2(s.dy, s.dx);
      const hai = [1, -1].map(d => manhMoi(g, m, m.loai, m.r * .78, goc, d, m.ho, s)); g.manh.splice(i, 1, ...hai); m.ho.so++;
      const diem = MANH_DIEM * he(g) * lieu(g); g.diem += diem;
      g.ev.push({t: 'manh', id: m.id, manh: hai.map(h => h.id), loai: m.loai, x: m.x, y: m.y, r: m.r, goc, lech, so: m.ho.so, diem});
    }
  }
  /* ---------- sổ lưu và Vàng ---------- */
  const TRAN = 100;
  /* mốc điểm cho 1, 2, 3… Vàng; Thử thách ngày trả gấp đôi Vô tận, một lần mỗi ngày, tối đa 6 */
  const MOC = {votan: [150, 1800, 6500, 16000, 45000, 110000], gio: [500, 2000, 6500, 12000]};
  const hatNgay = day => { let h = 2166136261; for (const c of 'slice' + day) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const so0 = v => { v = Math.floor(Number(v)); return v > 0 && v < 1e15 ? v : 0; };
  function normalizeSave(o) { o = o && typeof o === 'object' ? o : {}; const n = o.ngay || {}, v = o.vang || {}; return {v: 2, cao: so0(o.cao), gio: so0(o.gio), dot: so0(o.dot), van: so0(o.van), qua: so0(o.qua), trum: so0(o.trum), ghep: so0(o.ghep), hoc: !!o.hoc, ngay: {d: String(n.d || ''), diem: so0(n.diem), mo: !!n.mo}, vang: {d: String(v.d || ''), n: so0(v.n)}, tong: so0(o.tong)}; }
  const conNgay = (sv, day) => sv.ngay.d !== day;                 // hôm nay còn lượt Thử thách ngày không
  const moNgay = (sv, day) => conNgay(sv, day) && !!(sv.ngay = {d: day, diem: 0, mo: true});      // vào ván là mất lượt, bỏ dở cũng vậy
  const vangHomNay = (sv, day) => sv.vang.d === day ? sv.vang.n : 0;
  function vangCua(mode, diem) { const n = (MOC[mode] || MOC.votan).filter(m => diem >= m).length; return mode === 'ngay' ? Math.min(6, n * 2) : n; }
  /* chốt ván vào sổ. Trả {vang, tran: đã chạm trần ngày, moi: kỷ lục mới, tiep: điểm của mốc Vàng kế tiếp hoặc 0} */
  function chot(sv, g, day) {
    const m = g.mode, k = m === 'gio' ? 'gio' : 'cao', moi = m !== 'ngay' && g.diem > sv[k]; sv.van++; sv.qua += g.cat; sv.trum += g.trumHa; sv.ghep += demGhep(g); if (m !== 'gio') sv.dot = Math.max(sv.dot, g.w);
    if (m !== 'ngay') sv[k] = Math.max(sv[k], g.diem);
    let n = vangCua(m, g.diem); if (m === 'ngay') { if (!conNgay(sv, day) && !sv.ngay.mo) n = 0; else sv.ngay = {d: day, diem: g.diem, mo: false}; }
    if (sv.vang.d !== day) sv.vang = {d: day, n: 0}; const tra = Math.max(0, Math.min(n, TRAN - sv.vang.n)); sv.vang.n += tra; sv.tong += tra;
    return {vang: tra, tran: sv.vang.n >= TRAN, moi, tiep: (MOC[m] || MOC.votan).find(x => g.diem < x) || 0};
  }
  function dongCombo(g, s) {
    const n = s.n; s.n = 0; s.zap = false; if (n < 3) return;
    const cx = s.sx / s.m, cy = s.sy / s.m;      // vỡ lan quanh giữa nhóm quả vừa chém, không phải quả cuối
    const d = 10 * n * he(g) * lieu(g); g.diem += d; g.ev.push({t: 'combo', n, diem: d, x: s.x, y: s.y});
    if (n >= 6 && (g.mode === 'gio' ? g.con > 0 : g.tim > 0)) for (const o of g.qua.slice()) if (o.loai !== 'gai' && Math.hypot(o.x - cx, o.y - cy) < BAO) cat(g, o, Math.atan2(o.y - cy, o.x - cx) + Math.PI / 2, 0, null, 'bao');
  }
  function endStroke(g) { if (g.st) dongCombo(g, g.st); g.st = null; }

  return {W, DT, G, LE, KHUNG, TIM, GAI, QUA, PHEP, GHEP, coGhep, TRUM, CHE_DO, GIO, MOC, TRAN, hatNgay, normalizeSave, conNgay, moNgay, vangHomNay, vangCua, chot, lieu, doKho, newGame, step, slash, endStroke, pick, he, bac, cach};
});
