/* LUMA SWIM — Hành trình (30 màn, bản đồ, cá mập rượt) và Săn ngọc 60 giây: vào ván, vẽ thêm, bản đồ, kết quả. Luật ở core/man.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { S, R, $, save, persist, nhanVang, dongVang, fmt, calm, todayIso, Snd, buzz, musicSet } from 'swim/chung';
import { world, stage } from 'swim/canh';
import { VAT } from 'swim/vat';
import { pickId, powerOf } from 'swim/ca';
import { nearPop } from 'swim/hieu-ung';
import { cong, vach, datO } from 'swim/dua';
import { overlay, updateHud, showZoneBanner, toast, DEATH_TIP } from 'swim/giao-dien';

const M = window.SWIM_MAN, man = id => M.MAN[id - 1];
S.manId = 0; let nhanCu = 1, vaT = -9, mapK = 8, cu = 3;

/* ---------- vào ván ---------- */
function vaoMan(id) { const m = man(id); S.manId = id; S.g = M.moVan(m, pickId(), powerOf(pickId())); dung(m); setTimeout(() => { if (S.g && S.g.man === m) { showZoneBanner('MÀN ' + id, m.ten); if (m.ruot) { Snd('shark'); buzz([10, 30, 10]); } } }, 350); }
function vaoSan() { S.g = M.moSan((Math.random() * 4294967296) >>> 0); dung(S.g.man); }
function dung(m) {
  const san = !!m.san; stage.classList.add('man'); stage.classList.toggle('san', san); nhanCu = 1; vaT = -9; cu = 3; mapK = 3.6;
  if (!san) datO(cong, S.g, m.L); datO(vach, S.g, 1.6);
}
function don() { if (stage.classList.contains('man')) { cong.visible = vach.visible = false; stage.classList.remove('man', 'san'); } }

/* ---------- mỗi khung ---------- */
const _w = {}, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
/* gọi giữa vatDau và vatXong: cá mập bám đuôi dùng chung lệnh vẽ với cá mập lao ngang. Còn 3 tim thì khuất dưới khung hình, mỗi lần va lại áp sát hơn */
function veMan(dt, tt) {
  const g = S.g, m = g && g.man; if (!m) return;
  vach.visible = g.dist < 8; cong.visible = !m.san && m.L - g.dist < 75 && g.dist - m.L < 8;
  if (m.san && g.nhanNgoc !== nhanCu) { if (g.nhanNgoc > nhanCu) { nearPop('×' + g.nhanNgoc, 'luot'); Snd('near'); buzz(14); } nhanCu = g.nhanNgoc; }
  if (!m.ruot || g.xong && g.dist - m.L > 6) return;
  if (g.hearts < cu) vaT = tt; cu = g.hearts;
  const xa = g.over ? .9 : g.xong ? 9 : g.t < 2.2 ? 3.7 : tt - vaT < 1.1 ? 2.3 : g.hearts >= 3 ? 7.5 : g.hearts === 2 ? 4.3 : 3.3; mapK += (xa - mapK) * (1 - Math.exp(-(dt || 0) * (g.over ? 5 : xa < mapK ? 4 : 1.4))); if (mapK > 6.8) return;
  const lac = calm() ? .9 : Math.sin(tt * 1.5) * 1.25, s = Math.max(0, g.dist - mapK), q = R.pathPos(g, s, g.x * .8 + lac * (g.over ? .15 : 1), _w);
  _e.set(g.over ? -.25 : .04, -q.h - Math.cos(tt * 1.5) * .16, Math.sin(tt * 3) * .05); _p.set(q.x, R.elevAt(s, g.tier, g) + (g.over ? .15 : -.35) + Math.sin(tt * 2.2) * .08, q.z); VAT.shark[0].dat(_m.compose(_p, _q.setFromEuler(_e), _s));
}
/* sự kiện riêng; trả true nếu tệp chính không cần xử lý nữa */
function suKienMan(ev) {
  const g = S.g; if (ev.e === 'dich') { Snd('level'); buzz([20, 40, 20]); nearPop(g.man.san ? 'HẾT GIỜ!' : 'VỀ ĐÍCH!', 'luot'); setTimeout(() => { if (S.g === g && S.mode === 'play') ketQua(); }, calm() ? 700 : 1300); return true; }
  if (ev.e === 'sot') { Snd('rampDown'); nearPop('HỤT NGỌC', 'matDa'); nhanCu = ev.nhan; return true; }
  if (ev.e === 'hit') { if (g.man.san) nearPop('MẤT CHUỖI', 'matDa'); else if (g.man.ruot && !g.over) { nearPop('CÁ MẬP ÁP SÁT!', 'matDa'); Snd('shark'); } }
  return false;
}

