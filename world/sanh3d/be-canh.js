/* SẢNH 3D — bể kính Bể Cảnh: vỏ bể ba dáng, nước, và cá thật của người chơi bơi bên trong.
 * Cá dùng đúng lưới và tranh của Reef (fish/game/ca-hinh.js, ca3d.js); cả đàn gộp MỘT lệnh vẽ: tranh dồn vào một ảnh ghép, chuyển động tính trong shader.
 * Dáng bể mua ở Shop Plaza (món tank-*, Shop ghi lpBeSanh). Soi thử một dáng: ?be=tru|cong|cau. */
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/addons/utils/BufferGeometryUtils.js';
import { TAU, tien, vong } from './do-vat.js?v=10';

/* rx, rz: nửa bề ngang, nửa bề sâu lòng bể; y0..y1: đáy và mặt kính; ho_: miệng để hở, thấy mặt nước; mu: độ vuông của mặt cắt (1 tròn, nhỏ hơn thì vuông hơn); ho(v): độ phình theo chiều cao 0..1 */
export const DANG = {
  tru:  {rx: 1.06, rz: 1.06, y0: .52, y1: 3.0, mu: 1, ho: () => 1},
  cong: {rx: 1.2, rz: .8, y0: .84, y1: 2.8, mu: .55, ho: () => 1, ho_: true},
  cau:  {rx: 1.24, rz: 1.24, y0: .62, y1: 2.84, mu: 1, ho_: true, ho: v => Math.sqrt(Math.max(.0, 1 - Math.pow(v * 1.82 - .94, 2)))}
};
const CO = {guppy: .5, neon: .42, goldfish: .56, betta: .6, angel: .6, koi: .82, discus: .62, arowana: .98};
const mu = (x, k) => Math.sign(x) * Math.pow(Math.abs(x), k);

/* mặt bao quanh theo dáng bể */
function vach(D, them = 0, y0 = D.y0, y1 = D.y1, na = 64, nv = 20) {
  const p = [], ix = [], uv = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= na; i++) { const y = y0 + (y1 - y0) * j / nv, h = D.ho((y - D.y0) / (D.y1 - D.y0)), a = i / na * TAU; p.push(mu(Math.sin(a), D.mu) * (D.rx * h + them), y, mu(Math.cos(a), D.mu) * (D.rz * h + them)); uv.push(i / na, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const mieng = (D, y, them = 0, h = 1) => { const s = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, x = mu(Math.cos(a), D.mu) * (D.rx * h + them), z = mu(Math.sin(a), D.mu) * (D.rz * h + them); s[i ? 'lineTo' : 'moveTo'](x, z); } return new THREE.ShapeGeometry(s, 8).rotateX(-Math.PI / 2).translate(0, y, 0); };
const vien = (D, y, r, them = 0, h = 1) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(48)].map((_, i) => { const a = i / 48 * TAU; return new THREE.Vector3(mu(Math.sin(a), D.mu) * (D.rx * h + them), y, mu(Math.cos(a), D.mu) * (D.rz * h + them)); }), true), 96, r, 8, true);
const khoi = (D, y0, y1, them) => [vach({...D, ho: () => 1}, them, y0, y1, 64, 1), mieng(D, y1, them)];

