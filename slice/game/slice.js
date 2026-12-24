/* LUMA SLICE — vòng chơi của bản chơi thử: vuốt → lõi luật (core/slice.js) → hình, tiếng, chữ nổi.
 * Tệp cùng thư mục: cat.js cắt khối · qua.js hình quả · canh.js sân khấu và hạt · tieng.js tiếng.
 * Tham số thử: ?seed=5 cố định loạt quả · ?dot=6 vào thẳng đợt 6 · ?phep=song,lua,set có sẵn phép · ?fps=1 hiện khung hình · ?tay=1 máy tự vuốt (chỉ để chụp và đo). */
import * as THREE from 'three';
import { cat, traNua, kho0 } from 'slice/cat';
import { dungQua, dungGai, vetNut } from 'slice/qua';
import { rd, canh, cam, tam, khop, Dai, vet, phun, loang, vong, chayHat, donSan } from 'slice/canh';
import { mo as moTieng, keu, nhac } from 'slice/tieng';
import { taoGiaoDien } from 'slice/giao-dien';
import { veDao, sucManh } from 'slice/dao';
import { noiXem } from 'slice/xem';

const R = window.SLICE_CORE, XEM = !!window.LumaXem, $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), stage = $('stage');
const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const prefs = () => lsJ('lpPrefs') || {}; let pf = prefs(); addEventListener('storage', () => { pf = prefs(); });
const it = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => pf.calm === undefined || pf.calm === null ? it.matches : !!pf.calm;
const rung = ms => { if (!XEM && pf.hap !== false && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); };
const so = n => Number(n).toLocaleString();
const save = R.normalizeSave(lsJ('lpSliceState')), hom = () => new Date().toLocaleDateString('sv-SE'); let cheDo = 'votan';

const KIEU = dungQua(R.QUA); kho0(48);
let trumK = KIEU.dua, trumR = 47, g = null, mode = 'cho', bu = 0, last = 0, khung = 0, lac = 0, trumM = null, diemHien = 0;

/* ---------- vật trong sân ---------- */
const khoQ = {}, vat = new Map(), nua = [], v3 = new THREE.Vector3(), qI = new THREE.Quaternion(), qX = new THREE.Quaternion(), TR = new THREE.Vector3(0, 0, 1);
function layVat(loai) { const k = khoQ[loai] || (khoQ[loai] = []); let m = k.pop(); if (!m) { m = loai === 'gai' ? dungGai(R.GAI.r) : new THREE.Mesh(KIEU[loai].geo, KIEU[loai].vl[0]); if (loai !== 'gai' && KIEU[loai].laGoc) m.add(KIEU[loai].laGoc.clone()); m.loai = loai; canh.add(m); } m.visible = true; return m; }
function traVat(m) { m.visible = false; if (m.nut) { m.remove(m.nut); m.nut = null; } khoQ[m.loai].push(m); }
function capVat(dt) {
  const con = new Set();
  for (const q of g.qua) {
    con.add(q.id); let m = vat.get(q.id);
    if (!m) { m = layVat(q.loai); m.quaternion.setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)); m.truc = new THREE.Vector3(Math.random() - .5, Math.random() - .5, .5).normalize(); m.vr = 1.4 + Math.abs(q.vr) * .8; m.position.z = -((q.id % 9) * 110); vat.set(q.id, m); }
    m.position.x = q.x; m.position.y = q.y; m.quaternion.premultiply(qX.setFromAxisAngle(m.truc, m.vr * dt));
  }
  for (const [id, m] of vat) if (!con.has(id)) { vat.delete(id); traVat(m); }
}
/* xẻ đôi theo đúng đường vuốt; lech: đường chém lệch tâm bao nhiêu */
function xe(m, geo, vl, x, y, r, goc, lech, vx, vy, ti = 1, ids, vo) {
  const nx = -Math.sin(goc), ny = Math.cos(goc); v3.set(nx, ny, 0).applyQuaternion(qI.copy(m.quaternion).invert());
  const hai = cat(geo, v3, Math.max(-r * .5, Math.min(r * .5, lech)) / ti);
  const ra = hai.map((h, i) => {
    const o = nuaKho.pop() || new THREE.Mesh(), d = i ? -1 : 1; o.geometry = h; o.material = vl; o.visible = true; o.frustumCulled = false; if (!o.parent) canh.add(o);
    o.position.copy(h.userData.tam).applyQuaternion(m.quaternion).multiplyScalar(ti).add(m.position); o.quaternion.copy(m.quaternion); o.scale.setScalar(ti);
    // văng ra hai bên đường chém, bị kéo theo hướng dao; ngửa mặt ruột về phía người chơi
    const van = 95 + Math.random() * 60, keo = 60 + Math.random() * 60;
    o.vx = vx * .5 + nx * d * van + Math.cos(goc) * keo; o.vy = Math.max(vy * .35, -120) + ny * d * van + Math.sin(goc) * keo + 70;
    o.tr = new THREE.Vector3(Math.cos(goc), Math.sin(goc), 0).multiplyScalar(-d); o.ngua = .8 + Math.random() * .4; o.lat = (.9 + Math.random() * 1.7) * (Math.random() < .3 ? -1 : 1); o.tw = 0; o.lan = (Math.random() - .5) * 5 - d * 1.2; o.geoN = h; o.mid = ids && !vo ? ids[i] : 0; o.r = r * .62; nua.push(o); return o;
  });
  if (vo) ra.forEach((o, i) => tach(o, goc + Math.PI / 2, 0, ids.slice(i * 2, i * 2 + 2)));      // vỡ luôn 4 miếng
}
/* chém tiếp một mảnh đang bay */
function tach(o, goc, lech, ids) { const i = nua.indexOf(o); if (i < 0) return; nua.splice(i, 1); o.visible = false; xe(o, o.geometry, o.material, 0, 0, o.r, goc, lech, o.vx, o.vy, o.scale.x, ids); traNua(o.geoN); nuaKho.push(o); }
/* mảnh lõi còn giữ thì theo đúng chỗ lõi tính; lõi bỏ rồi thì tự rơi tiếp */
const theo = new Map();
const nuaKho = [];
function chayNua(dt) {
  theo.clear(); if (g && g.manh) for (const m of g.manh) theo.set(m.id, m);
  for (let i = nua.length - 1; i >= 0; i--) {
    const o = nua[i], m = o.mid && theo.get(o.mid); if (m) { o.position.x = m.x; o.position.y = m.y; o.vx = m.vx; o.vy = m.vy; } else { o.vy -= R.G * 1.25 * dt; o.position.x += o.vx * dt; o.position.y += o.vy * dt; }
    const con = o.ngua - o.tw, b = Math.min(con, con * 11 * dt + .4 * dt); if (con > .01) { o.tw += b; o.quaternion.premultiply(qX.setFromAxisAngle(o.tr, b)); } else o.quaternion.premultiply(qX.setFromAxisAngle(o.tr, o.lat * dt));      // lộ mặt ruột trước, rồi lật tiếp cho thấy cả vỏ
    o.quaternion.premultiply(qX.setFromAxisAngle(TR, o.lan * dt));
    if (o.position.y < -130) boNua(i);
  }
}
function boNua(i) { const o = nua[i]; o.visible = false; traNua(o.geoN); nuaKho.push(o); nua.splice(i, 1); }