/* ---------- kết quả ---------- */
const SAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.9l3 6.4 7 .9-5.1 4.8 1.3 6.9L12 17.5l-6.2 3.4 1.3-6.9L2 9.2l7-.9z"/></svg>';
const it = (ic, v, t) => '<div title="' + t + '" aria-label="' + t + ': ' + v + '">' + (ic === 'pearl' ? '<i class="pearlI"></i>' : LpIc(ic)) + '<b>' + v + '</b></div>';
const nut = (vang, chu) => '<button class="btnGold" id="goBtn">' + vang + '</button><div class="rdyMore">' + chu.map(([id, t]) => '<button type="button" id="' + id + '">' + t + '</button>').join('') + '</div>' + (window.LumaGoiY ? LumaGoiY.html('swim') : '');
function ketQua() {
  const g = S.g, m = g.man; if (S.mode === 'over') return; S.mode = 'over'; musicSet(true, true); stage.classList.remove('chet');
  if (m.san) {
    const r = M.ketSan(save, g, todayIso()); g.kqXem = {k: 'gio', n: r.diem, u: 'd', rec: r.moi ? 1 : 0}; persist(); nhanVang(r.vang);
    overlay('<p class="endTag' + (r.moi ? ' rec' : '') + '">' + (r.moi ? 'Kỷ lục mới' : 'Săn ngọc') + '</p><div class="endBig"><span>' + fmt(r.diem) + '</span><small>điểm</small></div><p class="endSub">' +
      (!r.cu ? 'Nhặt liền không sót để nhân điểm tới ×4' : r.moi ? 'Cũ ' + fmt(r.cu) + ' điểm' : 'Còn thiếu <b>' + fmt(r.cu - r.diem + 1) + '</b> điểm để phá kỷ lục') + '</p>' + dongVang(r, 'Đạt ' + fmt(M.SAN_MOC[0].diem) + ' điểm để có Vàng') + '<div class="endIcons">' + it('pearl', g.pearls, 'Ngọc trai') + it('next', '×' + g.maxChuoi, 'Ngọc liên tiếp tối đa') + it('skull', g.hits || 0, 'Số lần va') + '</div>' + nut('BƠI LẠI', [['choBtn', 'Đổi chế độ'], ['homeBtn', LpIc('home') + ' Về Plaza']]));
    $('goBtn').onclick = () => S.start();
  } else {
    const r = M.ketMan(save, g, todayIso()); persist(); nhanVang(r.vang);
    g.kqXem = r.ve ? {k: 'dich', w: 1, sao: M.SAO ? [1, 2, 4].filter(b => (save.man[m.id] || 0) & b).length : 0} : {k: 'thua', w: 0, n: Math.floor(g.dist), u: 'm'};
    const co = save.man[m.id] || 0, [ten, mach] = DEATH_TIP[g.lastHit] || ['', ''], ke = r.ve && m.id < 30, hang = (b, t, v) => '<li class="' + (co & b ? 'co' : '') + (r.moi & b ? ' moi' : '') + '">' + SAO + '<span>' + t + '</span>' + (v ? '<b>' + v + '</b>' : '') + '</li>';
    const g3 = S.g; overlay('<p class="endTag' + (r.ve ? ' rec' : '') + '">' + (r.ve ? 'Về đích' : m.ruot ? 'Cá mập bắt kịp' : 'Hết tim') + '</p><p class="manTen"><small>Màn ' + m.id + '</small><b>' + m.ten + '</b></p>' + (r.ve ? '' : '<p class="endSub">Còn <b>' + fmt(Math.ceil(m.L - g3.dist)) + ' m</b> nữa là tới đích</p>') +
      '<ul class="manSao">' + hang(1, 'Về đích') + hang(2, M.chuMt(m), co & 2 && r.mt < m.mt[1] ? '' : Math.min(r.mt, m.mt[1]) + '/' + m.mt[1]) + hang(4, 'Không va lần nào', r.ve && g.hits ? 'va ' + g.hits : '') + '</ul>' +
      (r.ve || r.vang ? dongVang(r) : '') + (r.ve ? '' : '<p class="endSub">' + (mach || '&nbsp;') + '</p>') +
      nut(ke ? 'MÀN TIẾP' : r.ve ? 'XEM BẢN ĐỒ' : 'BƠI LẠI', [...(r.ve ? [['laiBtn', 'Bơi lại']] : []), ...(r.ve && !ke ? [] : [['mapBtn', 'Bản đồ']]), ['homeBtn', LpIc('home') + ' Về Plaza']]));
    const lai = () => S.start({man: m.id}); $('goBtn').onclick = ke ? () => S.start({man: m.id + 1}) : r.ve ? banDo : lai; if ($('laiBtn')) $('laiBtn').onclick = lai; if ($('mapBtn')) $('mapBtn').onclick = banDo;
  }
  updateHud(); if ($('choBtn')) $('choBtn').onclick = () => S.veCho(); $('homeBtn').onclick = () => LumaScene.go('../index.html'); if (S.bangDo) S.bangDo();
}

