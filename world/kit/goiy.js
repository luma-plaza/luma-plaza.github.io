/* LUMA WORLD — hết ván: một dòng gợi ý sang game còn Vàng để kiếm hôm nay (Đợt C).
   LumaGoiY.html('blocks') → chuỗi HTML một nút chữ nổi (logo game · số Vàng còn lại), rỗng nếu không còn game nào. Chèn vào màn hết ván là đủ, bấm được xử lý ở đây.
   Đọc thẳng bản lưu của từng game; ngày tính như trong game (giờ máy). Chỉ các game chơi theo ván, có trần Vàng ngày. */
(function () {
  'use strict';
  var TRAN = 100, VONG = ['blocks', 'swim', 'bonbon', 'slice', 'roe'], TEN = { blocks: 'LUMA BLOCKS', swim: 'LUMA SWIM', bonbon: 'LUMA BONBON', slice: 'LUMA SLICE', roe: 'LUMA ROE' }, KHOA = { blocks: 'lpBlocksState', swim: 'lpSwimState', bonbon: 'lpBonbonState', slice: 'lpSliceState', roe: 'lpRoeState' };
  var BASE = document.currentScript.src.replace(/kit\/goiy\.js.*$/, '');
  function doc(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
  function con(g) {                                                                       // Vàng còn kiếm được hôm nay ở game g
    var s = doc(KHOA[g]); if (g === 'slice') { var vg = s.vang || {}; s = { day: vg.d, goldToday: vg.n }; }
    var nay = new Date().toLocaleDateString('sv-SE'), n = TRAN - (s.day === nay ? Math.max(0, Math.floor(+s.goldToday || 0)) : 0);
    if (g === 'bonbon') { var sao = 0, l = s.levels || {}; for (var k in l) sao += Math.min(3, +l[k] || 0); n = Math.min(n, 240 - sao); }      // Bonbon trả Vàng theo sao mới: 80 màn × 3 sao
    return Math.max(0, n);
  }
  function chon(day) {                                                                    // còn nhiều Vàng nhất; bằng nhau thì game kế tiếp trong vòng, để đi hết cả vòng
    var i = VONG.indexOf(day), best = null;
    for (var k = 1; k <= VONG.length; k++) { var g = VONG[(i + k) % VONG.length]; if (g === day) continue; var n = con(g); if (n > 0 && (!best || n > best.con)) best = { id: g, con: n }; }
    return best;
  }
  function html(day) {
    if (window.LumaXem) return ''; var g = chon(day); if (!g) return '';
    return '<button type="button" class="goiY" data-goiy="' + g.id + '" aria-label="Sang ' + TEN[g.id] + ', hôm nay còn ' + g.con + ' Vàng"><img src="' + BASE + g.id + '/img/logo.webp" alt="" draggable="false"><span class="goiYv"><i></i><b>' + g.con + '</b></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
  }
  var css = document.createElement('style');
  css.textContent = 'html body button.goiY:not(#_#_#_#_){display:flex!important;align-items:center;justify-content:center;gap:10px;width:auto!important;min-width:0!important;min-height:calc(46px / var(--k,1))!important;margin:4px auto 0!important;padding:0 12px!important;background:none!important;border:0!important;box-shadow:none!important;color:#ffe9b0!important;font:800 17px/1 "Be Vietnam Pro",system-ui,sans-serif;text-shadow:0 1px 3px #000,0 0 12px #000a;cursor:pointer}' +
    '.goiY img{height:30px;width:auto;filter:drop-shadow(0 2px 4px #000a)}.goiY[data-goiy=slice] img{height:42px}.goiY .goiYv{display:inline-flex;align-items:center;gap:5px}.goiY i{width:20px;height:20px;background:url(' + BASE + 'img/gold.webp) center/contain no-repeat;filter:drop-shadow(0 1px 2px #000a)}.goiY svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;opacity:.8}.goiY:active{transform:scale(.96)}';
  document.head.appendChild(css);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[data-goiy]'); if (!b) return; var url = BASE + b.getAttribute('data-goiy') + '/index.html';
    LumaConfirm.leave({ title: 'Sang game khác?', okText: 'SANG LUÔN' }).then(function (ok) { if (ok) LumaScene.go(url); });
  });
  window.LumaGoiY = { html: html, con: con, chon: chon };
})();
