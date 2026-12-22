/* LUMA POKER — chat trong bàn (online) + nút gọi thoại qua Messenger/Zalo của bạn bè.
 * Tin lưu ở máy chủ (60 tin gần nhất của bàn), vào bàn là tải lại lịch sử. Chỉ hiện khi đang chơi online.
 * Gọi thoại: không tự làm voice; mở Messenger/Zalo của bạn bè (họ nhập ở Hồ sơ Plaza) để gọi bằng kênh của họ. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), stage = $('stage'); if (!stage) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const QUICK = ['👍', '😂', 'GG', 'Hay quá!', 'Nhanh lên nào', '🔥'];
  let log = [], open = false, unread = 0, lastShown = 0, stripT = 0, friends = null;
  const key = m => m.at + ':' + m.seat;
  const css = document.createElement('style');
  css.textContent = `#chHistB{position:relative;width:40px;height:40px;border:0;background:none;color:#ffe28a;place-items:center;padding:0}
#chHistB svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#chHistB i{position:absolute;top:-3px;right:-3px;min-width:18px;height:18px;border-radius:9px;background:#e8344f;color:#fff;font:800 11px/18px sans-serif;text-align:center;font-style:normal;padding:0 4px}
#chStrip{position:absolute;left:58px;right:12px;bottom:246px;z-index:60;padding:8px 12px;border-radius:14px;background:rgba(8,22,48,.9);border:1px solid rgba(242,187,72,.5);color:#fff3d6;font:600 13px/1.3 sans-serif;pointer-events:none;opacity:0;transition:opacity .25s;max-height:44px;overflow:hidden}
#chStrip.on{opacity:1}#chStrip b{color:#ffe28a}
#chPan{position:absolute;left:0;right:0;bottom:0;z-index:70;display:none;flex-direction:column;gap:8px;padding:12px 12px calc(12px + env(safe-area-inset-bottom,0px));border-radius:20px 20px 0 0;background:linear-gradient(180deg,rgba(14,34,74,.98),rgba(6,16,36,.99));border-top:1.5px solid rgba(242,187,72,.7);max-height:62%}
#chPan.on{display:flex}
#chPan .hd{display:flex;align-items:center;gap:8px}#chPan .hd b{flex:1;font:800 15px sans-serif;color:#ffe28a}
#chPan .hd button{width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#ffe28a;font-size:22px;padding:0;display:grid;place-items:center}
#chPan .hd svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#chLg{flex:1;min-height:120px;max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:6px}
#chLg div{font:600 14px/1.35 sans-serif;color:#e8f0ff;word-break:break-word}#chLg div b{color:#ffe28a;margin-right:6px}#chLg div.me b{color:#8fe6a8}
#chQ{display:flex;gap:6px;overflow-x:auto}#chQ button{flex:none;min-height:40px;padding:0 14px;border-radius:20px;border:1px solid rgba(242,187,72,.5);background:rgba(255,255,255,.06);color:#fff3d6;font:700 14px sans-serif}
#chF{display:flex;gap:8px}#chF input{flex:1;min-width:0;min-height:46px;padding:0 14px;border-radius:23px;border:1.5px solid rgba(242,187,72,.5);background:rgba(0,0,0,.4);color:#fff;font:600 16px sans-serif}
#chF button{width:46px;height:46px;border-radius:50%;border:0;background:linear-gradient(180deg,#f2c25a,#c98c24);color:#2a1604;font-size:20px;padding:0}
#chCall{display:flex;flex-direction:column;gap:6px}#chCall a{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border-radius:12px;text-decoration:none;color:#fff3d6;background:rgba(255,255,255,.06);font:700 14px sans-serif}
#chCall a span{flex:1}#chCall a em{font-style:normal;padding:6px 12px;border-radius:14px;background:linear-gradient(180deg,#8fe6a8,#35b96a);color:#2a1604;font-size:13px}`;
  document.head.appendChild(css);
  const IC = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>', PH = '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';
  const ctabs = document.querySelector('#chatP .ctabs');
  const btn = document.createElement('button'); btn.id = 'chHistB'; btn.type = 'button'; btn.dataset.c = 'hist'; btn.setAttribute('aria-label', 'Lịch sử chat bàn'); btn.innerHTML = IC + '<i hidden></i>';
  btn.style.display = 'none'; if (ctabs) ctabs.insertBefore(btn, ctabs.querySelector('.px'));
  const strip = document.createElement('div');
  const pan = document.createElement('div'); pan.id = 'chPan';
  pan.innerHTML = `<div class="hd"><b>Chat bàn</b><button type="button" id="chPh" aria-label="Gọi thoại qua Messenger hoặc Zalo">${PH}</button><button type="button" id="chX" aria-label="Đóng">×</button></div>
    <div id="chCall" hidden></div><div id="chLg"></div><div id="chQ">${QUICK.map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form id="chF"><input id="chIn" maxlength="120" autocomplete="off" placeholder="Nhắn cho cả bàn…" enterkeyhint="send"><button type="submit" aria-label="Gửi">➤</button></form>`;
  stage.append(pan);
  const dot = () => { const i = btn.querySelector('i'); i.hidden = !unread; i.textContent = unread > 9 ? '9+' : unread; };
  function paint() {
    const lg = $('chLg'); const near = lg.scrollHeight - lg.scrollTop - lg.clientHeight < 50;
    lg.innerHTML = log.length ? log.map(m => `<div><b>${esc(m.name)}</b>${/^L:\d+$/.test(m.text) ? '😀' : '<span data-noi18n>' + esc(m.text) + '</span>'}</div>`).join('') : '<div style="opacity:.6">Chưa có tin. Gửi lời chào nhé.</div>';
    if (near || open) lg.scrollTop = lg.scrollHeight;
  }
  function add(m, live) {
    if (log.some(x => key(x) === key(m))) return;
    log.push(m); log = log.slice(-60);
    if (!live) return;
    if (open) { paint(); return; }
    unread++; dot();
  }
  G.onChat = (e, quiet) => {
    add({ seat: e.seat, name: e.name, text: e.text, at: e.at }, !quiet);
    if (quiet || !G.sayAt || !G.rotSeat) return;
    const i = G.rotSeat(e.seat); if (i == null || i < 0) return; // bong bóng cạnh ghế người nói
    G.sayAt(i, e.text, /^L:\d+$/.test(e.text) || /^\p{Extended_Pictographic}/u.test(e.text), true);
  };
  G.onChatLog = msgs => { msgs.forEach(m => add(m, false)); paint(); };
  function show(on) {
    open = on; pan.classList.toggle('on', on); if (on) { unread = 0; dot(); strip.classList.remove('on'); paint(); $('chIn').focus({ preventScroll: true }); }
  }
  btn.onclick = e => { e.stopPropagation(); $('chatP').classList.remove('on'); show(!open); }; $('chX').onclick = () => show(false);
  $('chF').onsubmit = e => { e.preventDefault(); const t = $('chIn').value.trim(); if (!t) return; if (G.sendChat && G.sendChat(t)) $('chIn').value = ''; };
  $('chQ').onclick = e => { const b = e.target.closest('button[data-q]'); if (b && G.sendChat) G.sendChat(b.dataset.q); };
  // gọi thoại: danh sách bạn có để lại Messenger/Zalo
  $('chPh').onclick = async () => {
    const box = $('chCall'); if (!box.hidden) { box.hidden = true; return; }
    box.hidden = false; box.innerHTML = '<div style="opacity:.7;font:600 13px sans-serif">Đang tải…</div>';
    try {
      const me = JSON.parse(localStorage.getItem('lpMe') || 'null'); if (!me || !me.c) throw 0;
      const r = await fetch('https://luma-poker.haiduy2405.workers.dev/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: 'me', c: me.c, k: me.k, full: 1, room: null }) }).then(x => x.json());
      friends = (r.friends || []).filter(f => f.ct && (f.ct.m || f.ct.z));
    } catch (e) { friends = []; }
    box.innerHTML = friends.length ? friends.map(f => `<a href="${f.ct.m ? 'https://m.me/' + encodeURIComponent(f.ct.m) : 'https://zalo.me/' + encodeURIComponent(f.ct.z)}" target="_blank" rel="noopener"><span>${esc(f.name)}${f.on ? ' · online' : ''}</span><em>${f.ct.m ? 'Messenger' : 'Zalo'}</em></a>`).join('')
      : '<div style="font:600 13px/1.4 sans-serif;color:#b9c7da">Chưa có bạn nào để lại Messenger/Zalo. Bạn bè nhập ở Hồ sơ trong Plaza.</div>';
  };
  let was = false;
  setInterval(() => {
    const on = G.mode === 'online'; btn.style.display = on ? 'inline-grid' : 'none';
    if (on && !was) { log = []; unread = 0; dot(); if (G.chatLogReq) setTimeout(G.chatLogReq, 800); }
    if (!on && open) show(false);
    was = on;
  }, 1000);
})();
