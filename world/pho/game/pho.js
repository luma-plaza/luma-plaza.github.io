/* PHỐ LUMA — điều khiển, camera, khách dạo, vào khách sạn. Luật đi lại ở core/di.js; con phố ở canh.js; người ở nguoi.js.
 * Một ngón: đặt ngón ở nửa dưới rồi kéo để đi, chạm vào chỗ nào thì tự đi tới đó, kéo ở nửa trên để nhìn quanh. Địa chỉ thử: ?fps, ?o=x,z,h (đứng sẵn một chỗ), ?ai=số (bộ dáng). */
import * as THREE from 'three';
import P from './loi.js';
import { taoNguoi, DANG, GACCONG } from './nguoi.js';
import { dungPho as phoDem, TRANH } from './canh.js';
import { luu, prefs, hienVang, lsJ } from './chung.js';
import { moTiem } from './tiem.js?v=2';
import { moCau } from './cau-man.js?v=2';
import { moNha } from './can-ho.js?v=3';
import { taoBanDo } from './ban-do.js?v=2';
import { moBanPho } from './ban-pho.js?v=1';
import { dungDen } from './den-pho.js?v=1';

const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), wrap = $('wrap'), cv = $('cv'), DO = window.PhoDo;
const calm = !!prefs().calm || matchMedia('(prefers-reduced-motion:reduce)').matches, gfx = Q.get('gfx') || LumaGfx.tier();
let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: gfx !== 'nhe', powerPreference: 'high-performance' }); } catch (e) { $('nogl').hidden = false; throw e; }
const HH = !!P.BAN.hoangHon, dungPho = HH ? (await import('./canh-3.js?v=6')).dungPho : phoDem;        // phố Hoàng hôn; ?cu xem lại phố đêm
renderer.toneMapping = HH ? THREE.NeutralToneMapping : THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = HH ? 1 : 1.2;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, .46, .1, 320), pho = dungPho({ scene, renderer, gfx });
/* ---------- thắp đèn: số bóng từng khu lấy từ điểm cấp World; lpPhoDen nhớ số bóng đã thấy để lần sau chỉ sáng thêm phần mới. ?den=số bóng để soi thử ---------- */
const DEN = window.PhoDen, denMoi = (() => { if (Q.has('den')) { const a = Q.get('den').split(','); return Object.fromEntries(DEN.KHU.map((k, i) => [k, Math.min(DEN.BONG, +(a[i] === undefined ? a[0] : a[i]) || 0)])); } try { return DEN.tuSo(LumaQuests.stats(localStorage)); } catch (e) { return DEN.tuSo({}); } })();
const denCu = Q.has('den') && !Q.has('dencu') ? denMoi : lsJ('lpPhoDen'), denTang = HH ? DEN.thayDoi(Q.has('dencu') ? {} : denCu, denMoi) : [], den = HH ? dungDen({ scene, B: P.BAN, D: DEN, tq: pho.tq, gfx, calm }) : null;
if (den) den.dat(Object.fromEntries(DEN.KHU.map(k => { const d = denTang.find(x => x.khu === k); return [k, d ? d.tu : denMoi[k]]; })));
const den5 = m => `<i class="den5" role="img" aria-label="Mức sáng ${m}/5">${'<u></u>'.repeat(m)}${'<u class="t"></u>'.repeat(DEN.MUC - m)}</i>`;

/* ---------- người ---------- */
const bongG = new THREE.PlaneGeometry(.95, .95).rotateX(-Math.PI / 2), bongV = new THREE.MeshBasicMaterial({ map: pho.tq, color: 0x000000, transparent: true, opacity: .85, depthWrite: false });
{ const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.5, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); bongV.map = new THREE.CanvasTexture(c); if (HH) { bongV.color.set(0x3a2a5c); bongV.opacity = .55; } }
const them = (d, x, z, h, o = { nhe: true }) => { const n = taoNguoi(d, o), b = new THREE.Mesh(bongG, bongV); b.renderOrder = 4; b.position.y = .035; n.nhom.add(b); scene.add(n.nhom); return Object.assign(n, { ng: { x, z, h, vx: 0, vz: 0 }, v: 0 }); };
const dat = n => { n.nhom.position.set(n.ng.x, P.cao(n.ng.x, n.ng.z), n.ng.z); n.nhom.rotation.y = n.ng.h; };
/* chỗ đứng lúc rời phố (vào game, vào khách sạn): Back về là đứng đúng trước cửa đó. Chỉ nhớ trong phiên */
function choCu() { try { const c = JSON.parse(sessionStorage.getItem('lpPhoO') || 'null'); return HH && c && P.trong(c.x, c.z, P.R) ? c : null; } catch (e) { return null; } }
function nhoCho(x, z, h) { try { sessionStorage.setItem('lpPhoO', JSON.stringify({ x, z, h })); } catch (e) {} }
const o = (Q.get('o') || '').split(',').map(Number), cho = o.length > 1 ? { x: o[0], z: o[1], h: o[2] || 0 } : choCu() || P.BAN.vao, toi = them(Q.has('ai') ? DANG[+Q.get('ai') % DANG.length] : DO.dang(luu().mac), cho.x, cho.z, cho.h || 0, { net: 512 });
if (denTang.length === 1 && o.length < 2) { const n = P.BAN.nha[denTang[0].khu], sx = Math.sin(n.ry), sz = Math.cos(n.ry); if (Math.hypot(n.x - cho.x, n.z - cho.z) < 9) for (let d = n.r + 5; d > n.r + 1.6; d -= .3) if (P.trong(n.x + sx * d, n.z + sz * d, P.R)) { Object.assign(toi.ng, { x: n.x + sx * d, z: n.z + sz * d, h: n.ry }); break; } }        // vừa chơi xong: đứng lùi ra giữa cổng, quay mặt vào nhà để thấy đèn bật
/* khu đạt mức 4 thì có thêm khách máy lui tới trước cửa (tối đa 2, máy yếu không thêm) */
const themKhach = HH && gfx !== 'nhe' ? DEN.KHU.filter(k => DEN.muc(denMoi[k]) >= 4).slice(0, 2).map(k => { const d = P.BAN.noi.find(n => n.id === k).dung; return [[d[0], d[1] + 1.6], [1, d[1] - 4], [d[0], d[1]]]; }) : [];
const khach = [...P.BAN.nguoi.slice(0, gfx === 'nhe' ? 3 : 6), ...themKhach].map((d, i) => Object.assign(them(DANG[(i * 2 + 1 + (i > 2)) % DANG.length], d[0][0], d[0][1], 0), { mocs: d, m: 0, nghi: i * .8, lo: null, nhanh: .5 + (i % 3) * .03, chaoLuc: -99 }));
const gac = Object.assign(them(GACCONG, 3.05, -31.9, Math.PI * .82), { goc: Math.PI * .82, chaoLuc: -99 }), moiNguoi = [toi, ...khach, gac]; toi.chaoLuc = -99;

