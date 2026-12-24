/* PHỐ LUMA — nhân vật (dáng thanh niên cách điệu, khoảng bốn đầu rưỡi, Sếp chốt 24/12: đừng trẻ con) ghép từ từng món (đầu, tóc, áo, quần, giày, đồ kèm) nặn sẵn ở ../nguoi/*.bin (xưởng: pho/tools/nan_nguoi.py). Mỗi người gộp thành một lưới gắn xương, một lần vẽ.
 * taoNguoi(DANG[i]) → {nhom, buoc(dt, tốc độ), lam(cử chỉ), mac(dáng), mat(biểu cảm), dang}. Mặt nhìn về -z. Cử chỉ: 'vay' vẫy, 'cui' cúi chào, 'nhay' nhún nhảy.
 * Mặt vẽ bằng canvas, 4 ô: 0 thường, 1 nhắm, 2 cười, 3 ngạc nhiên. Da mặt nằm luôn trong ảnh nên không có mép dán. */
import * as THREE from 'three';
import P from './loi.js';

const XUONG = [['hong', null, 0, .60, 0], ['lung', 'hong', 0, .70, 0], ['nguc', 'lung', 0, .82, 0], ['dau', 'nguc', 0, 1.03, .005],
  ['vaiT', 'nguc', -.140, .938, 0], ['khuT', 'vaiT', -.212, .775, 0], ['tayT', 'khuT', -.281, .622, 0], ['vaiP', 'nguc', .140, .938, 0], ['khuP', 'vaiP', .212, .775, 0], ['tayP', 'khuP', .281, .622, 0],
  ['duiT', 'hong', -.068, .575, 0], ['goiT', 'duiT', -.074, .335, 0], ['chanT', 'goiT', -.078, .08, .008], ['duiP', 'hong', .068, .575, 0], ['goiP', 'duiP', .074, .335, 0], ['chanP', 'goiP', .078, .08, .008]];      // trùng với pho/tools/nan_khoi.py
const CHAN = 1.13, DAU = .82, CO = 1.045; const ha = y => y < .08 ? y : y < .56 ? .08 + (y - .08) * CHAN : y + .48 * (CHAN - 1); for (const x of XUONG) x[3] = ha(x[3]);      // như ha() ở nan_khoi.py
const HONG = XUONG[0][3], NGHIENG = .2, TAU = Math.PI * 2, SLOT = ['da', 'toc', 'chinh', 'phu', 'nhan', 'quan', 'giay', 'trang', 'den', 'vang', 'dau', 'toc2', 'chinh2', 'quan2', 'giay2'];

/* toc, ao, quan, giay: tên món; kem: đồ kèm; còn lại là màu. mat: kiểu mặt 'nam' | 'nu'; mauMat: màu mắt */
export const DANG = [
  { id: 'vest-den', mat: 'nam', toc: 'toc-ngan', ao: 'vest', quan: 'quan-au', giay: 'giay-tay', mauToc: 0x3a2117, da: 0xefba94, chinh: 0x2f3560, phu: 0xf6f1e6, nhan: 0xd7a53a, mauQuan: 0x2a2f55, mauGiay: 0x2a1512, mauMat: 0x6b3a1e },
  { id: 'dam-do', mat: 'nu', toc: 'toc-dai', ao: 'dam', giay: 'cao-got', mauToc: 0x4a2418, da: 0xf4c4a2, chinh: 0xb0122f, phu: 0xd22a4a, nhan: 0xf0c264, mauGiay: 0xb0122f, mauMat: 0x7a3d1c },
  { id: 'khoac-luc', mat: 'nu', toc: 'toc-bob', ao: 'vest', quan: 'quan-au', giay: 'cao-got', mauToc: 0x6b3420, da: 0xeab58e, chinh: 0x0f7462, phu: 0xf6ecd8, nhan: 0xe0a83c, mauQuan: 0x0d5f51, mauGiay: 0xe9e2d4, mauMat: 0x2f6b4a },
  { id: 'vest-kem', mat: 'nam', toc: 'toc-ngan', ao: 'vest', quan: 'quan-au', giay: 'giay-tay', mauToc: 0x1c1720, da: 0xc98a60, chinh: 0xe9dabb, phu: 0x2a1f36, nhan: 0xa31d38, mauQuan: 0xe0cfab, mauGiay: 0x5a3018, mauMat: 0x4a2a18 },
  { id: 'dam-lam', mat: 'nu', toc: 'toc-bob', ao: 'dam', giay: 'cao-got', mauToc: 0x1e1a2c, da: 0xf2c19e, chinh: 0x2448ae, phu: 0x3f72e0, nhan: 0xe4ebff, mauGiay: 0xcfd6ea, mauMat: 0x2f59a8 },
  { id: 'khoac-man', mat: 'nu', toc: 'toc-dai', ao: 'vest', quan: 'quan-au', giay: 'giay-tay', mauToc: 0x9a5730, da: 0xf5c7a6, chinh: 0x6a2670, phu: 0xf3e6ef, nhan: 0xf0c264, mauQuan: 0x2f2748, mauGiay: 0x1c1420, mauMat: 0x7a3f8a }
];
export const GACCONG = { id: 'gac-cong', mat: 'nam', toc: 'toc-ngan', ao: 'vest', quan: 'quan-au', giay: 'giay-tay', mauToc: 0x2c1a14, da: 0xf0c09a, chinh: 0xa3142e, phu: 0xf6efdf, nhan: 0xf2c04e, mauQuan: 0x1e1828, mauGiay: 0x150f14, mauMat: 0x5a3018, kem: ['mu-gac'] };

