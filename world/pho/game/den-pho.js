/* PHỐ LUMA — hình của phần thắp đèn (luật ở core/den.js). Mỗi khu game một cổng vòm 25 bóng trước cửa.
 * Mức 1 vũng sáng · 2 chậu hoa · 3 cờ đuôi nheo, bóng chạy · 4 đèn lồng cao · 5 cảnh riêng của khu bay trên mái.
 * Cổng, bóng, quầng, vũng sáng, đồ trang trí: năm lệnh vẽ cho cả phố; cảnh mức 5 thêm một lệnh mỗi khu đang thấy. */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/utils/BufferGeometryUtils.js';
const PI = Math.PI, C = new THREE.Color(), M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), Q4 = new THREE.Quaternion(), EU = new THREE.Euler(), S3 = new THREE.Vector3();
const TAT = new THREE.Color(0x7d7187), MAU = { reef: 0x6fe9f0, bonbon: 0xff9cbd, blocks: 0xc3a2ff, slice: 0xffb04a, swim: 0x7fd4ff, roe: 0xffd25e };
/* khung cổng theo từng nhà: nửa rộng, cao, dời ra trước cửa */
const KHUNG = { reef: [1.75, 3.5, 1.15], bonbon: [1.75, 3.5, .4], blocks: [1.9, 3.7, .5], slice: [2, 3.6, .5], swim: [1.9, 3.5, -.2], roe: [1.9, 3.3, .3] };
const son = (g, mau) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new Float32Array(n * 3); C.set(mau); for (let i = 0; i < n; i++) c.set([C.r, C.g, C.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const cau = (r, x = 0, y = 0, z = 0, s = 8) => new THREE.SphereGeometry(r, s, s * .7 | 0).translate(x, y, z), hop = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), tru = (a, b, h, x, y, z, s = 10) => new THREE.CylinderGeometry(b, a, h, s).translate(x, y + h / 2, z);

/* cảnh mức 5: hình một món, số món, và chỗ đứng của món i lúc t (hệ của nhà, z dương là ra cửa) */
const xoay = (x, y, z, rx, ry, rz, k) => { V3.set(x, y, z); Q4.setFromEuler(EU.set(rx, ry, rz)); S3.setScalar(k); };
const CANH = {
  reef: { n: 16, hinh: () => [son(cau(.3, 0, 0, 0, 10).scale(1, .62, .4), 0xffa03c), son(new THREE.ConeGeometry(.2, .3, 4).rotateZ(-PI / 2).scale(1, 1, .3).translate(-.38, 0, 0), 0xff7a2e), son(cau(.05, .2, .05, .1, 6), 0x2a2036)], buoc: (i, t) => { const a = t * .45 + i * .39, r = 3.6 + (i % 3) * .5; xoay(Math.cos(a) * r, 7.4 + Math.sin(t * .8 + i) * .5 + (i % 4) * .45, Math.sin(a) * r, 0, -a - PI / 2, Math.sin(t * 5 + i) * .08, .8 + (i % 3) * .2); } },
  bonbon: { n: 16, hinh: () => [son(cau(.24, 0, 0, 0, 10), 0xff5f91), son(new THREE.ConeGeometry(.16, .24, 8).rotateZ(PI / 2).translate(.32, 0, 0), 0xffe6c8), son(new THREE.ConeGeometry(.16, .24, 8).rotateZ(-PI / 2).translate(-.32, 0, 0), 0xffe6c8)], buoc: (i, t) => { const u = (t * .09 + i / 16) % 1, a = i * 2.4 + t * .3; xoay(Math.cos(a) * (2 + i % 3), 9.4 - u * 5, Math.sin(a) * 1.6 + 2, t + i, t * .7 + i, i, Math.min(1, u * 8, (1 - u) * 8)); } },
  blocks: { n: 12, hinh: () => [son(hop(.42, .42, .42, -.44, 0, 0), 0xb58cff), son(hop(.42, .42, .42, 0, 0, 0), 0xc9a8ff), son(hop(.42, .42, .42, .44, 0, 0), 0xb58cff), son(hop(.42, .42, .42, 0, .44, 0), 0xe0ccff)], buoc: (i, t) => { const u = (t * .12 + i / 12) % 1; xoay((i % 4 - 1.5) * 1.35, 10.4 - u * 5.2, (i % 3 - 1) * 1.1, 0, .2, Math.round(u * 4 + i) * PI / 2, Math.min(1, u * 8, (1 - u) * 8)); } },
  slice: { n: 12, hinh: () => [son(cau(.3, 0, 0, 0, 10).scale(1, .95, 1), 0xff6a4a), son(tru(.02, .02, .14, 0, .26, 0, 5), 0x5c7a34), son(cau(.1, .1, .36, 0, 6).scale(1, .4, .6), 0x7cc243)], buoc: (i, t) => { const u = (t * .38 + i / 12 * 3) % 1, b = i % 6 - 2.5; xoay(b * .9 + (u - .5) * (i % 2 ? 1 : -1), 4.2 + 4 * 4 * u * (1 - u) * .8, .4 + (i % 3) * .3, t * 2 + i, 0, t * 1.6 + i, Math.min(1, u * 8, (1 - u) * 8)); } },
  swim: { n: 18, hinh: () => [son(cau(.24, 0, 0, 0, 10), 0xc8f4ff), son(cau(.07, .1, .12, .14, 6), 0xffffff)], buoc: (i, t) => { const u = (t * .11 + i / 18) % 1; xoay((i % 5 - 2) * 1.2 + Math.sin(t + i) * .3, 1.2 + u * 8, 1.4 + (i % 4) * .4, 0, 0, 0, Math.min(1, u * 6, (1 - u) * 6) * (.5 + (i % 3) * .3)); } },
  roe: { n: 20, hinh: () => [son(cau(.2, 0, 0, 0, 10), 0xffa62e), son(cau(.08, .05, .06, .1, 6), 0xffe9a0)], buoc: (i, t) => { const u = (t * .08 + i / 20) % 1, a = u * 12.6 + i * .1; xoay(Math.cos(a) * (2.6 - u * 1.4), 1 + u * 7, Math.sin(a) * (2.6 - u * 1.4), 0, 0, 0, Math.min(1, u * 6, (1 - u) * 6) * (.7 + (i % 3) * .25)); } }
};

export function dungDen({ scene, B, D, tq, gfx, calm }) {
  const K = D.KHU, N = D.BONG, nhe = gfx === 'nhe', cho = K.map(k => { const n = B.nha[k], w = KHUNG[k]; return { k, n, w, m: new THREE.Matrix4().makeRotationY(n.ry).setPosition(n.x, 0, n.z), z: n.r + w[2] }; });
  /* cung vòm: chân thẳng 45% rồi bán nguyệt dẹt; u 0..1 từ chân trái sang chân phải */
  const cung = (c, u) => { const [w, h] = c.w, chan = h * .5, a = w * PI * .5 * (1 + (h - chan) / w) / 1, L = chan * 2 + a, s = u * L; if (s < chan) return [-w, s]; if (s > L - chan) return [w, L - s]; const g = PI - (s - chan) / a * PI; return [Math.cos(g) * w, chan + Math.sin(g) * (h - chan)]; };
  const cong = [], bong = [], phu = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const c of cho) {
    const ds = []; for (let i = 0; i <= 28; i++) { const [x, y] = cung(c, i / 28); ds.push(new THREE.Vector3(x, y, c.z)); }
    for (const g of [son(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ds), 44, .055, 6), 0xd9a24a), ...[-1, 1].map(s => son(tru(.17, .12, .3, s * c.w[0], 0, c.z), 0xf3dcc0))]) cong.push(g.applyMatrix4(c.m));
    for (let i = 0; i < N; i++) { const [x, y] = cung(c, (i + .9) / (N + .8)); V3.set(x, y, c.z + .1).applyMatrix4(c.m); bong.push({ p: V3.clone(), khu: c.k, i, on: 0, no: 0 }); }
  }
  const mc = new THREE.Mesh(mergeGeometries(cong), phu); mc.matrixAutoUpdate = false; scene.add(mc);
  const mb = new THREE.InstancedMesh(new THREE.SphereGeometry(.088, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), bong.length); mb.frustumCulled = false; scene.add(mb);
  const them = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  /* quầng của bóng và tia pháo khi lên mức dùng chung một lưới điểm */
  const PHAO = 48, tongDiem = bong.length + PHAO, gp = new THREE.BufferGeometry(), pp = new Float32Array(tongDiem * 3), pc = new Float32Array(tongDiem * 3); bong.forEach((b, i) => pp.set([b.p.x, b.p.y, b.p.z], i * 3));
  gp.setAttribute('position', new THREE.BufferAttribute(pp, 3)); gp.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  const md = new THREE.ShaderMaterial({ ...them, uniforms: { t: { value: tq }, H: { value: 800 } }, vertexShader: 'attribute vec3 color;varying vec3 c;uniform float H;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=-v.z;c=color*smoothstep(.6,3.,d);gl_Position=projectionMatrix*v;gl_PointSize=min(.62*H*projectionMatrix[1][1]*.5/d,H*.12);}', fragmentShader: 'uniform sampler2D t;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*texture2D(t,gl_PointCoord).a;\n#include <colorspace_fragment>\n}' });
  const mp = new THREE.Points(gp, md); mp.frustumCulled = false; mp.renderOrder = 6; scene.add(mp);
  const gv = mergeGeometries(cho.map(c => { const g = new THREE.PlaneGeometry(9, 9).rotateX(-PI / 2).translate(0, .045, c.z + 1.6).applyMatrix4(c.m); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12), 3)); return g; })), mv = new THREE.Mesh(gv, new THREE.MeshBasicMaterial({ map: tq, vertexColors: true, ...them })); mv.renderOrder = 3; scene.add(mv);

  let so = {}, doTrang = null, canh = {}, gio = 0; const phao = [], hangCho = [];
  function trangTri() {                                                       // đồ mức 2, 3, 4: gộp lại một lưới, chỉ làm khi có khu lên mức
    const ds = []; for (const c of cho) {
      const m = D.muc(so[c.k] || 0), [w, h] = c.w, A = (g, mau) => ds.push(son(g, mau).applyMatrix4(c.m));
      if (m >= 2) for (const s of [-1, 1]) { const x = s * (w + .55), z = c.z - .1; A(tru(.24, .34, .42, x, 0, z), 0xfff0dc); for (let i = 0; i < 7; i++) { const a = i * .9; A(new THREE.IcosahedronGeometry(.17 + (i % 3) * .03, 0).translate(x + Math.cos(a) * .2, .55 + (i % 3) * .13, z + Math.sin(a) * .2), i % 3 ? MAU[c.k] : 0x5cab55); } }
      if (m >= 3) for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, x = (u - .5) * 2 * w, y = h * .5 + Math.sin(PI * Math.min(.96, Math.max(.04, u))) * h * .5 - .28; A(new THREE.ConeGeometry(.14, .34, 3).rotateX(PI).scale(1, 1, .18).translate(x * .9, y - .1, c.z - .02), i % 2 ? 0xfff2d8 : MAU[c.k]); }
      if (m >= 4) for (const s of [-1, 1]) { const x = s * (w + 1.25), z = c.z - .5; A(tru(.06, .05, 4.4, x, 0, z, 6), 0xd9a24a); A(hop(.6, .05, .05, x - s * .3, 4.3, z), 0xd9a24a); A(cau(.3, x - s * .58, 3.85, z, 10).scale(1, 1, 1), MAU[c.k]); A(tru(.1, .1, .08, x - s * .58, 4.1, z, 8), 0xd9a24a); }
    }
    if (doTrang) { scene.remove(doTrang); doTrang.geometry.dispose(); doTrang = null; } if (ds.length) { doTrang = new THREE.Mesh(mergeGeometries(ds), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a1c18 })); doTrang.matrixAutoUpdate = false; scene.add(doTrang); }
    for (const c of cho) if (D.muc(so[c.k] || 0) >= D.MUC && !canh[c.k]) {
      const k = CANH[c.k], n = nhe ? k.n >> 1 : k.n, o = new THREE.InstancedMesh(mergeGeometries(k.hinh()), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a2a22 }), n); o.matrix.copy(c.m); o.matrixAutoUpdate = false; o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 6, 1), 7); canh[c.k] = { o, k, n }; scene.add(o); datCanh(canh[c.k], 3.7);
    }
  }
  function datCanh(c, t) { for (let i = 0; i < c.n; i++) { c.k.buoc(i, t); c.o.setMatrixAt(i, M4.compose(V3, Q4, S3)); } c.o.instanceMatrix.needsUpdate = true; }
  const NONG = new THREE.Color(0xffc861), T = new THREE.Color();
  function veBong(i, t) {                                                     // một bóng: tắt là thủy tinh xám, sáng là vàng ấm pha màu khu; mức 3 trở lên bóng chạy
    const b = bong[i], chay = !calm && b.on && D.muc(so[b.khu] || 0) >= 3 ? .78 + .22 * Math.sin(t * 3.2 - b.i * .7) : 1, k = b.on * chay; T.set(MAU[b.khu]).lerp(NONG, .82); C.copy(TAT).lerp(T, b.on).multiplyScalar(b.on ? .8 + .35 * k : 1); mb.setColorAt(i, C);
    M4.makeScale(1 + b.on * .25 + b.no * 1.6, 1 + b.on * .25 + b.no * 1.6, 1 + b.on * .25 + b.no * 1.6).setPosition(b.p); mb.setMatrixAt(i, M4); C.set(MAU[b.khu]).lerp(NONG, .7).multiplyScalar(k * .8 + b.no * 1.6); pc.set([C.r, C.g, C.b], i * 3);
  }
  function vung() { const a = gv.attributes.color; cho.forEach((c, j) => { const b = so[c.k] || 0; C.set(MAU[c.k]).multiplyScalar(b < D.MOI ? 0 : .1 + .34 * (b - D.MOI) / (N - D.MOI)); for (let i = 0; i < 4; i++) a.setXYZ(j * 4 + i, C.r, C.g, C.b); }); a.needsUpdate = true; }
  function dat(moi) { so = { ...moi }; for (const b of bong) { b.on = b.i < (so[b.khu] || 0) ? 1 : 0; b.no = 0; } trangTri(); vung(); veHet(0); }
  function veHet(t) { for (let i = 0; i < bong.length; i++) veBong(i, t); mb.instanceColor.needsUpdate = mb.instanceMatrix.needsUpdate = gp.attributes.color.needsUpdate = true; }
  /* sáng dần từng bóng từ số cũ lên số mới; moiBong gọi ở từng bóng, xong gọi khi hết */
  function len(khu, den, { nhip = .16, tre = 0, moiBong, xong } = {}) { const tu = so[khu] || 0; for (let i = tu; i < den; i++) hangCho.push({ luc: gio + tre + (i - tu) * nhip, khu, i, moiBong, xong: i === den - 1 ? xong : null }); }
  function no(khu) { const c = cho.find(c => c.k === khu), a = gp.attributes.position; for (let i = 0; i < PHAO; i++) { V3.set((Math.random() - .5) * .6, c.w[1], c.z + .3).applyMatrix4(c.m); const g = i / PHAO * PI * 2, v = 2 + Math.random() * 2.6; phao[i] = { x: V3.x, y: V3.y, z: V3.z, vx: Math.cos(g) * v * .7, vy: 1.6 + Math.random() * 3.4, vz: Math.sin(g) * v * .7, t: 0, d: 1 + Math.random() * .8, m: i % 3 ? MAU[khu] : 0xfff0c0 }; } a.needsUpdate = true; }
  let khungCuoi = -9;
  function buoc(t, dt) {
    gio = t; let dong = false;
    for (let i = hangCho.length - 1; i >= 0; i--) { const h = hangCho[i]; if (h.luc > t) continue; hangCho.splice(i, 1); const b = bong[cho.findIndex(c => c.k === h.khu) * N + h.i], cu = D.muc(so[h.khu] || 0); b.on = 1; b.no = calm ? 0 : 1; so[h.khu] = Math.max(so[h.khu] || 0, h.i + 1); const moi = D.muc(so[h.khu]); if (moi > cu) { trangTri(); if (!calm) no(h.khu); } vung(); if (h.moiBong) h.moiBong(h.i, moi > cu ? moi : 0); if (h.xong) h.xong(); dong = true; }
    for (const b of bong) if (b.no > 0) { b.no = Math.max(0, b.no - dt * 2.6); dong = true; }
    if (dong || (!calm && t - khungCuoi > (nhe ? .12 : .05))) { khungCuoi = t; veHet(t); }
    if (phao.length) { const a = gp.attributes.position; let con = false; phao.forEach((p, i) => { const j = bong.length + i; p.t += dt; const k = Math.max(0, 1 - p.t / p.d); p.vy -= dt * 4.5; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; a.setXYZ(j, p.x, Math.max(.1, p.y), p.z); C.set(p.m).multiplyScalar(k * 1.3); pc.set([C.r, C.g, C.b], j * 3); if (k) con = true; }); a.needsUpdate = gp.attributes.color.needsUpdate = true; if (!con) phao.length = 0; }
    if (!calm) for (const k in canh) datCanh(canh[k], t);
  }
  return { dat, len, buoc, cao(H) { md.uniforms.H.value = H; }, get so() { return { ...so }; }, get ban() { return hangCho.length > 0; } };
}
