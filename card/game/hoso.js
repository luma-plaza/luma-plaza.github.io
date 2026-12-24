/* LUMA POKER — sửa hồ sơ: đổi tên, đổi ảnh đại diện (chụp ảnh, ảnh trong máy, ảnh có sẵn).
 * Tên và ảnh lưu riêng trên máy (lpName, lpAvatar, lpPhoto). Ảnh chụp không gửi đi đâu. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = G.api, S = n => A.S(n);
  const PRESET = ['p1', 'p2', 'p3', 'p4'].concat(LP_BOT.PERSONAS.map(p => p.id)); // chọn được cả ảnh giống người chơi khác (giả người: ảnh không lộ ai là bot)
  const box = document.createElement('div'); box.id = 'meEdit'; box.className = 'ov'; box.hidden = true;
  box.innerHTML = `<div class="dlg">
    <button class="dx" id="meX" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button>
    <h2>Hồ sơ của bạn</h2>
    <div class="meTop"><div class="mePrev" id="mePrev"></div>
      <div class="mePick"><label class="pkbtn"><input type="file" accept="image/*" capture="user" id="meCam" hidden><svg class="li"><use href="#li-cam"/></svg>Chụp ảnh</label>
        <label class="pkbtn"><input type="file" accept="image/*" id="meFile" hidden><svg class="li"><use href="#li-img"/></svg>Ảnh trong máy</label></div></div>
    <div class="dsec">Ảnh có sẵn</div><div class="meGrid" id="meGrid"></div>
    <div class="dsec">Tên hiển thị <small id="meCount"></small></div>
    <input id="meName" class="din" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Tên của bạn">
    <p class="dnote">Ảnh chỉ lưu trên máy này, không gửi lên mạng.</p>
    <div class="btns"><button class="ghost" id="meCancel">Hủy</button><button class="gold" id="meSave">Lưu</button></div></div>`;
  $('stage').appendChild(box);

  let tmp = null;  // {art, photo}
  const clean = t => String(t || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  function paint() {
    const art = tmp.art, prev = $('mePrev');
    if (art === 'photo') { prev.style.backgroundImage = `url(${tmp.photo})`; prev.textContent = ''; }
    else A.avatarStyle(prev, { art, name: $('meName').value || 'Bạn', ci: 0 });
    const mua = LP_ECO.COSMETIC.filter(c => c.slot === 'avatar' && LP_ECO.owns(A.W(), c.id)).map(c => c.id.slice(3)), tiles = (tmp.photo ? ['photo'] : []).concat(mua, PRESET);
    $('meGrid').innerHTML = tiles.map(a => `<button class="meT${a === art ? ' on' : ''}" data-a="${a}" aria-label="Chọn ảnh"><i></i></button>`).join('');
    $('meGrid').querySelectorAll('.meT').forEach(b => {
      const i = b.querySelector('i'), a = b.dataset.a;
      if (a === 'photo') i.style.backgroundImage = `url(${tmp.photo})`; else A.avatarStyle(i, { art: a, name: '?', ci: 0 });
      b.onclick = () => { tmp.art = a; S('tap'); paint(); };
    });
    $('meCount').textContent = clean($('meName').value).length + '/16';
  }
  G.openMeEdit = function () {
    tmp = { art: A.heroArt(), photo: LP.ls.get('lpPhoto') || '' };
    if (tmp.art === 'photo' && !tmp.photo) tmp.art = 'p1';
    $('meName').value = LP.ls.get('lpName') || '';
    box.hidden = false; S('open'); paint();
  };
  const close = () => { box.hidden = true; };
  // ảnh -> vuông 192 px, cắt giữa, JPEG
  function load(file) {
    if (!file || !/^image\//.test(file.type)) { LP.toast('Hãy chọn một tệp ảnh'); return; }
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const n = 192, c = document.createElement('canvas'); c.width = c.height = n;
      const k = Math.min(im.naturalWidth, im.naturalHeight), sx = (im.naturalWidth - k) / 2, sy = (im.naturalHeight - k) / 2.6;
      c.getContext('2d').drawImage(im, sx, Math.max(0, sy), k, k, 0, 0, n, n);
      URL.revokeObjectURL(url);
      tmp.photo = c.toDataURL('image/jpeg', .86); tmp.art = 'photo'; S('tap'); paint();
    };
    im.onerror = () => { URL.revokeObjectURL(url); LP.toast('Không đọc được ảnh này'); };
    im.src = url;
  }
  $('meCam').onchange = e => { load(e.target.files[0]); e.target.value = ''; };
  $('meFile').onchange = e => { load(e.target.files[0]); e.target.value = ''; };
  $('meName').oninput = () => { $('meCount').textContent = clean($('meName').value).length + '/16'; };
  $('meX').onclick = close; $('meCancel').onclick = close;
  box.addEventListener('click', e => { if (e.target === box) close(); });
  $('meSave').onclick = () => {
    const nm = clean($('meName').value);
    if (nm) LP.ls.set('lpName', nm); else localStorage.removeItem('lpName');
    if (tmp.art === 'photo' && tmp.photo) { try { LP.ls.set('lpPhoto', tmp.photo); } catch (e) { LP.toast('Máy hết chỗ lưu ảnh'); return; } A.ART['av-photo'] = tmp.photo; }
    LP.ls.set('lpAvatar', tmp.art);
    close(); S('coin'); LP.toast('Đã lưu hồ sơ');
    A.paintLobby(); if (!$('prof').hidden && G.openProf) G.openProf('me');
  };
  document.addEventListener('click', e => { if (e.target.closest('#pEdit')) { e.stopPropagation(); G.openMeEdit(); } });
})();
