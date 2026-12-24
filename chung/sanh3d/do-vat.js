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
export const tru = (r1, r2, h, x, y, z, seg = 16) => new THREE.CylinderGeometry(r1, r2, h, seg).translate(x, y, z);
export const cau = (r, x, y, z, s = 14) => new THREE.SphereGeometry(r, s, Math.ceil(s * .7)).translate(x, y, z);
export const ong = (pts, r, seg = 24, kin = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, kin), seg, r, 7, kin);
export function hop(w, h, d, r = .05, x = 0, y = 0, z = 0, n = 2) {        // hộp bo cạnh
  const g = new THREE.BoxGeometry(1, 1, 1, n * 2 + 1, n * 2 + 1, n * 2 + 1), p = g.attributes.position, m = g.attributes.normal, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)]; v.normalize(); m.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, s[0] * (w / 2 - r) + v.x * r, s[1] * (h / 2 - r) + v.y * r, s[2] * (d / 2 - r) + v.z * r); }
  return g.translate(x, y, z);
}
export const dun = (shape, depth, bevel = .02, cs = 12) => new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: cs});

/* ---------- ba bộ nội thất Ngọc lục, Đêm lam, Hoàng kim (docs/KE-HOACH-SHOP.md mục 5) ----------
 * Không thêm khối, không thêm lượt vẽ: chỗ nào đổi được thì đưa doi(gốc, ngọc, lam, kim) thay cho một màu, lúc đeo chỉ ghi lại màu đỉnh. */
export const doi = (goc, jade, night, gold) => ({goc, jade, night, gold});
/* vật liệu 'vang' giữ màu vàng sáng chung cả phòng, màu đỉnh là hệ số nhân: phụ kiện đồ nội thất ngả sang đồng cổ, bạch kim hoặc vàng đậm */
export const VANG = 0xf3bf66;
const CO = (() => { const b = new THREE.Color(VANG), he = c => { const a = new THREE.Color(c); return new THREE.Color().setRGB(a.r / b.r, a.g / b.g, a.b / b.b); }; return doi(0xffffff, he(0xb0834e), he(0xc4d2ee), he(0xffd586)); })();
export const vangCo = CO;

