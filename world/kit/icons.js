/* Bộ biểu tượng nét mảnh dùng chung (thay chữ cho gọn trên điện thoại). LpIc('pearl') → chuỗi <svg>. */
(function () {
  var P = {
    pearl: '<circle cx="12" cy="12" r="8"/><path d="M8.5 9.5a4.5 4.5 0 0 1 3-2.2"/>',
    bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    near: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    goal: '<path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>',
    rows: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    level: '<path d="M4 18l5-6 4 3 7-9M15 6h5v5"/>',
    tetris: '<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/><path d="M20 4v16" />',
    spin: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/>',
    send: '<path d="M12 20V5M6 11l6-6 6 6"/>',
    recv: '<path d="M12 4v15M6 13l6 6 6-6"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    skull: '<path d="M12 3a7.5 7.5 0 0 0-5 13v3h10v-3a7.5 7.5 0 0 0-5-13zM9.5 12.5h.01M14.5 12.5h.01M10.5 19v-2M13.5 19v-2"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 10c0-1 1-1.6 2.5-1.6s2.5.6 2.5 1.6-1 1.5-2.5 1.8-2.5.8-2.5 1.8 1 1.6 2.5 1.6 2.5-.6 2.5-1.6"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    fish: '<path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z"/><circle cx="8" cy="11" r="1"/>',
    slice: '<path d="M6.2 17.8A8.200 8.200 0 0 1 17.800 6.200M18.900 8.300A8.200 8.200 0 0 1 8.300 18.900M3 21L21 3"/>',
    call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/>',
    hold: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    next: '<path d="M7 6l6 6-6 6M13 6l6 6-6 6"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v13M8 10.5h8M4.5 13.5c.5 4 3.5 6.5 7.5 6.5s7-2.5 7.5-6.5"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    crown: '<path d="M4 18h16M4.5 15L3.5 7l5 3.5L12 5l3.5 5.5 5-3.5-1 8z"/>',
    lock: '<rect x="5.5" y="11" width="13" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
    home: '<path d="M4 11l8-7 8 7M6 10v10h4v-6h4v6h4V10"/>'
  };
  window.LpIc = function (n, cls) {
    return '<svg class="lpic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>';
  };
  /* Icon có màu dùng chung mọi game: tim (mạng chơi), sao, bánh răng. Hình chỉ vẽ ở đây; màu lấy theo bộ icon đang dùng (Shop Plaza ghi lpBoIcon, không có là ruby).
     LpTim('mat'), LpSao(lớp), LpRang(lớp) → chuỗi <svg>; LpTim.trong(x, y, cỡ, lớp) → tim đặt trong một <svg> khác; HTML tĩnh ghi <use href="#lpRang"/>.
     LpBo.hinh('tim', 'jade') → hình của một bộ bất kỳ, cho Shop. Cỡ, bóng và kiểu tắt (tim mất, sao chưa đạt) do CSS từng game. Thêm bộ mới: một dòng ở BO và một món 'icon-…' trong core/economy.jseconomy.js. */
  var BO = {      // tim: 4 màu trên xuống · vien: viền tim · sao: 3 màu · nut: viền sao · rang: 3 màu · nen: lòng bánh răng · mat: thêm mặt cắt pha lê
    ruby: { tim: ['#ffb3c4', '#ff3b61', '#b80f33', '#6e061d'], vien: ['#fff8d6', '#f5c35b', '#a86a18'], sao: ['#fff6c4', '#ffd045', '#f09a1c'], nut: '#7a430a', rang: ['#fffdf4', '#ffe094', '#c98924'], nen: '#0d1430' },
    jade: { tim: ['#d2ffe9', '#2fd999', '#0a8a5b', '#03402b'], vien: ['#fff8d6', '#f5c35b', '#a86a18'], sao: ['#f1ffd8', '#8cf0a8', '#1fae74'], nut: '#0b4a32', rang: ['#f4fff9', '#9af0c4', '#1f9468'], nen: '#062a1e' },
    thach: { tim: ['#f3dcff', '#b46bff', '#6a22c4', '#300a6a'], vien: ['#fff1ea', '#f2b59c', '#9a5340'], sao: ['#fff0fb', '#eeb0ff', '#a552e8'], nut: '#48147a', rang: ['#fff6f2', '#f5c3ae', '#a75c48'], nen: '#260a46' },
    dem: { tim: ['#e6f7ff', '#55b4ff', '#1d46cc', '#0a1560'], vien: ['#ffffff', '#cfdcee', '#6a7b98'], sao: ['#ffffff', '#b9e4ff', '#5a8cf0'], nut: '#16285e', rang: ['#ffffff', '#ccd9ec', '#6d7e9c'], nen: '#0a1540', mat: 1 }
  };
  var doc = function (id, m, moc) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' + m.map(function (c, i) { return '<stop offset="' + moc[i] + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient>'; };
  var diem = function (r, i) { var a = Math.PI * (i / 5 - .5); return (12 + r * Math.cos(a)).toFixed(2) + ' ' + (12.6 + r * Math.sin(a)).toFixed(2); }, SAO = '', TOI = '';
  for (var i = 0; i < 10; i++) { SAO += (i ? 'L' : 'M') + diem(i % 2 ? 4.7 : 10.4, i); if (i % 2 === 0) TOI += 'M12 12.6L' + diem(10.4, i) + 'L' + diem(4.7, i + 1) + 'z'; }
  var VE = {
    tim: function (b, k) {
      return '<defs>' + doc(k + 'a', b.tim, [0, .35, .78, 1]) + '<linearGradient id="' + k + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="' + b.tim[1] + '" stop-opacity=".1"/><stop offset="1" stop-color="' + b.tim[3] + '" stop-opacity=".4"/></linearGradient>' + doc(k + 'c', b.vien, [0, .5, 1]) + '</defs>' +
        '<path d="M12 21.4S3.4 15.8 3.4 9.5C3.4 6.2 5.9 3.9 8.8 3.9c1.6 0 2.7.8 3.2 1.9.5-1.1 1.6-1.9 3.2-1.9 2.9 0 5.4 2.3 5.4 5.6 0 6.3-8.6 11.9-8.6 11.9z" fill="url(#' + k + 'a)" stroke="url(#' + k + 'c)" stroke-width="1.35" stroke-linejoin="round"/>' +
        '<path stroke="none" d="M12 5.8c-.5-1.1-1.6-1.9-3.2-1.9-2.9 0-5.4 2.3-5.4 5.6 0 2.4 1.3 4.8 3.1 6.9L12 10.6z" fill="url(#' + k + 'b)"/>' +
        (b.mat ? '<path stroke="none" d="M8.4 8.6h7.2L12 20z" fill="#fff" opacity=".22"/><path d="M4.4 9.8l4-1.2h7.2l4 1.2M8.4 8.6L12 20l3.6-11.400M8.4 8.6l.4-3.900M15.6 8.6l-.4-3.900M8.4 8.6L12 6.200l3.600 2.400" fill="none" stroke="#fff" stroke-width=".5" stroke-linejoin="round" opacity=".6"/>' : '') +
        '<path stroke="none" d="M12 20.1s-6.8-4.5-7.4-9.6c.4 4.1 5 7.4 7.4 8.7 2.4-1.3 7-4.6 7.4-8.7-.6 5.1-7.4 9.6-7.4 9.6z" fill="#fff0c8" opacity=".28"/>' +
        '<path d="M6.4 9.1c.2-1.8 1.5-3.1 3.1-3.2" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>' +
        '<path stroke="none" d="M16.8 6.4l.45 1.15 1.15.45-1.15.45-.45 1.15-.45-1.15-1.15-.45 1.15-.45z" fill="#fffdf0"/>';
    },
    sao: function (b, k) {
      return '<defs>' + doc(k + 'a', b.sao, [0, .5, 1]) + '</defs><path d="' + SAO + 'z" fill="url(#' + k + 'a)" stroke="' + b.nut + '" stroke-width="1.100" stroke-linejoin="round"/>' +
        '<path stroke="none" d="' + TOI + '" fill="' + b.nut + '" opacity=".2"/>';
    },
    rang: function (b, k) {
      return '<defs>' + doc(k + 'a', b.rang, [0, .48, 1]) + '<linearGradient id="' + k + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + b.rang[0] + '"/><stop offset="1" stop-color="' + b.rang[2] + '"/></linearGradient></defs>' +
        '<path fill="url(#' + k + 'a)" stroke="#1c1206" stroke-opacity=".7" stroke-width=".6" stroke-linejoin="round" d="M10.4 1.6h3.2l.55 2.55a7.8 7.8 0 0 1 1.75.73l2.2-1.42 2.26 2.26-1.42 2.2c.32.54.56 1.13.73 1.75l2.55.55v3.2l-2.55.55a7.8 7.8 0 0 1-.73 1.75l1.42 2.2-2.26 2.26-2.2-1.42a7.8 7.8 0 0 1-1.75.73l-.55 2.55h-3.2l-.55-2.55a7.8 7.8 0 0 1-1.75-.73l-2.2 1.42-2.26-2.26 1.42-2.2a7.8 7.8 0 0 1-.73-1.75l-2.55-.55v-3.2l2.55-.55c.17-.62.41-1.21.73-1.75l-1.42-2.2 2.26-2.26 2.2 1.42c.54-.32 1.13-.56 1.75-.73z"/>' +
        '<circle cx="12" cy="12" r="5.2" fill="' + b.nen + '" stroke="url(#' + k + 'b)" stroke-width="1"/><path stroke="none" d="M12 8.2l1.1 2.7 2.7 1.1-2.7 1.1-1.1 2.7-1.1-2.7-2.7-1.1 2.7-1.1z" fill="url(#' + k + 'a)"/><circle stroke="none" cx="12" cy="12" r="1.2" fill="' + b.rang[0] + '"/>';
    }
  };
  var TEN = { tim: 'lpTim', sao: 'lpSao', rang: 'lpRang' }, kho = {};
  var nay = function () { var k; try { k = localStorage.getItem('lpBoIcon'); } catch (e) {} return Object.prototype.hasOwnProperty.call(BO, k) ? k : 'ruby'; };
  function bay(duoi, bo) { // một kho cho bộ đang dùng (đuôi ''), thêm kho riêng cho mỗi bộ Shop cần xem. Kho thu về 0 chứ không display:none, để gradient chạy được ở mọi trình duyệt
    if (kho[duoi] === bo || !document.body) return; var e = document.getElementById('lpKho' + duoi);
    if (!e) { document.body.insertAdjacentHTML('afterbegin', '<svg id="lpKho' + duoi + '" width="0" height="0" style="position:absolute" aria-hidden="true"></svg>'); e = document.getElementById('lpKho' + duoi); }
    e.innerHTML = Object.keys(VE).map(function (n) { var id = TEN[n] + duoi; return '<symbol id="' + id + '" viewBox="0 0 24 24">' + VE[n](BO[bo], id) + '</symbol>'; }).join(''); kho[duoi] = bo;
  }
  var ve = function (id, cls) { return '<svg class="' + id + ' ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#' + id + '"/></svg>'; };
  var veNay = function (id) { return function (cls) { bay('', nay()); return ve(id, cls); }; };
  window.LpTim = veNay('lpTim'); window.LpSao = veNay('lpSao'); window.LpRang = veNay('lpRang');
  window.LpTim.trong = function (x, y, d, cls) { bay('', nay()); return '<use class="' + (cls || '') + '" href="#lpTim" x="' + x + '" y="' + y + '" width="' + d + '" height="' + d + '"/>'; };
  window.LpBo = {
    ds: Object.keys(BO), nay: nay,
    dat: function (bo) { try { if (bo && bo !== 'ruby') localStorage.setItem('lpBoIcon', bo); else localStorage.removeItem('lpBoIcon'); } catch (e) {} bay('', nay()); },
    hinh: function (n, bo, cls) { bay('-' + bo, bo); return ve(TEN[n] + '-' + bo, cls); }
  };
  addEventListener('storage', function (e) { if (e.key === 'lpBoIcon' || e.key === null) bay('', nay()); });      // mua hoặc đổi bộ trong bảng Shop nhúng: game đang mở đổi theo ngay
  if (document.body) bay('', nay()); else addEventListener('DOMContentLoaded', function () { bay('', nay()); });
})();
