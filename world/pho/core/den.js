/* PHỐ LUMA — thắp đèn thành phố (Đợt 3, docs/KE-HOACH-WORLD-NANG-CAP.md). Mỗi khu game một cổng 25 bóng, 5 bóng là một mức.
 * Bóng sáng tính thẳng từ điểm cấp World đã đếm sẵn của từng game (kit/quests.js, expCua, khoảng 2 điểm mỗi phút chơi), nên không có thêm số nào phải lưu và người cũ vào là phố đã sáng đúng công.
 * Không cho Vàng, không cho gì khác ngoài ánh sáng. */
(function (root, lam) { const m = lam(); if (typeof module === 'object' && module.exports) module.exports = m; else root.PhoDen = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const KHU = ['reef', 'bonbon', 'blocks', 'slice', 'swim', 'roe'], BONG = 25, MUC = 5, MOI = BONG / MUC;
  /* điểm cần cho bóng thứ k: ván đầu là có bóng đầu, mức 1 khoảng 5 phút, mức 3 khoảng 45 phút, mức 5 khoảng 2 giờ chơi */
  const can = k => Math.ceil(.4 * k * k);
  function bong(diem) { let k = 0; const d = Math.max(0, +diem || 0); while (k < BONG && d >= can(k + 1)) k++; return k; }
  const muc = b => Math.floor(b / MOI);
  /* st: kết quả LumaQuests.stats() → số bóng từng khu */
  function tuSo(st) { const r = {}; for (const k of KHU) r[k] = bong(st && st['khu.' + k]); return r; }
  const tong = b => KHU.reduce((s, k) => s + muc(b[k] || 0), 0);
  /* cũ → mới: khu nào vừa sáng thêm, có lên mức không. Bản nhớ hỏng hay lớn hơn thực tế thì coi như không đổi */
  function thayDoi(cu, moi) { return KHU.filter(k => moi[k] > ((cu && +cu[k]) || 0)).map(k => { const tu = Math.max(0, Math.min(BONG, Math.floor((cu && +cu[k]) || 0))); return { khu: k, tu, den: moi[k], len: muc(moi[k]) > muc(tu), muc: muc(moi[k]) }; }); }
  return { KHU, BONG, MUC, MOI, can, bong, muc, tuSo, tong, thayDoi };
});