/* ---------- camera: sau lưng, hơi cao, tự xoay theo hướng đi ---------- */
const cam = { goc: toi.ng.h, nghieng: .2, xa: 5.7, x: toi.ng.x, z: toi.ng.z, y: 0, tay: -9, xaThat: 5.7 }, nhin = new THREE.Vector3();
function datCam(dt, t, v) {
  const n = toi.ng, k = 1 - Math.exp(-dt * 9); cam.x += (n.x - cam.x) * k; cam.z += (n.z - cam.z) * k; cam.y += (P.cao(n.x, n.z) - cam.y) * k;
  if (v > .4 && t - cam.tay > 1.1) { const l = P.goc(n.h - cam.goc), ap = Math.abs(l) > 2.5 ? 0 : Math.sin(l); cam.goc = P.goc(cam.goc + ap * dt * (lo ? 2.2 : 1.35) * Math.min(1, v / 3)); }        // chạy ngược về camera thì không quay vòng
  if (t - cam.tay > 2.5) cam.nghieng += (.2 - cam.nghieng) * dt * 1.2;
  const xa = cam.xa + Math.min(1, v / P.CHAY) * .7, sx = Math.sin(cam.goc), sz = Math.cos(cam.goc), c = Math.cos(cam.nghieng), D = P.BAN.dat;
  let u = P.thoang(cam.x, cam.z, cam.x + sx * xa * c, cam.z + sz * xa * c, .35); const mz = D.z1 + 5; if (cam.z + sz * xa * c > mz) u = Math.min(u, (mz - cam.z) / (sz * xa * c));
  const dich = Math.max(1.7, xa * u); cam.xaThat += (dich - cam.xaThat) * (dich < cam.xaThat ? 1 - Math.exp(-dt * 16) : 1 - Math.exp(-dt * 3)); const d = cam.xaThat, gan = 1 - P.kep((d - 1.7) / 3, 0, 1);
  camera.position.set(cam.x + sx * d * c, cam.y + 1.4 + Math.sin(cam.nghieng) * d + gan * .5, cam.z + sz * d * c); nhin.set(cam.x - sx * 3, cam.y + 1.75 - gan * .3, cam.z - sz * 3); camera.lookAt(nhin);
}

/* ---------- một ngón tay ---------- */
const can = { id: null, x0: 0, y0: 0, x: 0, y: 0, t: 0, keo: false }, liec = { id: null, x: 0, y: 0, x0: 0, y0: 0, t: 0, keo: false }, BK = 54; let lo = null, noiDen = null, khoa = true, daDi = false;
const elCan = $('can'), elNum = $('num'), rect = () => wrap.getBoundingClientRect();
cv.addEventListener('pointerdown', e => {
  if (khoa) return; const r = rect(), x = e.clientX - r.left, y = e.clientY - r.top; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const q = can.id === null && (phong || y > r.height * .42) ? can : liec.id === null && !phong ? liec : null; if (q) Object.assign(q, { id: e.pointerId, x0: x, y0: y, x, y, t: performance.now(), keo: false }); });
