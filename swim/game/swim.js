/* LUMA SWIM — tệp chính: bắt đầu ván, sự kiện, vẽ mỗi khung. Luật ở core/swim.js. Thiết kế điện thoại dọc.
   Các tệp, tệp dưới chỉ dùng tệp trên: chung (lưu, ví, nhạc, trạng thái S) → canh (cảnh, nước) → vat (chướng ngại, ngọc) → duong (đường, cua, cầu) → ca (cá người chơi) → hieu-ung → giao-dien → dieu-khien → swim.
   Biến do nhiều tệp cùng ghi nằm trong S. Đường dẫn và số ?v= của từng tệp ở importmap trong index.html. */
import * as THREE from 'three';
import { S, R, save, todayIso, persist, musicSet, bgm, unlock, $, Snd, buzz, calm, addGold, beep, bgmOn, prefs, lsSet, Q } from 'swim/chung';
import { bo, spawnSpark, stage, renderer, camera, floor, G0, world, AY, arches, ARCH_STEP, ARCH_L, ambSchools, causticTex, sunbeams, SPK_N, spkPos,
  spkVel, spkGeo, spk, geoC, LW, matRieng, fogCol, FOG_NEAR, FOG_MID, sun, SUN_NEAR, SUN_MID, causticMat, FOG_DEEP, SUN_DEEP, scene, bubbles, BUB,
  bubPos, bubSpd, bubGeo, manta, mantaWings, streams, STR_N, strPos, strGeo } from 'swim/canh';
import { views, _p, _q, _m, _one, _s, pearlBegin, pearlAdd, build, warnMat, shadowAdd, pearlEnd, iShadow } from 'swim/vat';
import { tProps, deckProps, ROAD_L, roadInst, ROAD_MAX, ROAD_N, roadTiles, syncDecks, zoneRings, turnProps, gfx, applyGfx } from 'swim/duong';
import { paintFish, pickId, powerOf, fish, tail, sprFail, m3d, blob, invulAura, fishSpr, fishU, bubbleStep, tmpC, trailStep, shieldMesh, sprKey,
  applyCosmetics } from 'swim/ca';
import { pearlFx, nearPop, speedFx, frameRing } from 'swim/hieu-ung';
import { stopTut, practiceGame, overlay, run, newGoals, paintGoals, paintHearts, updateHud, showPause, showReady, tut, tutEvent, showZoneBanner,
  hitVig, toast, showOver, tutTick, turnCue, bienTick, checkGoals } from 'swim/giao-dien';
import 'swim/dieu-khien';

