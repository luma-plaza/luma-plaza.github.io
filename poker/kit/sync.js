/* LUMA POKER — gộp tiến trình giữa máy và tài khoản (thuần logic, chạy được trong Node để test).
 * Lấy từ Bí Trận Kỳ (sync.js), làm chung: game tự khai danh sách khóa và cách gộp từng khóa.
 * Bản lưu = { v:1, t: thời điểm, k: { khóa localStorage: chuỗi } }.
 * Nguyên tắc (giữ từ Bí Trận Kỳ): gộp không làm mất tiến trình, không cộng tiền hai lần
 * (ví lấy bên đã "kiếm" nhiều hơn rồi gộp thêm đồ đã có), khóa thuộc thiết bị thì máy đang dùng giữ.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LP_SYNC = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function S(o) { var r = {}; Object.keys(o).sort().forEach(function (k) { r[k] = o[k]; }); return r; }
  function J(s, d) { try { var o = JSON.parse(s); return o == null ? d : o; } catch (e) { return d; } }
  // cách gộp có sẵn
  var M = {
    union: function (a, b) { var o = Object.assign({}, J(b, {})), x = J(a, {}); Object.keys(x).forEach(function (k) { if (x[k]) o[k] = x[k]; }); return JSON.stringify(S(o)); },
    maxMap: function (a, b) { var x = J(a, {}), y = J(b, {}), o = Object.assign({}, y); Object.keys(x).forEach(function (k) { o[k] = Math.max(+x[k] || 0, +y[k] || 0); }); return JSON.stringify(S(o)); },
    // đối tượng có trường đếm "earned": lấy bên lớn hơn, gộp thêm tập "owned"
    earned: function (a, b) {
      var x = J(a, {}), y = J(b, {}), base = (x.earned || 0) >= (y.earned || 0) ? x : y, other = base === x ? y : x;
      base.owned = S(Object.assign({}, other.owned || {}, base.owned || {})); return JSON.stringify(base);
    }
  };
  // spec: { keys: [...], localFirst: {khóa:1}, merge: {khóa: 'union'|'maxMap'|'earned'|function(a,b)} }
  function create(spec) {
    var KEYS = spec.keys, LOCAL = spec.localFirst || {}, MER = spec.merge || {};
    function collect(get) { var k = {}; KEYS.forEach(function (key) { var v = get(key); if (v != null && v !== '') k[key] = String(v); }); return { v: 1, t: Date.now(), k: k }; }
    function merge(local, cloud) {
      var L = (local && local.k) || {}, Cc = (cloud && cloud.k) || {}, k = {};
      KEYS.forEach(function (key) {
        var a = L[key], b = Cc[key];
        if (a == null && b == null) return;
        if (a == null) k[key] = b; else if (b == null) k[key] = a;
        else if (LOCAL[key]) k[key] = a;
        else { var m = MER[key]; m = typeof m === 'function' ? m : M[m]; k[key] = m ? m(a, b) : a; }
      });
      return { v: 1, t: Date.now(), k: k };
    }
    function apply(blob, set) { Object.keys((blob && blob.k) || {}).forEach(function (key) { if (KEYS.indexOf(key) >= 0) set(key, blob.k[key]); }); }
    function same(a, b) { var x = (a && a.k) || {}, y = (b && b.k) || {}; return KEYS.every(function (key) { return (x[key] == null ? null : x[key]) === (y[key] == null ? null : y[key]); }); }
    return { KEYS: KEYS, collect: collect, merge: merge, apply: apply, same: same };
  }
  return { create: create, M: M };
});
