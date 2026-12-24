/* LUMA BONBON — phần vẽ, chạm/vuốt, diễn hoạt. Luật nằm ở core/match3.js. Thiết kế cho điện thoại dọc.
 * Bước 2 (bản thử): viên kẹo vẽ bằng hình khối canvas (mỗi màu một hình, người mù màu vẫn phân biệt được); hình thật làm ở bước 4. */
(function () {
  'use strict';
  const M = window.BONBON_CORE, T = window.BONBON_TIEM, K = window.BONBON_CAUDO, D = window.BONBON_DAU, X = window.BONBON_GIO, H = window.BONBON_HAM, CAU = window.BONBON_CAUDO_DATA, LEVELS = window.BONBON_LEVELS;
  const $ = id => document.getElementById(id);
  const K_SAVE = 'lpBonbonState', K_VAN = 'lpBonbonVan', K_SW = 'lpSharedWallet', K_PREFS = 'lpPrefs';
  const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const todayIso = () => new Date().toLocaleDateString('sv-SE');
  const fmt = n => Number(n).toLocaleString();
  const prefs = () => Object.assign({hap: true, calm: false}, lsJ(K_PREFS) || {});
  const Q = new URLSearchParams(location.search), TRIAL = Q.has('mau'), MOVE = Q.has('fx');   // ?mau=1 bàn thử hiệu ứng, ?fx=1 luôn bật chuyển động
  const calm = () => !MOVE && (prefs().calm || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const buzz = ms => { try { if (prefs().hap && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch (e) {} };

  /* ---------- ví chung (cùng khóa với Plaza, Blocks, Reef) ---------- */
  function readWallet() {
    const sw = lsJ(K_SW);
    if (sw && typeof sw.gold === 'number') return {chips: Math.max(0, Math.floor(sw.chips || 0)), gold: Math.max(0, Math.floor(sw.gold || 0))};
    return {chips: 20000, gold: 5};
  }
  function addGold(n) { const cur = readWallet(); if (n) lsSet(K_SW, {chips: cur.chips, gold: cur.gold + n, updatedAt: Date.now(), source: 'bonbon'}); }
  const showGold = () => { const t = fmt(readWallet().gold); $('goldNum').textContent = t; const m = document.querySelector('.lvTop .so'); if (m) m.textContent = t; };

  /* ---------- trạng thái ---------- */
  let save = M.normalizeSave(lsJ(K_SAVE));
  const persist = () => lsSet(K_SAVE, save);
  const J = window.BonbonJuice, gio = J.gio;                       // giờ của ván, chậm hay nhanh theo J.toc (bản đo ?fps vẫn dùng giờ thật)
  let lvIndex = 0, g = null, disp = null, cream = null, busy = false, sel = null, down = null;
  let queue = [], anim = null, lastAct = gio(), hintMove = null, endStep = null;
  let drag = null, back = null, buffered = null, glint = null;     // kéo theo tay, bật về, nước vuốt trước, vệt sáng lướt
  /* Ván dở và kết quả đều ghi ngay khi luật tính xong, trước phần diễn: tắt trang lúc nào cũng không mất.
   * Khung xem bạn chơi và bàn thử không ghi gì. */
  let kq = null;                                    // kết quả ván vừa xong, showEnd chỉ hiển thị
  const giu = () => !window.LumaXem && g && !g.lv.trial;
  const boVan = () => { try { localStorage.removeItem(K_VAN); } catch (e) {} };
  function ghi(boQua) {                              // hết lượt mà còn Nước cứu: chưa tính thua, giữ ván để mời; boQua = người chơi không dùng
    if (!giu()) return;
    if (g.cd) { if (g.won) nhanCau(); return; }
    if (!g.over || (!boQua && M.canRescue(g))) return lsSet(K_VAN, (bo().pack || M.packGame)(g));
    boVan(); kq = {gold: 0, daily: null};
    if (g.dau) { kq.dau = D.nhan(save, g, todayIso()); kq.gold = kq.dau.gold; persist(); addGold(kq.gold); return; }
    if (g.gio || g.ham) { kq.che = (g.gio ? X : H).nhan(save, g, todayIso()); kq.gold = kq.che.gold; persist(); addGold(kq.gold); return; }
    if (g.tiem) { kq.tiem = T.nhan(save, g.tiem.so, todayIso()); kq.gold = kq.tiem.gold; persist(); addGold(kq.gold); return; }
    save.choi = (save.choi || 0) + 1;
    if (g.lv.daily) { kq.daily = M.claimDaily(save, g.lv.daily, g.score, g.won); kq.gold = kq.daily.gold; }
    else if (g.won) { const j = Math.floor(lvIndex / 10), moi = !save.levels[g.lv.id]; kq.gold = M.claimLevel(save, g.lv.id, g.stars, todayIso()).gold; if (moi && LEVELS.slice(j * 10, j * 10 + 10).every(l => save.levels[l.id])) chuongMoi = j; }
    persist(); addGold(kq.gold);
  }
  const daGiu = () => { const v = lsJ(K_VAN); return !!v && !!g && v.id === g.lv.id && v.movesUsed === g.movesUsed && v.score === g.score; };
  const parts = [], fx = [], quet = new Map();
  const Snd = (n, a) => { if (window.BonbonSound) BonbonSound.play(n, a); };
  const Sac = (v, ms, toc) => { if (window.BonbonSound && BonbonSound.sac) BonbonSound.sac(v, ms, toc); };      // độ sáng và nhịp của nhạc
  const Mus = (n, v) => { if (window.BonbonSound) BonbonSound.music(n, v); };
  let shakeT0 = 0, shakeAmp = 0;
  const shake = amp => { if (calm()) return; shakeT0 = gio(); shakeAmp = Math.max(amp, shakeAmp * .5); };
  const addFx = o => { o.t0 = gio(); fx.push(o); if (fx.length > 60) fx.shift(); };

  /* ---------- hình viên kẹo (vẽ sẵn vào canvas nhỏ, dùng lại mỗi khung hình) ---------- */
  const COL = ['#e2394f', '#f2b843', '#35c48a', '#9b5cf0', '#f08a3c', '#5fb0ff'];
  const cv = $('board'), ctx = cv.getContext('2d');
  const dpr = LumaGfx.dpr(2);
  let CELL = 54, sprites = {};

  let warmT = 0;
  function warm() {
    if (calm()) return; clearTimeout(warmT);
    warmT = setTimeout(() => { if (!g) return; const L = [0, 1, 2, 3, 4, 5].flatMap(c => ['', 'b'].map(s => ({k: 'p', c, s}))).concat({k: 'p', c: 0, s: 'r'});
      J.warm(L.map(c => () => ({spr: spriteOf(c, CELL), id: artId(c)}))); }, 120);
  }
  const artId = c => c.k + (c.s === 'r' || c.c === undefined ? '' : c.c) + (c.s || '') + (c.hp || '');
  function shade(hex, t) {          // t>0 sáng hơn, t<0 tối hơn
    const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t));
    return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
  }
  function shapePath(c, color, r) {
    const p = new Path2D();
    if (color === 0) p.arc(0, 0, r * .86, 0, Math.PI * 2);
    else if (color === 1) p.roundRect(-r * .78, -r * .78, r * 1.56, r * 1.56, r * .34);
    else if (color === 2) { p.moveTo(0, -r * .96); p.lineTo(r * .9, 0); p.lineTo(0, r * .96); p.lineTo(-r * .9, 0); p.closePath(); }
    else if (color === 3) { p.moveTo(0, r * .86); p.bezierCurveTo(-r * 1.28, r * .02, -r * .7, -r * 1.02, 0, -r * .4); p.bezierCurveTo(r * .7, -r * 1.02, r * 1.28, r * .02, 0, r * .86); }
    else if (color === 4) { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; i ? p.lineTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9) : p.moveTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); } p.closePath(); }
    else { p.moveTo(0, -r * .96); p.bezierCurveTo(r * .55, -r * .36, r * .82, -r * .02, r * .82, r * .24); p.arc(0, r * .24, r * .82, 0, Math.PI, false); p.bezierCurveTo(-r * .82, -r * .02, -r * .55, -r * .36, 0, -r * .96); }
    return p;
  }
  // Ảnh thật do Codex vẽ: bonbons.webp (hàng 1: 6 màu + Cầu vồng, hàng 2: viên xé ngang, hàng 3: viên nổ; ô 128 px)
  // và things.webp (băng 1, băng 2, hộp 1, hộp 2, sô-cô-la, hạt cacao, kem). Chưa tải xong / lỗi thì vẽ hình khối.
  // vat-moi.webp (tools/ve-vat-moi.py): hũ mứt 6 màu, hũ chung cho ô mục tiêu, bánh quy, bánh quy phủ sô-cô-la
  const ATLAS = new Image(), THINGS = new Image(), VAT = new Image();
  let atlasOk = false, thingsOk = false, vatOk = false;
  VAT.onload = () => { vatOk = true; sprites = {}; J.flushArt(); if (g) buildGoals(), hud(); }; VAT.src = 'img/vat-moi.webp?v=1';
  ATLAS.onload = () => { atlasOk = true; sprites = {}; J.flushArt(); warm(); if (g) buildGoals(), hud(); };
  THINGS.onload = () => { thingsOk = true; sprites = {}; J.flushArt(); warm(); if (g) buildGoals(), hud(); };
  ATLAS.src = 'img/bonbons.webp?v=2'; THINGS.src = 'img/things.webp?v=1';
  const THING_IX = {ice1: 0, ice2: 1, box1: 2, box2: 3, choc: 4, drop: 5, cream: 6}, VAT_IX = {hu0: 0, hu1: 1, hu2: 2, hu3: 3, hu4: 4, hu5: 5, hu: 6, quy: 7, quy1: 7, quy2: 8};
  function paintAtlas(c2, idx, s, r) {
    const row = s === 'h' || s === 'v' ? 1 : s === 'b' ? 2 : 0, d = r * 2.14;
    if (s === 'v') c2.rotate(Math.PI / 2);          // viên xé dọc = viên xé ngang xoay 90°
    c2.drawImage(ATLAS, idx * 128, row * 128, 128, 128, -d / 2, -d / 2, d, d);
  }
  function paintPiece(c2, color, s, r) {
    if (atlasOk) return paintAtlas(c2, s === 'r' ? 6 : color, s, r);
    if (s === 'r') {                 // Cầu vồng: viên sô-cô-la đen rắc cốm 6 màu, viền vàng
      const gr = c2.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r * .9);
      gr.addColorStop(0, '#8a4a2a'); gr.addColorStop(.6, '#3a160a'); gr.addColorStop(1, '#1a0703');
      c2.fillStyle = gr; c2.beginPath(); c2.arc(0, 0, r * .86, 0, Math.PI * 2); c2.fill();
      c2.lineWidth = r * .08; c2.strokeStyle = '#f2c55a'; c2.stroke();
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4, d = r * (.2 + (i % 4) * .15);
        c2.save(); c2.translate(Math.cos(a) * d, Math.sin(a) * d); c2.rotate(a);
        c2.fillStyle = COL[i % 6]; c2.fillRect(-r * .1, -r * .035, r * .2, r * .07); c2.restore();
      }
      return;
    }
    const base = COL[color] || '#888', path = shapePath(null, color, s === 'b' ? r * .84 : r);
    const gr = c2.createLinearGradient(0, -r, 0, r);
    gr.addColorStop(0, shade(base, .45)); gr.addColorStop(.5, base); gr.addColorStop(1, shade(base, -.45));
    c2.fillStyle = gr; c2.fill(path);
    if (s === 'h' || s === 'v') {    // viên xé: sọc trắng theo hướng xé
      c2.save(); c2.clip(path); c2.fillStyle = 'rgba(255,255,255,.78)';
      for (const d of [-.45, 0, .45]) s === 'h' ? c2.fillRect(-r, d * r - r * .08, r * 2, r * .16) : c2.fillRect(d * r - r * .08, -r, r * .16, r * 2);
      c2.restore();
    }
    c2.lineWidth = r * .07; c2.strokeStyle = 'rgba(40,8,10,.55)'; c2.stroke(path);
    c2.fillStyle = 'rgba(255,255,255,.55)'; c2.beginPath(); c2.ellipse(-r * .26, -r * .38, r * .3, r * .15, -.5, 0, Math.PI * 2); c2.fill();
    c2.strokeStyle = 'rgba(255,226,140,.9)'; c2.lineWidth = r * .06; c2.beginPath(); c2.arc(r * .05, r * .1, r * .3, .2, 1.3); c2.stroke();   // vệt vàng lá
    if (s === 'b') {                 // viên nổ: vòng vàng bọc ngoài
      c2.lineWidth = r * .13; c2.strokeStyle = '#ffd66b'; c2.beginPath(); c2.arc(0, 0, r * .94, 0, Math.PI * 2); c2.stroke();
      c2.lineWidth = r * .04; c2.strokeStyle = '#7a4a10'; c2.stroke();
    }
    if (s === 'h' || s === 'v') {    // mũi tên vàng nhỏ ở hai đầu
      c2.fillStyle = '#ffe08a';
      for (const sg of [-1, 1]) { c2.save(); if (s === 'v') c2.rotate(Math.PI / 2); c2.translate(sg * r * .92, 0); c2.scale(sg, 1);
        c2.beginPath(); c2.moveTo(r * .14, 0); c2.lineTo(-r * .06, -r * .14); c2.lineTo(-r * .06, r * .14); c2.closePath(); c2.fill(); c2.restore(); }
    }
  }
  function paintThing(c2, k, r) {
    if (thingsOk && k in THING_IX) { const d = r * 2.14; c2.drawImage(THINGS, THING_IX[k] * 128, 0, 128, 128, -d / 2, -d / 2, d, d); return; }
    if (k in VAT_IX) {
      const d = r * 2.14, i = VAT_IX[k]; if (vatOk) { c2.drawImage(VAT, i * 128, 0, 128, 128, -d / 2, -d / 2, d, d); return; }
      c2.fillStyle = i < 6 ? COL[i] : i === 8 ? '#4a200a' : '#e0b070'; c2.beginPath(); c2.roundRect(-r * .8, -r * .8, r * 1.6, r * 1.6, r * (i < 7 ? .4 : .12)); c2.fill();
      if (i < 7) { c2.fillStyle = '#d69a34'; c2.fillRect(-r * .7, -r * .95, r * 1.4, r * .4); }
    } else if (k === 'box1' || k === 'box2') {
      const two = k === 'box2';
      const gr = c2.createLinearGradient(0, -r, 0, r);
      gr.addColorStop(0, two ? '#b23046' : '#f7d27a'); gr.addColorStop(1, two ? '#5a0e1c' : '#a8701e');
      c2.fillStyle = gr; c2.beginPath(); c2.roundRect(-r * .9, -r * .9, r * 1.8, r * 1.8, r * .14); c2.fill();
      c2.fillStyle = two ? '#f2c55a' : '#9b1d2e';
      c2.fillRect(-r * .14, -r * .9, r * .28, r * 1.8); c2.fillRect(-r * .9, -r * .14, r * 1.8, r * .28);
      c2.beginPath(); c2.ellipse(-r * .22, -r * .2, r * .22, r * .12, .6, 0, Math.PI * 2); c2.ellipse(r * .22, -r * .2, r * .22, r * .12, -.6, 0, Math.PI * 2); c2.fill();
      c2.lineWidth = r * .05; c2.strokeStyle = 'rgba(30,6,6,.5)'; c2.strokeRect(-r * .9, -r * .9, r * 1.8, r * 1.8);
    } else if (k === 'choc') {
      const gr = c2.createLinearGradient(0, -r, 0, r);
      gr.addColorStop(0, '#6e3a1e'); gr.addColorStop(1, '#2a1006');
      c2.fillStyle = gr; c2.beginPath(); c2.roundRect(-r * .96, -r * .96, r * 1.92, r * 1.92, r * .12); c2.fill();
      c2.strokeStyle = 'rgba(0,0,0,.45)'; c2.lineWidth = r * .07;
      c2.beginPath(); c2.moveTo(0, -r * .9); c2.lineTo(0, r * .9); c2.moveTo(-r * .9, 0); c2.lineTo(r * .9, 0); c2.stroke();
      c2.strokeStyle = 'rgba(255,200,150,.18)'; c2.lineWidth = r * .04;
      for (const [x, y] of [[-.48, -.48], [.48, -.48], [-.48, .48], [.48, .48]]) c2.strokeRect((x - .38) * r, (y - .38) * r, r * .76, r * .76);
    } else if (k === 'drop') {         // hạt cacao
      const gr = c2.createLinearGradient(-r, 0, r, 0);
      gr.addColorStop(0, '#5a2a10'); gr.addColorStop(.45, '#c8783e'); gr.addColorStop(1, '#4a200a');
      c2.fillStyle = gr; c2.beginPath(); c2.ellipse(0, r * .05, r * .56, r * .86, 0, 0, Math.PI * 2); c2.fill();
      c2.strokeStyle = 'rgba(40,12,4,.6)'; c2.lineWidth = r * .05;
      for (const x of [-.28, 0, .28]) { c2.beginPath(); c2.moveTo(x * r, -r * .7); c2.quadraticCurveTo(x * r * 1.3, 0, x * r, r * .82); c2.stroke(); }
      c2.fillStyle = '#ffd66b'; c2.beginPath(); c2.moveTo(0, -r * .95); c2.lineTo(r * .16, -r * .7); c2.lineTo(0, -r * .58); c2.lineTo(-r * .16, -r * .7); c2.closePath(); c2.fill();
    } else if (k === 'ice1' || k === 'ice2') {
      const two = k === 'ice2';
      c2.fillStyle = two ? 'rgba(200,238,255,.5)' : 'rgba(200,238,255,.32)';
      c2.beginPath(); c2.roundRect(-r * .95, -r * .95, r * 1.9, r * 1.9, r * .2); c2.fill();
      c2.strokeStyle = 'rgba(235,250,255,.9)'; c2.lineWidth = r * .07; c2.stroke();
      c2.strokeStyle = 'rgba(255,255,255,.7)'; c2.lineWidth = r * .04;
      c2.beginPath(); c2.moveTo(-r * .6, -r * .75); c2.lineTo(-r * .2, -r * .3); c2.moveTo(r * .45, r * .3); c2.lineTo(r * .7, r * .7); c2.stroke();
      if (two) { c2.beginPath(); c2.roundRect(-r * .78, -r * .78, r * 1.56, r * 1.56, r * .14); c2.stroke(); }
    } else if (k === 'cream') {
      c2.fillStyle = '#f6dfc2'; c2.beginPath(); c2.roundRect(-r * .9, -r * .7, r * 1.8, r * 1.4, r * .3); c2.fill();
      c2.fillStyle = '#fff6ea'; c2.beginPath(); c2.ellipse(-r * .2, -r * .25, r * .5, r * .2, 0, 0, Math.PI * 2); c2.fill();
    } else if (k === 'star') {
      c2.fillStyle = '#f2c55a'; c2.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .42 : r * .95; i ? c2.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c2.moveTo(Math.cos(a) * d, Math.sin(a) * d); }
      c2.closePath(); c2.fill();
    }
  }
  function sprite(key, size, paint) {
    const id = key + '@' + size;
    if (sprites[id]) return sprites[id];
    const c = document.createElement('canvas'), px = Math.ceil(size * dpr);
    c.width = c.height = px;
    const c2 = c.getContext('2d');
    c2.setTransform(dpr, 0, 0, dpr, size / 2 * dpr, size / 2 * dpr);
    paint(c2, size / 2 * .92);
    return (sprites[id] = c);
  }
  const spriteOf = (cell, size) => {
    if (!cell) return null;
    if (cell.k === 'p') return sprite('p' + cell.c + cell.s, size, (c2, r) => paintPiece(c2, cell.c, cell.s, r));
    const k = cell.k === 'box' ? 'box' + Math.max(1, Math.min(2, cell.hp)) : cell.k === 'd' ? 'drop' : cell.k === 'hu' ? 'hu' + cell.c : cell.k === 'quy' ? 'quy' + Math.max(1, Math.min(2, cell.hp)) : cell.k;
    return sprite(k, size, (c2, r) => paintThing(c2, k, r));
  };
  const thingSprite = (k, size) => sprite(k, size, (c2, r) => paintThing(c2, k, r));

  /* ---------- bố cục ---------- */
  function layout() {
    const wrap = $('boardWrap');
    const availH = Math.max(200, wrap.clientHeight - 6);
    CELL = Math.floor(Math.min(432 / g.W, availH / g.H, g.cd ? 72 : 999));
    cv.width = g.W * CELL * dpr; cv.height = g.H * CELL * dpr;
    cv.style.width = g.W * CELL + 'px'; cv.style.height = g.H * CELL + 'px';
    sprites = {}; J.resize(CELL, g.W, g.H, cv, doCao()); if (ht) { ht.bay.fill(0); veSo(); } warm();
  }
  // hình để đập vỡ: đúng viên / vật cản đang nằm ở ô đó
  function art(c, hit) {
    const cell = hit ? (c.k === 'ice' ? null : disp[c.y][c.x]) : disp[c.y][c.x] && disp[c.y][c.x].k !== 'p' ? disp[c.y][c.x] : c.c >= 0 || c.s === 'r' ? {k: 'p', c: c.c, s: c.s === 'r' ? 'r' : c.s === 'b' ? 'b' : ''} : null;
    if (hit && c.k === 'ice') return {spr: thingSprite('ice1', CELL), id: 'ice1', con: disp[c.y][c.x] && disp[c.y][c.x].i > 1};      // con: còn lớp nữa
    return cell ? {spr: spriteOf(cell, CELL), id: artId(cell), con: (cell.k === 'box' || cell.k === 'quy') && cell.hp > 1} : null;
  }

  /* ---------- diễn hoạt các bước luật trả về ---------- */
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const dur = ms => calm() ? Math.min(ms, 120) : ms;
  const key = (x, y) => y * 64 + x;

  const LV = window.LumaLive, goi = () => JSON.parse(JSON.stringify(g, (k, v) => k === 'undo' || k === 'history' ? undefined : v));      // cho bạn bè xem (kit/live.js)
  function play(steps) { if (g.gio) ht.cho = steps.reduce((t, s) => t + (s.giay || 0), 0); xongBai(steps.find(s => s.t === 'clear')); danhDau(steps); if (LV && LV.on) LV.ev({steps, g: goi()}); queue.push(...steps); busy = true; if (!anim) next(); }

  function next() {
    const s = queue.shift();
    if (!s) { anim = null; busy = false; hud(); if (endStep) { buffered = null; showEnd(); } else if (toiMay()) { buffered = null; henMay(); } else playBuffered(); return; }
    nhipMua(s); const now = gio();
    if (s.t === 'swap') { ht.tl--; anim = {kind: 'swap', a: s.a, b: s.b, t0: now, dur: dur(150), from: swapFrom}; swapFrom = 0; Snd('swap'); }
    else if (s.t === 'clear') {
      const set = new Set(s.cleared.map(c => key(c.x, c.y)));
      if (calm()) { anim = {kind: 'clear', set, t0: now, dur: dur(s.combo ? 320 : 210), step: s}; clearFx(s); if (s.score && !g.tiem && !g.cd && !g.ham) popPoints(s); }
      else {
        const bay = chonBay(s), pl = J.plan(s, art, bay.nguyen); anim = {kind: 'clear', set, t0: now, dur: pl.dur, step: s, pl};
        thaBay(bay, pl, now);
        if (s.score && !g.tiem && !g.cd && !g.ham) setTimeout(() => popPoints(s), pl.main);
        if (s.chot) { const c = tamVo(s.cleared); J.at(Math.max(0, pl.main - 20), () => quyetDinh(c[0], c[1])); }
      }
      if (!ht.mua) Sac(Math.min(1, .62 + .1 * (s.chain || 1) + (s.combo ? .2 : 0)), 180);
      congDiem(s.score, anim.pl ? anim.pl.main : 0); if (s.giay || s.qua) congThem(s);
      if (calm()) thuNgay(s);
      if (s.chain >= 3 && !s.bonus) cheer(s.chain);
      if (s.fired.length && calm()) buzz(s.combo ? 40 : s.fired.some(f => f.s === 'b' || f.s === 'r') ? 25 : 15);
    } else if (s.t === 'fall') {
      disp = s.board;
      const origin = new Map(), spawnN = {};
      for (const m of s.moves) {
        if (m.spawn) { spawnN[m.tx] = (spawnN[m.tx] || 0) + 1; origin.set(key(m.tx, m.ty), m.pop ? {x: m.tx, y: m.ty, pop: true} : {x: m.tx, y: -spawnN[m.tx]}); continue; }
        const o = origin.get(key(m.fx, m.fy)) || {x: m.fx, y: m.fy};
        origin.delete(key(m.fx, m.fy));
        origin.set(key(m.tx, m.ty), o);
      }
      let far = 0;
      const off = new Map();
      for (const [k, o] of origin) {
        const x = k % 64, y = Math.floor(k / 64);
        off.set(k, {dx: o.x - x, dy: o.y - y, pop: !!o.pop});
        far = Math.max(far, Math.abs(o.y - y), Math.abs(o.x - x));
      }
      anim = {kind: 'fall', off, t0: now, dur: dur(Math.min(460, 110 + far * 55))};
      if (!calm()) {                                               // mỗi viên rơi theo trọng lực, viên dưới đi trước, cột lệch nhịp nhau
        const jit = Array.from({length: g.W}, () => Math.random() * 24), rank = {}; let end = 0;
        const from = [...off].filter(([, o]) => !o.pop && o.dy <= -1 && Number.isInteger(o.dy)).map(([k, o]) => [(Math.floor(k / 64) + o.dy) * 64 + k % 64 + o.dx, k]);
        from.sort((a, b) => b[1] - a[1]).forEach(([a, b]) => J.moved(a, b));
        for (const [k, o] of [...off].sort((a, b) => b[0] - a[0])) {
          const x = k % 64; rank[x] = (rank[x] || 0) + 1; o.d = Math.hypot(o.dx, o.dy);
          o.at = o.pop ? 0 : jit[x] + rank[x] * 11; o.end = o.at + (o.pop ? 160 : 112 * Math.sqrt(o.d)); end = Math.max(end, o.end);
        }
        anim.dur = end + 45; anim.heavy = true;
      }
      if (s.chot && !calm()) { const c = tamVo(s.outs); J.at(60, () => quyetDinh(c[0], c[1])); }
      if (s.outs && s.outs.length) { congDiem(M.PTS.drop * s.outs.length, 0); thuCacao(s.outs, now); Snd('drop'); s.outs.forEach(o => addFx({kind: 'glow', x: o.x, y: o.y, dur: 600, c: '255,214,107'})); }
    } else if (s.t === 'bonus' && !calm()) muaBan(s, now);
    else if (s.t === 'choc' || s.t === 'shuffle' || s.t === 'bonus') {
      const tu = s.t === 'choc' && [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [s.x + i, s.y + j]).find(([x, y]) => disp[y] && disp[y][x] && disp[y][x].k === 'choc'), cu = s.t === 'choc' && disp[s.y][s.x];
      disp = s.board;
      if (s.t === 'shuffle') { toast('Xáo bàn'); Snd('shuffle'); }
      if (s.t === 'choc') { Snd('ooze'); const i = dich('choc'); if (i >= 0) { ht.left[i]++; veSo(); } }
      if (s.t === 'bonus') {
        toast('Mưa Bonbon!'); Snd('rain'); congDiem(M.PTS.bonus * s.turned.length, 0); ht.mua = 1; hud(true);
        if (!calm()) for (let i = 0; i < 70; i++) parts.push({x: Math.random() * g.W * CELL, y: -10 - Math.random() * 200, vx: (Math.random() - .5) * .6, vy: 2 + Math.random() * 3, g: .04, r: 2 + Math.random() * 2.5, life: 1.6, c: Math.random() < .5 ? '#ffd66b' : '#fff3d0'});
      }
      anim = {kind: 'pulse', which: s.t, t0: now, dur: dur(s.t === 'bonus' ? 600 : tu && !calm() ? 460 : 300), cells: s.t === 'choc' ? [[s.x, s.y]] : null, tu, cu};
    } else if (s.t === 'giao') { giaoXong(s, now); next(); }
    else if (s.t === 'khach') khachMoi(s, now);
    else if (s.t === 'dao') daoSau(s, now);
    else if (g.cd && s.t === 'lose') { toast(s.reason === 'stuck' ? 'Kẹt rồi, hoàn tác thử lại' : 'Hết nước rồi, hoàn tác thử lại', 0, 2600); Snd('bad'); next(); }
    else if (s.t === 'win' || s.t === 'lose') { endStep = s; next(); }
    else next();
  }

  function finishAnim() {
    const a = anim;
    if (a.kind === 'swap') { const t = disp[a.a[1]][a.a[0]]; disp[a.a[1]][a.a[0]] = disp[a.b[1]][a.b[0]]; disp[a.b[1]][a.b[0]] = t; }
    else if (a.kind === 'clear') {
      if (a.step.cream && cream) { thuKem(cream, a.step.cream); creamFx(cream, a.step.cream); }
      disp = a.step.board; if (a.step.cream) cream = a.step.cream; hud(true);
      if (a.step.born.length) { Snd('born'); a.step.born.forEach(b => a.pl ? J.pop(b.x, b.y) : addFx({kind: 'glow', x: b.x, y: b.y, dur: 480, c: '255,226,140'})); }
    } else if (a.kind === 'dao') Snd('land');
    else if (a.kind === 'fall') { if (a.heavy) settleLand(a, 1e9); else Snd('land'); }
    if (a.kind === 'mua') { disp = a.step.board; for (let j = a.toi; j < a.n; j++) a.trung(j); }
    if (a.kind === 'bad') { anim = null; busy = false; return; }
    next();
  }

  /* ---------- cao trào: cú quyết định, Mưa Bonbon ---------- */
  const tamVo = ds => ds.length ? [ds.reduce((a, c) => a + c.x, 0) / ds.length, ds.reduce((a, c) => a + c.y, 0) / ds.length] : [(g.W - 1) / 2, (g.H - 1) / 2];
  // tìm bước làm xong mục tiêu cuối cùng của ván thắng, tính trước khi diễn
  const DEM_CON = {cream: 1, choc: 1, hu: 1, quy: 1};             // mục tiêu đếm số còn lại trên bàn
  function danhDau(steps) {
    if (!g.won || !ht) return;
    if (g.cd) { const c = steps.filter(s => s.t === 'clear').pop(); if (c) c.chot = true; return; }
    const G = mt(), left = ht.left.slice(); let tong = ht.tong;
    const xong = () => G.every((o, i) => o.k === 'score' ? tong >= o.need : left[i] <= 0); if (xong()) return;
    for (const s of steps) {
      if (s.t === 'bonus' || s.bonus) return;
      if (s.t === 'clear') tong += s.score;
      if (s.t === 'fall' && s.outs) tong += M.PTS.drop * s.outs.length;
      G.forEach((o, i) => {
        if (o.k === 'collect' && s.t === 'clear') left[i] -= s.cleared.filter((c, j) => c.c === o.c && !(s.combo && j < 2)).length;
        else if (o.k === 'choc') left[i] += s.t === 'choc' ? 1 : s.t === 'clear' ? -s.hits.filter(h => h.k === 'choc').length : 0;
        else if (o.k === 'hu' || o.k === 'quy') left[i] -= s.t === 'clear' ? s.hits.filter(h => h.k === o.k && !h.con).length : 0;
        else if (o.k === 'cream' && s.cream) left[i] = s.cream.reduce((n, r) => n + r.reduce((a, b) => a + b, 0), 0);
        else if (o.k === 'drops' && s.outs) left[i] -= s.outs.length;
      });
      if (xong()) { if (s.t === 'clear' || s.t === 'fall') s.chot = true; return; }
    }
  }
  function quyetDinh(x, y) {                          // chậm lại nửa giây, bàn tối đi, rồi bùng sáng và đèn phòng bật lại
    const h = ht; J.toc(.28); J.toiBan(.5, 150); if (window.BonbonSound) BonbonSound.dip(.2, 900); Snd('tu', {dur: 480});
    setTimeout(() => { if (h !== ht) return; if (!h.mua) J.toc(1); J.bung(x, y); Snd('quyet'); buzz([25, 30, 70]); thaCang();
      $('sang').animate([{opacity: 0}, {opacity: 1, offset: .18}, {opacity: 0}], {duration: 900, easing: 'ease-out'}); }, 500);
  }
  /* Mưa Bonbon: từng lượt dư bay từ số lượt xuống bàn, nhanh dần. Cả phần diễn không quá MUA_MAX (giờ thật) dù dư bao nhiêu lượt. */
  const MUA_MAX = 3900;
  function batMua() { if (ht.mua) return; ht.mua = performance.now(); ht.luot = g.movesLeftAtWin; thaCang(); Sac(1, 250); }
  function muaBan(s, now) {
    batMua(); toast('Mưa Bonbon!'); Snd('rain');
    const n = s.turned.length, h = ht, du = g.movesLeftAtWin, gap = []; let t = 260, sum = 0;
    for (let i = 0; i < n; i++) { gap.push(Math.max(34, 170 * Math.pow(.87, i))); sum += gap[i]; }
    const ep = Math.min(1, 1150 / sum), p = tamCua($('moves')), a = anim = {kind: 'mua', step: s, n, toi: 0, t0: now, dur: 0};
    a.trung = j => {
      if (h !== ht || j < a.toi) return; a.toi = j + 1; const c = s.turned[j], phan = Math.floor(du * (j + 1) / n) - Math.floor(du * j / n);
      if (disp !== s.board) disp[c.y][c.x] = s.board[c.y][c.x];
      h.luot -= phan; congDiem(M.PTS.bonus * phan, 0); hud(true); J.pop(c.x, c.y); Snd('ban', {n: j}); if (j % 3 === 0) buzz(8);
    };
    disp = disp.map(r => r.slice()); const spr = thingSprite('star', CELL);
    s.turned.forEach((c, j) => {
      J.fly({spr, x: p.x / CELL - .5, y: p.y / CELL - .5, tx: (c.x + .5) * CELL, ty: (c.y + .5) * CELL, tu: now + t, di: now + t, dur: 300, s0: 24, s1: CELL * .7, rgb: [255, 214, 107], xong: () => { if (anim === a) a.trung(j); }});
      t += gap[j] * ep;
    });
    a.dur = t + 300 + 170;
  }
  // các bước nổ sau đó: ước lượng phần còn lại rồi tăng tốc cho vừa giờ, chỉ tăng chứ không giảm
  function nhipMua(s) {
    if (!g.won || calm()) return; if (s.bonus) batMua(); if (!ht.mua || s.t === 'bonus') return;
    const con = MUA_MAX - 250 - (performance.now() - ht.mua), uoc = [s, ...queue].reduce((n, q) => n + (q.t === 'clear' ? 520 : q.t === 'fall' ? 440 : 0), 0);
    J.toc(Math.max(J.tocDo, Math.min(2.6, uoc / Math.max(150, con))));
  }
  // chạm lúc đang mưa, hoặc hết giờ: về thẳng bàn cuối và kết quả
  function ketMua() {
    const w = queue.find(q => q.t === 'win'); if (!w || !ht.mua) return;
    queue = []; anim = null; busy = false; buffered = null; J.xa(); disp = M.snap(g); cream = g.cream.map(r => r.slice());
    J.bung((g.W - 1) / 2, (g.H - 1) / 2, true); Snd('bomb'); endStep = w; ht.xongMua = performance.now() - ht.mua; hud(); showEnd(true);
  }
  $('stage').addEventListener('pointerdown', e => { if (ht && ht.mua && busy && !window.LumaXem && performance.now() - ht.mua > 350 && !e.target.closest('a,button')) ketMua(); }, true);

  /* ---------- năm lượt cuối ---------- */
  const CANG = 5; let timN = 0, timT = 0;
  function thaCang() { Sac(1, 300, 1); $('toi').style.opacity = 0; $('moves').parentNode.classList.remove('low'); document.querySelectorAll('.goal.gan').forEach(e => e.classList.remove('gan')); }
  const ganXong = (o, i) => { const left = o.k === 'score' ? o.need - g.score : ht.left[i]; return left > 0 && left <= (DEM_CON[o.k] ? 3 : Math.max(1, o.need * .15)); };
  function veCang() {                                 // đang diễn nước quyết định thì giữ nguyên, không lộ kết quả
    if (busy && g.over) return; if (g.won || g.cd) return thaCang();
    if (g.gio) { $('toi').style.opacity = 0; return; }
    const n = g.dau ? D.con(g, 0) : (g.tiem || g.ham) && busy ? ht.tl : g.moves, on = n <= CANG; $('moves').parentNode.classList.toggle('low', on);
    $('toi').style.opacity = on ? (.25 + .75 * (CANG - n) / CANG).toFixed(2) : 0;
    if (!busy && !g.tiem && !g.dau && !g.ham) mt().forEach((o, i) => { const el = $('goals').children[i]; if (el) el.classList.toggle('gan', on && !g.over && ganXong(o, i)); });
  }
  setInterval(() => {                                 // tim đập khi đang nghĩ, tối đa 8 nhịp mỗi nước rồi im
    if (!g || g.over || busy || g.cd || g.dau || g.moves > CANG || timN >= 8 || window.LumaXem || document.hidden || !$('ovl').hidden) return;
    const t = performance.now(); if (t - timT < 700 + g.moves * 90) return; timT = t; timN++; Snd('tim');
    if (!calm()) $('moves').animate([{transform: 'scale(1)'}, {transform: 'scale(1.09)', offset: .2}, {transform: 'scale(1)', offset: .42}, {transform: 'scale(1.05)', offset: .58}, {transform: 'scale(1)'}], {duration: 560, easing: 'ease-out'});
  }, 90);

  function settleLand(a, t) { for (const [k, o] of a.off) if (!o.hit && !o.pop && t >= o.end) { o.hit = true; J.land(k % 64, Math.floor(k / 64), o.d); } }
  let swapFrom = 0;
  // vuốt sẵn nước kế tiếp trong lúc kẹo còn rơi: chờ bàn yên rồi đi luôn, viên đã đổi khác thì bỏ
  const same = (p, c) => { const o = disp[p[1]][p[0]]; return o && c && o.k === c.k && o.c === c.c && o.s === c.s; };
  function playBuffered() {
    const b = buffered; buffered = null;
    if (!b || g.over || gio() - b.t > 2500 || !same(b.a, b.ca) || !same(b.b, b.cb)) return;
    const r = diNuoc(b.a, b.b); if (!r.ok) return; ghi();
    lastAct = gio(); hintMove = null; sel = null; play(r.steps); hud(true);
  }

  /* ---------- vẽ ---------- */
  function draw(now) { render(); if (DO) doNhip(now); requestAnimationFrame(draw); }
  // ?fps=1: số đo cho điện thoại thật. Dòng 1 là giây vừa qua, dòng 2 là từ lúc mở (bỏ 3 giây đầu và lúc trang bị ẩn)
  const DO = Q.has('fps'), nhip = {truoc: 0, giay: 0, s: [], all: [], tu: performance.now()};
  function doNhip(now) {
    const n = nhip, d = now - n.truoc; n.truoc = now; if (document.hidden || d <= 0 || d > 1000) return;
    n.s.push(d); if (now - n.tu > 3000) { n.all.push(d); if (n.all.length > 36000) n.all.shift(); }
    if (now - n.giay < 1000) return; n.giay = now;
    const so = a => { if (!a.length) return '…'; const b = a.slice().sort((x, y) => x - y), t = b.reduce((x, y) => x + y, 0); return (1000 * b.length / t).toFixed(0) + ' fps · 95% ' + b[Math.floor(b.length * .95)].toFixed(0) + ' ms · lâu nhất ' + b[b.length - 1].toFixed(0) + ' ms'; };
    const el = $('fps'); el.hidden = false; el.textContent = so(n.s) + '\ncả buổi ' + so(n.all) + '\nđồ họa ' + LumaGfx.tier() + ' · bàn ' + cv.width + 'px'; n.s = [];
  }
  function render() {
    if (ht && ht.mua && busy && !calm() && performance.now() - ht.mua > MUA_MAX) ketMua();
    const now = gio(); if (!calm()) J.draw(now); chayDiem(now);
    if (anim && anim.heavy) settleLand(anim, now - anim.t0);
    if (anim && now - anim.t0 >= anim.dur) finishAnim();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!g) return;
    const C = CELL;
    // nền ô (bàn cờ sô-cô-la) + lớp kem; lớp vừa bị quệt trượt đi từ trái sang
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
      if (!g.mask[y][x]) continue;
      ctx.fillStyle = (x + y) % 2 ? 'rgba(20,4,8,.62)' : 'rgba(44,12,18,.62)';
      ctx.beginPath(); ctx.roundRect(x * C + 1, y * C + 1, C - 2, C - 2, 7); ctx.fill();
      const cr = cream ? cream[y][x] : 0, vq = quet.get(key(x, y));
      if (vq) {
        const q = (now - vq.t) / 320; if (q >= 1) quet.delete(key(x, y));
        else { const m = ease(Math.max(0, q)) * C; ctx.save(); ctx.beginPath(); ctx.rect(x * C + m, y * C, C - m, C); ctx.clip(); ctx.globalAlpha = .9; ctx.drawImage(thingSprite('cream', C), x * C + m * .25, y * C, C, C); ctx.restore(); ctx.globalAlpha = 1; }
      }
      if (cr) {
        if (thingsOk) { ctx.globalAlpha = cr > 1 ? .9 : .45; ctx.drawImage(thingSprite('cream', C), x * C, y * C, C, C); ctx.globalAlpha = 1; }
        else {
          ctx.fillStyle = cr > 1 ? 'rgba(246,223,194,.62)' : 'rgba(246,223,194,.34)';
          ctx.beginPath(); ctx.roundRect(x * C + 3, y * C + 3, C - 6, C - 6, 8); ctx.fill();
        }
      }
    }
    const p = anim ? Math.max(0, Math.min(1, (now - anim.t0) / anim.dur)) : 1;
    const hintOn = !busy && !g.over && ((hintMove && (now - lastAct > 4500 || hintMove.forced)) || bai), chi = hintOn ? hintMove || bai : null;
    const live = !calm(), u = anim ? now - anim.t0 : 0, top = [], lap = [], song = live && !busy && LumaGfx.tier() !== 'nhe';
    const blit = (cell, spr, cx, cy, s, sx, sy, rot, white) => {
      ctx.save(); ctx.translate(cx, cy + s * (1 - sy) / 2); if (rot) ctx.rotate(rot); ctx.scale(sx, sy);
      ctx.drawImage(spr, -s / 2, -s / 2, s, s);
      if (cell.k === 'p' && cell.i) ctx.drawImage(thingSprite(cell.i > 1 ? 'ice2' : 'ice1', C), -s / 2, -s / 2, s, s);
      if (white > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= white; ctx.drawImage(spr, -s / 2, -s / 2, s, s); }
      ctx.restore();
    };
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
      const cell = disp[y][x];
      if (!cell) continue;
      let dx = 0, dy = 0, sc = 1, al = 1, sx = 1, sy = 1, rot = 0, white = 0, lift = false;
      if (anim) {
        if (anim.kind === 'swap' || anim.kind === 'bad') {
          const [a, b] = [anim.a, anim.b], q = anim.kind === 'bad' ? (live ? Math.max(Math.sin(Math.PI * Math.min(1, p * 1.5)) * .38, 0) - (p > .667 ? Math.sin((p - .667) * 3 * Math.PI) * .07 : 0) : Math.sin(Math.PI * p) * .45) : (anim.from || 0) + (1 - (anim.from || 0)) * (live ? 1 - Math.pow(1 - p, 2.4) : ease(p));
          if (x === a[0] && y === a[1]) { dx = (b[0] - a[0]) * q; dy = (b[1] - a[1]) * q; sc = live ? 1.05 + .11 * Math.sin(Math.PI * p) : 1.08; lift = live; }
          else if (x === b[0] && y === b[1]) { dx = (a[0] - b[0]) * q; dy = (a[1] - b[1]) * q; }
        } else if (anim.pl && anim.set.has(key(x, y))) {            // lấy đà: co lại, phồng lên trắng nóng rồi vỡ
          const k = key(x, y), v = u - anim.pl.at.get(k), to = anim.pl.gather.get(k);
          if (anim.pl.hide.has(k)) continue;
          if (to) { if (v >= 130) continue; if (v > 0) { const q = Math.pow(v / 130, 1.8); dx = (to[0] - x) * q; dy = (to[1] - y) * q; sc = 1 - .45 * q; white = q * .8; lift = true; } else sc = 1 + .08 * Math.max(0, 1 + v / 60); }
          else { if (v >= 0) continue; if (v > -90) { const q = 1 + v / 90; sc = q < .45 ? 1 - .1 * q / .45 : .9 + .3 * (q - .45) / .55; white = q * .9; } }
        } else if (anim.kind === 'clear' && !anim.pl && anim.set.has(key(x, y))) { sc = 1 + .25 * p - 1.25 * p * p; al = 1 - p; if (sc <= 0) continue; }
        else if (anim.kind === 'fall') {
          const o = anim.off.get(key(x, y));
          if (o && anim.heavy) { if (cell.k === 'd' && !o.pop) { const v = Math.max(0, Math.min(1, (u - o.at) / (o.end - o.at))); rot = (o.dx ? -o.dx * 1.4 : ((x + y) % 2 ? .5 : -.5)) * Math.sin(Math.PI * v); }      // hạt cacao lăn
            if (o.pop) sc = Math.min(1, u / 160); else { const v = Math.max(0, Math.min(1, (u - o.at) / (o.end - o.at))), q = v * v; dx = o.dx * (1 - q); dy = o.dy * (1 - q); if (v > 0 && v < 1) { const st = Math.min(.16, v * o.d * .035); sy = 1 + st; sx = 1 - st * .6; } } }
          else if (o) { if (o.pop) sc = p; else { const q = p * p; dx = o.dx * (1 - q); dy = o.dy * (1 - q); } }
        } else if (anim.kind === 'dao') dy = anim.k * (1 - ease(p));
        else if (anim.kind === 'pulse') {
          if (anim.which === 'shuffle') sc = 1 - .3 * Math.sin(Math.PI * p);
          else if (live && anim.tu && anim.tu[0] === x && anim.tu[1] === y) { const q = Math.sin(Math.PI * Math.min(1, p / .55)); sx = 1 + .14 * q; sy = 1 + .14 * q; }      // phồng lên rồi tràn sang ô bên
          else if (anim.cells && anim.cells.some(c => c[0] === x && c[1] === y)) {
            if (!live || !anim.tu) sc = .4 + .6 * p;
            else { const q = ease(Math.max(0, Math.min(1, (p - .3) / .6))), ux = anim.tu[0] - x, uy = anim.tu[1] - y; if (anim.cu && q < .9) ctx.drawImage(spriteOf(anim.cu, C), x * C, y * C, C, C); if (q <= 0) continue; if (ux) { sx = q; dx = ux * (1 - q) / 2; } else { sy = q; dy = uy * (1 - q) / 2 - (1 - q) / 2; } }
          }
          else if (anim.which === 'bonus' && cell.s) sc = 1 + .2 * Math.sin(Math.PI * p * 2);
        }
      }
      if (hintOn && [chi.a, chi.b].some(h => h[0] === x && h[1] === y)) sc *= 1 + .09 * Math.sin(now / 140);
      if (sel && sel[0] === x && sel[1] === y && !busy) sc *= 1.1 + .04 * Math.sin(now / 120);
      if (live) {
        const falling = anim && anim.heavy && anim.off.get(key(x, y));
        if (!falling || falling.hit || u >= falling.end) { const w = J.shape(x, y, now); sx *= w[0]; sy *= w[1]; sc *= w[2]; }
        const ps = J.push(x, y, now); dx += ps[0]; dy += ps[1];
        const h = drag || back;
        if (h && !busy) {
          const k = drag ? 1 : Math.exp(-(now - back.t0) / 70) * Math.cos((now - back.t0) / 38);
          if (back && !drag && now - back.t0 > 380) back = null;
          else if (h.p[0] === x && h.p[1] === y) { dx += h.dx * k; dy += h.dy * k; rot = h.dx * .32 * k; sc *= 1 + .1 * (drag ? Math.min(1, (now - drag.t0) / 80) : Math.max(0, k)); lift = true; }
          else if (h.n && h.n[0] === x && h.n[1] === y) { dx -= h.dx * .55 * k; dy -= h.dy * .55 * k; }
        }
      }
            if (song && cell.s && !lift && !sel) {                       // viên đặc biệt lúc nằm yên: xé rướn theo hướng nổ, nổ phập phồng, Cầu vồng lắc và đổi sắc; hai viên cạnh nhau hút về nhau
        const w = now / 1000 + (x * 7 + y * 3) * .37, s1 = Math.sin(w * 3.1);
        if (cell.s === 'h') sx *= 1 + .035 * s1; else if (cell.s === 'v') sy *= 1 + .035 * s1; else if (cell.s === 'b') sc *= 1 + .045 * s1; else { rot += .16 * Math.sin(w * 1.7); }
        for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = disp[y + j] && disp[y + j][x + i]; if (o && o.k === 'p' && o.s && !o.i && !cell.i) { const k = .075 * Math.max(0, Math.sin(now / 260)); dx += i * k; dy += j * k; } }
        lap.push([cell.s, x + dx, y + dy, w]);
      }
      const cx = (x + dx + .5) * C, cy = (y + dy + .5) * C;
      if (cy < -C) continue;
      const spr = spriteOf(cell, C);
      ctx.globalAlpha = al;
      const s = C * sc;
      if (lift) top.push([cell, spr, cx, cy, s, sx, sy, rot, white]);
      else if (sx !== 1 || sy !== 1 || rot || white) blit(cell, spr, cx, cy, s, sx, sy, rot, white);
      else {
        ctx.drawImage(spr, cx - s / 2, cy - s / 2, s, s);
        if (cell.k === 'p' && cell.i) ctx.drawImage(thingSprite(cell.i > 1 ? 'ice2' : 'ice1', C), cx - s / 2, cy - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }
    if (anim && anim.kind === 'dao') anim.cu.forEach((h, y) => h.forEach((c, x) => { if (c) ctx.drawImage(spriteOf(c, C), x * C, (y - anim.k * ease(p)) * C, C, C); }));      // hàng trên trôi khỏi bàn
    if (lap.length) veLap(lap);
    for (const t of top) blit(...t);                                // viên đang cầm / đang bay nằm trên các viên khác
    if (live) {
      drawGlint(now);
      const dk = J.dim(now); if (dk > 0) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(12,2,6,' + dk + ')'; ctx.fillRect(0, 0, g.W * C, g.H * C); ctx.globalCompositeOperation = 'source-over'; }
      if (buffered) { const t = .55 + .3 * Math.sin(now / 90); ctx.strokeStyle = 'rgba(255,226,140,' + t + ')'; ctx.lineWidth = 2; for (const q of [buffered.a, buffered.b]) { ctx.beginPath(); ctx.roundRect(q[0] * C + 3, q[1] * C + 3, C - 6, C - 6, 9); ctx.stroke(); } }
    }
    // vòng chọn
    if (sel && !busy) {
      ctx.strokeStyle = 'rgba(255,226,140,.95)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(sel[0] * C + 2, sel[1] * C + 2, C - 4, C - 4, 9); ctx.stroke();
    }
    drawFx(now);
    // hạt vụn
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.life -= 1 / 60; if (q.life <= 0) { parts.splice(i, 1); continue; }
      q.x += q.vx; q.y += q.vy; q.vy += q.g === undefined ? .25 : q.g;
      ctx.globalAlpha = Math.min(1, q.life * 2); ctx.fillStyle = q.c;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // dấu sáng của viên đặc biệt: vệt chạy theo hướng xé, quầng đỏ cam của viên nổ, quầng đổi sắc của Cầu vồng
  function veLap(lap) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [s, x, y, w] of lap) {
      const X = (x + .5) * CELL, Y = (y + .5) * CELL;
      if (s === 'h' || s === 'v') {
        const q = (w * .8) % 1.6; if (q > 1) continue; const a = Math.sin(Math.PI * q) * .85;
        for (const d of [-1, 1]) { const e = d * q * CELL * .62, r = CELL * .17; ctx.globalAlpha = a; ctx.drawImage(J.glow([255, 236, 170]), s === 'h' ? X + e - r * 1.8 : X - r * .7, s === 'h' ? Y - r * .7 : Y + e - r * 1.8, s === 'h' ? r * 3.6 : r * 1.4, s === 'h' ? r * 1.4 : r * 3.6); }
      } else { const r = CELL * (.6 + .07 * Math.sin(w * 3.1)); ctx.globalAlpha = s === 'b' ? .2 + .16 * Math.sin(w * 3.1) : .4; ctx.drawImage(J.glow(s === 'b' ? [255, 150, 60] : RAIN[Math.floor(w * 1.6) % 6].split(',').map(Number)), X - r, Y - r, r * 2, r * 2); }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  /* ---------- dạy bằng tay chỉ ----------
   * Lần đầu gặp một thứ mới thì bàn tay làm mẫu một nước thật trên bàn, kèm một dòng chữ. Làm được là xong, thấy ba lần mà không làm theo cũng thôi. */
  const K_DAY = 'lpBonbonDay', BAI = {
    vuot: ['Vuốt để ghép ba viên giống nhau', () => true],
    db: ['Ghép viên đặc biệt để nó nổ', s => s.fired.length > 0],
    kem: ['Ghép trên lớp kem để quệt sạch', (s, c) => s.cream && s.cream.some((r, y) => r.some((v, x) => v < c.cream[y][x]))],
    bang: ['Ghép viên bị băng để phá băng', s => s.hits.some(h => h.k === 'ice')],
    hop: ['Ghép ngay cạnh hộp quà để mở', s => s.hits.some(h => h.k === 'box')],
    dat: ['Ghép cạnh sô-cô-la để đào xuống', s => s.hits.some(h => h.k === 'choc')],
    choc: ['Ghép cạnh sô-cô-la kẻo nó lan', s => s.hits.some(h => h.k === 'choc')],
    hu: ['Ghép kẹo cùng màu ngay cạnh hũ để mở', s => s.hits.some(h => h.k === 'hu')],
    quy: ['Ghép ngay cạnh bánh quy để bẻ vỡ', s => s.hits.some(h => h.k === 'quy')],
    cacao: ['Phá kẹo bên dưới cho cacao rơi', (s, c) => s.cleared.some(q => { for (let j = q.y - 1; j >= 0; j--) { const o = c.cells[j][q.x]; if (o && o.k === 'd') return true; } return false; })]
  };
  const coGi = b => { const r = new Set(['vuot']); for (const h of b) for (const c of h) { if (!c) continue; if (c.k === 'p') { if (c.s) r.add('db'); if (c.i) r.add('bang'); } else r.add(c.k === 'box' ? 'hop' : c.k === 'd' ? 'cacao' : c.k === 'hu' || c.k === 'quy' ? c.k : g.ham ? 'dat' : 'choc'); } return r; };
  let hoc = lsJ(K_DAY), bai = null, tayA = null;
  if (!hoc || typeof hoc !== 'object') {              // người đã chơi từ trước: thứ gì có trong màn đã thắng thì coi như biết rồi
    hoc = {}; const da = LEVELS.filter(l => save.levels[l.id]); if (da.length > 1) hoc.vuot = 9; if (da.length > 4) hoc.db = 9;
    for (const l of da) { const m = l.map.join(''); if (l.goals.cream) hoc.kem = 9; if (/[iI]/.test(m)) hoc.bang = 9; if (/[bB]/.test(m)) hoc.hop = 9; if (/x/.test(m)) hoc.choc = 9; if (/[mnopst]/.test(m)) hoc.hu = 9; if (/q/i.test(m)) hoc.quy = 9; if (l.goals.drops) hoc.cacao = 9; }
  }
  const thuNuoc = (a, b) => { const c = M.clone(g), r = M.swap(c, a, b); return r.ok ? r.steps.find(s => s.t === 'clear') : null; };
  function dayGi() {
    if (window.LumaXem || !g || g.over || busy || bai || g.lv.trial || g.cd || g.dau || !$('ovl').hidden || document.querySelector('.cfm:not(.out)')) return;
    const co = coGi(disp); if (cream && cream.some(r => r.some(v => v))) co.add('kem');
    for (const k of ['vuot', 'kem', 'bang', 'hop', 'choc', 'hu', 'quy', 'cacao', 'db']) {
      if (!co.has(k) || (hoc[k] || 0) >= 3) continue;
      let best = null, n = 1e9;
      for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) for (const b of [[x + 1, y], [x, y + 1]]) {
        if (!M._internal.trySwapValid(g, [x, y], b)) continue; const s = thuNuoc([x, y], b); if (!s || !BAI[k][1](s, g)) continue;
        if (s.cleared.length < n) { n = s.cleared.length; best = {a: [x, y], b}; }
      }
      if (!best) continue;
      bai = {k, a: best.a, b: best.b}; hoc[k] = (hoc[k] || 0) + 1; lsSet(K_DAY, hoc); $('day').textContent = BAI[k][0]; $('day').hidden = false; hintMove = null; veTay(); return;
    }
  }
  function veTay() {
    const t = $('tay'), p = q => { const o = boardPx(q[0] + .5, q[1] + .5); return `translate(${o.left}px,${o.top}px)`; }, A = p(bai.a), B = p(bai.b); if (tayA) tayA.cancel(); t.hidden = false; t.style.transform = B;
    if (!calm()) tayA = t.animate([{transform: A + ' scale(1.2)', opacity: 0}, {transform: A + ' scale(1.2)', opacity: 1, offset: .14}, {transform: A, opacity: 1, offset: .26}, {transform: B, opacity: 1, offset: .62}, {transform: B, opacity: 1, offset: .76}, {transform: B + ' scale(1.2)', opacity: 0}], {duration: 1900, iterations: Infinity, easing: 'ease-in-out'});
  }
  function xongBai(step) { if (!bai) return; if (step && BAI[bai.k][1](step, {cream, cells: disp})) { hoc[bai.k] = 9; lsSet(K_DAY, hoc); } bai = null; $('day').hidden = $('tay').hidden = true; if (tayA) { tayA.cancel(); tayA = null; } }
  setInterval(() => { if (bai && (!$('ovl').hidden || g.over)) xongBai(); else if (!busy && gio() - lastAct > 600) dayGi(); }, 250);

  // bàn đứng yên: thỉnh thoảng một vệt sáng lướt qua lớp men của một viên
  let glCv = null;
  function drawGlint(now) {
    if (busy || !g || LumaGfx.tier() === 'nhe') { glint = null; return; }
    if (!glint || now - glint.t0 > glint.gap) { glint = {x: Math.floor(Math.random() * g.W), y: Math.floor(Math.random() * g.H), t0: now, gap: 700 + Math.random() * 900}; }
    const p = (now - glint.t0) / 520, cell = disp[glint.y][glint.x]; if (p >= 1 || !cell || cell.k !== 'p') return;
    const n = Math.ceil(CELL * dpr); if (!glCv) glCv = document.createElement('canvas'); if (glCv.width !== n) glCv.width = glCv.height = n;
    const c = glCv.getContext('2d'), m = (p * 1.8 - .4) * n; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, n, n); c.drawImage(spriteOf(cell, CELL), 0, 0, n, n);
    c.globalCompositeOperation = 'source-in'; const gr = c.createLinearGradient(m - n * .22, 0, m + n * .22, n * .25);
    gr.addColorStop(0, 'rgba(255,250,230,0)'); gr.addColorStop(.5, 'rgba(255,250,230,.75)'); gr.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = gr; c.fillRect(0, 0, n, n);
    ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glCv, glint.x * CELL, glint.y * CELL, CELL, CELL); ctx.globalCompositeOperation = 'source-over';
  }

  function boardPx(x, y) { return {left: cv.offsetLeft + x * CELL, top: cv.offsetTop + y * CELL}; }
  function popPoints(s) {
    if (!s.cleared.length) return;
    const mx = s.cleared.reduce((a, c) => a + c.x, 0) / s.cleared.length + .5, my = s.cleared.reduce((a, c) => a + c.y, 0) / s.cleared.length + .5;
    const el = document.createElement('div'), pos = boardPx(mx, my);
    el.className = 'pts' + (s.score >= 1000 ? ' big' : ''); el.textContent = '+' + fmt(s.score); el.setAttribute('data-noi18n', '');
    el.style.left = pos.left + 'px'; el.style.top = pos.top + 'px';
    $('pop').appendChild(el); setTimeout(() => el.remove(), 950);
  }
  function cheer(chain) {
    if (window.LumaXem) LumaLive.hay(chain >= 5 ? 3 : 1);
    const words = ['', '', '', 'Ngon!', 'Tuyệt hảo!', 'Thượng hạng!'], n = Math.min(5, chain), el = $('loi');
    toast(words[n], 'k' + n, 900 + n * 100); Snd('khen', {n});
    if (calm()) return;
    el.animate([{transform: 'scale(.5)', opacity: 0}, {transform: `scale(${1 + n * .03})`, opacity: 1, offset: .55}, {transform: 'scale(1)', opacity: 1}], {duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)'});
    for (let i = 0; i < (n - 3) * 3; i++) J.dust(Math.random() * (g.W - 1), -.9, 3, 130 + n * 15);
  }
  let toastT = 0;
  function toast(t, bac, ms) {
    const el = $('loi'); el.textContent = t; el.className = 'bbToast ' + (bac || ''); el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms || 1100);
  }

  /* ---------- hiệu ứng nổ đặc biệt ---------- */
  const RAIN = ['255,110,130', '255,214,107', '110,230,170', '190,140,255', '255,170,100', '130,200,255'];
  function clearFx(s) {
    const kinds = new Set();
    for (const f of s.fired) {
      if (f.combo) {
        kinds.add('combo'); shake(9);
        const S = f.s.split('').sort().join('');
        if (S.includes('r')) { addFx({kind: 'rays', x: f.x, y: f.y, targets: s.cleared.slice(0, 40).map(c => [c.x, c.y]), dur: 520}); addFx({kind: 'ring', x: f.x, y: f.y, r: 3, dur: 520}); }
        else if (S === 'bb') addFx({kind: 'ring', x: f.x, y: f.y, r: 2.6, dur: 520, w: 1.4});
        else { const w = S.includes('b') ? 3 : 1; addFx({kind: 'beam', x: f.x, y: f.y, dir: 'h', w, dur: 460}); addFx({kind: 'beam', x: f.x, y: f.y, dir: 'v', w, dur: 460}); }
        continue;
      }
      kinds.add(f.s);
      if (f.s === 'h' || f.s === 'v') addFx({kind: 'beam', x: f.x, y: f.y, dir: f.s, w: 1, dur: 380});
      else if (f.s === 'b') { addFx({kind: 'ring', x: f.x, y: f.y, r: 1.6, dur: 420}); shake(5); }
      else if (f.s === 'r') addFx({kind: 'rays', x: f.x, y: f.y, targets: s.cleared.slice(0, 30).map(c => [c.x, c.y]), dur: 480});
    }
    if (kinds.has('combo')) Snd('combo');
    else { if (kinds.has('r')) Snd('rainbow'); if (kinds.has('b')) Snd('bomb'); if (kinds.has('h') || kinds.has('v')) Snd('line'); }
    if (!s.bonus || !kinds.size) Snd('match', {chain: s.chain || 1});
    const hk = new Set(s.hits.map(h => h.k));
    for (const k of hk) Snd(k);
    if (!calm()) for (const h of s.hits) {
      const c = h.k === 'ice' ? '#e8f8ff' : h.k === 'box' ? '#f2c55a' : h.k === 'hu' ? COL[h.c] : h.k === 'quy' ? '#e8bd7c' : '#6e3a1e';
      for (let i = 0; i < 7; i++) parts.push({x: (h.x + .5) * CELL, y: (h.y + .5) * CELL, vx: (Math.random() - .5) * 5, vy: -Math.random() * 4 - 1, r: 1.5 + Math.random() * 2.5, life: .5 + Math.random() * .3, c});
    }
  }
  function creamFx(before, after) {
    let n = 0;
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) if (after[y][x] < before[y][x]) {
      n++; if (!calm()) quet.set(key(x, y), {t: gio()});
      if (!calm()) for (let i = 0; i < 6; i++) parts.push({x: (x + .5) * CELL, y: (y + .5) * CELL, vx: (Math.random() - .5) * 4, vy: -Math.random() * 3, r: 2 + Math.random() * 3, life: .55, c: '#f6dfc2'});
    }
    if (n) Snd('cream');
  }
  function drawFx(now) {
    const C = CELL, BW = g.W * C, BH = g.H * C;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i], p = Math.max(0, (now - f.t0) / f.dur);
      if (p >= 1) { fx.splice(i, 1); continue; }
      const cx = (f.x + .5) * C, cy = (f.y + .5) * C, a = 1 - p;
      if (f.kind === 'beam') {
        const grow = Math.min(1, p / .25), th = C * f.w * (.35 + .65 * a);
        const gr = f.dir === 'h' ? ctx.createLinearGradient(0, cy - th / 2, 0, cy + th / 2) : ctx.createLinearGradient(cx - th / 2, 0, cx + th / 2, 0);
        gr.addColorStop(0, 'rgba(255,214,107,0)'); gr.addColorStop(.5, 'rgba(255,248,225,' + a + ')'); gr.addColorStop(1, 'rgba(255,214,107,0)');
        ctx.fillStyle = gr;
        if (f.dir === 'h') { const L = BW * grow; ctx.fillRect(cx - L, cy - th / 2, L * 2, th); }
        else { const L = BH * grow; ctx.fillRect(cx - th / 2, cy - L, th, L * 2); }
      } else if (f.kind === 'ring') {
        const r = f.r * C * (1 - Math.pow(1 - p, 3));
        if (p < .3) { ctx.fillStyle = 'rgba(255,240,200,' + (.6 * (1 - p / .3)) + ')'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,214,107,' + a + ')'; ctx.lineWidth = C * .28 * (f.w || 1) * a + 1;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      } else if (f.kind === 'rays') {
        ctx.lineWidth = 3 * a + 1;
        f.targets.forEach(([tx, ty], j) => {
          ctx.strokeStyle = 'rgba(' + RAIN[j % 6] + ',' + a + ')';
          const q = Math.min(1, p / .3);
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + ((tx + .5) * C - cx) * q, cy + ((ty + .5) * C - cy) * q); ctx.stroke();
        });
      } else if (f.kind === 'glow') {
        const r = C * (.45 + .55 * p), gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        gr.addColorStop(0, 'rgba(' + (f.c || '255,226,140') + ',' + (.85 * a) + ')'); gr.addColorStop(1, 'rgba(' + (f.c || '255,226,140') + ',0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    // rung bàn
    if (shakeAmp) {
      const q = Math.max(0, (now - shakeT0) / 320);
      if (q >= 1) { shakeAmp = 0; cv.style.transform = ''; }
      else { const k = shakeAmp * (1 - q); cv.style.transform = 'translate(' + ((Math.random() - .5) * k).toFixed(1) + 'px,' + ((Math.random() - .5) * k).toFixed(1) + 'px)'; }
    }
  }
  function confetti() {
    let h = '<div class="conf" aria-hidden="true">';
    for (let i = 0; i < 36; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:rgb(' + RAIN[i % 6] + ');animation-delay:' + (Math.random() * .6).toFixed(2) + 's;animation-duration:' + (1.6 + Math.random()).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
    return h + '</div>';
  }

  /* ---------- mục tiêu, điểm ---------- */
  const goalSprite = (o, size) => o.db ? dbSprite(o.db, size) : o.k === 'collect' ? spriteOf({k: 'p', c: o.c, s: ''}, size) : thingSprite(o.k === 'drops' ? 'drop' : o.k === 'score' ? 'star' : o.k, size);
  // hình mục tiêu đứng trên mặt đá, kèm bóng soi mờ dần bên dưới (khung cao 1,4 lần bề ngang)
  function goalIcon(o) {
    const c = document.createElement('canvas'), n = c.width = Math.round(80 * dpr); c.height = Math.round(n * 1.4);
    const x = c.getContext('2d'), spr = goalSprite(o, 80), y = n * .97;
    x.save(); x.translate(0, y * 2 - n * .02); x.scale(1, -1); x.globalAlpha = .34; x.drawImage(spr, 0, 0, n, n); x.restore();
    const m = x.createLinearGradient(0, y, 0, n * 1.4); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000');
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = m; x.fillRect(0, y, n, n); x.globalCompositeOperation = 'source-over';
    x.drawImage(spr, 0, 0, n, n);
    return c;
  }
  const GOAL_LABEL = {score: 'Điểm cần đạt', cream: 'Phá hết lớp kem', collect: 'Thu thập', drops: 'Đưa hạt cacao xuống đáy', choc: 'Phá hết sô-cô-la', hu: 'Mở hết hũ mứt', quy: 'Bẻ hết bánh quy'};
  function buildGoals() {
    const box = $('goals'); box.innerHTML = ''; document.querySelector('.bb').classList.toggle('tiem', !!g.tiem); document.querySelector('.bb').classList.toggle('cd', !!g.cd); document.querySelector('.bb').classList.toggle('dau', !!g.dau); document.querySelector('.bb').classList.toggle('gio', !!g.gio); document.querySelector('.bb').classList.toggle('ham', !!g.ham); if (g.dau) return dungDau(); if (g.gio || g.ham) return dungMoc(); if (g.tiem) { dungKhach(); if (ht) { ht.cu = []; veSo(); } return; }
    mt().forEach(o => {
      const d = document.createElement('div'); d.className = 'goal'; d.title = GOAL_LABEL[o.k]; d.setAttribute('aria-label', GOAL_LABEL[o.k]);
      d.appendChild(goalIcon(o)); d.insertAdjacentHTML('beforeend', '<span class="hop" aria-hidden="true"><i></i><i></i></span><b data-noi18n></b>'); box.appendChild(d);
    });
    if (ht) { ht.cu = []; veSo(); }
  }

  /* ---------- Tiệm đông khách (core/tiem.js) ----------
   * Hai khách đứng sau quầy, mỗi người tối đa hai món → bốn ô mục tiêu cố định: khách i, món j ở ô i*2+j. donHien là đơn ĐANG HIỆN,
   * đi theo từng bước diễn; g.tiem.don đã là đơn cuối cùng của nước đó. */
  const KHACH = ['ba', 'vy', 'long', 'linh', 'khang', 'mai'], MUI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h13M14.5 4.5 18 8l-3.5 3.5M19 16H6M9.5 12.5 6 16l3.5 3.5"/></svg>';
  let donHien = [];
  const saoDon = () => JSON.parse(JSON.stringify(g.tiem.don)), kieuDon = d => JSON.stringify(d.map(x => [x.ai, x.mon.map(m => [m.k, m.c, m.n])]));
  const donKhac = () => kieuDon(donHien) !== kieuDon(g.tiem.don), bo = () => g.tiem ? T : g.cd ? K : g.dau ? D : g.gio ? X : g.ham ? H : M, diNuoc = (a, b) => bo().swap(g, a, b);
  const mt = () => g.dau || g.gio || g.ham ? [] : g.cd ? conMau() : !g.tiem ? M.goals(g) : [0, 1, 2, 3].map(q => { const m = donHien[q >> 1] && donHien[q >> 1].mon[q & 1]; return !m ? {k: '-', need: 0, have: 0} : {k: m.k === 'mau' ? 'collect' : 'db', db: m.k === 'mau' ? '' : m.k, c: m.c, need: m.n, have: m.d}; });
  const oMuc = () => g.tiem ? [0, 1, 2, 3].map(q => $('goals').querySelector(`[data-m="${q}"]`)) : $('goals').children;
  // món cần viên đặc biệt màu nào cũng được: vẽ bằng sô-cô-la trắng, không theo màu nào trong bàn
  function dbSprite(k, size) {
    return sprite('db-' + k, size, (c2, r) => {
      const v = (c, x, y, w) => { c2.filter = c.s === 'r' ? 'none' : 'grayscale(1) sepia(.35) brightness(1.35)'; c2.drawImage(spriteOf(c, size), x - w / 2, y - w / 2, w, w); c2.filter = 'none'; }, w = r * 2;
      if (k === 'hop') { v({k: 'p', c: 1, s: 'h'}, -r * .36, -r * .3, w * .8); v({k: 'p', c: 1, s: 'b'}, r * .4, r * .3, w * .7); }
      else v({k: 'p', c: k === 'cv' ? -1 : 1, s: k === 'cv' ? 'r' : k === 'no' ? 'b' : 'h'}, 0, 0, w);
    });
  }
  const TEN_DB = {xe: 'Viên xé: ghép 4 viên thẳng hàng', no: 'Viên nổ: ghép hình chữ L hoặc T', cv: 'Cầu vồng: ghép 5 viên thẳng hàng', hop: 'Đổi chỗ hai viên đặc biệt cho nhau'};
  function dungKhach() {
    donHien = saoDon(); const box = $('goals'); box.innerHTML = '';
    donHien.forEach((d, i) => box.appendChild(motKhach(d, i))); chonHien();
  }
  function motKhach(d, i) {
    const b = document.createElement('button'); b.className = 'khach'; b.dataset.k = i; b.setAttribute('aria-label', 'Giao cho khách này trước');
    b.innerHTML = `<i class="ng" style="background-image:url(../img/av-${KHACH[d.ai]}.webp)"></i><em class="them"><span data-noi18n>+${d.luot}</span>${MUI}</em><span class="mon"></span>`;
    d.mon.forEach((m, j) => { const o = mt()[i * 2 + j], e = document.createElement('span'); e.className = 'gm'; e.dataset.m = i * 2 + j; if (o.db) e.title = TEN_DB[o.db];
      const c = document.createElement('canvas'), n = c.width = c.height = Math.round(48 * dpr); c.getContext('2d').drawImage(goalSprite(o, 48), 0, 0, n, n); e.appendChild(c); e.insertAdjacentHTML('beforeend', '<b data-noi18n></b>'); b.lastChild.appendChild(e); });
    return b;
  }
  const chonHien = () => document.querySelectorAll('.khach').forEach(e => { const on = +e.dataset.k === g.tiem.chon; e.classList.toggle('chon', on); e.setAttribute('aria-pressed', on); });
  $('goals').addEventListener('click', e => { const b = e.target.closest('.khach'); if (!b || !g || !g.tiem || window.LumaXem || +b.dataset.k === g.tiem.chon || !T.chon(g, +b.dataset.k)) return; chonHien(); Snd('select'); buzz(8); lastAct = gio(); ghi(); });
  function bayTiem(s, nguyen, nhom) {
    const G = mt(), dung = new Set();
    for (const q of s.giao || []) {
      const i = q.i * 2 + q.j, o = G[i]; let ds;
      if (o.k === 'collect') { ds = s.cleared.filter((c, j) => c.c === o.c && !(s.combo && j < 2) && !dung.has(c)).slice(0, q.n); ds.forEach(c => dung.add(c)); ds = ds.slice(0, toiDa()); ds.forEach(c => nguyen.add(key(c.x, c.y))); }
      else ds = o.db === 'hop' ? [s.cleared[1]] : s.born.filter(b => (b.s === 'r' ? 'cv' : b.s === 'b' ? 'no' : 'xe') === o.db).slice(0, q.n);
      if (ds.length) nhom.push({i, o, n: q.n, ds});
    }
    return {nguyen, nhom};
  }
  const khiToi = (now, fn) => { const h = ht, t = calm() ? 0 : Math.max(0, J.flyEnd(now)) + 30; if (calm()) fn(); else J.at(t, () => { if (h === ht) fn(); }); return t; };      // chờ kẹo đang bay tới nơi
  function giaoXong(s, now) {
    khiToi(now, () => {
      ht.so = s.so; ht.tl += s.luot; veSo(); hud(true); Snd('hop'); Snd('star', {n: Math.min(3, 1 + s.so % 3)}); buzz([15, 40, 15]);
      const e = document.querySelector(`.khach[data-k="${s.i}"]`); if (!e) return; e.classList.add('vui');
      if (!calm()) $('moves').animate([{transform: 'scale(1)'}, {transform: 'scale(1.4)', color: '#9ef08a', offset: .3}, {transform: 'scale(1)'}], {duration: 520, easing: 'ease-out'});
    });
  }
  function khachMoi(s, now) {
    const t = khiToi(now, () => {
      const cu = document.querySelector(`.khach[data-k="${s.i}"]`), dat = () => {
        donHien[s.i] = s.don; for (const j of [0, 1]) { const q = s.i * 2 + j, m = s.don.mon[j]; ht.left[q] = m ? m.n - m.d : 0; ht.bay[q] = 0; ht.doi[q] = (ht.doi[q] || 0) + 1; ht.cu[q] = ht.xong[q] = undefined; }
        const e = motKhach(s.don, s.i); if (cu) cu.replaceWith(e); if (!calm()) e.classList.add('vao'); chonHien(); veSo();
      }; dat();
      if (s.vat) { s.board.forEach((h, y) => h.forEach((c, x) => { const o = disp[y][x]; if (c && o && (c.k !== o.k || (c.i || 0) !== (o.i || 0)) && !calm()) J.pop(x, y); })); toast(s.vat === 'hop' ? 'Khách gửi một hộp quà' : 'Khách mang theo băng'); }
      disp = s.board;
    });
    anim = {kind: 'cho', t0: now, dur: t + (calm() ? 80 : 260)};
  }
  function bangTiem(cuu) {
    const t = kq && kq.tiem, so = g.tiem.so, luu = T.chuan(save.tiem), nay = luu.day === todayIso() ? luu.moc : 0, ke = T.MOC[nay];
    return `<h2>ĐÓNG CỬA</h2><div class="tiemKq"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="4"/><path d="M4 20.5c.6-4.5 4-6.5 8-6.5s7.400 2 8 6.5"/></svg><b data-noi18n>${fmt(so)}</b></div><div class="cau">${so ? `Đã phục vụ ${so} khách` : 'Chưa phục vụ được khách nào'}</div>` +
      `<div class="sub">${t && t.kyLuc && so ? 'Kỷ lục mới!' : `Kỷ lục ${Math.max(so, luu.best)} khách`}</div>` + (t && t.gold ? `<div class="res"><span data-noi18n>+${t.gold}<i class="goldDot"></i></span></div>` : ke ? `<div class="sub">${`Phục vụ ${ke} khách trong một ván: +${T.TRA[nay]} Vàng`}</div>` : '') +
      `<div class="acts">${cuu ? '<button class="gold" data-go="cuu">NƯỚC CỨU</button><div class="sub">Đi lại nước cuối, miễn phí</div><button class="btnGhost" data-go="again">Chơi lại</button>' : '<button class="gold" data-go="again">CHƠI LẠI</button>'}<button class="btnGhost" data-go="modes">Chế độ khác</button></div>`;
  }
  function tiemCard() {
    const mo = T.open(save, LEVELS), t = T.chuan(save.tiem), het = t.day === todayIso() && t.moc >= T.MOC.length;
    return `<button class="dailyBtn tiemBtn${het ? ' done' : ''}" data-go="tiem" ${mo ? '' : 'disabled'} aria-label="Tiệm đông khách"><i class="ng" style="background-image:url(../img/av-vy.webp)"></i>` +
      `<span class="dTx"><b>Tiệm đông khách</b><small>${!mo ? `Qua màn ${T.MO} để mở` : t.best ? `Kỷ lục ${t.best} khách` : 'Giao kẹo theo đơn'}</small></span>` +
      `<span class="dRw">${het ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : `+${T.TRA.slice(t.day === todayIso() ? t.moc : 0).reduce((a, v) => a + v, 0)}<i class="goldDot"></i>`}</span></button>`;
  }

  /* ---------- Đấu đầu bếp (core/dau.js) ----------
   * Hai chân dung đứng sau quầy như Tiệm, dưới mỗi người là điểm. Máy đợi bàn yên rồi mới đi: chỉ nước đi bằng quầng sáng, sau đó đổi chỗ. */
  const BEP = [{ten: 'Phụ bếp', muc: 'Dễ', av: 'linh'}, {ten: 'Bếp chính', muc: 'Vừa', av: 'khang'}, {ten: 'Bếp trưởng', muc: 'Khó', av: 'ba'}];
  let mayT = 0;
  const avToi = () => { let a = ''; try { a = localStorage.getItem('lpAvatar') || ''; } catch (e) {} return /^(p[1-4]|s[1-6]|linh|mai|tuan|khang|vy|long|hung|ba)$/.test(a) ? a : 'p1'; };
  const toiMay = () => !!g && !!g.dau && !g.over && D.phe(g) === 1;
  const anhBep = a => `style="background-image:url(../img/av-${a}.webp)"`;
  function dungDau() {
    const av = /^[a-z0-9]{1,6}$/.test(g.dau.av || '') ? g.dau.av : 'p1';
    $('goals').innerHTML = [[av, window.LumaXem ? '' : 'Bạn'], [BEP[g.dau.muc].av, BEP[g.dau.muc].ten]].map(([a, t], i) => `<div class="khach bep" data-p="${i}"><i class="ng" ${anhBep(a)}></i><span class="mon"><b data-noi18n>0</b><small>${t}</small></span></div>`).join('');
    veLuot();
  }
  // đang diễn thì sáng người vừa đi, bàn yên thì sáng người sắp đi
  function veLuot() { const p = busy || g.over ? 1 - D.phe(g) : D.phe(g); document.querySelectorAll('.bep').forEach(e => { e.classList.toggle('chon', +e.dataset.p === p); }); }
  function veDau() {
    const d = g.dau.diem, p = g.movesUsed ? 1 - D.phe(g) : 0, v = [d[0], d[1]]; v[p] = Math.max(0, ht.v - d[1 - p]);
    document.querySelectorAll('.bep .mon b').forEach((e, i) => { e.textContent = fmt(v[i]); }); const c = v[0] - v[1], b = $('score');
    b.textContent = (c > 0 ? '+' : c < 0 ? '−' : '') + fmt(Math.abs(c)); b.classList.toggle('thua', c < 0);
  }
  function henMay() {
    if (window.LumaXem) return; clearTimeout(mayT); const van = g;
    const di = () => {
      if (g !== van || !toiMay()) return; if (busy || !$('ovl').hidden || document.hidden || document.querySelector('.cfm:not(.out)')) { mayT = setTimeout(di, 300); return; }      // đang mở bảng hay rời trang: đợi
      const m = D.chonMay(g); if (!m) return; hintMove = {a: m.a, b: m.b, forced: true};
      mayT = setTimeout(() => {
        if (g !== van || !toiMay() || busy) return; hintMove = null; swapFrom = 0; const r = D.swap(g, m.a, m.b); if (!r.ok) return; lastAct = gio(); ghi(); play(r.steps); hud(true);
      }, calm() ? 500 : 620);
    };
    mayT = setTimeout(di, calm() ? 250 : 420);
  }
  function bangDau() {
    const w = kq.dau.w, d = g.dau.diem, B = BEP[g.dau.muc], ke = w && g.dau.muc < 2;
    return `<h2>${w ? 'BẠN THẮNG' : 'BẠN THUA'}</h2><div class="dauKq"><span class="${w ? 'nhat' : ''}"><i class="ng" ${anhBep(avToi())}></i><b data-noi18n>${fmt(d[0])}</b><small>Bạn</small></span><span class="${w ? '' : 'nhat'}"><i class="ng" ${anhBep(B.av)}></i><b data-noi18n>${fmt(d[1])}</b><small>${B.ten}</small></span></div>` +
      (kq.gold ? `<div class="res"><span data-noi18n>+${kq.gold}<i class="goldDot"></i></span></div>` : '') + `<div class="sub">${kq.dau.con ? `Còn ${kq.dau.con} trận có Vàng hôm nay` : 'Hết trận có Vàng hôm nay, đấu cho vui nhé'}</div>` +
      `<div class="acts"><button class="gold" data-go="again">ĐẤU LẠI</button>${ke ? `<button class="btnGhost" data-dau="${g.dau.muc + 1}">${`Đấu ${BEP[g.dau.muc + 1].ten}`}</button>` : ''}<button class="btnGhost" data-go="modes">Chế độ khác</button></div>`;
  }
  let mucDau = 0;
  function dauCard() {
    const mo = D.open(save, LEVELS), t = D.chuan(save.dau), con = D.conTran(save, todayIso()), w = t.w[0] + t.w[1] + t.w[2];
    return `<button class="dailyBtn dauBtn${con ? '' : ' done'}" data-go="dau" ${mo ? '' : 'disabled'} aria-label="Đấu đầu bếp"><i class="ng" ${anhBep('ba')}></i><span class="dTx"><b>Đấu đầu bếp</b><small>${!mo ? `Qua màn ${D.MO} để mở` : w ? `Đã thắng ${w} trận` : `Mỗi bên ${D.LUOT} nước`}</small></span>` +
      `<span class="dRw">${con ? `+${D.VANG[2]}<i class="goldDot"></i>` : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'}</span></button>`;
  }
  function showDau() {
    const t = D.chuan(save.dau), con = D.conTran(save, todayIso()), dang = g && g.dau && !g.over; mucDau = t.muc;
    moBang(`<div class="kDau"><b>Đấu đầu bếp</b><small>Cùng một bàn, mỗi bên ${D.LUOT} nước, điểm cao hơn thì thắng</small></div><div class="bepDs">` +
      BEP.map((b, i) => `<button class="bepO" data-muc="${i}" aria-pressed="${i === mucDau}"><i class="ng" ${anhBep(b.av)}></i><span class="dTx"><b>${b.ten}</b><small>${b.muc}</small>${t.w[i] + t.l[i] ? `<small>${`Thắng ${t.w[i]} · Thua ${t.l[i]}`}</small>` : ''}</span><span class="dRw">+${D.VANG[i]}<i class="goldDot"></i></span></button>`).join('') +
      `</div><div class="sub">${con ? `Còn ${con} trận có Vàng hôm nay` : 'Hết trận có Vàng hôm nay, đấu cho vui nhé'}</div><div class="acts">${dang ? '<button class="gold" data-go="close">CHƠI TIẾP</button><button class="btnGhost" data-go="vaobep">TRẬN MỚI</button>' : '<button class="gold" data-go="vaobep">VÀO BẾP</button>'}</div>`, 'Chế độ', showModes);
  }
  // khung chung của các màn phủ kín: nút về, logo, ví, khay kẹo
  let tuBan = false;                                  // bản đồ mở bằng nút Chọn màn lúc đang ở bàn: Back và nút ‹ về lại bàn
  function moBang(html, ten, ve) {
    tuBan = false; if (!ve) ten = window.LumaBack && LumaBack.ten ? LumaBack.ten() : ten;
    const o = $('ovl'); o.classList.add('lvMode', 'khayMode'); o.classList.remove('kq', 'cheDo'); Mus('map'); Sac(1, 500, 1);
    o.innerHTML = `<div class="lvTop"><a class="bxBack" href="${ve ? '#che-do" role="button" data-ve="1' : '../index.html'}" aria-label="${ve ? 'Về màn chọn chế độ' : 'Về LUMA World'}"><svg class="pzI" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg><span>${ten}</span></a><img class="lvLogo" src="img/logo.webp?v=1" alt="LUMA BONBON" width="640" height="180"><div class="bbGold" title="Vàng dùng chung mọi game"><i class="goldDot"></i><span class="so" data-noi18n>${fmt(readWallet().gold)}</span></div></div><div class="lvHero" aria-hidden="true"></div>` + html;
    o.hidden = false; const v = o.querySelector('[data-ve]'); if (v) v.onclick = e => { e.preventDefault(); if (tuBan) tiepBan(); else ve(); };
    return o;
  }

  /* ---------- Giờ vàng (core/gio.js), Hầm sô-cô-la (core/ham.js) ----------
   * Cả hai trả Vàng theo mốc: trên quầy là hàng đồng Vàng, qua mốc nào thì đồng đó sáng.
   * Giờ vàng: đồng hồ chỉ chạy lúc bàn yên. Mở bảng, rời trang, vừa mở ván thì dừng và che bàn, chạm mới chạy tiếp. */
  const mocCua = () => g.gio ? X.MOC : H.MOC, mocChu = m => g.gio ? fmt(m / 1000) + 'k' : m + 'm';
  function dungMoc() { $('goals').innerHTML = mocCua().map(m => `<span class="mocO" data-noi18n><i class="goldDot"></i><small>${mocChu(m)}</small></span>`).join(''); }
  function veMoc(v) { const M0 = mocCua(); document.querySelectorAll('.mocO').forEach((e, i) => { const on = v >= M0[i]; if (on && !e.classList.contains('on') && ht.moc >= 0) { Snd('vao', {n: i}); if (!calm()) e.animate([{transform: 'scale(1)'}, {transform: 'scale(1.35)', offset: .35}, {transform: 'scale(1)'}], {duration: 420, easing: 'ease-out'}); } e.classList.toggle('on', on); e.classList.toggle('ke', !on && (i === 0 || v >= M0[i - 1])); }); ht.moc = 1; }
  let dung = false, bangMo = false, gioT = 0, giayCu = 0;
  function datDung(on, chu) {
    dung = on; document.querySelector('.bb').classList.toggle('dung', on); const b = $('nutGio'); b.hidden = !on;
    if (on) { b.textContent = chu || 'Chạm để chơi tiếp'; down = null; drag = null; sel = null; hintMove = null; ghi(); }
  }
  $('nutGio').addEventListener('click', () => { if (!dung) return; datDung(false); gioT = performance.now(); lastAct = gio(); Snd('select'); });
  const conGio = () => Math.max(0, g.gio.con - (ht && ht.cho || 0));
  function veGio() {
    const s = Math.ceil(conGio() / 1000), het = s <= 10 && !g.over; $('moves').textContent = s; $('moves').parentNode.classList.toggle('low', het);
    if (s !== giayCu) { giayCu = s; if (het && s > 0 && s <= 5 && !busy && !dung && !window.LumaXem) { Snd('tim'); if (!calm()) $('moves').animate([{transform: 'scale(1)'}, {transform: 'scale(1.16)', offset: .25}, {transform: 'scale(1)'}], {duration: 420, easing: 'ease-out'}); } if (s % 2 === 0 && !busy && !g.over) ghi(); }
  }
  setInterval(() => {
    const t = performance.now(), d = Math.min(400, t - gioT); gioT = t; if (!g || !g.gio || g.over || dung) return;
    if (window.LumaXem) { if (!busy) { g.gio.con = Math.max(0, g.gio.con - d); veGio(); } return; }                // máy người xem chỉ đếm cho có, số thật đến theo từng nước
    if (document.hidden || bangMo || !$('ovl').hidden || document.querySelector('.cfm:not(.out)')) { if (!busy) datDung(true); return; }
    if (busy && !(anim && anim.kind === 'bad')) return;
    if (X.tru(g, d)) { down = drag = back = sel = hintMove = buffered = null; const st = X.het(g); ghi(); toast('Hết giờ!', 0, 1400); Snd('hop'); buzz([30, 40, 30]); $('moves').textContent = 0; if (anim) { anim = null; } play(st); hud(true); } else veGio();
  }, 100);
  addEventListener('pagehide', () => { if (g && g.gio && !g.over) ghi(); });
  // số giây hoặc lượt được cộng: bay lên cạnh đồng hồ
  function congSo(n) {
    const o = $('moves').parentNode, e = document.createElement('em'); e.className = 'congSo'; e.dataset.noi18n = ''; e.textContent = '+' + n; o.appendChild(e); setTimeout(() => e.remove(), 1000);
    if (!calm()) $('moves').animate([{transform: 'scale(1)'}, {transform: 'scale(1.3)', color: '#9ef08a', offset: .3}, {transform: 'scale(1)'}], {duration: 460, easing: 'ease-out'});
  }
  function congThem(s) { if (s.giay) { ht.cho -= s.giay; congSo(s.giay / 1000); veGio(); } else { ht.tl += s.qua; congSo(s.qua); hud(true); } Snd('born'); }
  function daoSau(s, now) {
    const cu = disp.slice(0, s.k); disp = s.board; anim = {kind: 'dao', k: s.k, cu, t0: now, dur: dur(240 + s.k * 110)};
    ht.so = s.sau; ht.tl += s.luot; congSo(s.luot); veSo(); hud(true); Snd('ooze'); shake(5); buzz(20);
  }
  function bangChe() {
    const k = kq && kq.che || {}, G = !!g.gio, v = G ? g.score : g.ham.sau, L = G ? X : H, ke = L.MOC[L.vang(v)], best = Math.max(v, k.best || 0);
    return `<h2>${G ? 'HẾT GIỜ' : 'HẾT LƯỢT'}</h2><div class="tiemKq cheKq${G ? ' dai' : ''}"><b data-noi18n>${G ? fmt(v) : v + ' m'}</b></div><div class="sub">${k.kyLuc && v ? 'Kỷ lục mới!' : G ? `Kỷ lục ${fmt(best)} điểm` : `Kỷ lục ${best} m`}</div>` +
      (k.gold ? `<div class="res"><span data-noi18n>+${k.gold}<i class="goldDot"></i></span></div>` : '') + (ke ? `<div class="sub">${G ? `Đạt ${fmt(ke)} điểm: +${L.vang(v) + 1} Vàng` : `Đào tới ${ke} m: +${L.vang(v) + 1} Vàng`}</div>` : '') +
      '<div class="acts"><button class="gold" data-go="again">CHƠI LẠI</button><button class="btnGhost" data-go="modes">Chế độ khác</button></div>';
  }
  const DONG_HO = '<i class="hinh"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gvA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#f2b843"/><stop offset="1" stop-color="#8a4d10"/></linearGradient><radialGradient id="gvB" cx=".4" cy=".35"><stop offset="0" stop-color="#6b2333"/><stop offset="1" stop-color="#22060d"/></radialGradient></defs><rect x="27" y="2" width="10" height="9" rx="2.500" fill="url(#gvA)"/><rect x="48" y="10" width="7" height="9" rx="2" transform="rotate(42 51 14)" fill="url(#gvA)"/><circle cx="32" cy="36" r="26" fill="url(#gvA)"/><circle cx="32" cy="36" r="20" fill="url(#gvB)"/><path d="M32 36V16a20 20 0 0 1 17.300 30z" fill="#f2b843" opacity=".85"/><path d="M32 36V21M32 36l9 5" stroke="#fff6dc" stroke-width="3.500" stroke-linecap="round"/><circle cx="32" cy="36" r="3" fill="#fff6dc"/></svg></i>';
  function cheCard(go, ten, L, hinh, sub, best) {
    const mo = L.open(save, LEVELS);
    return `<button class="dailyBtn cheBtn" data-go="${go}" ${mo ? '' : 'disabled'} aria-label="${ten}">${hinh}<span class="dTx"><b>${ten}</b><small>${!mo ? `Qua màn ${L.MO} để mở` : best || sub}</small></span><span class="dRw">+${L.MOC.length}<i class="goldDot"></i></span></button>`;
  }
  const gioCard = () => { const b = X.chuan(save.gio).best; return cheCard('gio', 'Giờ vàng', X, DONG_HO, '60 giây ghép nhanh', b ? `Kỷ lục ${fmt(b)}` : ''); };
  const hamCard = () => { const b = H.chuan(save.ham).best; return cheCard('ham', 'Hầm sô-cô-la', H, '<i class="hinh hamHinh"><i></i><i></i><i></i><i></i></i>', 'Đào càng sâu càng tốt', b ? `Kỷ lục ${b} m` : ''); };
  const goiYNuoc = () => g.ham ? window.BONBON_BOT.choose(g, 1, () => 0) : M.hint(g);      // ở Hầm chỉ nước đào được nhiều đất nhất
  const hat = () => (Date.now() ^ (Math.random() * 1e9)) >>> 0, day3 = (k, chu) => { if ((hoc[k] || 0) < 3) { hoc[k] = (hoc[k] || 0) + 1; lsSet(K_DAY, hoc); toast(chu, 0, 3600); } };
  function startGio() { if (!X.open(save, LEVELS)) return; const v = X.newGame(hat()); lvIndex = -1; boVan(); begin(v.lv, 1, 'Giờ vàng', v); day3('gio', 'Ghép 4, 5 viên được thêm giây'); }
  function startHam() { if (!H.open(save, LEVELS)) return; const v = H.newGame(hat()); lvIndex = -1; boVan(); begin(v.lv, 1, 'Hầm', v); day3('ham', 'Mở hộp quà được thêm 2 lượt'); }

  /* ---------- màn chọn chế độ: trang đầu của game ---------- */
  const manKe = () => { const m = LEVELS.findIndex((lv, i) => !save.levels[lv.id] && M.unlocked(save, LEVELS, i)); return m >= 0 ? m : LEVELS.findIndex(lv => save.levels[lv.id] < 3); };
  function showModes() {
    const coBan = !!g && !g.over && (g.movesUsed > 0 || lvIndex < 0), ke = manKe(), i = ke < 0 ? LEVELS.length - 1 : ke, sao = LEVELS.reduce((n, lv) => n + (save.levels[lv.id] || 0), 0);
    const o = moBang(`<button class="hanhTrinh" data-go="map" aria-label="Hành trình"><span class="vien"><i style="background-position:${(i * 5 + Math.floor(i / 10)) % 6 / 6 * 100}% 0"></i></span><span class="dTx"><b>Hành trình</b><small>${`Màn ${i + 1}/${LEVELS.length}`}</small></span><span class="dRw" data-noi18n>★ ${sao}/${LEVELS.length * 3}</span></button>` +
      `<div class="lvMoi">${dailyCard()}${dauCard()}${gioCard()}${hamCard()}${tiemCard()}${khayCard()}</div><div class="acts">${coBan ? '<button class="gold" data-go="close">CHƠI TIẾP</button>' : ke >= 0 ? `<button class="gold" data-lv="${ke}">${`CHƠI MÀN ${ke + 1}`}</button>` : ''}</div>`, 'Plaza');
    o.classList.remove('khayMode'); o.classList.add('cheDo');
  }

  /* ---------- Khay câu đố (core/cau-do.js, câu ở core/cau-do-data.js) ----------
   * Không rơi kẹo mới, dọn sạch khay trong đúng số nước. Hoàn tác thoải mái, hết nước không tính thua. Mỗi câu giải lần đầu 1 Vàng. */
  const KHAY_SO = 5, KHAY_MO = 8, CD_MO = 5, TEN_KHAY = ['Khai vị', 'Hai lớp', 'Nhân bí mật', 'Tầng tầng', 'Bậc thầy'];      // giải KHAY_MO câu thì mở khay kế
  const vanCau = c => { const v = K.newGame(c); v.cd = true; return v; };
  const cauCua = t => CAU.filter(c => c.tray === t), giaiDuoc = c => !!(save.cd && save.cd[c.id]), soGiai = t => cauCua(t).filter(giaiDuoc).length;
  const moCau = () => !!save.levels[LEVELS[CD_MO - 1].id], moKhay = t => t === 1 || soGiai(t - 1) >= KHAY_MO;
  const conMau = () => { const dem = {}, con = {}; g.lv.map.forEach(r => { for (const ch of r) if (/[0-5]/.test(ch)) dem[ch] = (dem[ch] || 0) + 1; }); g.cells.forEach(r => r.forEach(c => { if (c && c.c >= 0) con[c.c] = (con[c.c] || 0) + 1; }));
    return Object.keys(dem).sort().map(c => ({k: 'collect', c: +c, need: dem[c], have: dem[c] - (con[c] || 0)})); };
  function nhanCau() {
    const id = g.lv.id, cu = (save.cd = save.cd || {})[id], day = todayIso(); kq = {gold: 0, daily: null}; if (cu === 1) return;
    if (save.day !== day) { save.day = day; save.goldToday = 0; }
    kq.gold = Math.min(1, Math.max(0, M.DAILY_GOLD_CAP - save.goldToday)); save.goldToday += kq.gold; save.cd[id] = kq.gold ? 1 : 2; if (!cu) save.wins = (save.wins || 0) + 1;
    persist(); addGold(kq.gold);
  }
  const cauKe = () => { const i = CAU.indexOf(CAU.find(c => c.id === g.lv.id)); return [...CAU.slice(i + 1), ...CAU.slice(0, i)].find(c => moKhay(c.tray) && !giaiDuoc(c)); };
  function bangCau(gold) {
    const ke = cauKe(), het = CAU.every(giaiDuoc);
    return `<h2>KHAY SẠCH BONG</h2><div class="cau">${`Khay ${g.lv.tray} · Câu ${+g.lv.id.slice(3)}`}</div>` + (het ? '<div class="sub">Đã giải hết 60 câu!</div>' : '') + (gold ? `<div class="res"><span data-noi18n>+${gold}<i class="goldDot"></i></span></div>` : '') +
      `<div class="acts">${ke ? '<button class="gold" data-go="cauke">CÂU TIẾP</button>' : '<button class="gold" data-go="khay">CHỌN CÂU</button>'}${ke ? '<button class="btnGhost" data-go="khay">Chọn câu</button>' : ''}<button class="btnGhost" data-go="again">Chơi lại</button></div>`;
  }
  function goiYCau() {                                // nước đầu thì chỉ tận tay; giữa chừng chỉ cho biết còn gỡ được không
    const h = K.hint(g, {limit: 60000}); Snd('hint'); lastAct = gio();
    if (!g.history.length) { hintMove = h; if (h) h.forced = true; return; }
    toast(h ? 'Vẫn còn đường gỡ' : 'Đường này cụt rồi, hoàn tác đi', 0, 1900);
  }
  function khayCard() {
    const mo = moCau(), n = CAU.filter(giaiDuoc).length;
    return `<button class="dailyBtn khayBtn${n === CAU.length ? ' done' : ''}" data-go="khay" ${mo ? '' : 'disabled'} aria-label="Khay câu đố"><i class="kh"></i><span class="dTx"><b>Khay câu đố</b><small>${mo ? `<span data-noi18n>${n}/${CAU.length}</span>` : `Qua màn ${CD_MO} để mở`}</small></span></button>`;
  }
  function showKhay() {
    const o = $('ovl'), ke = CAU.find(c => moKhay(c.tray) && !giaiDuoc(c)); let html = ''; for (let t = 1; t <= KHAY_SO; t++) {
      const mo = moKhay(t), ds = cauCua(t); html += `<section class="kSec${mo ? '' : ' khoa'}"><div class="chap">${TEN_KHAY[t - 1]}</div><div class="chapSt">${mo ? `<span data-noi18n>${soGiai(t)}/${ds.length}</span>` : `Giải ${KHAY_MO} câu ở khay trước để mở`}</div><div class="kLuoi">` +
        ds.map(c => `<button data-cau="${c.id}" ${mo ? '' : 'disabled'} class="${giaiDuoc(c) ? 'won' : ''}${ke === c ? ' dang' : ''}" aria-label="Câu ${+c.id.slice(3)}"><span class="vien">${mo && !giaiDuoc(c) ? `<i style="background-position:${(+c.id.slice(3) + t) % 6 / 6 * 100}% 0"></i>` : ''}</span><b data-noi18n>${giaiDuoc(c) ? '✓' : +c.id.slice(3)}</b></button>`).join('') + '</div></section>';
    }
    moBang(`<div class="kDau"><b>Khay câu đố</b><small>Dọn sạch khay trong đúng số nước</small></div><div class="lvScroll">${html}</div>` + (ke ? `<div class="acts"><button class="gold" data-cau="${ke.id}">${soGiai(1) ? 'GIẢI TIẾP' : 'BẮT ĐẦU'}</button></div>` : ''), 'Chế độ', showModes);
    const sc = o.querySelector('.lvScroll'), d = sc.querySelector('.dang'); if (d) { const k = sc.getBoundingClientRect().height / sc.clientHeight || 1; sc.scrollTop = (d.getBoundingClientRect().top - sc.getBoundingClientRect().top) / k - sc.clientHeight / 2 + 40; }
  }

  /* ---------- số đang hiện (ht) ----------
   * Luật tính xong cả nước ngay từ lúc vuốt, nên g luôn là số CUỐI. ht đi theo từng bước đang diễn:
   *   tong/d/v  điểm đã cộng tới bước này / điểm đích để chạy tới / điểm đang vẽ
   *   left[i]   mục tiêu i còn thiếu sau các bước đã diễn; bay[i] số đang bay chưa tới quầy → số trên quầy = left + bay
   * Bàn yên thì hud() chốt lại theo g. */
  let ht = null;
  const conLai = () => mt().map(o => DEM_CON[o.k] ? o.have : Math.max(0, o.need - o.have));
  const dich = (k, c) => ht ? mt().findIndex(o => o.k === k && (c === undefined || o.c === c)) : -1;
  function datSo() { if (g.tiem) dungKhach(); const left = conLai(); ht = {tong: g.score, d: g.score, v: g.score, left, bay: left.map(() => 0), xong: [], cu: [], sao: -1, cho: 0, moc: -1, mua: 0, luot: 0, n: 0, nT: 0, t: 0, tl: g.moves, doi: [], so: g.tiem ? g.tiem.so : g.ham ? g.ham.sau : 0}; veSo(); }
  function congDiem(n, tre) {
    if (!n) return; const h = ht, t = h.tong += n; if (!tre || calm()) { h.d = Math.max(h.d, t); return; }
    setTimeout(() => { h.d = Math.max(h.d, Math.min(t, g.score)); }, tre);
  }
  function chayDiem(now) {                             // điểm đuổi theo điểm đích, xong một nhịp trong khoảng 0,3 giây
    if (!ht || ht.v === ht.d) { if (ht) ht.t = now; return; }
    const dt = Math.min(60, now - ht.t); ht.t = now;
    ht.v = calm() || ht.v > ht.d ? ht.d : Math.min(ht.d, ht.v + Math.max(7, Math.ceil((ht.d - ht.v) * (1 - Math.exp(-dt / 85))))); veSo();
  }
  function veSo() {
    if (!ht || !g) return;
    let dau = false;
    if (g.cd) $('score').textContent = `Câu ${+g.lv.id.slice(3)}/12`;
    else if (g.dau) return veDau();
    else if (g.gio) { $('score').textContent = fmt(ht.v); return veMoc(ht.v); }
    else if (g.ham) { $('score').textContent = ht.so + ' m'; return veMoc(ht.so); }
    else if (g.tiem) $('score').textContent = fmt(ht.so);
    else { const st = g.lv.stars, top = st[2], sao = st.filter(s => ht.v >= s).length, truoc = ht.sao; dau = truoc < 0; ht.sao = sao;
    $('score').textContent = fmt(ht.v); $('starBar').style.transform = 'scaleX(' + Math.min(1, ht.v / top).toFixed(3) + ')';
    if (sao !== truoc) document.querySelectorAll('.bbStars .st').forEach((el, i) => {
      el.style.left = (st[i] / top * 100) + '%'; el.classList.toggle('on', i < sao);
      if (dau || i < truoc || i >= sao) return;
      Snd('star', {n: i + 1}); if (!calm()) el.animate([{transform: 'scale(1)'}, {transform: 'scale(2.1) rotate(-14deg)', offset: .35}, {transform: 'scale(1)'}], {duration: 460, easing: 'ease-out'});
    }); }
    const els = oMuc();
    mt().forEach((o, i) => {
      const el = els[i]; if (!el) return;
      const left = o.k === 'score' ? Math.max(0, o.need - ht.v) : ht.left[i] + ht.bay[i], xong = left <= 0;
      if (ht.cu[i] === left) return; ht.cu[i] = left;
      el.lastChild.textContent = xong ? '' : fmt(left); el.classList.toggle('dai', left >= 10000);
      const moi = xong && !dau && ht.xong[i] === false; ht.xong[i] = xong; el.classList.toggle('done', xong);
      if (!xong) el.classList.remove('dong');
      else if (moi && !g.tiem) { if (!calm()) el.classList.add('dong'); setTimeout(() => Snd('hop'), calm() ? 0 : 680); }
    });
  }
  // điểm tới của từng mục tiêu, tính bằng px của khung từ góc trên trái bàn
  const diem = i => { const el = oMuc()[i]; return el ? tamCua(el.firstChild) : null; };
  function tamCua(el) {
    const b = cv.getBoundingClientRect(), r = el.getBoundingClientRect(), k = b.width / (g.W * CELL) || 1;
    return {x: (r.left + r.width / 2 - b.left) / k, y: (r.top + r.width / 2 - b.top) / k, s: r.width / k};
  }
  const doCao = () => { const p = $('goals').children.length ? diem(0) : null; return p ? p.s * .8 - p.y : 0; };
  const toiDa = () => ({dep: 14, vua: 9, nhe: 5})[LumaGfx.tier()] || 9;
  // chọn viên sẽ bay: chỉ đủ số còn thiếu, viên dư vỡ như thường. Hai viên kết hợp đầu tiên không được luật tính vào "thu thập"
  function chonBay(s) {
    const nguyen = new Set(), nhom = []; if (g.tiem) return bayTiem(s, nguyen, nhom);
    if (g.cd) { mt().forEach((o, i) => { const ds = s.cleared.filter(c => c.c === o.c), n = ds.length - s.born.filter(b => b.c === o.c).length; if (n > 0) { nhom.push({i, o, n, ds: ds.slice(0, toiDa())}); ds.slice(0, toiDa()).forEach(c => nguyen.add(key(c.x, c.y))); } }); return {nguyen, nhom}; }
    mt().forEach((o, i) => {
      if (o.k === 'collect') {
        const o1 = s.cleared.filter((c, j) => c.c === o.c && !(s.combo && j < 2)).slice(0, ht.left[i]); if (!o1.length) return;
        nhom.push({i, o, n: o1.length, ds: o1.slice(0, toiDa())}); nhom[nhom.length - 1].ds.forEach(c => nguyen.add(key(c.x, c.y)));
      } else if (o.k === 'choc' || o.k === 'hu' || o.k === 'quy') { const h = s.hits.filter(h => h.k === o.k && !h.con); if (h.length) nhom.push({i, o, n: h.length, ds: h.slice(0, toiDa()), hit: true}); }
    });
    return {nguyen, nhom};
  }
  function thaBay(b, pl, now) {
    for (const q of b.nhom) {
      const ds = q.ds.map(c => { const k = key(c.x, c.y), tu = pl.gather.get(k); return {x: tu ? tu[0] : c.x, y: tu ? tu[1] : c.y, t: ((q.hit ? pl.hit.get(k) : pl.at.get(k)) || 0) + (tu ? 130 : 0)}; }).sort((x, y) => x.t - y.t);
      bay(q.i, q.o, ds, q.n, now, q.hit ? .6 : 1);
    }
  }
  // n đơn vị chia cho các hình bay trong ds: {x, y, t}. Bay xong sau khi bàn mở khóa cũng được, không kéo dài bước đang diễn
  function bay(i, o, ds, n, now, co) {
    const p = diem(i), h = ht; if (!p || !ds.length) { h.left[i] = Math.max(0, h.left[i] - n); return veSo(); }
    n = Math.min(n, h.left[i]); if (n <= 0) return; ds = ds.slice(0, n); h.left[i] -= n; h.bay[i] += n;
    const doi = h.doi[i], spr = goalSprite(o, CELL), rgb = o.k === 'collect' ? [1, 3, 5].map(j => parseInt(COL[o.c].slice(j, j + 2), 16)) : o.k === 'cream' ? [255, 240, 214] : [255, 190, 110];
    ds.forEach((c, j) => {
      const phan = Math.floor(n * (j + 1) / ds.length) - Math.floor(n * j / ds.length), tu = now + c.t;
      J.fly({spr, x: c.x, y: c.y, tx: p.x, ty: p.y, tu, di: tu + 50 + j * 26, dur: 330 + Math.min(200, Math.hypot(c.x * CELL - p.x, c.y * CELL - p.y) * .34), s0: CELL * co, s1: p.s * .5, rgb, xong: tieng => {
        if (h.doi[i] !== doi) return; h.bay[i] -= phan; if (h !== ht) return; veSo();
        const t = gio(); h.n = t - h.nT < 420 ? h.n + 1 : 0; h.nT = t; if (tieng) Snd('vao', {n: h.n});
        const el = oMuc()[i]; if (el && !el.classList.contains('done')) el.firstChild.animate([{transform: 'scale(1)'}, {transform: 'scale(1.2,1.1)', offset: .35}, {transform: 'scale(1)'}], {duration: 190, easing: 'ease-out'});
      }});
    });
  }
  function thuKem(cu, moi) {
    const i = dich('cream'); if (i < 0) return; const ds = [];
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) if (moi[y][x] < cu[y][x]) ds.push({x, y, t: 0});
    if (!ds.length) return; if (calm()) { ht.left[i] -= ds.length; return veSo(); }
    const m = toiDa(), it = ds.length <= m ? ds : ds.filter((_, j) => Math.floor(j * m / ds.length) !== Math.floor((j - 1) * m / ds.length));
    bay(i, {k: 'cream'}, it, ds.length, gio(), .46);
  }
  function thuCacao(outs, now) { const i = dich('drops'); if (i < 0) return; if (calm()) { ht.left[i] = Math.max(0, ht.left[i] - outs.length); return veSo(); } bay(i, {k: 'drops'}, outs.map(o => ({x: o.x, y: o.y, t: 0})), outs.length, now, 1); }
  // Giảm chuyển động: không có gì bay, số trừ ngay ở bước nổ
  function thuNgay(s) { for (const q of chonBay(s).nhom) ht.left[q.i] = Math.max(0, ht.left[q.i] - q.n); veSo(); }
  function hud(partial) {
    if (!g) return;
    const luot = g.dau ? D.con(g, 0) : (g.tiem || g.cd || g.ham) && busy ? ht.tl : g.won && busy ? (ht && ht.mua ? ht.luot : g.movesLeftAtWin) : g.moves;      // thắng rồi mà còn đang diễn: lượt dư còn đó, tới Mưa Bonbon thì trừ từng lượt
    if (g.gio) veGio(); else $('moves').textContent = luot; if (ht) veCang();
    $('btnUndo').classList.toggle('goi', !!g.cd && g.over && !g.won && !busy);
    $('btnUndo').disabled = g.cd ? busy || g.won || !(g.history || []).length : busy || (g.over && g.won) || !g.undo || g.undoLeft <= 0;
    $('btnHint').disabled = busy || g.over || toiMay(); if (g.dau) veLuot();
    if (partial) return;
    ht.tl = g.moves; if (g.tiem) { ht.so = g.tiem.so; if (donKhac()) { dungKhach(); ht.cu = []; } else donHien = saoDon(); chonHien(); }
    ht.cho = 0; if (g.ham) ht.so = g.ham.sau; ht.tong = ht.d = g.score; ht.left = conLai(); if (calm()) { ht.bay.fill(0); ht.v = g.score; } veSo();
    $('undoN').textContent = g.cd ? '' : g.undoLeft; timN = 0; timT = performance.now() + 500; veCang(); const cl = g.dau ? D.con(g, 0) : g.moves; if (!g.over) Sac(cl <= CANG ? .4 : .55, 900, cl <= CANG ? 1.03 + (CANG - cl) * .01 : 1);
  }

  /* ---------- màn chơi ---------- */
  function begin(level, seed, name, van) {
    xongBai();
    g = van || (level.tray ? vanCau(level) : M.newGame(level, seed)); kq = ht = null; if (!van && giu()) boVan();
    disp = M.snap(g); cream = g.cream.map(r => r.slice());
    queue = []; anim = null; busy = false; clearTimeout(mayT); if (g.dau && !window.LumaXem) g.dau.av = avToi(); drag = back = buffered = glint = null; quet.clear(); J.reset(); sel = null; endStep = null; hintMove = null; lastAct = gio();
    $('lvName').textContent = name; veGian(level);
    $('ovl').hidden = true; Mus('play'); showGold();
    datDung(false); $('moves').parentNode.classList.remove('low'); buildGoals(); layout(); datSo(); hud(); if (g.gio && !window.LumaXem) datDung(true, g.movesUsed ? '' : 'Chạm để bắt đầu'); if (LV) LV.full(); const veChu = document.querySelector('#btnMap span'); veChu.textContent = lvIndex < 0 && !g.lv.trial ? 'Chế độ' : 'Bản đồ'; if (toiMay()) henMay();
  }
  // nền lúc chơi là gian của chương đó (Thử thách ngày theo màn gốc); ảnh tải xong mới đổi, chưa có thì giữ nền cũ
  let gianNay = -1;
  function veGian(level) {
    const i = LEVELS.findIndex(l => l.id === (level.baseId || level.id)), j = level.id === 'HAM' ? 2 : level.id === 'GIO' ? 3 : i < 0 ? 0 : Math.floor(i / 10); if (j === gianNay) return; gianNay = j;
    const im = new Image(); im.onload = () => { if (gianNay !== j) return; const st = $('stage'); st.style.setProperty('--gian', `url(${im.src})`); st.dataset.gian = j % 4; }; im.src = GIAN(j);
  }
  // bàn thử (?mau=1): đủ viên đặc biệt đặt cạnh nhau; không tính sao, không cộng Vàng
  function startTrial() {
    lvIndex = -1;
    begin({id: 'thu', trial: true, map: Array(8).fill('........'), colors: 5, moves: 40, stars: [1e6, 2e6, 3e6], goals: {score: 1e6}}, (Date.now() ^ (Math.random() * 1e9)) >>> 0, 'Bàn thử');
    [[1, 1, 'b'], [2, 1, 'h'], [5, 1, 'b'], [6, 1, 'b'], [1, 4, 'r'], [2, 4, ''], [5, 4, 'h'], [6, 4, 'v'], [1, 6, 'r'], [2, 6, 'b'], [5, 6, 'r'], [6, 6, 'r']].forEach(([x, y, s]) => { g.cells[y][x].s = s; });
    disp = M.snap(g);
  }
  function start(i) {
    lvIndex = i;
    begin(LEVELS[i], (Date.now() ^ (Math.random() * 1e9)) >>> 0, `Màn ${i + 1}`);
  }
  // Thử thách ngày: cùng màn, cùng hạt giống cho mọi người trong ngày → chơi lại vẫn là bàn đó
  function startDaily() {
    if (!M.dailyOpen(save, LEVELS)) return;
    const d = M.dailyLevel(LEVELS, todayIso());
    lvIndex = -1;
    begin(d.level, d.seed, 'Hôm nay');
  }
  function startTiem() {
    if (!T.open(save, LEVELS)) return;
    const v = T.newGame(todayIso(), (Date.now() ^ (Math.random() * 1e9)) >>> 0); lvIndex = -1; boVan();
    begin(v.lv, 1, 'Tiệm', v); if ((hoc.tiem || 0) < 3) { hoc.tiem = (hoc.tiem || 0) + 1; lsSet(K_DAY, hoc); toast('Chạm khách để giao cho họ trước', 0, 3200); }
  }
  function startDau(muc) {
    if (!D.open(save, LEVELS)) return;
    const v = D.newGame(muc, (Date.now() ^ (Math.random() * 1e9)) >>> 0); save.dau = D.chuan(save.dau); save.dau.muc = muc; persist(); lvIndex = -1; boVan();
    begin(v.lv, 1, BEP[muc].ten, v); if ((hoc.dau || 0) < 3) { hoc.dau = (hoc.dau || 0) + 1; lsSet(K_DAY, hoc); toast('Đừng dọn sẵn nước ngon cho đối thủ', 0, 3200); }
  }
  function startCau(c) { lvIndex = -1; boVan(); begin(c, 1, `Khay ${c.tray}`, vanCau(c)); }
  // mở lại ván đang chơi dở; trả false nếu không có hoặc không đọc được
  function tiepVan() {
    if (window.LumaXem) return false;
    const luu = lsJ(K_VAN), v = luu && luu.id === 'TIEM' ? T.load(luu, todayIso()) : luu && luu.id === 'DAU' ? D.load(luu) : luu && luu.id === 'GIO' ? X.load(luu) : luu && luu.id === 'HAM' ? H.load(luu) : M.loadGame(luu, LEVELS, todayIso()); if (!v) { boVan(); return false; }
    if (v.tiem) { lvIndex = -1; begin(v.lv, 1, 'Tiệm', v); if (v.over) { endStep = {t: 'lose'}; showEnd(true); } else toast('Chơi tiếp ván dở'); return true; }
    if (v.dau) { lvIndex = -1; begin(v.lv, 1, BEP[v.dau.muc].ten, v); toast('Chơi tiếp ván dở'); return true; }
    if (v.gio || v.ham) { lvIndex = -1; begin(v.lv, 1, v.gio ? 'Giờ vàng' : 'Hầm', v); if (v.ham) toast('Chơi tiếp ván dở'); return true; }
    lvIndex = v.lv.daily ? -1 : LEVELS.findIndex(l => l.id === v.lv.id);
    begin(v.lv, 1, v.lv.daily ? 'Hôm nay' : `Màn ${lvIndex + 1}`, v);
    if (v.over) { endStep = {t: 'lose'}; showEnd(true); } else toast('Chơi tiếp ván dở');
    return true;
  }
  const restart = () => (g && g.lv.trial ? startTrial() : g && g.lv.daily ? startDaily() : g && g.tiem ? startTiem() : g && g.dau ? startDau(g.dau.muc) : g && g.gio ? startGio() : g && g.ham ? startHam() : g && g.cd ? startCau(g.lv) : start(lvIndex));

  function tryMove(a, b, from) {
    if (!g || g.over || dung || toiMay()) return;
    if (!g.mask[b[1]] || !g.mask[b[1]][b[0]]) return;
    if (busy) { if (disp[a[1]][a[0]] && disp[b[1]][b[0]]) buffered = {a, b, ca: disp[a[1]][a[0]], cb: disp[b[1]][b[0]], t: gio()}; return; }
    swapFrom = calm() ? 0 : from || 0; back = null;
    lastAct = gio(); hintMove = null; sel = null;
    const r = diNuoc(a, b);
    if (!r.ok) {
      if (r.reason === 'invalid' && disp[a[1]][a[0]] && disp[b[1]][b[0]]) { anim = {kind: 'bad', a, b, t0: gio(), dur: dur(260)}; busy = true; buzz(8); Snd('bad'); }
      return;
    }
    ghi(); play(r.steps);
    hud(true);
  }

  const SAO_SVG = '<svg viewBox="-50 -50 100 100" aria-hidden="true">' + Array.from({length: 10}, (_, i) => {        // sao khối: 10 mặt sáng tối xen kẽ
    const q = k => { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 21 : 47; return (Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1); };
    return `<path class="f${i % 2}" d="M0,0L${q(i)} ${q(i + 1)}Z"/>`; }).join('') + '</svg>';
  // còn thiếu gì: hình mục tiêu kèm số; chỉ thiếu một thứ thì nói thẳng thành câu
  const cauThieu = (o, n) => o.k === 'score' ? `Còn thiếu ${fmt(n)} điểm` : o.k === 'cream' ? `Còn ${n} lớp kem` : o.k === 'choc' ? `Còn ${n} miếng sô-cô-la` : o.k === 'hu' ? `Còn ${n} hũ mứt` : o.k === 'quy' ? `Còn ${n} bánh quy` : o.k === 'drops' ? `Còn ${n} hạt cacao` : `Còn thiếu ${n} viên`;
  function bangThua(daily, cuu) {
    const left = conLai(), G = mt().map((o, i) => ({o, n: left[i]})).filter(q => q.n > 0), sat = G.length === 1 && mt().some((o, i) => left[i] > 0 && ganXong(o, i));
    return `<h2>${sat ? 'SÁT NÚT RỒI' : 'HẾT LƯỢT'}</h2><div class="thieu">${G.map(q => `<span><img alt="" src="${goalSprite(q.o, 80).toDataURL()}">${G.length > 1 ? `<b data-noi18n>${fmt(q.n)}</b>` : ''}</span>`).join('')}</div>` +
      `<div class="cau">${G.length === 1 ? cauThieu(G[0].o, G[0].n) : 'Còn thiếu từng này'}</div>` + (daily ? `<div class="sub">${daily.newBest && daily.best ? 'Kỷ lục mới hôm nay!' : `Thử thách ngày · kỷ lục ${fmt(daily.best)}`}</div>` : '') +
      `<div class="acts">${cuu ? '<button class="gold" data-go="cuu">NƯỚC CỨU</button><div class="sub">Đi lại nước cuối, miễn phí</div><button class="btnGhost" data-go="again">Chơi lại</button>' : '<button class="gold" data-go="again">CHƠI LẠI</button>'}` +
      `${lvIndex < 0 ? '<button class="btnGhost" data-go="modes">Chế độ khác</button>' : '<button class="btnGhost" data-go="levels">Chọn màn</button>'}</div>`;
  }
  function bangThang(daily, gold, hasNext) {
    return `<h2>HOÀN THÀNH</h2><div class="sub">${daily ? (daily.newBest && daily.best ? 'Kỷ lục mới hôm nay!' : `Thử thách ngày · kỷ lục ${fmt(daily.best)}`) : g.lv.trial ? 'Bàn thử' : `Màn ${lvIndex + 1}`}</div>` +
      `<div class="hopThang" role="img" aria-label="${g.stars} sao"><i class="nap"></i><i class="than"></i>${[1, 2, 3].map(n => `<span class="${g.stars >= n ? 'on' : ''}">${SAO_SVG}</span>`).join('')}<i class="mat"></i></div>` +
      `<div class="res"><span data-noi18n>${fmt(g.score)}</span>${gold ? `<span>+${gold}<i class="goldDot"></i></span>` : ''}</div>` +
      (!daily && !g.lv.trial && g.stars < 3 && g.score > g.lv.stars[g.stars] * .65 ? `<div class="sub">${`Thêm ${fmt(g.lv.stars[g.stars] - g.score)} điểm là được ${g.stars + 1} sao`}</div>` : '') +
      `<div class="acts">${hasNext ? '<button class="gold" data-go="next">MÀN TIẾP</button><button class="btnGhost" data-go="again">Chơi lại</button>' : '<button class="gold" data-go="again">CHƠI LẠI</button>'}` +
      `${lvIndex < 0 ? '<button class="btnGhost" data-go="modes">Chế độ khác</button>' : '<button class="btnGhost" data-go="levels">Chọn màn</button>'}</div>`;
  }
  function showEnd(nhanh) {
    const s = endStep, van = g; endStep = null; J.toc(1); if (ht && ht.mua && !ht.xongMua) ht.xongMua = performance.now() - ht.mua; if (window.LumaXem) return;
    setTimeout(() => {
      if (g !== van || !g.over) return;                            // đã sang ván khác hoặc đã đi lại trong lúc chờ
      const o = $('ovl'), win = s.t === 'win', cuu = !win && M.canRescue(g), c = calm();
      o.classList.remove('lvMode', 'khayMode', 'cheDo'); o.classList.add('kq'); Mus('play', .45); Sac(win ? .8 : .3, 700, 1);
      const {gold, daily} = kq || {gold: 0, daily: null}; showGold();
      if (win && g.cd) {
        Snd('win'); buzz([30, 60, 30]); if (gold) setTimeout(() => { if (o.hidden) return; Snd('gold'); LumaGold.gain(gold, {from: document.querySelector('.res .goldDot') || {x: innerWidth / 2, y: innerHeight / 2}, to: readWallet().gold}); }, 500);
      } else if (win) {                                            // hộp hiện → mở nắp → từng ngôi sao rơi vào khay → Vàng bay về ví
        Snd('win'); buzz([30, 60, 30]); if (!c) setTimeout(() => Snd('mo'), 380);
        for (let n = 1; n <= g.stars; n++) setTimeout(() => { Snd('star', {n}); buzz(12); }, c ? 100 * n : 700 + n * 260);
        if (gold) setTimeout(() => { if (o.hidden) return; Snd('gold'); LumaGold.gain(gold, {from: document.querySelector('.res .goldDot') || {x: innerWidth / 2, y: innerHeight / 2}, to: readWallet().gold}); }, c ? 500 : 950 + g.stars * 260);
      } else if (g.dau && kq) {
        const w = kq.dau.w; Snd(w ? 'win' : 'lose'); if (w) buzz([30, 60, 30]); if (gold) setTimeout(() => { if (o.hidden) return; Snd('gold'); LumaGold.gain(gold, {from: document.querySelector('.res .goldDot') || {x: innerWidth / 2, y: innerHeight / 2}, to: readWallet().gold}); }, 600);
      } else if ((g.tiem || g.gio || g.ham) && kq && !cuu) {
        Snd((kq.tiem || kq.che).kyLuc ? 'win' : 'born'); if (gold) setTimeout(() => { if (o.hidden) return; Snd('gold'); LumaGold.gain(gold, {from: document.querySelector('.res .goldDot') || {x: innerWidth / 2, y: innerHeight / 2}, to: readWallet().gold}); }, 500);
      } else Snd('lose');
      o.innerHTML = (g.tiem ? bangTiem(cuu) : g.dau ? bangDau() : g.gio || g.ham ? bangChe() : g.cd ? bangCau(gold) : win ? bangThang(daily, gold, !daily && !g.lv.trial && lvIndex + 1 < LEVELS.length) : bangThua(daily, cuu)) +
        (window.LumaGoiY && !cuu ? LumaGoiY.html('bonbon') : '') + ((win || g.dau && D.thang(g)) && !c ? confetti() : '');
      o.hidden = false;
    }, calm() ? 200 : nhanh ? 380 : Math.max(500, J.flyEnd(gio()) + (g.won && !ht.mua ? 900 : 250)));      // chờ hình cuối cùng tới quầy và hộp đóng nắp
  }

  const CHAPS = ['Khai trương', 'Băng đường', 'Sô-cô-la đen', 'Tuyển chọn', 'Mứt nhà làm', 'Bánh quy', 'Tiệc trà', 'Đêm hội'];
  // Bản đồ màn: mỗi chương 10 màn nằm trên một đường uốn lượn; đoạn đã qua tô vàng, đoạn chưa tới là chấm mờ.
  // Mỗi chương là một gian của tiệm (ảnh gian-1..4.webp, chương 5–8 dùng lại theo thứ tự, chỉ tải khi cuộn tới); viên đã qua có màu nằm trong cốc giấy, chưa tới thì còn gói
  const GIAN = j => `img/gian-${j % 4 + 1}.webp?v=1`;
  let chuongMoi = -1;                                 // chương vừa xong ở ván này: bản đồ đóng nắp hộp rồi bật đèn gian kế
  const MAP_W = 380, MAP_STEP = 91, MAP_TOP = 46;
  const mapPt = (k, j) => [MAP_W / 2 + Math.sin(k * .95 + j * 1.7) * 118, MAP_TOP + k * MAP_STEP];
  function mapCurve(pts) {
    if (!pts.length) return '';
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2; d += ` C${x0.toFixed(1)} ${my} ${x1.toFixed(1)} ${my} ${x1.toFixed(1)} ${y1}`; }
    return d;
  }
  function dailyCard() {
    const day = todayIso(), open = M.dailyOpen(save, LEVELS), d = M.dailyState(save, day);
    const sub = !open ? `Qua màn ${M.DAILY_UNLOCK} để mở` : d.claimed ? `Kỷ lục ${fmt(d.best)}` : d.tries ? `Kỷ lục ${fmt(d.best)}` : 'Màn chung hôm nay';
    return `<button class="dailyBtn${d.claimed ? ' done' : ''}" data-go="daily" ${open ? '' : 'disabled'} aria-label="Thử thách ngày">` +
      `<i class="banh" style="background-position:${new Date(day + 'T12:00').getDay() / 6 * 100}% 0"></i>` +      // bánh đổi theo ngày trong tuần
      `<span class="dTx"><b>Thử thách ngày</b><small>${sub}</small></span>` +
      `<span class="dRw">${d.claimed ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : `+${M.DAILY_REWARD}<i class="goldDot"></i>`}</span></button>`;
  }
  function showLevels() {
    const o = $('ovl');
    const total = LEVELS.reduce((n, lv) => n + (save.levels[lv.id] || 0), 0);
    // việc chính của bản đồ: đang có bàn thì quay lại bàn; vừa thua thì chơi lại màn đó; còn lại là màn mới kế tiếp, hết màn mới thì màn chưa đủ 3 sao
    const coBan = !!g && !g.over, moiMo = LEVELS.findIndex((lv, i) => !save.levels[lv.id] && M.unlocked(save, LEVELS, i));
    const dich = coBan && lvIndex >= 0 ? lvIndex : g && g.over && !g.won && lvIndex >= 0 ? lvIndex : moiMo >= 0 ? moiMo : LEVELS.findIndex(lv => save.levels[lv.id] < 3);
    let html = '';
    for (let j = 0; j * 10 < LEVELS.length; j++) {
      const chunk = LEVELS.slice(j * 10, j * 10 + 10), pts = chunk.map((_, k) => mapPt(k, j));
      const cs = chunk.reduce((n, lv) => n + (save.levels[lv.id] || 0), 0);
      let lastDone = -1, nodes = '';
      chunk.forEach((lv, k) => {
        const i = j * 10 + k, st = save.levels[lv.id] || 0, open = M.unlocked(save, LEVELS, i);
        if (st) lastDone = k;
        nodes += `<button data-lv="${i}" ${open ? '' : 'disabled'} class="${i === dich ? 'dang' : ''}${st ? ' won' : open ? ' mo' : ''}" style="left:${pts[k][0].toFixed(1)}px;top:${pts[k][1]}px" aria-label="Màn ${i + 1}">` +
          `<span class="vien">${st || open ? `<i style="background-position:${(i * 5 + j) % 6 / 6 * 100}% 0"></i>` : ''}</span><b data-noi18n>${i + 1}</b><span class="ss" data-noi18n>${'★'.repeat(st)}<i>${open ? '★'.repeat(3 - st) : ''}</i></span></button>`;
      });
      const doneTo = Math.min(chunk.length - 1, lastDone + 1);
      const h = MAP_TOP + (chunk.length - 1) * MAP_STEP + 52;
      const xong = chunk.every(lv => save.levels[lv.id]), sang = M.unlocked(save, LEVELS, j * 10);
      html += `<section class="gian${sang ? '' : ' toi'}${chuongMoi === j - 1 && chuongMoi >= 0 ? ' bat' : ''}" data-g="${j}"><div class="chap">${CHAPS[j] || ''}</div><div class="chapSt" data-noi18n>★ ${cs}/${chunk.length * 3}${xong ? `<span class="hopChap${chuongMoi === j ? ' moi' : ''}"><i></i><i></i></span>` : ''}</div>` +
        `<div class="lvGrid lvMap" style="height:${h}px"><svg class="mapLine" viewBox="0 0 ${MAP_W} ${h}" aria-hidden="true">` +
        `<path class="todo" d="${mapCurve(pts)}"/>${lastDone >= 0 ? `<path class="done" d="${mapCurve(pts.slice(0, doneTo + 1))}"/>` : ''}</svg>${nodes}</div></section>`;
    }
    moBang(`<div class="sub"><span data-noi18n>★ ${total}/${LEVELS.length * 3}</span></div><div class="lvScroll">${html}</div>` + (coBan ? `<div class="acts"><button class="gold" data-go="close">${g.movesUsed || lvIndex < 0 ? 'CHƠI TIẾP' : `CHƠI MÀN ${lvIndex + 1}`}</button></div>` : dich >= 0 ? `<div class="acts"><button class="gold" data-lv="${dich}">${`CHƠI MÀN ${dich + 1}`}</button></div>` : ''), 'Chế độ', showModes);
    const cuon = o.querySelector('.lvScroll'), anhGian = e => { if (!e.dataset.t) { e.dataset.t = 1; e.style.setProperty('--anh', `url(${new URL(GIAN(+e.dataset.g), location.href).href})`); } };
    const nhin = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { anhGian(e.target); nhin.unobserve(e.target); } }), {root: cuon, rootMargin: '300px 0px'}); o.querySelectorAll('.gian').forEach(e => nhin.observe(e));
    const moi = chuongMoi; chuongMoi = -1;
    if (moi >= 0) {                                   // xong chương: dừng ở hộp vừa đóng nắp, rồi cuộn xuống gian kế đang bật đèn
      const h = cuon.querySelector(`[data-g="${moi}"]`), ke = cuon.querySelector(`[data-g="${moi + 1}"]`), k = cuon.getBoundingClientRect().height / cuon.clientHeight || 1, toi = e => (e.getBoundingClientRect().top - cuon.getBoundingClientRect().top) / k + cuon.scrollTop - 6;
      cuon.scrollTop = toi(h); setTimeout(() => Snd('hop'), calm() ? 0 : 900);
      if (ke) { anhGian(ke); setTimeout(() => { if (o.hidden || !cuon.isConnected) return; cuon.scrollTo({top: toi(ke), behavior: calm() ? 'auto' : 'smooth'}); Snd('born'); }, calm() ? 600 : 1900); }
      return;
    }
    const tgt = cuon.querySelector(`[data-lv="${dich}"]`);
    // không dùng scrollIntoView: nó cuộn cả khung game (canvas hiệu ứng thò dưới mép) làm mất thanh trên
    if (tgt && dich > 1) { const sc = cuon, k = sc.getBoundingClientRect().height / sc.clientHeight || 1; sc.scrollTop += (tgt.getBoundingClientRect().top - sc.getBoundingClientRect().top) / k - sc.clientHeight / 2 + 40; }
  }

  $('ovl').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.lv) { const i = +b.dataset.lv; if (g && !g.over && g.movesUsed && i === lvIndex) return tiepBan();      // chạm màn đang chơi dở là chơi tiếp, muốn chơi lại thì đã có nút Chơi lại
      return void LumaConfirm.lose({title: `Sang màn ${i + 1}?`, okText: 'SANG MÀN'}).then(ok => { if (ok) start(i); }); }
    if (b.dataset.cau) { const c = CAU.find(x => x.id === b.dataset.cau); if (g && g.cd && !g.over && g.lv.id === c.id) return tiepBan(); return void LumaConfirm.lose({title: 'Sang Khay câu đố?', okText: 'GIẢI ĐỐ'}).then(ok => { if (ok) startCau(c); }); }
    if (b.dataset.muc) { mucDau = +b.dataset.muc; Snd('select'); return $('ovl').querySelectorAll('[data-muc]').forEach(e => e.setAttribute('aria-pressed', +e.dataset.muc === mucDau)); }
    const dauVoi = m => LumaConfirm.lose({title: 'Sang Đấu đầu bếp?', okText: 'VÀO BẾP'}).then(ok => { if (ok) startDau(m); }); if (b.dataset.dau) return void dauVoi(+b.dataset.dau);
    const go = b.dataset.go; if (go === 'map') return showLevels(); if (go === 'dau') { if (g && g.dau && !g.over) return tiepBan(); return showDau(); } if (go === 'vaobep') return void dauVoi(mucDau);
    if (go === 'khay') return showKhay(); if (go === 'cauke') return startCau(cauKe());
    if (go === 'cuu') return nuocCuu();
    if (g && M.canRescue(g) && (go === 'again' || go === 'levels' || go === 'modes')) { ghi(true); g.undoLeft = 0; }      // không dùng Nước cứu: giờ mới tính thua
    if (go === 'next') chuongMoi >= 0 ? showLevels() : start(lvIndex + 1);
    else if (go === 'again') restart();
    else if (go === 'daily') LumaConfirm.lose({title: 'Sang Thử thách ngày?', okText: 'SANG MÀN'}).then(ok => { if (ok) startDaily(); });
    else if (go === 'tiem') { if (g && g.tiem && !g.over) return tiepBan(); LumaConfirm.lose({title: 'Sang Tiệm đông khách?', okText: 'MỞ TIỆM'}).then(ok => { if (ok) startTiem(); }); }
    else if (go === 'gio') { if (g && g.gio && !g.over) return tiepBan(); LumaConfirm.lose({title: 'Sang Giờ vàng?', okText: 'VÀO CHƠI'}).then(ok => { if (ok) startGio(); }); }
    else if (go === 'ham') { if (g && g.ham && !g.over) return tiepBan(); LumaConfirm.lose({title: 'Xuống Hầm sô-cô-la?', okText: 'XUỐNG HẦM'}).then(ok => { if (ok) startHam(); }); }
    else if (go === 'levels') showLevels(); else if (go === 'modes') showModes();
    else if (go === 'close') tiepBan();
  });
  function tiepBan() { tuBan = false; if (g && g.over) showModes(); else { $('ovl').hidden = true; Mus('play'); if (!busy) hud(); } }
  // rời bàn ra bản đồ: ván vừa xong thì đợi bảng kết quả, đừng để bảng đè lên bản đồ
  const raBanDo = e => { if (e) e.preventDefault(); if (!$('ovl').hidden) return; if (!g || !g.over) g && g.cd ? showKhay() : g && g.dau ? showDau() : lvIndex < 0 && g && !g.lv.trial ? showModes() : showLevels(); };
  $('btnLevels').addEventListener('click', e => { if (!$('ovl').hidden) return; raBanDo(e); if ($('ovl').hidden) return; tuBan = true; const v = $('ovl').querySelector('.bxBack'); if (v) { v.setAttribute('aria-label', 'Quay lại'); v.querySelector('span').textContent = ''; } }); $('btnMap').addEventListener('click', raBanDo);
  addEventListener('lumabang', e => { bangMo = !!e.detail; if (!e.detail) showGold(); });                  // vừa mua hay nhận Vàng trong bảng Plaza
  // đang có gì để mất (kit/confirm.js): đã đi ít nhất một nước và màn chưa tính kết quả xong
  // rời game thì ván dở được giữ lại nên không mất gì; bỏ ván (chơi lại, sang màn khác) mới mất
  LumaConfirm.risk(roi => !g || g.lv.trial || g.cd || !g.movesUsed || g.over || (roi && daGiu()) ? null : {lines: ['Màn đang chơi sẽ bị bỏ, đi lại từ đầu.']});
  LumaBack.add(() => { if (!$('ovl').hidden) { if (tuBan) { tiepBan(); return true; } if (!$('ovl').classList.contains('khayMode')) return false; showModes(); return true; } raBanDo(); return true; });      // nút Back của điện thoại: đang chơi → bản đồ màn (bàn vẫn giữ)
  $('btnRestart').addEventListener('click', () => { if (!busy) LumaConfirm.lose({title: 'Chơi lại từ đầu?', okText: 'CHƠI LẠI'}).then(ok => { if (ok) restart(); }); });
  $('btnHint').addEventListener('click', () => { if (busy || !g || g.over || toiMay()) return; if (g.cd) return goiYCau(); hintMove = goiYNuoc(); if (hintMove) hintMove.forced = true; Snd('hint'); });
  const nuocCuu = () => {
    if (busy || !g || !bo().undo(g)) return;
    disp = M.snap(g); cream = g.cream.map(r => r.slice()); sel = null; hintMove = null; J.reset(); datSo(); ghi(); hud(); if (LV) LV.full(); if (!g.cd) toast('Nước cứu'); else $('loi').hidden = true; Snd('undo');
    $('ovl').hidden = true; Mus('play'); lastAct = gio();
  };
  $('btnUndo').addEventListener('click', nuocCuu);

  /* ---------- chạm / vuốt ---------- */
  function cellAt(e) {
    const r = cv.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * g.W), y = Math.floor((e.clientY - r.top) / r.height * g.H);
    return x >= 0 && y >= 0 && x < g.W && y < g.H && g.mask[y][x] ? [x, y] : null;
  }
  const diDuoc = p => { const c = disp[p[1]][p[0]]; return !!c && (c.k === 'p' || c.k === 'd') && !c.i; };
  cv.addEventListener('pointerdown', e => {
    if (!g || g.over || down || dung || toiMay()) return;                             // đang vuốt bằng một ngón: ngón thứ hai chạm nhầm thì bỏ qua
    const p = cellAt(e); if (!p) return;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    down = {p, id: e.pointerId, x: e.clientX, y: e.clientY, k: cv.getBoundingClientRect().width / (g.W * CELL)};
    drag = !busy && diDuoc(p) ? {p, dx: 0, dy: 0, n: null, t0: gio()} : null;
    lastAct = gio();
  });
  const letGo = () => { if (drag && !calm()) back = Object.assign(drag, {t0: gio()}); drag = null; };
  cv.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y, th = CELL * down.k * .32;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < th) {
      if (drag) { const hz = Math.abs(dx) > Math.abs(dy), k = CELL * down.k; drag.dx = hz ? dx / k : 0; drag.dy = hz ? 0 : dy / k; drag.n = hz ? [down.p[0] + Math.sign(dx), down.p[1]] : [down.p[0], down.p[1] + Math.sign(dy)]; }
      return;
    }
    const p = down.p; down = null; const held = drag; letGo(); if (held) back = null;
    const b = Math.abs(dx) > Math.abs(dy) ? [p[0] + Math.sign(dx), p[1]] : [p[0], p[1] + Math.sign(dy)];
    if (b[0] >= 0 && b[1] >= 0 && b[0] < g.W && b[1] < g.H) tryMove(p, b, held ? .32 : 0);
  });
  cv.addEventListener('pointerup', e => {
    if (!down || e.pointerId !== down.id) return;
    const p = down.p; down = null; letGo();
    if (busy) return;
    if (sel && Math.abs(sel[0] - p[0]) + Math.abs(sel[1] - p[1]) === 1) return tryMove(sel, p);
    sel = !diDuoc(p) || (sel && sel[0] === p[0] && sel[1] === p[1]) ? null : p;
    if (sel) Snd('select');
  });
  cv.addEventListener('pointercancel', e => { if (!down || e.pointerId !== down.id) return; down = null; letGo(); });

  // dự phòng khi trình duyệt dừng requestAnimationFrame (trang chạy nền): vẫn đẩy diễn hoạt tới bước sau để luật không bị kẹt
  setInterval(() => { if (anim && gio() - anim.t0 >= anim.dur + 80) finishAnim(); }, 100);
  // gợi ý tự hiện khi đứng yên lâu
  setInterval(() => { if (g && !window.LumaXem && !busy && !g.over && !g.cd && !dung && !toiMay() && !hintMove && !bai && gio() - lastAct > 4500) hintMove = goiYNuoc(); }, 500);
  addEventListener('resize', () => { if (g) { layout(); if (bai) veTay(); } });

  J.init({wrap: $('boardWrap'), after: cv, art: c => art(c), snd: Snd, buzz, duck: (v, ms) => window.BonbonSound && BonbonSound.dip && BonbonSound.dip(v, ms)});
  showGold();
  const firstOpen = LEVELS.findIndex((lv, i) => !save.levels[lv.id] && M.unlocked(save, LEVELS, i));
  if (TRIAL) startTrial(); else if (!tiepVan()) { start(firstOpen < 0 ? 0 : firstOpen); showModes(); }
  // máy người chơi gửi từng nước đi (kèm các bước nổ, rơi đã tính sẵn); máy người xem diễn lại đúng các bước đó
  if (LV) {
    let xemId = '';
    const nhan = (x, ten) => { begin(x.lv, 1, ten); g = x; disp = M.snap(g); cream = g.cream.map(r => r.slice()); buildGoals(); layout(); datSo(); hud(); };
    const kqXem = () => {                                          // mã kết quả cho người xem: docs/KE-HOACH-XEM-BAN-2.md
      const q = kq || {}, r = q.tiem || q.che || {}, n = {n: g.score, u: 'd'};
      if (g.dau) { const w = D.thang(g); return {k: w ? 'thang' : 'thua', w: +!!w, n: g.dau.diem[0], u: 'd'}; }
      if (g.tiem) return {k: 'luot', n: g.tiem.so, u: 'k', rec: r.kyLuc && g.tiem.so ? 1 : 0};
      if (g.gio) return {k: 'gio', ...n, rec: r.kyLuc && g.score ? 1 : 0};
      if (g.ham) return {k: 'luot', n: g.ham.sau, u: 'm', rec: r.kyLuc && g.ham.sau ? 1 : 0};
      if (g.cd) return g.won ? {k: 'man', w: 1} : {k: 'luot'};
      return g.won ? {k: 'man', w: 1, ...n, sao: g.stars, rec: q.daily && q.daily.newBest && q.daily.best ? 1 : 0} : {k: 'luot', ...n};
    };
    LV.game({id: 'bonbon', rate: 2, eye: '17%', label: () => $('ovl').hidden || !$('ovl').classList.contains('lvMode') ? $('lvName').textContent : 'Chọn màn',
      snap: full => { const o = !$('ovl').hidden, d = {st: g && g.over && !busy ? 'over' : o && $('ovl').classList.contains('lvMode') ? 'ready' : 'play', sc: g ? g.score : 0, kq: g && g.over && !busy ? kqXem() : undefined, con: g && g.gio ? Math.round(g.gio.con / 500) * 500 : undefined, ten: $('lvName').textContent}; if (g && full) d.g = goi(); return d; },
      apply: d => {
        const k = x => [x.lv.id, x.movesUsed, x.moves, x.undoLeft].join();
        $('ovl').hidden = true;
        if (d.con !== undefined && g && g.gio && !busy && !d.ev && Math.abs(g.gio.con - d.con) > 700) { g.gio.con = d.con; veGio(); }
        if (d.ev) for (const e of d.ev) {
          if (!g || !xemId) { nhan(e.g, d.ten); xemId = k(g); continue; }
          if (queue.length > 14) { queue = []; anim = null; busy = false; endStep = null; disp = M.snap(g); cream = g.cream.map(r => r.slice()); J.reset(); datSo(); }      // tụt lại xa: bỏ diễn hoạt cũ
          g = e.g; xemId = k(g); play(e.steps); hud(true);
        } else if (d.g && !busy && k(d.g) !== xemId) { nhan(d.g, d.ten); xemId = k(g); }
      }});
  }
  requestAnimationFrame(draw);
  window.BONBON_DEBUG = {get g() { return g; }, get busy() { return busy; }, start, startTiem, startCau, startDau, startGio, startHam, showModes, showLevels, showDau, D, X, H, get dung() { return dung; }, showKhay, K, CAU, tryMove, M, T, render, addFx, fx, J, startTrial, get buffered() { return buffered; }, get anim() { return anim; }, get ht() { return ht; }, get bai() { return bai; }, get hoc() { return hoc; }, datLai() { disp = M.snap(g); datSo(); hud(); }, sync() { disp = M.snap(g); }};
})();