function start(kind) {
  stopTut(); paintFish(); R.rollDay(save, todayIso());
  if (kind === 'daily' && R.dailyStart(save, todayIso())) { S.g = R.dailyGame(todayIso()); persist(); }
  else if (kind && typeof kind.practice === 'string') S.g = practiceGame(kind.practice);
  else S.g = R.newGame(null, pickId(), powerOf(pickId())); S.mode = 'play'; S.last = 0; S.shake = 0; S.blink = 0; overlay('');
  for (const v of views.values()) bo(v); views.clear();
  for (const pr of tProps.values()) bo(pr.g); tProps.clear();
  for (const grp of deckProps.values()) bo(grp); deckProps.clear();
  S.lastZone = 'reef'; S.bienCho = null; S.hs = 0; run.combo = run.rings = run.turns = run.chests = 0; S.combo = 0; newGoals(); if (S.g.practice) { run.goals = []; paintGoals(); }
  paintHearts(); updateHud(); musicSet(true); try { bgm.currentTime = 0; } catch (e) {} unlock(); $('hint').classList.remove('off'); setTimeout(() => $('hint').classList.add('off'), 4500);
}
$('pauseBtn').onclick = () => { if (S.mode === 'play') showPause(); else if (S.mode === 'paused') { overlay(''); S.mode = 'play'; S.last = 0; } };
document.addEventListener('visibilitychange', () => { if (document.hidden && S.mode === 'play') showPause(); });
// đang có gì để mất (kit/confirm.js): ván đang bơi hoặc tạm dừng; màn chờ, hết ván, tập luyện thì không
LumaConfirm.risk(() => !S.g || S.g.practice || (S.mode !== 'play' && S.mode !== 'paused') ? null : {lines: [S.g.daily ? 'Thử thách ngày chỉ chơi một lần mỗi ngày: thoát bây giờ là mất lượt hôm nay.' : 'Ván đang chơi sẽ bị bỏ.', 'Vàng đã nhận vẫn giữ.']});
// nút Back của điện thoại: đang bơi → tạm dừng → (hỏi) về màn chờ
LumaBack.add(() => {
  if (S.mode === 'play') { showPause(); return true; }
  if (S.mode === 'over') { S.g = null; showReady(); return true; }
  if (S.mode !== 'paused' || !S.g || S.g.practice) return false;
  LumaConfirm.lose({title: 'Về màn chờ?', okText: 'VỀ MÀN CHỜ'})
    .then(ok => { if (ok) { stopTut(); S.g = null; showReady(); } });
  return true;
});
let heartT = 0;                                              // còn 1 tim: tiếng tim đập nhắc nguy hiểm
function handleEvents() {
  for (const ev of R.drain(S.g)) {
    if (tut) { tutEvent(ev); if (!S.g) break; }
    if (ev.e === 'pearl') { const nw = performance.now(); S.combo = nw - S.lastPearl < 1500 ? S.combo + 1 : 1; S.lastPearl = nw; run.combo = Math.max(run.combo, S.combo); Snd('pearl', {combo: S.combo}); buzz(S.combo >= 3 ? [10, 20, 14] : 8); spawnSpark(S.g ? S.g.x : 0, fish.position.y); pearlFx(S.combo, Math.round(R.PEARL_BONUS * ((S.g && S.g.perk && S.g.perk.pearl) || 1))); }
    else if (ev.e === 'ring') { run.rings++; Snd('ring'); buzz(18); S.fovKick = 6; spawnSpark(S.g ? S.g.x : 0, fish.position.y + .4); showZoneBanner('TĂNG TỐC HOÀNG KIM', '+25 m · Bất tử 2 giây'); }
    else if (ev.e === 'chest') { run.chests++; Snd('chest'); buzz([14, 24, 18]); spawnSpark(S.g ? S.g.x : 0, fish.position.y + .3); pearlFx(S.combo + 2, Math.round(R.PEARL_BONUS * 5 * ((S.g && S.g.perk && S.g.perk.pearl) || 1))); showZoneBanner('KHO BÁU ĐẠI DƯƠNG', '+5 Ngọc Trai'); }
    else if (ev.e === 'hit') {
      Snd('hit'); buzz(ev.type === 'wall' ? [60, 30, 60] : 90); if (S.g && S.g.hearts === 1) heartT = .6;
      S.shake = calm() ? 0 : .42; S.hitAnim = calm() ? 0 : .55; S.hitSlow = calm() ? 0 : .14;
      spawnSpark(S.g ? S.g.x : 0, fish.position.y + .3);
      hitVig.classList.remove('on'); void hitVig.offsetWidth; hitVig.classList.add('on'); paintHearts();
    }
    else if (ev.e === 'rampUp') { Snd('rampUp'); buzz(8); showZoneBanner('TẦNG 2 · CẦU NGỌC', 'Đường trên cao · nhiều ngọc trai hơn'); }
    else if (ev.e === 'rampDown') { Snd('rampDown'); }
    else if (ev.e === 'item') { Snd(ev.kind === 'star' ? 'chest' : 'ring'); buzz(16); spawnSpark(S.g ? S.g.x : 0, fish.position.y + .4); toast(ev.kind === 'shield' ? 'Khiên bong bóng: chặn 1 lần va!' : ev.kind === 'magnet' ? 'Nam châm: hút ngọc trai 6 giây!' : 'Sao biển! +10 ngọc trai'); if (ev.kind === 'star') { S.combo = 0; } }
    else if (ev.e === 'shieldBreak') { Snd('hit'); buzz([30, 20, 30]); S.shake = Math.max(S.shake, .25); spawnSpark(S.g ? S.g.x : 0, fish.position.y + .6); toast('Khiên vỡ!'); }
    else if (ev.e === 'shark') { Snd('shark'); buzz(8); }
    else if (ev.e === 'rumble') { Snd('rumble'); buzz([6, 20, 6]); }
    else if (ev.e === 'near') { Snd('near'); buzz(12); nearPop(); }
    else if (ev.e === 'jump') { Snd('jump'); buzz(5); }
    else if (ev.e === 'dive') { Snd('dive'); buzz(5); }
    else if (ev.e === 'lane') Snd('lane');
    else if (ev.e === 'turn') {
      Snd('turn'); buzz(10); run.turns++;
      if (ev.fork) S.lastZone = ev.zone, showZoneBanner(ev.zone === 'cave' ? 'HANG SAN HÔ PHÁT SÁNG' : 'DÒNG HẢI LƯU', ev.zone === 'cave' ? 'Hướng bạn chọn · nhiều ngọc trai' : 'Hướng bạn chọn · tăng tốc +18%');
    }
    else if (ev.e === 'over') { Snd('over'); buzz([40, 40, 120]); setTimeout(showOver, 650); }
  }
}

