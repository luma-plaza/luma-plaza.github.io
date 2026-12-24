/* LUMA POKER — chơi với bạn (online M4 bước 2). Không có chế độ online riêng (Sếp 21/12 chiều):
 * ở bàn thường / Sit & Go, chạm ghế trống › Mời bạn thì bàn đang chơi chuyển lên máy chủ (bot đang ngồi đi theo), hiện mã 6 chữ để gửi bạn.
 * Bạn vào bằng "Nhập mã mời" ở sảnh. Chạm ghế trống › Mời người chơi để thêm bot.
 * Bàn online dùng lại bàn của app.js (G.int), nhưng không chạy core/table.js trên máy:
 * máy chủ (server/src/room.js trong Durable Object) giữ bộ bài, gửi về view ghế mình + sự kiện công khai.
 * Ghế mình luôn vẽ ở vị trí 0 (dưới cùng): xoay số ghế máy chủ quanh ghế mình.
 * Chip: bàn thường mua vào từ ví (lpOnSeat giữ số chip đang ở bàn, rời bàn trả về ví); Sit & Go trừ phí khi giải bắt đầu, thưởng theo hạng vào ví (lpOnSng).
 * Hết ván: ghi lịch sử, thống kê, nhiệm vụ và hiện thẻ kết ván như bàn offline (ketOnline). Điểm rank do máy chủ ghi.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = G.api, I = G.int, fmt = A.fmt, S = (n, o) => A.S(n, o), esc = A.esc, HERO = A.HERO;

  // ---------- địa chỉ máy chủ: đổi ở đây ----------
  // dev: trang chạy ở localhost có cổng (python -m http.server 8741) → wrangler dev ở 8787. Thêm ?srv=live để thử máy chủ thật từ máy dev.
  const SERVER = { dev: 'http://127.0.0.1:8787', live: LumaMay.that };
  function base() {
    const q = new URLSearchParams(location.search).get('srv');
    if (q === 'live') return SERVER.live; if (q === 'dev') return SERVER.dev; if (q && /^https?:\/\//.test(q)) return q.replace(/\/$/, '');
    return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.port ? SERVER.dev : SERVER.live; // app Capacitor (https://localhost, không cổng) dùng máy chủ thật
  }
  const STREET = ['preflop', 'flop', 'turn', 'river', 'showdown'];

  // khóa bí mật của máy này cho từng phòng (rớt mạng / tắt app vào lại đúng ghế). Không gửi cho ai ngoài máy chủ.
  function keyFor(code) {
    let k = LP.ls.get('lpOnKey_' + code);
    if (!k || k.length < 16) { const b = new Uint8Array(18); crypto.getRandomValues(b); k = Array.from(b, x => x.toString(36).padStart(2, '0')).join('').slice(0, 32); LP.ls.set('lpOnKey_' + code, k); }
    return k;
  }

  // ---------- trạng thái ----------
  let ws = null, code = '', want = false, tries = 0, retryT = 0, pingT = 0, tickT = 0, lastMsg = 0, skew = 0;
  let me = -1, n = 6, R = 0, V = null, S0 = null, Q = [], running = false, needSnap = true, lastQ = 0, handEv = [];
  let turnOpen = false, acted = null, turnSeen = { seat: -1, at: 0 };

  // ---------- xoay ghế ----------
  const rot = i => (i == null || i < 0) ? i : (i - R + n) % n, unrot = d => (d + R) % n;
  function rotObj(o) { if (!o) return o; const r = {}; Object.keys(o).forEach(k => { r[rot(+k)] = o[k]; }); return r; }
  function rotEv(e) {
    const c = Object.assign({}, e);
    if (c.seat != null) c.seat = rot(c.seat); if (c.to != null && c.t !== 'act') c.to = rot(c.to); if (c.seats) c.seats = c.seats.map(rot); if (c.mucked) c.mucked = c.mucked.map(rot); if (c.button != null) c.button = rot(c.button);
    if (c.hands) c.hands = rotObj(c.hands); if (c.reveal) c.reveal = rotObj(c.reveal); if (c.won) c.won = rotObj(c.won);
    return c;
  }
  function rotView(v) {
    const P = new Array(n).fill(null); v.players.forEach((p, i) => { P[rot(i)] = p; });
    return Object.assign({}, v, { seat: me >= 0 ? HERO : -1, button: rot(v.button), toAct: rot(v.toAct), players: P,
      legal: v.legal ? Object.assign({}, v.legal, { seat: rot(v.legal.seat) }) : null });
  }
  // bàn "bóng" cho app.js vẽ: chỉ có những gì view cho thấy (bài úp người khác không có ở đây)
  function shadow(v) {
    const T = { seats: v.players.map(p => p ? { id: p.id, name: p.name, stack: p.stack, out: p.out } : null),
      sb: v.sb, bb: v.bb, ante: v.ante, button: v.button, handNo: v.handNo, hand: null };
    if (v.handNo > 0 && v.street) {
      const hole = {}, won = {}, mucked = {}, shown = {}; let sd = false;
      v.players.forEach((p, i) => { if (p && p.cards) hole[i] = p.cards.slice(); });
      handEv.forEach(e => { if (e.t === 'end') Object.assign(won, e.won); if (e.t === 'showdown') { sd = true; (e.mucked || []).forEach(i => { mucked[i] = true; }); } if (e.t === 'show') shown[e.seat] = true; });
      T.hand = { n: v.handNo, p: v.players.map(p => p && p.inHand ? { in: true, folded: p.folded, allin: p.allin, bet: p.bet, total: p.total } : null),
        hole, board: v.board.slice(), street: STREET.indexOf(v.street), highBet: v.highBet, toAct: v.toAct, done: v.done,
        result: v.done ? { won, showdown: sd, board: v.board.slice() } : null, events: handEv, mucked, shown,
        revealed: !v.done && v.players.some((p, i) => p && i !== HERO && p.cards && !p.folded) };
    }
    return T;
  }
  const hash = t => { let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  function people(v) {
    return v.players.map((p, i) => {
      if (!p) return null;
      const mine = i === HERO && me >= 0;
      return { name: p.name, art: mine ? A.heroArt() : p.art || 'p' + (1 + hash(p.name) % 4), ci: i, rk: mine ? G.rank.r() : p.rk || 0, on: p.on, deo: mine ? null : { fr: p.fr, cd: p.cd, tt: p.tt } }; // không có cờ bot: ai cũng như người
    });
  }

  // ---------- nhận tin ----------
  const srvW = () => !!(G.srvWallet && G.srvWallet.on());
  function onMsg(m) {
    lastMsg = Date.now();
    if (m.t === 'pong') return;
    if (m.t === 'chatlog') { if (G.onChatLog) G.onChatLog(m.msgs || []); return; }
    if (m.t === 'who' || m.t === 'fr') { if (G.onWho && V) G.onWho(Object.assign({}, m, { seat: rot(m.seat) })); return; }
    if (m.t === 'bao') { if (G.onBao) G.onBao(); return; }
    if (m.t === 'err') { LP.toast(m.msg); if (G.whoErr) G.whoErr(); if (acted) { acted = null; afterState(); } return; }
    if (m.t !== 'state' || !m.s) return;
    if (m.w && srvW()) G.srvWallet.apply(m.w);
    if (m.now) skew = m.now - Date.now();
    Q.push(m); if (!running) pump();
  }
  async function pump() {
    running = true;
    try {
      while (Q.length && want) {
        // tụt lại xa (tab bị ẩn lâu): bỏ hoạt ảnh, vẽ thẳng trạng thái mới nhất
        if (Q.length > 4) { const last = Q[Q.length - 1]; Q.length = 0; needSnap = true; await absorb(last); continue; }
        await absorb(Q.shift());
      }
    } catch (e) { console.error(e); needSnap = true; }
    running = false; afterState();
  }
  const sauDien = [];   // bảng hết chip, bảng hạng giải: chờ lật bài, chia pot xong mới bật (không lộ kết quả trước)
  const xongDien = () => { sauDien.splice(0).forEach(f => setTimeout(() => { if (want) f(); }, 700)); };
  async function absorb(m) {
    const s = m.s;
    if (s.me !== me || s.cfg.seats !== n) needSnap = true;
    me = s.me; n = s.cfg.seats; R = me >= 0 ? me : 0; G.spectate = me < 0; S0 = s;
    if (me >= 0 && !muckSent && ws && ws.readyState === 1) { muckSent = true; ws.send(JSON.stringify({ t: 'muck', on: LP.ls.get('lpMuck') !== '0' })); } // tự úp bài thua (Cài đặt)
    const evs = (m.ev || []).filter(e => e.q > lastQ).map(rotEv);
    lastQ = Math.max(lastQ, s.q || 0);
    evs.forEach(e => { if (e.t === 'hand') handEv = []; if (e.t !== 'room' && e.t !== 'tell') handEv.push(e); });
    V = rotView(s.v); G.T = shadow(V); G.people = people(V);
    // chip đầu ván của từng ghế, để ghi lịch sử. Vào giữa ván (chưa thấy lúc chia) thì không ghi ván đó
    if (evs.some(e => e.t === 'hand')) { G.seDau = V.done ? null : {}; if (G.seDau) V.players.forEach((p, i) => { if (p && p.inHand) G.seDau[i] = [p.name, i === HERO && me >= 0 ? A.heroArt() : p.art || 'p1', p.stack + p.total]; }); }
    G.onlineGio = s.tg != null ? () => send({ t: 'time' }) : null; if (s.tg != null) G.themGio = s.tg;   // máy chủ bản cũ không báo tg: không hiện nút thêm giờ
    // Tip: máy chủ bản cũ (và giải, người xem) không báo tq thì ẩn nút. tq = Tip đã bấm nhưng ván xong mới trừ
    G.onlineTip = s.tq != null ? m => send({ t: 'tip', m }) : null; G.tipCho = s.tq || 0; anTip(!G.onlineTip);
    G.room = Object.assign({ code: s.code }, s.cfg);
    wallet(s, evs);
    // tab đang ẩn: trình duyệt dừng hoạt ảnh, vẽ thẳng trạng thái (hiện lại thì vẽ lại cả bàn)
    if (document.hidden) needSnap = true;
    if (needSnap) { needSnap = document.hidden; snapshot(V); evs.forEach(e => { if (e.t === 'room') roomEvent(e, true); }); xongDien(); return; }
    for (const e of evs) {
      if (!want) return;
      if (e.t === 'room') { roomEvent(e); continue; }
      if (e.t === 'tell') { tell(e); continue; }
      if (e.t !== 'hand' && !G.disp) continue; // chưa vẽ ván này (vào giữa ván): chờ ván sau
      await Promise.race([I.animate([e]), A.wait(6000)]); // hoạt ảnh treo không được chặn bàn
      if (!want || !G.T) return; // vừa rời bàn giữa lúc hoạt ảnh
      if (e.t === 'end' && G.onHandEnd && G.T.hand && G.T.hand.p[HERO] && me >= 0) G.onHandEnd();
      if (e.t === 'end') ketOnline();
    }
    if (want && G.T) { I.paintAll(); paintAway(); xongDien(); }
  }
  // hết ván: ghi và hiện thẻ kết ván, không chờ (máy chủ đã đếm giờ ván sau; ván mới tới thì thẻ tự ẩn)
  function ketOnline() {
    if (code === 'XEM' || !G.seDau || me < 0 || !G.T.hand || !G.T.hand.p[HERO] || !G.T.hand.hole[HERO]) return;
    G.recordHand(); G.handResult().catch(e => console.error(e));
  }
  function anTip(an) { $('dTip').hidden = an; if (an && $('tipPick')) $('tipPick').hidden = true; }
  function roomEvent(e, quiet) {
    const p = e.seat != null && e.seat >= 0 && G.people[e.seat], nm = String(e.name || (p && p.name) || ''); // LP.toast dùng textContent: không esc (esc sẽ hiện &amp;...)
    if (e.kind === 'timeout' && e.seat === HERO) { LP.toast('Hết giờ: bàn tự xem/bỏ giúp bạn.'); return; }
    if (e.kind === 'chat') { if (G.onChat) G.onChat(e, !!quiet); return; }
    if (quiet) return;
    if (e.kind === 'tip') { if (G.tipShow) G.tipShow(e.seat, e.bb, e.amt, e.seat === HERO && me >= 0 ? '' : nm); return; }
    if (e.kind === 'tipra') { if (G.disp && G.T) { G.disp.stack[e.seat] -= e.amt; I.paintSeat(e.seat); } return; }
    if (e.kind === 'throw') { if (e.seat !== HERO && G.heckle) G.heckle(e.seat, e.to, '', e.item); return; } // của mình đã bay sẵn ở máy mình
    if (e.kind === 'heckle') { if (G.heckle) G.heckle(e.seat, e.to, e.text, e.item); return; }
    if (e.kind === 'place' && e.seat !== HERO) { LP.toast(nm + (e.place === 1 ? ' vô địch!' : ' về hạng ' + e.place + (e.prize ? ' · ' + fmt(e.prize) + ' chip' : ''))); return; }
    if (e.kind === 'level') { S('levelup'); FX.stamp('BLIND ' + fmt(e.sb) + '/' + fmt(e.bb), 225, 330, 'var(--gray-0)'); LP.toast('Blind tăng: ' + fmt(e.sb) + '/' + fmt(e.bb) + (e.ante ? ' · ante ' + e.ante : '')); return; }
    const txt = { sit: nm + ' vào bàn', leave: nm + ' rời bàn', drop: nm + ' mất kết nối', wait: nm + ' đang chờ ghế', watch: nm + ' vào xem',
      bot: nm + ' vào bàn', unbot: nm + ' sẽ rời bàn sau ván này', start: 'Giải bắt đầu · ' + e.n + ' người',
      rebuy: e.seat === HERO ? '' : (p ? p.name : 'Một người') + ' mua thêm ' + fmt(e.amt || 0) }[e.kind];
    if (txt && !(e.kind === 'sit' && e.seat === HERO)) LP.toast(txt);
  }
  function tell(e) { // dấu hiệu lộ bài kiểu online: emoji thì hiện bong bóng; nghĩ lâu / bấm ngay đã nằm sẵn trong nhịp đánh
    if (e.seat === HERO && me >= 0) return;
    if (e.emo && G.sayAt) G.sayAt(e.seat, e.emo, true);
    if (G.onTell) G.onTell(e.seat, G.people[e.seat], { text: e.text });
  }
  function paintAway() { if (!V) return; V.players.forEach((p, i) => { const s = $('seat' + i); if (s) s.classList.toggle('away', !!(p && p.on === false)); }); }

  // vẽ lại cả bàn theo view, không hoạt ảnh (mới vào, nối lại, vào giữa ván)
  function snapshot(v) {
    I.show('table'); G.size = n; I.buildTable();
    const H = G.T.hand, live = H && !v.done;
    G.disp = { stack: v.players.map(p => p ? p.stack : 0), bet: v.players.map(p => p && live ? p.bet : 0), pot: 0, cards: {}, board: live ? v.board.slice() : [] };
    if (live) G.disp.pot = v.players.reduce((a, p) => a + (p ? p.total - p.bet : 0), 0);
    I.paintAll(); paintAway(); G.disp.bet.forEach((_, i) => I.setBet(i)); I.setPot();
    if (v.button >= 0 && G.pos[v.button]) { const p = G.pos[v.button], d = $('dbtn'), dp = I.lerp(p, I.CENTER, .2); d.style.left = (dp[0] + (p[0] < 225 ? 22 : -42)) + 'px'; d.style.top = (dp[1] - 10) + 'px'; }
    if (live) {
      const shown = {};
      v.players.forEach((p, i) => {
        if (!p || !p.inHand) return;
        if (p.folded) { $('seat' + i).classList.add('fold'); return; }
        if (i !== HERO && p.cards) { shown[i] = p.cards; return; }
        const hero = i === HERO, hp = I.holePos(i);
        for (let r = 0; r < 2; r++) {
          const c = I.makeCard(hero && p.cards ? p.cards[r] : null, hero ? 'lg' : 'sm', hero && !!p.cards); c.dataset.seat = i; c.dataset.r = r;
          if (hero) I.place(c, hp[0] - 61 + r * 48, hp[1] - 50 + (r ? 3 : 0), r ? 7 : -7); else I.place(c, hp[0] - 18 + r * 13, hp[1] + 2, r ? 9 : -9);
          $('cards').appendChild(c);
        }
      });
      v.board.forEach((code, k) => { const c = I.makeCard(code, 'board', true); c.dataset.b = k; I.place(c, I.boardX(k), I.BOARD_Y); $('cards').appendChild(c); });
      if (Object.keys(shown).length) I.revealAll(shown, true);
      I.updateMeter(); I.updatePossible();
    }
    I.updateInfo();
    $('onWait').hidden = !(G.spectate && want);
  }

  // ---------- lượt mình ----------
  function afterState() {
    const v = V; if (!v || !want || running) return;
    I.updateInfo(); $('onWait').hidden = !G.spectate;
    const seated = V.players.filter(p => p && !p.out && p.stack > 0).length, sng = S0.mode === 'sng' ? S0.sng : null;
    const needStart = sng && !sng.started && me >= 0, wait2 = !sng && seated < 2 && me >= 0;
    $('tHint').hidden = !(wait2 || (needStart && seated < 2) || (sng && sng.over));
    $('tHint').textContent = sng && sng.over ? 'Giải đã xong' : 'Chạm ghế trống để mời người chơi hoặc mời bạn';
    $('sngGo').hidden = !(needStart && seated >= 2);
    if (needStart) $('sngGo').innerHTML = `Bắt đầu giải<small>${seated} người · phí ${fmt(S0.cfg.fee)} · nhất ${fmt(LP_MODES.prizes(seated, S0.cfg.fee)[0])}</small>`;
    const myTurn = me >= 0 && !v.done && v.toAct === HERO && v.legal && v.legal.seat === HERO && !(acted && acted.q >= (S0.q || 0));
    if (!myTurn && turnOpen) { turnOpen = false; I.cancelHero(); }
    if (myTurn && !turnOpen) openTurn(v.legal);
    const mine = v.players[HERO], inHand = me >= 0 && mine && mine.inHand && !mine.folded && !mine.allin && !v.done;
    if (!myTurn) I.paintPre(inHand && v.toAct !== HERO);
    if (!inHand && G.pre) { G.pre = null; I.syncPre(); }
  }
  function openTurn(L) {
    turnOpen = true; const q = S0.q || 0;
    const ms = S0.deadline ? S0.deadline - (Date.now() + skew) : I.TURN_MS;
    I.heroTurn(L, ms).then(a => {
      turnOpen = false; if (!a || !want) return;
      if (G.onHeroAct) G.onHeroAct(a, L);
      if (a.type === 'raise' && a.to < L.minTo && a.to < L.maxTo) a.to = L.minTo;
      acted = { q, at: Date.now() }; send({ t: 'act', a: a.type === 'raise' ? { type: 'raise', to: a.to } : { type: a.type } });
    });
  }
  // vòng sáng ghế người khác đang nói (người: theo hạn máy chủ; bot: nhịp nghĩ)
  // đường truyền chết mà trình duyệt chưa báo: đang đóng dở quá 1,2 giây, hoặc đã gửi nước đi mà 4 giây không nghe gì → bỏ, nối lại ngay
  let dongLuc = 0;
  function soiMang() {
    if (!want || !ws) return; const nay = Date.now(); if (ws.readyState !== 2) dongLuc = 0; else if (!dongLuc) dongLuc = nay;
    if (!(ws.readyState === 3 || (dongLuc && nay - dongLuc > 1200) || (ws.readyState === 1 && acted && acted.at && nay - acted.at > 4000 && lastMsg < acted.at))) return;
    const w = ws; dongLuc = 0; acted = null; w.onclose({ code: 1006 }); try { w.close(); } catch (e) {}
  }
  function tick() {
    soiMang();
    if (!V || running || $('table').hidden) return;
    const i = V.done ? -1 : V.toAct;
    document.querySelectorAll('#seats .seat.turn').forEach(s => { if (s.id !== 'seat' + i && s.id !== 'seat' + HERO) { s.classList.remove('turn'); I.ring(+s.id.slice(4), 0); } });
    if (i == null || i < 0 || i === HERO) return;
    const s = $('seat' + i); if (!s) return; s.classList.add('turn');
    if (turnSeen.seat !== i || turnSeen.hand !== V.handNo || turnSeen.q !== S0.q) turnSeen = { seat: i, hand: V.handNo, q: S0.q, at: Date.now() };
    const p = V.players[i];
    if (p && !p.bot && S0.deadline) { const k = (S0.deadline - (Date.now() + skew)) / I.TURN_MS; I.ring(i, Math.max(0, k), k < .3 ? 'var(--red-4)' : 'var(--green-1)'); }
    else I.ring(i, Math.max(0, 1 - (Date.now() - turnSeen.at) / 2000), 'var(--green-4)');
  }

  // ---------- kết nối ----------
  let muckSent = false;
  function send(o) { if (code === 'XEM') return false; if (ws && ws.readyState === 1) { ws.send(JSON.stringify(o)); return true; } LP.toast('Đang mất kết nối, chưa gửi được.'); return false; }
  function net(bad) { $('onNet').hidden = !bad; }
  function connect() {
    clearTimeout(retryT); if (!want) return;
    const url = base().replace(/^http/, 'ws') + '/room/' + code + '/ws?k=' + encodeURIComponent(keyFor(code)) + '&n=' + encodeURIComponent(A.tenGui()) + '&a=' + encodeURIComponent(A.heroArt() === 'photo' ? 'p1' : A.heroArt()) + '&rk=' + G.rank.r() + Object.entries(LumaDeo.cua()).map(([k, v]) => '&' + k + '=' + encodeURIComponent(v)).join('') + (!srvW() && G.rank.id() ? '&rid=' + encodeURIComponent(G.rank.id()) : '') + (held() ? '&buy=' + held() : '') + (srvW() ? '&t=' + encodeURIComponent(G.srvWallet.token()) : '');
    let w; try { w = new WebSocket(url); } catch (e) { retry(); return; }
    ws = w;
    w.onopen = () => { if (w !== ws) return; tries = 0; needSnap = true; acted = null; net(false); lastMsg = Date.now(); muckSent = false; if (G.onOnlineOpen) G.onOnlineOpen(); };
    w.onmessage = e => { if (w !== ws) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } onMsg(m); };
    w.onclose = e => {
      if (w !== ws) return; ws = null; if (!want) return;
      if (e.code === 4000) { want = false; stopTimers(); gone('Bàn này vừa được mở ở tab hoặc máy khác. Ghế của bạn vẫn giữ ở đó.'); return; }
      if (e.code === 4003) { want = false; stopTimers(); const o = lsJ('lpOnSeat'); if (o && !srvW()) credit(o.chips); LP.ls.del('lpOnSeat'); if (srvW()) G.srvWallet.pull(); gone('Phần online của bạn đang tạm khóa.'); return; }
      if (e.code === 4002) { want = false; stopTimers(); LP.ls.del('lpOnSeat'); gone('Ví trên máy chủ không đủ chip để vào bàn.'); if (srvW()) G.srvWallet.pull(); return; }
      net(true); if (turnOpen) { turnOpen = false; I.cancelHero(); } retry();
    };
  }
  async function retry() {
    tries++; clearTimeout(retryT);
    if (tries % 3 === 0) { // thử mãi không được: phòng còn không?
      try { const r = await fetch(base() + '/room/' + code); if (r.status === 404) { want = false; stopTimers(); gone('Phòng ' + code + ' không còn nữa.'); return; } } catch (e) {}
    }
    retryT = setTimeout(connect, Math.min(8000, 500 * 2 ** Math.min(tries, 4)));
  }
  function startTimers() {
    stopTimers();
    pingT = setInterval(() => {
      if (!want) return;
      if (ws && ws.readyState === 1) { if (Date.now() - lastMsg > 45000) { try { ws.close(); } catch (e) {} } else ws.send('{"t":"ping"}'); }
    }, 15000);
    tickT = setInterval(tick, 150);
  }
  function stopTimers() { clearInterval(pingT); clearInterval(tickT); clearTimeout(retryT); }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !want) return;
    if (!ws || ws.readyState > 1) { tries = 0; connect(); return; }
    if (V && !running) { needSnap = false; snapshot(V); afterState(); }
  });
  addEventListener('online', () => { if (want && (!ws || ws.readyState > 1)) { tries = 0; connect(); } });

  // ---------- ví (ví nằm trên máy: trừ khi vào bàn, trả khi rời) ----------
  const W = () => A.W(), ECO = A.ECO;
  const lsJ = k => { try { return JSON.parse(LP.ls.get(k) || 'null'); } catch (e) { return null; } };
  function credit(n, earned) { if (!(n > 0)) return; ECO.addChips(W(), n); if (!earned) W().earnedChips -= n; A.saveW(); }
  function wallet(s, evs) {
    if (s.mode === 'cash') {
      const o = lsJ('lpOnSeat');
      if (o && o.code === s.code && s.me >= 0 && s.v.players[s.me]) { o.chips = Math.max(0, s.v.players[s.me].stack - (s.tq || 0)); o.t = Date.now(); LP.ls.set('lpOnSeat', JSON.stringify(o)); }
      if (evs.some(e => e.t === 'room' && e.kind === 'bust' && e.seat === HERO)) sauDien.push(bust);
      return;
    }
    const o = lsJ('lpOnSng'); if (!o || o.code !== s.code) return;
    // giải bắt đầu mà mình đang ngồi: trừ phí một lần (đã đăng nhập Google thì máy chủ VAULT đã trừ)
    // ví không đủ phí thì KHÔNG được chơi giải (Sếp 21/12): rời ghế, người chơi máy ngồi thay
    if (s.sng.started && !o.paid && s.me >= 0) {
      if (!srvW()) {
        if (ECO.spendChips(W(), s.cfg.fee)) { LP.ls.del('lpOnSng'); setTimeout(() => { leaveNow(); LP.toast('Ví không đủ ' + fmt(s.cfg.fee) + ' chip phí: bạn không vào giải này.'); }, 50); return; }
        A.saveW();
      }
      S('coin'); o.paid = true; LP.ls.set('lpOnSng', JSON.stringify(o));
    }
    // có hạng: nhận thưởng một lần (vào lại sau cũng nhận được; đã đăng nhập thì máy chủ VAULT đã cộng)
    if (s.mine && o.paid && !o.got) {
      o.got = true; LP.ls.set('lpOnSng', JSON.stringify(o));
      const { place, prize } = s.mine, c = { sng: 1 };
      if (prize) { if (!srvW()) credit(prize, true); c.sngTop = 1; } if (place === 1) c.sngWin = 1;
      ECO.record(W(), A.today(), c); A.saveW(srvW());
      sauDien.push(() => result(place, prize, s.sng.n0));
    }
  }
  function bust() {
    if (!want || document.getElementById('bustP')) return;
    const r = G.room, can = W().chips >= r.buyMin, muc = () => Math.min(W().chips, G.phien && G.phien.muc || r.buyMax, r.buyMax);
    const mua = () => {
      const b = muc(); if (!ws || ws.readyState !== 1) { LP.toast('Đang mất kết nối, chưa gửi được.'); return false; }
      if (!srvW()) { if (ECO.spendChips(W(), b)) return false; A.saveW(); }
      LP.ls.set('lpOnSeat', JSON.stringify({ code, chips: b, t: Date.now() })); send({ t: 'rebuy', amt: b }); if (G.phien) G.phien.mua += b; S('coin'); return b;
    };
    if (can && G.auto && G.auto.rebuy) { const b = mua(); if (b) { LP.toast('Tự động mua thêm ' + fmt(b) + ' chip'); return; } }
    S('lose');
    G.nang(() => {
      const p = A.panel(`<h2>Hết chip trên bàn</h2><p>Ví còn <b data-noi18n>${fmt(W().chips)}</b> chip</p>
        <div class="btns">${can ? `<button class="gold" id="bBuy">Mua lại ${fmt(muc())}</button>` : ''}<button id="bLeave"${can ? '' : ' class="gold"'}>Về sảnh</button></div>`);
      p.id = 'bustP'; p.querySelector('#bLeave').onclick = () => { p.remove(); leaveNow(); };
      if (can) p.querySelector('#bBuy').onclick = () => { if (mua()) p.remove(); };
      return p;
    });
  }
  function result(place, prize, n0) {
    if (place === 1) { S('bigwin'); FX.rare('VÔ ĐỊCH!', '+' + fmt(prize) + ' chip'); } else if (prize) S('win'); else S('lose');
    G.nang(() => { const p = A.panel(`<h2>${place === 1 ? 'Vô địch!' : 'Hạng ' + place + '/' + n0}</h2><p>${prize ? 'Nhận <b>' + fmt(prize) + ' chip</b> vào ví.' : 'Chưa vào top nhận thưởng.'}</p>
      <div class="btns"><button id="rStay">Xem tiếp</button><button class="gold" id="rHome">Về sảnh</button></div>`);
    p.querySelector('#rStay').onclick = () => p.remove();
    p.querySelector('#rHome').onclick = () => { p.remove(); leaveNow(); }; return p; });
  }
  // tắt app giữa bàn thường online quá 3 phút (máy chủ đã nhả ghế sau 2 phút): trả chip về ví
  // đã đăng nhập thì máy chủ VAULT tự trả chip giữ trên bàn: chỉ cần kéo ví về, không cộng tay (tránh cộng 2 lần)
  { const o = lsJ('lpOnSeat'); if (o && Date.now() - (o.t || 0) > 180000) { if (!srvW()) credit(o.chips); else setTimeout(() => G.srvWallet.pull(), 800); LP.ls.del('lpOnSeat'); } }

  // ---------- vào / rời phòng ----------
  // info: {mode, cfg}; buy: số chip mang vào (đã trừ ví) cho bàn thường
  function begin(c, info, buy) {
    code = c; LP.ls.set('lpOnLast', c);
    if (info.mode === 'sng') { const o = lsJ('lpOnSng'); if (!o || o.code !== c) LP.ls.set('lpOnSng', JSON.stringify({ code: c, paid: false })); }
    else if (buy != null) LP.ls.set('lpOnSeat', JSON.stringify({ code: c, chips: buy, t: Date.now() }));
    // tổng kết phiên: bàn offline chuyển lên thì tính tiếp phiên đang chơi
    G.phien = info.mode === 'sng' || buy == null ? null : info.phien || { n: 0, mua: buy, rk: 0, hay: null, muc: buy }; G.seDau = null; G.onlineGio = null; G.themGio = 0; G.onlineTip = null; G.tipCho = 0; anTip(true);
    if (G.closeThrow) G.closeThrow();
    document.querySelectorAll('.panel').forEach(p => p.remove());
    G.mode = 'online'; G.quit = false; G.T = null; G.disp = null; G.people = []; G.spectate = false;
    G.room = Object.assign({ code: c }, info.cfg); n = 9; G.size = n;
    sauDien.length = 0; me = -1; R = 0; V = null; S0 = null; Q = []; lastQ = 0; handEv = []; needSnap = true; acted = null; turnOpen = false; tries = 0;
    G.heroView = () => V; want = true;
    I.show('table'); I.buildTable(); $('tInfo').innerHTML = `<span>${esc(info.cfg.name || '')}</span><span>đang nối…</span>`;
    G.mood = 'table'; LP.music.set('table');
    connect(); startTimers();
  }
  const held = () => { const o = lsJ('lpOnSeat'); return o && o.code === code ? o.chips : 0; };
  function close() { // gọi từ toLobby của app.js
    want = false; stopTimers(); Q = []; V = null; G.heroView = null; G.spectate = false;
    if (turnOpen) { turnOpen = false; I.cancelHero(); }
    if (ws) { const w = ws; ws = null; try { w.close(1000, 'bye'); } catch (e) {} }
    net(false); ['onWait', 'tHint', 'sngGo', 'seatMenu'].forEach(id => { $(id).hidden = true; }); $('preAct').hidden = true; G.pre = null;
    document.querySelectorAll('#seats .seat.away').forEach(s => s.classList.remove('away'));
    G.mode = null; G.T = null; G.disp = null; G.seDau = null; G.onlineGio = null; G.onlineTip = null; anTip(false);
  }
  G.onlineClose = close;
  // rời bàn: bàn thường trả chip đang có trên bàn về ví (chip đã cược vào pot thì mất, như offline; đã đăng nhập thì máy chủ VAULT trả)
  function leaveNow() {
    send({ t: 'leave' }); want = false;
    const f = G.phien; G.phien = null; if (f) f.ra = held();
    const o = lsJ('lpOnSeat'); if (o && o.code === code) { if (!srvW()) credit(o.chips); LP.ls.del('lpOnSeat'); }
    const q = lsJ('lpOnSng'); if (q && q.code === code) LP.ls.del('lpOnSng');
    if (srvW()) setTimeout(() => G.srvWallet.pull(), 600);
    setTimeout(() => { I.toLobby(); if (f && !G.imPhien && G.tongPhien) G.tongPhien(f); }, 150);
  }
  function gone(msg) {
    G.nang(() => { const p = A.panel(`<h2>Rời bàn</h2><p>${esc(msg)}</p><div class="btns"><button class="gold" id="onBack">Về sảnh</button></div>`);
    p.querySelector('#onBack').onclick = () => { p.remove(); I.toLobby(); }; return p; });
  }
  G.onlineLeave = leaveNow;
  G.onlineRisk = () => {
    const mine = V && V.players[HERO], inHand = me >= 0 && V && !V.done && mine && mine.inHand && !mine.folded, sng = S0 && S0.sng;
    const lines = sng ? [sng.started && !sng.over && me >= 0 ? 'Giải đang chơi: rời bây giờ thì mất phí, sẽ có người ngồi thay ghế bạn.' : 'Giải chưa bắt đầu (hoặc đã xong) nên không mất phí.']
      : [`Số chip trên bàn (<b>${fmt(held())}</b>) sẽ trả về ví.`].concat(inHand ? ['Đang giữa ván: chip đã cược vào pot sẽ mất.'] : []);
    return { lines: lines.concat(`<small>Mã bàn ${code}: vào lại bằng Nhập mã mời.</small>`), done: () => { leaveNow(); return new Promise(r => setTimeout(r, 250)); } };
  };
  G.onlineInfo = () => {
    const hai = (a, b) => `<span>${a}</span><span>${b}</span>`;                  // hai dòng (#tInfo là lưới)
    if (!S0) return hai(esc(G.room.name || ''), 'đang nối…');
    const v = V, c = S0.cfg, sng = S0.sng;
    return sng ? hai(`${esc(c.name)} · mã <b>${code}</b>`, `${sng.started ? `Mức <b>${(sng.lvl || 0) + 1}</b> · blind <b>${fmt(v.sb)}/${fmt(v.bb)}</b>` : 'Chờ bắt đầu · phí <b>' + fmt(c.fee) + '</b>'}`)
      : hai(`${esc(c.name)}${code === 'XEM' ? '' : ` · mã <b>${code}</b>`}`, `Blind <b>${fmt(v.sb)}/${fmt(v.bb)}</b> · ván ${v.handNo}`);
  };
  // chạm dòng thông tin bàn: chép mã mời
  $('tInfo').addEventListener('click', () => { if (G.mode === 'online' && code) copy(code); });
  $('sngGo').addEventListener('click', () => { if (G.mode !== 'online') return;
    const fee = S0 && S0.cfg.fee || 0; if (W().chips < fee) { LP.toast('Ví không đủ ' + fmt(fee) + ' chip phí để bắt đầu giải.'); return; }
    send({ t: 'start' }); $('sngGo').hidden = true; });

  // ---------- máy chủ ----------
  async function api(path, opt) {
    const r = await fetch(base() + path, opt);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function copy(t) {
    try { await navigator.clipboard.writeText(t); LP.toast('Đã chép mã ' + t); } catch (e) { prompt('Chép mã bàn:', t); }
  }
  function share(c) {
    const text = `Vào bàn poker với mình trên LUMA CARD: ở sảnh bấm "Nhập mã mời" rồi nhập ${c}`;
    if (navigator.share) navigator.share({ title: 'LUMA CARD', text }).catch(() => {}); else copy(c);
  }
  const offline = () => LP.toast('Chưa nối được máy chủ. Kiểm tra mạng rồi thử lại nhé.');
  function showCode(c) {
    const p = A.panel(`<h2>Mời bạn</h2><div class="onCode">${c}</div><p>Gửi mã này cho bạn. Bạn mở LUMA CARD, ở sảnh bấm <b>Nhập mã mời</b>. Bạn vào thì ngồi ghế trống.</p>
      <div class="btns"><button id="onCopy">Chép mã</button><button class="gold" id="onShare">Chia sẻ</button></div><div class="btns"><button id="onOk">Xong</button></div>`);
    p.querySelector('#onCopy').onclick = () => copy(c);
    p.querySelector('#onShare').onclick = () => share(c);
    p.querySelector('#onOk').onclick = () => { p.remove(); S('tap'); };
    if (G.onShowCode) G.onShowCode(c, p); // bạn bè (friends.js): mời thẳng, không cần gửi mã
  }
  // bàn offline → máy chủ (gọi từ vòng chơi của app.js lúc giữa hai ván)
  async function convert() {
    const T = G.T, room = G.room, mode = G.mode, ppl = G.people;
    const bots = T.seats.map((x, i) => x && i !== HERO && !x.leaving && x.stack > 0 ? { seat: i, id: ppl[i].persona, art: ppl[i].art, name: x.name, stack: x.stack, rk: ppl[i].rk, ng: ppl[i].ng ? { lang: ppl[i].ng.lang, chat: ppl[i].ng.chat } : null } : null).filter(Boolean);
    let r = null; try { r = await api('/room', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, room: room.id, bots }) }); } catch (e) {}
    if (!r || !r.code) { offline(); G.quit = false; I.loop(); return; }
    const info = { mode, cfg: Object.assign({ name: room.name, fee: room.fee, buyMin: room.buyMin, buyMax: room.buyMax }, room) };
    // Tip bấm giữa ván ở bàn offline còn chờ trừ (app.js trừ sau ván, nhưng chuyển bàn thì bỏ qua bước đó): trừ ở đây
    if (mode === 'cash' && G.tipQ) { T.seats[HERO].stack -= Math.min(T.seats[HERO].stack, G.tipQ); G.tipQ = 0; }
    let buy = null;
    if (mode === 'cash') { // chip đang ở bàn offline mang sang bàn online (máy chủ giới hạn trong mức mua vào; phần dư về ví)
      const st = T.seats[HERO].stack; T.seats[HERO].stack = 0; credit(st); LP.ls.del('lpSeat');
      if (srvW()) await G.srvWallet.push();
      buy = Math.max(room.buyMin, Math.min(room.buyMax, st, W().chips));
      if (!srvW()) {
        if (ECO.spendChips(W(), buy)) { A.saveW(); LP.toast('Không đủ chip để mua vào bàn online này.'); I.toLobby(); return; } // trả về chuỗi lỗi khi thiếu chip
        A.saveW();
      }
      if (G.phien) info.phien = Object.assign(G.phien, { mua: G.phien.mua - st + buy, muc: buy });
    } else if (srvW()) {
      await G.srvWallet.push();
    }
    begin(r.code, info, buy); setTimeout(() => showCode(r.code), 600);
  }
  // ---------- chạm ghế: mời người chơi / mời bạn / mời ra ----------
  function seatMenu(i) {
    const M = $('seatMenu'), on = G.mode === 'online', t = G.T && G.T.seats[i], [x, y] = G.pos[i];
    const sng = on ? S0 && S0.sng : G.mode === 'sng' ? G.sng : null, locked = sng && sng.started;
    let html = '';
    if (!t) {
      if (locked) { LP.toast('Giải đã bắt đầu, không mời thêm được.'); return; }
      if (on && me < 0) return;
      html = `<b>Ghế trống</b><button data-a="bot">Mời người chơi</button><button data-a="friend" class="gold">Mời bạn</button>`;
    } else if (on) {
      const p = V.players[i]; if (!p) return;
      const mine = (S0.kick || []).includes(unrot(i)); // ghế mình đã mời người chơi vào
      html = `<b>${esc(p.name)}</b><small>${p.rk ? 'Rank ' + p.rk + ' · ' : ''}${fmt(p.stack)} chip</small>${mine && !locked && me >= 0 ? '<button data-a="out">Mời rời bàn</button>' : ''}`;
    } else return;
    M.innerHTML = html; M.style.left = Math.max(10, Math.min(290, x - 75)) + 'px'; M.style.top = Math.max(60, Math.min(700, y + (y > 600 ? -150 : 36))) + 'px'; M.hidden = false; S('open');
    M.querySelectorAll('button').forEach(b => b.onclick = e => {
      e.stopPropagation(); M.hidden = true; S('tap');
      const a = b.dataset.a;
      if (a === 'bot') { if (on) send({ t: 'bot', seat: unrot(i) }); else I.addBot(i); }
      else if (a === 'out') send({ t: 'unbot', seat: unrot(i) });
      else if (a === 'friend') {
        if (on) { showCode(code); return; }
        const busy = G.T.hand && !G.T.hand.done;
        G.goOnline = convert; LP.toast(busy ? 'Hết ván này bàn sẽ mở để mời bạn…' : 'Đang mở bàn để mời bạn…');
      }
    });
  }
  G.seatMenu = seatMenu;
  { const sc = document.createElement('script'); sc.src = 'game/chat.js?v=3'; document.head.appendChild(sc); } // chat trong bàn (tải riêng để không đụng index.html)
  G.rotSeat = rot;
  G.sendChat = text => G.mode === 'online' && send({ t: 'chat', text });
  G.onlineShow = () => G.mode === 'online' && send({ t: 'show' }); // lật bài khoe sau ván
  G.chatLogReq = () => { if (G.mode === 'online') send({ t: 'chatlog' }); };
  G.onlineGui = o => { if (!ws || ws.readyState !== 1) return false; ws.send(JSON.stringify(o)); return true; };   // tin phụ (nguoi-ban.js): mất mạng thì im lặng
  G.onlineSeat = unrot;
  G.sendThrow = (to, item) => { if (G.mode === 'online') send({ t: 'throw', seat: unrot(to), item }); };
  G.botOut = i => { if (G.mode === 'online') send({ t: 'unbot', seat: unrot(i) }); else I.removeBot(i); };
  document.addEventListener('click', e => { if (!e.target.closest('#seatMenu,.seat')) $('seatMenu').hidden = true; });

  // ---------- sảnh: Nhập mã mời ----------
  function openJoin(pre) {
    S('open');
    const p = A.panel(`<h2>Nhập mã mời</h2><p>Mã 6 chữ bạn của bạn gửi.</p>
      <input id="onCodeIn" class="onIn" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC123" value="${esc(pre || '')}">
      <div class="btns"><button id="onX">Hủy</button><button class="gold" id="onGo">Vào bàn</button></div>`);
    const inp = p.querySelector('#onCodeIn');
    inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); };
    setTimeout(() => inp.focus({ preventScroll: true }), 100);
    p.querySelector('#onX').onclick = () => { p.remove(); S('tap'); };
    // chạm ra ngoài là đóng hộp, không bấm xuyên xuống sảnh (trước đây vào bàn rồi mà hộp vẫn treo)
    const ngoai = e => { if (!p.isConnected) return removeEventListener('click', ngoai, true); if (p.contains(e.target) || !e.isTrusted) return; e.preventDefault(); e.stopPropagation(); p.remove(); removeEventListener('click', ngoai, true); };
    addEventListener('click', ngoai, true);
    const go = async () => {
      const c = inp.value.toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(c)) { LP.toast('Mã có 6 chữ.'); inp.focus(); return; }
      const b = p.querySelector('#onGo'); b.disabled = true;
      let info; try { info = await api('/room/' + c); } catch (e) { b.disabled = false; offline(); return; }
      if (!info) { LP.toast('Không thấy bàn ' + c + '. Xem lại mã nhé.'); b.disabled = false; return; }
      p.remove(); enter(c, info);
    };
    p.querySelector('#onGo').onclick = go;
    inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function enter(c, info) {
    const cfg = info.cfg, w = W().chips;
    if (info.mode === 'sng') {
      const o = lsJ('lpOnSng');
      if (o && o.code === c) { begin(c, info); return; } // vào lại
      if (info.started) { LP.toast('Giải đã bắt đầu: bạn vào xem.'); begin(c, info); return; }
      if (w < cfg.fee) { LP.toast('Cần ' + fmt(cfg.fee) + ' chip phí vào giải.'); return; }
      begin(c, info); return;
    }
    const o = lsJ('lpOnSeat');
    if (o && o.code === c) { begin(c, info, o.chips); return; } // vào lại đúng ghế, không trừ ví lần nữa
    if (o) { if (!srvW()) credit(o.chips); LP.ls.del('lpOnSeat'); } // chip còn kẹt ở bàn khác: trả về ví trước (khách)
    if (w < cfg.buyMin) { LP.toast('Cần ít nhất ' + fmt(cfg.buyMin) + ' chip để vào bàn này.'); return; }
    G.buyIn(Object.assign({ id: cfg.room }, cfg), v => { if (!srvW()) { if (ECO.spendChips(W(), v)) return; A.saveW(); } begin(c, info, v); });
  }
  $('onJoin').onclick = () => { LP.ac && LP.ac(); openJoin(); };
  function paintLast() {
    const o = lsJ('lpOnSeat'), q = lsJ('lpOnSng'), c = (o && o.code) || (q && !q.got && q.code) || '';
    const b = $('onLast'); b.hidden = !c; if (c) b.innerHTML = `Bàn đang chơi <b>${c}</b> · vào lại ›`;
  }
  $('onLast').onclick = async () => {
    const o = lsJ('lpOnSeat'), q = lsJ('lpOnSng'), c = (o && o.code) || (q && q.code);
    let info; try { info = await api('/room/' + c); } catch (e) { offline(); return; }
    if (!info) { if (o) { if (!srvW()) credit(o.chips); else G.srvWallet.pull(); LP.ls.del('lpOnSeat'); LP.toast('Bàn không còn, chip đã trả về ví.'); } if (q) LP.ls.del('lpOnSng'); paintLast(); A.paintLobby(); return; }
    enter(c, info);
  };
  const prevLobby = G.onLobby; G.onLobby = () => { if (prevLobby) prevLobby(); paintLast(); };
  paintLast();
  // vào bàn theo mã (lời mời của bạn bè, "Vào cùng")
  async function join(c) {
    if (G.T) { LP.toast('Rời bàn đang chơi trước đã nhé.'); return; }
    let info; try { info = await api('/room/' + c); } catch (e) { offline(); return; }
    if (!info) { LP.toast('Bàn ' + c + ' không còn nữa.'); return; }
    enter(c, info);
  }
  G.online = { base, SERVER, api, join, copy, share, state: () => ({ me, n, code, want, V, S0, connected: !!(ws && ws.readyState === 1) }) };
  // ---------- cho bạn bè xem (kit/live.js) ----------
  // Người xem chỉ nhận những gì cả bàn đã thấy: bài úp của người đang chơi (ghế HERO) bị bỏ ra cho tới khi lật.
  if (window.LumaLive) {
    const TB = window.LP_TABLE; let q = 0, lat = {};
    const xem = () => {
      const T = G.T; if (!T) return null;
      const on = G.mode === 'online', v = on ? (V ? JSON.parse(JSON.stringify(V)) : null) : TB.view(T, -1); if (!v) return null;
      v.seat = -1; v.legal = null;
      v.players.forEach((p, i) => { if (!p) return; const x = G.people[i] || {}; p.name = i === HERO && (!on || me >= 0) ? A.tenGui() : p.name; p.art = x.art === 'photo' ? 'p1' : x.art; p.rk = x.rk; p.id = 's' + i; if (on && i === HERO && me >= 0 && !lat[HERO]) p.cards = null; });
      const r = G.room || {};
      return { code: 'XEM', mode: 'cash', cfg: { seats: v.players.length, name: r.name || '', sb: v.sb, bb: v.bb }, me: -1, waiting: false, deadline: 0, q, v, kick: [], sng: null, mine: null };
    };
    const san = () => !G.T || G.mode === 'tut' || $('table').hidden;
    G.liveEv = evs => {
      if (san()) return;
      evs.forEach(e => { if (e.t === 'hand') lat = {}; if (e.hands) Object.keys(e.hands).forEach(i => { lat[i] = 1; }); if (e.reveal) Object.keys(e.reveal).forEach(i => { lat[i] = 1; }); if (e.t === 'show') lat[e.seat] = 1; });
      const s = xem(); if (s) LumaLive.ev({ e: evs.map(e => Object.assign({}, e, { q: ++q })), s: Object.assign(s, { q }) });
    };
    LumaLive.game({ id: 'poker', rate: 1, eye: '9%', label: () => san() ? 'Sảnh Card' : (G.room && G.room.name) || '',
      snap: full => san() ? { st: 'ready' } : { st: 'play', s: full ? xem() : null },
      apply: d => {
        if (d.st === 'ready') { if (want) { want = false; stopTimers(); Q = []; V = null; G.mode = null; G.T = null; G.disp = null; I.show('lobby'); } return; }
        const s = (d.ev && d.ev[0].s) || d.s; if (!s) return;
        if (!want) {
          clearTimeout(retryT); G.mode = 'online'; G.quit = false; G.T = null; G.disp = null; G.people = []; G.room = Object.assign({ code: 'XEM' }, s.cfg); n = s.cfg.seats; G.size = n;
          me = -1; R = 0; S0 = null; Q = []; lastQ = 0; handEv = []; needSnap = true; code = 'XEM'; want = true; G.heroView = () => V; I.show('table'); I.buildTable(); tickT = setInterval(tick, 100);
        }
        if (d.ev) d.ev.forEach(x => onMsg({ t: 'state', s: x.s, ev: x.e })); else if (needSnap || !V || (!running && s.q > lastQ + 1)) { needSnap = true; onMsg({ t: 'state', s, ev: [] }); }
      } });
  }
  // vào thẳng bàn từ lời mời trong Bạn bè Plaza (?join=<MÃ 6 CHỮ>)
  const jCode = (new URLSearchParams(location.search).get('join') || '').toUpperCase();
  if (/^[A-Z0-9]{6}$/.test(jCode)) setTimeout(() => join(jCode), 500);
})();