/* ---------- vệt chém của ngón tay ---------- */
let duong = []; const SONG = +Q.get('vet') || 130;
function veKiem(now) { duong = duong.filter(p => now - p.t < SONG); const n = duong.length; veDao(duong.map((p, i) => [p.x, p.y, Math.max(0, 1 - (now - p.t) / SONG) * (.35 + .65 * i / n)]), g && (mode === 'choi' || mode === 'tat') ? g.phep : {}, now, calm()); }

/* ---------- chữ nổi ---------- */
const chuKho = [...Array(14)].map(() => { const e = document.createElement('div'); e.className = 'slT'; $('fx').appendChild(e); return e; }); let ci = 0;
function chu(t, x, y, kieu = '') { const e = chuKho[ci++ % chuKho.length]; e.className = 'slT ' + kieu; e.innerHTML = t; const h = /b[456]/.test(kieu) ? 185 : kieu.includes('to') ? 105 : 60; e.style.left = Math.max(h, Math.min(450 - h, x)) + 'px'; e.style.top = Math.max(150, Math.min(tam.H - 60, tam.H - y)) + 'px'; chuMoi.add(e); return e; }
const chuMoi = new Set();      // chữ chờ hiện: cả khung chỉ bắt trình duyệt tính lại bố cục một lần
function hienChu() { if (!chuMoi.size) return; void $('fx').offsetWidth; for (const e of chuMoi) e.classList.add('on'); chuMoi.clear(); }
const le = [];      // chữ điểm lẻ vừa hiện, để nhường chỗ khi nhát đó thành combo

/* ---------- biểu tượng ---------- */
const S = p => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const IC = {
  rong: S('<path d="M3 20 19.5 3.5c1 3-.2 6.4-3 9.200L7 20.500z" fill="currentColor"/><path d="M2.500 14.500 12 5M9.500 22 19 13.500" fill="none" stroke="currentColor" stroke-width="1.500" stroke-dasharray="2.500 2.500" opacity=".7"/>'),
  song: S('<path d="M3 17 16 3.500c.6 2.600-.3 5.200-2.500 7.500L6 18.500z" fill="currentColor"/><path d="M9.500 21 21 9c.6 2.400-.2 4.900-2.300 7L12 22z" fill="currentColor" opacity=".75"/>'),
  bang: S('<g fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"><path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800"/><path d="m9.500 4.500 2.500 2.300 2.500-2.300M9.500 19.500l2.500-2.300 2.500 2.300M3.900 10.800l3.200-1-.8-3.300M20.100 13.200l-3.200 1 .8 3.300M20.100 10.800l-3.200-1 .8-3.300M3.900 13.200l3.200 1-.8 3.300" stroke-width="1.500"/></g>'),
  lua: S('<path d="M12.500 2c.8 3.600 5.900 6 5.900 11.900A6.400 6.400 0 0 1 12 21.500a6.400 6.400 0 0 1-6.400-6.700c0-3.300 2.100-4.900 2.700-7.500 1.500.8 2.200 2 2.300 3.400C12.300 8.600 13 5.500 12.500 2z" fill="currentColor"/><path d="M12.200 12.500c.3 1.800 2.500 2.600 2.500 5a2.700 2.700 0 0 1-5.400 0c0-2 1.900-2.900 2.900-5z" fill="#241205" opacity=".55"/>'),
  set: S('<path d="M13.800 1.800 4.500 13.600h6l-1.500 8.600L19.500 9.800h-6.300z" fill="currentColor"/>'),
  khien: S('<path d="M12 2 20 5v6.300c0 5-3.300 8.700-8 10.700-4.700-2-8-5.700-8-10.700V5z" fill="currentColor"/><path d="M12 5v13.800c3-1.600 5.200-4 5.200-7.600V6.900z" fill="#241205" opacity=".35"/>'),
  hut: S('<path d="M5 3h4.500v9a2.500 2.500 0 0 0 5 0V3H19v9a7 7 0 0 1-14 0z" fill="currentColor"/><path d="M5 3h4.500v3.500H5zM14.500 3H19v3.500h-4.500z" fill="#fff" opacity=".85"/>'),
  luoi: S('<path d="M2.500 13c5 6 14 6 19 0M4.500 16.500c4.500 4.500 10.500 4.500 15 0M8 15.200l-1.500 5M12 16.500v5M16 15.200l1.500 5" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/><path d="M12 2 7.500 7H10.500v4.500h3V7h3z" fill="currentColor"/>'),
  mua: S('<path d="M7 1.500v5M17 3v5M12 9.500v3" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" opacity=".6"/><circle cx="7" cy="11.500" r="3.700" fill="currentColor"/><circle cx="17" cy="13" r="3.700" fill="currentColor"/><circle cx="12" cy="18.300" r="3.900" fill="currentColor"/>'),
  phale: S('<path d="M7 3h10l5 6.500L12 22 2 9.500z" fill="currentColor"/><path d="M7 3l5 6.500L17 3M2 9.500h20M12 9.500V22" fill="none" stroke="#2a0f3a" stroke-width="1.100" opacity=".5"/>'),
  trum: S('<circle cx="12" cy="12" r="9.500" fill="currentColor"/><path d="M13.500 2.500 9 9l5 3-4.500 9.500" fill="none" stroke="#1b0508" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>'),
  lieu: S('<path d="M12 21S3.400 15.500 3.400 9.200C3.400 6 5.800 3.800 8.600 3.800c1.500 0 2.800.8 3.400 2 .6-1.200 1.900-2 3.400-2 2.800 0 5.200 2.200 5.200 5.400C20.600 15.500 12 21 12 21z" fill="currentColor"/><path d="M3 21 21 3" stroke="#fff3cf" stroke-width="2.600" stroke-linecap="round"/>'),
  tim: S('<path d="M12 21S3.400 15.500 3.400 9.200C3.400 6 5.800 3.800 8.600 3.800c1.500 0 2.800.8 3.400 2 .6-1.200 1.900-2 3.400-2 2.800 0 5.200 2.200 5.200 5.400C20.600 15.500 12 21 12 21z" fill="currentColor"/>')
};
const MAU = {rong: '#ffe3a0', song: '#ffd05a', bang: '#8fe4ff', lua: '#ff9a4a', set: '#d9c2ff', khien: '#9ff0b8', hut: '#ff8f8f', luoi: '#c4f08a', mua: '#ffcf6b', phale: '#eeb0ff', trum: '#ff7a80', lieu: '#ff5a6e'};

