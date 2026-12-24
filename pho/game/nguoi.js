/* PHỐ LUMA — nhân vật: dựng bằng mã, một lưới gắn xương, một lần vẽ mỗi người, khoảng 2.500 tam giác. Dáng người lớn cách điệu (cao 1,78 m, đầu hơi to cho dễ nhìn trên điện thoại).
 * taoNguoi(DANG[i]) → {nhom, buoc(dt, tốc độ), lam(tên cử chỉ), dang}. Mặt nhìn về -z. Cử chỉ: 'vay' vẫy, 'cui' cúi chào, 'nhay' nhún nhảy. */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/utils/BufferGeometryUtils.js';
import P from './loi.js';

const XUONG = [['hong', null, 0, .95, 0], ['lung', 'hong', 0, 1.08, 0], ['nguc', 'lung', 0, 1.26, 0], ['dau', 'nguc', 0, 1.51, .005],
  ['vaiT', 'nguc', -.185, 1.425, 0], ['khuT', 'vaiT', -.215, 1.16, 0], ['tayT', 'khuT', -.225, .92, 0], ['vaiP', 'nguc', .185, 1.425, 0], ['khuP', 'vaiP', .215, 1.16, 0], ['tayP', 'khuP', .225, .92, 0],
  ['duiT', 'hong', -.092, .92, 0], ['goiT', 'duiT', -.098, .5, 0], ['chanT', 'goiT', -.1, .09, .01], ['duiP', 'hong', .092, .92, 0], ['goiP', 'duiP', .098, .5, 0], ['chanP', 'goiP', .1, .09, .01]];