/* phần cứng: bệ, viền, nắp, đáy cát, đá, san hô, cỏ. Gộp chung vào kho đồ vật của phòng nên không thêm lệnh vẽ */
export function dungVo(A, rd, D, {sanHo, daNgam}) {
  const DEN = 0x14101c, ten = Object.keys(DANG).find(k => DANG[k] === D);
  if (ten === 'tru') {
    A('bong', tien([[0, 0], [1.2, 0], [1.2, .09], [1.1, .14], [1.08, .38], [1.14, .46], [1.14, .52], [0, .53]]), DEN);
    for (const [r, y, d] of [[1.2, .095, .022], [1.14, .49, .03]]) A('vang', vong(r, d, y, 64));
    A('vang', tien([[1.05, 2.98], [1.13, 2.98], [1.15, 3.03], [1.1, 3.1], [.9, 3.14], [0, 3.16]], 64)); A('bong', tien([[.9, 3.14], [.86, 3.18], [0, 3.2]], 48), DEN);
  } else if (ten === 'cong') {
    for (const g of khoi(D, .0, .1, .1)) A('bong', g, DEN); for (const g of khoi(D, .1, .76, .02)) A('bong', g, DEN); for (const g of khoi(D, .74, .84, .07)) A('vang', g);
    A('vang', vien(D, .1, .022, .09)); A('vang', vien(D, .68, .012, .025)); A('vang', vien(D, .2, .012, .025));
    for (let i = 0; i < 9; i++) { const x = (i - 4) * .25, z = D.rz * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / D.rx, 2 / D.mu)), D.mu / 2) + .025; A('vang', new THREE.BoxGeometry(.02, .44, .02).translate(x, .44, z)); }
    A('vang', vach(D, .045, 2.74, 2.86, 96, 1)); A('vang', vien(D, 2.86, .035, .03)); A('vang', vien(D, 2.74, .02, .045));
  } else {
    A('bong', tien([[0, 0], [.98, 0], [.98, .08], [.8, .15], [.5, .22], [.42, .36], [.56, .5], [0, .5]]), DEN); A('vang', vong(.98, .024, .085, 64)); A('vang', vong(.44, .03, .34, 40));
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, g = new THREE.SphereGeometry(1, 10, 10).scale(.27, .5, .05).translate(0, .42, 0).rotateX(.98).translate(0, .36, .3).rotateY(a); A('vang', g); }      // đài vỏ sò ôm đáy cầu
    const h = D.ho(.985); A('vang', vien(D, 2.8, .045, .0, h)); A('vang', vien(D, 2.88, .02, .05, h));
  }
  const hs = D.ho(.13), yc = D.y0 + (ten === 'cau' ? .22 : .06), X = D.rx * .8, Z = D.rz * .72;
  A('nham', mieng(D, yc, -.02, ten === 'cau' ? hs * .98 : 1), 0xd8c094);
  if (ten === 'cau') A('nham', vach(D, -.015, D.y0 + .02, yc, 48, 4), 0xcdb588);
  // cảnh dồn về phía sau và hai bên, chừa khoảng giữa cho cá
  daNgam(A, -X * .62, yc + .08, -Z * .6, .32, rd, 0x5a5670); daNgam(A, X * .66, yc + .08, -Z * .5, .26, rd); daNgam(A, X * .2, yc, -Z * .8, .2, rd, 0x57506c);
  sanHo(A, -X * .8, yc + .02, -Z * .1, .75, 0x9c2348, 0xff7d95, rd); sanHo(A, X * .82, yc + .02, -Z * .05, .62, 0xb8571c, 0xffb765, rd); sanHo(A, -X * .3, yc + .05, -Z * .85, .95, 0x5a2a94, 0xc48aff, rd); sanHo(A, X * .45, yc, Z * .55, .3, 0x137a72, 0x6ff0d8, rd);
  for (let i = 0; i < 12; i++) { const ben = i % 2 ? 1 : -1, x = ben * X * (.4 + rd() * .52), z = -Z * (.35 + rd() * .6), h = (D.y1 - D.y0) * (.3 + rd() * .34), g = new THREE.PlaneGeometry(.08, h, 1, 8).translate(0, h / 2, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setX(k, p.getX(k) * (1 - y / h * .8) + Math.sin(y * 5 + i) * .06); } g.computeVertexNormals(); A('la', g.rotateY(rd() - .5).translate(x, yc, z), 0x0e4a34, 0x59c878); }
}

/* lòng nước (mặt trong phía sau) và mặt kính phía trước */
const VN = 'varying vec3 vN, vV, vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = position; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }';
export function dungNuoc(D, uT, NHIEU) {
  const y = new THREE.Vector2(D.y0, D.y1 - D.y0), u = {uT, uY: {value: y}, uDuc: {value: 0}};
  const long = new THREE.Mesh(mergeGeometries([vach(D), mieng(D, D.y1 - .02, 0, D.ho(.99))].map(g => { g.deleteAttribute('uv'); return g; })), new THREE.ShaderMaterial({uniforms: u, side: THREE.BackSide, vertexShader: VN,
    fragmentShader: 'varying vec3 vN, vV, vP; uniform float uT, uDuc; uniform vec2 uY; ' + NHIEU + ` void main(){ float h = clamp((vP.y - uY.x) / uY.y, 0., 1.); vec3 c = mix(vec3(.004, .05, .12), vec3(.02, .30, .44), h * h);
      float tia = pow(max(0., sin(vP.x * 5. + vP.y * .9 + uT * .16) * .5 + .5), 5.) * smoothstep(.05, 1., h); c += vec3(.10, .42, .46) * tia * .55;
      c += vec3(.12, .5, .6) * gon(vec2(vP.x * 3.2, vP.y * 3.), uT * .5) * (.08 + h * .4); c = mix(c, vec3(.10, .17, .07), uDuc * .6); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`}));
  const mat = mieng(D, D.y1 - .05, 0, D.ho(.97)), bo = g => { g.deleteAttribute('uv'); return g; };
  const kinh = new THREE.Mesh(D.ho_ ? mergeGeometries([bo(vach(D, .02)), bo(mat)]) : vach(D, .02), new THREE.ShaderMaterial({uniforms: u, transparent: true, depthWrite: false, vertexShader: VN,
    fragmentShader: `varying vec3 vN, vV, vP; uniform float uDuc, uT; uniform vec2 uY; ` + NHIEU + ` void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.6), h = (vP.y - uY.x) / uY.y, g = atan(vP.x, vP.z);
      float s = smoothstep(.09, .0, abs(g + .62 + h * .1) - .03) * .20 + smoothstep(.04, .0, abs(g - .7 + h * .1) - .008) * .16; vec3 c = mix(vec3(.05, .35, .5), vec3(.65, .95, 1.), f); c = mix(c, vec3(.2, .3, .1), uDuc * .5);
      float al = .03 + f * .55 + s + uDuc * .22;
      if (vN.y > .9) { float g2 = gon(vP.xz * 3.4, uT * .6); c = vec3(.25, .72, .85) + g2 * .9; s = 0.; al = .16 + g2 * .5; }
      gl_FragColor = vec4(c + s, al);
      #include <colorspace_fragment>
    }`}));
  kinh.renderOrder = 3; return {long, kinh, u};
}

