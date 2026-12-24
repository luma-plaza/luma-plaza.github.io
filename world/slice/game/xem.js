/* LUMA SLICE — cho bạn bè xem ván đang chém (kit/live.js). Máy người chơi gửi vị trí quả 8 lần/giây và mọi sự kiện (chém, combo, gai, trùm…) ngay lúc xảy ra;
 * máy người xem cho quả bay tiếp giữa hai lần nhận, diễn lại sự kiện bằng đúng hình và tiếng của game. Không tính điểm, không thưởng, không lưu. */
const LV = window.LumaLive, tron = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
const gon = e => { const r = {}; for (const k in e) r[k] = tron(e[k]); return r; };

export function noiXem(S) {
  const R = S.R; let guiT = 0;
  const phat = e => { if (LV && LV.on) LV.ev(gon(e)); };
  function snap() {
    const g = S.g, m = S.mode; if (!g || m === 'cho' || m === 'hoc') return {st: 'ready'};
    const b = g.trum, now = performance.now(), d = {st: m === 'het' ? 'over' : m === 'dung' ? 'paused' : 'play', sc: g.diem, kq: m === 'het' && S.kq || undefined,
      n: {mode: g.mode, seed: g.seed, w: g.w, tim: g.tim, diem: g.diem, chuoi: g.chuoi, pha: g.pha, con: tron(g.con), cham: g.cham > 0 ? 1 : 0, phep: g.phep},
      q: g.qua.map(q => [q.id, q.loai, Math.round(q.x), Math.round(q.y), Math.round(q.vx), Math.round(q.vy), tron(q.vr)]), b: g.cho.filter(q => q.loai === 'gai').map(q => Math.round(q.x)),
      v: S.duong.filter(p => p.t > guiT).map(p => [Math.round(p.x), Math.round(p.y)])};
    if (b) d.t = {loai: b.loai, x: tron(b.x), y: tron(b.y), r: tron(b.r), hp: tron(b.hp), max: b.max, vao: tron(b.vao), con: tron(b.con), con0: b.con0, xoe: b.xoe ? 1 : 0, lop: b.lop};
    if (g.pha === 'chon') d.c = g.chon.map(p => ({id: p, bac: R.bac(g, p) + 1}));
    guiT = now; return d;
  }
  let hudCu = '', chonCu = '';
  function apply(d) {
    if (d.st === 'ready') { if (S.g) { hudCu = chonCu = ''; S.manCho(); } return; }
    const moi = !S.g || S.g.maVan !== d.n.seed || d.n.w < S.g.w; if (moi) { S.vaoXem(d.n); hudCu = chonCu = ''; }
    const g = S.g, cu = new Map(g.qua.map(q => [q.id, q])); g.maVan = d.n.seed; const tim = JSON.stringify([d.n.tim, d.n.phep, d.n.w, d.n.mode]);
    for (const k of ['w', 'tim', 'diem', 'chuoi', 'pha', 'con', 'cham', 'phep']) g[k] = d.n[k];
    if (d.t && d.t.hp > 0) { g.trum = Object.assign(g.trum || {}, d.t); if (!S.trumM) S.dungTrum(d.t.loai); if (d.t.lop) S.lopTrum(d.t.lop); }
    for (const e of d.ev || []) { if (e.t === 'chon' || (/^trum(Trung|Vo|Thoat|Xoe|Do|Boc)$/.test(e.t) && (!g.trum || !S.trumM)) || (e.t === 'trum' && S.trumM)) continue; S.su(e); if (e.t === 'trumVo' || (e.t === 'combo' && e.n >= 5)) LV.hay(e.t === 'trumVo' ? 1 : 3); }
    if (!d.t) g.trum = null; else if (d.t.hp <= 0 && g.trum) Object.assign(g.trum, d.t);
    // quả đang bay: lệch ít thì kéo dần về đúng chỗ, lệch nhiều (vừa bật nảy) thì đặt lại
    g.qua = d.q.map(([id, loai, x, y, vx, vy, vr]) => { const q = cu.get(id) || {id, loai, x, y, r: loai === 'gai' ? R.GAI.r : R.QUA[loai].r}; if (Math.hypot(q.x - x, q.y - y) > 60) { q.x = x; q.y = y; } else { q.x += (x - q.x) * .35; q.y += (y - q.y) * .35; } q.vx = vx; q.vy = vy; q.vr = vr; return q; });
    g.cho = d.b.map(x => ({loai: 'gai', x}));
    const now = performance.now(), n = d.v.length; d.v.forEach(([x, y], i) => S.duong.push({x, y, t: now - (n - i) * 5}));
    if (tim !== hudCu) { hudCu = tim; S.hud(); } S.he();
    const chon = d.c ? JSON.stringify(d.c) : ''; if (chon !== chonCu) { chonCu = chon; if (chon) S.manChon(d.c); else S.phu(''); }
  }
  /* máy người xem: quả bay theo trọng lực giữa hai lần nhận */
  function troi(dt) {
    const g = S.g; if (!g || g.pha === 'chon') return; const t = dt * (g.cham ? .4 : 1);
    for (const q of g.qua) { q.x += q.vx * t; q.y += q.vy * t - R.G * t * t / 2; q.vy -= R.G * t; }
    if (g.mode === 'gio') g.con = Math.max(0, g.con - dt);
  }
  if (LV) LV.game({id: 'slice', rate: 8, eye: '17%', label: () => S.g && S.mode !== 'cho' && S.mode !== 'hoc' ? R.CHE_DO[S.g.mode].ten : 'Màn chờ', snap, apply});
  return {phat, troi};
}