/* ---------- thanh trên ---------- */
const icGhep = k => R.GHEP[k].can.map(p => '<span style="color:' + MAU[p] + '">' + IC[p] + '</span>').join('');
/* sân ấm dần theo tổng bậc phép; ba chấm: đợt thứ mấy trước trùm */
function nhiet() { $('nhiet').style.opacity = g && g.mode !== 'gio' ? Math.min(.75, sucManh(g.phep) / 18) : 0; }
function chamDot() { const e = $('dotT'); e.hidden = !g || g.mode === 'gio'; if (e.hidden) return; const n = (g.w - 1) % 3 + 1; e.innerHTML = [1, 2, 3].map(i => '<i class="' + (i <= n ? 'co' : '') + '"></i>').join('') + '<b class="' + (g.pha === 'trum' ? 'co' : '') + '">' + IC.trum + '</b>'; e.setAttribute('aria-label', 'Tiến độ tới trùm'); }
function hud() { nhiet(); chamDot(); if (g.mode === 'gio') { $('tim').innerHTML = '<b id="gio"></b>'; $('phepCo').innerHTML = ''; return; } $('tim').innerHTML = [0, 1, 2].map(i => '<i class="' + (i < g.tim ? '' : 'mat') + '">' + IC.tim + '</i>').join(''); $('tim').setAttribute('aria-label', g.tim + ' trái tim');
  $('phepCo').innerHTML = Object.keys(R.GHEP).filter(k => R.coGhep(g, k)).map(k => '<i class="gh" title="' + R.GHEP[k].ten + '">' + icGhep(k) + '</i>').join('') + Object.keys(g.phep).map(p => '<i style="color:' + MAU[p] + '" title="' + R.PHEP[p].ten + '">' + IC[p] + '<s>' + Array.from({length: g.phep[p]}, () => '<u></u>').join('') + '</s></i>').join(''); }
let heCu = 1; function he() { const c = $('chuoi'); c.hidden = !g.chuoi; c.firstChild.style.transform = 'scaleX(' + (R.he(g) >= 5 ? 1 : (g.chuoi % 12) / 12) + ')'; c.classList.toggle('day', R.he(g) >= 5); const h = R.he(g), e = $('he'); e.textContent = h > 1 ? '×' + h : ''; if (h > heCu) { e.classList.remove('nay'); void e.offsetWidth; e.classList.add('nay'); } heCu = h; }

/* ---------- màn phủ ---------- */
const ovl = $('overlay'); function phu(html, lop = '') { document.body.classList.toggle('cho-man', lop === 'cho'); ovl.innerHTML = html; ovl.className = lop; ovl.hidden = !html; document.body.classList.toggle('coPhu', !!html); }
function manCho() { $('nhiet').style.opacity = 0; $('dotT').hidden = true; $('chuoi').hidden = true; mode = 'cho'; kqXem = null; nhac('cho'); g = null; tay = null; donTreo(); donSan(); for (const [id, m] of vat) { vat.delete(id); traVat(m); } while (nua.length) boNua(0); if (XEM) return phu(''); GD.cho({save, day: hom(), mode: cheDo, onMode: m => { cheDo = m; }, onStart: () => save.hoc || Q.has('seed') ? vao() : huongDan(vao), onHoc: () => huongDan(manCho)}); }
/* người mới bấm Bắt đầu thì xem hướng dẫn một lần rồi vào ván luôn */
function huongDan(xong) { mode = 'hoc'; donTreo(); donSan(); while (nua.length) boNua(0); GD.hoc({onXong: () => { save.hoc = true; lsSet('lpSliceState', save); xong(); }}); }
function vao() {
  if (cheDo === 'ngay') { if (!R.moNgay(save, hom())) return manCho(); lsSet('lpSliceState', save); }      // vào là mất lượt hôm nay
  moTieng(); nhac('choi'); phu(''); tay = null; donTreo(); donSan(); while (nua.length) boNua(0); if (trumM) { canh.remove(trumM); trumM = null; } duong = []; anBao();
  g = R.newGame({mode: cheDo, seed: Q.has('seed') ? +Q.get('seed') : cheDo === 'ngay' ? R.hatNgay(hom()) : undefined}); if (Q.get('dot')) g.w = Math.max(1, +Q.get('dot') | 0); (Q.get('phep') || '').split(',').forEach(p => { if (R.PHEP[p]) g.phep[p] = Math.min(R.PHEP[p].max, (g.phep[p] || 0) + 1); });
  heCu = 1; diemHien = 0; bu = 0; khung = 0; kqXem = null; mode = 'choi'; hud(); he(); $('diem').textContent = '0'; last = 0; if (window.LumaLive) LumaLive.full();
}
/* mô tả đủ nghĩa khi đứng một mình: thẻ chọn viết bậc 2, 3 theo kiểu "hơn nữa", ở màn tạm dừng thì phải nói rõ cả tác dụng */
const TA = {rong: ['', 'Chém sượt xa hơn vẫn đứt', 'Chém sượt rất xa vẫn đứt'], song: ['', '', 'Hai nhát phụ hai bên, vươn xa'], hut: ['', 'Quả ở xa hơn cũng bị hút vào dao', 'Quả ở rất xa cũng bị hút vào dao'], bang: ['', 'Cứ 10 quả liên tiếp, chậm lại 2 giây', 'Cứ 10 quả liên tiếp, chậm lại 2,5 giây'],
  lua: ['', 'Nhát đẹp nổ rộng, cắt quả ở gần', 'Nhát đẹp nổ rất rộng, cắt quả quanh đó'], set: ['', 'Nhát 3 quả đánh lan 2 quả', 'Nhát 3 quả đánh lan 3 quả']};
