/* LUMA Plaza — NHẤN GIỮ BIỂU TƯỢNG để xem nó là gì (dùng chung sảnh và mọi game con).
   Nạp ở mọi trang. Giữ yên ~0,4 giây: hiện tên + một dòng giải thích, máy rung nhẹ, và KHÔNG tính là bấm nút.
   Tên lấy từ chính phần tử, theo thứ tự: bảng MO_TA bên dưới → data-tip="<b>Tên</b> giải thích" → title → aria-label.
   => Thêm biểu tượng mới: chỉ cần đặt aria-label (hoặc title). Cần thêm lời giải thích thì ghi một dòng vào MO_TA.
   Không muốn hiện ở đâu: data-notip. Tìm biểu tượng còn thiếu tên: tools/audit-tip.js. */
(function () {
  'use strict';
  if (window.LpTip) return;
  var GIU = 420, LECH = 10;   // ms giữ; px được phép rung tay
  var CARD = /\/poker\//.test(location.pathname);       // trang LUMA CARD (chỉ Chip); mọi trang khác là LUMA World (chỉ Vàng)
  var V = 'Tiền chung của cả Plaza. Kiếm từ điểm danh, nhiệm vụ và mọi game; dùng mua trang trí.';
  var C = 'Dùng để vào bàn, cược và ném đồ trong Poker. Đổi về Vàng mất phí 10%. Chip ảo, không đổi ra tiền thật.';
  // [bộ chọn CSS, tên ('' = lấy nhãn sẵn có của phần tử), giải thích]. Dòng trên ưu tiên hơn dòng dưới.
  var MO_TA = [
    // ----- Sảnh Plaza -----
    ['#btnChip,.balBox:nth-child(2),.frBal [title="Chip"]', 'Chip Poker', C],
    ['#btnGold,#lGold,.bxGold,.bbGold,.rnGold,.rGold,.balBox:nth-child(1)', 'Vàng', V],
    ['#evBan', '', 'Vào mỗi ngày để nhận Vàng. Lỡ ngày thì còn lượt điểm danh bù.'],
    ['#lkBan', '', 'Mỗi ngày quay miễn phí một lượt và mở một rương.'],
    ['#gdBan', '', 'Các bước làm quen với Plaza, xong bước nào nhận quà bước đó.'],
    ['.go3dBtn#btnGo3d', '', 'Đi lại trong sảnh dạng phòng 3D.'],
    ['.zReward', '', 'Chơi game này được cộng Vàng chung của Plaza.'],
    ['#lMe .lv,.badges .huy,#btnMe #meLv', CARD ? 'Rank LUMA CARD của bạn' : 'Cấp Plaza của bạn', CARD ? '1 là cao nhất, 20 là thấp nhất. Mỗi thứ Hai chốt bảng một lần.' : 'Chơi game nào cũng được điểm để lên cấp.'],
    ['#lMe,#btnMe', 'Hồ sơ', 'Chạm để đổi tên, ảnh đại diện và xem tiến trình.'],
    ['#pfTu', '=', CARD ? 'Khung theo rank, thẻ tên, danh hiệu và đồ đã có: chọn để đeo.' : 'Khung theo cấp, thẻ tên, danh hiệu và đồ đã có: chọn để đeo.'],
    ['body:has(#pgRank) .ltop .xp', 'Hạng trong bảng rank', 'Thanh càng đầy thì bạn càng gần đầu bảng.'],
    ['.xp', 'Kinh nghiệm', 'Chơi game nào cũng được điểm. Đầy thanh thì lên cấp.'],
    ['#frCopy', '', 'Gửi mã này cho bạn để kết bạn.'],
    ['.qMoc button', '', 'Xong đủ số việc trong ngày thì mở được, có thêm Vàng.'],
    ['.achLoc button', '', 'Chạm để chỉ xem thành tựu của game này, chạm lại để xem hết.'],
    ['#pfAchTxt,#achTxt', 'Thành tựu đã đạt và Vàng đã nhận', ''],
    ['#capBox', '', CARD ? 'Lượng Vàng và Chip còn được lưu lên tài khoản trong hôm nay.' : 'Lượng Vàng còn được lưu lên tài khoản trong hôm nay.'],
    ['.calMeta .calPill:nth-child(2)', '', 'Dùng để nhận bù quà của ngày đã lỡ.'],
    ['.tgl:has(#oGuide)', '', 'Bật hoặc tắt các gợi ý khi vào màn mới.'],
    ['.tgl:has(#oCalm)', '', 'Bớt hiệu ứng và rung màn hình, đỡ mỏi mắt, nhẹ máy.'],
    ['.tgl:has(#oHap)', '', 'Máy rung nhẹ khi bấm và khi có sự kiện.'],
    ['.langRow:not(.numRow)>.ib', 'Ngôn ngữ', 'Đổi chữ trong mọi game.'],
    ['.numRow>.ib', 'Cách viết số', 'Chọn dấu ngăn hàng nghìn.'],
    ['.liveDot.on', 'Đang online', ''],
    ['.liveDot', 'Ngoại tuyến', ''],
    ['.frRow .frBadge', 'Tin nhắn chưa đọc', ''],
    // thanh đáy: thẻ không chọn chỉ còn biểu tượng ('=' = lấy chữ sẵn có trong nút)
    ['#ltabs [data-tab=vault]', '=', CARD ? 'Xem số Vàng, Chip và đổi Vàng sang Chip.' : 'Xem số Vàng đang có.'],
    ['#ltabs [data-tab=events]', '=', 'Làm nhiệm vụ mỗi ngày và nhận thưởng thành tựu.'],
    ['#ltabs [data-tab=hub]', '=', 'Màn chính, chọn game để chơi.'],
    ['#ltabs [data-tab=friends]', '=', 'Kết bạn, nhắn tin và mời chơi cùng.'],
    ['.lbG .lbTab', '=', ''],
    ['#lbVao', 'Vào chơi', 'Mở game đang xem điểm.'],
    ['#lbBan', '=', 'So điểm với bạn bè ở mọi game.'],
    ['#ltabs [data-tab=settings]', '=', 'Tài khoản, âm thanh, ngôn ngữ và góp ý.'],
    ['#ltabs [data-pg=Shop]', '=', 'Mua bàn, lưng bài và chip trang trí.'],
    ['#ltabs [data-pg=Quest]', '=', 'Làm nhiệm vụ mỗi ngày và nhận thưởng thành tựu.'],
    ['#ltabs [data-pg=Home]', '=', 'Chọn phòng và vào bàn.'],
    ['#ltabs [data-pg=Rank]', '=', 'Bảng điểm tuần của 20 rank.'],
    ['#ltabs [data-pg=Set]', '=', 'Tài khoản, âm thanh, ngôn ngữ và góp ý.'],
    ['#evMini', '=', 'Máy xèng và đoán lá.'],
    ['.rTabs [data-tab=orders]', '=', 'Giao cá đúng yêu cầu để nhận Vàng.'],
    ['.rTabs [data-tab=shop]', '=', 'Mua cá giống và đồ trang trí.'],
    ['.rTabs [data-tab=tank]', '=', 'Chăm và bán cá đang nuôi.'],
    ['.rTabs [data-tab=book]', '=', 'Các loại cá và màu hiếm đã sưu tầm.'],
    ['.rTabs button,.otabs button,.levents .ev,.shtabs button', '=', ''],
    // ----- Blocks -----
    ['.bxStats .wide', 'Điểm', 'Xóa càng nhiều dòng một lúc càng nhiều điểm.'],
    ['.bxStats>div:nth-child(2)', 'Dòng', 'Số dòng đã xóa trong ván này.'],
    ['.bxStats>div:nth-child(3)', function (el) { return nhan(el.querySelector('small')); }, ''],
    ['.bxSide .bxBox:has(#holdCv)', 'Giữ khối', 'Cất khối đang rơi để dùng sau. Mỗi khối chỉ đổi được một lần.'],
    ['.bxSide .bxBox:has(#level)', 'Cấp', 'Cấp càng cao khối rơi càng nhanh.'],
    ['.bxGoldBox', 'Vàng hôm nay', 'Đạt mốc điểm thì được Vàng, có giới hạn mỗi ngày. Dòng dưới là mốc kế tiếp.'],
    ['.bxSide .bxBox:has(#next0)', 'Khối kế tiếp', 'Ba khối sắp rơi, trên cùng là khối gần nhất.'],
    ['.bxPad [data-act=rotate]', '', 'Xoay khối theo chiều kim đồng hồ.'],
    ['.bxPad [data-act=hold]', '', 'Cất khối đang rơi để dùng sau.'],
    ['.bxPad [data-act=down]', '', 'Giữ nút để khối rơi nhanh hơn.'],
    ['.bxPad [data-act=drop]', '', 'Khối rơi thẳng xuống đáy và nằm luôn.'],
    // ----- Bonbon -----
    ['.gio .bbMoves', 'Giây còn lại', 'Đồng hồ dừng khi kẹo đang nổ. Ghép 4, 5 viên được thêm giây.'],
    ['.ham .bbMoves', 'Lượt còn lại', 'Hết lượt là dừng đào. Mở hộp quà hoặc đào sâu thêm thì được thêm lượt.'],
    ['.mocO', 'Mốc Vàng', 'Mỗi mốc đạt được trong ván này được 1 Vàng.'],
    ['.bbMoves', 'Lượt còn lại', 'Hết lượt mà chưa đủ mục tiêu là thua màn.'],
    ['.bbStars', 'Sao', 'Điểm càng cao càng nhiều sao, tối đa 3 sao.'],
    ['#btnUndo', 'Nước cứu', 'Hoàn tác nước vừa đi. Số bên cạnh là số lần còn lại.'],
    // ----- Swim -----
    ['#hearts', 'Tim', 'Va vật cản mất một tim, hết tim là hết ván.'],
    ['.rnMeters', 'Đà bơi', 'Vạch dưới số mét đầy lên khi né sát nút, ăn ngọc liên tiếp, cua sát góc. Đầy thì lướt: nhanh hơn, hút ngọc, phá san hô và đá. Va là mất đà.'],
    ['.rnPearls', 'Ngọc trai', 'Nhặt đủ mốc ngọc trai trong ván thì được thêm Vàng.'],
    ['.endGold .lpic', 'Vàng hôm nay', 'Vàng kiếm được từ game này trong ngày, có giới hạn.'],
    ['.endCause .lpic', 'Lý do kết thúc ván', ''],
    ['.endTip .lpic', 'Mẹo', ''],
    // ----- Reef -----
    ['#careStatus', '', 'Cá đói thì ngừng lớn. Kéo thức ăn vào hồ để cho ăn.'],
    ['#styleTank', '', 'Đặt đồ trang trí và khung cho hồ.'],
    ['#btnExpand', 'Mở thêm ô', 'Thêm chỗ nuôi cá trong hồ này.'],
    ['#watch', '', 'Phóng to hồ để ngắm, ẩn các nút.'],
    ['.fInfo>.ic', 'Thời gian lớn', 'Từ lúc thả vào hồ đến khi bán được.'],
    ['.ic-bowl', 'Cá đang đói', 'Kéo thức ăn vào hồ để cho ăn.'],
    ['.ic-clock', 'Thời gian còn lại', 'Đến lúc cá trưởng thành và bán được.'],
    ['.tagPred', 'Cá săn mồi', 'Ăn cá nhỏ sống cùng hồ.'],
    ['.tagPrey', 'Cá mồi', 'Có thể bị cá săn mồi ăn mất.'],
    // ----- Poker -----
    ['#dTip', 'Tip cho dealer', 'Tặng dealer 1, 2 hoặc 3 BB chip.'],
    ['#tHands', '', 'Xem bộ bài nào lớn hơn bộ nào.'],
    ['#tCoach,i[aria-label="AI Tool"]', 'AI Tool', 'Gợi ý nên bỏ, theo hay tố trong lượt của bạn.'],
    ['#tMore', '', 'Mở các nút trò chuyện, thứ hạng bài, AI Tool, mini-game.'],
    ['#evChest', '=', 'Chip miễn phí. Mở xong phải chờ một lúc mới mở lại được.'],
    ['#evEvent', '=', 'Giải các tình huống Poker mỗi ngày để nhận Vàng.'],
    ['#evRules', '=', 'Cách chơi, thứ hạng bài và mẹo.'],
    ['#tInfo', 'Mức cược của bàn', 'Hai số là small blind và big blind. Số sau dấu # là số ván.'],
    ['#pot,#potPile', 'Pot', 'Tổng chip mọi người đã cược trong ván, người thắng lấy hết.'],
    ['#meter', 'Sức mạnh bài của bạn', 'Thang 0 đến 100, càng cao bài càng mạnh.'],
    ['#quickBet button', 'Tố nhanh', 'Chạm là tố ngay mức này, không cần kéo thanh.'],
    ['#biMinus', 'Giảm mức mua vào', ''],
    ['#biPlus', 'Tăng mức mua vào', ''],
    ['.seat.empty', 'Ghế trống', 'Chạm để mời người chơi hoặc bạn bè vào bàn.'],
    ['.bub.sb', 'Small blind', 'Tiền cược bắt buộc của người ngồi ngay sau nút D.'],
    ['.bub.bb', 'Big blind', 'Tiền cược bắt buộc, bằng mức cược tối thiểu của bàn.'],
    ['.seat .lv', 'Rank người chơi', '1 là cao nhất, 20 là thấp nhất.'],
    ['.heR', 'Điểm rank', 'Điểm vừa cộng hoặc trừ vào bảng rank tuần này.'],
    ['#rkGift', 'Thưởng tuần', 'Top 10 của rank này nhận Chip và Vàng khi chốt bảng.'],
    ['.rz.z1', 'Lên rank', 'Đang ở vùng lên rank.'], ['.rz.z0', 'Giữ rank', 'Đang ở vùng giữ rank.'], ['.rz.z-1', 'Tụt rank', 'Đang ở vùng tụt rank.'],
    ['.bStk', 'Chip đang cược', 'Số chip người này đã đặt ở vòng này.'],
    ['.pod .crown', 'Dẫn đầu tuần này', ''],
    ['.dbtn', 'Nút chia bài', 'Người giữ nút này hành động sau cùng, có lợi thế.'],
    ['#chatP [data-c=emo]', 'Cảm xúc', ''],
    ['#chatP [data-c=txt]', 'Trò chuyện', ''],
    ['#tFan button', '=', ''],
    ['#chatL.lumi button', 'Biểu cảm', 'Chạm để gửi cho cả bàn xem.'],
    ['.shtime', 'Thời gian đổi hàng', 'Hết giờ, ba món nổi bật sẽ đổi mới.']
  ];
  // Vùng chứa, nhãn của nó dành cho trình đọc màn hình chứ không phải tên một biểu tượng → dừng leo lên
  var DUNG = /^(HTML|BODY|MAIN|SECTION|NAV|HEADER|ASIDE|CANVAS|INPUT|TEXTAREA|SELECT|IFRAME|FORM)$/;
  var KHONG = '[data-notip],input[type=range],textarea,select,#tankCanvas,.lkStage,[contenteditable]';
  var T = function (s) { return window.LpT ? LpT(s) : s; };
  var pfs = function () { try { return JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}; } catch (e) { return {}; } };
  var hop = function (el, sel) { try { return el.matches(sel); } catch (e) { return false; } };   // máy cũ không hiểu :has thì bỏ qua dòng đó
  var sach = function (s) { return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); };

  function nhan(el) { return sach(el.getAttribute('title') || el.getAttribute('aria-label') || (el.nodeName === 'IMG' ? el.getAttribute('alt') : '')); }
  // chữ của nút: chữ nằm thẳng trong nút, không có thì lấy ở b/small/span
  function chu(el) {
    var s = '', c;
    for (c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3) s += c.data;
    if (sach(s)) return sach(s);
    c = el.querySelector('b,span,small'); return c ? sach(c.textContent) : nhan(el);
  }
  // → { el, ten, moTa } hoặc null
  function tim(t) {
    if (!t || t.nodeType !== 1 || t.closest(KHONG)) return null;
    if (t.closest('.bxPad') && document.querySelector('#overlay[hidden]')) return null;   // đang chơi Blocks: giữ nút là điều khiển khối
    if (t.nodeName === 'INPUT' && /^(checkbox|radio)$/.test(t.type) && t.parentElement) t = t.parentElement;   // ô bật/tắt trong suốt phủ lên biểu tượng: tên nằm ở nhãn chứa nó
    if (t.nodeName === 'CANVAS' && t.offsetHeight < 130) t = t.parentElement;   // khối vẽ nhỏ (Giữ, Kế tiếp) thuộc về ô chứa nó
    var el, i, len = function (e) { return e && !DUNG.test(e.nodeName) && e.id !== 'stage'; };
    for (el = t; len(el); el = el.parentElement) for (i = 0; i < MO_TA.length; i++) if (hop(el, MO_TA[i][0])) {
      var q = MO_TA[i][1], n = typeof q === 'function' ? q(el) : q === '=' ? chu(el) : q ? T(q) : nhan(el);
      if (n) return { el: el, ten: n, moTa: T(MO_TA[i][2]) };
    }
    for (el = t; len(el); el = el.parentElement) {
      var d = el.getAttribute('data-tip'), m = d && d.match(/^\s*<b>(.*?)<\/b>\s*([\s\S]*)$/);
      if (d) return m ? { el: el, ten: sach(m[1]), moTa: hoa(sach(m[2])) } : { el: el, ten: sach(d), moTa: '' };
      if (!/^(group|dialog|tablist|status|navigation)$/.test(el.getAttribute('role') || '') && nhan(el)) return { el: el, ten: nhan(el), moTa: '' };
    }
    // biểu tượng tiền đứng trong giá, phần thưởng…
    var c = t.closest('.goldI,.goldDot,.gI,.chipI') || (t.children.length < 4 && t.querySelector(':scope>.goldI,:scope>.goldDot,:scope>.gI,:scope>.chipI'));
    if (c) return c.classList.contains('chipI') ? { el: c, ten: T('Chip Poker'), moTa: T(C) } : { el: c, ten: T('Vàng'), moTa: T(V) };
    return null;
  }
  function hoa(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

  // ---------- bóng chữ: không hộp, không viền, chỉ quầng tối mềm sau chữ ----------
  var box = null, hideT = 0;
  function taoBox() {
    var s = document.createElement('style');
    s.textContent = '#lpTip{position:fixed;left:0;top:0;z-index:100000;pointer-events:none;box-sizing:border-box;width:max-content;max-width:calc(270px*var(--tk,1));padding:calc(16px*var(--tk,1)) calc(24px*var(--tk,1));text-align:center;opacity:0;transition:opacity .14s;font-family:"Be Vietnam Pro","Segoe UI",system-ui,sans-serif;text-shadow:0 1px 2px #000,0 0 6px #000}' +
      '#lpTip::before{content:"";position:absolute;inset:0;z-index:-1;background:rgba(5,7,16,.94);filter:blur(calc(9px*var(--tk,1)));border-radius:calc(26px*var(--tk,1))}' +
      '#lpTip.on{opacity:1}#lpTip b{display:block;font-weight:800;font-size:calc(16px*var(--tk,1));line-height:1.25;color:#fbc543}' +
      '#lpTip span{display:block;margin-top:calc(4px*var(--tk,1));font-weight:500;font-size:calc(13.5px*var(--tk,1));line-height:1.4;color:#fff6df}#lpTip span:empty{display:none}' +
      'html,body{-webkit-touch-callout:none}html.lpHold,html.lpHold *{-webkit-user-select:none!important;user-select:none!important}';
    document.head.appendChild(s);
    box = document.createElement('div'); box.id = 'lpTip'; box.setAttribute('role', 'tooltip'); box.setAttribute('data-noi18n', '');
    box.appendChild(document.createElement('b')); box.appendChild(document.createElement('span'));
    document.body.appendChild(box);
  }
  function hien(o) {
    if (!box) taoBox();
    clearTimeout(hideT);
    var st = document.getElementById('stage') || document.getElementById('wrap'), f = st ? st.getBoundingClientRect() : { left: 0, right: innerWidth, width: innerWidth };
    var k = Math.max(.9, Math.min(1.5, f.width / 450)), r = o.r, vh = innerHeight;
    box.style.setProperty('--tk', k.toFixed(3));
    box.firstChild.textContent = o.ten; box.lastChild.textContent = o.moTa && o.moTa !== o.ten ? o.moTa : '';
    var w = box.offsetWidth, h = box.offsetHeight, L = Math.max(0, f.left) + 4, R = Math.min(innerWidth, f.right) - 4;
    var x = Math.max(L, Math.min(R - w, (r.left + r.right) / 2 - w / 2));
    var y = r.top - h - 6 * k;                       // trên ngón tay; sát mép trên thì xuống dưới
    if (y < 4) y = Math.min(vh - h - 4, r.bottom + 14 * k);
    box.style.left = Math.round(x) + 'px'; box.style.top = Math.round(Math.max(4, y)) + 'px';
    box.classList.add('on');
  }
  function an() { clearTimeout(hideT); if (box) box.classList.remove('on'); }

  // ---------- nhấn giữ ----------
  var giu = null, daHien = false, nuot = false;
  function thoi() { if (giu) { clearTimeout(giu.t); giu = null; } document.documentElement.classList.remove('lpHold'); }
  // vị trí biểu tượng; vùng quá cao thì lấy quanh ngón tay
  function khung(el, e) {
    var r = el.getBoundingClientRect();
    return r.height > innerHeight * .4 ? { left: e.clientX - 20, right: e.clientX + 20, top: e.clientY - 24, bottom: e.clientY + 24 } : r;
  }
  addEventListener('pointerdown', function (e) {
    thoi(); an(); daHien = nuot = false;
    if (!e.isPrimary || e.button > 0) return;
    var o = tim(e.target); if (!o) return;
    o.r = khung(o.el, e);
    document.documentElement.classList.add('lpHold');
    giu = { id: e.pointerId, x: e.clientX, y: e.clientY, t: setTimeout(function () {
      if (o.el.isConnected) o.r = khung(o.el, e);
      daHien = nuot = true; hien(o);
      var p = pfs(); if (p.hap !== false && !p.calm && navigator.vibrate) try { navigator.vibrate(12); } catch (er) {}
    }, GIU) };
  }, true);
  addEventListener('pointermove', function (e) {
    if (giu && e.pointerId === giu.id && Math.hypot(e.clientX - giu.x, e.clientY - giu.y) > LECH) { thoi(); if (daHien) an(); }
  }, true);
  function nha(e) {
    if (!giu || e.pointerId !== giu.id) return;
    thoi(); if (daHien) { clearTimeout(hideT); hideT = setTimeout(an, 1500); }   // thả tay còn đọc thêm một chút
  }
  addEventListener('pointerup', nha, true); addEventListener('pointercancel', nha, true);
  // đã hiện thông tin thì cú nhả tay không tính là bấm
  addEventListener('click', function (e) { if (nuot && e.isTrusted) { nuot = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('contextmenu', function (e) { if (giu || daHien) e.preventDefault(); }, true);
  addEventListener('dragstart', function (e) { if (giu) e.preventDefault(); }, true);
  addEventListener('scroll', function () { if (daHien) an(); }, true);
  addEventListener('blur', function () { thoi(); an(); });

  window.LpTip = { tim: tim, an: an };
})();