const SO = Object.fromEntries(XUONG.map((x, i) => [x[0], i])), TAU = Math.PI * 2, muot = (a, b, x) => { const t = P.kep((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const VL = new THREE.MeshLambertMaterial({ vertexColors: true });

/* các bộ dáng: kieu 'vest' (com lê), 'dam' (đầm dạ hội), 'khoac' (áo khoác ngắn, quần ôm). toc: 'ngan', 'dai', 'bui', 'bob' */
export const DANG = [
  { id: 'vest-den', kieu: 'vest', toc: 'ngan', mauToc: 0x20140f, da: 0xe0a47c, chinh: 0x3d405e, phu: 0xf3ede0, nhan: 0xd7a53a, quan: 0x34374f, giay: 0x100c10 },
  { id: 'dam-do', kieu: 'dam', toc: 'dai', mauToc: 0x2a1610, da: 0xeab38d, chinh: 0xa8122f, phu: 0xc92443, nhan: 0xf0c264, giay: 0xe2b04a },
  { id: 'khoac-luc', kieu: 'khoac', toc: 'bob', mauToc: 0x4a2618, da: 0xd9976c, chinh: 0x0f6b5c, phu: 0xf2e6cf, nhan: 0xf0c264, quan: 0x191522, giay: 0xe9e2d4 },
  { id: 'vest-kem', kieu: 'vest', toc: 'ngan', mauToc: 0x0f0d12, da: 0xb87850, chinh: 0xe4d3b0, phu: 0x22182c, nhan: 0x9a1b34, quan: 0xdac7a2, giay: 0x4a2a18 },
  { id: 'dam-lam', kieu: 'dam', toc: 'bui', mauToc: 0x120e14, da: 0xe5ab84, chinh: 0x1b3f9e, phu: 0x2b5fd0, nhan: 0xdfe6ff, giay: 0xcfd6ea },
  { id: 'khoac-man', kieu: 'khoac', toc: 'dai', mauToc: 0x6a3a20, da: 0xf0bd98, chinh: 0x5b1f5f, phu: 0x16121c, nhan: 0xf0c264, quan: 0x2a2540, giay: 0x120e14 }
];
export const GACCONG = { id: 'gac-cong', kieu: 'vest', toc: 'ngan', mauToc: 0x20140f, da: 0xdca078, chinh: 0x8d1027, phu: 0xf6efdf, nhan: 0xf2c04e, quan: 0x15111c, giay: 0x0c090c, mu: 0x8d1027, dai: true };

const kho = new Map();
function hinh(d) {
  if (kho.has(d.id)) return kho.get(d.id);
  const ro = [], C = new THREE.Color();
  const dong = (pos, idx, bone, mau) => {
    const g = new THREE.BufferGeometry(), n = pos.length / 3, c = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; C.set(typeof mau === 'function' ? mau(x, y, z) : mau); c.set([C.r, C.g, C.b], i * 3);
      const w = typeof bone === 'string' ? [[bone, 1]] : bone(x, y, z); w.forEach(([t, k], j) => { si[i * 4 + j] = SO[t]; sw[i * 4 + j] = k; });
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); ro.push(g);
  };
  /* ống theo các vòng ngang, từ dưới lên: [x, y, z, rộng, sâu] */
  const ong = (v, canh, bone, mau, vuong = 1) => {
    const pos = [], idx = [];
    v.forEach(r => { for (let j = 0; j < canh; j++) { const a = j / canh * TAU, c = Math.cos(a), s = Math.sin(a), f = e => Math.sign(e) * Math.pow(Math.abs(e), vuong); pos.push(r[0] + f(c) * r[3], r[1], r[2] + f(s) * r[4]); } });
    for (let i = 0; i < v.length - 1; i++) for (let j = 0; j < canh; j++) { const a = i * canh + j, b = i * canh + (j + 1) % canh, e = a + canh, f = b + canh; idx.push(a, e, f, a, f, b); }
    dong(pos, idx, bone, mau);
  };
  const cau = (cx, cy, cz, rx, ry, rz, bone, mau, s = 10, t = 7, nan) => {
    const g = new THREE.SphereGeometry(1, s, t), p = g.attributes.position, pos = []; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)]; if (nan) nan(q); pos.push(cx + q[0] * rx, cy + q[1] * ry, cz + q[2] * rz); }
    dong(pos, [...g.index.array], bone, mau);
  };
  const noi = (a, b, y, r) => (x, py) => { const t = muot(y - r, y + r, py); return t <= 0 ? [[a, 1]] : t >= 1 ? [[b, 1]] : [[a, 1 - t], [b, t]]; };       // a ở dưới, b ở trên
  const nu = d.kieu !== 'vest', da = d.da, daDam = new THREE.Color(da).multiplyScalar(.86).getHex(), co = nu ? .92 : 1;

  /* chân, giày */
  for (const [k, s] of [['T', -1], ['P', 1]]) {
    const w = (x, y) => y > .82 ? [['dui' + k, 1 - .5 * muot(.82, .98, y)], ['hong', .5 * muot(.82, .98, y)]] : noi('goi' + k, 'dui' + k, .5, .07)(x, y), tran = d.kieu === 'dam', m = tran ? .78 : nu ? .9 : 1.06;
    ong([[s * .1, .07, .008, .046 * m, .05 * m], [s * .1, .16, .01, .05 * m, .056 * m], [s * .099, .32, .014, .062 * m, .068 * m], [s * .098, .46, .002, .06 * m, .064 * m], [s * .098, .52, -.004, .064 * m, .068 * m], [s * .095, .68, 0, .078 * m, .084 * m], [s * .09, .84, .002, .09 * m, .1 * m], ...(tran ? [[s * .075, .9, .004, .05, .06]] : [[s * .08, .97, .004, .088, .1]])], 9, w, tran ? da : d.quan);
    const got = d.kieu === 'dam' ? .035 : 0;
    ong([[s * .1, 0, -.045, .043, .115], [s * .1, .03, -.045, .047, .12], [s * .1, .055 + got * .3, -.03, .044, .1], [s * .1, .085 + got * .5, .005, .04, .056], [s * .1, .1 + got * .5, .008, 0, 0]], 10, 'chan' + k, d.giay);
  }
  /* thân */
  const vaiR = nu ? .165 : .192, eo = nu ? .108 : .142, hongR = nu ? .158 : .16;
  const than = d.kieu === 'dam' ? [[0, 1.0, .004, .15, .118], [0, 1.1, 0, .112, .088], [0, 1.2, -.004, .128, .1], [0, 1.29, -.014, .146, .118], [0, 1.36, -.008, .15, .1], [0, 1.4, 0, .146, .08]]
    : [[0, d.kieu === 'khoac' ? .97 : .84, .006, hongR + (d.kieu === 'khoac' ? -.004 : .022), .13], [0, .98, .004, hongR + .006, .125], [0, 1.1, 0, eo, nu ? .098 : .108], [0, 1.22, -.002, eo + .022, .116], [0, 1.33, -.004, vaiR - .012, nu ? .122 : .126], [0, 1.415, .002, vaiR, .1], [0, 1.455, .006, vaiR * .82, .082], [0, 1.485, .01, .075, .062]];
  const wThan = (x, y) => y < 1.02 ? [['hong', 1]] : y < 1.2 ? noi('hong', 'lung', 1.1, .08)(x, y) : noi('lung', 'nguc', 1.26, .06)(x, y);
  ong(than, 16, d.kieu === 'dam' ? wThan : (x, y, z) => y < .93 ? [['hong', .7], [x < 0 ? 'duiT' : 'duiP', .3]] : wThan(x, y), d.chinh, .86);
  if (d.kieu === 'dam') {
    ong([[0, 1.385, .002, .143, .078], [0, 1.44, .008, .12, .066], [0, 1.485, .012, .062, .054]], 14, 'nguc', da, .9);                       // vai trần
    ong([[0, .3, .02, .235, .235], [0, .34, .02, .232, .23], [0, .62, .008, .206, .2], [0, .86, .002, .18, .16], [0, 1.0, .004, .153, .12], [0, 1.05, .002, .128, .1]], 20,
      (x, y) => { const t = 1 - muot(.4, .98, y), r = muot(-.09, .09, x), k = Math.min(1, 1.12 * t); return [['hong', 1 - k], ['duiP', k * r], ['duiT', k * (1 - r)]]; }, (x, y, z) => (Math.round(Math.atan2(z, x) / TAU * 20) & 1) ? d.chinh : d.phu);
    ong([[0, 1.07, 0, .118, .094], [0, 1.1, 0, .115, .091]], 16, wThan, d.nhan, .86);                                                        // thắt lưng
  }
  /* mảng trước ngực, bám theo mặt thân */
  const mat = (y, a, lo) => { let i = 1; while (i < than.length - 1 && than[i][1] < y) i++; const p = than[i - 1], q = than[i], t = P.kep((y - p[1]) / (q[1] - p[1]), 0, 1), L = k => p[k] + (q[k] - p[k]) * t, f = e => Math.sign(e) * Math.pow(Math.abs(e), .86); return [f(Math.sin(a)) * L(3) * lo, y, L(2) - f(Math.cos(a)) * L(4) * lo]; };
  const manh = (y0, y1, f0, f1, mau, lo) => { const pos = [], idx = [], N = 12; for (let i = 0; i <= N; i++) { const t = i / N, y = y0 + (y1 - y0) * t, a = f0(t), b = f1(t); for (let j = 0; j < 4; j++) pos.push(...mat(y, a + (b - a) * j / 3, lo + .035 * muot(1.38, 1.46, y))); } for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const p = i * 4 + j; idx.push(p, p + 1, p + 5, p, p + 5, p + 4); } dong(pos, idx.reverse(), wThan, mau); };
  if (d.kieu === 'vest') {
    manh(1.1, 1.462, t => -.05 - .62 * t, t => .05 + .62 * t, d.phu, 1.06); manh(1.12, 1.45, () => -.11, () => .11, d.nhan, 1.105);
    const ve = new THREE.Color(d.chinh).offsetHSL(0, 0, .055).getHex(); manh(1.08, 1.45, t => -.3 - .62 * t, t => -.04 - .56 * t, ve, 1.09); manh(1.08, 1.45, t => .04 + .56 * t, t => .3 + .62 * t, ve, 1.09); ong([[0, 1.445, .008, .086, .078], [0, 1.5, .012, .062, .062], [0, 1.515, .012, .058, .058]], 14, 'nguc', d.phu);
    manh(1.0, 1.02, () => -.07, () => .07, d.nhan, 1.04); if (d.dai) for (const s of [-1, 1]) cau(s * .19, 1.455, 0, .055, .022, .06, 'nguc', d.nhan, 8, 5);
  }
  if (d.kieu === 'khoac') { ong([[0, 1.445, .008, .086, .078], [0, 1.49, .012, .06, .06]], 14, 'nguc', d.phu); manh(.985, 1.462, t => -.12 - .42 * t, t => .12 + .42 * t, d.phu, 1.045); for (const s of [-1, 1]) manh(.985, 1.455, t => s * (.13 + .42 * t) - .035, t => s * (.13 + .42 * t) + .035, d.nhan, 1.07); ong([[0, .955, .006, hongR + .004, .132], [0, 1.0, .005, hongR + .008, .13]], 16, 'hong', new THREE.Color(d.chinh).multiplyScalar(.6).getHex(), .86); }
  /* tay */
  for (const [k, s] of [['T', -1], ['P', 1]]) {
    const tran = d.kieu === 'dam', m = tran ? .74 : nu ? .92 : 1.05, X = nu ? .02 : 0, w = (x, y) => y > 1.36 ? [['vai' + k, 1 - .45 * muot(1.38, 1.47, y)], ['nguc', .45 * muot(1.38, 1.47, y)]] : noi('khu' + k, 'vai' + k, 1.16, .05)(x, y);
    ong([[s * (.225 - X), .925, -.004, .031 * m, .034 * m], [s * (.224 - X), .98, -.002, .037 * m, .04 * m], [s * (.22 - X), 1.08, 0, .043 * m, .047 * m], [s * (.215 - X), 1.17, .002, .045 * m, .048 * m], [s * (.206 - X), 1.29, 0, .052 * m, .056 * m], [s * (.192 - X), 1.39, 0, .058 * m, .064 * m], [s * (.166 - X), 1.445, .002, .046 * m, .056 * m], [s * (.13 - X), 1.462, .004, 0, 0]], 9, w, tran ? da : d.chinh);
    if (!tran) ong([[s * (.226 - X), .905, -.004, .029, .032], [s * (.226 - X), .932, -.004, .031, .034]], 9, 'khu' + k, d.phu);
    cau(s * (.228 - X), .868, -.006, .024, .056, .036, 'tay' + k, da, 8, 7); cau(s * (.212 - X), .885, -.036, .013, .032, .014, 'tay' + k, da, 6, 5);
  }
  /* cổ, đầu, mặt */
  ong([[0, 1.45, .012, .054 * co, .054 * co], [0, 1.5, .008, .047 * co, .05 * co], [0, 1.57, .004, .048 * co, .054 * co]], 10, 'dau', daDam);
  const hx = nu ? .102 : .107, hy = .138, hz = .118, Y = 1.655;
  cau(0, Y, -.004, hx, hy, hz, 'dau', da, 16, 13, q => { const t = Math.max(0, -q[1]); q[0] *= 1 - (nu ? .36 : .26) * t * t; q[2] = q[2] * (1 - .16 * t) - .07 * t; });
  for (const s of [-1, 1]) {
    cau(s * .037, Y + .002, -.1115, .0215, nu ? .0185 : .0155, .009, 'dau', 0xfbf6ee, 8, 6); cau(s * .036, Y + .001, -.118, .0122, nu ? .0148 : .013, .006, 'dau', 0x2a1710, 8, 6); cau(s * .033, Y + .006, -.1235, .0032, .0035, .002, 'dau', 0xffffff, 5, 4);
    cau(s * .039, Y + .034, -.112, .022, nu ? .0035 : .0052, .006, 'dau', d.mauToc, 7, 4); if (nu) cau(s * .039, Y + .0165, -.1155, .0225, .0038, .006, 'dau', 0x120a0c, 7, 4);
    cau(s * (hx + .001), Y - .008, .008, .011, .026, .017, 'dau', da, 7, 6); if (nu) cau(s * (hx + .006), Y - .045, .004, .007, .012, .007, 'dau', d.nhan, 6, 5);
  }
  cau(0, Y - .026, -.124, .0105, .02, .013, 'dau', da, 7, 6); cau(0, Y - .064, -.1115, nu ? .021 : .022, nu ? .0075 : .0045, .007, 'dau', nu ? 0xb8344a : 0x9c5a48, 8, 5, q => { q[1] += q[0] * q[0] * (nu ? .7 : 1.1); });
  /* tóc: vỏ bọc sọ, phần trước trán thụt vào dưới da */
  const T = d.mauToc;
  cau(0, Y + .012, .008, hx * 1.13, hy * 1.09, hz * 1.13, 'dau', T, 18, 14, q => { const tran = d.toc === 'ngan' ? .44 : .34, mep = d.toc === 'ngan' ? -.12 : -.5, lui = q[2] < .1 ? 1 : 0, chan = q[2] < -.25 ? tran + q[0] * .22 : mep - (q[2] > .1 ? .35 : 0); if (q[1] < chan && (lui || q[1] < mep - .35)) { q[0] *= .8; q[2] *= .8; } if (d.toc === 'ngan' && q[1] > .4 && q[2] < .1) q[1] += .07 * (1 - q[2]); });
  if (d.toc === 'dai') ong([[0, 1.3, .1, .07, .02], [0, 1.36, .105, .1, .034], [0, 1.47, .094, .108, .05], [0, 1.6, .06, .112, .075], [0, 1.72, .04, .1, .08]], 12, (x, y) => noi('nguc', 'dau', 1.48, .08)(x, y), T);
  if (d.toc === 'bob') ong([[0, 1.535, .035, .1, .088], [0, 1.56, .034, .118, .1], [0, 1.65, .03, .121, .108], [0, 1.74, .02, .1, .1]], 14, 'dau', T);
  if (d.toc === 'bui') cau(0, Y + .11, .085, .055, .052, .052, 'dau', T, 10, 8);
  if (d.mu) { ong([[0, Y + .068, 0, .124, .134], [0, Y + .1, 0, .126, .136], [0, Y + .19, .004, .118, .128], [0, Y + .195, .004, 0, 0]], 16, 'dau', d.mu); ong([[0, Y + .072, 0, .128, .138], [0, Y + .096, 0, .129, .139]], 16, 'dau', d.nhan); }
  const g = mergeGeometries(ro); kho.set(d.id, g); return g;
}

