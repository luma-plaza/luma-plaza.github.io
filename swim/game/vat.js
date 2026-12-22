/* LUMA SWIM — chướng ngại, vật phẩm, ngọc trai, bóng đổ. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { S } from 'swim/chung';
import { M, geoC, world, mesh, LW, camera, AY } from 'swim/canh';

// chướng ngại và ngọc trai
const geo = {
  cone: new THREE.ConeGeometry(.3, 1.05, 6), post: new THREE.CylinderGeometry(.07, .07, 3, 6), rock: new THREE.DodecahedronGeometry(.85),
  jelly: new THREE.SphereGeometry(.55, 14, 10, 0, Math.PI * 2, 0, Math.PI * .62), tent: new THREE.CylinderGeometry(.03, .02, .9, 5), pearl: new THREE.SphereGeometry(.22, 12, 8), buoy: new THREE.SphereGeometry(.16, 8, 6)
};
const mat = {
  coral: [M(0xff4f7a, {emissive: 0x3a0612}), M(0xff9a3d, {emissive: 0x3a1a00})], net: new THREE.MeshBasicMaterial({color: 0xcfe9d0, transparent: true, opacity: .55, side: THREE.DoubleSide}),
  post: M(0x5a4630), rock: M(0x6b7684, {roughness: 1}), jelly: M(0xc27bff, {emissive: 0x7a2ad0, emissiveIntensity: .9, transparent: true, opacity: .85}), pearl: M(0xffffff, {emissive: 0xaedcff, emissiveIntensity: .9, roughness: .2}), buoy: M(0xff7a33, {emissive: 0x552200})
};
const netTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#e8f6e0'; x.lineWidth = 6;
  for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
mat.net.map = netTex; mat.net.alphaTest = .2;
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
  else { const s = new THREE.Mesh(geoC('it-sao', () => new THREE.OctahedronGeometry(.55, 0)), itemMats.star); s.position.y = y; s.scale.set(1, 1, .5); g.add(s); }
  g.userData.item = true; world.add(g); return g;
}
const sharkMat = {body: new THREE.MeshStandardMaterial({color: 0x6f8ea6, roughness: .5}), belly: new THREE.MeshStandardMaterial({color: 0xe3edf5, roughness: .6}), eye: new THREE.MeshBasicMaterial({color: 0x111111})};
const warnMat = new THREE.MeshBasicMaterial({color: 0xff3b3b, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide});
function build(o) {
  if (o.type === 'shield' || o.type === 'magnet' || o.type === 'star') return makeItem(o.type);
  if (o.type === 'ring') return makeRing();
  if (o.type === 'chest') return makeChest();
  const g = new THREE.Group();
  if (o.type === 'shark') {
    const body = mesh(geoC('sk-than', () => new THREE.SphereGeometry(.5, 14, 10)), sharkMat.body, 0, 1.0, 0); body.scale.set(.75, .7, 2.1); g.add(body);
    const belly = mesh(geoC('sk-bung', () => new THREE.SphereGeometry(.45, 12, 8)), sharkMat.belly, 0, .88, .05); belly.scale.set(.72, .5, 1.9); g.add(belly);
    const fin = mesh(geoC('sk-vay', () => new THREE.ConeGeometry(.32, .7, 4)), sharkMat.body, 0, 1.55, .1); fin.scale.x = .35; g.add(fin);
    const tl = mesh(geoC('sk-duoi', () => new THREE.ConeGeometry(.3, .8, 4).rotateX(Math.PI / 2)), sharkMat.body, 0, 1.05, -1.2); tl.scale.x = .3; g.add(tl);
    for (const sx of [-1, 1]) g.add(mesh(geoC('sk-mat', () => new THREE.SphereGeometry(.07, 6, 6)), sharkMat.eye, sx * .26, 1.12, .7));
    g.userData.spin = null; world.add(g); return g;
  }
  if (S.tpl) return buildModel(o);
  if (o.type === 'coral') { for (let k = 0; k < 3; k++) g.add(mesh(geo.cone, mat.coral[k % 2], (k - 1) * .42, .52 + (k === 1 ? .25 : 0), (k % 2) * .18).translateY(0)); g.children[1].scale.y = 1.35; }
  else if (o.type === 'net') {
    for (const sx of [-1, 1]) g.add(mesh(geo.post, mat.post, sx * (LW * .48), 1.5, 0));
    g.add(mesh(geoC('luoi-tam', () => new THREE.PlaneGeometry(LW * .95, 2.1)), mat.net, 0, 2.05, 0));
    for (const sx of [-1, 1]) g.add(mesh(geo.buoy, mat.buoy, sx * (LW * .48), 3.05, 0));
  } else if (o.type === 'rock') { const r = mesh(geo.rock, mat.rock, 0, .8, 0); r.scale.set(1, .9, 1); r.rotation.y = o.z * 1.7; g.add(r); }
  else if (o.type === 'jelly') { g.add(mesh(geo.jelly, mat.jelly, 0, 1.2, 0)); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.add(mesh(geo.tent, mat.jelly, Math.cos(a) * .3, .75, Math.sin(a) * .3)); } }
  world.add(g); return g;
}
const views = new Map();

/* ---------- mô hình dựng bằng Blender (swim/models/swim.glb); lỗi thì giữ hình khối tạm ở trên ---------- */
S.tpl = null;
const vmat = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({vertexColors: true, roughness: .75, metalness: 0}, o));
const MV = {body: vmat({roughness: .5}), solid: vmat(), baked: new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false, color: 0xd8d8d8}), road: vmat({roughness: 1}), jelly: vmat({emissive: 0x6a22b8, emissiveIntensity: .55, transparent: true, opacity: .92, roughness: .35}), pearl: vmat({roughness: .15, emissive: 0xaedcff, emissiveIntensity: .7})};
for (const k in MV) MV[k].color.setScalar(1.0);   // màu đỉnh nướng hơi tối: nhân sáng lên
MV.baked.color.setScalar(.85);
const BAKED = new Set(['coral', 'net_posts', 'rock', 'decor_a', 'decor_b', 'decor_d']);   // đã nướng sáng trong Blender: dùng vật liệu không đèn
const part = (name, material) => { const m = S.tpl[name].clone(); m.material = BAKED.has(name) ? MV.baked : material; return m; };
function buildModel(o) {
  const g = new THREE.Group();
  if (o.type === 'coral') g.add(part('coral', MV.solid));
  else if (o.type === 'net') { g.add(part('net_posts', MV.solid)); g.add(mesh(geoC('luoi', () => new THREE.PlaneGeometry(LW * .82, 2.0)), mat.net, 0, 2.05, 0)); }
  else if (o.type === 'rock') { g.add(part('rock', MV.solid)); }
  else if (o.type === 'jelly') g.add(part('jelly', MV.jelly));
  world.add(g); return g;
}


