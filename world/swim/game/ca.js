/* LUMA SWIM — cá của người chơi: ảnh, thân 3D, vệt bơi, bọt đuôi, khiên. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { S, R, save, $, calm, lsJ, lsSet } from 'swim/chung';
import { dotTex, scene, bubbleTex, renderer } from 'swim/canh';
import { pearlCoreMat, pearlPic, shadowTex } from 'swim/vat';
import { dungCa, napTruoc, LOAI } from 'swim/ca-loai';

/* ---------- trang trí đã mua: vệt nước sau cá, khung số mét, màu ngọc trai ---------- */
const TRAIL_N = 96, trPos = new Float32Array(TRAIL_N * 3), trCol = new Float32Array(TRAIL_N * 3), trLife = new Float32Array(TRAIL_N);
const trGeo = new THREE.BufferGeometry();
trGeo.setAttribute('position', new THREE.BufferAttribute(trPos, 3)); trGeo.setAttribute('color', new THREE.BufferAttribute(trCol, 3));
const trail = new THREE.Points(trGeo, new THREE.PointsMaterial({size: .17, map: dotTex, vertexColors: true, transparent: true, opacity: .95, depthWrite: false}));
trail.frustumCulled = false; trail.visible = false; scene.add(trail);
let trailId = 'trail:none', trI = 0, trAcc = 0, trSong = 0; const trVang = new THREE.Color(0xffd45a);
const tmpC = new THREE.Color();
function applyCosmetics() {
  trailId = R.equipped(save, 'trail').id;
  const fr = R.equipped(save, 'frame').id.split(':')[1], m = $('meters').parentNode;
  m.className = 'rnMeters' + (fr === 'none' ? '' : ' fr-' + fr);
  const pe = R.equipped(save, 'pearl');
  { const none = pe.id === 'pearl:none'; pearlCoreMat.color.set(none ? '#ffffff' : pe.color).lerp(new THREE.Color('#ffffff'), none ? 0 : .22); }
  $('stage').style.setProperty('--ngoc', 'url(' + pearlPic() + ')');   // bảng điểm, viên đang bay, bảng kết quả dùng cùng viên này
}
function trailStep(dt, x, y, speed, tt) {
  const da = S.g ? (S.g.luot > 0 ? 1.6 : S.g.da || 0) : 0, ten = trailId === 'trail:none' && da < .2;      // đà càng cao vệt càng dài; chưa mua vệt nào thì từ 20% đà mới hiện
  trail.visible = !calm() && S.mode === 'play' && (!ten || trSong > 0);
  if (!trail.visible) return;
  trAcc += ten ? 0 : dt; trSong = ten ? trSong - dt : 1.6; const tat = 1.7 / (1 + da * 1.1);
  while (trAcc > .02) {
    trAcc -= .02; const i = trI++ % TRAIL_N;
    trPos[i * 3] = x + (Math.random() - .5) * .3; trPos[i * 3 + 1] = y + .1 + Math.random() * .3; trPos[i * 3 + 2] = 1.3; trLife[i] = 1;
    if (trailId === 'trail:rainbow') tmpC.setHSL((tt * .6 + i * .07) % 1, .9, .62); else tmpC.set(R.itemById(trailId).color); if (S.g && S.g.luot > 0) tmpC.lerp(trVang, .75);
    trCol[i * 3] = tmpC.r; trCol[i * 3 + 1] = tmpC.g; trCol[i * 3 + 2] = tmpC.b;
  }
  for (let i = 0; i < TRAIL_N; i++) { if (trLife[i] > 0) { trLife[i] -= dt * tat; trPos[i * 3 + 2] += speed * dt; trPos[i * 3 + 1] += dt * .4; } else trPos[i * 3 + 1] = -99; }
  trGeo.attributes.position.needsUpdate = true; trGeo.attributes.color.needsUpdate = true;
}


// cá của người chơi: fish giữ vị trí, fishSpr là hình (thân dựng ở ca-loai.js), khiên và vòng bất tử đi theo hình
const fish = new THREE.Group(); scene.add(fish);
const fishSpr = new THREE.Group(); scene.add(fishSpr);
/* bong bóng chỉ sáng ở viền, giữa trong suốt: khiên và lúc bất tử sau va */
const bongMat = (mau, k) => new THREE.ShaderMaterial({uniforms: {uM: {value: new THREE.Color(mau)}, uK: {value: k}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 vN, vV; void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mvPosition.xyz; gl_Position = projectionMatrix * mvPosition; }',
  fragmentShader: 'uniform vec3 uM; uniform float uK; varying vec3 vN, vV; void main() { vec3 n = normalize(vN), v = normalize(vV); float f = pow(1. - max(0., dot(n, v)), 2.6), s = pow(max(0., dot(n, normalize(vec3(-.35, .7, .55)))), 40.); gl_FragColor = vec4(uM * (f * 1.1 + .05) + s * .9, uK * min(1., f * 1.2 + s + .06)); }'});
const shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(.86, 28, 20), bongMat(0x8fe9ff, 1)); shieldMesh.visible = false; shieldMesh.position.z = .1; fishSpr.add(shieldMesh);
const invulAura = new THREE.Mesh(new THREE.SphereGeometry(.96, 24, 16), bongMat(0xffe9a8, 0)); invulAura.scale.set(.85, .85, 1.25); fishSpr.add(invulAura);
S.hitAnim = 0, S.hitSlow = 0;
let sprKey = '', m3d = null;

const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false})); blob.position.y = .05; scene.add(blob);
/* đổi cá: dựng lại thân theo loài và biến dị con đang nuôi */
function applySprite() {
  const id = pickId(), vr = id === 'none' ? 'normal' : (bestVar[id] || 'normal'), key = id + '|' + vr;
  if (key === sprKey) return; sprKey = key;
  if (m3d) { fishSpr.remove(m3d); m3d.userData.bo(); }
  m3d = dungCa(id, vr, renderer); fishSpr.add(m3d);
  setTimeout(() => napTruoc(owned().map(l => [l, bestVar[l] || 'normal'])), 2500);      // cá khác đang nuôi: tải ngầm để vuốt đổi là có ngay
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
    const n = Math.max(.045, .16 - speed * .0045);      // bơi càng nhanh bọt càng dày
    while (fbAcc > n) {
      fbAcc -= n;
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
/* chọn cá từ Bể Cảnh ở Reef (fish/core/canh.js, kyNang): mỗi loài một kỹ năng nhỏ, màu thân theo loài */
const FISH_COL = {guppy: '#ff8a5b', goldfish: '#ff9f1c', neon: '#38bdf8', betta: '#a855f7', angel: '#e2e8f0', koi: '#ef4444', discus: '#14b8a6', arowana: '#f59e0b'};
const K_PICK = 'lpSwimFish';
const bestVar = {}, bestPower = {};   // loài → hệ số kỹ năng cao nhất trong số cá đang có (màu biến dị mạnh hơn)
const chiTrai = {}; let conChuyen = 0;      // loài chỉ có ở Trại Cá (kỹ năng tạm trong 14 ngày chuyển tiếp) và số ngày còn lại
/* đang bơi thì giữ nguyên danh sách lúc vào: cá hết đời giữa ván vẫn trọn ván */
const owned = () => {
  if (S.g && (S.mode === 'play' || S.mode === 'paused')) return Object.keys(R.PERKS).filter(k => bestPower[k]);
  const k = CANH_CORE.kyNang({doc: lsJ, ghi: (a, b) => { if (!window.LumaXem) lsSet(a, b); }}, Date.now()); conChuyen = k.con;
  for (const o of [bestPower, bestVar, chiTrai]) for (const i in o) delete o[i];
  for (const id in k.ca) if (R.PERKS[id]) { const c = k.ca[id]; bestPower[id] = R.VARIANT_POWER[c.v] || 1; bestVar[id] = c.v; if (c.trai) chiTrai[id] = 1; }
  return Object.keys(R.PERKS).filter(i => bestPower[i]);
};
/* lời nhắc trong lúc chuyển tiếp: con đang chọn mới chỉ ở Trại Cá */
const nhacChuyen = id => (owned(), chiTrai[id] ? conChuyen : 0);
const powerOf = id => (owned(), bestPower[id] || 1);
const pickId = () => { const p = lsJ(K_PICK); const o = owned(); return o.includes(p) ? p : o.includes('guppy') ? 'guppy' : p === 'none' ? 'none' : o[0] || 'none'; };   // chưa chọn, hoặc con đã chọn không còn: lấy cá đang có trong bể; 'none' là tự chọn Cá Bảy Màu không kỹ năng
function paintFish() { applySprite(); }

export { nhacChuyen, dungCa, LOAI, fish, spawnBub, owned, pickId, powerOf, bestVar, FISH_COL, K_PICK, paintFish, m3d, blob, invulAura, fishSpr, bubbleStep,
  tmpC, trailStep, shieldMesh, sprKey, applyCosmetics };
