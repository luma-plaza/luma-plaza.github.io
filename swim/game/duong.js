/* LUMA SWIM — mặt đường, góc cua, cầu tầng 2, vòng vùng, mức đồ họa. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/addons/loaders/GLTFLoader.js';
import { lsJ, prefs, R } from 'swim/chung';
import { FLOOR_W, geoC, LW, world, bo, floor, mesh, matRieng } from 'swim/canh';
import { MV } from 'swim/vat';

const ROAD_L = 12, ROAD_N = 8, ROAD_MAX = ROAD_N + 6, roadTiles = []; let roadInst = null, roadGfx = null;
const gfxSaved = () => lsJ('lpSwimGfxAuto');
function gfxTier() {                                   // mức chung ở kit/gfx.js: 0 tự động, 1 nhẹ, 2 đẹp, 3 vừa; Swim chỉ có hai bộ ảnh đường
  const p = (+prefs().gfx) | 0; if (p === 0 && gfxSaved() === 'sd') return 'sd';
  return LumaGfx.tier() === 'dep' ? 'hd' : 'sd';
}
const GFX_POS = [0, 1, 3, 2], GFX_NAME = ['Tự động', 'Nhẹ', 'Vừa', 'Đẹp'];           // vị trí thanh kéo → lpPrefs.gfx
let gfx = gfxTier();
LumaGfx.on(() => applyGfx());
function applyGfx() { const t = gfxTier(); if (t !== gfx) { gfx = t; if (roadGfx) roadGfx.swap(t); } }
/* dải chi tiết hữu cơ hai bên đường (thềm đá hẻm núi, san hô nhánh, rong S-curve vuốt nhọn, hải quỳ phát sáng):
   gộp SẴN 1 lệnh vẽ / đoạn lát, bóng gốc đậm (AO) → đỉnh sáng dịu mắt */
