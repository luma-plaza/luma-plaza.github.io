/* LUMA WORLD — nút Back của điện thoại (hoặc vuốt lùi) là Back của game, không phải của trình duyệt.
   Mỗi lần Back lùi đúng một lớp: hộp hỏi → bảng nổi → trang con → màn chính của game → về sảnh (chỉ hỏi khi có gì để mất, kit/confirm.js). Ở sảnh: báo "lần nữa để thoát", bấm tiếp thì thoát thật.
   Cách làm: giữ sẵn vài mục lịch sử đệm {lpB:1..N}; mỗi lần Back tiêu một mục rồi gọi step(). Chrome bỏ qua mục đệm nếu người chơi chưa chạm trang lần nào,
   nên đệm được nạp lại ở mỗi lần chạm, và không bao giờ nhốt người chơi trong trang.
   Vào game thì trang sảnh nằm ngay phía sau trong lịch sử (đánh dấu up): chưa chạm gì mà Back cũng về sảnh; về sảnh thì lùi lại đúng trang đó, lịch sử không dài thêm.
   Đường đã đi: sessionStorage lpDuong = [{k: chỗ, u: đường dẫn, m: các bảng Plaza đang mở, n: chỗ đứng trong game}], là những nơi nằm phía sau trang này. Đi tới thì thêm, Back thì về mục cuối và mở lại đúng bảng;
   tới một nơi đã có trong đường thì cắt về đó (không đi vòng tròn); "Về Plaza" thì xóa hết. Bài thử: tools/thu-duong.js, tools/thu-back.js.
   LumaBack.back(): y hệt nút Back của máy, mọi nút ‹ góc trái gọi hàm này. LumaBack.add(fn): lớp riêng của một game, fn trả true nếu đã xử lý. LumaBack.go(url): chuyển trang trong Plaza (kit/scene.js gọi). */
