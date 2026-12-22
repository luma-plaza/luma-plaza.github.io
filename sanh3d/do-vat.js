/* SẢNH 3D — đồ vật từng khu, dựng bằng mã. Mọi khối tĩnh gộp theo VẬT LIỆU (kho.nuong) nên cả phòng chỉ vài lệnh vẽ.
 * Mỗi đỉnh mang màu riêng (color) và số thứ tự khu (aK) để làm sáng đúng món đang chạm. Mặt trước mỗi món = +z cục bộ. */
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/addons/utils/BufferGeometryUtils.js';

export const TAU = Math.PI * 2;
export function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
export function anhVe(w, h, ve, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t;
}
export function quang(x, cx, cy, r, mau, a) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${mau},${a})`); g.addColorStop(.55, `rgba(${mau},${a * .45})`); g.addColorStop(1, `rgba(${mau},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }

/* ---------- khối cơ bản ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const tien = (d, seg = 48) => new THREE.LatheGeometry(d.map(p => new THREE.Vector2(p[0], p[1])), seg);                 // vật tiện tròn: ghi điểm từ DƯỚI LÊN ở mặt ngoài
export const vong = (R, r, y, seg = 48) => new THREE.TorusGeometry(R, r, 8, seg).rotateX(Math.PI / 2).translate(0, y, 0);
const tru = (r1, r2, h, x, y, z, seg = 16) => new THREE.CylinderGeometry(r1, r2, h, seg).translate(x, y, z);
const cau = (r, x, y, z, s = 14) => new THREE.SphereGeometry(r, s, Math.ceil(s * .7)).translate(x, y, z);
const ong = (pts, r, seg = 24, kin = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, kin), seg, r, 7, kin);
function hop(w, h, d, r = .05, x = 0, y = 0, z = 0, n = 2) {        // hộp bo cạnh
  const g = new THREE.BoxGeometry(1, 1, 1, n * 2 + 1, n * 2 + 1, n * 2 + 1), p = g.attributes.position, m = g.attributes.normal, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)]; v.normalize(); m.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, s[0] * (w / 2 - r) + v.x * r, s[1] * (h / 2 - r) + v.y * r, s[2] * (d / 2 - r) + v.z * r); }
  return g.translate(x, y, z);
}
const dun = (shape, depth, bevel = .02, cs = 12) => new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: cs});

/* ---------- kho gộp ---------- */
export function taoKho() {
  const ro = {};
  const them = (vl, geo, k, mau = 0xffffff, mt = null, mau2 = null) => {       // mau2: đổ màu từ thấp (mau) lên cao (mau2)
    if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
    for (const a of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) geo.deleteAttribute(a);
    const n = geo.attributes.position.count;
    if (!geo.attributes.color) {
      const c = new THREE.Color(mau), c2 = mau2 === null ? c : new THREE.Color(mau2), a = new Float32Array(n * 3), p = geo.attributes.position; geo.computeBoundingBox(); const b = geo.boundingBox, h = b.max.y - b.min.y || 1;
      for (let i = 0; i < n; i++) { const u = (p.getY(i) - b.min.y) / h; a[i * 3] = c.r + (c2.r - c.r) * u; a[i * 3 + 1] = c.g + (c2.g - c.g) * u; a[i * 3 + 2] = c.b + (c2.b - c.b) * u; }
      geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    geo.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n).fill(k), 1));
    if (mt) geo.applyMatrix4(mt); geo.morphAttributes = {}; geo.clearGroups(); (ro[vl] = ro[vl] || []).push(geo);
  };
  return {them, nuong(VL, cha) { return Object.keys(ro).map(k => { const m = new THREE.Mesh(mergeGeometries(ro[k]), VL[k]); m.userData.dyn = true; m.name = 'gop-' + k; cha.add(m); return m; }); }};
}

