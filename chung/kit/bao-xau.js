/* Báo xấu và chặn người, dùng chung cho Bạn bè, nhắn tin (Plaza) và bàn Card. Hộp là LumaConfirm nên Back, bàn phím, tai thỏ như mọi hộp hỏi khác.
   LumaBaoXau.hoi({ten, kem, chan}) → Promise<'' thôi | 'chan' chỉ chặn | mã lý do>   (kem: câu nói rõ gửi kèm gì; chan: có nút "Chỉ chặn, không báo xấu")
   LumaBaoXau.chan(ten, tieuDe) → Promise<boolean>   hỏi trước khi chặn, nút vàng là giữ lại
   LumaBaoXau.banBe({call, toast, code, ten, i, chan}) → Promise<boolean>   trọn việc với một người trong danh sách bạn: báo xấu (i: mã tin) rồi hỏi có chặn không; true = đã chặn
   LumaBaoXau.chanLuon({call, toast, code, ten}) → Promise<boolean>   Mã lý do khớp LY ở server/src/friends.js. */
(function () {
  'use strict';
  const LY = [['quayroi', 'Quấy rối, xúc phạm'], ['tinhduc', 'Nội dung tình dục'], ['luadao', 'Lừa đảo, xin tài khoản'], ['spam', 'Gửi rác, quảng cáo'], ['ten', 'Tên phản cảm'], ['khac', 'Lý do khác']], MANG = 'Chưa nối được máy chủ, thử lại nhé.';
  const css = document.createElement('style');
  css.textContent = `.bxL{display:grid;width:100%;margin:2px 0 4px}
html body .cfm .bxL button:not(#_#_#_#_#_#_#_){display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:0 6px;background:none!important;border:0!important;box-shadow:none!important;color:#e8e2d4!important;font:600 15px/1.2 var(--font,"Be Vietnam Pro",sans-serif)!important;text-align:left;text-transform:none;letter-spacing:0;opacity:1}
.bxL button::before{content:""!important;position:static!important;flex:none;width:18px!important;height:18px!important;border-radius:50%;background:none!important;box-shadow:inset 0 0 0 2px #b9a26a!important;opacity:1!important}
html body .cfm .bxL button[aria-checked=true]:not(#_#_#_#_#_#_#_){color:#ffe08c!important;font-weight:800!important}
.bxL button[aria-checked=true]::before{box-shadow:inset 0 0 0 2px #f2bb48,inset 0 0 0 5px #0a1428!important;background:#f2bb48!important}
.cfm .cfmLine:empty{display:none}
.bxL button::after{content:none!important}
html body .cfm .bxC:not(#_#_#_#_#_#_#_){min-height:44px;padding:0 12px;background:none!important;border:0!important;box-shadow:none!important;color:#ffe08c!important;font:700 14px/1.2 var(--font,"Be Vietnam Pro",sans-serif)!important}`;
  document.head.appendChild(css);

  async function hoi(o) {
    let ly = '', chi = false;
    const cho = LumaConfirm.ask({ kicker: 'BÁO XẤU', title: 'Báo xấu ' + o.ten + '?', okText: 'GỬI BÁO XẤU', cancelText: 'THÔI',
      lines: [...(o.kem ? [o.kem] : []), `</p><div class="bxL" role="radiogroup" aria-label="Lý do">${LY.map(l => `<button type="button" role="radio" aria-checked="false" data-ly="${l[0]}">${l[1]}</button>`).join('')}</div>${o.chan ? '<button type="button" class="bxC">Chỉ chặn, không báo xấu</button>' : ''}<p hidden>`] });
    const el = [...document.querySelectorAll('.cfm:not(.out)')].pop(); if (!el || !el.querySelector('.bxL')) return '';       // đang có hộp khác mở
    const ok = el.querySelector('.cfmOk'); ok.disabled = true;
    el.querySelector('.bxL').onclick = e => { const b = e.target.closest('[data-ly]'); if (!b) return; ly = b.dataset.ly; ok.disabled = false; el.querySelectorAll('[data-ly]').forEach(x => x.setAttribute('aria-checked', x === b)); };
    const c = el.querySelector('.bxC'); if (c) c.onclick = () => { chi = true; el.querySelector('.cfmNo').click(); };
    const gui = await cho; return chi ? 'chan' : gui ? ly : '';
  }
  const chan = (ten, tieuDe) => LumaConfirm.ask({ kicker: tieuDe || 'CHẶN NGƯỜI', title: 'Chặn ' + ten + '?', lines: ['Hai bên hết là bạn và tin nhắn giữa hai người bị xóa.', 'Người này không nhắn, không mời và không kết bạn lại được, cũng không được báo là bị chặn.'], okText: 'CHẶN', cancelText: 'KHÔNG CHẶN', giu: true });
  async function lam(o) { const r = await o.call('chan', { who: o.code }); if (!r || r.err) { o.toast(r && r.err || MANG); return false; } o.toast('Đã chặn. Bỏ chặn ở cuối danh sách Bạn bè.'); return true; }
  const chanLuon = async o => await chan(o.ten) && lam(o);
  async function banBe(o) {
    const ly = await hoi({ ten: o.ten, chan: o.chan, kem: o.i ? 'Chỉ tin bạn vừa chọn được gửi cho LUMA Lab, không kèm tin nào khác.' : 'LUMA Lab nhận tên, mã bạn của người này và lý do, không kèm tin nhắn.' });
    if (!ly) return false; if (ly === 'chan') return chanLuon(o);
    const r = await o.call('bao', Object.assign({ who: o.code, ly }, o.i ? { i: o.i } : {})); if (!r || r.err) { o.toast(r && r.err || MANG); return false; }
    return await chan(o.ten, 'ĐÃ GỬI BÁO XẤU') && lam(o);
  }
  window.LumaBaoXau = { hoi, chan, chanLuon, banBe };
})();
