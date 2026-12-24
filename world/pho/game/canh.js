/* PHỐ LUMA — dựng con phố đêm Art Deco bằng mã. Gộp theo vật liệu để ít lần vẽ; ánh sáng vẽ sẵn vào ảnh canvas, mặt đường bóng soi ngược các khối phát sáng.
 * dungPho({scene, renderer, gfx}) → {buoc(t, dt), nap: Promise ảnh, TRANH: khung cửa khách sạn để camera khớp với màn tải}. */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/utils/BufferGeometryUtils.js';
import P from './loi.js';
import { dungKhoi } from './khoi-2.js';

/* tranh mặt tiền 853×1844 của màn tải: 125 điểm ảnh = 1 m, chân cửa ở hàng 1272 đặt trên thềm cao .54 */
export const TRANH = { w: 853, h: 1844, ppm: 125, day: 1272, y: .54, z: -34.16 };
const BO = 0x07041a, C = new THREE.Color();
let hat = 11; const rnd = () => (hat = (hat * 16807) % 2147483647) / 2147483647;
const ve = (w, h, f, lap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (lap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

export function dungPho({ scene, renderer, gfx }) {
  const M = !!P.BAN.moi, ZN = M ? -10 : -13, LS = M ? 10.2 : 0; let DZ = 0;        // M: mặt bằng mới (?moi); ZN: đài phun nước; LS: bờ sông lùi thêm
  const nhe = gfx === 'nhe', ro = {}, G = (vl, g, mau, x = 0, y = 0, z = 0, ry = 0) => {
    z += DZ;
    if (ry) g.rotateY(ry); g.translate(x, y, z); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    for (const a of Object.keys(g.attributes)) if (!/^(position|normal|uv)$/.test(a)) g.deleteAttribute(a);
    const n = g.attributes.position.count, c = new Float32Array(n * 3), p = g.attributes.position; for (let i = 0; i < n; i++) { C.set(typeof mau === 'function' ? mau(p.getX(i), p.getY(i), p.getZ(i)) : mau); c.set([C.r, C.g, C.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); (ro[vl] = ro[vl] || []).push(g);
  };
  const hop = (vl, mau, x, y, z, w, h, d, ry) => G(vl, new THREE.BoxGeometry(w, h, d), mau, x, y + h / 2, z, ry);
  const tru = (vl, mau, x, y, z, r0, r1, h, s = 10) => G(vl, new THREE.CylinderGeometry(r1, r0, h, s), mau, x, y + h / 2, z);
  const VANG = 0xf0b84a, quang = [], bongden = [];               // quang: [x,y,z,cỡ,màu] quầng sáng; bongden: bóng nhỏ

  /* ---- trời, trăng, đường chân trời ---- */
  scene.background = new THREE.Color(0x0a0720); scene.fog = new THREE.Fog(0x120b2c, 30, 105);
  const troi = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 14), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false, map: ve(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#04031a'); g.addColorStop(.3, '#0b0833'); g.addColorStop(.42, '#261052'); g.addColorStop(.49, '#5a1f63'); g.addColorStop(.52, '#7b2c55'); g.addColorStop(1, '#0a0618'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 340; i++) { const y = rnd() * h * .43; c.globalAlpha = (.25 + rnd() * .75) * (1 - y / h * 1.7); c.fillStyle = rnd() < .2 ? '#ffe2b0' : '#dfe4ff'; const r = rnd() < .08 ? 1.5 : .8; c.fillRect(rnd() * w, y, r, r); } c.globalAlpha = 1;
    /* dãy nhà xa: hai lớp bóng, cửa sổ lấm tấm */
    for (const [mau, cao, so, sang] of [['#1b0f40', 74, 44, .3], ['#0d0828', 48, 58, .5]]) { let x = -10; while (x < w) { const b = 12 + rnd() * w / so, H = cao * (.4 + rnd() * .75), y = h * .515 - H; c.fillStyle = mau; c.fillRect(x, y, b, H + 40); if (rnd() < .4) { c.fillRect(x + b * .3, y - 9, b * .4, 10); c.fillRect(x + b * .48, y - 20, 1.6, 14); }
      for (let i = x + 2; i < x + b - 2; i += 3.2) for (let j = y + 3; j < h * .515; j += 4.4) if (rnd() < sang * .5) { c.fillStyle = rnd() < .75 ? 'rgba(255,196,110,.8)' : 'rgba(150,190,255,.7)'; c.fillRect(i, j, 1.4, 1.8); } x += b + 1; } }
  }) })); troi.rotation.y = Math.PI / 2; troi.renderOrder = -9; scene.add(troi);

  /* ---- ánh sáng cho người và đồ vật ---- */
  scene.add(new THREE.HemisphereLight(0xb9b2ff, 0x7a5040, 2.3));
  const trang = new THREE.DirectionalLight(0xcfd4ff, 1.9); trang.position.set(-5, 9, 12); scene.add(trang);
  const am = new THREE.DirectionalLight(0xffb866, 2.1); am.position.set(2, 5, -14); scene.add(am);

  /* ---- mặt đường: đá đen ghép ô, chỉ vàng, hơi trong để thấy hình soi ---- */
  const D = P.BAN.dat, OW = 2.5, dat = ve(512, 512, (c, w) => {
    c.fillStyle = '#17112c'; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * w / 2, y = j * w / 2, m = (i + j) & 1; const g = c.createLinearGradient(x, y, x + w / 2, y + w / 2); g.addColorStop(0, m ? '#241a40' : '#141026'); g.addColorStop(1, m ? '#1b1433' : '#1d1736'); c.fillStyle = g; c.fillRect(x + 1.5, y + 1.5, w / 2 - 3, w / 2 - 3);
      c.strokeStyle = 'rgba(190,180,240,.07)'; for (let k = 0; k < 5; k++) { c.beginPath(); let a = x + rnd() * w / 2, b = y + rnd() * w / 2; c.moveTo(a, b); for (let l = 0; l < 4; l++) { a = Math.min(x + w / 2, Math.max(x, a + (rnd() - .4) * 90)); b = Math.min(y + w / 2, Math.max(y, b + (rnd() - .4) * 90)); c.lineTo(a, b); } c.stroke(); } }
    c.fillStyle = '#a9782f'; for (const [x, y] of [[0, 0], [w, 0], [0, w], [w, w], [w / 2, w / 2]]) { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-13, -13, 26, 26); c.restore(); }
  }, true); const RD = M ? [40, 74, -1.1] : [24, 63.7, -6.15]; dat.repeat.set(RD[0] / OW, RD[1] / OW);
  const duong = new THREE.Mesh(new THREE.PlaneGeometry(RD[0], RD[1]).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dat, transparent: !nhe, opacity: nhe ? 1 : .87, color: 0xd8ccff })); duong.position.set(0, 0, RD[2]); duong.renderOrder = 1; scene.add(duong);
  /* dải chỉ vàng dẫn mắt về khách sạn, thảm đỏ */
  const phang = (vl, mau, x, z, w, d, y) => G(vl, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mau, x, y, z);
  if (!M) for (const s of [-1, 1]) { phang('phang', 0x9a6c26, s * 4.6, 7.5, .09, 33, .012); phang('phang', 0x9a6c26, s * 4.85, 7.5, .04, 33, .012); }
  G('phang', new THREE.RingGeometry(4.9, 5.02, 64).rotateX(-Math.PI / 2), 0x9a6c26, 0, .012, ZN); G('phang', new THREE.RingGeometry(5.3, 5.36, 64).rotateX(-Math.PI / 2), 0x9a6c26, 0, .012, ZN);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; if (Math.abs(Math.sin(a)) > .98) continue; const g = new THREE.PlaneGeometry(.05, 1).rotateX(-Math.PI / 2).translate(0, 0, 5.9); G('phang', g.rotateY(a), 0x9a6c26, 0, .012, ZN); }
  const thamMau = (x, y, z) => C.set(0xa50f2c).multiplyScalar(.36 + .42 * P.kep((-19 - z) / 14, 0, 1));
  phang('phang', thamMau, 0, -24.76, 3.4, 10.04, .02); for (const s of [-1, 1]) { phang('phang', 0xb07c2a, s * 1.62, -24.76, .1, 10.04, .026); }

  /* ---- thềm khách sạn: ba bậc đá đen viền vàng ---- */
  for (let i = 0; i < 3; i++) { const z = -29.75 - i * .55, y = i * .18; hop('da', 0x1c1530, 0, y, (z - 36) / 2, 18, .18, 36 + z + .0001 > 0 ? Math.abs(-36 - z) : 1); hop('vang', VANG, 0, y + .15, z + .012, 18, .03, .03); hop('phang', thamMau, 0, y + .182, (z + z - .55) / 2, 3.4, .006, .56); hop('phang', 0x5a0718, 0, y, z + .02, 3.4, .18, .02); for (const s of [-1, 1]) hop('phang', 0xb07c2a, s * 1.62, y, z + .026, .1, .185, .02); }
  phang('phang', thamMau, 0, -32.6, 3.4, 3.4, .55); for (const s of [-1, 1]) phang('phang', 0xb07c2a, s * 1.62, -32.6, .1, 3.4, .556);

  /* ---- nhà: thân khối + mặt cửa sổ vẽ sẵn, tầng trệt tiệm sáng đèn ---- */
  const matNha = [['#1a1238', '#2a1c52', '#ffcb7a', '#7f5fd0'], ['#2b0f26', '#44183a', '#ffd38c', '#d0608c'], ['#0c2032', '#143350', '#ffe0a0', '#5fa8d8'], ['#231a1c', '#3b2a28', '#ffc870', '#c08a50']].map(([toi, sg, den, mo], loai) => ve(512, 512, (c, w, h) => {
    c.fillStyle = toi; c.fillRect(0, 0, w, h); const cot = 4, hang = 5, bw = w / cot, bh = h / hang;
    for (let i = 0; i < cot; i++) { const g = c.createLinearGradient(i * bw, 0, i * bw + 30, 0); g.addColorStop(0, sg); g.addColorStop(1, toi); c.fillStyle = g; c.fillRect(i * bw, 0, 30, h); c.fillStyle = 'rgba(216,160,70,.55)'; c.fillRect(i * bw + 11, 0, 3, h); }
    for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) { const x = i * bw + 38, y = j * bh + 20, W = bw - 46, H = bh - 34, sang = rnd() < .5, d = sang ? den : rnd() < .25 ? mo : null; c.fillStyle = 'rgba(214,158,70,.5)'; c.fillRect(x - 4, y - 4, W + 8, H + 8);
      if (d) { const g = c.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, d); g.addColorStop(1, loai === 1 ? '#a8425a' : '#a8642c'); c.fillStyle = g; c.globalAlpha = .7 + rnd() * .3; } else c.fillStyle = '#0a0820'; c.fillRect(x, y, W, H); c.globalAlpha = 1;
      if (sang && rnd() < .5) { c.fillStyle = 'rgba(120,30,40,.55)'; c.fillRect(x, y, W * .22, H); c.fillRect(x + W * .78, y, W * .22, H); } c.fillStyle = toi; c.fillRect(x + W / 2 - 2, y, 4, H); c.fillRect(x, y + H * .3, W, 4);
      c.fillStyle = sg; c.fillRect(x - 4, y + H + 5, W + 8, 7); }
  }, true));
  const tiem = [['#ffdf9e', '#e08a3c', '#7a1f36'], ['#ffd0dc', '#d65a86', '#5a1440'], ['#bff0ff', '#3f9fc4', '#0c3a5a'], ['#ffe9b8', '#d49a44', '#3c2414']].map(([a, b, d], loai) => ve(512, 256, (c, w, h) => {
    c.fillStyle = '#120c20'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const x = 14 + i * w / 2, W = w / 2 - 28, g = c.createRadialGradient(x + W / 2, 60, 10, x + W / 2, 110, 190); g.addColorStop(0, a); g.addColorStop(.55, b); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(x, 26, W, h - 58);
      c.fillStyle = 'rgba(20,8,26,.72)'; for (let k = 0; k < 4; k++) { const X = x + 22 + k * (W - 44) / 3, y = h - 32; if (loai === 0 || loai === 1) { c.beginPath(); c.ellipse(X, y - 112, 7, 9, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(X - 13, y - 96); c.lineTo(X + 13, y - 96); c.lineTo(X + 7, y - 58); c.lineTo(X + 19, y - 8); c.lineTo(X - 19, y - 8); c.lineTo(X - 7, y - 58); c.fill(); c.fillRect(X - 1.5, y - 8, 3, 8); } else { c.fillRect(X - 15, y - 44, 30, 44); c.beginPath(); c.arc(X, y - 62, 11, 0, 7); c.fill(); } }
      c.strokeStyle = '#d9a040'; c.lineWidth = 5; c.strokeRect(x, 26, W, h - 58); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, 70); c.lineTo(x + W, 70); c.stroke(); for (let k = 1; k < 7; k++) { c.beginPath(); c.moveTo(x + W / 2, 70); c.lineTo(x + W * k / 7, 26); c.stroke(); } }
    c.fillStyle = '#c08c38'; c.fillRect(0, 8, w, 5); c.fillRect(0, h - 26, w, 4);
  }));
  const tamAnh = (map, w, h, x, y, z, ry, u, v, mau) => { const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); g.rotateY(ry).translate(x, y, z); const n = 'a' + map.id; (ro[n] = ro[n] || Object.assign([], { vl: new THREE.MeshBasicMaterial({ map, color: mau || 0xffffff }) })).push(g); };
  function nha(ben, x, z0, z1, H, loai, lt, hien) {
    const s = ben, dai = z1 - z0, zc = (z0 + z1) / 2, mat = s < 0 ? Math.PI / 2 : -Math.PI / 2, xm = x * s; const T = 4.3;
    hop('da', 0x140e28, s * (x + 5), 0, zc, 10, H, dai);
    tamAnh(tiem[lt], dai - .5, 3.5, xm - s * .03, 1.95, zc, mat, 1, 1); tamAnh(matNha[loai], dai - .3, H - T, xm - s * .02, T + (H - T) / 2, zc, mat, Math.round(dai / 7), (H - T) / 14);
    tamAnh(matNha[loai], 9.6, H - T, s * (x + 4.9), T + (H - T) / 2, z1 + .02, 0, 1, (H - T) / 14, 0x8a80a8);           // hông nhà quay về phía người chơi
    hop('vang', VANG, xm - s * .1, T - .12, zc, .3, .12, dai); hop('da', 0x2c2148, xm - s * .12, T, zc, .36, .34, dai); hop('vang', VANG, xm - s * .1, T + .34, zc, .3, .07, dai);
    const so = Math.max(2, Math.round(dai / 3.5)); for (let i = 0; i <= so; i++) { const z = z0 + .22 + (dai - .44) * i / so; hop('da', 0x33265a, xm - s * .16, T + .4, z, .34, H - T + .7, .44); hop('vang', VANG, xm - s * .34, T + .4, z, .05, H - T + 1.1, .1); hop('da', 0x241a40, xm - s * .1, 0, z, .3, T, .42); }
    hop('vang', VANG, s * (x + 4.9), H, zc, 10.2, .14, dai + .3); hop('da', 0x241a40, s * (x + 5.6), H, zc, 7.6, 1.6, dai * .66); hop('vang', VANG, s * (x + 5.6), H + 1.6, zc, 7.8, .1, dai * .7);
    if (hien) for (let i = 0; i < so; i++) { const zc2 = z0 + dai * (i + .5) / so, w = dai / so - .8, g = new THREE.BoxGeometry(1.05, .05, w), p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getX(k) * -s > 0) p.setY(k, p.getY(k) - .42); G('da', g, (a, b, zz) => (Math.floor((zz + 100) / .42) & 1) ? hien : 0xf0e2c4, xm - s * .55, 3.55, zc2); }
    for (let i = 0; i < so; i++) quang.push([xm - s * .5, 2.1, z0 + dai * (i + .5) / so, 3.6, [0xffa84c, 0xff6f9a, 0x55c4f0, 0xffb860][lt], .32]);
  }
  if (M) dungKhoi({ G, quang, kinh: (w, h, X, Z, ry, [x, z], H) => tamAnh(matNha[Math.abs(Math.round(X * 3 + Z)) % 4], w, h, x, H - h / 2, z, ry, Math.max(1, Math.round(w / 6)), h / 14) }); else {
  nha(-1, 7.5, 6, 24, 15.5, 1, 0, 0x8d1230); nha(1, 7.5, 6, 24, 19, 0, 3, 0x1b5a54);
  nha(-1, 7.5, -8, 5.7, 21, 2, 3, 0x20407c); nha(1, 7.5, -8, 5.7, 14.5, 3, 2, 0x135a78);
  nha(-1, 10.4, -34, -8.3, 17, 3, 1, 0x64205e); nha(1, 10.4, -34, -8.3, 23, 1, 0, 0x8d1230); }

  /* ---- biển dọc phát sáng, hình thay chữ: móc áo, con cá, chìa khóa ---- */
  const bien = (x, z, s, mau, hinh, hai) => {
    const m = '#' + new THREE.Color(mau).getHexString(), t = ve(128, 320, (c, w, h) => { c.fillStyle = '#0d0818'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd98a'; c.lineWidth = 6; c.strokeRect(7, 7, w - 14, h - 14); c.lineWidth = 2; c.strokeRect(16, 16, w - 32, h - 32); c.shadowColor = m; c.shadowBlur = 16; c.strokeStyle = m; c.fillStyle = m; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; for (let k = 0; k < 3; k++) { c.save(); c.translate(w / 2, h / 2); hinh(c); c.restore(); }
      c.lineWidth = 3; for (const y of [48, h - 48]) for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(w / 2, y + (y < 99 ? 26 : -26)); c.lineTo(w / 2 + k * 15, y + (y < 99 ? 0 : 0)); c.stroke(); } });
    hop('da', 0x2a1f46, x, 4.7, z, 1.24, 3.1, .22); hop('vang', VANG, x, 7.8, z, 1.4, .12, .34); hop('vang', VANG, x, 4.58, z, 1.4, .12, .34); hop('vang', VANG, x + s * .75, 6.1, z, .4, .1, .1);
    tamAnh(t, 1.16, 2.9, x, 6.25, z + .125, 0, 1, 1); if (hai) tamAnh(t, 1.16, 2.9, x, 6.25, z - .125, Math.PI, 1, 1); quang.push([x, 6.25, z + .3, 4.6, mau, .5]);
  };
  if (!M) bien(-6.65, 9, -1, 0xff6fa8, c => { c.beginPath(); c.arc(0, -30, 11, Math.PI, Math.PI * 2.4); c.lineTo(0, -8); c.lineTo(34, 20); c.lineTo(-34, 20); c.lineTo(0, -8); c.stroke(); });
  bien(2.45, 25.1 + LS, -1, 0x5fe0ff, c => { c.beginPath(); c.ellipse(-5, 0, 26, 16, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(21, 0); c.lineTo(38, -15); c.lineTo(38, 15); c.closePath(); c.stroke(); c.beginPath(); c.arc(-16, -4, 2, 0, 7); c.stroke(); }, true);
  if (!M) bien(-9.55, -21.5, -1, 0xffc861, c => { c.beginPath(); c.arc(0, -24, 16, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 38); c.moveTo(0, 24); c.lineTo(14, 24); c.moveTo(0, 37); c.lineTo(14, 37); c.stroke(); });

  /* ---- khách sạn: tranh cửa của màn tải, thân tháp giật cấp, vương miện nan quạt ---- */
  const nap = new Promise((ok, loi) => { const im = new Image(); im.onload = () => {
    const T0 = 345, H = TRANH.day - T0, t = ve(853, H, (c, w, h) => { c.drawImage(im, 0, T0, 853, H, 0, 0, w, h); c.globalCompositeOperation = 'destination-in'; let g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.02, '#000'); g.addColorStop(.98, '#000'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, w, h); g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'transparent'); g.addColorStop(.03, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(853 / TRANH.ppm, H / TRANH.ppm), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.position.set(0, TRANH.y + H / TRANH.ppm / 2, TRANH.z); m.renderOrder = 2; scene.add(m);
    if (!nhe) { const g = m.clone(); g.scale.y = -1; g.position.y = -m.position.y + .3; g.renderOrder = 0; scene.add(g); } ok(); }; im.onerror = loi; im.src = '../sanh3d/img/mat-tien.webp?v=1'; });
  hop('toi', BO, 0, 0, -39.4, 21.4, 14, 10.4);
  const thap = ve(256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c1a58'); g.addColorStop(1, '#0b0622'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const x = i * 32; c.fillStyle = '#d69c40'; c.fillRect(x, 0, 2.5, h); for (let j = 0; j < 16; j++) { const l = rnd() < .62; c.fillStyle = l ? (rnd() < .8 ? '#ffc56e' : '#fff0c8') : '#120a2c'; c.globalAlpha = l ? .6 + rnd() * .4 : 1; c.fillRect(x + 9, j * 32 + 6, 17, 21); c.globalAlpha = 1; c.fillStyle = 'rgba(214,156,64,.35)'; c.fillRect(x + 6, j * 32 + 29, 23, 2); } } }, true);
  for (const [w, y, h, z, u] of [[21, 14, 9, -38, 3], [14.4, 23, 9, -39, 2], [8.6, 32, 9, -40, 1]]) { hop('toi', 0x150c30, 0, y, z - 4, w, h, 7.9); tamAnh(thap, w, h, 0, y + h / 2, z, 0, u, h / 12); hop('vang', VANG, 0, y + h, z - 3.8, w + .5, .25, 8.4); for (const s of [-1, 1]) { hop('vang', VANG, s * (w / 2 - .1), y, z + .1, .34, h + 1.5, .34); quang.push([s * (w / 2 - .1), y + h + 1.6, z + .2, 2.4, 0xffd080, .9]); } }
  for (let i = -6; i <= 6; i++) { const L = i % 2 ? 4.4 : 6.6 - Math.abs(i) * .3, a = i * .2, g = new THREE.BoxGeometry(.22, L, .22).translate(0, L / 2 + .6, 0).rotateZ(-a); G('ruc', g, (x, y) => C.set(0xffb040).lerp(new THREE.Color(0xfff0b8), P.kep((y - 41) / 6, 0, 1)), 0, 41, -40); }
  quang.push([0, 43, -39.5, 22, 0xffa040, .55], [0, 5.5, -33.2, 13, 0xff9838, .3]);
  for (const s of [-1, 1]) { tamAnh(tiem[3], 5.6, 4.2, s * 7, 3.2, -34.17, 0, 1, 1); hop('vang', VANG, s * 7, 5.5, -34.1, 6, .14, .3); hop('vang', VANG, s * 3.95, .54, -34.1, .16, 12.6, .2); hop('vang', VANG, s * 10, .54, -34.1, .2, 13.4, .2); for (let k = 0; k < 5; k++) hop('vang', VANG, s * (4.7 + k * 1.15), 6.4, -34.12, .07, 5.6 - Math.abs(k - 2) * .8, .1); quang.push([s * 7, 3, -33.8, 6, 0xffa648, .35]); }
  hop('vang', VANG, 0, 13.9, -34.1, 21, .3, .5); hop('vang', VANG, 0, 8.55, -34.1, 7.7, .1, .24);
  const lg = new THREE.TextureLoader().load('../img/logo-plaza.webp'); lg.colorSpace = THREE.SRGBColorSpace; const chu = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 9.4 * 163 / 720), new THREE.MeshBasicMaterial({ map: lg, transparent: true, depthWrite: false, toneMapped: false, fog: false })); chu.position.set(0, 11.2, -33.7); chu.renderOrder = 3; scene.add(chu); quang.push([0, 11.2, -33.9, 14, 0xff9a3c, .42]);

  /* ---- đồ trên phố ---- */
  for (const c of P.BAN.tron) {
    const [x, z, r] = c;
    if (r === .3) { tru('da', 0x2a2048, x, 0, z, .24, .18, .5, 8); tru('vang', VANG, x, .5, z, .1, .07, .12, 8); tru('da', 0x201838, x, .6, z, .065, .05, 3, 8); tru('vang', VANG, x, 3.55, z, .07, .2, .22, 8); tru('ruc', (a, y) => C.set(0xffb858).lerp(new THREE.Color(0xfff3cf), P.kep((y - 3.7) / .7, 0, 1)), x, 3.77, z, .15, .25, .74, 6); tru('vang', VANG, x, 4.51, z, .3, .04, .26, 6); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; hop('vang', VANG, x + Math.cos(a) * .21, 3.75, z + Math.sin(a) * .21, .03, .8, .03); } quang.push([x, 4.1, z, 3.1, 0xffb04e, .8], [x, .04, z, 5.6, 0xff9a40, .5, 1]); }
    else if (r === .55 || r === .6) { hop('da', 0x2c2148, x, 0, z, 1, .5, 1); hop('vang', VANG, x, .46, z, 1.08, .06, 1.08); tru('da', 0x4a2f2a, x, .5, z, .09, .06, 1.7, 6); for (const [a, y, b, q] of [[0, 2.7, 0, .92], [.45, 2.35, .2, .6], [-.42, 2.4, -.18, .62], [.05, 3.35, -.05, .62], [-.1, 2.3, .42, .52]]) { const g = new THREE.IcosahedronGeometry(q, 1); G('la', g, (X, Y) => C.set(0x123f38).lerp(new THREE.Color(0x4f9a4a), P.kep((3.4 - Y) / 1.8, 0, 1) * .75), x + a, y, z + b, a * 5); } quang.push([x, 1.1, z, 1.7, 0xffc060, .35]); }
    else if (r === .16) { tru('vang', VANG, x, .02, z, .16, .13, .05, 10); tru('vang', VANG, x, .06, z, .035, .035, .9, 8); G('vang', new THREE.SphereGeometry(.075, 8, 6), VANG, x, 1, z); }
  }
  for (const s of [-1, 1]) { const q = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 2.5, .88, -28.6), new THREE.Vector3(s * 2.5, .42, -29.5), new THREE.Vector3(s * 2.5, .88, -30.4)); G('da', new THREE.TubeGeometry(q, 10, .035, 6), 0xb0152f); }
  for (const b of P.BAN.hop) if (b[2] - b[0] < 1) { const x = (b[0] + b[2]) / 2, z = (b[1] + b[3]) / 2, s = Math.sign(x); for (let k = 0; k < 4; k++) hop('da', 0x7a4526, x - .2 + k * .14, .44, z, .11, .05, 1.8); for (let k = 0; k < 3; k++) hop('da', 0x7a4526, x + s * .28, .6 + k * .15, z, .05, .11, 1.8); for (const k of [-.75, .75]) { hop('vang', VANG, x, 0, z + k, .5, .44, .06); hop('vang', VANG, x + s * .3, .4, z + k, .05, .7, .06); } }
  /* đài phun nước */
  { const z = ZN; tru('da', 0x2c2148, 0, 0, z, 3.3, 3.2, .5, 32); G('vang', new THREE.TorusGeometry(3.18, .07, 6, 40).rotateX(Math.PI / 2), VANG, 0, .52, z); tru('ruc', 0x1f7fa8, 0, .44, z, 3.02, 3.02, .02, 32); tru('da', 0x33265a, 0, .4, z, .55, .3, .9, 8); tru('da', 0x33265a, 0, 1.2, z, .25, 1.35, .3, 20); G('vang', new THREE.TorusGeometry(1.34, .045, 6, 28).rotateX(Math.PI / 2), VANG, 0, 1.5, z); tru('ruc', 0x49b6d8, 0, 1.46, z, 1.26, 1.26, .02, 24); tru('vang', VANG, 0, 1.4, z, .2, .09, .7, 8); G('ruc', new THREE.OctahedronGeometry(.26), 0xffe6a4, 0, 2.35, z);
    quang.push([0, 2.35, z, 3.4, 0xffc060, .9], [0, .6, z, 8, 0x38b6ff, .42], [0, .04, z, 12, 0x3a7fd0, .35, 1]); }
  /* cuối phố sau lưng: bờ kè, lan can, cầu gỗ bến câu, sông và trăng */
  DZ = LS; const qDau = quang.length, rao = M ? 16 : 10;
  for (const s of [-1, 1]) { for (let i = 0; i <= rao; i++) hop('vang', VANG, s * (1.95 + i), 0, 25.5, .05, .95, .05); hop('vang', VANG, s * (1.95 + rao / 2), .95, 25.5, rao + .1, .07, .1); hop('vang', VANG, s * (1.95 + rao / 2), .5, 25.5, rao + .1, .03, .04); phang('phang', 0x120d24, s * 27, 20, 30, 11.4, -.01); }
  hop('da', 0x1c1530, 0, -1.4, 25.8, 90, 1.39, .2); hop('vang', VANG, 0, -.05, 25.86, 90, .06, .16);
  tru('da', 0x201838, 2.45, 0, 25.1, .09, .07, 4.6, 8); tru('vang', VANG, 2.45, 0, 25.1, .2, .12, .3, 8);
  for (let i = 0; i < 28; i++) hop('da', [0x7a4a2c, 0x6b3f27, 0x84532f][i % 3], (rnd() - .5) * .06, -.07, 25.95 + i * .29, 3.42, .065, .265);
  for (const s of [-1, 1]) { hop('da', 0x4a2a1c, s * 1.62, -.24, 29.9, .16, .17, 8.2); for (let i = 0; i < 4; i++) { const z = 26.2 + i * 2.5; tru('da', 0x57331f, s * 1.76, -1.4, z, .12, .11, 2.05, 8); tru('vang', VANG, s * 1.76, .6, z, .13, .13, .06, 8); if (i < 3) { const q = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 1.76, .56, z), new THREE.Vector3(s * 1.76, .2, z + 1.25), new THREE.Vector3(s * 1.76, .56, z + 2.5)); G('da', new THREE.TubeGeometry(q, 8, .028, 5), 0xc9a878); } }
    tru('da', 0x201838, s * 1.76, .66, 33.7, .035, .03, .75, 6); tru('vang', VANG, s * 1.76, 1.38, 33.7, .13, .1, .05, 6); tru('ruc', 0xffd890, s * 1.76, 1.43, 33.7, .09, .12, .3, 6); tru('vang', VANG, s * 1.76, 1.73, 33.7, .16, .03, .14, 6); quang.push([s * 1.76, 1.6, 33.7, 2.6, 0xffa850, .8]); }
  /* xô cá */ tru('da', 0x2c5f86, -1.15, 0, 32.7, .17, .23, .36, 12); G('vang', new THREE.TorusGeometry(.232, .014, 5, 18).rotateX(Math.PI / 2), VANG, -1.15, .36, 32.7); tru('ruc', 0x1f7fa8, -1.15, .3, 32.7, .21, .21, .01, 12);
  for (let i = qDau; i < quang.length; i++) quang[i][2] += LS; DZ = 0;
  const HTRANG = new THREE.Vector3(-26, 33, 112).normalize(), song = new THREE.ShaderMaterial({ uniforms: { T: { value: 0 }, trang: { value: HTRANG } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `uniform float T;uniform vec3 trang;varying vec3 w;float so(float x){return fract(sin(x*127.1)*43758.5);}
      void main(){vec3 V=w-cameraPosition;float d=length(V);V/=d;float g=1./(1.+d*.035);vec2 p=w.xz;
        vec2 n=vec2(cos(p.x*1.7+p.y*.6+T*1.1)+.6*cos(p.x*3.9-p.y*2.3-T*1.7)+.4*cos(p.x*8.3+p.y*5.1+T*2.6),cos(p.y*2.1-p.x*.5+T*.9)+.7*cos(p.y*5.3+p.x*1.9+T*1.9)+.4*cos(p.y*11.+p.x*4.-T*2.9))*.055*g;
        vec3 N=normalize(vec3(n.x,1.,n.y)),R=reflect(V,N);R.y=abs(R.y);float F=pow(1.-clamp(dot(-V,N),0.,1.),4.);
        vec3 troi=mix(vec3(.32,.10,.30),vec3(.035,.025,.16),smoothstep(0.,.42,R.y)),c=mix(vec3(.012,.022,.085),troi,.25+.75*F);
        float a=atan(R.x,R.z)*46.,i=floor(a),s=so(i);c+=mix(vec3(1.,.62,.25),vec3(.45,.6,1.),step(.78,so(i+9.)))*smoothstep(.55,1.,s)*smoothstep(.5,.0,abs(fract(a)-.5))*smoothstep(.17,.02,R.y)*.55*F;
        float m=max(dot(R,trang),0.);c+=vec3(1.,.9,.68)*(pow(m,900.)*2.2+pow(m,90.)*.35+pow(m,14.)*.06);
        gl_FragColor=vec4(mix(c,vec3(.30,.10,.28),smoothstep(60.,125.,d)*.8),1.);
        #include <colorspace_fragment>
      }` }), nuocSong = new THREE.Mesh(new THREE.PlaneGeometry(260, 118).rotateX(-Math.PI / 2), song); nuocSong.position.set(0, -.62, 84.8 + LS); scene.add(nuocSong);
  /* bờ bên kia: dãy nhà rõ nét trước trời xa */
  const bo = new THREE.Mesh(new THREE.PlaneGeometry(240, 30), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: ve(nhe ? 1024 : 2048, nhe ? 256 : 512, (c, w, h) => { const k = w / 2048; c.scale(k, k); w = 2048; h = 512;
    for (const [mau, vien, cao, sang] of [['#1d1144', '#3a2070', 330, .3], ['#110a2e', '#5a3a6a', 200, .42]]) { let x = -20; while (x < w) { const b = 46 + rnd() * 84, H = cao * (.38 + rnd() * .62), y = h - 26 - H; c.fillStyle = mau; c.fillRect(x, y, b, H); if (rnd() < .5) { c.fillRect(x + b * .2, y - 22, b * .6, 24); c.fillRect(x + b * .36, y - 42, b * .28, 22); c.fillRect(x + b * .49, y - 84, 3, 44); c.fillStyle = '#ff7a6a'; c.fillRect(x + b * .49 - 1, y - 88, 5, 5); } c.fillStyle = vien; c.fillRect(x, y, b, 2.5); c.fillRect(x, y, 2, H);
      for (let i = x + 9; i < x + b - 10; i += 13) for (let j = y + 14; j < h - 34; j += 17) if (rnd() < sang) { c.globalAlpha = .45 + rnd() * .55; c.fillStyle = rnd() < .8 ? '#ffc672' : rnd() < .5 ? '#9cc4ff' : '#ff9ab4'; c.fillRect(i, j, 6, 8.5); } c.globalAlpha = 1; x += b + 2 + rnd() * 6; } }
    c.fillStyle = '#0a0620'; c.fillRect(0, h - 28, w, 28); for (let i = 0; i < 64; i++) { const x = 16 + i * 32, g = c.createRadialGradient(x, h - 30, 0, x, h - 30, 15); g.addColorStop(0, '#ffe6ac'); g.addColorStop(.25, 'rgba(255,180,80,.7)'); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(x - 16, h - 46, 32, 32); } }, true) })); bo.material.map.repeat.set(2, 1); bo.position.set(0, 14.1, 126 + LS); bo.rotation.y = Math.PI; bo.renderOrder = -7; scene.add(bo);
  const mTrang = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, map: ve(256, 256, (c, w) => { let g = c.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, 'rgba(255,226,170,.75)'); g.addColorStop(.35, 'rgba(255,190,130,.22)'); g.addColorStop(1, 'rgba(255,170,120,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); g = c.createRadialGradient(116, 114, 4, 128, 128, 46); g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#ffe0a0'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 44, 0, 7); c.fill(); c.fillStyle = 'rgba(214,168,110,.28)'; for (const [x, y, r] of [[112, 118, 9], [142, 140, 12], [138, 108, 6], [118, 146, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }) })); mTrang.position.copy(HTRANG).multiplyScalar(135); mTrang.lookAt(0, 2, 30); mTrang.renderOrder = -8; scene.add(mTrang);
  /* dây đèn bắc ngang phố */
  for (const z of M ? [] : [14.5, 3.5, -6.5]) { const q = []; for (let i = 0; i <= 18; i++) { const u = i / 18, x = -7.4 + 14.8 * u, y = 7.2 - Math.sin(u * Math.PI) * 1.25; q.push(new THREE.Vector3(x, y, z)); if (i % 1 === 0) bongden.push([x, y - .07, z]); } G('da', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 24, .012, 3), 0x2a2040); }

  /* ---- gộp và đưa vào cảnh ---- */
  const canhPhan = new THREE.Scene(); canhPhan.background = ve(64, 32, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#231848'); g.addColorStop(.42, '#4a2a5c'); g.addColorStop(.5, '#ffdf9a'); g.addColorStop(.56, '#8a4a20'); g.addColorStop(1, '#0a0616'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3cc'; for (const x of [6, 24, 41, 57]) c.fillRect(x, 9, 3, 8); }); canhPhan.background.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer), moi = pm.fromScene(canhPhan).texture; pm.dispose();
  const VLIEU = { da: new THREE.MeshLambertMaterial({ vertexColors: true }), la: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x0c2018 }), vang: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: .34, envMap: moi, envMapIntensity: 1.5 }), phang: new THREE.MeshBasicMaterial({ vertexColors: true }), toi: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }), ruc: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
  for (const [ten, ds] of Object.entries(ro)) { const m = new THREE.Mesh(mergeGeometries(ds), ds.vl || VLIEU[ten]); if (ten === 'phang') m.renderOrder = 2; scene.add(m); m.matrixAutoUpdate = false; if (!nhe && (ds.vl || ten === 'ruc' || ten === 'vang')) { const g = m.clone(); g.scale.y = -1; g.updateMatrix(); g.renderOrder = 0; scene.add(g); } }

  /* ---- quầng sáng và bóng đèn: hai lần vẽ cho tất cả ---- */
  const tq = ve(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.5)'); g.addColorStop(.45, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const diem = (ds, k) => { const g = new THREE.BufferGeometry(), n = ds.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n); ds.forEach((q, i) => { p.set(q.slice(0, 3), i * 3); C.set(q[4]).multiplyScalar(q[5]); c.set([C.r, C.g, C.b], i * 3); s[i] = q[3]; }); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('co', new THREE.BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: tq }, k: { value: k }, H: { value: 800 } }, vertexShader: 'attribute float co;attribute vec3 color;varying vec3 c;uniform float H;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=-v.z;c=color*smoothstep(.6,3.5,d)*(1.-smoothstep(55.,110.,d)*.6);gl_Position=projectionMatrix*v;gl_PointSize=min(co*H*projectionMatrix[1][1]*.5/d,H*.55);}', fragmentShader: 'uniform sampler2D t;uniform float k;varying vec3 c;void main(){gl_FragColor=vec4(c*k,1.)*texture2D(t,gl_PointCoord).a;#include <colorspace_fragment>\n}'.replace(';#include', ';\n#include') }); const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; scene.add(o); return m; };
  const qm = [diem(quang.filter(q => !q[6]), 1), diem(bongden.map(b => [...b, .5, 0xffc870, 1.5]), 1)];
  { const n = quang.filter(q => q[6]), g = n.map(q => { const o = new THREE.PlaneGeometry(q[3], q[3]).rotateX(-Math.PI / 2).translate(q[0], .03, q[2]), c = new Float32Array(12); C.set(q[4]).multiplyScalar(q[5]); for (let i = 0; i < 4; i++) c.set([C.r, C.g, C.b], i * 3); o.setAttribute('color', new THREE.BufferAttribute(c, 3)); return o; }); const m = new THREE.Mesh(mergeGeometries(g), new THREE.MeshBasicMaterial({ map: tq, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.renderOrder = 3; scene.add(m); }

  /* tia nước: hạt rơi theo parabol, tính trong shader */
  const N = nhe ? 160 : 420, ng = new THREE.BufferGeometry(), a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set([i / N * Math.PI * 2 * 21, rnd(), i % 3 ? 0 : 1], i * 3); ng.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const nuoc = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { T: { value: 0 }, H: { value: 800 } }, vertexShader: 'uniform float T,H;varying float m;void main(){float u=fract(position.y+T*(position.z>.5?.9:.75)),g=position.x,r=position.z>.5?mix(.05,1.2,u):mix(1.3,2.7,u),y=position.z>.5?2.2+u*2.4-u*u*3.2:1.5+u*.9-u*u*1.95;vec4 v=modelViewMatrix*vec4(cos(g)*r,y,sin(g)*r,1.);m=(1.-u*.6);gl_Position=projectionMatrix*v;gl_PointSize=.085*H*projectionMatrix[1][1]*.5/-v.z;}', fragmentShader: 'varying float m;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.62,.85,1.)*m*smoothstep(.5,.1,d)*.75,1.);}' });
  const tia = new THREE.Points(ng, nuoc); tia.position.z = ZN; tia.frustumCulled = false; tia.renderOrder = 5; scene.add(tia);

  return { nap, tq, cao(H) { for (const m of [...qm, nuoc]) m.uniforms.H.value = H; }, buoc(t) { nuoc.uniforms.T.value = song.uniforms.T.value = t; qm[1].uniforms.k.value = 1 + .12 * Math.sin(t * 2.1); } };
}