const STRIP_N = 8;
function stripGeo(seed) {
  let a = seed; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const P = [], C = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), c1 = new THREE.Color(), c2 = new THREE.Color(), c = new THREE.Color();
  const base = {
    rock: new THREE.IcosahedronGeometry(.85, 1).toNonIndexed(),
    branch: new THREE.CylinderGeometry(.04, .11, 1, 5).translate(0, .5, 0).toNonIndexed(),
    bud: new THREE.SphereGeometry(.16, 7, 5).toNonIndexed()
  };
  const pal = {
    rock: [0x092434, 0x30586e],
    coral: [0x4a1f2d, 0xe88b68],
    amber: [0x593418, 0xf2b562],
    teal: [0x0a3846, 0x45d6d6],
    glow: [0x1c7fa8, 0x9cfaff],
    kelp: [0x072c2a, 0x24b88d]
  };
  const put = (kind, x, y, z, sx, sy, sz, rx, ry, rz, pk) => {
    const g = base[kind], pa = g.attributes.position; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, hh = g.boundingBox.max.y - y0 || 1;
    e.set(rx, ry, rz); q.setFromEuler(e); m4.compose(v.set(x, y, z), q, new THREE.Vector3(sx, sy, sz));
    c1.set(pal[pk][0]); c2.set(pal[pk][1]);
    for (let i = 0; i < pa.count; i++) {
      const h = (pa.getY(i) - y0) / hh; v.fromBufferAttribute(pa, i).applyMatrix4(m4); P.push(v.x, v.y, v.z);
      c.copy(c1).lerp(c2, Math.pow(Math.max(0, Math.min(1, h)), 1.15)); C.push(c.r, c.g, c.b);
    }
  };
  const addFrond = (x0, z0, h, ang) => {
    const SEGS = 4, ca = Math.cos(ang), sa = Math.sin(ang);
    c1.set(pal.kelp[0]); c2.set(pal.kelp[1]);
    for (let s = 0; s < SEGS; s++) {
      const t0 = s / SEGS, t1 = (s + 1) / SEGS;
      const w0 = .20 * (1 - t0 * .78), w1 = .20 * (1 - t1 * .78);
      const sw0 = Math.sin(t0 * Math.PI * 1.4) * .28, sw1 = Math.sin(t1 * Math.PI * 1.4) * .28;
      const y0 = t0 * h, y1 = t1 * h;
      const p0x = x0 + sw0 * ca - w0 * sa, p0z = z0 + sw0 * sa + w0 * ca;
      const p1x = x0 + sw0 * ca + w0 * sa, p1z = z0 + sw0 * sa - w0 * ca;
      const p2x = x0 + sw1 * ca - w1 * sa, p2z = z0 + sw1 * sa + w1 * ca;
      const p3x = x0 + sw1 * ca + w1 * sa, p3z = z0 + sw1 * sa - w1 * ca;
      P.push(p0x, y0, p0z, p1x, y0, p1z, p2x, y1, p2z, p1x, y0, p1z, p3x, y1, p3z, p2x, y1, p2z);
      const cl0 = c.copy(c1).lerp(c2, t0), r0 = cl0.r, g0 = cl0.g, b0 = cl0.b;
      const cl1 = c.copy(c1).lerp(c2, t1), r1 = cl1.r, g1 = cl1.g, b1 = cl1.b;
      C.push(r0, g0, b0, r0, g0, b0, r1, g1, b1, r0, g0, b0, r1, g1, b1, r1, g1, b1);
    }
  };
  for (const side of [-1, 1]) {
    // 2–3 thềm đá hẻm núi lớp ngoài
    for (let i = 0; i < 3; i++) {
      const rx = side * (FLOOR_W / 2 + 2.8 + rnd() * 4.5), rz = -5.5 + i * 4.5 + (rnd() - .5) * 1.8;
      put('rock', rx, .1 + rnd() * .3, rz, 1.4 + rnd() * 1.2, .7 + rnd() * .9, 1.4 + rnd() * 1.1, rnd() * .3, rnd() * 6, rnd() * .3, 'rock');
      if (rnd() < .65) put('bud', rx - side * .45, .85 + rnd() * .5, rz, .8 + rnd() * .6, .7, .8 + rnd() * .6, 0, 0, 0, 'glow');
    }
    // san hô nhánh hữu cơ + rong S-curve vuốt nhọn
    for (let i = 0; i < 5; i++) {
      const x0 = side * (FLOOR_W / 2 + 1.0 + rnd() * 4.8), z0 = (rnd() - .5) * 11.4, pk = rnd() < .4 ? 'coral' : rnd() < .7 ? 'amber' : 'teal';
      const th = .8 + rnd() * .75;
      put('branch', x0, 0, z0, 1.15, th, 1.15, (rnd() - .5) * .25, rnd() * 6, (rnd() - .5) * .25, pk);
      for (let b = 0; b < 3; b++) {
        const ang = b * 2.1 + rnd() * .7, bh = .5 + rnd() * .55;
        put('branch', x0 + Math.cos(ang) * .08, th * (.55 + b * .12), z0 + Math.sin(ang) * .08, .75, bh, .75, Math.sin(ang) * .65, ang, -Math.cos(ang) * .65, pk);
      }
      addFrond(x0 + side * (.35 + rnd() * .6), z0 + (rnd() - .5) * .9, 2.0 + rnd() * 1.8, rnd() * 6);
    }
  }
  const gm = new THREE.BufferGeometry();
  gm.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gm.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return gm;
}
const stripMat = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide});
/* dải dẫn đường: viền sáng hai bên + vạch ngăn làn đứt nét + nền làn hơi sáng, phủ lên mỗi đoạn lát để luôn thấy rõ 3 làn */
const ribbonTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(120,235,255,.20)'); gr.addColorStop(.5, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(120,235,255,.20)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
  x.shadowColor = '#6fe9ff'; x.shadowBlur = 14; x.fillStyle = '#f2fdff'; x.fillRect(2, 0, 9, 512); x.fillRect(245, 0, 9, 512);
  x.shadowBlur = 8; x.fillStyle = 'rgba(255,240,190,.85)';
  for (let y = 0; y < 512; y += 160) for (const px of [85.3, 170.6]) x.fillRect(px - 3, y + 8, 6, 96);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
