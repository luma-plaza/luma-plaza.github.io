/* LUMA SWIM — chướng ngại, vật phẩm, ngọc trai, bóng đổ. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { S, R } from 'swim/chung';
import { nuoc } from 'swim/nuoc';
import { MH, VL, Dan } from 'swim/mo-hinh';
import { geoC, world, LW, camera, AY } from 'swim/canh';

/* ---------- chướng ngại: mỗi loại một lệnh vẽ. Thấp và ấm = nhảy qua; treo từ trên = lặn qua; tối, chắn kín = phải tránh ---------- */
const VAT = {coral: [new Dan(world, 'san_ho', VL.vat, 24)], net: [new Dan(world, 'luoi_khung', VL.vat, 24), new Dan(world, 'luoi', VL.luoi, 24)], rock: [new Dan(world, 'da', VL.da, 24)], jelly: [new Dan(world, 'sua', VL.sua, 20, {ro: 4})], shark: [new Dan(world, 'ca_map', VL.map, 6)], anchor: [new Dan(world, 'mo_neo', VL.neo, 8)], lantern: [new Dan(world, 'den_long', VL.den, 8)]};
const _cd = new THREE.Color();
const vatDau = () => { for (const ds of DS_VAT) for (const d of ds) d.xoa(); }, vatXong = () => { for (const ds of DS_VAT) for (const d of ds) d.xong(); }, DS_VAT = Object.values(VAT);
const _v = new THREE.Vector3(), _q2 = new THREE.Quaternion(), _m2 = new THREE.Matrix4(), _e2 = new THREE.Euler();
/* đặt một chướng ngại; vo = giây từ lúc bị va (vật vỡ, rung hoặc bật ra để cá không xuyên qua) */
function vatDat(o, q, y, tt, vo) {
  const ds = VAT[o.type]; if (!ds) return; const h = (Math.sin(o.z * 12.9 + o.lane * 7.1) * 43758.5) % 1; let yaw = -q.h, rx = 0, rz = 0, sy = 1, s = 1, x = q.x, z = q.z;
  if (o.type === 'coral' || o.type === 'rock') yaw += (o.type === 'rock' ? h * .5 : h * Math.PI);
  if (o.type === 'jelly') y += Math.sin(tt * 2 + o.z) * .15;
  if (o.type === 'shark') { const d = Math.sign(R.laneX(o.to) - R.obsX(o)) || o.huong || 1; o.huong = d; yaw -= d * (Math.PI / 2 + .35); rz = 0; y += Math.sin(tt * 3 + o.z) * .06; }
  if (o.type === 'anchor') { rz = Math.asin(Math.max(-1, Math.min(1, (R.obsX(o) - (R.laneX(o.lane) + R.laneX(o.to)) / 2) / 7))); y += 7 * (1 - Math.cos(rz)); }      // treo ở độ cao 7 m
  if (o.type === 'lantern') { yaw += Math.PI; y += Math.sin(tt * 2.4 + o.z) * .08; const cho = o.go && o.mt <= R.DEN_CHO, lao = o.go && o.mt > R.DEN_CHO; rx = cho ? -.22 : lao ? .12 : 0; _cd.setScalar(vo >= 0 ? 1 : cho ? (Math.sin(tt * 40) > 0 ? 2.1 : .9) : lao ? 1.7 : .8); ds[0].im.setColorAt(ds[0].n, _cd); ds[0].im.instanceColor.needsUpdate = true; }
  if (vo >= 0) {
    if (o.type === 'net') { rx = -Math.sin(Math.min(1, vo / .9) * Math.PI) * 1.15; }
    else if (o.type === 'jelly') { s = 1 + Math.sin(Math.min(1, vo / .3) * Math.PI) * .35; y += vo * 5; if (vo > .8) return; }
    else if (o.type === 'anchor') { rx = -Math.sin(Math.min(1, vo / .8) * Math.PI) * .5; }
    else if (o.type === 'shark' || o.type === 'lantern') { y += vo * 2.5; if (vo > 1) return; }
    else { const k = Math.min(1, vo / .26); if (k >= 1) return; sy = 1 - k * k; s = 1 + k * .22; rz = Math.sin(vo * 70) * .09 * (1 - k); }
  } else if (o.type === 'coral') { rz = Math.sin(tt * 1.3 + o.z) * .02; }
  _e2.set(rx, yaw, rz, 'YXZ'); _q2.setFromEuler(_e2); _m2.compose(_v.set(x, y, z), _q2, _s2.set(s, s * sy, s));
  if (o.dyn === 'roll' && o.go && !(vo >= 0)) { _m3.makeTranslation(0, 1.1, 0).multiply(_m4.makeRotationX(-tt * 7)).multiply(_m5.makeTranslation(0, -1.1, 0)); _m2.multiply(_m3); }
  if (o.type === 'net' && rx) { _m2.compose(_v.set(x, y, z), _q2.setFromEuler(_e2.set(0, yaw, 0)), _s2.set(1, 1, 1)); _m3.makeTranslation(0, 3.3, 0).multiply(_m4.makeRotationX(rx)).multiply(_m5.makeTranslation(0, -3.3, 0)); _m2.multiply(_m3); }
  for (const d of ds) d.dat(_m2);
}
VAT.lantern[0].im.setColorAt(0, _cd.setScalar(1));          // có bảng màu ngay từ đầu để mã vẽ không phải dịch lại giữa ván
const _s2 = new THREE.Vector3(), _m3 = new THREE.Matrix4(), _m4 = new THREE.Matrix4(), _m5 = new THREE.Matrix4();
const itemMats = {
  bub: new THREE.MeshStandardMaterial({color: 0x9fe8ff, emissive: 0x1a6a8c, emissiveIntensity: .8, transparent: true, opacity: .55, roughness: .1}),
  mag: new THREE.MeshStandardMaterial({color: 0xff4d5e, emissive: 0x7a0b18, emissiveIntensity: .8, roughness: .3, metalness: .5}),
  tip: new THREE.MeshStandardMaterial({color: 0xe8eef5, roughness: .3, metalness: .6}),
  star: new THREE.MeshStandardMaterial({color: 0xffd23a, emissive: 0xa86a00, emissiveIntensity: .9, roughness: .3})
};
function makeItem(kind) {
  const g = new THREE.Group(), y = 1.1;
  if (kind === 'shield') { const b = new THREE.Mesh(geoC('it-bub', () => new THREE.SphereGeometry(.6, 16, 12)), itemMats.bub); b.position.y = y; g.add(b); const c = new THREE.Mesh(geoC('it-loi', () => new THREE.OctahedronGeometry(.2)), itemMats.star); c.position.y = y; g.add(c); }
  else if (kind === 'magnet') { const t = new THREE.Mesh(geoC('it-mag', () => new THREE.TorusGeometry(.38, .14, 8, 16, Math.PI)), itemMats.mag); t.position.y = y + .1; g.add(t); for (const sx of [-1, 1]) { const e = new THREE.Mesh(geoC('it-tip', () => new THREE.BoxGeometry(.28, .3, .28)), itemMats.tip); e.position.set(sx * .38, y - .05, 0); g.add(e); } }
  else { const s = new THREE.Mesh(MH.sao, VL.vat); s.position.y = y; g.add(s); }
  g.userData.item = true; world.add(g); return g;
}
const warnMat = new THREE.MeshBasicMaterial({color: 0xff3b3b, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide});
function build(o) {                                           // vật phẩm và khung vệt báo; chướng ngại vẽ bằng vatDat
  if (o.type === 'shield' || o.type === 'magnet' || o.type === 'star') return makeItem(o.type);
  if (o.type === 'ring') return makeRing();
  if (o.type === 'chest') return makeChest();
  const g = new THREE.Group(); world.add(g); return g;
}
const views = new Map();