/* ---------- kho gộp ---------- */
/* Hướng Hoàng hôn (24/12): bệ và mặt sơn đen cũ đổi sang đá hồng kem, tím, ngọc lam. Chỉ World dùng: taoKho(HOANG); Card gọi taoKho() giữ màu gốc. */
export const HOANG = {0x14101c: 0xd79fb4, 0x1a1622: 0xb79ad6, 0x17141f: 0x23939c, 0x3a1026: 0xf6c3a4, 0x241026: 0xffe0c4, 0x1c0f33: 0x6a3fc4, 0x0c2438: 0x238c98, 0x1c120c: 0x5a3524, 0x07261a: 0x1f6a3c, 0x122a52: 0x238c98, 0x8e1230: 0xe8506a, 0x123a6b: 0x3f86d8, 0x0e5a44: 0x2fa08a, 0x8e1f3c: 0xe0586c};
export function taoKho(doiMau = {}) {
  const ro = {}, cacDoan = [];
  const them = (vl, geo, k, mau = 0xffffff, mt = null, mau2 = null) => {       // mau2: đổ màu từ thấp (mau) lên cao (mau2)
    let bo = null; if (mau && mau.goc !== undefined) { bo = mau; mau = mau.goc; }
    if (doiMau[mau] !== undefined) mau = doiMau[mau];
    geo.userData.bo = bo;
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
  return {them,
    nuong(VL, cha) {
      return Object.keys(ro).map(k => {
        const m = new THREE.Mesh(mergeGeometries(ro[k]), VL[k]); m.userData.dyn = true; m.name = 'gop-' + k; cha.add(m);
        const a = m.geometry.attributes.color; let i0 = 0;                  // khối gộp giữ nguyên thứ tự đỉnh: nhớ đoạn nào có màu thứ hai
        for (const g of ro[k]) { const n = g.attributes.position.count; const b = g.userData.bo; if (b) cacDoan.push({a, i0, n, goc: a.array.slice(i0 * 3, (i0 + n) * 3), moi: {jade: new THREE.Color(b.jade), night: new THREE.Color(b.night), gold: new THREE.Color(b.gold)}}); i0 += n; }
        return m;
      });
    },
    doiMau(ten) {                                                      // 'jade' | 'night' | 'gold'; khác đi = màu gốc
      for (const d of cacDoan) {
        const m = d.moi[ten];
        if (m) for (let i = d.i0; i < d.i0 + d.n; i++) d.a.setXYZ(i, m.r, m.g, m.b);
        else d.a.array.set(d.goc, d.i0 * 3);
        d.a.needsUpdate = true;
      }
    }
  };
}

/* ---------- chi tiết dùng lại ---------- */
export function sanHo(A, x, y, z, h, mau, mau2, rd) {
  const canh = (p, d, l, r, sau) => {
    const q = p.clone().addScaledVector(d, l), g = new THREE.CylinderGeometry(r * .72, r, l, 6).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)).translate(p.x, p.y, p.z); A('bong', g, mau, mau2);
    if (!sau) return A('bong', cau(r * 1.05, q.x, q.y, q.z, 6), mau2);
    for (let i = 0; i < 2 + (rd() < .45); i++) canh(q, d.clone().add(V((rd() - .5) * 1.5, .15, (rd() - .5) * 1.5)).normalize(), l * (.62 + rd() * .2), r * .72, sau - 1);
  };
  canh(V(x, y, z), V((rd() - .5) * .3, 1, (rd() - .5) * .3).normalize(), h * .4, h * .075, 2);
}
export function daNgam(A, x, y, z, r, rd, mau = 0x4a4660) {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, h = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); const s = h[k] || (h[k] = .75 + rd() * .5); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * .7, p.getZ(i) * s); }
  g.computeVertexNormals(); A('nham', g.translate(x, y, z), mau);
}
export function be(A, r, h, r2 = r * .8) {                                 // bệ sơn mài đen viền vàng
  A('bong', tien([[0, .0], [r * 1.12, 0], [r * 1.12, .07], [r, .1], [r2, .17], [r2 * .9, h * .5], [r2, h - .13], [r * 1.02, h - .06], [r * 1.02, h], [0, h]]), 0x14101c);
  A('vang', vong(r * 1.12, .018, .075)); A('vang', vong(r2 * .99, .014, .18)); A('vang', vong(r2 * .99, .014, h - .14)); A('vang', vong(r * 1.02, .02, h - .02));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; A('vang', hop(.018, h - .44, .02, .006, 0, h * .5, r2 * .905, 1).rotateY(a)); }
}
export function ngoiSao(R, r, n = 5) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; }

/* ---------- Phố LUMA thu nhỏ giữa sảnh (trạm 'pho'). Mặt trước = +z. Đại lộ chạy dọc giữa (x = 0), một đường ngang ở z = .28.
 * nha: [x, z, rộng, sâu, cao, màu tường]; nhà sau cao, nhà trước thấp để không che nhau. phong.js dựng cửa sổ theo đúng bảng này. */
export const PHO = {
  Y: .74, R: 1.52,
  nha: [
    [0, -1.02, .6, .42, 1.12, 0xffd9b0],
    [-.68, -.84, .42, .4, .84, 0x7ab8f0], [.68, -.84, .42, .4, .72, 0xff93b0], [-1.13, -.36, .36, .36, .56, 0x4fc4bc], [1.12, -.34, .36, .36, .9, 0xa98af0],
    [-.56, -.22, .42, .36, .66, 0xff8a78], [.56, -.2, .4, .36, .52, 0x74c2ec],
    [-1.02, .66, .38, .32, .44, 0xffc070], [1.02, .66, .38, .32, .38, 0x86cf8a], [-.55, .8, .4, .32, .34, 0xd09af0], [.55, .82, .4, .32, .32, 0xffa08a]
  ],
  den: [[-.27, 1.28], [.27, 1.28], [-.27, .62], [.27, .62], [-.27, -.04], [.27, -.04], [-.27, -.62], [.27, -.62], [-.86, .5], [.86, .5], [-.84, .06], [.84, .06]],
  cay: [[-.5, 1.22], [.5, 1.22], [-.86, 1.06], [.86, 1.06], [-1.28, .12], [1.28, .12], [-1.0, -.9], [1.0, -.9], [-.34, -.66], [.34, -.66]]
};

