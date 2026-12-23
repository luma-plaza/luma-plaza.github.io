/* LUMA Plaza — hướng dẫn người mới (dùng chung Plaza 2D, Sảnh 3D, các game con).
   - LumaGuide.tour(steps,key): hướng dẫn từng bước, làm tối nền, sáng chỗ cần chỉ, chữ nổi + nút "Tiếp" vàng đặc (không đóng khung).
   - Nhiệm vụ tân thủ: TASKS; trạng thái ở localStorage 'lpGuide' (off, tour, seen, claimed, bonus).
   - Tự đánh dấu "đã ghé" khi người chơi ở lại một game > 12 giây (trang con tự gọi); mẹo vào game lần đầu (tip).
   - Bật/tắt: LumaGuide.setEnabled(bool) — công tắc "Hướng dẫn gợi ý" trong Cài đặt. */
(function () {
  'use strict';
  var KEY = 'lpGuide';
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function get() { var o = load(); o.tour = o.tour || {}; o.seen = o.seen || {}; o.claimed = o.claimed || {}; o.tips = o.tips || {}; return o; }

  /* nhiệm vụ tân thủ: tổng 10 Vàng + 3 Vàng khi xong hết = 13 Vàng một lần duy nhất.
     `choi`: trang game đó không nạp tệp này nên xong hay chưa xem ở bản lưu của game. Ai đã nhận quà hoàn tất từ bộ cũ thì việc thêm sau coi như đã nhận, bảng không bật lại. */
  function doc(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function viec(id) { return TASKS.filter(function (k) { return k.id === id; })[0]; }
  var TASKS = [
    { id: 'checkin', gold: 1, title: 'Điểm danh hôm nay', why: 'Vào mỗi ngày là có Vàng, đủ 7 ngày thưởng lớn.', act: 'checkin' },
    { id: 'vault', gold: 1, title: 'Ghé Shop Plaza', why: 'Nơi dùng Vàng đổi khung ảnh đại diện.', act: 'shop' },
    { id: 'blocks', gold: 1, title: 'Chơi thử LUMA BLOCKS', why: 'Xếp khối, đạt mốc điểm là nhận Vàng ngay.', go: 'blocks/index.html' },
    { id: 'reef', gold: 2, title: 'Ghé LUMA REEF nuôi cá', why: 'Mua cá, cho ăn, cá lớn rồi bán lấy Vàng.', go: 'fish/index.html' },
    { id: 'swim', gold: 1, title: 'Bơi thử LUMA SWIM', why: 'Vuốt đổi làn né lưới, nhặt ngọc trai lấy Vàng.', go: 'swim/index.html' },
    { id: 'bonbon', gold: 1, title: 'Thắng một màn LUMA BONBON', why: 'Ghép kẹo cùng màu, mỗi sao mới là 1 Vàng.', go: 'bonbon/index.html', choi: function () { var s = doc('lpBonbonState'); return s.wins > 0 || Object.keys(s.levels || {}).length > 0; } },
    { id: 'slice', gold: 1, title: 'Chơi xong một ván LUMA SLICE', why: 'Vuốt chém quả, né cầu gai, đủ mốc điểm là có Vàng.', go: 'slice/index.html', choi: function () { return doc('lpSliceState').van > 0; } },
    { id: 'roe', gold: 1, title: 'Chơi xong một ván LUMA ROE', why: 'Bắn trứng cá cùng màu cho nở, đủ mốc điểm là có Vàng.', go: 'roe/index.html', choi: function () { return doc('lpRoeState').games > 0; } },
    { id: 'card', gold: 1, title: 'Ghé LUMA CARD', why: 'Game bài Poker dùng Chip, có bàn cho người mới.', go: 'poker/index.html' }
  ];
  var BONUS = 3;

  var G = {
    TASKS: TASKS, BONUS: BONUS,
    get: get,
    enabled: function () { return !get().off; },
    setEnabled: function (on) { var o = get(); o.off = !on; save(o); if (!on) G.close(); document.dispatchEvent(new CustomEvent('lpguide')); },
    mark: function (id) { var o = get(); if (!o.seen[id]) { o.seen[id] = 1; save(o); document.dispatchEvent(new CustomEvent('lpguide')); } },
    isDone: function (id) { var t = viec(id); return !!get().seen[id] || !!(t && t.choi && t.choi()); },
    isClaimed: function (id) { var o = get(); return !!o.claimed[id] || !!o.bonus; },
    claim: function (id) { var o = get(); var t = viec(id); if (!t || G.isClaimed(id) || !G.isDone(id)) return 0; o.claimed[id] = 1; save(o); return t.gold; },
    claimBonus: function () { var o = get(); if (o.bonus) return 0; for (var i = 0; i < TASKS.length; i++) if (!o.claimed[TASKS[i].id]) return 0; o.bonus = 1; save(o); return BONUS; },
    progress: function () { var o = get(), n = 0; TASKS.forEach(function (t) { if (G.isClaimed(t.id)) n++; }); return { done: n, total: TASKS.length, bonus: !!o.bonus }; },
    next: function () { for (var i = 0; i < TASKS.length; i++) if (!G.isClaimed(TASKS[i].id)) return TASKS[i]; return null; },
    tourSeen: function (k) { return !!get().tour[k]; },
    close: function () { if (root) { root.remove(); root = null; } clearInterval(timer); removeEventListener('resize', place); removeEventListener('keydown', onKey, true); }
  };

  /* ---------- giao diện hướng dẫn ---------- */
  var css = '.lgT{position:fixed;z-index:99990;overflow:hidden;touch-action:none;font-family:inherit;opacity:0;transition:opacity .28s}' +
    '.lgT.on{opacity:1}' +
    '.lgT .lgDim{position:absolute;inset:0;background:radial-gradient(circle at var(--x) var(--y),transparent 0,transparent var(--r),rgba(6,4,22,.84) calc(var(--r) + 64px));transition:background .3s}' +
    '.lgT.mid .lgDim{background:rgba(6,4,22,.84)}' +
    '.lgT .lgGl{position:absolute;left:var(--x);top:var(--y);width:calc(var(--r)*2.7);height:calc(var(--r)*2.7);margin:calc(var(--r)*-1.35) 0 0 calc(var(--r)*-1.35);border-radius:50%;background:radial-gradient(circle,rgba(255,214,102,.34),rgba(255,214,102,0) 68%);animation:lgPulse 1.8s ease-in-out infinite;pointer-events:none}' +
    '.lgT.mid .lgGl,.lgT.mid .lgPt{display:none}' +
    '.lgT .lgPt{position:absolute;left:var(--x);top:var(--y);width:0;height:0;pointer-events:none}' +
    '.lgT .lgPt i{position:absolute;left:-9px;top:-9px;width:18px;height:18px;background:linear-gradient(160deg,#fff0b0,#f2b843);transform:rotate(45deg);box-shadow:0 0 18px #f2bb48,0 0 5px #fff4c8;animation:lgBob 1.1s ease-in-out infinite}' +
    '.lgT .lgTx{position:absolute;width:min(320px,calc(100% - 36px));text-align:center;color:#fff4d2;text-shadow:0 1px 2px #000,0 2px 12px rgba(0,0,0,.95),0 0 20px rgba(0,0,0,.8)}' +
    '.lgT .lgK{font:800 11px/1 var(--font,system-ui,sans-serif);letter-spacing:.2em;color:#f2bb48}' +
    '.lgT .lgH{margin:8px 0 6px;font:800 21px/1.2 var(--font,system-ui,sans-serif);color:#ffe9a3;text-shadow:0 1px 2px #000,0 0 18px rgba(242,187,72,.55)}' +
    '.lgT .lgB{margin:0 0 14px;font:500 14.5px/1.5 var(--font,system-ui,sans-serif)}' +
    '.lgT .lgRow{display:flex;align-items:center;justify-content:center;gap:16px}' +
    '.lgT .lgGo{min-height:44px;padding:0 26px;border:0;border-radius:12px;background:#f2bb48;color:#2a1604;font:800 15px/1 var(--font,system-ui,sans-serif);letter-spacing:.04em;text-shadow:none;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.45)}' +
    '.lgT .lgGo{outline:0}.lgT .lgGo:active{transform:translateY(1px)}' +
    '.lgT .lgSk{min-height:44px;padding:0 6px;border:0;background:none;color:#e7dcc0;font:600 13px/1 var(--font,system-ui,sans-serif);cursor:pointer;text-shadow:0 1px 3px #000}' +
    '.lgT .lgDots{margin-top:12px;display:flex;justify-content:center;gap:6px}.lgT .lgDots b{width:6px;height:6px;transform:rotate(45deg);background:#fff4d2;opacity:.35}.lgT .lgDots b.on{background:#f2bb48;opacity:1;box-shadow:0 0 8px #f2bb48}' +
    '@keyframes lgPulse{50%{transform:scale(1.14);opacity:.7}}@keyframes lgBob{50%{transform:rotate(45deg) scale(1.22)}}' +
    'body.calm .lgT .lgGl,body.calm .lgT .lgPt i{animation:none}';
  var styled = false;
  function addCss() { if (styled) return; styled = true; var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }

  var root, steps, idx, timer, opts, curKey;
  function box() { var c = document.querySelector('#stage') || document.querySelector('#wrap'); var r = c ? c.getBoundingClientRect() : null; return r && r.width > 50 ? r : { left: 0, top: 0, width: innerWidth, height: innerHeight }; }
  function target(st) {
    if (!st.sel) return null;
    var el = typeof st.sel === 'function' ? st.sel() : document.querySelector(st.sel);
    if (!el) return null; var r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 ? r : null;
  }
  function place() {
    if (!root) return; var b = box(), st = steps[idx], t = target(st);
    root.style.left = b.left + 'px'; root.style.top = b.top + 'px'; root.style.width = b.width + 'px'; root.style.height = b.height + 'px';
    var tx = root.querySelector('.lgTx'), pt = root.querySelector('.lgPt i');
    if (!t) { root.classList.add('mid'); tx.style.left = '50%'; tx.style.transform = 'translateX(-50%)'; tx.style.top = Math.max(30, (b.height - tx.offsetHeight) / 2 - 20) + 'px'; return; }
    root.classList.remove('mid');
    var cx = t.left + t.width / 2 - b.left, cy = t.top + t.height / 2 - b.top, r = Math.max(34, Math.min(Math.max(t.width, t.height) / 2 + 14, 150));
    root.style.setProperty('--x', cx.toFixed(1) + 'px'); root.style.setProperty('--y', cy.toFixed(1) + 'px'); root.style.setProperty('--r', r.toFixed(1) + 'px');
    var h = tx.offsetHeight, below = cy < b.height * .5, top = below ? cy + r + 26 : cy - r - 26 - h;
    top = Math.max(16, Math.min(b.height - h - 16, top));
    tx.style.left = Math.max(18 + tx.offsetWidth / 2, Math.min(b.width - 18 - tx.offsetWidth / 2, b.width / 2)) + 'px'; tx.style.transform = 'translateX(-50%)'; tx.style.top = top + 'px';
    if (pt) pt.parentNode.style.transform = 'translateY(' + (below ? r + 10 : -r - 10) + 'px)';
  }
  function onKey(e) { if (!root) return; if (e.key === 'Escape') { e.stopPropagation(); finish(false); } else if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); next(); } }
  function render() {
    var st = steps[idx], last = idx === steps.length - 1;
    var dots = ''; for (var i = 0; i < steps.length; i++) dots += '<b' + (i === idx ? ' class="on"' : '') + '></b>';
    root.innerHTML = '<div class="lgDim"></div><div class="lgGl"></div><div class="lgPt"><i></i></div><div class="lgTx"><div class="lgK">' + (st.kicker || ('BƯỚC ' + (idx + 1) + '/' + steps.length)) + '</div>' +
      '<div class="lgH">' + st.title + '</div><p class="lgB">' + st.text + '</p><div class="lgRow">' +
      (last ? '' : '<button class="lgSk" type="button">Bỏ qua tất cả</button>') +
      '<button class="lgGo" type="button">' + (last ? (st.cta || 'Đã hiểu') : 'Tiếp ›') + '</button>' +
      (last && opts && opts.laterText ? '<button class="lgSk lgLater" type="button">' + opts.laterText + '</button>' : '') + '</div>' +
      (steps.length > 1 ? '<div class="lgDots">' + dots + '</div>' : '') + '</div>';
    var go = root.querySelector('.lgGo'), sk = root.querySelector('.lgSk');
    go.onclick = function () { if (last) finish(true); else next(); };
    if (sk) sk.onclick = function () { if (sk.classList.contains('lgLater')) finish(false); else finish(false); };
    setTimeout(place, 0); place(); try { go.focus({ preventScroll: true }); } catch (e) {}
  }
  function next() { if (idx < steps.length - 1) { idx++; render(); } else finish(true); }
  function finish(completed) {
    var o = get(); if (curKey) { o.tour[curKey] = 1; save(o); }
    var cb = opts && opts.onEnd; G.close(); root = null; if (cb) { try { cb(completed); } catch (e) {} }
  }
  G.tour = function (list, key, o) {
    if (root) G.close(); addCss(); steps = list; idx = 0; opts = o || {}; curKey = key || '';
    root = document.createElement('div'); root.className = 'lgT'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Hướng dẫn');
    document.body.appendChild(root); render(); requestAnimationFrame(function () { root && root.classList.add('on'); });
    addEventListener('resize', place); addEventListener('keydown', onKey, true); timer = setInterval(place, 400);
  };
  G.running = function () { return !!root; };
  /* khởi động tự động lần đầu (chỉ khi bật hướng dẫn và chưa xem bộ này) */
  G.autoTour = function (list, key, o, delay) {
    if (!G.enabled() || G.tourSeen(key)) return;
    setTimeout(function chay() { if (window.LumaNgoai && LumaNgoai.mo) return void setTimeout(chay, 600);      // đang hỏi mở bằng Chrome/Safari (kit/ngoai.js): đợi xong
      if (G.enabled() && !G.tourSeen(key) && !G.running()) G.tour(list, key, o); }, delay || 1500);
  };

  /* ---------- trang game con: đánh dấu đã ghé + mẹo lần đầu ---------- */
  var TIPS = {
    blocks: ['blocks', 'Xếp khối nhận Vàng', 'Chạm để xoay, kéo ngang để dời, vuốt nhanh xuống để thả. Đạt mốc điểm trong một ván là nhận Vàng ngay (tối đa 100 Vàng mỗi ngày).'],
    reef: ['reef', 'Nuôi cá kiếm Vàng', 'Vào Cửa hàng mua cá và thức ăn, cho cá ăn cho lớn, rồi bán hoặc giao Đơn hàng lấy Vàng. Chạm vào con cá để xem nó còn bao lâu nữa lớn.'],
    swim: ['swim', 'Bơi né lưới', 'Vuốt trái/phải để đổi làn, vuốt lên để nhảy qua san hô, vuốt xuống để lặn dưới lưới. Càng bơi xa càng nhiều Vàng.'],
    card: ['card', 'Chơi bài Poker', 'Chọn bàn, ngồi vào ghế trống rồi bấm BỎ, XEM, THEO hay TỐ. Chip dùng ở đây; hết Chip thì chạm số Vàng ở sảnh Card để đổi.']
  };
  var m = location.pathname.match(/\/(fish|blocks|swim|poker)\//);
  if (m) {
    var gid = { fish: 'reef', blocks: 'blocks', swim: 'swim', poker: 'card' }[m[1]], tip = TIPS[gid];
    function mark() { G.mark(tip[0]); }
    setTimeout(function () { if (!document.hidden) mark(); }, 12000);
    G.meo = function (ms) { G.autoTour([{ title: tip[1], text: tip[2], cta: 'Chơi thôi', kicker: 'MẸO NHANH' }], 'tip-' + gid, null, ms || 500); };
    if (gid !== 'reef') G.meo(1800);   // Reef mở ở màn chọn chế độ: vào bể nuôi mới hiện mẹo (fish/game/fish.js gọi)
  }
  try { if (window.LumaQuests) LumaQuests.snap(localStorage, LumaQuests.localDay()); } catch (e) {}   // chụp số liệu đầu ngày cho Nhiệm vụ chung
  window.LumaGuide = G;
})();