const ribbonMat = new THREE.MeshBasicMaterial({map: ribbonTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: .9});
const ribbonGeo = new THREE.PlaneGeometry(FLOOR_W, ROAD_L).rotateX(-Math.PI / 2);
// dốc riêng 1 làn -> cầu kính xanh ngọc Tầng 2 -> dốc xuống cả 3 làn
const rampTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 128, 0);
  bg.addColorStop(0, 'rgba(70,220,255,.32)'); bg.addColorStop(.5, 'rgba(20,120,175,.18)'); bg.addColorStop(1, 'rgba(70,220,255,.32)');
  x.fillStyle = bg; x.fillRect(0, 0, 128, 512);
  x.fillStyle = '#ffe28a'; x.fillRect(0, 0, 6, 512); x.fillRect(122, 0, 6, 512);
  x.strokeStyle = '#7bf5ff'; x.lineWidth = 10; x.lineCap = 'round'; x.lineJoin = 'round';
  for (let y = 70; y < 512; y += 110) {
    x.beginPath(); x.moveTo(26, y + 32); x.lineTo(64, y); x.lineTo(102, y + 32); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
const rampMat = new THREE.MeshBasicMaterial({map: rampTex, transparent: true, side: THREE.DoubleSide, opacity: .9});
const bridgeMat = new THREE.MeshStandardMaterial({color: 0x3ec8e8, emissive: 0x0c4a66, emissiveIntensity: .6, roughness: .22, metalness: .15, transparent: true, opacity: .78});
const railMat = new THREE.MeshStandardMaterial({color: 0xffd670, emissive: 0x5c3c08, roughness: .28, metalness: .72});
const pillarMat = new THREE.MeshStandardMaterial({color: 0x165a78, emissive: 0x062538, roughness: .4, metalness: .3});
const deckProps = new Map();
function buildDeck(d) {
  const grp = new THREE.Group();
  // dốc riêng 1 làn (chỉ nằm ở d.rampLane)
  const rLen = Math.hypot(R.RAMP_L, R.ELEV_H), rAng = Math.atan2(R.ELEV_H, R.RAMP_L);
  const ramp = new THREE.Mesh(geoC('cau-doc', () => new THREE.PlaneGeometry(LW * .92, rLen).rotateX(-Math.PI / 2)), rampMat);
  ramp.position.set(R.laneX(d.rampLane), R.ELEV_H * .5, -R.RAMP_L * .5);
  ramp.rotation.x = rAng;
  grp.add(ramp);
  // cầu kính Tầng 2 rộng cả 3 làn + lan can vàng + 4 trụ cột xuống đáy
  const deck = new THREE.Mesh(geoC('cau-mat', () => new THREE.BoxGeometry(FLOOR_W + .55, .26, R.DECK_L)), bridgeMat);
  deck.position.set(0, R.ELEV_H - .13, -(R.RAMP_L + R.DECK_L * .5));
  grp.add(deck);
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(geoC('cau-lan', () => new THREE.BoxGeometry(.16, .34, R.DECK_L)), railMat);
    rail.position.set(sx * (FLOOR_W / 2 + .24), R.ELEV_H + .14, -(R.RAMP_L + R.DECK_L * .5));
    grp.add(rail);
    for (const fz of [.12, .5, .88]) {
      const p = new THREE.Mesh(geoC('cau-tru', () => new THREE.CylinderGeometry(.16, .22, R.ELEV_H, 8)), pillarMat);
      p.position.set(sx * (FLOOR_W / 2 + .18), R.ELEV_H * .5, -(R.RAMP_L + R.DECK_L * fz));
      grp.add(p);
    }
  }
  // dốc trượt xuống (rộng cả 3 làn)
  const dLen = Math.hypot(R.DROP_L, R.ELEV_H), dAng = Math.atan2(R.ELEV_H, R.DROP_L);
  const drop = new THREE.Mesh(geoC('cau-xuong', () => new THREE.PlaneGeometry(FLOOR_W + .3, dLen).rotateX(-Math.PI / 2)), bridgeMat);
  drop.position.set(0, R.ELEV_H * .5, -(R.RAMP_L + R.DECK_L + R.DROP_L * .5));
  drop.rotation.x = -dAng;
  grp.add(drop);
  world.add(grp);
  return grp;
}
function syncDecks(gg, dist) {
  const active = new Set();
  for (const d of (gg.decks || [])) {
    if (d.s0 > dist + 100 || d.sDropEnd < dist - 20) continue;
    active.add(d);
    let grp = deckProps.get(d);
    if (!grp) {
      grp = buildDeck(d);
      const q = R.pathPos(gg, d.s0, 0);
      grp.position.set(q.x, 0, q.z); grp.rotation.y = -q.h;
      deckProps.set(d, grp);
    }
    grp.visible = true;
  }
  for (const [d, grp] of deckProps) if (!active.has(d)) { bo(grp); deckProps.delete(d); }
}
// vòng hang san hô phát sáng & dòng hải lưu xoáy (6 vòng đặt dọc phía trước cá)
const zoneRings = [];
const caveArchGeo = new THREE.TorusGeometry(FLOOR_W * .78, .28, 8, 28, Math.PI);
const caveArchMat = new THREE.MeshBasicMaterial({color: 0xa274ff, transparent: true, opacity: .72});
const curRingGeo = new THREE.TorusGeometry(FLOOR_W * .74, .14, 8, 32);
const curRingMat = new THREE.MeshBasicMaterial({color: 0x5ff2ff, transparent: true, opacity: .68, blending: THREE.AdditiveBlending, depthWrite: false});
for (let i = 0; i < 6; i++) {
  const gZ = new THREE.Group();
  const ca = new THREE.Mesh(caveArchGeo, caveArchMat); ca.position.y = .8; gZ.add(ca);
  const cr = new THREE.Mesh(curRingGeo, curRingMat); cr.position.y = 2.0; cr.visible = false; gZ.add(cr);
  gZ.userData = {i, ca, cr}; gZ.visible = false; zoneRings.push(gZ); world.add(gZ);
}
/* đường cát nướng sáng bằng Blender (models/road.glb + img/road_bake.webp): 8 đoạn lát nối đuôi, trôi về phía cá; ẩn sàn vẽ tạm khi nạp xong, lỗi thì giữ sàn tạm */
new GLTFLoader().load('models/road.glb', gl => {
  /* Chất lượng đồ họa: 'hd' = ảnh đường 2048×1536 + lớp hạt mịn + lọc dị hướng 8; 'sd' = ảnh 1024×768 như cũ (máy yếu). Tự chọn theo máy, tự hạ khi tụt khung, chỉnh tay trong Cài đặt. */
  const loadRoad = (u, an) => { const t = new THREE.TextureLoader().load(u); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; };
  const tex = loadRoad(gfx === 'hd' ? 'img/road_bake.webp' : 'img/road_bake_sd.webp', gfx === 'hd' ? 8 : 4);
  const detTex = new THREE.TextureLoader().load('img/road_detail.webp'); detTex.wrapS = detTex.wrapT = THREE.RepeatWrapping; detTex.flipY = false; detTex.anisotropy = 4;
  const nrmTex = new THREE.TextureLoader().load('img/road_normal.webp'); nrmTex.wrapS = nrmTex.wrapT = THREE.RepeatWrapping; nrmTex.flipY = false; nrmTex.anisotropy = 4;
  const detU = {value: gfx === 'hd' ? .24 : 0}, nrmU = {value: gfx === 'hd' ? .85 : 0};
  const gMat = new THREE.MeshBasicMaterial({map: tex, toneMapped: false, color: 0xd4d4d4});
  gMat.onBeforeCompile = sh => {                      // lớp hạt cát lặp lại nhân lên ảnh nướng: thêm chi tiết mịn mà không tốn thêm tam giác
    sh.uniforms.dMap = {value: detTex}; sh.uniforms.uDet = detU; sh.uniforms.nMap = {value: nrmTex}; sh.uniforms.uNrm = nrmU;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform sampler2D dMap, nMap; uniform float uDet, uNrm;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n  if (uDet > .001) diffuseColor.rgb *= 1.0 + (texture2D(dMap, vMapUv * vec2(16., 12.)).r - .5) * uDet * 2.0;\n  if (uNrm > .001) { vec3 nn = normalize(texture2D(nMap, vMapUv * vec2(16., 12.)).xyz * 2.0 - 1.0); vec3 Ld = normalize(vec3(-.5, .45, .74)); diffuseColor.rgb *= 1.0 + (dot(nn, Ld) / Ld.z - 1.0) * uNrm; }');
  };
  roadGfx = {mat: gMat, detU, an: t => { tex.anisotropy = t === 'hd' ? 8 : 4; }, swap: t => { const nt = loadRoad(t === 'hd' ? 'img/road_bake.webp' : 'img/road_bake_sd.webp', t === 'hd' ? 8 : 4); gMat.map.dispose(); gMat.map = nt; gMat.needsUpdate = true; detU.value = t === 'hd' ? .24 : 0; nrmU.value = t === 'hd' ? .85 : 0; }};
  let ground = null, peb = null; gl.scene.traverse(o => { if (o.isMesh) { if (o.name.startsWith('road_ground')) ground = o; else if (o.name.startsWith('road_pebbles')) peb = o; } });
  if (!ground) return;
  /* 8 đoạn lát đường vẽ bằng InstancedMesh: mặt đường, sỏi, dải lụa, 2 kiểu dải trang trí = 5 lệnh vẽ (trước là 32) */
  /* Góc cua: đoạn trước và đoạn sau góc được nối dài thêm một đoạn lát rồi cắt theo đường chéo của góc, nên hai mặt đường khớp nhau thay vì chồng lên nhau. aClip = (nx, nz, c): bỏ điểm có nx·x + nz·z + c > 0 */
  const catGoc = m => { const cu = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (cu) cu.call(m, sh, r);
    sh.vertexShader = 'attribute vec3 aClip; varying float vClip;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { vec4 pc = instanceMatrix * vec4(transformed, 1.0); vClip = dot(aClip, vec3(pc.xz, 1.0)); }');
    sh.fragmentShader = 'varying float vClip;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (vClip > 0.0) discard;'); }; return m; };
  const mkCat = (geo, mat) => { const gm = geo.clone(), a = new THREE.InstancedBufferAttribute(new Float32Array(ROAD_MAX * 3), 3); a.setUsage(THREE.DynamicDrawUsage); gm.setAttribute('aClip', a); return mk(gm, catGoc(mat), ROAD_MAX); };
  const mk = (geo, mat, n) => { const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(im); return im; };
  roadInst = {ground: mkCat(ground.geometry, gMat), peb: peb ? mkCat(peb.geometry, MV.solid.clone()) : null, rib: mkCat(ribbonGeo, ribbonMat), strip: [0, 1].map(j => mk(stripGeo(1000 + j * 977), stripMat, ROAD_N / 2))};
  for (let i = 0; i < ROAD_N; i++) roadTiles.push({userData: {i}});
  floor.visible = false;
}, undefined, e => console.warn('Không nạp được đường nướng sáng, dùng sàn tạm', e));


