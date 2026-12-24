/* Chuyển dữ liệu chơi trên máy sang địa chỉ mới (địa chỉ mới = bộ nhớ trình duyệt mới). docs/KE-HOACH-CHIA-THU-MUC.md mục 5.
   Trang cũ (cu/): LumaChuyen.link('world'|'card') → địa chỉ mới kèm dữ liệu sau dấu # (phần này không gửi lên máy chủ nào).
   Trang mới: nạp tệp này TRƯỚC mọi script khác; thấy #chuyen= thì ghi vào máy. Chỉ hỏi khi máy này đã chơi thật ở địa chỉ mới.
   Mỗi máy cũ có một mã (lpMaChuyen): mỗi mã chỉ nhận một lần (lpDaNhan), nên mở lại link cũ không nhân đôi Chip, không đè tiến độ mới.
   Đã đăng nhập Google ở trang mới thì không nhận: ví nằm trên máy chủ, ghi đè số trên máy sẽ thành cộng hoặc trừ nhầm.
   Không bao giờ mang khóa đăng nhập: người chơi đăng nhập lại. Không đổi tên khóa lp*. */
(function () {
  var THU = /^luma-plaza-thu\.|^thu\.playluma/.test(location.hostname) ? 'thu.' : '';                 // ở trang thử thì chuyển sang trang thử mới
  var MOI = { world: 'https://' + THU + 'playlumaworld.pages.dev/', card: 'https://' + THU + 'playlumacard.pages.dev/' };
  var DANG_NHAP = { lpAcct: 1, lpPlazaAcct: 1, lpAdm: 1 }, KHOA = /^lp[A-Za-z0-9_.-]{1,40}$/, TOI_DA = 2000000, LA_CARD = /card/.test(location.hostname) || !!window.LP_CARD_THU, LUU_CU = 'lpTruocChuyen', MA = 'lpMaChuyen', DA_NHAN = 'lpDaNhan';
  // sang Card thì bỏ dữ liệu các game của World: đường dẫn ngắn, và địa chỉ 18+ không giữ thứ không dùng
  var CUA_WORLD = /^lp(Fish|Swim|Blocks|Bonbon|Roe|Slice|Pho|Cau|Ran|Vua|Canh|Reef|Be|DaBay|Kho|Dm|Ngoai|Quests|Scene|Sanh|Duong)/;
  var COI_LA_CO = ['lpSharedWallet', 'lpWallet', 'lpQuests'];                        // một trong các khóa này nghĩa là máy đã chơi ở địa chỉ mới
  var hop = function (k) { return KHOA.test(k) && !DANG_NHAP[k] && k !== LUU_CU && k !== DA_NHAN; };

  function gom(app) {                                                                // mọi khóa chơi đang có trong máy
    var d = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (hop(k) && !(app === 'card' && CUA_WORLD.test(k))) d[k] = localStorage.getItem(k); }
    return d;
  }
  function ma(d) { return btoa(unescape(encodeURIComponent(JSON.stringify(d)))); }
  function giai(s) {                                                                 // null nếu không phải dữ liệu hợp lệ; khóa lạ bị bỏ
    try {
      if (!s || s.length > TOI_DA) return null;
      var d = JSON.parse(decodeURIComponent(escape(atob(s)))), ra = {}, n = 0;
      if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
      Object.keys(d).forEach(function (k) { if (hop(k) && typeof d[k] === 'string') { ra[k] = d[k]; n++; } });
      return n ? ra : null;
    } catch (e) { return null; }
  }
  function ghi(d) {                                                                  // giữ lại một bản của cái đang có, phòng ghi nhầm
    var cu = gom(); if (Object.keys(cu).length) localStorage.setItem(LUU_CU, JSON.stringify(cu));
    localStorage.removeItem('lpSrvW');                                               // mốc ví máy chủ phải đi cùng ví: máy cũ có thì mang theo, không có thì bỏ
    Object.keys(d).forEach(function (k) { if (k !== MA) localStorage.setItem(k, d[k]); });
  }
  function daNhan() { try { return JSON.parse(localStorage.getItem(DA_NHAN) || '[]'); } catch (e) { return []; } }
  function daChoi() {                                                                // máy này đã chơi thật ở địa chỉ mới chưa (chỉ mở ra xem thì chưa tính)
    if (!LA_CARD) return COI_LA_CO.some(function (k) { return localStorage.getItem(k) !== null; });
    try { var w = JSON.parse(JSON.parse(localStorage.getItem('lpWallet') || '{}').d || '{}'), t = w.stats || {}; return (t.hand || 0) + (t.sng || 0) > 0 || Object.keys(w.owned || {}).length > 0; } catch (e) { return true; }
  }
  function maMay() { var m = localStorage.getItem(MA); if (!m) { m = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem(MA, m); } return m; }
  function nhan() {
    var m = /^#chuyen=(.+)$/.exec(location.hash); if (!m) return;
    if (!/^(thu\.)?(playlumaworld|playlumacard)\.pages\.dev$|^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;   // chỉ trang mới mới nhận
    history.replaceState(null, '', location.pathname + location.search);
    var d = giai(m[1]); if (!d) return;
    var en = false; try { en = JSON.parse(d.lpPrefs || '{}').lang === 'en'; } catch (e) {}
    var ds = daNhan(); if (d[MA] && ds.indexOf(d[MA]) >= 0) return;                  // máy cũ này đã mang sang rồi
    if (localStorage.getItem('lpAcct')) return;
    var dv = LA_CARD ? (en ? ' Chips' : ' Chip') : (en ? ' Gold' : ' Vàng'), chip = function (o) { try { return Math.floor(JSON.parse(o)[LA_CARD ? 'chips' : 'gold']).toLocaleString(en ? 'en-US' : 'vi-VN'); } catch (e) { return '?'; } };
    var cau = en ? 'You already have progress at this new address (' + chip(localStorage.getItem('lpSharedWallet')) + dv + '). Replace it with the progress from the old address (' + chip(d.lpSharedWallet) + dv + ')?'
      : 'Bạn đã chơi ở địa chỉ mới (' + chip(localStorage.getItem('lpSharedWallet')) + dv + '). Thay bằng tiến độ mang từ địa chỉ cũ sang (' + chip(d.lpSharedWallet) + dv + ')?';
    if (daChoi() && !window.confirm(cau)) return;
    ghi(d); if (d[MA]) { ds.push(d[MA]); localStorage.setItem(DA_NHAN, JSON.stringify(ds)); }
  }

  window.LumaChuyen = { MOI: MOI, gom: gom, ma: ma, giai: giai, ghi: ghi, link: function (app) { maMay(); return MOI[app] + location.search + '#chuyen=' + ma(gom(app)); } };
  try { nhan(); } catch (e) {}                                                       // hỏng thì game vẫn mở bình thường
})();
