/* LUMA PLAZA — nút Back của điện thoại (hoặc vuốt lùi) là Back của game, không phải của trình duyệt.
   Mỗi lần Back lùi đúng một lớp: hộp hỏi → bảng nổi → trang con → màn chính của game → về sảnh (chỉ hỏi khi có gì để mất, kit/confirm.js). Ở sảnh: báo "lần nữa để thoát", bấm tiếp thì thoát thật.
   Cách làm: giữ sẵn vài mục lịch sử đệm {lpB:1..N}; mỗi lần Back tiêu một mục rồi gọi step(). Chrome bỏ qua mục đệm nếu người chơi chưa chạm trang lần nào,
   nên đệm được nạp lại ở mỗi lần chạm, và không bao giờ nhốt người chơi trong trang.
   Vào game thì trang sảnh nằm ngay phía sau trong lịch sử (đánh dấu up): chưa chạm gì mà Back cũng về sảnh; về sảnh thì lùi lại đúng trang đó, lịch sử không dài thêm.
   LumaBack.add(fn): lớp riêng của một game, fn trả true nếu đã xử lý. LumaBack.go(url): chuyển trang trong Plaza (kit/scene.js gọi). */
(function () {
  'use strict';
  var N = 12, H = window.history, EMBED = window.top !== window, extra = [], depth = 0, skip = null, leaving = false, armed = 0, up = 0;
  var $ = function (id) { return document.getElementById(id); };
  var game = (location.pathname.match(/\/(fish|blocks|swim|poker|bonbon|sanh3d|xem(?=\.html))(\/|\.html)/) || [])[1] || 'plaza';

  function vis(el) {
    if (!el || !el.isConnected || el.closest('[hidden]')) return false;
    var r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none';
  }
  function top(sel) { var a = document.querySelectorAll(sel); for (var i = a.length - 1; i >= 0; i--) if (vis(a[i])) return a[i]; return null; }
  function tap(sel, root) { var el = root ? root.querySelector(sel) : document.querySelector(sel); if (!el || el.disabled) return false; el.click(); return true; }
  // [lớp đang hiện, nút đóng của lớp đó (chuỗi) hoặc hàm]
  function layers(list) { for (var i = 0; i < list.length; i++) { var el = top(list[i][0]), c = list[i][1]; if (el && (typeof c === 'function' ? c(el) !== false : tap(c))) return true; } return false; }
  function off(el) { el.classList.remove('on', 'open'); }
  function hide(el) { el.hidden = true; }

  var COMMON = [
    ['.lkRw:not(.out)', function (el) { el.click(); }],
    ['.lgT', function () { dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }],
    ['.cfm:not(.out)', function (el) { return tap('.cfmNo', el); }]
  ];
  var PAGE = {
    plaza: [
      ['#avPop', hide],
      ['#dm', function (el) { return tap('[data-a=back]', el); }],                                        // màn chat: đóng menu tin, bỏ trả lời, rồi về danh sách
      ['#friendsOvl [data-a=back]', function (el) { el.click(); }],                                      // cuộc trò chuyện, thẻ bạn → danh sách
      ['#fbOvl,#credOvl', function () { return tap('#ltabs [data-tab=settings]'); }],                     // mở từ Cài đặt → về Cài đặt
      ['.ovl', function (el) { return tap('[data-close]', el); }]
    ],
    fish: [
      ['.rvl:not(.out)', function (el) { var b = el.querySelector('.rvGo'); (b && +getComputedStyle(b).opacity > .5 ? b : el).click(); }],
      ['#options', '#closeOptions'],
      ['#fishDetail', function (el) { return tap('[data-fd-back]', el) || tap('[data-fd-close]', el); }],   // chi tiết mở từ danh sách → về danh sách
      ['#shopGuide', function (el) { return tap('[data-sg-close]', el); }],
      ['.watching', '#watch'],
      ['.reef:not([data-view=tank])', '.rTabs [data-tab=tank]'],
      ['body:not(.dangCua) .reef', '#veCua']                                                            // bể → màn chọn chế độ; ở màn chọn thì về sảnh
    ],
    blocks: [
      ['#overlay #backBtn', '#backBtn'],                                                                  // cài đặt, trang trí
      ['#overlay #chModeBtn', '#chModeBtn'],                                                              // tạm dừng → chọn chế độ (có hỏi)
      ['#overlay #reBtn', '#reBtn'],                                                                      // tạm dừng khi học chơi
      ['#overlay #modeBtn', '#modeBtn'],                                                                  // hết ván
      ['#overlay .endTag', '#goBtn']                                                                      // hết Thử thách ngày
    ],
    swim: [
      ['#overlay #backBtn', '#backBtn'],
      ['#overlay #shopBack', '#shopBack'],
      ['#overlay #endPr', '#endPr']
    ],
    bonbon: [
      ['#ovl:not(.lvMode)', function (el) { return tap('[data-go=levels]', el); }]
    ],
    poker: [
      ['.modal.on', off],
      ['.panel', function (el) { return tap('.px,#rStay,#onX,#onOk,#frClose,#pHome,#pLeave,#bLeave,#onBack', el); }],
      ['#meEdit,#prof,#checkin,#buyin', hide],
      ['#scen', function (el) { return tap('.ox,.px', el) || hide(el); }],
      ['#guess', '#guClose'], ['#slot', '#slClose'],
      ['#shDet', function () { if (G.closeDet) G.closeDet(); else return false; }],
      ['#squeeze.on', '#sqSkip'],
      ['#seatMenu,#tipPick,#thrCard,#lMenuBox', hide],
      ['#chPan.on', '#chX'], ['#coachP.on', '#coachX'],
      ['#chatP.on,#handsP.on,#miniDrop.on,#raisePanel.on,#tSide.open', off],
      ['#table', '#tLeave'],                                                                              // hỏi rời bàn
      ['#pgShop,#pgRank,#pgMini', '#ltabs [data-pg=Home]']
    ],
    sanh3d: [],
    xem: []
  };

  // còn lớp nào trong trang này để lùi không
  function step() {
    if (window.LumaScene && LumaScene.busy) return true;                                                  // đang chuyển cảnh
    if (layers(COMMON)) return true;
    for (var i = extra.length - 1; i >= 0; i--) if (extra[i]()) return true;
    return layers(PAGE[game]);
  }
  function home() {
    if (window.G && G.goPlaza) return G.goPlaza();                                                        // Poker: hỏi, đẩy ví lên máy chủ rồi mới rời
    var url = new URL(game === 'xem' ? 'index.html' : '../index.html', location.href).href;
    LumaConfirm.leave().then(function (ok) { if (ok) LumaScene.go(url); });
  }
  function toast(t) {
    var el = $('lpBackT');
    if (!el) { el = document.createElement('div'); el.id = 'lpBackT'; el.setAttribute('role', 'status'); document.body.appendChild(el);
      el.style.cssText = 'position:fixed;left:0;right:0;bottom:calc(112px + env(safe-area-inset-bottom,0px));z-index:2147483000;text-align:center;pointer-events:none;color:#fff3d6;font:700 15px/1.35 "Be Vietnam Pro",system-ui,sans-serif;text-shadow:0 1px 3px #000,0 0 14px #000,0 0 26px #000;transition:opacity .25s;opacity:0'; }
    el.textContent = t; el.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(function () { el.style.opacity = 0; }, 2400);
  }
  function exit() {                                                                                       // ở sảnh: gỡ hết đệm, lần Back kế tiếp là thoát thật
    if (up) { leaving = true; return toLobby(); }                                                         // bảng 2D mở từ trong game → về sảnh chính
    toast('Nhấn Back lần nữa để thoát LUMA Plaza'); armed = Date.now();
    unwind(function () { setTimeout(function () { armed = 0; }, 2500); });
  }

  function fill() { if (EMBED || leaving || skip || armed) return; while (depth < N) { depth++; H.pushState({ lpB: depth, up: up }, ''); } }
  function unwind(cb) {
    if (!depth) return cb();
    var done = false, end = function () { if (done) return; done = true; skip = null; depth = 0; cb(); };
    skip = end; H.go(-depth); setTimeout(end, 600);
  }
  function ss(k, v) { try { if (v === undefined) { v = sessionStorage.getItem(k); return v; } if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function isLobby(u) { return !/\/(fish|blocks|swim|poker|bonbon)\/|\/(xem|cai-dat)\.html/.test(u.pathname); }
  function toLobby() {                                                                                    // lùi về trang sảnh phía sau
    var e = ss('lpEnter'); if (e) { ss('lpExit', e); ss('lpEnter', null); }                               // Sảnh 3D lướt ra từ đúng khu vừa chơi
    H.go(-(depth + 1));
  }
  var KHU = { poker: 'poker', fish: 'reef', blocks: 'blocks', swim: 'runner', bonbon: 'bonbon' };         // tên khu trong Sảnh 3D (STATIONS)
  function go(href) {
    var u = new URL(href, location.href), lobby = game === 'plaza' || game === 'sanh3d'; leaving = true; setTimeout(function () { leaving = false; }, 9500);
    var vao = KHU[(u.pathname.match(/\/(fish|blocks|swim|poker|bonbon)\//) || [])[1]]; if (vao && ss('lpSanh') === '3d') ss('lpEnter', vao);   // lúc về lướt ra từ đúng khu, kể cả khi vào từ bảng hay từ game khác
    if (lobby && !isLobby(u)) { ss('lpUp', '1'); location.href = u.href; return; }                        // sảnh → game: giữ sảnh phía sau
    if (!lobby && up && isLobby(u) && !u.search) { toLobby(); setTimeout(function () { location.replace(u.href); }, 2500); return; }
    ss('lpUp', up && !/cai-dat/.test(u.pathname) ? '1' : null); unwind(function () { location.replace(u.href); });
  }

  window.LumaBack = { step: step, add: function (fn) { extra.push(fn); }, go: go, get depth() { return depth; } };
  if (EMBED || window.lpDi || !H || !H.pushState) return;                                                  // lpDi: index.html đang tự chuyển sang Sảnh 3D

  depth = (H.state && H.state.lpB) | 0;                                                                   // tải lại trang giữa chừng: giữ đúng vị trí
  if (H.state && H.state.lpB != null) up = H.state.up | 0;
  else { up = ss('lpUp') ? 1 : 0; H.replaceState({ lpB: 0, up: up }, ''); }
  ss('lpUp', null);
  fill();
  addEventListener('popstate', function (e) {
    if (skip) return skip();
    var s = e.state; if (!s || s.lpB == null) return;
    var back = s.lpB < depth; depth = s.lpB;
    if (!back || leaving) return;
    if (!step()) { if (game === 'plaza' || game === 'sanh3d') return exit(); home(); }                 // không nạp đệm ở đây: chưa có lần chạm mới thì Chrome sẽ bỏ qua cả dãy đệm
  });
  if (game === 'plaza' || game === 'sanh3d') document.addEventListener('click', function (e) {                // đổi Sảnh 3D ↔ 2D: thay trang, không chồng lịch sử
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || a.target === '_blank' || e.ctrlKey || e.metaKey) return;
    var u = new URL(a.href, location.href); if (u.origin === location.origin && /\/(sanh3d\/)?(index\.html)?$/.test(u.pathname)) { e.preventDefault(); if (window.LumaScene) LumaScene.go(u.href); else go(u.href); }
  });
  ['pointerup', 'click', 'keydown'].forEach(function (t) { addEventListener(t, function (e) { if (e.isTrusted) { armed = 0; fill(); } }, true); });
})();
