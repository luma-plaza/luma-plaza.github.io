/* Tìm biểu tượng CHƯA có thông tin khi nhấn giữ (kit/hold-tip.js). Chạy trong trang đang mở:
 *   eval(await (await fetch('/tools/audit-tip.js',{cache:'reload'})).text())
 * Chạy ở từng màn (màn chờ, đang chơi, từng bảng). Biểu tượng nằm cạnh chữ trong cùng nút thì không tính. */
(function () {
  if (!window.LpTip) return 'TRANG NÀY CHƯA NẠP kit/hold-tip.js';
  const out = new Set(), ok = new Set();
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && !e.closest('[hidden]') && r.bottom > 0 && r.top < innerHeight; };
  const name = e => e.nodeName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : '');
  const chu = e => /[\p{L}]{2,}/u.test(e.textContent || '');
  const list = [...document.querySelectorAll('svg,img,i,.ico,[class*=ic],button')].filter(e => !e.parentElement.closest('svg') && vis(e));
  for (const e of list) {
    if (e.nodeName === 'BUTTON' && (chu(e) || !(e.textContent.trim() || e.querySelector('svg,img,i')))) continue;
    if (e.nodeName === 'I' && !e.textContent.trim() && getComputedStyle(e).backgroundImage === 'none' && !e.querySelector('svg,img')) continue;
    if (e.nodeName !== 'BUTTON' && chu(e)) continue;
    const t = LpTip.tim(e); if (t) { ok.add(t.ten + (t.moTa ? ' — ' + t.moTa : '')); continue; }
    const p = e.closest('button,a,label,summary,[role=button]') || e.parentElement; if (e.nodeName !== 'BUTTON' && p && chu(p)) continue;
    out.add(name(e) + ' < ' + name(e.parentElement) + (e.nodeName === 'IMG' ? ' ' + (e.getAttribute('src') || '').slice(-30) : ''));
  }
  return (out.size ? 'THIẾU ' + out.size + ':\n' + [...out].join('\n') : 'ĐỦ THÔNG TIN') + '\n--- có (' + ok.size + '):\n' + [...ok].join('\n');
})();
