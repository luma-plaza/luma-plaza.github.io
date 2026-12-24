/* LUMA SWIM — tệp chính: bắt đầu ván, sự kiện, vẽ mỗi khung. Luật ở core/swim.js. Thiết kế điện thoại dọc.
   Các tệp, tệp dưới chỉ dùng tệp trên: chung (lưu, ví, nhạc, trạng thái S) → nuoc (lớp nước chung) → mo-hinh (kho hình Blender, vật liệu) → canh (cảnh, nước) → vat (chướng ngại, ngọc) → duong (đường, cua, cầu) → ca + ca-loai (cá người chơi) → hieu-ung → giao-dien → dua (Đua cá, Nước rút) → man (Hành trình, Săn ngọc) → dieu-khien → swim.
   Biến do nhiều tệp cùng ghi nằm trong S. Đường dẫn và số ?v= của từng tệp ở importmap trong index.html. */
import * as THREE from 'three';
import { S, R, save, todayIso, persist, musicSet, unlock, $, Snd, buzz, calm, addGold, beep, bgmOn, prefs, lsSet, Q } from 'swim/chung';
import { bo, spawnSpark, stage, renderer, camera, G0, world, AY, N, vomU, nuocStep, VL, catMat, danStep, dan, sunbeams, rayMat, SPK_N, spkPos,
  spkVel, spkGeo, spk, geoC, LW, matRieng, fogCol, sun, scene, bubbles, BUB,
  bubPos, bubSpd, bubGeo, manta, streams, STR_N, strPos, strGeo, voi, voiStep } from 'swim/canh';
import { khiCo, khiSau } from 'swim/mo-hinh';
import { DoNet, SoDo } from 'swim/do';
import { banLai, banStep } from 'swim/moc-ban';
import { mauVat, pearlCoreMat, views, vatDau, vatDat, vatXong, _p, _q, _m, _one, _s, pearlBegin, pearlAdd, build, warnMat, shadowAdd, pearlEnd, iShadow } from 'swim/vat';
import { mauDuong, tProps, deckProps, ROAD_L, roadInst, ROAD_MAX, ROAD_N, roadTiles, syncDecks, boStep, ribbonMat, catDuong, turnProps, gfx, applyGfx } from 'swim/duong';
import { paintFish, pickId, powerOf, dungCa, LOAI, fish, m3d, blob, invulAura, fishSpr, bubbleStep, spawnBub, tmpC, trailStep, shieldMesh, sprKey,
  applyCosmetics } from 'swim/ca';
import { pearlFx, nearPop, speedFx, frameRing } from 'swim/hieu-ung';
import { hien, stopTut, practiceGame, overlay, run, newGoals, paintGoals, paintHearts, updateHud, showPause, showReady, tut, tutEvent, showZoneBanner,
  hitVig, toast, showOver, tutTick, turnCue, bienTick, soTick, veDa } from 'swim/giao-dien';
import 'swim/dieu-khien';
import { phatSuKien } from 'swim/xem';
import { vao, buoc, veDua, suKien, veXemCa } from 'swim/dua';
import { vaoMan, vaoSan, veMan, suKienMan } from 'swim/man';