const lam = (a, b, t) => a + (b - a) * t;
export function taoNguoi(d) {
  const nhom = new THREE.Group(), B = {}, goc = {}, ds = XUONG.map(([t, cha, x, y, z]) => { const b = new THREE.Bone(); goc[t] = [x, y, z]; b.position.set(x, y, z); if (cha) { b.position.x -= goc[cha][0]; b.position.y -= goc[cha][1]; b.position.z -= goc[cha][2]; B[cha].add(b); } B[t] = b; return b; });
  let luoi = null; const mac = moi => { const cu = luoi; luoi = new THREE.SkinnedMesh(hinh(moi), VL); luoi.frustumCulled = false; if (cu) nhom.remove(cu); else { nhom.add(ds[0]); nhom.updateMatrixWorld(true); } nhom.add(luoi); luoi.bind(khung, new THREE.Matrix4()); ra.dang = moi; nhom.userData.vay = moi.kieu === 'dam'; };
  for (const b of ds) b.updateMatrixWorld(true); ds[0].updateMatrixWorld(true); const khung = new THREE.Skeleton(ds);
  let pha = Math.random() * 6, t = Math.random() * 9, di = 0, chay = 0, cu = null, cuT = 0, ho = 0, nhun = 0, chanCu = 1;
  const DAI = { vay: 1.9, cui: 1.7, nhay: 4.2 };
  const ra = { nhom, B, dang: d, mac, onBuoc: null, get cuChi() { return cu; }, lam(x) { cu = x; cuT = 0; },
    buoc(dt, v) {
      t += dt; const k = 1 - Math.exp(-dt * 10); di = lam(di, P.kep(v / 1.4, 0, 1), k); chay = lam(chay, P.kep((v - P.DI) / (P.CHAY - P.DI), 0, 1), k);
      pha += v * dt * Math.PI / lam(.7, 1.5, chay); const s = Math.sin(pha), c = Math.cos(pha), nu = ra.dang.kieu !== 'vest', sang = c > 0 ? 1 : -1; if (sang !== chanCu) { chanCu = sang; if (di > .5 && ra.onBuoc) ra.onBuoc(chay); }
      if (cu) { cuT += dt; if (cuT > DAI[cu] || (v > .8 && cu !== 'vay')) cu = null; } ho = lam(ho, cu ? 1 : 0, 1 - Math.exp(-dt * 9));
      const A = lam(nu ? .44 : .46, nhom.userData.vay ? .66 : .86, chay) * di, tho = Math.sin(t * 1.7) * (1 - di), dung = 1 - di;
      const dau = B.dau.rotation, hong = B.hong, lung = B.lung.rotation, nguc = B.nguc.rotation;
      hong.position.y = .95 + (Math.abs(c) - .5) * lam(.03, .06, chay) * di + tho * .002 - .012 * di; hong.position.x = s * .014 * di + Math.sin(t * .6) * .012 * dung;
      hong.rotation.set(-lam(.03, .16, chay) * di, s * lam(.1, .16, chay) * di, c * (nu ? .07 : .035) * di + Math.sin(t * .6) * .025 * dung);
      lung.set(-lam(.02, .1, chay) * di + tho * .006, -s * .1 * di, -hong.rotation.z * .7); nguc.set(-lam(.01, .06, chay) * di + tho * .014, -s * .14 * di, -hong.rotation.z * .4); dau.set(lam(.03, .22, chay) * di + Math.sin(t * .5) * .03 * dung, s * .08 * di + Math.sin(t * .37) * .16 * dung, 0);
      for (const [q, e] of [['T', 1], ['P', -1]]) {
        const a = s * e, b = c * e, nang = Math.max(0, b);                                // nang: chân đang đưa về trước
        B['dui' + q].rotation.set(a * A + lam(.03, .2, chay) * di - hong.rotation.x, 0, (e > 0 ? -1 : 1) * .02 * dung - hong.rotation.z);
        B['goi' + q].rotation.x = -(nang * lam(.95, 1.75, chay) + lam(.08, .3, chay)) * di - .02 * dung;
        B['chan' + q].rotation.x = (Math.max(0, a) * .22 - Math.max(0, -a) * lam(.3, .55, chay)) * di;
        const ng = e > 0 ? -1 : 1; B['vai' + q].rotation.set(-a * lam(.42, .95, chay) * di + .04 * dung, 0, ng * (lam(.09, .16, chay) + tho * .012)); B['khu' + q].rotation.set(lam(.16, lam(.28, 1.45, chay), di), 0, 0);
      }
      if (ho > .01) {                                                                      // cử chỉ chồng lên dáng đứng hoặc đi
        const u = ra.cuCuoi = cu || ra.cuCuoi, vp = B.vaiP.rotation, kp = B.khuP.rotation, vt = B.vaiT.rotation, kt = B.khuT.rotation;
        if (u === 'vay') { vp.set(lam(vp.x, .25, ho), 0, lam(vp.z, 2.25, ho)); kp.set(lam(kp.x, .2, ho), 0, ho * (.35 + Math.sin(cuT * 11) * .42)); dau.z = -.1 * ho; }
        if (u === 'cui') { const g = Math.sin(P.kep(cuT / DAI.cui, 0, 1) * Math.PI) * ho; lung.x -= .5 * g; nguc.x -= .28 * g; dau.x -= .15 * g; vp.set(lam(vp.x, .75, g), -.5 * g, lam(vp.z, -.25, g)); kp.x = lam(kp.x, 1.7, g); }
        if (u === 'nhay') { const n = cuT * 7.4, h = Math.sin(n); hong.position.x += h * .05 * ho; hong.position.y -= (.03 + .03 * Math.cos(n * 2)) * ho; hong.rotation.z += h * .12 * ho; nguc.z -= h * .16 * ho; dau.z += h * .1 * ho; nguc.y += Math.sin(n / 2) * .3 * ho;
          vp.set(lam(vp.x, .7 + h * .35, ho), 0, lam(vp.z, .5, ho)); kp.x = lam(kp.x, 1.7, ho); vt.set(lam(vt.x, .7 - h * .35, ho), 0, lam(vt.z, -.5, ho)); kt.x = lam(kt.x, 1.7, ho);
          for (const q of ['T', 'P']) { B['dui' + q].rotation.x += .16 * ho; B['goi' + q].rotation.x -= .3 * ho; B['chan' + q].rotation.x += .14 * ho; B['dui' + q].rotation.z -= h * .12 * ho; } }
      }
    } };
  mac(d); return ra;
}