/* ---------- từng khu: A(vật liệu, khối, màu, màu trên) đã gắn sẵn vị trí khu ---------- */
export const DUNG = {
  pho(A) {
    const Y = PHO.Y, da = doi(0xd9627a, 0x062a21, 0x061848, 0x14100d);
    A('go', tien([[0, 0], [.96, 0], [1.0, .08], [.7, .15], [.46, .28], [.52, .46], [1.3, .52], [1.76, .57], [1.86, .62]], 56));      // chân gỗ tiện và mặt bệ tròn
    A('da', tien([[1.86, .62], [1.9, .65], [1.9, .71], [1.86, .735]], 64), da);
    for (const [R, r, y] of [[1.0, .022, .085], [.5, .02, .46], [1.86, .016, .625], [1.83, .04, .735], [PHO.R, .016, .752]]) A('vang', vong(R, r, y, 64));
    for (const [x, z, w, d, h, mau] of PHO.nha) {
      const H = (vl, bw, bh, bd, y, m, dz = 0) => A(vl, hop(bw, bh, bd, .012, x, Y + y, z + dz, 1), m);
      H('bong', w + .06, .06, d + .06, .03, 0x14101c); H('bong', w, h, d, h / 2, mau); H('vang', w + .04, .028, d + .04, h, 0xffffff);
      H('bong', w * .7, .1, d * .7, h + .06, mau); H('vang', w * .74, .018, d * .74, h + .11, 0xffffff);                  // đỉnh giật cấp kiểu Art Deco
      if (h > .6) { H('bong', w * .4, .09, d * .4, h + .165, mau); A('vang', new THREE.ConeGeometry(.035, .2, 8).translate(x, Y + h + .31, z)); }
      for (const e of [-1, 1]) A('vang', hop(.018, h, .018, .006, x + e * (w / 2 - .012), Y + h / 2, z + d / 2 + .006, 1));
      A('den', hop(.08, .11, .012, .004, x, Y + .085, z + d / 2 + .004, 1), 0xffc873); A('vang', hop(.13, .022, .05, .008, x, Y + .155, z + d / 2 + .018, 1));      // cửa và mái hiên
    }
    const [tx, tz, , td, th] = PHO.nha[0];                             // khách sạn cuối đại lộ: biển vàng và quả ngọc trên chóp
    A('vang', hop(.34, .07, .03, .012, tx, Y + th - .1, tz + td / 2 + .014, 1)); A('den', hop(.28, .03, .012, .004, tx, Y + th - .1, tz + td / 2 + .032, 1), 0xfff0c0); A('ngoc', cau(.055, tx, Y + th + .44, tz, 10), 0xffe2a0);
    for (const [x, z] of PHO.den) { A('vang', tru(.008, .014, .26, x, Y + .13, z, 6)); A('den', cau(.036, x, Y + .28, z, 8), 0xffe3a6); }
    PHO.cay.forEach(([x, z], i) => { A('bong', tru(.014, .018, .1, x, Y + .05, z, 6), 0x3a2012); for (const [r, y] of [[.085, .15], [.062, .23]]) A('nham', new THREE.IcosahedronGeometry(r, 0).translate(x, Y + y, z), i % 3 ? 0x2c7a4a : 0x4b9a5a); });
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
  shop(A, rd) {                                                     // quầy Shop Plaza: mái sọc, quầy đen viền vàng, ba khung ảnh trưng trên giá, hộp quà
    const KEM = 0xf6e6c8, DO = 0x8e1f3c, MKEM = doi(KEM, 0xad8a52, 0x86a2da, 0xcfc9bc), MDO = doi(DO, 0x08402f, 0x082370, 0x171210);       // M*: màu vải mái quầy
    A('bong', hop(1.66, .8, .92, .06, 0, .46, .04, 3), 0x17141f); for (const y of [.09, .85]) A('vang', hop(1.74, .06, 1.0, .025, 0, y, .04)); A('bong', hop(1.62, .03, .88, .012, 0, .885, .04), 0x3a1026);
    for (const x of [-.52, 0, .52]) { A('da', hop(.44, .52, .03, .014, x, .47, .5), DO); A('vang', new THREE.TorusGeometry(.13, .014, 8, 32).translate(x, .47, .525)); A('ngoc', cau(.045, x, .47, .52), 0xffe2a0); }
    for (const x of [-.8, .8]) { A('vang', tru(.032, .04, 2.2, x, 1.1, -.4, 14), CO); A('vang', cau(.06, x, 2.26, -.4), CO); }
    A('bong', hop(1.56, 1.0, .05, .02, 0, 1.4, -.42), 0x241026); A('vang', hop(1.6, .035, .07, .015, 0, 1.92, -.41));
    const n = 9, w = 1.86 / n; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w, m = i % 2 ? MKEM : MDO; A('da', hop(w * .995, .035, .74, .012, 0, 0, 0, 1).rotateX(.42).translate(x, 2.14, -.16), m); A('da', new THREE.CylinderGeometry(w / 2, w / 2, .035, 18, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(x, 1.985, .18), m); }
    A('vang', new THREE.CylinderGeometry(.022, .022, 1.9, 10).rotateZ(Math.PI / 2).translate(0, 2.0, .185), CO);
    for (const [x, r, mau, z] of [[-.5, .2, 0x35b98a, .1], [0, .25, 0xe0355c, .02], [.5, .2, 0x4a8cff, .1]]) {      // khung ảnh: vòng vàng, mặt tối, ngọc trên đỉnh, chân đế
      const y = .95 + r, g = q => q.rotateX(-.22).translate(x, y, z); A('vang', g(new THREE.TorusGeometry(r, .036, 10, 40))); A('vang', g(new THREE.TorusGeometry(r * .78, .012, 8, 36))); A('bong', g(new THREE.CylinderGeometry(r * .78, r * .78, .02, 32).rotateX(Math.PI / 2)), 0x2b2147, 0x5b4a8c);
      A('ngoc', g(new THREE.OctahedronGeometry(.062).translate(0, r + .035, .02)), mau); for (const a of [.55, -.55, Math.PI / 2, -Math.PI / 2, Math.PI]) A('ngoc', g(cau(.024, Math.sin(a) * r, Math.cos(a) * r, .036, 8)), mau); A('vang', tru(.09, .11, .03, x, .915, z, 20)); }
    const qua = (x, y, z, c, m, r) => { const t = q => q.rotateY(r).translate(x, y, z), k = c * .18; A('da', t(hop(c, c * .8, c, .02, 0, c * .4, 0)), m); A('vang', t(hop(k, c * .83, c * 1.03, .008, 0, c * .4, 0, 1))); A('vang', t(hop(c * 1.03, c * .83, k, .008, 0, c * .4, 0, 1))); for (const e of [-1, 1]) A('vang', t(new THREE.TorusGeometry(c * .15, c * .04, 6, 16).rotateZ(e * .5).translate(e * c * .15, c * .92, 0))); };
    qua(-1.08, 0, .42, .42, DO, .3); qua(-1.02, .336, .4, .27, 0x1f3f78, -.25); qua(-1.3, 0, .78, .28, 0x1d6b52, -.4);
  },
  daily(A) {
    A('bong', hop(2.06, 1.5, .1, .04, 0, 2.6, 0), 0x14101c); for (const y of [1.88, 3.32]) A('vang', hop(2.12, .07, .15, .03, 0, y, .01)); for (const x of [-1.03, 1.03]) A('vang', hop(.07, 1.5, .15, .03, x, 2.6, .01));
    for (const x of [-1.03, 1.03]) for (const y of [1.88, 3.32]) A('vang', cau(.065, x, y, .05)); for (let i = -2; i <= 2; i++) A('vang', hop(.05, .3 - Math.abs(i) * .05, .06, .015, 0, .18, 0, 1).rotateZ(-i * .4).translate(0, 3.32, .02)); A('ngoc', cau(.08, 0, 3.4, .07), 0xf4ecff);
    A('vang', tru(.045, .06, 1.8, 0, .95, -.02, 16)); A('vang', cau(.09, 0, 1.15, -.02)); A('bong', tien([[0, 0], [.42, 0], [.42, .05], [.3, .09], [.1, .16], [0, .16]], 36), 0x14101c); A('vang', vong(.42, .016, .055, 36));
  },
  friends(A, rd) {
    const M1 = doi(0xc8506e, 0x07362a, 0x072a80, 0x99968f), M2 = doi(0xe0738a, 0x0b4636, 0x0a3596, 0xb0ada6);
    A('da', hop(2.3, .26, .95, .06, 0, .27, 0), M1); for (let i = -1; i <= 1; i++) A('da', hop(.64, .2, .8, .07, i * .645, .5, .07, 3), M2);
    A('da', hop(2.3, .74, .24, .09, 0, .74, -.42, 3), M1); A('da', new THREE.CylinderGeometry(.135, .135, 2.34, 18).rotateZ(Math.PI / 2).translate(0, 1.08, -.46), M2);
    for (const x of [-1.12, 1.12]) { A('da', hop(.24, .56, .98, .08, x, .44, 0, 3), M1); A('da', new THREE.CylinderGeometry(.15, .15, .98, 18).rotateX(Math.PI / 2).translate(x, .74, .0), M2); A('vang', new THREE.TorusGeometry(.1, .012, 6, 24).translate(x, .74, .495), CO); A('vang', cau(.028, x, .74, .495, 10), CO); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8 - r; i++) A('vang', cau(.02, -.91 + i * .26 + r * .13, .92 - r * .17, -.295, 8), CO);
    for (const x of [-1.05, 1.05]) for (const z of [-.4, .4]) A('vang', tru(.05, .03, .15, x, .075, z, 12), CO);
    for (const [x, r, c] of [[-.72, .3, doi(0xc79a45, 0xa57c3e, 0x8892b0, 0x1a1411)], [.74, -.3, doi(0xc79a45, 0xa57c3e, 0x8892b0, 0x1a1411)], [.42, -.12, doi(0x1f3f78, 0x641a3c, 0x33165e, 0x5a1020)]]) A('da', hop(.4, .38, .15, .07, 0, 0, 0, 3).rotateZ(r * .8).rotateX(-.28).translate(x, .8, -.17), c);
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
  board(A) {                                                        // cúp vàng: chân tiện, bầu cúp, hai quai, ngôi sao và ngọc trước mặt
    be(A, .5, .92, .4); A('bong', tien([[0, .92], [.27, .92], [.27, 1.0], [.22, 1.03], [0, 1.03]], 32), 0x3a1026); A('vang', vong(.27, .014, .935, 36));
    A('vang', tien([[0, 1.03], [.2, 1.03], [.19, 1.07], [.08, 1.13], [.055, 1.2], [.09, 1.25], [.055, 1.3], [.1, 1.36], [.27, 1.5], [.35, 1.7], [.385, 1.96], [.41, 2.0], [.385, 2.03], [.355, 1.98], [.32, 1.72], [.2, 1.54], [0, 1.48]], 56));
    A('vang', vong(.36, .014, 1.76, 48)); A('vang', vong(.24, .012, 1.47, 40));
    for (const s of [-1, 1]) { A('vang', ong([V(s * .37, 1.9, 0), V(s * .54, 1.95, 0), V(s * .62, 1.8, 0), V(s * .53, 1.6, 0), V(s * .37, 1.5, 0), V(s * .25, 1.5, 0)], .03, 28)); A('vang', cau(.045, s * .62, 1.8, 0, 12)); }
    A('bong', dun(ngoiSao(.155, .068), .03, .012).rotateX(-.16).translate(0, 1.72, .335), 0xc01f3c); A('ngoc', cau(.032, 0, 1.725, .39, 10), 0xffe9b8);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; A('ngoc', cau(.022, Math.sin(a) * .405, 2.0, Math.cos(a) * .405, 8), i % 2 ? 0xe0355c : 0xf4ecff); }
  },
  slice(A, rd) {                                                    // dưa hấu bổ đôi trên thớt đá, lưỡi vàng cắm chéo giữa hai nửa, cam và chanh cắt lát quanh chân
    const A0 = A; A = (v, g, m1, m2) => A0(v, g.scale(.78, .78, .78), m1, m2);
    A('bong', tien([[0, 0], [.74, 0], [.74, .07], [.66, .1], [.55, .17], [.52, .34], [.62, .52], [.7, .56], [.7, .63], [0, .63]], 48), 0x14101c);
    A('vang', vong(.74, .018, .075, 56)); A('vang', vong(.705, .024, .6, 56)); A('vang', vong(.535, .014, .3, 48));
    const nua = (R, dat, vo, vo2, vien, ruot, hat) => {              // nửa quả úp vỏ xuống, mặt cắt nằm ở y=0 rồi mới xoay
      const h = new THREE.SphereGeometry(R, 40, 14, 0, TAU, Math.PI / 2, Math.PI / 2), p = h.attributes.position, c = new Float32Array(p.count * 3), m1 = new THREE.Color(vo), m2 = new THREE.Color(vo2);
      for (let i = 0; i < p.count; i++) { const an = Math.atan2(p.getZ(i), p.getX(i)), k = vo === vo2 ? 0 : Math.max(0, Math.min(1, Math.sin(an * 9 + Math.sin(p.getY(i) * 17) * .7) * 2.2 + .5)); c.set([m1.r + (m2.r - m1.r) * k, m1.g + (m2.g - m1.g) * k, m1.b + (m2.b - m1.b) * k], i * 3); }
      h.setAttribute('color', new THREE.BufferAttribute(c, 3)); A('bong', dat(h));
      A('bong', dat(new THREE.CircleGeometry(R * .995, 40).rotateX(-Math.PI / 2)), vien); A('bong', dat(new THREE.CircleGeometry(R * .9, 40).rotateX(-Math.PI / 2).translate(0, .006, 0)), ruot);
      for (let i = 0; i < hat; i++) { const a = i / hat * TAU + (i % 2) * .16, r = R * (i % 2 ? .62 : .42); A('bong', dat(new THREE.SphereGeometry(.022, 7, 5).scale(.75, .5, 1.3).rotateY(-a + Math.PI / 2).translate(Math.cos(a) * r, .014, Math.sin(a) * r)), 0x1c0a08); }
    };
    for (const x of [-1, 1]) nua(.42, g => g.rotateX(.62).rotateZ(-x * .42).translate(x * .37, .97 + (x > 0 ? .02 : 0), x > 0 ? -.04 : .02), 0x14481c, 0x4fa23a, 0xdff0b4, 0xd81f32, 16);
    const lat = (R, x, y, z, ry, vo, trang, ruot) => {               // nửa quả cam, chanh: mặt cắt có múi
      const dat = g => g.rotateX(1.0).rotateY(ry).translate(x, y, z); nua(R, dat, vo, vo, trang, trang, 0);
      for (let i = 0; i < 9; i++) A('bong', dat(new THREE.CircleGeometry(R * .8, 5, i / 9 * TAU + .05, TAU / 9 - .1).rotateX(-Math.PI / 2).translate(0, .012, 0)), ruot);
    };
    lat(.17, -.42, .8, .52, -.35, 0xe8780e, 0xffe2ae, 0xff8f1c); lat(.14, .5, .77, .5, .4, 0x6f9c1a, 0xf2f8cc, 0xb4d840);
    const s = new THREE.Shape(); s.moveTo(-.05, 0); s.quadraticCurveTo(-.02, .62, .1, 1.18); s.lineTo(.2, 1.15); s.quadraticCurveTo(.1, .6, 0, -.1); s.closePath();      // lưỡi cong
    const k = g => g.rotateZ(-.5).translate(-.16, .72, .2); A('vang', k(dun(s, .018, .008, 16)));
    A('vang', k(hop(.3, .045, .1, .018, .155, 1.19, .01).rotateZ(-.04))); A('da', k(tru(.036, .04, .34, .185, 1.38, .01, 14)), 0x5b1022); for (const y of [1.28, 1.36, 1.44]) A('vang', k(vong(.041, .008, y, 14).translate(.185, 0, .01))); A('vang', k(cau(.056, .19, 1.58, .01, 14))); A('ngoc', k(cau(.026, .19, 1.58, .055, 10)), 0xe0213f);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rd() * .5, r = .5 + rd() * .13; A('ngoc', new THREE.SphereGeometry(.018 + rd() * .02, 8, 6).scale(1, .45, 1).translate(Math.cos(a) * r, .634, Math.sin(a) * r), i % 3 ? 0xff5a62 : 0xffa53a); }      // giọt nước quả
  },
  roe(A, rd) {                                                      // tổ trứng cá: chân bệ, vỏ sò vàng xòe, san hô quanh miệng, trứng sáu màu phát sáng
    be(A, .46, .66, .3); A('vang', tien([[0, .66], [.16, .66], [.12, .72], [.2, .78], [.4, .84], [.58, .96], [.66, 1.08], [.62, 1.08], [.5, .98], [0, .92]], 48));
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; A('vang', ong([V(Math.sin(a) * .16, .77, Math.cos(a) * .16), V(Math.sin(a) * .42, .84, Math.cos(a) * .42), V(Math.sin(a) * .6, .96, Math.cos(a) * .6), V(Math.sin(a) * .69, 1.1, Math.cos(a) * .69)], .018, 10)); A(i % 2 ? 'ngoc' : 'vang', cau(i % 2 ? .034 : .028, Math.sin(a) * .69, 1.11, Math.cos(a) * .69, 8), i % 2 ? 0xf4ecff : 0xffffff); }
    for (let i = 0; i < 5; i++) { const a = 1.95 + i * .58; sanHo(A, Math.sin(a + .25) * .6, .98, Math.cos(a + .25) * .6, .5 + rd() * .25, i % 2 ? 0x0e6a66 : 0xb8571c, i % 2 ? 0x7ff5df : 0xffc98a, rd); }
    const T = [[0x7a0810, 0xe8382c], [0x8a4a04, 0xf0a020], [0x044a2c, 0x18b070], [0x062a78, 0x2a86ea], [0x380e84, 0x8a48e0], [0x6a62a0, 0xd8d0f4]]; let n = 0;
    for (const [q, r, y] of [[11, .47, 1.03], [7, .28, 1.12], [1, 0, 1.2], [4, .13, 1.2]]) for (let i = 0; i < q; i++) { const a = i / q * TAU + r * 3, m = T[n++ * 5 % 6], b = .118 + rd() * .016, x = Math.sin(a) * r, z = Math.cos(a) * r; A('ngoc', cau(b, x, y, z, 11), m[0], m[1]); A('den', cau(b * .2, x - b * .3, y + b * .74, z + b * .5, 6), 0xfff4e0); }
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
    A('vang', tien([[0, .2], [.05, .19], [.13, .13], [.19, .07], [.2, .02]].reverse(), 36).rotateX(Math.PI / 2)); A('vang', dun(ngoiSao(.11, .05), .03, .012).translate(0, 0, .18));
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
  }
};
