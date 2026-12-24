/* LUMA CARD — phòng của Sảnh 3D. Vỏ phòng, sàn đá soi bóng, bàn bài, ghế, bài và chip lấy từ phòng "khách sạn đêm" cũ của Plaza;
 * đồ vật chung (quầy shop, sofa, cúp, bảng điểm danh, hộp quà, cây) ở chung/sanh3d/do-vat.js. Riêng của Card: hũ Pot, két chip, máy xèng, đèn chùm pha lê.
 * Mọi khối tĩnh gộp theo vật liệu nên cả phòng chỉ vài chục lệnh vẽ. Không có bóng đổ thời gian thực: bóng vẽ sẵn vào ảnh. */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/utils/BufferGeometryUtils.js';
import { TAU, rng, anhVe, quang, tru, cau, ong, hop, taoKho, DUNG, cay, doi, vangCo, VANG } from '../../sanh3d/do-vat.js?v=15';

const GHE = [32, 148, 180, 212, 328].map(d => d * Math.PI / 180);   // chừa chính diện và hai bên cho đỡ che bàn
const R_GHE = 2.12, V = (x, y, z) => new THREE.Vector3(x, y, z);
const CAY = [[-3.35, -.2], [3.35, -.2], [-3.2, -3.4], [3.3, -3.4], [-3.3, -8.3], [3.3, -8.3], [-2.95, 4.35]];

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
async function napMoiTruong(renderer) {
  try {
    const im = new Image(); im.src = new URL('../../sanh3d/room/env.webp?v=1', import.meta.url).href; await im.decode();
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
/* dựng theo từng nhịp ngắn để sảnh không đứng hình trong lúc chờ */
export async function dungPhong({renderer, scene, camera, STATIONS, room, motes, RW, Z_BACK, Z_FRONT}) {
  const nhip = () => nghi();
  const env = await napMoiTruong(renderer), P = STATIONS.find(s => s.id === 'holdem'), D = Z_FRONT - Z_BACK, rd = rng(77);
  const nhom = new THREE.Group(); nhom.position.set(P.x, 0, P.z); scene.add(nhom);
  const them = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.userData.dyn = true; nhom.add(m); return m; };
  const VL = (c, o) => new THREE.MeshStandardMaterial(Object.assign({color: c, envMap: env}, o));
  const uHL = {value: new Float32Array(STATIONS.length + 1)}, uT = {value: 0};
  const choSang = m => { m.onBeforeCompile = sh => { sh.uniforms.uHL = uHL; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; uniform float uHL[' + (STATIONS.length + 1) + ']; varying float vHL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHL = uHL[int(aK + .5)];');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHL;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += (vec3(.05,.032,.012) + diffuseColor.rgb * .7) * vHL;'); }; return m; };   // khu đang chạm sáng lên
  const kho = taoKho({0xc8506e: 0x0b4a3a, 0xe0738a: 0x12694f}), so = id => STATIONS.findIndex(s => s.id === id), viTri = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);

  await nhip();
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

  await nhip();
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
    for (const s of STATIONS) if (!s.y) quang(x, X(s) + s.face.x * 20, Y(s) + s.face.z * 20, (s.id === 'holdem' ? 4.4 : 2.5) * px, '255,196,124', s.id === 'holdem' ? .85 : .62);
    x.globalCompositeOperation = 'source-over';
    for (const s of STATIONS) if (!s.y && s.id !== 'holdem' && s.id !== 'lucky') quang(x, X(s), Y(s), (s.bong || 1.45) * px, '4,2,8', .95);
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

  await nhip();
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

  await nhip();
  /* ---- 4. vật liệu chung ---- */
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
  const laBai = anhVe(1024, 256, (x, W, H) => {
    const w = W / 6; [['A', '♥'], ['K', '♠'], ['Q', '♦'], ['J', '♣'], ['10', '♥']].forEach(([n, c], i) => {
      x.fillStyle = '#f7f1e3'; x.fillRect(i * w, 0, w, H); x.fillStyle = /[♥♦]/.test(c) ? '#b3172c' : '#15131c'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '700 74px Georgia,serif'; x.fillText(n, (i + .32) * w, 46); x.font = '130px Georgia,serif'; x.fillText(c, (i + .52) * w, 160); });
    x.fillStyle = '#f0e6d2'; x.fillRect(5 * w, 0, w, H); x.fillStyle = '#3d0818'; x.fillRect(5 * w + 10, 10, w - 20, H - 20); x.strokeStyle = '#d8a650'; x.lineWidth = 4; x.strokeRect(5 * w + 20, 20, w - 40, H - 40);
    x.lineWidth = 2; x.save(); x.beginPath(); x.rect(5 * w + 22, 22, w - 44, H - 44); x.clip(); for (let k = -10; k < 20; k++) for (const s of [1, -1]) { x.beginPath(); x.moveTo(5 * w + k * 24, 0); x.lineTo(5 * w + k * 24 + s * H, H); x.stroke(); } x.restore();
  });
  const anhChip = anhVe(640, 640, x => ['#a81c2c', '#0f6b46', '#1f3f94', '#17151d', '#e6dcc6'].forEach((c, i) => {
    const y = i * 128, s = i === 4 ? '#a81c2c' : '#f3e9d2'; x.fillStyle = c; x.fillRect(0, y, 640, 128); x.fillStyle = s; for (let k = 0; k < 8; k++) x.fillRect(k * 64 + 18, y + 14, 28, 100); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, y, 512, 10); x.fillRect(0, y + 118, 512, 10);
    x.save(); x.beginPath(); x.rect(512, y, 128, 128); x.clip(); x.translate(576, y + 64); x.fillStyle = s; for (let k = 0; k < 8; k++) { x.save(); x.rotate(k / 8 * TAU); x.fillRect(-9, -64, 18, 20); x.restore(); } x.strokeStyle = '#d9aa58'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 36, 0, TAU); x.stroke(); x.fillStyle = '#d9aa58'; x.font = '44px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('♠', 0, 2); x.restore(); }));
  const CH = .026;
  const chipHinh = mau => { const g = new THREE.CylinderGeometry(.062, .062, CH - .002, 20), uv = g.attributes.uv, e = 21 * 2, y0 = 1 - (mau + 1) / 5; for (let i = 0; i < uv.count; i++) { const s = i < e; uv.setXY(i, s ? uv.getX(i) * .8 : .8 + uv.getX(i) * .2, y0 + uv.getY(i) * .2); } return g; };
  const mChip = VL(0xffffff, {map: anhChip, roughness: .38, metalness: 0, envMapIntensity: .6}), mBai = VL(0xffffff, {map: laBai, roughness: .45, metalness: 0, envMapIntensity: .4});

  /* ---- 5. bàn bài: nỉ, vành gỗ, gờ da, chân tiện, ghế, bài, chip. k: cỡ, màu, giai = bàn giải (giữa bàn để trống cho cúp) ---- */
  const dungBan = (s, k) => {
    const co = k.co, nhomB = new THREE.Group(); nhomB.position.copy(s.pos); nhomB.scale.setScalar(co); scene.add(nhomB);
    const them = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.userData.dyn = true; nhomB.add(m); return m; };
    const mt = new THREE.Matrix4().makeScale(co, co, co).setPosition(s.x, 0, s.z), ban = (vl, g, m) => kho.them(vl, g, so(s.id), m, mt);
  const bai = [], xep = [], gom = [];                       // [x, z, góc, ô ảnh] · [x, z, màu, số chip]
  if (!k.giai) for (let i = 0; i < 5; i++) bai.push([-.5 + i * .25, -.06, (rd() - .5) * .05, i]);
  GHE.forEach((a, i) => {
    const s = Math.sin(a), c = Math.cos(a), t = [c, -s];
    if (i !== 2) for (const k of [-1, 1]) bai.push([s * 1.02 + t[0] * k * .075, c * 1.02 + t[1] * k * .075, a + k * .16, 5]);
    if (i !== 2) for (let k = 0; k < 3; k++) xep.push([s * (.98 + (k === 1 ? .16 : 0)) + t[0] * (.3 + k * .13), c * (.98 + (k === 1 ? .16 : 0)) + t[1] * (.3 + k * .13), (i + k) % 5, 4 + Math.floor(rd() * 7)]);
  });
  if (!k.giai) for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; gom.push([Math.cos(a) * (k ? .17 : 0), -.5 + Math.sin(a) * (k ? .12 : 0), k % 5, 3 + (k * 3) % 6]); }
  const RN = 1.37;
  const ni = anhVe(1024, 1024, (x, W) => {
    const c = W / 2, m = c / RN; x.fillStyle = k.ni; x.fillRect(0, 0, W, W);
    for (let i = 0; i < 22000; i++) { x.fillStyle = rd() < .5 ? 'rgba(0,14,8,.16)' : 'rgba(120,230,170,.05)'; const a = rd() * TAU, l = 2 + rd() * 5; x.fillRect(rd() * W, rd() * W, Math.abs(Math.cos(a) * l) + 1, Math.abs(Math.sin(a) * l) + 1); }
    x.translate(c, c); x.globalCompositeOperation = 'lighter'; quang(x, 0, 0, c, k.am, .5); x.globalCompositeOperation = 'source-over';
    const v = (r, w, k) => { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r * m, 0, TAU); x.stroke(); };
    v(1.2, 5, '#c69a4e'); v(1.165, 1.6, '#c69a4e'); v(.76, 2, 'rgba(214,176,100,.55)');
    x.strokeStyle = 'rgba(224,188,112,.75)'; x.lineWidth = 2; if (!k.giai) for (let i = 0; i < 5; i++) x.strokeRect((-.5 + i * .25 - .115) * m, (-.06 - .16) * m, .23 * m, .32 * m);
    x.fillStyle = 'rgba(214,176,100,.8)'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${.13 * m}px Georgia,serif`; x.fillText(k.chu, 0, (k.giai ? .62 : .32) * m); x.font = `${.17 * m}px Georgia,serif`; x.fillText('♠', 0, (k.giai ? .82 : .52) * m);
    for (const b of bai) quang(x, b[0] * m + 5, b[1] * m + 8, .21 * m, '0,10,5', .55);
    for (const s of xep.concat(gom)) quang(x, s[0] * m + 6, s[1] * m + 10, (.14 + s[3] * .008) * m, '0,8,4', .85);
    const g = x.createRadialGradient(0, 0, 1.12 * m, 0, 0, RN * m); g.addColorStop(0, 'rgba(0,8,4,0)'); g.addColorStop(1, 'rgba(0,8,4,.75)'); x.fillStyle = g; x.fillRect(-c, -c, W, W);
  });
  const mNi = VL(0xffffff, {map: ni, roughness: 1, metalness: 0, envMapIntensity: .25});
  them(new THREE.CircleGeometry(RN, 72).rotateX(-Math.PI / 2).translate(0, .985, 0), mNi);
  const goBan = [tien([[1.35, .98], [1.37, 1.0], [1.5, 1.008], [1.52, .99]]), tien([[1.6, .9], [1.56, .78], [1.3, .7], [.5, .66], [.3, .6], [.24, .46], [.3, .3], [.52, .16], [.74, .1], [.78, .03]].reverse())]; goBan.forEach(g => ban('go', g));
  ban('da', tien([[1.5, .96], [1.5, 1.02], [1.53, 1.065], [1.6, 1.085], [1.68, 1.065], [1.72, 1.01], [1.715, .95], [1.66, .905], [1.58, .895]].reverse()), k.da);
  const vang = [vong(1.365, .011, 1.0), vong(1.505, .011, 1.012), vong(1.585, .02, .85), vong(.79, .028, .045, 56), vong(.27, .022, .47, 40)];
  for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; vang.push(new THREE.TorusGeometry(.05, .011, 8, 20).rotateX(Math.PI / 2).translate(Math.sin(a) * 1.435, 1.012, Math.cos(a) * 1.435)); }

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
  dem.forEach(g => ban('da', g, k.ghe)); vang.forEach(g => ban('vang', g, vangCo));

  them(mergeGeometries(bai.map(([x, z, r, o], i) => { const g = new THREE.BoxGeometry(o < 5 ? .205 : .178, .008, o < 5 ? .29 : .25), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, k >= 8 && k < 12 ? (o + uv.getX(k)) / 6 : (o + .03) / 6, k >= 8 && k < 12 ? uv.getY(k) : .01); return g.rotateY(r).translate(x, .991 + (i % 2) * .004, z); })), mBai);
    const chip = []; for (const [x, z, mau, n] of xep.concat(gom)) for (let j = 0; j < n; j++) chip.push(chipHinh(mau).rotateY(rd() * 6).translate(x + (rd() - .5) * .008, .987 + CH / 2 + j * CH, z + (rd() - .5) * .008));
    them(mergeGeometries(chip), mChip);
  };
  const HD = STATIONS[so('holdem')], SG = STATIONS[so('sng')], PO = STATIONS[so('pot')];
  dungBan(HD, {co: HD.co, ni: '#07402c', am: '84,150,96', chu: "HOLD'EM", da: 0x4a1220, ghe: 0x54162a}); await nhip();
  dungBan(SG, {co: SG.co, ni: '#0b2a63', am: '84,124,214', chu: 'SIT & GO', da: 0x101c3c, ghe: 0x14264f, giai: 1}); await nhip();
  { const mt = new THREE.Matrix4().makeScale(.62, .62, .62).setPosition(SG.x, .985 * SG.co - .92 * .62 + .02, SG.z); DUNG.board((vl, g, m, m2 = null) => kho.them(vl, g, so('sng'), m, mt, m2)); }      // cúp giữa bàn giải

  /* ---- 6. hũ Pot: hũ vàng tràn chip trên bục sơn mài ---- */
  { const A = (vl, g, m, m2 = null) => kho.them(vl, g, so('pot'), m, viTri(PO.x, 0, PO.z).scale(V(PO.co, PO.co, PO.co)), m2), chip = [];
    A('bong', tien([[0, 0], [1.12, 0], [1.12, .08], [1.0, .13], [.94, .3], [0, .3]]), 0x14101c); A('vang', vong(1.12, .024, .085)); A('vang', vong(.95, .02, .3));
    A('vang', tien([[0, .3], [.42, .3], [.44, .36], [.36, .42], [.5, .55], [.7, .8], [.76, 1.04], [.7, 1.26], [.56, 1.42], [.53, 1.5], [.62, 1.56], [.66, 1.6], [.62, 1.64], [.55, 1.62], [.5, 1.52], [.3, 1.46], [0, 1.45]]));
    A('bong', tien([[.715, .84], [.772, .95], [.775, 1.06], [.735, 1.2]]), 0x8e1230); A('vang', vong(.72, .018, .83)); A('vang', vong(.74, .018, 1.21));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; A('ngoc', cau(.045, Math.sin(a) * .785, 1.02, Math.cos(a) * .785, 10), i % 2 ? 0xffe2a0 : 0x35b98a); }
    for (const e of [-1, 1]) A('vang', ong([V(e * .6, 1.36, 0), V(e * .86, 1.42, 0), V(e * .95, 1.2, 0), V(e * .84, .98, 0), V(e * .74, .96, 0)], .045, 28));
    for (let i = 0; i < 110; i++) { const a = rd() * TAU, q = Math.sqrt(rd()) * .52, y = 1.56 + (1 - (q / .55) ** 2) * .36 * (.75 + rd() * .3); chip.push(chipHinh(Math.floor(rd() * 5)).scale(1.55, 1.55, 1.55).rotateX((rd() - .5) * 1.7).rotateZ((rd() - .5) * 1.7).translate(Math.sin(a) * q, y, Math.cos(a) * q)); }
    for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + rd() * .2, q = .82 + rd() * .1, n = 2 + Math.floor(rd() * 6), m = Math.floor(rd() * 5); if (Math.cos(a) < -.55) continue; for (let j = 0; j < n; j++) chip.push(chipHinh(m).scale(1.4, 1.4, 1.4).rotateY(rd() * 6).translate(Math.sin(a) * q, .32 + CH * .7 + j * CH * 1.4, Math.cos(a) * q)); }
    const m = new THREE.Mesh(mergeGeometries(chip), mChip); m.userData.dyn = true; m.position.set(PO.x, 0, PO.z); m.scale.setScalar(PO.co); scene.add(m); }
  await nhip();

  /* ---- 7. két chip, máy xèng, đồ vật chung, cây; gộp hết theo vật liệu ---- */
  const RIENG = {
    ket(A) {
      A('bong', hop(1.2, 1.14, .94, .07, 0, .64, 0, 3), 0x1b2136, 0x39456b); for (const x of [-.44, .44]) for (const z of [-.3, .3]) A('vang', tru(.08, .06, .1, x, .05, z));
      A('vang', hop(1.0, .94, .05, .03, 0, .64, .47)); A('bong', hop(.9, .84, .06, .03, 0, .64, .485), 0x20294a, 0x46558a);
      A('vang', new THREE.TorusGeometry(.25, .032, 10, 40).translate(0, .66, .56)); A('vang', cau(.075, 0, .66, .58)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; A('vang', tru(.016, .016, .3, 0, .15, 0, 8).rotateZ(a).translate(0, .66, .57)); A('ngoc', cau(.036, Math.sin(a) * .3, .66 + Math.cos(a) * .3, .57, 10), 0xe0355c); }
      for (const y of [.36, .92]) A('vang', tru(.045, .045, .17, -.5, y, .47, 14));
    },
    mini(A) {
      A('bong', hop(1.24, 1.0, .92, .07, 0, .5, 0, 3), 0x5c0f24, 0x9c1c3a); A('bong', hop(1.24, 1.24, .74, .08, 0, 1.56, -.08, 3), 0x7a1530, 0xb0234a); for (const y of [.08, 1.0, 2.14]) A('vang', hop(1.32, .07, 1.0 - (y > 1 ? .18 : 0), .03, 0, y, y > 1 ? -.08 : 0));
      A('vang', hop(1.08, .76, .05, .03, 0, 1.58, .29)); A('vang', hop(1.04, .05, .34, .02, 0, 1.06, .42)); for (let i = 0; i < 3; i++) A('ngoc', tru(.06, .07, .05, -.3 + i * .3, 1.11, .44), [0xe0355c, 0xffc24a, 0x35b98a][i]);
      A('bong', tien([[0, 2.17], [.52, 2.17], [.5, 2.3], [.36, 2.48], [0, 2.54]], 40), 0x14101c); A('vang', vong(.5, .025, 2.2, 40)); A('ngoc', new THREE.OctahedronGeometry(.17).translate(0, 2.68, 0), 0xffd873);
      A('vang', tru(.035, .035, .7, .74, 1.62, 0)); A('vang', tru(.07, .07, .16, .7, 1.28, 0)); A('ngoc', cau(.11, .74, 2.0, 0), 0xe0213f); A('bong', hop(.7, .22, .08, .03, 0, .45, .46), 0x14101c); A('vang', hop(.76, .04, .12, .015, 0, .32, .48));
    }
  };
  /* Hướng dẫn, Tình huống: khung tranh treo tường sau, có đèn rọi; Cài đặt: bánh răng trên bục nhỏ */
  const khung = (A, mau) => { A('vang', hop(1.16, 1.36, .1, .05, 0, 0, 0, 3)); A('nham', hop(1.02, 1.22, .04, .02, 0, 0, .045), mau); A('vang', hop(.6, .06, .16, .02, 0, .78, .12)); A('den', hop(.52, .03, .1, .01, 0, .74, .13), 0xffe2a0); };
  const bucNho = A => { A('bong', tien([[0, 0], [.44, 0], [.44, .06], [.34, .11], [.3, .34], [.36, .42], [0, .42]], 40), 0x14101c); A('vang', vong(.44, .016, .065, 40)); A('vang', vong(.355, .018, .42, 40)); };
  Object.assign(RIENG, {
    hdan(A) {                                                            // sách mở
      khung(A, 0x2c1140); const n = (e, g) => g.translate(e * .23, 0, 0).rotateY(-e * .22).translate(0, -.02, .16); A('da', hop(.96, .7, .04, .02, 0, -.02, .09), 0xb3172c);
      for (const e of [-1, 1]) { A('nham', n(e, hop(.45, .62, .05, .02, 0, 0, 0)), 0xfff3d8);
        for (let i = 0; i < 5; i++) A('nham', n(e, new THREE.BoxGeometry(i ? .32 : .2, i ? .026 : .05, .01).translate(0, .2 - i * .1, .03)), i ? 0x8c7a66 : 0xb3172c); }
      A('da', hop(.05, .34, .02, .006, .02, -.26, .2, 1), 0xf3bf66);
    },
    thuong(A) {                                                          // ba lá bài xòe và dấu hỏi
      khung(A, 0x0f3a2c); [-1, 1, 0].forEach((e, i) => { const n = g => g.translate(0, .3, 0).rotateZ(-e * .36).translate(0, -.34, .09 + i * .035); A('vang', n(hop(.5, .74, .03, .04, 0, 0, 0))); A('nham', n(hop(.46, .7, .035, .04, 0, 0, .004)), i < 2 ? 0x8e1230 : 0xfff3d8); });
      const q = g => g.scale(.95, .95, .95).translate(0, -.03, .22); A('da', q(ong([V(-.13, .14, 0), V(-.08, .25, 0), V(.06, .27, 0), V(.14, .16, 0), V(.09, .04, 0), V(0, -.04, 0), V(0, -.13, 0)], .042, 30)), 0xb3172c); A('da', q(cau(.055, 0, -.25, 0)), 0xb3172c);
    },
    caidat(A) {                                                          // bánh răng đồng, tim ruby
      bucNho(A); const s = new THREE.Shape(), N = 10; for (let i = 0; i < N * 4; i++) { const a = (i + .5) / (N * 4) * TAU, q = i % 4 < 2 ? .5 : .39; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); const lo = new THREE.Path(); lo.absarc(0, 0, .2, 0, TAU, true); s.holes.push(lo);
      const n = g => g.rotateX(-.25).translate(0, .94, 0); A('vang', n(new THREE.ExtrudeGeometry(s, {depth: .12, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 2, curveSegments: 24}).translate(0, 0, -.06)));
      A('bong', n(new THREE.TorusGeometry(.29, .035, 8, 40).translate(0, 0, .09)), 0x14101c); A('ngoc', n(cau(.17, 0, 0, .02, 18)), 0xe0355c);
    }
  });
  const TEN = {shop: ['shop', STATIONS[so('shop')].co], daily: ['daily', STATIONS[so('daily')].co], quest: ['events', STATIONS[so('quest')].co], rank: ['board', 1.5], banbe: ['friends', STATIONS[so('banbe')].co]};
  for (let i = 0; i < STATIONS.length; i++) { const s = STATIONS[i], c = TEN[s.id], f = c ? DUNG[c[0]] : RIENG[s.id]; if (!f) continue; const t = c ? c[1] : s.co || 1, mt = viTri(s.x, s.y || 0, s.z, s.rotY).scale(V(t, t, t)); f((vl, g, m, m2 = null) => kho.them(vl, g, i, m, mt, m2), rng(100 + i * 7)); await nhip(); }
  CAY.forEach(([x, z], i) => { const mt = viTri(x, 0, z, i * 1.7); cay((vl, g, m, m2 = null) => { kho.them(vl, g, STATIONS.length, m, mt, m2); }, rng(31 + i), i === 6 ? 1.1 : i > 3 ? 1.35 : 1); });
  await nhip(); kho.nuong(vat, scene); await nhip();

  /* ---- 8. phần chuyển động: đèn chùm xoay, sao trên hộp quà, màn hình máy xèng và bảng điểm danh ---- */
  let quangSang; const giauGuong = [motes], gan = (id, o, t = 1) => { const s = STATIONS[so(id)], g = new THREE.Group(); g.position.copy(s.pos); g.rotation.y = s.rotY; g.scale.setScalar(t); o.userData.dyn = true; g.add(o); scene.add(g); return o; };
  const chum = new THREE.Group(); chum.position.set(0, 5.0, -7.9); chum.scale.setScalar(1.12); scene.add(chum);
  { const kd = taoKho(), A = (vl, g, m, m2 = null) => kd.them(vl, g, STATIONS.length, m, null, m2);
    A('vang', vong(.85, .026, 0, 64)); A('vang', vong(.5, .02, .22, 48)); A('vang', tru(.02, .02, 3.6, 0, 2.0, 0, 8)); A('vang', cau(.09, 0, .3, 0));
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; A('vang', ong([V(0, .45, 0), V(Math.cos(a) * .5, .24, Math.sin(a) * .5), V(Math.cos(a) * .85, 0, Math.sin(a) * .85)], .012, 14)); }
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; A(i % 2 ? 'ngoc' : 'den', new THREE.OctahedronGeometry(.045).scale(.7, 1.9, .7).translate(Math.cos(a) * .85, -.12, Math.sin(a) * .85), i % 2 ? 0xe8f2ff : 0xffdf9c); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; A(i % 2 ? 'den' : 'ngoc', new THREE.OctahedronGeometry(.045).scale(.7, 1.9, .7).translate(Math.cos(a) * .5, .1, Math.sin(a) * .5), i % 2 ? 0xffdf9c : 0xe8f2ff); }
    kd.nuong(vat, chum); }
  const sao = gan('quest', new THREE.Mesh((() => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 5 * Math.PI + Math.PI / 2, q = i % 2 ? .12 : .27; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } sh.closePath(); return new THREE.ExtrudeGeometry(sh, {depth: .03, bevelEnabled: true, bevelSize: .03, bevelThickness: .06, bevelSegments: 1}).translate(0, 0, -.015); })(), VL(0xf0b550, {roughness: .16, metalness: 1, envMapIntensity: 1.5, emissive: 0x8a5510})), .95); sao.position.y = 2.4;
  const cX = document.createElement('canvas'); cX.width = 384; cX.height = 240; const tX = new THREE.CanvasTexture(cX); tX.colorSpace = THREE.SRGBColorSpace; tX.anisotropy = 4;
  const HINH = [['7', '#ff4a5e'], ['♠', '#2b2440'], ['♥', '#e0213f'], ['★', '#e79a1c'], ['♦', '#e0213f'], ['♣', '#1f6b46']];
  function veXeng(t) {                                                    // ba trục quay rồi dừng lần lượt, mỗi vòng 5 giây
    const x = cX.getContext('2d'), u = t % 5, vongT = Math.floor(t / 5); x.fillStyle = '#1a0a18'; x.fillRect(0, 0, 384, 240);
    for (let i = 0; i < 3; i++) { const dung = 1.4 + i * .7, q = u < dung ? (dung - u) * 7 : 0, o = (vongT * (3 + i) + i * 2 + q) % 6; x.save(); x.beginPath(); x.rect(14 + i * 122, 14, 112, 212); x.clip(); const g = x.createLinearGradient(0, 14, 0, 226); g.addColorStop(0, '#9a8a70'); g.addColorStop(.3, '#fff6df'); g.addColorStop(.7, '#fff6df'); g.addColorStop(1, '#9a8a70'); x.fillStyle = g; x.fillRect(14 + i * 122, 14, 112, 212);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 96px Georgia,serif'; for (let j = -1; j < 2; j++) { const h = HINH[((Math.floor(o) + j) % 6 + 6) % 6]; x.fillStyle = h[1]; x.fillText(h[0], 70 + i * 122, 124 + (j - (o % 1)) * 112); } x.restore(); }
    x.strokeStyle = 'rgba(224,33,63,.85)'; x.lineWidth = 5; x.beginPath(); x.moveTo(8, 120); x.lineTo(376, 120); x.stroke(); tX.needsUpdate = true;
  }
  veXeng(4.9); gan('mini', new THREE.Mesh(new THREE.PlaneGeometry(.98, .64), new THREE.MeshBasicMaterial({map: tX, toneMapped: false})), STATIONS[so('mini')].co || 1).position.set(0, 1.58, .325);
  const cN = document.createElement('canvas'); cN.width = 384; cN.height = 272; const tN = new THREE.CanvasTexture(cN); tN.colorSpace = THREE.SRGBColorSpace; tN.anisotropy = 4;
  function veNgay(da, cho) {                                              // da: số ngày đã nhận trong tuần quà, cho: hôm nay chưa nhận
    const x = cN.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 272); g.addColorStop(0, '#2a1036'); g.addColorStop(1, '#0d0a1c'); x.fillStyle = g; x.fillRect(0, 0, 384, 272);
    for (let i = 0; i < 7; i++) { const cx = i < 4 ? 60 + i * 88 : 104 + (i - 4) * 88, cy = i < 4 ? 84 : 186, r = 34, nay = cho && i === da; if (nay) quang(x, cx, cy, 62, '255,208,110', .9); x.fillStyle = i < da ? '#e2a93e' : nay ? '#fff0bd' : '#3a2c58'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = '#f3cf7a'; x.lineWidth = 3; x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 34px Georgia,serif'; x.fillStyle = i < da || nay ? '#3a1c04' : '#cdbbe8'; x.fillText(i < da ? '✓' : i + 1, cx, cy + 2); } tN.needsUpdate = true;
  }
  veNgay(0, true); gan('daily', new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.36), new THREE.MeshBasicMaterial({map: tN, toneMapped: false})), STATIONS[so('daily')].co).position.set(0, 2.6, .065);
  await nhip();

  /* quầng sáng mềm quanh món nổi bật: một lưới, một lệnh vẽ */
  { const ds = [['rank', 2.4, .1, 1.7, 0xffb84a, .3], ['quest', 2.3, .1, .7, 0xffb84a, .28], ['shop', 1.8, .1, 1.0, 0xffb84a, .16], ['mini', 1.6, .2, 1.3, 0xff4a6e, .2], ['pot', 1.8, .1, 1.5, 0xffb84a, .3], ['sng', 1.1, .1, 1.3, 0x5a8cff, .16], ['daily', 2.2, .1, 1.1, 0xc08aff, .14], ['banbe', .5, .1, 1.5, 0xffb86a, .08]];
    const gs = ds.map(([id, y, z, q, c, a]) => { const s = STATIONS[so(id)], g = new THREE.PlaneGeometry(q * 2, q * 2), m = new THREE.Color(c).multiplyScalar(a), n = new Float32Array(12); for (let i = 0; i < 4; i++) n.set([m.r, m.g, m.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(n, 3)); return g.rotateX(-.55).translate(s.x + s.face.x * z, y, s.z + s.face.z * z); });
    const m = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshBasicMaterial({map: anhVe(128, 128, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); quang(x, 64, 64, 64, '255,255,255', 1); }), vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false})); m.userData.dyn = true; m.renderOrder = 4; scene.add(m); giauGuong.push(m); quangSang = m; }

  /* ---- 9. đèn ---- */
  const den = new THREE.SpotLight(0xffe2b8, 38, 9, .62, .75, 1.5); den.position.set(P.x, 5.2, P.z + .5); den.target.position.set(P.x, .9, P.z);
  const ven = new THREE.DirectionalLight(0x8fa6ff, .8); ven.position.set(-3, 5, -8); const truoc = new THREE.DirectionalLight(0xffc9a0, 1.5); truoc.position.set(2.5, 6, 8);
  scene.add(den, den.target, ven, truoc, new THREE.HemisphereLight(0xffe2c0, 0x4a1a28, .7));
  motes.material.map = anhVe(32, 32, x => quang(x, 16, 16, 16, '255,255,255', 1)); motes.material.needsUpdate = true;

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
  let xeng = 0;
  return {veGuong, guong, env, veNgay, giau: o => giauGuong.push(o), sang(amt) { STATIONS.forEach((s, i) => { uHL.value[i] = (amt[s.id] || 0) * .8; }); },
    buoc(tt, yen, gan) { quangSang.visible = !gan; if (yen) return; uT.value = tt; chum.rotation.y = tt * .12; sao.rotation.y = tt * 1.1; sao.position.y = 2.4 + Math.sin(tt * 2.2) * .06; if (tt - xeng > .07) { xeng = tt; if (tt % 5 < 3) veXeng(tt); } }};
}