function start(kind) {
  stopTut(); paintFish(); R.rollDay(save, todayIso()); if (S.duaDon) S.duaDon(); if (!kind && ['dua', 'nr', 'san'].includes(save.cheDo)) kind = save.cheDo; if (!kind && save.cheDo === 'man') kind = {man: S.manNay()};
  if (kind === 'dua' || kind === 'nr') vao(kind);
  else if (kind === 'san') vaoSan();
  else if (kind && kind.man) vaoMan(kind.man);
  else if (kind === 'daily' && R.dailyStart(save, todayIso())) { S.g = R.dailyGame(todayIso()); persist(); }
  else if (kind && typeof kind.practice === 'string') S.g = practiceGame(kind.practice);
  else S.g = R.newGame(null, pickId(), powerOf(pickId())); S.mode = 'play'; S.last = 0; S.shake = 0; S.blink = 0; overlay('');
  for (const v of views.values()) bo(v); views.clear();
  for (const pr of tProps.values()) bo(pr.g); tProps.clear();
  for (const grp of deckProps.values()) bo(grp); deckProps.clear();
  S.chet = 0; stage.classList.remove('chet'); S.lastZone = S.g.man ? S.g.man.vung : 'reef'; S.bienCho = null; S.hs = S.hw = 0; S.kl = null; S.klXong = false; S.hitAnim = S.hitSlow = S.fovKick = 0; run.combo = 0; S.combo = 0; newGoals(); banLai(); soDo.xoa(); khungDem = 0;
  paintHearts(); updateHud(); musicSet(true); unlock(); $('hint').classList.remove('off'); setTimeout(() => $('hint').classList.add('off'), 4500); if (!S.dua && !S.g.man) { hien('#goals', 4500); hien('.rnTier', 4500); }
}
$('pauseBtn').onclick = () => { if (S.mode === 'play') showPause(); else if (S.mode === 'paused') { overlay(''); S.mode = 'play'; S.last = 0; } };
document.addEventListener('visibilitychange', () => { if (document.hidden && S.mode === 'play') showPause(); });
addEventListener('lumabang', e => { if (e.detail && S.mode === 'play') showPause(); });      // mở bảng Plaza trên game (kit/bang.js)
// đang có gì để mất (kit/confirm.js): ván đang bơi hoặc tạm dừng; màn chờ, hết ván, tập luyện thì không
LumaConfirm.risk(() => !S.g || S.g.practice || S.dua && S.dua.xongSo || S.g.man && S.g.xong || (S.mode !== 'play' && S.mode !== 'paused') ? null : {lines: [S.g.daily ? 'Thử thách ngày chỉ chơi một lần mỗi ngày: thoát bây giờ là mất lượt hôm nay.' : 'Ván đang chơi sẽ bị bỏ.', 'Vàng đã nhận vẫn giữ.']});
// nút Back của điện thoại: đang bơi → tạm dừng → (hỏi) về màn chờ
LumaBack.add(() => {
  if (S.mode === 'play') { showPause(); return true; }
  if (S.mode === 'over') { S.veCho(); return true; }
  if (S.mode !== 'paused' || !S.g || S.g.practice) return false;
  LumaConfirm.lose({title: 'Về màn chờ?', okText: 'VỀ MÀN CHỜ'})
    .then(ok => { if (ok) { stopTut(); S.veCho(); } });
  return true;
});
S.veCho = () => { if (S.duaDon) S.duaDon(); S.g = null; showReady(); };
let heartT = 0;                                              // còn 1 tim: tiếng tim đập nhắc nguy hiểm
function handleEvents() {
  for (const ev of R.drain(S.g)) {
    phatSuKien(ev);
    if (S.dua && suKien(ev)) continue;
    if (S.g && S.g.man && !S.xem && suKienMan(ev)) continue;
    if (tut) { tutEvent(ev); if (!S.g) break; }
    if (ev.e === 'pearl') { const nw = performance.now(); S.combo = nw - S.lastPearl < 1500 ? S.combo + 1 : 1; S.lastPearl = nw; run.combo = Math.max(run.combo, S.combo); Snd('pearl', {combo: S.combo}); buzz(S.combo >= 3 ? 14 : 8); spawnSpark(S.g ? S.g.x : 0, fish.position.y); if (S.dua) S.gulp = .2; else pearlFx(S.combo, ev.pts || R.PEARL_BONUS); }
    else if (ev.e === 'ring') { Snd('ring'); buzz(18); S.fovKick = 6; spawnSpark(S.g ? S.g.x : 0, fish.position.y + .4); if (!S.dua) showZoneBanner('TĂNG TỐC HOÀNG KIM', '+25 m · Bất tử 2 giây'); }
    else if (ev.e === 'chest') { Snd('chest'); buzz([14, 24, 18]); spawnSpark(S.g ? S.g.x : 0, fish.position.y + .3); if (!S.dua) { pearlFx(S.combo + 2, ev.pts || R.PEARL_BONUS * 5); showZoneBanner('KHO BÁU ĐẠI DƯƠNG', '+5 Ngọc Trai'); } }
    else if (ev.e === 'hit') {
      if (window.LumaXem) LumaLive.hay(4);
      Snd('hit', {type: ev.type}); buzz(ev.type === 'wall' ? [60, 30, 60] : 90); if (S.g && S.g.hearts === 1) heartT = .6; if (S.dua) nearPop('MẤT ĐÀ', 'matDa');
      S.shake = calm() ? 0 : .5; S.hitAnim = calm() ? 0 : .55; S.hitSlow = calm() ? 0 : .11; for (let i = 0; i < 14; i++) spawnBub(fish.position.x, fish.position.y + .5, -.6, 1.6);
      spawnSpark(S.g ? S.g.x : 0, fish.position.y + .3);
      hitVig.classList.remove('on'); void hitVig.offsetWidth; hitVig.classList.add('on'); paintHearts();
    }
    else if (ev.e === 'rampUp') { Snd('rampUp'); buzz(8); if (!S.dua) showZoneBanner('TẦNG 2 · CẦU NGỌC', 'Đường trên cao · nhiều ngọc trai hơn'); }
    else if (ev.e === 'rampDown') { Snd('rampDown'); }
    else if (ev.e === 'item') { Snd(ev.kind === 'star' ? 'chest' : 'ring'); buzz(16); spawnSpark(S.g ? S.g.x : 0, fish.position.y + .4); toast(ev.kind === 'shield' ? 'Khiên bong bóng: chặn 1 lần va!' : ev.kind === 'magnet' ? 'Nam châm: hút ngọc trai 6 giây!' : 'Sao biển! +10 ngọc trai'); if (ev.kind === 'star') { S.combo = 0; } }
    else if (ev.e === 'shieldBreak') { Snd('pop'); buzz([30, 20, 30]); S.shake = Math.max(S.shake, .25); spawnSpark(S.g ? S.g.x : 0, fish.position.y + .6); toast('Khiên vỡ!'); }
    else if (ev.e === 'luot') { Snd('luot'); buzz([16, 20, 30]); S.fovKick = calm() ? 0 : 7; spawnSpark(S.g.x, fish.position.y + .4); if (!save.dl) { save.dl = 1; toast('Đầy đà! Lướt nhanh, hút ngọc, phá san hô và đá'); } else nearPop('LƯỚT!', 'luot'); }
    else if (ev.e === 'luotEnd') Snd('rampDown');
    else if (ev.e === 'smash') { Snd('hit', {type: ev.type}); Snd('pop'); buzz([24, 12, 18]); S.shake = calm() ? 0 : Math.max(S.shake, .22); spawnSpark(S.g.x, fish.position.y + .3); for (let i = 0; i < 8; i++) spawnBub(fish.position.x, fish.position.y + .4, -.8, 1.4); }
    else if (ev.e === 'mep') { Snd('mep'); buzz(4); S.mep = ev.dir; }
    else if (ev.e === 'lantern') { Snd('denLong'); buzz(8); }
    else if (ev.e === 'shark') { Snd('shark'); buzz(8); }
    else if (ev.e === 'rumble') { Snd('rumble'); buzz([6, 20, 6]); }
    else if (ev.e === 'near') { Snd('near'); buzz(12); nearPop(); }
    else if (ev.e === 'jump') { Snd('jump'); buzz(5); }
    else if (ev.e === 'dive') { Snd('dive'); buzz(5); }
    else if (ev.e === 'lane') Snd('lane');
    else if (ev.e === 'turn') {
      Snd('turn'); buzz(10); if (ev.dep) nearPop('CUA ĐẸP!');
      if (ev.fork) S.lastZone = ev.zone, showZoneBanner(ev.zone === 'cave' ? 'HANG SAN HÔ PHÁT SÁNG' : 'DÒNG HẢI LƯU', ev.zone === 'cave' ? 'Hướng bạn chọn · nhiều ngọc trai' : 'Hướng bạn chọn · tăng tốc +18%');
    }
    else if (ev.e === 'over') { Snd('over'); buzz([40, 40, 120]); S.chet = .001; stage.classList.add('chet'); const v = S.g; setTimeout(() => { if (S.g === v && S.mode === 'play') showOver(); }, calm() ? 650 : 1500); }
  }
}

