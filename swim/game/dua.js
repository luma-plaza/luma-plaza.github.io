/* LUMA SWIM — Đua cá và Nước rút: cá đối thủ, bóng mờ, vạch đích, bảng hạng trong ván, bảng kết quả. Luật ở core/dua.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { S, R, $, save, persist, addGold, fmt, lsJ, lsSet, calm, todayIso, Snd, buzz, musicSet, beep } from 'swim/chung';
import { world, renderer, stage } from 'swim/canh';
import { shadowTex } from 'swim/vat';
import { dungCa, napTruoc } from 'swim/ca-loai';
import { pickId, powerOf, bestVar } from 'swim/ca';
import { nearPop } from 'swim/hieu-ung';
import { overlay, updateHud, paintHearts } from 'swim/giao-dien';

const D = window.SWIM_DUA, K_BONG = 'lpSwimBong', DEM = 2.6;
const MAU = {guppy: '#ff8a3c', none: '#ff8a3c', goldfish: '#ffc94d', neon: '#38bdf8', betta: '#b06bff', angel: '#e8eef6', koi: '#ff4a4a', discus: '#1fd6b4', arowana: '#b5562c'};      // chấm màu trên thanh đường và bảng kết quả: tám loài phân biệt được
const giay = (t, n = 2) => { const s = t.toFixed(n); return window.LpLang && LpLang.dec ? s.replace('.', LpLang.dec) : s.replace('.', ','); };

/* ---------- chỗ của một con cá trên đường: qua góc thì bo tròn và xoay dần như máy quay vẫn thấy ---------- */
const BO = 3.2, _a = {}, _b = {}, _c = {}, _o = {};
function choCa(gg, s, x) {
  const p = R.pathPos(gg, s, 0, _o); let h = p.h, px = p.x, pz = p.z;
  for (const t of gg.turns) {
    const d = s - t.s; if (d < -BO || d > BO) continue;
    R.pathPos(gg, t.s - BO, 0, _a); R.pathPos(gg, t.s, 0, _b); R.pathPos(gg, t.s + BO, 0, _c); const u = (d + BO) / (2 * BO), m = 1 - u, k = u * u * (3 - 2 * u);
    px = m * m * _a.x + 2 * m * u * _b.x + u * u * _c.x; pz = m * m * _a.z + 2 * m * u * _b.z + u * u * _c.z; h = _a.h + (_c.h - _a.h) * k; break;
  }
  _o.x = px + Math.cos(h) * x; _o.z = pz + Math.sin(h) * x; _o.h = h; return _o;
}

/* ---------- hình: mỗi con một thân riêng, dùng chung khối hình và tranh ---------- */
const bongG = new THREE.PlaneGeometry(1.6, 1.4).rotateX(-Math.PI / 2), bongM = new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false, opacity: .8});
function moCa(loai, bien, mo) {
  const o = new THREE.Group(), th = dungCa(loai, bien, renderer), bg = new THREE.Mesh(bongG, bongM); o.add(th);
  if (mo) th.children.forEach(m => { m.material.transparent = true; m.material.opacity = .34; m.material.depthWrite = false; m.material.emissive.set(0x9fe8ff); m.material.emissiveIntensity = .5; });
  else world.add(bg);
  th.userData.U.uXoe.value = 1; world.add(o); return {o, th, bg: mo ? null : bg, pha: Math.random() * 6, x: null, vx: 0, nga: 0};
}
function boCa(c) { world.remove(c.o); if (c.bg) world.remove(c.bg); c.th.userData.bo(); }
function datCa(c, gg, s, x, y, v, dt, cachMe, xMe) {
  const co = s - cachMe; c.o.visible = co > -1.9 && co < 75 && S.mode !== 'over'; if (c.bg) c.bg.visible = c.o.visible; if (!c.o.visible) { c.x = x; return; }
  let xv = x; if (Math.abs(co) < 1.9 && c.bg) { const dx = x - xMe, thieu = .95 - Math.abs(dx); if (thieu > 0) xv += (dx < 0 || dx === 0 && c.pha % 2 > 1 ? -1 : 1) * thieu * (1 - Math.abs(co) / 1.9); }      // hai con trùng chỗ thì nép sang một bên
  const e = k => 1 - Math.exp(-dt * k); if (c.x === null) c.x = xv; if (dt > 0) c.vx += (Math.max(-16, Math.min(16, (xv - c.x) / dt)) - c.vx) * e(16); c.x = xv;
  const q = choCa(gg, s, xv), U = c.th.userData.U; c.pha += dt * (8 + v * .28) * (calm() ? .5 : 1);
  c.o.position.set(q.x, y + 1.37, q.z); c.o.rotation.set(0, -q.h, 0); c.th.rotation.set(0, -c.vx * .03, -c.vx * .05);
  c.o.scale.setScalar(Math.min(1, (co + 1.9) / .9)); U.uPha.value = c.pha; U.uBien.value = .18; U.uUon.value = -c.vx * .035; U.uKhep.value = Math.min(.5, v / 60);
  if (c.bg) { c.bg.position.set(q.x, Math.max(.05, y > 2.5 ? 3.85 : .05), q.z); c.bg.rotation.y = -q.h; }
}

