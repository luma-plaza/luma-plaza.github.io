/* Chuyển dữ liệu chơi trên máy sang địa chỉ mới (địa chỉ mới = bộ nhớ trình duyệt mới). docs/KE-HOACH-CHIA-THU-MUC.md mục 5.
   Trang cũ (cu/): LumaChuyen.link('world'|'card') → địa chỉ mới kèm dữ liệu sau dấu # (phần này không gửi lên máy chủ nào).
   Trang mới: nạp tệp này TRƯỚC mọi script khác; thấy #chuyen= thì hỏi một lần rồi ghi vào máy.
   Không bao giờ mang khóa đăng nhập: người chơi đăng nhập lại. Không đổi tên khóa lp*. */
(function () {
  var THU = /^luma-plaza-thu\.|^thu\.playluma/.test(location.hostname) ? 'thu.' : '';                 // ở trang thử thì chuyển sang trang thử mới
  var MOI = { world: 'https://' + THU + 'playlumaworld.pages.dev/', card: 'https://' + THU + 'playlumacard.pages.dev/' };
  var DANG_NHAP = { lpAcct: 1, lpPlazaAcct: 1, lpAdm: 1 }, KHOA = /^lp[A-Za-z0-9_.-]{1,40}$/, TOI_DA = 2000000, LUU_CU = 'lpTruocChuyen';
  var COI_LA_CO = ['lpSharedWallet', 'lpWallet', 'lpQuests'];                        // một trong các khóa này nghĩa là máy đã chơi ở địa chỉ mới
  var hop = function (k) { return KHOA.test(k) && !DANG_NHAP[k] && k !== LUU_CU; };

  function gom() {                                                                   // mọi khóa chơi đang có trong máy
    var d = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (hop(k)) d[k] = localStorage.getItem(k); }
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
    Object.keys(d).forEach(function (k) { localStorage.setItem(k, d[k]); });
  }
  function nhan() {
    var m = /^#chuyen=(.+)$/.exec(location.hash); if (!m) return;
    if (!/^(thu\.)?(playlumaworld|playlumacard)\.pages\.dev$|^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;   // chỉ trang mới mới nhận
    history.replaceState(null, '', location.pathname + location.search);
    var d = giai(m[1]); if (!d) return;
    var en = false; try { en = JSON.parse(d.lpPrefs || '{}').lang === 'en'; } catch (e) {}
    var co = COI_LA_CO.some(function (k) { return localStorage.getItem(k) !== null; });
    var cau = co
      ? (en ? 'This device already has game data here. Replace it with the data from the old address?' : 'Máy này đã có dữ liệu chơi ở địa chỉ mới. Thay bằng dữ liệu mang từ địa chỉ cũ sang?')
      : (en ? 'Bring your game data from the old address to this one?' : 'Mang dữ liệu chơi từ địa chỉ cũ sang địa chỉ mới?');
    if (window.confirm(cau)) ghi(d);
  }

  window.LumaChuyen = { MOI: MOI, gom: gom, ma: ma, giai: giai, ghi: ghi, link: function (app) { return MOI[app] + '#chuyen=' + ma(gom()); } };
  try { nhan(); } catch (e) {}                                                       // hỏng thì game vẫn mở bình thường
})();
