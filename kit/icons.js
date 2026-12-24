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
    home: '<path d="M4 11l8-7 8 7M6 10v10h4v-6h4v6h4V10"/>'
  };
  window.LpIc = function (n, cls) {
    return '<svg class="lpic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>';
  };
  /* Tim (mạng chơi) dùng chung mọi game: hình ruby viền vàng chỉ vẽ ở đây, đổi hình là đổi cả Plaza.
     LpTim('mat') → chuỗi <svg class="lpTim mat">; LpTim.trong(x, y, cỡ, lớp) → tim đặt trong một <svg> khác. Cỡ, bóng và kiểu tim mất do CSS từng game. */
  var TIM = '<defs><linearGradient id="lpTimA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3c4"/><stop offset=".35" stop-color="#ff3b61"/><stop offset=".78" stop-color="#b80f33"/><stop offset="1" stop-color="#6e061d"/></linearGradient><linearGradient id="lpTimB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffdce6" stop-opacity=".65"/><stop offset=".5" stop-color="#ff5e7e" stop-opacity=".1"/><stop offset="1" stop-color="#4d0014" stop-opacity=".4"/></linearGradient><linearGradient id="lpTimC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8d6"/><stop offset=".5" stop-color="#f5c35b"/><stop offset="1" stop-color="#a86a18"/></linearGradient></defs><symbol id="lpTim" viewBox="0 0 24 24"><path d="M12 21.4S3.4 15.8 3.4 9.5C3.4 6.2 5.9 3.9 8.8 3.9c1.6 0 2.7.8 3.2 1.9.5-1.1 1.6-1.9 3.2-1.9 2.9 0 5.4 2.3 5.4 5.6 0 6.3-8.6 11.9-8.6 11.9z" fill="url(#lpTimA)" stroke="url(#lpTimC)" stroke-width="1.35" stroke-linejoin="round"/><path stroke="none" d="M12 5.8c-.5-1.1-1.6-1.9-3.2-1.9-2.9 0-5.4 2.3-5.4 5.6 0 2.4 1.3 4.8 3.1 6.9L12 10.6z" fill="url(#lpTimB)"/><path stroke="none" d="M12 20.1s-6.8-4.5-7.4-9.6c.4 4.1 5 7.4 7.4 8.7 2.4-1.3 7-4.6 7.4-8.7-.6 5.1-7.4 9.6-7.4 9.6z" fill="#fff0c8" opacity=".28"/><path d="M6.4 9.1c.2-1.8 1.5-3.1 3.1-3.2" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/><path stroke="none" d="M16.8 6.4l.45 1.15 1.15.45-1.15.45-.45 1.15-.45-1.15-1.15-.45 1.15-.45z" fill="#fffdf0"/></symbol>', co = 0;
  function khoTim() { // gradient không chạy trong khung display:none, nên kho chỉ thu về 0
    if (co || !document.body) return; co = 1;
    document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + TIM + '</svg>');
  }
  window.LpTim = function (cls) { khoTim(); return '<svg class="lpTim ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#lpTim"/></svg>'; };
  window.LpTim.trong = function (x, y, d, cls) { khoTim(); return '<use class="' + (cls || '') + '" href="#lpTim" x="' + x + '" y="' + y + '" width="' + d + '" height="' + d + '"/>'; };
})();