/* màu nước theo độ sâu và vùng: rạn nắng ấm, hang tối tím với san hô tự sáng, hải lưu xanh ngọc trong; chuyển mềm khi qua vùng */
const C = h => new THREE.Color(h), VUNG = {
  wreck: {xa: C(0x1f6b62), tren: C(0x6fc7a4), nang: C(0xffe2a0), k: .84, cau: .5, cat: C(0xa39a78), vat: C(0xe6ecd4), tia: .3, lan: C(0xffdf9a), vien: C(0xa8f0d0)},
  abyss: {xa: C(0x040a24), tren: C(0x0b1d4e), nang: C(0x2a4fa8), k: .96, cau: .05, cat: C(0x46548c), vat: C(0x8f9cd8), tia: 0, lan: C(0x55c8ff), vien: C(0x6aa8ff)},
  reef: {xa: C(0x2aa3cf), tren: C(0x8fe9f7), nang: C(0xfff0c0), k: 0, cau: 1, cat: C(0xe0dccb), vat: C(0xffffff), tia: .34, lan: C(0x9ff4ff), vien: C(0x9fecff)},
  cave: {xa: C(0x1d1550), tren: C(0x2c1d6e), nang: C(0x5a3cc0), k: .8, cau: .22, cat: C(0x6d63a0), vat: C(0xb9b2e6), tia: .05, lan: C(0xc59bff), vien: C(0xb58cff)},
  current: {xa: C(0x0fa3a8), tren: C(0x9ff8e2), nang: C(0xe4ffe8), k: .62, cau: .85, cat: C(0xbfdcd0), vat: C(0xeafff8), tia: .22, lan: C(0xb4ffe0), vien: C(0x9fffe6)}
}, nay = {xa: C(0x2aa3cf), tren: C(0x8fe9f7), nang: C(0xfff0c0), cau: 1, cat: C(0xe0dccb), vat: C(0xffffff), tia: .3, lan: C(0x9ff4ff), vien: C(0x9fecff)}, tam_ = C(0);
const SAU = [C(0x2aa3cf), C(0x1b6fb4), C(0x123f86)], SAUT = [C(0x8fe9f7), C(0x5cc0ec), C(0x3b86cc)];
const DS_MAU = ['nang', 'cat', 'vat', 'lan', 'vien'], DS_VL = ['vat', 'da', 'map', 'neo'];
let phatSang = 0;                                            // 0..1: vực đêm, ngọc tự sáng
function mauNuoc(dist, zn, dt, bong) {                      // bong 0..1: đang dưới bóng cá voi
  const Z = VUNG[zn] || VUNG.reef, e = S.mode === 'ready' || !dt ? 1 : 1 - Math.exp(-dt * 2.6), d = Math.min(2, dist < 700 ? dist / 700 : 1 + (dist - 700) / 1100), i = Math.min(1, Math.floor(d)), f = d - i, sau = 1 - d * .16;
  tam_.copy(SAU[i]).lerp(SAU[i + 1], f).lerp(Z.xa, Z.k); nay.xa.lerp(tam_, e); tam_.copy(SAUT[i]).lerp(SAUT[i + 1], f).lerp(Z.tren, Z.k); nay.tren.lerp(tam_, e);
  for (const k of DS_MAU) nay[k].lerp(tam_.copy(Z[k]).multiplyScalar(k === 'cat' ? sau : 1), e); nay.cau += (Z.cau * sau - nay.cau) * e; nay.tia += (Z.tia * sau - nay.tia) * e;
  fogCol.copy(nay.xa); scene.background.copy(fogCol); scene.fog.color.copy(fogCol); vomU.uXa.value.copy(fogCol); vomU.uTren.value.copy(nay.tren); vomU.uNang.value.copy(nay.nang);
  phatSang += ((zn === 'abyss' ? 1 : zn === 'cave' ? .25 : 0) - phatSang) * e; pearlCoreMat.emissiveIntensity = .22 + phatSang * .55; const sangB = 1 - bong * .3;
  N.uCauK.value = nay.cau * (1 - bong * .85); N.uVien.value.copy(nay.vien); catDuong.color.copy(nay.cat).multiplyScalar(sangB); catMat.color.copy(nay.cat).multiply(tam_.set(0xb9a982)).multiplyScalar(sangB); for (const k of DS_VL) VL[k].color.copy(nay.vat);
  rayMat.opacity = nay.tia * (1 - bong); ribbonMat.color.copy(nay.lan); sun.color.copy(nay.nang).lerp(tam_.set(0xffffff), .5); sun.intensity = 1.1 + nay.cau * .6;
}
/* ---------- vẽ mỗi khung ---------- */
const net = new DoNet(Math.max(.6, Math.min(1, +sessionStorage.getItem('lpSwimNet') || 1))), soDo = new SoDo(); let scale = net.k, fpsAcc = 0, fpsN = 0, fpsT = 0, netT = 0, netAcc = 0, netN = 0, khungDem = 0, ngayNho = '', choSd = false;
function resize() {
  const w = stage.offsetWidth, h = stage.offsetHeight, k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1;
  const pr = Math.min(devicePixelRatio || 1, 2) * k * scale;
  renderer.setPixelRatio(Math.max(.6, Math.min(pr, 2))); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); addEventListener('resize', () => setTimeout(resize, 50)); resize();