(function () {
  'use strict';
  var N = 12, H = window.history, EMBED = window.top !== window, extra = [], depth = 0, skip = null, leaving = false, armed = 0, up = 0;
  var $ = function (id) { return document.getElementById(id); };
  var game = document.documentElement.getAttribute('data-app') === 'card' ? 'poker' : (location.pathname.match(/\/(fish|blocks|swim|poker|bonbon|slice|roe|pho|sanh3d|xem(?=\.html))(\/|\.html)/) || [])[1] || 'plaza';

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
      ['#dm', function (el) { return tap('[data-a=back]', el); }],                                        // màn chat: đóng menu tin, bỏ trả lời, rồi về chỗ trước
      ['#friendsOvl [data-a=back]', function (el) { el.click(); }],                                      // thẻ bạn → chỗ trước
      ['.ovl', function (el) { return tap('[data-close]', el); }]                                         // lùi một bảng (lui() ở plaza.js nhớ các bảng đã qua)
    ],
    fish: [
      ['.rvl:not(.out)', function (el) { var b = el.querySelector('.rvGo'); (b && +getComputedStyle(b).opacity > .5 ? b : el).click(); }],
      ['#options', '#closeOptions'],
      ['#fishDetail', function (el) { return tap('[data-fd-back]', el) || tap('[data-fd-close]', el); }],   // chi tiết mở từ danh sách → về danh sách
      ['#shopGuide', function (el) { return tap('[data-sg-close]', el); }],
      ['.watching', '#watch'],
      ['.reef', function () { return !!(api.the && api.the()); }],                                       // đổi thẻ trong bể: về chỗ vừa đứng, hết thì về Bể cá (fish.js)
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
      ['#overlay #bdVe', '#bdVe'],                                                                        // bản đồ Hành trình → màn chờ
      ['#overlay #shopBack', '#shopBack'],
      ['#overlay #endPr', '#endPr']
    ],
    bonbon: [
      ['#ovl:not(.lvMode)', function (el) { return tap('[data-go=levels]', el); }]
    ],
    poker: [
      ['#credits.on', '#credClose'],
      ['#fbSheet.on', '#fbClose'],                                                                        // mở từ Cài đặt thì về lại Cài đặt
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
      ['#table', function () { return window.G && G.tut && G.thoatHoc ? G.thoatHoc() : tap('#tLeave'); }],                                                                              // hỏi rời bàn
      ['#pgMini', function () { return tap('#ltabs [data-pg=' + (window.G && G.miniTu || 'Home') + ']'); }],
      ['#pgShop,#pgRank,#pgQuest', '#ltabs [data-pg=Home]']
    ],
    slice: [],
    roe: [],                                                                                              // game tự lo các lớp của mình bằng LumaBack.add
    pho: [],                                                                                              // Phố LUMA: các màn trong phố khai bằng LumaBack.add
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
  /* ---------- đường đã đi ---------- */
  var TEN = { fish: 'Reef', ran: 'Giữ Rạn', vua: 'Vua Rạn', canh: 'Bể Cảnh', blocks: 'Blocks', swim: 'Swim', bonbon: 'Bonbon', slice: 'Slice', roe: 'Roe', poker: 'Card', pho: 'Phố' };
  function cho(u) { var m = u.pathname.match(/\/(fish|blocks|swim|poker|bonbon|slice|roe|pho)\/(?:(ran|vua|canh)\.html)?/); return m ? (m[2] || m[1]) : /\/xem\.html/.test(u.pathname) ? 'xem' : /\/cai-dat\.html/.test(u.pathname) ? 'cai' : 'sanh'; }
  var K = cho(location), GOC = new URL(K === 'sanh' ? (game === 'sanh3d' ? '../' : './') : K === 'xem' ? './' : '../', location.href).href;
  function docD() { try { var d = JSON.parse(ss('lpDuong') || '[]'); return Array.isArray(d) ? d : []; } catch (e) { return []; } }
  function ghiD(d) { ss('lpDuong', d.length ? JSON.stringify(d.slice(-8)) : null); }
  function dayNay() {                                                                                     // thêm chính trang này vào đường, kèm các bảng đang mở
    if (K === 'xem' || K === 'cai') return; var d = K === 'sanh' || K === 'pho' ? [] : docD().filter(function (x) { return x.k !== K; });
    var m = ''; try { m = api.bang || (api.layMo ? api.layMo() : ''); } catch (e) {}
    d.push({ k: K, u: location.pathname + (/[?&]srv=dev/.test(location.search) ? '?srv=dev' : ''), m: m, n: api.dung ? api.dung() : '' }); ghiD(d);
  }
  /* Phố LUMA là nhà (24/12): mở app là ra phố, Sảnh 3D và 2D là khách sạn trong phố. Ai chọn Sảnh 2D trong Cài đặt (lpSanh2d) thì 2D vẫn là nhà. */
  function nha2d() { try { return localStorage.getItem('lpSanh2d') === '1'; } catch (e) { return false; } }
  function truoc() {                                                                                      // nơi Back sẽ về khi đã hết lớp trong trang
    var d = docD(), t = d[d.length - 1];
    if (t && t.k === 'pho') return { k: 'pho', url: new URL(t.u, location.href).href };
    if (t && t.k !== 'sanh') return { k: t.k, url: new URL(t.u, location.href).href, hoi: { title: 'Về game trước?', okText: 'VỀ GAME TRƯỚC' } };
    if (!t && (K === 'ran' || K === 'vua' || K === 'canh')) return { k: 'fish', url: GOC + 'fish/index.html' };                            // mở thẳng Giữ Rạn, Vua Rạn, Bể Cảnh: cửa Reef là nhà của nó
    return { k: 'sanh', url: GOC + 'index.html' };
  }
  function home() {
    var t = truoc();
    LumaConfirm.leave(t.hoi).then(function (ok) { if (ok) { api.lui = true; LumaScene.go(t.url); } });
  }
  function lobbyPage() { return game === 'plaza' || game === 'sanh3d' || game === 'pho'; }
  function vePho() {                                                                                      // lớp ngoài cùng của sảnh: từ khách sạn ra lại phố; ở phố mà nhà là Sảnh 2D thì về 2D
    if (EMBED || up) return false; var u = game === 'sanh3d' && !nha2d() ? 'pho/index.html' : game === 'pho' && nha2d() ? 'index.html?lobby=2d' : ''; if (!u) return false;
    api.lui = true; LumaScene.go(GOC + u); return true;
  }
  function back() { if (!step()) { if (lobbyPage() && vePho()) return; if (lobbyPage() || game === 'poker') exit(); else home(); } }           // LUMA CARD là app riêng: hết lớp là hỏi thoát, không về World
  function nhan() {                                                                                       // nút ‹ ghi tên nơi sắp về
    var t = truoc(), x = t.k === 'pho' ? '' : TEN[t.k]; if (!x) return;
    document.querySelectorAll('a.bxBack[href="../index.html"],a.rnBack,a.rBack[href="../index.html"],#backPlaza').forEach(function (a) { var s = a.querySelector('span'); if (s) s.textContent = x; a.setAttribute('aria-label', 'Quay lại'); });
  }
  function toast(t) {
    var el = $('lpBackT');
    if (!el) { el = document.createElement('div'); el.id = 'lpBackT'; el.setAttribute('role', 'status'); document.body.appendChild(el);
      el.style.cssText = 'position:fixed;left:0;right:0;bottom:calc(112px + env(safe-area-inset-bottom,0px));z-index:2147483000;text-align:center;pointer-events:none;color:#fff3d6;font:700 15px/1.35 "Be Vietnam Pro",system-ui,sans-serif;text-shadow:0 1px 3px #000,0 0 14px #000,0 0 26px #000;transition:opacity .25s;opacity:0'; }
    el.textContent = t; el.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(function () { el.style.opacity = 0; }, 2400);
  }
  function exit() {                                                                                       // ở sảnh: gỡ hết đệm, lần Back kế tiếp là thoát thật
    if (up) { leaving = true; return toLobby(); }                                                         // bảng 2D mở từ trong game → về sảnh chính
    toast(game === 'poker' ? 'Nhấn Back lần nữa để thoát LUMA CARD' : 'Nhấn Back lần nữa để thoát LUMA World'); armed = Date.now();
    unwind(function () { setTimeout(function () { armed = 0; }, 2500); });
  }

  function fill() { if (EMBED || leaving || skip || armed) return; while (depth < N) { depth++; H.pushState({ lpB: depth, up: up }, ''); } }
  function unwind(cb) {
    if (!depth) return cb();
    var done = false, end = function () { if (done) return; done = true; skip = null; depth = 0; cb(); };
    skip = end; H.go(-depth); setTimeout(end, 600);
  }
  function ss(k, v) { try { if (v === undefined) { v = sessionStorage.getItem(k); return v; } if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function isLobby(u) { return !/\/(fish|blocks|swim|poker|bonbon|slice|roe)\/|\/(xem|cai-dat)\.html/.test(u.pathname); }
  function toLobby() {                                                                                    // lùi về trang sảnh phía sau
    var e = ss('lpEnter'); if (e) { ss('lpExit', e); ss('lpEnter', null); }                               // Sảnh 3D lướt ra từ đúng khu vừa chơi
    H.go(-(depth + 1));
  }
  var KHU = { poker: 'poker', fish: 'reef', blocks: 'blocks', swim: 'runner', bonbon: 'bonbon', slice: 'slice', roe: 'roe' };   // tên khu trong Sảnh 3D (STATIONS)
  function go(href) {
    var u = new URL(href, location.href), lobby = lobbyPage(), T = cho(u), d;
    if (api.lui) api.lui = false;                                                                         // đang lùi: mục cuối của đường chính là nơi sắp tới, trang đó tự gỡ mình ra
    else if (T === 'sanh') ghiD([]);                                                                      // "Về Plaza": sảnh trơn, bắt đầu lại
    else if (T !== K) { dayNay(); d = docD(); for (var i = 0; i < d.length; i++) if (d[i].k === T) { ghiD(d.slice(0, i)); break; } }
    leaving = true; setTimeout(function () { leaving = false; }, 9500);
    var vao = KHU[(u.pathname.match(/\/(fish|blocks|swim|poker|bonbon|slice|roe)\//) || [])[1]]; if (vao && ss('lpSanh') === '3d') ss('lpEnter', vao);   // lúc về lướt ra từ đúng khu, kể cả khi vào từ bảng hay từ game khác
    if (lobby && !isLobby(u)) { ss('lpUp', '1'); location.href = u.href; return; }                        // sảnh → game: giữ sảnh phía sau
    if (T === 'cai') { location.href = u.href; return; }                                                  // trang cài app không có back.js: để trang này ngay phía sau trong lịch sử
    if (!lobby && up && isLobby(u) && !u.search) { toLobby(); setTimeout(function () { location.replace(u.href); }, 2500); return; }
    ss('lpUp', up && !/cai-dat/.test(u.pathname) ? '1' : null); unwind(function () { location.replace(u.href); });
  }

  /* bang: các bảng của khung nhúng lúc rời trang (kit/bang.js, sanh3d.js ghi); layMo(): plaza.js khai; dung(): game khai đang đứng ở đâu (chuỗi).
     Trang vừa mở do Back: moLai = các bảng phải mở lại, dungLai = chỗ đứng cũ trong game. */
  var api = window.LumaBack = { step: step, back: back, add: function (fn) { extra.push(fn); }, go: go, ghi: dayNay, bang: '', lui: false, moLai: '', dungLai: '', ten: function () { return TEN[truoc().k] || ''; }, get depth() { return depth; } };
  if (EMBED || window.lpDi || !H || !H.pushState) return;                                                  // lpDi: index.html đang tự chuyển sang Sảnh 3D

  depth = (H.state && H.state.lpB) | 0;                                                                   // tải lại trang giữa chừng: giữ đúng vị trí
  if (H.state && H.state.lpB != null) up = H.state.up | 0;
  else { up = ss('lpUp') ? 1 : 0; H.replaceState({ lpB: 0, up: up }, ''); }
  ss('lpUp', null);
  (function () { var d = docD(); for (var i = 0; i < d.length; i++) if (d[i].k === K) { api.moLai = d[i].m || ''; api.dungLai = d[i].n || ''; return ghiD(d.slice(0, i)); } })();      // về tới nơi đã đi qua, kể cả khi trình duyệt tự lùi
  if (!lobbyPage()) addEventListener('DOMContentLoaded', nhan);
  fill();
  addEventListener('popstate', function (e) {
    if (skip) return skip();
    var s = e.state; if (!s || s.lpB == null) return;
    var luiLai = s.lpB < depth; depth = s.lpB;
    if (!luiLai || leaving) return;
    back();                                                                                             // không nạp đệm ở đây: chưa có lần chạm mới thì Chrome sẽ bỏ qua cả dãy đệm
  });
  if (game === 'plaza' || game === 'sanh3d') document.addEventListener('click', function (e) {                // đổi Sảnh 3D ↔ 2D: thay trang, không chồng lịch sử
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || a.target === '_blank' || e.ctrlKey || e.metaKey) return;
    var u = new URL(a.href, location.href); if (u.origin === location.origin && /\/(sanh3d\/)?(index\.html)?$/.test(u.pathname)) { e.preventDefault(); if (window.LumaScene) LumaScene.go(u.href); else go(u.href); }
  });
  ['pointerup', 'click', 'keydown'].forEach(function (t) { addEventListener(t, function (e) { if (e.isTrusted) { armed = 0; fill(); } }, true); });
})();
