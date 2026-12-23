/* LUMA SLICE — các màn phụ: màn chờ có ba chế độ, kết quả, hướng dẫn. Chỉ dựng HTML vào #overlay qua phu(); không đụng ván chơi. */
export function taoGiaoDien({R, phu, so, IC, MAU}) {
  const $ = i => document.getElementById(i);
  /* lặng: theo lpPrefs.calm, chưa chọn thì theo cài đặt giảm chuyển động của máy (y như slice.js) */
  const lang = matchMedia('(prefers-reduced-motion: reduce)');
  const tinh = () => { let p = {}; try { p = JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}; } catch (e) {} return p.calm === undefined || p.calm === null ? lang.matches : !!p.calm; };
  const svg = (p, v = '0 0 48 48') => '<svg viewBox="' + v + '" aria-hidden="true">' + p + '</svg>';
  const vang = '<img class="slV" src="../img/gold.webp" alt="Vàng" width="24" height="24" draggable="false">';
  const BT = {
    votan: svg('<path d="M24 24c-4-5.500-7-8-11-8a8 8 0 0 0 0 16c4 0 7-2.500 11-8s7-8 11-8a8 8 0 0 1 0 16c-4 0-7-2.500-11-8z" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>'),
    gio: svg('<g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="24" cy="27" r="15" stroke-width="3.600"/><path d="M19 5h10M24 6v6M36 13l3-3" stroke-width="3.600"/><path d="M24 27l6-7" stroke-width="4"/></g>'),
    ngay: svg('<g fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="10" width="34" height="32" rx="6"/><path d="M16 5v10M32 5v10M7 19h34"/></g><path d="m24 22.500 2.600 5.300 5.900.9-4.300 4.100 1 5.800-5.200-2.800-5.200 2.800 1-5.800-4.300-4.100 5.900-.9z" fill="currentColor"/>')
  };
  const LUAT = {votan: '3 tim · chọn phép sau mỗi đợt', gio: 'Không tim · trúng gai trừ 5 giây', ngay: 'Cả Plaza chung loạt quả · mỗi ngày 1 lượt'};

  /* o: {save, day, mode, onMode(mode), onStart(), onHoc()} */
  function cho(o) {
    const sv = o.save;
    phu('<button type="button" class="slVe" id="veBtn" aria-label="Về Plaza">' + svg('<path d="M29 11 16 24l13 13" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>') + '</button>' +
      '<h1 class="slLogo"><img src="img/logo.webp" alt="LUMA SLICE" width="640" height="180" draggable="false"></h1>' +
      '<div class="slModes" role="group" aria-label="Chế độ chơi">' + Object.keys(R.CHE_DO).map(id => '<button type="button" data-cd="' + id + '">' + BT[id] + '<span>' + R.CHE_DO[id].ten + '</span></button>').join('') + '</div>' +
      '<div class="slTin" id="slTin" aria-live="polite"></div>' +
      '<p class="slHomNay"><span>Vàng hôm nay</span>' + vang + '<b>' + so(R.vangHomNay(sv, o.day)) + '/' + so(R.TRAN) + '</b></p>' +
      '<button type="button" class="btnGold" id="goBtn">BẮT ĐẦU</button><button type="button" class="btnGhost" id="hocBtn">Hướng dẫn</button>', 'cho');
    const chon = id => {
      document.querySelectorAll('.slModes [data-cd]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cd === id));
      const het = id === 'ngay' && !R.conNgay(sv, o.day);
      let kl;
      if (id === 'ngay') kl = het ? '<small>Điểm hôm nay</small><b>' + so(sv.ngay.diem) + '</b>' : '<small>Hôm nay</small><em>Chưa chơi</em>';
      else { const c = id === 'gio' ? sv.gio : sv.cao; kl = c ? '<small>Kỷ lục</small><b>' + so(c) + '</b>' : '<small>Kỷ lục</small><em>Chưa có</em>'; }
      $('slTin').innerHTML = '<p class="slKl">' + kl + '</p><p class="slLuat">' + (het ? 'Đã hết lượt, mai có loạt quả mới' : LUAT[id]) + '</p>';
      const go = $('goBtn'); go.disabled = het; go.textContent = het ? 'MAI CHƠI TIẾP' : 'BẮT ĐẦU';
    };
    document.querySelectorAll('.slModes [data-cd]').forEach(b => { b.onclick = () => { o.onMode(b.dataset.cd); chon(b.dataset.cd); }; });
    chon(o.mode);
    $('goBtn').onclick = o.onStart; $('hocBtn').onclick = o.onHoc;
    $('veBtn').onclick = () => { if (window.LumaBack) LumaBack.back(); else location.href = '../index.html'; };
  }

  /* bộ phép của ván: cặp ghép đứng trước, rồi từng phép kèm chấm bậc; nhấn giữ (kit/hold-tip.js) ra tên và tác dụng.
     data-tip ghép hai câu đã dịch sẵn bằng LpT, vì i18n chỉ dịch được nguyên câu */
  const T = s => window.LpT ? LpT(s) : s;
  const tip = (ten, mo) => ' data-tip="<b>' + T(ten) + '</b> ' + T(mo) + '" role="img" aria-label="' + T(ten) + '"';
  const bieu = p => '<span style="color:' + MAU[p] + '">' + IC[p] + '</span>';
  function boPhep(g) {
    const ds = Object.keys(g.phep || {}).filter(p => g.phep[p] > 0);
    if (g.mode === 'gio' || !ds.length) return '';
    const cap = Object.keys(R.GHEP).filter(k => R.coGhep(g, k));
    return '<div class="slBo">' +
      (cap.length ? '<div class="slCap">' + cap.map(k => '<i' + tip(R.GHEP[k].ten, R.GHEP[k].mo) + '>' + R.GHEP[k].can.map(bieu).join('') + '</i>').join('') + '</div>' : '') +
      '<div class="slDs' + (ds.length > 7 ? ' nhieu" style="--cot:' + Math.ceil(ds.length / 2) : '') + '">' + ds.map(p => '<i' + tip(R.PHEP[p].ten, R.PHEP[p].mo[g.phep[p] - 1]) + '>' + bieu(p) + '<s style="color:' + MAU[p] + '">' + '<u></u>'.repeat(g.phep[p]) + '</s></i>').join('') + '</div></div>';
  }

  /* o: {g, kq: kết quả của R.chot, save, day, onLai(), onCho()} */
  function het(o) {
    const g = o.g, kq = o.kq, m = g.mode, ngay = m === 'ngay', cao = m === 'gio' ? o.save.gio : o.save.cao;
    const o4 = (n, ten) => '<span><b>' + so(n) + '</b><small>' + ten + '</small></span>';
    const thuong = (kq.vang ? '<p class="slThuong">' + vang + '<b>+' + so(kq.vang) + '</b></p>' : '') +
      (kq.tran ? '<p class="slNho">Đã đủ Vàng hôm nay</p>' : !ngay && kq.tiep ? '<p class="slNho">Còn ' + so(kq.tiep - g.diem) + ' điểm tới mốc Vàng kế</p>' : '');
    phu('<h2>' + (ngay ? 'Thử thách ngày' : m === 'gio' ? 'Hết giờ' : 'Hết ván') + '</h2>' +
      '<div class="slTong"><p class="slDiem">' + so(tinh() ? g.diem : 0) + '</p>' +
      (kq.moi && g.diem > 0 ? '<p class="slMoi">Kỷ lục mới</p>' : !ngay && cao ? '<p class="slCu"><span>Kỷ lục</span> <b>' + so(cao) + '</b></p>' : '') + '</div>' +
      (thuong ? '<div class="slQua">' + thuong + '</div>' : '') +
      '<div class="slKe' + (m === 'gio' ? ' ba' : '') + '">' + (m === 'gio' ? '' : o4(g.w, 'Đợt')) + o4(g.cat, 'Quả') + o4(g.dep, 'Nhát đẹp') + o4(g.caoChuoi, 'Chuỗi dài nhất') + '</div>' +
      boPhep(g) +
      '<button type="button" class="btnGold" id="goBtn">' + (ngay ? 'VỀ CHẾ ĐỘ' : 'CHƠI LẠI') + '</button>' +
      (ngay ? '' : '<button type="button" class="btnGhost" id="modeBtn">Chế độ</button>') +
      '<a class="btnGhost slPlaza" href="../index.html">Về Plaza</a>' + (window.LumaGoiY ? LumaGoiY.html('slice') : ''), 'het');
    /* điểm đếm từ 0 lên trong chưa đầy 1 giây */
    const oD = document.querySelector('#overlay .slDiem'), t0 = performance.now(), dem = t => { if (!oD.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / 900)); oD.textContent = so(Math.round(g.diem * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(dem); else oD.classList.add('xong'); };
    if (!tinh() && g.diem > 0) requestAnimationFrame(dem); else oD.textContent = so(g.diem);
    /* ngón còn đang vuốt dở lúc hết ván: chờ một nhịp rồi mới nhận chạm */
    const luc = performance.now(), cham = f => () => { if (performance.now() - luc > 350) f(); };
    $('goBtn').onclick = cham(ngay ? o.onCho : o.onLai); if (!ngay) $('modeBtn').onclick = cham(o.onCho);
  }

  /* ---------- hướng dẫn: ba bước, hình động bằng SVG + CSS (giao-dien.css); lặng thì hình đứng yên ở khung nói rõ nhất ---------- */
  const qua = (x, y, r, vo, ruot) => '<g transform="translate(' + x + ' ' + y + ') rotate(-21.600)">' + [1, 0].map(tren => '<g class="' + (tren ? 'hTren' : 'hDuoi') + '"><path d="M' + -r + ' 0A' + r + ' ' + r + ' 0 0 ' + tren + ' ' + r + ' 0Z" fill="' + vo + '"/><ellipse rx="' + (r - 4) + '" ry="' + r * .16 + '" fill="' + ruot + '"/></g>').join('') + '</g>';
  const gai = (x, y) => '<g transform="translate(' + x + ' ' + y + ')"><path d="' + [...Array(10)].map((_, i) => { const a = i * Math.PI / 5, p = (rr, aa) => (Math.cos(aa) * rr).toFixed(1) + ' ' + (Math.sin(aa) * rr).toFixed(1); return (i ? 'L' : 'M') + p(46, a) + 'L' + p(29, a + Math.PI / 10); }).join('') + 'Z" fill="#2a2426" stroke="#ff3a22" stroke-width="3" stroke-linejoin="round"/><circle r="31" fill="#2a2426" stroke="#ff3a22" stroke-width="5"/><circle cx="-10" cy="-11" r="6" fill="#fff" opacity=".22"/></g>';
  const tim = (x, c) => '<path class="' + c + '" transform="translate(' + x + ' 14) scale(1.700)" d="M12 21S3.400 15.500 3.400 9.200C3.400 6 5.800 3.800 8.600 3.800c1.500 0 2.800.8 3.400 2 .6-1.200 1.900-2 3.400-2 2.800 0 5.200 2.200 5.200 5.400C20.600 15.500 12 21 12 21z"/>';
  const phep = (x, c, d, i) => '<g transform="translate(' + x + ' 180) scale(2.200)"><path class="hPhep" style="--d:' + i + '" d="' + d + '" fill="' + c + '"/></g>';
  const BUOC = [
    ['Vuốt qua quả để chém. Chém tiếp nửa đang bay, hoặc nhiều quả một nhát, thì thêm điểm.',
      qua(70, 168, 34, '#ff9a1f', '#ffd27a') + qua(150, 136, 34, '#e8d423', '#fff6a8') + qua(230, 105, 34, '#e8384a', '#ffc3c0') +
      '<path class="hNhat" pathLength="100" d="M14 190 286 82"/><text class="hDiem" x="150" y="58">+30</text>'],
    ['Tránh cầu gai viền đỏ, chỗ sắp có gai được báo trước ở đáy.',
      '<g class="hGai">' + gai(195, 132) + '</g><g class="hBao"><path d="M195 198 218 238h-46z" fill="#ff3a22"/><path d="M195 212v12M195 231v.5" stroke="#2a0503" stroke-width="5" stroke-linecap="round" fill="none"/></g>' +
      qua(74, 96, 34, '#ff9a1f', '#ffd27a') + '<path class="hNhat" pathLength="100" d="M14 118C70 104 118 66 176 34"/>'],
    ['Rớt quả mất tim, hết đợt được chọn phép.',
      tim(79, 'hTim') + tim(129, 'hTim') + tim(179, 'hTim hMat') +
      '<g class="hRot"><circle cx="150" cy="112" r="34" fill="#ff9a1f"/><circle cx="139" cy="101" r="9" fill="#fff" opacity=".3"/></g>' +
      phep(48, '#ffd05a', 'M3 17 16 3.500c.6 2.600-.3 5.200-2.500 7.500L6 18.500zM9.500 21 21 9c.6 2.400-.2 4.900-2.300 7L12 22z', 0) +
      phep(124, '#d9c2ff', 'M13.800 1.800 4.500 13.600h6l-1.500 8.600L19.500 9.800h-6.300z', 1) +
      phep(200, '#9ff0b8', 'M12 2 20 5v6.300c0 5-3.300 8.700-8 10.700-4.700-2-8-5.700-8-10.700V5z', 2)]
  ];
  let xong = null;
  /* Back của máy lúc đang xem hướng dẫn: về màn chờ, không rời game */
  if (window.LumaBack) LumaBack.add(() => { const e = $('overlay'); if (!xong || e.hidden || !e.classList.contains('hoc')) return false; xong(); return true; });
  /* o: {onXong()} */
  function hoc(o) {
    let i = 0;
    xong = () => { xong = null; o.onXong(); };
    const ve = () => {
      const cuoi = i === BUOC.length - 1;
      phu('<div class="slCham" role="img" aria-label="Bước ' + [i + 1] + '/' + BUOC.length + '">' + BUOC.map((_, k) => '<i class="' + (k === i ? 'co' : '') + '"></i>').join('') + '</div>' +
        '<svg class="slMinh' + (tinh() ? ' tinh' : '') + '" viewBox="0 0 300 250" aria-hidden="true">' + BUOC[i][1] + '</svg>' +
        '<p class="slCau">' + BUOC[i][0] + '</p>' +
        '<button type="button" class="btnGold" id="goBtn">' + (cuoi ? 'XONG' : 'TIẾP') + '</button>' +
        '<button type="button" class="btnGhost' + (cuoi ? ' an' : '') + '" id="skipBtn">Bỏ qua</button>', 'hoc');
      const luc = performance.now();
      $('goBtn').onclick = () => { if (performance.now() - luc < 250) return; if (cuoi) xong(); else { i++; ve(); } };
      $('skipBtn').onclick = () => xong();
    };
    ve();
  }
  return {cho, het, hoc};
}