/* ---------- chi tiết dùng lại ---------- */
function sanHo(A, x, y, z, h, mau, mau2, rd) {
  const canh = (p, d, l, r, sau) => {
    const q = p.clone().addScaledVector(d, l), g = new THREE.CylinderGeometry(r * .72, r, l, 6).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)).translate(p.x, p.y, p.z); A('bong', g, mau, mau2);
    if (!sau) return A('bong', cau(r * 1.05, q.x, q.y, q.z, 6), mau2);
    for (let i = 0; i < 2 + (rd() < .45); i++) canh(q, d.clone().add(V((rd() - .5) * 1.5, .15, (rd() - .5) * 1.5)).normalize(), l * (.62 + rd() * .2), r * .72, sau - 1);
  };
  canh(V(x, y, z), V((rd() - .5) * .3, 1, (rd() - .5) * .3).normalize(), h * .4, h * .075, 2);
}
function daNgam(A, x, y, z, r, rd, mau = 0x4a4660) {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, h = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); const s = h[k] || (h[k] = .75 + rd() * .5); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * .7, p.getZ(i) * s); }
  g.computeVertexNormals(); A('nham', g.translate(x, y, z), mau);
}
function be(A, r, h, r2 = r * .8) {                                 // bệ sơn mài đen viền vàng
  A('bong', tien([[0, .0], [r * 1.12, 0], [r * 1.12, .07], [r, .1], [r2, .17], [r2 * .9, h * .5], [r2, h - .13], [r * 1.02, h - .06], [r * 1.02, h], [0, h]]), 0x14101c);
  A('vang', vong(r * 1.12, .018, .075)); A('vang', vong(r2 * .99, .014, .18)); A('vang', vong(r2 * .99, .014, h - .14)); A('vang', vong(r * 1.02, .02, h - .02));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; A('vang', hop(.018, h - .44, .02, .006, 0, h * .5, r2 * .905, 1).rotateY(a)); }
}
function ngoiSao(R, r, n = 5) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; }