/* ---------- khúc cua: sàn góc, tường chắn và mũi tên chỉ hướng; chỉ dựng cho vài khúc gần cá ---------- */
const arrowTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  x.shadowColor = '#ffcf5a'; x.shadowBlur = 26; x.fillStyle = '#ffe9a8'; x.beginPath();
  x.moveTo(36, 100); x.lineTo(138, 100); x.lineTo(138, 52); x.lineTo(224, 128); x.lineTo(138, 204); x.lineTo(138, 156); x.lineTo(36, 156); x.closePath(); x.fill(); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const wallMat = new THREE.MeshBasicMaterial({color: 0x2aa6cc}), wallTopMat = new THREE.MeshBasicMaterial({color: 0xffd46a});
const arrowMat = new THREE.MeshBasicMaterial({map: arrowTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending});
const tProps = new Map();
function turnProps(gg, dist, tt) {
  gg.turns.forEach((t, idx) => {
    const near = Math.abs(t.s - dist) < 90;
    let pr = tProps.get(idx);
    if (!near) { if (pr) { bo(pr.g); tProps.delete(idx); } return; }
    if (!pr) {
      const q = R.pathPos(gg, t.s - 1e-4, 0), gr = new THREE.Group(), W = FLOOR_W;      // hướng TRƯỚC góc cua
      gr.position.set(q.x, 0, q.z); gr.rotation.y = -q.h;                          // trục -z của nhóm = hướng chạy trước góc cua
      const wall = new THREE.Group(); wall.position.set(0, 0, -(W / 2 + .5));
      wall.add(mesh(geoC('cua-tuong', () => new THREE.BoxGeometry(W + 3, 3.4, .9)), wallMat, 0, 1.7, 0), mesh(geoC('cua-go', () => new THREE.BoxGeometry(W + 3.3, .28, 1.2)), wallTopMat, 0, 3.5, 0));
      for (const sx of [-1, 1]) wall.add(mesh(geoC('cua-cot', () => new THREE.CylinderGeometry(.34, .44, 3.9, 8)), wallTopMat, sx * (W / 2 + 1.5), 1.95, 0));
      if (t.fork) {
        const arL = new THREE.Mesh(geoC('cua-ten2', () => new THREE.PlaneGeometry(2.6, 2.6)), matRieng(arrowMat));
        arL.position.set(-1.35, 1.8, .5); arL.scale.x = -1; arL.material.color.set(0xd2a8ff); wall.add(arL);
        const arR = new THREE.Mesh(geoC('cua-ten2', () => new THREE.PlaneGeometry(2.6, 2.6)), matRieng(arrowMat));
        arR.position.set(1.35, 1.8, .5); arR.scale.x = 1; arR.material.color.set(0x7cf5ff); wall.add(arR);
        const fa = new THREE.Mesh(geoC('cua-san', () => new THREE.PlaneGeometry(W * .9, W * .9).rotateX(-Math.PI / 2)), matRieng(arrowMat)); fa.position.set(0, .09, 0); fa.visible = false; gr.add(fa);
        gr.add(wall); world.add(gr); pr = {g: gr, ar: arL, ar2: arR, fa}; tProps.set(idx, pr);
      } else {
        const ar = new THREE.Mesh(geoC('cua-ten', () => new THREE.PlaneGeometry(3.4, 3.4)), matRieng(arrowMat)); ar.position.set(0, 1.75, .5); ar.scale.x = t.dir; wall.add(ar);
        const fa = new THREE.Mesh(geoC('cua-san', () => new THREE.PlaneGeometry(W * .9, W * .9).rotateX(-Math.PI / 2)), matRieng(arrowMat)); fa.position.set(0, .09, 0); fa.scale.x = t.dir; gr.add(fa);   // mũi tên lớn trên sàn góc
        gr.add(wall); world.add(gr); pr = {g: gr, ar, fa}; tProps.set(idx, pr);
      }
    }
    pr.g.visible = true; const pu = t.done ? .3 : .7 + Math.sin(tt * 8) * .3; pr.ar.material.opacity = pu; if (pr.ar2) pr.ar2.material.opacity = pu; pr.fa.material.opacity = pu;
  });
}

export { GFX_POS, applyGfx, GFX_NAME, tProps, deckProps, ROAD_L, roadInst, ROAD_MAX, ROAD_N, roadTiles, syncDecks, zoneRings, turnProps, gfx };
