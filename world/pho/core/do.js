/* PHỐ LUMA — tủ đồ và tiệm thời trang: danh mục món, giá, bảng màu, bản lưu. Thuần logic (Node/Worker), không chạm DOM.
 * Mua một món là dùng được mọi màu của món đó. Khuôn mặt, màu da, màu tóc luôn miễn phí.
 * PhoDo.LOAI: các ô {id, ten} · MON: {id, o, ten, gia, trum?: áo liền không mặc quần} · macDinh() → bộ đồ · docLuu(s) → bản lưu sạch {co, mac, nha:{co, bay}}
 * chon(mac, món) → bộ đồ mới · chuaCo(luu, mac) → các món đang thử mà chưa mua · hop(luu, mac) → bộ đồ chỉ gồm món đã có · mua(luu, vang, ids) → {ok, tru, luu} · dang(mac) → dáng cho nguoi.js */
(function (root, lam) { const m = lam(typeof module === 'object' && module.exports ? require('./nha.js') : root.PhoNha); if (typeof module === 'object' && module.exports) module.exports = m; else root.PhoDo = m; })(typeof self !== 'undefined' ? self : this, function (Nha) {
  'use strict';
  const LOAI = [{ id: 'mat', ten: 'Khuôn mặt' }, { id: 'toc', ten: 'Tóc' }, { id: 'ao', ten: 'Áo' }, { id: 'quan', ten: 'Quần' }, { id: 'giay', ten: 'Giày' }, { id: 'kem', ten: 'Phụ kiện' }];
  const BANG = {
    mat: [['nu', 'Nét mềm', 0], ['nam', 'Nét đậm', 0]],
    toc: [['toc-ngan', 'Tóc ngắn rẽ ngôi', 0], ['toc-dai', 'Tóc dài lượn sóng', 0], ['toc-bob', 'Tóc ngang cằm', 0], ['toc-duoi', 'Tóc đuôi ngựa', 40], ['toc-bui', 'Tóc búi cao', 50], ['toc-xoan', 'Tóc xoăn bồng', 70], ['toc-hai-bim', 'Tóc hai chùm', 70]],
    ao: [['ao-thun', 'Áo thun', 0], ['ao-len', 'Áo len cổ lọ', 0], ['hoodie', 'Áo nỉ có mũ', 60], ['khoac', 'Áo khoác bóng chày', 110], ['vest', 'Áo vest', 160], ['ao-dai', 'Áo dài', 220], ['dam', 'Đầm dạ hội', 280]],
    quan: [['jean', 'Quần jean', 0], ['quan-ngan', 'Quần ngắn', 0], ['quan-au', 'Quần âu', 70], ['vay-xep', 'Váy xếp ly', 90]],
    giay: [['sneaker', 'Giày thể thao', 0], ['giay-tay', 'Giày tây', 60], ['cao-got', 'Giày cao gót', 80], ['bot', 'Bốt da', 100]],
    kem: [['kinh', 'Kính gọng tròn', 40], ['no-toc', 'Nơ cài tóc', 40], ['mu-noi', 'Mũ nồi', 80], ['tai-meo', 'Bờm tai mèo', 120]]
  };
  const MON = []; for (const l of LOAI) for (const [id, ten, gia] of BANG[l.id]) MON.push({ id, o: l.id, ten, gia, trum: id === 'dam' });
  const TRA = Object.fromEntries(MON.map(m => [m.id, m]));

  /* màu. áo: [chính, phụ, nhấn]; còn lại: một màu (tóc kèm màu mắt) */
  const MAU = {
    mat: [0xf6cdae, 0xf0bd96, 0xdca277, 0xc08258, 0x8a5636],
    toc: [[0x1e1820, 0x4a2a18], [0x3a2117, 0x6b3a1e], [0x6b3420, 0x2f6b4a], [0x9a5730, 0x7a4a1c], [0xd9a860, 0x2f59a8], [0x8e2436, 0x7a3d1c], [0x4a3a86, 0x7a3f8a], [0xcfc6d8, 0x4a6f9a]],
    ao: [[0xf1e8d8, 0x2a1f36, 0xb0243c], [0x2f3560, 0xf6f1e6, 0xd7a53a], [0xb0122f, 0xf6e6d4, 0xf0c264], [0x0f7462, 0xf6ecd8, 0xe0a83c], [0x2448ae, 0xe8eefc, 0xe4ebff], [0x6a2670, 0xf3e6ef, 0xf0c264], [0xe28aa2, 0xfff3f0, 0xfff0d0], [0x26222e, 0xefe6da, 0xd7a53a]],
    quan: [0x2c4a86, 0x2a2f55, 0x26222e, 0xe0cfab, 0x6a4a34, 0x8e2436, 0x0d5f51],
    giay: [0xf4efe6, 0x1c1420, 0x5a3018, 0xb0122f, 0x2448ae, 0xd7b25a],
    kem: [0xb0243c, 0x26222e, 0xf1e8d8, 0xd7a53a]
  };
  const DAU_ = ['no-toc', 'mu-noi', 'tai-meo'];                // đồ đội đầu: mỗi lúc một món

  const macDinh = () => ({ mat: 'nu', da: 0, toc: 'toc-dai', mToc: 1, ao: 'ao-len', mAo: 0, quan: 'jean', mQuan: 0, giay: 'sneaker', mGiay: 0, kem: [], mKem: 0 });
  const KHOA = { mat: 'da', toc: 'mToc', ao: 'mAo', quan: 'mQuan', giay: 'mGiay', kem: 'mKem' };       // ô → khóa màu trong bộ đồ
  function donMac(m) {
    const r = macDinh(); if (!m || typeof m !== 'object') return r;
    for (const l of LOAI) { const k = KHOA[l.id], v = m[k]; if (Number.isInteger(v) && v >= 0 && v < MAU[l.id].length) r[k] = v; if (l.id !== 'kem' && TRA[m[l.id]] && TRA[m[l.id]].o === l.id) r[l.id] = m[l.id]; }
    if (Array.isArray(m.kem)) { let dau = 0; for (const x of m.kem) if (TRA[x] && TRA[x].o === 'kem' && !r.kem.includes(x) && !(DAU_.includes(x) && dau++)) r.kem.push(x); }
    return hopNhau(r, 'ao');
  }
  function docLuu(s) {
    s = s && typeof s === 'object' ? s : {}; const co = Array.isArray(s.co) ? [...new Set(s.co)].filter(i => TRA[i] && TRA[i].gia > 0) : [], n = s.nha && typeof s.nha === 'object' ? s.nha : {};
    const nc = Array.isArray(n.co) ? [...new Set(n.co)].filter(i => Nha.MON.some(m => m.id === i && m.gia > 0)) : [], bay = Nha.don(n.bay), md = Nha.macDinh();
    for (const o in bay) if (bay[o] !== md[o] && !nc.includes(bay[o])) bay[o] = md[o];
    const luu = { co, mac: null, nha: { co: nc, bay } }; luu.mac = hop(luu, donMac(s.mac)); return luu;
  }
  const coMon = (luu, id) => !!TRA[id] && (TRA[id].gia === 0 || luu.co.includes(id));
  const hopNhau = (r, o) => { if (r.ao === 'ao-dai' && r.quan === 'vay-xep') { if (o === 'quan') r.ao = 'ao-len'; else r.quan = 'jean'; } return r; };      // áo dài mặc với quần, không với váy
  function chon(mac, id) {
    const m = TRA[id], r = donMac(mac); if (!m) return r;
    if (m.o !== 'kem') { r[m.o] = id; return hopNhau(r, m.o); }
    if (r.kem.includes(id)) r.kem = r.kem.filter(x => x !== id); else { if (DAU_.includes(id)) r.kem = r.kem.filter(x => !DAU_.includes(x)); r.kem.push(id); }
    return r;
  }
  const chonMau = (mac, o, i) => donMac(Object.assign({}, mac, { [KHOA[o]]: i }));
  /* quần nằm dưới đầm dài thì không tính */
  const dangMac = mac => [mac.toc, mac.ao, TRA[mac.ao].trum ? null : mac.quan, mac.giay, ...mac.kem].filter(Boolean);
  const chuaCo = (luu, mac) => dangMac(mac).filter(i => !coMon(luu, i)).map(i => TRA[i]);
  /* món chưa có thì trả về món đang mặc trong bản lưu, không có nữa thì món mặc định */
  function hop(luu, mac) {
    const r = donMac(mac), cu = luu.mac || macDinh(), md = macDinh();
    for (const o of ['toc', 'ao', 'quan', 'giay']) if (!coMon(luu, r[o])) r[o] = coMon(luu, cu[o]) ? cu[o] : md[o];
    r.kem = r.kem.filter(i => coMon(luu, i)); return hopNhau(r, 'ao');
  }
  function mua(luu, vang, ids) {
    const ds = [...new Set(ids)].filter(i => TRA[i] && !coMon(luu, i)), tru = ds.reduce((a, i) => a + TRA[i].gia, 0);
    if (!ds.length || !(vang >= tru)) return { ok: false, tru, luu }; return { ok: true, tru, luu: Object.assign({}, luu, { co: [...luu.co, ...ds] }) };
  }
  /* nhà: cùng cách mua */
  const coNha = (luu, id) => { const m = Nha.MON.find(x => x.id === id); return !!m && (m.gia === 0 || luu.nha.co.includes(id)); };
  function muaNha(luu, vang, id) {
    const m = Nha.MON.find(x => x.id === id); if (!m || coNha(luu, id) || !(vang >= m.gia)) return { ok: false, tru: m ? m.gia : 0, luu };
    return { ok: true, tru: m.gia, luu: Object.assign({}, luu, { nha: { co: [...luu.nha.co, id], bay: Object.assign({}, luu.nha.bay, { [m.o]: id }) } }) };
  }
  const bay = (luu, id) => { const m = Nha.MON.find(x => x.id === id); return m && coNha(luu, id) ? Object.assign({}, luu, { nha: { co: luu.nha.co, bay: Object.assign({}, luu.nha.bay, { [m.o]: id }) } }) : luu; };

  const nhat = c => [16, 8, 0].reduce((a, k) => { const v = c >> k & 255; return a | Math.round(v + (255 - v) * .22) << k; }, 0);      // lai quần, viền váy
  function dang(mac) {
    const m = donMac(mac), [chinh, phu, nhan] = MAU.ao[m.mAo], [mauToc, mauMat] = MAU.toc[m.mToc], r = { id: 'toi', mat: m.mat, da: MAU.mat[m.da], toc: m.toc, mauToc, mauMat, ao: m.ao, chinh, phu, nhan, giay: m.giay, mauGiay: MAU.giay[m.mGiay], mauQuan: MAU.quan[m.mQuan], mauQuan2: nhat(MAU.quan[m.mQuan]), kem: m.kem.slice(), mauKem: MAU.kem[m.mKem] };
    if (!TRA[m.ao].trum) r.quan = m.quan; return r;
  }
  return { LOAI, MON, MAU, TRA, KHOA, macDinh, donMac, docLuu, coMon, chon, chonMau, chuaCo, hop, mua, dang, coNha, muaNha, bay };
});
