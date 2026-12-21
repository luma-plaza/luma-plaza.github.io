/* LUMA BLOCKS — phần hiển thị, điều khiển, nhạc. Luật nằm ở core/tetris.js. Thiết kế cho điện thoại. */
(function () {
  'use strict';
  const B = window.BLOCKS_CORE;
  const $ = id => document.getElementById(id);
  const K_SAVE = 'lpBlocksState', K_SW = 'lpSharedWallet', K_PREFS = 'lpPrefs';
  const CELL = 26;
  const COLORS = ['', '#3fd7e8', '#fbc543', '#b07af0', '#7bd43a', '#f65e60', '#4c9df2', '#f99a4a'];

  const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const todayIso = () => new Date().toLocaleDateString('sv-SE');
  const fmt = n => Number(n).toLocaleString('vi-VN');
  const prefs = () => Object.assign({sfx: true, music: true, hap: true, calm: false, mvol: .8, svol: .9}, lsJ(K_PREFS) || {});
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
  let g = null, mode = 'ready', soft = false, last = 0, glow = 0, shown = 0;
  const particles = [], flashes = [], dropTrails = [];
  const persist = () => lsSet(K_SAVE, save);

  // ---------- vẽ ----------
  const cv = $('board'), ctx = cv.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = 260 * dpr; cv.height = 520 * dpr;
  ctx.scale(dpr, dpr);

  function shade(hex, k) {            // k>0 sáng hơn, k<0 tối hơn
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    return 'rgb(' + c.map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join() + ')';
  }
  const gems = new Image();       // dải 7 viên ngọc do Codex vẽ (64px mỗi viên), thứ tự theo COLORS
  let gemsOk = false;
  gems.onload = () => { gemsOk = true; };
  gems.src = 'img/gems.webp';
  function cell(c, x, y, s, id, alpha) {
    const col = COLORS[id];
    c.globalAlpha = alpha === undefined ? 1 : alpha;
    if (gemsOk) { c.drawImage(gems, (id - 1) * 64, 0, 64, 64, x + .5, y + .5, s - 1, s - 1); c.globalAlpha = 1; return; }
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

  function drawBoard(dt) {
    const W = 260, H = 520;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#120726'); bg.addColorStop(1, '#0a0418');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(216,180,246,.065)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < B.COLS; x++) { ctx.moveTo(x * CELL + .5, 0); ctx.lineTo(x * CELL + .5, H); }
    for (let y = 1; y < B.ROWS; y++) { ctx.moveTo(0, y * CELL + .5); ctx.lineTo(W, y * CELL + .5); }
    ctx.stroke();
    if (!g) return;
    const rowsClearing = g.clearing ? g.clearing.rows : [];
    for (let y = B.HIDDEN; y < B.TOTAL; y++) {
      for (let x = 0; x < B.COLS; x++) {
        const id = g.board[y][x];
        if (id) cell(ctx, x * CELL, (y - B.HIDDEN) * CELL, CELL, id);
      }
    }
    if (g.piece && !g.over) {
      const p = g.piece, gy = B.ghostY(g), id = idOf(p.kind);
      for (const [cx, cy] of B.SHAPES[p.kind][p.rot]) {
        if (gy !== p.y && gy + cy >= B.HIDDEN) ghostCell(ctx, (p.x + cx) * CELL, (gy + cy - B.HIDDEN) * CELL, CELL, id);
      }
      const warm = Math.min(1, g.lockT / B.LOCK_DELAY);
      for (const [cx, cy] of B.SHAPES[p.kind][p.rot]) {
        if (p.y + cy >= B.HIDDEN) cell(ctx, (p.x + cx) * CELL, (p.y + cy - B.HIDDEN) * CELL, CELL, id, 1 - warm * .3);
      }
    }
    // cảnh báo nguy hiểm nhẹ ở mép trên khi có khối cao trong 4 hàng đầu
    let danger = false;
    for (let y = B.HIDDEN; y < B.HIDDEN + 4 && !danger; y++)
      for (let x = 0; x < B.COLS; x++) if (g.board[y][x]) { danger = true; break; }
    if (danger && !calm()) {
      const pu = .18 + .14 * Math.sin(performance.now() / 220);
      const dg = ctx.createLinearGradient(0, 0, 0, 96);
      dg.addColorStop(0, 'rgba(246,78,96,' + pu + ')'); dg.addColorStop(1, 'rgba(246,78,96,0)');
      ctx.fillStyle = dg; ctx.fillRect(0, 0, W, 96);
    }
    // vệt sáng rơi thẳng khi hard-drop
    for (let i = dropTrails.length - 1; i >= 0; i--) {
      const tr = dropTrails[i];
      tr.t -= dt;
      if (tr.t <= 0) { dropTrails.splice(i, 1); continue; }
      const a = tr.t / .22;
      const tGrad = ctx.createLinearGradient(0, tr.y0, 0, tr.y1);
      tGrad.addColorStop(0, 'rgba(255,255,255,0)');
      tGrad.addColorStop(1, tr.col);
      ctx.globalAlpha = a * .32; ctx.fillStyle = tGrad;
      ctx.fillRect(tr.x0 + 2, Math.max(0, tr.y0), tr.w - 4, Math.max(0, tr.y1 - Math.max(0, tr.y0)));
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
      const k = g.clearing.t / B.CLEAR_TIME;
      for (const y of rowsClearing) {
        const grad = ctx.createLinearGradient(0, 0, W, 0);
        grad.addColorStop(0, 'rgba(255,240,170,0)'); grad.addColorStop(.5, 'rgba(255,252,230,' + (.98 - k * .5) + ')'); grad.addColorStop(1, 'rgba(255,240,170,0)');
        ctx.fillStyle = grad;
        const w = W * Math.min(1, .3 + k * 1.4);
        ctx.fillRect((W - w) / 2, (y - B.HIDDEN) * CELL, w, CELL);
      }
    }
    for (const q of particles) {
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = q.color;
      ctx.fillRect(q.x, q.y, q.size, q.size);
    }
    ctx.globalAlpha = 1;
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

  function updateHud() {
    const score = g ? g.score : 0;
    $('lines').textContent = g ? g.lines : 0;
    $('level').textContent = g ? g.level : 1;
    $('best').textContent = fmt(Math.max(save.best, score));
    const into = g ? g.lines % 10 : 0;
    $('lvBar').style.width = into * 10 + '%';
    $('lvNote').textContent = (10 - into) + ' dòng nữa';
    $('goldToday').textContent = save.goldToday + '/' + B.DAILY_GOLD_CAP;
    const nt = B.nextTier(score), claimed = g ? g.claimed : 0;
    const prev = nt ? (B.REWARD_TIERS[B.REWARD_TIERS.indexOf(nt) - 1] || {score: 0}).score : 1;
    $('tierBar').style.width = (nt ? Math.max(0, Math.min(1, (score - prev) / (nt.score - prev))) : 1) * 100 + '%';
    $('nextTier').textContent = save.goldToday >= B.DAILY_GOLD_CAP ? 'Đủ Vàng hôm nay' : nt ? 'Mốc ' + fmt(nt.score) + ' → +' + (nt.gold - claimed) : 'Mốc cao nhất';
    preview('holdCv', g && g.hold, 14);
    for (let i = 0; i < 3; i++) preview('next' + i, g && g.queue[i], 12);
    const badge = $('comboBadge');
    const lines = [];
    if (g && g.combo >= 1) lines.push('COMBO ×' + g.combo);
    if (g && g.b2b) lines.push('LIÊN TIẾP');
    badge.hidden = !lines.length;
    badge.innerHTML = lines.map((l, i) => i ? '<small>' + l + '</small>' : l).join('');
  }

  // ---------- âm thanh, nhạc, rung ----------
  let ac;
  function beep(freq, dur, type, vol, when) {
    const p = prefs();
    if (!p.sfx) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t0 = ac.currentTime + (when || 0), o = ac.createOscillator(), v = ac.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      const peak = (vol || .08) * (p.svol === undefined ? 1 : p.svol);
      v.gain.setValueAtTime(peak, t0); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(v).connect(ac.destination); o.start(t0); o.stop(t0 + dur);
    } catch (e) {}
  }
  const buzz = ms => { const p = prefs(); if (p.hap && !p.calm && navigator.vibrate) navigator.vibrate(ms); };

  // Nhạc nền: hai bài lặp (sảnh nhẹ, chơi dồn dập), chuyển mềm bằng hạ/nâng âm lượng, chơi càng cao cấp nhạc càng nhanh.
  const music = {play: new Audio('audio/bgm-choi.m4a'), menu: new Audio('audio/bgm-sanh.m4a')};
  for (const a of Object.values(music)) { a.loop = true; a.preload = 'none'; a.volume = 0; }
  let want = 'menu', unlocked = false;
  const targetVol = () => { const p = prefs(); return p.music === false ? 0 : Math.min(1, p.mvol === undefined ? .8 : p.mvol) * .5; };
  function musicStep() {
    const tv = targetVol();
    for (const [name, a] of Object.entries(music)) {
      const goal = unlocked && name === want && !document.hidden ? tv : 0;
      if (goal > 0 && a.paused) { const r = a.play(); if (r && r.catch) r.catch(() => {}); }
      const d = goal - a.volume;
      a.volume = Math.abs(d) < .02 ? goal : Math.max(0, Math.min(1, a.volume + Math.sign(d) * .03));
      if (goal === 0 && a.volume === 0 && !a.paused) a.pause();
    }
    if (g && want === 'play') music.play.playbackRate = 1 + Math.min(.12, (g.level - 1) * .012);
  }
  setInterval(musicStep, 60);
  function setMusic(name) { want = name; }
  function unlock() {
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

  // ---------- nền động: khối mờ trôi lên ----------
  const bg = $('bgCv'), bctx = bg.getContext('2d'), drifters = [];
  function sizeBg() { bg.width = 225; bg.height = Math.round(225 * (parseFloat(getComputedStyle($('stage')).height) / 450)) || 450; }
  sizeBg(); addEventListener('resize', sizeBg);
  for (let i = 0; i < 16; i++) drifters.push({x: Math.random(), y: Math.random(), s: 10 + Math.random() * 16, v: 4 + Math.random() * 8, r: Math.random() * 6, c: 1 + (i % 7), vr: (Math.random() - .5) * .3});
  function drawBg(dt) {
    bctx.clearRect(0, 0, bg.width, bg.height);
    if (calm()) return;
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
  const NAMES = ['', 'MỘT DÒNG', 'HAI DÒNG', 'BA DÒNG', 'TETRIS!'];
  function handle(events) {
    let locked = false;
    for (const e of events) {
      if (e.type === 'drop') {
        if (e.cells > 2) {
          shake(); beep(120, .09, 'triangle', .12);
          if (!calm()) {
            const bw = $('boardWrap');
            bw.classList.remove('dropBounce'); void bw.offsetWidth; bw.classList.add('dropBounce');
            if (g.piece) {
              const p = g.piece, sh = B.SHAPES[p.kind][p.rot];
              const xs = sh.map(([cx]) => p.x + cx), ys = sh.map(([, cy]) => p.y + cy);
              const x0 = Math.min(...xs) * CELL, w = (Math.max(...xs) - Math.min(...xs) + 1) * CELL;
              const y1 = (Math.max(...ys) + 1 - B.HIDDEN) * CELL;
              dropTrails.push({x0, w, y0: y1 - e.cells * CELL, y1, col: COLORS[idOf(p.kind)], t: .22});
            }
          }
        }
      }
      if (e.type === 'lock') { locked = true; beep(180, .06, 'square', .05); buzz(8); flashes.push({t: .18, cells: e.cells}); }
      if (e.type === 'hold') beep(420, .05, 'sine', .06);
      if (e.type === 'clear') {
        burst(e.rows, e.lines === 4); shake(); buzz(e.lines * 12);
        glow = Math.min(1, .45 + e.lines * .2);
        const sub = [e.b2b ? 'Liên tiếp ×1,5' : '', e.combo > 0 ? 'Combo ' + e.combo : '', e.perfect ? 'SẠCH BÀN +1.500' : ''].filter(Boolean).join(' · ');
        pop(NAMES[e.lines], (sub ? sub + ' · ' : '') + '+' + fmt(e.points));
        [0, 1, 2, 3].slice(0, e.lines + 1).forEach(i => beep(520 * Math.pow(1.26, i), .12, 'triangle', .07, i * .06));
      }
      if (e.type === 'level') { pop('CẤP ' + e.level, 'Rơi nhanh hơn', 120); beep(880, .18, 'sine', .08); glow = 1; }
      if (e.type === 'over') endGame();
    }
    if (locked || events.some(e => e.type === 'clear')) payGold();
  }
  function payGold() {
    const r = B.claim(save, g, todayIso());
    persist();
    if (r.granted > 0) {
      addGold(r.granted);
      if (window.LumaGold) LumaGold.gain(r.granted, { from: { x: innerWidth / 2, y: innerHeight * .4 } });
      toast('+' + r.granted + ' Vàng · mốc ' + fmt(g.score) + ' điểm!');
      beep(1320, .1, 'sine', .08); beep(1760, .18, 'sine', .08, .09);
      glow = 1; buzz(30);
    } else if (r.wanted > 0) toast('Hôm nay đã đủ ' + B.DAILY_GOLD_CAP + ' Vàng, mai chơi tiếp nhé!', 2800);
  }

  function overlay(html) {
    const o = $('overlay');
    o.hidden = !html;
    o.innerHTML = html ? '<div style="width:100%">' + html + '</div>' : '';
    o.querySelectorAll('.sets input').forEach(i => {
      i.onchange = () => { setPref(i.dataset.k, i.checked); paintMusicBtn(); unlock(); };
    });
  }
  const settingsHtml = () => {
    const p = prefs(), row = (k, label) => '<label>' + label + '<input type="checkbox" data-k="' + k + '"' + (p[k] !== false ? ' checked' : '') + '></label>';
    return '<div class="sets">' + row('music', 'Nhạc nền') + row('sfx', 'Âm thanh') + row('hap', 'Rung') + '</div>';
  };
  const applyFrame = () => $('boardWrap').classList.toggle('framed', !!save.frame);
  function showDeco(back) {
    const rows = B.FRAMES.map(f => {
      const owned = save.frames.includes(f.id), on = save.frame === f.id;
      return '<div class="dItem"><img src="img/frame.webp" alt=""><div><b>' + f.name + '</b><small>Viền vàng nạm thạch anh tím quanh bàn. Mua một lần, bật tắt tùy ý.</small>' +
        '<button data-fr="' + f.id + '" class="' + (owned && !on ? '' : on ? '' : 'gold') + '"' + (!owned && readWallet().gold < f.cost ? ' disabled' : '') + '>' +
        (on ? 'Gỡ khung' : owned ? 'Dùng khung' : 'Mua ' + f.cost + ' Vàng') + '</button></div></div>';
    }).join('');
    overlay('<h2>Trang trí bàn</h2><div class="deco">' + rows + '</div><button class="btnGhost" id="backBtn">Quay lại</button>');
    $('overlay').querySelectorAll('[data-fr]').forEach(b => b.onclick = async () => {
      const id = b.dataset.fr;
      if (!save.frames.includes(id)) {
        const fr = B.FRAMES.find(x => x.id === id);
        if (readWallet().gold < fr.cost) return toast('Chưa đủ Vàng.');
        if (!await LumaConfirm.ask({kicker:'MUA KHUNG BÀN', art:'<img src="img/frame.webp" alt="">', title:fr.name, lines:['Mua một lần, bật tắt tùy ý.'], cost:fr.cost, gold:readWallet().gold})) return;
        const r = B.buyFrame(save, id, readWallet().gold);
        if (!r.ok) return toast('Chưa đủ Vàng.');
        addGold(-r.cost); beep(1320, .1, 'sine', .08); beep(1760, .18, 'sine', .08, .09);
      } else B.setFrame(save, save.frame === id ? '' : id);
      persist(); applyFrame(); showDeco(back);
    });
    $('backBtn').onclick = back;
  }
  function showReady() {
    mode = 'ready'; setMusic('menu');
    const tierGrid = B.REWARD_TIERS.map(t => '<div class="tierPill"><span>' + fmt(t.score) + ' đ</span><b><i class="gCoin"></i>+' + t.gold + '</b></div>').join('');
    overlay('<div class="bxHero"><img class="bxHeroBg" src="img/menu-hero.webp?v=93" alt=""><img class="bxHeroLogo" src="img/logo.webp" alt="LUMA BLOCKS"></div>' +
      '<p class="menuSub">Xếp khối, xóa dòng, ăn điểm đổi Vàng.</p>' +
      '<div class="tierSec">Mốc thưởng Vàng</div><div class="tierGrid">' + tierGrid + '</div>' +
      '<p class="menuMeta">Tối đa <b>' + B.DAILY_GOLD_CAP + ' Vàng/ngày</b></p>' +
      '<button class="btnGold" id="goBtn">BẮT ĐẦU</button><button class="btnGhost" id="decoBtn">Trang trí bàn</button>' +
      '<p class="hint"><span class="onTouch">Chạm bàn để xoay · kéo ngang để dời · vuốt nhanh xuống để thả</span><span class="onKeys">←→ dời · ↑/X xoay · Z xoay ngược · ↓ nhanh · Space thả · C giữ · P dừng</span></p>');
    $('goBtn').onclick = start;
    $('decoBtn').onclick = () => showDeco(showReady);
  }
  function showPause() {
    mode = 'paused'; setMusic('menu');
    overlay('<h2>Tạm dừng</h2><p>Ván đang dừng. Chỉnh nhạc, âm thanh, rung ở đây.</p>' + settingsHtml() + '<button class="btnGold" id="goBtn">TIẾP TỤC</button>' +
      '<button class="btnGhost" id="decoBtn">Trang trí bàn</button><button class="btnGhost" id="reBtn">Chơi lại từ đầu</button><a class="btnGhost" href="../index.html">Về Plaza</a>');
    $('goBtn').onclick = resume; $('reBtn').onclick = start;
    $('decoBtn').onclick = () => showDeco(showPause);
  }
  function endGame() {
    mode = 'over'; setMusic('menu');
    const record = g.score > save.best;
    B.endGame(save, g);
    persist();
    beep(200, .35, 'sawtooth', .06); beep(150, .45, 'sawtooth', .06, .22);
    overlay('<h2>Hết ván</h2>' + (record && g.score > 0 ? '<p style="color:#ffe9a8;font-weight:700">Kỷ lục mới!</p>' : '') +
      '<div class="big">' + fmt(g.score) + '</div><p>' + g.lines + ' dòng · cấp ' + g.level + '</p>' +
      '<p>Vàng hôm nay: <b style="color:#fbc543">' + save.goldToday + '/' + B.DAILY_GOLD_CAP + '</b></p>' +
      '<button class="btnGold" id="goBtn">CHƠI LẠI</button><a class="btnGhost" data-noconfirm="1" href="../index.html">Về Plaza</a>');
    $('goBtn').onclick = start;
    updateHud();
  }
  function start() {
    g = B.newGame();
    soft = false; particles.length = 0; flashes.length = 0; shown = 0;
    B.rollDay(save, todayIso());
    mode = 'play'; overlay(''); setMusic('play');
    music.play.currentTime = 0;
    updateHud();
    beep(660, .08, 'triangle', .07);
  }
  function resume() { if (mode === 'paused') { mode = 'play'; overlay(''); setMusic('play'); last = performance.now(); } }
  function pause() { if (mode === 'play') showPause(); }

  // ---------- điều khiển ----------
  const playing = () => mode === 'play' && g && !g.over;
  const act = {
    left: () => { if (playing() && B.moveH(g, -1)) beep(300, .02, 'square', .025); },
    right: () => { if (playing() && B.moveH(g, 1)) beep(300, .02, 'square', .025); },
    rotate: () => { if (playing() && B.rotate(g, 1)) beep(520, .03, 'square', .035); },
    rotateBack: () => { if (playing() && B.rotate(g, -1)) beep(480, .03, 'square', .035); },
    drop: () => { if (playing()) { B.hardDrop(g); handle(B.drain(g)); } },
    hold: () => { if (playing()) B.holdPiece(g); }
  };
  const timers = new Map();
  function holdRepeat(id, fn) {
    if (timers.has(id)) return;
    fn();
    const t = {first: setTimeout(() => { t.rep = setInterval(fn, 55); }, 170)};
    timers.set(id, t);
  }
  function release(id) {
    const t = timers.get(id);
    if (!t) return;
    clearTimeout(t.first); clearInterval(t.rep); timers.delete(id);
  }
  function releaseAll() { for (const id of [...timers.keys()]) release(id); soft = false; document.querySelectorAll('.bxPad .on').forEach(b => b.classList.remove('on')); }

  const pad = document.querySelector('.bxPad');
  pad.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    b.setPointerCapture(e.pointerId);
    b.classList.add('on');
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
  document.addEventListener('visibilitychange', () => { if (document.hidden) { releaseAll(); pause(); } else last = performance.now(); });
  addEventListener('pagehide', () => { for (const a of Object.values(music)) a.pause(); });
  $('pauseBtn').onclick = () => { mode === 'paused' ? resume() : pause(); };

  // Vuốt trên bàn: chạm = xoay, kéo ngang = dời từng cột, vuốt nhanh xuống = thả.
  let swipe = null;
  const wrap = $('boardWrap');
  wrap.addEventListener('pointerdown', e => {
    if (!playing() || e.target.closest('#overlay')) return;
    wrap.setPointerCapture(e.pointerId);
    swipe = {id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false, cols: 0, sy: e.clientY};
  });
  wrap.addEventListener('pointermove', e => {
    if (!swipe || swipe.id !== e.pointerId || !playing()) return;
    const scale = wrap.getBoundingClientRect().width / 308, step = CELL * scale;
    const dx = e.clientX - swipe.x, want = Math.trunc(dx / step);
    if (Math.hypot(dx, e.clientY - swipe.y) > 10) swipe.moved = true; // kéo quá ~10px thì không còn là chạm
    while (swipe.cols < want) { act.right(); swipe.cols++; swipe.moved = true; }
    while (swipe.cols > want) { act.left(); swipe.cols--; swipe.moved = true; }
    if (Math.abs(e.clientY - swipe.y) > step * .8) swipe.moved = true;
    soft = e.clientY - swipe.sy > step * 1.2 && Math.abs(dx) < step * 2 && performance.now() - swipe.t > 220;
  });
  const endSwipe = e => {
    if (!swipe || swipe.id !== e.pointerId) return;
    const s = swipe, dt = performance.now() - s.t, dy = e.clientY - s.y, scale = wrap.getBoundingClientRect().width / 308;
    swipe = null; soft = false;
    if (e.type !== 'pointerup' || !playing()) return;
    if (dy > 90 * scale && dt < 260 && Math.abs(e.clientX - s.x) < 60 * scale) act.drop();
    else if (!s.moved && dt < 300) act.rotate();
  };
  wrap.addEventListener('pointerup', endSwipe);
  wrap.addEventListener('pointercancel', endSwipe);

  // ---------- vòng lặp ----------
  let hudKey = '';
  const guideOn = () => !!((window.LumaGuide && LumaGuide.running()) || (window.LumaConfirm && LumaConfirm.isOpen()));
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    if (mode === 'play' && g && !guideOn()) { // hướng dẫn gợi ý đang hiện: ván đứng yên
      B.tick(g, dt, soft);
      handle(B.drain(g));
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const q = particles[i];
      q.life -= dt; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.life <= 0) particles.splice(i, 1);
    }
    if (glow > 0) { glow = Math.max(0, glow - dt * 2.2); wrap.style.setProperty('--glow', glow.toFixed(3)); }
    const target = g ? g.score : 0;
    if (shown !== target) {
      shown += (target - shown) * Math.min(1, dt * 9);
      if (Math.abs(target - shown) < 1) shown = target;
      $('score').textContent = fmt(Math.round(shown));
    }
    drawBg(dt);
    drawBoard(dt);
    const key = g ? [g.lines, g.level, g.hold, g.queue.slice(0, 3).join(), save.goldToday, g.claimed, g.score >> 3, save.best, g.combo, g.b2b].join() : 'x';
    if (key !== hudKey) { hudKey = key; updateHud(); }
  }
  $('goldNum').textContent = fmt(readWallet().gold);
  addEventListener('storage', e => { if (e.key === K_SW) $('goldNum').textContent = fmt(readWallet().gold); });
  addEventListener('pageshow', () => { $('goldNum').textContent = fmt(readWallet().gold); });
  window.LUMA_BLOCKS = {music, game: () => g, mode: () => mode};   // để kiểm thử từ trình duyệt
  applyFrame();
  updateHud();
  showReady();
  requestAnimationFrame(frame);
})();