/* phép đang có, cho màn tạm dừng: đòn ghép trước, rồi từng phép kèm bậc và phép ghép được */
function boPhep() {
  if (g.mode === 'gio') return '';
  const co = Object.keys(g.phep).filter(p => g.phep[p]), gh = Object.keys(R.GHEP).filter(k => R.coGhep(g, k));
  if (!co.length) return '<p class="slP">Chưa có phép nào, xong đợt sẽ được chọn</p>';
  return '<div class="slCo" tabindex="0" role="group" aria-label="Phép đang có">' + gh.map(k => '<div class="gh"><span class="ic">' + icGhep(k) + '</span><span class="tx"><b>' + R.GHEP[k].ten + '</b><small>' + R.GHEP[k].mo + '</small></span></div>').join('') +
    co.map(p => { const b = g.phep[p], m = R.PHEP[p].max; return '<div style="--m:' + MAU[p] + '"><span class="ic">' + IC[p] + '</span><span class="tx"><b>' + R.PHEP[p].ten + '</b><small>' + ((TA[p] || [])[b - 1] || R.PHEP[p].mo[b - 1]) + '</small>' + (gh.some(k => R.GHEP[k].can.includes(p)) ? '' : goiGhep(p)) + '</span><span class="bc" role="img" aria-label="Bậc ' + b + '">' + Array.from({length: m}, (_, k) => '<i class="' + (k < b ? 'co' : '') + '"></i>').join('') + '</span></div>'; }).join('') + '</div>';
}
function tamDung() { if (mode !== 'choi') return; mode = 'dung'; ngatVuot(); nhac('choi', true); phu('<h2>Tạm dừng</h2>' + boPhep() + '<button class="btnGold" id="goBtn">TIẾP TỤC</button>' + (cheDo === 'ngay' ? '' : '<button class="btnGhost" id="reBtn">Chơi lại từ đầu</button>') + '<a class="btnGhost" href="../index.html">Về Plaza</a>', 'dung'); $('goBtn').onclick = tiep; if ($('reBtn')) $('reBtn').onclick = async () => { if (!window.LumaConfirm || await LumaConfirm.lose({title: 'Bỏ ván này?', okText: 'CHƠI LẠI'})) vao(); }; }
function tiep() { moTieng(); nhac('choi'); phu(''); mode = 'choi'; last = 0; if (g.pha === 'chon') manChon(g.chon.map(p => ({id: p, bac: R.bac(g, p) + 1}))); }
const GD = taoGiaoDien({R, phu, so, IC, MAU});
let chonLuc = 0, kqXem = null;
/* dòng ghép đôi trên thẻ: chọn là ra ghép, hoặc còn cần phép nào */
function goiGhep(p) { for (const k in R.GHEP) { const c = R.GHEP[k].can; if (!c.includes(p) || R.coGhep(g, k)) continue; const kia = c.find(x => x !== p); if (R.bac(g, kia)) return '<em class="ra"><b>Ghép ra</b> <span>' + R.GHEP[k].ten + '</span></em>'; } const k = Object.keys(R.GHEP).find(k => R.GHEP[k].can.includes(p) && !R.coGhep(g, k)); return k ? '<em><b>Ghép với</b> <span>' + R.PHEP[R.GHEP[k].can.find(x => x !== p)].ten + '</span></em>' : ''; }
/* biểu tượng vừa chọn bay xuống thanh phép */
function bayXuong(el, mau) { if (calm() || !el.animate) return; const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(), k = s.width / 450, b = document.createElement('i'); b.className = 'slBay'; b.style.color = mau; b.innerHTML = el.innerHTML; b.style.left = (r.left - s.left) / k + 'px'; b.style.top = (r.top - s.top) / k + 'px'; stage.appendChild(b);
  b.animate([{transform: 'none'}, {transform: 'translate(' + (225 - 33 - (r.left - s.left) / k) * .4 + 'px,-40px) scale(1.5)', offset: .35}, {transform: 'translate(' + (225 - 33 - (r.left - s.left) / k) + 'px,' + (s.height / k - 60 - (r.top - s.top) / k) + 'px) scale(.45)', opacity: .6}], {duration: 620, easing: 'cubic-bezier(.5,0,.3,1)'}).onfinish = () => { b.remove(); if (mode === 'choi') { vong(225, 40, 110, mau, .45); phun(225, 40, new THREE.Color(mau), 26, 1.57, 380, 2.4); } }; }
function manChon(ds) {
  mode = 'choi'; ngatVuot(); nhac('choi', true); chonLuc = performance.now();
  phu('<h2>Đợt ' + (g.w + 1) + '</h2><p class="slP">Chọn một phép cho lưỡi dao</p><div class="slChon">' + ds.map((d, i) => '<button type="button" data-i="' + i + '" style="--m:' + MAU[d.id] + ';--d:' + i + '"><span class="ic">' + IC[d.id] + '</span><span class="tx"><b>' + R.PHEP[d.id].ten + '</b><small>' + R.PHEP[d.id].mo[d.bac - 1] + '</small>' + goiGhep(d.id) + '</span><span class="bc" aria-label="Bậc ' + d.bac + '">' + Array.from({length: R.PHEP[d.id].max}, (_, k) => k + 1).map(k => '<i class="' + (k <= d.bac ? 'co' : '') + '"></i>').join('') + '</span></button>').join('') + '</div>', 'chon');
  ovl.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { if (performance.now() - chonLuc < 350) return; const ic = b.querySelector('.ic'), mau = b.style.getPropertyValue('--m'); if (R.pick(g, +b.dataset.i)) { bayXuong(ic, mau); keu('chon'); nhac('choi'); rung(12); phu(''); hud(); last = 0; } }; });
}
function manHet() {
  nhac('cho');
  for (const [id, m] of vat) { vat.delete(id); traVat(m); } g.qua.length = g.cho.length = 0; while (nua.length) boNua(0); anBao();
  mode = 'het'; const kq = R.chot(save, g, hom()); lsSet('lpSliceState', save); if (kq.vang) congVang(kq.vang); kqXem = {k: 'van', n: g.diem, rec: kq.moi && g.diem > 0 ? 1 : 0};
  GD.het({g, kq, save, day: hom(), onLai: vao, onCho: manCho});
}
/* ví chung toàn Plaza */
function congVang(n) { const w = lsJ('lpSharedWallet'), co = w && typeof w.gold === 'number', c = co ? w : {chips: 20000, gold: 5}; lsSet('lpSharedWallet', {chips: Math.max(0, Math.floor(c.chips || 0)), gold: Math.max(0, Math.floor(c.gold)) + n, updatedAt: Date.now(), source: 'slice'}); if (window.LumaGold) LumaGold.gain(n, {from: {x: innerWidth / 2, y: innerHeight * .5}}); }

/* ---------- báo cầu gai sắp lên ---------- */
const baoKho = [...Array(5)].map(() => { const e = document.createElement('i'); e.className = 'slBao'; e.innerHTML = S('<path d="M12 3 22 20H2z" fill="currentColor"/><path d="M12 9v5.500M12 17.200v.3" stroke="#2a0503" stroke-width="2.200" stroke-linecap="round"/>'); $('fx').appendChild(e); return {e, id: 0}; });
function anBao() { baoKho.forEach(b => { b.e.classList.remove('on'); b.id = 0; }); }
function capBao() { const ds = g.cho.filter(q => q.loai === 'gai'); baoKho.forEach((b, i) => { const q = ds[i]; b.e.classList.toggle('on', !!q); if (q) b.e.style.left = q.x + 'px'; }); }