/* dáng bơi: thân uốn theo cú rẽ, chúc đầu khi lặn, ngẩng khi nhảy, khép vây khi lao nhanh; mọi thứ đều trễ mềm chứ không bật */
const ca = {pha: 0, x: 0, vx: 0, uon: 0, doc: 0, khep: 0, nga: 0, lan: 0, y: 0};
function caStep(dt, tt, x, air, deep, pitch, v, hu) {
  const g = S.g, play = !!g && !g.over && S.mode === 'play', e = k => 1 - Math.exp(-dt * k), U = m3d.userData.U;
  if (dt > 0) { const vx = Math.max(-16, Math.min(16, (x - ca.x) / dt)); ca.vx += (vx - ca.vx) * e(22); ca.x = x; }
  const nhanh = play ? Math.min(1, (v - 12) / 16) + (g.boostT > 0 || g.luot > 0 ? .5 : 0) : 0, tuDo = calm() ? .5 : 1;
  ca.pha += dt * (play ? 9 + nhanh * 6 : 4.5) * tuDo; if (ca.pha > 1e4) ca.pha -= 1e4 - 1e4 % (Math.PI * 4);
  const cua = play ? S.hw : 0; if (S.mep) { ca.lan -= S.mep * .3; ca.uon -= S.mep * .22; S.mepX = S.mep * .16; S.mep = 0; } S.mepX *= Math.exp(-dt * 9);
  ca.uon += (-ca.vx * .035 - cua * .06 - ca.uon) * e(13); ca.lan += (-ca.vx * .055 - cua * .1 - ca.lan) * e(15);      // cua thì nghiêng người và uốn thân theo
  const nh = play && g.jumpT > 0, lx = play && g.diveT > 0, muc = (nh ? (g.jumpT > R.JUMP_T * .5 ? .42 : -.3) : lx ? (g.diveT > R.DIVE_T * .45 ? -.5 : .32) : 0) + pitch * .8;
  ca.nga += (muc - ca.nga) * e(16); ca.doc += (-ca.nga * .22 - ca.doc) * e(10); ca.khep += ((nh || lx ? .75 : nhanh * .45) - ca.khep) * e(9);
  U.uPha.value = ca.pha; U.uBien.value = (play ? .15 + nhanh * .05 : .13) * (.6 + tuDo * .4); U.uUon.value = ca.uon; U.uDoc.value = ca.doc; U.uKhep.value = Math.min(.8, ca.khep); U.uXoe.value = 1 - S.mk * S.mk * (3 - 2 * S.mk);
  const nuot = 1 + Math.sin(Math.min(1, S.gulp / .2) * Math.PI) * .12, dau = Math.sin(ca.pha + .9) * .05 * tuDo;
  const vang = hu > 0 ? Math.pow(hu, 1.4) * Math.min(1, (1 - hu) * 7) : 0;                  // va: bật ngược về phía máy quay rồi bơi lại lên
  fishSpr.position.set(x + S.mepX, fish.position.y + .42 + vang * .35, vang * 1.5);
  fishSpr.rotation.set(ca.nga - vang * .5, -ca.vx * .03 - cua * .05 + dau + Math.sin(hu * 20) * .5 * vang, ca.lan + Math.sin(hu * 15) * .55 * vang); m3d.scale.set(1, 1, 1).multiplyScalar(nuot);
  if (S.mk > .001) {                                        // màn chờ: cá quay mặt lại, bơi tại chỗ; bắt đầu thì xoay người lao vào đường
    const k = S.mk, t2 = tt * .6; if (S.doiCa) { S.doiCa.t += dt * 2.6; if (S.doiCa.t >= 1) S.doiCa = null; } const vao = S.doiCa ? Math.pow(1 - S.doiCa.t, 3) * S.doiCa.d : 0;
    fishSpr.rotation.y += k * (2.25 + Math.sin(t2) * .55 * tuDo) - vao * 1.2; fishSpr.rotation.x += k * .06; fishSpr.position.x += k * Math.sin(t2 * 1.3) * .08 * tuDo + vao * 3; fishSpr.position.y += k * Math.sin(t2 * 1.7) * .06 * tuDo; U.uUon.value += k * Math.cos(t2) * .25 * tuDo;
  }
  if (S.chet > 0) {                                         // kiệt sức: xoay nghiêng, chìm chậm xuống cát, bọt tan dần
    S.chet = Math.min(1.6, S.chet + dt); const k = Math.min(1, S.chet / 1.5), m = 1 - Math.pow(1 - k, 2);
    fishSpr.position.y -= m * (fish.position.y - (g ? g.elev : 0) + .02); fishSpr.position.z += .4 + m * .5; fishSpr.rotation.set(-.12 + m * .3, m * .9, m * 1.75 + Math.sin(S.chet * 3) * .08 * (1 - k));
    U.uBien.value = .15 * (1 - m); U.uKhep.value = m * .5; ca.pha -= dt * 8 * m; if (k < .9 && Math.random() < dt * 22) spawnBub(x, fishSpr.position.y, fishSpr.position.z - .3, 1);
  }
}

S.mk = 0; S.doiCa = null; S.hw = 0; S.mep = 0; S.mepX = 0;
const cam = {x: 0, y: 3.5, z: 6.6, nx: 0, ny: 1, r: 0};
const _pp = {}, _a = {}, _b = {}, _c = {}, _w = {}, muot = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/* đường bơi nhìn thấy: ở góc cua thì bo tròn bán kính 3 m thay cho góc nhọn (luật vẫn tính trên đường gốc). tH: hướng máy quay cần tới, xoay từ trước góc rồi chậm dần */
const BO_R = 3; let tH = 0;
function duongDi(gg, dist, v) {
  const p = R.pathPos(gg, dist, 0, _pp); tH = p.h; const L = Math.max(11, v * .5), A = L * .42;
  for (const t of gg.turns) {
    const d = dist - t.s; if (d < -A || d > L) continue;
    const h0 = R.pathPos(gg, t.s - 1e-3, 0, _a).h, h1 = R.pathPos(gg, t.s + 1e-3, 0, _a).h;
    if (!t.done) { if (d >= 0) tH = h0; continue; }
    if (t.luc === undefined) continue;                       // lỡ cua: đâm tường rồi mới xoay
    tH = h0 + (h1 - h0) * muot((d + A) / L);
    if (Math.abs(d) < BO_R) {
      const u = (d + BO_R) / (2 * BO_R), w = muot((dist - t.luc) / 2.5 + (t.luc < t.s - BO_R ? 1 : 0)); R.pathPos(gg, t.s - BO_R, 0, _a); R.pathPos(gg, t.s, 0, _b); R.pathPos(gg, t.s + BO_R, 0, _c);
      const m = 1 - u, bx = m * m * _a.x + 2 * m * u * _b.x + u * u * _c.x, bz = m * m * _a.z + 2 * m * u * _b.z + u * u * _c.z; p.x += (bx - p.x) * w; p.z += (bz - p.z) * w;
    }
  }
  return p;
}
/* cổng san hô vàng: khi còn cách kỷ lục một tầm nhìn thì dựng ở đúng chỗ điểm sẽ bằng kỷ lục (điểm = mét + ngọc nên phải ước theo nhịp ăn ngọc của ván này) */
function congKyLuc(g, dist) {
  if (S.klXong || S.dua || g.man || g.practice || g.tut || S.xem || save.best < 300) return; const sc = R.score(g);
  if (!S.kl) { const s = dist + (save.best - sc) / Math.max(1, sc / Math.max(60, dist)); if (sc >= save.best) { S.klXong = true; return; } if (s - dist < 62 && s - dist > 30) { let k = s; for (const t of g.turns) if (Math.abs(t.s - k) < 9) k = t.s + 9; S.kl = {s: k}; } return; }
  if (dist > S.kl.s && sc > save.best) { S.klXong = true; Snd('ring'); Snd('gold'); buzz([14, 24, 30]); spawnSpark(g.x, fish.position.y + .5); showZoneBanner('VƯỢT KỶ LỤC', ''); }
}
/* Dịch mã vẽ và nạp hình lên chip đồ họa cho mọi thứ sẽ gặp trong ván: vẽ mỗi thứ một lần, thu về một điểm nên không ai thấy.
   Không làm trước thì lần đầu mỗi vật hiện ra máy lại khựng một nhịp giữa lúc bơi. Lúc đang bơi (phần biển sâu về muộn) thì mỗi khung chỉ làm một vật. */
let mauG = null, amCho = [];
const KHONG = new THREE.Matrix4().makeScale(0, 0, 0);
function amLai() {
  if (!mauG) { mauG = new THREE.Group(); mauG.add(mauVat(), mauDuong()); mauG.position.y = -90; mauG.traverse(o => { o.frustumCulled = false; }); scene.add(mauG); }
  amCho = []; scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine) && !(o.userData.am === o.geometry)) amCho.push(o); });
}
function amVe(ve) {
  if (!amCho.length) return ve(); const n = S.am ? 1 : amCho.length, tra = [], rong = [];
  for (const o of amCho.splice(0, n)) {
    o.userData.am = o.geometry; for (let p = o; p; p = p.parent) if (!p.visible) { tra.push(p); p.visible = true; }
    if (o.isInstancedMesh && !o.count) { o.setMatrixAt(0, KHONG); o.instanceMatrix.needsUpdate = true; o.count = 1; rong.push(o); }
  }
  ve(); for (const o of rong) o.count = 0; for (const o of tra) o.visible = false;      // chỉ trả lại đúng thứ đã đổi: ngọc trai và bóng không tự bật visible, tắt ở đây là mất cả ván
  if (!amCho.length) S.am = true;
}
let duongCo = false, coHinh = false; khiCo(() => { coHinh = true; if (duongCo) amLai(); }); khiSau(() => { if (S.am) amLai(); });

