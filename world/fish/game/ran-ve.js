/* LUMA REEF — Giữ Rạn: phần vẽ. Cá vẽ 3D (ca3d.js) trên canvas ca; mồi, ngọc, thú dữ, hiệu ứng trên canvas 2D ve. Không đổi gì trong ván g, chỉ đọc.
   v = RanVe(ca, ve); v.co(cao, tỉ lệ); v.moi(); v.su(sự kiện, g); v.khung(g, dt); v.giao(x, y, kq) phóng giáo; v.tay(id, x, y) vệt nước theo ngón tay; v.toi(fn) báo khi ngọc bay tới ô Ngọc; v.roi(fn) báo khi ngọc chạm đáy.
   Hình thú: đầu quay sang phải. Rung làm trên cả khung cảnh (nền, cá, hiệu ứng cùng lúc); quầng sáng vẽ sẵn một lần rồi dùng lại, không tạo dải màu mỗi khung hình.
   Ngọc: ran/ngoc-dong.webp (tools/lam_ngoc.py), 4 hàng loại, 24 khung xoay. Hạt sáng, tia, lóe vẽ kiểu cộng sáng ('lighter'); bọt là ảnh vẽ sẵn. */
window.RanVe = function (cvCa, cv) {
  'use strict';
  const R = window.RAN_CORE, W = R.W, c0 = cv.getContext('2d'), TAU = Math.PI * 2, kep = (x, a, b) => x < a ? a : x > b ? b : x;
  let c = c0; const PHU = document.createElement('canvas');      // PHU: vẽ thú dữ đang tan nguyên khối rồi mới làm mờ, để các lát thân không lộ sọc
  const HINH = {}, TRANG = {}, nap = (k, u) => { const i = HINH[k] = new Image(); i.decoding = 'async'; i.src = u; return i; };
  ['map', 'map-can', 'nhong', 'muc', 'sua', 'vuc', 'vuc-can', 'ngoc-dong', 'giao'].forEach(k => nap(k, 'ran/' + k + '.webp'));
  ['algae', 'worm', 'meat'].forEach((k, i) => nap('an' + i, 'food/' + k + '.webp')); Object.keys(R.LOAI).forEach(k => nap('ca-' + k, 'sprites/' + k + '-normal.webp'));
  const co = i => i && i.complete && i.naturalWidth > 0;
  function trang(k) { if (TRANG[k]) return TRANG[k]; const i = HINH[k]; if (!co(i)) return null; const t = document.createElement('canvas'); t.width = i.naturalWidth / 2; t.height = i.naturalHeight / 2; const x = t.getContext('2d'); x.drawImage(i, 0, 0, t.width, t.height); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(0, 0, t.width, t.height); return TRANG[k] = t; }
  const R3 = window.ReefFish ? ReefFish(cvCa) : null, than = new Map(), thu = new Map();
  let H = 900, hat = [], chu = [], bay = [], vet = [], gon = [], tia = [], song = 0, t = 20, lac = 0, lacT = 0, lacTo = 0, chop = 0, dich = {x: 100, y: 34}, bao = null, baoRoi = null, loe = [], mua = 0;
  const tayV = new Map(), sinh = new Map(), CANH = [cvCa, cv, ...['be', 'baoVat'].map(k => document.getElementById(k))].filter(Boolean);
  const calm = () => { try { return !!(JSON.parse(localStorage.getItem('lpPrefs')) || {}).calm; } catch (e) { return false; } };
  let em = calm(); addEventListener('storage', () => { em = calm(); });
  const nhe = () => window.LumaGfx && LumaGfx.tier() === 'nhe';

  function bui(x, y, mau, n, toc, r) { if (em) n = Math.min(n, 3); else if (nhe()) n = Math.ceil(n / 2); for (let i = 0; i < n && hat.length < 220; i++) { const a = Math.random() * TAU, v = (toc || 90) * (.35 + Math.random() * .65); const x0 = Math.min(n, 30) * .9 * Math.random(); hat.push({x: x + Math.cos(a) * x0, y: y + Math.sin(a) * x0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: .4 + Math.random() * .45, mau, r: (r || 3) * (.6 + Math.random() * .7), sao: i % 3 === 0}); } }
  const rung = (to, giay) => { if (em) return; if (to < lacTo * (lac / (lacT || 1))) return; lacTo = to; lac = lacT = giay || .35; };
  const gonO = (x, y, r, mau, d, det) => { if (gon.length < 26) gon.push({x, y, r, mau, d: d || .5, det: det || 1, t: 0}); };      // vòng sóng lan
  const toa = (x, y, mau, n, r) => { if (em) return; const a0 = Math.random() * TAU; for (let i = 0; i < n && tia.length < 40; i++) tia.push({x, y, a: a0 + i * TAU / n + (Math.random() - .5) * .35, r: r * (.7 + Math.random() * .6), mau, t: 0}); };      // tia va chạm
  function bong(x, y, n) { if (em) n = 1; for (let i = 0; i < n && hat.length < 220; i++) hat.push({x: x + (Math.random() - .5) * 22, y, vx: (Math.random() - .5) * 14, vy: -50 - Math.random() * 60, t: 0, d: .8 + Math.random() * .8, bong: 1, r: 2 + Math.random() * 4}); }
  const loeO = (x, y, r, mau, d) => { if (loe.length < 24) loe.push({x, y, r, mau, d: d || .35, a: Math.random() * .3 - .3, t: 0}); };      // lóe sao bốn cánh
  function noi(x, y, s, mau, to) { if (chu.length > 14) chu.shift(); chu.push({x: kep(x, 40, W - 40), y, s, mau: mau || '#fff1c4', to: to || 19, t: 0}); }

  const MAU_NGOC = ['', '#c8f2ff', '#ffc93c', '#ff5c98', '#5c9dff'], CHU_NGOC = ['', '#f4fcff', '#ffd75a', '#ff9cc0', '#a5ccff'];
  const LpT = s => window.LpLang && LpLang.t ? LpLang.t(s) : s;
  function su(e, g) {
    switch (e.e) {
      case 'nhat': if (bay.length < 26) bay.push({x: e.x, y: e.y, k: e.k, t: 0}); bui(e.x, e.y, MAU_NGOC[e.k], [0, 6, 9, 13, 16][e.k], 100 + e.k * 22, 2.6 + e.k * .3); gonO(e.x, e.y, 24 + e.k * 7, MAU_NGOC[e.k], .34); loeO(e.x, e.y, [0, 26, 34, 46, 56][e.k], MAU_NGOC[e.k], .3 + e.k * .04); if (e.k > 2) toa(e.x, e.y, MAU_NGOC[e.k], 7, 52); if (e.c > 2 || e.k > 1) noi(e.x, e.y - 18, '+' + e.v, CHU_NGOC[e.k], 17 + e.k + Math.min(9, e.c)); break;
      case 'an': { const b = than.get(e.id); if (b) { b.bite = 0; b.belly = 1; } bong(e.x, e.y, 2); bui(e.x, e.y, '#ffd59a', 3, 46, 1.8); break; }
      case 'lon': { const b = than.get(e.id); if (b) { b.joy = 1; b.flash = 0; } bui(e.x, e.y, '#ffd45e', 18, 150, 3.4); gonO(e.x, e.y, 62, '#ffe9a8', .6); gonO(e.x, e.y, 40, '#ffd45e', .45); loeO(e.x, e.y, e.co === 2 ? 74 : 54, '#ffd45e', .5); break; }
      case 'mat': if (e.vi === 'an') { bui(e.x, e.y, '#ff6a5e', 16, 150); toa(e.x, e.y, '#ffb3a6', 7, 58); gonO(e.x, e.y, 70, '#ff8f80', .45); bong(e.x, e.y, 8); rung(9, .4); } else bong(e.x, e.y, 6); break;
      case 'dop': { const s = thu.get(e.id); if (s) s.cap = 1; break; }
      case 'tha': gonO(e.x, e.y, 24, '#e8fbff', .5, .42); bui(e.x, e.y, '#ffd59a', 3, 40, 1.6); break;
      case 'vaoCa': gonO(e.x, e.y, 46, '#e8fbff', .6, .34); bong(e.x, e.y + 14, 7); break;
      case 'lao': { const s = thu.get(e.id); if (s) s.lao = .75; bong(e.x, e.y, 5); break; }
      case 'trung': { bui(e.x, e.y, e.chi ? '#ffd24d' : '#bff4ff', e.chi ? 12 : 5, e.chi ? 210 : 120, e.chi ? 3.6 : 2.6); toa(e.x, e.y, e.chi ? '#ffe9a0' : '#e6fbff', e.chi ? 8 : 4, e.chi ? 54 : 30); if (e.chi) { gonO(e.x, e.y, 48, '#ffe08a', .34); loeO(e.x, e.y, 52, '#ffd24d', .26); rung(3.5, .18); } const s = thu.get(e.id); if (s) s.va = Math.min(1, s.va + (e.chi ? 1 : .55)); break; }
      case 'cat': loeO(e.x, e.y, 96, '#ffe08a', .4); bui(e.x, e.y, '#fff3c0', 18, 240, 3.4); toa(e.x, e.y, '#fff3c0', 10, 84); gonO(e.x, e.y, 84, '#ffe08a', .45); rung(6, .28); break;
      case 'tatDen': loeO(e.x, e.y, 120, '#ffd24d', .45); bui(e.x, e.y, '#ffd24d', 22, 250, 3.6); toa(e.x, e.y, '#ffe9a0', 10, 90); gonO(e.x, e.y, 100, '#ffe08a', .5); rung(7, .3); break;
      case 'thang': mua = 1.1; loeO(W / 2, H * .42, 150, '#ffe08a', .9); gonO(W / 2, H * .42, 260, '#ffe9a8', .9); gonO(W / 2, H * .42, 170, '#bff4ff', .7); toa(W / 2, H * .42, '#ffe9a0', 14, 200); break;
      case 'ha': loeO(e.x, e.y, e.k === 'vuc' ? 150 : 80, '#6fdcff', .42); bui(e.x, e.y, '#6fdcff', e.k === 'vuc' ? 40 : 20, e.k === 'vuc' ? 360 : 280, 3.2); toa(e.x, e.y, '#d8fbff', e.k === 'vuc' ? 14 : 9, e.k === 'vuc' ? 170 : 96); gonO(e.x, e.y, e.k === 'vuc' ? 210 : 110, '#bff4ff', .6); if (e.k === 'vuc') { gonO(e.x, e.y, 130, '#ffe9a8', .8); chop = .5; } bong(e.x, e.y, 14); rung(e.k === 'vuc' ? 13 : 7, e.k === 'vuc' ? .7 : .35); break;
      case 'giat': case 'giatCa': bui(e.x, e.y, '#d79bff', 14, 210, 3); toa(e.x, e.y, '#f0d8ff', 7, 56); break;
      case 'can': bui(e.x, e.y, '#ffb08a', 5, 90); break;
      case 'che': noi(e.x, e.y - 20, LpT('Cầu rêu che'), '#a8f0b0', 17); break;
      case 'trom': bui(e.x, e.y, '#d86a9a', 5, 80); break;
      case 'pha': vet.push({x0: e.x, y0: e.y, x: e.tx, y: e.ty, t: 0, mau: '#c99bff'}); break;
      case 'chim': bui(e.x, g.bot, '#ffffff66', 3, 40); break;
      case 'so': case 'sanHo': bong(e.x, e.y - 30, 6); break;
      case 'vao': rung(e.k === 'vuc' ? 11 : 5, e.k === 'vuc' ? .8 : .35); for (let i = 0; i < 3; i++) bong(e.ben < 0 ? 14 : W - 14, (g.top + g.bot) / 2 + i * 50 - 50, 4); break;
      case 'song': song = 1; chop = Math.max(chop, .35); rung(10, .8); break;
    }
  }
  function giao(x, y, kq) { vet.push({x0: W / 2, y0: H - 96, x, y, t: 0, g: 1, a: Math.atan2(y - H + 96, x - W / 2), mau: kq === 'giat' ? '#d79bff' : kq === 'chi' ? '#ffe08a' : '#d6f8ff'}); bui(W / 2, H - 100, '#d6f8ff', 2, 60, 1.8); if (kq === 'giat') bui(x, y, '#d79bff', 10, 160); }
  function tay(id, x, y) { if (x === undefined) { const v = tayV.get(id); if (v) v.tha = 1; return; } let v = tayV.get(id); if (!v || v.tha) tayV.set(id, v = {d: []}); const c0 = v.d[v.d.length - 1]; if (!c0 || Math.hypot(x - c0.x, y - c0.y) > 5) { v.d.push({x, y, t: 0}); if (v.d.length > 24) v.d.shift(); } }

  /* thân uốn: cắt ảnh thành lát, đuôi (trái) lượn nhiều hơn đầu */
  function lat(im, L, ph, bien, N) { const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, cao = L * h / w, sw = w / N; for (let i = 0; i < N; i++) { const u = i / (N - 1), dy = Math.sin(ph + u * 4.4) * bien * Math.pow(1 - u, 1.35); c.drawImage(im, i * sw, 0, sw, h, -L / 2 + i * L / N, -cao / 2 + dy, L / N + .7, cao); } }
  function latSua(im, L, ph, N) { const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, cao = L * h / w, sh = h / N, thoi = 1 + Math.sin(ph) * .06; for (let i = 0; i < N; i++) { const u = i / (N - 1), dx = Math.sin(ph * .8 - u * 5) * 9 * u * u, r = L * (u < .4 ? thoi : 2 - thoi); c.drawImage(im, 0, i * sh, w, sh, -r / 2 + dx, -cao * .36 + i * cao / N, r, cao / N + .7); } }
  function vong(x, y, r, mau, d) { c.strokeStyle = mau; c.lineWidth = d || 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  const QUANG = {};                                            // quầng sáng vẽ sẵn theo màu
  function sang(x, y, r, mau, a) { let q = QUANG[mau]; if (!q) { q = QUANG[mau] = document.createElement('canvas'); q.width = q.height = 96; const z = q.getContext('2d'), d = z.createRadialGradient(48, 48, 0, 48, 48, 48), [m, k] = [mau.slice(0, mau.lastIndexOf(',')), parseFloat(mau.slice(mau.lastIndexOf(',') + 1))]; for (const [o, h] of [[0, 1], [.25, .72], [.5, .36], [.75, .1], [1, 0]]) d.addColorStop(o, m + ',' + k * h + ')'); z.fillStyle = d; z.fillRect(0, 0, 96, 96); } const cu = c.globalAlpha; if (a !== undefined) c.globalAlpha = cu * a; c.drawImage(q, x - r, y - r, r * 2, r * 2); c.globalAlpha = cu; }
  function sprite(khoa, n, ve) { let q = QUANG[khoa]; if (!q) { q = QUANG[khoa] = document.createElement('canvas'); q.width = q.height = n; ve(q.getContext('2d'), n / 2); } return q; }
  const doc6 = m => m.length === 9 ? m.slice(0, 7) : m;
  /* hạt sáng: lõi trắng, quầng màu */
  const dom = mau => sprite('d' + mau, 48, (z, o) => { const d = z.createRadialGradient(o, o, 0, o, o, o), m = doc6(mau); d.addColorStop(0, '#fff'); d.addColorStop(.16, '#fff'); d.addColorStop(.3, m); d.addColorStop(.55, m + '55'); d.addColorStop(1, m + '00'); z.fillStyle = d; z.fillRect(0, 0, o * 2, o * 2); });
  /* sao bốn cánh thuôn nhọn, có quầng */
  const saoS = mau => sprite('s' + mau, 128, (z, o) => { const m = doc6(mau), d = z.createRadialGradient(o, o, 0, o, o, o * .6); d.addColorStop(0, m + 'cc'); d.addColorStop(1, m + '00'); z.fillStyle = d; z.fillRect(0, 0, o * 2, o * 2); z.translate(o, o); for (const [k, h, w] of [[m, 1, .1], ['#ffffff', .8, .055]]) { z.fillStyle = k; for (let j = 0; j < 4; j++) { z.rotate(Math.PI / 2); z.beginPath(); z.moveTo(0, -o * h); z.quadraticCurveTo(o * w * .4, -o * w * 1.6, o * w * 1.6, 0); z.lineTo(-o * w * 1.6, 0); z.quadraticCurveTo(-o * w * .4, -o * w * 1.6, 0, -o * h); z.fill(); } } });
  /* bọt nước có vành, đốm sáng và ánh hắt */
  const botS = () => sprite('bot', 64, (z, o) => { const d = z.createRadialGradient(o, o, o * .4, o, o, o * .94); d.addColorStop(0, 'rgba(190,240,255,.05)'); d.addColorStop(.8, 'rgba(190,240,255,.22)'); d.addColorStop(.95, 'rgba(236,253,255,.95)'); d.addColorStop(1, 'rgba(236,253,255,0)'); z.fillStyle = d; z.fillRect(0, 0, o * 2, o * 2); z.fillStyle = '#fff'; z.beginPath(); z.ellipse(o * .64, o * .58, o * .2, o * .12, -.7, 0, TAU); z.fill(); z.fillStyle = 'rgba(255,255,255,.55)'; z.beginPath(); z.ellipse(o * 1.4, o * 1.42, o * .13, o * .07, -.7, 0, TAU); z.fill(); });
  function dat(im, x, y, r, a) { if (a) { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(im, -r, -r, r * 2, r * 2); c.restore(); } else c.drawImage(im, x - r, y - r, r * 2, r * 2); }
  /* một viên ngọc: w là bề ngang ô vẽ (viên ngọc chiếm khoảng 4/5 ô) */
  function ngocVe(k, x, y, w, khungSo) { const i = HINH['ngoc-dong']; if (co(i)) c.drawImage(i, ((khungSo % 24) + 24) % 24 * 96, (k - 1) * 96, 96, 96, x - w / 2, y - w / 2, w, w); }
  /* vòng ngắm: bốn cung xoay, báo đúng lúc và đúng chỗ cần bắn */
  function ngam(x, y, r, mau) { sang(x, y, r * 1.7, 'rgba(255,190,80,.4)'); c.lineCap = 'round'; for (const [m, d] of [['rgba(40,14,0,.6)', 6.5], [mau, 3.4]]) { c.strokeStyle = m; c.lineWidth = d; for (let i = 0; i < 4; i++) { const a = t * 2.4 + i * TAU / 4; c.beginPath(); c.arc(x, y, r, a, a + 1.05); c.stroke(); } } }
  const ra3 = x => 1 - Math.pow(1 - x, 3), nay = x => x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);

  function veThu(b, dt, g) {
    const T = R.THU[b.k]; let s = thu.get(b.id); if (!s) thu.set(b.id, s = {q: b.dir, ph: Math.random() * 6, n: 0, va: 0, cap: 0, lao: 0, mau: b.mau, bot: 0}); s.moi = 1;
    s.va = Math.max(0, s.va - dt * 5); s.cap = Math.max(0, s.cap - dt * 3.2); s.lao = Math.max(0, s.lao - dt); s.mau += (b.mau - s.mau) * Math.min(1, dt * (b.dau > 0 ? 1.2 : 6));
    if (!em && b.k !== 'sua' && b.di !== 2 && (s.bot += dt * Math.hypot(b.vx, b.vy) / (nhe() ? 60 : 26)) > 1) { s.bot = 0; hat.length < 200 && hat.push({x: b.x - b.dir * T.co * .42, y: b.y + (Math.random() - .5) * 18, vx: -b.vx * .12, vy: -26 - Math.random() * 30, t: 0, d: .7 + Math.random() * .5, bong: 1, r: 1.6 + Math.random() * 2.6}); }
    s.q += (b.dir - s.q) * Math.min(1, dt * 7); const nhanh = Math.min(3, Math.hypot(b.vx, b.vy) / T.toc); s.ph -= dt * (2.6 + nhanh * 3.2); s.n += ((b.k === 'sua' ? 0 : kep(b.vy / 260, -.35, .35)) - s.n) * Math.min(1, dt * 5);
    const ten = (b.k === 'map' || b.k === 'vuc') && b.ha > 0 ? b.k + '-can' : b.k, im = HINH[ten]; if (!co(im)) return;
    if (b.k === 'sua' && b.sang > 0) { sang(b.x, b.y, 92 + Math.sin(t * 22) * 6, 'rgba(225,160,255,.85)'); vong(b.x, b.y, 74, 'rgba(240,212,255,.75)', 2); c.strokeStyle = '#fbeaff'; c.lineWidth = 2.6; for (let i = 0; i < 6; i++) { const a = t * 3 + i * TAU / 6; c.beginPath(); for (let j = 0; j < 4; j++) { const r = 26 + j * 15, k = a + (Math.random() - .5) * .5; c.lineTo(b.x + Math.cos(k) * r, b.y + Math.sin(k) * r); } c.stroke(); } }
    if (!b.di) { c.save(); c.translate(b.x, b.y + 8); c.scale(1, b.k === 'sua' ? 1.1 : .5); sang(0, 0, T.co * .62, 'rgba(1,10,26,.5)'); c.restore(); }      // bóng mềm sau lưng: thú dữ nổi hẳn khỏi nền
    c.save(); c.globalAlpha = b.di === 2 ? Math.max(0, b.tan / .8) : 1; c.translate(b.x + b.dir * Math.sin(s.cap * Math.PI) * 20 - b.dir * s.va * 5, b.y + Math.sin(t * 60) * s.va * 2.5); if (b.di === 2) { const k = 1 + .16 * Math.sin(Math.min(1, (1 - b.tan / .8) * 3) * Math.PI); c.scale(k, k); } else c.scale(1 + s.va * .05 + s.lao * .1, 1 - s.va * .07 - s.lao * .1); const l = Math.abs(s.q) < .18 ? .18 * (s.q < 0 ? -1 : 1) : s.q; if (b.k !== 'sua') { c.scale(l, 1); c.rotate(s.n + (b.di === 2 ? (1 - b.tan / .8) * .7 : 0)); }
    const ve1 = i => b.k === 'sua' ? latSua(i, T.co, s.ph * -.9, 18) : lat(i, T.co, s.ph, (b.k === 'nhong' ? 4 : b.k === 'vuc' ? 9 : 8) * (b.choang > 0 ? .25 : .5 + nhanh * .4), nhe() ? 12 : 22);
    const w0 = b.dau > .1 && trang(ten), hinh = w0 || im;       // trúng đòn: thay bằng ảnh đã phủ trắng, không chồng ảnh mờ
    if (b.di === 2) { const d = cv.width / W, r = T.co * 1.5, n = Math.ceil(r * d); if (PHU.width !== n) PHU.width = PHU.height = n; const p = PHU.getContext('2d'); p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, n, n); p.setTransform(d, 0, 0, d, n / 2, n / 2); c = p; ve1(hinh); c = c0; c.drawImage(PHU, -r / 2, -r / 2, r, r); } else ve1(hinh);
    c.restore();
    if (b.di) return;
    const ng = Math.sin(s.n), dau = {x: b.x + b.dir * T.co * .42, y: b.y + ng * T.co * .42}, nh = .5 + .5 * Math.sin(t * 16);
    if (b.k === 'map' && b.ha > 0) ngam(dau.x - b.dir * 6, dau.y + 6, 25 + nh * 5, '#ffd24d');
    if (b.k === 'vuc' && b.ha > 0) ngam(b.x + b.dir * T.co * .36, b.y + 14 + ng * T.co * .36, 38 + nh * 6, '#ff8a5e');
    if (b.k === 'nhong' && b.nham > 0) { const q = g.ca.find(q => q.id === b.dich); ngam(b.x + b.dir * 40, b.y, 16 + b.nham * 26, '#ffd24d'); if (q) { c.save(); c.setLineDash([7, 8]); c.lineDashOffset = -t * 60; c.strokeStyle = 'rgba(255,120,96,.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(dau.x, dau.y); c.lineTo(q.x, q.y); c.stroke(); c.restore(); } }
    if (b.k === 'vuc') { const q = R.denCua(b); if (b.tat <= 0) { sang(q.x, q.y, 62 + nh * 8, 'rgba(255,214,110,.75)'); vong(q.x, q.y, 19 + nh * 3, 'rgba(255,232,160,.7)', 2); } else { c.fillStyle = 'rgba(20,10,30,.75)'; c.beginPath(); c.arc(q.x, q.y, 9, 0, TAU); c.fill(); } }
    if (b.choang > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; dat(saoS('#ffc42e'), dau.x - b.dir * 16 + Math.cos(a) * 22, b.y - 32 + Math.sin(a) * 7, 11 + Math.sin(a) * 2, a * .5); }
    const cao = b.k === 'sua' ? 56 : T.co * (b.k === 'nhong' ? .24 : .36);
    if (b.mau < b.mau0) { const w = b.k === 'vuc' ? 110 : 62, x = kep(b.x - w / 2, 8, W - w - 8), y = b.y - cao; c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(3,14,26,.75)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); c.lineWidth = 3.4; if (s.mau > b.mau + .2) { c.strokeStyle = '#fff1d0'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * kep(s.mau / b.mau0, 0, 1), y); c.stroke(); } c.strokeStyle = '#ff7a62'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * Math.max(0, b.mau / b.mau0), y); c.stroke(); }
    if (b.giu > 0) { ngocVe(1, b.x - 21, b.y - cao - 19, 26, 3); chuNet(String(b.giu), b.x + 6, b.y - cao - 13, 17, '#ffe9a8', 'left'); }
  }
  function chuNet(s, x, y, to, mau, canh) { c.font = '800 ' + to + 'px "Baloo 2",sans-serif'; c.textAlign = canh || 'center'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(2,14,26,.85)'; c.strokeText(s, x, y); c.fillStyle = mau; c.fillText(s, x, y); }

  function veCa(g, dt) {
    const ds = [], co3 = R3 && R3.ok();
    for (const q of g.ca) {
      let b = than.get(q.id); if (!b) { than.set(q.id, b = window.ReefFish ? ReefFish.newFish({id: q.id, sp: q.sp, v: 'normal'}) : {}); b.cx = q.x; b.cy = q.y; b.pc = [.3, .68, 1][q.co]; } b.con = 1;
      b.cx += (q.x - b.cx) * Math.min(1, dt * 18); b.cy += (q.y - b.cy) * Math.min(1, dt * 18); b.pc += ([.3, .68, 1][q.co] - b.pc) * Math.min(1, dt * 2.5);
      const d = R.LOAI[q.sp].co * (.6 + .44 * b.pc), v = Math.hypot(q.vx, q.vy), nghieng = q.la > 0 ? -24 + Math.sin(t * 3 + q.id) * 5 : kep(q.vy / 3, -30, 30);
      if (co3 && R3.has(q.sp)) { ReefFish.pose(b, Math.min(.05, dt), {want: q.dir, speed: q.la > 0 ? 4 : v * (q.so === 1 ? 1.7 : 1), size: d, tilt: nghieng, pct: b.pc, hungry: q.no < 30, open: q.no < 58 && q.no >= 30 ? .15 : 0, calm: em}); b.x = b.cx + (q.te > 0 ? (Math.random() - .5) * 5 : 0); b.y = b.cy; b.px = d; b.z = 1; b.alpha = q.la > 0 ? .72 + .28 * Math.sin(t * 9) : 1; b.sand = g.bot + 8; b.glow = 0; if (R3.ready(q.sp, 'normal')) { ds.push(b); continue; } }
      const i = HINH['ca-' + q.sp]; if (co(i)) { c.save(); c.translate(b.cx, b.cy); c.scale(q.dir, 1); c.rotate(nghieng * .017); const h = d * i.naturalHeight / i.naturalWidth; c.drawImage(i, -d / 2, -h / 2, d, h); c.restore(); }
    }
    for (const [id, b] of than) if (!b.con) than.delete(id); else b.con = 0;
    if (co3) R3.draw(ds, W, H, {time: t, light: 1, gio: window.ReefGio && ReefGio(), rich: nhe() ? 0 : 1});
    // cá đói: một vòng nhỏ vơi dần trên đầu; đói lả thì vòng đỏ đếm ngược
    for (const q of g.ca) { if (q.vao > 0 || (q.no >= 34 && !q.la)) continue; const la = q.la > 0, k = la ? q.la / R.LA_T : q.no / 34, x = q.x, y = q.y - R.daiCa(q) * .34 - 17, r = la ? 11 + Math.sin(t * 10) * 1.2 : 9; c.lineCap = 'round'; vong(x, y, r, 'rgba(3,16,28,.7)', 6); c.strokeStyle = la ? '#ff5d4d' : '#ffc861'; c.lineWidth = 3.4; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); c.fillStyle = la ? '#ff8b7c' : '#ffe2a0'; c.fillRect(x - 1.4, y - 5, 2.8, 6); c.fillRect(x - 1.4, y + 2.6, 2.8, 2.8); }
  }

  const giu = (a, f) => { let j = 0; for (let i = 0; i < a.length; i++) if (f(a[i])) a[j++] = a[i]; a.length = j; return a; };      // dọn tại chỗ, không tạo mảng mới mỗi khung hình
  function tuoi(id) { let s = sinh.get(id); if (!s) sinh.set(id, s = {t0: t, x: t}); s.x = t; return t - s.t0; }                   // món vừa hiện ra được bao lâu
  const NG = [0, 42, 47, 50, 56], HAO = ['', 'rgba(150,232,255,.85)', 'rgba(255,186,40,.9)', 'rgba(255,70,140,.85)', 'rgba(70,140,255,.95)'];
  function veNgoc(n, g) {
    const tu = tuoi(n.id), day = n.nam > 0, s = sinh.get(n.id), het = n.nam > R.NGOC_NAM - 1.8, tho = .5 + .5 * Math.sin(t * 3.2 + n.id * 1.7);
    if (tu === 0) { bui(n.x, n.y, MAU_NGOC[n.k], 4, 60, 2.2); loeO(n.x, n.y, 26 + n.k * 5, MAU_NGOC[n.k], .32); }
    if (day && !s.day) { s.day = 1; gonO(n.x, n.y + 14, 24, '#fff6da', .4, .35); bui(n.x, n.y + 14, '#ffe9c0', 3, 42, 1.6); if (baoRoi) baoRoi(n.x, n.k); }
    const nd = day ? Math.min(1, n.nam / .42) : 1, nhay = nd < 1 ? Math.abs(Math.sin(nd * TAU)) * (1 - nd) * 13 : 0, w = NG[n.k] * nay(Math.min(1, tu / .3)) * (het ? .9 + .1 * Math.sin(n.nam * 18) : 1), y = n.y - nhay, cach = g.bot - n.y;
    if (cach < 90) { const k = 1 - cach / 90; c.save(); c.translate(n.x, g.bot + w * .4); c.scale(1, .3); sang(0, 0, w * (.75 - .2 * k), 'rgba(2,8,18,.85)', k); c.restore(); }      // bóng trên đáy, đậm dần khi ngọc rơi tới
    c.globalAlpha = het ? .55 + .45 * Math.abs(Math.sin(n.nam * 9)) : 1;
    sang(n.x, y, w * (.86 + .1 * tho), HAO[n.k], .62 + .3 * tho);
    c.save(); c.translate(n.x, y); if (n.k > 2) c.rotate(Math.sin(t * 2.2 + n.id) * (day ? .06 : .2)); const e = nd < .3 ? Math.sin(nd / .3 * Math.PI) * .14 : 0; c.scale(1 + e, 1 - e); ngocVe(n.k, 0, 0, w, em ? n.id * 5 | 0 : Math.floor(t * (day ? 9 : 15) + n.id * 5)); c.restore();
    const q = (t * .6 + n.id * .37) % 1; if (!em && q < .3) { const z = Math.sin(q / .3 * Math.PI); dat(saoS('#ffffff'), n.x + w * .19, y - w * .2, z * w * .34, q * 1.6); }
    if (!em && n.k > 1 && !nhe()) { const m = n.k === 4 ? 3 : 2; c.globalCompositeOperation = 'lighter'; for (let j = 0; j < m; j++) { const a = t * 1.9 + n.id + j * TAU / m; c.globalAlpha = .45 + .55 * Math.max(0, Math.sin(a * 2.3 + j)); dat(dom(MAU_NGOC[n.k]), n.x + Math.cos(a) * w * .56, y + Math.sin(a) * w * .3, 4.5); } c.globalCompositeOperation = 'source-over'; }
    c.globalAlpha = 1;
  }
  function khung(g, dt) {
    t += dt; c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.clearRect(0, 0, W, H);
    if (lac > 0 || lacTo) { lac = Math.max(0, lac - dt); const m = lac > 0 ? lacTo * Math.pow(lac / lacT, 1.6) : 0, s = m ? 'translate3d(' + (Math.sin(t * 47) * m * .7).toFixed(2) + 'px,' + (Math.cos(t * 39) * m).toFixed(2) + 'px,0) scale(' + (1 + m * .0052).toFixed(4) + ')' : ''; for (const e of CANH) e.style.transform = s; if (!m) lacTo = 0; }
    if (g) {
      veCa(g, dt);
      for (const f of g.moi) { const i = HINH['an' + f.k], s = (23 + f.k * 3) * nay(Math.min(1, tuoi(f.id) / .22)); if (co(i)) { const h = s * i.naturalHeight / i.naturalWidth; sang(f.x, f.y, s * .95, 'rgba(255,226,150,.5)'); c.save(); c.translate(f.x, f.y); c.rotate(Math.sin(t * 2.4 + f.id) * .5); c.drawImage(i, -s / 2, -h / 2, s, h); c.restore(); } else { c.fillStyle = '#9be36a'; c.beginPath(); c.arc(f.x, f.y, 5, 0, TAU); c.fill(); } }
      for (const n of g.ngoc) veNgoc(n, g);
      for (const b of g.thu) veThu(b, dt, g); for (const [id, s] of thu) if (!s.moi) thu.delete(id); else s.moi = 0;
      if (g.sap) for (let i = 0; i < g.sap.n; i++) { const ben = i % 2 ? -g.sap.ben : g.sap.ben, y = g.sap.ys[i], im = HINH[g.sap.k], nh = .55 + .45 * Math.sin(t * 9), x = ben < 0 ? 12 : W - 12, d = ben < 0 ? 1 : -1; sang(ben < 0 ? 0 : W, y, 105 + nh * 14, 'rgba(255,70,50,.7)', .72 * nh + .2); c.strokeStyle = 'rgba(255,214,180,' + nh + ')'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(x + d * j * 9, y - 10); c.lineTo(x + d * (j * 9 + 8), y); c.lineTo(x + d * j * 9, y + 10); c.stroke(); } if (co(im)) { c.save(); c.translate(x + d * 62, y); c.scale(d, 1); c.globalAlpha = .55 + .4 * nh; const s = g.sap.k === 'sua' ? 36 : 66, h = s * im.naturalHeight / im.naturalWidth; c.drawImage(im, -s / 2, -h / 2, s, h); c.restore(); } }
      if (g.te > 0) { c.strokeStyle = '#d79bff'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(W / 2 - 40 + i * 10, H - 104 + (Math.random() - .5) * 14); c.stroke(); }
    }
    if (song > 0) {                                            // Sóng Triều: ba lớp nước dâng từ đáy, bọt chạy trên ngọn
      song -= dt * 1.05; const y0 = H * song * 1.2 - 40;
      for (let j = 0; j < 3; j++) { const y = y0 + j * 46, q = c.createLinearGradient(0, y - 20, 0, y + 210); q.addColorStop(0, ['rgba(225,255,252,.75)', 'rgba(130,235,240,.5)', 'rgba(60,190,220,.4)'][j]); q.addColorStop(.3, 'rgba(60,190,220,.28)'); q.addColorStop(1, 'rgba(40,150,200,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(0, y + 210); for (let x = 0; x <= W; x += 15) c.lineTo(x, y + Math.sin(x * .022 + t * (6 + j) + j * 2) * 15 + Math.sin(x * .05 - t * 4) * 6); c.lineTo(W, y + 210); c.fill(); }
      if (!em) for (let j = 0; j < (nhe() ? 1 : 3) && hat.length < 210; j++) hat.push({x: Math.random() * W, y: y0 + 10, vx: (Math.random() - .5) * 40, vy: -70 - Math.random() * 90, t: 0, d: .5 + Math.random() * .5, bong: 1, r: 2 + Math.random() * 5});
    }
    for (const [id, v] of tayV) {                               // vệt nước theo ngón tay: đầu to, đuôi thuôn
      for (const d of v.d) d.t += dt; while (v.d.length && v.d[0].t > .22) v.d.shift(); if (v.d.length > 1) { c.lineCap = c.lineJoin = 'round'; for (let j = 1; j < v.d.length; j++) { const a = v.d[j - 1], b = v.d[j], k = (1 - b.t / .22) * (j / v.d.length); if (k <= 0) continue; c.globalAlpha = k * .75; c.strokeStyle = '#d9fbff'; c.lineWidth = 2 + 10 * k; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } c.globalAlpha = 1; } if (v.tha && v.d.length < 2) tayV.delete(id);
    }
    for (const v of gon) { v.t += dt / v.d; const k = Math.min(1, v.t), r = v.r * ra3(k); c.globalAlpha = (1 - k) * .85; c.strokeStyle = v.mau; c.lineWidth = 1 + 4 * (1 - k); c.beginPath(); c.ellipse(v.x, v.y, r, r * v.det, 0, 0, TAU); c.stroke(); } gon = giu(gon, v => v.t < 1);
    c.globalCompositeOperation = 'lighter'; for (const v of tia) { v.t += dt / .24; const k = Math.min(1, v.t), a = v.r * ra3(k), b = v.r * k * k; c.globalAlpha = 1 - k * k; c.strokeStyle = v.mau; c.lineCap = 'round'; c.lineWidth = 3.4 * (1 - k) + .6; c.beginPath(); c.moveTo(v.x + Math.cos(v.a) * b, v.y + Math.sin(v.a) * b); c.lineTo(v.x + Math.cos(v.a) * a, v.y + Math.sin(v.a) * a); c.stroke(); } tia = giu(tia, v => v.t < 1); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    for (const v of vet) {                                      // ngọn giáo bay kèm vệt nước
      v.t += dt; const k = Math.min(1, v.t / .075), m = Math.max(0, 1 - v.t / .2), a = Math.max(0, k - .5), px = v.x0 + (v.x - v.x0) * k, py = v.y0 + (v.y - v.y0) * k; c.globalAlpha = m; c.lineCap = 'round';
      for (const [d, mau] of [[9 * m + 2, v.mau], [3 * m + 1, '#fff']]) { c.globalAlpha = m * (d > 4 ? .5 : 1); c.strokeStyle = mau; c.lineWidth = d; c.beginPath(); c.moveTo(v.x0 + (v.x - v.x0) * a, v.y0 + (v.y - v.y0) * a); c.lineTo(px, py); c.stroke(); }
      if (v.g && k < 1 && co(HINH.giao)) { c.globalAlpha = 1; c.save(); c.translate(px, py); c.rotate(v.a + Math.PI / 4); c.drawImage(HINH.giao, -20, -20, 40, 41); c.restore(); } c.globalAlpha = 1;
    } vet = giu(vet, v => v.t < .2);
    for (const p of hat) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.bong) { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; } const m = 1 - p.t / p.d; if (m <= 0) continue; c.globalAlpha = Math.min(1, m * 1.6); if (p.bong) dat(botS(), p.x + Math.sin(p.t * 7 + p.r * 9) * 2.4, p.y, p.r * 1.25); else { c.globalCompositeOperation = 'lighter'; if (p.sao) dat(saoS(p.mau), p.x, p.y, p.r * 3.6 * m, p.t * 5); else dat(dom(p.mau), p.x, p.y, p.r * 2.6 * m); c.globalCompositeOperation = 'source-over'; } } c.globalAlpha = 1; hat = giu(hat, p => p.t < p.d);
    if (loe.length) { c.globalCompositeOperation = 'lighter'; for (const v of loe) { v.t += dt / v.d; const k = Math.min(1, v.t), z = k < .3 ? ra3(k / .3) : 1 - Math.pow((k - .3) / .7, 2); if (z <= 0) continue; c.globalAlpha = em ? z * .35 : z; dat(saoS(v.mau), v.x, v.y, v.r * (.55 + .45 * z), v.a + k * .4); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; loe = giu(loe, v => v.t < 1); }
    if (mua > 0) { mua -= dt; if (!em) for (let j = 0; j < (nhe() ? 1 : 3) && hat.length < 210; j++) hat.push({x: Math.random() * W, y: H * (.35 + Math.random() * .6), vx: (Math.random() - .5) * 60, vy: -150 - Math.random() * 230, t: 0, d: .8 + Math.random() * .7, mau: MAU_NGOC[1 + Math.random() * 4 | 0], r: 3 + Math.random() * 3.4, sao: Math.random() < .5}); }
    for (const b of bay) {                                      // ngọc bay về ô Ngọc: vòng cung, đuôi sáng, chạm ô thì tóe
      b.t += dt / .44; const q = Math.min(1, b.t), e = q * q * (1.4 - .4 * q), x = b.x + (dich.x - b.x) * e + Math.sin(q * Math.PI) * (b.x < W / 2 ? 34 : -34), y = b.y + (dich.y - b.y) * e - Math.sin(q * Math.PI) * 30, w = NG[b.k] * (1.12 - .42 * q);
      if (!em && b.cu !== undefined) { c.globalCompositeOperation = 'lighter'; const n = nhe() ? 2 : 5; for (let j = 1; j <= n; j++) { c.globalAlpha = .5 * (1 - j / (n + 1)); dat(dom(MAU_NGOC[b.k]), x + (b.cu - x) * j * .62, y + (b.cv - y) * j * .62, w * .36 * (1 - j / (n + 2))); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      if (dt) { b.cu = x; b.cv = y; } ngocVe(b.k, x, y, w, Math.floor(b.t * 30)); if (b.t >= 1) { if (bao) bao(b.k); bui(dich.x, dich.y, MAU_NGOC[b.k], 3, 80, 2.2); loeO(dich.x, dich.y, 24 + b.k * 4, MAU_NGOC[b.k], .24); }
    } bay = giu(bay, b => b.t < 1);
    for (const n of chu) { n.t += dt; const m = Math.min(1, (1 - n.t) * 3); if (m > 0) { c.globalAlpha = m; chuNet(n.s, n.x, n.y - ra3(n.t) * 34, n.to * nay(Math.min(1, n.t / .16)), n.mau); } } c.globalAlpha = 1; chu = giu(chu, n => n.t < 1);
    if (chop > 0) { chop = Math.max(0, chop - dt * 1.6); if (!em) { c.globalAlpha = chop; c.fillStyle = '#eafcff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } }
    for (const [id, s] of sinh) if (t - s.x > .5) sinh.delete(id);
  }
  return {khung, su, giao, tay, cham: (x, y) => gonO(x, y, 15, '#e8fbff', .3, .5), noi, bui, toi: f => { bao = f; }, roi: f => { baoRoi = f; },
    co(h, k) { H = h; const d = k * (window.LumaGfx ? LumaGfx.dpr(2) : Math.min(2, devicePixelRatio || 1)); const w = Math.round(W * d), h2 = Math.round(H * d); for (const x of [cvCa, cv]) if (x.width !== w || x.height !== h2) { x.width = w; x.height = h2; } },
    dich(x, y) { dich = {x, y}; }, moi() { than.clear(); thu.clear(); hat = []; chu = []; bay = []; vet = []; gon = []; tia = []; loe = []; tayV.clear(); sinh.clear(); song = lac = chop = mua = 0; },
    san: ds => { if (R3 && R3.ok()) ds.forEach(k => R3.ready(k, 'normal')); }, hinh: HINH};
};