/* ---------- ngọc trai pha lê đa sắc (hồng–ngọc lam–tím vàng), bỏ quầng sáng to, chỉ giữ vòng vàng mảnh + chấm sáng nhỏ ---------- */
const pearlTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(44, 38, 4, 64, 64, 72);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, '#fff0f4'); gr.addColorStop(.55, '#ffd9e6'); gr.addColorStop(.78, '#cfe6ff'); gr.addColorStop(1, '#b7a8e6');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const sheen = x.createLinearGradient(0, 20, 128, 108);
  sheen.addColorStop(0, 'rgba(255,220,120,0)'); sheen.addColorStop(.48, 'rgba(255,236,158,.45)'); sheen.addColorStop(1, 'rgba(130,255,230,0)');
  x.fillStyle = sheen; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.ellipse(44, 38, 14, 9, -.55, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const starTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.translate(32, 32); x.shadowColor = '#fff6c8'; x.shadowBlur = 5; x.fillStyle = '#fff'; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 26; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
  return new THREE.CanvasTexture(c);
})();
const pearlGeo = new THREE.SphereGeometry(.3, 18, 14);
const pearlCoreMat = nuoc(new THREE.MeshStandardMaterial({map: pearlTex, roughness: .16, metalness: .1, emissive: 0xffe2ea, emissiveIntensity: .22}), {cau: .2, vien: 1.1, mu: 2.2});
/* Ảnh phẳng của đúng viên ngọc trên đường (cùng màu vật liệu), dùng cho bảng điểm, viên đang bay và bảng kết quả.
   Vẽ sẵn cả viền và bóng vào ảnh, không dùng dải màu SVG hay filter để máy nào cũng ra một màu. */
