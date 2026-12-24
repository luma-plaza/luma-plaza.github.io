/* LUMA POKER — thẻ người chơi: chạm vào ai ở bàn thì thấy ví (Chip, Vàng) của CHÍNH người đó, kết bạn, và nhắn riêng nếu đã là bạn.
 * Bàn online: hỏi máy chủ {t:'who', seat}; máy chủ chỉ đưa mã bạn khi hai bên đã là bạn. Kết bạn: {t:'friend', seat}.
 * Máy này tự giới thiệu {t:'me', c, k, w:[chip, vàng]} khi vào bàn và khi ví đổi (k chỉ để máy chủ kiểm mã bạn là của mình).
 * Bàn thường: người chơi máy có ví cố định theo tên (core/nguoi.js), lời kết bạn chỉ nhớ tới khi tắt app. */
(function () {
  'use strict';
  if (window.LumaXem) return;                                // khung xem bạn chơi
  const A = G.api, S = n => A.S(n), fmt = A.fmt, NG = window.LP_NGUOI, card = document.getElementById('thrCard');
  const daMoi = new Set(); let ghe = -1, gui = '';
  const on = () => G.mode === 'online' && G.online;

  function gioiThieu(moi) {
    if (!on()) return; let m = null; try { m = JSON.parse(LP.ls.get('lpMe') || 'null'); } catch (e) {}
    const w = A.W(), x = { t: 'me', c: (m && m.c) || '', k: (m && m.c && m.k) || '', w: [Math.max(0, Math.floor(w.chips) || 0), Math.max(0, Math.floor(w.gold) || 0)] }, s = JSON.stringify(x);
    if (moi || s !== gui) { if (G.onlineGui(x)) gui = s; }
  }
  G.onOnlineOpen = () => gioiThieu(true);
  setInterval(() => gioiThieu(false), 10000);

  const NUT = { no: ['Kết bạn', 'add'], sent: ['Đã gửi lời kết bạn', ''], in: ['Đồng ý kết bạn', 'add'], yes: ['Nhắn riêng', 'chat'] };
  const HINH = { add: '<path d="M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c0-3.6 3-6 7-6 1.6 0 3 .4 4.2 1M18 14v6M15 17h6"/>', chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>' };
  function ve(d) {
    if (card.hidden || ghe < 0) return; const o = card.querySelector('.whoW'), b = card.querySelector('.whoB'); if (!o || !b) return;
    o.innerHTML = `<span><i class="chipI"></i>${d.w ? fmt(d.w[0]) : '…'}</span><span><i class="goldI"></i>${d.w ? fmt(d.w[1]) : '…'}</span>`;
    const n = NUT[d.f]; b.innerHTML = '';
    if (!n) return;
    const e = document.createElement('button'); e.type = 'button'; e.className = 'whoN'; e.disabled = !n[1];
    e.innerHTML = (n[1] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HINH[n[1]]}</svg>` : '') + `<span>${n[0]}</span>`;
    e.onclick = ev => {
      ev.stopPropagation(); S('tap');
      if (n[1] === 'chat') { G.closeThrow(); LumaFriendsLive.api.chat(d.c); return; }
      e.disabled = true;
      if (on()) { if (!G.onlineGui({ t: 'friend', seat: G.onlineSeat(ghe) })) e.disabled = false; }
      else { daMoi.add(G.people[ghe].name); LP.toast('Đã gửi lời kết bạn.'); ve(Object.assign({}, d, { f: 'sent' })); }
    };
    b.appendChild(e);
  }
  // nem.js gọi sau khi vẽ thẻ
  G.whoCard = i => {
    ghe = i; const p = G.people[i];
    if (on()) { ve({}); gioiThieu(false); G.onlineGui({ t: 'who', seat: G.onlineSeat(i) }); }
    else ve({ w: NG.wallet(p.name, (G.T && G.T.bb) || 100), f: daMoi.has(p.name) ? 'sent' : 'no' });
  };
  // báo xấu một người ở bàn online: máy chủ ghi kèm 5 câu gần nhất họ nói ở bàn. Gửi xong thì tắt luôn chat và đồ ném của họ
  let xau = null;
  G.baoXau = async i => {
    const p = G.people[i], t = G.T && G.T.seats[i], id = t && t.id; if (!on() || !p || !t) return;
    const ly = await LumaBaoXau.hoi({ ten: p.name, kem: 'LUMA Lab nhận tên người này, lý do và tối đa 5 câu gần nhất họ nói ở bàn.' }); if (!ly) return;
    const s = G.T && G.T.seats[i]; if (!on() || !s || s.id !== id) return LP.toast('Người này đã rời bàn.');
    xau = p; if (!G.onlineGui({ t: 'bao', seat: G.onlineSeat(i), ly })) LP.toast('Chưa gửi được, thử lại nhé.');
  };
  G.onBao = () => { if (xau) G.imNguoi(xau); xau = null; LP.toast('Đã gửi báo xấu, và đã tắt chat, đồ ném của người này.'); };
  // online.js chuyển tin của máy chủ sang (m.seat đã xoay theo bàn mình)
  G.onWho = m => {
    if (m.t === 'who') {
      if (m.done) { LP.toast(m.f === 'yes' ? 'Đã thành bạn bè.' : 'Đã gửi lời kết bạn.'); if (G.friends) G.friends.poll(); }
      const p = G.T && G.T.seats[m.seat]; if (m.seat === ghe && p && p.id === m.pub) ve(m);     // ghế vừa đổi người thì bỏ
    } else if (m.t === 'fr') {                                                                        // có người vừa kết bạn với mình
      const p = G.people[m.seat]; if (!p) return; S('open'); const dangMo = !card.hidden && ghe === m.seat;
      if (m.f === 'yes' || !dangMo) LP.toast(m.f === 'yes' ? p.name + ' và bạn đã thành bạn bè.' : p.name + ' muốn kết bạn. Chạm vào ảnh để đồng ý.');
      if (G.friends) G.friends.poll(); if (dangMo) G.whoCard(ghe);
    }
  };
  G.whoErr = () => { if (!card.hidden && ghe >= 0) { const b = card.querySelector('.whoN'); if (b && b.disabled) G.whoCard(ghe); } };
})();
