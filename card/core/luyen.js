/* LUMA CARD — học từ ván của chính mình (thuần logic, lưu trên máy người chơi).
 * Sổ lỗi (lpLoi): quyết định AI chấm "sai" thành câu hỏi, hỏi lại ở Tình huống, tối đa 2 câu một ngày. Đúng 2 lần ở 2 ngày khác nhau thì coi như đã sửa và bỏ khỏi sổ.
 * Báo cáo tuần (lpTuan): lãi lỗ theo vị trí, chip mất ở vòng nào, so với tuần trước. Mọi số tính theo BB. Chỉ dùng thứ người chơi đã thấy.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LP_LUYEN = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var MAX = 20, TOI_THIEU = 20, r1 = function (x) { return Math.round(x * 10) / 10; };
  // adv: LP_COACH.advise, action: nước đã đánh, g: LP_COACH.grade
  function tuBuoc(adv, action, g, now) {
    var why = adv.why || [], did = action.type === 'call' && !adv.toCall ? 'check' : action.type;
    return { id: now.toString(36) + adv.hole.join('') + adv.street, t: now, street: adv.street, hole: adv.hole.slice(), board: (adv.board || []).slice(), opp: adv.opp, pot: r1(adv.pot / adv.bb), toCall: r1(adv.toCall / adv.bb),
      best: adv.best, ok: adv.ok.slice(), did: did, loss: r1(g.loss / adv.bb), why: String(why[why.length - 1] || '').replace(/\[\[|\]\]/g, ''), dung: 0, ngay: '' };
  }
  function them(ds, x) {
    ds = (ds || []).filter(function (y) { return y.id !== x.id; }); ds.push(x);
    if (ds.length > MAX) { ds.sort(function (a, b) { return b.loss - a.loss || b.t - a.t; }); ds.length = MAX; }   // đầy thì giữ lỗi đắt nhất
    return ds;
  }
  function chon(ds, ngay, n) {
    var da = (ds || []).filter(function (x) { return x.ngay === ngay; }).length;
    return (ds || []).filter(function (x) { return x.ngay !== ngay; }).sort(function (a, b) { return b.loss - a.loss || b.t - a.t; }).slice(0, Math.max(0, n - da));
  }
  function cham(x, a) { return a === x.best ? 2 : x.ok.indexOf(a) >= 0 ? 1 : 0; }
  function xong(ds, id, diem, ngay) {
    ds.forEach(function (x) { if (x.id === id) { x.ngay = ngay; x.dung = diem === 2 ? (x.dung || 0) + 1 : 0; } });
    return ds.filter(function (x) { return x.dung < 2 || x.ngay === ngay; });   // vừa sửa xong hôm nay thì còn giữ tới mai, để không hỏi thêm câu khác vượt mức ngày
  }
  // ---------- báo cáo tuần ----------
  function trong(wk) { return { wk: wk, n: 0, net: 0, pos: {}, vong: [0, 0, 0, 0] }; }
  // e: {wk, net, pos, vong: chip mình bỏ vào ở từng vòng}
  function ghi(t, e) {
    if (!t || !t.nay || t.nay.wk !== e.wk) t = { truoc: t && t.nay && t.nay.n >= TOI_THIEU ? { wk: t.nay.wk, n: t.nay.n, net: t.nay.net } : null, nay: trong(e.wk) };
    var s = t.nay; s.n++; s.net = r1(s.net + e.net); var p = s.pos[e.pos] = s.pos[e.pos] || [0, 0]; p[0]++; p[1] = r1(p[1] + e.net);
    if (e.net < 0) { var bo = e.vong.reduce(function (a, b) { return a + b; }, 0) || 1; e.vong.forEach(function (x, i) { s.vong[i] = r1(s.vong[i] - e.net * x / bo); }); }
    return t;
  }
  function baoCao(t, wk) {
    var s = t && t.nay && t.nay.wk === wk ? t.nay : trong(wk); if (s.n < TOI_THIEU) return { du: false, n: s.n };
    var ks = Object.keys(s.pos).filter(function (k) { return s.pos[k][0] >= 3; }).sort(function (a, b) { return s.pos[b][1] / s.pos[b][0] - s.pos[a][1] / s.pos[a][0]; }), x = ks[ks.length - 1];
    return { du: true, n: s.n, net: s.net, tram: s.net / s.n * 100, truoc: t.truoc ? t.truoc.net / t.truoc.n * 100 : null,
      tot: ks.length && s.pos[ks[0]][1] > 0 ? ks[0] : null, xau: ks.length && s.pos[x][1] < 0 ? x : null, vong: s.vong.indexOf(Math.max.apply(null, s.vong)) };
  }
  return { MAX: MAX, TOI_THIEU: TOI_THIEU, tuBuoc: tuBuoc, them: them, chon: chon, cham: cham, xong: xong, ghi: ghi, baoCao: baoCao };
});
