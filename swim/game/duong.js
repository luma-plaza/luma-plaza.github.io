/* LUMA SWIM — mặt đường, góc cua, cầu tầng 2, vòng vùng, mức đồ họa. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/addons/loaders/GLTFLoader.js';
import { S, lsJ, prefs, R } from 'swim/chung';
import { nuoc, them, N } from 'swim/nuoc';
import { Dan, VL } from 'swim/mo-hinh';
import { FLOOR_W, geoC, LW, world, bo, floor, matRieng } from 'swim/canh';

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
/* ---------- hai bờ và cổng mốc theo vùng: mỗi vùng hai mẫu đoạn 12 m, xoay 180° thành bốn; mỗi mẫu một lệnh vẽ ---------- */
const BO = {}, MOC = {};
for (const [v, t, m, c] of [['reef', 'ran', VL.ran, VL.moc], ['cave', 'hang', VL.hang, VL.mocHang], ['current', 'luu', VL.luu, VL.moc], ['wreck', 'tau', VL.tau, VL.mocTau], ['abyss', 'vuc', VL.vuc, VL.mocHang]]) { BO[v] = ['_a', '_b'].map(k => new Dan(world, t + k, m, 8, {dai: true})); MOC[v] = new Dan(world, 'moc_' + t, c, 4); }
const kyLuc = new Dan(world, 'moc_ran', VL.vang, 1);        // cổng san hô vàng ở chỗ kỷ lục của mình
const _bm = new THREE.Matrix4(), _bq = new THREE.Quaternion(), _bp = new THREE.Vector3(), _bs = new THREE.Vector3(), AY = new THREE.Vector3(0, 1, 0), MOC_STEP = 36, _w = {}, _w2 = {}, _dai = [0, 0, 0], DS_VUNG = Object.keys(BO);
const canCau = (gg, s) => { if (gg.decks) for (const d of gg.decks) if (s >= d.s0 - 8 && s <= d.sDropEnd + 8) return true; return false; };
const ganGoc = (gg, s, r) => { for (const t of gg.turns) if (Math.abs(t.s - s) < r) return true; return false; };
function boStep(gg, dist) {
  for (const v of DS_VUNG) { BO[v][0].xoa(); BO[v][1].xoa(); MOC[v].xoa(); } kyLuc.xoa();
  const k0 = Math.floor(dist / ROAD_L) - 1, xa = gfx === 'hd' ? ROAD_N - 1 : ROAD_N - 2;
  for (let k = k0; k < k0 + xa; k++) {
    const s0 = k * ROAD_L, q = R.pathPos(gg, s0 + ROAD_L / 2, 0, _w), v = R.zoneAt(s0 + ROAD_L / 2, gg), h = Math.abs(Math.imul(k, 2654435761 | 0) >> 7) % 4, cau = canCau(gg, s0 + ROAD_L / 2);
    let dai = null; for (const t of gg.turns) if (t.s === s0 || t.s === s0 + ROAD_L) { const hk = R.pathPos(gg, t.s + (t.s === s0 ? -1e-4 : 1e-4), 0, _w2).h, g = R.pathPos(gg, t.s - 1e-4, 0, _w2), nx = Math.cos(hk), nz = Math.sin(hk); dai = _dai; dai[0] = nx; dai[1] = nz; dai[2] = -(nx * g.x + nz * g.z); }   // phần nằm trên con đường kia thì bỏ
    _bq.setFromAxisAngle(AY, -q.h + (v !== 'current' && h & 2 ? Math.PI : 0)); _bm.compose(_bp.set(q.x, 0, q.z), _bq, _bs.set(1, cau && v === 'cave' ? 1.75 : 1, 1)); (BO[v] || BO.reef)[h & 1].dat(_bm, dai);
  }
  for (let k = Math.floor(dist / MOC_STEP) - 1; k <= Math.floor(dist / MOC_STEP) + 2; k++) {
    const s = k * MOC_STEP + 18; if (s < 12 || s > dist + 78 || canCau(gg, s) || ganGoc(gg, s, 13) || S.kl && Math.abs(S.kl.s - s) < 12) continue;
    const v = R.zoneAt(s, gg); datCong(MOC[v] || MOC.reef, gg, s, 1);
  }
  if (S.kl && S.kl.s > dist - 14 && S.kl.s < dist + 78) datCong(kyLuc, gg, S.kl.s, canCau(gg, S.kl.s) ? 1.45 : 1);
  for (const v of DS_VUNG) { BO[v][0].xong(); BO[v][1].xong(); MOC[v].xong(); } kyLuc.xong();
}
function datCong(d, gg, s, cao) { const q = R.pathPos(gg, s, 0, _w); _bq.setFromAxisAngle(AY, -q.h); _bm.compose(_bp.set(q.x, 0, q.z), _bq, _bs.set(1, cao, 1)); d.dat(_bm); }
/* làn bơi: hai dải sáng mềm ở mép và vệt nước trôi giữa các làn, thay vạch trắng */
const ribbonTex = (() => {
  const W = 256, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), g = (d, s) => Math.exp(-d * d / s);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = i / W * 3, y = j / H, e = Math.min(u, 3 - u), w = .012 * Math.sin(y * 6.283 * 3), o = (j * W + i) * 4; let a = g(e - .035, .0006) * .8 + g(e - .035, .008) * .22;
    for (const l of [1, 2]) { const p = (y * 4 + (l === 2 ? .5 : 0)) % 1, k = Math.pow(Math.sin(Math.PI * p), 1.6); a += g(u - l + w, .0006 + .0012 * p) * k * .62 + g(u - l + w, .006) * k * .14; }
    im.data[o] = im.data[o + 1] = im.data[o + 2] = Math.min(255, a * 255); im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
})();
const ribbonMat = new THREE.MeshBasicMaterial({map: ribbonTex, color: 0x9ff4ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: .4, fog: false});
them(ribbonMat, 'lan', sh => { sh.uniforms.uNT = N.uNT; sh.vertexShader = 'varying float vXa;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vXa = -mvPosition.z;'); sh.fragmentShader = 'uniform float uNT; varying float vXa;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 lt = texture2D(map, vec2(vMapUv.x, vMapUv.y + uNT * .35)); diffuseColor *= lt; diffuseColor.rgb *= 1. - smoothstep(16., 42., vXa);'); });
const ribbonGeo = new THREE.PlaneGeometry(FLOOR_W, ROAD_L, 1, 6).rotateX(-Math.PI / 2);
// dốc riêng 1 làn -> cầu kính xanh ngọc Tầng 2 -> dốc xuống cả 3 làn
const rampTex = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 128, 0);
  bg.addColorStop(0, 'rgba(90,225,250,.75)'); bg.addColorStop(.12, 'rgba(40,150,190,.6)'); bg.addColorStop(.88, 'rgba(40,150,190,.6)'); bg.addColorStop(1, 'rgba(90,225,250,.75)');
  x.fillStyle = bg; x.fillRect(0, 0, 128, 512); x.lineCap = 'round'; x.lineJoin = 'round';
  for (let y = 40; y < 512; y += 86) for (const [w, a] of [[20, .16], [9, .5], [3, 1]]) { x.strokeStyle = 'rgba(255,238,170,' + a + ')'; x.lineWidth = w; x.beginPath(); x.moveTo(30, y + 26); x.quadraticCurveTo(50, y + 12, 64, y); x.quadraticCurveTo(78, y + 12, 98, y + 26); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
const rampMat = new THREE.MeshBasicMaterial({map: rampTex, transparent: true, side: THREE.DoubleSide, opacity: .95});
/* mặt cầu: tấm kính nước có gân sáng chạy dọc, hai bên là lan can san hô dựng bằng Blender */
const kinhTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#2f9fc4'; x.fillRect(0, 0, 128, 128); for (const [w, a] of [[14, .14], [5, .28], [1.6, .7]]) { x.strokeStyle = 'rgba(205,250,255,' + a + ')'; x.lineWidth = w; for (const l of [0, 128 / 3, 256 / 3, 128]) { x.beginPath(); x.moveTo(l, 0); x.lineTo(l, 128); x.stroke(); } x.beginPath(); x.moveTo(0, 126); x.quadraticCurveTo(64, 96, 128, 126); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const bridgeMat = nuoc(new THREE.MeshBasicMaterial({map: kinhTex, transparent: true, opacity: .74}), {cau: 1.1, vien: .9, mu: 1.6});
const lanCan = new Dan(world, 'lan_can', VL.vat, 40), deckProps = new Map();
function tamKinh(w, l, n, uv) { const g = new THREE.PlaneGeometry(w, l, 1, n).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * uv); return g; }
function buildDeck(d) {
  const grp = new THREE.Group(), rLen = Math.hypot(R.RAMP_L, R.ELEV_H), rAng = Math.atan2(R.ELEV_H, R.RAMP_L), dLen = Math.hypot(R.DROP_L, R.ELEV_H), them_ = (k, f, m, x, y, z, rx) => { const o = new THREE.Mesh(geoC(k, f), m); o.position.set(x, y, z); o.rotation.x = rx || 0; o.renderOrder = 1; grp.add(o); };
  them_('cau-doc', () => new THREE.PlaneGeometry(LW * .96, rLen, 1, 8).rotateX(-Math.PI / 2), rampMat, R.laneX(d.rampLane), R.ELEV_H * .5, -R.RAMP_L * .5, rAng);
  them_('cau-mat', () => tamKinh(FLOOR_W + .3, R.DECK_L, 20, 14), bridgeMat, 0, R.ELEV_H, -(R.RAMP_L + R.DECK_L * .5));
  them_('cau-xuong', () => tamKinh(FLOOR_W + .3, dLen, 8, 4), bridgeMat, 0, R.ELEV_H * .5, -(R.RAMP_L + R.DECK_L + R.DROP_L * .5), -Math.atan2(R.ELEV_H, R.DROP_L));
  world.add(grp); return grp;
}
function syncDecks(gg, dist) {
  lanCan.xoa();
  for (const d of (gg.decks || [])) {
    if (d.s0 > dist + 100 || d.sDropEnd < dist - 20) continue;
    let grp = deckProps.get(d);
    if (!grp) {
      grp = buildDeck(d);
      const q = R.pathPos(gg, d.s0, 0);
      grp.position.set(q.x, 0, q.z); grp.rotation.y = -q.h;
      deckProps.set(d, grp);
    }
    for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) { const s = d.s0 + R.RAMP_L + 3.6 + i * 6.05; if (s < dist - 12 || s > dist + 74) continue; const q = R.pathPos(gg, s, sx * (FLOOR_W / 2 + .3), _w); _bq.setFromAxisAngle(AY, -q.h + (sx < 0 ? Math.PI : 0)); _bm.compose(_bp.set(q.x, R.ELEV_H + .12, q.z), _bq, _bs.set(1, 1, 1)); lanCan.dat(_bm); }
  }
  lanCan.xong();
  for (const [d, grp] of deckProps) if (d.s0 > dist + 100 || d.sDropEnd < dist - 20 || !(gg.decks || []).includes(d)) { bo(grp); deckProps.delete(d); }
}
const catDuong = new THREE.MeshBasicMaterial({toneMapped: false, color: 0xd4d4d4});
/* đường cát nướng sáng bằng Blender (models/road.glb + img/road_bake.webp): 8 đoạn lát nối đuôi, trôi về phía cá; ẩn sàn vẽ tạm khi nạp xong, lỗi thì giữ sàn tạm */
new GLTFLoader().load('models/road.glb', gl => {
  /* Chất lượng đồ họa: 'hd' = ảnh đường 2048×1536 + lớp hạt mịn + lọc dị hướng 8; 'sd' = ảnh 1024×768 như cũ (máy yếu). Tự chọn theo máy, tự hạ khi tụt khung, chỉnh tay trong Cài đặt. */
  const loadRoad = (u, an) => { const t = new THREE.TextureLoader().load(u); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; };
  const tex = loadRoad(gfx === 'hd' ? 'img/road_bake.webp' : 'img/road_bake_sd.webp', gfx === 'hd' ? 8 : 4);
  const detTex = new THREE.TextureLoader().load('img/road_detail.webp'); detTex.wrapS = detTex.wrapT = THREE.RepeatWrapping; detTex.flipY = false; detTex.anisotropy = 4;
  const nrmTex = new THREE.TextureLoader().load('img/road_normal.webp'); nrmTex.wrapS = nrmTex.wrapT = THREE.RepeatWrapping; nrmTex.flipY = false; nrmTex.anisotropy = 4;
  const detU = {value: gfx === 'hd' ? .24 : 0}, nrmU = {value: gfx === 'hd' ? .85 : 0};
  const gMat = catDuong; gMat.map = tex; gMat.needsUpdate = true;
  them(gMat, 'cat-min', sh => {                      // lớp hạt cát lặp lại nhân lên ảnh nướng: thêm chi tiết mịn mà không tốn thêm tam giác
    sh.uniforms.dMap = {value: detTex}; sh.uniforms.uDet = detU; sh.uniforms.nMap = {value: nrmTex}; sh.uniforms.uNrm = nrmU;
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform sampler2D dMap, nMap; uniform float uDet, uNrm;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n  if (uDet > .001) diffuseColor.rgb *= 1.0 + (texture2D(dMap, vMapUv * vec2(16., 12.)).r - .5) * uDet * 2.0;\n  if (uNrm > .001) { vec3 nn = normalize(texture2D(nMap, vMapUv * vec2(16., 12.)).xyz * 2.0 - 1.0); vec3 Ld = normalize(vec3(-.5, .45, .74)); diffuseColor.rgb *= 1.0 + (dot(nn, Ld) / Ld.z - 1.0) * uNrm; }');
  }); nuoc(gMat, {cau: 1.05, vien: 0});
  roadGfx = {mat: gMat, detU, an: t => { tex.anisotropy = t === 'hd' ? 8 : 4; }, swap: t => { const nt = loadRoad(t === 'hd' ? 'img/road_bake.webp' : 'img/road_bake_sd.webp', t === 'hd' ? 8 : 4); gMat.map.dispose(); gMat.map = nt; gMat.needsUpdate = true; detU.value = t === 'hd' ? .24 : 0; nrmU.value = t === 'hd' ? .85 : 0; }};
  let ground = null, peb = null; gl.scene.traverse(o => { if (o.isMesh) { if (o.name.startsWith('road_ground')) ground = o; else if (o.name.startsWith('road_pebbles')) peb = o; } });
  if (!ground) return;
  /* 8 đoạn lát đường vẽ bằng InstancedMesh: mặt đường, sỏi, dải lụa, 2 kiểu dải trang trí = 5 lệnh vẽ (trước là 32) */
  /* Góc cua: đoạn trước và đoạn sau góc được nối dài thêm một đoạn lát rồi cắt theo đường chéo của góc, nên hai mặt đường khớp nhau thay vì chồng lên nhau. aClip = (nx, nz, c): bỏ điểm có nx·x + nz·z + c > 0 */
  const catGoc = m => them(m, 'goc', sh => {
    sh.vertexShader = 'attribute vec3 aClip; varying float vClip;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { vec4 pc = instanceMatrix * vec4(transformed, 1.0); vClip = dot(aClip, vec3(pc.xz, 1.0)); }');
    sh.fragmentShader = 'varying float vClip;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (vClip > 0.0) discard;'); });
  const mkCat = (geo, mat) => { const gm = geo.clone(), a = new THREE.InstancedBufferAttribute(new Float32Array(ROAD_MAX * 3), 3); a.setUsage(THREE.DynamicDrawUsage); gm.setAttribute('aClip', a); return mk(gm, catGoc(mat), ROAD_MAX); };
  const mk = (geo, mat, n) => { const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(im); return im; };
  roadInst = {ground: mkCat(ground.geometry, gMat), peb: peb ? mkCat(peb.geometry, nuoc(new THREE.MeshLambertMaterial({vertexColors: true}), {cau: .9, vien: .2})) : null, rib: mkCat(ribbonGeo, ribbonMat)};
  for (let i = 0; i < ROAD_N; i++) roadTiles.push({userData: {i}});
  floor.visible = false;
}, undefined, e => console.warn('Không nạp được đường nướng sáng, dùng sàn tạm', e));


