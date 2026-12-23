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
})();
