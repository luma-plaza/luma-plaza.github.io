/* SẢNH 3D — phòng "khách sạn đêm" (Đợt 3 của docs/KE-HOACH-AAA.md): sàn đá đen soi bóng, bàn bài, ánh sáng, vật liệu, phần chuyển động.
 * Đồ vật từng khu nằm ở do-vat.js. Vỏ phòng (tường, cửa sổ, phào) vẫn là khối nướng sáng room.glb. Xem lại phòng cũ: ?phong=cu.
 * Không dùng bóng đổ thời gian thực: bóng vẽ sẵn vào ảnh. Lượt vẽ gương cho sàn tự tắt khi máy yếu. */
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/addons/utils/BufferGeometryUtils.js';
import { TAU, rng, anhVe, quang, tien, vong, taoKho, DUNG, DONG, cay, doi, vangCo, VANG, sanHo, daNgam } from './do-vat.js?v=10';
export { MAU } from './be-canh.js?v=3';
import { DANG, TRONG, dungVo, dungNuoc, dungDan } from './be-canh.js?v=3';

const GHE = [32, 148, 180, 212, 328].map(d => d * Math.PI / 180);   // chừa hai bên (sát hộp quà, bảng điểm danh) và chính diện (đỡ che bàn)
const R_GHE = 2.12;
const CAY = [[-3.2, 4.6], [3.3, .4], [-3.2, -3.4], [3.3, -3.4], [-3.3, -8.3], [3.3, -8.3]];

/* phòng giả để kim loại, da, gỗ có thứ mà phản chiếu. Tính tại chỗ mất ~0,8 giây lúc mở lạnh nên đã tính sẵn ra room/env.webp;
   đổi hàm này thì chạy lại: node tools/xem-sanh.js . nuong */
function moiTruong(renderer) {
  const s = new THREE.Scene(), o = [];
  const hop = (w, h, d, x, y, z, c, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(x, y, z); s.add(m); o.push(m); };
  hop(16, 10, 16, 0, 4, 0, 0x1a1020);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; hop(.5, .5, .5, Math.cos(a) * 2, 6, Math.sin(a) * 2, 0xffc878, 26); }
  for (const x of [-7, 7]) for (const z of [-4, 0, 4]) hop(.2, 2.6, .7, x, 4, z, 0xffb060, 7);
  hop(6, 1.4, .2, 0, 6.5, 7.5, 0xffe2b0, 5); hop(10, 3.4, .2, 0, 6.6, -7.4, 0xffd9a0, 2.6); hop(5, 2, .2, 0, 2.6, -7.5, 0x3a62c8, 1.6); hop(9, .1, 4.4, 0, -.9, 2.4, 0xffc98c, 1.15);   // mảng sáng cao phía sau (mặt ngửa soi vào) và nền ấm phía trước (mặt đứng soi vào)
  const g = new THREE.PMREMGenerator(renderer), rt = g.fromScene(s, .03, .1, 100, {size: 128}); g.dispose(); o.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); return rt;
}
const MU = 2.6, DINH = 32;                                          // nén độ sáng 0..32 vào 8 bit
export function xuatMoiTruong(renderer) {
  const rt = moiTruong(renderer), w = rt.width, h = rt.height, a = new Uint16Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, a);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h);
  for (let i = 0; i < a.length; i++) d.data[i] = i % 4 === 3 ? 255 : Math.round(255 * Math.pow(Math.min(1, Math.max(0, THREE.DataUtils.fromHalfFloat(a[i])) / DINH), 1 / MU)); x.putImageData(d, 0, 0); return c.toDataURL('image/png');
}
async function napMoiTruong(renderer) {
  try {
    const im = new Image(); im.src = new URL('./room/env.webp?v=1', import.meta.url).href; await im.decode();
    const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0);
    const p = x.getImageData(0, 0, w, h).data, bang = new Uint16Array(256), a = new Uint16Array(p.length); for (let i = 0; i < 256; i++) bang[i] = THREE.DataUtils.toHalfFloat(Math.pow(i / 255, MU) * DINH);
    for (let i = 0; i < p.length; i++) a[i] = i % 4 === 3 ? 15360 : bang[p[i]];
    const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.HalfFloatType, THREE.CubeUVReflectionMapping); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  } catch (e) { console.warn('Không nạp được env.webp, tính tại chỗ', e); return moiTruong(renderer).texture; }
}