/* ---------- khúc cua: vách đá san hô chắn trước mặt, dòng nước sáng uốn theo hướng rẽ ---------- */
const dongTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#0000'); g.addColorStop(.12, '#fff2'); g.addColorStop(.5, '#fff0'); g.addColorStop(.88, '#fff2'); g.addColorStop(1, '#0000');
  x.fillStyle = '#000'; x.fillRect(0, 0, 256, 128); x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.lineCap = x.lineJoin = 'round';
  for (const o of [0, 128]) for (const [w, a] of [[26, .16], [13, .4], [5, 1]]) { x.strokeStyle = 'rgba(255,255,255,' + a + ')'; x.lineWidth = w; x.beginPath(); x.moveTo(o + 38, 26); x.quadraticCurveTo(o + 66, 46, o + 84, 64); x.quadraticCurveTo(o + 66, 82, o + 38, 102); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
})();
const dongMat = them(new THREE.MeshBasicMaterial({map: dongTex, color: 0xffe08a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false}), 'dong', sh => { sh.uniforms.uNT = N.uNT; sh.fragmentShader = 'uniform float uNT;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vec2(vMapUv.x - uNT * 1.1, vMapUv.y)); diffuseColor.rgb *= smoothstep(0., 2.6, vMapUv.x) * smoothstep(7.2, 5.6, vMapUv.x);'); });
/* dải nước: chạy thẳng 11 m tới góc, uốn cung bán kính 4 rồi chạy tiếp 11 m; một dải trên sàn, hai dải lơ lửng dựng đứng */
function hinhDong(d) {
  const P = [], V = [], I = [], n = 40, r = 4, L1 = 11, Lc = r * Math.PI / 2, T = L1 * 2 + Lc;
  for (const [w, y, dung, lech] of [[2.5, .11, 0, 0], [.55, 1.9, 1, -1.2]]) { const b = P.length / 3; for (let i = 0; i <= n; i++) {
    const s = i / n * T; let x, z, h; if (s < L1) { x = 0; z = L1 + r - s; h = 0; } else if (s < L1 + Lc) { h = (s - L1) / r; x = r - r * Math.cos(h); z = r - r * Math.sin(h); } else { h = Math.PI / 2; x = r + s - L1 - Lc; z = 0; }
    const nx = Math.cos(h), nz = Math.sin(h), yy = y + (dung ? Math.sin(s * .5 + y * 3) * .22 : 0); for (const k of [-1, 1]) { const o = lech + (dung ? 0 : k * w / 2); P.push(d * (x + nx * o), yy + (dung ? k * w / 2 : 0), z + nz * o); V.push(s / 3.8, k > 0 ? 1 : 0); }
    if (i < n) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setIndex(I); return g;
}
const vach = new Dan(world, 'vach', VL.vat, 6), tProps = new Map();
function turnProps(gg, dist, tt) {
  vach.xoa();
  const ro0 = .8 + Math.sin(tt * 7) * .2;
  for (let idx = 0; idx < gg.turns.length; idx++) {
    const t = gg.turns[idx], gan = Math.abs(t.s - dist) < 84; let pr = tProps.get(idx);
    if (!gan) { if (pr) { bo(pr.g); tProps.delete(idx); } continue; }
    const q = R.pathPos(gg, t.s - 1e-4, 0, _w);                                // hướng TRƯỚC góc cua
    if (!pr) {
      const gr = new THREE.Group(); gr.position.set(q.x, 0, q.z); gr.rotation.y = -q.h; const ds = (t.fork ? [-1, 1] : [t.dir]).map(d => { const o = new THREE.Mesh(geoC('dong' + d, () => hinhDong(d)), matRieng(dongMat)); o.renderOrder = 5; o.userData.d = d; if (t.fork) o.material.color.set(d < 0 ? 0xd08aff : 0x6ff4ff); gr.add(o); return o; });
      world.add(gr); pr = {g: gr, ds}; tProps.set(idx, pr);
    }
    const xa = FLOOR_W / 2 + 1.5; _bq.setFromAxisAngle(AY, -q.h); _bm.compose(_bp.set(q.x + Math.sin(q.h) * xa, 0, q.z - Math.cos(q.h) * xa), _bq, _bs.set(1, 1, 1)); vach.dat(_bm);
    const ro = Math.max(0, Math.min(1, (70 - (t.s - dist)) / 26)), nhap = ro0; for (const o of pr.ds) o.material.opacity = t.done ? (t.fork && t.dir !== o.userData.d ? 0 : Math.max(0, .35 - (dist - t.s) * .05)) : ro * nhap * (t.fork ? .5 : .62);
  }
  vach.xong();
}

/* mẫu của những thứ chỉ hiện giữa chừng (cầu, dòng nước ở góc): cho máy vẽ dịch sẵn trước khi bơi, và giữ sống để không phải dịch lại */
function mauDuong() {
  const g = buildDeck({s0: 0, rampLane: 0}); for (const d of [-1, 1]) g.add(new THREE.Mesh(geoC('dong' + d, () => hinhDong(d)), dongMat)); return g;
}
export { mauDuong, GFX_POS, applyGfx, GFX_NAME, tProps, deckProps, ROAD_L, roadInst, ROAD_MAX, ROAD_N, roadTiles, syncDecks, boStep, ribbonMat, catDuong, turnProps, gfx };
