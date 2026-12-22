/* LUMA SWIM — cá của người chơi: ảnh, thân 3D, vệt bơi, bọt đuôi, khiên. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/addons/loaders/GLTFLoader.js';
import { S, R, save, $, calm, lsJ } from 'swim/chung';
import { dotTex, scene, mesh, M, bo, bubbleTex, renderer } from 'swim/canh';
import { pearlCoreMat, MV, part, views, shadowTex } from 'swim/vat';

/* ---------- trang trí đã mua: vệt nước sau cá, khung số mét, màu ngọc trai ---------- */
const TRAIL_N = 48, trPos = new Float32Array(TRAIL_N * 3), trCol = new Float32Array(TRAIL_N * 3), trLife = new Float32Array(TRAIL_N);
const trGeo = new THREE.BufferGeometry();
trGeo.setAttribute('position', new THREE.BufferAttribute(trPos, 3)); trGeo.setAttribute('color', new THREE.BufferAttribute(trCol, 3));
const trail = new THREE.Points(trGeo, new THREE.PointsMaterial({size: .17, map: dotTex, vertexColors: true, transparent: true, opacity: .95, depthWrite: false}));
trail.frustumCulled = false; trail.visible = false; scene.add(trail);
let trailId = 'trail:none', trI = 0, trAcc = 0;
const tmpC = new THREE.Color();
function applyCosmetics() {
  trailId = R.equipped(save, 'trail').id;
  const fr = R.equipped(save, 'frame').id.split(':')[1], m = $('meters').parentNode;
  m.className = 'rnMeters' + (fr === 'none' ? '' : ' fr-' + fr);
  const pe = R.equipped(save, 'pearl');
  { const none = pe.id === 'pearl:none'; pearlCoreMat.color.set(none ? '#ffffff' : pe.color).lerp(new THREE.Color('#ffffff'), none ? 0 : .22); }
  if (typeof MV !== 'undefined' && MV.pearl) { const none = pe.id === 'pearl:none'; MV.pearl.color.set(none ? '#ffffff' : pe.color); MV.pearl.emissive.set(none ? 0xaedcff : pe.color); MV.pearl.emissiveIntensity = none ? .7 : .45; }
}
function trailStep(dt, x, y, speed, tt) {
  trail.visible = trailId !== 'trail:none' && !calm() && S.mode === 'play';
  if (!trail.visible) return;
  trAcc += dt;
  while (trAcc > .025) {
    trAcc -= .025; const i = trI++ % TRAIL_N;
    trPos[i * 3] = x + (Math.random() - .5) * .3; trPos[i * 3 + 1] = y + .1 + Math.random() * .3; trPos[i * 3 + 2] = 1.3; trLife[i] = 1;
    if (trailId === 'trail:rainbow') tmpC.setHSL((tt * .6 + i * .07) % 1, .9, .62); else tmpC.set(R.itemById(trailId).color);
    trCol[i * 3] = tmpC.r; trCol[i * 3 + 1] = tmpC.g; trCol[i * 3 + 2] = tmpC.b;
  }
  for (let i = 0; i < TRAIL_N; i++) { if (trLife[i] > 0) { trLife[i] -= dt * 1.4; trPos[i * 3 + 2] += speed * dt; trPos[i * 3 + 1] += dt * .4; } else trPos[i * 3 + 1] = -99; }
  trGeo.attributes.position.needsUpdate = true; trGeo.attributes.color.needsUpdate = true;
}


// cá của người chơi (mặt quay về phía -z)
const fish = new THREE.Group(); let tail = new THREE.Group();
{
  const body = mesh(new THREE.SphereGeometry(.5, 14, 10), M(0xff8a3d, {roughness: .5, emissive: 0x4a1a00}));
  body.scale.set(.62, .75, 1.35); fish.add(body);
  { const fin = mesh(new THREE.ConeGeometry(.3, .6, 4).rotateX(Math.PI), M(0xffd23a), 0, .62, .1); fin.scale.x = .3; fish.add(fin); }
  for (const sx of [-1, 1]) { fish.add(mesh(new THREE.SphereGeometry(.09, 8, 6), M(0xffffff), sx * .24, .15, -.5)); fish.add(mesh(new THREE.SphereGeometry(.05, 8, 6), M(0x111111), sx * .29, .15, -.55)); }
  tail.position.set(0, 0, .6);
  { const t = mesh(new THREE.ConeGeometry(.45, .8, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4).translate(0, 0, .35), M(0xffb347)); t.scale.x = .4; tail.add(t); }
  fish.add(tail);
}
fish.scale.setScalar(.85);
scene.add(fish);

const shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14), new THREE.MeshStandardMaterial({color: 0x9fe8ff, emissive: 0x2a8cb8, emissiveIntensity: .7, transparent: true, opacity: .3, roughness: .1, depthWrite: false})); shieldMesh.visible = false; shieldMesh.position.y = .75; fish.add(shieldMesh);
function applyModels() {

  fish.clear(); fish.add(part('fish_body', MV.body)); tail = part('fish_tail', MV.body); fish.add(tail); fish.scale.setScalar(1.3);
  for (const v of views.values()) bo(v); views.clear();      // dựng lại chướng ngại bằng mô hình mới
}
new GLTFLoader().load('models/swim.glb', gl => {
  S.tpl = {}; gl.scene.traverse(o => { if (o.isMesh) { S.tpl[o.name.replace(/\.?0\d\d$/, '')] = o; o.position.set(o.name.startsWith('fish_tail') ? o.position.x : 0, o.name.startsWith('fish_tail') ? o.position.y : 0, o.name.startsWith('fish_tail') ? o.position.z : 0); } });
  applyModels();
}, undefined, e => console.warn('Không nạp được mô hình, dùng hình khối tạm', e));


/* ---------- cá của người chơi: dùng đúng ảnh con cá đang nuôi ở Hồ Cá (kèm màu biến dị); chưa chọn cá thì dùng mô hình mặc định ---------- */
const fishSpr = new THREE.Group(); scene.add(fishSpr);
// vòng bảo vệ trong suốt khi bất tử sau va chạm (thay kiểu nháy tắt/bật gắt)
const invulAura = new THREE.Mesh(
  new THREE.SphereGeometry(.96, 18, 14),
  new THREE.MeshBasicMaterial({color: 0x7ef6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false})
);
invulAura.scale.set(.85, .85, 1.25); fishSpr.add(invulAura);
S.hitAnim = 0, S.hitSlow = 0;
let sprMesh = null, sprKey = '', sprFlip = 1, sprDir = 1;

const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false})); blob.position.y = .05; scene.add(blob);
const sprTint = {silver: 0xe6eeff, crystal: 0xb8f2ff};
/* Cá 3D dựng NGAY LÚC CHẠY bằng hình học tròn kín (watertight loft) + vây/đuôi liền mạch,
   chỉ lấy màu & hoa văn từ chính ảnh cá đang nuôi. Mũi ở -z, đuôi ở +z, vẫy hai bên bằng shader thống nhất. */