function frame(now) {
  requestAnimationFrame(frame);
  if (!duongCo && roadInst) { duongCo = true; if (coHinh) amLai(); }
  const dt = Math.min(.05, S.last ? (now - S.last) / 1000 : 0); S.last = now;
  const tt = now / 1000;
  const dist = S.g ? S.g.dist : 0;
  if (S.xem) S.xem(dt, handleEvents);                      // đang xem bạn chơi (xem.js)
  else if (S.g && S.mode === 'play' && !((window.LumaGuide && LumaGuide.running()) || (window.LumaConfirm && LumaConfirm.isOpen()))) { // hướng dẫn gợi ý đang hiện: ván đứng yên
    // chia nhỏ để va chạm không xuyên qua khi máy giật; chậm nhẹ lúc vừa va chạm (hit-stop)
    const effDt = S.hitSlow > 0 ? dt * .12 : dt;
    S.hitSlow = Math.max(0, S.hitSlow - dt);
    let left = effDt; while (left > 0) { const s = Math.min(left, 1 / 60); if (S.dua) buoc(s); else R.step(S.g, s); left -= s; }
    const c = S.dua || S.g.man && ++khungDem || S.g.tut || S.g.practice || khungDem++ % 6 && !S.g.over ? null : R.claim(save, S.g, homNay(now));      // 10 lần mỗi giây là đủ
    if (c && c.granted > 0) { hien('.rnTier'); hien('.rnGold'); addGold(c.granted); if (window.LumaGold) LumaGold.gain(c.granted, { from: { x: innerWidth / 2, y: innerHeight * .4 } }); persist(); toast(c.fromPearl > 0 ? 'Thưởng ngọc trai +' + c.granted + ' Vàng!' : '+' + c.granted + ' Vàng'); beep(1040, .1, 'sine', .08); beep(1560, .16, 'sine', .07, .08); }
    handleEvents(); tutTick(); if (S.g) { updateHud(); congKyLuc(S.g, S.g.dist); }
  }
  // thế giới trôi về phía cá
  const gg = S.g || G0, choi = !!S.g && S.mode === 'play', vNay = choi ? R.speedNow(S.g) : 14, pp = duongDi(gg, dist, vNay);
  if (!choi || !dt) { if (S.mode !== 'paused') { S.hs = tH; S.hw = 0; } }
  else {                                                    // xoay có đà: tốc độ góc tăng giảm mềm, trần 285 độ/giây
    const w = Math.max(-4.95, Math.min(4.95, (tH - S.hs) * 15)); S.hw += (w - S.hw) * (1 - Math.exp(-dt * 24)); S.hs += S.hw * dt; if (Math.abs(tH - S.hs) < 1e-4 && Math.abs(S.hw) < 1e-3) { S.hs = tH; S.hw = 0; }
  }
  world.rotation.y = S.hs; world.position.set(-pp.x, 0, -pp.z).applyAxisAngle(AY, S.hs);
  const baseK = Math.floor((dist - ROAD_L) / ROAD_L);
  if (roadInst) {
    let n = 0;
    const dat = (x, z, h, clip) => {                          // đặt một đoạn lát (mặt đường, sỏi, vạch làn) kèm đường cắt góc
      if (n >= ROAD_MAX) return;
      _p.set(x, 0, z); _q.setFromAxisAngle(AY, -h); _m.compose(_p, _q, _one);
      for (const im of [roadInst.ground, roadInst.peb, roadInst.rib]) if (im) { if (im === roadInst.rib) { _p.y = .07; _m.compose(_p, _q, _one); } im.setMatrixAt(n, _m); im.geometry.attributes.aClip.setXYZ(n, clip ? clip[0] : 0, clip ? clip[1] : 0, clip ? clip[2] - (im === roadInst.rib ? 0 : .3) : 0); }      // mặt cát hai bên gối lên nhau 20 cm cho kín khe
      n++;
    };
    goc.length = 0;                                          // các góc cua đang trong tầm nhìn: vị trí, hai hướng, đường chéo
    for (const t of gg.turns) if (t.s > dist - 2 * ROAD_L && t.s < dist + ROAD_N * ROAD_L) {
      const h2 = R.pathPos(gg, t.s + 1e-4, 0, _a).h, q = R.pathPos(gg, t.s - 1e-4, 0, _a), a = [Math.sin(q.h), -Math.cos(q.h)], b = [Math.sin(h2), -Math.cos(h2)], nx = a[0] + b[0], nz = a[1] + b[1], c = -(nx * q.x + nz * q.z);
      goc.push({s: t.s, truoc: [nx, nz, c], sau: [-nx, -nz, -c]});
      dat(q.x + a[0] * ROAD_L / 2, q.z + a[1] * ROAD_L / 2, q.h, [nx, nz, c]); dat(q.x - b[0] * ROAD_L / 2, q.z - b[1] * ROAD_L / 2, h2, [-nx, -nz, -c]);
    }
    for (const m of roadTiles) {
      const i = m.userData.i, k = baseK + (((i - baseK) % ROAD_N) + ROAD_N) % ROAD_N, s0 = k * ROAD_L, q = R.pathPos(gg, s0 + ROAD_L / 2, 0, _a);
      const e = goc.find(e => e.s === s0 || e.s === s0 + ROAD_L);
      dat(q.x, q.z, q.h, e ? (e.s === s0 ? e.sau : e.truoc) : null);
    }
    for (const im of [roadInst.ground, roadInst.peb, roadInst.rib]) if (im) { im.count = n; im.instanceMatrix.needsUpdate = true; im.geometry.attributes.aClip.needsUpdate = true; }
  }
  syncDecks(gg, dist);
  boStep(gg, dist);
  turnProps(gg, dist, tt);
  turnCue(dist); bienTick(); banStep(S.g, dist, tt);
  const bong = voiStep(gg, dist, tt); if (voi.visible && !S.voiKeu) { S.voiKeu = true; Snd('caVoi'); showZoneBanner('CÁ VOI', ''); } else if (!voi.visible) S.voiKeu = false;
  nuocStep(world, calm() ? tt * .35 : tt, dt); dan.im.visible = !calm();
  if (!calm()) {
    danStep(tt); for (const r of sunbeams) { r.rotation.z = r.userData.baseRot + Math.sin(tt * .5 + r.userData.i) * .04; r.position.x = r.userData.baseX + Math.sin(tt * .3 + r.userData.i * 2) * .6; }
    if (S.spkLife > 0) {
      S.spkLife = Math.max(0, S.spkLife - dt);
      for (let i = 0; i < SPK_N; i++) { spkPos[i * 3] += spkVel[i * 3] * dt; spkPos[i * 3 + 1] += spkVel[i * 3 + 1] * dt; spkPos[i * 3 + 2] += spkVel[i * 3 + 2] * dt; spkVel[i * 3 + 1] -= 2.5 * dt; }
      spkGeo.attributes.position.needsUpdate = true; spk.material.opacity = S.spkLife / .48;
      if (S.spkLife <= 0) { for (let i = 0; i < SPK_N; i++) spkPos[i * 3 + 1] = -99; spkGeo.attributes.position.needsUpdate = true; }
    }
  }
  veDua(dt, tt); if (S.xem) veXemCa(dt, tt);
  if (S.g) {
    seen.clear(); pearlBegin(); vatDau(); S.sn = 0;
    for (const o of S.g.obs) {
      const dz = o.z - dist; if (dz > 60 || dz < -7) continue;
      if (o.type === 'pearl') { if (!o.hit) { const qp = R.pathPos(gg, o.z, R.laneX(o.lane), _w), opy = o.tier ? R.elevAt(o.z, 1, gg) : 0; pearlAdd(qp.x, opy + 1 + Math.sin(tt * 3 + o.z) * .08, qp.z, dz, tt, o.z); } continue; }
      if (o.dyn === 'neo') o.mx = R.neoX(o, S.g.t);          // khung xem bạn chơi cũng tự đung đưa
      const q = R.pathPos(gg, o.z, R.obsX(o), _w), oy = o.tier ? R.elevAt(o.z, 1, gg) : 0;
      if (R.TYPES[o.type]) {
        if (o.hit && !o.vo) o.vo = tt; vatDat(o, q, oy, tt, o.vo ? tt - o.vo : -1); if (!o.hit && !o.tier) shadowAdd(q.x, q.z, q.h, o, dz);
        if (!o.dyn || o.dyn === 'neo') continue;
      }
      let v = views.get(o); if (!v) { v = build(o); views.set(o, v); }
      seen.add(o);
      if (o.dyn) {                                         // báo trước: vệt đỏ trên sàn làn sẽ bị lao vào / làn đá đang lăn tới
        let w = v.userData.warn;
        if (!w) { w = new THREE.Mesh(geoC('bao', () => new THREE.PlaneGeometry(LW * .85, 7).rotateX(-Math.PI / 2)), matRieng(warnMat)); w.position.y = .06; v.add(w); v.userData.warn = w; }
        w.position.x = o.dyn === 'shark' ? R.laneX(o.to) - R.obsX(o) : 0; w.position.z = o.dyn === 'shark' ? 0 : 3.5;
        w.visible = !o.hit && dz > 0 && (o.dyn === 'roll' || o.dyn === 'den' && o.go || !(o.mt >= R.SHARK_T)); w.material.opacity = .22 + (Math.sin(tt * (o.go ? 18 : 7)) * .5 + .5) * .35;
      }
      const isItem = o.type === 'ring' || o.type === 'chest';
      v.visible = !o.hit || !isItem;
      v.position.set(q.x, oy + (o.type === 'chest' ? Math.sin(tt * 2.2 + o.z) * .06 : 0), q.z);
      v.rotation.y = o.type === 'chest' ? Math.sin(tt * 1.4 + o.z) * .25 : -q.h;
      if (v.userData.item && v.visible) { v.rotation.y = tt * 2.2; v.position.y = Math.sin(tt * 3 + o.z) * .12; }
      if (o.type === 'ring' && v.visible) { v.userData.rf.inner.rotation.z = tt * 3.5; v.userData.rf.outer.rotation.z = -tt * .8; }
      if (o.type === 'chest' && v.visible) { v.userData.cf.top.rotation.x = -.95 + Math.sin(tt * 2.5) * .14; }
    }
    veMan(S.mode === 'play' ? dt : 0, tt); pearlEnd(); vatXong(); iShadow.count = S.sn; iShadow.instanceMatrix.needsUpdate = true;
    for (const [o, v] of views) if (!seen.has(o)) { bo(v); views.delete(o); }
  } else { vatDau(); vatXong(); if (S.pn) { S.pn = 0; pearlEnd(); } if (S.sn) { S.sn = 0; iShadow.count = 0; } }
  // cá (theo độ cao Tầng 1 hoặc cầu Tầng 2 sau khi lên dốc riêng 1 làn; hết ván ẩn hẳn để không nháy)
  const air = S.g ? R.air(S.g) : 0, deep = S.g ? R.deep(S.g) : 0, x = S.g ? S.g.x : 0, baseY = S.g ? S.g.elev : 0, pitch = S.g ? S.g.pitch : 0, spd0 = S.g ? vNay : 2;
  fish.position.set(x, baseY + .95 + air - deep * .68 + Math.sin(tt * 4) * .03, 0);
  const isOver = S.mode === 'over' || (S.g && S.g.over);
  blob.visible = !isOver;
  blob.position.set(x, baseY + .05, 0); blob.scale.setScalar(Math.max(.5, 1 - air * .35)); blob.material.opacity = Math.max(.35, 1 - air * .4);
  if (S.hitAnim > 0) S.hitAnim = Math.max(0, S.hitAnim - dt);
  const hu = S.hitAnim / .55;
  invulAura.visible = !isOver && !!S.g && S.g.invul > 0; invulAura.material.uniforms.uK.value = .75 + .25 * Math.sin(tt * 10);
  fishSpr.visible = !!m3d && (!isOver || S.chet > 0);
  if (fishSpr.visible) caStep(dt, tt, x, air, deep, pitch, spd0, hu);
  bubbleStep(dt, x, fish.position.y + .5, choi ? vNay : 2, fishSpr.visible);
  // camera sau lưng cá (bám mượt theo tầng 1/2, nghiêng nhẹ theo làn + mở rộng FOV khi bơi nhanh/hải lưu)
  S.shake = Math.max(0, S.shake - dt * 1.6);
  const sh = S.shake > 0 ? (Math.random() - .5) * S.shake * .35 : 0, vi = calm() ? 0 : 1, ek = k => 1 - Math.exp(-dt * k);
  const nhanhC = Math.max(0, Math.min(1, (vNay - 14) / 18));
  if (!dt || !choi) { cam.x = x * .55; cam.y = baseY + 3.5; cam.z = 6.6; cam.nx = x * .3; cam.ny = cam.y - 2.5; cam.r = 0; }
  else {                                                    // trễ mềm theo cá; lặn thì hạ thấp, nhanh thì lùi ra, rẽ thì nghiêng
    cam.x += (x * .55 - cam.x) * ek(9); cam.y += (baseY + 3.5 + air * .3 - deep * .75 * vi - nhanhC * .25 - cam.y) * ek(8); cam.z += (6.6 + nhanhC * .75 * vi - (S.chet > 0 ? 1.7 * vi : 0) - cam.z) * ek(S.chet > 0 ? 2.2 : 3);
    cam.nx += (x * .34 - cam.nx) * ek(7); cam.ny += (baseY + 1 + air * .12 - (S.chet > 0 ? .9 : 0) - cam.ny) * ek(7);
    cam.r += ((-ca.vx * .006 - S.hw * .024) * vi - cam.r) * ek(10);
  }
  { const dich = stage.classList.contains('cho') ? 1 : 0; S.mk = calm() ? dich : S.mk + (dich - S.mk) * ek(dich ? 6 : 3.4); if (S.mk < .001) S.mk = 0; }
  { const k = S.mk * S.mk * (3 - 2 * S.mk); camera.position.set((cam.x + sh + S.mepX * .5) * (1 - k), cam.y + sh + (1.95 - cam.y) * k, cam.z + (4.5 - cam.z) * k); camera.lookAt(cam.nx * (1 - k), cam.ny + (.05 - cam.ny) * k, -9 + 9 * k); }
  camera.rotation.z += cam.r;
  const curZone = R.zoneAt(dist, S.g);
  if (S.mode === 'play' && !S.dua && curZone !== S.lastZone && !(S.g && S.g.zoneFrom > dist)) {
    S.lastZone = curZone;
    if (curZone === 'cave') showZoneBanner('HANG SAN HÔ PHÁT SÁNG', 'Tầm nhìn huyền ảo · tập trung né chướng ngại');
    else if (curZone === 'current') showZoneBanner('DÒNG HẢI LƯU', 'Tăng tốc +18%');
    else if (curZone === 'wreck') { showZoneBanner('XÁC TÀU ĐẮM', 'Mỏ neo đung đưa · qua đúng nhịp'); Snd('zone'); }
    else if (curZone === 'abyss') { showZoneBanner('VỰC ĐÊM', 'Cá đèn lồng bật sáng là sắp lao ra'); Snd('zone'); }
    else if (curZone === 'reef' && dist > R.CHANG[1]) showZoneBanner('RẠN NẮNG', '');
  }
  S.fovKick = Math.max(0, S.fovKick - dt * 14); S.gulp = Math.max(0, S.gulp - dt);
  const tFov = 63 + (calm() ? 0 : Math.min(15, Math.max(0, vNay - 14) * .72)) + air * .8 + S.fovKick;      // theo tốc độ thật nên vào ra hải lưu đều mềm
  if (Math.abs(camera.fov - tFov) > .05) { camera.fov += (tFov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  mauNuoc(dist, curZone, dt, bong);
  if (window.SwimSound) {                                    // nhạc và không gian vang theo lúc chơi; lặn, va, kiệt sức thì đục tiếng
    if (bgmOn && choi) SwimSound.lop({nhanh: Math.min(1, dist / 1500), cao: S.g.boostT > 0 || S.g.luot > 0 || R.nhipAt(dist, S.g) === 'don' ? 1 : Math.max(S.g.da * .7, R.nhipAt(dist, S.g) === 'cang' ? .6 : 0), tim1: S.g.hearts === 1});
    SwimSound.vung(curZone); SwimSound.duc(!choi ? 0 : S.chet > 0 ? Math.min(1, S.chet) : Math.max(deep * .55, Math.min(1, S.g.chamT / R.CHAM_T) * .8));
  }
  // bong bóng
  if (!calm()) { bubbles.visible = true; for (let i = 0; i < BUB; i++) { bubPos[i * 3 + 1] += bubSpd[i] * dt; bubPos[i * 3 + 2] += (choi ? vNay : 2) * dt; if (bubPos[i * 3 + 1] > 7 || bubPos[i * 3 + 2] > 7) { bubPos[i * 3 + 1] = 0; bubPos[i * 3 + 2] = -52; bubPos[i * 3] = (Math.random() - .5) * 14; } } bubGeo.attributes.position.needsUpdate = true; } else bubbles.visible = false;
  // cá đuối manta phát sáng lướt ngang nền trời nước
  manta.visible = !calm();
  if (manta.visible) {
    const mx = ((tt * 2.1) % 60) - 30;
    manta.position.set(mx, 9.2 + Math.sin(tt * .7) * 1.1, -30 + Math.cos(tt * .35) * 4);
    manta.rotation.set(.1, -Math.PI / 2, Math.sin(tt * .5) * .12);
  }
  // vệt nước tốc độ khi đang tăng tốc hoàng kim / dòng hải lưu
  const manh = !choi || calm() || S.g.over ? 0 : Math.min(1, Math.max(0, (vNay - 16.5) / 12) + Math.min(.45, (S.g.nhan - 1) * 2.4)), fastMode = manh > .02; streams.material.opacity = manh * .55;
  streams.visible = !!fastMode;
  if (fastMode) {
    for (let i = 0; i < STR_N; i++) {
      strPos[i * 6 + 2] += dt * vNay * 1.7; strPos[i * 6 + 5] += dt * vNay * 1.7;
      if (strPos[i * 6 + 2] > 6) { const sz = -34 - Math.random() * 10; strPos[i * 6 + 2] = sz; strPos[i * 6 + 5] = sz + 1.2 + manh * 2.6; }
    }
    strGeo.attributes.position.needsUpdate = true;
  }
  trailStep(dt, x, fish.position.y, choi ? vNay : 0, tt);
  shieldMesh.visible = !!(S.g && S.g.shield && S.mode !== 'ready'); if (shieldMesh.visible) { shieldMesh.rotation.y = tt; shieldMesh.scale.setScalar(1 + Math.sin(tt * 5) * .03); }
  { const b = $('buffs'), txt = S.g && S.mode === 'play' && S.g.magnetT > 0 ? 'NAM CHÂM ' + Math.ceil(S.g.magnetT) + 's' : S.g && S.mode === 'play' && S.g.practice ? 'TẬP LUYỆN' : S.g && S.mode === 'play' && S.g.daily ? 'THỬ THÁCH NGÀY' : ''; if (b.textContent !== txt) b.textContent = txt; }
  const r0 = performance.now(); amVe(ve); S.renderMs = S.renderMs * .9 + (performance.now() - r0) * .1;
  if (choi && khungDem % 10 === 1) soTick(now);
  veDa(S.g && !S.g.tut ? S.g : null);
  if (S.g && S.mode === 'play') {                                  // hiệu ứng theo tốc độ + tim đập khi còn 1 tim
    speedO(calm() ? 0 : Math.max(0, Math.min(.9, (vNay - 19) / 9)));
    if (S.g.hearts === 1 && !calm() && !S.g.over) { heartT -= dt; if (heartT <= 0) { Snd('heart'); buzz(14); heartT = 1.05; } }
  } else speedO(0);
  // đo khung hình, tự co độ nét
  if (dt > 0) { fpsAcc += dt; fpsN++; netAcc += dt; netN++; frameRing[S.frameI++ % 300] = dt * 1000; if (DO && choi && !S.g.over) soDo.khung(Math.min(999, now - truoc), dist); }
  truoc = now;
  if (now - netT > 500) {
    const ms = netN ? netAcc / netN * 1000 : 0; netT = now; netAcc = netN = 0;
    if (choi && S.g.t > 1 && !document.hidden) {
      const k = net.nhip(ms, now / 1000, Math.abs(S.hw) > 1.2 || S.g.chamT > 0);
      if (k) { scale = k; resize(); soDo.doi(k, dist); try { sessionStorage.setItem('lpSwimNet', k); } catch (e) {} if (k <= .7 && gfx === 'hd' && !((+prefs().gfx) | 0)) { lsSet('lpSwimGfxAuto', 'sd'); choSd = true; } }
    }
  }
  if (choSd && !choi) { choSd = false; applyGfx(); }        // đổi ảnh đường tốn một nhịp: để tới lúc không bơi
  if (now - fpsT > 1000) {
    if (Q.has('fps')) $('fps').textContent = (fpsN).toFixed(0) + ' fps ' + (fpsN ? fpsAcc / fpsN * 1000 : 0).toFixed(1) + ' ms\n' + renderer.info.render.calls + ' lệnh vẽ ' + (renderer.info.render.triangles / 1000).toFixed(1) + 'k tg  nét ' + scale.toFixed(2);
    fpsT = now; fpsAcc = 0; fpsN = 0;
  }
}
const ve = () => renderer.render(scene, camera), goc = [], seen = new Set(), DO = Q.has('do'); let truoc = 0, spO = -1, ngayT = 0;
const speedO = v => { v = Math.round(v * 20) / 20; if (v !== spO) speedFx.style.opacity = spO = v; };
const homNay = now => { if (now - ngayT > 5000 || !ngayNho) { ngayT = now; ngayNho = todayIso(); } return ngayNho; };
/* ?do=1: hết ván hiện bảng số đo để chụp màn hình gửi lại */
S.bangDo = () => {
  if (!DO) return; const t = soDo.tong(); if (!t) return; let gpu = '?'; try { const c = renderer.getContext(), e = c.getExtension('WEBGL_debug_renderer_info'); gpu = c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER); } catch (e) {}
  const f = (x, d = 1) => x.toFixed(d), cu = $('bangDo'); if (cu) cu.remove(); const el = document.createElement('pre'); el.id = 'bangDo';
  el.textContent = ['ĐO SWIM · ' + f(t.giay, 0) + ' giây · ' + f(t.fps) + ' khung/giây', 'khung giữa ' + f(t.giua) + ' · 95% ' + f(t.p95) + ' · 99% ' + f(t.p99) + ' · tệ nhất ' + f(t.xau) + ' ms', 'khựng (>25 ms): ' + t.tre + ' lần', 'nặng nhất: ' + (t.nang.map(n => n[0] + 'ms@' + n[1] + 'm').join('  ') || 'không'),
    'độ nét ' + f(scale, 2) + (t.net.length ? ' · đổi: ' + t.net.map(n => f(n[0], 2) + '@' + n[1] + 'm').join(' ') : ' · không đổi') + (net.thoi ? ' · giảm nét không giúp' : ''), 'vẽ ' + $('cv').width + '×' + $('cv').height + ' · màn ' + innerWidth + '×' + innerHeight + ' ×' + devicePixelRatio + ' · ' + gfx, gpu, navigator.userAgent.replace(/^Mozilla\/5\.0 /, ''), 'Chạm bảng này để đóng'].join('\n');
  el.onclick = () => el.remove(); stage.appendChild(el);
};
if (Q.has('fps')) window.__swim = {S, get g() { return S.g; }, R, dungCa, LOAI, renderer, fishSpr, THREE, scene, camera, get spr() { return [sprKey, !!m3d, m3d && m3d.visible, pickId()]; }};      // chỉ để kiểm thử (?fps)
applyCosmetics(); paintHearts(); updateHud(); paintFish(); showReady(); if (save.cheDo === 'dua') S.napCaDua();
// từ sảnh vào: màn nước (kit/scene.js) chờ mọi hình nạp xong và vẽ được vài khung (shader biên dịch xong) mới mở
if (window.LumaScene && LumaScene.wait) LumaScene.wait(new Promise(r => { const m = THREE.DefaultLoadingManager, cu = m.onLoad; m.onLoad = () => { if (cu) cu(); let n = 0; requestAnimationFrame(function f() { ++n < 4 ? requestAnimationFrame(f) : r(); }); }; }));
requestAnimationFrame(frame);
/* đo hiệu năng thật: LUMA_SWIM.perf() sau vài giây chơi → fps, khung chậm nhất, thời gian vẽ, độ nét */
window.LUMA_SWIM = {so: () => soDo.tong(), am: () => !!S.am && !amCho.length, perf() {
  const n = Math.min(300, S.frameI), a = Array.from(frameRing.slice(0, n)).filter(x => x > 0).sort((x, y) => x - y);
  if (!a.length) return null; const avg = a.reduce((s, x) => s + x, 0) / a.length;
  return {frames: a.length, fps: +(1000 / avg).toFixed(1), avgMs: +avg.toFixed(2), p95Ms: +a[Math.floor(a.length * .95)].toFixed(1), worstMs: +a[a.length - 1].toFixed(1), renderMs: +S.renderMs.toFixed(2), scale: +scale.toFixed(2), calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, texs: renderer.info.memory.textures, jank: a.filter(x => x > 33).length};
}, game: () => S.g, mode: () => S.mode, gfx: () => gfx, over: () => showOver(), get save() { return save; }};
window.SWIM = {get g() { return S.g; }, get dua() { return S.dua; }, get mode() { return S.mode; }, soCaXem: () => S.soCaXem(), start, R, info: () => renderer.info.render};
S.start = start;