/* ---------- ngọc trai pha lê đa sắc (hồng–ngọc lam–tím vàng), bỏ quầng sáng to, chỉ giữ vòng vàng mảnh + chấm sáng nhỏ ---------- */
const pearlTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(44, 38, 4, 64, 64, 72);
  gr.addColorStop(0, '#fff9fe'); gr.addColorStop(.26, '#ffb8df'); gr.addColorStop(.54, '#7be8ff'); gr.addColorStop(.82, '#8f7aff'); gr.addColorStop(1, '#3b2e78');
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
const pearlGeo = new THREE.SphereGeometry(.32, 24, 18);
const pearlCoreMat = new THREE.MeshStandardMaterial({map: pearlTex, roughness: .18, metalness: .32, emissive: 0x3b2860, emissiveIntensity: .35});
const pearlRingGeo = new THREE.TorusGeometry(.39, .024, 8, 28);
const pearlRingMat = new THREE.MeshStandardMaterial({color: 0xffd670, emissive: 0x6b4408, roughness: .25, metalness: .78});
/* Ngọc trai vẽ bằng InstancedMesh: tất cả ngọc (lõi, vòng vàng, ánh sao) chỉ tốn 3 lệnh vẽ dù có hàng chục viên */
const PEARL_MAX = 160;
const iCore = new THREE.InstancedMesh(pearlGeo, pearlCoreMat, PEARL_MAX), iRing = new THREE.InstancedMesh(pearlRingGeo, pearlRingMat, PEARL_MAX);
const iGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: starTex, color: 0xfff8d8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .72}), PEARL_MAX);
for (const im of [iCore, iRing, iGlow]) { im.frustumCulled = false; im.count = 0; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(im); }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _bq = new THREE.Quaternion();
S.pn = 0;
function pearlBegin() { S.pn = 0; camera.getWorldQuaternion(_bq); world.getWorldQuaternion(_qi).invert(); _bq.premultiply(_qi); }   // hướng nhìn của camera trong hệ toạ độ "world" để ánh sao luôn quay mặt về phía người chơi
function pearlAdd(x, y, z, dz, tt, seed) {
  if (S.pn >= PEARL_MAX) return;
  _p.set(x, y, z); _q.identity(); _m.compose(_p, _q, _one); iCore.setMatrixAt(S.pn, _m);
  const rs = dz < 16 ? 1 : 0; _e.set(1.15, tt * 1.4 + seed, 0); _q.setFromEuler(_e); _s.set(rs, rs, rs); _m.compose(_p, _q, _s); iRing.setMatrixAt(S.pn, _m);
  const gs = dz < 30 ? .34 + (Math.sin(tt * 5 + seed * 2) * .5 + .5) * .12 : 0; _p.set(x + .18, y + .18, z + .12); _s.set(gs, gs, gs); _m.compose(_p, _bq, _s); iGlow.setMatrixAt(S.pn, _m);
  S.pn++;
}
function pearlEnd() { for (const im of [iCore, iRing, iGlow]) { im.count = S.pn; im.instanceMatrix.needsUpdate = true; } }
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
const clamShellGeo = new THREE.SphereGeometry(.48, 14, 10, 0, Math.PI * 2, 0, Math.PI * .55);
const clamShellMat = new THREE.MeshStandardMaterial({color: 0xd49bff, emissive: 0x421a6e, emissiveIntensity: .45, roughness: .32, metalness: .35, side: THREE.DoubleSide});
function makeChest() {
  const g = new THREE.Group();
  const bot = new THREE.Mesh(clamShellGeo, clamShellMat); bot.rotation.x = Math.PI; bot.position.y = .75;
  const top = new THREE.Mesh(clamShellGeo, clamShellMat); top.rotation.x = -.62; top.position.set(0, .95, -.15);
  const gem = new THREE.Mesh(geoC('ruong-ngoc', () => new THREE.SphereGeometry(.26, 16, 12)), pearlCoreMat); gem.position.y = .92;
  const rim = new THREE.Mesh(geoC('ruong-vien', () => new THREE.TorusGeometry(.50, .035, 8, 20)), boostRingMat); rim.rotation.x = Math.PI / 2; rim.position.y = .76;
  g.add(bot, top, gem, rim); g.userData.cf = {top, gem}; world.add(g); return g;
}
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,25,40,.65)'); gr.addColorStop(1, 'rgba(0,25,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
/* Bóng mềm dưới chướng ngại: một InstancedMesh (1 lệnh vẽ) quầng tối mờ dưới san hô, đá, cọc lưới, sứa, cá mập; sứa bay nên bóng nhạt hơn */
const SHADOW_MAX = 40;
const iShadow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -2}), SHADOW_MAX);
iShadow.frustumCulled = false; iShadow.count = 0; iShadow.instanceMatrix.setUsage(THREE.DynamicDrawUsage); iShadow.renderOrder = 1; world.add(iShadow);
const SHADOW_SZ = {coral: [2.1, 1.9], rock: [2.4, 2.1], net: [LW * 1.0, 1.1], jelly: [1.5, 1.5], shark: [1.8, 3.4]};
S.sn = 0;
function shadowAdd(x, z, h, o, dz) {
  const sz = SHADOW_SZ[o.type]; if (!sz || S.sn >= SHADOW_MAX) return;
  const fade = dz > 38 ? Math.max(0, 1 - (dz - 38) / 14) : 1, f = (o.type === 'jelly' ? .6 : 1) * fade;
  _p.set(x, .075, z); _q.setFromAxisAngle(AY, -h); _s.set(sz[0] * f, 1, sz[1] * f); _m.compose(_p, _q, _s); iShadow.setMatrixAt(S.sn++, _m);
}

export { MV, pearlCoreMat, part, views, shadowTex, _p, _q, _m, _one, _s, pearlBegin, pearlAdd, build, warnMat, shadowAdd, pearlEnd, iShadow };
