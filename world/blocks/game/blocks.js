/* LUMA BLOCKS — phần hiển thị, điều khiển, nhạc. Luật nằm ở core/tetris.js. Thiết kế cho điện thoại. */
(function () {
  'use strict';
  const B = window.BLOCKS_CORE;
  const $ = id => document.getElementById(id);
  const K_SAVE = 'lpBlocksState', K_SW = 'lpSharedWallet', K_PREFS = 'lpPrefs';
  const CELL = 26;
  const COLORS = ['', '#3fd7e8', '#fbc543', '#b07af0', '#7bd43a', '#f65e60', '#4c9df2', '#f99a4a', '#8a8fa6'];   // 8 = hàng rác

  const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const todayIso = () => new Date().toLocaleDateString('sv-SE');
  const fmt = n => Number(n).toLocaleString('vi-VN');
  const prefs = () => Object.assign({sfx: true, music: true, hap: true, calm: false, mvol: .8, svol: .9, das: 170, arr: 55, swipe: 1, swipeOnly: false, symbols: false}, lsJ(K_PREFS) || {});
  const setPref = (k, v) => lsSet(K_PREFS, Object.assign(lsJ(K_PREFS) || {}, {[k]: v}));
  const calm = () => prefs().calm || matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- ví chung (cùng khóa với Plaza, Poker, Reef) ----------
  function readWallet() {
    const sw = lsJ(K_SW);
    if (sw && typeof sw.gold === 'number') return {chips: Math.max(0, Math.floor(sw.chips || 0)), gold: Math.max(0, Math.floor(sw.gold || 0))};
    return {chips: 20000, gold: 5};
  }
  function addGold(n) {
    const cur = readWallet();
    lsSet(K_SW, {chips: cur.chips, gold: cur.gold + n, updatedAt: Date.now(), source: 'blocks'});
    $('goldNum').textContent = fmt(cur.gold + n);
  }

  // ---------- trạng thái ----------
  let save = B.normalizeSave(lsJ(K_SAVE));
  B.rollDay(save, todayIso());
  let hudKey = '';
  const K_MODE = 'lpBlocksMode';
  let curMode = lsJ(K_MODE);                                   // chế độ đang chọn ở màn chờ
  if (!B.MODES[curMode] || curMode === 'duel') curMode = 'marathon';
  const MODE_TAG = {marathon: 'Marathon', sprint: 'Sprint', ultra: 'Ultra', zen: 'Zen', daily: 'Ngày', learn: 'Học', versus: 'Đấu bot', duel: 'Đấu bạn'};
  const K_BOT = 'lpBlocksBot';
  let curBot = lsJ(K_BOT); if (typeof curBot !== 'number' || !(curBot >= 0 && curBot <= 2)) curBot = 1;     // mức bot đã chọn: 0 Dễ, 1 Vừa, 2 Khó
  let vsBot = null, botAI = null;
  const DAU = window.BlocksDau; let voiBan = false;                      // ô Đấu bot đang chọn "Bạn bè" (đấu 1-1 online, game/dau.js)
  let g = null, mode = 'ready', soft = false, last = 0, glow = 0, shown = 0;
  const particles = [], flashes = [], dropTrails = [], shards = [], ripples = [];
  let fall = null, flashAll = 0, isDanger = false, dangerT = 0, gameGold = 0, countTimer = 0;
  const FALL_T = .17;
  const perfRing = new Float32Array(300), drawRing = new Float32Array(300); let perfN = 0, lastRaf = 0;
  const persist = () => lsSet(K_SAVE, save);

  // ---------- vẽ ----------
  const cv = $('board'), ctx = cv.getContext('2d');
  const dpr = LumaGfx.dpr(2);
  const net = dpr * 1.18;                                   // bàn phóng tối đa 1,18 lần (vuaBan) nên vẽ dày điểm ảnh hơn cho nét
  cv.width = Math.round(260 * net); cv.height = Math.round(520 * net);
  ctx.scale(net, net);
  // nền + lưới vẽ một lần vào canvas ẩn; các dải màu dùng lại (không tạo gradient mỗi khung hình)
  const bgCache = document.createElement('canvas');
  bgCache.width = cv.width; bgCache.height = cv.height;
  (function () {
    const k = bgCache.getContext('2d'); k.scale(net, net);
    const gr = k.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, '#120726'); gr.addColorStop(1, '#0a0418');
    k.fillStyle = gr; k.fillRect(0, 0, 260, 520);
    k.strokeStyle = 'rgba(216,180,246,.065)'; k.lineWidth = 1; k.beginPath();
    for (let x = 1; x < B.COLS; x++) { k.moveTo(x * CELL + .5, 0); k.lineTo(x * CELL + .5, 520); }
    for (let y = 1; y < B.ROWS; y++) { k.moveTo(0, y * CELL + .5); k.lineTo(260, y * CELL + .5); }
    k.stroke();
  })();
  const dangerGrad = ctx.createLinearGradient(0, 0, 0, 96); dangerGrad.addColorStop(0, 'rgba(246,78,96,1)'); dangerGrad.addColorStop(1, 'rgba(246,78,96,0)');
  const sweepGrad = ctx.createLinearGradient(0, 0, 260, 0); sweepGrad.addColorStop(0, 'rgba(255,240,170,0)'); sweepGrad.addColorStop(.5, 'rgba(255,252,230,1)'); sweepGrad.addColorStop(1, 'rgba(255,240,170,0)');

  function shade(hex, k) {            // k>0 sáng hơn, k<0 tối hơn
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    return 'rgb(' + c.map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join() + ')';
  }
  const gems = new Image();       // dải 7 viên ngọc do Codex vẽ (64px mỗi viên), thứ tự theo COLORS
  let gemsOk = false;
  gems.onload = () => { gemsOk = true; veTranh(); };
  gems.src = 'img/gems.webp';
  // Ký hiệu trên khối cho người khó phân biệt màu: mỗi loại một hình (I thanh, O vuông, T tam giác, S tròn, Z chữ X, J thoi, L dấu cộng)
  let symOn = false;
  function symbol(c, x, y, s, id, alpha) {
    const cx = x + s / 2, cy = y + s / 2, r = s * .2;
    const path = () => {
      c.beginPath();
      switch (id) {
        case 1: c.rect(cx - r * 1.2, cy - r * .32, r * 2.4, r * .64); break;
        case 2: c.rect(cx - r * .8, cy - r * .8, r * 1.6, r * 1.6); break;
        case 3: c.moveTo(cx, cy - r); c.lineTo(cx + r * 1.05, cy + r * .8); c.lineTo(cx - r * 1.05, cy + r * .8); c.closePath(); break;
        case 4: c.arc(cx, cy, r * .9, 0, 6.283); break;
        case 5: c.moveTo(cx - r, cy - r); c.lineTo(cx + r, cy + r); c.moveTo(cx + r, cy - r); c.lineTo(cx - r, cy + r); break;
        case 6: c.moveTo(cx, cy - r * 1.1); c.lineTo(cx + r * 1.1, cy); c.lineTo(cx, cy + r * 1.1); c.lineTo(cx - r * 1.1, cy); c.closePath(); break;
        default: c.moveTo(cx - r, cy); c.lineTo(cx + r, cy); c.moveTo(cx, cy - r); c.lineTo(cx, cy + r);
      }
    };
    c.globalAlpha = (alpha === undefined ? 1 : alpha) * .92; c.lineJoin = 'round'; c.lineCap = 'round';
    const line = id === 5 || id === 7;
    path(); c.strokeStyle = 'rgba(20,8,40,.75)'; c.lineWidth = line ? s * .16 : s * .09; c.stroke();
    path(); if (line) { c.strokeStyle = '#fff'; c.lineWidth = s * .08; c.stroke(); } else { c.fillStyle = '#fff'; c.fill(); }
    c.globalAlpha = 1;
  }
  // bộ ngọc mua bằng Vàng: vẽ bằng canvas, không cần ảnh
  let skinNow = '';
  function skinCell(c, x, y, s, id, skin, alpha) {
    const col = COLORS[id];
    c.globalAlpha = alpha === undefined ? 1 : alpha;
    if (skin === 'neon') {
      c.fillStyle = '#0c0722'; c.beginPath(); c.roundRect(x + 1, y + 1, s - 2, s - 2, s * .22); c.fill();
      c.globalAlpha *= .32; c.strokeStyle = col; c.lineWidth = s * .2; c.beginPath(); c.roundRect(x + 2, y + 2, s - 4, s - 4, s * .2); c.stroke();
      c.globalAlpha = alpha === undefined ? 1 : alpha; c.lineWidth = Math.max(1.4, s * .08); c.strokeStyle = shade(col, .35);
      c.beginPath(); c.roundRect(x + 2.5, y + 2.5, s - 5, s - 5, s * .18); c.stroke();
      c.globalAlpha *= .28; c.fillStyle = col; c.beginPath(); c.roundRect(x + s * .3, y + s * .3, s * .4, s * .4, s * .08); c.fill();
    } else {                                        // kim loại: viền bạc vát cạnh, lõi nhuộm màu khối
      const g1 = c.createLinearGradient(x, y, x + s, y + s); g1.addColorStop(0, '#f4f6fb'); g1.addColorStop(.5, '#8b93a6'); g1.addColorStop(1, '#d6dbe6');
      c.fillStyle = g1; c.beginPath(); c.roundRect(x + 1, y + 1, s - 2, s - 2, s * .16); c.fill();
      const g2 = c.createLinearGradient(x, y, x, y + s); g2.addColorStop(0, shade(col, .25)); g2.addColorStop(1, shade(col, -.45));
      c.fillStyle = g2; c.beginPath(); c.roundRect(x + s * .2, y + s * .2, s * .6, s * .6, s * .1); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + s * .24, y + s * .24, s * .52, s * .08);
      c.strokeStyle = 'rgba(10,10,25,.55)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x + 1.5, y + 1.5, s - 3, s - 3, s * .15); c.stroke();
    }
    c.globalAlpha = 1;
  }
  function cell(c, x, y, s, id, alpha) { if (skinNow && id <= 7) skinCell(c, x, y, s, id, skinNow, alpha); else cellBase(c, x, y, s, id, alpha); if (symOn) symbol(c, x, y, s, id, alpha); }
  function cellBase(c, x, y, s, id, alpha) {
    const col = COLORS[id];
    c.globalAlpha = alpha === undefined ? 1 : alpha;
    if (gemsOk && id <= 7) { c.drawImage(gems, (id - 1) * 64, 0, 64, 64, x + .5, y + .5, s - 1, s - 1); c.globalAlpha = 1; return; }
    const grad = c.createLinearGradient(x, y, x + s, y + s);
    grad.addColorStop(0, shade(col, .45)); grad.addColorStop(.45, col); grad.addColorStop(1, shade(col, -.45));
    c.fillStyle = grad;
    c.beginPath(); c.roundRect(x + 1, y + 1, s - 2, s - 2, s * .2); c.fill();
    // mặt lõm bên trong như viên ngọc cắt
    const inner = c.createLinearGradient(x, y + s, x + s, y);
    inner.addColorStop(0, shade(col, .18)); inner.addColorStop(1, shade(col, -.2));
    c.fillStyle = inner;
    c.beginPath(); c.roundRect(x + s * .2, y + s * .2, s * .6, s * .6, s * .1); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.beginPath(); c.roundRect(x + s * .16, y + s * .1, s * .68, s * .14, s * .07); c.fill();
    c.fillStyle = 'rgba(255,255,255,.16)';
    c.beginPath(); c.roundRect(x + s * .12, y + s * .16, s * .12, s * .6, s * .06); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x + 1.5, y + 1.5, s - 3, s - 3, s * .19); c.stroke();
    c.globalAlpha = 1;
  }
  function ghostCell(c, x, y, s, id) {
    c.strokeStyle = COLORS[id]; c.globalAlpha = .72; c.lineWidth = 1.8;
    c.beginPath(); c.roundRect(x + 2.5, y + 2.5, s - 5, s - 5, s * .18); c.stroke();
    c.globalAlpha = .14; c.fillStyle = COLORS[id]; c.fill(); c.globalAlpha = 1;
  }
  const idOf = kind => B.KINDS.indexOf(kind) + 1;

  // bàn nhỏ của bot (chỉ để xem; bot thao tác trên bàn riêng của nó)
  const botCv = $('botCv'), BS = 6;
  botCv.width = 60 * dpr; botCv.height = 120 * dpr;
  const bcx = botCv.getContext('2d');
  function drawBot() {
    bcx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bcx.fillStyle = '#0c0620'; bcx.fillRect(0, 0, 60, 120);
    if (!vsBot) return;
    for (let y = B.HIDDEN; y < B.TOTAL; y++) for (let x = 0; x < B.COLS; x++) {
      const id = vsBot.board[y][x];
      if (id) { bcx.fillStyle = COLORS[id]; bcx.fillRect(x * BS + .5, (y - B.HIDDEN) * BS + .5, BS - 1, BS - 1); }
    }
    if (vsBot.piece && !vsBot.over) {
      const p = vsBot.piece; bcx.fillStyle = COLORS[idOf(p.kind)]; bcx.globalAlpha = .8;
      for (const [cx, cy] of B.SHAPES[p.kind][p.rot]) if (p.y + cy >= B.HIDDEN) bcx.fillRect((p.x + cx) * BS + .5, (p.y + cy - B.HIDDEN) * BS + .5, BS - 1, BS - 1);
      bcx.globalAlpha = 1;
    }
    if (vsBot.garbage > 0) { const gh = Math.min(vsBot.garbage, 20) * BS; bcx.fillStyle = '#ff4a5f'; bcx.fillRect(0, 120 - gh, 2, gh); }
  }
  const ease = k => 1 - Math.pow(1 - k, 3);
  function drawBoard(dt) {
    const W = 260, H = 520;
    ctx.drawImage(bgCache, 0, 0, W, H);
    if (!g) return;
    const clearing = g.clearing, rowsClearing = clearing ? clearing.rows : [], ck = clearing ? Math.min(1, clearing.t / B.CLEAR_TIME) : 0;
    if (fall) { fall.t += dt; if (fall.t >= FALL_T) fall = null; }
    const fk = fall ? ease(fall.t / FALL_T) : 1;
    for (let y = B.HIDDEN; y < B.TOTAL; y++) {
      const off = fall ? fall.off[y] * CELL * (1 - fk) : 0, clr = clearing && rowsClearing.includes(y);
      for (let x = 0; x < B.COLS; x++) {
        const id = g.board[y][x];
        if (!id) continue;
        if (clr) { const sz = CELL * (1 - .45 * ck), d = (CELL - sz) / 2; cell(ctx, x * CELL + d, (y - B.HIDDEN) * CELL + d, sz, id, 1 - ck * .8); }   // ô sắp xóa co lại, mờ dần khi ngọc vỡ
        else cell(ctx, x * CELL, (y - B.HIDDEN) * CELL - off, CELL, id);
      }
    }
    if (g.piece && !g.over) {
      const p = g.piece, gy = B.ghostY(g), id = idOf(p.kind);
      for (const [cx, cy] of B.SHAPES[p.kind][p.rot]) {
        if (gy !== p.y && gy + cy >= B.HIDDEN) ghostCell(ctx, (p.x + cx) * CELL, (gy + cy - B.HIDDEN) * CELL, CELL, id);
      }
      const warm = Math.min(1, g.lockT / B.lockDelay(g.level));
      for (const [cx, cy] of B.SHAPES[p.kind][p.rot]) {
        if (p.y + cy >= B.HIDDEN) cell(ctx, (p.x + cx) * CELL, (p.y + cy - B.HIDDEN) * CELL, CELL, id, 1 - warm * .3);
      }
    }
    // thanh rác đang chờ: dải đỏ nhấp nháy bên trái bàn, cao bằng số hàng sắp trồi lên
    if (g.vs && g.garbage > 0) {
      const gh = Math.min(g.garbage, B.ROWS) * CELL;
      ctx.globalAlpha = .75 + .25 * Math.sin(performance.now() / 120); ctx.fillStyle = '#ff4a5f'; ctx.fillRect(0, H - gh, 5, gh);
      ctx.globalAlpha = .18; ctx.fillRect(5, H - gh, W - 5, 2); ctx.globalAlpha = 1;
    }
    // cảnh báo nguy hiểm nhẹ ở mép trên khi có khối cao trong 4 hàng đầu
    let danger = false;
    for (let y = B.HIDDEN; y < B.HIDDEN + 4 && !danger; y++)
      for (let x = 0; x < B.COLS; x++) if (g.board[y][x]) { danger = true; break; }
    isDanger = danger && !g.over;
    if (danger && !calm()) {
      ctx.globalAlpha = .18 + .14 * Math.sin(performance.now() / 220);
      ctx.fillStyle = dangerGrad; ctx.fillRect(0, 0, W, 96); ctx.globalAlpha = 1;
    }
    // vệt sáng rơi thẳng khi hard-drop
    for (let i = dropTrails.length - 1; i >= 0; i--) {
      const tr = dropTrails[i];
      tr.t -= dt;
      if (tr.t <= 0) { dropTrails.splice(i, 1); continue; }
      ctx.globalAlpha = tr.t / .22 * .32; ctx.fillStyle = tr.grad;
      ctx.fillRect(tr.x0 + 2, Math.max(0, tr.y0), tr.w - 4, Math.max(0, tr.y1 - Math.max(0, tr.y0)));
      ctx.globalAlpha = 1;
    }
    // gợn sóng dưới chân khối vừa chạm
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.t -= dt;
      if (r.t <= 0) { ripples.splice(i, 1); continue; }
      const k = 1 - r.t / r.max;
      ctx.globalAlpha = (1 - k) * .6; ctx.strokeStyle = r.col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, CELL * (.4 + k * 1.3 * r.s), CELL * (.08 + k * .3 * r.s), 0, 0, 6.283); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // khối vừa khóa lóe trắng
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.t -= dt;
      if (f.t <= 0) { flashes.splice(i, 1); continue; }
      ctx.fillStyle = 'rgba(255,255,255,' + (f.t / .18 * .75) + ')';
      for (const [x, y] of f.cells) if (y >= B.HIDDEN) ctx.fillRect(x * CELL + 1, (y - B.HIDDEN) * CELL + 1, CELL - 2, CELL - 2);
    }
    if (rowsClearing.length) {
      for (const y of rowsClearing) {
        ctx.globalAlpha = Math.min(1, ck * 1.15) * .7; ctx.fillStyle = '#fff6d8';
        ctx.fillRect(0, (y - B.HIDDEN) * CELL, W, CELL);
        const w = W * Math.min(1, .3 + ck * 1.4);
        ctx.globalAlpha = .98 - ck * .5; ctx.fillStyle = sweepGrad;
        ctx.fillRect((W - w) / 2, (y - B.HIDDEN) * CELL, w, CELL);
      }
      ctx.globalAlpha = 1;
    }
    for (const q of particles) {
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = q.color;
      ctx.fillRect(q.x, q.y, q.size, q.size);
    }
    // mảnh ngọc vỡ: xoay và rơi
    for (const q of shards) {
      ctx.globalAlpha = Math.min(1, q.life / q.max * 1.6);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r);
      ctx.fillStyle = q.color; ctx.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * .7);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * .22);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (flashAll > 0) { ctx.globalAlpha = flashAll * .42; ctx.fillStyle = '#fff8e0'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; flashAll = Math.max(0, flashAll - dt * 5.5); }
  }

  function preview(id, kind, size) {
    const c = $(id), k = c.getContext('2d');
    k.clearRect(0, 0, c.width, c.height);
    if (!kind) return;
    const cells = B.SHAPES[kind][0], xs = cells.map(a => a[0]), ys = cells.map(a => a[1]);
    const w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1;
    const ox = (c.width - w * size) / 2 - Math.min(...xs) * size, oy = (c.height - h * size) / 2 - Math.min(...ys) * size;
    for (const [x, y] of cells) cell(k, ox + x * size, oy + y * size, size, idOf(kind));
  }

  const fmtT = sec => Math.floor(sec / 60) + ':' + (sec % 60).toFixed(2).padStart(5, '0');
  const fmtT1 = sec => Math.floor(sec / 60) + ':' + (sec % 60).toFixed(1).padStart(4, '0');
  const clock = sec => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  function updateHud() {
    const score = g ? g.score : 0, m = g ? g.mode : curMode, goldMode = !!B.MODES[m].gold, rec = save.records;
    $('lines').textContent = g ? (m === 'sprint' ? g.lines + '/' + B.SPRINT_LINES : g.lines) : 0;
    $('level').textContent = g ? g.level : 1;
    if (!shown) $('score').textContent = fmt(0);         // ván mới đặt shown = 0 nên vòng vẽ không ghi lại: số ván trước nằm nguyên
    let lbl = 'KỶ LỤC', val;
    if (g && m === 'sprint') { lbl = 'THỜI GIAN'; val = fmtT1(g.stats.time); }
    else if (g && m === 'ultra') { lbl = 'CÒN LẠI'; val = clock(Math.max(0, Math.ceil(g.timeLimit - g.stats.time))); }
    else if (g && m === 'zen') { lbl = 'THỜI GIAN'; val = clock(g.stats.time); }
    else if (m === 'duel') { lbl = 'ĐỐI THỦ'; val = g.doi; }
    else if (m === 'versus') { lbl = 'ĐỐI THỦ'; val = !g && voiBan ? 'Bạn bè' : 'Bot ' + BLOCKS_BOT.LEVELS[g ? g.botLevel : curBot].name; }
    else if (g && m === 'learn') { lbl = 'BÀI'; val = (g.lesson + 1) + '/' + B.LESSONS.length; }
    else if (m === 'sprint') val = rec.sprint ? fmtT(rec.sprint / 100) : '—';
    else if (m === 'ultra') val = fmt(Math.max(rec.ultra, score));
    else if (m === 'zen') val = '—';
    else val = fmt(Math.max(save.best, score));
    const LI = {'KỶ LỤC': 'trophy', 'THỜI GIAN': 'clock', 'CÒN LẠI': 'clock', 'ĐỐI THỦ': 'bolt', 'BÀI': 'goal'}; $('bestLbl').innerHTML = LpIc(LI[lbl] || 'trophy'); $('bestLbl').title = lbl[0] + lbl.slice(1).toLowerCase(); $('best').toggleAttribute('data-noi18n', m === 'duel'); $('best').classList.toggle('ten', m === 'duel'); $('best').textContent = val;
    let bar, note;
    if (m === 'sprint') { const l = g ? g.lines : 0; bar = l / B.SPRINT_LINES; note = Math.max(0, B.SPRINT_LINES - l) + ' hàng nữa'; }
    else if (m === 'ultra') { bar = g ? g.stats.time / g.timeLimit : 0; note = 'Hết giờ là dừng'; }
    else if (m === 'zen') { bar = 0; note = 'Không áp lực'; }
    else if (m === 'versus' || m === 'duel') { bar = g ? Math.min(1, g.garbage / 8) : 0; note = g ? 'Rác chờ: ' + g.garbage : 'Đấu bot'; }
    else { const into = g ? g.lines % 10 : 0; bar = into / 10; note = (10 - into) + ' dòng nữa'; }
    $('lvBar').style.width = Math.min(1, bar) * 100 + '%';
    $('lvNote').textContent = ''; $('lvNote').parentNode.title = note;
    $('goldToday').textContent = save.goldToday + '/' + B.DAILY_GOLD_CAP; $('goldToday').style.fontSize = save.goldToday > 9 ? '15px' : '';      // cột hẹp: từ hai chữ số trở lên thì thu chữ
    const tran = m === 'versus' && !g && voiBan ? 'duel' : m, dau = tran === 'versus' || tran === 'duel';
    const nt = goldMode ? B.nextGoal(g || {mode: m, score: 0, lines: 0, stats: {time: 0}}) : null, het = save.goldToday >= B.DAILY_GOLD_CAP || (m === 'zen' && save.zenToday >= B.ZEN_GOLD_PER_DAY) || (dau && !B.matchLeft(save, tran));
    $('tierBar').style.width = (nt ? Math.max(0, Math.min(1, (nt.now - nt.prev) / (nt.at - nt.prev))) : goldMode ? 1 : 0) * 100 + '%';
    $('nextTier').innerHTML = !goldMode && !dau ? '—' : het ? '✓' : dau ? '+' + B.matchWin(tran, g ? g.botLevel : curBot) + '<i class="goldDot"></i>' : nt ? '<span>' + (nt.unit === 'lines' ? nt.at + ' hàng' : fmt(nt.at)) + '</span><span>+' + nt.add + '<i class="goldDot"></i></span>' : '★';
    $('botBox').hidden = !(g && g.vs);
    $('botName').toggleAttribute('data-noi18n', m === 'duel');
    if (g && g.duel) $('botName').textContent = g.doi; else if (g && g.vs) $('botName').textContent = 'BOT ' + BLOCKS_BOT.LEVELS[g.botLevel].name.toUpperCase();
    preview('holdCv', g && g.hold, 14);
    for (let i = 0; i < 3; i++) preview('next' + i, g && g.queue[i], 12);
    const badge = $('comboBadge');
    const lines = [];
    if (g && g.combo >= 1) lines.push('COMBO ×' + g.combo);
    if (g && g.b2b) lines.push('LIÊN TIẾP');
    if (g && g.mode !== 'marathon') lines.push(MODE_TAG[g.mode].toUpperCase());
    badge.hidden = !lines.length;
    badge.innerHTML = lines.map((l, i) => i ? '<small>' + l + '</small>' : l).join('');
  }

  // ---------- âm thanh, nhạc, rung ----------
  const Snd = (n, a) => { if (window.BlocksSound) BlocksSound.play(n, a); };
  const buzz = ms => { const p = prefs(); if (p.hap && !p.calm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); };

  // Nhạc nền: hai bài lặp (sảnh nhẹ, chơi dồn dập), chuyển mềm bằng hạ/nâng âm lượng, chơi càng cao cấp nhạc càng nhanh.
  const music = {play: new Audio('audio/bgm-choi.m4a'), menu: new Audio('audio/bgm-sanh.m4a')};
  for (const a of Object.values(music)) { a.loop = true; a.preload = 'none'; if (!LumaVol.khoa) a.volume = 0; }
  let want = 'menu', unlocked = false;
  const targetVol = () => { const p = prefs(); return p.music === false ? 0 : Math.min(1, p.mvol === undefined ? .8 : p.mvol) * .5; };
  function musicStep() {
    const tv = targetVol();
    for (const [name, a] of Object.entries(music)) {
      const goal = unlocked && name === want && !document.hidden ? tv * (name === 'play' && isDanger && !calm() ? .6 : 1) : 0;
      if (goal > 0 && a.paused) { const r = a.play(); if (r && r.catch) r.catch(() => {}); }
      const v = LumaVol.get(a), d = goal - v, m = Math.abs(d) < .02 ? goal : v + Math.sign(d) * .03;
      if (m !== v) LumaVol.set(a, m);
      if (goal === 0 && m <= 0 && !a.paused) a.pause();
    }
    if (g && want === 'play') {                              // nhạc thích ứng: cấp cao thì nhanh dần, bàn sắp đầy thì nhạc lùi xuống để nghe tim đập và nhanh thêm một chút
      const goalRate = 1 + Math.min(.12, (g.level - 1) * .012) + (isDanger && !calm() ? .05 : 0);
      music.play.playbackRate += (goalRate - music.play.playbackRate) * .08;
    }
  }
  setInterval(musicStep, 60);
  function setMusic(name) { want = name; }
  function unlock() {
    if (window.BlocksSound) BlocksSound.unlock();
    if (unlocked) return;
    unlocked = true;
    musicStep();
  }
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, unlock, {passive: true}));
  function paintMusicBtn() {
    const on = prefs().music !== false;
    const b = $('musicBtn'); if (b) b.setAttribute('aria-pressed', on);
  }
  addEventListener('storage', e => { if (e.key === K_PREFS) paintMusicBtn(); });
  paintMusicBtn();

  // ---------- hiệu ứng ----------
  function shake() {
    if (calm()) return;
    const w = $('boardWrap'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake');
  }
  function pop(text, sub, y) {
    const d = document.createElement('div');
    d.className = 'pop'; d.style.top = (y === undefined ? 200 : y) + 'px';
    d.innerHTML = text + (sub ? '<small>' + sub + '</small>' : '');
    $('fx').append(d);
    setTimeout(() => d.remove(), 1250);
  }
  let toastT = 0;
  function toast(msg, ms) {
    const el = $('toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms || 2200);
  }
  function burst(rows, big) {
    if (calm()) return;
    for (const r of rows) {
      for (let x = 0; x < B.COLS; x++) {
        const id = 1 + Math.floor(Math.random() * 7);
        for (let i = 0; i < (big ? 3 : 2); i++) {
          particles.push({x: x * CELL + CELL / 2, y: (r - B.HIDDEN) * CELL + CELL / 2, vx: (Math.random() - .5) * 240, vy: -70 - Math.random() * 200,
            life: .7 + Math.random() * .5, max: 1.2, size: 3 + Math.random() * 4, color: COLORS[id]});
        }
      }
    }
  }

  // ngọc vỡ thành mảnh có màu viên ngọc, văng ra rồi rơi (gọi lúc bắt đầu xóa hàng, ô còn nguyên trên bàn)
  function shatter(rows, big) {
    if (calm()) return;
    for (const r of rows) for (let x = 0; x < B.COLS; x++) {
      const id = g.board[r][x]; if (!id) continue;
      for (let i = 0; i < (big ? 4 : 3); i++) {
        if (shards.length > 320) return;
        shards.push({x: x * CELL + CELL / 2 + (Math.random() - .5) * 10, y: (r - B.HIDDEN) * CELL + CELL / 2 + (Math.random() - .5) * 10,
          vx: (x - 4.5) * 26 + (Math.random() - .5) * 120, vy: -130 - Math.random() * 230 - (big ? 70 : 0),
          r: Math.random() * 6.28, vr: (Math.random() - .5) * 14, life: .75 + Math.random() * .5, max: 1.25, s: 5 + Math.random() * 6, color: COLORS[id]});
      }
    }
  }
  // hàng nào sụp xuống bao nhiêu ô sau khi xóa (để hàng trên trượt mượt thay vì nhảy)
  function fallOffsets(rows) {
    const n = rows.length, off = new Array(B.TOTAL).fill(0), kept = [];
    for (let y = 0; y < B.TOTAL; y++) if (!rows.includes(y)) kept.push(y);
    kept.forEach((old, j) => { off[n + j] = n + j - old; });
    return off;
  }
  function pulse(cls) {
    if (calm()) return;
    const w = $('boardWrap'); w.classList.remove(cls); void w.offsetWidth; w.classList.add(cls);
  }

  // ---------- nền động: khối mờ trôi lên ----------
  const bg = $('bgCv'), bctx = bg.getContext('2d'), drifters = [];
  function sizeBg() { bg.width = 225; bg.height = Math.round(225 * (parseFloat(getComputedStyle($('stage')).height) / 450)) || 450; }
  sizeBg(); addEventListener('resize', sizeBg);
  for (let i = 0; i < 16; i++) drifters.push({x: Math.random(), y: Math.random(), s: 10 + Math.random() * 16, v: 4 + Math.random() * 8, r: Math.random() * 6, c: 1 + (i % 7), vr: (Math.random() - .5) * .3});
  // 5 chủ đề nền, đổi mềm mỗi 5 cấp (chỉ chế độ có lên cấp): tím thạch anh → biển → vàng → vũ trụ → cực quang
  const THEMES = ['176,122,240', '63,215,232', '251,197,67', '76,157,242', '123,212,58'];
  let themeGrads = [], themeFrom = 0, themeTo = 0, themeK = 1;
  function buildThemes() {
    themeGrads = THEMES.map(rgb => { const gr = bctx.createRadialGradient(bg.width / 2, bg.height * .45, 10, bg.width / 2, bg.height * .45, bg.height * .62); gr.addColorStop(0, 'rgba(' + rgb + ',.55)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); return gr; });
  }
  buildThemes(); addEventListener('resize', buildThemes);
  function drawBg(dt) {
    bctx.clearRect(0, 0, bg.width, bg.height);
    if (calm()) return;
    const want = g && g.mode !== 'learn' ? Math.min(THEMES.length - 1, Math.floor((g.level - 1) / 5)) : 0;
    if (want !== themeTo) { themeFrom = themeK >= 1 ? themeTo : themeFrom; themeTo = want; themeK = 0; }
    if (themeK < 1) themeK = Math.min(1, themeK + dt / 1.4);
    bctx.globalAlpha = .3 * (themeK < 1 ? 1 - themeK : 0); if (themeK < 1) { bctx.fillStyle = themeGrads[themeFrom]; bctx.fillRect(0, 0, bg.width, bg.height); }
    bctx.globalAlpha = .3 * (themeK < 1 ? themeK : 1); bctx.fillStyle = themeGrads[themeTo]; bctx.fillRect(0, 0, bg.width, bg.height);
    bctx.globalAlpha = 1;
    for (const d of drifters) {
      d.y -= d.v * dt / bg.height; d.r += d.vr * dt;
      if (d.y < -.1) { d.y = 1.1; d.x = Math.random(); }
      bctx.save();
      bctx.translate(d.x * bg.width, d.y * bg.height); bctx.rotate(d.r);
      bctx.globalAlpha = .13;
      bctx.fillStyle = COLORS[d.c];
      bctx.beginPath(); bctx.roundRect(-d.s / 2, -d.s / 2, d.s, d.s, d.s * .22); bctx.fill();
      bctx.restore();
    }
  }

  // ---------- luồng ván chơi ----------
  const LV = window.LumaLive;               // cho bạn bè xem (kit/live.js)
  const NAMES = ['', 'MỘT DÒNG', 'HAI DÒNG', 'BA DÒNG', 'TETRIS!'];
  const SPIN_NAMES = ['', 'ĐƠN', 'ĐÔI', 'BA', 'BỐN'];
  function handle(events) {
    if (LV && LV.on) for (const e of events) LV.ev(e);
    let locked = false;
    const hadDrop = events.some(e => e.type === 'drop');
    for (const e of events) {
      if (e.type === 'drop') {
        Snd('drop', {cells: e.cells});
        if (e.cells > 2) {
          shake();
          if (!calm()) {
            const bw = $('boardWrap');
            bw.classList.remove('dropBounce'); void bw.offsetWidth; bw.classList.add('dropBounce');
            if (g.piece) {
              const p = g.piece, sh = B.SHAPES[p.kind][p.rot];
              const xs = sh.map(([cx]) => p.x + cx), ys = sh.map(([, cy]) => p.y + cy);
              const x0 = Math.min(...xs) * CELL, w = (Math.max(...xs) - Math.min(...xs) + 1) * CELL;
              const y1 = (Math.max(...ys) + 1 - B.HIDDEN) * CELL, y0 = y1 - e.cells * CELL, col = COLORS[idOf(p.kind)];
              const grad = ctx.createLinearGradient(0, y0, 0, y1); grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(1, col);
              dropTrails.push({x0, w, y0, y1, grad, t: .22});
            }
          }
        }
      }
      if (e.type === 'lock') {
        locked = true; buzz(8); flashes.push({t: .18, cells: e.cells});
        Snd('lock', {col: Math.round(e.cells.reduce((t, c) => t + c[0], 0) / e.cells.length), thud: !hadDrop});
        if (!calm()) {                      // gợn sóng dưới chân khối: mỗi cột một vệt
          const bottom = {};
          for (const [cx, cy] of e.cells) if (!(cx in bottom) || cy > bottom[cx]) bottom[cx] = cy;
          for (const cx in bottom) ripples.push({x: (+cx + .5) * CELL, y: (bottom[cx] - B.HIDDEN + 1) * CELL, t: .3, max: .3, s: hadDrop ? 1.5 : .8, col: COLORS[idOf(e.kind)]});
        }
      }
      if (e.type === 'hold') Snd('hold');
      if (e.type === 'clearStart') {
        const big = e.rows.length === 4;
        shatter(e.rows, big); burst(e.rows, big); shake(); buzz(e.rows.length * 12);
        Snd('clear', {lines: e.rows.length});
        if (e.rows.length >= 3) pulse('pulse');
      }
      if (e.type === 'spin') {
        pop(e.spin === 'mini' ? 'T-SPIN MINI' : 'T-SPIN', '+' + fmt(e.points)); Snd('combo', {combo: 3}); buzz(18); glow = .6;
      }
      if (e.type === 'attack' && e.lines > 0 && vsBot) { if (!g.duel) B.addGarbage(vsBot, e.lines); else if (DAU) DAU.danh(e.lines); pop('ATTACK +' + e.lines, g.duel ? 'Gửi sang đối thủ' : 'Gửi sang bot', 110); Snd('combo', {combo: 3 + Math.min(4, e.lines)}); }
      if (e.type === 'attack' && e.canceled > 0) toast('Chặn ' + e.canceled + ' hàng rác!', 1200);
      if (e.type === 'garbage') { shake(); pulse('pulse'); Snd('danger'); buzz(28); pop('RÁC +' + e.lines, 'Hàng rác trồi lên', 110); }
      if (e.type === 'rescue') { pop('DỌN BÀN', 'Nửa dưới đã sạch', 140); Snd('level'); flashAll = .5; }
      if (e.type === 'clear') {
        if (window.LumaXem && (e.perfect || e.spin || e.lines === 4)) LumaLive.hay(3);
        fall = {t: 0, off: fallOffsets(e.rows)};
        glow = Math.min(1, .45 + e.lines * .2);
        flashAll = e.perfect || e.lines === 4 ? 1 : e.lines === 3 ? .5 : 0;
        const sub = [e.b2b ? 'Liên tiếp ×1,5' : '', e.combo > 0 ? 'Combo ' + e.combo : '', e.perfect ? 'SẠCH BÀN +1.500' : ''].filter(Boolean).join(' · ');
        const head = e.spin ? (e.spin === 'mini' ? 'T-SPIN MINI' : 'T-SPIN') + (e.lines ? ' · ' + (window.LpT ? LpT(SPIN_NAMES[e.lines]) : SPIN_NAMES[e.lines]) : '') : NAMES[e.lines];
        pop(head, (sub ? sub + ' · ' : '') + '+' + fmt(e.points));
        if (e.spin) { pulse('pulse'); flashAll = Math.max(flashAll, .6); }
        if (e.combo > 0) Snd('combo', {combo: e.combo});
        if (e.perfect) { Snd('perfect'); pulse('pulse'); }
      }
      if (e.type === 'level') { pop('CẤP ' + e.level, 'Rơi nhanh hơn', 120); Snd('level'); glow = 1; }
      if (e.type === 'over' && g.mode !== 'learn') endGame();
    }
    if (window.LumaXem) return;
    if (g.mode === 'learn') { lessonStep(events); return; }
    if (locked || events.some(e => e.type === 'clear')) payGold();
  }
  function payGold() {
    const r = B.claim(save, g, todayIso());
    persist();
    if (r.granted > 0) {
      addGold(r.granted);
      if (window.LumaGold) LumaGold.gain(r.granted, { from: { x: innerWidth / 2, y: innerHeight * .4 } });
      toast(g.mode === 'sprint' || g.mode === 'zen' ? '+' + r.granted + ' Vàng · ' + g.lines + ' hàng!' : '+' + r.granted + ' Vàng · mốc ' + fmt(g.score) + ' điểm!'); gameGold += r.granted;
      Snd('gold');
      glow = 1; buzz(30);
    } else if (r.wanted > 0 && r.left > 0) toast('Hôm nay Thư giãn đã đủ ' + B.ZEN_GOLD_PER_DAY + ' Vàng, chế độ khác vẫn còn nhé!', 2800);
    else if (r.wanted > 0) toast('Hôm nay đã đủ ' + B.DAILY_GOLD_CAP + ' Vàng, mai chơi tiếp nhé!', 2800);
  }

  // Bàn to theo máy: lấy hết chiều cao còn trống giữa chỉ số và hàng nút, không nhỏ hơn 260×520; có khung mua thì giữ cỡ cũ (khung chiếm chỗ cột bên), máy ngắn co lại cho lọt
  function vuaBan() {
    if (document.body.classList.contains('ovOn')) return;
    const bx = document.querySelector('.bx'), cs = getComputedStyle(bx), gap = parseFloat(cs.rowGap) || 8, khung = $('boardWrap').classList.contains('framed');
    let con = bx.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - gap * 3 - 12;      // 12: khe dưới bàn (.bxPlay margin-bottom), hẹp hơn thì vuốt ở khe thành bấm nút trái
    ['.bxTop', '.bxStats', '.bxPad'].forEach(q => { con -= document.querySelector(q).offsetHeight; });
    document.documentElement.style.setProperty('--bs', (khung ? Math.max(.9, Math.min(1, con / 568)) : Math.max(1, Math.min(1.18, con / 520))).toFixed(4));
  }
  addEventListener('resize', () => setTimeout(vuaBan, 0));
  if (window.visualViewport) visualViewport.addEventListener('resize', () => setTimeout(vuaBan, 0));
  // Tranh các chế độ ở màn chờ (game/mode-art.js); vẽ lại khi ngọc tải xong, đổi bộ ngọc hoặc chọn chế độ khác
  function veTranh(chiLon) {
    const h = $('heroCv'); if (!h || !window.BlocksArt) return;
    const ve = (c, m) => BlocksArt.draw(c, m, cell, {w: c.offsetWidth, h: c.offsetHeight, dpr: dpr, day: +todayIso().slice(8)});
    ve(h, curMode); if (!chiLon) document.querySelectorAll('.mChip canvas').forEach(c => ve(c, c.parentNode.dataset.m));
  }
  function overlay(html) {
    const o = $('overlay');
    o.hidden = !html; document.body.classList.toggle('ovOn', !!html); document.body.classList.toggle('menuOn', !!html && mode === 'ready'); vuaBan();
    o.innerHTML = html ? '<div style="width:100%">' + html + '</div>' : '';
    o.querySelectorAll('.sets input[type=checkbox]').forEach(i => {
      i.onchange = () => { setPref(i.dataset.k, i.checked); paintMusicBtn(); applyScheme(); unlock(); };
    });
    o.querySelectorAll('.sets input[type=range]').forEach(i => {        // thanh chỉnh điều khiển / âm lượng
      const show = () => { const v = o.querySelector('[data-v="' + i.dataset.k + '"]'); if (v) v.textContent = RANGES[i.dataset.k].fmt(+i.value); };
      i.oninput = () => { setPref(i.dataset.k, +i.value); show(); };
      i.onchange = () => { if (i.dataset.k === 'svol') Snd('rotate'); };
      show();
    });
    const rs = o.querySelector('#resetCtl');
    if (rs) rs.onclick = () => ['das', 'arr', 'swipe'].forEach(k => { setPref(k, DEFAULTS[k]); const i = o.querySelector('input[data-k="' + k + '"]'); if (i) { i.value = DEFAULTS[k]; i.oninput(); } });
  }
  const applyScheme = () => { skinNow = save.skin || ''; const p = prefs(); document.body.classList.toggle('swipeOnly', !!p.swipeOnly); symOn = !!p.symbols; hudKey = ''; vuaBan(); };
  const DEFAULTS = {das: 170, arr: 55, swipe: 1};
  const RANGES = {
    das: {min: 80, max: 300, step: 10, fmt: v => v + ' ms'},        // chờ bao lâu thì bắt đầu lặp khi giữ nút
    arr: {min: 15, max: 120, step: 5, fmt: v => v + ' ms'},          // bao lâu lặp một ô
    swipe: {min: .6, max: 1.6, step: .1, fmt: v => v < .95 ? 'Chậm' : v > 1.05 ? 'Nhạy ×' + String(v).replace('.', ',') : 'Vừa'},
    svol: {min: 0, max: 1, step: .05, fmt: v => Math.round(v * 100) + '%'}
  };
  const settingsHtml = (full) => {
    const p = prefs(), row = (k, label) => '<label>' + label + '<input type="checkbox" data-k="' + k + '"' + (p[k] !== false ? ' checked' : '') + '></label>';
    const rng = (k, label) => '<label class="rng"><span>' + label + '<em data-v="' + k + '"></em></span><input type="range" data-k="' + k + '" min="' + RANGES[k].min + '" max="' + RANGES[k].max + '" step="' + RANGES[k].step + '" value="' + p[k] + '"></label>';
    if (!full) return '<div class="sets">' + row('music', 'Nhạc nền') + row('sfx', 'Âm thanh') + row('hap', 'Rung') + '</div>';
    const sw = '<label>Chơi bằng vuốt (ẩn nút)<input type="checkbox" data-k="swipeOnly"' + (p.swipeOnly ? ' checked' : '') + '></label>' +
      '<label>Ký hiệu trên khối (dễ phân biệt màu)<input type="checkbox" data-k="symbols"' + (p.symbols ? ' checked' : '') + '></label>';
    return '<div class="sets">' + row('music', 'Nhạc nền') + row('sfx', 'Âm thanh') + rng('svol', 'Âm lượng hiệu ứng') + row('hap', 'Rung') +
      '<div class="setSec">Điều khiển</div>' + sw + rng('das', 'Giữ nút: chờ rồi lặp') + rng('arr', 'Giữ nút: tốc độ lặp') + rng('swipe', 'Độ nhạy vuốt') +
      '<button class="btnGhost slim" id="resetCtl">Về mặc định</button></div>';
  };
  function showSettings(back) {
    overlay('<h2>Cài đặt</h2>' + settingsHtml(true) + '<button class="btnGold" id="backBtn">XONG</button>');
    $('backBtn').onclick = back;
  }
  const applyFrame = () => { $('boardWrap').classList.toggle('framed', !!save.frame); vuaBan(); };
  function showDeco(back) {
    const rows = B.FRAMES.map(f => {
      const owned = save.frames.includes(f.id), on = save.frame === f.id;
      return '<div class="dItem"><img src="img/frame.webp" alt=""><div><b>' + f.name + '</b><small>Viền vàng nạm thạch anh tím quanh bàn. Mua một lần, bật tắt tùy ý.</small>' +
        '<button data-fr="' + f.id + '" class="' + (owned && !on ? '' : on ? '' : 'gold') + '"' + (!owned && readWallet().gold < f.cost ? ' disabled' : '') + '>' +
        (on ? 'Gỡ khung' : owned ? 'Dùng khung' : 'Mua ' + f.cost + ' Vàng') + '</button></div></div>';
    }).join('');
    const skRows = B.SKINS.map(f => {
      const owned = save.skins.includes(f.id), on = save.skin === f.id;
      return '<div class="dItem"><canvas class="skPrev" data-sk="' + f.id + '" width="128" height="32"></canvas><div><b>' + f.name + '</b><small>Đổi diện mạo mọi khối trên bàn. Mua một lần, bật tắt tùy ý.</small>' +
        '<button data-sk="' + f.id + '" class="' + (on ? '' : 'gold') + '"' + (!owned && readWallet().gold < f.cost ? ' disabled' : '') + '>' +
        (on ? 'Gỡ bộ ngọc' : owned ? 'Dùng bộ ngọc' : 'Mua ' + f.cost + ' Vàng') + '</button></div></div>';
    }).join('');
    overlay('<h2>Trang trí bàn</h2><div class="deco">' + rows + skRows + '</div><button class="btnGhost" id="backBtn">Quay lại</button>');
    $('overlay').querySelectorAll('[data-fr]').forEach(b => b.onclick = async () => {
      const id = b.dataset.fr;
      if (!save.frames.includes(id)) {
        const fr = B.FRAMES.find(x => x.id === id);
        if (readWallet().gold < fr.cost) return toast('Chưa đủ Vàng.');
        if (!await LumaConfirm.ask({kicker:'MUA KHUNG BÀN', art:'<img src="img/frame.webp" alt="">', title:fr.name, lines:['Mua một lần, bật tắt tùy ý.'], cost:fr.cost, gold:readWallet().gold})) return;
        const r = B.buyFrame(save, id, readWallet().gold);
        if (!r.ok) return toast('Chưa đủ Vàng.');
        addGold(-r.cost); Snd('buy');
      } else B.setFrame(save, save.frame === id ? '' : id);
      persist(); applyFrame(); showDeco(back);
    });
    $('overlay').querySelectorAll('canvas.skPrev').forEach(cv => {
      const c = cv.getContext('2d'); [1, 2, 3, 5].forEach((id, i) => skinCell(c, i * 32, 0, 31, id, cv.dataset.sk));
    });
    $('overlay').querySelectorAll('button[data-sk]').forEach(b => b.onclick = async () => {
      const id = b.dataset.sk, sk = B.SKINS.find(x => x.id === id);
      if (!save.skins.includes(id)) {
        if (readWallet().gold < sk.cost) return toast('Chưa đủ Vàng.');
        if (!await LumaConfirm.ask({kicker: 'MUA BỘ NGỌC', art: '', title: sk.name, lines: ['Mua một lần, bật tắt tùy ý.'], cost: sk.cost, gold: readWallet().gold})) return;
        const r = B.buySkin(save, id, readWallet().gold);
        if (!r.ok) return toast('Chưa đủ Vàng.');
        addGold(-r.cost); Snd('buy');
      } else B.setSkin(save, save.skin === id ? '' : id);
      persist(); applyScheme(); showDeco(back);
    });
    $('backBtn').onclick = back;
  }
  // hàng mốc thưởng ở màn chờ: [[Vàng cả ván khi tới mốc, tên mốc], …]
  const mocs = a => '<div class="mocs" role="group" aria-label="Mốc nhận Vàng">' + a.map(([v, t]) => '<div><b>+' + v + '<i></i></b><span>' + t + '</span></div>').join('') + '</div>';
  function modeInfo(m) {
    const rec = save.records, day = todayIso(), d = rec.daily;
    const sub = t => '<p class="rdySub">' + t + '</p>', meta = t => '<p class="rdyMeta">' + t + '</p>';
    if (m === 'marathon') {
      const cap = B.DAILY_GOLD_CAP, got = Math.min(cap, save.goldToday);
      return sub('Chơi tới khi đầy bàn, đạt mốc điểm là nhận Vàng') +
        '<div class="rdyDay"><div class="rdyDayRow"><span>Vàng hôm nay</span><b>' + got + '<small> / ' + cap + '</small></b></div><div class="rdyBar"><i style="width:' + Math.round(got / cap * 100) + '%"></i></div>' +
        mocs(B.REWARD_TIERS.map(t => [t.gold, fmt(t.score)])) + '</div>';
    }
    if (m === 'sprint') return sub('Xóa <b>40 hàng</b>, càng nhanh càng nhiều Vàng') + mocs([[B.SPRINT_HALF_GOLD, B.SPRINT_HALF + ' hàng'], [B.SPRINT_DONE, B.SPRINT_LINES + ' hàng']].concat(B.SPRINT_FAST.map(t => [t.gold, 'dưới ' + clock(t.under)]))) + meta('Kỷ lục <b>' + (rec.sprint ? fmtT(rec.sprint / 100) : 'chưa có') + '</b>');
    if (m === 'ultra') return sub('Ghi nhiều điểm nhất trong <b>2 phút</b>') + mocs(B.ULTRA_TIERS.map(t => [t.gold, fmt(t.score)])) + meta('Kỷ lục <b>' + (rec.ultra ? fmt(rec.ultra) + ' điểm' : 'chưa có') + '</b>');
    if (m === 'zen') return sub('Không thua, chơi bao lâu cũng được') + mocs([[1, 'mỗi ' + B.ZEN_LINES + ' hàng']]) + meta('Vàng Thư giãn hôm nay <b>' + save.zenToday + ' / ' + B.ZEN_GOLD_PER_DAY + '</b>');
    if (m === 'versus') {
      const lv = BLOCKS_BOT.LEVELS, v = save.vs;
      return sub(voiBan ? 'Xóa hàng để <b>gửi rác</b> sang bạn, ai đầy bàn trước là thua' : 'Xóa hàng để <b>gửi rác</b> sang bot, ai đầy bàn trước là thua') +
        '<div class="botLvs" role="group" aria-label="Mức bot">' + lv.map((l, i) => '<button class="botLv' + (i === curBot && !voiBan ? ' on' : '') + '" data-l="' + i + '">' + l.name + '</button>').join('') + (DAU ? '<button class="botLv' + (voiBan ? ' on' : '') + '" data-l="ban">Bạn bè</button>' : '') + '</div>' +
        mocs([[B.matchWin(voiBan ? 'duel' : 'versus', curBot), 'thắng'], [B.LOSE_GOLD, 'thua']]) +
        meta('Còn <b>' + B.matchLeft(save, voiBan ? 'duel' : 'versus') + '</b> trận có Vàng hôm nay · đã thắng <b>' + (voiBan ? save.duel.w : v.w[curBot]) + '</b>');
    }
    const used = d.day === day && (d.done || d.started);
    return sub('Cả thế giới chơi <b>cùng một dãy khối</b> · mỗi ngày một ván, Vàng <b>gấp đôi</b>') + mocs(B.DAILY_TIERS.map(t => [t.gold, fmt(t.score)])) +
      meta(d.day === day && d.done ? 'Hôm nay bạn ghi <b>' + fmt(d.score) + ' điểm</b> · ' + d.lines + ' hàng' : used ? 'Lượt hôm nay đã dùng' : 'Còn <b>1 lượt</b> hôm nay');
  }
  function bindBotLv() {
    document.querySelectorAll('#overlay .botLv').forEach(b => b.onclick = () => {
      voiBan = b.dataset.l === 'ban'; if (!voiBan) { curBot = +b.dataset.l; lsSet(K_BOT, curBot); } Snd('hold');
      $('modeInfo').innerHTML = modeInfo(curMode); bindBotLv(); nutDi(); updateHud();
    });
  }
  const nutDi = () => { $('goBtn').textContent = curMode === 'versus' && voiBan ? 'MỞ PHÒNG ĐẤU' : 'BẮT ĐẦU'; };
  function showReady() {
    mode = 'ready'; setMusic('menu'); updateHud();
    const d = save.records.daily, hetLuot = d.day === todayIso() && (d.done || d.started);
    const chips = Object.keys(B.MODES).filter(k => k !== 'learn' && k !== 'duel').map(k => '<button class="mChip' + (k === curMode ? ' on' : '') + '" data-m="' + k + '" aria-pressed="' + (k === curMode) + '"><canvas aria-hidden="true"></canvas><span class="mTen"><span>' + MODE_TAG[k] + '</span>' +
      (k === 'daily' && hetLuot ? '<span class="mXong" aria-hidden="true">✓</span>' : B.MODES[k].gold || k === 'versus' ? '<i title="Có Vàng"></i>' : '') + '</span></button>').join('');
    const ten = k => k === 'marathon' ? MODE_TAG[k] : B.MODES[k].name;
    overlay('<div class="bxCho"><canvas id="heroCv" aria-hidden="true"></canvas><p class="choTen" id="choTen">' + ten(curMode) + '</p><div id="modeInfo">' + modeInfo(curMode) + '</div></div>' +
      '<div class="modes" role="group" aria-label="Chế độ chơi">' + chips + '</div>' +
      '<button class="btnGold" id="goBtn">BẮT ĐẦU</button>' +
      '<div class="rdyMore"><button type="button" id="learnBtn" aria-label="Hướng dẫn" title="Hướng dẫn">' + LpIc('bulb') + save.learned + '/' + B.LESSONS.length + (save.learned >= B.LESSONS.length ? ' ✓' : '') + '</button><button type="button" id="decoBtn">Trang trí</button><button type="button" id="setBtn">Cài đặt</button></div>' +
      '<p class="hint"><span class="onTouch">Vuốt: trái/phải dời · xuống thả · lên xoay</span><span class="onKeys">←→ dời · ↑ xoay · ↓ nhanh · Space thả · C giữ</span></p>');
    $('goBtn').onclick = start;
    $('learnBtn').onclick = () => startLesson(save.learned >= B.LESSONS.length ? 0 : save.learned);
    $('decoBtn').onclick = () => showDeco(showReady);
    $('setBtn').onclick = () => showSettings(showReady);
    $('overlay').querySelectorAll('.mChip').forEach(b => b.onclick = () => {
      curMode = b.dataset.m; lsSet(K_MODE, curMode); Snd('hold');
      $('overlay').querySelectorAll('.mChip').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      $('choTen').textContent = ten(curMode); $('modeInfo').innerHTML = modeInfo(curMode); bindBotLv(); nutDi(); updateHud(); veTranh(true);
      const cho = document.querySelector('.bxCho'); cho.classList.remove('doi'); void cho.offsetWidth; cho.classList.add('doi');
    });
    bindBotLv(); nutDi(); veTranh();
    if (document.fonts && document.fonts.load) document.fonts.load('800 38px "Baloo 2"').then(() => veTranh());      // số ngày trên tờ lịch dùng phông này
  }
  // ---------- hướng dẫn tương tác (4 bài) ----------
  function lessonBar() {
    let el = $('lessonBar');
    if (!g || g.mode !== 'learn') { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'lessonBar'; $('boardWrap').appendChild(el); }
    const L = B.LESSONS[g.lesson], extra = g.lesson === 2 ? ' (' + Math.min(3, g.lessonDrops) + '/3)' : '';
    el.innerHTML = '<small>BÀI ' + (g.lesson + 1) + '/' + B.LESSONS.length + ' · ' + L.title + '</small><span>' + L.text + '</span><b>Mục tiêu: ' + L.goal + extra + '</b>';
  }
  function resetFx() { particles.length = 0; flashes.length = 0; shards.length = 0; ripples.length = 0; dropTrails.length = 0; fall = null; flashAll = 0; }
  function startLesson(n) {
    g = B.newGame(null, {mode: 'learn'}); B.lessonStart(g, n);
    soft = false; resetFx(); gameGold = 0; shown = 0; clearTimeout(countTimer);
    mode = 'play'; overlay(''); setMusic('play'); lessonBar(); updateHud(); Snd('start');
  }
  function lessonStep(events) {
    const r = B.LESSONS[g.lesson].check(g, events);
    if (r === 'fail') { toast('Chưa đúng, thử lại nhé!', 1800); Snd('danger'); resetFx(); B.lessonStart(g, g.lesson); }
    else if (r === 'done') lessonDone();
    if (events.length) lessonBar();
  }
  function lessonDone() {
    const n = g.lesson, last = n === B.LESSONS.length - 1;
    save.learned = Math.max(save.learned, n + 1); persist();
    mode = 'ready'; Snd('level'); pulse('pulse');
    overlay('<h2>' + (last ? 'Hoàn thành!' : 'Xong bài ' + (n + 1) + '!') + '</h2><p>' +
      (last ? 'Bạn đã biết dời, xoay, giữ, thả nhanh và cả T-spin. Vào chơi thôi!' : 'Bài tiếp: <b>' + B.LESSONS[n + 1].title + '</b>') + '</p>' +
      '<button class="btnGold" id="goBtn">' + (last ? 'VỀ MENU' : 'BÀI TIẾP') + '</button>' + (last ? '' : '<button class="btnGhost" id="modeBtn">Về menu</button>'));
    $('goBtn').onclick = last ? leaveLesson : () => startLesson(n + 1);
    if ($('modeBtn')) $('modeBtn').onclick = leaveLesson;
  }
  function leaveLesson() { g = null; lessonBar(); showReady(); }

  function showPause() {
    mode = 'paused'; setMusic('menu');
    overlay('<h2>Tạm dừng</h2>' + settingsHtml() + '<button class="btnGold" id="goBtn">TIẾP TỤC</button>' +
      '<button class="btnGhost" id="setBtn">Điều khiển &amp; âm lượng</button>' + (g && g.mode === 'learn' ? '' : '<button class="btnGhost" id="decoBtn">Trang trí bàn</button>') +
      (g && g.mode === 'learn' ? '<button class="btnGhost" id="reBtn">Thoát hướng dẫn</button>' : g && (g.mode === 'zen' || g.mode === 'daily') ? '<button class="btnGhost" id="reBtn">Kết thúc ván</button>' : '<button class="btnGhost" id="reBtn">Chơi lại từ đầu</button>') +
      (g && g.mode === 'learn' ? '' : '<button class="btnGhost" id="chModeBtn">Đổi chế độ</button>') +
      '<a class="btnGhost" href="../index.html">Về Plaza</a>');
    $('goBtn').onclick = resume;
    if ($('chModeBtn')) $('chModeBtn').onclick = async () => {
      if (!await LumaConfirm.lose({title: 'Đổi chế độ?', okText: 'ĐỔI CHẾ ĐỘ'})) return;
      g = null; vsBot = null; botAI = null; lessonBar(); showReady();
    };
    $('reBtn').onclick = async () => {
      if (g && g.mode === 'learn') return leaveLesson();
      if (g && g.mode === 'zen') { g.over = true; return endGame(); }
      if (g && g.mode === 'daily') { if (await LumaConfirm.lose({title: 'Kết thúc ván?', lines: ['Điểm hiện tại được tính. Thử thách ngày chỉ chơi một lần mỗi ngày.'], okText: 'KẾT THÚC'})) { g.over = true; endGame(); } return; }
      if (await LumaConfirm.lose({title: 'Chơi lại từ đầu?', okText: 'CHƠI LẠI'})) start();
    };
    if ($('decoBtn')) $('decoBtn').onclick = () => showDeco(showPause);
    $('setBtn').onclick = () => showSettings(showPause);
  }
  // đấu bot, đấu bạn: trả Vàng một lần khi xong ván, trả về lời giải thích nếu không có Vàng
  function payMatch() {
    const r = B.claimMatch(save, g, todayIso()); gameGold = r.granted;
    if (r.granted > 0) { addGold(r.granted); if (window.LumaGold) LumaGold.gain(r.granted, {from: {x: innerWidth / 2, y: innerHeight * .4}}); }
    return r.full ? ' · hết trận thưởng hôm nay' : r.few ? ' · cần tự xóa ' + B.MATCH_MIN_LINES + ' hàng' : '';
  }
  const goldTxt = note => '<div class="endGold">' + LpIc('coin') + '<span>+<b>' + gameGold + '</b> ván này · hôm nay <b>' + save.goldToday + '</b> / ' + B.DAILY_GOLD_CAP + note + '</span></div>';
  let kqXem = null;                          // kết quả ván gửi cho người xem: mã ở docs/KE-HOACH-XEM-BAN-2.md
  function endGame() {
    if (window.LumaXem) return;
    if (g.duel) { releaseAll(); DAU.thua(); return; }                        // mình đầy bàn: chờ máy chủ chốt kết quả
    if (B.MODES[g.mode].gold) payGold();                                     // mốc đạt đúng lúc hết ván phải trả trước khi vẽ bảng kết quả
    mode = 'over'; setMusic('menu'); clearTimeout(countTimer);
    const st = g.stats, m = g.mode, res = B.endGame(save, g), record = res.record;
    kqXem = {rec: record && (g.score > 0 || m === 'sprint') ? 1 : 0, ...(m === 'versus' ? {k: g.won ? 'thang' : 'thua', w: +g.won, n: g.score, u: 'd'} : m === 'sprint' && g.won ? {k: 'dich', w: 1, n: Math.round(st.time * 100) / 100, u: 's'} : {w: m === 'ultra' && g.won ? 1 : 0, n: g.score, u: 'd'})};
    const vsNote = m === 'versus' ? payMatch() : '';
    persist();
    Snd(g.won ? 'level' : 'over'); vsBot = null; botAI = null;
    const cell = (k, v) => '<div><small>' + k + '</small><b>' + v + '</b></div>';
    const title = m === 'versus' ? (g.won ? 'Thắng bot!' : 'Thua bot') : m === 'sprint' ? (g.won ? 'Xong 40 hàng!' : 'Hết ván') : m === 'ultra' ? (g.won ? 'Hết giờ!' : 'Hết ván') : m === 'daily' ? 'Thử thách ngày' : m === 'zen' ? 'Kết thúc thư giãn' : 'Hết ván';
    const bigStatic = m === 'sprint' && g.won ? fmtT(st.time) : m === 'zen' ? clock(st.time) : m === 'versus' ? 'vs ' + BLOCKS_BOT.LEVELS[g.botLevel].name : null;
    const again = m === 'daily' ? '<button class="btnGold" id="goBtn">ĐỔI CHẾ ĐỘ</button>' : '<button class="btnGold" id="goBtn">' + (m === 'versus' ? 'ĐẤU LẠI' : 'CHƠI LẠI') + '</button><button class="btnGhost" id="modeBtn">Đổi chế độ</button>';
    const isRec = record && (g.score > 0 || m === 'sprint');
    const it = (ic, v, t) => '<div title="' + t + '" aria-label="' + t + ': ' + v + '">' + LpIc(ic) + '<b>' + v + '</b></div>';
    const sprintZen = m === 'sprint' || m === 'zen';
    overlay('<p class="endTag' + (isRec ? ' rec' : '') + '">' + (isRec ? 'Kỷ lục mới' : title) + '</p>' +
      '<div class="endBig" id="endScore">' + (bigStatic || '0') + '</div>' + '<p class="endSub">' + (bigStatic && m === 'sprint' ? fmt(g.score) + ' điểm' : isRec ? title : '&nbsp;') + '</p>' +
      '<div class="endIcons g3">' + it('clock', clock(st.time), 'Thời gian') + it('rows', g.lines, 'Dòng') + (m === 'versus' ? it('send', st.sent, 'Đã gửi') : sprintZen ? it('cube', st.pieces, 'Khối') : it('level', g.level, 'Cấp')) +
        (m === 'versus' ? it('recv', st.received, 'Nhận') : it('tetris', st.clears[4], 'Tetris')) + it('spin', st.spins, 'T-spin') + it('bolt', st.maxCombo > 0 ? '×' + st.maxCombo : '—', 'Combo') + '</div>' +
      goldTxt(vsNote) + again.replace('<button class="btnGhost" id="modeBtn">Đổi chế độ</button>', '') +
      '<div class="rdyMore">' + (m === 'daily' ? '' : '<button type="button" id="modeBtn">Đổi chế độ</button>') + '<button type="button" id="homeBtn">' + LpIc('home') + ' Về Plaza</button></div>' + (window.LumaGoiY ? LumaGoiY.html('blocks') : ''));
    $('homeBtn').onclick = () => LumaScene.go('../index.html');
    $('goBtn').onclick = m === 'daily' ? showReady : start;
    if ($('modeBtn')) $('modeBtn').onclick = showReady;
    if (!bigStatic) countUp($('endScore'), g.score);
    updateHud();
  }
  function countUp(el, to) {          // số điểm đếm lên trong ~0,8 giây
    const t0 = performance.now(), dur = calm() ? 1 : 800;
    (function step(now) {
      const k = Math.min(1, (now - t0) / dur);
      if (el.isConnected) el.textContent = fmt(Math.round(to * ease(k)));
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    })(t0);
  }
  function start() {
    if (curMode === 'versus' && voiBan) { if (DAU.trong()) return; return DAU.tao(); }
    const m = curMode, day = todayIso();
    if (m === 'daily' && !B.dailyStart(save, day)) { toast('Hôm nay bạn đã dùng lượt Thử thách ngày. Mai quay lại nhé!', 3200); showReady(); return; }
    if (m === 'daily') persist();
    g = B.newGame(null, {mode: m, seed: day, botLevel: curBot});
    if (m === 'versus') { vsBot = B.newGame(null, {mode: 'versus', botLevel: curBot}); botAI = BLOCKS_BOT.create(curBot); } else { vsBot = null; botAI = null; }
    soft = false; particles.length = 0; flashes.length = 0; shards.length = 0; ripples.length = 0; dropTrails.length = 0; fall = null; flashAll = 0; gameGold = 0; shown = 0; lastLeft = 99; clearTimeout(countTimer);
    B.rollDay(save, todayIso());
    mode = 'play'; overlay(''); setMusic('play');
    music.play.currentTime = 0;
    updateHud();
    Snd('start');
  }
  // ---------- đấu bạn online: phòng và mạng ở game/dau.js, ở đây chỉ dựng ván ----------
  function dauBat(seed, ms, ten) {
    g = B.newGame(null, {mode: 'duel', seed}); g.doi = ten; vsBot = {board: g.board.map(r => r.map(() => 0)), piece: null, over: false, garbage: 0}; botAI = null;
    soft = false; resetFx(); gameGold = 0; shown = 0; clearTimeout(countTimer); document.querySelectorAll('.cd').forEach(e => e.remove());
    mode = 'count'; overlay(''); setMusic('play'); music.play.currentTime = 0; updateHud();
    const cd = document.createElement('div'), het = performance.now() + ms; let cuoi = 9; cd.className = 'cd'; $('boardWrap').appendChild(cd);
    const dem = () => {
      const n = Math.ceil((het - performance.now()) / 1000);
      if (n <= 0) { cd.textContent = 'ĐẤU!'; Snd('tick', {go: 1}); mode = 'play'; last = performance.now(); countTimer = setTimeout(() => cd.remove(), 450); return; }
      if (n !== cuoi) { cuoi = n; cd.textContent = Math.min(3, n); cd.style.animation = 'none'; void cd.offsetWidth; cd.style.animation = ''; Snd('tick'); }
      countTimer = setTimeout(dem, 60);
    };
    dem();
  }
  function dauHet(thang) {
    g.over = true; g.won = thang; kqXem = {k: thang ? 'thang' : 'thua', w: +thang, n: g.score, u: 'd'}; mode = 'over'; setMusic('menu'); clearTimeout(countTimer); releaseAll(); document.querySelectorAll('.cd').forEach(e => e.remove());
    B.endGame(save, g); const note = payMatch(); persist(); Snd(thang ? 'level' : 'over'); updateHud();
    const st = g.stats, it = (ic, v, t) => '<div title="' + t + '" aria-label="' + t + ': ' + v + '">' + LpIc(ic) + '<b>' + v + '</b></div>';
    return '<div class="endIcons g3">' + it('clock', clock(st.time), 'Thời gian') + it('rows', g.lines, 'Dòng') + it('level', g.level, 'Cấp') + it('send', st.sent, 'Đã gửi') + it('recv', st.received, 'Nhận') + it('bolt', st.maxCombo > 0 ? '×' + st.maxCombo : '—', 'Combo') + '</div>' + goldTxt(note);
  }
  const dauVe = () => { g = null; vsBot = null; clearTimeout(countTimer); document.querySelectorAll('.cd').forEach(e => e.remove()); resetFx(); showReady(); };
  async function dauBo() { if (await LumaConfirm.lose({title: 'Bỏ ván đấu?', lines: ['Bỏ bây giờ là tính thua ván này.'], okText: 'BỎ VÁN'}) && DAU.trong()) DAU.roi(); }

  function resume() {
    if (mode !== 'paused') return;
    overlay(''); setMusic('play'); mode = 'count';
    const cd = document.createElement('div'); cd.className = 'cd'; $('boardWrap').appendChild(cd);
    let n = 3;
    const tick = () => {
      if (n > 0) { cd.textContent = n; cd.style.animation = 'none'; void cd.offsetWidth; cd.style.animation = ''; Snd('tick'); n--; countTimer = setTimeout(tick, 650); }
      else { cd.textContent = 'TIẾP!'; Snd('tick', {go: 1}); mode = 'play'; last = performance.now(); countTimer = setTimeout(() => cd.remove(), 450); }
    };
    tick();
  }
  function pause() {
    if (g && g.duel) return;                                 // đấu bạn: không dừng được
    if (mode === 'count') { clearTimeout(countTimer); document.querySelectorAll('.cd').forEach(e => e.remove()); mode = 'play'; }
    if (mode === 'play') showPause();
  }

  // ---------- điều khiển ----------
  const playing = () => mode === 'play' && g && !g.over;
  const act = {
    left: () => { if (playing() && B.moveH(g, -1)) Snd('move'); },
    right: () => { if (playing() && B.moveH(g, 1)) Snd('move'); },
    rotate: () => { if (playing() && B.rotate(g, 1)) Snd('rotate'); },
    rotateBack: () => { if (playing() && B.rotate(g, -1)) Snd('rotate'); },
    drop: () => { if (playing()) { B.hardDrop(g); handle(B.drain(g)); } },
    hold: () => { if (playing()) B.holdPiece(g); }
  };
  const timers = new Map();
  function holdRepeat(id, fn) {
    if (timers.has(id)) return;
    fn();
    const p = prefs(), t = {first: setTimeout(() => { t.rep = setInterval(fn, Math.max(12, p.arr)); }, Math.max(60, p.das))};
    timers.set(id, t);
  }
  function release(id) {
    const t = timers.get(id);
    if (!t) return;
    clearTimeout(t.first); clearInterval(t.rep); timers.delete(id);
  }
  function releaseAll() { for (const id of [...timers.keys()]) release(id); soft = false; document.querySelectorAll('.bxPad .on').forEach(b => b.classList.remove('on')); }

  const a0 = b => b.dataset.act === 'drop' ? 18 : 10;   // rung ngắn khi chạm nút (thả mạnh hơn một chút)
  const pad = document.querySelector('.bxPad');
  pad.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    b.setPointerCapture(e.pointerId);
    b.classList.add('on');
    buzz(a0(b));
    const a = b.dataset.act, key = 'btn' + e.pointerId;
    if (a === 'left' || a === 'right') { b.dataset.key = key; holdRepeat(key, act[a]); }
    else if (a === 'down') { b.dataset.key = key; soft = true; }
    else act[a]();
  });
  const upBtn = e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    b.classList.remove('on');
    if (b.dataset.key) { release(b.dataset.key); delete b.dataset.key; }
    if (b.dataset.act === 'down') soft = false;
  };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(ev, upBtn);

  const KEYS = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'rotate', KeyX: 'rotate', KeyZ: 'rotateBack',
    Space: 'drop', KeyC: 'hold', ShiftLeft: 'hold', ShiftRight: 'hold'};
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyP' || e.code === 'Escape') { mode === 'paused' ? resume() : pause(); return; }
    if ((e.code === 'Enter' || e.code === 'Space') && (mode === 'ready' || mode === 'over')) { e.preventDefault(); start(); return; }
    if (e.code === 'Enter' && mode === 'paused') return resume();
    if (e.code === 'ArrowDown') { e.preventDefault(); soft = true; return; }
    const a = KEYS[e.code];
    if (!a) return;
    e.preventDefault();
    if (e.repeat) return;
    if (a === 'left' || a === 'right') holdRepeat(e.code, act[a]); else act[a]();
  });
  addEventListener('keyup', e => {
    if (e.code === 'ArrowDown') soft = false;
    release(e.code);
  });
  addEventListener('blur', releaseAll);
  addEventListener('lumabang', e => { if (e.detail) { releaseAll(); pause(); } });      // mở bảng Plaza trên game: tạm dừng, đóng bảng thì tự bấm chơi tiếp
  document.addEventListener('visibilitychange', () => { if (document.hidden) { releaseAll(); pause(); } else last = performance.now(); });
  addEventListener('pagehide', () => { for (const a of Object.values(music)) a.pause(); });
  $('pauseBtn').onclick = () => { if (g && g.duel && (mode === 'play' || mode === 'count')) return dauBo(); if (mode === 'dau' || g && g.duel) return; mode === 'paused' ? resume() : pause(); };
  // đang có gì để mất (kit/confirm.js): ván đang chơi hoặc tạm dừng; màn chờ, hết ván, bài học thì không
  LumaConfirm.risk(() => !g || g.over || g.mode === 'learn' || !['play', 'count', 'paused'].includes(mode) ? null : {lines: g.duel ? ['Rời bây giờ là tính thua ván này.'] : [g.mode === 'daily' ? 'Thử thách ngày chỉ chơi một lần mỗi ngày: thoát bây giờ là mất lượt hôm nay.' : 'Ván đang chơi sẽ bị bỏ.', 'Vàng đã nhận vẫn giữ.']});
  LumaBack.add(() => { if (DAU && DAU.trong()) { if (g && g.duel && (mode === 'play' || mode === 'count')) dauBo(); else DAU.roi(); return true; } if (mode !== 'play' && mode !== 'count') return false; pause(); return true; });      // nút Back của điện thoại: đang chơi → tạm dừng

  // Vuốt ở bất cứ đâu trên màn chơi (trừ nút): kéo ngang = dời từng cột, vuốt nhanh xuống = thả, lên = xoay. Chạm = xoay chỉ tính trên bàn.
  // Vùng này phải có touch-action:none (blocks.css, .bx), không thì trình duyệt coi cú kéo là cuộn trang và hủy (pointercancel) sau ~10px. Kiểm: node tools/thu-vuot.js
  let swipe = null;
  const wrap = $('boardWrap'), vung = document.querySelector('.bx');
  vung.addEventListener('pointerdown', e => {
    if (!playing() || e.target.closest('#overlay,button,a,input')) return;
    vung.setPointerCapture(e.pointerId);
    swipe = {id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false, cols: 0, sy: e.clientY, ban: wrap.contains(e.target), vet: [[e.timeStamp, e.clientX, e.clientY]]};
  });
  vung.addEventListener('pointermove', e => {
    if (!swipe || swipe.id !== e.pointerId || !playing()) return;
    const scale = wrap.getBoundingClientRect().width / 308, step = CELL * scale / Math.max(.5, Math.min(2, prefs().swipe || 1));
    const gop = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const c of gop.length ? gop : [e]) swipe.vet.push([c.timeStamp, c.clientX, c.clientY]);      // khung hình khựng thì nhiều điểm chạm bị gộp vào một sự kiện
    if (swipe.vet.length > 60) swipe.vet.splice(0, swipe.vet.length - 60);
    const dx = e.clientX - swipe.x, want = Math.trunc(dx / step);
    if (Math.hypot(dx, e.clientY - swipe.y) > 10) swipe.moved = true; // kéo quá ~10px thì không còn là chạm
    while (swipe.cols < want) { act.right(); swipe.cols++; swipe.moved = true; buzz(6); }
    while (swipe.cols > want) { act.left(); swipe.cols--; swipe.moved = true; buzz(6); }
    if (Math.abs(e.clientY - swipe.y) > step * .8) swipe.moved = true;
    soft = e.clientY - swipe.sy > step * 1.2 && Math.abs(dx) < step * 2 && performance.now() - swipe.t > 220;
  });
  const endSwipe = e => {
    if (!swipe || swipe.id !== e.pointerId) return;
    const s = swipe, dt = performance.now() - s.t, dy = e.clientY - s.y, scale = wrap.getBoundingClientRect().width / 308;
    swipe = null; soft = false;
    if (e.type !== 'pointerup' || !playing()) return;
    // quệt = ngón đang lao nhanh theo chiều dọc trong 100ms cuối; không tính từ lúc đặt ngón, nên giữ một nhịp hay dời cột xong rồi quệt vẫn ăn
    // lấy điểm đầu tiên trong 100ms và điểm liền trước nó (không quá 200ms): máy khựng, điểm thưa, vẫn tính đúng tốc độ
    let vx = 0, vy = 0; const k = s.vet.findIndex(v => e.timeStamp - v[0] <= 100);
    for (const v of [s.vet[k], s.vet[k < 0 ? s.vet.length - 1 : k - 1]]) { if (!v || e.timeStamp - v[0] > 200) continue; const ms = Math.max(16, e.timeStamp - v[0]), y = (e.clientY - v[2]) / ms / scale; if (Math.abs(y) > Math.abs(vy)) { vy = y; vx = (e.clientX - v[1]) / ms / scale; } }
    const doc = Math.abs(vy) > .8 && Math.abs(vy) > Math.abs(vx) * 1.6;
    if (doc && vy > 0 && dy > 60 * scale) act.drop();
    else if (doc && vy < 0 && dy < -50 * scale) { act.rotate(); buzz(10); }   // vuốt nhanh lên = xoay
    else if (s.ban && !s.moved && dt < 300) { act.rotate(); buzz(10); }
  };
  vung.addEventListener('pointerup', endSwipe);
  vung.addEventListener('pointercancel', endSwipe);
  vung.addEventListener('touchmove', e => { if (swipe && e.cancelable) e.preventDefault(); }, {passive: false});      // máy cũ không hiểu touch-action

  applyScheme();

  // ---------- vòng lặp ----------
  let lastLeft = 99;
  const guideOn = () => !!((window.LumaGuide && LumaGuide.running()) || (window.LumaConfirm && LumaConfirm.isOpen()));
  function frame(now) {
    requestAnimationFrame(frame);
    if (lastRaf) perfRing[perfN % 300] = now - lastRaf;
    lastRaf = now;
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    if (mode === 'play' && g && (g.duel || !guideOn())) { // hướng dẫn gợi ý đang hiện: ván đứng yên
      B.tick(g, dt, soft);
      handle(B.drain(g));
      if (g.duel && !g.over) DAU.nhip(g, now);
      if (g.vs && vsBot && !g.over && !g.duel) {                     // bot chơi bàn của chính nó; chỉ rác tấn công đi qua lại
        B.tick(vsBot, dt, false); botAI.update(vsBot, dt);
        for (const e of B.drain(vsBot)) {
          if (e.type === 'attack' && e.lines > 0) B.addGarbage(g, e.lines);
          if (e.type === 'over' && !g.over) { g.over = true; g.won = true; endGame(); break; }
        }
      }
      if (g.timeLimit && !g.over) {                       // Ultra: 10 giây cuối tích tắc mỗi giây
        const left = Math.ceil(g.timeLimit - g.stats.time);
        if (left <= 10 && left !== lastLeft) { lastLeft = left; Snd('tick'); }
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const q = particles[i];
      q.life -= dt; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.life <= 0) particles.splice(i, 1);
    }
    for (let i = shards.length - 1; i >= 0; i--) {
      const q = shards[i];
      q.life -= dt; q.vy += 720 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
      if (q.life <= 0 || q.y > 560) shards.splice(i, 1);
    }
    if (mode === 'play' && isDanger && !calm() && !guideOn()) { dangerT -= dt; if (dangerT <= 0) { Snd('danger'); dangerT = .95; } } else dangerT = Math.min(dangerT, .3);
    if (glow > 0) { glow = Math.max(0, glow - dt * 2.2); wrap.style.setProperty('--glow', glow.toFixed(3)); }
    const target = g ? g.score : 0;
    if (shown !== target) {
      shown += (target - shown) * Math.min(1, dt * 9);
      if (Math.abs(target - shown) < 1) shown = target;
      $('score').textContent = fmt(Math.round(shown));
    }
    const d0 = performance.now();
    drawBg(dt);
    drawBoard(dt);
    if (g && g.vs) drawBot();
    drawRing[perfN % 300] = performance.now() - d0; perfN++;
    const key = g ? [g.lines, g.level, g.hold, g.queue.slice(0, 3).join(), save.goldToday, save.zenToday, g.claimed, g.score >> 3, save.best, g.combo, g.b2b, g.garbage, g.mode === 'sprint' ? Math.floor(g.stats.time * 10) : Math.floor(g.stats.time)].join() : 'x';
    if (key !== hudKey) { hudKey = key; updateHud(); }
  }
  $('goldNum').textContent = fmt(readWallet().gold);
  addEventListener('storage', e => { if (e.key === K_SW) $('goldNum').textContent = fmt(readWallet().gold); });
  addEventListener('pageshow', () => { $('goldNum').textContent = fmt(readWallet().gold); });
  // đo hiệu năng thật: LUMA_BLOCKS.perf() sau vài giây chơi → fps, khung hình chậm nhất, thời gian vẽ
  function perf() {
    const n = Math.min(perfN, 300); if (!n) return null;
    const a = Array.from(perfRing.slice(0, n)).filter(x => x > 0).sort((x, y) => x - y), d = Array.from(drawRing.slice(0, n));
    const avg = a.reduce((t, x) => t + x, 0) / a.length, r = x => Math.round(x * 10) / 10;
    return {frames: a.length, fps: r(1000 / avg), p95ms: r(a[Math.floor(a.length * .95)]), maxMs: r(a[a.length - 1]), drawAvgMs: r(d.reduce((t, x) => t + x, 0) / d.length), drawMaxMs: r(Math.max(...d))};
  }
  window.LUMA_BLOCKS = {music, game: () => g, bot: () => vsBot, mode: () => mode, perf};   // để kiểm thử từ trình duyệt
  // cho bạn bè xem ván đang chơi: gửi bàn, khối đang rơi và sự kiện; máy người xem chỉ vẽ, không chạy luật
  if (LV) {
    const goi = o => { const r = {}; for (const k in o) if (k !== 'events' && k !== 'bag' && typeof o[k] !== 'function') r[k] = o[k]; return r; }, mo = o => Object.assign(o, {events: [], bag: [], rng: Math.random});
    LV.game({id: 'blocks', rate: 10, label: () => g && mode !== 'ready' ? MODE_TAG[g.mode] || B.MODES[g.mode].name || '' : 'Màn chờ',
      snap: () => !g || mode === 'ready' ? {st: 'ready'} : {st: mode === 'over' || g.over && !g.duel ? 'over' : mode === 'paused' ? 'paused' : 'play', kq: mode === 'over' && kqXem || undefined, sc: g.score, g: goi(g), b: vsBot ? goi(vsBot) : null, sk: save.skin || '', fr: save.frame || '', be: save.best, gt: save.goldToday},
      apply: d => {
        mode = 'xem'; if (!d.g) { if (g) { g = null; resetFx(); } return; }
        overlay(''); g = mo(d.g); vsBot = d.b ? mo(d.b) : null; skinNow = d.sk; save.best = d.be; save.goldToday = d.gt; if (save.frame !== d.fr) { save.frame = d.fr; applyFrame(); }
        if (d.ev) handle(d.ev);
      }});
  }
  applyFrame();
  updateHud();
  showReady();
  if (DAU) {
    if (window.LumaFriendsLive) LumaFriendsLive.api.dnd = () => !!(g && g.duel && !g.over);
    DAU.noi({overlay, toast, bat: dauBat, het: dauHet, ve: dauVe, dangCho: () => mode === 'dau',
      vao: () => { g = null; vsBot = null; mode = 'dau'; curMode = 'versus'; voiBan = true; setMusic('menu'); updateHud(); },
      rac: n => { if (g && g.duel && !g.over) { B.addGarbage(g, n); hudKey = ''; } },
      ban: m => { if (!vsBot) return; for (let y = 0; y < B.TOTAL; y++) for (let x = 0; x < B.COLS; x++) vsBot.board[y][x] = +m.b[y * B.COLS + x]; vsBot.piece = m.p ? {kind: B.KINDS[m.p[0]], rot: m.p[1], x: m.p[2], y: m.p[3]} : null; vsBot.garbage = m.g; }});
  }
  requestAnimationFrame(frame);
})();