cv.addEventListener('pointermove', e => {
  const r = rect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (e.pointerId === can.id) { can.x = x; can.y = y; if (!can.keo && Math.hypot(x - can.x0, y - can.y0) > 10) { can.keo = true; huyDi(); xongGoiY(); if (phong) phong.keo(); elCan.classList.add('on'); }
    if (can.keo) { const d = Math.hypot(x - can.x0, y - can.y0); if (d > BK * 1.35) { const s = 1 - BK * 1.35 / d; can.x0 += (x - can.x0) * s; can.y0 += (y - can.y0) * s; } veCan(); } }      // kéo quá tay thì gốc cần chạy theo ngón
  if (e.pointerId === liec.id) { if (!liec.keo && Math.hypot(x - liec.x0, y - liec.y0) > 10) liec.keo = true; if (liec.keo) { cam.goc = P.goc(cam.goc - (x - liec.x) * .0062); cam.nghieng = P.kep(cam.nghieng + (y - liec.y) * .0035, -.12, .75); cam.tay = gio; } liec.x = x; liec.y = y; } });
const nha = e => { const q = e.pointerId === can.id ? can : e.pointerId === liec.id ? liec : null; if (!q) return; if (!q.keo && e.type === 'pointerup' && performance.now() - q.t < 450) cham(q.x0, q.y0); q.id = null; q.keo = false; if (q === can) elCan.classList.remove('on'); };
cv.addEventListener('pointerup', nha); cv.addEventListener('pointercancel', nha);
function veCan() { const dx = can.x - can.x0, dy = can.y - can.y0, d = Math.hypot(dx, dy) || 1, m = Math.min(d, BK); elCan.style.transform = `translate(${can.x0}px,${can.y0}px)`; elNum.style.transform = `translate(${dx / d * m}px,${dy / d * m}px)`; elCan.classList.toggle('chay', m > BK * .8); }
const phim = {}; addEventListener('keydown', e => { phim[e.key.toLowerCase()] = 1; }); addEventListener('keyup', e => { phim[e.key.toLowerCase()] = 0; }); addEventListener('blur', () => { for (const k in phim) phim[k] = 0; });
function tayKeo() {
  let x = 0, y = 0; if (can.keo) { x = (can.x - can.x0) / BK; y = (can.y - can.y0) / BK; } else { x = (phim.d || phim.arrowright ? 1 : 0) - (phim.a || phim.arrowleft ? 1 : 0); y = (phim.s || phim.arrowdown ? 1 : 0) - (phim.w || phim.arrowup ? 1 : 0); if ((x || y) && !khoa) { huyDi(); xongGoiY(); } }
  const l = Math.hypot(x, y); if (l < .12) return null; const k = l > 1 ? 1 / l : 1, g = phong ? 0 : cam.goc, s = Math.sin(g), c = Math.cos(g); return { x: (x * c + y * s) * k, z: (y * c - x * s) * k };
}
/* chạm: người → chào nhau; nơi chốn hoặc mặt đường → tự đi tới */
const tia = new THREE.Raycaster(), v3 = new THREE.Vector3(), moc = new THREE.Mesh(new THREE.RingGeometry(.3, .4, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffdc8a, transparent: true, depthWrite: false, toneMapped: false })); moc.renderOrder = 5; moc.visible = false; scene.add(moc);
function manHinh(x, y, z) { v3.set(x, y, z).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z < 1]; }
function cham(x, y) {
  if (chung.on) { chung.dong(); return; }
  if (phong) { tia.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), phong.camera); const r = phong.cham(x, y, tia); if (r) r.noi ? denNoi(r.noi) : diDen(r.x, r.z, null); return; }
  for (const n of [...chung.ds.values(), gac, ...khach]) { const [a, b, tr] = manHinh(n.ng.x, P.cao(n.ng.x, n.ng.z) + 1, n.ng.z), d = Math.hypot(n.ng.x - toi.ng.x, n.ng.z - toi.ng.z); if (tr && d < 14 && Math.hypot(x - a, y - b) < Math.max(30, 340 / d)) { if (n.ma) { huyDi(); toi.ng.h = Math.atan2(-(n.ng.x - toi.ng.x), -(n.ng.z - toi.ng.z)); return chung.chamVao(n); } chaoNhau(n); return; } }
  tia.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), camera); const r = tia.ray, D = P.BAN.dat;
  for (const n of P.BAN.noi) { const [a, b, tr] = manHinh(n.x, n.cao * .55, n.z); if (tr && Math.hypot(x - a, y - b) < 58) { denNoi(n); return; } }
  if (r.direction.y > -.02) { if (r.direction.z < -.6 && Math.abs(r.origin.x + r.direction.x / -r.direction.z * (r.origin.z + 34)) < 11) denNoi(P.BAN.noi[0]); return; }        // chạm lên trời phía khách sạn
  const k = r.origin.y / -r.direction.y, gx = P.kep(r.origin.x + r.direction.x * k, D.x0, D.x1), gz = P.kep(r.origin.z + r.direction.z * k, D.z0, D.z1); diDen(gx, gz, null);
}
function diDen(x, z, n) { const d = P.duong(toi.ng.x, toi.ng.z, x, z, phong ? phong.ban : undefined); if (!d) return; xongGoiY(); const dai = d.reduce((s, p, i) => s + Math.hypot(p[0] - (i ? d[i - 1][0] : toi.ng.x), p[1] - (i ? d[i - 1][1] : toi.ng.z)), 0); lo = { duong: d, i: 0, nhanh: dai > 3.5 ? 1 : .5 }; noiDen = n; const c = d[d.length - 1]; moc.position.set(c[0], (phong ? 0 : P.cao(c[0], c[1])) + .05, c[1]); (phong || { scene }).scene.add(moc); moc.visible = true; tieng('cham', .5); }
function denNoi(n) { if (n) diDen(n.dung[0], n.dung[1], n); }
function huyDi() { lo = null; noiDen = null; moc.visible = false; }
function chaoNhau(n) { toi.ng.h = Math.atan2(-(n.ng.x - toi.ng.x), -(n.ng.z - toi.ng.z)); huyDi(); n.hoiLuc = gio; toi.lam('vay'); tieng('chao', .5); setTimeout(() => { n.chaoLuc = gio; n.quay = Math.atan2(-(toi.ng.x - n.ng.x), -(toi.ng.z - n.ng.z)); n.lam(n === gac ? 'cui' : 'vay'); }, 420); }

