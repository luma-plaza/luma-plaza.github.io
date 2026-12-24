/* LUMA POKER — cài như app (PWA) + thanh web trên máy tính.
 * Điện thoại: nút "Cài app" ở sảnh. Android/Chrome dùng lời mời cài của trình duyệt; iPhone hiện hướng dẫn Chia sẻ → Thêm vào MH chính.
 * Máy tính (màn ngang): thanh trên cùng có logo, Cài vào máy, Google Play / App Store (sắp có), Lưu trang. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const P = window.PWA = { prompt: null };
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  P.standalone = standalone;
  P.canInstall = () => !standalone() && (!!P.prompt || isIOS);
  P.barH = () => (standalone() || innerWidth < innerHeight * .8) ? 0 : 58;

  if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => LP.ranh.then(() => setTimeout(() => navigator.serviceWorker.register('sw.js').catch(() => {}), 2500)));      // cài kho ngoại tuyến sau, khỏi giành mạng với sảnh
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); P.prompt = e; refresh(); });
  addEventListener('appinstalled', () => { P.prompt = null; refresh(); LP.toast('Đã cài LUMA CARD. Mở từ màn hình chính nhé!'); });

  const trongApp = /FBAN|FBAV|Instagram|Zalo|Line\/|MicroMessenger|TikTok|musical_ly/i.test(navigator.userAgent);      // trình duyệt trong app nhắn tin không cài được
  P.install = async function () {
    LP.close('settings');
    if (P.prompt) try { await P.prompt.prompt(); const r = await P.prompt.userChoice; if (r && r.outcome === 'accepted') P.prompt = null; refresh(); return; } catch (e) { P.prompt = null; }      // trình duyệt từ chối mời (đã mời rồi, chưa chạm): chỉ các bước cài tay
    LP.open('installSheet');
  };
  function refresh() {
    document.querySelectorAll('[data-install]').forEach(b => b.hidden = !P.canInstall() && !(!standalone() && b.dataset.install === 'bar'));
    document.body.classList.toggle('hasBar', P.barH() > 0);
  }
  P.refresh = refresh;
  addEventListener('resize', refresh);
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-install]').forEach(b => b.onclick = () => P.install());
    const st = $('wbStore'); if (st) st.querySelectorAll('button').forEach(b => b.onclick = () => LP.toast('Bản ' + b.dataset.s + ' đang làm. Tạm thời bấm "Cài vào máy" để có biểu tượng như app.'));
    if ($('wbMark')) $('wbMark').onclick = () => LP.toast((/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' + D để lưu trang này');
    if ($('isClose')) $('isClose').onclick = () => LP.close('installSheet');
    if ($('isGiu')) $('isGiu').hidden = !isIOS;
    if ($('isSteps')) $('isSteps').innerHTML = (trongApp ? '<li>Đang mở trong app nhắn tin: bấm menu của app đó, chọn <b>Mở bằng trình duyệt</b> trước.</li>' : '') + (isIOS
      ? '<li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) ở thanh dưới Safari.</li><li>Chọn <b>Thêm vào MH chính</b>.</li><li>Bấm <b data-en="Add">Thêm</b>. Biểu tượng LUMA CARD hiện trên màn hình chính.</li>'
      : '<li>Mở menu <b>⋮</b> của trình duyệt (góc trên phải).</li><li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li><li>Bấm <b data-en="Install">Cài đặt</b>.</li>');
    refresh();
  });
})();
