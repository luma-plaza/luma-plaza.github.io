/* LUMA PLAZA — thanh web trên máy tính + cài như app (PWA). Điện thoại hoặc app đã cài thì không hiện thanh. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  let prompt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const barH = () => (standalone() || innerWidth < innerHeight * .8) ? 0 : 58;
  function refresh() {
    const h = barH();
    root.style.setProperty('--barH', h + 'px');
    document.body.classList.toggle('hasBar', h > 0);
    if (window.PHONE_FIT) window.PHONE_FIT();
  }
  const say = m => { const t = $('toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => { t.classList.remove('on'); }, 4200); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  addEventListener('appinstalled', () => { prompt = null; refresh(); say('Đã cài LUMA PLAZA. Mở từ màn hình chính nhé!'); });
  addEventListener('resize', refresh);
  document.addEventListener('DOMContentLoaded', () => {
    $('wbInstall').onclick = async () => {
      if (prompt) { prompt.prompt(); const r = await prompt.userChoice.catch(() => null); if (r && r.outcome === 'accepted') prompt = null; return; }
      say(isIOS ? 'Bấm Chia sẻ trong Safari, chọn Thêm vào MH chính.' : 'Mở menu ⋮ của trình duyệt, chọn Cài đặt ứng dụng.');
    };
    document.querySelectorAll('#wbStore button').forEach(b => b.onclick = () => say('Bản ' + b.dataset.s + ' đang làm. Tạm thời bấm "Cài vào máy" để có biểu tượng như app.'));
    $('wbMark').onclick = () => say((/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' + D để lưu trang này');
    refresh();
  });
  refresh();
})();
