/* LUMA SLICE — cắt khối quả theo mặt phẳng, tạo hai nửa có mặt ruột. Khối vào phải lồi (quả tròn, bầu dục). Bộ nhớ các nửa dùng lại, không tạo mới mỗi nhát. */
import * as THREE from 'three';

const MAX = 1100 * 3;                                                    // đỉnh tối đa của một nửa
const kho = [];
const layNua = () => kho.pop() || layMoi();
function layMoi() {
  const b = new THREE.BufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new THREE.BufferAttribute(new Float32Array(MAX * n), n); a.setUsage(THREE.DynamicDrawUsage); b.setAttribute(k, a); }
  b.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return b;
}
export const traNua = g => { kho.push(g); };
export const kho0 = n => { while (kho.length < n) kho.push(layMoi()); };

/* hình gốc không có chỉ số: mỗi 3 đỉnh một tam giác */
export function cat(geo, n, d) {                                         // mặt phẳng: n·p = d trong hệ của quả
  const P = geo.attributes.position.array, N = geo.attributes.normal.array, U = geo.attributes.uv.array, num = Math.min(geo.drawRange.count, P.length / 3);
  const ruot = geo.groups.length > 1 ? geo.groups[1].start : num;      // cắt lại một mảnh: tam giác từ đây trở đi là mặt ruột cũ
  const ra = [layNua(), layNua()].map(g => ({g, p: g.attributes.position.array, n: g.attributes.normal.array, u: g.attributes.uv.array, c: 0})), bien = [];
  const them = (o, v) => { const i = o.c++; o.p[i * 3] = v[0]; o.p[i * 3 + 1] = v[1]; o.p[i * 3 + 2] = v[2]; o.n[i * 3] = v[3]; o.n[i * 3 + 1] = v[4]; o.n[i * 3 + 2] = v[5]; o.u[i * 2] = v[6]; o.u[i * 2 + 1] = v[7]; };
  const dinh = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], U[i * 2], U[i * 2 + 1]];
  const cao = v => v[0] * n.x + v[1] * n.y + v[2] * n.z - d;
  const giua = (a, b, ha, hb) => { const t = ha / (ha - hb); return a.map((x, i) => x + (b[i] - x) * t); };
  for (let i = 0; i < num; i += 3) {
    if (i === ruot) for (const o of ra) o.vo = o.c;
    const v = [dinh(i), dinh(i + 1), dinh(i + 2)], h = v.map(cao), s = h.map(x => x >= 0);
    if (s[0] === s[1] && s[1] === s[2]) { const o = ra[s[0] ? 0 : 1]; if (o.c < MAX - 200) v.forEach(x => them(o, x)); continue; }
    const k = s[0] === s[1] ? 2 : s[0] === s[2] ? 1 : 0, a = v[k], b = v[(k + 1) % 3], c = v[(k + 2) % 3];       // đỉnh k nằm riêng một bên
    const ab = giua(a, b, h[k], h[(k + 1) % 3]), ac = giua(a, c, h[k], h[(k + 2) % 3]), o1 = ra[s[k] ? 0 : 1], o2 = ra[s[k] ? 1 : 0];
    them(o1, a); them(o1, ab); them(o1, ac); them(o2, ab); them(o2, b); them(o2, c); them(o2, ab); them(o2, c); them(o2, ac);
    bien.push(ab, ac);
  }
  // mặt ruột: viền cắt của khối lồi, xếp theo góc quanh tâm rồi nan quạt; uv trải tròn nên vỏ luôn nằm đúng mép
  const t = Math.abs(n.x) < .8 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), ux = new THREE.Vector3().crossVectors(n, t).normalize(), uy = new THREE.Vector3().crossVectors(n, ux);
  let cx = 0, cy = 0, cz = 0; for (const b of bien) { cx += b[0]; cy += b[1]; cz += b[2]; } const m = bien.length || 1; cx /= m; cy /= m; cz /= m;
  const vong = bien.map(b => { const x = b[0] - cx, y = b[1] - cy, z = b[2] - cz; return [Math.atan2(x * uy.x + y * uy.y + z * uy.z, x * ux.x + y * ux.y + z * ux.z), b]; }).sort((a, b) => a[0] - b[0]);
  const vien = []; for (const x of vong) if (!vien.length || x[0] - vien[vien.length - 1][0] > .004) vien.push(x);
  ra.forEach((o, ben) => {
    const vo = o.vo === undefined ? o.c : o.vo, h = ben ? 1 : -1, nx = n.x * h, ny = n.y * h, nz = n.z * h;            // mặt ruột của nửa trên quay xuống, nửa dưới quay lên
    const p = (b, g, r) => [b[0], b[1], b[2], nx, ny, nz, .5 + .5 * r * Math.cos(g), .5 + .5 * r * Math.sin(g)];
    for (let i = 0; i < vien.length && o.c < MAX - 3; i++) {
      const a = vien[i], b = vien[(i + 1) % vien.length], A = p(a[1], a[0], 1), B = p(b[1], b[0], 1), C = p([cx, cy, cz], 0, 0);
      them(o, C); if (ben) { them(o, A); them(o, B); } else { them(o, B); them(o, A); }
    }
    // dời gốc về giữa mảnh: mảnh xoay quanh chính nó, và khớp chỗ lõi tính trúng
    const g0 = new THREE.Vector3(); for (let i = 0; i < o.c; i++) { g0.x += o.p[i * 3]; g0.y += o.p[i * 3 + 1]; g0.z += o.p[i * 3 + 2]; } g0.divideScalar(o.c || 1);
    for (let i = 0; i < o.c; i++) { o.p[i * 3] -= g0.x; o.p[i * 3 + 1] -= g0.y; o.p[i * 3 + 2] -= g0.z; } o.g.userData.tam = g0;
    o.g.clearGroups(); o.g.addGroup(0, vo, 0); o.g.addGroup(vo, o.c - vo, 1); o.g.setDrawRange(0, o.c);
    for (const k of ['position', 'normal', 'uv']) { const at = o.g.attributes[k]; at.clearUpdateRanges(); at.addUpdateRange(0, o.c * at.itemSize); at.needsUpdate = true; }
  });
  return ra.map(o => o.g);                                               // [nửa phía n, nửa kia]
}
