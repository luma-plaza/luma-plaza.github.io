/* LUMA CARD — màn chờ vào Sảnh 3D: đèn trên bàn nỉ sáng dần theo phần trăm tải thật, dưới đèn là một câu đố bài (core/do-nhanh.js).
 * Nạp ngay đầu trang, trước mọi mã khác, nên chỉ dựa vào core/cards.js, core/do-nhanh.js, core/hd.js và kit/i18n.js.
 * ManCho.xong(ep): sảnh đã sẵn sàng (game/sanh.js gọi). Chưa trả lời câu nào thì vào sảnh ngay; đã trả lời thì chờ người chơi bấm Vào sảnh. ep: đóng luôn.
 * ManCho.giu: sảnh xong rồi mà còn được giữ lại (sảnh khỏi vẽ, khỏi tự bật bảng). Lưu lpDo {h, sai, cho}. */
(function () {
  'use strict';
  var E = document.getElementById('manCho'), R = document.documentElement, DO = window.LP_DO, HD = window.LP_HD, T = window.LpT || function (s) { return s; };
  var rong = { xong: function () {}, giu: false }; window.ManCho = rong;
  if (!E) return; if (!R.classList.contains('s3som') || !DO || !HD) { E.remove(); return; }
  var KHO = 'lpDo', S = {}; try { S = JSON.parse(localStorage.getItem(KHO) || '{}') || {}; } catch (e) {} S.sai = S.sai || {};
  var luu = function () { try { localStorage.setItem(KHO, JSON.stringify(S)); } catch (e) {} };
  var $ = function (s) { return E.querySelector(s); }, bac = DO.bacCua(S.h | 0), cau = null, traLoi = 0, sanSang = false, hoc = '', het = false, dangCo = 0, moTo = Date.now();
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  // mẫu câu [mẫu, giá trị…]: dịch từng giá trị rồi dịch cả mẫu
  var noi = function (m) { return esc(T(m[0]).replace(/\{(\d)\}/g, function (_, i) { var v = m[+i + 1]; return typeof v === 'number' ? v.toLocaleString() : T(v); })); };
  E.classList.add('on'); try { E.classList.toggle('mau4', localStorage.getItem('lpMau4') !== '0'); } catch (e) {}

  // ---------- khung 450 như #stage ----------
  var K = $('.mcK');
  function co() { var k = Math.min(innerWidth / 450, innerHeight / 900); K.style.height = innerHeight / k + 'px'; K.style.setProperty('--mcTop', Math.round(innerHeight / k * .26 - 4) + 'px'); K.style.transform = 'scale(' + k + ')'; K.style.left = (innerWidth - 450 * k) / 2 + 'px'; E.style.setProperty('--k', k); }
  co(); addEventListener('resize', co);

  // ---------- tiến độ thật: đếm KB của những tệp Sảnh 3D phải có ----------
  var CAN = { 'bake_shell.webp': 1055, 'three.core.min.js': 372, 'three.module.min.js': 331, 'vo.glb': 205, 'app.js': 118, 'GLTFLoader.js': 117, 'economy.js': 48, 'online.js': 43, 'phong.js': 39, 'BufferGeometryUtils.js': 36, 'do-vat.js': 32, 'extra2.js': 28, 'env.webp': 24, 'sanh-cho.webp': 22 }, TONG = 0, da = 0, coRoi = {}, p = 0;
  for (var k in CAN) TONG += CAN[k];
  var tinh = function (e) { var n = e.name.split('?')[0].split('/').pop(); if (CAN[n] && !coRoi[n]) { coRoi[n] = 1; da += CAN[n]; dungLai = Date.now(); } }, dungLai = Date.now(), po = null;
  try { po = new PerformanceObserver(function (l) { l.getEntries().forEach(tinh); }); po.observe({ type: 'resource', buffered: true }); } catch (e) {}
  var truoc = performance.now(), so = -1, chuaTuoi = true;
  try { chuaTuoi = (JSON.parse(localStorage.getItem('lpTuoi') || '{}') || {}).n !== 'lon'; } catch (e) {}
  function chay(t) {
    if (het) return; var dt = Math.min(.1, (t - truoc) / 1000); truoc = t;
    var dich = sanSang ? 1 : .04 + .86 * da / TONG, tran = sanSang ? 1 : Math.min(.97, dich + .07);
    p = p < dich ? Math.min(dich, p + (dich - p) * Math.min(1, dt * 5) + dt * .02) : Math.max(p, p + (tran - p) * dt * .35);
    var n = Math.floor(p * 100 + .001); if (n !== so) { so = n; $('.mcSo').textContent = n + '%'; $('.mcV i').style.transform = 'scaleX(' + p.toFixed(3) + ')'; $('.mcV b').style.transform = 'translateX(' + (p * 300).toFixed(1) + 'px)'; $('.mcT').style.opacity = (1 - .92 * p).toFixed(3); }
    if (chuaTuoi && document.getElementById('cong18')) return dong();      // chưa hỏi tuổi: cửa 18+ lên trước, không cho xem câu đố bài
    if (!sanSang && Date.now() - dungLai > 25000) return dong();      // đứng hẳn: nhường cho trang phía dưới
    requestAnimationFrame(chay);
  }
  requestAnimationFrame(chay);

  // ---------- câu đố ----------
  var RK = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], ST = ['♠', '♥', '♦', '♣'];
  var HINH = ['man-cho', 'mc-phinh-0', 'mc-phinh-1', 'mc-phinh-2'].map(function (n) { var x = new Image(); x.src = 'img/' + n + '.webp'; return x; });
  var DAU = '<svg class="mcDau" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="#1f9d4c" stroke="#fff" stroke-width="2.5"/><path d="M10 17.5l5 5 9.5-10.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var la = function (c, i, sang) { var s = ST[c & 3]; return '<i class="mcL mcC' + (c & 3) + ((c & 3) === 1 || (c & 3) === 2 ? ' do' : '') + (sang && sang.indexOf(c) >= 0 ? ' sang' : '') + '" style="--i:' + i + '"><b>' + RK[c >> 2] + '</b><u>' + s + '</u><em>' + s + '</em></i>'; };
  var hang = function (ds, tu, sang) { return '<span class="mcH">' + ds.map(function (c, i) { return la(c, (tu || 0) + i, sang); }).join('') + '</span>'; };
  function banBai(q, sang) {
    if (!q.la) return '';
    return '<div class="mcB">' + hang(q.la.chung, 0, sang) + '</div>' + (q.la.rieng ? '<div class="mcB rieng"><small>' + esc(T('Bài của bạn')) + '</small>' + hang(q.la.rieng, q.la.chung.length, sang) + '</div>' : '');
  }
  function hoi() {
    cau = S.cho && HD.LESSONS.some(function (L) { return L.id === S.cho.hoc; }) ? S.cho : DO.tao(bac); S.cho = cau; luu();
    var dai = cau.ds.some(function (d) { return typeof d === 'string' && T(d).length > 12; });
    dangCo = 0; $('.mcQ').innerHTML = '<div class="mcH1" aria-live="polite"><h2>' + noi(cau.q) + '</h2></div><div class="mcBai">' + banBai(cau) + '</div><div class="mcD ' + cau.k + (dai ? ' dai' : '') + '">' + cau.ds.map(function (d, i) { return '<button type="button" data-i="' + i + '" style="--i:' + i + '">' + (d.la ? hang(d.la, i * 5) + '<span class="mcN">' + esc(T(d.ten)) + '</span>' : '<img src="img/mc-phinh-' + i + '.webp" alt="" draggable="false"><span>' + esc(T(d)) + '</span>') + '</button>'; }).join('') + '</div><div class="mcG"></div>';
    $('.mcQ').classList.remove('xong'); void K.offsetWidth; $('.mcQ').classList.add('hien');
  }
  function tra(i) {
    if (dangCo) return; dangCo = 1; traLoi++; var dung = i === cau.dung, L = HD.LESSONS.findIndex(function (x) { return x.id === cau.hoc; });
    S.sai[cau.hoc] = Math.max(0, (S.sai[cau.hoc] | 0) + (dung ? -1 : 1)); if (!S.sai[cau.hoc]) delete S.sai[cau.hoc]; delete S.cho; luu();
    $('.mcQ').classList.add('xong'); E.querySelectorAll('.mcD button').forEach(function (b, j) { b.disabled = true; b.classList.add(j === cau.dung ? 'dung' : j === i ? 'sai' : 'mo'); if (j === cau.dung) b.insertAdjacentHTML('beforeend', DAU); });
    if (cau.sang) $('.mcBai').innerHTML = banBai(cau, cau.sang);
    $('.mcH1').innerHTML = '<h2 class="' + (dung ? 'dung' : 'sai') + '">' + esc(T(dung ? 'Đúng rồi!' : 'Chưa đúng.')) + '</h2><p>' + noi(cau.vi) + '</p>';
    $('.mcG').innerHTML = (dung ? '' : '<button type="button" data-hoc="' + L + '">' + esc(T('Học bài này')) + '</button>') + '<button type="button" data-tiep>' + esc(T('Câu khác')) + '</button>';
    try { if (navigator.vibrate && (JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}).hap !== false) navigator.vibrate(dung ? 12 : [10, 50, 10]); } catch (e) {}
    if (window.G && G.api) try { G.api.S(dung ? 'coin' : 'tap'); } catch (e) {}
  }
  E.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || het) return;
    if (b.dataset.i) tra(+b.dataset.i); else if ('tiep' in b.dataset) hoi(); else if (b.classList.contains('mcVao')) dong();
    else if (b.dataset.hoc) { hoc = +b.dataset.hoc; if (sanSang) return dong(); b.disabled = true; b.textContent = T('Mở ngay khi tải xong'); }
  });
  // tải nhanh dưới nửa giây thì khỏi hiện câu rồi giật đi; hình bàn và phỉnh chưa về thì đợi thêm, tối đa 4 giây
  var hen = chuaTuoi ? 0 : setTimeout(function cho() { if (HINH.every(function (x) { return x.complete; }) || Date.now() - moTo > 4000) hoi(); else hen = setTimeout(cho, 100); }, 450);

  // ---------- vào sảnh ----------
  function dong() {
    if (het) return; het = true; rong.giu = false; clearTimeout(hen); if (po) po.disconnect(); removeEventListener('resize', co); E.classList.add('ra'); setTimeout(function () { E.remove(); }, 480);
    if (window.G) { G.vaoSanh = Date.now(); if (hoc !== '' && G.startTut && G.api && !document.getElementById('lobby').hidden) { G.hocTuLuat = true; G.startTut(hoc); } }
  }
  rong.xong = function (ep) {
    if (het || (sanSang && !ep)) return; sanSang = true;
    if (window.G && G.api) try { S.h = G.api.W().stats.hand | 0; luu(); } catch (e) {}
    if (ep || hoc !== '' || !traLoi || document.getElementById('cong18') || /[?&]join=/.test(location.search)) return dong();
    rong.giu = true; E.classList.add('san');
  };
})();
