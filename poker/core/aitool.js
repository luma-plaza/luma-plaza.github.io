/* LUMA POKER — AI Tool: lượt miễn phí mỗi ngày và VIP (thuần logic, chạy được trong Node).
 * Sếp 21/12: AI Tool (trước gọi là "Thầy chỉ bài") giúp quá tốt nên không miễn phí hết:
 *   mỗi ngày dùng free khoảng 10 ván; hết thì mua VIP theo ngày / 3 ngày / tuần, trả bằng Vàng.
 * Một "ván dùng AI" = ván mà AI Tool đưa ra gợi ý lần đầu cho mình (chấm điểm sau ván đi kèm ván đó, không tính thêm).
 * Bài học (thẻ "Bài học") luôn miễn phí.
 * Giá VIP: CHƯA CHỐT. Phiên chính (làm tiền Vàng) đặt giá ở PLANS và nối hàm trừ vàng vào G.gold (xem game/thay.js).
 * Trạng thái: { d: 'YYYY-MM-DD' ngày đang đếm, n: số ván đã dùng hôm đó, vip: hạn VIP (ms), last: mã ván dùng gần nhất }.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.LP_AITOOL = f(); })(this, function () {
  'use strict';
  var FREE_PER_DAY = 10, DAY = 86400000;
  var PLANS = [
    { id: 'd1', days: 1, label: '1 ngày', gold: 20 },    // giá tạm, chờ phiên chính chốt
    { id: 'd3', days: 3, label: '3 ngày', gold: 50 },
    { id: 'w1', days: 7, label: '1 tuần', gold: 100 }
  ];
  function dayKey(now) { var d = new Date(now); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function norm(st, now) {
    st = st && typeof st === 'object' ? st : {};
    var k = dayKey(now);
    if (st.d !== k) { st.d = k; st.n = 0; }                  // qua ngày mới: lượt miễn phí đầy lại
    st.n = Math.max(0, Math.floor(+st.n || 0)); st.vip = +st.vip || 0;
    return st;
  }
  function isVip(st, now) { return !!st && st.vip > now; }
  function freeLeft(st, now) { st = norm(st, now); return Math.max(0, FREE_PER_DAY - st.n); }
  // được dùng cho ván handId không? (ván đã tính rồi thì dùng tiếp, không trừ lần nữa)
  function canUse(st, now, handId) { st = norm(st, now); return isVip(st, now) || (handId != null && st.last === handId) || st.n < FREE_PER_DAY; }
  // ghi một ván dùng AI (gọi khi AI đưa gợi ý đầu tiên trong ván). Trả về false nếu hết lượt.
  function use(st, now, handId) {
    st = norm(st, now);
    if (handId != null && st.last === handId) return true;
    if (isVip(st, now)) { st.last = handId; return true; }
    if (st.n >= FREE_PER_DAY) return false;
    st.n++; st.last = handId; return true;
  }
  // mua VIP: cộng dồn vào hạn đang còn
  function buy(st, now, planId) {
    st = norm(st, now);
    var p = PLANS.filter(function (x) { return x.id === planId; })[0]; if (!p) return null;
    st.vip = Math.max(now, st.vip) + p.days * DAY;
    return p;
  }
  function vipLeftText(st, now) {
    if (!isVip(st, now)) return '';
    var ms = st.vip - now, d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / 3600000), m = Math.ceil(ms % 3600000 / 60000);
    return d ? d + ' ngày ' + h + ' giờ' : h ? h + ' giờ ' + m + ' phút' : m + ' phút';
  }
  return { FREE_PER_DAY: FREE_PER_DAY, PLANS: PLANS, dayKey: dayKey, norm: norm, isVip: isVip, freeLeft: freeLeft, canUse: canUse, use: use, buy: buy, vipLeftText: vipLeftText };
});
