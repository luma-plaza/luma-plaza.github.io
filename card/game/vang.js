/* LUMA CARD — ví Chip và đồng bộ với máy chủ (VAULT). Card chỉ có Chip; Vàng là của LUMA World (docs/KE-HOACH-TACH-APP.md).
 * - G.srvWallet: khi đăng nhập Google, số Chip giữ trên máy chủ. Mọi lệnh gửi app:'card', máy chủ chỉ đụng Chip.
 *   + Mua đồ, bộ, VIP đi thẳng qua POST /wallet. Chip thắng thua ở bàn bot, nhiệm vụ, két chip, mini-game báo lên bằng op 'sync', có trần mỗi ngày.
 *   + Bàn online (game/online.js) dùng chung VAULT qua TableRoom DO.
 * - Hai khóa lpSharedWallet, lpSrvW dùng chung với World trên cùng máy: chỉ ghi phần chips, giữ nguyên gold đang có.
 * - G.needChip(lý do, về đâu): bảng "Kiếm thêm Chip" khi thiếu Chip. Bảng Luật chơi cũng ở tệp này. */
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
  const docK = () => { try { return JSON.parse(LP.ls.get(BASE_K) || 'null') || {}; } catch (e) { return {}; } };
  const getBase = () => { const o = docK(); return typeof o.chips === 'number' ? o : null; };
  const setBase = chips => LP.ls.set(BASE_K, JSON.stringify(Object.assign(docK(), { chips: Math.max(0, Math.floor(chips)) })));      // giữ mốc Vàng của World
  const tong = () => W().chips + offlineStack();
  let luc = null;        // số Chip lúc gửi lệnh: thắng thua trong khi chờ mạng được giữ lại, lượt sau báo tiếp
  function apply(res) {
    if (!res || typeof res.chips !== 'number') return;
    const c = Math.max(0, Math.floor(res.chips)), them = luc === null ? 0 : tong() - luc;
    W().chips = Math.max(0, c + them - offlineStack());
    if (them) schedule();
    setBase(c);
    A.saveW(true); // lưu không gọi ngược lại schedule()
    A.paintLobby();
  }
  async function req(method, body) {
    luc = tong();
    const r = await fetch(LP.cfg.api + '/wallet', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
      body: body ? JSON.stringify(Object.assign({ app: 'card' }, body)) : undefined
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
      if (!(d.sC || d.seeded)) {
        const s = await req('POST', { op: 'sync', seedChips: tong() });
        if (s.ok) apply(s.data);
        return s.ok;
      }
      const b = getBase();
      if (b && tong() !== b.chips) {
        const s = await req('POST', { op: 'sync', dChips: tong() - b.chips });
        if (s.ok) { apply(s.data); warnCap(s.data); }
        return s.ok;
      }
      apply(d);
      return true;
    } catch (e) { return false; }
    finally { busy = false; }
  }
  function warnCap(d) {
    if (d && d.capped && d.capped.chips > 0) LP.toast('Đã đạt trần nhận chip từ chơi offline hôm nay.');
  }
  async function push() {
    clearTimeout(pushT); pushT = 0;
    if (!on() || busy) return false;
    const b = getBase();
    if (!b) return pull();
    const dChips = tong() - b.chips;
    if (dChips === 0) return true;
    busy = true;
    try {
      const r = await req('POST', { op: 'sync', dChips });
      if (r.ok) { apply(r.data); warnCap(r.data); return true; }
      return false;
    } catch (e) { return false; }
    finally { busy = false; }
  }
  async function op(name, extra) {
    for (let i = 0; busy && i < 60; i++) await new Promise(r => setTimeout(r, 100));      // lượt đồng bộ trước chưa xong thì đợi
    if (!on() || !await push() || busy) return { ok: false, offline: true };              // đẩy Chip vừa thắng lên trước, kẻo máy chủ báo thiếu
    busy = true;
    try {
      const r = await req('POST', Object.assign({ op: name }, extra || {}));
      if (r.data && typeof r.data.chips === 'number') apply(r.data);
      if (r.ok) return { ok: true, data: r.data };
      return { ok: false, err: r.data && r.data.err || 'Không thực hiện được.' };
    } catch (e) { return { ok: false, offline: true }; }
    finally { busy = false; }
  }
  function schedule() { if (!on()) return; clearTimeout(pushT); pushT = setTimeout(push, 1500); }
  function clear() { clearTimeout(pushT); pushT = 0; const o = docK(); delete o.chips; if (typeof o.gold === 'number') LP.ls.set(BASE_K, JSON.stringify(o)); else LP.ls.del(BASE_K); }

  G.srvWallet = { on, token, pull, push, op, apply, schedule, clear };

  // ---------- bảng Luật chơi Poker (nút #evRules trên sảnh) ----------
  const RL_HANDS = [
    ['Thùng phá sảnh Hoàng gia', '10–J–Q–K–A cùng chất (mạnh nhất)', [['A','♠'],['K','♠'],['Q','♠'],['J','♠'],['10','♠']]],
    ['Thùng phá sảnh', '5 lá liên tiếp cùng một chất', [['9','♥'],['8','♥'],['7','♥'],['6','♥'],['5','♥']]],
    ['Tứ quý', '4 lá cùng hạng + 1 lá lẻ', [['K','♠'],['K','♥'],['K','♦'],['K','♣'],['9','♠']]],
    ['Cù lũ', '1 bộ ba kết hợp với 1 đôi', [['Q','♠'],['Q','♥'],['Q','♦'],['8','♣'],['8','♠']]],
    ['Thùng', '5 lá cùng chất (không cần liên tiếp)', [['A','♦'],['J','♦'],['9','♦'],['5','♦'],['2','♦']]],
    ['Sảnh', '5 lá liên tiếp khác chất', [['10','♠'],['9','♦'],['8','♣'],['7','♥'],['6','♠']]],
    ['Sám cô (bộ ba)', '3 lá cùng hạng + 2 lá lẻ', [['J','♠'],['J','♥'],['J','♦'],['7','♣'],['3','♠']]],
    ['Thú (hai đôi)', '2 cặp bài giống số khác nhau', [['A','♠'],['A','♦'],['9','♣'],['9','♥'],['K','♠']]],
    ['Đôi', '1 cặp bài giống số', [['10','♥'],['10','♣'],['A','♠'],['7','♦'],['4','♠']]],
    ['Mậu thầu', 'Không tạo bộ nào · so lá cao nhất', [['A','♠'],['Q','♦'],['9','♣'],['6','♥'],['2','♠']]]
  ];
  const rlCard = ([r, s]) => `<span class="rlC${s === '♥' || s === '♦' ? ' red' : ''}">${r}<i>${s}</i></span>`;
  // lộ trình học: 3 chặng, 8 bài (core/hd.js); chạm bài nào học bài đó
  function veHoc(b) {
    const HD = LP_HD, da = G.hoc.da(), ke = G.hoc.ke(), gy = G.hoc.goiY();
    b.innerHTML = `<p class="hocSo"><b data-noi18n>${G.hoc.so()}/${HD.LESSONS.length}</b> <span>bài đã học</span></p>` + HD.CHANG.map((c, k) => `<h3 class="hocC">${c}</h3>` + HD.LESSONS.map((L, i) => L.chang !== k ? '' :
      `<button type="button" class="hocB${da[L.id] ? ' da' : i === ke ? ' ke' : ''}" data-hoc="${i}"><i data-noi18n>${da[L.id] ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : i + 1}</i><span><b>${L.title}</b><small>${L.id === gy && !da[L.id] ? 'Nên học: bạn hay trả lời sai phần này' : L.goal}</small></span></button>`).join('')).join('');
    b.querySelectorAll('[data-hoc]').forEach(x => x.onclick = () => hocBai(+x.dataset.hoc));
  }
  const hocBai = i => { S('tap'); LP.close('rulesModal'); G.hocTuLuat = true; G.startTut(i); };
  const nutHoc = () => { const k = G.hoc.ke(); $('rlTut').textContent = k < 0 ? 'Học lại từ đầu' : G.hoc.so() ? 'Học tiếp' : 'Bắt đầu học'; };
  G.moHoc = () => { renderRules('hoc'); nutHoc(); LP.open('rulesModal'); };
  function renderRules(tab) {
    const b = $('rlBody'); if (!b) return;
    $('rlTabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.rt === tab)); b.scrollTop = 0;
    if (tab === 'hoc') return veHoc(b);
    if (tab === 'hands') {
      b.innerHTML = RL_HANDS.map((h, i) => `<div class="rlHand"><span class="rhN">${i + 1}</span><div class="rhL"><b>${h[0]}</b><small>${h[1]}</small></div><div class="rlCards">${h[2].map(rlCard).join('')}</div></div>`).join('');
      return;
    }
    if (tab === 'modes') {
      b.innerHTML = `<div class="rlCard"><b>Hold'em (Bàn thường)</b><p>Chọn phòng theo mức cược (SB/BB), mua vào 40–100 BB từ ví chip. Rời bàn nhận lại toàn bộ chip đang có trên bàn.</p></div>
        <div class="rlCard"><b>Sit &amp; Go (Giải nhanh)</b><p>2–9 người, đóng phí 1 lần để nhận 1.500 chip giải. Blind tăng dần, ai hết chip bị loại. 2–3 người nhất ăn hết; 4–6 người chia 65/35%; 7–9 người chia 50/30/20%.</p></div>
        <div class="rlCard"><b>Mời người chơi &amp; Mời bạn bè</b><p>Vào phòng là được xếp vào một bàn đang chơi. Chạm vào bất kỳ ghế trống nào để mời thêm người chơi hoặc lấy mã 6 chữ / mời thẳng từ danh sách <b>Bạn bè</b>.</p></div>
        <div class="rlCard"><b>AI Tool &amp; Kiếm Chip</b><p>Bật <b>AI Tool</b> trong bàn để xem tỉ lệ thắng, pot odds và chấm lại từng quyết định (miễn phí 10 ván/ngày). Làm <b>Nhiệm vụ</b>, điểm danh, mở két chip để có thêm Chip. Chip ảo, không mua bằng tiền thật, không đổi ra tiền hay quà.</p></div>`;
      return;
    }
    b.innerHTML = `<div class="rlCard"><b>Mục tiêu Texas Hold'em</b><p>Mỗi người nhận <b>2 lá bài riêng</b> (chỉ mình thấy), kết hợp với <b>5 lá bài chung</b> giữa bàn để ghép ra bộ <b>5 lá mạnh nhất</b> — hoặc tố khiến đối thủ bỏ bài để thắng pot.</p></div>
      <div class="rlCard"><b>4 vòng trong một ván</b><div class="rlSteps">
        <div><em>Pre-Flop</em><span>Đặt blind nhỏ và blind lớn, chia 2 lá úp cho mỗi ghế rồi cược vòng 1.</span></div>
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
    $('evRules').onclick = () => { S('open'); G.moHoc(); };
    $('rlTabs').querySelectorAll('button').forEach(x => x.onclick = () => { S('tap'); renderRules(x.dataset.rt); });
    if ($('setHd')) $('setHd').onclick = () => { LP.close('settings'); $('evRules').click(); };
    if ($('rlTut')) $('rlTut').onclick = () => hocBai(Math.max(0, G.hoc.ke()));
    $('rlX').onclick = $('rlClose').onclick = () => { S('tap'); LP.close('rulesModal'); };
    $('rulesModal').addEventListener('click', e => { if (e.target.id === 'rulesModal') LP.close('rulesModal'); });
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(); });
  setTimeout(() => { if (on()) pull(); }, 1500);

  let veMon = null;      // bảng mở vì thiếu Chip khi mua: đóng lại thì về đúng món đang xem
  function kiem(reason) {
    if ($('chipP')) $('chipP').remove(); else veMon = null;
    const w = W(), nay = A.today(), left = ECO.chestLeft(w, Date.now()), nv = G.nvReady ? G.nvReady() : 0;
    const DUONG = [
      ['chest', 'chest', 'Két chip', left ? 'Mở lại sau ' + Math.ceil(left / 60000) + ' phút' : 'Mở được ngay', !left, () => $('evChest').click()],
      ['check', 'calendar', 'Điểm danh', w.login.day === nay ? 'Hôm nay đã nhận' : 'Quà hôm nay đang chờ', w.login.day !== nay, () => G.showCheckin()],
      ['quest', 'scroll', 'Nhiệm vụ', nv ? nv + ' việc chờ nhận' : 'Việc ngày và thành tích', nv > 0, () => document.querySelector('#ltabs [data-pg=Quest]').click()],
      ['scen', 'gift', 'Tình huống', 'Trả lời 5 câu mỗi ngày', false, () => $('evEvent').click()]];
    const p = A.panel(`<button class="px" id="cpX" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button>
      <h2>Kiếm thêm Chip</h2>${reason ? `<p class="cpWhy">${A.esc(reason)}</p>` : ''}
      <div class="cpBal"><i class="chipI"></i><b data-noi18n>${w.chips.toLocaleString()}</b></div>
      ${DUONG.map((d, i) => `<button type="button" class="cpDuong${d[4] ? ' co' : ''}" data-i="${i}"><i style="background-image:url(img/i6-${d[1]}.webp)"></i><span><b>${d[2]}</b><small>${d[3]}</small></span><em aria-hidden="true">›</em></button>`).join('')}
      <p class="cpNote">Chip ảo, chỉ để chơi. Không bán, không đổi ra tiền.</p>`);
    p.id = 'chipP'; S('open');
    const dong = () => { p.remove(); const ve = veMon; veMon = null; return ve; };
    $('cpX').onclick = () => { S('tap'); const ve = dong(); if (ve) ve(); };
    p.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { dong(); DUONG[+b.dataset.i][5](); });
  }
  G.kiemChip = kiem;
  G.needChip = (msg, ve) => { kiem(msg); veMon = ve || null; };

  // ví cũ có Ngọc: báo một lần đã đổi sang chip
  setTimeout(() => {
    const w = W(); if (!w.gemsMoved) return;
    LP.toast(`Ngọc đã được đổi sang chip: ${w.gemsMoved.gems} ngọc → +${fmt(w.gemsMoved.chips)} chip`);
    delete w.gemsMoved; A.saveW();
  }, 2500);
})();