// đang có lớp phủ chuyển cảnh thì dựng liền một mạch: lớp phủ chạy ở bộ ghép hình nên không khựng, nhường nhịp chỉ làm giữ màn lâu thêm
const nghi = () => window.LumaScene && LumaScene.covering ? null : nhuong();
const nhuong = window.scheduler && scheduler.yield ? () => scheduler.yield() : () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
/* Dựng theo từng nhịp ngắn (nghi) để màn tải và màn chuyển cảnh không đứng hình; chỉ thay phòng cũ khi đã dựng xong. */
export async function dungPhong({renderer, scene, camera, STATIONS, room, stationObjs, giuLai, dong, motes, RW, Z_BACK, Z_FRONT, be, beCa}) {
  let moc0 = performance.now(); const moc = [], nhip = async ten => { moc.push(ten + ' ' + Math.round(performance.now() - moc0)); await nghi(); moc0 = performance.now(); };
  const env = await napMoiTruong(renderer), P = STATIONS.find(s => s.id === 'poker'), D = Z_FRONT - Z_BACK, rd = rng(77);
  const nhom = new THREE.Group(); nhom.position.set(P.x, 0, P.z); scene.add(nhom);
  const them = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.userData.dyn = true; nhom.add(m); return m; };
  const VL = (c, o) => new THREE.MeshStandardMaterial(Object.assign({color: c, envMap: env}, o));
  const uHL = {value: new Float32Array(STATIONS.length + 1)}, uT = {value: 0};
  const choSang = m => { m.onBeforeCompile = sh => { sh.uniforms.uHL = uHL; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; uniform float uHL[' + (STATIONS.length + 1) + ']; varying float vHL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHL = uHL[int(aK + .5)];');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHL;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += (vec3(.05,.032,.012) + diffuseColor.rgb * .7) * vHL;'); }; return m; };   // khu đang chạm sáng lên
  const kho = taoKho(), so = id => STATIONS.findIndex(s => s.id === id), viTri = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);

  await nhip('moi truong');
  /* ---- 1. bỏ sàn, thảm cũ khỏi khối vỏ phòng; cả phòng hạ về ánh đêm ---- */
  room.traverse(o => {
    if (!o.isMesh) return;
    if (/^shell/.test(o.name)) {
      const g = o.geometry, p = g.attributes.position, ix = g.index, giu = [], v = new THREE.Vector3(); o.updateWorldMatrix(true, false);
      const loai = new Uint8Array(p.count);                    // 1 = sàn/thảm · 2.. = chậu cây, bình, đèn chùm cũ (dựng lại ở do-vat.js)
      const bo = CAY.map(c => [c[0], c[1], .62, 0, 2.1]).concat([[-2.3, -8, .42, 0, 1.75], [2.3, -8, .42, 0, 1.75], [P.x, P.z, 1.05, 3.5, 4.8]]);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.y <= .13) loai[i] = 1; bo.forEach((b, k) => { if (Math.abs(v.x) < 3.78 && v.y >= b[3] && v.y <= b[4] && Math.hypot(v.x - b[0], v.z - b[1]) < b[2]) loai[i] = 2 + k; }); }
      const n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) { const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2; if (!(loai[a] && loai[b] && loai[c])) giu.push(a, b, c); }
      g.setIndex(giu);
    }
    o.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, .82); diffuseColor.rgb = c * mix(vec3(.30,.27,.36), vec3(.86,.76,.66), smoothstep(.04, .75, l)); }`); };
    o.material.needsUpdate = true;
  });

  await nhip('loc vo');
  /* ---- 2. sàn đá đen vân vàng, soi bóng mờ ---- */
  const da = anhVe(1024, 1024, (x, W) => {
    const o = W / 2;
    for (let i = 0; i < 4; i++) {
      const ox = (i % 2) * o, oy = (i >> 1) * o; x.save(); x.beginPath(); x.rect(ox, oy, o, o); x.clip();
      x.fillStyle = ['#15131c', '#191520', '#17141e', '#13121a'][i]; x.fillRect(ox, oy, o, o);
      for (let k = 0; k < 16; k++) quang(x, ox + rd() * o, oy + rd() * o, 60 + rd() * 130, rd() < .5 ? '58,48,72' : '8,7,12', .3);
      for (let k = 0; k < 5; k++) {
        let px = ox + rd() * o, py = oy - 10, a = 1.1 + rd() * .9; x.beginPath(); x.moveTo(px, py);
        for (let j = 0; j < 60; j++) { a += (rd() - .5) * .5; a = Math.max(.5, Math.min(2.6, a)); px += Math.cos(a) * 14; py += Math.sin(a) * 14; x.lineTo(px, py); }
        x.strokeStyle = k < 2 ? `rgba(214,170,98,${.22 + rd() * .2})` : `rgba(190,180,205,${.07 + rd() * .1})`; x.lineWidth = .8 + rd() * 1.6; x.stroke();
      }
      x.restore();
    }
    x.strokeStyle = 'rgba(176,132,62,.85)'; x.lineWidth = 3; x.strokeRect(0, 0, W, W); x.beginPath(); x.moveTo(o, 0); x.lineTo(o, W); x.moveTo(0, o); x.lineTo(W, o); x.stroke();
  });
  da.wrapS = da.wrapT = THREE.RepeatWrapping;
  const LW = 256, LH = Math.round(LW * D / RW), px = LW / RW;                       // bản đồ sáng của sàn: quầng đèn ấm + bóng dưới chân đồ vật
  const sang = anhVe(LW, LH, x => {
    x.fillStyle = '#39313f'; x.fillRect(0, 0, LW, LH);
    x.globalCompositeOperation = 'lighter'; const X = s => (s.x + RW / 2) * px, Y = s => (s.z - Z_BACK) * px;
    for (const s of STATIONS) if (!s.y) quang(x, X(s) + s.face.x * 20, Y(s) + s.face.z * 20, (s.id === 'poker' ? 4.4 : 2.5) * px, '255,196,124', s.id === 'poker' ? .85 : .62);
    x.globalCompositeOperation = 'source-over';
    for (const s of STATIONS) if (!s.y && s.id !== 'poker' && s.id !== 'lucky') quang(x, X(s), Y(s), 1.45 * px, '4,2,8', .95);
  });
  sang.flipY = false; da.flipY = false;
  const guong = new THREE.WebGLRenderTarget(256, 512, {type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
  const mGuong = new THREE.Matrix4(), U = {uDa: {value: da}, uSang: {value: sang}, uGuong: {value: guong.texture}, uM: {value: mGuong}, uCo: {value: 1}, uHop: {value: new THREE.Vector4(-RW / 2, Z_BACK, RW, D)}};
  const san = new THREE.Mesh(new THREE.PlaneGeometry(RW, D).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({uniforms: U,
    vertexShader: 'varying vec3 vW; varying vec4 vG; uniform mat4 uM; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vG = uM * w; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D uDa, uSang, uGuong; uniform float uCo; uniform vec4 uHop; varying vec3 vW; varying vec4 vG;
      void main(){ vec3 d = texture2D(uDa, vW.xz / 2.6).rgb, s = texture2D(uSang, (vW.xz - uHop.xy) / uHop.zw).rgb;
        vec3 v = normalize(cameraPosition - vW); float f = .16 + .84 * pow(1. - max(v.y, 0.), 3.);
        vec2 g = vG.xy / vG.w; vec3 r = vec3(0.); float gx = fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) * .5;
        for (int i = 0; i < 10; i++) { float t = float(i) + gx, a = t * 2.4; r += min(texture2D(uGuong, g + vec2(cos(a) * .7, sin(a)) * sqrt(t / 10.) * .011, .6).rgb, 1.2); } r *= .1;
        gl_FragColor = vec4(d * s * 3.4 + r * f * uCo * (.55 + .9 * s.r), 1.);
        #include <colorspace_fragment>
      }`}));
  san.position.set(0, 0, (Z_FRONT + Z_BACK) / 2); san.userData.dyn = true; scene.add(san);

  await nhip('san');
  /* ---- 3. thảm tròn mận đen, viền art-deco, bóng bàn và ghế vẽ sẵn ---- */
  const RT = 2.95;
  const veTham = (rd, k) => anhVe(1024, 1024, (x, W) => {
    const c = W / 2, m = c / RT; x.translate(c, c);
    x.fillStyle = k.nen; x.beginPath(); x.arc(0, 0, c, 0, TAU); x.fill();
    if (k.long) { x.fillStyle = k.long; x.beginPath(); x.arc(0, 0, 2.36 * m, 0, TAU); x.fill(); }      // lòng thảm khác màu vành ngoài
    const v = (r, w, k) => { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r * m, 0, TAU); x.stroke(); };
    v(2.9, 14, k.vien); v(2.79, 3, k.vien); v(2.36, 3, k.vien2);
    if (k.tia) for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, d = TAU / 180; x.fillStyle = k.tia; x.beginPath(); x.arc(0, 0, 2.3 * m, a - d * (i % 2 ? 1 : 2), a + d * (i % 2 ? 1 : 2)); x.lineTo(0, 0); x.fill(); }      // tia mặt trời toả từ chân bàn
    for (let i = 0; i < (k.sao || 0); i++) { const a = rd() * TAU, r = (1.75 + rd() * .58) * m, q = i % 11 ? 1.2 + rd() * 2.4 : 7, px = Math.cos(a) * r, py = Math.sin(a) * r; x.fillStyle = `rgba(206,220,255,${.45 + rd() * .5})`; x.beginPath(); for (let j = 0; j < 8; j++) { const t = j / 8 * TAU, l = j % 2 ? q * .34 : q; x.lineTo(px + Math.cos(t) * l, py + Math.sin(t) * l); } x.fill(); }      // sao bốn cánh trên lòng thảm
    for (let i = 0; i < 48; i++) { x.save(); x.rotate(i / 48 * TAU); x.strokeStyle = k.quat; x.lineWidth = 2; for (const q of [.16, .1, .045]) { x.beginPath(); x.arc(0, -2.4 * m, q * m * 1.9, Math.PI, TAU); x.stroke(); } x.restore(); }
    for (let i = 0; i < 12000; i++) { const a = rd() * TAU, r = Math.sqrt(rd()) * c; x.fillStyle = rd() < .5 ? 'rgba(0,0,0,.13)' : k.soi; x.fillRect(Math.cos(a) * r, Math.sin(a) * r, 2, 2); }
    x.save(); x.beginPath(); x.arc(0, 0, c, 0, TAU); x.clip();
    x.globalCompositeOperation = 'lighter'; quang(x, 0, 0, c * 1.05, k.am, k.dam); x.globalCompositeOperation = 'source-over';
    quang(x, 0, 0, 2.1 * m, '5,0,6', 1); quang(x, 0, 0, 1.5 * m, '5,0,6', .8);
    for (const a of GHE) quang(x, Math.sin(a) * R_GHE * m, Math.cos(a) * R_GHE * m, .62 * m, '3,0,4', 1);
    x.restore();
  });
  const tham = veTham(rd, {nen: '#2b0d1b', vien: '#a87c38', vien2: '#8a6530', quat: 'rgba(190,144,72,.6)', soi: 'rgba(255,190,210,.045)', am: '150,84,62', dam: .34});
  const tM = them(new THREE.CircleGeometry(RT, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: tham, toneMapped: false})); tM.position.y = .012;

  await nhip('tham');
  /* ---- 4. bàn: nỉ, vành gỗ, gờ da, chân tiện ---- */
  const tien = (d, seg = 72) => new THREE.LatheGeometry(d.map(p => new THREE.Vector2(p[0], p[1])), seg);
  const vong = (R, r, y, seg = 72) => new THREE.TorusGeometry(R, r, 8, seg).rotateX(Math.PI / 2).translate(0, y, 0);
  const hat = anhVe(256, 256, (x, W) => { x.fillStyle = '#808080'; x.fillRect(0, 0, W, W); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rd() < .5 ? '40,40,40' : '215,215,215'},.22)`; x.beginPath(); x.arc(rd() * W, rd() * W, 1 + rd() * 3, 0, TAU); x.fill(); } }, false);
  hat.wrapS = hat.wrapT = THREE.RepeatWrapping; hat.repeat.set(14, 2);
  const go = anhVe(1024, 128, (x, W, H) => { x.fillStyle = '#4a2413'; x.fillRect(0, 0, W, H); for (let i = 0; i < 150; i++) { x.strokeStyle = rd() < .6 ? `rgba(20,7,3,${.15 + rd() * .3})` : `rgba(170,92,44,${.1 + rd() * .2})`; x.lineWidth = .6 + rd() * 2; const y = rd() * H, k = 2 + rd() * 5, f = rd() * 6; x.beginPath(); for (let j = 0; j <= W; j += 16) x.lineTo(j, y + Math.sin(j / W * TAU * 2 + f) * k); x.stroke(); } });
  go.wrapS = go.wrapT = THREE.RepeatWrapping; go.repeat.set(3, 1);
  const vat = {
    da: VL(0xffffff, {vertexColors: true, roughness: .46, metalness: 0, bumpMap: hat, bumpScale: 1, envMapIntensity: .75}),
    bong: VL(0xffffff, {vertexColors: true, roughness: .2, metalness: 0, envMapIntensity: .95}),
    nham: VL(0xffffff, {vertexColors: true, roughness: .9, metalness: 0, envMapIntensity: .5}),
    la: VL(0xffffff, {vertexColors: true, roughness: .42, metalness: 0, envMapIntensity: .55, side: THREE.DoubleSide}),
    ngoc: VL(0xffffff, {vertexColors: true, roughness: .07, metalness: .25, envMapIntensity: 1.5}),
    den: new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false})
  };
  vat.go = VL(0xffffff, {map: go, roughness: .24, metalness: 0, envMapIntensity: .8});
  vat.vang = VL(VANG, {vertexColors: true, roughness: .23, metalness: 1, envMapIntensity: 1.3});   // màu đỉnh trắng; ba bộ nội thất đổi phụ kiện sang đồng cổ, bạch kim, vàng đậm

  Object.values(vat).forEach(m => { if (m.isMeshStandardMaterial) choSang(m); });
  const ban = (vl, g, m) => kho.them(vl, g, so('poker'), m, viTri(P.x, 0, P.z));
  const bai = [], xep = [], gom = [];                       // [x, z, góc, ô ảnh] · [x, z, màu, số chip]
  for (let i = 0; i < 5; i++) bai.push([-.5 + i * .25, -.06, (rd() - .5) * .05, i]);
  GHE.forEach((a, i) => {
    const s = Math.sin(a), c = Math.cos(a), t = [c, -s];
    if (i !== 2) for (const k of [-1, 1]) bai.push([s * 1.02 + t[0] * k * .075, c * 1.02 + t[1] * k * .075, a + k * .16, 5]);
    if (i !== 2) for (let k = 0; k < 3; k++) xep.push([s * (.98 + (k === 1 ? .16 : 0)) + t[0] * (.3 + k * .13), c * (.98 + (k === 1 ? .16 : 0)) + t[1] * (.3 + k * .13), (i + k) % 5, 4 + Math.floor(rd() * 7)]);
  });
  for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; gom.push([Math.cos(a) * (k ? .17 : 0), -.5 + Math.sin(a) * (k ? .12 : 0), k % 5, 3 + (k * 3) % 6]); }
  const RN = 1.37;
  const ni = anhVe(1024, 1024, (x, W) => {
    const c = W / 2, m = c / RN; x.fillStyle = '#07402c'; x.fillRect(0, 0, W, W);
    for (let i = 0; i < 22000; i++) { x.fillStyle = rd() < .5 ? 'rgba(0,14,8,.16)' : 'rgba(120,230,170,.05)'; const a = rd() * TAU, l = 2 + rd() * 5; x.fillRect(rd() * W, rd() * W, Math.abs(Math.cos(a) * l) + 1, Math.abs(Math.sin(a) * l) + 1); }
    x.translate(c, c); x.globalCompositeOperation = 'lighter'; quang(x, 0, 0, c, '84,150,96', .5); x.globalCompositeOperation = 'source-over';
    const v = (r, w, k) => { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r * m, 0, TAU); x.stroke(); };
    v(1.2, 5, '#c69a4e'); v(1.165, 1.6, '#c69a4e'); v(.76, 2, 'rgba(214,176,100,.55)');
    x.strokeStyle = 'rgba(224,188,112,.75)'; x.lineWidth = 2; for (let i = 0; i < 5; i++) x.strokeRect((-.5 + i * .25 - .115) * m, (-.06 - .16) * m, .23 * m, .32 * m);
    x.fillStyle = 'rgba(214,176,100,.8)'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${.13 * m}px Georgia,serif`; x.fillText('L U M A', 0, .32 * m); x.font = `${.17 * m}px Georgia,serif`; x.fillText('♠', 0, .52 * m);
    for (const b of bai) quang(x, b[0] * m + 5, b[1] * m + 8, .21 * m, '0,10,5', .55);
    for (const s of xep.concat(gom)) quang(x, s[0] * m + 6, s[1] * m + 10, (.14 + s[3] * .008) * m, '0,8,4', .85);
    const g = x.createRadialGradient(0, 0, 1.12 * m, 0, 0, RN * m); g.addColorStop(0, 'rgba(0,8,4,0)'); g.addColorStop(1, 'rgba(0,8,4,.75)'); x.fillStyle = g; x.fillRect(-c, -c, W, W);
  });
  const mNi = VL(0xffffff, {map: ni, roughness: 1, metalness: 0, envMapIntensity: .25});
  them(new THREE.CircleGeometry(RN, 72).rotateX(-Math.PI / 2).translate(0, .985, 0), mNi);
  const goBan = [tien([[1.35, .98], [1.37, 1.0], [1.5, 1.008], [1.52, .99]]), tien([[1.6, .9], [1.56, .78], [1.3, .7], [.5, .66], [.3, .6], [.24, .46], [.3, .3], [.52, .16], [.74, .1], [.78, .03]].reverse())]; goBan.forEach(g => ban('go', g));
  ban('da', tien([[1.5, .96], [1.5, 1.02], [1.53, 1.065], [1.6, 1.085], [1.68, 1.065], [1.72, 1.01], [1.715, .95], [1.66, .905], [1.58, .895]].reverse()), doi(0x4a1220, 0x062a21, 0x061848, 0x14100d));
  const vang = [vong(1.365, .011, 1.0), vong(1.505, .011, 1.012), vong(1.585, .02, .85), vong(.79, .028, .045, 56), vong(.27, .022, .47, 40)];
  for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; vang.push(new THREE.TorusGeometry(.05, .011, 8, 20).rotateX(Math.PI / 2).translate(Math.sin(a) * 1.435, 1.012, Math.cos(a) * 1.435)); }

  await nhip('ban');
  /* ---- 5. ghế bành: đệm, tựa cong ôm lưng, chân đồng ---- */
  const dem = [];
  GHE.forEach(a => {
    const dat = g => g.rotateY(a).translate(Math.sin(a) * R_GHE, 0, Math.cos(a) * R_GHE);
    dem.push(dat(tien([[0, .4], [.3, .4], [.345, .43], [.355, .49], [.33, .54], [.25, .565], [0, .575]], 32)));
    const q = new THREE.Shape(), g0 = Math.PI * .62; q.absarc(0, 0, .43, -g0 + Math.PI / 2, g0 + Math.PI / 2, false); q.absarc(0, 0, .33, g0 + Math.PI / 2, -g0 + Math.PI / 2, true); q.closePath();
    const lung = new THREE.ExtrudeGeometry(q, {depth: .34, bevelEnabled: true, bevelSize: .028, bevelThickness: .035, bevelSegments: 3, curveSegments: 20}).rotateX(Math.PI / 2).translate(0, .84, 0);
    const p = lung.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); if (y > .6) p.setY(i, y + (z + .1) * .28); }   // lưng cao dần ra sau, tay vịn thấp
    lung.computeVertexNormals(); const l2 = lung; l2.setIndex([...Array(p.count).keys()]); dem.push(dat(l2));
    vang.push(dat(new THREE.CylinderGeometry(.035, .045, .36, 14).translate(0, .22, 0)), dat(tien([[0, .055], [.1, .05], [.25, .03], [.27, .012]].reverse(), 32)), dat(new THREE.TorusGeometry(.345, .012, 6, 36).rotateX(Math.PI / 2).translate(0, .41, 0)));
  });
  dem.forEach(g => ban('da', g, doi(0x54162a, 0x0a3f31, 0x082e88, 0x9d9a92))); vang.forEach(g => ban('vang', g, vangCo));

  await nhip('ghe');
  /* ---- 6. bài và chip: mỗi thứ một lệnh vẽ ---- */
  const laBai = anhVe(1024, 256, (x, W, H) => {
    const w = W / 6; [['A', '♥'], ['K', '♠'], ['Q', '♦'], ['J', '♣'], ['10', '♥']].forEach(([n, c], i) => {
      x.fillStyle = '#f7f1e3'; x.fillRect(i * w, 0, w, H); x.fillStyle = /[♥♦]/.test(c) ? '#b3172c' : '#15131c'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '700 74px Georgia,serif'; x.fillText(n, (i + .32) * w, 46); x.font = '130px Georgia,serif'; x.fillText(c, (i + .52) * w, 160); });
    x.fillStyle = '#f0e6d2'; x.fillRect(5 * w, 0, w, H); x.fillStyle = '#3d0818'; x.fillRect(5 * w + 10, 10, w - 20, H - 20); x.strokeStyle = '#d8a650'; x.lineWidth = 4; x.strokeRect(5 * w + 20, 20, w - 40, H - 40);
    x.lineWidth = 2; x.save(); x.beginPath(); x.rect(5 * w + 22, 22, w - 44, H - 44); x.clip(); for (let k = -10; k < 20; k++) for (const s of [1, -1]) { x.beginPath(); x.moveTo(5 * w + k * 24, 0); x.lineTo(5 * w + k * 24 + s * H, H); x.stroke(); } x.restore();
  });
  them(mergeGeometries(bai.map(([x, z, r, o], i) => { const g = new THREE.BoxGeometry(o < 5 ? .205 : .178, .008, o < 5 ? .29 : .25), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, k >= 8 && k < 12 ? (o + uv.getX(k)) / 6 : (o + .03) / 6, k >= 8 && k < 12 ? uv.getY(k) : .01); return g.rotateY(r).translate(x, .991 + (i % 2) * .004, z); })), VL(0xffffff, {map: laBai, roughness: .45, metalness: 0, envMapIntensity: .4}));
  const anhChip = anhVe(640, 640, x => ['#a81c2c', '#0f6b46', '#1f3f94', '#17151d', '#e6dcc6'].forEach((c, i) => {
    const y = i * 128, s = i === 4 ? '#a81c2c' : '#f3e9d2'; x.fillStyle = c; x.fillRect(0, y, 640, 128); x.fillStyle = s; for (let k = 0; k < 8; k++) x.fillRect(k * 64 + 18, y + 14, 28, 100); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, y, 512, 10); x.fillRect(0, y + 118, 512, 10);
    x.save(); x.beginPath(); x.rect(512, y, 128, 128); x.clip(); x.translate(576, y + 64); x.fillStyle = s; for (let k = 0; k < 8; k++) { x.save(); x.rotate(k / 8 * TAU); x.fillRect(-9, -64, 18, 20); x.restore(); } x.strokeStyle = '#d9aa58'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 36, 0, TAU); x.stroke(); x.fillStyle = '#d9aa58'; x.font = '44px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('♠', 0, 2); x.restore(); }));
  const chip = [], CH = .026;
  for (const [x, z, mau, n] of xep.concat(gom)) for (let j = 0; j < n; j++) {
    const g = new THREE.CylinderGeometry(.062, .062, CH - .002, 20), uv = g.attributes.uv, e = 21 * 2, y0 = 1 - (mau + 1) / 5;
    for (let k = 0; k < uv.count; k++) { const s = k < e; uv.setXY(k, s ? uv.getX(k) * .8 : .8 + uv.getX(k) * .2, y0 + uv.getY(k) * .2); }
    chip.push(g.rotateY(rd() * 6).translate(x + (rd() - .5) * .008, .987 + CH / 2 + j * CH, z + (rd() - .5) * .008));
  }
  them(mergeGeometries(chip), VL(0xffffff, {map: anhChip, roughness: .38, metalness: 0, envMapIntensity: .6}));

  await nhip('bai, chip');
  /* ---- 7. đồ vật các khu, cây; gộp hết theo vật liệu ---- */
  for (let k = 0; k < STATIONS.length; k++) { const s = STATIONS[k], f = DUNG[s.id]; if (f) { const mt = viTri(s.x, 0, s.z, s.rotY); if (s.id === 'daily' || s.id === 'shop') { const t = s.id === 'shop' ? .86 : .84; mt.scale(new THREE.Vector3(t, t, t)); stationObjs.find(g => g.userData.id === s.id).scale.setScalar(t); } f((vl, g, m, m2 = null) => kho.them(vl, g, k, m, mt, m2), rng(100 + k * 7)); await nhip(s.id); } }
  CAY.forEach(([x, z], i) => { const mt = viTri(x, 0, z, i * 1.7); cay((vl, g, m, m2 = null) => { kho.them(vl, g, STATIONS.length, m, mt, m2); }, rng(31 + i), i > 3 ? 1.35 : 1); });
  await nhip('cay'); kho.nuong(vat, scene); await nhip('gop');
  stationObjs.forEach(g => g.traverse(o => { if (o.isMesh && !giuLai.includes(o)) o.visible = false; }));   // khối cũ chỉ còn làm vùng chạm
  const dongKhoi = (id, ten, cha, ...a) => { const k = taoKho(), n = so(id); DONG[ten]((vl, g, m, m2 = null) => k.them(vl, g, n, m, null, m2), ...a); return k.nuong(vat, cha); };

  /* ---- 8. phần chuyển động ---- */
  const giauGuong = [motes];
  dong.gearSpin.position.y = 1.52; dong.gearSpin.scale.setScalar(.88); giauGuong.push(...dongKhoi('settings', 'banhRang', dong.gearSpin));
  dong.luckyWheel.position.set(0, 1.5, -.22); giauGuong.push(...dongKhoi('lucky', 'vongQuay', dong.luckyWheel));
  const mat = new THREE.Mesh(new THREE.CircleGeometry(.92, 64), VL(0xffffff, {roughness: .28, map: anhVe(1024, 1024, (x, W) => {
    const c = W / 2, M1 = ['#7d1029', '#0f2f63', '#0b4a39', '#4a1c74'], E = Math.PI / 4;
    for (let i = 0; i < 8; i++) { const g = x.createRadialGradient(c, c, 60, c, c, c); g.addColorStop(0, '#0d0a14'); g.addColorStop(.45, M1[i % 4]); g.addColorStop(.86, M1[i % 4]); g.addColorStop(1, '#0a0710'); x.fillStyle = g; x.beginPath(); x.moveTo(c, c); x.arc(c, c, c, i * E, (i + 1) * E); x.fill(); }
    x.strokeStyle = '#d9ab58'; x.lineWidth = 5; x.beginPath(); x.arc(c, c, c * .9, 0, TAU); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(c, c, c * .42, 0, TAU); x.stroke();
    x.fillStyle = '#ffe9b4'; x.font = '700 104px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#000'; x.shadowBlur = 12;
    ['+3', '+1', '5K', '+2', '+1', '10K', '+5', '+8'].forEach((t, i) => { const a = (i + .5) * E; x.save(); x.translate(c + Math.cos(a) * c * .66, c + Math.sin(a) * c * .66); x.rotate(a + Math.PI / 2); x.fillText(t, 0, 0); x.restore(); });
  })})); mat.position.z = .03; mat.userData.dyn = true; dong.luckyWheel.add(mat); giauGuong.push(mat);
  dong.bonbonChand.position.y = STATIONS[so('bonbon')].y; dong.bonbonChand.scale.setScalar(1.45); giauGuong.push(...dongKhoi('bonbon', 'den', dong.bonbonChand));
  const xich = dong.bonbonChand.parent; { const k = taoKho(); k.them('vang', new THREE.CylinderGeometry(.018, .018, 3.2, 6).translate(0, 7.5, 0), so('bonbon')); k.nuong(vat, xich); }
  const denBan = new THREE.Group(); denBan.position.set(P.x, 9, P.z); denBan.visible = false; scene.add(denBan);   // chỉ hạ xuống khi bay vào bàn bài, bình thường giấu để khỏi che cổng bơi
  dongKhoi('poker', 'denBan', denBan);
  { const n = 5, sh = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + Math.PI / 2, q = i % 2 ? .12 : .27; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: .03, bevelEnabled: true, bevelSize: .03, bevelThickness: .06, bevelSegments: 1}).translate(0, 0, -.015); dong.eventsStar.geometry = g; dong.eventsStar.material = VL(0xf0b550, {roughness: .16, metalness: 1, envMapIntensity: 1.5, emissive: 0x8a5510}); dong.eventsStar.visible = true; }

  { const bien = new THREE.Mesh(new THREE.PlaneGeometry(1.08, .24), new THREE.MeshBasicMaterial({toneMapped: false, map: anhVe(512, 114, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#2a1060'); g.addColorStop(.5, '#7a38e0'); g.addColorStop(1, '#2a1060'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#ffe7ab'; x.shadowColor = '#ffb340'; x.shadowBlur = 16; x.font = '700 66px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BLOCKS', W / 2, H / 2 + 4); })}));   // bảng hiệu sáng trên máy xếp hình
    const s = STATIONS[so('blocks')], g = new THREE.Group(); g.position.copy(s.pos); g.rotation.y = s.rotY; bien.position.set(0, 2.51, .65); bien.userData.dyn = true; g.add(bien); scene.add(g); }

  await nhip('phan dong');
  /* nước: cổng bơi (xoáy) và bể cá (kính + lòng nước) */
  const khuGan = (id, o) => { const s = STATIONS[so(id)], g = new THREE.Group(); g.position.copy(s.pos); g.rotation.y = s.rotY; g.add(o); o.userData.dyn = true; scene.add(g); return o; };
  const NHIEU = `float gon(vec2 p, float t){ float c = 0.; for (int i = 0; i < 3; i++) { float k = float(i) * 1.7; p += vec2(sin(p.y * 1.3 + t + k), cos(p.x * 1.4 - t * .8 + k)) * .55; c += abs(sin(p.x + k) * sin(p.y - k)); } return pow(1. - min(c / 2.1, 1.), 3.); }`;
  const cong = khuGan('runner', new THREE.Mesh(new THREE.CircleGeometry(1.2, 64), new THREE.ShaderMaterial({uniforms: {uT}, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 u; uniform float uT; ' + NHIEU + ` void main(){ float r = length(u), a = atan(u.y, u.x) + (1. - r) * 2.6 - uT * .35; vec2 q = vec2(cos(a), sin(a)) * r;
      vec3 c = mix(vec3(.42, .86, .92), vec3(.03, .36, .56), smoothstep(0., .5, r)); c = mix(c, vec3(.004, .05, .14), smoothstep(.4, 1., r));
      c += vec3(.3, .7, .8) * gon(q * 4.2, uT * .7) * (.35 + r * .5); c += vec3(.5, .95, 1.) * pow(max(0., sin(a * 5. + r * 5.)), 10.) * .16 * (1. - r); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`}))); cong.position.set(0, 1.5, .02);
  const VN = 'varying vec3 vN, vV, vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = position; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }';
  /* bể kính, lối vào Reef: vỏ gộp riêng nên đổi dáng ngay tại chỗ; đàn cá giữ nguyên, chỉ dời sang lòng bể mới */
  let dan = null, beNay = '', beVat = [];
  function datBe(ten) {
    ten = DANG[ten] ? ten : 'tru'; if (ten === beNay) return; beNay = ten; const D = DANG[ten], g = new THREE.Group(), cu = beVat, k = taoKho(), n = dungNuoc(D, uT, NHIEU);
    khuGan('reef', g); dungVo((vl, geo, m, m2 = null) => k.them(vl, geo, so('reef'), m, null, m2), rng(100 + so('reef') * 7), D, {sanHo, daNgam}); k.nuong(vat, g);
    for (const o of [n.long, n.kinh]) { o.userData.dyn = true; g.add(o); } giauGuong.push(n.kinh); beVat = [g, n]; n.u.uDuc.value = ducNay; if (dan) dan.doi(g, D);
    if (cu.length) { const [g0, n0] = cu; giauGuong.splice(giauGuong.indexOf(n0.kinh), 1); g0.parent.removeFromParent(); g0.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); n0.long.material.dispose(); n0.kinh.material.dispose(); }
  }
  /* cá thật và độ đục của Bể Cảnh. Đổi đàn thì ghép lại lưới, lần lượt từng lần, lần sau cùng thắng */
  let caNay = TRONG, caXep = null, ducNay = 0, dangXep = false;
  async function datCa(ds, duc) {
    caNay = ds && ds.length ? ds : TRONG; ducNay = duc || 0; if (beVat[1]) beVat[1].u.uDuc.value = ducNay; if (!dan || dangXep) return; dangXep = true;
    try { while (caXep !== caNay) { const d = caNay; await dan.dat(d); caXep = d; } } catch (e) { caXep = caNay; console.warn('Không đổi được cá trong bể', e); } dangXep = false;
  }
  if (beCa) datCa(beCa.ds, beCa.duc);
  datBe(be); dungDan({uT, giau: giauGuong}).then(async d => { d.doi(beVat[0], DANG[beNay]); await d.dat(caNay); dan = d; d.doi(beVat[0], DANG[beNay]); caXep = caNay; datCa(caNay, ducNay); }).catch(e => console.warn('Không nạp được cá trong bể', e));      // không chờ tranh cá mới mở phòng

  /* quầng sáng mềm quanh món phát sáng: một lưới, một lệnh vẽ */
  const hao = (() => { const ds = [['runner', 1.5, .1, 2.5, 0x2fa8d8, .2], ['reef', 1.9, .1, 1.8, 0x3fb8d8, .13], ['blocks', 1.7, .1, 1.5, 0x7a3fe0, .16], ['settings', 1.5, .1, .8, 0x3a9ae0, .2], ['events', 2.45, .1, .7, 0xffb84a, .3], ['bonbon', 4.75, .2, 1.6, 0xffa050, .2], ['shop', 1.95, .1, 1.0, 0xffb84a, .16], ['board', 1.75, .1, .8, 0xffb84a, .2], ['slice', .9, .15, .8, 0xff9a4a, .18], ['roe', 1.0, .1, 1.3, 0x2fc8c0, .15]];
    const gs = ds.map(([id, y, z, r, c, a]) => { const s = STATIONS[so(id)], g = new THREE.PlaneGeometry(r * 2, r * 2), m = new THREE.Color(c).multiplyScalar(a), n = new Float32Array(12); for (let i = 0; i < 4; i++) n.set([m.r, m.g, m.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(n, 3)); return g.rotateX(-.55).translate(s.x + s.face.x * z, y, s.z + s.face.z * z); });
    const m = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshBasicMaterial({map: anhVe(128, 128, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); quang(x, 64, 64, 64, '255,255,255', 1); }), vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false})); m.userData.dyn = true; m.renderOrder = 4; scene.add(m); giauGuong.push(m); return m; })();

  /* ---- 9. đèn ---- */
  const den = new THREE.SpotLight(0xffe2b8, 38, 9, .62, .75, 1.5); den.position.set(P.x, 5.2, P.z + .5); den.target.position.set(P.x, .9, P.z);
  const ven = new THREE.DirectionalLight(0x8fa6ff, .8); ven.position.set(-3, 5, -8); const truoc = new THREE.DirectionalLight(0xffc9a0, 1.5); truoc.position.set(2.5, 6, 8); scene.add(den, den.target, ven, truoc);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .7; });
  motes.material.map = anhVe(32, 32, x => quang(x, 16, 16, 16, '255,255,255', 1)); motes.material.needsUpdate = true;   // bụi vàng tròn, không còn ô vuông

  /* ---- gương: vẽ phòng từ dưới sàn nhìn lên, cỡ nhỏ, làm mờ bằng mipmap ---- */
  const cam2 = new THREE.PerspectiveCamera(), dich = new THREE.Vector3(), kt = new THREE.Vector2(), bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  let soiLan = 0;
  function veGuong(nhe) {
    U.uCo.value = nhe ? 0 : 1; if (nhe) { soiLan = 0; return 0; }
    renderer.getDrawingBufferSize(kt); const w = Math.max(64, Math.round(kt.x * .4)), h = Math.max(64, Math.round(kt.y * .4)); if (guong.width !== w || guong.height !== h) guong.setSize(w, h);
    camera.updateMatrixWorld(); camera.getWorldDirection(dich);
    cam2.position.set(camera.position.x, -camera.position.y, camera.position.z); cam2.up.set(0, -1, 0); cam2.lookAt(cam2.position.x + dich.x, cam2.position.y - dich.y, cam2.position.z + dich.z);
    cam2.projectionMatrix.copy(camera.projectionMatrix); cam2.projectionMatrixInverse.copy(camera.projectionMatrixInverse); cam2.updateMatrixWorld();
    mGuong.copy(bias).multiply(cam2.projectionMatrix).multiply(cam2.matrixWorldInverse);
    const hien = giauGuong.map(o => o.visible); giauGuong.forEach(o => { o.visible = false; }); san.visible = tM.visible = false; const cu = renderer.getRenderTarget(); renderer.setRenderTarget(guong); renderer.clear(); renderer.render(scene, cam2); soiLan = renderer.info.render.calls; renderer.setRenderTarget(cu); giauGuong.forEach((o, i) => { o.visible = hien[i]; }); san.visible = tM.visible = true;
    return soiLan;
  }
  /* ---- bộ nội thất: màu đỉnh, vân mặt gỗ bàn, ảnh thảm, độ bóng vải da. Ảnh của mỗi bộ chỉ vẽ khi đeo lần đầu. ---- */
  const goc = {go, tham, nham: vat.da.roughness, soi: vat.da.envMapIntensity};
  const daVe = {}; let dangDeo = 'none';
  const vanGo = (ve) => { const g = anhVe(1024, 128, ve); g.wrapS = g.wrapT = THREE.RepeatWrapping; g.repeat.set(3, 1); return g; };
  const luon = (x, W, y, n, k, f, buoc = 8) => { x.beginPath(); for (let j = 0; j <= W; j += buoc) x.lineTo(j, y + Math.sin(j / W * TAU * n + f) * k + Math.sin(j / W * TAU * 7 + f * 3) * 2); x.stroke(); };
  const BO = {
    jade: {nham: .37, soi: .85, hat: 311,
      go: r => vanGo((x, W, H) => {                                  // mặt bàn khảm ngọc khổng tước: dải vân lượn, vài chỉ đồng
        x.fillStyle = '#0d4a38'; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) { const y = r() * H, k = 4 + r() * 9, f = r() * 6, n = 1 + Math.floor(r() * 3); x.strokeStyle = i % 23 === 7 ? 'rgba(196,158,88,.5)' : r() < .5 ? `rgba(2,26,20,${.25 + r() * .4})` : `rgba(72,168,128,${.12 + r() * .25})`; x.lineWidth = i % 23 === 7 ? 1.2 : 1 + r() * 4; luon(x, W, y, n, k, f); }
      }),
      tham: {nen: '#2e0c24', long: '#06241c', vien: '#a9854a', vien2: '#8a6c3a', quat: 'rgba(186,148,86,.6)', soi: 'rgba(200,255,225,.04)', am: '120,96,70', dam: .26}},
    night: {nham: .36, soi: .9, hat: 523,
      go: r => vanGo((x, W, H) => {                                  // mặt bàn đá thanh kim: mảng lam đậm nhạt và bụi bạc li ti
        x.fillStyle = '#0d1b55'; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 70; i++) quang(x, r() * W, r() * H, 14 + r() * 46, r() < .5 ? '3,7,28' : '48,82,170', .55);
        for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(214,226,255,${.25 + r() * .7})`; const q = i % 29 ? 1 + r() * 1.2 : 3.2; x.fillRect(r() * W, r() * H, q, q); }
      }),
      tham: {nen: '#04071a', long: '#0a1440', vien: '#aebbdc', vien2: '#6f7ca6', quat: 'rgba(160,178,225,.55)', soi: 'rgba(190,210,255,.05)', am: '70,92,160', dam: .3, sao: 210}},
    gold: {nham: .4, soi: .8, hat: 877,
      go: r => vanGo((x, W, H) => {                                  // mặt bàn đá đen vân vàng
        x.fillStyle = '#0d0a08'; x.fillRect(0, 0, W, H);
        for (let i = 0; i < 34; i++) { let px = r() * W, py = r() * H, a = (r() - .5) * 1.2; x.strokeStyle = `rgba(${r() < .3 ? '255,226,160' : '214,164,74'},${.45 + r() * .5})`; x.lineWidth = i % 6 ? .8 + r() * 1.4 : 3; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 14; j++) { a += (r() - .5) * .9; px += Math.cos(a) * 13; py += Math.sin(a) * 7; x.lineTo(px, py); } x.stroke(); }
      }),
      tham: {nen: '#0e0a07', long: '#4a361c', vien: '#e0b862', vien2: '#b8904a', quat: 'rgba(230,190,104,.8)', soi: 'rgba(255,230,180,.06)', am: '150,110,60', dam: .2, tia: 'rgba(226,184,100,.22)'}}
  };
  function noiThat(ten) {
    ten = BO[ten] ? ten : 'none'; if (ten === dangDeo) return; dangDeo = ten;
    const b = BO[ten];
    if (b && !daVe[ten]) { const r = rng(b.hat); daVe[ten] = {go: b.go(r), tham: veTham(r, b.tham)}; }
    kho.doiMau(ten);
    vat.go.map = b ? daVe[ten].go : goc.go; tM.material.map = b ? daVe[ten].tham : goc.tham;
    vat.da.roughness = b ? b.nham : goc.nham; vat.da.envMapIntensity = b ? b.soi : goc.soi;
  }

  await nhip('nuoc, den');
  return {moc, veGuong, guong, noiThat, datBe, datCa, soCa: () => dan ? dan.so() : 0, be: () => beNay, env, giau: o => giauGuong.push(o), sang(amt, nhip) { STATIONS.forEach((s, i) => { uHL.value[i] = (amt[s.id] || 0) * nhip * .8; }); }, buoc(tt, dt, vaoBan, vaoBe) { uT.value = tt; if (dan) dan.buoc(tt, dt, vaoBe); denBan.rotation.y = tt * .06; const d = denBan.position; d.y += ((vaoBan ? 4.3 : 9) - d.y) * Math.min(1, dt * 2.6); denBan.visible = d.y < 8.4; }};
}