/* ---------- vạch xuất phát và cổng đích ---------- */
const oCo = (() => { const c = document.createElement('canvas'); c.width = 192; c.height = 32; const x = c.getContext('2d'); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#0b2740' : '#fff6da'; x.fillRect(i * 16, j * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const coM = new THREE.MeshBasicMaterial({map: oCo, side: THREE.DoubleSide}), cotM = new THREE.MeshStandardMaterial({color: 0xf0bf55, roughness: .35, metalness: .25, emissive: 0x6b4308, emissiveIntensity: .5});
const RONG = R.LANE_W * 3 + .5, cong = new THREE.Group(), vach = new THREE.Mesh(new THREE.PlaneGeometry(RONG, .9).rotateX(-Math.PI / 2), coM);
{ const san = new THREE.Mesh(vach.geometry, coM), bang = new THREE.Mesh(new THREE.PlaneGeometry(RONG + .7, 1), coM); san.position.y = .09; bang.position.y = 5.3; cong.add(san, bang);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .19, 5.9, 12), cotM), q = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 12), cotM); c.position.set(s * (RONG / 2 + .35), 2.95, 0); q.position.set(s * (RONG / 2 + .35), 6.05, 0); cong.add(c, q); }
  vach.position.y = .09; cong.visible = vach.visible = false; world.add(cong, vach); }
const datO = (o, gg, s) => { const q = R.pathPos(gg, s, 0, _a); o.position.x = q.x; o.position.z = q.z; o.rotation.y = -q.h; };

/* ---------- bảng trong ván ---------- */
const ghi = (el, v) => { if (el.nodeValue !== v) el.nodeValue = v; };
const hud = document.createElement('div'); hud.id = 'duaHud'; hud.innerHTML = '<div class="dT"><span></span></div><div class="dG"><b></b><small></small></div><div class="dP"><span></span></div><div class="dD" aria-hidden="true"></div>'; stage.appendChild(hud);
const chu = s => { const e = hud.querySelector(s), t = document.createTextNode(''); e.appendChild(t); return t; }, cT = chu('.dT span'), cG = chu('.dG b'), cN = chu('.dG small'), cP = chu('.dP span'), duongEl = hud.querySelector('.dD');
const demEl = document.createElement('div'); demEl.id = 'duaDem'; demEl.setAttribute('aria-hidden', 'true'); stage.appendChild(demEl);
let C = null, cham = [], nhip = 0, soDem = '';