/* ---------- vết nứt trên trùm: bốn đường dựng sẵn trên mặt cầu bán kính 1, mỗi nhát trúng dán thêm một đường vào mặt đang quay về người chơi ---------- */
const nutGeo = [0, 1, 2, 3].map(() => { const ds = []; let lech = 0; for (let i = 0; i <= 9; i++) { const a = -.6 + i * .133; lech += (Math.random() - .5) * .16; ds.push(new THREE.Vector3(Math.sin(a), Math.sin(lech) * Math.cos(a), Math.cos(a) * Math.cos(lech)).normalize().multiplyScalar(1.012)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ds, false, 'catmullrom', 0), 36, .017, 4); });
const nutVl = new THREE.MeshBasicMaterial({color: '#fff1d6'}), qN = new THREE.Quaternion(); let soNut = 0;
function nutTrum(goc) {
  if (!trumM || soNut >= 26) return; let n = trumM.getObjectByName('nut'); if (!n) { n = new THREE.Group(); n.name = 'nut'; n.scale.set(...trumK.dang).multiplyScalar(trumR); trumM.add(n); }
  const m = new THREE.Mesh(nutGeo[soNut++ % 4], nutVl);
  v3.set((Math.random() - .5) * 1.1, (Math.random() - .5) * 1.1, 1).normalize(); qN.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3).multiply(qX.setFromAxisAngle(TR, goc + (Math.random() - .5) * .9));
  m.quaternion.copy(trumM.quaternion).invert().multiply(qN); n.add(m);
}

