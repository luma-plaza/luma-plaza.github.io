/* LUMA ROE — máy tự chơi: dùng cho Đấu bot, dựng màn giải đố và đo cân bằng (thuần logic). */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(require('./roe.js')); else root.ROE_BOT = factory(root.ROE_CORE); })(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  /* tay: lech = sai góc (độ), nghi = giây giữa hai phát, goc = số góc xét, doi = biết đổi quả, bo = tỉ lệ bắn vội */
  const TAY = [{lech: 2.6, nghi: 2.1, goc: 26, doi: 0, bo: .28}, {lech: 1.3, nghi: 1.45, goc: 48, doi: 1, bo: .1}, {lech: .5, nghi: 1.05, goc: 90, doi: 1, bo: .02}, {lech: 3.2, nghi: 3, goc: 22, doi: 0, bo: .42}], DAU = [3, 1, 2];      // DAU: tay của bot theo mức Dễ, Vừa, Khó; bot Dễ kém hơn tay chơi yếu;
  function cham(g, c, sp, o) {                                                    // điểm của một phát đáp vào ô o
    const [i, j] = o, r = g.rows, moi = !r[i]; while (r.length <= i) r.push(new Array(C.COLS).fill(null));
    r[i][j] = c; const s = C.cum(g, i, j); let d;
    if (s.length >= 3 || sp) { const cu = s.map(q => r[q[0]][q[1]]); s.forEach(q => { r[q[0]][q[1]] = null; }); const l = C.lung(g); s.forEach((q, k) => { r[q[0]][q[1]] = cu[k]; }); d = s.length * 10 + l.length * 22 + (sp ? 30 : 0); }
    else { const kc = C.ke(g, i, j).filter(q => C.at(g, q[0], q[1]) === c).length; d = kc * 4 - i * .6 - 3; }
    r[i][j] = null; if (moi) while (r.length && r[r.length - 1].every(q => q === null)) r.pop();
    return d;
  }
  /* mọi phát đáng xét, tốt nhất đứng đầu: [{a, doi, d, o}] */
  function xet(g, n, doi) {
    const out = [], seen = {};
    for (let k = 0; k < n; k++) {
      const a = -Math.PI + C.MIN_A + (Math.PI - 2 * C.MIN_A) * (k + .5) / n, t = C.trace(g, a); if (!t.o) continue; const id = t.o[0] * 10 + t.o[1];
      const cu = seen[id]; if (cu) { cu.n++; if (cu.n % 2) { cu.v.forEach(x => { x.a = a; }); } continue; }
      const v = [{a, doi: false, o: t.o, d: cham(g, g.cur.c, g.cur.sp, t.o)}]; if (doi && g.next && g.next.c !== g.cur.c) v.push({a, doi: true, o: t.o, d: cham(g, g.next.c, g.next.sp, t.o) - 1}); seen[id] = {n: 1, v}; out.push(...v);
    }
    return out.sort((x, y) => y.d - x.d);
  }
  function chon(g, tay, rnd) {
    const T = typeof tay === 'number' ? TAY[tay] : tay, ds = xet(g, T.goc, T.doi); if (!ds.length) return {a: -Math.PI / 2, doi: false};
    const q = rnd() < T.bo ? ds[Math.floor(rnd() * Math.min(ds.length, 12))] : ds[0];
    return {a: q.a + (rnd() + rnd() - 1) * T.lech * Math.PI / 180, doi: q.doi};
  }
  /* kỹ năng cứu nguy thì để dành tới lúc đàn trứng xuống thấp, còn lại đầy là dùng */
  const CUU = {angel: 1, koi: 1, arowana: 1}, nenDung = g => !CUU[g.ca] || C.cy(g, C.thap(g)) > 330 || g.dg > 0;
  /* một tay chơi gắn với ván g: gọi buoc(dt) mỗi khung */
  function nguoi(g, tay, rnd) {
    const T = TAY[tay]; let cho = T.nghi; return {buoc(dt) {
      if (g.over || g.ball) return; cho -= dt; if (cho > 0) return; if (C.skillReady(g) && nenDung(g)) C.useSkill(g);
      if (!C.canShoot(g)) return; const q = chon(g, T, rnd); if (q.doi) C.swap(g); C.shoot(g, q.a); cho = T.nghi * (.75 + rnd() * .5) * (g.dg ? .6 : 1);
    }};
  }
  return {TAY, DAU, xet, chon, nguoi};
});