let m3d = null, sprFail = false;   // sprFail: ảnh cá không tải được → mới hiện hình khối tạm
const fishU = {uT: {value: 0}, uAmp: {value: .24}, uSpd: {value: 8}};
function applySwimShader(mat) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, fishU);
    sh.vertexShader = 'uniform float uT,uAmp,uSpd;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float w = smoothstep(-0.45, 1.15, position.z);
      float sway = sin(uT * uSpd - position.z * 3.4) * uAmp * (0.10 + 0.90 * w * w);
      transformed.x += sway;
      transformed.y += sin(uT * uSpd * 0.5 + position.z * 2.0) * 0.015 * w;`);
  };
  return mat;
}
function makeFish3D(tex, tint) {
  const img = tex.image, W = 128, H = Math.max(8, Math.round(W * img.height / img.width));
  const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
  const cx = cv2.getContext('2d', {willReadFrequently: true}); cx.drawImage(img, 0, 0, W, H);
  const px = cx.getImageData(0, 0, W, H).data;
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (px[(y * W + x) * 4 + 3] / 255 > .35) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  if (x1 <= x0 || y1 <= y0) { x0 = 0; x1 = W - 1; y0 = 0; y1 = H - 1; }
  const colTop = new Int16Array(W), colBot = new Int16Array(W);
  for (let x = 0; x < W; x++) {
    let top = -1, bot = -1;
    for (let y = 0; y < H; y++) {
      if (px[(y * W + x) * 4 + 3] / 255 > .35) { if (top < 0) top = y; bot = y; }
    }
    colTop[x] = top; colBot[x] = bot;
  }
  // nội suy cột trống để không bao giờ bị hổng UV
  for (let x = x0; x <= x1; x++) if (colTop[x] < 0) {
    let lx = x - 1, rx = x + 1;
    while (lx >= x0 && colTop[lx] < 0) lx--;
    while (rx <= x1 && colTop[rx] < 0) rx++;
    const ref = lx >= x0 ? lx : (rx <= x1 ? rx : -1);
    colTop[x] = ref >= 0 ? colTop[ref] : y0;
    colBot[x] = ref >= 0 ? colBot[ref] : y1;
  }
  // màu nhấn cho đuôi và vây: trung bình có trọng số ưu tiên pixel bão hòa trên vùng đục của ảnh cá, chuyển sRGB -> linear
  let sr = 0, sg = 0, sb = 0, sw = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const o = (y * W + x) * 4;
    if (px[o + 3] / 255 > .35) {
      const r = px[o], g = px[o + 1], b = px[o + 2];
      const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
      const w = .2 + (maxC - minC) / 255 * 3.0;
      sr += r * w; sg += g * w; sb += b * w; sw += w;
    }
  }
  const finCol = new THREE.Color(sw ? (sr / sw) / 255 : 1, sw ? (sg / sw) / 255 : .55, sw ? (sb / sw) / 255 : .18);
  finCol.convertSRGBToLinear();
  if (tint) finCol.multiply(new THREE.Color(tint));
  const finTip = finCol.clone().lerp(new THREE.Color(0xffffff), .30);

  const holder = new THREE.Group();
  const xBody0 = x0 + .28 * (x1 - x0);
  const zNose = -.78, zTail = .52, lenZ = zTail - zNose;
  const NZ = 28, NR = 24;
  const bP = [], bUV = [], bI = [];
  for (let iz = 0; iz <= NZ; iz++) {
    const s = iz / NZ;
    const z = zNose + s * lenZ;
    const rx = iz === 0 ? 0 : (.28 * Math.pow(Math.max(0, Math.sin(Math.pow(s, .72) * Math.PI)), .85) + .035 * s * s);
    const ry = iz === 0 ? 0 : (.38 * Math.pow(Math.max(0, Math.sin(Math.pow(s, .68) * Math.PI)), .78) + .065 * s * s);
    const yc = .03 * Math.sin(s * Math.PI);
    const pxf = Math.max(x0, Math.min(x1, Math.round(x1 - s * (x1 - xBody0))));
    const top = colTop[pxf], bot = colBot[pxf];
    const span = Math.max(2, bot - top);
    const pad = Math.max(1, span * .08);
    const yMin = top + pad, yMax = Math.max(yMin + 1, bot - pad);
    const u = (pxf + .5) / W;
    for (let ir = 0; ir <= NR; ir++) {
      const a = (ir / NR) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      bP.push(ca * rx, yc + sa * ry, z);
      const tV = (.5 - .5 * sa);   // sa=+1 (lưng) → yMin, sa=-1 (bụng) → yMax
      const py = yMin + tV * (yMax - yMin);
      bUV.push(u, 1 - py / H);
    }
  }
  const stride = NR + 1;
  for (let iz = 0; iz < NZ; iz++) for (let ir = 0; ir < NR; ir++) {
    const a = iz * stride + ir, b = a + 1, c = a + stride, d = c + 1;
    bI.push(a, b, c, b, d, c);
  }
  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(bP, 3));
  bodyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bUV, 2));
  bodyGeo.setIndex(bI);
  bodyGeo.computeVertexNormals();
  const bodyMat = applySwimShader(new THREE.MeshStandardMaterial({map: tex, color: tint || 0xffffff, roughness: .35, metalness: .08}));
  holder.add(new THREE.Mesh(bodyGeo, bodyMat));

  // mắt 3D hai bên đầu
  const eyeWGeo = new THREE.SphereGeometry(.065, 12, 10), eyePGeo = new THREE.SphereGeometry(.038, 10, 8);
  const eyeWMat = applySwimShader(new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .18, metalness: .05}));
  const eyePMat = applySwimShader(new THREE.MeshStandardMaterial({color: 0x0e1318, roughness: .12, metalness: .1}));
  for (const sx of [-1, 1]) {
    const ew = new THREE.Mesh(eyeWGeo, eyeWMat); ew.position.set(sx * .17, .09, -.46); holder.add(ew);
    const ep = new THREE.Mesh(eyePGeo, eyePMat); ep.position.set(sx * .215, .095, -.49); holder.add(ep);
  }

  // vật liệu chung cho vây/đuôi (có vertex color gradient từ màu thân/đuôi sang mép sáng + emissive nhẹ để không bị xám)
  const finMat = applySwimShader(new THREE.MeshStandardMaterial({vertexColors: true, emissive: finCol, emissiveIntensity: .45, roughness: .35, metalness: .05, transparent: true, opacity: .90, side: THREE.DoubleSide}));

  // đuôi quạt cong liền mạch (12×12 đoạn) cắm sâu vào cuống đuôi (z=0.46) để không có khe hở
  const TU = 12, TV = 12, tP = [], tC = [], tI = [], tmpCol = new THREE.Color();
  for (let iu = 0; iu <= TU; iu++) {
    const u = iu / TU;
    tmpCol.copy(finCol).lerp(finTip, Math.pow(u, .85));
    for (let iv = 0; iv <= TV; iv++) {
      const v = (iv / TV) * 2 - 1;
      const y = v * (.06 + .26 * Math.pow(u, .85));
      const z = .46 + u * (.56 - .14 * (1 - v * v) * u);
      const x = Math.sin(v * Math.PI) * .02 * u;
      tP.push(x, y, z);
      tC.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }
  const tStride = TV + 1;
  for (let iu = 0; iu < TU; iu++) for (let iv = 0; iv < TV; iv++) {
    const a = iu * tStride + iv, b = a + 1, c = a + tStride, d = c + 1;
    tI.push(a, c, b, b, c, d);
  }
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.Float32BufferAttribute(tP, 3));
  tailGeo.setAttribute('color', new THREE.Float32BufferAttribute(tC, 3));
  tailGeo.setIndex(tI);
  tailGeo.computeVertexNormals();
  holder.add(new THREE.Mesh(tailGeo, finMat));

  // vây lưng (8×4 đoạn) dọc theo lưng từ z=-0.18 đến z=+0.34
  const DU = 8, DV = 4, dP = [], dC = [], dI = [];
  for (let iu = 0; iu <= DU; iu++) {
    const u = iu / DU;
    const z = -.18 + u * .52;
    const sBody = Math.max(0, Math.min(1, (z - zNose) / lenZ));
    const yBase = .03 * Math.sin(sBody * Math.PI) + .38 * Math.pow(Math.max(0, Math.sin(Math.pow(sBody, .68) * Math.PI)), .78) * .88;
    const hFin = (.20 + .08 * u) * Math.sin(Math.pow(u, .75) * Math.PI) + .04 * (1 - u);
    for (let iv = 0; iv <= DV; iv++) {
      const v = iv / DV;
      const y = yBase + v * hFin;
      const zOff = v * (.06 + .10 * u);
      const x = Math.sin(u * Math.PI * 2) * .012 * v;
      dP.push(x, y, z + zOff);
      tmpCol.copy(finCol).lerp(finTip, v * .9);
      dC.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }
  const dStride = DV + 1;
  for (let iu = 0; iu < DU; iu++) for (let iv = 0; iv < DV; iv++) {
    const a = iu * dStride + iv, b = a + 1, c = a + dStride, d = c + 1;
    dI.push(a, c, b, b, c, d);
  }
  const dorsalGeo = new THREE.BufferGeometry();
  dorsalGeo.setAttribute('position', new THREE.Float32BufferAttribute(dP, 3));
  dorsalGeo.setAttribute('color', new THREE.Float32BufferAttribute(dC, 3));
  dorsalGeo.setIndex(dI);
  dorsalGeo.computeVertexNormals();
  holder.add(new THREE.Mesh(dorsalGeo, finMat));

  // hai vây ngực hai bên (lượn mềm về sau và hơi chúc xuống)
  for (const sx of [-1, 1]) {
    const PU = 5, PV = 4, pP = [], pC = [], pI = [];
    for (let iu = 0; iu <= PU; iu++) {
      const u = iu / PU;
      tmpCol.copy(finCol).lerp(finTip, u * .9);
      for (let iv = 0; iv <= PV; iv++) {
        const v = iv / PV;
        const spread = Math.sin(v * Math.PI);
        const x = sx * (.20 + u * .28 * (.55 + .45 * spread));
        const y = -.06 - u * .14 + (v - .5) * (.08 + .16 * u);
        const z = -.22 + u * .30 + (v - .5) * .06;
        pP.push(x, y, z);
        pC.push(tmpCol.r, tmpCol.g, tmpCol.b);
      }
    }
    const pStride = PV + 1;
    for (let iu = 0; iu < PU; iu++) for (let iv = 0; iv < PV; iv++) {
      const a = iu * pStride + iv, b = a + 1, c = a + pStride, d = c + 1;
      pI.push(a, c, b, b, c, d);
    }
    const pecGeo = new THREE.BufferGeometry();
    pecGeo.setAttribute('position', new THREE.Float32BufferAttribute(pP, 3));
    pecGeo.setAttribute('color', new THREE.Float32BufferAttribute(pC, 3));
    pecGeo.setIndex(pI);
    pecGeo.computeVertexNormals();
    holder.add(new THREE.Mesh(pecGeo, finMat));
  }

  holder.scale.setScalar(1.05);
  return holder;
}
function applySprite() {
  const id = pickId();
  const isDef = id === 'none';
  const vr = isDef ? 'normal' : (bestVar[id] || 'normal');
  const sheet = vr === 'silver' || vr === 'crystal' ? 'normal' : vr;
  const spriteId = isDef ? 'guppy' : id;
  const key = isDef ? 'default' : (id + '|' + vr);
  if (key === sprKey) { if (m3d) m3d.visible = true; return; }
  sprKey = key;
  new THREE.TextureLoader().load('../fish/sprites/' + spriteId + '-' + sheet + '.webp', tex => {
    if (sprKey !== key) return;
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    if (m3d) { fishSpr.remove(m3d); m3d.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
    m3d = makeFish3D(tex, isDef ? undefined : sprTint[vr]); fishSpr.add(m3d); sprFail = false;
  }, undefined, () => { if (sprKey === key) { sprFail = true; sprKey = ''; } });
}

/* bọt khí quanh cá: nhỏ, trong, viền sáng mảnh, chấm phản quang, nhiều kích cỡ, bay lên chậm và thưa */
const BUB_N = 40, fbPos = new Float32Array(BUB_N * 3), fbLife = new Float32Array(BUB_N), fbVel = new Float32Array(BUB_N * 3), fbSz = new Float32Array(BUB_N), fbAl = new Float32Array(BUB_N), fbPh = new Float32Array(BUB_N);
for (let i = 0; i < BUB_N; i++) fbPos[i * 3 + 1] = -99;
const fbGeo = new THREE.BufferGeometry();
fbGeo.setAttribute('position', new THREE.BufferAttribute(fbPos, 3));
fbGeo.setAttribute('aSize', new THREE.BufferAttribute(fbSz, 1));
fbGeo.setAttribute('aAlpha', new THREE.BufferAttribute(fbAl, 1));
const fbMat = new THREE.ShaderMaterial({
  uniforms: {uMap: {value: bubbleTex}, uPr: {value: renderer.getPixelRatio()}},
  vertexShader: `attribute float aSize, aAlpha; varying float vAlpha; uniform float uPr;
    void main() {
      vAlpha = aAlpha;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aSize * uPr * (360.0 / max(1.0, -mv.z));
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `uniform sampler2D uMap; varying float vAlpha;
    void main() {
      vec4 col = texture2D(uMap, gl_PointCoord);
      float a = col.a * vAlpha;
      if (a < 0.01) discard;
      gl_FragColor = vec4(col.rgb, a);
    }`,
  transparent: true, depthWrite: false, blending: THREE.NormalBlending
});
const fishBub = new THREE.Points(fbGeo, fbMat);
fishBub.frustumCulled = false; scene.add(fishBub);
let fbI = 0, fbAcc = 0, fbTime = 0;
function spawnBub(x, y, z, vy) {
  const i = fbI++ % BUB_N;
  fbPos[i * 3] = x + (Math.random() - .5) * .22;
  fbPos[i * 3 + 1] = y + (Math.random() - .5) * .08;
  fbPos[i * 3 + 2] = z + (Math.random() - .5) * .12;
  fbVel[i * 3] = (Math.random() - .5) * .2;
  fbVel[i * 3 + 1] = (vy != null ? Math.max(.55, vy * .75) : .65) + Math.random() * .4;
  fbVel[i * 3 + 2] = 0;
  fbSz[i] = .08 + Math.random() * .09;
  fbPh[i] = Math.random() * Math.PI * 2;
  fbLife[i] = 1;
  fbAl[i] = 0;
}
function bubbleStep(dt, x, y, speed, on) {
  fishBub.visible = !calm();
  if (!fishBub.visible) return;
  fbTime += dt;
  fbMat.uniforms.uPr.value = renderer.getPixelRatio();
  if (on) {
    fbAcc += dt;
    while (fbAcc > .13) {
      fbAcc -= .13;
      spawnBub(x, y + .08, -.78, .65);
      if (Math.random() < .35) spawnBub(x, y - .02, .88, .75);
    }
  }
  for (let i = 0; i < BUB_N; i++) {
    if (fbLife[i] > 0) {
      fbLife[i] -= dt * .62;
      fbPos[i * 3] += (fbVel[i * 3] + Math.sin(fbTime * 4.5 + fbPh[i]) * .18) * dt;
      fbPos[i * 3 + 1] += fbVel[i * 3 + 1] * dt;
      fbPos[i * 3 + 2] += speed * dt;
      const l = Math.max(0, fbLife[i]);
      const fadeIn = Math.min(1, (1 - l) * 6.5);
      fbAl[i] = Math.min(fadeIn, l * 1.15) * .85;
    } else {
      fbPos[i * 3 + 1] = -99;
      fbAl[i] = 0;
    }
  }
  fbGeo.attributes.position.needsUpdate = true;
  fbGeo.attributes.aSize.needsUpdate = true;
  fbGeo.attributes.aAlpha.needsUpdate = true;
}
/* chọn cá từ Hồ Cá (lpFishState): mỗi loài một kỹ năng nhỏ, màu thân theo loài */
const FISH_COL = {guppy: '#ff8a5b', goldfish: '#ff9f1c', neon: '#38bdf8', betta: '#a855f7', angel: '#e2e8f0', koi: '#ef4444', discus: '#14b8a6', arowana: '#f59e0b'};
const K_PICK = 'lpSwimFish';
const bestVar = {}, bestPower = {};   // loài → hệ số kỹ năng cao nhất trong số cá đang có (màu biến dị mạnh hơn)
const owned = () => { const st = lsJ('lpFishState'), set = new Set(); for (const k in bestPower) { delete bestPower[k]; delete bestVar[k]; } for (const f of (st && Array.isArray(st.fish) ? st.fish : [])) if (f && R.PERKS[f.speciesId]) { set.add(f.speciesId); const pw = R.VARIANT_POWER[f.variant] || 1; if (pw >= (bestPower[f.speciesId] || 1)) { bestPower[f.speciesId] = pw; bestVar[f.speciesId] = f.variant || 'normal'; } } return Object.keys(R.PERKS).filter(k => set.has(k)); };
const powerOf = id => (owned(), bestPower[id] || 1);
const pickId = () => { const p = lsJ(K_PICK); const o = owned(); return p && o.includes(p) ? p : o.includes('guppy') ? 'guppy' : 'none'; };   // mặc định = Cá Bảy Màu; đã nuôi thật thì có luôn kỹ năng
function paintFish() { applySprite(); if (typeof MV === 'undefined' || !MV.body) return; const id = pickId(); MV.body.color.set(FISH_COL[id] || '#ffffff').lerp(new THREE.Color('#ffffff'), id === 'none' ? 1 : .3); }

export { fish, spawnBub, owned, pickId, powerOf, bestVar, FISH_COL, K_PICK, paintFish, tail, sprFail, m3d, blob, invulAura, fishSpr, fishU, bubbleStep,
  tmpC, trailStep, shieldMesh, sprKey, applyCosmetics };
