/* LUMA WORLD — thanh web trên máy tính + cài như app (PWA). Tự gắn vào mọi trang/game. Điện thoại dọc hoặc app đã cài thì không hiện. */
(function () {
  'use strict';
  if (window.LumaXem) return;                                // khung xem bạn chơi: không có thanh web
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const selfSrc = (document.currentScript && document.currentScript.src) || '';
  const logoUrl = selfSrc ? new URL('../img/logo-world.webp', selfSrc).href : 'img/logo-world.webp';
  let prompt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const barH = () => (standalone() || innerWidth < innerHeight * .8) ? 0 : 58;

  function ensureBar() {
    if (!$('wbStyle')) {
      const st = document.createElement('style');
      st.id = 'wbStyle';
      st.textContent =
        '#webBar{display:none}' +
        'body.hasBar #webBar{display:flex!important;position:fixed;left:0;right:0;top:0;height:58px;z-index:990;align-items:center;gap:14px;padding:0 18px;box-sizing:border-box;' +
        'background:linear-gradient(180deg,#041c32,#010c1a)!important;box-shadow:0 2px 14px rgba(0,0,0,.65),inset 0 -1px 0 rgba(219,169,44,.42);font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#fff}' +
        'body.hasBar > #stage{top:var(--barH,58px)!important;margin-top:0!important;transform-origin:top center!important}' +
        'body.hasBar #stageWrap{top:var(--barH,58px)!important}' +
        'body.hasBar #wrap{margin-top:var(--barH,58px)!important;height:calc(100dvh - var(--barH,58px))!important}' +
        '#webBar .wbLogo{height:44px;width:auto;display:block}' +
        '#webBar .wbMid{flex:1;display:flex;justify-content:center;gap:10px;align-items:center}' +
        '#webBar button{min-height:38px;padding:4px 14px;border:0;border-radius:0;font:800 13px/1.1 "Be Vietnam Pro",system-ui,sans-serif;color:#fff;cursor:pointer;box-shadow:none;background:none}' +
        '#webBar .wbInstall{background:linear-gradient(90deg,transparent 0%,rgba(242,187,72,.22) 18%,rgba(255,222,130,.36) 50%,rgba(242,187,72,.22) 82%,transparent 100%)!important;color:#fff8de!important;text-shadow:0 1px 3px rgba(0,8,20,.95),0 0 12px rgba(242,187,72,.75)!important;box-shadow:none!important}' +
        '#wbStore{display:flex;gap:8px}' +
        '#wbStore button{background:none!important;box-shadow:none!important;color:#d9e8f6!important;text-shadow:0 1px 3px #000!important;text-align:left}' +
        '#wbStore small{display:block;font-size:9px;font-weight:600;opacity:.75}' +
        '#wbMark{background:none!important;color:#fde1a8!important}' +
        '#wbToast{position:fixed;left:50%;top:68px;transform:translateX(-50%);z-index:995;padding:10px 18px;border-radius:12px;background:#041c32f2;color:#fef4e0;box-shadow:0 8px 24px #000a,inset 0 0 0 1px #dba92c88;font:700 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .2s}' +
        '#wbToast.on{opacity:1}';
      document.head.appendChild(st);
    }
    if (!$('webBar')) {
      const h = document.createElement('header');
      h.id = 'webBar';
      h.innerHTML =
        '<a href="' + (selfSrc ? new URL('../index.html', selfSrc).href : 'index.html') + '" style="display:flex;align-items:center"><img class="wbLogo" src="' + logoUrl + '" alt="LUMA WORLD"></a>' +
        '<div class="wbMid"><button class="wbInstall" id="wbInstall">⤓ Cài vào máy</button>' +
        '<span id="wbStore"><button data-s="Google Play"><small>Sắp có trên</small>Google Play</button><button data-s="App Store"><small>Sắp có trên</small>App Store</button></span></div>' +
        '<button id="wbMark">★ Lưu trang</button>';
      document.body.prepend(h);
    }
  }

  function refresh() {
    const h = barH();
    root.style.setProperty('--barH', h + 'px');
    document.body.classList.toggle('hasBar', h > 0);
    if (window.PHONE_FIT) window.PHONE_FIT();
  }
  const say = m => {
    let t = $('wbToast');
    if (!t) { t = document.createElement('div'); t.id = 'wbToast'; document.body.appendChild(t); }
    t.textContent = m; t.classList.add('on');
    clearTimeout(say.t); say.t = setTimeout(() => { t.classList.remove('on'); }, 3800);
  };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  addEventListener('appinstalled', () => { prompt = null; refresh(); say('Đã cài LUMA WORLD. Mở từ màn hình chính nhé!'); });
  addEventListener('resize', refresh);
  function init() {
    ensureBar();
    const ins = $('wbInstall');
    if (ins) ins.onclick = async () => {
      if (prompt) { prompt.prompt(); const r = await prompt.userChoice.catch(() => null); if (r && r.outcome === 'accepted') prompt = null; return; }
      location.href = selfSrc ? new URL('../cai-dat.html', selfSrc).href : 'cai-dat.html';
    };
    document.querySelectorAll('#wbStore button').forEach(b => b.onclick = () => say('Bản ' + b.dataset.s + ' đang làm. Tạm thời bấm "Cài vào máy" để có biểu tượng như app.'));
    const mk = $('wbMark');
    if (mk) mk.onclick = () => say((/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' + D để lưu trang này');
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  refresh();
})();