/* cam bóc vỏ: lớp 1 cùi trắng, lớp 2 múi mọng */
function mui(nen, khe, gan, rong) {      // mặt múi cam trải quanh quả: 10 múi, khe giữa các múi, gân nhỏ
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = nen; x.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 1100; i++) { const X = Math.random() * 1024, Y = Math.random() * 256; x.strokeStyle = gan; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (Math.random() - .5) * 12, Y + 8 + Math.random() * 22); x.stroke(); }
  for (let i = 0; i < 10; i++) { const X = (i + .5) * 102.4, g = x.createLinearGradient(X - rong * 2, 0, X + rong * 2, 0); g.addColorStop(0, khe + '00'); g.addColorStop(.5, khe); g.addColorStop(1, khe + '00'); x.fillStyle = g; x.fillRect(X - rong * 2, 0, rong * 4, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const LOP_VL = [null, new THREE.MeshStandardMaterial({map: mui('#ffc472', '#fff0d2', 'rgba(255,240,210,.5)', 16), roughness: .8}), new THREE.MeshStandardMaterial({map: mui('#ff8a12', '#a83f00', 'rgba(255,196,90,.55)', 6), roughness: .2, emissive: '#6a2200', emissiveIntensity: .45})];
const TEN_TRUM = {dua: ['Trùm dưa hấu', 'Chém thật nhiều nhát'], xoai: ['Trùm xoài', 'Nó lắc qua lại, chém theo'], long: ['Trùm thanh long', 'Xòe vảy thì dừng tay'], cam: ['Trùm cam', 'Bóc từng lớp vỏ']};
function lopTrum(lop) { if (!trumM || trumM.lop === lop || !LOP_VL[lop]) return; trumM.lop = lop; trumM.material = LOP_VL[lop]; trumM.clear(); soNut = 0; }
function dungTrum(loai) { trumK = KIEU[loai]; trumR = R.QUA[loai].r; trumM = new THREE.Mesh(trumK.geo, trumK.vl[0]); if (trumK.laGoc) trumM.add(trumK.laGoc.clone()); trumM.scale.setScalar(.01); trumM.nay = 0; soNut = 0; canh.add(trumM); $('trumB').hidden = false; }

/* ---------- sự kiện từ lõi ---------- */
let tCat = 0, soCat = 0;
function su(e) {
  const K = KIEU[e.loai];
  if (e.t === 'cut') {
    const m = vat.get(e.id) || (() => { const n = layVat(e.loai); n.position.set(e.x, e.y, 0); return n; })(); vat.delete(e.id); m.position.x = e.x; m.position.y = e.y; xe(m, K.geo, K.vl, e.x, e.y, e.r, e.goc, e.lech, e.vx, e.vy, 1, e.manh, e.vo); traVat(m);
    if (e.vo) { keu('dep', {bac: 3}); vong(e.x, e.y, e.r * 2.4, '#fff0c0', .3); }
    phun(e.x, e.y, K.c, 16 + e.r * .35, e.goc, 330, 1.3); loang(e.x + (Math.random() - .5) * 20, e.y + (Math.random() - .5) * 20, K.c, e.r, e.goc);
    const now = performance.now(); if (now - tCat > 45) soCat = 0; tCat = now; if (soCat++ < 3) { keu('cat', {cung: K.cung, loai: e.loai}); if (soCat === 1) keu('suc', {lv: sucManh(g.phep)}); } rung(e.dep ? 14 : 8);
    le.push({el: chu('+' + e.diem, e.x, e.y + (e.dep ? 34 : 30), e.dep ? 'dep' : ''), t: now, chu: '+' + e.diem}); if (le.length > 12) le.shift();
    if (e.dep) { keu('dep', {bac: Math.floor(e.chuoi / 6)}); vet([[e.x - Math.cos(e.goc) * e.r * 2.1, e.y - Math.sin(e.goc) * e.r * 2.1], [e.x + Math.cos(e.goc) * e.r * 2.1, e.y + Math.sin(e.goc) * e.r * 2.1]], '#fff0c0', 6, .2); if (!calm()) khung = Math.max(khung, .034); }
    he();
  } else if (e.t === 'manh') {
    const o = nua.find(n => n.mid === e.id); if (o) tach(o, e.goc, e.lech, e.manh);
    phun(e.x, e.y, K.c, 10, e.goc, 280, 1); keu('cat', {cung: K.cung, loai: e.loai, nhe: true}); rung(8); chu('×' + e.so, e.x, e.y + 26, 'manh'); vet([[e.x - Math.cos(e.goc) * e.r * 1.8, e.y - Math.sin(e.goc) * e.r * 1.8], [e.x + Math.cos(e.goc) * e.r * 1.8, e.y + Math.sin(e.goc) * e.r * 1.8]], '#fff0c0', 4, .14);
  } else if (e.t === 'combo') { const gio = performance.now(); le.splice(-e.n).forEach(o => { if (gio - o.t < 700 && o.el.innerHTML === o.chu) { chuMoi.delete(o.el); o.el.classList.remove('on'); } }); const bc = Math.min(6, e.n), ten = ['Liên hoàn', 'Bão dao', 'Tuyệt đỉnh'][bc - 4];
    chu(ten ? '<b>' + ten + '</b><span>' + e.n + ' quả</span> +' + e.diem : '<b>' + e.n + ' quả</b>+' + e.diem, e.x, e.y + 74, 'to b' + bc); keu('combo', e); if (bc > 5) keu('no'); rung(bc > 4 ? [30, 30, 50] : 22);
    if (bc >= 5) { loang(e.x, e.y, new THREE.Color('#ffcf4f'), 70, 1); phun(e.x, e.y, new THREE.Color('#ffdf7a'), 40 + bc * 6, 1.57, 560, 2.6, 1.3); vong(e.x, e.y, bc > 5 ? 170 : 110, '#ffd666', .5); }
    if (!calm()) { khung = Math.max(khung, .02 + bc * .012); lac = Math.max(lac, bc * 1.4 - 1); if (bc > 5) chop(); } }
  else if (e.t === 'gai') { const m = vat.get(e.id); vat.delete(e.id); if (m) traVat(m); if (e.do) { keu('do'); vong(e.x, e.y, 80, '#9ff0b8', .4); chu(IC.khien, e.x, e.y + 30, 'do'); } else { keu('gai'); rung([40, 30, 60]); vong(e.x, e.y, 120, '#ff4326', .45); phun(e.x, e.y, new THREE.Color('#ff5a36'), 24, 0, 420, 3.2); if (!calm()) { lac = 11; khung = .07; chop('do'); } } he(); }
  else if (e.t === 'miss') { he(); if (e.mat) keu('rot'); chu(IC.tim, e.x, 70, e.mat ? 'rot' : 'rot mo'); }
  else if (e.t === 'tim') { hud(); $('tim').classList.remove('nay'); void $('tim').offsetWidth; $('tim').classList.add('nay'); if (e.vi === 'rot') rung(35); }
  else if (e.t === 'nut') { const m = vat.get(e.id); keu('cat', {cung: 1, loai: 'xiem', nhe: true}); rung(18); phun(e.x, e.y, K.c, 9, e.goc, 260, .8); vet([[e.x - Math.cos(e.goc) * 80, e.y - Math.sin(e.goc) * 80], [e.x + Math.cos(e.goc) * 80, e.y + Math.sin(e.goc) * 80]], '#fff0c0', 6, .18);
    if (m && !m.nut) { m.nut = vetNut(R.QUA.xiem.r); v3.set(-Math.sin(e.goc), Math.cos(e.goc), 0).applyQuaternion(qI.copy(m.quaternion).invert()); m.nut.quaternion.setFromUnitVectors(TR, v3); m.add(m.nut); } }
  else if (e.t === 'luoi') { keu('do'); vong(e.x, 26, 80, '#b8f0a0', .4); chu(IC.luoi, e.x, 90, 'do'); }
  else if (e.t === 'truGio') { chu('−' + e.giay + ' giây', 225, 520, 'to gio'); }
  else if (e.t === 'hoi') { hud(); $('tim').classList.remove('nay'); void $('tim').offsetWidth; $('tim').classList.add('nay'); }
  else if (e.t === 'bao') keu('rit');
  else if (e.t === 'echo') vet([[e.x0, e.y0], [e.x1, e.y1]], '#ffb347', 6, .14);
  else if (e.t === 'cham') { keu('cham'); document.body.classList.add('cham'); }
  else if (e.t === 'hetCham') document.body.classList.remove('cham');
  else if (e.t === 'no') { keu('no'); vong(e.x, e.y, e.r, '#ff8a2a', .42); if (!calm()) lac = Math.max(lac, 4); }
  else if (e.t === 'set') { keu('set'); const p = []; for (let i = 0; i <= 8; i++) { const k = i / 8, j = i && i < 8 ? (Math.random() - .5) * 34 : 0; p.push([e.x0 + (e.x1 - e.x0) * k + j, e.y0 + (e.y1 - e.y0) * k + j, 1]); } vet(p, '#b48cff', 7, .24); }
  else if (e.t === 'dot') { if (e.w > 1) keu('dot'); hud(); if (g.mode === 'gio') { if (e.w === 1) bang('60 giây'); } else bang('Đợt ' + e.w); }
  else if (e.t === 'trum') { keu('trum', e); bang(...TEN_TRUM[e.loai]); dungTrum(e.loai); }
  else if (e.t === 'don') { keu('don'); if (!calm()) chop('don'); }
  else if (e.t === 'trumXoe') { keu('trumXoe'); vong(e.x, e.y, 170, '#ff5fa6', .5); rung(18); }
  else if (e.t === 'trumDo') { keu('trumDo'); rung(6); phun(e.x, e.y, new THREE.Color('#e8ff9a'), 6, Math.atan2(e.y - g.trum.y, e.x - g.trum.x), 300, .6, .7); trumM.nay = .35; }
  else if (e.t === 'trumBoc') { keu('trumBoc', e); lopTrum(e.lop); rung([20, 20, 30]); vong(e.x, e.y, 190, '#ffb04a', .45); phun(e.x, e.y, new THREE.Color('#ff8a1c'), 46, 1.57, 520, 3.2, 1.7); if (!calm()) { khung = Math.max(khung, .05); lac = Math.max(lac, 6); } }
  else if (e.t === 'trumTrung') { keu('trumTrung', e); rung(12); trumM.nay = 1; nutTrum(e.goc); phun(e.x, e.y, trumK.c, 14, e.goc, 420, .9, 1.2); vet([[e.x - Math.cos(e.goc) * 95, e.y - Math.sin(e.goc) * 95], [e.x + Math.cos(e.goc) * 95, e.y + Math.sin(e.goc) * 95]], '#ff6a70', 7, .22); if (!calm()) lac = Math.max(lac, 3.5); }
  else if (e.t === 'trumVo') { const ti = g.trum.r / trumR; keu('trumVo'); rung([30, 20, 70]); xe(trumM, trumK.geo, trumM.lop ? [LOP_VL[trumM.lop], trumK.vl[1]] : trumK.vl, e.x, e.y, g.trum.r, Math.random() * 3, 0, 0, 160, ti); canh.remove(trumM); trumM = null; $('trumB').hidden = true; phun(e.x, e.y, trumK.c, 90, 1.57, 620, 3.2, 1.6); vong(e.x, e.y, 230, '#ff6a70', .6); loang(e.x, e.y, trumK.c, 90, 1); chu('<b>Vỡ trùm</b>' + (e.hoi ? '+1 ' + IC.tim : ''), e.x, e.y + 60, 'to'); hud(); if (!calm()) { khung = .1; lac = 12; chop(); } }
  else if (e.t === 'trumThoat') { if (trumM) trumM.di = 1; $('trumB').hidden = true; }
  else if (e.t === 'ghep') { const k = e.id, van = g; hud(); setTimeout(() => { if (g !== van || mode !== 'choi') return; bang(R.GHEP[k].ten, R.GHEP[k].mo); keu('phale'); keu('no'); vong(225, 430, 260, MAU[R.GHEP[k].can[0]], .7); if (!calm()) { chop(); lac = Math.max(lac, 6); } }, 1350); }
  else if (e.t === 'chon') manChon(e.ds);
  else if (e.t === 'het' && XEM) { keu('het'); document.body.classList.remove('cham'); $('trumB').hidden = true; }
  else if (e.t === 'het') { keu('het'); rung([60, 40, 90]); ngatVuot(); document.body.classList.remove('cham'); mode = 'tat'; $('trumB').hidden = true; setTimeout(() => { if (mode === 'tat') manHet(); }, 900); }
}
function chop(k = '') { const e = $('chop'); e.className = k; void e.offsetWidth; e.classList.add('on'); }
function bang(a, b = '') { const e = $('bang'); e.innerHTML = '<b>' + a + '</b>' + (b ? '<small>' + b + '</small>' : ''); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }

/* ---------- màn chờ: vài quả lơ lửng giữa logo và ba chế độ, vuốt thử được (không tính điểm, không đụng lõi) ---------- */
const treo = []; let dai = null, TO = 1;      // TO: quả ở màn chờ to hơn trong ván, khe hẹp thì giữ cỡ thường
function donTreo() { for (const o of treo) if (o.m) { o.m.scale.setScalar(1); traVat(o.m); } treo.length = 0; dai = null; }
function chayTreo(dt, now) {
  if (!dai) { const a = stage.querySelector('.slLogo'), b = stage.querySelector('.slModes'); if (!a || !b) return; const s = stage.getBoundingClientRect(), y = v => (v - s.top) / s.height * tam.H, tren = y(a.getBoundingClientRect().bottom), duoi = y(b.getBoundingClientRect().top); if (duoi - tren < 130) return; TO = duoi - tren > 230 ? 1.35 : 1.05; dai = {y: tam.H - (tren + duoi) / 2, cao: Math.min(70, (duoi - tren) / 2 - 60)};
    [[120, .7], [232, -.8], [340, .25]].forEach(([x, k], i) => treo.push({x, k, m: null, cho: i * .18, loai: ''})); }
  const ds = Object.keys(KIEU).filter(k => k !== 'phale' && k !== 'xiem');
  treo.forEach((o, i) => {
    if (!o.m) { if ((o.cho -= dt) > 0) return; do o.loai = ds[Math.random() * ds.length | 0]; while (treo.some(t => t !== o && t.m && t.loai === o.loai)); o.m = layVat(o.loai); o.m.quaternion.setFromEuler(new THREE.Euler(Math.random() - .5, Math.random() * 6, Math.random() - .5)); o.lon = .01; }
    o.lon += (1 - o.lon) * Math.min(1, dt * 7); o.m.scale.setScalar(o.lon * TO); o.y = dai.y + o.k * dai.cao + (calm() ? 0 : Math.sin(now / 900 + i * 2) * 9); o.m.position.set(o.x, o.y, 0); if (!calm()) o.m.rotation.y += dt * (.5 + i * .12);
  });
}
function chemTreo(x0, y0, x1, y1, l) {
  const dx = x1 - x0, dy = y1 - y0, goc = Math.atan2(dy, dx);
  for (const o of treo) {
    if (!o.m || o.lon < .8) continue; const r = R.QUA[o.loai].r * TO, k = Math.max(0, Math.min(1, ((o.x - x0) * dx + (o.y - y0) * dy) / (l * l))); if (Math.hypot(o.x - x0 - dx * k, o.y - y0 - dy * k) > r) continue;
    const K = KIEU[o.loai], lech = ((o.x - x1) * dy - (o.y - y1) * dx) / l; xe(o.m, K.geo, K.vl, o.x, o.y, r, goc, lech, 0, 60, TO); o.m.scale.setScalar(1); traVat(o.m); o.m = null; o.cho = 1.4;
    phun(o.x, o.y, K.c, 16 + r * .35, goc, 330, 1.3); loang(o.x, o.y, K.c, r, goc); keu('cat', {cung: K.cung, loai: o.loai}); rung(10);
  }
}

/* ---------- vuốt: một ngón, lấy đủ điểm trung gian, bỏ phần ngoài khung ---------- */
let tay = null, hop = null;
const toa = e => [(e.clientX - hop.left) / hop.width * 450, tam.H - (e.clientY - hop.top) / hop.height * tam.H];
function ngatVuot() { if (tay && g) R.endStroke(g); tay = null; }
function diem(x, y, t) {
  const p = tay; if (!p) return; const l = Math.hypot(x - p.x, y - p.y); if (l < 2) return;
  if (mode === 'cho') { chemTreo(p.x, p.y, x, y, l); p.x = x; p.y = y; p.t = t; duong.push({x, y, t: performance.now()}); return; }
  R.slash(g, p.x, p.y, x, y, Math.max(.001, (t - p.t) / 1000)); if (!tay) return;
  if (g.st && g.st.v > 1500 && t - (p.vut || 0) > 260) { p.vut = t; keu('vut'); }
  p.x = x; p.y = y; p.t = t; duong.push({x, y, t: performance.now()});
}
stage.addEventListener('pointerdown', e => { moTieng(); if (tay || (mode !== 'choi' && mode !== 'cho') || e.target.closest(mode === 'cho' ? 'button,a' : 'button,a,#overlay')) return; hop = stage.getBoundingClientRect(); const [x, y] = toa(e); tay = {id: e.pointerId, x, y, t: e.timeStamp}; duong = [{x, y, t: performance.now()}]; try { stage.setPointerCapture(e.pointerId); } catch (x) {} });
stage.addEventListener('pointermove', e => { if (!tay || tay.id !== e.pointerId || (mode !== 'choi' && mode !== 'cho')) return; const ds = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const c of ds.length ? ds : [e]) { const [x, y] = toa(c); diem(x, y, c.timeStamp); } });
for (const k of ['pointerup', 'pointercancel']) stage.addEventListener(k, e => { if (tay && tay.id === e.pointerId) ngatVuot(); });
stage.addEventListener('touchmove', e => { if (!e.target.closest('.slCo')) e.preventDefault(); }, {passive: false});
addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'p') mode === 'choi' ? tamDung() : mode === 'dung' && tiep(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { tamDung(); nhac(''); } else nhac(mode === 'dung' ? 'choi' : 'cho', mode === 'dung'); }); addEventListener('pointerdown', () => { moTieng(); if (XEM) nhac(mode === 'choi' ? 'choi' : 'cho'); }, true); addEventListener('lumabang', tamDung);
$('dung').onclick = tamDung;
if (window.LumaBack) LumaBack.add(() => { if (mode === 'choi') { tamDung(); return true; } if (mode === 'dung') { tiep(); return true; } if (mode === 'tat') return true; return false; });
if (window.LumaConfirm) LumaConfirm.risk(() => g && !g.over && (mode === 'choi' || mode === 'dung') && g.diem > 0 ? {lines: ['Ván đang chơi sẽ mất: <b>' + so(g.diem) + ' điểm</b>.']} : null);

