/* PHỐ LUMA — căn hộ của người chơi: ô bày đồ, danh mục đồ, bản đồ va chạm. Thuần logic (chạy được trong Node/Worker), không chạm DOM.
 * Đơn vị mét, cùng hệ trục với di.js. Phòng 8 × 9 m: z âm là cửa kính nhìn ra phố, z dương là cửa ra.
 * PhoNha.O: 8 ô {id, ten, x, z, h (mặt trước của đồ, như h trong di.js), dung: chỗ đứng trước ô} · MON: mỗi ô 3 món
 * macDinh() → {ô: id món} · don(chon) → bản sạch (không sửa bản gốc) · ban(chon) → bản đồ đúng dạng PhoDi.BAN
 * Chú ý khi đặt camera: đừng kéo camera lại gần theo PhoDi.thoang với đồ trong nhà (mọi khối ở đây đều mỏng hơn 1 m nên thoang bỏ qua). */
(function (root, lam) { const m = lam(); if (typeof module === 'object' && module.exports) module.exports = m; else root.PhoNha = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const P2 = Math.PI / 2;
  /* rong × sau: chỗ đồ chiếm theo mặt của đồ; tron: bán kính; cả hai không có thì không chắn đường. nhan: độ cao đặt nhãn */
  const O = [
    { id: 'sofa', ten: 'Ghế sofa', x: 3.4, z: .9, h: P2, rong: 2.2, sau: .95, dung: [2.5, .9], nhan: 1.5 },
    { id: 'ban', ten: 'Bàn trà', x: 1.6, z: .9, h: 0, tron: .45, dung: [1.6, 1.85], nhan: 1.05 },
    { id: 'giuong', ten: 'Giường ngủ', x: -2.85, z: -3, h: -P2, rong: 1.8, sau: 2.2, dung: [-1.25, -3], nhan: 1.7 },
    { id: 'den', ten: 'Đèn đứng', x: -3.45, z: 2.1, h: -P2, tron: .3, dung: [-2.7, 2.1], nhan: 2.15 },
    { id: 'tham', ten: 'Thảm', x: 1.6, z: .9, h: 0, dung: [.35, .9], nhan: .3 },
    { id: 'tranh', ten: 'Tranh tường', x: -3.98, z: .4, h: -P2, dung: [-3, .4], nhan: 2.6 },
    { id: 'cay', ten: 'Cây cảnh', x: 3.4, z: -3.9, h: 0, tron: .42, dung: [2.55, -3.9], nhan: 1.75 },
    { id: 'goc', ten: 'Góc giải trí', x: 3.4, z: -2.3, h: P2, rong: 1.7, sau: .95, dung: [2.45, -2.3], nhan: 1.9 }
  ];
  const BANG = {
    sofa: [['sofa-vai', 'Sofa vải xanh', 0], ['sofa-nhung', 'Sofa nhung đỏ', 90], ['sofa-hoang', 'Sofa hoàng gia', 320]],
    ban: [['ban-go', 'Bàn gỗ tròn', 0], ['ban-da', 'Bàn mặt đá', 70], ['ban-tra', 'Bàn trà viền vàng', 220]],
    giuong: [['giuong-go', 'Giường gỗ', 0], ['giuong-may', 'Giường mây bồng', 110], ['giuong-man', 'Giường màn nhung', 380]],
    den: [['den-vai', 'Đèn chụp vải', 0], ['den-cau', 'Đèn quả cầu', 60], ['den-quat', 'Đèn nan quạt', 240]],
    tham: [['tham-tron', 'Thảm tròn', 0], ['tham-soc', 'Thảm viền vàng', 50], ['tham-quat', 'Thảm hoa nắng', 180]],
    tranh: [['tranh-nui', 'Tranh núi đêm', 0], ['tranh-bo', 'Bộ ba tranh', 40], ['tranh-nang', 'Tranh mặt trời', 260]],
    cay: [['cay-nho', 'Chậu cây nhỏ', 0], ['cay-la', 'Cây lá to', 45], ['cay-quat', 'Cây quất vàng', 190]],
    goc: [['goc-hat', 'Máy hát cổ', 0], ['goc-ca', 'Bể cá cảnh', 120], ['goc-dan', 'Đàn piano', 400]]
  };
  const MON = []; for (const o of O) for (const [id, ten, gia] of BANG[o.id]) MON.push({ id, o: o.id, ten, gia });

  const macDinh = () => Object.fromEntries(O.map(o => [o.id, BANG[o.id][0][0]]));
  function don(chon) {
    const ra = macDinh(); if (!chon || typeof chon !== 'object') return ra;
    for (const o of O) if (BANG[o.id].some(m => m[0] === chon[o.id])) ra[o.id] = chon[o.id];
    return ra;
  }

  /* khối chắn đường của một ô; khối nào hai cạnh đều từ 1 m trở lên thì xẻ đôi để không chắn camera */
  function khoi(o) {
    const ngang = Math.abs(Math.sin(o.h)) > .5, w = ngang ? o.sau : o.rong, d = ngang ? o.rong : o.sau, x0 = o.x - w / 2, z0 = o.z - d / 2;
    if (Math.min(w, d) < 1) return [[x0, z0, x0 + w, z0 + d]];
    return [[x0, z0, x0 + w, z0 + d / 2], [x0, z0 + d / 2, x0 + w, z0 + d]];
  }
  const TU = [-4, -.45, -3.55, 1.25];                          // tủ thấp cố định dưới tranh
  function ban(chon) {
    don(chon);                                                 // hiện mọi món trong một ô chiếm chỗ như nhau
    const hop = [TU.slice()], tron = [];
    for (const o of O) { if (o.rong) hop.push(...khoi(o)); else if (o.tron) tron.push([o.x, o.z, o.tron]); }
    return {
      dat: { x0: -4, x1: 4, z0: -4.5, z1: 4.5 },
      vao: { x: 0, z: 3.3, h: 0 },
      hop, tron,
      noi: O.map(o => ({ id: o.id, ten: o.ten, x: o.x, z: o.z, dung: o.dung.slice(), cao: o.nhan })),
      cua: { x: .9, z: 4.05 },                                 // đi xuống qua vạch này trong khoảng |x| là ra khỏi nhà
      nguoi: []
    };
  }
  return { O, MON, TU, macDinh, don, ban };
});