/* ---------- nhãn nơi chốn ---------- */
const GAME = { reef: 'fish', bonbon: 'bonbon', blocks: 'blocks', slice: 'slice', swim: 'swim', roe: 'roe' };
const nhan = P.BAN.noi.map(n => { const b = document.createElement('button'); b.className = 'noi' + (n.id === 'khachsan' ? ' mo' : ''); b.innerHTML = `<span>${n.ten}</span>${HH && GAME[n.id] ? den5(DEN.muc(den.so[n.id])) : ''}${n.mo ? '' : '<small>Sắp mở</small>'}${HH && GAME[n.id] ? '<small class="vaoC">Chạm để vào chơi</small>' : ''}`; b.onclick = () => { if (!khoa) denNoi(n); }; $('nhan').appendChild(b); return { n, b }; });
function datNhan() {
  const tren = $('dau').offsetHeight + 8, B = P.BAN, xet = B.nhanToiDa ? new Set(nhan.filter(({ n }) => { const [x, , tr] = manHinh(n.x, n.cao, n.z); return n.id !== 'khachsan' && tr && x > 46 && x < W - 46; }).sort((a, c) => Math.hypot(a.n.x - toi.ng.x, a.n.z - toi.ng.z) - Math.hypot(c.n.x - toi.ng.x, c.n.z - toi.ng.z)).slice(0, B.nhanToiDa).map(o => o.n)) : null, daDat = [];
  for (const { n, b } of nhan) {
    const d = Math.hypot(n.x - toi.ng.x, n.z - toi.ng.z), ks = n.id === 'khachsan', xa = ks ? 99 : xet ? xet.has(n) ? B.nhanXa || 60 : 0 : 17, [x, y, tr] = manHinh(n.x, ks ? 8.9 : n.nhan || n.cao + 3.9, n.z), trong = tr && x > 46 && x < W - 46 && y > tren - 30 && y < H * .8, hien = !khoa && !phong && (ks ? !trong && d > 5 && Math.abs(P.goc(Math.atan2(-(n.x - toi.ng.x), -(n.z - toi.ng.z)) - cam.goc)) > .42 : trong && d < xa);
    b.classList.toggle('on', hien); b.classList.toggle('gan', d < 6.5); if (!hien) continue; let X = x, Y = Math.max(y, tren + 14), huong = '';
    if (ks && !trong) { const g = P.goc(Math.atan2(-(n.x - toi.ng.x), -(n.z - toi.ng.z)) - cam.goc); huong = g > 0 ? 'trai' : 'phai'; X = g > 0 ? b.offsetWidth / 2 + 12 : W - b.offsetWidth / 2 - 12; Y = H * .3; }        // khách sạn ngoài màn: nhãn bám mép chỉ hướng
    b.dataset.huong = huong; X = P.kep(X, b.offsetWidth / 2 + 8, W - b.offsetWidth / 2 - 8); if (xet) { const w = b.offsetWidth / 2; for (let l = 0; l < 3; l++) for (const c of daDat) if (Math.abs(c.X - X) < c.w + w + 4 && Math.abs(c.Y - Y) < 44) Y = c.Y - 44; daDat.push({ X, Y, w }); } b.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;
  }
}
/* ---------- nhãn người: người thật có tên màu vàng và chấm xanh; khách máy luôn có hình đầu máy màu bạc, không bao giờ có tên riêng.
 * Người chơi khác sau này (đi chung) gọi ghiNhan(n, { that: true, ten }), đừng dùng chung nhãn với khách máy. ---------- */
const MAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9.500a2.500 2.500 0 0 1 2.500-2.500h9A2.500 2.500 0 0 1 19 9.500v6a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 5 15.500zM12 7V3.800M9.200 11.300v1.600M14.800 11.300v1.600M9.500 15.300h5M2.600 11v3M21.400 11v3"/></svg>';
function ghiNhan(n, { that, ten, phu }) { const e = document.createElement('div'); e.className = 'ng ' + (that ? 'that' : 'may'); e.innerHTML = '<span>' + (that ? '<i></i>' : MAY) + '<b></b></span>' + (phu ? '<small></small>' : ''); const b = e.querySelector('b'); b.textContent = ten; if (that && ten !== 'Bạn') b.setAttribute('data-noi18n', ''); if (phu) e.querySelector('small').textContent = phu; $('nhan').prepend(e); n.nhan = e; n.that = !!that; }
khach.forEach(n => ghiNhan(n, { ten: 'Khách máy', phu: 'Do LUMA điều khiển, không phải người chơi' })); ghiNhan(gac, { ten: 'Gác cổng', phu: 'Nhân vật máy của khách sạn' });
{ let s = ''; try { s = localStorage.getItem('lpName') || (lsJ('lpPlazaAcct') || {}).name || ''; } catch (e) {} ghiNhan(toi, { that: true, ten: String(s).trim().slice(0, 18) || 'Bạn' }); }        // cùng tên với hồ sơ ở sảnh
function datNhanNguoi() {
  for (const n of moiNguoi) {
    const e = n.nhan, d = Math.hypot(n.ng.x - camera.position.x, n.ng.z - camera.position.z), [x, y, tr] = manHinh(n.ng.x, P.cao(n.ng.x, n.ng.z) + 1.56, n.ng.z), ke = n === toi ? n.v < .25 || gio - toi.chaoLuc < 3 : tr && d < 24 && P.thoang(camera.position.x, camera.position.z, n.ng.x, n.ng.z, 0) > .98, hien = !khoa && !vao && tr && ke && x > 8 && x < W - 8 && y > 60;
    if (n.ma) { const g = P.goc(Math.atan2(-(n.ng.x - camera.position.x), -(n.ng.z - camera.position.z)) - cam.goc), ngoai = !tr || x < 8 || x > W - 8, thay = !khoa && !vao && n.thay; e.classList.toggle('on', thay); e.classList.toggle('gan', true); e.dataset.huong = ngoai ? g > 0 ? 'trai' : 'phai' : ''; if (!thay) continue; const r = e.offsetWidth / 2 + 6; e.style.transform = `translate(${(ngoai ? g > 0 ? r : W - r : P.kep(x, r, W - r)).toFixed(1)}px,${(ngoai ? H * .42 : Math.max(H * .16, y)).toFixed(1)}px) translate(-50%,-100%)`; continue; }        // bạn đang đi cùng: ra ngoài màn thì tên bám mép chỉ hướng
    e.classList.toggle('on', hien); if (!hien) continue; e.classList.toggle('gan', n === toi || d < 11); e.classList.toggle('ro', gio - (n.hoiLuc || -99) < 4); const r = e.offsetWidth / 2 + 6; e.style.transform = `translate(${P.kep(x, r, W - r).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
  }
}
const elGoiY = $('goiy'); function xongGoiY() { if (daDi) return; daDi = true; elGoiY.classList.remove('on'); try { localStorage.setItem('lpPhoBiet', '1'); } catch (e) {} }
let baoHen = 0; function bao(s) { $('bao').textContent = s; $('bao').classList.add('on'); clearTimeout(baoHen); baoHen = setTimeout(() => $('bao').classList.remove('on'), 2200); }

/* ---------- âm thanh: chỉ sau lần chạm đầu, theo Cài đặt ---------- */
let ac = null, bo = null, nen = null; const T = window.PHO_TIENG;
async function moTieng() { if (ac) return; const p = prefs(); if (p.sfx === false && p.music === false) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); const tai = async u => ac.decodeAudioData(await (await fetch(u)).arrayBuffer()); if (p.sfx !== false && T) tai('audio/tieng.m4a?v=1').then(b => bo = b).catch(() => {}); if (p.music !== false) tai('audio/nen.m4a?v=1').then(b => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopEnd = T && T.nen || b.duration; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(.5 * (p.mvol === undefined ? 1 : p.mvol), ac.currentTime + 2); s.connect(g).connect(ac.destination); s.start(); nen = g; }).catch(() => {}); } catch (e) { ac = null; } }
function tieng(ten, to = 1) { const d = T && T.v[ten]; if (!ac || !bo || !d) return; const c = d[Math.random() * d.length | 0], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bo; s.playbackRate.value = .95 + Math.random() * .1; g.gain.value = to * (prefs().svol === undefined ? .9 : prefs().svol); s.connect(g).connect(ac.destination); s.start(0, T.dau + c[0], c[1]); }
addEventListener('pointerup', moTieng, { once: true }); document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
toi.onBuoc = c => { const n = toi.ng; tieng(phong || (Math.abs(n.x) < 1.7 && n.z < -19.7) ? 'buocTham' : 'buoc', .22 + .2 * c); };

/* ---------- vào khách sạn: camera lùi về đúng khung tranh của màn tải, tranh hiện lên trùng khít, rồi sang Sảnh 3D ---------- */
let vao = null;
function khungTranh() { const w = Math.max(W, .46258 * H), pmm = w / TRANH.w, ch = Math.max(W * 2.16177, H), top = (H - ch) * .2, yG = (H / 2 - top) / pmm, d = H / pmm / TRANH.ppm / 2 / Math.tan(25 * Math.PI / 180); return { y: TRANH.y + (TRANH.day - yG) / TRANH.ppm, z: TRANH.z + d }; }
function vaoCua() {
  if (vao) return; khoa = true; huyDi(); xongGoiY(); document.body.classList.add('vao'); elCan.classList.remove('on'); can.id = liec.id = null; can.keo = liec.keo = false; tieng('cua', .7); gac.lam('cui');
  vao = { t: 0, tu: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov, den: khungTranh(), xong: false };
}
const EM = t => t * t * (3 - 2 * t);
function buocVao(dt) {
  vao.t += dt; const D = calm ? .5 : 1.5, u = EM(Math.min(1, vao.t / D)), k = vao.den; camera.position.lerpVectors(vao.tu, v3.set(0, k.y, k.z), u); camera.quaternion.copy(vao.q).slerp(new THREE.Quaternion(), u); camera.fov = vao.fov + (50 - vao.fov) * u; camera.updateProjectionMatrix();
  if (vao.t > D - .25) $('cuaVao').classList.add('on'); if (vao.t > D + .4) $('cuaVao').classList.add('toi');
  if (vao.t > D + 1 && !vao.xong) { vao.xong = true; if (Q.has('dung')) return; let hai = false; try { hai = localStorage.lpSanh2d === '1'; } catch (e) {} nhoCho(0, -27.5, Math.PI); LumaBack.go(hai ? '../index.html?lobby=2d' : '../sanh3d/index.html'); }        // khách sạn là sảnh: ai chọn 2D thì về 2D
}
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

/* ---------- nút ---------- */
$('ve').onclick = () => LumaBack.back();
const DO2 = taoBanDo(wrap, { toi, tieng, den5: k => HH && GAME[k] ? den5(DEN.muc(den.so[k])) : '', tong: () => DEN.tong(den.so), toi_da: DEN.KHU.length * DEN.MUC, vaoNoi: n => { if (khoa) return; if (n.id === 'khachsan') return vaoCua(); toi.ng.x = n.dung[0]; toi.ng.z = n.dung[1]; huyDi(); toi.ng.h = cam.goc = 0; cam.x = toi.ng.x; cam.z = toi.ng.z; toiNoi(n); } });
LumaBack.add(() => { if (chung.on && !(window.LumaBang && LumaBang.on)) return chung.dong(); if (DO2.on && !(window.LumaBang && LumaBang.on)) return DO2.dong(); if (!phong || dangMo) return !!dangMo; return phong.lui(); });
$('moBan').onclick = () => { if (!khoa) { huyDi(); xongGoiY(); HH ? DO2.mo() : vaoCua(); } };
$('vayTay').onclick = () => { if (khoa) return; if (chung.on) return chung.dong(); if (chung.ds.size) return chung.chao(); vay(); };
function vay(cu) { toi.chaoLuc = gio; if (cu) toi.lam(cu); else if (toi.cuChi === 'vay') toi.lam('nhay'); else toi.lam('vay'); tieng('chao', .4); for (const n of [...khach, gac]) { const d = Math.hypot(n.ng.x - toi.ng.x, n.ng.z - toi.ng.z); if (d < 6 && gio - n.chaoLuc > 3) { n.chaoLuc = gio; n.quay = Math.atan2(-(toi.ng.x - n.ng.x), -(toi.ng.z - n.ng.z)); setTimeout(() => n.lam(n === gac ? 'cui' : 'vay'), 300 + d * 90); } } }
$('doiDo').onclick = () => { if (!khoa) moMan(() => moTiem({ ...DUNG(), tu: true })); };

/* ---------- màn riêng (tiệm, tủ đồ, câu cá): tối màn, thay cảnh, sáng lại. Mỗi màn: {scene, camera, co, buoc, lui, dong} ---------- */
let phong = null, dangMo = false; const doi = ms => new Promise(r => setTimeout(r, ms)), DUNG = () => ({ toi, gfx, tieng, bao, cha: $('lopMan'), thoat: dongMan, scene, theGioi: () => pho.buoc(gio) });
async function toiMan(lam) { if (dangMo) return; dangMo = true; khoa = true; huyDi(); xongGoiY(); can.id = liec.id = null; can.keo = liec.keo = false; elCan.classList.remove('on'); $('manDen').classList.add('on'); await doi(240); await lam(); co(); await doi(120); $('manDen').classList.remove('on'); dangMo = false; khoa = !!phong && !phong.ban; }
const moMan = lam => toiMan(async () => { phong = await lam(); document.body.classList.add('phong'); document.body.classList.toggle('dao', !!phong.ban); $('vi').hidden = false; hienVang(); });
function dongMan() { return toiMan(() => { huyDi(); phong.dong(); phong = null; chung.mac(); dat(toi); cam.goc = toi.ng.h; cam.x = toi.ng.x; cam.z = toi.ng.z; document.body.classList.remove('phong'); $('vi').hidden = true; }); }
/* cửa nhà: game thì sang trang game, Shop thì mở bảng ngay trên phố */
function vaoGame(n) { khoa = true; nhoCho(n.dung[0], n.dung[1], 0); tieng('cua', .7); LumaScene.go('../' + GAME[n.id] + '/index.html'); }
function toiNoi(n) {
  toi.ng.h = Math.atan2(-(n.x - toi.ng.x), -(n.z - toi.ng.z));
  if (P.BAN.moi && !HH) { if (n.id !== 'khachsan') bao(n.ten); return; }        // chặng 1: chỉ thử đi lại, chưa mở cửa
  if (HH && GAME[n.id]) return vaoGame(n); if (HH && n.id === 'shop') { tieng('cua', .5); LumaBang.open('shop'); return; }
  if (n.id === 'thoitrang') { tieng('cua', .5); moMan(() => moTiem(DUNG())); } else if (n.id === 'benho') moMan(() => moCau(DUNG())); else if (n.id === 'nha') { tieng('cua', .5); moMan(() => moNha({ ...DUNG(), renderer, denNoi })); } else if (n.id !== 'khachsan') bao(HH ? n.ten : 'Sắp mở');
}

/* ---------- đi phố cùng bạn (ban-pho.js) ---------- */
const chung = moBanPho({ cha: $('lopMan'), nut: $('diCung'), toi, ghiNhan, tieng, bao, chao: vay, trongPhong: () => !!phong || !!vao,
  them: (...a) => { const n = them(...a); moiNguoi.push(n); return n; }, bo: n => { moiNguoi.splice(moiNguoi.indexOf(n), 1); scene.remove(n.nhom); n.nhan.remove(); n.bo(); },
  vaoLai: (x, z, h) => { huyDi(); Object.assign(toi.ng, { x, z, h, vx: 0, vz: 0 }); cam.goc = h; cam.x = x; cam.z = z; },
  thamNha: n => { if (khoa) return; const c = { x: toi.ng.x, z: toi.ng.z, h: toi.ng.h }; tieng('cua', .5); moMan(() => moNha({ ...DUNG(), renderer, denNoi, tham: { bay: n.nhaBay, ve: c } })).then(() => bao((window.LpT ? LpT('Nhà của {0}') : 'Nhà của {0}').replace('{0}', n.ten))); } });

/* ---------- vòng lặp ---------- */
let W = 1, H = 1, tiLe = LumaGfx.dpr ? LumaGfx.dpr(2) : Math.min(devicePixelRatio, 1.5), tran = tiLe, gio = 0, cu = performance.now(), dem = 0, tong = 0, te = 0, cham2 = 0, nhanh2 = 0;
function co() { W = wrap.clientWidth; H = wrap.clientHeight; renderer.setPixelRatio(tiLe); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); pho.cao(H * tiLe); if (den) den.cao(H * tiLe); if (vao) vao.den = khungTranh(); if (phong) { phong.co(W, H); phong.camera.updateProjectionMatrix(); } }
new ResizeObserver(co).observe(wrap); co();
function khachBuoc(n, dt) {
  const g = n.ng; let v = { x: 0, z: 0 };
  if (gio - n.chaoLuc < 2.6) g.h = P.goc(g.h + P.goc(n.quay - g.h) * Math.min(1, dt * 7));
  else if (n.nghi > 0) n.nghi -= dt;
  else if (!n.lo) { n.m = (n.m + 1) % n.mocs.length; const p = n.mocs[n.m], d = P.duong(g.x, g.z, p[0], p[1]); if (d) n.lo = { duong: d, i: 0, nhanh: n.nhanh }; }
  else { v = P.theo(g, n.lo); for (const m of moiNguoi) if (m !== n) { const dx = g.x - m.ng.x, dz = g.z - m.ng.z, d = Math.hypot(dx, dz); if (d < 1.1 && d > .01) { const f = (1.1 - d) * .9; v.x += dx / d * f - dz / d * f * .6; v.z += dz / d * f + dx / d * f * .6; } } const l = Math.hypot(v.x, v.z); if (l > n.nhanh) { v.x *= n.nhanh / l; v.z *= n.nhanh / l; } if (n.lo.xong) { n.lo = null; n.nghi = 1.5 + Math.random() * 4; } }
  n.v = P.buoc(g, v, dt); n.buoc(dt, n.v); dat(n);
}
function mot(dt) {
  gio += dt; let v = { x: 0, z: 0 };
  if (!vao) { const k = khoa ? null : tayKeo(); if (k) v = k; else if (lo) { v = P.theo(toi.ng, lo); if (lo.xong) { const n = noiDen; huyDi(); if (n) toiNoi(n); } } } else v = { x: P.kep(-toi.ng.x, -.3, .3), z: toi.ng.z > -33.4 ? -.45 : 0 };
  toi.v = P.buoc(toi.ng, v, dt); for (const n of khach) { const dx = toi.ng.x - n.ng.x, dz = toi.ng.z - n.ng.z, d = Math.hypot(dx, dz); if (d < .62 && d > .001) { const p = P.day(toi.ng.x + dx / d * (.62 - d), toi.ng.z + dz / d * (.62 - d), P.R); toi.ng.x = p[0]; toi.ng.z = p[1]; } }
  toi.buoc(dt, toi.v); dat(toi); khach.forEach(n => khachBuoc(n, dt));
  { const d = Math.hypot(toi.ng.x - gac.ng.x, toi.ng.z - gac.ng.z); if (!vao && d < 4.6 && gio - gac.chaoLuc > 14) { gac.chaoLuc = gio; gac.quay = Math.atan2(-(toi.ng.x - gac.ng.x), -(toi.ng.z - gac.ng.z)); gac.lam('cui'); } gac.ng.h = P.goc(gac.ng.h + P.goc((gio - gac.chaoLuc < 3 ? gac.quay : gac.goc) - gac.ng.h) * Math.min(1, dt * 5)); gac.buoc(dt, 0); dat(gac); }
  chung.buoc(gio, dt); chung.ds.forEach(dat);
  if (moc.visible) { const s = 1 + .18 * Math.sin(gio * 6); moc.scale.set(s, 1, s); }
  if (!vao && !khoa && P.daVao(toi.ng)) vaoCua(); if (vao) buocVao(dt); else datCam(dt, gio, toi.v); pho.buoc(gio); if (den) den.buoc(gio, dt);
}
/* đi lại trong một màn có sàn (căn hộ) */
function diTrong(dt) {
  let v = { x: 0, z: 0 }; const k = khoa ? null : tayKeo(); if (k) v = k; else if (lo) { v = P.theo(toi.ng, lo); if (lo.xong) { const n = noiDen; huyDi(); if (n) phong.toiNoi(n); } }
  const l = Math.hypot(v.x, v.z), m = .62; if (l > m) { v.x *= m / l; v.z *= m / l; } toi.v = P.buoc(toi.ng, v, dt, phong.ban); toi.buoc(dt, toi.v); toi.nhom.position.set(toi.ng.x, 0, toi.ng.z); toi.nhom.rotation.y = toi.ng.h; if (moc.visible) { const s = 1 + .18 * Math.sin(gio * 6); moc.scale.set(s, 1, s); }
}
function khung(now) {
  requestAnimationFrame(khung); const ms = now - cu; cu = now; if (document.hidden || (vao && vao.xong)) return; const dt = Math.min(.05, ms / 1000); if (phong) { gio += dt; if (phong.ban) diTrong(dt); phong.buoc(dt); renderer.render(phong.scene, phong.camera); } else { mot(dt); renderer.render(scene, camera); if (!vao) datNhan(); datNhanNguoi(); }
  if (ms < 500) { dem++; tong += ms; te = Math.max(te, ms); }
  if (tong > 1000) { const tb = tong / dem; if (tb > 21 && tiLe > .8) { if (++cham2 >= 2) { tiLe = Math.max(.8, tiLe - .2); co(); cham2 = 0; } nhanh2 = 0; } else { cham2 = 0; if (tb < 14 && tiLe < tran && ++nhanh2 > 6) { tiLe = Math.min(tran, tiLe + .1); co(); nhanh2 = 0; } }
    if (Q.has('fps')) { const i = renderer.info.render; $('fps').textContent = `${(1000 / tb).toFixed(0)} FPS · max ${te.toFixed(0)} ms\n${i.calls} draw · ${(i.triangles / 1000).toFixed(0)}k tri\n×${tiLe.toFixed(2)} · ${gfx}`; } dem = tong = te = 0; }
}
moiNguoi.forEach(dat); datCam(1, 0, 0);
try { sessionStorage.setItem('lpSanh', 'pho'); } catch (e) {}      // từ game về thì về lại phố (index.html đọc)
/* về phố sau khi chơi: quay nhìn nhà vừa chơi, bóng mới bật lần lượt. Nhiều khu cùng tăng (lần đầu có đèn) thì cả phố sáng một lượt */
function thapDen() {
  if (!denTang.length) return; try { if (!Q.has('den')) localStorage.setItem('lpPhoDen', JSON.stringify(denMoi)); } catch (e) {}
  const mot1 = denTang.length === 1, ten = k => P.BAN.noi.find(n => n.id === k).ten, sua5 = k => { const o = nhan.find(x => x.n.id === k), e = o && o.b.querySelector('.den5'); if (e) e.outerHTML = den5(DEN.muc(den.so[k])); };
  denTang.forEach((d, j) => den.len(d.khu, d.den, { tre: .7 + j * .25, nhip: mot1 ? Math.min(.18, 2.4 / (d.den - d.tu)) : .07, moiBong: (i, m) => { if (mot1 || i % 4 === 0) tieng('cham', .35); if (m) { sua5(d.khu); if (mot1) tieng('duoc', .6); } }, xong: () => { sua5(d.khu); if (!mot1) { if (j === denTang.length - 1) { tieng('duoc', .6); bao('Phố sáng đèn theo những gì bạn đã chơi'); } return; } bao(d.len ? `${ten(d.khu)} lên mức sáng ${d.muc}` : `${ten(d.khu)} sáng thêm ${d.den - d.tu} bóng đèn`); } }));
}
window.PHO = { chung, den, thapDen, banDo: DO2, toi, khach, gac, cam, camera, renderer, scene, denNoi, diDen, vaoCua, mot, P, get khoa() { return khoa; }, get am() { return !!(ac && bo && nen) && ac.state; }, get lo() { return lo; }, get vao() { return vao; }, get phong() { return phong; }, get ban() { return dangMo; } };
pho.nap.catch(() => {}).then(() => { renderer.compile(scene, camera); requestAnimationFrame(t => { cu = t; khung(t); requestAnimationFrame(() => { document.body.classList.add('san'); khoa = false; thapDen(); let biet = 0; try { biet = localStorage.getItem('lpPhoBiet'); } catch (e) {} if (biet) daDi = true; else setTimeout(() => { if (!daDi) elGoiY.classList.add('on'); }, 900); }); }); });