/* ---------- vẽ mỗi khung ---------- */
const MAXK = 1.5; let scale = 1, fpsAcc = 0, fpsN = 0, fpsT = 0, slow = 0, fast = 0;
function resize() {
  const w = stage.offsetWidth, h = stage.offsetHeight, k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1;
  const pr = Math.min(devicePixelRatio || 1, 2) * k * scale;
  renderer.setPixelRatio(Math.max(.6, Math.min(pr, 2))); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); addEventListener('resize', () => setTimeout(resize, 50)); resize();

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, S.last ? (now - S.last) / 1000 : 0); S.last = now;
  const tt = now / 1000;
  const dist = S.g ? S.g.dist : 0;
  if (S.g && S.mode === 'play' && !((window.LumaGuide && LumaGuide.running()) || (window.LumaConfirm && LumaConfirm.isOpen()))) { // hướng dẫn gợi ý đang hiện: ván đứng yên
    // chia nhỏ để va chạm không xuyên qua khi máy giật; chậm nhẹ lúc vừa va chạm (hit-stop)
    const effDt = S.hitSlow > 0 ? dt * .35 : dt;
    S.hitSlow = Math.max(0, S.hitSlow - dt);
    let left = effDt; while (left > 0) { const s = Math.min(left, 1 / 60); R.step(S.g, s); left -= s; }
    const c = S.g.tut || S.g.practice ? {granted: 0} : R.claim(save, S.g, todayIso());
    if (c.granted > 0) { addGold(c.granted); if (window.LumaGold) LumaGold.gain(c.granted, { from: { x: innerWidth / 2, y: innerHeight * .4 } }); persist(); toast(c.fromPearl > 0 ? 'Thưởng ngọc trai +' + c.granted + ' Vàng!' : '+' + c.granted + ' Vàng'); beep(1040, .1, 'sine', .08); beep(1560, .16, 'sine', .07, .08); }
    handleEvents(); tutTick(); if (S.g) updateHud();
  }
  // thế giới trôi về phía cá
  floor.material.map.offset.y = (dist / 6) % 1;
  const gg = S.g || G0, pp = R.pathPos(gg, dist, 0), tgtH = pp.h;
  S.hs += (tgtH - S.hs) * (1 - Math.exp(-dt * (S.mode === 'play' ? 6 : 20)));         // camera xoay mượt qua góc cua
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
    const goc = [];                                          // các góc cua đang trong tầm nhìn: vị trí, hai hướng, đường chéo
    for (const t of gg.turns) if (t.s > dist - 2 * ROAD_L && t.s < dist + ROAD_N * ROAD_L) {
      const q = R.pathPos(gg, t.s - 1e-4, 0), h2 = R.pathPos(gg, t.s + 1e-4, 0).h, a = [Math.sin(q.h), -Math.cos(q.h)], b = [Math.sin(h2), -Math.cos(h2)], nx = a[0] + b[0], nz = a[1] + b[1], c = -(nx * q.x + nz * q.z);
      goc.push({s: t.s, truoc: [nx, nz, c], sau: [-nx, -nz, -c]});
      dat(q.x + a[0] * ROAD_L / 2, q.z + a[1] * ROAD_L / 2, q.h, [nx, nz, c]); dat(q.x - b[0] * ROAD_L / 2, q.z - b[1] * ROAD_L / 2, h2, [-nx, -nz, -c]);
    }
    for (const m of roadTiles) {
      const i = m.userData.i, k = baseK + (((i - baseK) % ROAD_N) + ROAD_N) % ROAD_N, s0 = k * ROAD_L, q = R.pathPos(gg, s0 + ROAD_L / 2, 0);
      const e = goc.find(e => e.s === s0 || e.s === s0 + ROAD_L);
      dat(q.x, q.z, q.h, e ? (e.s === s0 ? e.sau : e.truoc) : null);
      _p.set(q.x, 0, q.z); _q.setFromAxisAngle(AY, -q.h); const sc = gg.turns.some(t => t.s === s0 || t.s === s0 + ROAD_L) ? 0 : 1; _s.set(sc, sc, sc); _m.compose(_p, _q, _s); roadInst.strip[i % 2].setMatrixAt(i >> 1, _m);
    }
    for (const im of [roadInst.ground, roadInst.peb, roadInst.rib]) if (im) { im.count = n; im.instanceMatrix.needsUpdate = true; im.geometry.attributes.aClip.needsUpdate = true; }
    for (const st of roadInst.strip) st.instanceMatrix.needsUpdate = true;
  }
  syncDecks(gg, dist);
  const nearTurn = s => { for (const t of gg.turns) if (Math.abs(s - t.s) < R.TURN_ZONE) return true; return false; };
  const nearDeck = s => (gg.decks || []).some(d => s >= d.s0 - 12 && s <= d.sDropEnd + 12);
  for (const a of arches) { const s = dist - 12 + ((((a.userData.i * ARCH_STEP - dist) % ARCH_L) + ARCH_L) % ARCH_L); a.visible = !nearTurn(s) && !nearDeck(s); if (a.visible) { const q = R.pathPos(gg, s, 0); a.position.set(q.x, 0, q.z); a.rotation.y = -q.h; } }
  for (const zR of zoneRings) {
    const s = dist - 6 + ((((zR.userData.i * 12 - dist) % 72) + 72) % 72), zn = R.zoneAt(s, S.g), onD = nearDeck(s);
    zR.visible = (zn === 'cave' || zn === 'current') && !nearTurn(s);
    if (zR.visible) {
      const q = R.pathPos(gg, s, 0); zR.position.set(q.x, onD ? 1.6 : 0, q.z); zR.rotation.y = -q.h; zR.scale.setScalar(onD ? 1.45 : 1);
      zR.userData.ca.visible = zn === 'cave'; zR.userData.cr.visible = zn === 'current';
      if (zn === 'current') zR.userData.cr.rotation.z = tt * 2.2 + zR.userData.i;
    }
  }
  turnProps(gg, dist, tt);
  turnCue(dist); bienTick();
  for (const sc_ of ambSchools) sc_.visible = !calm();            // đàn cá nền chỉ chạy khi không bật "Giảm chuyển động" (nếu không chúng đứng yên ngay chỗ cá)
  if (!calm()) {
    causticTex.offset.y = (dist / 8 + tt * .04) % 1; causticTex.offset.x = Math.sin(tt * .35) * .12;
    for (const r of sunbeams) { r.rotation.z = r.userData.baseRot + Math.sin(tt * .6 + r.userData.i) * .05; r.position.x = r.userData.baseX + Math.sin(tt * .4 + r.userData.i) * .45; }
    for (const sc_ of ambSchools) {
      const d = sc_.userData; let sx = ((tt * d.spd * d.dir + d.s * 9) % 28 + 28) % 28 - 14;
      sc_.position.set(sx, d.y + Math.sin(tt * 1.4 + d.s) * .28, d.z);
      sc_.rotation.y = d.dir > 0 ? 0 : Math.PI;
    }
    if (S.spkLife > 0) {
      S.spkLife = Math.max(0, S.spkLife - dt);
      for (let i = 0; i < SPK_N; i++) { spkPos[i * 3] += spkVel[i * 3] * dt; spkPos[i * 3 + 1] += spkVel[i * 3 + 1] * dt; spkPos[i * 3 + 2] += spkVel[i * 3 + 2] * dt; spkVel[i * 3 + 1] -= 2.5 * dt; }
      spkGeo.attributes.position.needsUpdate = true; spk.material.opacity = S.spkLife / .48;
      if (S.spkLife <= 0) { for (let i = 0; i < SPK_N; i++) spkPos[i * 3 + 1] = -99; spkGeo.attributes.position.needsUpdate = true; }
    }
  }
  if (S.g) {
    const seen = new Set(); pearlBegin(); S.sn = 0;
    for (const o of S.g.obs) {
      const dz = o.z - dist; if (dz > 52 || dz < -7) continue;
      if (o.type === 'pearl') { if (!o.hit) { const qp = R.pathPos(gg, o.z, R.laneX(o.lane)), opy = o.tier ? R.elevAt(o.z, 1, gg) : 0; pearlAdd(qp.x, opy + 1 + Math.sin(tt * 3 + o.z) * .08, qp.z, dz, tt, o.z); } continue; }
      let v = views.get(o); if (!v) { v = build(o); views.set(o, v); }
      seen.add(o); 
      const q = R.pathPos(gg, o.z, R.obsX(o)), oy = o.tier ? R.elevAt(o.z, 1, gg) : 0;
      if (o.dyn) {                                         // báo trước: vệt đỏ trên sàn làn sẽ bị lao vào / làn đá đang lăn tới
        let w = v.userData.warn;
        if (!w) { w = new THREE.Mesh(geoC('bao', () => new THREE.PlaneGeometry(LW * .85, 7).rotateX(-Math.PI / 2)), matRieng(warnMat)); w.position.y = .06; v.add(w); v.userData.warn = w; }
        w.position.x = o.dyn === 'shark' ? R.laneX(o.to) - R.obsX(o) : 0; w.position.z = o.dyn === 'shark' ? 0 : 3.5;
        w.visible = !o.hit && dz > 0 && (o.dyn === 'roll' || !(o.mt >= R.SHARK_T)); w.material.opacity = .22 + (Math.sin(tt * (o.go ? 18 : 7)) * .5 + .5) * .35;
        if (o.dyn === 'roll' && o.go && v.children[0]) v.children[0].rotation.x = -tt * 7;
        if (o.dyn === 'shark') v.rotation.z = 0;
      }
      const isItem = o.type === 'ring' || o.type === 'chest';
      v.visible = !o.hit || !isItem;
      if (!o.hit && !o.tier) shadowAdd(q.x, q.z, q.h, o, dz);
      v.position.set(q.x, oy + (o.type === 'chest' ? Math.sin(tt * 2.2 + o.z) * .06 : 0), q.z);
      v.rotation.y = o.type === 'chest' ? Math.sin(tt * 1.4 + o.z) * .25 : -q.h;
      if (o.type === 'jelly') v.position.y = oy + Math.sin(tt * 2 + o.z) * .15;
      if (v.userData.item && v.visible) { v.rotation.y = tt * 2.2; v.position.y = Math.sin(tt * 3 + o.z) * .12; }
      if (o.type === 'ring' && v.visible) { v.userData.rf.inner.rotation.z = tt * 3.5; v.userData.rf.outer.rotation.z = -tt * .8; }
      if (o.type === 'chest' && v.visible) { v.userData.cf.top.rotation.x = -.62 + Math.sin(tt * 2.5) * .12; }
    }
    pearlEnd(); iShadow.count = S.sn; iShadow.instanceMatrix.needsUpdate = true;
    for (const [o, v] of views) if (!seen.has(o)) { bo(v); views.delete(o); }
  } else { if (S.pn) { S.pn = 0; pearlEnd(); } if (S.sn) { S.sn = 0; iShadow.count = 0; } }
  // cá (theo độ cao Tầng 1 hoặc cầu Tầng 2 sau khi lên dốc riêng 1 làn; hết ván ẩn hẳn để không nháy)
  const air = S.g ? R.air(S.g) : 0, deep = S.g ? R.deep(S.g) : 0, x = S.g ? S.g.x : 0, baseY = S.g ? S.g.elev : 0, pitch = S.g ? S.g.pitch : 0;
  fish.position.set(x, baseY + .95 + air - deep * .68 + Math.sin(tt * 4) * .03, 0);
  fish.rotation.z = S.g ? -(R.laneX(S.g.lane) - S.g.x) * .18 : 0;
  fish.rotation.x = (S.g ? (S.g.jumpT > 0 ? -.25 : S.g.diveT > 0 ? .3 : 0) : 0) - pitch * .8;
  if (bgmOn && S.g && S.mode === 'play') bgm.playbackRate = 1 + Math.max(0, (R.speedAt(dist) - 14)) / 12 * .14;
  tail.rotation.y = Math.sin(tt * (S.g && S.mode === 'play' ? 16 : 6)) * .38;
  const isOver = S.mode === 'over' || (S.g && S.g.over);
  fish.visible = !isOver && (sprFail || !!(m3d && m3d.visible));   // đang chờ tải thì ẩn, không lộ cá tạm
  blob.visible = !isOver;
  blob.position.set(x, baseY + .05, 0); blob.scale.setScalar(Math.max(.5, 1 - air * .35)); blob.material.opacity = Math.max(.35, 1 - air * .4);
  if (S.hitAnim > 0) S.hitAnim = Math.max(0, S.hitAnim - dt);
  const hu = S.hitAnim / .55;
  invulAura.material.opacity = !isOver && S.g && S.g.invul > 0 ? (.16 + .12 * Math.sin(tt * 10)) : 0;
  if (m3d && m3d.visible && !isOver) {
    const vis = fish.visible; fish.visible = false; fishSpr.visible = vis; const play = S.g && S.mode === 'play', lat = S.g ? R.laneX(S.g.lane) - S.g.x : 0, gp = 1 + Math.sin(Math.min(1, S.gulp / .2) * Math.PI) * .2;
    const recZ = hu > 0 ? Math.sin(hu * Math.PI) * .55 : 0;
    const wobZ = hu > 0 ? Math.sin(hu * 24) * .35 * hu : 0;
    fishU.uT.value = tt; fishU.uSpd.value = play ? 13 : 6; fishU.uAmp.value = play ? .30 : .18; 
    fishSpr.position.set(x, fish.position.y + .5, recZ); fishSpr.rotation.set((S.g ? (S.g.jumpT > 0 ? .32 : S.g.diveT > 0 ? -.4 : 0) : 0) + pitch * .8, -lat * .2, -lat * .16 + wobZ); fishSpr.scale.setScalar(gp);
  } else fishSpr.visible = false;
  bubbleStep(dt, x, fish.position.y + .5, S.g && S.mode === 'play' ? R.speedAt(dist) : 2, !isOver && !!(m3d && m3d.visible));
  // camera sau lưng cá (bám mượt theo tầng 1/2, nghiêng nhẹ theo làn + mở rộng FOV khi bơi nhanh/hải lưu)
  S.shake = Math.max(0, S.shake - dt * 1.6);
  const sh = S.shake > 0 ? (Math.random() - .5) * S.shake * .35 : 0;
  const camY = baseY + 3.5 + air * .25;
  camera.position.set(x * .55 + sh, camY + sh, 6.6);
  camera.lookAt(x * .3, camY - 2.5, -9);
  camera.rotation.z += (S.g ? -(R.laneX(S.g.lane) - S.g.x) * .022 : 0) - (tgtH - S.hs) * .1;
  const curZone = R.zoneAt(dist, S.g), spd = S.g && S.mode === 'play' ? R.speedAt(dist) : 14;
  if (S.mode === 'play' && curZone !== S.lastZone) {
    S.lastZone = curZone;
    if (curZone === 'cave') showZoneBanner('HANG SAN HÔ PHÁT SÁNG', 'Tầm nhìn huyền ảo · tập trung né chướng ngại');
    else if (curZone === 'current') showZoneBanner('DÒNG HẢI LƯU', 'Tăng tốc +18%');
  }
  S.fovKick = Math.max(0, S.fovKick - dt * 14); S.gulp = Math.max(0, S.gulp - dt);
  const tFov = 63 + Math.min(8, Math.max(0, spd - 14) * .67) + air * .8 + S.fovKick + (curZone === 'current' ? 4 : 0);
  if (Math.abs(camera.fov - tFov) > .05) { camera.fov += (tFov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  // 3 tầng độ sâu (Biome) + sắc thái vùng (hang san hô phát sáng tím xanh, hải lưu xanh ngọc)
  if (dist < 600) {
    const t = dist / 600; fogCol.copy(FOG_NEAR).lerp(FOG_MID, t); sun.color.copy(SUN_NEAR).lerp(SUN_MID, t);
    causticMat.opacity = .45 - t * .15;
  } else {
    const t = Math.min(1, (dist - 600) / 800); fogCol.copy(FOG_MID).lerp(FOG_DEEP, t); sun.color.copy(SUN_MID).lerp(SUN_DEEP, t);
    causticMat.opacity = Math.max(.12, .30 - t * .18);
  }
  if (curZone === 'cave') fogCol.lerp(tmpC.set(0x140b38), .42);
  else if (curZone === 'current') fogCol.lerp(tmpC.set(0x0c789c), .28);
  scene.background.copy(fogCol); scene.fog.color.copy(fogCol);
  // bong bóng
  if (!calm()) { bubbles.visible = true; for (let i = 0; i < BUB; i++) { bubPos[i * 3 + 1] += bubSpd[i] * dt; bubPos[i * 3 + 2] += (S.g && S.mode === 'play' ? R.speedAt(dist) : 2) * dt; if (bubPos[i * 3 + 1] > 7 || bubPos[i * 3 + 2] > 7) { bubPos[i * 3 + 1] = 0; bubPos[i * 3 + 2] = -52; bubPos[i * 3] = (Math.random() - .5) * 14; } } bubGeo.attributes.position.needsUpdate = true; } else bubbles.visible = false;
  // cá đuối manta phát sáng lướt ngang nền trời nước
  manta.visible = !calm();
  if (manta.visible) {
    const mx = ((tt * 2.1) % 34) - 17;
    manta.position.set(mx, 9.2 + Math.sin(tt * .7) * 1.1, -30 + Math.cos(tt * .35) * 4);
    manta.rotation.y = Math.PI / 2;
    const flap = Math.sin(tt * 1.8) * .22;
    mantaWings[0].rotation.z = flap; mantaWings[1].rotation.z = -flap;
  }
  // vệt nước tốc độ khi đang tăng tốc hoàng kim / dòng hải lưu
  const fastMode = S.g && S.mode === 'play' && !calm() && (S.g.boostT > 0 || curZone === 'current');
  streams.visible = !!fastMode;
  if (fastMode) {
    for (let i = 0; i < STR_N; i++) {
      strPos[i * 6 + 2] += dt * 42; strPos[i * 6 + 5] += dt * 42;
      if (strPos[i * 6 + 2] > 6) { const sz = -34 - Math.random() * 10; strPos[i * 6 + 2] = sz; strPos[i * 6 + 5] = sz + 3.2; }
    }
    strGeo.attributes.position.needsUpdate = true;
  }
  trailStep(dt, x, fish.position.y, S.g && S.mode === 'play' ? R.speedAt(dist) : 0, tt);
  shieldMesh.visible = !!(S.g && S.g.shield && S.mode !== 'ready'); if (shieldMesh.visible) { shieldMesh.rotation.y = tt; shieldMesh.scale.setScalar(1 + Math.sin(tt * 5) * .03); }
  { const b = $('buffs'), txt = S.g && S.mode === 'play' && S.g.magnetT > 0 ? 'NAM CHÂM ' + Math.ceil(S.g.magnetT) + 's' : S.g && S.mode === 'play' && S.g.practice ? 'TẬP LUYỆN' : S.g && S.mode === 'play' && S.g.daily ? 'THỬ THÁCH NGÀY' : ''; if (b.textContent !== txt) b.textContent = txt; }
  const r0 = performance.now(); renderer.render(scene, camera); S.renderMs = S.renderMs * .9 + (performance.now() - r0) * .1;
  if (S.g && S.mode === 'play') checkGoals();
  if (S.g && S.mode === 'play') {                                  // hiệu ứng theo tốc độ + tim đập khi còn 1 tim
    const sp = R.speedAt(dist) * (R.zoneAt(dist, S.g) === 'current' ? 1.18 : 1);
    speedFx.style.opacity = calm() ? 0 : Math.max(0, Math.min(.9, (sp - 19) / 7)).toFixed(2);
    if (S.g.hearts === 1 && !calm() && !S.g.over) { heartT -= dt; if (heartT <= 0) { Snd('heart'); buzz(14); heartT = 1.05; } }
  } else speedFx.style.opacity = 0;
  // đo khung hình, tự co độ nét
  if (dt > 0) { fpsAcc += dt; fpsN++; frameRing[S.frameI++ % 300] = dt * 1000; }
  if (now - fpsT > 1000) {
    const avg = fpsN ? fpsAcc / fpsN * 1000 : 0; fpsT = now;
    if (S.mode === 'play') { if (avg > 22 && scale > .6) { if (++slow >= 2) { scale = Math.max(.6, scale - .12); resize(); slow = 0; if (scale <= .72 && gfx === 'hd' && !((+prefs().gfx) | 0)) { lsSet('lpSwimGfxAuto', 'sd'); applyGfx(); } } } else slow = 0; if (avg < 13 && scale < MAXK) { if (++fast >= 5) { scale = Math.min(1, scale + .1); resize(); fast = 0; } } else fast = 0; }
    if (Q.has('fps')) $('fps').textContent = (fpsN).toFixed(0) + ' fps ' + avg.toFixed(1) + ' ms\n' + renderer.info.render.calls + ' lệnh vẽ ' + (renderer.info.render.triangles / 1000).toFixed(1) + 'k tg  nét ' + scale.toFixed(2);
    fpsAcc = 0; fpsN = 0;
  }
}
if (Q.has('fps')) window.__swim = {get g() { return S.g; }, R, fishU, scene, camera, get spr() { return [sprKey, !!m3d, m3d && m3d.visible, pickId()]; }};      // chỉ để kiểm thử (?fps)
applyCosmetics(); paintHearts(); updateHud(); paintFish(); showReady();
requestAnimationFrame(frame);
/* đo hiệu năng thật: LUMA_SWIM.perf() sau vài giây chơi → fps, khung chậm nhất, thời gian vẽ, độ nét */
window.LUMA_SWIM = {perf() {
  const n = Math.min(300, S.frameI), a = Array.from(frameRing.slice(0, n)).filter(x => x > 0).sort((x, y) => x - y);
  if (!a.length) return null; const avg = a.reduce((s, x) => s + x, 0) / a.length;
  return {frames: a.length, fps: +(1000 / avg).toFixed(1), avgMs: +avg.toFixed(2), p95Ms: +a[Math.floor(a.length * .95)].toFixed(1), worstMs: +a[a.length - 1].toFixed(1), renderMs: +S.renderMs.toFixed(2), scale: +scale.toFixed(2), calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, texs: renderer.info.memory.textures, jank: a.filter(x => x > 33).length};
}, game: () => S.g, mode: () => S.mode, gfx: () => gfx, over: () => showOver()};
window.SWIM = {bgm, get g() { return S.g; }, get mode() { return S.mode; }, start, R, info: () => renderer.info.render};
S.start = start;