/* ---------- máy tự vuốt để chụp và đo ---------- */
let mayT = 0; function may(now) { if (!Q.has('tay') || mode !== 'choi') return; if (g.pha === 'chon') { if (now - chonLuc > 900) ovl.querySelector('[data-i]').click(); return; } if (now < mayT) return;
  const q = g.qua.find(q => q.loai !== 'gai' && (q.vy < 120 && q.y > 230)), tr = g.trum && g.trum.hp > 0 && g.trum.vao >= 1; if (!q && !tr) return; const x = tr ? g.trum.x : q.x, y = tr ? 430 : q.y, a = Math.random() * 3.14, d = tr ? 120 : 85; mayT = now + (tr ? 90 : 170); duong = [];
  let px = x - Math.cos(a) * d, py = y - Math.sin(a) * d; for (let i = 1; i <= 8; i++) { const nx = x - Math.cos(a) * d * (1 - i / 4), ny = y - Math.sin(a) * d * (1 - i / 4); R.slash(g, px, py, nx, ny, .008); duong.push({x: nx, y: ny, t: now - (8 - i) * 8}); px = nx; py = ny; } R.endStroke(g); }

/* ---------- vòng khung hình ---------- */
let fN = 0, fT = 0, tre = 0;
function ve(now) {
  requestAnimationFrame(ve); const dt = last ? Math.min(.05, (now - last) / 1000) : 0; if (last && now - last > 25) tre++; last = now;
  let dg = dt; if (khung > 0) { khung -= dt; dg = 0; }
  if (g && (mode === 'choi' || mode === 'tat')) {
    if (mode === 'choi' && !XEM && window.LumaConfirm && LumaConfirm.isOpen()) tamDung();      // bảng người xem, thư mời… mở trên ván: dừng hẳn
    if (XEM) X.troi(dg); else if (mode === 'choi') { may(now); bu += dg; while (bu >= R.DT) { bu -= R.DT; R.step(g); } }
    const cham = g.cham > 0 ? .4 : 1, dv = dg * cham; if (XEM || g.pha !== 'chon') capVat(dv); let e; const ds = g.ev.splice(0); for (e of ds) { su(e); X.phat(e); } capBao(); { const thap = g.qua.some(q => q.vy < 0 && q.y < 120); if (thap !== capVat.thap) { capVat.thap = thap; $('phepCo').classList.toggle('nhuong', thap); } }
    if (g.mode === 'gio') { const c = Math.ceil(g.con), el = $('gio'); if (el && el.t !== c) { el.t = c; el.textContent = c; el.classList.toggle('gap', c <= 10); if (c <= 5 && c > 0) keu('tich'); } }
    if (trumM && g.trum) { const b = g.trum; trumM.nay *= Math.exp(-14 * dt); const yeu = 1 - Math.max(0, b.hp / b.max), tho = calm() ? 0 : Math.sin(now / (110 - 60 * yeu)) * .035 * yeu; const s = b.r / trumR * (1 - Math.pow(1 - b.vao, 3)) * (1 - .1 * trumM.nay + tho); trumM.scale.setScalar(Math.max(.01, s)); if (trumM.di) trumM.di += dt * 900; trumM.position.set(b.x + (Math.random() - .5) * (7 * trumM.nay + (calm() ? 0 : 4 * yeu)), b.y + (trumM.di || 0), -1300); trumM.rotation.y += dt * 1.6; trumM.rotation.z = Math.sin(now / 500) * .12; if (b.loai === 'long' && trumM.children[0]) { trumM.xoe = (trumM.xoe || 0) + ((b.xoe ? 1 : 0) - (trumM.xoe || 0)) * Math.min(1, dt * 16); trumM.children[0].scale.setScalar(1 + .32 * trumM.xoe); $('trumB').classList.toggle('cung', b.xoe); } $('trumM').style.transform = 'scaleX(' + Math.max(0, b.hp / b.max) + ')'; $('trumG').style.transform = 'scaleX(' + Math.max(0, b.con / (b.con0 || 5)) + ')'; }
    if (trumM && !g.trum) { canh.remove(trumM); trumM = null; }
    chayNua(dv); chayHat(dv, dt);
    if (diemHien !== g.diem) { diemHien += Math.max(1, Math.ceil((g.diem - diemHien) * .22)); if (diemHien > g.diem) diemHien = g.diem; $('diem').textContent = so(diemHien); }
  }
  else if (mode === 'cho') { chayTreo(dt, now); chayNua(dt); chayHat(dt, dt); }
  hienChu(); veKiem(performance.now());
  if (lac > .2) { cam.position.x = (Math.random() - .5) * lac * 2; cam.position.y = (Math.random() - .5) * lac * 2; lac *= Math.exp(-9 * dt); } else cam.position.x = cam.position.y = 0;
  if (mode !== 'dung') rd.render(canh, cam);
  if (Q.has('fps')) { fN++; if (now - fT > 1000) { $('fps').textContent = Math.round(fN * 1000 / (now - fT)) + ' fps · trễ ' + tre + ' · vẽ ' + rd.info.render.calls; fN = tre = 0; fT = now; } }
}
/* ---------- cho bạn bè xem (xem.js) ---------- */
const X = noiXem({R, su, hud, he, manChon, manCho, dungTrum, lopTrum, phu,
  get g() { return g; }, get mode() { return mode; }, get kq() { return kqXem; }, get trumM() { return trumM; }, get duong() { return duong; },
  vaoXem(n) { g = R.newGame({mode: n.mode, seed: 0}); g.ev = []; g.lich = []; donSan(); anBao(); for (const [id, m] of vat) { vat.delete(id); traVat(m); } while (nua.length) boNua(0); if (trumM) { canh.remove(trumM); trumM = null; } $('trumB').hidden = true; document.body.classList.remove('cham'); phu(''); heCu = 1; diemHien = n.diem; $('diem').textContent = so(n.diem); mode = 'choi'; nhac('choi'); }});