/* ---------- món: tải một lần, dùng chung ---------- */
const kho = new Map(), GOC = new URL('../nguoi/', import.meta.url);
function tai(ten) {
  if (!kho.has(ten)) kho.set(ten, fetch(new URL(ten + '.bin?v=1', GOC)).then(r => { if (!r.ok) throw new Error(ten); return r.arrayBuffer(); }).then(b => {
    const n0 = new DataView(b).getUint32(0, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n0))), n = d.n; let o = 4 + n0; const lay = (K, k) => { const a = new K(b, o, k); o += a.byteLength; return a; };
    d.pos = lay(Int16Array, n * 3); o = (o + 3) & ~3; o += 0; d.nor = lay(Int8Array, n * 4); d.mau = lay(Uint8Array, n * 4); d.xi = lay(Uint8Array, n * 4); d.xw = lay(Uint8Array, n * 4); d.idx = lay(Uint16Array, d.t * 3); return d;
  }).catch(e => { kho.delete(ten); throw e; }));
  return kho.get(ten);
}
const C = new THREE.Color(), dam = (m, k) => C.set(m).multiplyScalar(k).getHex(), nhat = (m, k) => C.set(m).lerp(new THREE.Color(0xffffff), k).getHex(), sang = m => { C.set(m); return C.r * .3 + C.g * .6 + C.b * .1; };
const bang = d => ({ da: d.da, toc: d.mauToc, toc2: d.mauToc2 ?? nhat(d.mauToc, .18), chinh: d.chinh, chinh2: d.chinh2 ?? (sang(d.chinh) > .3 ? dam(d.chinh, .82) : nhat(d.chinh, .07)), phu: d.phu, nhan: d.nhan, quan: d.mauQuan ?? d.chinh, quan2: d.mauQuan2 ?? d.nhan, giay: d.mauGiay, giay2: d.mauGiay2 ?? nhat(d.mauGiay, .08), trang: 0xfdf6ec, den: 0x1b1620, vang: 0xf0bd52, dau: 0xffffff });
async function hinh(d, nhe) {
  const mon = t => tai(nhe ? t + '.nhe' : t);
  const ao = await mon(d.ao), ten = ['dau', d.toc, d.ao, ao.tay || 'ban-tay']; if (ao.quan !== false && d.quan) { ten.push(d.quan); if ((await mon(d.quan)).chan) ten.push('chan-tran'); } if (ao.chan) ten.push(ao.chan === true ? 'chan-tran' : ao.chan); ten.push(d.giay, ...(d.kem || []));
  const ds = await Promise.all(ten.map(mon)), n = ds.reduce((a, m) => a + m.n, 0), t = ds.reduce((a, m) => a + m.t, 0), mau = bang(d), rgb = SLOT.map(s => { C.set(mau[s]); return [C.r, C.g, C.b]; });
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), loai = new Uint8Array(n * 4), xi = new Uint8Array(n * 4), xw = new Uint8Array(n * 4), idx = new Uint32Array(t * 3); let a = 0, b = 0;
  for (const m of ds) {
    for (let i = 0; i < m.n; i++) {
      const j = a + i, x = m.pos[i * 3] / 20000, y = m.pos[i * 3 + 1] / 20000, z = m.pos[i * 3 + 2] / 20000, s = m.mau[i * 4 + 1], k = m.mau[i * 4] / 255, c = rgb[s]; pos[j * 3] = x; pos[j * 3 + 1] = y; pos[j * 3 + 2] = z;
      const da = s === 0 || s === 10; col[j * 3] = c[0] * (da ? .35 + .65 * k : k); col[j * 3 + 1] = c[1] * (da ? .12 + .88 * k : k); col[j * 3 + 2] = c[2] * (da ? .1 + .9 * k : k);      // khe kẽ trên da ngả đỏ, không xám
      if (s === 10) { uv[j * 2] = .5 + Math.atan2(x, -z) * .2 / .52; uv[j * 2 + 1] = (CO + (y - .48 * (CHAN - 1) - CO) / DAU - 1.02) / .42; loai[j * 4] = 255; } loai[j * 4 + 1] = m.mau[i * 4 + 2]; loai[j * 4 + 2] = s === 1 || s === 11 ? 255 : 0; loai[j * 4 + 3] = da ? 255 : 0;
    }
    nor.set(m.nor, a * 4); xi.set(m.xi, a * 4); xw.set(m.xw, a * 4); for (let i = 0; i < m.t * 3; i++) idx[b + i] = m.idx[i] + a; a += m.n; b += m.t * 3;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('loai', new THREE.BufferAttribute(loai, 4, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(xi, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(xw, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

/* ---------- mặt: vẽ theo mét trên đầu trải phẳng (x: cung quanh đầu, y: độ cao) ---------- */
function veMat(d, net) {
  const c = document.createElement('canvas'); c.width = c.height = net * 2; const g = c.getContext('2d'), hex = m => '#' + new THREE.Color(m).getHexString(), nu = d.mat === 'nu', MI = hex(nu ? 0x2a1420 : 0x2c1a1c), MAT = d.mauMat || 0x5a3018, X = .071, Y = 1.19;
  for (let o = 0; o < 4; o++) {
    g.setTransform(1, 0, 0, 1, (o & 1) * net, (o >> 1) * net); g.save(); g.beginPath(); g.rect(0, 0, net, net); g.clip(); g.fillStyle = hex(d.da); g.fillRect(0, 0, net, net); g.transform(net / .52, 0, 0, -net / .42, net / 2, net + 1.02 * net / .42); g.lineCap = 'round'; g.lineJoin = 'round';
    const ba = (x, y, rx, ry, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }, net_ = (w, m, ve) => { g.lineWidth = w; g.strokeStyle = m; g.beginPath(); ve(); g.stroke(); };
    const bong = g.createLinearGradient(0, 1.40, 0, 1.27); bong.addColorStop(0, 'rgba(150,50,40,.34)'); bong.addColorStop(1, 'rgba(150,50,40,0)'); g.fillStyle = bong; g.fillRect(-.26, 1.27, .52, .18);        // bóng tóc đổ xuống trán
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * .116, 1.142); g.scale(1, .68); const h = g.createRadialGradient(0, 0, 0, 0, 0, .04); h.addColorStop(0, 'rgba(255,92,96,' + (nu ? .2 : .08) + ')'); h.addColorStop(1, 'rgba(255,92,96,0)'); g.fillStyle = h; g.fillRect(-.05, -.05, .1, .1); g.restore();
      g.save(); g.translate(s * X, Y); g.scale(s, 1);                              // từ đây x dương là phía đuôi mắt
      const may = o === 3 ? .016 : o === 2 ? .008 : 0; net_(nu ? .0062 : .0118, hex(C.set(d.mauToc).lerp(new THREE.Color(d.da), .18).getHex()), () => { g.moveTo(-.026, (nu ? .045 : .046) + may); g.quadraticCurveTo(.014, (nu ? .062 : .0585) + may, .038, (nu ? .047 : .043) + may); });
      if (o === 1) { net_(.0078, MI, () => { g.moveTo(-.027, -.004); g.quadraticCurveTo(.002, -.022, .031, -.002); }); if (nu) { net_(.0052, MI, () => { g.moveTo(.026, -.006); g.lineTo(.039, -.011); g.moveTo(.018, -.011); g.lineTo(.027, -.02); }); } }
      else if (o === 2) { net_(.0088, MI, () => { g.moveTo(-.028, -.012); g.quadraticCurveTo(.002, .034, .032, -.012); }); if (nu) net_(.0052, MI, () => { g.moveTo(.03, -.008); g.lineTo(.042, -.004); }); }
      else {
        const k = o === 3 ? 1.08 : 1, rx = (nu ? .0265 : .0245) * k, ry = (nu ? .0285 : .0245) * k; g.fillStyle = '#fbf4ee'; g.beginPath(); g.moveTo(-.029, -.004); g.quadraticCurveTo(-.012, ry * 1.25, .012, ry * 1.08); g.quadraticCurveTo(.028, ry * .9, .034, .006); g.quadraticCurveTo(.022, -ry * 1.12, .002, -ry * 1.04); g.quadraticCurveTo(-.02, -ry * .98, -.029, -.004); g.fill(); g.save(); g.clip(); const m = g.createLinearGradient(0, ry, 0, -ry); m.addColorStop(0, hex(dam(MAT, .16))); m.addColorStop(.45, hex(dam(MAT, .7))); C.set(MAT); m.addColorStop(1, hex(new THREE.Color(Math.min(1, C.r * 2.6 + .03), Math.min(1, C.g * 2.6 + .03), Math.min(1, C.b * 2.6 + .03)).getHex())); const l = o === 3 ? .8 : 1; ba(.001, .001, rx * .82 * l, ry * 1.06 * l, m);
        ba(.001, .002, rx * .38 * l, ry * .52 * l, hex(dam(MAT, .07))); ba(-.0075 * s + .001, .0105, .0058, .0066, '#fff'); ba(.0075 * s + .001, -.0125, .003, .0034, 'rgba(255,255,255,.8)'); g.restore();
        g.fillStyle = MI; g.beginPath(); g.moveTo(-.031, -.004); g.quadraticCurveTo(-.012, ry * 1.27, .012, ry * 1.1); g.quadraticCurveTo(.028, ry * .92, .0345, .005);                    // mí trên dày dần về đuôi mắt
        if (nu) { g.lineTo(.05, .0185); g.quadraticCurveTo(.036, ry * 1.15, .013, ry * 1.38); } else { g.lineTo(.0395, .0105); g.quadraticCurveTo(.031, ry * 1.12, .012, ry * 1.34); } g.quadraticCurveTo(-.016, ry * 1.42, -.031, -.004); g.fill();
        if (nu) net_(.0036, MI, () => { g.moveTo(.033, .0145); g.lineTo(.0475, .026); }); net_(.0022, 'rgba(110,50,44,.45)', () => { g.moveTo(-.016, ry * 1.62); g.quadraticCurveTo(.012, ry * 1.72, .034, ry * 1.18); }); net_(.0024, 'rgba(110,45,40,.55)', () => { g.moveTo(-.008, -ry * 1.05); g.quadraticCurveTo(.014, -ry * 1.16, .031, -.004); });
      }
      g.restore();
    }
    const MIEN = 1.121, MO = nu ? '#c5304c' : '#8f3d38';
    if (o === 2) { g.fillStyle = '#7a1c2c'; g.beginPath(); g.moveTo(-.027, MIEN + .008); g.quadraticCurveTo(0, MIEN + .001, .027, MIEN + .008); g.quadraticCurveTo(.02, MIEN - .029, 0, MIEN - .029); g.quadraticCurveTo(-.02, MIEN - .029, -.027, MIEN + .008); g.fill(); g.save(); g.clip(); ba(0, MIEN - .031, .017, .014, '#f0707c'); g.fillStyle = '#fff'; g.fillRect(-.02, MIEN - .003, .04, .008); g.restore(); }
    else if (o === 3) { ba(0, MIEN - .006, .0105, .0135, '#7a1c2c'); ba(0, MIEN - .012, .007, .006, '#f0707c'); }
    else if (nu) { g.fillStyle = MO; g.beginPath(); g.moveTo(-.021, MIEN + .003); g.quadraticCurveTo(-.007, MIEN + .0065, 0, MIEN + .0025); g.quadraticCurveTo(.007, MIEN + .0065, .021, MIEN + .003); g.quadraticCurveTo(.009, MIEN - .012, 0, MIEN - .012); g.quadraticCurveTo(-.009, MIEN - .012, -.021, MIEN + .003); g.fill(); net_(.0018, '#7d1830', () => { g.moveTo(-.022, MIEN + .0036); g.quadraticCurveTo(0, MIEN - .0065, .022, MIEN + .0036); }); ba(.003, MIEN - .0075, .005, .0013, 'rgba(255,225,225,.6)'); }
    else { net_(.0052, MO, () => { g.moveTo(-.021, MIEN); g.quadraticCurveTo(.004, MIEN - .009, .024, MIEN + .0055); }); net_(.0026, 'rgba(120,50,40,.35)', () => { g.moveTo(-.008, MIEN - .0145); g.lineTo(.008, MIEN - .0145); }); }
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t;
}

/* ---------- vật liệu: sáng mềm, da ấm, viền sáng, vệt bóng trên tóc, giày, vàng ---------- */
function vatLieu(net) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }), u = m.userData.u = { anhMat: { value: null }, oMat: { value: new THREE.Vector2() }, vien: { value: new THREE.Color(0xb9a6ff) }, manhVien: { value: .55 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 loai; attribute vec2 uv2n; varying vec4 vLoai; varying vec2 vMatUv;').replace('attribute vec2 uv2n;', '').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoai = loai; vMatUv = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D anhMat; uniform vec2 oMat; uniform vec3 vien; uniform float manhVien; varying vec4 vLoai; varying vec2 vMatUv;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec2 q = clamp(vec2(vMatUv.x, 1. - vMatUv.y), .012, .988); vec3 f = texture2D(anhMat, (q + oMat) * .5).rgb; diffuseColor.rgb *= mix(vec3(1.), f, step(.5, vLoai.x)); }')
      .replace('#include <opaque_fragment>', `{ vec3 N = normalize(vNormal), E = normalize(vViewPosition); float ne = clamp(dot(N, E), 0., 1.), r = pow(1. - ne, 3.2) * smoothstep(-.35, .75, N.y);
        vec3 ir = outgoingLight / max(diffuseColor.rgb, vec3(.004)); outgoingLight = diffuseColor.rgb * mix(ir, dot(ir, vec3(.3, .55, .15)) * vec3(1.12, 1.01, .90) + .05, vLoai.w * .78);
        outgoingLight += vien * r * manhVien * (.35 + diffuseColor.rgb) + diffuseColor.rgb * vec3(.22, .07, .05) * vLoai.w * (1. - ne) * .7;
        float h1 = pow(clamp(dot(N, normalize(E + vec3(.28, .85, .25))), 0., 1.), mix(34., 60., vLoai.y)); float dai = vLoai.z * smoothstep(.10, .0, abs(N.y - .56 - N.x * .06)) * ne;
        outgoingLight += (diffuseColor.rgb * 1.6 + .22) * h1 * vLoai.y * mix(1., .35, vLoai.z) + (diffuseColor.rgb * 1.9 + .045) * dai * .75; }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'nguoi-luma'; return m;
}

const lam = (a, b, t) => a + (b - a) * t;
export function taoNguoi(d, { net = 256, nhe = false } = {}) {
  const nhom = new THREE.Group(), B = {}, goc = {}, ds = XUONG.map(([t, cha, x, y, z]) => { const b = new THREE.Bone(); goc[t] = [x, y, z]; b.position.set(x, y, z); if (cha) { b.position.x -= goc[cha][0]; b.position.y -= goc[cha][1]; b.position.z -= goc[cha][2]; B[cha].add(b); } B[t] = b; return b; });
  let luoi = null, luot = 0; const VL = vatLieu(), U = VL.userData.u; nhom.add(ds[0]);
  const mac = async moi => {
    const l = ++luot; ra.dang = moi; const g = await hinh(moi, nhe); if (l !== luot) { g.dispose(); return false; }
    const khoa = [moi.mat, moi.da, moi.mauToc, moi.mauMat].join(); if (khoa !== ra.khoaMat) { if (U.anhMat.value) U.anhMat.value.dispose(); U.anhMat.value = veMat(moi, net); ra.khoaMat = khoa; }
    if (luoi) { luoi.geometry.dispose(); luoi.geometry = g; } else { luoi = new THREE.SkinnedMesh(g, VL); luoi.frustumCulled = false; nhom.add(luoi); luoi.bind(khung, new THREE.Matrix4()); }
    nhom.userData.vay = !!(await tai(moi.ao + (nhe ? '.nhe' : ''))).chan; return true;
  };
  for (const b of ds) b.updateMatrixWorld(true); ds[0].updateMatrixWorld(true); const khung = new THREE.Skeleton(ds);
  let pha = Math.random() * 6, t = Math.random() * 9, di = 0, chay = 0, cu = null, cuT = 0, ho = 0, nhun = 0, chanCu = 1;
  const DAI = { vay: 1.9, cui: 1.7, nhay: 4.2 };
  let matO = 0, matHet = 0, chop = 2 + Math.random() * 3;
  const ra = { nhom, B, dang: d, mac, VL, mat(o, giay = 1.6) { matO = o; matHet = t + giay; }, bo() { luot++; if (luoi) luoi.geometry.dispose(); if (U.anhMat.value) U.anhMat.value.dispose(); VL.dispose(); }, onBuoc: null, get cuChi() { return cu; }, lam(x) { cu = x; cuT = 0; if (x) ra.mat(2, DAI[x] + .3); },
    buoc(dt, v) {
      t += dt; const k = 1 - Math.exp(-dt * 10); di = lam(di, P.kep(v / 1.4, 0, 1), k); chay = lam(chay, P.kep((v - P.DI) / (P.CHAY - P.DI), 0, 1), k);
      pha += v * dt * Math.PI / lam(.5, 1.08, chay); const s = Math.sin(pha), c = Math.cos(pha), nu = ra.dang.mat === 'nu', sang = c > 0 ? 1 : -1; if (sang !== chanCu) { chanCu = sang; if (di > .5 && ra.onBuoc) ra.onBuoc(chay); }
      if (cu) { cuT += dt; if (cuT > DAI[cu] || (v > .8 && cu !== 'vay')) cu = null; } ho = lam(ho, cu ? 1 : 0, 1 - Math.exp(-dt * 9));
      const A = lam(nu ? .44 : .46, nhom.userData.vay ? .66 : .86, chay) * di, tho = Math.sin(t * 1.7) * (1 - di), dung = 1 - di;
      const dau = B.dau.rotation, hong = B.hong, lung = B.lung.rotation, nguc = B.nguc.rotation;
      hong.position.y = HONG + (Math.abs(c) - .5) * lam(.03, .06, chay) * di + tho * .002 - .012 * di; hong.position.x = s * .014 * di + Math.sin(t * .6) * .012 * dung;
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
        if (u === 'vay') { vp.set(lam(vp.x, .3, ho), 0, lam(vp.z, 2.05, ho)); kp.set(lam(kp.x, .25, ho), 0, ho * (.5 + Math.sin(cuT * 11) * .4)); dau.z = -.1 * ho; }
        if (u === 'cui') { const g = Math.sin(P.kep(cuT / DAI.cui, 0, 1) * Math.PI) * ho; lung.x -= .5 * g; nguc.x -= .28 * g; dau.x -= .15 * g; vp.set(lam(vp.x, .75, g), -.5 * g, lam(vp.z, -.25, g)); kp.x = lam(kp.x, 1.7, g); }
        if (u === 'nhay') { const n = cuT * 7.4, h = Math.sin(n); hong.position.x += h * .05 * ho; hong.position.y -= (.03 + .03 * Math.cos(n * 2)) * ho; hong.rotation.z += h * .12 * ho; nguc.z -= h * .16 * ho; dau.z += h * .1 * ho; nguc.y += Math.sin(n / 2) * .3 * ho;
          vp.set(lam(vp.x, .7 + h * .35, ho), 0, lam(vp.z, .5, ho)); kp.x = lam(kp.x, 1.7, ho); vt.set(lam(vt.x, .7 - h * .35, ho), 0, lam(vt.z, -.5, ho)); kt.x = lam(kt.x, 1.7, ho);
          for (const q of ['T', 'P']) { B['dui' + q].rotation.x += .16 * ho; B['goi' + q].rotation.x -= .3 * ho; B['chan' + q].rotation.x += .14 * ho; B['dui' + q].rotation.z -= h * .12 * ho; } }
      }
      B.vaiP.rotation.z -= NGHIENG; B.vaiT.rotation.z += NGHIENG;                        // hình nặn dang tay chữ A, thả xuống khi đứng
      if (t > chop + .13) chop = t + 1.8 + Math.random() * 3.6; if (t > matHet) matO = 0; const o = matO || (t > chop ? 1 : 0); U.oMat.value.set(o & 1, o >> 1);
    } };
  ra.xong = mac(d); return ra;
}
