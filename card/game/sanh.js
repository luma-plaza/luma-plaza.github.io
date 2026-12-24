/* LUMA CARD — Sảnh 3D: ba lối vào Hold'em, Sit & Go, Pot nằm ngay ngoài sảnh; Shop, Rank, Nhiệm vụ, Mini, Điểm danh, Két là đồ vật trong phòng.
 * Mọi lối vào đều là đồ vật, không còn cột icon và hàng tab dưới đáy (chỉ sảnh gọn còn); trang con có nút ‹ ở đầu trang.
 * Dùng nguyên các màn sẵn có: chạm món nào thì bấm hộ nút cũ của món đó. Chạm một chế độ: camera bay tới bàn, danh sách phòng của chế độ ấy trượt lên nửa dưới.
 * Máy không vẽ được WebGL2, tải lỗi, hoặc người chơi chọn sảnh gọn trong Cài đặt (lpCard2d): ở lại sảnh danh sách cũ. Phần vẽ: ../sanh/sanh.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = G.api, L = $('lobby'), H = $('pgHome'), S = n => A.S(n), Q = new URLSearchParams(location.search);
  const o2d = $('o2d'); if (o2d) { o2d.checked = LP.ls.get('lpCard2d') === '1'; o2d.onchange = () => { LP.ls.set('lpCard2d', o2d.checked ? '1' : '0'); location.reload(); }; }
  document.documentElement.classList.remove('s3som');
  const ranh = () => { ManCho.xong(L.hidden); dispatchEvent(new Event('lpranh')); };      // đóng màn chờ (man-cho.js); kit.js chờ tiếng này mới tải phần chưa cần ngay
  if (window.LumaXem || LP.ls.get('lpCard2d') === '1' || Q.has('2d')) return ranh();
  try { if (!document.createElement('canvas').getContext('webgl2')) return ranh(); } catch (e) { return ranh(); }

  const CHE = [['holdem', 'HOLD\'EM', 'Vào ra tự do'], ['sng', 'SIT & GO', 'Giải nhanh 2–9 người'], ['pot', 'POT', '20–100 người, chia hũ']];
  const VIEC = { rank: ['Rank', () => bam('#ltabs [data-pg=Rank]')], shop: ['Shop', () => bam('#ltabs [data-pg=Shop]')], quest: ['Nhiệm vụ', () => bam('#ltabs [data-pg=Quest]')], mini: ['Mini', () => $('evMini').click()],
    daily: ['Điểm danh', () => $('evCheck').click()], ket: ['Két chip', () => $('evChest').click()],
    banbe: ['Bạn bè', () => $('frB').click()], hdan: ['Hướng dẫn', () => $('evRules').click()], thuong: ['Tình huống', () => $('evEvent').click()], caidat: ['Cài đặt', () => bam('#tabSet')] };
  const bam = s => document.querySelector(s).click();

  // ---------- khung ----------
  const cv = document.createElement('canvas'), tg = document.createElement('div'), tab = document.createElement('div'), cho = document.createElement('div');
  cv.id = 's3Cv'; tg.id = 's3Tag'; tab.id = 's3Tab'; cho.id = 's3Cho'; 
  tg.innerHTML = CHE.map(c => `<button class="che" data-st="${c[0]}"><b>${c[1]}</b><small>${c[2]}</small></button>`).join('') + Object.keys(VIEC).map(k => `<button data-st="${k}"><b>${VIEC[k][0]}</b></button>`).join('');
  tab.innerHTML = '<button class="s3Lui" aria-label="Về sảnh"><svg class="li"><use href="#li-back"/></svg></button>' + CHE.map(c => `<button data-c="${c[0]}">${c[1]}</button>`).join('');
  L.prepend(cv, cho); L.append(tg); H.prepend(tab);
  // trang con (Shop, Nhiệm vụ, Rank, Mini) không còn hàng tab: nút ‹ đầu trang lùi một bước, y như Back của máy
  const lui = [...L.querySelectorAll('.lpage.sub>.ptop')].map(p => { const b = document.createElement('button'); b.className = 's3Ve'; b.setAttribute('aria-label', 'Quay lại'); b.innerHTML = '<svg class="li"><use href="#li-back"/></svg>'; b.onclick = () => LumaBack.back(); p.prepend(b); return b; });
  // mỗi mục trong trang sảnh thuộc chế độ nào: CSS chỉ hiện mục của chế độ đang chọn
  const sec = H.querySelectorAll('.sec'); ['holdem', 'sng', 'pot'].forEach((c, i) => { sec[i].dataset.m = c; $(['rooms', 'roomsS', 'roomsG'][i]).dataset.m = c; });
  L.classList.add('s3', 's3cho');
  const bo = () => { L.classList.remove('s3', 's3cho', 's3chon'); [cv, cho, tg, tab, ...lui].forEach(e => e.remove()); delete H.dataset.che; G.sanh3 = null; if (may) may = null; ranh(); };      // về sảnh danh sách
  addEventListener('sanh3dhong', bo);

  // ---------- chọn chế độ ----------
  let may = null, chon = '';
  function chonChe(c, im) {
    if (!may || c === chon) return; chon = c; if (!im) S('tap'); may.sang(''); L.classList.toggle('s3chon', !!c); H.dataset.che = c; H.scrollTop = 0;
    tab.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-selected', b.dataset.c === c)); may.toi(c, c ? 850 : 750);
  }
  const mo = id => { if (VIEC[id]) { S('tap'); VIEC[id][1](); } else chonChe(id); };
  tab.onclick = e => { const b = e.target.closest('button'); if (b) chonChe(b.dataset.c || ''); };
  tg.onclick = e => { const b = e.target.closest('button'); if (b) mo(b.dataset.st); };
  LumaBack.add(() => { if (!chon || L.hidden || H.hidden) return false; chonChe(''); return true; });
  document.querySelector('#ltabs [data-pg=Home]').addEventListener('click', () => chonChe('', true));

  // chạm vào đồ vật: sáng lên khi đặt tay, nhấc tay tại chỗ mới mở; kéo quá 10px thì thôi
  let t = null;
  cv.addEventListener('pointerdown', e => { if (!may) return; const id = chon ? '' : may.trung(e.clientX, e.clientY); t = { x: e.clientX, y: e.clientY, id, n: e.pointerId }; may.sang(id); });
  cv.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10) { t = null; may && may.sang(''); } });
  cv.addEventListener('pointercancel', () => { t = null; may && may.sang(''); });
  // mở ở 'click', không ở 'pointerup': mở sớm thì cú click theo sau rơi trúng thẻ phòng vừa hiện ngay dưới ngón tay
  cv.addEventListener('click', () => { const c = t; t = null; if (!may || !c) return; may.sang(''); if (chon) chonChe(''); else if (c.id) mo(c.id); });

  // ---------- chấm báo, bảng điểm danh ----------
  function cham() {
    const w = A.W(), hn = A.today(), cd = w.login.day !== hn, dat = (k, v) => tg.querySelector(`[data-st=${k}]`).classList.toggle('co', !!v);
    dat('daily', cd); dat('ket', A.ECO.chestLeft(w, Date.now()) <= 0); dat('quest', G.nvReady && G.nvReady()); dat('banbe', !$('frN').hidden); dat('hdan', !(w.stats.hand || 0) && !G.hoc.so());
    const da = cd ? (A.ECO.login(JSON.parse(JSON.stringify(w)), hn).day - 1) % 7 : (w.login.streak - 1) % 7 + 1, k = da + '|' + cd; if (may && k !== cham.k) { cham.k = k; may.veNgay(da, cd); }
  }
  const cu = G.onLobby; G.onLobby = () => { if (cu) cu(); if (may) cham(); };
  // sự kiện (game/sukien.js): treo đồ trang trí; có nhiệm vụ thì thêm một món chạm được mang nhãn tên sự kiện
  let triCu = '';
  function treo(kieu, ten, cho) {
    if (!may) return; let b = tg.querySelector('[data-st=sukien]');
    if (kieu + ten !== triCu) { triCu = kieu + ten; if (b) b.remove(); b = null; const k = triCu; may.treo(kieu).then(khu => { if (!khu || !ten || k !== triCu) return; VIEC.sukien = [ten, () => G.toiTrang('Sk')]; const n = document.createElement('button'); n.dataset.st = 'sukien'; n.innerHTML = `<b>${ten}</b>`; n.classList.toggle('co', cho); tg.append(n); }).catch(e => console.warn('Không treo được đồ sự kiện', e)); }
    if (b) b.classList.toggle('co', cho);
  }

  // ---------- nạp ----------
  const han = setTimeout(() => { if (!may) bo(); }, 15000);
  import('../sanh/sanh.js?v=6').then(m => m.moSanh({ cv, nhe: window.LumaGfx && LumaGfx.tier() === 'nhe', yen: () => document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches,
    dang: () => !L.hidden && !H.hidden && !document.hidden && !ManCho.giu && !document.querySelector('.modal.on'),      // bảng mở lên thì mờ kín phía sau: khỏi vẽ, đỡ nóng máy
    khiNhan: ds => { for (const b of tg.children) { const v = ds[b.dataset.st]; if (!v) continue; const r = b.offsetWidth / 2 + 4; b.style.transform = `translate(${Math.max(r, Math.min(450 - r, v[0])).toFixed(1)}px,${v[1].toFixed(1)}px) translate(-50%,-50%)`; } },
    khiXong: a => {
      clearTimeout(han); if (!L.classList.contains('s3')) return; may = a; const tren = () => a.cheTren(86 + L.clientTop, L.offsetHeight - L.clientHeight - L.clientTop); tren(); addEventListener('resize', () => setTimeout(tren, 60)); G.sanh3 = { o: a.o, mo, chon: chonChe, get che() { return chon; }, info: a.info, treo }; L.classList.remove('s3cho'); ranh(); cham(); setInterval(() => { if (!L.hidden && !H.hidden) cham(); }, 4000);
      // vừa từ bàn ra: đứng ở đúng bàn đó rồi lùi ra giữa sảnh
      a.khiVe = () => { if (G.sanhTu) { G.sanhTu = 0; const c = chon; if (c) { a.dat(c); setTimeout(() => chonChe('', true), 250); } } };
    }
  })).catch(e => { console.warn('Không mở được Sảnh 3D, dùng sảnh danh sách', e); clearTimeout(han); bo(); });
  new MutationObserver(() => { if (L.hidden) { G.sanhTu = 1; ranh(); } }).observe(L, { attributes: true, attributeFilter: ['hidden'] });
})();