function pearlPic() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), m = pearlCoreMat.color, e = [255, 226, 234];
  const mau = (r, g, b) => 'rgb(' + [r * m.r ** .4545, g * m.g ** .4545, b * m.b ** .4545].map((v, i) => Math.round(Math.min(255, v + (255 - v) * .12 * e[i] / 255))) + ')';   // màu vật liệu là tuyến tính, đổi về sRGB
  x.shadowColor = 'rgba(8,40,70,.45)'; x.shadowBlur = 8; x.shadowOffsetY = 3;
  const g = x.createRadialGradient(50, 44, 4, 64, 62, 56);
  g.addColorStop(0, mau(255, 255, 255)); g.addColorStop(.4, mau(250, 241, 244)); g.addColorStop(.72, mau(226, 212, 224)); g.addColorStop(.9, mau(204, 196, 226)); g.addColorStop(1, mau(226, 226, 250));
  x.fillStyle = g; x.beginPath(); x.arc(64, 62, 52, 0, Math.PI * 2); x.fill(); x.shadowColor = 'transparent';
  x.strokeStyle = 'rgba(240,244,255,.85)'; x.lineWidth = 3; x.beginPath(); x.arc(64, 62, 50, 0, Math.PI * 2); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(46, 40, 13, 8, -.6, 0, Math.PI * 2); x.fill();
  return c.toDataURL();
}
/* Ngọc trai vẽ bằng InstancedMesh: tất cả ngọc (lõi, ánh sao) chỉ tốn 2 lệnh vẽ dù có hàng chục viên */
const PEARL_MAX = 160;
const iCore = new THREE.InstancedMesh(pearlGeo, pearlCoreMat, PEARL_MAX);
const iGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: starTex, color: 0xfff8d8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .72}), PEARL_MAX);
for (const im of [iCore, iGlow]) { im.frustumCulled = false; im.count = 0; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(im); }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _bq = new THREE.Quaternion();
S.pn = 0;
function pearlBegin() { S.pn = 0; camera.getWorldQuaternion(_bq); world.getWorldQuaternion(_qi).invert(); _bq.premultiply(_qi); }   // hướng nhìn của camera trong hệ toạ độ "world" để ánh sao luôn quay mặt về phía người chơi
function pearlAdd(x, y, z, dz, tt, seed) {
  if (S.pn >= PEARL_MAX) return;
  _p.set(x, y, z); _q.identity(); _m.compose(_p, _q, _one); iCore.setMatrixAt(S.pn, _m);
  const gs = dz < 30 ? .34 + (Math.sin(tt * 5 + seed * 2) * .5 + .5) * .12 : 0; _p.set(x + .18, y + .18, z + .12); _s.set(gs, gs, gs); _m.compose(_p, _bq, _s); iGlow.setMatrixAt(S.pn, _m);
  S.pn++;
}
function pearlEnd() { for (const im of [iCore, iGlow]) { im.count = S.pn; im.instanceMatrix.needsUpdate = true; } }
// vòng tăng tốc hoàng kim & rương ngọc trai kho báu
const boostRingGeo = new THREE.TorusGeometry(.78, .08, 10, 28);
const boostInnerGeo = new THREE.TorusGeometry(.64, .035, 8, 28);
const boostRingMat = new THREE.MeshStandardMaterial({color: 0xffd666, emissive: 0x8c5608, emissiveIntensity: .85, roughness: .22, metalness: .82});
const boostInnerMat = new THREE.MeshBasicMaterial({color: 0x70f8ff, transparent: true, opacity: .82, blending: THREE.AdditiveBlending, depthWrite: false});
function makeRing() {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(boostRingGeo, boostRingMat); outer.position.y = 1.15;
  const inner = new THREE.Mesh(boostInnerGeo, boostInnerMat); inner.position.y = 1.15;
  g.add(outer, inner); g.userData.rf = {outer, inner}; world.add(g); return g;
}
function makeChest() {                                        // con trai mở miệng, ngọc lớn bên trong
  const g = new THREE.Group(), duoi = new THREE.Mesh(MH.trai, VL.moc), top = new THREE.Group(), nap = new THREE.Mesh(MH.trai, VL.moc);
  duoi.position.y = .8; nap.rotation.z = Math.PI; nap.position.z = .34; top.add(nap); top.position.set(0, .84, -.34); 
  const gem = new THREE.Mesh(geoC('ruong-ngoc', () => new THREE.SphereGeometry(.25, 18, 14)), pearlCoreMat); gem.position.set(0, .84, .02);
  g.scale.setScalar(1.25); g.add(duoi, top, gem); g.userData.cf = {top, gem}; world.add(g); return g;
}
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,25,40,.65)'); gr.addColorStop(1, 'rgba(0,25,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
/* Bóng mềm dưới chướng ngại: một InstancedMesh (1 lệnh vẽ) quầng tối mờ dưới san hô, đá, cọc lưới, sứa, cá mập; sứa bay nên bóng nhạt hơn */
const SHADOW_MAX = 40;
const iShadow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -2}), SHADOW_MAX);
iShadow.frustumCulled = false; iShadow.count = 0; iShadow.instanceMatrix.setUsage(THREE.DynamicDrawUsage); iShadow.renderOrder = 1; world.add(iShadow);
const SHADOW_SZ = {coral: [2.4, 2.0], rock: [2.7, 2.3], net: [LW * 1.0, 1.1], jelly: [1.5, 1.5], shark: [1.8, 3.4], anchor: [2.0, 1.2], lantern: [2.0, 2.2]};
S.sn = 0;
function shadowAdd(x, z, h, o, dz) {
  const sz = SHADOW_SZ[o.type]; if (!sz || S.sn >= SHADOW_MAX) return;
  const fade = dz > 38 ? Math.max(0, 1 - (dz - 38) / 14) : 1, f = (o.type === 'jelly' ? .6 : 1) * fade;
  _p.set(x, .075, z); _q.setFromAxisAngle(AY, -h); _s.set(sz[0] * f, 1, sz[1] * f); _m.compose(_p, _q, _s); iShadow.setMatrixAt(S.sn++, _m);
}

/* một bản của mỗi vật phẩm và vệt báo, để máy vẽ dịch sẵn; giữ sống suốt phiên */
function mauVat() {
  const g = new THREE.Group(); for (const t of ['shield', 'magnet', 'star', 'ring', 'chest']) g.add(build({type: t}));
  g.add(new THREE.Mesh(geoC('bao', () => new THREE.PlaneGeometry(LW * .85, 7).rotateX(-Math.PI / 2)), warnMat)); return g;
}
export { VAT, mauVat, pearlCoreMat, pearlPic, vatDau, vatDat, vatXong, views, shadowTex, _p, _q, _m, _one, _s, pearlBegin, pearlAdd, build, warnMat, shadowAdd, pearlEnd, iShadow };