/* ---------- từng khu: A(vật liệu, khối, màu, màu trên) đã gắn sẵn vị trí khu ---------- */
export const DUNG = {
  reef(A, rd) {
    A('bong', tien([[0, 0], [1.12, 0], [1.12, .08], [1.04, .12], [1.0, .3], [1.04, .4], [1.04, .46], [.9, .47]]), 0x14101c);
    for (const [r, y, d] of [[1.12, .085, .022], [1.05, .43, .03], [1.0, .2, .012]]) A('vang', vong(r, d, y, 64));
    A('vang', tien([[.9, 2.8], [1.0, 2.8], [1.04, 2.84], [1.02, 2.93], [.93, 2.99], [.9, 3.06], [.7, 3.1], [0, 3.13]], 64)); A('bong', tien([[.72, 3.105], [.7, 3.15], [0, 3.17]], 48), 0x14101c);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52; A('vang', tru(.02, .02, 2.36, Math.sin(a) * .95, 1.63, Math.cos(a) * .95, 8)); }
    const cat = new THREE.CircleGeometry(.89, 40, 0, TAU).rotateX(-Math.PI / 2).translate(0, .5, 0); A('nham', tien([[.89, .5], [.75, .55], [.45, .62], [.2, .6], [0, .64]], 40), 0xcdb588); A('nham', cat, 0xcdb588);
    daNgam(A, -.35, .7, -.25, .32, rd); daNgam(A, .1, .68, -.42, .4, rd, 0x57506c); daNgam(A, .5, .62, -.1, .2, rd);
    sanHo(A, -.42, .62, .22, .95, 0x9c2348, 0xff7d95, rd); sanHo(A, .45, .6, .2, .8, 0xb8571c, 0xffb765, rd); sanHo(A, .05, .8, -.35, 1.15, 0x5a2a94, 0xc48aff, rd); sanHo(A, .02, .58, .52, .5, 0x137a72, 0x6ff0d8, rd); sanHo(A, -.6, .58, -.2, .7, 0xb8571c, 0xffc98a, rd);
    for (let i = 0; i < 9; i++) { const a = 2.2 + i * .45, h = .9 + rd() * .8, x = Math.sin(a) * .62, z = Math.cos(a) * .62, g = new THREE.PlaneGeometry(.075, h, 1, 8).translate(0, h / 2, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setX(k, p.getX(k) * (1 - y / h * .8) + Math.sin(y * 5 + i) * .06); } g.computeVertexNormals(); A('la', g.rotateY(a).translate(x, .55, z), 0x0e4a34, 0x59c878); }
  },
  blocks(A) {
    const W = 1.22, P = [[-.48, .06], [.5, .06], [.5, .68], [.84, .82], [.84, .9], [.47, .98], [.47, 2.28], [.62, 2.36], [.62, 2.66], [-.36, 2.7], [-.48, 2.5]], s = new THREE.Shape(P.map(p => new THREE.Vector2(p[0], p[1])));
    const xoay = g => g.rotateY(-Math.PI / 2);                         // hình cắt nằm trên mặt (z, y) → đùn ngang
    A('bong', xoay(dun(s, W, .025).translate(0, 0, -W / 2)), 0x1c0f33);
    for (const x of [-W / 2 - .025, W / 2 + .025]) A('vang', ong(P.map(p => V(x, p[1], p[0])).flatMap((p, i, a) => [p, p.clone().lerp(a[(i + 1) % a.length], .04), p.clone().lerp(a[(i + 1) % a.length], .96)]), .02, 160, true));
    for (const x of [-W / 2 - .032, W / 2 + .032]) for (let i = 0; i < 3; i++) A('den', hop(.012, 1.3 - i * .25, .03, .005, x, 1.5, -.3 + i * .12, 1), [0x9a4dff, 0x38b8ff, 0xff5fa8][i]);
    A('vang', hop(1.06, .05, .05, .02, 0, 2.27, .49)); A('vang', hop(1.06, .05, .05, .02, 0, .84 + .12, .51)); for (const x of [-.51, .51]) A('vang', hop(.05, 1.32, .05, .02, x, 1.61, .49));
    A('vang', tru(.05, .06, .03, -.33, .94, .66)); A('vang', tru(.014, .014, .16, -.33, 1.0, .66, 8)); A('bong', cau(.055, -.33, 1.1, .66), 0xd81f3c);
    [0xff4d6a, 0xffc23d, 0x3fd0ff].forEach((c, i) => { A('vang', tru(.062, .066, .03, .02 + i * .17, .93, .68 - i * .02)); A('den', tru(.045, .05, .045, .02 + i * .17, .945, .68 - i * .02), c); });
    A('vang', hop(1.3, .07, 1.06, .02, 0, .035, .0));
    [[-.27, 0], [0, 0], [.27, 0], [0, .27]].forEach(([x, y], i) => { A('bong', hop(.255, .255, .255, .045, x, 2.86 + y, .05), 0x18b8a8, 0x7dffe9); });    // khối chữ T ngọc trên nóc
  },
  runner(A, rd) {
    A('vang', new THREE.TorusGeometry(1.27, .11, 14, 72).translate(0, 1.5, 0)); A('bong', new THREE.TorusGeometry(1.45, .13, 14, 72).translate(0, 1.5, -.06), 0x0c2438); A('vang', new THREE.TorusGeometry(1.6, .035, 8, 72).translate(0, 1.5, -.02));
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; if (Math.sin(a) > -.85) A(i % 2 ? 'vang' : 'ngoc', cau(i % 2 ? .035 : .055, Math.cos(a) * 1.45, 1.5 + Math.sin(a) * 1.45, .08, 10), i % 2 ? 0xffffff : 0xf4ecff); }
    for (let i = -3; i <= 3; i++) { const a = i * .24; A('vang', new THREE.ConeGeometry(.085, .56, 10).translate(0, .28, 0).scale(1, 1, .5).rotateZ(-a).translate(Math.sin(a) * .06, 3.02, .02)); } A('ngoc', cau(.11, 0, 3.05, .1, 16), 0xf4ecff);   // vỏ sò trên đỉnh
    for (const [r, y, h] of [[2.0, .08, .16], [1.72, .23, .14]]) { A('bong', new THREE.CylinderGeometry(r, r + .03, h, 56, 1, false, -Math.PI / 2, Math.PI).translate(0, y, -.35), 0x1a1622); A('vang', new THREE.TorusGeometry(r + .01, .016, 6, 48, Math.PI).rotateX(Math.PI / 2).translate(0, y + h / 2 - .01, -.35)); }
    for (const x of [-1, 1]) { daNgam(A, x * 1.6, .35, .1, .3, rd, 0x33405c); daNgam(A, x * 1.9, .25, -.15, .3, rd, 0x2a3650); sanHo(A, x * 1.55, .45, .12, .9, 0x9c2348, 0xff8da0, rd); sanHo(A, x * 1.88, .35, .0, .75, 0x137a72, 0x7ff5df, rd); sanHo(A, x * 1.32, .3, .3, .5, 0xb8571c, 0xffc07a, rd); }
    for (const x of [-2.75, 2.75]) { be((v, g, m, n) => A(v, g.translate(x, 0, .35), m, n), .27, .9); A('vang', tien([[0, .9], [.13, .9], [.1, .96], [.2, 1.1], [.29, 1.32], [.27, 1.5], [.13, 1.64], [.12, 1.7], [.2, 1.78]], 32).translate(x, 0, .35)); }
  },
  vault(A, rd) {
    A('bong', hop(1.56, 1.66, 1.1, .07, 0, .95, 0, 3), 0x17141f); for (const x of [-.6, .6]) for (const z of [-.38, .38]) A('vang', tien([[0, 0], [.1, 0], [.12, .04], [.08, .12], [0, .12]], 16).translate(x, 0, z));
    for (const y of [.17, 1.73]) A('vang', hop(1.6, .06, 1.14, .025, 0, y, 0)); for (const x of [-.75, .75]) for (const z of [-.52, .52]) A('vang', hop(.07, 1.52, .07, .025, x, .95, z));
    const cua = (v, g, m) => A(v, g.rotateX(Math.PI / 2).translate(0, .95, .54), m);
    cua('vang', tien([[.62, 0], [.62, .05], [.58, .08], [.5, .08], [.48, .05]], 56)); cua('bong', tien([[.5, .04], [.46, .1], [.3, .12], [0, .12]], 48), 0x2a2432); cua('vang', vong(.36, .012, .115, 48));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cua('vang', tru(.028, .034, .05, Math.cos(a) * .55, .1, Math.sin(a) * .55, 10)); }
    cua('vang', tru(.075, .09, .12, 0, .17, 0, 20)); cua('vang', vong(.25, .024, .2, 40)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; cua('vang', tru(.016, .016, .25, 0, .125, 0, 8).rotateZ(-Math.PI / 2).rotateY(a).translate(0, .2, 0)); cua('vang', cau(.036, Math.cos(a) * .26, .2, Math.sin(a) * .26, 10)); }
    const thoi = (x, y, z, r) => A('vang', new THREE.CylinderGeometry(.075, .105, .09, 4, 1).rotateY(Math.PI / 4).scale(1.9, 1, 1).rotateY(r).translate(x, y, z));
    for (let i = 0; i < 4; i++) thoi(-.42 + i * .28, 1.83, .1, Math.PI / 2 + (rd() - .5) * .12); for (let i = 0; i < 3; i++) thoi(-.28 + i * .28, 1.92, .1, Math.PI / 2 + (rd() - .5) * .12); for (let i = 0; i < 2; i++) thoi(-.14 + i * .28, 2.01, .1, Math.PI / 2);
    for (const [x, z, n] of [[-.98, .5, 7], [-1.14, .28, 4], [-.86, .74, 4], [-1.12, .72, 2]]) for (let j = 0; j < n; j++) A('vang', tru(.115, .115, .034, x + (rd() - .5) * .025, .02 + j * .038, z + (rd() - .5) * .025, 22));
  },
  daily(A) {
    A('bong', hop(2.06, 1.5, .1, .04, 0, 2.6, 0), 0x14101c); for (const y of [1.88, 3.32]) A('vang', hop(2.12, .07, .15, .03, 0, y, .01)); for (const x of [-1.03, 1.03]) A('vang', hop(.07, 1.5, .15, .03, x, 2.6, .01));
    for (const x of [-1.03, 1.03]) for (const y of [1.88, 3.32]) A('vang', cau(.065, x, y, .05)); for (let i = -2; i <= 2; i++) A('vang', hop(.05, .3 - Math.abs(i) * .05, .06, .015, 0, .18, 0, 1).rotateZ(-i * .4).translate(0, 3.32, .02)); A('ngoc', cau(.08, 0, 3.4, .07), 0xf4ecff);
    A('vang', tru(.045, .06, 1.8, 0, .95, -.02, 16)); A('vang', cau(.09, 0, 1.15, -.02)); A('bong', tien([[0, 0], [.42, 0], [.42, .05], [.3, .09], [.1, .16], [0, .16]], 36), 0x14101c); A('vang', vong(.42, .016, .055, 36));
  },
  friends(A, rd) {
    const M1 = 0x5b1230, M2 = 0x701a3e;
    A('da', hop(2.3, .26, .95, .06, 0, .27, 0), M1); for (let i = -1; i <= 1; i++) A('da', hop(.64, .2, .8, .07, i * .645, .5, .07, 3), M2);
    A('da', hop(2.3, .74, .24, .09, 0, .74, -.42, 3), M1); A('da', new THREE.CylinderGeometry(.135, .135, 2.34, 18).rotateZ(Math.PI / 2).translate(0, 1.08, -.46), M2);
    for (const x of [-1.12, 1.12]) { A('da', hop(.24, .56, .98, .08, x, .44, 0, 3), M1); A('da', new THREE.CylinderGeometry(.15, .15, .98, 18).rotateX(Math.PI / 2).translate(x, .74, .0), M2); A('vang', new THREE.TorusGeometry(.1, .012, 6, 24).translate(x, .74, .495)); A('vang', cau(.028, x, .74, .495, 10)); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8 - r; i++) A('vang', cau(.02, -.91 + i * .26 + r * .13, .92 - r * .17, -.295, 8));
    for (const x of [-1.05, 1.05]) for (const z of [-.4, .4]) A('vang', tru(.05, .03, .15, x, .075, z, 12));
    for (const [x, r, c] of [[-.72, .3, 0xc79a45], [.74, -.3, 0xc79a45], [.42, -.12, 0x1f3f78]]) A('da', hop(.4, .38, .15, .07, 0, 0, 0, 3).rotateZ(r * .8).rotateX(-.28).translate(x, .8, -.17), c);
    const b = g => g.translate(1.85, 0, .5);                          // bàn nước, chai sâm-panh, hai ly
    A('vang', b(tien([[0, 0], [.24, 0], [.24, .02], [.05, .06], [.035, .1], [.035, .5], [.1, .54]], 28))); A('bong', b(tien([[0, .54], [.4, .54], [.42, .56], [.4, .585], [0, .585]], 40)), 0x18141f); A('vang', b(vong(.415, .014, .56, 40)));
    A('vang', b(tien([[0, .59], [.1, .59], [.14, .76], [.15, .8]], 24).translate(-.08, 0, -.06))); A('bong', b(tien([[0, .64], [.055, .64], [.055, .84], [.022, .94], [.02, 1.02], [0, 1.02]], 16).translate(-.08, 0, -.06)), 0x0d4a2c); A('vang', b(tien([[.026, .94], [.024, 1.03], [0, 1.035]], 14).translate(-.08, 0, -.06)));
    for (const [x, z] of [[.18, .02], [.06, .2]]) { A('vang', b(tru(.045, .045, .008, x, .592, z, 14))); A('ngoc', b(tien([[.006, .59], [.006, .68], [.035, .72], [.035, .82]], 12).translate(x, 0, z)), 0xffe2a0); }
  },
  events(A) {
    be(A, .56, 1.02, .44);
    const hopQua = (w, x, y, z, c, r, no = 1) => { const f = (v, g, m) => A(v, g.rotateY(r).translate(x, y, z), m), h = w * .8;
      f('bong', hop(w, h, w, w * .05, 0, h / 2, 0), c); f('bong', hop(w * 1.08, w * .2, w * 1.08, w * .04, 0, h + w * .02, 0), c); const q = w * .17;
      f('vang', hop(q, h * 1.01, w * 1.015, .006, 0, h / 2, 0, 1)); f('vang', hop(w * 1.015, h * 1.01, q, .006, 0, h / 2, 0, 1)); f('vang', hop(q, w * .215, w * 1.095, .006, 0, h + w * .02, 0, 1)); f('vang', hop(w * 1.095, w * .215, q, .006, 0, h + w * .02, 0, 1));
      const t = h + w * .12; for (const s of no ? [0, 1, 2, 3] : [0, 2]) f('vang', new THREE.TorusGeometry(w * .17, w * .05, 8, 22).scale(1, .72, 1.5).translate(w * .17, w * .1, 0).rotateY(s * Math.PI / 2 + .78).translate(0, t, 0)); f('vang', cau(w * .075, 0, t + w * .08, 0, 12)); };
    hopQua(.82, 0, 1.02, 0, 0x8e1230, 0); hopQua(.36, .74, 0, .34, 0x123a6b, .5, 0); hopQua(.28, .5, 0, .72, 0x0e5a44, -.3, 0);
  },
  lucky(A) {
    A('bong', tien([[0, 0], [.86, 0], [.86, .07], [.74, .12], [.66, .24], [0, .24]], 56), 0x14101c); A('vang', vong(.86, .022, .075, 56)); A('vang', vong(.67, .016, .23, 56));
    for (const x of [-1, 1]) for (const z of [-.52, -.1]) A('vang', ong([V(x * .55, .2, z), V(x * .5, .7, z * .8 - .12), V(x * .12, 1.45, -.42)], .038, 20)); A('vang', tru(.09, .09, .34, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(0, 1.5, -.4));
    A('bong', new THREE.ConeGeometry(.1, .3, 4).scale(1, 1, .6).rotateZ(Math.PI).translate(0, 2.56, -.12), 0xe0213f); A('vang', cau(.09, 0, 2.72, -.12, 14)); A('vang', ong([V(0, 2.72, -.12), V(0, 2.75, -.35), V(0, 2.3, -.5), V(0, 1.5, -.46)], .03, 24));
  },
  settings(A) { be(A, .54, .98, .42); A('vang', tien([[0, .98], [.2, .98], [.16, 1.03], [.06, 1.08], [.05, 1.16], [0, 1.16]], 24)); }
};

