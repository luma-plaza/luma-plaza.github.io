/* LUMA BLOCKS — tranh của từng chế độ, xếp bằng chính ngọc trong game nên đổi bộ ngọc thì tranh đổi theo. Không cần ảnh.
 * BlocksArt.draw(canvas, chế độ, cell, {w, h, dpr, day}) : vẽ vào khung w×h, nền trong suốt, sáng tỏa mờ dần ra mép (không đóng hộp).
 * Toạ độ thiết kế 120×92, tự phóng theo khung. id ngọc: 1 xanh trời, 2 vàng, 3 tím, 4 lục, 5 đỏ, 6 lam, 7 cam. */
(function () {
  'use strict';
  const GLOW = {marathon: '242,187,72', sprint: '70,214,240', ultra: '255,150,60', zen: '176,122,240', daily: '96,214,130', versus: '255,96,120'};
  const vang = (c, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fff6cf'); g.addColorStop(.45, '#f2bb48'); g.addColorStop(1, '#9a6212'); return g; };
  const bong = (c, x, y, rx, a) => { c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); };
  function sao(c, x, y, r) {
    c.save(); c.translate(x, y); c.fillStyle = '#fffbe6'; c.shadowColor = 'rgba(255,226,140,.95)'; c.shadowBlur = r * 3; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * .26 : r; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
    c.closePath(); c.fill(); c.restore();
  }
  const VE = {
    marathon(c, cell) {                                    // cầu thang đi lên mãi, vương miện chờ trên đỉnh
      const H = [1, 2, 3, 4], M = [[6], [4, 1], [1, 3, 5], [3, 5, 2, 7]], s = 16, x0 = 28, y0 = 88;
      bong(c, 60, 89, 46, .6);
      H.forEach((h, i) => { for (let j = 0; j < h; j++) cell(c, x0 + i * s, y0 - (j + 1) * s, s, M[i][j]); });
      c.save(); c.translate(x0 + 3.5 * s, y0 - 4 * s - 2); c.fillStyle = vang(c, 0, -17, 0, 0); c.strokeStyle = '#5a3206'; c.lineWidth = .8; c.lineJoin = 'round'; c.shadowColor = 'rgba(255,214,110,.8)'; c.shadowBlur = 8;
      c.beginPath(); c.moveTo(-10, 0); c.lineTo(-12, -12); c.lineTo(-5, -6); c.lineTo(0, -16); c.lineTo(5, -6); c.lineTo(12, -12); c.lineTo(10, 0); c.closePath(); c.fill(); c.shadowBlur = 0; c.stroke(); c.restore();
      sao(c, 34, 40, 5); sao(c, 52, 24, 3.4);
    },
    sprint(c, cell) {                                      // thanh bốn ngọc lao vút, vệt sáng kéo sau
      c.save(); c.translate(60, 47); c.rotate(-.2);
      [[-19, 30, .5], [-11, 46, .9], [-3, 54, 1], [5, 50, .9], [13, 36, .6]].forEach(([y, d, a]) => { const g = c.createLinearGradient(-14 - d, 0, -12, 0); g.addColorStop(0, 'rgba(120,235,255,0)'); g.addColorStop(1, 'rgba(190,248,255,' + a * .85 + ')'); c.fillStyle = g; c.beginPath(); c.roundRect(-14 - d, y, d + 4, 3.4, 1.7); c.fill(); });
      c.shadowColor = 'rgba(80,225,255,.9)'; c.shadowBlur = 12;
      for (let i = 0; i < 4; i++) cell(c, -20 + i * 17, -12, 17, 1);
      c.restore(); sao(c, 107, 24, 5); sao(c, 95, 66, 3);
    },
    ultra(c, cell) {                                       // đồng hồ bấm giờ vàng, lõi là khối vuông
      const x = 60, y = 51, r = 32;
      bong(c, x, 87, 36, .55);
      c.fillStyle = vang(c, 0, 6, 0, 22); c.beginPath(); c.roundRect(x - 4, y - r - 10, 8, 10, 2); c.fill(); c.beginPath(); c.roundRect(x - 9, y - r - 13, 18, 6, 3); c.fill();
      c.save(); c.translate(x, y); c.rotate(.72); c.beginPath(); c.roundRect(-3.4, -r - 7, 6.8, 8, 2); c.fill(); c.restore();
      const g = c.createRadialGradient(x, y - 8, 3, x, y, r); g.addColorStop(0, '#4b2414'); g.addColorStop(1, '#160818');
      c.shadowColor = 'rgba(255,170,70,.75)'; c.shadowBlur = 11; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = vang(c, x - r, y - r, x + r, y + r); c.lineWidth = 5; c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,170,60,.95)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r - 7.5, -Math.PI / 2, Math.PI * .95); c.stroke();
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => cell(c, x - 15 + i * 15, y - 15 + j * 15, 15, 7));
      sao(c, x + 25, y - 24, 5);
    },
    zen(c, cell) {                                         // trăng khuyết, khối chữ T nằm yên trên mặt nước
      c.save(); c.shadowColor = 'rgba(255,232,170,.8)'; c.shadowBlur = 14; c.fillStyle = vang(c, 40, 6, 78, 62);
      c.beginPath(); c.arc(60, 36, 29, -.95, 2.25); c.arc(52, 27, 25, 1.85, -.62, true); c.closePath(); c.fill(); c.restore();
      for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(206,170,255,' + (.7 - i * .2) + ')'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(56, 80, 28 + i * 11, 4 + i * 2.4, 0, 0, 7); c.stroke(); }
      [[0, 1], [1, 1], [2, 1], [1, 0]].forEach(([i, j]) => cell(c, 32 + i * 16, 46 + j * 16, 16, 3));
      sao(c, 27, 22, 4.4); sao(c, 38, 38, 2.6); sao(c, 100, 60, 3);
    },
    daily(c, cell, o) {                                    // tờ lịch hôm nay, gáy nạm ngọc
      const x = 28, y = 14, w = 64, h = 70;
      bong(c, 60, 87, 42, .55);
      c.save(); c.shadowColor = 'rgba(110,230,150,.6)'; c.shadowBlur = 12; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff8e2'); g.addColorStop(1, '#e2c68e'); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, 7); c.fill(); c.restore();
      c.strokeStyle = vang(c, x, y, x + w, y + h); c.lineWidth = 2.6; c.beginPath(); c.roundRect(x, y, w, h, 7); c.stroke();
      for (let i = 0; i < 4; i++) cell(c, x + i * 16, y + 2, 16, 4);
      c.fillStyle = vang(c, 0, 6, 0, 22); [x + 16, x + w - 16].forEach(v => { c.beginPath(); c.roundRect(v - 2.6, y - 7, 5.2, 15, 2.6); c.fill(); });
      c.fillStyle = '#4a2508'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 38px "Baloo 2","Be Vietnam Pro",sans-serif'; c.fillText(String(o.day || new Date().getDate()), 60, y + 47);
      sao(c, 99, 22, 5);
    },
    versus(c, cell) {                                      // hai phe ngọc lam và đỏ, tia chớp ở giữa
      bong(c, 60, 88, 50, .55); const s = 15;
      [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1]].forEach(([i, j]) => cell(c, 9 + i * s, 86 - (j + 1) * s, s, j % 2 ? 1 : 6));
      [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1]].forEach(([i, j]) => cell(c, 96 - i * s, 86 - (j + 1) * s, s, j % 2 ? 7 : 5));
      c.save(); c.translate(60, 46); c.shadowColor = 'rgba(255,220,120,1)'; c.shadowBlur = 14; c.fillStyle = vang(c, 0, -36, 0, 36); c.strokeStyle = '#5a3206'; c.lineWidth = .9; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(7, -38); c.lineTo(-15, 5); c.lineTo(-2, 5); c.lineTo(-8, 38); c.lineTo(15, -9); c.lineTo(2, -9); c.closePath(); c.fill(); c.shadowBlur = 0; c.stroke(); c.restore();
    }
  };
  function draw(cv, mode, cell, o) {
    const d = o.dpr || 1; cv.width = Math.round(o.w * d); cv.height = Math.round(o.h * d);
    const c = cv.getContext('2d'), k = Math.min(o.w / 120, o.h / 92); c.scale(d, d);
    c.save(); c.translate(o.w / 2, o.h / 2); c.scale(o.w / o.h, 1); const g = c.createRadialGradient(0, 0, 0, 0, 0, o.h / 2); g.addColorStop(0, 'rgba(' + GLOW[mode] + ',.42)'); g.addColorStop(.55, 'rgba(' + GLOW[mode] + ',.13)'); g.addColorStop(1, 'rgba(' + GLOW[mode] + ',0)'); c.fillStyle = g; c.fillRect(-o.h / 2, -o.h / 2, o.h, o.h); c.restore();
    c.translate((o.w - 120 * k) / 2, (o.h - 92 * k) / 2); c.scale(k, k); VE[mode](c, cell, o);
  }
  window.BlocksArt = {draw, GLOW};
})();
