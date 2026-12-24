/* PHỐ LUMA — khối thô của mặt bằng mới (chặng 1, ?moi): mỗi nơi một khối nhà và một hình lớn chìa ra phố. Chặng 2 thay bằng mặt tiền thật.
 * Hệ của mặt nhà: +x dọc theo mặt, +z ra phía phố, gốc ở giữa chân nhà. */
import * as THREE from 'three';
import P from './loi.js';
const VANG = 0xf0b84a, MAU = { blocks: 0x4a2f9a, slice: 0x2f6a3a, bonbon: 0x8a3557, shop: 0x7a5a24, thoitrang: 0x8d1a4a, nha: 0x7a4428, reef: 0x14637f, swim: 0x1f5aa0, k: 0x1c1438, trong: 0x2a2148 };
const cau = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz).translate(x, y, z), hop = (w, h, d, x, y, z, rz = 0) => new THREE.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z), non = (r, h, x, y, z, rz = 0, n = 16) => new THREE.ConeGeometry(r, h, n).rotateZ(rz).translate(x, y, z), vong = (r, t, x, y, z, a = Math.PI * 2, rz = 0) => new THREE.TorusGeometry(r, t, 10, 30, a).rotateZ(rz).translate(x, y, z);
/* hình nhận ra từ xa, vẽ quanh gốc, cao khoảng 2,4 m, nhìn được từ hai phía */
const HINH = {
  blocks: () => [[0x37c6f0, hop(.74, .74, .6, -.8, -.4, 0)], [0x37c6f0, hop(.74, .74, .6, 0, -.4, 0)], [0xffb62e, hop(.74, .74, .6, .8, -.4, 0)], [0xf0508c, hop(.74, .74, .6, 0, .4, 0)], [0xf0508c, hop(.74, .74, .6, 0, 1.2, 0)]],
  slice: () => [[0x2f9a4a, new THREE.CylinderGeometry(1.35, 1.35, .5, 30, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, .5, 0)], [0xff4b55, new THREE.CylinderGeometry(1.12, 1.12, .56, 30, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, .5, 0)], ...[-.6, -.2, .2, .6].map((x, i) => [0x1a0c14, cau(.08, x, i % 2 ? -.2 : .12, 0, 1, 1.4, 4)])],
  bonbon: () => [[0xff7aa8, cau(.85, 0, .2, 0)], [0xfff0e0, vong(.86, .1, 0, .2, 0)], [0xffc04a, non(.62, .9, -1.2, .2, 0, -Math.PI / 2)], [0xffc04a, non(.62, .9, 1.2, .2, 0, Math.PI / 2)]],
  shop: () => [[0xffc861, vong(1, .17, 0, .2, 0)], [0xff5f8a, new THREE.OctahedronGeometry(.5).translate(0, .2, 0)], [0xffe6a8, new THREE.OctahedronGeometry(.3).translate(0, 1.4, 0)]],
  thoitrang: () => [[0xff7fb0, non(1.15, 1.7, 0, -.45, 0, 0, 24).scale(1, 1, .5)], [0xff7fb0, hop(.95, .7, .42, 0, .5, 0)], [0xff9cc4, cau(.3, -.55, .72, 0)], [0xff9cc4, cau(.3, .55, .72, 0)], [0xffe0a0, hop(.72, .13, .5, 0, .14, 0)], [0xffe0a0, vong(.24, .06, 0, 1.15, 0, Math.PI * 1.4, -.6)]],
  nha: () => [[0xffe3b0, hop(1.7, 1.2, .9, 0, -.25, 0)], [0xe2574a, non(1.5, 1, 0, .85, 0, 0, 4).rotateY(Math.PI / 4).scale(1, 1, .8)], [0x7a3b1e, hop(.45, .8, .96, 0, -.45, 0)]],
  reef: () => [[0xff9a3c, cau(1, .2, .2, 0, 1.15, .78, .45)], [0xff7a2c, non(.75, 1, -1.35, .2, 0, -Math.PI / 2).scale(1, 1, .4)], [0xffffff, vong(.72, .11, .25, .2, 0).scale(.35, 1, 1).translate(.2, 0, 0)], [0x101020, cau(.12, .85, .4, 0, 1, 1, 3.6)]],
  swim: () => [[0xfff2e6, vong(.95, .32, 0, .2, 0)], ...[0, 1, 2, 3].map(i => [0xff4438, new THREE.TorusGeometry(.95, .345, 10, 8, .7).rotateZ(i * Math.PI / 2 + .4).translate(0, .2, 0)])]
};
export function dungKhoi({ G, quang, kinh }) {
  for (const [x0, z0, x1, z1, sau, id, H] of P.BAN.tuong) {
    const l = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), X = (x0 + x1) / 2, Z = (z0 + z1) / 2, D = (vl, mau, g) => G(vl, g, mau, X, 0, Z, ry), tg = (x, z) => [X + x * Math.cos(ry) + z * Math.sin(ry), Z - x * Math.sin(ry) + z * Math.cos(ry)];
    const m = MAU[id]; D('da', m, hop(l, H, sau, 0, H / 2, -sau / 2)); D('vang', VANG, hop(l, .14, .2, 0, H, 0));
    if (id === 'k') { kinh(l - .4, H - 1, X, Z, ry, tg(0, .03), H); continue; }
    if (id === 'trong') { for (const s of [-1, 1]) { D('vang', VANG, hop(l * .4, .08, .06, s * l * .25, 3.3, .05)); D('vang', VANG, hop(l * .4, .08, .06, s * l * .25, .5, .05)); for (const k of [-1, 1]) D('vang', VANG, hop(.08, 2.8, .06, s * l * .25 + k * l * .2, 1.9, .05)); } continue; }
    /* cửa sáng, hai ô kính, mái hiên */
    D('phang', 0xffd890, hop(1.9, 2.9, .06, 0, 1.45, .03)); D('vang', VANG, hop(2.2, .14, .16, 0, 2.98, .06)); for (const s of [-1, 1]) { D('vang', VANG, hop(.14, 3, .16, s * 1.04, 1.5, .06)); D('phang', new THREE.Color(m).lerp(new THREE.Color(0xffc070), .55).getHex(), hop(l / 2 - 2.1, 2, .05, s * (l / 4 + .55), 1.75, .03)); }
    D('da', new THREE.Color(m).multiplyScalar(1.7).getHex(), hop(l - .3, .14, 1.3, 0, 3.5, .65)); D('vang', VANG, hop(l - .3, .07, .07, 0, 3.5, 1.3));
    /* hình lớn trên mái hiên: một nhìn thẳng ra quảng trường, một quay ngang để thấy từ dọc phố */
    for (const [mau, g] of HINH[id]()) D('ruc', mau, g.scale(1.15, 1.15, 1.15).translate(0, 5.3, 1));
    const [qx, qz] = tg(0, 1.4); quang.push([qx, 5.4, qz, 7, new THREE.Color(m).lerp(new THREE.Color(0xffffff), .35).getHex(), .5], [qx, .04, qz, 7, 0xffa850, .45, 1]);
  }
  /* tàu lặn LUMA ROE neo cạnh cầu, có ván bước */
  const T = (vl, mau, g) => G(vl, g, mau, 5.4, 0, 40.4);
  T('da', 0xf0b030, new THREE.CapsuleGeometry(1.15, 3.2, 8, 20).rotateX(Math.PI / 2).translate(0, .35, 0)); T('da', 0xe09a20, new THREE.CylinderGeometry(.6, .7, 1.1, 18).translate(0, 1.8, 0)); T('vang', VANG, vong(.6, .06, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 2.36, 0)); T('da', 0xc8861a, new THREE.CylinderGeometry(.06, .06, 1, 8).translate(0, 2.8, 0)); T('da', 0xc8861a, hop(.5, .12, .12, -.2, 3.3, 0));
  for (const z of [-1.2, 0, 1.2]) { T('vang', VANG, new THREE.TorusGeometry(.32, .07, 8, 20).rotateY(Math.PI / 2).translate(-1.12, .55, z)); T('ruc', 0x9af0ff, new THREE.SphereGeometry(.3, 14, 10).scale(.3, 1, 1).translate(-1.1, .55, z)); }
  T('da', 0x7a4a2c, hop(2.7, .08, 1, -2.5, .02, 0)); quang.push([4.2, .8, 40.4, 5, 0x6fe8ff, .6]);
  /* vệt chỉ vàng dẫn quanh quảng trường và ngõ */
  G('phang', new THREE.RingGeometry(1, 1.012, 90).rotateX(-Math.PI / 2).scale(8.3, 1, 14), 0x9a6c26, 0, .012, -9.5);
  for (const s of [-1, 1]) G('phang', new THREE.PlaneGeometry(.09, 21).rotateX(-Math.PI / 2), 0x9a6c26, s * 1.7, .012, 25);
}