/* cây kiểng lá to trong chậu sơn mài; đứng ngoài các khu */
export function cay(A, rd, cao = 1) {
  A('bong', tien([[0, 0], [.24, 0], [.31, .5], [.34, .54], [.34, .6], [.29, .6], [.27, .54]], 32), 0x14101c); A('vang', vong(.34, .018, .57, 32)); A('vang', vong(.255, .012, .08, 32)); A('nham', new THREE.CircleGeometry(.28, 24).rotateX(-Math.PI / 2).translate(0, .55, 0), 0x1c120c);
  for (let i = 0; i < 20; i++) {
    const L = (.75 + rd() * .5) * cao, nghieng = .15 + (i / 20) * 1.0, w = .17 + rd() * .06, g = new THREE.PlaneGeometry(w, L, 2, 9).translate(0, L / 2, 0), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), u = Math.max(0, p.getY(k) / L), be2 = Math.sin(Math.min(1, u * 1.02) ** 1.3 * Math.PI) * .95 + .05, a = nghieng * (.35 + u * 1.25); p.setXYZ(k, x * be2, Math.cos(a * .72) * u * L, Math.sin(a) * u * L * .62 + Math.abs(x) * .45); }
    g.computeVertexNormals(); A('la', g.rotateY(i * 2.4 + rd() * .4).translate(0, .55, 0), 0x07261a, i % 3 ? 0x2c7a4a : 0x4b9a5a);
  }
}

