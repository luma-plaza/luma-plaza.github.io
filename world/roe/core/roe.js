/* LUMA ROE — luật bắn trứng cá (thuần logic, có hạt giống, không chạm DOM; chạy được trong Node).
 * Sân 450 × 640 đơn vị, gốc trên trái. Bàn trứng 10 cột so le; g.y = độ cao hàng đầu, tăng dần là đàn trứng hạ xuống.
 * Mọi thay đổi đi qua step/shoot/swap/useSkill/push; việc xảy ra ghi vào g.ev để phần vẽ lấy ra diễn. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.ROE_CORE = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const W = 450, H = 640, R = 21, D = 42, COLS = 10, RH = D * Math.sqrt(3) / 2, X0 = (W - (COLS * D + R)) / 2 + R;
  const LINE = 500, SX = W / 2, SY = 588, V = 1250, DT = 1 / 120, XMIN = X0, XMAX = W - X0, HIT = D * .83;
  const MIN_A = 9 * Math.PI / 180, DEM = -330;                                  // góc bắn thấp nhất; vô tận luôn dựng sẵn trứng tới độ cao này (che kín màn dài)
  const DA = 9;                                                                 // mã trứng đá
  const CHO = 2, DANH = 60;                                                     // giây còn lại khi chạm vạch; số trứng nở mỗi cấp
  const DAILY_GOLD_CAP = 100;

  /* ---------- kỹ năng theo cá nuôi ở Reef: bấm để dùng; need = số trứng phải nở để đầy ---------- */
  const PERKS = {
    none:     {name: 'Cá mặc định',   text: 'Không có kỹ năng'},
    guppy:    {name: 'Cá Bảy Màu',    text: 'Viên kế tiếp hợp mọi màu', need: 38},
    goldfish: {name: 'Cá Vàng',       text: '10 giây điểm gấp đôi', need: 100},
    neon:     {name: 'Cá Neon',       text: 'Viên kế tiếp nhuộm các trứng quanh nó cùng màu', need: 24},
    betta:    {name: 'Cá Betta',      text: 'Viên kế tiếp nổ một vùng rộng', need: 55},
    angel:    {name: 'Cá Thiên Thần', text: 'Đẩy đàn trứng lên 4 hàng, trứng đá vỡ hết', need: 75},
    koi:      {name: 'Cá Koi',        text: 'Đàn trứng đứng yên 9 giây, chuỗi không đứt', need: 45},
    discus:   {name: 'Cá Đĩa',        text: 'Viên kế tiếp xuyên qua, nở mọi trứng trên đường', need: 50},
    arowana:  {name: 'Cá Rồng',       text: 'Quét nở 4 hàng trứng thấp nhất', need: 36}
  };
  const VARIANT_POWER = {normal: 1, silver: 1.15, crystal: 1.3, gold: 1.6, rainbow: 2.2};      // khớp swim/core/swim.js
  const needOf = (id, pw) => { const p = PERKS[id]; return p && p.need ? Math.max(8, Math.round(p.need / (1 + ((pw || 1) - 1) * .6))) : 0; };
  function perkStats(id, pw) { return needOf(id, 1) ? [{label: 'Nạp đầy sau', val: needOf(id, pw) + ' trứng nở', base: needOf(id, 1) + ' trứng nở'}] : []; }

  /* ---------- ngẫu nhiên có hạt giống; trạng thái nằm trong g nên lưu và gửi đi được ---------- */
  function rnd(g, k) { let a = g[k] = (g[k] + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };

  /* ---------- lưới ---------- */
  const le = (g, i) => (i + g.p) & 1;
  const cx = (g, i, j) => X0 + j * D + (le(g, i) ? R : 0), cy = (g, i) => g.y + i * RH;
  const at = (g, i, j) => i >= 0 && j >= 0 && j < COLS && g.rows[i] ? g.rows[i][j] : null;
  const KE = [[[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]], [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]]];
  const ke = (g, i, j) => KE[le(g, i)].map(d => [i + d[0], j + d[1]]).filter(q => q[0] >= 0 && q[1] >= 0 && q[1] < COLS);
  const rong = () => new Array(COLS).fill(null);
  function thap(g) { for (let i = g.rows.length - 1; i >= 0; i--) if (g.rows[i].some(c => c !== null)) return i; return -1; }
  const dem = g => g.rows.reduce((n, r) => n + r.filter(c => c !== null).length, 0);
  function hangMoi(g) {                                                          // một hàng mới ở trên cùng, màu hay đi theo cụm để có chỗ mà bắn
    const duoi = g.rows[0], r = rong(), da = g.da ? Math.min(.09, .02 + g.lv * .006) : 0;
    for (let j = 0; j < COLS; j++) {
      const x = rnd(g, 'r');
      if (x < da) r[j] = DA;
      else if (x < .45 && j && r[j - 1] !== DA) r[j] = r[j - 1];
      else if (x < .68 && duoi && duoi[j] !== null && duoi[j] !== DA && duoi[j] < g.nc) r[j] = duoi[j];
      else r[j] = Math.floor(rnd(g, 'r') * g.nc);
    }
    g.rows.unshift(r); g.p ^= 1; g.y -= RH;
  }
  const napHang = g => { while (g.y > DEM) hangMoi(g); };

  /* ---------- ván mới ---------- */
  /* o: {mode: 'vt'|'gd'|'ngay'|'dau', seed, ca, pw, man} */
  function make(o) {
    const s = hash(o.seed == null ? 'x' : o.seed), g = {v: 1, mode: o.mode || 'vt', r: s, r2: s ^ 0x5bd1e995, r3: s ^ 0x1b873593, rows: [], p: 0, y: 0, nc: 4, lv: 1, da: 0, score: 0, combo: 0, maxCombo: 0, no: 0, rung: 0, shots: 0, muc: 0,
      cur: null, next: null, ball: null, t: 0, acc: 0, dung: 0, doi: 0, day: 0, dg: 0, sq: null, sqT: 24, ca: 'none', nap: 0, need: 0, dungKn: 0, over: false, won: false, ev: []};
    if (g.mode === 'gd') {
      const m = o.man; g.man = m.id; g.left = m.shots; g.max = m.shots; g.seq = m.seq; g.sao = m.sao; g.k = 0; g.y = 36;
      g.rows = m.rows.map(r => { const a = rong(); for (let j = 0; j < COLS; j++) { const c = r[j]; a[j] = !c || c === '.' ? null : c === 'x' ? DA : +c; } return a; });
    } else {
      g.y = 205; g.rows = []; g.p = 0; napHang(g); g.y = Math.max(g.y, DEM);
      if (g.mode === 'vt' && PERKS[o.ca] && PERKS[o.ca].need) { g.ca = o.ca; g.need = needOf(o.ca, o.pw); }
    }
    g.cur = vien(g); g.next = vien(g); return g;
  }
  /* màu còn trên bàn, chỉ tính phần thấy được: quả trên ná luôn bắn được vào đâu đó */
  function mau(g) {
    const s = new Set(), cuoi = thap(g);
    for (let i = cuoi; i >= 0 && (cy(g, i) > -R || !s.size); i--) { for (const c of g.rows[i]) if (c !== null && c !== DA) s.add(c); if (g.mode !== 'gd' && cuoi - i >= 5 && s.size > 1) break; }
    return [...s].sort();
  }
  function vien(g) {
    const m = mau(g); if (g.mode === 'gd') { const c = g.seq ? +g.seq[g.k++ % g.seq.length] : 0; return {c: m.length && !m.includes(c) ? m[c % m.length] : c}; }
    return {c: m.length ? m[Math.floor(rnd(g, 'r2') * m.length)] : 0};
  }
  function sua(g) {                                                              // màu vừa hết trên bàn thì đổi quả đang cầm sang màu còn
    const m = mau(g); if (!m.length) return;
    for (const k of ['cur', 'next']) if (g[k] && !m.includes(g[k].c)) g[k] = Object.assign({}, g[k], {c: g.mode === 'gd' ? m[g[k].c % m.length] : m[Math.floor(rnd(g, 'r2') * m.length)]});
  }

  /* ---------- bắn ---------- */
  const kep = a => Math.max(-Math.PI + MIN_A, Math.min(-MIN_A, a > Math.PI / 2 ? -Math.PI + MIN_A : a > 0 ? -MIN_A : a));      // góc theo atan2: -PI/2 là thẳng lên
  const canShoot = g => !g.over && !g.ball && !!g.cur && (g.mode !== 'gd' || g.left > 0);
  function shoot(g, a) {
    if (!canShoot(g)) return false; a = kep(a);
    g.ball = {x: SX, y: SY, vx: Math.cos(a) * V, vy: Math.sin(a) * V, c: g.cur.c, sp: g.cur.sp || '', n: 0, an: []}; g.shots++;
    if (g.mode === 'gd') g.left--;
    g.cur = g.next; g.next = g.mode === 'gd' && g.left < 2 ? null : vien(g); if (g.mode === 'gd' && g.left < 1) g.cur = null;
    g.ev.push({t: 'ban', sp: g.ball.sp}); return true;
  }
  function swap(g) { if (g.over || !g.cur || !g.next) return false; const a = g.cur; g.cur = g.next; g.next = a; g.ev.push({t: 'doi'}); return true; }

  /* ô trứng mà bóng ở (x, y) đang chạm */
  function cham(g, x, y) {
    const i0 = Math.round((y - g.y) / RH); let best = null, bd = HIT * HIT;
    for (let i = i0 - 1; i <= i0 + 1; i++) { if (!g.rows[i]) continue; const j0 = Math.round((x - X0 - (le(g, i) ? R : 0)) / D);
      for (let j = j0 - 1; j <= j0 + 1; j++) if (at(g, i, j) !== null) { const dx = cx(g, i, j) - x, dy = cy(g, i) - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [i, j]; } } }
    return best;
  }
  function oTrong(g, x, y) {                                                     // ô trống gần nhất có chỗ bám
    const i0 = Math.round((y - g.y) / RH); let best = null, bd = 1e9;
    for (let i = Math.max(0, i0 - 1); i <= Math.max(0, i0 + 1); i++) for (let j = 0; j < COLS; j++) {
      if (at(g, i, j) !== null) continue; const dx = cx(g, i, j) - x, dy = cy(g, i) - y, d = dx * dx + dy * dy;
      if (d < bd && (i === 0 || ke(g, i, j).some(q => at(g, q[0], q[1]) !== null))) { bd = d; best = [i, j]; } }
    return best;
  }
  function di(g, b, dt) {                                                        // một bước bay; trả 'tuong' khi nảy
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < XMIN && b.vx < 0) { b.x = 2 * XMIN - b.x; b.vx = -b.vx; return 'tuong'; }
    if (b.x > XMAX && b.vx > 0) { b.x = 2 * XMAX - b.x; b.vx = -b.vx; return 'tuong'; }
    return '';
  }
  /* đường ngắm trên bàn đứng yên: {pts: các điểm gãy, o: ô sẽ đáp} */
  function trace(g, a) {
    a = kep(a); const b = {x: SX, y: SY, vx: Math.cos(a) * V, vy: Math.sin(a) * V}, pts = [[b.x, b.y]];
    for (let n = 0; n < 900; n++) {
      if (di(g, b, DT)) pts.push([b.x, b.y]);
      if (cham(g, b.x, b.y) || b.y <= g.y) { pts.push([b.x, b.y]); return {pts, o: oTrong(g, b.x, b.y)}; }
    }
    return {pts, o: null};
  }

  /* ---------- nở và rụng ---------- */
  function cum(g, i, j) {
    const c = at(g, i, j), out = [[i, j]], seen = new Set([i * COLS + j]); if (c === null || c === DA) return [];
    for (let k = 0; k < out.length; k++) for (const q of ke(g, out[k][0], out[k][1])) { const id = q[0] * COLS + q[1]; if (!seen.has(id) && at(g, q[0], q[1]) === c) { seen.add(id); out.push(q); } }
    return out;
  }
  function lung(g) {                                                             // quả không còn nối tới hàng trên cùng
    const seen = new Set(), st = []; for (let j = 0; j < COLS; j++) if (at(g, 0, j) !== null) { seen.add(j); st.push([0, j]); }
    while (st.length) { const o = st.pop(); for (const q of ke(g, o[0], o[1])) { const id = q[0] * COLS + q[1]; if (!seen.has(id) && at(g, q[0], q[1]) !== null) { seen.add(id); st.push(q); } } }
    const out = []; g.rows.forEach((r, i) => r.forEach((c, j) => { if (c !== null && !seen.has(i * COLS + j)) out.push([i, j]); })); return out;
  }
  const heSo = c => Math.min(5, 1 + Math.floor(Math.max(0, c - 1) / 2));
  const goi = (g, ds) => ds.map(o => { const c = at(g, o[0], o[1]), q = {x: cx(g, o[0], o[1]), y: cy(g, o[0]), c}; return q; });
  function nhat(g, ds) { for (const o of ds) g.rows[o[0]][o[1]] = null; }
  /* làm nở các ô ds rồi cho rụng phần mất chỗ bám; tinh = có tính vào chuỗi trúng */
  function no(g, ds, tinh) {
    ds = ds.filter(o => at(g, o[0], o[1]) !== null); if (!ds.length) return 0;
    const a = goi(g, ds); nhat(g, ds); const rg = lung(g), b = goi(g, rg); nhat(g, rg); return ketQua(g, a, b, tinh);
  }
  function ketQua(g, a, b, tinh) {
    if (tinh) { g.combo++; g.maxCombo = Math.max(g.maxCombo, g.combo); }
    const n = a.length, m = b.length, x = heSo(g.combo), d = (10 * n + 10 * Math.max(0, n - 3) + Math.min(45 * m, 20 * m + 2.5 * m * (m - 1))) * x * (g.doi > 0 ? 2 : 1), dem2 = n + m;
    g.score += Math.round(d); g.no += dem2; g.rung += m;
    if (g.need && !g.kn) g.nap = Math.min(g.need, g.nap + dem2);
    g.ev.push({t: 'no', a, b, d: Math.round(d), x, combo: g.combo});
    if (g.mode === 'dau' && dem2 >= 5) { const h = Math.min(1.2, (dem2 - 4) * .09); g.len = (g.len || 0) + h * .7 * RH; g.ev.push({t: 'day', n: h}); }      // đẩy đàn bên kia xuống, đàn mình nhấc lên một ít
    if (g.mode !== 'gd') { const lv = 1 + Math.floor(g.no / DANH); if (lv > g.lv) { g.lv = lv; g.ev.push({t: 'cap', lv}); } const nc = g.lv >= 7 ? 6 : g.lv >= 3 ? 5 : 4; g.nc = Math.max(g.nc, nc); g.da = g.lv >= 4 ? 1 : 0; }
    return dem2;
  }
  function dap(g, b) {
    const o = oTrong(g, b.x, b.y); g.ball = null; if (!o) { truot(g); return; }
    while (g.rows.length <= o[0]) g.rows.push(rong());
    const [i, j] = o; g.rows[i][j] = b.c; let n = 0; g.kn = b.sp ? 1 : 0;      // viên phép không tự nạp lại kỹ năng
    g.ev.push({t: 'dap', x: cx(g, i, j), y: cy(g, i), tx: b.x, ty: b.y, vx: b.vx, vy: b.vy, i, j, c: b.c, sp: b.sp});
    if (b.sp === 'no') {
      const x = cx(g, i, j), y = cy(g, i), ds = []; g.rows.forEach((r, a) => r.forEach((c, k) => { if (c !== null && Math.hypot(cx(g, a, k) - x, cy(g, a) - y) < D * 2.2) ds.push([a, k]); })); n = no(g, ds, true);
    } else if (b.sp === 'cau') {
      const s = new Map([[i * COLS + j, [i, j]]]); for (const q of ke(g, i, j)) for (const z of cum(g, q[0], q[1])) s.set(z[0] * COLS + z[1], z); if (s.size > 1) n = no(g, [...s.values()], true);
    } else {
      if (b.sp === 'nhuom') for (const q of ke(g, i, j)) if (at(g, q[0], q[1]) !== null) g.rows[q[0]][q[1]] = b.c;
      const s = cum(g, i, j); if (s.length >= 3) n = no(g, s, true);
    }
    g.kn = 0; if (!n) truot(g); xong(g);
  }
  function truot(g) { if (g.giu > 0) return; if (g.combo) g.ev.push({t: 'dut', combo: g.combo}); g.combo = 0; }
  function xong(g) {                                                             // sau mỗi lượt: xét thắng thua của Giải đố, sửa màu đang cầm
    if (g.mode === 'gd') {
      if (!dem(g)) { g.over = g.won = true; const da = g.max - g.left; g.stars = da <= g.sao[0] ? 3 : da <= g.sao[1] ? 2 : 1; g.score += g.left * 50; g.ev.push({t: 'het', won: true}); return; }
      if (g.left < 1 && !g.ball) { g.over = true; g.ev.push({t: 'het', won: false}); return; }
    }
    sua(g);
  }

  /* ---------- kỹ năng cá ---------- */
  const skillReady = g => !g.over && g.need > 0 && g.nap >= g.need;
  function useSkill(g) {
    if (!skillReady(g)) return false; const id = g.ca, VIEN = {guppy: 'cau', neon: 'nhuom', betta: 'no', discus: 'xuyen'};
    if (VIEN[id]) { if (!g.cur || g.cur.sp) return false; g.cur = {c: g.cur.c, sp: VIEN[id]}; }
    g.nap = 0; g.dungKn++; g.ev.push({t: 'kn', id});
    if (id === 'goldfish') g.doi = 10;
    if (id === 'koi') { g.dung = Math.max(g.dung, 9); g.giu = 9; }
    if (id === 'angel') { g.day = 0; g.len = (g.len || 0) + 4 * RH; const ds = []; for (let i = 0; i < g.rows.length; i++) if (cy(g, i) > -R) for (let j = 0; j < COLS; j++) if (at(g, i, j) === DA) ds.push([i, j]); g.kn = 1; no(g, ds, false); g.kn = 0; sua(g); }
    if (id === 'arowana') { const c = thap(g), ds = []; for (let i = c; i > c - 4 && i >= 0; i--) for (let j = 0; j < COLS; j++) if (at(g, i, j) !== null) ds.push([i, j]); g.kn = 1; no(g, ds, true); g.kn = 0; sua(g); }
    return true;
  }
  const push = (g, hang) => { g.day += hang * RH; };                             // đối thủ đẩy đàn trứng xuống

  /* ---------- thời gian ---------- */
  const tocDo = g => g.mode === 'dau' ? 4.5 + g.t * .055 : Math.min(18, 4.2 + g.t * .036 + g.lv * .12);
  function step(g, dt) { g.acc += Math.min(.1, dt); while (g.acc >= DT && !g.over) { g.acc -= DT; buoc(g); } }
  function buoc(g) {
    g.t += DT; if (g.doi > 0) g.doi = Math.max(0, g.doi - DT); if (g.giu > 0) g.giu -= DT;
    if (g.ball) bay(g);
    if (g.mode === 'gd' || g.over) return;
    /* đàn trứng hạ xuống; bàn thưa thì hạ nhanh cho khỏi phải chờ */
    const c = thap(g), y = c < 0 ? -200 : cy(g, c);
    if (g.len > 0) { const d = Math.min(g.len, 420 * DT); g.y -= d; g.len -= d; }
    else if (g.day > 0 && y < LINE) { const d = Math.min(g.day, 150 * DT); g.y += d; g.day -= d; }
    else if (g.dung > 0) g.dung = Math.max(0, g.dung - DT);
    else if (y + R < LINE + 14) g.y += (y < 190 ? tocDo(g) + (190 - y) * .9 : tocDo(g)) * DT;
    napHang(g); while (g.rows.length && g.rows[g.rows.length - 1].every(q => q === null)) g.rows.pop();
    if (y + R > LINE) { if (!g.dg) g.ev.push({t: 'nguy'}); g.dg += DT; if (g.dg >= CHO) { g.over = true; g.ev.push({t: 'het', won: false}); } }
    else if (g.dg) { g.dg = 0; g.ev.push({t: 'thoat'}); }
    if (g.mode !== 'dau') muc(g, y);
  }
  function bay(g) {
    const b = g.ball; if (di(g, b, DT)) g.ev.push({t: 'tuong', x: b.x, y: b.y});
    if (g.sq && Math.hypot(g.sq.x - b.x, g.sq.y - b.y) < R + 24) batMuc(g);
    const o = cham(g, b.x, b.y);
    if (b.sp === 'xuyen') {
      if (o) { b.an.push(goi(g, [o])[0]); nhat(g, [o]); g.ev.push({t: 'xuyen', x: b.x, y: b.y, c: b.an[b.an.length - 1].c}); }
      if (b.an.length >= 9 || b.y < -R || b.y <= g.y) { g.ball = null; const a = b.an, r = lung(g), z = goi(g, r); nhat(g, r); g.kn = 1; if (a.length) ketQua(g, a, z, true); else truot(g); g.kn = 0; xong(g); }
      return;
    }
    if (o || b.y <= g.y) dap(g, b);
  }
  /* mực con: bơi ngang dưới đàn trứng, bắn trúng được quà, để thoát thì nhuộm lại 3 quả thấp nhất */
  function muc(g, y) {
    if (g.sq) {
      const s = g.sq; s.t += DT; s.x += s.h * 78 * DT; s.y += (Math.min(470, Math.max(120, y + 62)) + Math.sin(s.t * 2.6) * 12 - s.y) * DT * 2;
      if (s.x < -50 || s.x > W + 50) { g.sq = null; const ds = []; for (let i = thap(g); i >= 0 && ds.length < 3; i--) for (let j = 0; j < COLS && ds.length < 3; j++) if (at(g, i, j) !== null && at(g, i, j) !== DA) { const c = (at(g, i, j) + 1 + Math.floor(rnd(g, 'r3') * (g.nc - 1))) % g.nc; g.rows[i][j] = c; ds.push([i, j]); } g.ev.push({t: 'phun', a: goi(g, ds)}); sua(g); }
    } else if ((g.sqT -= DT) <= 0 && !g.dg) { const h = rnd(g, 'r3') < .5 ? 1 : -1; g.sq = {x: h > 0 ? -40 : W + 40, y: Math.min(470, y + 62), h, t: 0}; g.sqT = 24 + rnd(g, 'r3') * 10; g.ev.push({t: 'muc'}); }
  }
  function batMuc(g) {
    const s = g.sq, q = ['cau', 'no', 'dung'][Math.floor(rnd(g, 'r3') * 3)]; g.sq = null; g.muc++; const d = 100 * heSo(g.combo); g.score += d;
    if (q === 'dung' || !g.cur || g.cur.sp) g.dung = Math.max(g.dung, 6); else g.cur = {c: g.cur.c, sp: q};
    g.ev.push({t: 'bat', x: s.x, y: s.y, q, d});
  }
  const drain = g => { const e = g.ev; g.ev = []; return e; };

  /* ---------- lưu và Vàng ---------- */
  const MOC = [{score: 4000, gold: 1}, {score: 10000, gold: 2}, {score: 18000, gold: 3}, {score: 28000, gold: 4}, {score: 40000, gold: 5}, {score: 60000, gold: 6}];
  const DAU_GOLD = [2, 3, 5], DAU_LUOT = 5;
  const so = v => Math.max(0, Math.floor(+v || 0));
  function normalizeSave(s) {
    s = s && typeof s === 'object' ? s : {}; const n = s.ngay || {}, d = s.dau || {}, m = {};
    for (const k in (s.man || {})) { const x = Math.min(3, so(s.man[k])); if (x) m[k] = x; }
    return {v: 1, best: so(s.best), games: so(s.games), no: so(s.no), muc: so(s.muc), kn: so(s.kn), combo: so(s.combo), wins: so(s.wins), day: s.day || '', goldToday: so(s.goldToday), man: m, cheDo: ['vt', 'gd', 'ngay', 'dau'].includes(s.cheDo) ? s.cheDo : 'vt',
      ngay: {day: n.day || '', score: so(n.score), done: !!n.done, best: so(n.best)}, dau: {w: [0, 1, 2].map(i => so((d.w || [])[i])), l: [0, 1, 2].map(i => so((d.l || [])[i])), muc: Math.min(2, so(d.muc)), day: d.day || '', n: so(d.n)}, hoc: s.hoc ? 1 : 0, xemCa: s.xemCa ? 1 : 0};
  }
  function rollDay(s, iso) { if (s.day !== iso) { s.day = iso; s.goldToday = 0; } if (s.dau.day !== iso) { s.dau.day = iso; s.dau.n = 0; } }
  const goldOf = d => MOC.reduce((a, m) => d >= m.score ? m.gold : a, 0);
  const dailyLeft = (s, iso) => s.ngay.day !== iso || !s.ngay.done;
  const tongSao = s => Object.values(s.man).reduce((a, b) => a + b, 0);
  /* ghi kết quả ván g vào s (gọi đúng một lần khi ván xong); trả {gold, kyLuc, ...}. o = {thang, muc} cho đấu bot */
  function nhan(s, g, iso, o) {
    rollDay(s, iso); let v = 0; const kq = {gold: 0, kyLuc: false, cu: s.best};
    s.games++; s.no += g.no; s.muc += g.muc; s.kn += g.dungKn; s.combo = Math.max(s.combo, g.maxCombo);
    if (g.mode === 'vt') { v = goldOf(g.score); if (g.score > s.best) { kq.kyLuc = s.best > 0; s.best = g.score; } }
    if (g.mode === 'ngay') { if (dailyLeft(s, iso)) { v = goldOf(g.score) * 2; kq.cu = s.ngay.best; kq.kyLuc = s.ngay.best > 0 && g.score > s.ngay.best; s.ngay = {day: iso, score: g.score, done: true, best: Math.max(s.ngay.best, g.score)}; } }
    if (g.mode === 'gd' && g.won) { const c = s.man[g.man] || 0; v = Math.max(0, g.stars - c); s.man[g.man] = Math.max(c, g.stars); s.wins++; kq.sao = g.stars; }
    if (g.mode === 'dau') { const m = o.muc; if (o.thang) { s.dau.w[m]++; s.wins++; } else s.dau.l[m]++; if (s.dau.n < DAU_LUOT && g.no >= 20) { s.dau.n++; v = o.thang ? DAU_GOLD[m] : 1; } }
    kq.gold = Math.max(0, Math.min(v, DAILY_GOLD_CAP - s.goldToday)); s.goldToday += kq.gold; return kq;
  }

  return {W, H, R, D, RH, COLS, LINE, SX, SY, V, DA, CHO, DANH, XMIN, XMAX, MIN_A, DAILY_GOLD_CAP, PERKS, VARIANT_POWER, MOC, DAU_GOLD, DAU_LUOT, needOf, perkStats, make, step, shoot, swap, trace, canShoot, useSkill, skillReady, push, drain,
    cx, cy, at, ke, cum, lung, thap, dem, mau, heSo, kep, hash, normalizeSave, rollDay, nhan, goldOf, dailyLeft, tongSao};
});