khop(); manCho();
/* làm nóng: dựng sẵn mọi vật liệu để nhát chém đầu tiên không khựng */
{ const m = Object.keys(KIEU).map(k => { const o = new THREE.Mesh(KIEU[k].geo, KIEU[k].vl[0]), p = new THREE.Mesh(KIEU[k].geo, KIEU[k].vl[1]); o.position.set(-900, 0, 0); p.position.set(-900, 0, 0); o.frustumCulled = p.frustumCulled = false; if (KIEU[k].laGoc) { const l = KIEU[k].laGoc.clone(); l.traverse(x => { x.frustumCulled = false; }); o.add(l); } if (k === 'xiem') { const n = vetNut(40); n.frustumCulled = false; o.add(n); } canh.add(o, p); return [o, p]; }).flat().concat(LOP_VL.filter(Boolean).map(v => { const o = new THREE.Mesh(KIEU.cam.geo, v); o.position.set(-900, 0, 0); o.frustumCulled = false; canh.add(o); return o; }), new THREE.Mesh(nutGeo[0], nutVl)), s = layVat('gai'); { const n = m[m.length - 1]; n.position.set(-900, 0, 0); n.frustumCulled = false; canh.add(n); } s.position.set(-900, 0, 0); rd.render(canh, cam); m.forEach(o => canh.remove(o)); traVat(s); }
requestAnimationFrame(ve);
window.SLICE = {canh, get g() { return g; }, get mode() { return mode; }, R, vao, tamDung, rd, nua, _su: su, may: null};