/* ---------- phần chuyển động: trả khối đã gộp, tâm ở gốc ---------- */
export const DONG = {
  banhRang(A) {
    const bo = (R, n, d, lo) => { const s = new THREE.Shape(), r = R * .8; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = TAU / n; [[r, 0], [r, .24], [R, .32], [R, .68], [r, .76]].forEach(([q, f], j) => s[i + j ? 'lineTo' : 'moveTo'](Math.cos(a + f * k) * q, Math.sin(a + f * k) * q)); } s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, lo, 0, TAU, true); s.holes.push(h); return dun(s, d, .018).translate(0, 0, -d / 2); };
    A('vang', bo(.52, 10, .12, .27)); A('vang', new THREE.TorusGeometry(.27, .03, 8, 40)); A('bong', new THREE.CylinderGeometry(.25, .25, .1, 32).rotateX(Math.PI / 2), 0x122a52); A('den', new THREE.SphereGeometry(.11, 16, 12).scale(1, 1, .7).translate(0, 0, .05), 0x58c8ff); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; A('vang', cau(.022, Math.cos(a) * .18, Math.sin(a) * .18, .055, 8)); }
  },
  vongQuay(A) {
    A('vang', new THREE.TorusGeometry(.97, .075, 12, 64)); A('bong', new THREE.CylinderGeometry(.96, .96, .1, 56).rotateX(Math.PI / 2).translate(0, 0, -.03), 0x14101c);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; A('den', cau(.032, Math.cos(a) * .97, Math.sin(a) * .97, .068, 8), i % 2 ? 0xffe9b0 : 0xffb84a); }
    for (let i = 0; i < 8; i++) A('vang', hop(.018, .66, .03, .006, 0, .54, .035, 1).rotateZ(i / 8 * TAU));
    A('vang', tien([[0, .2], [.05, .19], [.13, .13], [.19, .07], [.2, .02]].reverse(), 36).rotateX(Math.PI / 2)); A('bong', cau(.075, 0, 0, .19, 16), 0xe0213f);
  },
  den(A) {                                                          // đèn chùm bonbon, tâm treo ở y=0
    const KEO = [[0x9a0c26, 0xff5a72], [0xb06a08, 0xffd873], [0x0a7a6c, 0x74f5e2], [0x4a1a92, 0xb98aff], [0xa8480c, 0xffab5c], [0x17579c, 0x86ccff]];
    A('vang', vong(.66, .032, .3, 56)); A('vang', vong(.7, .012, .34, 56)); A('vang', vong(.36, .026, .06, 40)); A('vang', tien([[0, -.32], [.03, -.3], [.09, -.2], [.05, -.1], [.12, .05], [.05, .22], [.04, .75], [0, .8]], 24));
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a); A('vang', ong([V(c * .04, .6, s * .04), V(c * .3, .72, s * .3), V(c * .52, .45, s * .52), V(c * .66, .3, s * .66)], .015, 18)); A('vang', ong([V(c * .05, .16, s * .05), V(c * .22, .18, s * .22), V(c * .36, .06, s * .36)], .012, 12)); }
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; A('ngoc', tru(.018, .02, .09, Math.cos(a) * .66, .38, Math.sin(a) * .66, 8), 0xfff2d8); A('den', new THREE.SphereGeometry(.024, 8, 6).scale(1, 1.8, 1).translate(Math.cos(a) * .66, .46, Math.sin(a) * .66), 0xffd890); }
    const keo = (x, y, z, k, a) => { const [m1, m2] = KEO[k], T = (v, g) => A(v, g.rotateZ(.35).rotateY(a).translate(x, y, z), m1, null, m2), H = (g) => A('bong', g.rotateY(a).translate(x, y, z), m1, m2);
      if (k % 3 === 0) { H(new THREE.SphereGeometry(.1, 16, 12)); for (const s of [-1, 1]) H(new THREE.ConeGeometry(.08, .12, 8, 1, true).rotateZ(s * Math.PI / 2).translate(s * .14, 0, 0)); }
      else if (k % 3 === 1) H(hop(.17, .15, .17, .045)); else H(new THREE.DodecahedronGeometry(.115)); };
    const treo = (r, n, y0, l0, o) => { for (let i = 0; i < n; i++) { const a = (i + o) / n * TAU, l = l0 + (i % 2) * .17, x = Math.cos(a) * r, z = Math.sin(a) * r; A('vang', tru(.006, .006, l, x, y0 - l / 2, z, 4)); keo(x, y0 - l - .09, z, (i + (o ? 3 : 0)) % 6, a); A('vang', cau(.02, x, y0 - l + .015, z, 8)); } };
    treo(.66, 12, .28, .32, 0); treo(.36, 6, .05, .3, .5);
  },
  denBan(A) {                                                       // đèn chùm pha lê trên bàn bài
    A('vang', vong(.85, .026, 0, 64)); A('vang', vong(.5, .02, .22, 48)); A('vang', tru(.02, .02, 3.6, 0, 2.0, 0, 8)); A('vang', cau(.09, 0, .3, 0));
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; A('vang', ong([V(0, .45, 0), V(Math.cos(a) * .5, .24, Math.sin(a) * .5), V(Math.cos(a) * .85, 0, Math.sin(a) * .85)], .012, 14)); }
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; A(i % 2 ? 'ngoc' : 'den', new THREE.OctahedronGeometry(.045).scale(.7, 1.9, .7).translate(Math.cos(a) * .85, -.12, Math.sin(a) * .85), i % 2 ? 0xe8f2ff : 0xffdf9c); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; A(i % 2 ? 'den' : 'ngoc', new THREE.OctahedronGeometry(.045).scale(.7, 1.9, .7).translate(Math.cos(a) * .5, .1, Math.sin(a) * .5), i % 2 ? 0xffdf9c : 0xe8f2ff); }
  },
  ca(A, i) {                                                        // cá bơi về +z
    const B = [[0xff7a1c, 0xfff4e4], [0xffcf2e, 0x20305c], [0x2f8cff, 0xffd23a], [0xff5a7e, 0xfff0f4]][i % 4], g = new THREE.SphereGeometry(1, 16, 12), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(B[0]), b = new THREE.Color(B[1]);
    for (let k = 0; k < p.count; k++) { const z = p.getZ(k), q = Math.abs(z - .35) < .16 || Math.abs(z + .3) < .14 ? b : a; c.set([q.r, q.g, q.b], k * 3); p.setXYZ(k, p.getX(k) * .05 * (1 - Math.max(0, -z) * .45), p.getY(k) * .1 * (1 - Math.max(0, -z) * .5), z * .16); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); A('bong', g);
    const vay = (pts) => { const s = new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1]))); return new THREE.ShapeGeometry(s).rotateY(-Math.PI / 2); };
    A('la', vay([[-.13, 0], [-.27, .11], [-.23, 0], [-.27, -.11]]), B[0]); A('la', vay([[.06, .085], [-.04, .16], [-.1, .06]]), B[0]); A('la', vay([[.02, -.085], [-.05, -.14], [-.08, -.06]]), B[0]);
    for (const s of [-1, 1]) A('bong', cau(.014, s * .038, .022, .115, 6), 0x08080c);
  }
};