/* ---------- bản đồ: đường bơi uốn từ mặt nước xuống đáy vực, mỗi màn một viên ngọc ---------- */
const BUOC = 92, DAU = 74, RONG = 418, xO = i => RONG / 2 + Math.sin(i * 1.05 + .4) * 118;
const VAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18.5C7.5 16 9 7.5 16.5 3c-1 5.5 .4 11 4.5 15.5-5-2-12-2-18 0z"/></svg>';
function banDo() {
  if (S.duaDon) S.duaDon(); if (S.g) { S.g = null; } S.mode = 'ready'; musicSet(false); stage.classList.remove('chet');
  const ke = S.manId && M.moKhoa(save, S.manId) && M.saoMan(save, S.manId) < 3 && !(save.man[S.manId] & 1) ? S.manId : M.manKe(save); let chon = ke, y = 0; const o = [], ten = [];
  M.MAN.forEach((m, i) => { if (i % 6 === 0) { y += i ? 66 : 0; ten.push('<h3 style="top:' + (y + 16) + 'px">' + m.chang + '</h3>'); } y += BUOC; o.push([xO(i), y]); }); const cao = y + 90;
  let d = 'M' + o[0].join(' '); for (let i = 1; i < o.length; i++) { const [a, b] = o[i - 1], [x, z] = o[i], g = (z - b) / 2; d += 'C' + [a, b + g, x, z - g, x, z].map(v => v.toFixed(1)).join(' '); }
  const toi = M.MAN.reduce((n, m) => M.moKhoa(save, m.id) ? m.id : n, 1);
  overlay('<div class="bd"><header><button type="button" id="bdVe" aria-label="Quay lại"><svg class="pzI" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button><b>Hành trình</b><span class="bdSao" aria-label="Số sao">' + SAO + M.tongSao(save) + '/90</span></header><div class="bdCuon" id="bdCuon"><div class="bdDuong" style="height:' + cao + 'px">' +
    '<svg class="bdDay" fill="none" viewBox="0 0 ' + RONG + ' ' + cao + '" width="' + RONG + '" height="' + cao + '" aria-hidden="true"><path d="' + d + '"/><path class="di" id="bdDi" d="' + d + '"/></svg>' + M.CHANG.map((c, k) => ten[k].replace(/>\d</, '>' + c.ten + '<')).join('') +
    M.MAN.map((m, i) => { const mo = M.moKhoa(save, m.id), s = M.saoMan(save, m.id); return '<button type="button" data-man="' + m.id + '" class="' + (mo ? 'mo' : 'khoa') + (save.man[m.id] & 1 ? ' xong' : '') + (m.ruot ? ' ruot' : '') + (m.id === ke ? ' ke' : '') + '" style="left:' + o[i][0].toFixed(1) + 'px;top:' + o[i][1] + 'px" aria-label="Màn ' + m.id + '"><i>' + (m.ruot ? VAY : '') + '<b>' + m.id + '</b></i><em aria-hidden="true">' + [0, 1, 2].map(k => '<u class="' + (k < s ? 'co' : '') + '">' + SAO + '</u>').join('') + '</em></button>'; }).join('') + '</div></div><footer id="bdChan"></footer></div>');
  const duong = $('bdDi'), dai = duong.getTotalLength(); { let lo = 0, hi = dai; for (let k = 0; k < 18; k++) { const g = (lo + hi) / 2; if (duong.getPointAtLength(g).y < o[toi - 1][1]) lo = g; else hi = g; } duong.style.strokeDasharray = lo + ' ' + dai; }
  const ve = () => {
    const m = man(chon), co = save.man[m.id] || 0, mo = M.moKhoa(save, m.id); document.querySelectorAll('[data-man]').forEach(b => { const on = +b.dataset.man === chon; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('bdChan').innerHTML = '<p class="manTen"><small>Màn ' + m.id + '</small><b>' + m.ten + '</b></p><p class="bdMt"><span class="' + (co & 1 ? 'co' : '') + '">' + SAO + '<span>' + (m.ruot ? 'Thoát cá mập' : 'Về đích') + '</span></span><span class="' + (co & 2 ? 'co' : '') + '">' + SAO + '<span>' + M.chuMt(m) + '</span></span><span class="' + (co & 4 ? 'co' : '') + '">' + SAO + '<span>Không va</span></span></p>' +
      (mo ? '<button class="btnGold" id="goBtn">BƠI</button>' : '<p class="bdKhoa">Về đích màn ' + (m.id - 1) + ' để mở</p>'); if (mo) $('goBtn').onclick = () => S.start({man: m.id});
  };
  document.querySelectorAll('[data-man]').forEach(b => b.onclick = () => { chon = +b.dataset.man; Snd('lane'); buzz(6); ve(); }); $('bdVe').onclick = () => { S.manId = 0; S.veCho(); }; ve();
  const c = $('bdCuon'); c.scrollTop = o[chon - 1][1] - c.clientHeight * .5; updateHud();
}
Object.assign(S, {manDon: don, manKetQua: ketQua, banDo, manNay: () => S.manId || M.manKe(save), dungMan: dung});
export { vaoMan, vaoSan, veMan, suKienMan };