/* ---------- đàn cá: một lưới, một ảnh ghép, một lệnh vẽ ---------- */
const TOI_DA = 8, O = [512, 256];
const nap = src => new Promise((ok, loi) => { const s = document.createElement('script'); s.src = new URL(src, import.meta.url).href; s.onload = ok; s.onerror = loi; document.head.appendChild(s); });
/* uVt: chỗ, hướng · uDg: cỡ, pha, biên, cong thân · uNet: màu, sóng, mềm, ngóc · uTuoi: vây dài, rực, trầm, bạc. Sóng chạy từ đầu tới đuôi, thân cong theo khúc quay */
const VERT = `
attribute vec3 aN; attribute vec4 aF; attribute float aC;
uniform vec4 uVt[${TOI_DA}], uDg[${TOI_DA}], uNet[${TOI_DA}], uTuoi[${TOI_DA}];
varying vec2 vUv; varying vec3 vN, vW; varying float vKind, vRim, vC; varying vec4 vTuoi;
void main(){
  int c = int(aC + .5); vec4 vt = uVt[c], dg = uDg[c], net = uNet[c]; vTuoi = uTuoi[c]; vC = net.x;
  vec3 p = position, n = aN; float k = aF.x, vay = vTuoi.x;
  if (k > .5 && k < 1.5) { p.y *= 1. + (vay - 1.) * aF.w * 1.2; p.x += smoothstep(.6, .8, p.x) * aF.w * (vay - 1.) * .34; }
  if (k > 1.5) { float q = .5 + .4 * sin(dg.y * .8 - aF.y * 7.); p.z += aF.z * aF.y * sin(q) * vay; p.y += aF.y * .3 * (1. - cos(q)); n = normalize(vec3(-.2, sin(q) * .8, aF.z * cos(q))); }
  float s = clamp(p.x, 0., 1.2), pha = dg.y - s * net.y, bien = dg.z * (.012 + .15 * pow(s, 1.7));
  float z = p.z + bien * sin(pha) + dg.w * s * s * .42, doc = dg.z * .25 * s * cos(pha) + dg.w * s * .84;
  if (k > .5 && k < 1.5) z += aF.w * net.z * (.05 * sin(pha - abs(p.y) * 9.) + .012 * sin(dg.y * .5 + p.y * 30.));
  vec3 q = vec3(.4 - p.x, p.y, z); n = normalize(vec3(-n.x + n.z * doc, n.y, n.z));
  float a = cos(net.w), b = sin(net.w); q.xy = vec2(q.x * a - q.y * b, q.x * b + q.y * a);
  float e = cos(vt.w), g = sin(vt.w); q = vec3(q.x * e + q.z * g, q.y, -q.x * g + q.z * e); n = vec3(n.x * e + n.z * g, n.y, -n.x * g + n.z * e);
  vec4 w = modelMatrix * vec4(vt.xyz + q * dg.x, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); vUv = uv; vKind = k; vRim = aF.w;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = `
uniform sampler2D uAnh; uniform float uT; varying vec2 vUv; varying vec3 vN, vW; varying float vKind, vRim, vC; varying vec4 vTuoi;
vec3 pal(float h){ return .56 + .44 * cos(6.2832 * (h + vec3(0., .33, .67))); }
void main(){
  bool than = vKind < .5; vec4 tx = texture2D(uAnh, vUv); float a = than ? 1. : tx.a; if (a < .28) discard;
  vec3 col = tx.rgb / max(tx.a, .05), n = normalize(vN), V = normalize(cameraPosition - vW); if (dot(n, V) < 0.) n = -n;
  float lum = dot(col, vec3(.3, .55, .15)), fr = pow(1. - max(dot(n, V), 0.), 2.4);
  if (vC > .5 && vC < 1.5) col = mix(vec3(.5, .6, .72), vec3(1.05, 1.07, 1.1), smoothstep(-.35, .75, n.y + .35 * (lum - .5))) * (.66 + .55 * lum);
  else if (vC > 1.5 && vC < 2.5) { col = mix(vec3(.10, .50, .68), vec3(.78, 1., 1.), lum) + vec3(.45, .95, 1.) * fr * .8; }
  else if (vC > 2.5 && vC < 3.5) col += vec3(.95, .62, .16) * pow(max(n.y, 0.), 2.) * .3;
  else if (vC > 3.5) { vec3 cv = pal(n.x * .55 + n.y * .4 + vUv.x * 2. + uT * .05) * (.62 + .8 * lum); col = mix(col, cv, .5) + cv * fr * .4; }
  float g = dot(col, vec3(.3, .55, .15)); col = max(vec3(0.), mix(vec3(g), col, vTuoi.y)); col = pow(col, vec3(1. + vTuoi.z * .45)); col = mix(col, vec3(g * .55 + .42) * vec3(.93, .97, 1.03), vTuoi.w * (than ? .5 : .35 + .65 * vRim));
  vec3 L = normalize(vec3(.15, .9, .45)); float d = clamp(dot(n, L) * .5 + .5, 0., 1.), sp = pow(max(dot(n, normalize(L + V)), 0.), 26.);
  vec3 o = col * mix(vec3(.42, .60, .72), vec3(1.22, 1.18, 1.1), d) + sp * (than ? .35 : .1) + fr * vec3(.10, .24, .28);
  gl_FragColor = vec4(min(o, 1.), than ? 1. : min(1., a * 1.1));
}`;
/* tuổi 0..1 → cỡ, vây dài, độ rực, độ trầm, độ bạc, nhanh nhẹn. Dùng chung công thức với Reef (ReefFish.tuoi) */
export async function dungDan({uT, giau}) {
  if (!window.REEF_HINH) await nap('../fish/game/ca-hinh.js?v=1'); if (!window.ReefFish) await nap('../fish/game/ca3d.js?v=5');
  const R = window.ReefFish, VI = {normal: 0, silver: 1, crystal: 2, gold: 3, rainbow: 4};
  let cha = null, D = null, day = 0, dai = 0;
  function doi(g, d) { cha = g; D = d; day = D.y0 + (D.y1 - D.y0) * .24; dai = (D.y1 - D.y0) * (D.ho_ ? .5 : .42); if (luoi) cha.add(luoi); }      // dời cả đàn sang bể khác
  const v4 = () => [...Array(TOI_DA)].map(() => new THREE.Vector4()), u = {uT, uAnh: {value: null}, uVt: {value: v4()}, uDg: {value: v4()}, uNet: {value: v4()}, uTuoi: {value: v4()}};
  const vl = new THREE.ShaderMaterial({uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true}); let luoi = null, con = [];
  async function dat(ds) {
    ds = ds.slice(0, TOI_DA); const c = document.createElement('canvas'); c.width = O[0] * 2; c.height = O[1] * Math.max(1, Math.ceil(ds.length / 2)); const x = c.getContext('2d'), gs = [];
    await Promise.all(ds.map(async (f, i) => {
      const im = new Image(); im.src = new URL('../fish/sprites/hd/' + f.sp + '-' + (f.v === 'gold' || f.v === 'rainbow' ? f.v : 'normal') + '.webp', import.meta.url).href; await im.decode(); x.drawImage(im, (i % 2) * O[0], (i >> 1) * O[1], O[0], O[1]);
      const m = R.mesh(window.REEF_HINH[f.sp]), b = new THREE.InterleavedBuffer(m.v, 12), n = m.v.length / 12, g = new THREE.BufferGeometry(), lay = (o, k) => { const a = new Float32Array(n * k); for (let j = 0; j < n; j++) for (let q = 0; q < k; q++) a[j * k + q] = m.v[j * 12 + o + q]; return new THREE.BufferAttribute(a, k); };
      g.setAttribute('position', lay(0, 3)); g.setAttribute('aN', lay(3, 3)); const uv = lay(6, 2); for (let j = 0; j < n; j++) uv.setXY(j, (uv.getX(j) + i % 2) / 2, 1 - (uv.getY(j) + (i >> 1)) * O[1] / c.height); g.setAttribute('uv', uv);
      g.setAttribute('aF', lay(8, 4)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(n).fill(i), 1)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(m.i), 1)); gs[i] = g;
    }));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; if (u.uAnh.value) u.uAnh.value.dispose(); u.uAnh.value = t;
    if (luoi) { giau.splice(giau.indexOf(luoi), 1); luoi.removeFromParent(); luoi.geometry.dispose(); luoi = null; } if (!gs.length) { con = []; return null; }
    luoi = new THREE.Mesh(mergeGeometries(gs), vl); luoi.frustumCulled = false; luoi.userData.dyn = true; luoi.renderOrder = 2; cha.add(luoi); giau.push(luoi);
    con = ds.map((f, i) => { const T = R.tuoi(f.tuoi === undefined ? .4 : f.tuoi), N = R.TINH[f.sp];
      u.uTuoi.value[i].set(T.vay, T.ruc, T.tram, T.bac); u.uNet.value[i].set(VI[f.v] || 0, N.song, N.mem, 0);
      return {i, N, T, co: (CO[f.sp] || .5) * T.co * (f.nho || 1), pha: i * 2.4, w: i / ds.length * TAU + .6, uot: f.buon || 0, tang: ds.length < 2 ? .6 : ds.length < 5 ? .3 + .7 * i / (ds.length - 1) : ((i * 3) % ds.length) / (ds.length - 1), huong: i % 2 ? -1 : 1, yaw: null, ph: i, x: 0, y: 0, z: 0}; });
    return luoi;
  }
  /* mỗi con một vòng bơi dẹt, tầng nước riêng; gần kính thì quay ngang cho người xem thấy trọn thân. Người chơi bước lại gần (nhin) thì cá bơi chậm lại, nghiêng mặt ra kính nhìn */
  let ngo = 0;
  function buoc(tt, dt, nhin) {
    ngo += ((nhin ? 1 : 0) - ngo) * Math.min(1, dt * 2.4);
    for (const f of con) {
      const v = f.T.nhanh * (1 - .3 * f.uot), W = f.w += f.huong * dt * (.22 + .07 * f.N.nhip) * v * (1 - .85 * ngo), ho = D.ho(.24 + .5 * f.tang), bx = Math.max(.1, D.rx * ho * .93 - f.co * .5), bz = Math.max(.05, D.rz * ho * .8 - f.co * .22);
      const x = Math.sin(W) * bx * (1 - .5 * ngo), z = Math.cos(W) * bz * .8 + .06, y = day + f.tang * dai + Math.sin(tt * .5 + f.pha) * .07, dx = Math.cos(W) * bx * f.huong, dz = -Math.sin(W) * bz * .8 * f.huong;
      let h = Math.atan2(-dz, dx); if (ngo > .02) { const m = dx < 0 ? -Math.PI / 2 - .75 : -Math.PI / 2 + .75; let q = m - h; q -= Math.round(q / TAU) * TAU; h += q * ngo; } if (f.yaw === null) f.yaw = h; let e = h - f.yaw; e -= Math.round(e / TAU) * TAU; const q = Math.min(1, dt * 3.2); f.yaw += e * q;
      f.ph += dt * (4.2 + 3 * v) * f.N.nhip; u.uVt.value[f.i].set(x, y, z, f.yaw); u.uDg.value[f.i].set(f.co, f.ph, f.N.bien * (.5 + .3 * v), Math.max(-.7, Math.min(.7, -e * 1.1))); u.uNet.value[f.i].w = Math.sin(tt * .5 + f.pha + 1.5) * .08;
    }
  }
  return {dat, doi, buoc, so: () => con.length};
}
/* bể chưa có cá: bốn con cá bạc nhỏ, để bể không trống mà cũng không nhầm với cá của mình */
export const TRONG = [0, 1, 2, 3].map(() => ({sp: 'neon', v: 'silver', tuoi: .05, nho: .72}));
/* đàn mẫu để soi thử (?beca=mau) */
export const MAU = [{sp: 'koi', v: 'normal', tuoi: .45}, {sp: 'goldfish', v: 'gold', tuoi: .5}, {sp: 'betta', v: 'normal', tuoi: .4}, {sp: 'discus', v: 'rainbow', tuoi: .7}, {sp: 'angel', v: 'normal', tuoi: .3}, {sp: 'arowana', v: 'gold', tuoi: .97}, {sp: 'guppy', v: 'crystal', tuoi: .4}, {sp: 'neon', v: 'normal', tuoi: .4}];
