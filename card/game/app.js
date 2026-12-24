/* LUMA POKER — sảnh + bàn chơi offline (M1).
 * Luật nằm trong core/ (đã test). File này chỉ: dựng giao diện, phát sự kiện thành hoạt ảnh, hỏi người chơi, gọi bot, ghi ví.
 * Bot chỉ nhận Table.view(T, ghế của bot).
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const K = LP_CARDS, TB = LP_TABLE, EQ = LP_EQUITY, BOT = LP_BOT, MD = LP_MODES, ECO = LP_ECO, NG = LP_NGUOI, HU = LP_HU, LY = LP_LUYEN;
  const HERO = 0, TURN_MS = 20000;
  const SUIT = ['♠', '♥', '♦', '♣'], RK = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const trim = x => x.replace(/\.?0+$/, ''), fmt = n => n >= 1e9 ? trim((n / 1e9).toFixed(2)) + 'B' : n >= 1e6 ? trim((n / 1e6).toFixed(2)) + 'M' : n >= 1e3 ? trim((n / 1e3).toFixed(2)) + 'K' : String(n);
  // số chip ở bàn: hiện theo chip, hoặc theo số big blind (Cài đặt)
  const tien = n => G.theoBB && G.T && G.T.bb ? (Math.round(n / G.T.bb * 10) / 10).toLocaleString() + 'BB' : fmt(n);
  const today = () => new Date().toLocaleDateString('sv-SE');
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  // Khoảng chờ của HOẠT ẢNH đi qua đây: "Hoạt ảnh nhanh" (Cài đặt) thì rút ngắn, chạm bàn lúc lật bài thì qua luôn (voi).
  // KHÔNG rút giờ nghĩ của bot, không cho tua ván khi mình đã bỏ bài: người thật không tua được, làm vậy là lộ bot (Sếp 23/12).
  const dangCho = new Set(), nhip = () => G.tut ? 1 : G.voi ? .05 : G.nhanh ? .6 : 1;
  const wait = ms => new Promise(r => { const o = { r }; o.t = setTimeout(() => { dangCho.delete(o); r(); }, ms * nhip()); dangCho.add(o); });
  function voi() { dangCho.forEach(o => { clearTimeout(o.t); o.r(); }); dangCho.clear(); }

  // ---------- vị trí ghế (khung 450×900). Ghế 0 luôn là người chơi ----------
  const SEATS = {
    // bố cục theo ảnh mẫu: người chơi góc dưới trái, bài người chơi giữa đáy, 2 ghế sau lưng người chia bài
    9: [[128, 754], [78, 612], [80, 408], [100, 285], [126, 160], [324, 160], [350, 285], [370, 408], [372, 612]],
    6: [[128, 754], [80, 400], [126, 160], [324, 160], [370, 400], [370, 576]]
  };
  const CENTER = [225, 420], DEALER = [225, 200], PILE = [225, 390];
  // máy thấp (khung cao 800–900): dồn các hàng ghế lại, giữ nguyên cỡ mọi thứ. fy đổi tung độ thiết kế 900 sang khung thật.
  let thap = 0;   // số đơn vị bị thiếu so với 900
  const CO = [[0, 0], [160, .2], [285, .34], [408, .54], [474, .62], [612, .82], [754, 1], [900, 1]];
  const fy = y => { if (!thap) return y; let k = 1; while (k < CO.length - 1 && y > CO[k][0]) k++; const a = CO[k - 1], b = CO[k]; return Math.round(y - thap * (a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))))); };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // chip cược nằm cạnh ghế, không đè avatar/nhãn tên: ghế hàng trên đặt chip phía dưới-trong, hàng giữa đặt sát bên, hàng 416 đặt xa hơn để tránh đống chip giữa bàn
  const betPos = i => { const b = betRaw(i); return [b[0], fy(b[1])]; };
  const betRaw = i => { if (i === HERO) return [205, 689]; const p = SEATS[G.size][i], s = p[0] > 225 ? -1 : 1; if (p[1] > 560) return [p[0] + s * 60, p[1] - 38]; // hàng ghế dưới: chip nằm dưới bài chung, trên hàng tố nhanh
    return p[1] < 200 ? [p[0] + s * 70, p[1] + 95] : p[1] > 400 && p[1] < 430 ? [p[0] + s * 62, p[1]] : [p[0] + s * 66, p[1]]; };
  const holePos = i => i === HERO ? [225, fy(776)] : [G.pos[i][0], G.pos[i][1] + 6];
  const BW = 55, boardX = k => 225 - (5 * BW + 4 * 4) / 2 + k * (BW + 4);   // bài chung 55×79 (trước 46×66)
  // Vị trí đống chip giữa bàn, nhãn POT và 5 lá chung tính từ khoảng trống giữa các hàng ghế (không đè ghế nào):
  // 9 ghế: hàng ghế 416 kết thúc y≈478, hàng 598 bắt đầu y≈561 → bài chung (cao 66) nằm giữa hai hàng, đống chip + nhãn POT ngay phía trên.
  // (mỗi ghế cao ~99: từ pos-37 đến pos+62; tọa độ này là khung thiết kế 450×900)
  let BOARD_Y = 474;
  function layout() {
    const nine = G.size >= 9; BOARD_Y = fy(nine ? 474 : 466); PILE[1] = fy(nine ? 392 : 330); CENTER[1] = fy(420); DEALER[1] = fy(200);
    $('table').style.setProperty('--by', BOARD_Y + 'px');
    const pp = $('potPile'); if (pp) pp.style.top = PILE[1] + 'px'; const pt = $('pot'); if (pt) pt.style.top = (PILE[1] + 32) + 'px';
    DEPTH.py = PILE[1]; const ps = $('possible'); if (ps) ps.style.top = BOARD_Y + 'px';
  }

  // ---------- ảnh (chờ ảnh Codex; thiếu thì dùng hình CSS) ----------
  const ART = {};
  function probe(name, url) { return new Promise(res => { const im = new Image(); im.onload = () => { ART[name] = new URL(url, location.href).href; res(true); }; im.onerror = () => res(false); im.src = url; }); }
  const AV_COLORS = ['#9c43e5', '#dc2936', '#62ac2a', '#dba92c', '#2b7ec9', '#c93196', '#2063a0', '#8f4c13', '#62ac2a', '#af1f29'];
  // tên và ảnh đại diện của người chơi: lưu riêng trên máy (ảnh chụp không gửi đi đâu)
  // chưa tự đặt tên thì lấy tên tài khoản Google (như Plaza)
  const tenAcct = () => { try { return String((JSON.parse(LP.ls.get('lpAcct') || 'null') || {}).name || '').trim().slice(0, 18); } catch (e) { return ''; } };
  const heroName = () => LP.ls.get('lpName') || tenAcct() || 'Bạn';
  // tên gửi cho NGƯỜI KHÁC thấy: "Bạn" chỉ đúng khi mình tự nhìn mình, nên người chưa có tên thành "Khách 1234" (số giữ cố định trên máy)
  function tenGui() {
    const n = heroName(); if (n !== 'Bạn') return n;
    let k = LP.ls.get('lpKhach'); if (!/^\d{4}$/.test(k || '')) { k = String(1000 + Math.floor(Math.random() * 9000)); LP.ls.set('lpKhach', k); }
    return 'Khách ' + k;
  }
  const heroArt = () => LP.ls.get('lpAvatar') || 'p1';
  { const ph = LP.ls.get('lpPhoto'); if (ph) ART['av-photo'] = ph; }
  function avatarStyle(el, p) {
    if (p.art && ART['av-' + p.art]) { el.style.backgroundImage = `url(${ART['av-' + p.art]})`; el.textContent = ''; return; }
    const c = AV_COLORS[p.ci % AV_COLORS.length];
    el.style.backgroundImage = `radial-gradient(circle at 35% 30%,${c},#140f18 85%)`;
    el.innerHTML = `<span style="display:grid;place-items:center;height:100%;font:900 22px/1 var(--display);color:#fff;text-shadow:0 2px 4px #000">${esc(((p.name || '?').split(' ').pop() || '?')[0])}</span>`;
  }

  // ---------- âm thanh ----------
  const S = (n, o) => LP.sfx(n, o);
  const SYN = {
    tap() { LP.tone(900, .03, 'triangle', .04); }, open() { LP.noise(.12, .08, 3000); },
    deal() { LP.noise(.05, .18, 3500); }, flip() { LP.noise(.04, .25, 5000); LP.tone(1400, .03, 'triangle', .03); },
    chip() { LP.tone(2600, .04, 'square', .02); LP.tone(3300, .03, 'square', .015); },
    'chips-pot'() { for (let i = 0; i < 7; i++) setTimeout(() => LP.tone(2200 + Math.random() * 1500, .04, 'square', .015), i * 35); },
    'chips-stack'() { for (let i = 0; i < 4; i++) setTimeout(() => LP.tone(2400 + Math.random() * 1200, .04, 'square', .015), i * 40); },
    check() { LP.noise(.04, .3, 800); setTimeout(() => LP.noise(.04, .3, 800), 110); }, fold() { LP.noise(.12, .12, 1800); },
    allin() { LP.tone(70, .7, 'sine', .35, -30); LP.noise(.5, .35, 700); },
    win() { [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => LP.tone(f, .3, 'sine', .07), i * 90)); },
    bigwin() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => setTimeout(() => LP.tone(f, .45, 'triangle', .07), i * 90)); },
    rare() { LP.tone(55, 1.2, 'sine', .4, -10); [1046, 1318, 1568, 2093].forEach((f, i) => setTimeout(() => LP.tone(f, .6, 'sine', .05), 200 + i * 110)); },
    lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => LP.tone(f, .3, 'triangle', .06), i * 140)); },
    tick() { LP.tone(1800, .02, 'square', .02); }, timeout() { LP.tone(880, .12, 'square', .05); setTimeout(() => LP.tone(660, .16, 'square', .05), 140); },
    coin() { [1568, 2093].forEach((f, i) => setTimeout(() => LP.tone(f, .12, 'sine', .05), i * 70)); }, gem() { [2093, 2637, 3136].forEach((f, i) => setTimeout(() => LP.tone(f, .2, 'sine', .04), i * 70)); },
    slide() { LP.tone(500, .12, 'sine', .03, 400); }, heartbeat() { LP.tone(60, .18, 'sine', .4); setTimeout(() => LP.tone(55, .2, 'sine', .3), 260); },
    squeeze() { LP.noise(.6, .05, 1200); }, whoosh() { LP.noise(.25, .12, 2500); }, levelup() { [523, 784, 1046].forEach((f, i) => setTimeout(() => LP.tone(f, .25, 'triangle', .07), i * 100)); },
    shuffle() { for (let i = 0; i < 10; i++) setTimeout(() => LP.noise(.03, .12, 4000), i * 45); }
  };
  const SFX_NAMES = Object.keys(SYN);

  // ---------- trạng thái ----------
  const G = window.G = { T: null, mode: null, room: null, size: 9, level: 'normal', pos: SEATS[9], people: [], disp: null, busy: false, hand: null, sng: null, cfg: null };
  const K_SW = 'lpSharedWallet';
  const readSW = () => { try { const o = JSON.parse(LP.ls.get(K_SW) || 'null'); return o && typeof o.chips === 'number' ? o : null; } catch (e) { return null; } };
  const tableStack = () => (G.mode === 'cash' && G.T && G.T.seats && G.T.seats[HERO]) ? Math.max(0, G.T.seats[HERO].stack | 0) : 0;
  let W = ECO.unpack(LP.ls.get('lpWallet') || 'null');
  function writeSW(src) {
    const now = Date.now(), cu = readSW();                    // Vàng là của LUMA World: ghi lại y nguyên số đang có trong máy
    if (cu && cu.gold >= 0) W.gold = cu.gold;
    W._swAt = now;
    LP.ls.set(K_SW, JSON.stringify({
      chips: Math.max(0, Math.floor((W.chips || 0) + tableStack())),
      gold: Math.max(0, Math.floor((cu ? cu.gold : W.gold) || 0)),
      updatedAt: now,
      source: src || 'poker'
    }));
  }
  function pullSW() {
    const sw = readSW();
    if (sw && (sw.updatedAt || 0) > (W._swAt || 0)) {
      W.chips = Math.max(0, Math.floor(sw.chips) - tableStack());
      W._swAt = sw.updatedAt;
      keepOwned();                                           // tab kia vừa mua hay đổi đồ: nhận trước, đừng ghi bản cũ đè lên
      LP.ls.set('lpWallet', ECO.pack(W));
      return true;
    }
    return false;
  }
  // đồ đã sở hữu chỉ có thêm, không mất: tab khác (mở game 2 nơi) có thể ghi ví cũ đè lên → gộp lại trước khi lưu (bản có kiểm mã)
  const keepOwned = () => { const s = ECO.unpack(LP.ls.get('lpWallet') || 'null'), o = s.owned || {}; Object.keys(o).forEach(k => { if (o[k]) W.owned[k] = Math.max(+W.owned[k] || 0, +o[k] || 1); }); if ((s.eqAt || 0) > (W.eqAt || 0)) { W.eq = s.eq; W.eqAt = s.eqAt; setTimeout(() => G.reskin && G.reskin()); } };   // đồ đang dùng: lần đổi sau cùng thắng
  addEventListener('storage', e => { if (e.key === 'lpWallet') keepOwned(); });
  const saveW = (noSync, skipSW) => {
    keepOwned();
    if (!skipSW) writeSW('poker');
    LP.ls.set('lpWallet', ECO.pack(W));
    if (!noSync && G.srvWallet && G.srvWallet.on()) G.srvWallet.schedule();
  };
  // ván dở bàn thường lần trước (tắt app giữa chừng): trả chip trên bàn về ví
  let hadSeat = false;
  try { const s = JSON.parse(LP.ls.get('lpSeat') || 'null'); if (s && s.chips > 0) { ECO.addChips(W, s.chips); W.earnedChips -= s.chips; hadSeat = true; } LP.ls.del('lpSeat'); } catch (e) {}
  // số Chip lần cuối trong máy nằm ở lpSharedWallet (nhà cũ chung với Plaza; đổi chỗ là người chơi mất Chip)
  {
    const sw = readSW();
    if (sw && !hadSeat && (sw.updatedAt || 0) > (W._swAt || 0)) {
      W.chips = Math.max(0, Math.floor(sw.chips));
      W._swAt = sw.updatedAt;
      LP.ls.set('lpWallet', ECO.pack(W));
    } else {
      if (!sw) {
        try {
          const ps = JSON.parse(LP.ls.get('lpPlazaState') || 'null');
          if (ps && typeof ps.chips === 'number') {
            if (ps.syncedAt > 0) { W.chips = Math.max(0, Math.floor(ps.chips)); }
            else {
              if (W.chips === ECO.START_CHIPS && ps.chips !== ECO.START_CHIPS) W.chips = Math.max(0, Math.floor(ps.chips));
            }
          }
        } catch (e) {}
      }
      saveW(true);
    }
  }

  // ---------- dựng bàn ----------
  function makeCard(code, cls, up) {
    const d = document.createElement('div'); d.className = 'card ' + (cls || '') + (up ? ' up' : '');
    const red = code != null && (code & 3) === 1 || code != null && (code & 3) === 2;
    d.innerHTML = `<div class="in"><div class="b"></div><div class="f${red ? ' red' : ''}${code == null ? '' : ' su' + (code & 3)}">${code == null ? '' : faceHTML(code)}</div></div>`;
    d.dataset.c = code == null ? '' : code; return d;
  }
  function faceHTML(c) { const r = RK[c >> 2], s = SUIT[c & 3]; return `<span class="r">${r}</span><span class="s1">${s}</span><span class="s2">${s}</span>`; }
  function setFace(d, c) { d.dataset.c = c; const f = d.querySelector('.f'); f.className = 'f' + ((c & 3) === 1 || (c & 3) === 2 ? ' red' : '') + ' su' + (c & 3); f.innerHTML = faceHTML(c); }
  const place = (el, x, y, rot) => { el.style.transform = `translate(${x}px,${y}px)` + (rot ? ` rotate(${rot}deg)` : ''); };

  function buildTable() {
    const st = $('seats'); st.innerHTML = '';
    G.pos = SEATS[G.size].map(p => [p[0], fy(p[1])]); layout();
    G.pos.forEach((p, i) => {
      const s = document.createElement('div'); s.className = 'seat' + (p[1] > fy(560) && i !== HERO ? ' ngang' : ''); s.id = 'seat' + i; s.style.left = p[0] + 'px'; s.style.top = p[1] + 'px';
      const side = i === HERO ? 'T' : p[0] <= 225 ? 'L' : 'R';
      s.innerHTML = `<div class="ring"></div><div class="av"></div><i class="avf"></i><div class="lv"></div><div class="nm"></div><div class="stk"></div>
        <div class="bub ${side}" data-side="${side}"></div><div class="handname"></div><div class="tell"></div>`;
      st.appendChild(s);
      s.onclick = () => { const q = G.people[i]; if (!G.T) return; if (!q || !G.T.seats[i]) { if (i !== HERO && G.seatMenu && !G.tut) G.seatMenu(i); return; } if (i !== HERO && G.openThrow) { G.openThrow(i); return; } LP.toast(i === HERO ? 'Bạn · rank ' + (q.rk || heroRk()) : q.rk ? q.name + ' · rank ' + q.rk : q.name); };
      const b = document.createElement('div'); b.className = 'bet'; b.id = 'bet' + i; b.innerHTML = '<div class="bStk"></div><span class="bAmt"></span>'; const bp = betPos(i); if (i !== HERO && betRaw(i)[1] > 380 && betRaw(i)[1] < 445) b.dataset.up = 1; b.style.left = bp[0] + 'px'; b.style.top = bp[1] + 'px'; b.style.opacity = 0;
      st.appendChild(b);
    });
    const db = document.createElement('div'); db.className = 'dbtn'; db.id = 'dbtn'; db.textContent = 'D'; db.style.left = '-80px'; st.appendChild(db); // chưa có ván: giấu nút D
    $('possible').style.opacity = 0; $('pot').style.opacity = 0;
    $('board').innerHTML = '<div class="slot"></div>'.repeat(5);
    $('cards').innerHTML = ''; $('heroCards').innerHTML = '';
    drawTable();
    buildTableBacks(); reskin();
  }
  // đổi cỡ màn khi đang ở bàn (xoay, thanh địa chỉ ẩn hiện): đặt lại chỗ, không dựng lại bàn
  function xepLai() {
    if (!G.pos || !G.T || $('table').hidden) return; G.pos = SEATS[G.size].map(p => [p[0], fy(p[1])]); layout();
    G.pos.forEach((p, i) => { const s = $('seat' + i), b = $('bet' + i); if (!s) return; s.style.left = p[0] + 'px'; s.style.top = p[1] + 'px'; const q = betPos(i); b.style.left = q[0] + 'px'; b.style.top = q[1] + 'px'; });
    document.querySelectorAll('#cards .card').forEach(c => {
      if (c.dataset.b != null) return place(c, boardX(+c.dataset.b), BOARD_Y);
      const i = c.dataset.seat, r = +c.dataset.r; if (i == null) return; const hp = holePos(+i);
      if (+i === HERO) place(c, hp[0] - 61 + r * 48, hp[1] - 50 + (r ? 3 : 0), r ? 7 : -7); else place(c, hp[0] - 18 + r * 13, hp[1] + 2, r ? 9 : -9);
    });
  }
  // bàn dài nhìn phối cảnh (SVG): viền da tối, mặt bàn theo đồ trang trí, đường viền hoa văn, logo mờ
  const FELT = { 'felt-stone': ['#6d625a', '#51473f', '#2c2622'], 'felt-velvet': ['#5e3c68', '#3c2645', '#1d1222'],
    'felt-emerald': ['#2e6e57', '#1b4838', '#0b231a'], 'felt-onyx': ['#46464c', '#2a2a2f', '#101012'] };
  const RO = { 'felt-nebula': .6, 'felt-marble': .62, 'felt-onyx': .55, 'felt-midnight': .62, 'felt-velvet': .5, 'felt-tet': .62 };      // tranh vẽ rõ nét: phủ thẳng, vừa đủ mờ để bài và số vẫn nổi
  const RIM = 'M -40 930 L -6 640 C 18 430, 40 330, 76 262 C 110 202, 168 184, 225 184 C 282 184, 340 202, 374 262 C 410 330, 432 430, 456 640 L 490 930 Z';
  const IN1 = 'M -18 930 L 14 640 C 36 440, 58 344, 90 280 C 120 222, 172 204, 225 204 C 278 204, 330 222, 360 280 C 392 344, 414 440, 436 640 L 468 930 Z';
  const IN2 = 'M 4 930 L 34 640 C 55 450, 75 358, 104 298 C 131 246, 178 226, 225 226 C 272 226, 319 246, 346 298 C 375 358, 395 450, 416 640 L 446 930';
  function drawTable() {
    const it = ECO.item(W.eq.felt) || ECO.item('felt-stone'), lk = it.look || {}, c = lk.c || FELT['felt-stone'], tex = ART[it.id], logo = ART.logo;
    const rimS = lk.rim ? 'rgba(251,197,67,.85)' : 'rgba(255,230,200,.18)', rimW = lk.rim ? 3 : 1.5, mzS = lk.rim ? 'rgba(251,197,67,.5)' : 'rgba(255,240,220,.22)', op = lk.op || .28, co = RO[it.id] ? 320 : 200;
    $('felt').innerHTML = `<svg viewBox="0 0 450 900" preserveAspectRatio="none"><defs>
      <linearGradient id="rimG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a2c"/><stop offset=".12" stop-color="#3b241d"/><stop offset=".45" stop-color="#24151a"/><stop offset="1" stop-color="#0d0709"/></linearGradient>
      <linearGradient id="goG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2a766"/><stop offset=".2" stop-color="#8a5530"/><stop offset=".6" stop-color="#4a2a1a"/><stop offset="1" stop-color="#1c0f0c"/></linearGradient>
      <linearGradient id="sangG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9c6" stop-opacity=".75"/><stop offset=".3" stop-color="#ffd9a0" stop-opacity=".26"/><stop offset=".8" stop-color="#ffd9a0" stop-opacity=".05"/></linearGradient>
      <radialGradient id="denG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe6b4" stop-opacity=".34"/><stop offset=".45" stop-color="#fdd896" stop-opacity=".15"/><stop offset="1" stop-color="#fdd896" stop-opacity="0"/></radialGradient>
      <pattern id="niP" patternUnits="userSpaceOnUse" width="110" height="110"><image href="img/ni.webp" width="110" height="110"/></pattern>
      <filter id="mepB" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>
      <radialGradient id="feltG" cx=".5" cy=".28" r=".75"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>
      ${tex ? `<pattern id="feltP" patternUnits="userSpaceOnUse" width="${co}" height="${co}"><image href="${tex}" width="${co}" height="${co}"/></pattern>` : ''}
      <filter id="tsh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="-4" stdDeviation="10" flood-color="#000" flood-opacity=".7"/></filter>
      <pattern id="meander" patternUnits="userSpaceOnUse" width="12" height="12"><path d="M0 10 H10 V2 H4 V6 H7" fill="none" stroke="${mzS}" stroke-width="1.2"/></pattern></defs>
      <path d="${RIM}" fill="url(#rimG)" filter="url(#tsh)"/>
      <path d="${RIM}" fill="none" stroke="url(#goG)" stroke-width="7"/>
      <path d="${RIM}" fill="none" stroke="url(#sangG)" stroke-width="5" transform="translate(4.5,9) scale(.98,.995)" opacity=".5"/>
      <path d="${RIM}" fill="none" stroke="${rimS}" stroke-width="${rimW}"${lk.glow ? ` style="filter:drop-shadow(0 0 6px ${lk.glow})"` : ''}/>
      <path d="${IN1}" fill="url(#feltG)"/>
      ${tex ? `<path d="${IN1}" fill="url(#feltP)" opacity="${RO[it.id] || op}" style="mix-blend-mode:${RO[it.id] ? 'normal' : 'soft-light'}"/>` : ''}
      <clipPath id="feltClip"><path d="${IN1}"/></clipPath>
      <g clip-path="url(#feltClip)"><path d="${IN1}" fill="url(#niP)" opacity=".3" style="mix-blend-mode:soft-light"/>
        <path d="${IN1}" fill="none" stroke="#000" stroke-opacity=".62" stroke-width="26" filter="url(#mepB)"/>
        <ellipse cx="225" cy="500" rx="215" ry="300" fill="url(#denG)" style="mix-blend-mode:screen"/></g>
      <path d="${IN1}" fill="none" stroke="rgba(0,0,0,.6)" stroke-width="3"/>
      <path d="${IN1}" fill="none" stroke="url(#sangG)" stroke-width="1.4" transform="translate(0,-2.5)"/>
      <path d="${IN2}" fill="none" stroke="url(#meander)" stroke-width="11"/>
      <path d="${IN2}" fill="none" stroke="rgba(255,240,220,.14)" stroke-width="1" transform="translate(0,-6)"/>
      ${logo ? `<image href="${logo}" x="140" y="232" width="170" height="85" opacity=".09" style="mix-blend-mode:screen"/>` : ''}
    </svg>`;
  }
  // đồ trang trí của mình ngoài mặt bàn/lưng bài: khung ảnh (ghế mình + ảnh ở sảnh), màu chồng chip cược (mọi ghế)
  function reskin() {
    const fr = ECO.frameOf(W, G.rank ? G.rank.r() : LumaHuy.cua()), fu = fr ? ART[fr] : '';
    document.documentElement.style.setProperty('--myframe', fu ? `url(${fu})` : 'none');
    document.body.classList.toggle('hasFrame', !!fu);
    const ck = ECO.item(W.eq.chip); if (window.DEPTH && DEPTH.skin) DEPTH.skin(ck && ck.look && ck.look.den);
  }
  G.reskin = () => { reskin(); if (G.T && !$('table').hidden) { drawTable(); buildTableBacks(); } };
  function buildTableBacks() {
    const stg = document.getElementById('stage'), bk = ART[W.eq.back];
    stg.classList.toggle('img-back', !!bk); if (bk) stg.style.setProperty('--back', `url(${bk}) center/100% 100%`);
    stg.classList.toggle('back-royal', W.eq.back === 'back-royal'); stg.classList.toggle('back-neon', W.eq.back === 'back-neon');
  }
  // đồ người ở ghế i đang đeo: bàn online do máy chủ gửi, bàn offline thì người máy có đồ cố định theo tên
  G.deo = i => { const p = G.people[i]; if (!p || !p.rk) return {}; if (i === HERO && !G.spectate) return LumaDeo.cua(); return p.deo || (p.deo = ECO.botLook(p.name)); };
  function paintSeat(i) {
    const s = $('seat' + i), p = G.people[i], t = G.T.seats[i];
    if (!p || !t) { s.className = 'seat empty'; s.querySelector('.nm').textContent = ''; s.querySelector('.stk').textContent = ''; const av = s.querySelector('.av'); av.style.backgroundImage = ''; av.innerHTML = '<span class="plus">+</span>'; s.querySelector('.lv').hidden = true; return; }
    avatarStyle(s.querySelector('.av'), p);
    s.querySelector('.nm').textContent = i === HERO && !G.spectate ? heroName() : p.name;
    const lv = s.querySelector('.lv'); lv.hidden = !p.rk; if (p.rk && +lv.dataset.r !== p.rk) { lv.dataset.r = p.rk; lv.innerHTML = G.rank.huy(p.rk, 'nho'); }
    { const k = p.rk ? LumaDeo.khung(G.deo(i).fr, i === HERO && !G.spectate && G.rank ? G.rank.r() : p.rk) : '', f = s.querySelector('.avf'); if (f.dataset.k !== k) { f.dataset.k = k; f.style.backgroundImage = k ? `url(${k})` : ''; } s.classList.toggle('coKhung', !!k); }
    s.querySelector('.stk').textContent = tien(G.disp ? G.disp.stack[i] : t.stack);
    s.classList.toggle('out', t.stack <= 0 && !(G.T.hand && G.T.hand.p[i] && !G.T.hand.done));
    s.classList.remove('empty'); s.classList.toggle('me', i === HERO && !G.spectate);
  }
  const paintAll = () => G.pos.forEach((_, i) => paintSeat(i));
  function setStack(i) { const el = $('seat' + i) && $('seat' + i).querySelector('.stk'); if (el) el.textContent = tien(Math.max(0, G.disp.stack[i])); }
  function setBet(i) {
    const b = $('bet' + i), v = G.disp.bet[i]; nhanPot();
    if (!v) { b.style.opacity = 0; DEPTH.bet(b, 0); b.querySelector('.bAmt').textContent = ''; return; }
    DEPTH.bet(b, v, G.T.bb); b.querySelector('.bAmt').textContent = tien(v); b.classList.toggle('big', v >= G.T.bb * 10); b.style.opacity = 1;
  }
  const chipColor = v => { const bb = G.T.bb; return v >= bb * 20 ? '#1c1921' : v >= bb * 5 ? '#9c43e5' : v >= bb * 2 ? '#62ac2a' : v >= bb ? '#dc2936' : '#2b7ec9'; };
  // nhãn POT giữa bàn luôn là TỔNG chip của ván lúc này: đống đã gom + chip đang đặt trước mặt mọi ghế + chip đang bay vào đống (Sếp chốt 24/12)
  const tongPot = () => (G.disp.pot || 0) + (G.disp.bay || 0) + G.disp.bet.reduce((a, b) => a + (b || 0), 0);
  function nhanPot() {
    const live = Math.max(0, Math.round(tongPot())), p = $('pot'); if (live === G._ps && (p.firstChild || !live)) return;
    if (!live) { p.innerHTML = ''; p.style.opacity = 0; G._ps = 0; }
    else {
      if (!p.firstChild) p.innerHTML = '<small>POT</small><b></b>';
      const b = p.querySelector('b'), from = G._ps || 0; G._ps = live;
      if (from && from !== live && !LP.P.calm && window.FX) FX.count(b, from, live, 320, tien); else b.textContent = tien(live);
      p.style.opacity = 1;
    }
  }
  function setPot() {
    nhanPot(); DEPTH.pile(Math.max(0, Math.round(G.disp.pot || 0)), G.T.bb);
  }
  function bubble(i, kind, amt) {
    const b = $('seat' + i).querySelector('.bub');
    const label = { fold: 'BỎ', check: 'XEM', call: 'THEO', raise: 'TỐ', bet: 'CƯỢC', allin: 'ALL-IN', sb: 'SB', bb: 'BB', turn: 'ĐẾN LƯỢT' }[kind] || kind;
    b.className = 'bub ' + b.dataset.side + ' ' + kind;
    b.innerHTML = amt ? `<small>${label}</small>${tien(amt)}` : label;
    void b.offsetWidth; b.classList.add('on');
  }
  function clearBubbles(keepFold) { document.querySelectorAll('.seat .bub').forEach((b, i) => { if (!(keepFold && b.classList.contains('fold'))) b.classList.remove('on'); }); }
  function ring(i, t, color) { const r = $('seat' + i).querySelector('.ring'); r.style.setProperty('--t', t); if (color) r.style.setProperty('--rc', color); }

  // ---------- hoạt ảnh sự kiện ----------
  // bot nhớ hành động công khai của đối thủ (offline; online thì máy chủ lo)
  function feedMinds(evs) {
    if (G.mode === 'online' || !G.minds || !G.T) return;
    const ids = G.T.seats.map(x => x && x.id);
    evs.forEach(e => { if (/^(hand|act|street|blind|ante|showdown)$/.test(e.t)) Object.keys(G.minds).forEach(k => BOT.mindSee(G.minds[k], e, ids, +k)); });
  }
  async function animate(evs) {
    feedMinds(evs); if (window.LumaLive && LumaLive.on && G.liveEv) G.liveEv(evs);
    const T = G.T; for (const e of evs) { if (G.mode !== 'online' && G.T !== T) return; await (EV[e.t] || (() => 0))(e); }   // đã sang bàn khác: thôi diễn ván cũ
  }
  function collectBets() {
    const ps = []; let any = false;
    G.disp.bet.forEach((v, i) => {
      if (!v) return; any = true; const bp = betPos(i);
      G.disp.bay = (G.disp.bay || 0) + v; G.disp.bet[i] = 0; setBet(i);
      let given = 0, dap = 0; // cộng theo số đồng ĐÃ đáp: đồng bay cuối có khi đáp trước, tính theo thứ tự bay thì POT bị dư
      ps.push(FX.chips(bp[0], bp[1], PILE[0], PILE[1], Math.min(6, DEPTH.count(v, G.T.bb)), DEPTH.pairs(v, G.T.bb, 6), { gap: 42, dur: 380, onLand: (k, m) => {
        const part = Math.floor(v * ++dap / m) - given; given += part; G.disp.pot += part; G.disp.bay -= part; setPot();
        S('chip', { gain: .3 + Math.random() * .12, rate: .85 + Math.random() * .3, x: bp[0] * .4 + 135 });
      } }));
    });
    if (!any) return Promise.resolve();
    S('chips-pot');
    return Promise.all(ps).then(() => { G.disp.bay = 0; setPot(); $('pot').classList.remove('bump'); void $('pot').offsetWidth; $('pot').classList.add('bump'); });
  }
  function putChips(i, amt, toPot) {
    G.disp.stack[i] -= amt; setStack(i);
    const sp = G.pos[i], bp = betPos(i);
    if (toPot) { G.disp.pot += amt; return FX.chips(sp[0], sp[1], PILE[0], PILE[1], 1, DEPTH.pairs(amt, G.T.bb, 1), { onLand: () => S('chip', { gain: .5 }) }).then(setPot); }
    G.disp.bet[i] += amt; nhanPot();
    const bb = G.T.bb, big = amt >= bb * 8, n = Math.max(2, Math.min(8, DEPTH.count(amt, bb)));
    return FX.chips(sp[0], sp[1] + 6, bp[0], bp[1], n, DEPTH.pairs(amt, bb, n), { gap: big ? 60 : 70, onLand: (k, m) => {
      S('chip', { gain: .42 + Math.random() * .2, rate: .88 + k * .045 + Math.random() * .08, x: bp[0] });
      if (k === m - 1 && big) { S('chips-stack', { gain: .8, x: bp[0] }); LP.tram(Math.min(.55, .2 + amt / bb / 120)); FX.dap(Math.min(.4, .12 + amt / bb / 160), bp[0], bp[1]); FX.ring(bp[0], bp[1], { r: 46, w: 3, det: .5, a: .6 }); }
    } }).then(() => {
      setBet(i); setPot();
      if (!LP.P.calm) FX.burst(bp[0], bp[1] - 6, { n: big ? 12 : 5, max: 150, up: 90, s1: 2.6, l1: 700, colors: ['#fbc543', '#fff3cf'] });
    });
  }
  const EV = {
    async hand(e) {
      FX.cam(1); catCu = -1; G.ket = G.voi = false; G.lat = null; document.querySelectorAll('.seat .pct').forEach(x => x.remove()); $('stage').classList.remove('allin'); if (G.mode === 'online') $('handEnd').hidden = true;
      G.disp = { stack: G.T.seats.map(s => s ? s.stack : 0), bet: G.T.seats.map(() => 0), pot: 0, cards: {}, board: [] };
      // stack trước khi trả blind/ante: cộng lại phần đã đặt trong ván này
      G.T.seats.forEach((s, i) => { if (s && G.T.hand.p[i]) G.disp.stack[i] = s.stack + G.T.hand.p[i].total; });
      $('cards').innerHTML = ''; $('heroCards').innerHTML = '';
      $('board').innerHTML = '<div class="slot"></div>'.repeat(5); hidePossible(); $('meter').classList.remove('on');
      document.querySelectorAll('.seat').forEach(s => { s.classList.remove('fold', 'win', 'turn'); const h = s.querySelector('.hc'); if (h) h.innerHTML = ''; s.querySelector('.handname').classList.remove('on'); });
      clearBubbles(); paintAll(); setPot();
      G.disp.stack.forEach((_, i) => setBet(i));
      const p = G.pos[e.button], d = $('dbtn'), dp = lerp(p, CENTER, .2);
      d.style.left = (dp[0] + (p[0] < 225 ? 22 : -42)) + 'px'; d.style.top = (dp[1] - 10) + 'px';
      updateInfo(); if (G.onHandStart && !G.tut) G.onHandStart(); if (G.say && Math.random() < .18) G.say('start'); if (G.botThrow && G.mode !== 'online' && !G.tut) setTimeout(G.botThrow, 2500 + Math.random() * 4000);
    },
    ante(e) { return putChips(e.seat, e.amt, true); },
    async blind(e) { bubble(e.seat, e.kind, e.amt); await putChips(e.seat, e.amt); },
    async deal(e) {
      const T0 = G.T, doi = () => !G.T || !G.T.hand || G.mode !== 'online' && G.T !== T0;      // rời bàn rồi sang bàn khác giữa lúc chia: thôi chia ván cũ
      S('shuffle'); $('dealer').classList.add('deal'); await wait(380);
      for (let r = 0; r < 2; r++) for (const s of e.seats) {
        if (doi()) return;
        const hero = s === HERO, c = makeCard(null, hero ? 'lg' : 'sm'), hp = holePos(s);
        $('cards').appendChild(c); S('deal', { gain: .7, x: hp[0] });
        const tx = hero ? hp[0] - 61 + r * 48 : hp[0] - 18 + r * 13, ty = hero ? hp[1] - 50 + (r ? 3 : 0) : hp[1] + 2;
        FX.fly(c, DEALER[0] - 15, DEALER[1], tx, ty, { dur: 300, arc: -20, s0: hero ? .4 : 1, r0: 160, r1: hero ? (r ? 7 : -7) : (r ? 9 : -9) });
        c.dataset.seat = s; c.dataset.r = r;
        await wait(70);
      }
      $('dealer').classList.remove('deal'); await wait(320);
      if (doi()) return;
      // lật bài người chơi
      const mine = G.T.hand.hole[HERO];
      if (mine) {
        const no = G.T.handNo, lat = async () => {
        if (!G.T || G.T.handNo !== no) return;
        document.querySelectorAll(`#cards .card[data-seat="${HERO}"]`).forEach((c, k) => { setFace(c, mine[k]); c.classList.add('up'); });
        S('flip', { x: 225 }); updateMeter(); updatePossible();
        const a = mine[0] >> 2, b = mine[1] >> 2, hi = Math.max(a, b), lo = Math.min(a, b);   // bài đẹp (đôi 10 trở lên, Át-Già, Át-Đầm): lấp lánh riêng mình thấy
        if (a === b && a >= 8 || hi === 12 && lo >= 10) { const h = holePos(HERO); await wait(260); FX.lap(h[0] + 2, h[1] + 2, 48, 48, 9); [0, 2, 4].forEach((n, k) => LP.chuong(5 + n, { gain: .05, delay: k * .07 })); LP.buzz([12, 60, 18]); }
        };
        if (G.nan && G.nan.bat()) G.nan.up(mine, lat); else await lat();
      }
    },
    async act(e) {
      const i = e.seat, prev = G.disp.lastAct; G.disp.lastAct = e; if (i === HERO && G.nan) G.nan.xong();
      if (e.kind === 'fold') {
        bubble(i, 'fold'); S('fold', { x: G.pos[i][0] }); { const n = G.T.handNo, bb = $('seat' + i).querySelector('.bub'); setTimeout(() => { if (G.T && G.T.handNo === n && bb.classList.contains('fold')) bb.classList.remove('on'); }, 1100); }   // người đã bỏ: mờ cả ghế, không để nhãn che bàn
        $('seat' + i).classList.add('fold');
        const cs = document.querySelectorAll(`#cards .card[data-seat="${i}"]`);
        if (i === HERO && !G.spectate) cs.forEach(c => { c.classList.remove('khoe'); c.classList.add('boBai'); });   // bài mình: tối tại chỗ, hết ván KHOE BÀI thì lật sáng lại
        else cs.forEach(c => { const m = c.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/); if (m) FX.fly(c, +m[1], +m[2], DEALER[0] - 15, DEALER[1] + 30, { dur: 320, arc: -30, s1: .6 }).then(() => c.remove()); });
        if (i === HERO) $('meter').classList.remove('on');
        if (i === HERO && prev && prev.seat !== HERO && ['raise', 'bet', 'allin'].includes(prev.kind)) react('smug', prev.seat);
        return wait(250);
      }
      if (e.kind === 'check') { bubble(i, 'check'); S('check', { x: G.pos[i][0] }); { const q = betPos(i); [0, 110].forEach(t => FX.ring(q[0], q[1], { r: 30, w: 3, det: .5, a: .5, life: 420, delay: t, color: '#ffffff' })); } if (i === HERO) LP.buzz([10, 90, 10]); return wait(260); }
      const add = (e.to != null ? e.to : G.disp.bet[i] + (e.amt || 0)) - G.disp.bet[i];
      bubble(i, e.kind, e.to);
      if (e.kind === 'allin') {
        const p = G.pos[i], lan = G.disp.soAll = (G.disp.soAll || 0) + 1;
        if (lan > 1) {   // người thứ hai trở đi: gọn và nhanh hơn, để cú đầu tiên vẫn là cú lớn nhất
          S('allin', { x: p[0], gain: .55 }); LP.tram(.5); LP.buzz(i === HERO ? [45, 50, 90] : 'mid'); FX.ring(p[0], p[1], { r: 110, w: 6 }); FX.dap(i === HERO ? .8 : .35, p[0], p[1]); if (i === HERO) FX.vien('do', 1000);
          FX.stamp('ALL-IN', p[0] < 225 ? p[0] + 80 : p[0] - 80, p[1] - 10); await putChips(i, add); FX.burst(p[0], p[1], { n: 14, colors: ['#f99447', '#fbc543', '#f8f2ff'] }); return wait(180);
        }
        FX.spot(p[0], p[1], true); $('stage').classList.add('focus'); setTimeout(() => $('stage').classList.remove('focus'), 1700); S('allin', { x: p[0], vang: .3 }); LP.tram(1); LP.buzz([45, 50, 90]); LP.music.duck(2200); FX.vien('do', 1300); FX.cam(1.05, p[0], p[1], 7);
        [0, 90].forEach(t => FX.ring(p[0], p[1], { r: 150, w: 9, delay: t, life: 640, color: t ? '#ff7a4d' : '#ffe08a' }));
        if (G.say && Math.random() < .5) G.say('allin');
        if (i === HERO) { const lb = liveBots(); lb.forEach(j => react('sweat', j)); if (lb.length) react('shock', lb[Math.floor(Math.random() * lb.length)]); }
        if (window.LumaXem) LumaLive.hay(4); FX.stamp('ALL-IN', p[0] < 225 ? p[0] + 80 : p[0] - 80, p[1] - 10); FX.dap(1, p[0], p[1]);
        await putChips(i, add); FX.burst(p[0], p[1], { n: 26, colors: ['#f99447', '#fbc543', '#f8f2ff'] });
        await wait(650); FX.spot(null, null, false); FX.cam(1);
        if (G.mood !== 'tense') { G.mood = 'tense'; LP.music.set('tense'); }
        return;
      }
      if (i === HERO) LP.buzz(add > G.T.bb * 4 ? 'mid' : 'light');
      await putChips(i, add); tension(); return wait(120);
    },
    async street(e) {
      if (G.nan) G.nan.xong();
      clearBubbles(true); await collectBets(); await wait(200);
      const nNew = e.board.length - G.disp.board.length;
      if (e.reveal) {   // hết người nói được: lật bài cả hai bên TRƯỚC, hiện % thắng, rồi mới chia tiếp. Chạm bàn để qua nhanh (G.ket)
        G.lat = e.reveal; G.ket = true; $('stage').classList.add('allin');
        await revealAll(e.reveal, true); phanTram(G.disp.board); await wait(800);
      }
      let k0 = G.disp.board.length;
      if (k0 === 0 && nNew >= 3) {   // flop: ba lá bay ra một chồng, xòe ra rồi lật dồn từng lá
        const cs = [0, 1, 2].map(k => { const c = makeCard(null, 'board'); c.dataset.b = k; $('cards').appendChild(c); return c; }); S('deal');
        await Promise.all(cs.map((c, k) => FX.fly(c, DEALER[0] - 30, DEALER[1], boardX(0), BOARD_Y, { dur: 250 + k * 35, arc: -10, r0: 90 })));
        S('slide', { gain: .45, x: 190 }); await Promise.all(cs.map((c, k) => k ? FX.fly(c, boardX(0), BOARD_Y, boardX(k), BOARD_Y, { dur: 150 + k * 40, arc: 0 }) : 0));
        for (let k = 0; k < 3; k++) { setFace(cs[k], e.board[k]); cs[k].classList.add('up'); S('flip', { x: boardX(k), rate: .94 + k * .07 }); await wait(k < 2 ? 105 : 190); }
        LP.tram(.2); FX.dap(.09, 225, BOARD_Y + 38); k0 = 3; if (G.lat) { phanTram(e.board.slice(0, 3)); await wait(450); }
      }
      for (let k = k0; k < e.board.length; k++) {
        const code = e.board[k], c = makeCard(null, 'board'); c.dataset.b = k; $('cards').appendChild(c);
        const lat = G.lat && !G.voi, squeeze = k === 4 && G.T.hand.p[HERO] && !G.T.hand.p[HERO].folded && (G.lat || G.disp.pot >= 20 * G.T.bb) && !LP.P.calm && G.squeezeOn && G.mode !== 'online' && !G.voi;
        S('deal');
        await FX.fly(c, DEALER[0] - 30, DEALER[1], boardX(k), BOARD_Y, { dur: 280, arc: -10, r0: 90 });
        if (squeeze) await doSqueeze(code);
        else if (lat && k >= 3 && G.conLat) {   // còn cửa lật kèo thì chờ thêm một nhịp: máy quay ép dần vào lá sắp lật, tim đập
          FX.cam(k === 4 ? 1.13 : 1.07, boardX(k), BOARD_Y + 30, k === 4 ? 2.2 : 3); S('heartbeat', { vang: .2 }); LP.buzz([30, 120, 22]);
          if (k === 4) { await wait(620); if (!G.voi) { S('heartbeat', { rate: 1.12, vang: .25 }); LP.buzz([35, 100, 28]); } await wait(560); } else await wait(550);
        }
        setFace(c, code); c.classList.add('up'); S('flip', { x: boardX(k), vang: k > 2 ? .16 : 0 });
        if (lat && k >= 3) { setTimeout(() => { FX.dap(k === 4 ? .75 : .45, boardX(k) + 26, BOARD_Y + 38); FX.ring(boardX(k) + 26, BOARD_Y + 38, { r: 110, w: 6 }); LP.tram(k === 4 ? .8 : .5); LP.buzz('mid'); }, 190); } else if (k >= 3) { const pb = G.disp.pot / G.T.bb, m = Math.min(1, (.22 + pb / 90) * (k === 4 ? 1.5 : 1)); setTimeout(() => { LP.tram(.55 * m); FX.dap(.42 * m, boardX(k) + 26, BOARD_Y + 38); if (pb >= 12) FX.ring(boardX(k) + 26, BOARD_Y + 38, { r: 50 + 60 * m, w: 4, a: .7 }); }, 190); }   // turn nhẹ, river mạnh hơn, pot càng lớn càng nặng tay
        await wait(nNew === 3 ? 160 : 260);
        if (G.lat && k >= 2) { phanTram(e.board.slice(0, k + 1)); await wait(k < 4 ? 450 : 200); }
      }
      G.disp.board = e.board.slice();
      updateMeter(); updatePossible(); lenBo();
      if (G.lat) FX.cam(1);
      await wait(250);
    },
    async showdown(e) {
      if (G.nan) G.nan.xong();
      G.ket = true;
      clearBubbles(true); await collectBets(); document.querySelectorAll('.seat .pct').forEach(x => x.remove());
      await revealAll(Object.fromEntries(Object.entries(e.hands).map(([k, v]) => [k, v.cards])));
      G.disp.showdown = e;
      Object.entries(e.hands).forEach(([i, h]) => { const n = $('seat' + i).querySelector('.handname'); n.textContent = h.name; n.classList.add('on'); });
      (e.mucked || []).forEach(i => { const n = $('seat' + i).querySelector('.handname'); n.textContent = 'Úp bài'; n.classList.add('on'); document.querySelectorAll(`#cards .card[data-seat="${i}"]`).forEach(c => c.classList.add('mucked')); });
      await wait(G.lat ? 700 : 1300);
    },
    async show(e) { // lật bài khoe sau ván
      await revealAll({ [e.seat]: e.cards });
      const n = $('seat' + e.seat) && $('seat' + e.seat).querySelector('.handname');
      if (n && G.T.hand && G.T.hand.board.length >= 3) { n.textContent = K.best5(e.cards.concat(G.T.hand.board)).name; n.classList.add('on'); }
    },
    async refund(e) {
      await collectBets(); const p = G.pos[e.seat];
      G.disp.pot -= e.amt; G.disp.stack[e.seat] += e.amt; setPot(); setStack(e.seat);
      await FX.chips(PILE[0], PILE[1], p[0], p[1], 2);
    },
    async win(e) {
      if (G.nan) G.nan.xong();
      G.ket = true;
      await collectBets();
      const sd = G.disp.showdown, heroWon = e.seats.includes(HERO);
      // tô sáng 5 lá của người thắng
      if (sd && e.seats.length) {
        const w = e.seats[0], hand = sd.hands[w], all = hand.cards.concat(G.T.hand.board), best = K.best5(all).cards;
        document.querySelectorAll('#cards .card').forEach(c => {
          const code = +c.dataset.c, isMine = c.dataset.seat == w || c.dataset.b != null || c.dataset.sd == w;
          c.classList.toggle('glow', c.dataset.c !== '' && isMine && best.includes(code)); c.classList.toggle('dim', c.dataset.c !== '' && +c.dataset.seat !== HERO && !(isMine && best.includes(code)));   // bài của mình không bao giờ bị tối
        });
      }
      const each = Math.floor(e.amt / e.seats.length), ps = [], potEnd = G.disp.pot - e.amt;
      // bốn bậc ăn mừng: 0 pot nhỏ (xong trong khoảng 1 giây), 1 thường, 2 pot lớn từ 25 BB, 3 tứ quý trở lên
      const potBB = e.amt / G.T.bb, cat = heroWon && sd && sd.hands[HERO] ? K.category(sd.hands[HERO].score) : -1, bac = cat >= 7 ? 3 : potBB >= 25 ? 2 : potBB >= 10 || sd ? 1 : 0, big = bac >= 2;
      e.seats.forEach(w => {
        const p = G.pos[w]; $('seat' + w).classList.add('win');
        const n = bac ? Math.min(10, 4 + Math.round(Math.log2(Math.max(1, potBB)))) : 3;
        // chip rời đống từng đồng một: đống nhỏ dần, nhãn POT giảm theo
        ps.push(FX.chips(PILE[0], PILE[1], p[0], p[1], n, DEPTH.pairs(e.amt / e.seats.length, G.T.bb, 10), { gap: bac ? 50 : 30, dur: bac ? 520 : 380, max: 10,
          onGo: (k, m) => { G.disp.pot -= e.amt / e.seats.length / m; setPot(); },
          onLand: k => { S('coin', { gain: .24 + Math.random() * .1, rate: .9 + k * .04, x: p[0] }); if (w === HERO && !G.spectate) { LP.chuong(k + (big ? 3 : 0), { gain: .055 + k * .004, x: p[0] }); if (k % 2 === 0) LP.buzz('light'); FX.ring(p[0], p[1], { r: 40 + k * 4, w: 3, a: .5, life: 380 }); } } }));
      });
      if (window.LumaXem && (big || heroWon && bac)) LumaLive.hay(big ? 3 : 1);
      S(heroWon ? (big ? 'bigwin' : 'win') : 'chips-pot', { vang: big ? .3 : .1 });
      const minhThua = sd && !heroWon && G.T.hand.p[HERO] && !G.T.hand.p[HERO].folded && G.T.hand.p[HERO].total >= 12 * G.T.bb && !G.spectate;
      if (heroWon && bac && !G.spectate) { const p = G.pos[HERO]; FX.vien('vang', big ? 2200 : 1200); if (big) { FX.tia(p[0], p[1], 3000); FX.cam(1.04, p[0], p[1], 5); LP.tram(.8); } }
      else if (minhThua) { FX.vien('toi', 1700); LP.tram(.5); LP.buzz([60]); }
      await Promise.all(ps); G.disp.pot = potEnd; setPot();
      if (heroWon && bac && !G.spectate) { const p = G.pos[HERO]; FX.dap(big ? .9 : .35, p[0], p[1]); FX.ring(p[0], p[1], { r: big ? 210 : 110, w: big ? 10 : 5, life: 720 }); if (big) { FX.ring(p[0], p[1], { r: 280, w: 6, life: 900, delay: 130 }); LP.tram(1); LP.buzz([30, 40, 30, 40, 90]); } }
      // mình thắng thì thẻ kết ván nói (handResult); người khác thắng thì dấu giữa bàn nói tên và bài, số tiền hiện ở ghế
      if (e.seats.length && !heroWon && (bac || sd) && !(G.T.hand.p[HERO] && !G.T.hand.p[HERO].folded)) {
        const w0 = e.seats[0], wn = ((G.people[w0] && G.people[w0].name) || 'ĐỐI THỦ').toUpperCase();
        FX.stamp(sd && sd.hands[w0] ? `${wn} · ${sd.hands[w0].name.toUpperCase()}` : `${wn} THẮNG`, 225, fy(410), '#e8f0ff');
      }
      e.seats.forEach((w, k) => {
        const g = each + (k < e.amt - each * e.seats.length ? 1 : 0), p = G.pos[w], el = $('seat' + w).querySelector('.stk'), from = G.disp.stack[w];
        G.disp.stack[w] += g; FX.count(el, from, G.disp.stack[w], bac ? 700 : 350, tien); gain(w, g);
        if (bac && (w === HERO || big)) FX.coins(p[0], p[1], big ? 40 : 22);
        if (big) react('win', w);
      });
      if (big) { liveBots().filter(j => !e.seats.includes(j)).forEach(j => react('lose', j)); if (!sd && heroWon) { const fb = foldedBots(); if (fb.length) react('bluffed', fb[Math.floor(Math.random() * fb.length)]); } }
      if (heroWon) {
        LP.buzz(bac ? 'mid' : 'light');
        if (G.say && bac) G.say(big ? 'bigwin' : 'win');
        if (bac === 3) { const lb = liveBots(); lb.forEach(j => react('shock', j)); if (lb.length) react('praise', lb[Math.floor(Math.random() * lb.length)]); S('rare'); LP.music.duck(3000); FX.rare(K.CAT[cat].toUpperCase() + '!', '+' + fmt(e.amt) + ' chip'); LP.buzz('heavy'); }
        else if (bac) FX.confetti(big ? 60 : 26);
      }
      await wait(bac === 0 ? 350 : e.main === false ? 900 : heroWon && bac < 3 ? 700 : 1650);
    },
    async end() {
      if (G.mood === 'tense') { G.mood = 'table'; LP.music.set('table'); }
      $('stage').classList.remove('allin'); FX.cam(1);
      G.disp.stack = G.T.seats.map(s => s ? s.stack : 0); paintAll();
      const me = G.T.hand && G.T.hand.p[HERO];
      await wait(me && !me.folded ? 250 : 900);   // mình còn trong ván: thẻ kết ván hiện ngay
    }
  };
  // % thắng của từng người khi đã lật hết bài
  function phanTram(board) {
    if (!G.lat) return; const eq = EQ.known(G.lat, board), max = Math.max(...Object.values(eq)); G.conLat = max < .995;
    Object.keys(eq).forEach(i => { const s = $('seat' + i); if (!s) return; let d = s.querySelector('.pct'); if (!d) { d = document.createElement('div'); d.className = 'pct' + (+i !== HERO && G.pos[i][1] > BOARD_Y + 79 ? (G.pos[i][0] < 225 ? ' trai' : ' phai') : ''); d.dataset.noi18n = ''; s.appendChild(d); d.dataset.v = 0; }
      const cu = +d.dataset.v, moi = Math.round(eq[i] * 100); d.dataset.v = moi; d.classList.toggle('dan', eq[i] === max && max > 0); FX.count(d, cu, moi, 380, v => v + '%'); });
  }
  function gain(i, g) {
    const s = $('seat' + i); if (!s) return; const d = document.createElement('div'); d.className = 'gain'; d.textContent = '+' + tien(g); s.appendChild(d); setTimeout(() => d.remove(), 2600);
  }
  async function revealAll(hands, quick) {
    for (const [i, cards] of Object.entries(hands)) {
      if (document.querySelector(`#cards .card.up[data-sd="${i}"]`)) continue;   // đã ngửa từ lúc hết người nói
      if (+i === HERO && !G.spectate) continue;                    // bài mình đã ngửa sẵn; người xem thì ghế này cũng phải lật
      const hc = document.querySelectorAll(`#cards .card[data-seat="${i}"]`);
      if (+i === HERO && hc.length === 2) { hc.forEach((c, k) => { setFace(c, cards[k]); c.classList.add('up'); }); S('flip'); await wait(quick ? 140 : 380); continue; }      // lật tại chỗ, không che ảnh
      hc.forEach(c => c.remove());
      const p = G.pos[i];
      cards.forEach((code, k) => {
        const c = makeCard(code, 'md'); c.dataset.sd = i; $('cards').appendChild(c);
        const day = p[1] > BOARD_Y + 79, x = day ? p[0] - 38 + k * 30 : p[0] + (p[0] < 225 ? 26 : -86) + k * 30, y = p[1] - (day ? 38 : 30);   // hai ghế dưới: bài nằm trên ảnh, chừa giữa bàn cho thẻ kết ván
        place(c, x, y, k ? 6 : -6); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('up')));
      });
      S('flip'); await wait(quick ? 140 : 380);
    }
  }

  // ---------- thanh sức mạnh, "có thể lên" ----------
  function updateMeter() {
    const h = G.T.hand, mine = h && h.hole[HERO];
    if (!mine || G.baiUp || h.p[HERO].folded) { $('meter').classList.remove('on'); return; }
    const all = mine.concat(G.disp.board), sc = K.evaluate(all), cat = K.category(sc);
    // không ghi con số (dễ trái với % của AI Tool): chỉ tên tay và mức. Đôi, sám nằm sẵn trên bàn thì nói rõ, vì ai cũng có
    const v = EQ.meter(mine, G.disp.board, 300), B = G.disp.board, chung = B.length >= 3 && cat > 0 && K.category(K.evaluate(B)) === cat && (cat === 1 || cat === 3 || B.length === 5 && K.evaluate(B) === sc);
    const [muc, en] = v < 40 ? ['Yếu', 'Weak'] : v < 70 ? ['Vừa', 'Fair'] : ['Mạnh', 'Strong'];
    $('meter').innerHTML = `<b>${K.CAT[cat].toUpperCase()}<u>i</u></b>${chung ? '<em>Trên bàn, ai cũng có</em>' : ''}<div class="bar"><i style="width:${v}%"></i></div><small data-en="${en}">${muc}</small>`;
    $('meter').classList.add('on');
  }
  // bài mình vừa lên bộ nhờ lá chung mới: năm lá tạo bộ sáng lên, tên bộ nảy, chuông leo theo độ mạnh. Chỉ dùng bài mình đang thấy
  let catCu = -1;
  function lenBo() {
    const h = G.T.hand, mine = h && h.hole[HERO], B = G.disp.board; if (!mine || !h.p[HERO] || h.p[HERO].folded || G.spectate || B.length < 3) return;
    const b = K.best5(mine.concat(B)), cu = catCu < 0 ? mine[0] >> 2 === mine[1] >> 2 ? 1 : 0 : catCu; catCu = b.cat;
    if (b.cat <= cu || !b.cards.some(c => mine.includes(c)) || K.category(K.evaluate(B)) === b.cat) return;      // bộ nằm sẵn trên bàn thì ai cũng có
    const m = $('meter'); m.classList.remove('len'); void m.offsetWidth; m.classList.add('len');
    const d = {}; b.cards.forEach(c => { d[c >> 2] = (d[c >> 2] || 0) + 1; }); const bo = b.cat >= 4 ? b.cards : b.cards.filter(c => d[c >> 2] > 1);      // đôi, thú, sám: chỉ những lá trùng số
    document.querySelectorAll('#cards .card').forEach(c => { if (c.dataset.c !== '' && bo.includes(+c.dataset.c) && (c.dataset.b != null || +c.dataset.seat === HERO)) { c.classList.remove('khoe'); void c.offsetWidth; c.classList.add('khoe'); setTimeout(() => c.classList.remove('khoe'), 1300); } });
    for (let n = 0; n <= Math.min(5, b.cat); n++) LP.chuong(n + (b.cat >= 4 ? 3 : 0), { gain: b.cat >= 4 ? .085 : .055, delay: n * .065 });
    LP.buzz(b.cat >= 4 ? [18, 40, 18, 40, 40] : b.cat >= 2 ? 'mid' : 'light');
    if (b.cat >= 4) { const p = holePos(HERO); FX.stamp(K.CAT[b.cat].toUpperCase() + '!', 225, p[1] - 88, '#ffe08a'); FX.ring(225, p[1], { r: 170, w: 7 }); FX.burst(225, p[1], { n: 26, max: 300, up: 60 }); FX.dap(.3, 225, p[1]); LP.tram(.45); }
  }
  function hidePossible() { $('possible').style.opacity = 0; }
  function updatePossible() {
    const h = G.T.hand, mine = h && h.hole[HERO], n = G.disp.board.length;
    if (!mine || G.baiUp || h.p[HERO].folded || n < 3 || n > 4) return hidePossible();
    const d = EQ.draws(mine, G.disp.board)[0];
    if (!d || d.cat < 4) return hidePossible();
    const P = $('possible'); P.style.left = boardX(n) + 'px'; P.style.top = BOARD_Y + 'px';
    const rk = d.ranks.map(r => r === 'T' ? '10' : r);
    const minis = rk.length <= 2 ? `<div class="minis">${rk.map(r => `<span class="mini"><small>Bất kỳ</small><em>${r}</em></span>`).join('')}</div>`
      : `<span class="mini"><small>${d.outs} lá</small><em>${rk.length}</em></span>`;
    P.innerHTML = `<i>Có thể</i><b>${d.name}</b>${minis}`;
    P.style.opacity = 1;
  }

  // ---------- hé bài ----------
  function doSqueeze(code) {
    return new Promise(res => {
      const sq = $('squeeze'), box = $('sqBox'), cover = box.querySelector('.cover'), face = box.querySelector('.face');
      face.className = 'face' + ((code & 3) === 1 || (code & 3) === 2 ? ' red' : ''); face.innerHTML = faceHTML(code);
      cover.style.transform = ''; cover.style.opacity = 1; sq.classList.add('on'); S('heartbeat'); LP.music.duck(5000);
      let y0 = null, done = false, last = 0;
      const finish = () => { if (done) return; done = true; cover.style.transition = 'transform .35s,opacity .35s'; cover.style.transform = 'translateY(-260px) rotateX(70deg)'; cover.style.opacity = 0;
        S('flip', { vang: .2 }); LP.tram(.7); FX.dap(.5, 225, 450); LP.buzz([20, 30, 45]); setTimeout(() => { sq.classList.remove('on'); cover.style.transition = ''; res(); }, 450); };
      box.onpointerdown = e => { y0 = e.clientY; box.setPointerCapture(e.pointerId); };
      box.onpointermove = e => {
        if (y0 == null || done) return; const k = parseFloat(getComputedStyle($('stage')).getPropertyValue('--k')) || 1;
        const dy = Math.max(0, (y0 - e.clientY) / k); cover.style.transform = `perspective(500px) rotateX(${Math.min(80, dy * .45)}deg) translateY(${-dy * .3}px)`;
        if (dy - last > 25) { last = dy; S('squeeze', { gain: .5 }); LP.buzz('light'); }
        if (dy > 150) finish();
      };
      box.onpointerup = () => { y0 = null; if (!done) cover.style.transform = ''; };
      $('sqSkip').onclick = finish;
      setTimeout(finish, 9000);
    });
  }

  // ---------- phản ứng cảm xúc của bot (A4) ----------
  const botsWhere = f => (G.T && G.T.hand && G.T.hand.p ? G.T.seats.map((x, j) => j).filter(j => j !== HERO && G.T.seats[j] && G.T.hand.p[j] && f(G.T.hand.p[j])) : []);
  const liveBots = () => botsWhere(p => !p.folded), foldedBots = () => botsWhere(p => p.folded);
  const react = (kind, i) => { if (G.botReact) G.botReact(kind, i); };
  // ---------- độ căng ----------
  // Pot phình to so với chồng chip của mình (khi mình còn trong ván) thì nhạc chuyển sang 'tense'; hết ván tự về 'table' (xem end()).
  function tension() {
    if (G.mood === 'tense' || !G.T || !G.T.hand || !G.disp.bet) return;
    const hp = G.T.hand.p && G.T.hand.p[HERO]; if (!hp || hp.folded) return;
    const live = (G.disp.pot || 0) + G.disp.bet.reduce((a, b) => a + b, 0);
    if (live >= Math.max(40 * G.T.bb, .35 * ((G.disp.stack[HERO] || 0) + live))) { G.mood = 'tense'; LP.music.set('tense'); }
  }
  // ---------- lượt người chơi ----------
  let heroResolve = null, turnTimer = 0;
  // Đồng hồ lượt và bot đứng yên khi có hộp nổi che bàn (offline). Online giữ đồng hồ máy chủ nên không dừng được.
  G.paused = () => !!(G.holdTurn || (window.LumaConfirm && LumaConfirm.isOpen()) || document.querySelector('.modal.on, .ov:not([hidden]), #buyin:not([hidden]), #stage .cfm:not(.out)'));
  // ms: thời gian còn lại (bàn online lấy theo đồng hồ máy chủ). Kết quả null = lượt bị hủy (máy chủ đã tự xem/bỏ).
  function heroTurn(L, ms) {
    if (G.closeMiniDrop) G.closeMiniDrop();
    return new Promise(res => {
      // hành động đặt trước
      const dat = G.pre, truoc = !$('preAct').hidden; G.pre = null; syncPre();
      if (dat && dat.no === G.T.handNo) {
        if (dat.k === 'cf') { $('preAct').hidden = true; return res({ type: L.canCheck ? 'check' : 'fold' }); }
        if (preOk(dat) && !(L.canCall && L.toCall >= L.stack)) { $('preAct').hidden = true; return res({ type: L.canCheck ? 'check' : 'call' }); }
      }
      moLuc = Date.now(); truocCo = truoc;
      G.xinGio = false; heroResolve = a => { clearInterval(turnTimer); $('themGio').hidden = true; ring(HERO, 0); $('heroArc').classList.remove('on'); $('seat0').classList.remove('turn'); $('actions').classList.add('off'); closeRaise(); heroResolve = null; $('quickBet').classList.add('off'); if (G.tut) tutClear(); res(a); };
      $('preAct').hidden = true;
      $('aFold').disabled = false;
      const allinCall = L.canCall && L.toCall >= L.stack;
      $('aCall').innerHTML = L.canCheck ? 'XEM' : allinCall ? `ALL-IN<small>${tien(L.toCall)} · nhấn giữ</small>` : `THEO<small>${tien(L.toCall)}</small>`;
      $('aRaise').disabled = !L.canRaise;
      $('aRaise').innerHTML = !L.canRaise ? 'TỐ' : L.minTo >= L.maxTo ? `ALL-IN<small>${tien(L.maxTo)} · nhấn giữ</small>` : L.highBet ? 'TỐ' : 'CƯỢC';
      G.L = L; $('actions').classList.remove('off'); $('seat0').classList.add('turn'); bubble(HERO, 'turn'); LP.buzz('light');
      paintQuick(L); if (G.onHeroTurn && !G.tut) { if (G.nan) { G.nan.luot(); G.nan.khi(() => { if (heroResolve && G.L === L) G.onHeroTurn(L); }); } else G.onHeroTurn(L); } if (G.tut) tutGate(L);
      if (L.toCall > 0 && L.toCall >= .5 * L.stack) { S('heartbeat'); LP.buzz('mid'); } // quyết định lớn: tim đập + rung
      const online = G.mode === 'online'; let t0 = Date.now() - (ms != null ? TURN_MS - Math.max(0, Math.min(TURN_MS, ms)) : 0), warned = false, lastSec = 99, hkHero = false;
      turnTimer = setInterval(() => {
        if (!online && (G.tut || G.paused())) { t0 += 100; return; } // có hộp nổi (Thầy chỉ bài, xác nhận, cài đặt…): dừng đồng hồ
        const left = TURN_MS - (Date.now() - t0), k = (Date.now() - t0) / TURN_MS, col = k > .7 ? '#f65657' : '#b4fd8a'; ring(HERO, 1 - k, col);
        const A = $('heroArc'); A.classList.add('on'); A.style.setProperty('--t', Math.max(0, 1 - k)); A.style.setProperty('--ac', col);
        if (k > .7 && !warned) { warned = true; S('timeout'); }
        const sec = Math.ceil(left / 1000);
        { const b = $('themGio'), cho = left > 0 && left <= 9000 && G.themGio > 0 && (!online || !!G.onlineGio); if (b.hidden === cho) { b.hidden = !cho; if (cho) b.innerHTML = `+15 giây<small>còn ${G.themGio} lần</small>`; } if (G.xinGio) { G.xinGio = false; if (cho) { G.themGio--; b.hidden = true; S('tap'); if (online) G.onlineGio(); t0 += 15000; warned = false; lastSec = 99; } } }
        if (left > 0 && left <= 5000 && sec < lastSec) { lastSec = sec; if (LP.P.hap !== false) LP.buzz('mid'); if (left <= 3000) S('tick'); }
        if (!online && !hkHero && (Date.now() - t0) > BOT.HECKLE_MS + 1500) { hkHero = true; heckle(HERO); }
        if (k >= 1) { G.heroTO = true; heroResolve(online ? null : { type: L.canCheck ? 'check' : 'fold' }); } // online: máy chủ tự xem/bỏ
      }, 100);
    });
  }
  // ---------- chống bấm nhầm ----------
  // KHOA_MS: nút vừa hiện thì chưa nhận chạm (ngón tay đang nhắm thứ khác, hoặc chạm đúp). TRE_MS: chạm trễ vào ô đặt trước vẫn hiểu đúng nghĩa ô đó.
  const KHOA_MS = 300, TRE_MS = 700, GIU_MS = 500;
  let moLuc = 0, moTo = 0, truocCo = false;
  $('themGio').onclick = () => { G.xinGio = true; };   // mỗi phiên ba lần, mỗi lần 15 giây, miễn phí
  const khoa = () => !heroResolve || Date.now() - moLuc < KHOA_MS;
  const tre = () => truocCo && Date.now() - moLuc < TRE_MS;
  // nút có thể ăn hết chip: chạm thường không đủ, phải nhấn giữ GIU_MS. Bàn phím / trình đọc màn hình (click không có con trỏ) thì hỏi lại bằng hộp.
  // la(): lúc này nút có phải ALL-IN không; lam(): làm; thuong(): việc khi không phải ALL-IN
  function nutAllin(el, la, lam, thuong) {
    let t = 0, day = 0, day2 = 0;
    const thoi = () => { clearTimeout(t); clearInterval(day); if (el.classList.contains('dang')) { FX.cam(1); if (navigator.vibrate && LP.P.hap) try { navigator.vibrate(0); } catch (e) {} } day2 = 0; el.classList.remove('dang'); };
    el.addEventListener('pointerdown', e => {
      if (e.button || khoa() || el.disabled || !la()) return;
      const L = G.L; thoi(); void el.offsetWidth; el.classList.add('dang'); S('squeeze', { gain: .4 }); LP.buzz([12, 88, 16, 74, 22, 58, 30, 40, 40]); LP.tone(110, GIU_MS / 1000, 'triangle', .09, 330); FX.cam(1.035, 225, 700, 5);
      day = setInterval(() => FX.rung(day2 = Math.min(.5, day2 + .07)), 60);
      t = setTimeout(() => { thoi(); if (heroResolve && G.L === L && la()) lam(); }, GIU_MS);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => el.addEventListener(k, thoi));
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.onclick = async e => {
      e.stopPropagation(); if (khoa()) return;
      if (!la()) return thuong();
      if (e.detail) return LP.toast('Nhấn giữ nút để ALL-IN');
      const L = G.L; if (await LumaConfirm.ask({ title: 'ALL-IN?', lines: ['Cược hết số chip trên bàn.'], okText: 'ALL-IN', cancelText: 'Quay lại', giu: true }) && heroResolve && G.L === L) lam();
    };
  }
  $('actions').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || b.disabled || khoa()) return; S('tap', { gain: .8 }); LP.buzz('light'); });      // nút ăn ngay lúc ngón tay chạm, không chờ nhấc lên
  const toTien = () => { if (Date.now() - moTo >= KHOA_MS) heroResolve({ type: 'raise', to: rTo }); };
  $('aFold').onclick = () => { if (!khoa()) heroResolve({ type: tre() && G.L.canCheck ? 'check' : 'fold' }); };
  nutAllin($('aCall'), () => G.L.canCall && G.L.toCall >= G.L.stack, () => heroResolve({ type: 'call' }), () => {
    if (tre() && preThay && G.L.toCall !== preThay.can) return;   // chạm trễ vào "Theo 100" mà giá vừa đổi: bỏ qua
    heroResolve({ type: G.L.canCheck ? 'check' : 'call' });
  });
  nutAllin($('aRaise'), () => G.L.canRaise && G.L.minTo >= G.L.maxTo, () => heroResolve({ type: 'raise', to: G.L.maxTo }), () => openRaise());
  // khay tố thay chỗ hàng nút: mức có sẵn, thanh kéo ngang (thang bậc hai, mịn ở mức nhỏ), − + nửa BB, chạm số để gõ
  let rTo = 0, go = null;   // go: chuỗi đang gõ ở bàn phím số
  const mucTo = L => { // mức hợp vòng bài: trước flop theo BB (hoặc gấp mấy lần mức đang tố), sau flop theo pot
    const pot = L.pot + L.toCall, bb = G.T.bb, x = n => n.toLocaleString();
    if (!G.T.hand.board.length) { const lan = L.highBet > bb, g = lan ? L.highBet : bb; return [2.5, 3, 4].map(n => [x(n) + (lan ? '×' : 'BB'), n * g]).concat([['POT', L.highBet + L.toCall + pot]]); }
    return [['⅓', 1 / 3], ['½', .5], ['⅔', 2 / 3], ['POT', 1]].map(([n, f]) => [n, L.highBet + L.toCall + pot * f]);
  };
  function openRaise() {
    const L = G.L, q = $('rQuick'), seen = new Set(); moTo = Date.now(); go = null; $('rPhim').hidden = true; $('raisePanel').classList.remove('go');
    q.innerHTML = (G.tut && G.tut.allin ? [] : mucTo(L)).map(([n, v]) => [n, tron(v)]).filter(([, v]) => v > L.minTo - 1 && v < L.maxTo && !seen.has(v) && seen.add(v)).map(([n, v]) => `<button type="button" data-to="${v}">${n}<small>${tien(v)}</small></button>`).join('')
      + (G.tut && !G.tut.allin ? '' : `<button type="button" id="rAll" data-notip>ALL-IN<small>nhấn giữ</small></button>`);
    q.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { S('chip', { gain: .4 }); setRaise(+b.dataset.to); });
    if ($('rAll')) nutAllin($('rAll'), () => true, () => heroResolve({ type: 'raise', to: G.L.maxTo }));
    $('raisePanel').classList.add('on'); setRaise(G.coachTo && G.coachTo >= L.minTo ? G.coachTo : L.minTo); S('slide'); if (G.tut) tutKhay(); else if (G.onKhay) G.onKhay();
  }
  // Tố nhanh một chạm: ½ pot, ⅔ pot, pot (all-in chỉ ở thanh tố, phải nhấn giữ). Chạm là tố luôn; nhớ mức dùng gần nhất (tô vàng).
  function quickTo(L, f) {
    const pot = L.pot + L.toCall, bb = G.T.bb; let to = L.highBet + L.toCall + Math.round(pot * f);
    to = Math.max(L.minTo, Math.min(L.maxTo, to)); if (to < L.maxTo) to = Math.max(L.minTo, Math.round(to / (bb / 2)) * (bb / 2));
    return to;
  }
  function paintQuick(L) {
    const q = $('quickBet'); if (!L.canRaise || L.minTo >= L.maxTo) { q.classList.add('off'); return; }
    const raw = [['½', .5], ['⅔', 2 / 3], ['POT', 1]], seen = new Set(), opts = [];
    for (const [n, f] of raw) { const to = quickTo(L, f); if (to >= L.maxTo || seen.has(to)) continue; seen.add(to); opts.push([n, to, n]); }
    let last = ''; try { last = localStorage.getItem('lpQuickBet') || ''; } catch (e) {}
    q.innerHTML = opts.map(o => `<button type="button" data-to="${o[1]}" data-k="${o[2]}"${o[2] === last ? ' class="last"' : ''}>${o[0]}<small>${tien(o[1])}</small></button>`).join('');
    q.querySelectorAll('button').forEach(b => b.onclick = () => { if (khoa()) return; try { localStorage.setItem('lpQuickBet', b.dataset.k); } catch (e) {} S('chip'); heroResolve({ type: 'raise', to: +b.dataset.to }); });
    q.classList.remove('off');
  }
  function closeRaise() { $('raisePanel').classList.remove('on'); }
  const tron = to => { const L = G.L, h = G.T.bb / 2; if (G.tut && G.tut.allin) return L.maxTo; to = Math.max(L.minTo, Math.min(L.maxTo, Math.round(to))); return to < L.maxTo ? Math.min(L.maxTo, Math.max(L.minTo, Math.round(to / h) * h)) : to; };
  function setRaise(to) {
    const L = G.L; rTo = tron(to);
    const k = Math.sqrt((rTo - L.minTo) / Math.max(1, L.maxTo - L.minTo)), max = rTo >= L.maxTo;
    $('rFill').style.width = $('rNum').style.left = k * 100 + '%';
    $('rTrack').setAttribute('aria-valuenow', rTo); $('rTrack').setAttribute('aria-valuemin', L.minTo); $('rTrack').setAttribute('aria-valuemax', L.maxTo);
    $('rAmt').textContent = go != null ? go || '0' : tien(rTo); $('rBB').textContent = G.theoBB ? fmt(rTo) : (Math.round(rTo / G.T.bb * 10) / 10).toLocaleString() + ' BB';
    $('rOk').innerHTML = max ? 'ALL-IN<small>nhấn giữ</small>' : `${L.highBet ? 'TỐ' : 'CƯỢC'}<small>${tien(rTo)}</small>`; $('rOk').classList.toggle('max', max); if (max && !G.tut && G.onDayKhay) G.onDayKhay();
    document.querySelectorAll('#rQuick [data-to]').forEach(b => b.classList.toggle('chon', +b.dataset.to === rTo));
  }
  (function () {
    const tr = $('rTrack'); let on = false, lastStep = 0;
    const at = e => { const r = tr.getBoundingClientRect(), k = Math.max(0, Math.min(1, (e.clientX - r.left - 8) / (r.width - 16))), L = G.L; if (!L) return;
      setRaise(L.minTo + k * k * (L.maxTo - L.minTo)); const st = Math.round(k * 20); if (st !== lastStep) { lastStep = st; S('chip', { gain: .35, rate: .8 + k * .6 }); LP.buzz('light'); } };
    tr.onpointerdown = e => { on = true; try { tr.setPointerCapture(e.pointerId); } catch (x) {} at(e); };
    tr.onpointermove = e => { if (on) at(e); };
    tr.onpointerup = tr.onpointercancel = () => { on = false; };
    const buoc = d => { S('tap'); setRaise(rTo + d * G.T.bb / 2); };
    tr.onkeydown = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); buoc(d); } };
    $('rTru').onclick = () => buoc(rTo >= G.L.maxTo && G.L.maxTo % (G.T.bb / 2) ? -.5 : -1); $('rCong').onclick = () => buoc(1);
    // bàn phím số của game (bàn phím máy che mất bàn và làm co khung)
    const P = $('rPhim'); P.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(k => `<button type="button" data-p="${k}"${k === '⌫' || k === '✓' ? ` aria-label="${k === '⌫' ? 'Xóa' : 'Xong'}"` : ''}>${k}</button>`).join('');
    const xongGo = () => { if (go == null) return; const v = +go; go = null; P.hidden = true; $('raisePanel').classList.remove('go'); setRaise(v || rTo); };
    $('rSo').onclick = () => { if (go != null) return xongGo(); S('tap'); go = ''; P.hidden = false; $('raisePanel').classList.add('go'); };
    P.onclick = e => { const k = e.target.dataset.p; if (!k) return; S('tap'); if (k === '✓') return xongGo(); go = k === '⌫' ? go.slice(0, -1) : (go + k).slice(0, 12).replace(/^0+/, ''); const g = go; if (+g >= G.L.minTo) setRaise(+g); $('rAmt').textContent = g ? (+g).toLocaleString() : '0'; };
    nutAllin($('rOk'), () => go == null && rTo >= G.L.maxTo, () => heroResolve({ type: 'raise', to: G.L.maxTo }), () => { if (go != null) return xongGo(); toTien(); });
    // đóng khay mà không tố: nút Quay lại hoặc chạm mặt bàn
    const dong = () => { if (!$('raisePanel').classList.contains('on')) return; closeRaise(); S('tap'); };
    $('rDong').onclick = dong;
    $('table').addEventListener('click', e => {
      if (e.target.closest('button,.seat,input,label,a,#raisePanel>*,#coachP,#chatP,#handsP,#miniDrop,#thrCard,#seatMenu,#tipPick,#chPan')) return;
      if (heroResolve) return dong();
      if (G.ket && !G.tut) { G.voi = true; voi(); }   // chạm bàn lúc lật bài, trả thưởng: qua nhanh
    });
  })();
  // hành động đặt trước (khi chưa tới lượt)
  G.pre = null;
  // G.pre: {k:'cf'} xem/bỏ, hoặc {k:'theo', hb, st} theo ĐÚNG mức đang thấy (có người tố thêm hay sang vòng mới thì tự hủy). no: số ván.
  let preThay = null;   // mức đang ghi trên ô: lấy theo cái người chơi NHÌN THẤY, không theo trạng thái lõi (lõi đi trước hoạt ảnh)
  const preOk = p => { const H = G.T.hand; return p.st === H.street && p.hb === H.highBet; };
  function syncPre() { $('preCF').checked = !!G.pre && G.pre.k === 'cf'; $('preCA').checked = !!G.pre && G.pre.k === 'theo'; }
  function paintPre(on) {
    const H = G.T && G.T.hand, p = H && H.p && H.p[HERO], s = G.T && G.T.seats[HERO];
    if (!on || !p || !s) { $('preAct').hidden = true; return; }
    if (G.pre && (G.pre.no !== G.T.handNo || G.pre.k === 'theo' && !preOk(G.pre))) G.pre = null;
    const can = Math.max(0, H.highBet - p.bet); preThay = { hb: H.highBet, st: H.street, can };
    $('preCA').parentNode.hidden = can > 0 && can >= s.stack;   // theo là hết chip: phải tự nhấn giữ ở lượt mình
    $('preCAt').innerHTML = can ? 'Theo ' + tien(can) : '<span data-en="Check">Xem</span>'; syncPre(); $('preAct').hidden = false;
  }
  $('preCF').onchange = e => { G.pre = e.target.checked ? { k: 'cf', no: G.T.handNo } : null; syncPre(); };
  $('preCA').onchange = e => { G.pre = e.target.checked && preThay ? { k: 'theo', no: G.T.handNo, hb: preThay.hb, st: preThay.st } : null; syncPre(); };

  // ---------- lượt bot ----------
  async function botTurn(i) {
    if (G.tut) return tutBot(i);
    const p = G.people[i], s = $('seat' + i); s.classList.add('turn'); bubble(i, 'turn');
    // giả người: quyết theo lối chơi + trí nhớ về đối thủ, rồi nghĩ lâu nhanh như người; đồng hồ chạy như của người chơi
    const v = TB.view(G.T, i), P = BOT.persona(p.persona); let t0 = Date.now();
    let d = BOT.decide(v, P, Math.random, G.level, G.minds && G.minds[i]);
    let think = BOT.thinkMs(v, d, P, Math.random, G.minds && G.minds[i]) * .8, hk = false;
    p.lastEq = d.eq;
    // treo máy (người thật cũng có lúc nghe điện thoại): để hết giờ, tự xem/bỏ
    const afk = p.ng && NG.afk(p.ng);
    if (afk) { d = { type: v.legal.canCheck ? 'check' : 'fold' }; think = TURN_MS; p.afkN = (p.afkN || 0) + 1; }
    while (Date.now() - t0 < think) {
      if (G.paused()) { t0 += 60; await FX.wait(60); continue; } // hộp nổi đang mở: bot đứng chờ
      ring(i, 1 - (Date.now() - t0) / TURN_MS, '#62ac2a'); await FX.wait(60);
      if (!hk && (Date.now() - t0) > BOT.HECKLE_MS) { hk = true; if (heckle(i) && !afk) { BOT.mindHeckled(G.minds && G.minds[i]); think = Math.min(think, (Date.now() - t0) + 500 + Math.random() * 1200); } }
    }
    ring(i, 0); s.classList.remove('turn');
    if (afk) S('timeout');
    // dấu hiệu lộ bài kiểu online (Sếp 22/12): nghĩ lâu / bấm ngay nằm sẵn trong thời gian nghĩ; emoji thì gửi thật lên bàn
    if (d.tell && G.T.hand.street > 0) { if (d.tell.kind === 'emo' && G.seatSay) G.seatSay(i, d.tell.emo, true); if (G.onTell) G.onTell(i, p, d.tell); }
    return d;
  }

  // nghĩ quá lâu thì người khác trong bàn giục, có khi ném đồ (ngoài đời ai cũng bị vậy)
  function heckle(target) {
    if (G.mode === 'online' || !G.T || !G.T.hand) return false;
    const bots = G.T.seats.map((x, j) => j).filter(j => j !== target && j !== HERO && G.T.seats[j] && G.people[j] && !G.T.seats[j].out);
    const by = bots.filter(() => Math.random() < .35).slice(0, 2);
    if (!by.length && bots.length && Math.random() < .6) by.push(bots[Math.floor(Math.random() * bots.length)]);
    // người nghĩ lâu vẫn bị giục ngầm (bot nhanh tay hơn) nhưng chỉ thỉnh thoảng mới có người phản ứng, và khi có thì là ném đồ, không nói (Sếp 22/12)
    if (by.length && Math.random() < .25) { const j = by[0], item = ['tomato', 'egg', 'beer'][Math.floor(Math.random() * 3)]; setTimeout(() => G.heckle && G.heckle(j, target, '', item), 300 + Math.random() * 500); }
    return by.length > 0;
  }

  // ---------- một ván ----------
  // chip bàn thường còn trên bàn, ghi lại sau MỖI nước đi: tắt app hay rời trang giữa ván thì chip đã cược cũng mất như bấm Rời bàn
  function saveSeat() { if (G.mode === 'cash' && !G.quit && G.T && G.T.seats[HERO]) { LP.ls.set('lpSeat', JSON.stringify({ chips: G.T.seats[HERO].stack })); writeSW('poker'); } }
  async function playHand() {
    const T = G.T; G.heroTO = G.voi = G.ket = false;
    animateInfo();
    const stk0 = T.seats.map(x => x ? x.stack : null);
    T.seats.forEach((x, i) => TB.setMuck(T, i, !!x && !G.tut && (i === HERO ? heroMuck() : !!(G.people[i] && G.people[i].ng && G.people[i].ng.muck))));
    let evs = TB.startHand(T, undefined, G.tut ? G.tut.deck : undefined);
    saveSeat(); G.disp = null;
    await animate(evs); if (G.quit || G.T !== T) return;
    while (!T.hand.done) {
      const L = TB.legal(T); if (!L) break;
      const inHand = T.hand.p[HERO] && !T.hand.p[HERO].folded && !T.hand.p[HERO].allin;
      if (L.seat !== HERO) paintPre(inHand && !G.tut);
      const a = L.seat === HERO ? await heroTurn(L) : await botTurn(L.seat);
      if (G.quit || G.T !== T) return;
      if (L.seat === HERO && G.onHeroAct && !G.tut) G.onHeroAct(a, L);
      if (L.seat === HERO && a.type === 'fold' && !G.tut && G.miniAuto && G.miniAuto()) setTimeout(() => G.openMiniDrop && G.openMiniDrop(), 700);
      if (a.type === 'raise' && a.to < L.minTo && a.to < L.maxTo) a.to = L.minTo;
      evs = TB.act(T, L.seat, a);
      saveSeat(); await animate(evs); if (G.quit || G.T !== T) return;
    }
    $('preAct').hidden = true; G.pre = null; syncPre();
    if (!G.tut) recordHand();
    if (G.minds && !G.tut) T.seats.forEach((x, i) => { if (x && G.minds[i] && stk0[i] != null) BOT.mindHandEnd(G.minds[i], (stk0[i] - x.stack) / T.bb); }); // thua đau thì cay vài ván
    if (!G.tut) await afterHand(stk0);
    if (G.quit || G.T !== T) return;
    if (!G.tut && T.hand.p[HERO]) try { const h = JSON.parse(LP.ls.get('lpHist') || '[]'); if (h[0] && h[0].r) { h[0].r = banGhi(); LP.ls.set('lpHist', JSON.stringify(h)); if (G.phien && G.phien.hay && G.phien.hay.t === h[0].t) G.phien.hay = h[0]; } } catch (e) {}   // có người vừa khoe bài: ghi thêm
    if (G.onHandEnd && !G.tut) G.onHandEnd();
  }
  // nước đi của cả ván để xem lại (game/xem-lai.js). Chỉ ghi bài người chơi được thấy (Table.view), không ghi bài úp của ai
  function banGhi() {
    const T = G.T, H = T.hand, v = G.heroView ? G.heroView() : TB.view(T, HERO), won = H.result.won || {}, se = Object.assign({}, G.seDau), h = {};   // G.seDau: online ghi ghế từ đầu ván (người vừa rời hoặc vừa mua lại vẫn đúng)
    v.players.forEach((p, i) => { const q = H.p[i]; if (!p || !q) return; if (!se[i]) se[i] = [p.name, (G.people[i] || {}).art === 'photo' ? 'photo' : (G.people[i] || {}).art || 'p1', p.stack - (won[i] || 0) + q.total]; if (p.cards) h[i] = p.cards.slice(); });
    return { b: T.button, se, h, e: H.events.filter(e => /^(ante|blind|act|street|refund|win)$/.test(e.t)).map(e => e.t === 'street' ? { t: 's', b: e.board.slice() } : e.t === 'win' ? { t: 'w', a: e.amt, s: e.seats } : e.t === 'act' ? { t: 'a', i: e.seat, k: e.kind, to: e.to, a: e.amt } : { t: e.t[0] === 'a' ? 'n' : e.t[0], i: e.seat, k: e.kind, a: e.amt }) };
  }
  G.banGhi = banGhi;
  function recordHand() {
    const H = G.T.hand, won = H.result.won[HERO] || 0, me = H.p[HERO];
    if (!me) return;
    const put = me.total, c = { hand: 1 };
    if (won > put) {
      c.win = 1;
      const cat = H.board.length >= 3 ? K.category(K.evaluate(H.hole[HERO].concat(H.board))) : -1; if (H.result.showdown) c.sd = 1;
      for (let k = 5; k <= cat; k++) c['cat' + k] = 1;      // cầm Thùng trở lên mà mọi người bỏ hết thì vẫn là thắng bằng Thùng
      if (!H.result.showdown && cat === 0) c.bluff = 1;
      if (me.allin || H.events.some(e => e.t === 'act' && e.kind === 'allin')) c.allin = 1;
    }
    // hồ sơ + xem lại bài
    const P = W.prof = Object.assign({ hands: 0, wins: 0, acts: 0, raises: 0, folds: [0, 0, 0, 0], bigPot: 0, best: 0, bestCards: null, won: 0, lost: 0 }, W.prof || {});
    let st = 0, vol = 0; H.events.forEach(ev => { if (ev.t === 'street') st++; if (ev.t === 'act' && ev.seat === HERO) { if (st === 0 && /call|raise|bet|allin/.test(ev.kind)) vol = 1; P.acts++; if (/raise|bet|allin/.test(ev.kind)) P.raises++; if (ev.kind === 'fold') P.folds[Math.min(3, st)]++; } });
    P.hands++; P.vpip = (P.vpip || 0) + vol; const net = won - put;
    if (H.result.showdown && !me.folded) { P.sd = (P.sd || 0) + 1; if (net > 0) P.sdWin = (P.sdWin || 0) + 1; }
    if (net > 0) { P.streak = (P.streak || 0) + 1; P.bestStreak = Math.max(P.bestStreak || 0, P.streak); } else if (net < 0) { P.streak = 0; P.bigLoss = Math.max(P.bigLoss || 0, -net); } if (net > 0) { P.wins++; P.won += net; if (won > P.bigPot) P.bigPot = won; } else P.lost -= net;
    if (H.board.length === 5 && !me.folded) { const b5 = K.best5(H.hole[HERO].concat(H.board)); if (b5.score > P.best) { P.best = b5.score; P.bestCards = b5.cards; } }
    let van = null;
    try {
      const hist = JSON.parse(LP.ls.get('lpHist') || '[]'), sd = G.disp && G.disp.showdown;
      const nm = !me.folded && H.board.length >= 3 ? K.best5(H.hole[HERO].concat(H.board)).name : '';
      van = { t: Date.now(), mode: G.mode, room: G.mode === 'cash' || (G.mode === 'online' && G.room.buyMin) ? G.room.name : 'Sit & Go', sb: G.T.sb, bb: G.T.bb, hole: H.hole[HERO], board: H.board.slice(), net, folded: me.folded, nm,
        best: net > 0 && H.board.length >= 3 && !me.folded ? K.best5(H.hole[HERO].concat(H.board)).cards : [], sd: !!sd, r: banGhi() };
      hist.unshift(van);
      LP.ls.set('lpHist', JSON.stringify(hist.slice(0, 20)));
    } catch (e) {}
    try {   // báo cáo tuần: lãi lỗ theo vị trí, chip mất ở vòng nào (core/luyen.js)
      const tien = [0, 0, 0, 0]; let vg = 0; H.events.forEach(e => { if (e.t === 'street') vg++; if (e.t === 'act' && e.seat === HERO && e.to != null && vg < 4) tien[vg] = Math.max(tien[vg], e.to); }); tien[0] = Math.max(0, me.total - tien[1] - tien[2] - tien[3]);
      LP.ls.set('lpTuan', JSON.stringify(LY.ghi(JSON.parse(LP.ls.get('lpTuan') || 'null'), { wk: LP_RANK.week(Date.now()), net: net / G.T.bb, pos: LP_COACH.position(TB.view(G.T, HERO)).key, vong: tien.map(x => x / G.T.bb) })));
    } catch (e) {}
    const before = G.doneQuests ? G.doneQuests() : null;
    ECO.record(W, today(), c); saveW(); G.rankGain = null;
    if (G.mode === 'cash') { G.rank.note({ m: 'h', b: (won - put) / G.T.bb, c: Math.max(0, MD.CASH.findIndex(r => r.id === G.room.id)), x: G.heroTO ? 1 : 0 }); G.rankGain = G.rank.gain; }
    if (G.phien) { const f = G.phien; f.n++; f.rk += G.rankGain || 0; if (net > 0 && (!f.hay || net > f.hay.net)) f.hay = van; }
    if (before && G.questPop) G.questPop(before);
    if (G.skVan) G.skVan(Object.assign({ doi: c.win && H.board.length >= 3 && K.category(K.evaluate(H.hole[HERO].concat(H.board))) >= 1 ? 1 : 0 }, c));
  }

  // ---------- phiên chơi ----------
  const NAMES_USED = new Set();
  const ALL_ARTS = ['p1', 'p2', 'p3', 'p4'].concat(BOT.PERSONAS.map(p => p.id));
  const heroRk = () => G.rank ? G.rank.r() : 20;
  // người quen (lưu trên máy): gặp lại đúng tên, ảnh, lối chơi
  const REGS = () => { if (!G._regs) { try { G._regs = JSON.parse(LP.ls.get('lpRegs') || '{"list":[]}'); } catch (e) { G._regs = { list: [] }; } } return G._regs; };
  const saveRegs = () => { try { LP.ls.set('lpRegs', JSON.stringify(REGS())); } catch (e) {} };
  const heroMuck = () => LP.ls.get('lpMuck') !== '0';
  // bậc phòng 0–4 (Đồng → Hoàng Gia): phòng cao gặp người khôn hơn (core/bot.js BAC). Không báo gì trên màn hình về việc này ngoài bảng mua vào
  const bacPhong = () => G.room && G.room.bac != null ? G.room.bac : Math.max(0, (G.mode === 'cash' ? MD.CASH : MD.SNG).findIndex(r => G.room && r.id === G.room.id));
  const triNho = () => BOT.mindNew(Math.random, bacPhong(), G.mode === 'sng');
  function newBot(ci) {
    // giả người (core/nguoi.js): danh tính riêng (tên Việt/quốc tế, độ nói, kiểu gõ, thời gian ngồi); có lúc là người quen gặp lại
    const now = Date.now(), seated = (G.people || []).filter(Boolean);
    let reg = NG.regPick(REGS(), now, Math.random, seated.map(q => q.uid));
    if (reg && (reg.art === heroArt() || seated.some(q => q.art === reg.art))) reg = null;
    if (reg && reg.bac != null && Math.abs(reg.bac - bacPhong()) > 1) reg = null;   // người quen chỉ quanh quẩn phòng cũ hoặc phòng kế bên
    let p = reg && reg.persona && !NAMES_USED.has(reg.persona) ? BOT.persona(reg.persona) : null;
    if (!p) p = BOT.chon(Math.random, bacPhong(), id => NAMES_USED.has(id));
    NAMES_USED.add(p.id);
    const arts = ALL_ARTS.filter(a => a !== heroArt() && !seated.some(q => q.art === a)), art = reg ? reg.art : arts[Math.floor(Math.random() * arts.length)] || 'p1';
    const ng = reg ? JSON.parse(JSON.stringify(reg)) : NG.make(Math.random, { art, persona: p.id, now, noChatty: seated.some(q => q.ng && q.ng.chat === 2) });
    ng.persona = p.id; ng.bac = bacPhong();
    return { name: ng.name, persona: p.id, art, ci: ci, rk: G.rank.near(ng.uid), uid: ng.uid, ng, reg: reg ? reg : null, sat: now, hh: 0, beef: 0, st0: 0 };
  }
  // người máy nói một câu (theo độ nói của họ), gõ xong mới hiện
  function botSay(i, kind, extra) {
    const q = G.people[i]; if (!q || !q.ng || G.tut || G.mode === 'online') return false;
    const t = NG.line(q.ng, kind, { hero: heroName() }); if (!t) return false;
    setTimeout(() => { if (G.people[i] === q && G.seatSay && !$('table').hidden) G.seatSay(i, t, /^\p{Extended_Pictographic}/u.test(t) && [...t].length <= 2); }, (extra || 0) + NG.typeMs(t));
    return true;
  }
  G.botSay = botSay;
  function sitBot(i, b, st) {
    b.st0 = st; G.people[i] = b; G.T.seats[i] = { id: b.uid, name: b.name, stack: st, bot: true, out: false };
    G.minds = G.minds || {}; G.minds[i] = triNho();
    if (b.reg && b.reg.beef >= 30) G.minds[i].tilt = 2 + Math.floor(Math.random() * 2); // người quen từng thua mình đậm: vào là muốn gỡ, đánh hăng hơn
    if (G.disp) { G.disp.stack[i] = st; G.disp.bet[i] = 0; }
    paintSeat(i); S('tap'); updateInfo();
    botSay(i, b.reg ? NG.greetKind(b.reg) : 'hi', 800 + Math.random() * 2500);
  }
  // người máy rời bàn hẳn: ghi vào người quen nếu đã ngồi lâu cùng mình
  function byeBot(i) {
    const q = G.people[i]; if (!q || i === HERO) return;
    if (q.ng) { NG.regNote(REGS(), q.ng, Date.now(), q.hh, q.beef, [q.thang || 0, q.thua || 0]); saveRegs(); }
    NAMES_USED.delete(q.persona); if (G.minds) delete G.minds[i];
    G.T.seats[i] = null; G.people[i] = null; paintSeat(i); updateInfo();
  }
  // người chơi lật bài khoe: ai đã bỏ bài thì có thể phản ứng (bài rác mà dám tố → bị lừa)
  function heroShowed(H) {
    const weak = H.board.length >= 3 ? K.category(K.evaluate(H.hole[HERO].concat(H.board))) === 0 : EQ.equity(H.hole[HERO], [], 1, 200).eq < .45;
    const folded = G.T.seats.map((x, i) => i).filter(i => i !== HERO && G.people[i] && G.people[i].ng && H.p[i] && H.p[i].folded);
    if (!folded.length) return;
    const j = folded[Math.floor(Math.random() * folded.length)];
    if (weak) { if (!botSay(j, 'loseBig', 300)) react('bluffed', j); } else botSay(j, 'praise', 300);
  }
  // sau mỗi ván: người thật hay nói gì, có người lật bài khoe
  async function afterHand(stk0) {
    const T = G.T, H = T.hand; if (!H || !H.result) return;
    const bb = T.bb, won = H.result.won, me = H.p[HERO], heroWon = !!me && (won[HERO] || 0) > me.total;
    const potBB = Object.values(won).reduce((a, b) => a + b, 0) / bb, sd = H.result.showdown;
    let said = 0; const say = (i, k, x) => { if (said < 2 && botSay(i, k, x)) said++; };
    const bots = T.seats.map((x, i) => i).filter(i => i !== HERO && T.seats[i] && G.people[i] && G.people[i].ng && H.p[i]);
    bots.forEach(i => { const q = G.people[i], net = (T.seats[i].stack - stk0[i]) / bb; q.hh++; if (heroWon && net < 0) q.beef += -net; q.net = net;
      // tỉ số với từng người: ván cả hai cùng bỏ tiền thêm vào pot và một trong hai ăn
      if (me && me.total > bb && H.p[i].total > bb) { if (heroWon && net < 0) q.thang = (q.thang || 0) + 1; else if (net > 0 && me.total > (won[HERO] || 0)) q.thua = (q.thua || 0) + 1; } });
    // thắng không ai theo: có người lật bài khoe (nhất là khi vừa tố láo)
    if (!sd) {
      const w = +Object.keys(won).find(k => H.p[k] && won[k] > H.p[k].total);
      const q = G.people[w];
      if (w !== HERO && q && q.ng) {
        const bluff = (q.lastEq == null ? 1 : q.lastEq) < .35;
        if (NG.showOff(q.ng, { bluff, potBB }, Math.random)) { const e = TB.show(T, w); if (e) { await EV.show(e); say(w, bluff ? (me && me.folded && me.total > 0 ? 'showBluffHero' : 'showBluff') : 'showNuts', 200); } }
      }
    }
    bots.forEach(i => {
      const q = G.people[i];
      if (q.net <= -20) {
        const strong = sd && !H.mucked[i] && K.category(K.evaluate(H.hole[i].concat(H.board))) >= 2;
        say(i, strong ? (heroWon ? 'badBeatHero' : 'badBeat') : 'loseBig');
        if (heroWon && q.net <= -40) say(i, 'revenge', 2500);
      } else if (q.net >= 25) say(i, 'winBig');
    });
    if (heroWon && sd && me && !me.folded && (K.category(K.evaluate(H.hole[HERO].concat(H.board))) >= 5 || potBB >= 40) && bots.length) say(bots[Math.floor(Math.random() * bots.length)], 'praise', 600);
    // vừa treo máy xong: quay lại xin lỗi
    bots.forEach(i => { const q = G.people[i]; if (q.afkN) { q.afkN = 0; say(i, 'afkBack', 1500); } });
  }
  // Sếp 22/12 (thay luật 21/12 "vào bàn chỉ có mình"): vào là có bàn đang chơi; ghế trống vẫn chạm để mời người chơi hoặc mời bạn. Bàn 9 ghế.
  async function startSession(mode, room, buyAmt) {
    G.mode = mode; G.room = room; G.quit = false; G.goOnline = null; G.phien = null; G.themGio = 3; G.tipQ = 0; NAMES_USED.clear(); G.size = 9; G.minds = {};
    const n = G.size, seats = [], people = [];
    if (mode === 'cash') {
      const buy = Math.min(W.chips, buyAmt || room.buyMax); G.buy = buy;
      if (buy < room.buyMin) { LP.toast('Cần ít nhất ' + fmt(room.buyMin) + ' chip để vào phòng này.'); return; }
      ECO.spendChips(W, buy); saveW(); LP.ls.set('lpSeat', JSON.stringify({ chips: buy })); LP.ls.set('lpPhong', room.id); G.phien = { n: 0, mua: buy, rk: 0, hay: null };
      for (let i = 0; i < n; i++) {
        if (i === HERO) { people.push({ name: heroName(), art: heroArt(), ci: 0, rk: heroRk() }); seats.push({ id: 'me', name: heroName(), stack: buy }); continue; }
        people.push(null); seats.push(null);
      }
      G.T = TB.create({ seats, sb: room.sb, bb: room.bb, button: 0 });
    } else {
      if (W.chips < room.fee) { LP.toast('Cần ' + fmt(room.fee) + ' chip phí vào giải.'); return; } // phí trừ lúc bấm Bắt đầu
      for (let i = 0; i < n; i++) {
        if (i === HERO) { people.push({ name: heroName(), art: heroArt(), ci: 0, rk: heroRk() }); seats.push({ id: 'me', name: heroName(), stack: room.stack }); continue; }
        people.push(null); seats.push(null);
      }
      const L0 = MD.level(0);
      G.T = TB.create({ seats, sb: L0.sb, bb: L0.bb, ante: L0.ante, button: 0 });
      G.sng = { hands: 0, lvl: 0, size: 0, fee: room.fee, prizes: [], started: false };
    }
    G.people = people;
    show('table'); buildTable(); paintAll(); updateInfo(); G.mood = 'table'; LP.music.set('table');
    // Sếp 22/12: không vào bàn trống nữa. Bàn thường: được xếp vào một bàn đang có người (đông vắng theo giờ);
    // Sit & Go: người vào dần cho tới khi gần đủ bàn. Ghế trống vẫn chạm được để mời bạn hoặc mời thêm người.
    if (mode === 'cash') seedTable(crowd());
    else fillSng(6 + Math.floor(Math.random() * 4));
    await wait(400);
    loop();
  }
  // bàn đông vắng theo giờ trong ngày (giờ máy người chơi): tối đông, khuya vắng
  function crowd() {
    const h = new Date().getHours(), [a, b] = h >= 19 && h <= 23 ? [5, 7] : h >= 12 ? [4, 6] : h >= 7 ? [3, 5] : [2, 4];
    return a + Math.floor(Math.random() * (b - a + 1));
  }
  function seedTable(n) {
    const free = []; for (let i = 1; i < G.size; i++) if (!G.T.seats[i]) free.push(i);
    for (let k = free.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [free[k], free[j]] = [free[j], free[k]]; }
    const now = Date.now(), took = free.slice(0, n);
    took.forEach(i => {
      const b = newBot(i), bb = G.T.bb, st = Math.round(Math.random() < .2 ? 120 + Math.random() * 180 : 30 + Math.random() * 110) * bb;
      b.sat = now - Math.random() * Math.min(b.ng.sess, 40) * 60e3;  // đã ngồi được một lúc
      b.st0 = Math.round(40 + Math.random() * 110) * bb;               // lời lỗ từ lúc họ ngồi (chip giờ khác chip mang vào)
      G.people[i] = b; G.T.seats[i] = { id: b.uid, name: b.name, stack: st, bot: true, out: false };
      G.minds[i] = triNho(); if (b.reg && b.reg.beef >= 30) G.minds[i].tilt = 2;
    });
    if (took.length) G.T.button = took[Math.floor(Math.random() * took.length)]; // bàn đang chạy: nút chia ở chỗ bất kỳ
    paintAll(); updateInfo();
    // có người quen thì chào, không thì thỉnh thoảng có người chào người mới vào
    const reg = took.find(i => G.people[i].reg);
    if (reg != null) botSay(reg, NG.greetKind(G.people[reg].reg), 1500);
    else if (took.length && Math.random() < .5) botSay(took[Math.floor(Math.random() * took.length)], 'replyHi', 1800 + Math.random() * 2500);
  }
  // Sit & Go: người chơi vào dần (mỗi người 0,8–3,5 giây) tới khi đủ target; vẫn chạm ghế để mời thêm, bấm Bắt đầu khi muốn
  async function fillSng(target) {
    const T0 = G.T;
    while (G.T === T0 && !G.quit && !G.sng.started && seatedN() < target) {
      await wait(800 + Math.random() * 2700);
      if (G.T !== T0 || G.quit || G.sng.started) return;
      const free = []; for (let i = 1; i < G.size; i++) if (!G.T.seats[i] && !inviting[i]) free.push(i);
      if (!free.length) return;
      const i = free[Math.floor(Math.random() * free.length)]; sitBot(i, newBot(i), G.room.stack);
    }
  }
  // mời / mời ra người chơi máy (bàn offline). Như mời người thật: chờ vài giây, có lúc không ai nhận (Sếp 22/12)
  const inviting = {};
  async function addBot(i) {
    if (!G.T || G.T.seats[i] || i === HERO || inviting[i]) return false;
    if (G.mode === 'sng' && G.sng.started) { LP.toast('Giải đã bắt đầu, không mời thêm được.'); return false; }
    const T0 = G.T, sq = $('seat' + i), ms = G.mode === 'sng' ? 600 + Math.random() * 1600 : NG.joinMs();
    inviting[i] = 1; sq.classList.add('inviting'); const av = sq.querySelector('.av'); if (av) av.innerHTML = '<span class="plus dots">···</span>'; S('tap');
    await wait(ms < 0 ? 7000 + Math.random() * 6000 : ms);
    delete inviting[i]; sq.classList.remove('inviting');
    if (G.T !== T0 || G.quit || G.T.seats[i]) { if (G.T === T0) paintSeat(i); return false; }
    if (ms < 0 || (G.mode === 'sng' && G.sng.started)) { paintSeat(i); LP.toast('Chưa có ai nhận lời. Thử mời lại nhé.'); return false; }
    sitBot(i, newBot(i), G.mode === 'sng' ? G.room.stack : Math.round(40 + Math.random() * 110) * G.T.bb);
    return true;
  }
  function removeBot(i) {
    const t = G.T && G.T.seats[i]; if (!t || i === HERO) return;
    if (G.mode === 'sng' && G.sng.started) { LP.toast('Giải đã bắt đầu.'); return; }
    if (G.T.hand && !G.T.hand.done && G.T.hand.p[i]) { t.leaving = true; LP.toast(G.people[i].name + ' sẽ rời bàn sau ván này.'); return; }
    byeBot(i);
  }
  const seatedN = () => G.T.seats.filter(s => s && !s.out && s.stack > 0).length;
  // chờ đủ người (Sit & Go: chờ bấm Bắt đầu); có lời mời bạn thì chuyển bàn lên máy chủ
  async function ready(T0) {
    while (!G.quit && G.T === T0) {
      if (G.goOnline) { const f = G.goOnline; G.goOnline = null; G.quit = true; f(); return false; }
      const n = seatedN(), ok = G.mode === 'sng' ? G.sng.started : n >= 2;
      $('tHint').hidden = ok; $('sngGo').hidden = !(G.mode === 'sng' && !G.sng.started && n >= 2);
      if (!ok) $('tHint').textContent = G.mode === 'sng' && n < 2 ? 'Đang tìm người chơi…' : n < 2 ? 'Chạm ghế trống để mời người chơi hoặc mời bạn' : 'Đủ người thì bấm Bắt đầu giải';
      if (G.mode === 'sng' && !G.sng.started) $('sngGo').innerHTML = `Bắt đầu giải<small>${n} người · phí ${fmt(G.sng.fee)} · nhất ${fmt(MD.prizes(n, G.sng.fee)[0])}</small>`;
      if (ok) return true;
      await wait(250);
    }
    return false;
  }
  $('sngGo').onclick = async () => {
    if (G.mode !== 'sng' || G.sng.started) return; let n = seatedN(); if (n < 2) return;
    if (!await LumaConfirm.ask({ currency: 'chip', kicker: 'PHÍ VÀO GIẢI', title: G.room.name + ' · ' + n + ' người', lines: ['Phí vào giải trừ ngay khi bắt đầu.'], cost: G.sng.fee, gold: W.chips, okText: 'BẮT ĐẦU GIẢI' })) return;
    if (G.mode !== 'sng' || G.sng.started) return; n = seatedN(); if (n < 2) return;   // trong lúc hỏi có thể có người vào thêm
    if (ECO.spendChips(W, G.sng.fee)) { LP.toast('Cần ' + fmt(G.sng.fee) + ' chip phí vào giải.'); return; }
    saveW(); S('coin'); G.sng.started = true; G.sng.size = n; G.sng.prizes = MD.prizes(n, G.sng.fee); $('sngGo').hidden = true; updateInfo();
  };
  // ---------- B1: hướng dẫn tương tác (8 bài, bài xếp sẵn, đối thủ đánh theo kịch bản; không động tới ví) ----------
  const TUT_KEY = 'lpPokerTut'; // '1' = đã xong ít nhất 4 bài, '2' = đã bỏ qua
  // bài đã học: lpHoc {mã bài: 1}. Ai xong 4 bài cũ từ trước thì tính sẵn 4 bài đó
  const daHoc = () => { let d = {}; try { d = JSON.parse(LP.ls.get('lpHoc') || 'null') || (LP.ls.get(TUT_KEY) === '1' ? { h1: 1, h2: 1, h3: 1, h4: 1 } : {}); } catch (e) {} return d; };
  // bài nên học tiếp: bài mà câu đố ở màn chờ hay trả lời sai nhất, không có thì bài chưa học đầu tiên; học hết rồi thì -1
  const goiY = () => { let s = {}; try { s = (JSON.parse(LP.ls.get('lpDo') || '{}') || {}).sai || {}; } catch (e) {} const d = daHoc(); return Object.keys(s).filter(k => !d[k] && s[k] > 0).sort((a, b) => s[b] - s[a])[0] || ''; };
  G.hoc = { da: daHoc, so: () => LP_HD.LESSONS.filter(L => daHoc()[L.id]).length, goiY, ke: () => LP_HD.ke(daHoc(), goiY()) };
  async function startTut(idx) {
    const HD = LP_HD, van = idx === 'van', Ls = van ? HD.VAN : HD.LESSONS[idx]; if (!Ls) return toLobby();
    G.mode = 'tut'; G.room = { name: 'Học chơi', sb: HD.SB, bb: HD.BB }; G.quit = false; G.goOnline = null; G.tipQ = 0; NAMES_USED.clear(); G.size = 9; G.minds = {};
    G.tut = { idx, step: 0, L: Ls, deck: HD.deck(Ls) }; document.body.classList.add('tut');
    const seats = [], people = [];
    for (let i = 0; i < 9; i++) {
      if (i === HERO) { people.push({ name: heroName(), art: heroArt(), ci: 0, rk: heroRk() }); seats.push({ id: 'me', name: heroName(), stack: Ls.stack || HD.STACK }); }
      else if (i === HD.BOT) { people.push({ name: 'Thầy Lumi', persona: 'khang', art: 'khang', ci: i, rk: 0, uid: 'tut-bot' }); seats.push({ id: 'tut-bot', name: 'Thầy Lumi', stack: Ls.stack || HD.STACK, bot: true }); }
      else { people.push(null); seats.push(null); }
    }
    G.T = TB.create({ seats, sb: HD.SB, bb: HD.BB, button: HD.nut(Ls) }); G.people = people; G.minds[HD.BOT] = BOT.mindNew();
    $('handEnd').hidden = true; $('quickBet').classList.add('off');
    show('table'); buildTable(); paintAll(); updateInfo(); G.mood = 'table'; LP.music.set('table');
    tutBox(van ? '' : `<small>BÀI ${idx + 1}/8</small><p>${esc(Ls.title)}</p>`, !van);
    await wait(van ? 500 : 1300); if (G.quit) return;
    tutBox(''); G.busy = true;
    await playHand(); if (G.quit) return;
    await tutEnd();
  }
  function tutBox(html, intro) {
    const b = $('tutBox'); b.innerHTML = html + '<button type="button" class="tutSkip" data-en="Skip">Bỏ qua</button>'; b.className = intro ? 'intro' : ''; b.hidden = false;
    b.querySelector('.tutSkip').onclick = () => { S('tap'); try { if (LP.ls.get(TUT_KEY) !== '1') LP.ls.set(TUT_KEY, '2'); } catch (e) {} G.thoatHoc(); };
  }
  function tutGate(L) {
    const T = G.tut, st = T.L.script[T.step]; if (!st || st.who !== 'hero') return;
    const need = st.need, H = G.T.hand;
    $('aFold').disabled = need !== 'fold'; $('aCall').disabled = need !== 'check' && need !== 'call'; $('aRaise').disabled = need !== 'raise' || !L.canRaise; T.allin = need === 'allin'; if (T.allin) $('aRaise').disabled = !L.canRaise;
    const id = { fold: 'aFold', check: 'aCall', call: 'aCall', raise: 'aRaise', allin: 'aRaise' }[need]; $(id).classList.add('coachHint');
    if (need !== 'raise') $('quickBet').classList.add('off');
    // soi chỗ cần nhìn trước, rồi trượt xuống nút cần chạm. Không chặn tay: biết rồi thì bấm luôn
    const b = $(id), bv = T.step, O = { bai: () => [...document.querySelectorAll(`#cards .card[data-seat="${HERO}"]`)], ban: () => [...document.querySelectorAll('#cards .card[data-b]')], bo: () => [$('seat' + LP_HD.BOT)], pot: () => [$('pot'), $('potPile')], d: () => [$('dbtn')], nut: () => [b] }[st.soi || 'nut'];
    const tay = () => { if (G.tut === T && T.step === bv && !$('actions').classList.contains('off') && !$('raisePanel').classList.contains('on')) G.chi.soi(b, { tay: T.allin && L.minTo >= L.maxTo ? 'giu' : 'cham', chu: st.soi === 'nut' ? st.text : '' }); };
    if (st.soi === 'nut') tay(); else { G.chi.soi(O, { chu: st.text }); setTimeout(tay, 1500); }
  }
  // khay tố mở trong bàn tập: chỉ vào nút chốt, all-in thì chỉ nhấn giữ
  function tutKhay() { const T = G.tut; G.chi.soi(T.allin ? $('rAll') && $('rAll').getClientRects().length ? $('rAll') : $('rOk') : $('rOk'), { tay: T.allin ? 'giu' : 'cham', chu: T.allin ? 'Nhấn giữ' : '' }); }
  function tutClear() {
    if (!G.tut) return; G.tut.step++; G.tut.allin = false; G.chi.tat();
    ['aFold', 'aCall', 'aRaise'].forEach(id => { $(id).classList.remove('coachHint'); });
  }
  async function tutBot(i) {
    const T = G.tut, st = T.L.script[T.step], v = TB.legal(G.T), s = $('seat' + i); s.classList.add('turn'); bubble(i, 'turn');
    await wait(T.L === LP_HD.VAN ? 650 : 1000); ring(i, 0); s.classList.remove('turn'); if (G.quit) return { type: 'fold' };
    let a;
    if (st && st.who === 'bot') { a = { type: st.type }; if (st.to) a.to = st.to; T.step++; }
    else a = { type: v && v.canCheck ? 'check' : 'call' }; // lệch kịch bản (ví dụ bạn tố khác ý): đối thủ theo hoặc xem cho êm
    return a;
  }
  async function tutEnd() {
    const T = G.tut, H = G.T.hand, me = H.p[HERO], net = (H.result.won[HERO] || 0) - me.total, box = $('handEnd');
    $('tutBox').hidden = true; if (T.L === LP_HD.VAN) return vanXong(net, box);
    const da = daHoc(); da[T.L.id] = 1; LP.ls.set('lpHoc', JSON.stringify(da)); if (G.hoc.so() >= 4) LP.ls.set(TUT_KEY, '1'); const sau = G.hoc.so() < LP_HD.LESSONS.length ? (T.idx + 1 < LP_HD.LESSONS.length && !da[LP_HD.LESSONS[T.idx + 1].id] ? T.idx + 1 : LP_HD.ke(da, '')) : -1, last = sau < 0;
    box.className = net > 0 ? 'win' : 'fold';
    box.innerHTML = `<div class="heI"><div class="heT">XONG BÀI ${T.idx + 1}/8</div><div class="heS">${esc(T.L.take)}</div><div class="heP">${net > 0 ? 'Bạn thắng +' + fmt(net) : net < 0 ? 'Bạn bỏ bài −' + fmt(-net) : 'Hòa'} · chip tập</div></div><div class="heN"><button type="button" class="heGo">${last ? 'HOÀN THÀNH ✓' : 'BÀI TIẾP ›'}</button></div>`;
    box.hidden = false; void box.offsetWidth; box.classList.add('on'); S(net > 0 ? 'win' : 'tap');
    await new Promise(res => { const iv = setInterval(() => { if (G.quit || !G.tut) { clearInterval(iv); res(); } }, 200); box.querySelector('.heGo').onclick = () => { clearInterval(iv); res(); }; });
    box.classList.remove('on'); box.hidden = true; if (G.quit || !G.tut) return;
    if (!last) return startTut(sau);
    S('levelup'); LP.toast('Bạn đã học xong cả 8 bài!', 3600); G.hocTuLuat = false; toLobby();
  }
  // hết ván đầu: một nút vàng vào thẳng bàn thật, đang đà thắng thì chơi tiếp luôn
  async function vanXong(net, box) {
    LP.ls.set(TUT_KEY, '2'); const P = MD.CASH[0], v = Math.min(P.buyMax, W.chips), vao = v >= P.buyMin;
    box.className = 'win'; box.innerHTML = `<div class="heI"><div class="heT" data-noi18n>+${tien(net)}</div><div class="heS">Cù lũ</div></div><div class="heN"><button type="button" class="heGo vang">${vao ? 'VÀO BÀN' : 'Về sảnh'}</button>${vao ? '<button type="button" class="heVe">Về sảnh</button>' : ''}</div>`;
    box.hidden = false; void box.offsetWidth; box.classList.add('on');
    const di = await new Promise(res => { const iv = setInterval(() => { if (G.quit || !G.tut) { clearInterval(iv); res(0); } }, 200), xong = k => () => { S('tap'); clearInterval(iv); res(k); }; box.querySelector('.heGo').onclick = xong(vao ? 1 : 2); if (vao) box.querySelector('.heVe').onclick = xong(2); });
    box.classList.remove('on'); box.hidden = true; if (!di) return; toLobby(); if (di === 1) startSession('cash', P, v);
  }
  G.startTut = startTut;
  G.thoatHoc = () => { const lui = G.hocTuLuat; G.hocTuLuat = false; toLobby(); if (lui) G.moHoc(); return true; };      // Back lúc đang học: về Luật chơi nếu mở từ đó
  // A5: thẻ kết ván ở vùng ngón cái: thắng/thua bao nhiêu, bằng tay gì, pot, lỗi lớn nhất (nếu có dùng AI Tool). Chạm VÁN TIẾP hoặc tự qua sau vài giây.
  // dòng "điểm Rank vừa được/mất" ở thẻ kết ván và cuối giải
  const rankLine = () => { const g = G.rankGain; return g == null ? '' : `<span class="heR" aria-label="Điểm rank">${G.rank.huy(heroRk(), 'nho')}<b${g < 0 ? ' class="tru"' : ''} data-noi18n>${(g < 0 ? '−' : '+') + Math.abs(g).toLocaleString()}</b></span>`; };
  // khoe bài: hai lá của mình lật một vòng rồi sáng lại
  function latKhoe() {
    const cs = document.querySelectorAll(`#cards .card[data-seat="${HERO}"]`), h = holePos(HERO); LP.buzz([14, 50, 24]);
    cs.forEach((c, k) => setTimeout(() => { c.classList.remove('boBai', 'latK'); void c.offsetWidth; c.classList.add('latK'); S('flip', { vang: .15 }); }, k * 110));
    setTimeout(() => { FX.ring(h[0] + 2, h[1] + 4, { r: 120, w: 5 }); FX.lap(h[0] + 2, h[1] + 2, 48, 48, 7); LP.tram(.3); }, 420);
  }
  async function handResult() {
    const H = G.T && G.T.hand, me = H && H.p && H.p[HERO], box = $('handEnd');
    if (!me || !H.result || !box) return;
    const won = H.result.won[HERO] || 0, net = won - me.total;
    const sd = !!H.result.showdown; let kind, title, sub = '';
    if (net > 0) { kind = 'win'; title = '+' + tien(net); } else if (net === 0 && !me.folded) { kind = 'draw'; title = '±0'; } else { kind = me.folded ? 'fold' : 'lose'; title = '−' + tien(-net); }
    const mine = !me.folded && H.board.length >= 3 ? K.best5(H.hole[HERO].concat(H.board)).name : '';
    if (net > 0) sub = sd && mine ? mine : 'Mọi người bỏ bài';
    else if (me.folded) sub = '';
    else if (sd) {
      let best = -1, who = -1; Object.keys(H.hole).forEach(i => { if (H.p[i] && !H.p[i].folded) { const sc = K.evaluate(H.hole[i].concat(H.board)); if (sc > best) { best = sc; who = +i; } } });
      sub = who >= 0 && who !== HERO && G.T.seats[who] ? (mine ? mine + ' thua ' : 'Thua ') + K.describe(best) + ' của ' + G.T.seats[who].name : mine;
    }
    const online = G.mode === 'online', r = me.folded ? null : G.lastReview, sai = !!(r && r.worst && r.worst.level === 'sai'), ms = me.folded ? 1800 : 3800 * (G.nhanh ? .65 : 1);   // bỏ bài: chỉ đủ lâu để kịp KHOE BÀI
    // lật bài khoe: khi bài mình chưa hiện cho cả bàn (thắng không ai theo, đã bỏ, đã úp)
    const canShow = !G.tut && !G.spectate && H.hole[HERO] && !(H.shown && H.shown[HERO]) && !((sd && !me.folded && !(H.mucked && H.mucked[HERO])) || (H.revealed && !me.folded)) && (net > 0 || me.folded || (H.mucked && H.mucked[HERO]));
    const conLa = !online && !G.tut && !sd && H.deck && H.board.length < 5;   // ván hết sớm: cho xem lá chưa ra
    if (me.folded && !canShow && !conLa) return;
    const hl = !online && G.mode === 'cash' && !G.tut ? rankLine() : '';
    box.className = kind;
    box.innerHTML = (me.folded ? '' : `<div class="heI heGo"><div class="heT" data-noi18n>${title}</div>${sub ? `<div class="heS">${esc(sub)}</div>` : ''}${hl || r ? `<div class="heP">${hl}${r ? `<button type="button" class="heAI${sai ? ' sai' : ''}" aria-label="AI chấm, xem lại ván"><i>AI</i><b data-noi18n>${'★'.repeat(r.stars)}<em>${'★'.repeat(3 - r.stars)}</em></b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5 15.5 12 9 18.5"/></svg></button>` : ''}</div>` : ''}<s style="animation-duration:${ms}ms"></s></div>`)
      + `<div class="heN">${canShow ? '<button type="button" class="heShow" aria-label="Lật bài khoe cả bàn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>KHOE BÀI</button>' : ''}${conLa ? '<button type="button" class="heLa">LÁ TIẾP THEO</button>' : ''}</div>`;
    box.hidden = false; void box.offsetWidth; box.classList.add('on'); const no = G.T.handNo, t0 = Date.now();
    await new Promise(res => {
      let done = false, con = ms, moc = Date.now(); const fin = () => { if (done) return; done = true; clearInterval(iv); res(); };
      const iv = setInterval(() => {
        const nay = Date.now(); if (!$('coachP').classList.contains('on')) con -= nay - moc; moc = nay;   // đang mở bảng AI chấm thì chờ
        if (G.quit || con <= 0 || !G.T || G.T.handNo !== no || box.hidden) fin();
      }, 100);
      const go = box.querySelector('.heGo'); if (go) go.onclick = () => { S('tap'); box.classList.remove('on'); setTimeout(fin, Math.max(0, 1200 - (Date.now() - t0))); };
      const ai = box.querySelector('.heAI'); if (ai) ai.onclick = e => { e.stopPropagation(); S('tap'); if (G.openCoach) G.openCoach('rev'); };
      const sb = box.querySelector('.heShow');
      if (sb) sb.onclick = () => {
        latKhoe(); sb.disabled = true; sb.classList.add('done');
        if (online) { if (G.onlineShow) G.onlineShow(); }
        else if (TB.show(G.T, HERO)) heroShowed(H);
        FX.stamp('ĐÃ KHOE BÀI', 225, fy(520), '#ffe9a3');
      };
      const lb = box.querySelector('.heLa');
      if (lb) lb.onclick = async () => {   // đúng những lá sẽ ra: đốt một lá rồi chia, như core/table.js
        lb.disabled = true; lb.classList.add('done'); con = Math.max(con, 2600); const d = H.deck.slice(), bd = H.board.slice(); hidePossible();
        while (bd.length < 5) { d.pop(); const n = bd.length ? 1 : 3; for (let k = 0; k < n; k++) bd.push(d.pop()); }
        for (let k = H.board.length; k < 5; k++) { if (done) return; const c = makeCard(bd[k], 'board chua'); c.dataset.b = k; place(c, boardX(k), BOARD_Y); $('cards').appendChild(c); void c.offsetWidth; c.classList.add('up'); S('flip'); await FX.wait(200); }
      };
    });
    box.classList.remove('on'); box.hidden = true;
  }
  async function loop() {
    // T0: bàn của vòng này. Rời bàn rồi vào bàn khác ngay thì vòng cũ phải dừng, không đánh lẫn vào bàn mới
    const T0 = G.T, het = () => G.quit || G.T !== T0; G.busy = true;
    while (!het()) {
      if (!(await ready(T0)) || het()) break;
      if (G.mode === 'sng') {
        const L = MD.level(G.sng.hands);
        if (L.idx !== G.sng.lvl) { G.sng.lvl = L.idx; G.T.sb = L.sb; G.T.bb = L.bb; G.T.ante = L.ante; S('levelup'); FX.stamp('BLIND ' + fmt(L.sb) + '/' + fmt(L.bb), 225, 330, '#fff'); LP.toast('Blind tăng: ' + fmt(L.sb) + '/' + fmt(L.bb) + (L.ante ? ' · ante ' + L.ante : '')); await wait(900); }
      }
      await playHand(); if (het()) break;
      if (G.goOnline) continue; // ready() chuyển bàn lên máy chủ
      await handResult(); if (het()) break;
      if (G.mode === 'cash') {
        LP.ls.set('lpSeat', JSON.stringify({ chips: G.T.seats[HERO].stack }));
        // bot được mời ra thì rời; bot hết chip rời bàn, bot mới ngồi vào
        for (let i = 1; i < G.size; i++) if (G.T.seats[i] && G.T.seats[i].leaving) byeBot(i);
        // người thật: hết giờ thì đứng dậy, thắng đậm có khi "ăn rồi chạy", hết chip thì mua lại hoặc đi (core/nguoi.js)
        for (let i = 1; i < G.size; i++) {
          const x = G.T.seats[i], q = G.people[i]; if (!x || !q || x.out) continue;
          if (!q.ng) { if (x.stack <= 0) byeBot(i); continue; }
          const busted = x.stack <= 0, lv = NG.leave(q.ng, { min: (Date.now() - q.sat) / 60e3, netBB: (x.stack - q.st0) / G.T.bb, busted });
          if (busted && !lv) { const b = Math.round(40 + Math.random() * 110) * G.T.bb; x.stack = b; q.st0 += b; botSay(i, 'rebuy', 400); continue; }
          if (!lv) continue;
          x.out = true; const said = lv.say && botSay(i, lv.say);   // ngồi ngoài ngay, nói xong mới đi
          setTimeout(() => { if (G.people[i] === q && G.T && !G.quit) byeBot(i); }, said ? 4500 : 600 + Math.random() * 1500);
        }
        // ghế trống: thỉnh thoảng có người tự vào (bàn vắng thì hay có người vào hơn)
        { const nb = G.T.seats.filter((x, j) => x && j !== HERO && !x.out).length, empty = [];
          for (let j = 1; j < G.size; j++) if (!G.T.seats[j] && !inviting[j]) empty.push(j);
          if (empty.length && Math.random() < (nb <= 1 ? .35 : nb < 5 ? .08 : .02)) {
            const j = empty[Math.floor(Math.random() * empty.length)], T0 = G.T;
            setTimeout(() => { if (G.T === T0 && !G.quit && !G.T.seats[j] && !inviting[j]) sitBot(j, newBot(j), Math.round(40 + Math.random() * 110) * G.T.bb); }, 2000 + Math.random() * 9000);
          } }
        const me = G.T.seats[HERO];
        if (G.tipQ && me.stack > 0) { const t = Math.min(me.stack, G.tipQ); me.stack -= t; G.tipQ = 0; saveW(); }
        if (me.stack <= 0 && G.auto && G.auto.rebuy && W.chips >= G.room.buyMin) { const b = Math.min(W.chips, G.buy); ECO.spendChips(W, b); me.stack = b; muaThem(b); saveW(); S('coin'); LP.toast('Tự động mua thêm ' + fmt(b) + ' chip'); }
        else if (me.stack > 0 && G.auto && G.auto.top && me.stack < G.buy && W.chips > 0) { const b = Math.min(W.chips, G.buy - me.stack); ECO.spendChips(W, b); me.stack += b; muaThem(b); saveW(); }
        LP.ls.set('lpSeat', JSON.stringify({ chips: me.stack }));
        paintAll();
        if (me.stack <= 0) { await bustCash(); if (het()) break; }
      } else {
        G.sng.hands++;
        const tableAlive = G.T.seats.filter(s => s && s.stack > 0).length;
        if (G.sng.greed) {
          // các bàn khác đánh song song, chip của họ có thật (core/hu.js; cân bằng tools/mo-phong-hu.js). Hết chip cùng ván thì mình đứng trên những người đó
          const f = G.sng.hu, truoc = G.sng.alive;
          if (G.T.seats[HERO].stack <= 0) { G.sng.alive = tableAlive + f.kho.length; updateInfo(); await endSng(G.sng.alive + 1); break; }
          HU.van(f, G.T.bb);
          // bàn mình vơi thì dồn người từ bàn khác sang; còn 9 người thì về hết một bàn
          let them = HU.them(f, tableAlive);
          if (them > 0) {
            for (let i = 1; i < G.size && them > 0; i++) {
              if (!G.T.seats[i] || G.T.seats[i].stack <= 0) {
                if (G.people[i]) NAMES_USED.delete(G.people[i].persona);
                const b = newBot(i), st = HU.lay(f); them--;
                G.people[i] = b; G.T.seats[i] = { id: b.uid, name: b.name, stack: st, bot: true, out: false };
                G.minds = G.minds || {}; G.minds[i] = triNho();
                if (G.disp) { G.disp.stack[i] = st; G.disp.bet[i] = 0; }
              }
            }
          }
          G.sng.alive = G.T.seats.filter(s => s && s.stack > 0).length + f.kho.length;
          paintAll(); updateInfo();
          if (G.sng.alive <= 1) { await endSng(1); break; }
          await mocGiai(truoc, G.sng.alive); if (het()) break;
        } else {
          if (G.T.seats[HERO].stack <= 0) { await endSng(tableAlive + 1); break; }
          if (tableAlive === 1) { await endSng(1); break; }
        }
      }
    }
    if (G.T === T0) G.busy = false;
  }
  // các mốc của giải đông người: sắp có thưởng, đã có thưởng, bàn chung kết. Mỗi mốc báo một lần
  async function mocGiai(truoc, nay) {
    const s = G.sng, dau = (k, dk) => dk && !s.moc[k] && (s.moc[k] = 1);
    if (dau('co', nay <= s.top)) { s.moc.gan = 1; S('win'); LP.buzz('mid'); FX.stamp('CÓ THƯỞNG!', 225, fy(330), '#ffd977'); LP.toast('Ít nhất ' + fmt(s.prizes[nay - 1]) + ' chip'); await wait(1300); }
    else if (nay < truoc && dau('gan', nay - s.top <= Math.max(1, Math.round(s.top / 3)))) { S('levelup'); LP.buzz('light'); FX.stamp('CÒN ' + (nay - s.top) + ' NGƯỜI NỮA', 225, fy(330), '#fff'); LP.toast('Còn ' + (nay - s.top) + ' người nữa là có thưởng'); await wait(1300); }
    if (dau('ck', nay <= G.size)) { S('levelup'); LP.buzz('mid'); FX.stamp('BÀN CHUNG KẾT', 225, fy(330), '#ffd977'); await wait(1300); }
  }
  function panel(html) { const p = document.createElement('div'); p.className = 'panel'; p.innerHTML = html; $('stage').appendChild(p); return p; }
  function bustCash() {
    return new Promise(res => {
      S('lose'); const r = G.room, can = W.chips >= r.buyMin, mua = Math.min(W.chips, G.buy || r.buyMax, r.buyMax) >= r.buyMin ? Math.min(W.chips, G.buy || r.buyMax, r.buyMax) : r.buyMin;
      const vua = MD.CASH.filter(x => x.bb < r.bb && W.chips >= x.buyMin).pop();   // phòng thấp hơn còn vào được
      const p = panel(`<h2>Hết chip trên bàn</h2><p>Ví còn <b>${fmt(W.chips)}</b> chip</p>
        <div class="btns">${can ? `<button class="gold" id="pRebuy">Mua lại ${fmt(mua)}</button>` : ''}${vua ? `<button id="pXuong"${can ? '' : ' class="gold"'}>Xuống ${vua.name}</button>` : ''}<button id="pLeave"${can || vua ? '' : ' class="gold"'}>Về sảnh</button></div>`); p.classList.add('doc');
      p.querySelector('#pLeave').onclick = () => { p.remove(); leave(); res(); };
      if (vua) p.querySelector('#pXuong').onclick = () => { p.remove(); G.imPhien = true; leave(); G.imPhien = false; res(); startSession('cash', vua, Math.min(W.chips, vua.buyMax)); };
      if (can) p.querySelector('#pRebuy').onclick = () => { if (ECO.spendChips(W, mua)) return; saveW(); G.T.seats[HERO].stack = mua; muaThem(mua); LP.ls.set('lpSeat', JSON.stringify({ chips: mua })); paintAll(); S('coin'); p.remove(); res(); };
    });
  }
  G.recordHand = recordHand; G.handResult = handResult;
  const muaThem = b => { if (G.phien) G.phien.mua += b; };
  // điểm Rank của một giải: lãi gấp mấy lần phí (thua hết: −1)
  function noteSng(prize) { G.rank.note({ m: 's', b: G.sng.fee ? prize / G.sng.fee - 1 : 0, c: Math.max(0, (G.sng.greed ? MD.GREED : MD.SNG).findIndex(r => r.id === G.room.id)), n: Math.max(1, G.sng.hands) }); G.rankGain = G.rank.gain; }
  function endSng(place) {
    G.sng.over = true;
    return new Promise(res => {
      const prize = G.sng.prizes[place - 1] || 0, c = { sng: 1 };
      if (prize) { ECO.addChips(W, prize); c.sngTop = 1; } if (place === 1) c.sngWin = 1;
      const PS = (W.prof = W.prof || {}).sng = W.prof.sng || {}, rs = PS[G.room.id] = PS[G.room.id] || { n: 0, top: 0, win: 0 }; rs.n++; if (prize) rs.top++; if (place === 1) rs.win++;
      ECO.record(W, today(), c); saveW(); noteSng(prize);
      if (place === 1) { S('bigwin'); FX.rare('VÔ ĐỊCH!', '+' + fmt(prize) + ' chip'); } else if (prize) S('win'); else S('lose');
      setTimeout(() => {
        if ($('table').hidden) return res();
        const p = panel(`<h2>${place === 1 ? 'Vô địch!' : 'Hạng ' + place + '/' + G.sng.size}</h2>${prize ? G.thuong(prize) : ''}<p>${prize ? '' : 'Chưa vào top nhận thưởng. Thử lại nhé!<br>'}<small>Phí vào ${fmt(G.sng.fee)} · ${G.sng.hands} ván</small></p>${rankLine()}
          <div class="btns"><button id="pHome">Về sảnh</button><button class="gold" id="pAgain">Chơi lại</button></div>`);
        G.demThuong(p, prize); p.querySelector('#pHome').onclick = () => { p.remove(); toLobby(); res(); };
        p.querySelector('#pAgain').onclick = () => { p.remove(); const r = G.room, hu = G.sng.greed; toLobby(); if (hu) muaVe(r); else startSession('sng', r); res(); };
      }, place === 1 ? 2400 : 600);
    });
  }
  function leave() {
    { // rời giữa ván hay giữa giải: rank vẫn trừ phần đã thua
      const h = G.T && G.T.hand, me = h && !h.done && h.p[HERO];
      if (G.mode === 'cash' && me && me.total > 0) G.rank.note({ m: 'h', b: -me.total / G.T.bb, c: Math.max(0, MD.CASH.findIndex(r => r.id === G.room.id)), x: 1 });
      if (G.mode === 'sng' && G.sng.started && !G.sng.over) noteSng(0);
    }
    if (G.mode === 'cash' && G.T) {
      // đang giữa ván: chip đã đặt vào pot coi như mất (như rời bàn thật)
      const st = G.T.seats[HERO].stack; if (G.phien) G.phien.ra = st; G.T.seats[HERO].stack = 0;   // chip đã rời bàn: ví chung (writeSW) và phần đồng bộ máy chủ không được tính lại lần nữa
      ECO.addChips(W, st); W.earnedChips -= st; saveW(); LP.ls.del('lpSeat');
    }
    const f = G.phien; G.phien = null; G.quit = true; if (heroResolve) heroResolve({ type: 'fold' }); toLobby(); if (f && f.ra != null && !G.imPhien && G.tongPhien) G.tongPhien(f);
  }
  // đang có gì để mất ở bàn (kit/confirm.js). done() chạy khi rời hẳn game từ bàn: trả chip về ví như bấm Rời bàn
  LumaConfirm.risk(() => {
    if ($('table').hidden) return null;
    if (G.mode === 'online') return G.onlineRisk ? G.onlineRisk() : null;
    if (!G.T || G.mode === 'tut') return null;
    if (G.mode === 'sng') return G.sng.started && !G.sng.over ? { lines: ['Rời giải bây giờ thì mất phí vào giải, không được hoàn lại.'], done: leave } : null;
    const h = G.T.hand, inHand = h && !h.done && h.p[HERO] && !h.p[HERO].folded;
    return { lines: [`Số chip trên bàn (<b>${fmt(G.T.seats[HERO].stack)}</b>) sẽ trả về ví.`].concat(inHand ? ['Đang giữa ván: chip đã cược vào pot sẽ mất.'] : []), done: leave };
  });
  $('tLeave').onclick = async () => {
    { const h = G.T && G.T.hand, me = h && !h.done && h.p[HERO]; if (G.mode === 'cash' && !(me && !me.folded)) return leave(); }   // không có gì để mất: đi thẳng, bảng Tổng kết phiên báo lãi lỗ
    if (!await LumaConfirm.lose({ kicker: 'RỜI BÀN', title: 'Rời bàn?', okText: 'RỜI BÀN' })) return;
    if (G.mode === 'online') { if (G.onlineLeave) G.onlineLeave(); } else leave();
  };
  $('tSet').onclick = () => LP.openSettings();
  function updateInfo() {
    const T = G.T; if (!T) return;
    $('tInfo').innerHTML = G.mode === 'online' ? (G.onlineInfo ? G.onlineInfo() : '')
      : G.mode === 'sng' && !G.sng.started ? `<span>${G.room.name}</span><span>Chờ bắt đầu · phí <b>${fmt(G.sng.fee)}</b></span>`
      : G.mode === 'sng' && G.sng.greed
      ? `<span>Hũ Tham Lam · ${G.room.name}</span><span>Còn <b>${G.sng.alive}/${G.sng.size}</b> · Top ${G.sng.top} · <i class="chipI"></i><b>${fmt(T.sb)}/${fmt(T.bb)}</b></span>`
      : G.mode === 'sng'
      ? `<span>Sit & Go · mức <b>${G.sng.lvl + 1}</b></span><span><i class="chipI"></i><b>${fmt(T.sb)}/${fmt(T.bb)}</b>${T.ante ? ' · ante ' + T.ante : ''} · còn ${T.seats.filter(s => s && s.stack > 0).length}/${G.sng.size}</span>`
      : `<small>${G.room.name}</small><i class="chipI"></i><b>${fmt(T.sb)}/${fmt(T.bb)}</b> <em>#${T.handNo}</em>`;
  }
  const animateInfo = updateInfo;

  // ---------- màn hình ----------
  // dealer theo hạng phòng: bàn càng cao dealer càng lộng lẫy; ảnh tải khi vào bàn, chưa có thì giữ người đang đứng
  function dealerPhong() {
    const r = G.room || {}, ds = MD.GREED.some(x => x.id === r.id) ? MD.GREED : r.fee ? MD.SNG : MD.CASH, k = r.fee ? 'fee' : 'bb', bac = Math.max(1, ds.filter(x => (r[k] || 0) >= x[k]).length), url = new URL(`img/dealer-c${bac}.webp`, location.href).href, im = new Image();
    $('dealer').dataset.bac = bac; im.onload = () => { if (+$('dealer').dataset.bac === bac) { $('dealer').style.setProperty('--dealer', `url(${url})`); $('dealer').hidden = false; } }; im.src = url;
  }
  function show(name) { if (name === 'table') dealerPhong(); $('lobby').hidden = name !== 'lobby'; $('table').hidden = name !== 'table'; document.body.classList.toggle('atTable', name === 'table'); }
  function toLobby() {
    G.luotSanh = 0; G.vaoSanh = Date.now();   // mỗi lần vào sảnh tối đa một bảng tự bật
    if (G.T && G.mode !== 'online' && G.people) G.people.forEach((q, i) => { if (q && q.ng && i !== HERO) NG.regNote(REGS(), q.ng, Date.now(), q.hh, q.beef, [q.thang || 0, q.thua || 0]); }); saveRegs();
    G.tut = null; if (G.nan) G.nan.xong(); if (G.chi) G.chi.tat(); document.body.classList.remove('tut'); $('tutBox').hidden = true; $('handEnd').hidden = true; G.quit = true; G.tipQ = 0; if (G.closeThrow) G.closeThrow(); if (G.mode === 'online' && G.onlineClose) G.onlineClose(); show('lobby'); document.querySelectorAll('.panel').forEach(p => p.remove()); $('actions').classList.add('off'); closeRaise();
    G.mood = 'menu'; LP.music.set('menu'); paintLobby();
  }

  // ---------- sảnh ----------
  let tab = 'cash';
  async function startGreed(room) {
    G.quit = false; G.mode = 'sng'; G.room = room; G.size = 9; G.pos = SEATS[9]; NAMES_USED.clear(); G.minds = {}; G.people = []; G.sng = { greed: true };
    const people = [], seats = [];
    for (let i = 0; i < 9; i++) {
      if (i === HERO) { people.push({ name: heroName(), art: heroArt(), ci: 0, rk: heroRk() }); seats.push({ id: 'me', name: heroName(), stack: room.stack }); continue; }
      const b = newBot(i); people.push(b); seats.push({ id: b.uid, name: b.name, stack: room.stack, bot: true }); G.minds[i] = triNho();
    }
    const L0 = MD.level(0);
    G.T = TB.create({ seats, sb: L0.sb, bb: L0.bb, ante: L0.ante, button: 0 });
    G.sng = { hands: 0, lvl: 0, size: room.players, alive: room.players, greed: true, top: room.top, fee: room.fee, prizes: MD.greedPrizes(room), started: true, moc: {}, hu: HU.create(room.players, room.stack, 9) };
    G.people = people;
    show('table'); buildTable(); paintAll(); updateInfo(); G.mood = 'table'; LP.music.set('table');
    await wait(400);
    loop();
  }

  function paintLobby() {
    if (G.veVi) G.veVi(W.chips); else $('lChips').textContent = fmt(W.chips); 
    const tile = (tab, list) => list.map((r, k) => {
      const need = tab === 'cash' ? r.buyMin : r.fee, lock = W.chips < need;
      if (tab === 'greed') {
        const pz = MD.greedPrizes(r), pool = r.players * r.fee;
        return `<button class="room sng greed t${k}${lock ? ' lock' : ''}" data-t="greed" data-k="${k}"><span class="tart"></span><span class="rn"><b>${r.name}</b><small>${r.players} người · vé ${fmt(r.fee)} · Top ${r.top}</small></span><span class="prz"><small>Tổng hũ ${fmt(pool)}</small><em>Nhất ${fmt(pz[0])}</em></span><span class="go">${lock ? '🔒 ' + fmt(need) : 'CHƠI ›'}</span></button>`;
      }
      if (tab === 'sng') return `<button class="room sng t${k}${lock ? ' lock' : ''}" data-t="sng" data-k="${k}"><span class="tart"></span><span class="rn"><b>${r.name.replace('Sit & Go ', '')}</b><small>2–9 người · phí ${fmt(r.fee)}</small></span><span class="prz"><small>Giải nhất tới</small><em>${fmt(MD.prizes(9, r.fee)[0])}</em></span><span class="go">${lock ? '🔒 ' + fmt(need) : 'CHƠI ›'}</span></button>`;
      return `<button class="room tile t${k}${lock ? ' lock' : ''}" data-t="cash" data-k="${k}" style="--art:url(${new URL(`img/room-${r.id}.webp`, location.href).href})"><span class="tart"></span><span class="rn"><b>${r.name}</b><small class="lb">Mức cược</small><em>${fmt(r.sb)}/${fmt(r.bb)}</em><small>Mua vào ${fmt(r.buyMin)}–${fmt(r.buyMax)}</small></span><span class="go">${lock ? '🔒 ' + fmt(need) : 'CHƠI ›'}</span></button>`;
    }).join('');
    $('rooms').innerHTML = tile('cash', MD.CASH); $('roomsS').innerHTML = tile('sng', MD.SNG);
    if ($('roomsG') && MD.GREED) $('roomsG').innerHTML = tile('greed', MD.GREED);
    document.querySelectorAll('#rooms .room,#roomsS .room').forEach(b => b.onclick = () => { LP.ac(); const t = b.dataset.t, r = (t === 'cash' ? MD.CASH : MD.SNG)[+b.dataset.k]; if (t === 'cash' && G.buyIn) G.buyIn(r); else startSession(t, r); });
    document.querySelectorAll('#roomsG .room').forEach(b => b.onclick = () => muaVe(MD.GREED[+b.dataset.k]));
    $('bailB').hidden = W.chips >= ECO.BAIL.below;
    if (G.onLobby) G.onLobby();
  }
  async function muaVe(r) {
      LP.ac();
      if (W.chips < r.fee) { LP.toast('Cần ' + fmt(r.fee) + ' chip để mua vé ' + r.name + '.'); return; }
      const pz = MD.greedPrizes(r), pool = r.players * r.fee;
      if (!await LumaConfirm.ask({ currency: 'chip', kicker: 'HŨ THAM LAM', title: r.name + ' · ' + r.players + ' người', lines: ['Tổng hũ: ' + fmt(pool) + ' chip · Top ' + r.top + ' chia thưởng', 'Giải nhất: ' + fmt(pz[0]) + ' chip · Top ' + r.top + ': ' + fmt(pz[pz.length - 1]) + ' chip'], cost: r.fee, gold: W.chips, okText: 'MUA VÉ & CHƠI' })) return;
      if (ECO.spendChips(W, r.fee)) { LP.toast('Cần ' + fmt(r.fee) + ' chip để mua vé.'); return; }
      saveW(); S('coin'); startGreed(r);
  }
  $('bailB').onclick = () => { const e = ECO.bailout(W, today(), Date.now()); if (e) LP.toast(e); else { saveW(); S('coin'); } paintLobby(); };
  $('lFb').onclick = () => LP.openFeedback(); $('setFb').onclick = () => LP.openFeedback();

  // ---------- khởi động ----------
  function fit() { const bh = window.PWA ? PWA.barH() : 0; document.documentElement.style.setProperty('--barH', bh + 'px'); const w = innerWidth, h = (window.LumaCao ? LumaCao() : innerHeight) - bh; let k = w / 450, H = h / k; if (H < 800) { k = h / 800; H = 800; } if (H > 1060) H = 1060;   // khung điện thoại dọc: rộng 450, cao 800–1060 theo màn; dưới 900 thì bàn dồn các hàng ghế (fy)
    const st = $('stage').style; st.setProperty('--k', k); st.setProperty('--sh', H.toFixed(1) + 'px'); thap = Math.max(0, 900 - Math.floor(H)); xepLai(); }
  addEventListener('resize', fit);
  addEventListener('storage', e => { if (e.key === K_SW && pullSW() && !$('lobby').hidden) paintLobby(); });
  addEventListener('pageshow', () => { if (pullSW() && !$('lobby').hidden) paintLobby(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && pullSW() && !$('lobby').hidden) paintLobby(); });
  G.init = async function () {
    fit(); FX.init($('stage'));
    G.size = 9; G.level = 'normal'; // Sếp chốt 21/12: bot một mức cố định, không cho đổi
    G.squeezeOn = true;
    if ($('oMuck')) { const m = $('oMuck'); m.checked = heroMuck(); m.onchange = () => LP.ls.set('lpMuck', m.checked ? '1' : '0'); }
    G.nhanh = LP.ls.get('lpNhip') === '1';
    if ($('oNhip')) { const m = $('oNhip'); m.checked = G.nhanh; m.onchange = () => { G.nhanh = m.checked; LP.ls.set('lpNhip', m.checked ? '1' : '0'); }; }
    // tùy chọn bàn
    const congTac = (id, khoa, lam, bat) => { const m = $(id), v = bat ? LP.ls.get(khoa) !== '0' : LP.ls.get(khoa) === '1'; lam(v); if (m) { m.checked = v; m.onchange = () => { LP.ls.set(khoa, m.checked ? '1' : '0'); lam(m.checked); }; } };
    congTac('oNan', 'lpNan', () => {}, true);
    congTac('oMau4', 'lpMau4', v => document.body.classList.toggle('mau4', v), true);      // Sếp chốt 24/12: bài bốn màu bật sẵn
    congTac('oTrai', 'lpTrai', v => document.body.classList.toggle('trai', v));
    congTac('oNem', 'lpAnNem', v => { G.anNem = v; });
    congTac('oBB', 'lpTheoBB', v => { G.theoBB = v; if (G.T && G.disp && !$('table').hidden) { G.disp.stack.forEach((_, i) => { if (G.T.seats[i]) setStack(i); if (G.disp.bet[i]) setBet(i); }); setPot(); if (G.L && heroResolve) paintQuick(G.L); } });
    const files = {}; SFX_NAMES.forEach(n => { files[n] = [0, 1].map(k => `audio/sfx-${n}-${k}.mp3`); });
    LP.cfg.synth = SYN;
    paintLobby(); show('lobby');
    // ảnh: có thì dùng
    const bg = await probe('bg', 'img/bg-casino.webp') || await probe('bg', 'img/bg-casino.png');
    if (bg) document.documentElement.style.setProperty('--bgimg', `url(${ART.bg})`);
    DEPTH.init();
    if (await probe('dealer', 'img/dealer.webp') || await probe('dealer', 'img/dealer.png')) $('dealer').style.setProperty('--dealer', `url(${ART.dealer})`);
    else $('dealer').hidden = true;
    if (await probe('logo', 'img/logo.webp')) { const h = document.querySelector('.brand h1'); if (h) h.outerHTML = `<img class="logo" src="${ART.logo}" alt="LUMA CARD">`; }
    if (await probe('chip', 'img/chip.webp')) document.documentElement.style.setProperty('--chipimg', `url(${ART.chip})`);
    if (await probe('gem', 'img/gem.webp')) document.documentElement.style.setProperty('--gemimg', `url(${ART.gem})`);
    const deo = Object.values(W.eq || {}), DO = ECO.COSMETIC.filter(c => ['felt', 'back', 'frame', 'chip'].includes(c.slot) && !['felt-stone', 'frame-none', 'frame-rank', 'chip-classic'].includes(c.id));
    await Promise.all(DO.filter(c => deo.includes(c.id)).map(c => probe(c.id, `img/${c.id}.webp`))); reskin();      // đồ mình đang đeo trước, phần còn lại sau khi sảnh hiện
    await Promise.all(BOT.PERSONAS.map(p => probe('av-' + p.id, `img/av-${p.id}.webp`)).concat(['p1', 'p2', 'p3', 'p4'].map(p => probe('av-' + p, `img/av-${p}.webp`))));
    if (!$('lobby').hidden) paintLobby();
    await LP.ranh;
    await Promise.all(DO.filter(c => !ART[c.id]).map(c => probe(c.id, `img/${c.id}.webp`))
      .concat(ECO.COSMETIC.filter(c => c.slot === 'avatar' && !c.cho).map(c => probe(c.id, `../img/${c.id}.webp`))));        // ảnh đại diện của Shop Plaza nằm ở gốc Plaza
    reskin(); if (G.T) { drawTable(); buildTableBacks(); paintAll(); }        // vào bàn trước khi hình tải xong: chỉ vẽ lại lớp trang trí, KHÔNG buildTable() vì sẽ xóa lá bài và chip của ván đang chơi
  };
  G.files = () => { const f = {}; SFX_NAMES.concat(NEM_SFX).forEach(n => f[n] = [0, 1, 2].map(k => `audio/sfx-${n}-${k}.mp3`)); return f; };
  // tiếng ném đồ (Stable Audio 3, tools/am-thanh/dot-nem.json); thiếu tệp thì nem.js dùng âm tổng hợp
  const NEM_SFX = ['bay', 'rose', 'kiss', 'tomato', 'egg', 'beer', 'champagne', 'bomb', 'cake'].map(n => 'nem-' + n);
  G.api = { heroName, tenGui, heroArt, esc, K, ECO, EQ, MD, makeCard, setFace, W: () => W, saveW, fmt, tien, fy, S, today, panel, paintLobby, startSession, ART, avatarStyle, HERO, wait: FX.wait };
  // cho bàn online (game/online.js): dùng lại bàn này, chỉ thay nguồn sự kiện
  G.int = { loop, addBot, removeBot, seatedN, paintSeat, buildTable, paintAll, animate, heroTurn, cancelHero: () => { if (heroResolve) heroResolve(null); }, show, toLobby, makeCard, setFace, place, holePos, boardX, get BOARD_Y() { return BOARD_Y; }, betPos, setBet, setPot, setStack, ring, clearBubbles, updateMeter, updatePossible, hidePossible, updateInfo, revealAll, syncPre, paintPre, SEATS, CENTER, lerp, TURN_MS };
  window.__lp = { G, TB, W: () => W, startSession, toLobby, MD };
})();