function don() {
  if (S.manDon) S.manDon();                                              // rời chế độ đua: cất hình, trả bảng điểm thường
  if (C) for (const c of C.ca) boCa(c); C = null; S.dua = null; cong.visible = vach.visible = false; stage.classList.remove('dua', 'nr'); demEl.textContent = soDem = '';
}
function vao(che) {
  don(); const id = pickId(), cap = save.dua.cap, bong = che === 'nr' ? D.bongDoc(lsJ(K_BONG)) : null;
  const d = D.tao({che, cap, perk: id, power: powerOf(id), loai: id === 'none' ? 'guppy' : id, bong}); d.cho = DEM; S.dua = d; S.g = d.g;
  const ca = d.ban.map(b => moCa(b.loai, 'normal')); if (bong) ca.push(moCa(id, bestVar[id] || 'normal', true)); C = {ca, doanBong: 0, xongT: 0, chia: 1};
  datO(vach, d.g, 1.6); datO(cong, d.g, d.L); vach.visible = true; stage.classList.add('dua'); stage.classList.toggle('nr', che === 'nr');
  duongEl.innerHTML = '<i class="ket"></i>' + d.ban.map(b => '<u style="--c:' + MAU[b.loai] + '"></u>').join('') + (bong ? '<u class="bong"></u>' : '') + '<u class="toi"></u>'; cham = [...duongEl.querySelectorAll('u')]; nhip = 0; bangHud(true);
}
function dem(dt) {
  const d = S.dua; d.cho = Math.max(0, d.cho - dt); const n = d.cho > .5 ? String(Math.ceil((d.cho - .5) / .7)) : 'BƠI!';
  if (n !== soDem) { soDem = n; demEl.textContent = n; demEl.classList.remove('on'); void demEl.offsetWidth; demEl.classList.add('on'); if (n === 'BƠI!') { Snd('ring'); buzz(24); d.cho = 0; } else { beep(620, .12, 'sine', .08); buzz(8); } }
}
/* một nhịp luật cho cả cuộc đua; trả false khi còn đang đếm ngược */
function buoc(dt) { const d = S.dua; if (d.cho > 0) { dem(dt); return false; } D.buoc(d, dt); return true; }
const lech = (d, g) => d.bong && g.dist > 3 ? g.t - D.bongQua(d.bong, g.dist) : null;       // âm = nhanh hơn bóng
function bangHud(ep) {
  const d = S.dua, g = d.g; if (!ep && nhip++ % 5) return; const t = g.xong ? g.tDich : g.t, con = Math.max(0, d.L - g.dist);
  if (d.che === 'nr') { const l = g.xong ? (d.bong ? g.tDich - d.bong.ms / 1000 : null) : lech(d, g); ghi(cG, giay(t, 1)); ghi(cN, 'GIÂY'); ghi(cT, fmt(Math.ceil(con)) + ' m'); ghi(cP, l === null ? '' : (l < 0 ? '−' : '+') + giay(Math.abs(l), 1)); hud.classList.toggle('cham', l !== null && l > 0); }
  else { ghi(cG, d.hang + '/' + (d.ban.length + 1)); ghi(cN, 'HẠNG'); ghi(cT, fmt(Math.ceil(con)) + ' m'); ghi(cP, giay(t, 1)); }
  const di = (el, s) => { el.style.transform = 'translateX(' + (Math.max(0, Math.min(1, s / d.L)) * 300).toFixed(1) + 'px)'; };
  d.ban.forEach((b, i) => di(cham[i], b.g.dist)); if (d.bong) di(cham[d.ban.length], D.bongLuc(d.bong, g.t, _b).dist); di(cham[cham.length - 1], g.dist);
}
let hangCu = 0; const _k = {};
/* vẽ: gọi mỗi khung từ swim.js, sau khi đã đặt đường */
function veDua(dt, tt) {
  const d = S.dua; if (!d || !C) return; const g = d.g, chay = S.mode === 'play' ? dt : 0;
  d.ban.forEach((b, i) => datCa(C.ca[i], g, b.g.dist, b.g.x, D.cao(b.g) + Math.sin(tt * 4 + i * 2) * .03, R.speedNow(b.g), chay, g.dist, g.x));
  if (d.bong) { const k = D.bongLuc(d.bong, g.t, _k); datCa(C.ca[d.ban.length], g, k.dist, k.x, k.y, 22, chay, g.dist, g.x); }
  cong.visible = d.L - g.dist < 75 && g.dist - d.L < 8; vach.visible = g.dist < 8; demEl.hidden = S.mode !== 'play';
  if (S.mode !== 'play') return; bangHud();
  if (d.cho > 0) { hangCu = d.hang; return; }
  if (d.che === 'dua' && !g.xong && d.hang !== hangCu && g.t > 1.5) { if (C.hangCho === d.hang) { if (tt - C.hangT > .35) { if (d.hang < hangCu) { nearPop('VƯỢT!', 'luot'); Snd('near'); buzz(14); } hangCu = d.hang; } } else { C.hangCho = d.hang; C.hangT = tt; } }      // đổi hạng giữ được một nhịp mới báo
}
/* sự kiện riêng của đua; trả true nếu tệp chính không cần xử lý nữa */
function suKien(ev) {
  if (ev.e === 'dich') { const d = S.dua; Snd('level'); buzz([20, 40, 20]); nearPop('VỀ ĐÍCH!', 'luot'); setTimeout(() => { if (S.dua === d && S.mode === 'play') ketQua(); }, calm() ? 700 : 1300); return true; }
  if (ev.e === 'hut') { if (!C.hutBao) { C.hutBao = true; nearPop('HÚT ĐUÔI', 'luot'); } Snd('lane'); return true; }
  return false;
}
function ketQua() {
  const d = S.dua, g = d.g; if (S.mode === 'over') return; S.mode = 'over'; musicSet(true, true); const r = D.ketThuc(save, d, todayIso()); if (r.bong) lsSet(K_BONG, r.bong); persist(); if (r.vang > 0) { addGold(r.vang); Snd('gold'); if (window.LumaGold) LumaGold.gain(r.vang, {from: {x: innerWidth / 2, y: innerHeight * .5}}); }
  const it = (ic, v, t) => '<div title="' + t + '" aria-label="' + t + ': ' + v + '">' + LpIc(ic) + '<b>' + v + '</b></div>';
  const icon = '<div class="endIcons">' + it('near', g.near || 0, 'Né sát nút') + it('bolt', g.nLuot || 0, 'Số lần lướt') + (d.che === 'nr' ? '' : it('fish', giay(g.nHut || 0, 1), 'Số giây hút đuôi')) + it('skull', g.hits || 0, 'Số lần va') + '</div>';
  const nut = '<button class="btnGold" id="goBtn">' + (d.che === 'nr' ? 'BƠI LẠI' : 'ĐUA TIẾP') + '</button><div class="rdyMore"><button type="button" id="choBtn">Đổi chế độ</button><button type="button" id="homeBtn">' + LpIc('home') + ' Về Plaza</button></div>';
  let html;
  if (d.che === 'nr') {
    const c = r.cu ? (r.ms - r.cu) / 1000 : 0;
    html = '<p class="endTag' + (r.moi ? ' rec' : '') + '">' + (r.moi ? 'Kỷ lục mới' : 'Nước rút') + '</p><div class="endBig"><span>' + giay(r.ms / 1000) + '</span><small>giây</small></div><p class="endSub">' +
      (!r.cu ? 'Lần sau bóng mờ của bạn sẽ bơi cùng' : r.moi ? 'Nhanh hơn <b>' + giay(-c) + '</b> giây' : 'Còn chậm <b>' + giay(c) + '</b> giây so với kỷ lục') + '</p>' + icon;
  } else {
    const t0 = r.bang[0].t, con = D.conThuong(save, todayIso());
    html = '<p class="endTag' + (r.hang === 1 ? ' rec' : '') + '">' + (r.hang === 1 ? 'Về nhất' : 'Về thứ ' + r.hang) + '</p><ol class="duaBang">' + r.bang.map((x, i) => '<li class="' + (x.toi ? 'toi' : '') + '"><i>' + (i + 1) + '</i><u style="--c:' + MAU[x.toi ? pickId() : x.loai] + '"></u><span' + (x.toi ? '>Bạn' : ' data-noi18n>' + x.ten) + '</span><b>' + (i ? '+' + giay(x.t - t0) : giay(x.t)) + '</b></li>').join('') + '</ol>' +
      '<p class="endSub">' + (r.vang ? '<b class="duaV">+' + r.vang + '<i class="cdV"></i></b>' : r.het ? 'Hôm nay đã nhận đủ 3 trận có thưởng' : r.tran ? 'Hôm nay đã đủ trần Vàng của Swim' : con ? 'Về nhất để nhận ' + D.GOLD[d.cap] + ' Vàng' : 'Hôm nay đã nhận đủ 3 trận có thưởng') + '</p>' + icon;
  }
  overlay(html + nut + (window.LumaGoiY ? LumaGoiY.html('swim') : '')); updateHud();
  $('goBtn').onclick = () => S.start(); $('choBtn').onclick = () => S.veCho(); $('homeBtn').onclick = () => LumaScene.go('../index.html'); if (S.bangDo) S.bangDo();
}
const napCaDua = () => napTruoc(['goldfish', 'neon', 'betta', 'angel', 'koi', 'discus', 'arowana', 'guppy'].map(l => [l, 'normal']));
Object.assign(S, {duaKetQua: ketQua, duaDon: don, giay, napCaDua});
/* xem bạn đua (xem.js): cá đối thủ nhận từ máy người chơi, trôi tiếp giữa hai lần nhận */
let X = null; const guiCa = () => { const d = S.dua; return d ? {L: d.L, che: d.che, ca: d.ban.map(b => [b.loai, +b.g.dist.toFixed(2), +b.g.x.toFixed(2), +D.cao(b.g).toFixed(2), +R.speedNow(b.g).toFixed(1)])} : null; };
function xemCa(d) { if (X && (!d || X.ds.length !== d.ca.length)) { X.ds.forEach(c => boCa(c.h)); X = null; cong.visible = false; } if (!d) return; if (!X) { X = {L: d.L, ds: d.ca.map(c => ({h: moCa(c[0], 'normal'), s: c[1], x: c[2]}))}; datO(cong, S.g, d.L); } d.ca.forEach((c, i) => Object.assign(X.ds[i], {n: c, t: performance.now()})); }
function veXemCa(dt, tt) { if (!X || !S.g) return; const g = S.g; X.ds.forEach((c, i) => { const n = c.n, e = 1 - Math.exp(-dt * 9), toi = n[1] + n[4] * Math.min(.4, (performance.now() - c.t) / 1000); c.s += n[4] * dt; if (Math.abs(toi - c.s) > 12) c.s = toi; c.s += (toi - c.s) * e; c.x += (n[2] - c.x) * e; datCa(c.h, g, c.s, c.x, n[3] + Math.sin(tt * 4 + i * 2) * .03, n[4], dt, g.dist, g.x); }); cong.visible = X.L - g.dist < 75 && g.dist - X.L < 8; }
S.soCaXem = () => X ? X.ds.map(c => Math.round(c.s)) : [];
export { vao, buoc, veDua, suKien, cong, vach, datO, guiCa, xemCa, veXemCa };
