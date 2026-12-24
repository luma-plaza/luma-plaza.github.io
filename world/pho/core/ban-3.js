/* PHỐ LUMA — mặt bằng phố uốn cong, góc mẫu hướng Hoàng hôn (docs/KE-HOACH-WORLD-NANG-CAP.md, Đợt 1). Mở bằng pho/index.html?hoanghon ; không có tham số thì phố cũ giữ nguyên.
 * Lòng phố là dải giữa hai mép ranh: [z, mép trái, mép phải], cách nhau nửa mét. Nhà tròn mọc ra từ hai mép nên từ chỗ xuất hiện, trên màn dọc rất hẹp, vẫn thấy từng nhà quay mặt về mình. */
(function (root, lam) { const m = lam(); if (typeof module === 'object' && module.exports) module.exports = m; else root.PhoBan3 = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* mốc đi từ bờ biển (z dương) tới khách sạn (z âm) */
  const MOC = [[27, -5.4, 6.2], [20, -4.2, 5], [13, -3, 4.8], [3, -1.3, 5.2], [0, -2.7, 5.2], [-3, -3, 4.4], [-7, -2.5, 5.4], [-12, -.1, 6.6], [-16, -2.4, 5.6], [-20, -4, 3.7], [-24.5, -6, 5.4], [-29, -8.4, 8.4], [-38, -8.6, 8.6]];
  const ranh = []; for (let z = 27; z >= -38; z -= .5) { let i = 0; while (i < MOC.length - 2 && z < MOC[i + 1][0]) i++; const a = MOC[i], b = MOC[i + 1], u = (a[0] - z) / (a[0] - b[0]), A = MOC[Math.max(0, i - 1)], D = MOC[Math.min(MOC.length - 1, i + 2)], L = a[0] - b[0];
    const cong = k => { const m0 = i ? (b[k] - A[k]) / (A[0] - b[0]) * L : b[k] - a[k], m1 = i < MOC.length - 2 ? (D[k] - a[k]) / (a[0] - D[0]) * L : b[k] - a[k], u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1; }; ranh.push([z, cong(1), cong(2)]); }        // đường cong Hermite đi qua đúng các mốc
  /* nhà: tâm, bán kính, góc cửa (0 là quay về phía biển, dương là sang phải) */
  const nha = { reef: { x: -5.7, z: 3, r: 4, ry: .7 }, bonbon: { x: 8.7, z: -3, r: 4, ry: -.85 }, blocks: { x: -4.7, z: -13, r: 3.4, ry: .3 }, slice: { x: 7.1, z: -20.6, r: 3.2, ry: -.5 } };
  const N = (id, ten, dung, nhan) => ({ id, ten, x: nha[id].x + Math.sin(nha[id].ry) * nha[id].r, z: nha[id].z + Math.cos(nha[id].ry) * nha[id].r, dung, cao: 3, nhan, mo: true });
  const B = {
    moi: true, hoangHon: true, nhanToiDa: 3, nhanXa: 21, ranh, nha, dat: { x0: -9, x1: 9, z0: -36.2, z1: 26 }, vao: { x: .3, z: 21.5, h: 0 }, cua: { x: 1.9, z: -32.9 },
    noi: [{ id: 'khachsan', ten: 'LUMA Plaza', x: 0, z: -34, dung: [0, -33.2], cao: 7.6, mo: true }, N('reef', 'LUMA REEF', [-.6, 5.6], 3.95), N('bonbon', 'LUMA BONBON', [3.9, -.6], 3.4), N('blocks', 'LUMA BLOCKS', [.3, -9.6], 3.7), N('slice', 'LUMA SLICE', [3.6, -17.4], 3)],
    hop: [[-20, -44, 20, -34.2], [-9, 0, -2.8, 6], [5.6, -6, 11.8, 0], [-8, -14.6, -1.7, -10.6], [4.8, -23, 10, -18.4]], tron: [],
    nguoi: [[[-.6, 12], [2.4, 2], [2, -8], [3, 8]], [[3.4, 13], [0, 0], [2.8, -12], [1, 6]], [[3.6, -3], [0, -8], [3, -14], [1, -1]], [[-1.4, -20], [1, -26], [2, -16], [-3, -24]], [[4.8, -28], [-4, -27], [0, -22], [3, -26]], [[-3, 22], [3.6, 22], [2, 16], [-2, 16]]]
  };
  return P => { for (const k in P.BAN) delete P.BAN[k]; return Object.assign(P.BAN, B); };
});
