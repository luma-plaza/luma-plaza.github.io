/* LUMA POKER — Vàng (tiền chung của siêu game LUMA Plaza, Sếp chốt 21/12 tối) + đồng bộ ví máy chủ (VAULT).
 * - G.gold = { have(), spend(n, lýDo) }: chỗ nối cho AI Tool VIP (game/thay.js) và các chỗ khác cần trừ vàng.
 * - G.srvWallet: khi đăng nhập Google, ví {chips, gold} được giữ trên máy chủ (Durable Object VAULT).
 *   + Đổi vàng→chip, chip→vàng, mua trang trí, mua VIP đi thẳng qua POST /wallet (máy chủ xác minh).
 *   + Thu nhập chơi offline (bàn bot, nhiệm vụ, két chip, mini-game, điểm danh) báo lên POST /wallet {op:'sync'} có trần mỗi ngày.
 *   + Bàn online (game/online.js) dùng chung VAULT qua TableRoom DO.
 * - Bấm số vàng ở sảnh (#lGold) hoặc thiếu vàng (G.needGold) → bảng Vàng. LUMA Plaza là ĐIỀU BẤT NGỜ: chỉ hé lộ trong bảng này.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = G.api, ECO = A.ECO, W = () => A.W(), fmt = A.fmt, S = (n, o) => A.S(n, o);

  // ---------- ví trên máy chủ (khi đã đăng nhập Google) ----------
  const BASE_K = 'lpSrvW';
  let pushT = 0, busy = false;
  const on = () => !!(window.LP && LP.acct && LP.acct.on && LP.acct.on() && LP.cfg && LP.cfg.api);
  const token = () => (LP.acct && LP.acct.info && LP.acct.info.token) || '';
  const offlineStack = () => (G.mode === 'cash' && G.T && G.T.seats && G.T.seats[A.HERO]) ? Math.max(0, G.T.seats[A.HERO].stack | 0) : 0;
  function getBase() { try { const o = JSON.parse(LP.ls.get(BASE_K) || 'null'); return o && typeof o.chips === 'number' && typeof o.gold === 'number' ? o : null; } catch (e) { return null; } }
  function setBase(chips, gold) { LP.ls.set(BASE_K, JSON.stringify({ chips: Math.max(0, Math.floor(chips)), gold: Math.max(0, Math.floor(gold)) })); }
  // Vàng đã đổi từ Chip hôm nay (ngày UTC như máy chủ), dùng chung khóa với bảng Kho Vàng ở Plaza (plaza/plaza.js)
  const SOLD_K = 'lpDoiChip', utc = () => new Date().toISOString().slice(0, 10);
  function sold() { try { const o = JSON.parse(LP.ls.get(SOLD_K) || 'null'); return o && o.day === utc() ? Math.max(0, o.n | 0) : 0; } catch (e) { return 0; } }
  function soldSet(n, day) { if (!day || day === utc()) LP.ls.set(SOLD_K, JSON.stringify({ day: utc(), n: Math.max(sold(), n) })); }
  function apply(res) {
    if (!res || typeof res.chips !== 'number' || typeof res.gold !== 'number') return;
    const ot = offlineStack(), c = Math.max(0, Math.floor(res.chips)), g = Math.max(0, Math.floor(res.gold));
    W().chips = Math.max(0, c - ot); W().gold = g;
    setBase(c, g);
    if (res.cap && typeof res.cap.sellLeft === 'number') soldSet(ECO.SELL_DAY - res.cap.sellLeft, res.cap.day);
    A.saveW(true); // lưu không gọi ngược lại schedule()
    A.paintLobby();
  }
  async function req(method, body) {
    const r = await fetch(LP.cfg.api + '/wallet', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
      body: body ? JSON.stringify(body) : undefined
    });
    const j = await r.json().catch(() => ({}));
    return { status: r.status, ok: r.ok && j.ok !== false, data: j };
  }
  async function pull() {
    if (!on() || busy) return false;
    busy = true;
    try {
      const r = await req('GET');
      if (!r.ok || r.status !== 200) return false;
      const d = r.data;
      if (!d.seeded) {
        const s = await req('POST', { op: 'sync', seedChips: W().chips + offlineStack(), seedGold: W().gold || 0 });
        if (s.ok) apply(s.data);
        return s.ok;
      }
      const b = getBase(), totC = W().chips + offlineStack(), totG = W().gold || 0;
      if (b && (totC !== b.chips || totG !== b.gold)) {
        const s = await req('POST', { op: 'sync', dChips: totC - b.chips, dGold: totG - b.gold });
        if (s.ok) { apply(s.data); warnCap(s.data); }
        return s.ok;
      }
      apply(d);
      return true;
    } catch (e) { return false; }
    finally { busy = false; }
  }
  function warnCap(d) {
    if (d && d.capped && (d.capped.chips > 0 || d.capped.gold > 0)) LP.toast('Đã đạt trần nhận chip/vàng từ chơi offline hôm nay.');
  }
  async function push() {
    clearTimeout(pushT); pushT = 0;
    if (!on() || busy) return false;
    const b = getBase();
    if (!b) return pull();
    const dChips = (W().chips + offlineStack()) - b.chips, dGold = (W().gold || 0) - b.gold;
    if (dChips === 0 && dGold === 0) return true;
    busy = true;
    try {
      const r = await req('POST', { op: 'sync', dChips, dGold });
      if (r.ok) { apply(r.data); warnCap(r.data); return true; }
      return false;
    } catch (e) { return false; }
    finally { busy = false; }
  }
  async function op(name, extra) {
    if (!on()) return { ok: false, offline: true };
    try {
      const r = await req('POST', Object.assign({ op: name }, extra || {}));
      if (r.data && typeof r.data.chips === 'number') apply(r.data);
      if (r.ok) return { ok: true, data: r.data };
      return { ok: false, err: r.data && r.data.err || 'Không thực hiện được.' };
    } catch (e) { return { ok: false, offline: true }; }
  }
  function schedule() { if (!on()) return; clearTimeout(pushT); pushT = setTimeout(push, 1500); }
  function clear() { clearTimeout(pushT); pushT = 0; LP.ls.del(BASE_K); }

  G.srvWallet = { on, token, pull, push, op, apply, schedule, clear };

  // ---------- chuyển cảnh mượt giữa LUMA POKER ↔ LUMA Plaza ----------
  function plazaUrl(openTab) {
    return openTab ? '../index.html?open=' + encodeURIComponent(openTab) : '../index.html';
  }
  async function goPlaza(openTab, ve) {                              // ve: nơi sẽ về khi bấm Back (kit/back.js); không có thì về thẳng sảnh
    if (typeof openTab !== 'string') openTab = '';                 // gắn thẳng làm onclick thì tham số là sự kiện bấm
    if (openTab && window.LumaBang) {                               // Nhiệm vụ, Cài đặt: mở bảng ngay trên Card. Đẩy ví lên trước để bảng không kéo số cũ về
      A.saveW(true); S('open');
      if (on()) await Promise.race([push().catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
      return LumaBang.open(openTab);
    }
    if (window.LumaConfirm && !(await LumaConfirm.leave(ve && ve.hoi))) return; // ở bàn thì hỏi và trả chip về ví; ở sảnh thì đi thẳng
    A.saveW(true);
    S('open'); LP.buzz('light'); LP.ls.set('lpPlazaSeen', '1');
    // đã đăng nhập: đẩy chênh lệch ví lên VAULT trước khi rời (tối đa 2,5 giây), nếu không Plaza kéo ví cũ về và mất phần vừa thắng
    const sent = on() ? Promise.race([push().catch(() => {}), new Promise(r => setTimeout(r, 2500))]) : null;
    if (ve && ve.url) LumaBack.lui = true;
    LumaScene.go(ve && ve.url || plazaUrl(openTab), { wait: sent });     // màn lá bài phủ trong lúc chờ (kit/scene.js)
  }
  G.goPlaza = goPlaza;
  if ($('backPlaza')) $('backPlaza').onclick = () => LumaBack.back();
  if ($('lGoPlaza')) $('lGoPlaza').onclick = () => goPlaza();
  if ($('setGoPlaza')) $('setGoPlaza').onclick = () => { LP.close('settings'); goPlaza('settings'); };

  // ---------- bảng Luật chơi Poker (nút #evRules trên sảnh) ----------
  const RL_HANDS = [
    ['Thùng phá sảnh Hoàng gia', '10–J–Q–K–A cùng chất (mạnh nhất)', [['A','♠'],['K','♠'],['Q','♠'],['J','♠'],['10','♠']]],
    ['Thùng phá sảnh', '5 lá liên tiếp cùng một chất', [['9','♥'],['8','♥'],['7','♥'],['6','♥'],['5','♥']]],
    ['Tứ quý', '4 lá cùng hạng + 1 lá lẻ', [['K','♠'],['K','♥'],['K','♦'],['K','♣'],['9','♠']]],
    ['Cù lũ', '1 bộ ba kết hợp với 1 đôi', [['Q','♠'],['Q','♥'],['Q','♦'],['8','♣'],['8','♠']]],
    ['Thùng', '5 lá cùng chất (không cần liên tiếp)', [['A','♦'],['J','♦'],['9','♦'],['5','♦'],['2','♦']]],
    ['Sảnh', '5 lá liên tiếp khác chất', [['10','♠'],['9','♦'],['8','♣'],['7','♥'],['6','♠']]],
    ['Bộ ba (Sám cô)', '3 lá cùng hạng + 2 lá lẻ', [['J','♠'],['J','♥'],['J','♦'],['7','♣'],['3','♠']]],
    ['Hai đôi', '2 cặp bài giống số khác nhau', [['A','♠'],['A','♦'],['9','♣'],['9','♥'],['K','♠']]],
    ['Một đôi', '1 cặp bài giống số', [['10','♥'],['10','♣'],['A','♠'],['7','♦'],['4','♠']]],
    ['Mậu thầu (Bài cao)', 'Không tạo bộ nào · so lá cao nhất', [['A','♠'],['Q','♦'],['9','♣'],['6','♥'],['2','♠']]]
  ];
  const rlCard = ([r, s]) => `<span class="rlC${s === '♥' || s === '♦' ? ' red' : ''}">${r}<i>${s}</i></span>`;
  function renderRules(tab) {
    const b = $('rlBody'); if (!b) return;
    $('rlTabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.rt === tab));
    if (tab === 'hands') {
      b.innerHTML = RL_HANDS.map((h, i) => `<div class="rlHand"><span class="rhN">${i + 1}</span><div class="rhL"><b>${h[0]}</b><small>${h[1]}</small></div><div class="rlCards">${h[2].map(rlCard).join('')}</div></div>`).join('');
      return;
    }
    if (tab === 'modes') {
      b.innerHTML = `<div class="rlCard"><b>Hold'em (Bàn thường)</b><p>Chọn phòng theo mức cược (SB/BB), mua vào 40–100 BB từ ví chip. Rời bàn nhận lại toàn bộ chip đang có trên bàn.</p></div>
        <div class="rlCard"><b>Sit &amp; Go (Giải nhanh)</b><p>2–9 người, đóng phí 1 lần để nhận 1.500 chip giải. Blind tăng dần, ai hết chip bị loại. 2–3 người nhất ăn hết; 4–6 người chia 65/35%; 7–9 người chia 50/30/20%.</p></div>
        <div class="rlCard"><b>Mời người chơi &amp; Mời bạn bè</b><p>Vào phòng là được xếp vào một bàn đang chơi. Chạm vào bất kỳ ghế trống nào để mời thêm người chơi hoặc lấy mã 6 chữ / mời thẳng từ danh sách <b>Bạn bè Plaza</b>.</p></div>
        <div class="rlCard"><b>AI Tool &amp; Kiếm Vàng</b><p>Bật <b>AI Tool</b> trong bàn để xem tỉ lệ thắng, pot odds và chấm lại từng quyết định (miễn phí 10 ván/ngày). Chơi và làm <b>Nhiệm vụ Poker</b> để nhận cả Chip lẫn <b>Vàng</b> dùng chung toàn LUMA Plaza.</p></div>`;
      return;
    }
    b.innerHTML = `<div class="rlCard"><b>Mục tiêu Texas Hold'em</b><p>Mỗi người nhận <b>2 lá bài riêng</b> (chỉ mình thấy), kết hợp với <b>5 lá bài chung</b> giữa bàn để ghép ra bộ <b>5 lá mạnh nhất</b> — hoặc tố khiến đối thủ bỏ bài để thắng pot.</p></div>
      <div class="rlCard"><b>4 vòng trong một ván</b><div class="rlSteps">
        <div><em>Pre-Flop</em><span>Đặt mù nhỏ (SB) &amp; mù lớn (BB), chia 2 lá úp cho mỗi ghế rồi cược vòng 1.</span></div>
        <div><em>Flop</em><span>Lật 3 lá bài chung đầu tiên giữa bàn, bắt đầu vòng cược 2.</span></div>
        <div><em>Turn</em><span>Lật thêm lá chung thứ 4, cược vòng 3.</span></div>
        <div><em>River</em><span>Lật lá chung thứ 5, cược vòng cuối rồi lật bài so tay (Showdown).</span></div>
      </div></div>
      <div class="rlCard"><b>4 hành động chính</b><div class="rlActs">
        <div><strong class="aFold">BỎ BÀI (Fold)</strong><small>Rút khỏi ván, mất phần chip đã cược vào pot.</small></div>
        <div><strong class="aCheck">XEM (Check)</strong><small>Chuyển lượt không thêm chip khi chưa ai tố.</small></div>
        <div><strong class="aCall">THEO (Call)</strong><small>Bỏ thêm chip bằng mức cược cao nhất hiện tại.</small></div>
        <div><strong class="aRaise">TỐ / ALL-IN</strong><small>Tăng mức cược hoặc đẩy hết toàn bộ chip trên bàn.</small></div>
      </div></div>`;
  }
  if ($('evRules')) {
    $('evRules').onclick = () => { S('open'); renderRules('basic'); LP.open('rulesModal'); };
    $('rlTabs').querySelectorAll('button').forEach(x => x.onclick = () => { S('tap'); renderRules(x.dataset.rt); });
    if ($('rlTut')) $('rlTut').onclick = () => { S('tap'); LP.close('rulesModal'); G.hocTuLuat = true; G.startTut && G.startTut(0); };
    $('rlX').onclick = $('rlClose').onclick = () => { S('tap'); LP.close('rulesModal'); };
    $('rulesModal').addEventListener('click', e => { if (e.target.id === 'rulesModal') LP.close('rulesModal'); });
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(); });
  setTimeout(() => { if (on()) pull(); }, 1500);

  G.gold = {
    have: () => W().gold || 0,
    spend(n, why) { const e = ECO.spendGold(W(), n); if (e) return false; A.saveW(); A.paintLobby(); return true; }
  };

  let veMon = null;      // bảng Vàng mở vì thiếu Vàng khi mua: đóng lại thì về đúng món đang xem
  function open(reason) {
    if ($('goldP')) $('goldP').remove(); else veMon = null;
    const w = W();
    const packs = ECO.EXCHANGE.map(x => `<button class="gx${w.gold >= x.gold ? '' : ' poor'}" data-x="${x.id}"><span><i class="goldI"></i>${x.gold}</span><em>→</em><b><i class="chipI"></i>${fmt(x.chips)}</b></button>`).join('');
    const left = Math.max(0, ECO.SELL_DAY - sold());
    const sells = ECO.SELL.map(x => `<button class="gx${w.chips >= x.chips && left >= x.gold ? '' : ' poor'}" data-sell="${x.id}"><span><i class="chipI"></i>${fmt(x.chips)}</span><em>→</em><b><i class="goldI"></i>${x.gold}</b></button>`).join('');
    const p = A.panel(`<button class="px" id="gpX" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button>
      <h2><i class="goldI big"></i> Vàng</h2>
      ${reason ? `<p class="gwhy">${A.esc(reason)}</p>` : ''}
      <div class="gbal"><i class="goldI"></i><b>${fmt(w.gold || 0)}</b><small>vàng</small></div>
      <p class="gsub">Vàng dùng mua đồ trang trí, AI Tool VIP, hoặc đổi ra chip.</p>
      <h3>Đổi vàng ra chip</h3><div class="gxs">${packs}</div>
      <h3>Đổi chip ra vàng</h3><p class="gsub">Phí 10%, hôm nay còn đổi được ${left} vàng</p><div class="gxs">${sells}</div>
      <h3>Kiếm thêm vàng</h3>
      <div class="gway"><i class="goldI"></i><div><b>Nhiệm vụ &amp; Thành tích Poker</b><small>Chơi ván, thắng pot và vào top Sit &amp; Go để nhận thêm vàng ngay trong Poker</small></div></div>
      <button class="gway plaza" id="gpPlaza"><i class="plz"></i><div><b>Ra sảnh LUMA Plaza</b><small>Điểm danh 7 ngày, đăng nhập Google &amp; khám phá các game khác</small></div></button>`);
    p.id = 'goldP'; p.classList.add('goldP'); S('open');
    $('gpX').onclick = () => { p.remove(); S('tap'); const ve = veMon; veMon = null; if (ve) ve(); };
    p.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => {
      const id = b.dataset.x, x = ECO.EXCHANGE.find(e => e.id === id);
      if (on()) {
        b.disabled = true;
        const r = await op('exchange', { id });
        if (!r.offline) {
          if (!r.ok) { b.disabled = false; LP.toast(r.err); return; }
          S('coin'); LP.buzz('mid'); if (window.FX && FX.coins) FX.coins(225, 450, 20);
          LP.toast(`Đã đổi ${x.gold} vàng → ${fmt(x.chips)} chip`); open(); return;
        }
        b.disabled = false;
      }
      const e = ECO.exchange(W(), id);
      if (e) { LP.toast(e); return; }
      A.saveW(); S('coin'); LP.buzz('mid'); if (window.FX && FX.coins) FX.coins(225, 450, 20);
      LP.toast(`Đã đổi ${x.gold} vàng → ${fmt(x.chips)} chip`); A.paintLobby(); open();
    });
    p.querySelectorAll('[data-sell]').forEach(b => b.onclick = async () => {
      const x = ECO.SELL.find(e => e.id === b.dataset.sell), thu = ECO.sellChips({ chips: W().chips, gold: 0 }, x.id, sold());
      if (thu) { LP.toast(thu); return; }                                    // thiếu chip (không tính chip trên bàn) hoặc hết lượt hôm nay
      if (!await LumaConfirm.ask({ kicker: 'ĐỔI CHIP → VÀNG', title: `+${x.gold} Vàng`, lines: ['Đã gồm phí 10%.'], cost: x.chips, gold: W().chips, currency: 'chip', okText: 'ĐỔI NGAY' })) return;
      b.disabled = true;
      if (on()) {                                                            // đã đăng nhập: chỉ máy chủ được đổi, mất mạng thì thôi. Đẩy phần vừa thắng lên trước kẻo bị số máy chủ đè
        const r = await push() ? await op('sell', { id: x.id }) : { offline: true };
        b.disabled = false;
        if (!r.ok) { LP.toast(r.offline ? 'Chưa nối được máy chủ.' : r.err); if (!r.offline && p.isConnected) open(); return; }
      } else {
        const e = ECO.sellChips(W(), x.id, sold());
        b.disabled = false;
        if (e) { LP.toast(e); return; }
        soldSet(sold() + x.gold); A.saveW(); A.paintLobby();
      }
      S('coin'); LP.buzz('mid'); if (window.FX && FX.coins) FX.coins(225, 450, 20);
      LP.toast(`Đã đổi ${fmt(x.chips)} chip → ${x.gold} vàng`); if (p.isConnected) open();
    });
    $('gpPlaza').onclick = goPlaza;
  }
  // hé lộ LUMA Plaza (bản đầu: giới thiệu, các game khác sắp mở)
  function plaza(p) {
    S('rare'); LP.buzz('mid');
    p.innerHTML = `<button class="px" id="gpX2" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button>
      <div class="plzHead"><small>Bạn vừa tìm ra</small><h2>LUMA PLAZA</h2></div>
      <p class="gsub">Bàn poker này chỉ là một góc nhỏ. Bước ra ngoài là cả một khu vui chơi: nông trại, đấu trường, phiêu lưu… Mỗi nơi đều kiếm được <b>vàng</b>, và vàng mang về đây đổi ra chip.</p>
      <div class="plzGrid"><div><b>Poker</b><small>Bạn đang ở đây</small></div><div class="soon"><b>Nông trại</b><small>Sắp mở</small></div><div class="soon"><b>Đấu trường</b><small>Sắp mở</small></div><div class="soon"><b>Phiêu lưu</b><small>Sắp mở</small></div></div>
      <p class="gsub">Cửa vào LUMA Plaza sắp mở. Giữ bí mật nhé!</p>
      <div class="btns"><button class="gold" id="gpBack">Về bảng Vàng</button></div>`;
    LP.ls.set('lpPlazaSeen', '1');
    $('gpX2').onclick = () => { p.remove(); S('tap'); };
    $('gpBack').onclick = () => { S('tap'); open(); };
  }
  G.openGold = open;
  // thiếu vàng ở đâu đó (mua trang trí, VIP): mở bảng với lý do
  G.needGold = (msg, ve) => { open((msg || 'Không đủ vàng') + '. Xem cách kiếm thêm bên dưới.'); veMon = ve || null; };
  $('lGold').onclick = e => { e.stopPropagation(); S('tap'); open(); };

  // ví cũ có Ngọc: báo một lần đã đổi sang chip
  setTimeout(() => {
    const w = W(); if (!w.gemsMoved) return;
    LP.toast(`Ngọc đã được đổi sang chip: ${w.gemsMoved.gems} ngọc → +${fmt(w.gemsMoved.chips)} chip`);
    delete w.gemsMoved; A.saveW();
  }, 2500);
})();
