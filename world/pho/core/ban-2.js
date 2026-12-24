/* PHỐ LUMA — mặt bằng mới (docs/KE-HOACH-PHO-2.md, chặng 1: khối thô). Mở bằng pho/index.html?moi ; không có ?moi thì phố cũ giữ nguyên.
 * Khách sạn đứng nguyên chỗ cũ (cửa ở z -34), nên phố dài về phía z dương: quảng trường bầu dục → ngõ đèn → bờ sông → cầu gỗ.
 * PhoBan2(PhoDi) thay nội dung PhoDi.BAN. tuong: [x0, z0, x1, z1, sâu, mã, cao] là một mặt nhà; đi từ đầu tới cuối thì phố ở phía (-dz, dx). */
(function (root, lam) { const m = lam(); if (typeof module === 'object' && module.exports) module.exports = m; else root.PhoBan2 = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PHAI = [[10.4, -36.4, 10, -28.5, 'k', 17], [10, -28.5, 14, -18.5, 'blocks', 9], [14, -18.5, 14, -16, 'k', 14], [14, -16, 14, -4, 'slice', 6], [14, -4, 14, -1.5, 'k', 12], [14, -1.5, 10, 8, 'bonbon', 8], [10, 8, 4, 13, 'k', 13],
    [4, 13, 4, 26, 'trong', 4], [4, 26, 18, 26, 'k', 11], [18, 26, 18, 36.2, 'swim', 9]], TRAI = { blocks: 'shop', slice: 'thoitrang', bonbon: 'nha', swim: 'reef' };
  const tuong = []; for (const [a, b, c, d, id, cao] of PHAI) tuong.push([a, b, c, d, 8, id, cao], [-c, d, -a, b, 8, TRAI[id] || id, cao]);
  const TEN = { blocks: 'LUMA BLOCKS', slice: 'LUMA SLICE', bonbon: 'LUMA BONBON', swim: 'LUMA SWIM', reef: 'LUMA REEF', shop: 'Shop Plaza', thoitrang: 'Tiệm thời trang', nha: 'Nhà của bạn' };
  const noi = [{ id: 'khachsan', ten: 'LUMA Plaza', x: 0, z: -34, dung: [0, -33.2], cao: 7.6, mo: true }];
  for (const [a, b, c, d, , id] of tuong) if (TEN[id]) { const l = Math.hypot(c - a, d - b), x = (a + c) / 2, z = (b + d) / 2; noi.push({ id, ten: TEN[id], x, z, dung: [x - (d - b) / l * 1.1, z + (c - a) / l * 1.1], cao: 3.4, mo: true }); }
  noi.push({ id: 'roe', ten: 'LUMA ROE', x: 5, z: 40.4, dung: [1.2, 40.4], cao: 2.4, mo: true }, { id: 'benho', ten: 'Bến câu đêm', x: 0, z: 44.4, dung: [0, 43.1], cao: 1.2, mo: true });
  const hai = ds => ds.flatMap(([x, z, r]) => [[x, z, r], [-x, z, r]]);
  const B = {
    moi: true, nhanToiDa: 3, tuong, noi, dat: { x0: -18, x1: 18, z0: -36.2, z1: 43.8 }, vao: { x: 0, z: 10, h: 0 }, cua: { x: 1.9, z: -32.9 },
    hop: [[-20, -40, 20, -34.2], [14.5, -24, 24, -14], [-24, -24, -14.5, -14], [14.5, -6, 24, 6], [-24, -6, -14.5, 6], [11, 9, 24, 20], [-24, 9, -11, 20], [12.5, 4, 24, 20], [-24, 4, -12.5, 20], [-60, 35.9, -1.75, 60, 1], [1.75, 35.9, 60, 60, 1], [6.4, -20.5, 7, -18.7], [-7, -20.5, -6.4, -18.7], [6.4, -1.3, 7, .5], [-7, -1.3, -6.4, .5], [8, 32.9, 8.6, 34.7], [-8.6, 32.9, -8, 34.7]],
    tron: [[0, -10, 3.3], ...hai([[7.6, -26, .3], [9.4, -12.6, .3], [9.4, -7.4, .3], [6.4, 6, .3], [3.4, 14.6, .3], [3.4, 24.4, .3], [6, 28.4, .3], [13, 34.4, .3], [8.2, -23.4, .6], [6.7, -16.6, .55], [6.7, 2.6, .55], [4.4, 9.4, .55], [11.6, 28, .6], [2.5, -28.6, .16], [2.5, -30.4, .16]]), [2.45, 35.3, .12]],
    nguoi: [[[-4, 6], [-10, -10], [-5, -20], [-4, -3]], [[4, 5], [10, -10], [4, -22], [5, -2]], [[6.5, -13], [0, -17.5], [-6.5, -13], [0, -4]], [[1.5, 11], [1.5, 28], [10, 31], [2, 30]], [[-1.5, 27], [-12, 31], [-3, 33], [-1.5, 12]], [[4.4, -26], [-4.4, -26], [-6, -15], [6, -15]]]
  };
  return P => { for (const k in P.BAN) delete P.BAN[k]; return Object.assign(P.BAN, B); };
});
