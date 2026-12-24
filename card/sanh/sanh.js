/* LUMA CARD — máy vẽ Sảnh 3D (WebGL). Chỉ lo cảnh: dựng phòng, camera, chạm trúng món nào, vị trí nhãn.
 * Việc của từng món (mở Shop, chọn chế độ…) ở game/sanh.js. Khung nhìn cố định như sảnh LUMA World; chạm vào bàn thì camera bay tới bàn đó. */
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/addons/loaders/GLTFLoader.js';
import { dungPhong } from './phong.js?v=5';
import { dungBien } from '../../sanh3d/bien-hieu.js?v=5';

const RW = 7.8, Z_BACK = -9.1, Z_FRONT = 9, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const CAM = V(0, 10.5, 13.2), NHIN = V(0, .5, -1.4), FOV = 57;
/* bố cục: vào nhiều thì to và gần tay. Trục giữa từ sau ra trước: Rank, Hold'em, Két, sofa Bạn bè; hai bên: Sit & Go và Pot; việc hằng ngày quanh tường;
   ít dùng thì nhỏ: Hướng dẫn, Tình huống là khung treo tường sau, Cài đặt ở góc.
   y: treo tường · to: hướng mặt món đó quay về · co: cỡ · bong: bóng dưới chân · cham: [cao, bán kính] vùng chạm hình trụ · nhan: [lệch x, cao, lệch z] chỗ đặt nhãn */
export const KHU = [
  {id: 'holdem', x: 0, z: -2.0, to: [0, 9], co: 1.1, cham: [1.2, 1.95], nhan: [0, .35, 2.3]},
  {id: 'sng', x: -1.98, z: 1.75, to: [-1.98, 9], co: .7, cham: [1.9, 1.45], nhan: [0, .1, 1.62]},
  {id: 'pot', x: 1.98, z: 1.75, to: [1.98, 9], co: 1.04, cham: [2.1, 1.25], nhan: [0, .1, 1.62]},
  {id: 'rank', x: 0, z: -7.9, to: [0, 9], cham: [3.2, 1.1], nhan: [0, .2, 1.1]},
  {id: 'shop', x: -2.45, z: -5.5, to: [.4, 9], co: .95, cham: [2.2, 1.1], nhan: [.1, .1, 1.15]},
  {id: 'mini', x: 2.4, z: -5.9, to: [-.4, 9], cham: [2.7, .95], nhan: [-.15, .1, 1.0]},
  {id: 'quest', x: -3.0, z: -2.1, to: [2.2, 4], co: 1, cham: [2.4, .75], nhan: [0, .1, .95]},
  {id: 'daily', x: 3.15, z: -2.2, to: [-1.2, 4], co: .72, cham: [2.6, .75], nhan: [0, .2, .45]},
  {id: 'ket', x: 0, z: 2.0, to: [0, 14], co: .74, cham: [1.0, .6], nhan: [0, .05, .8]},
  {id: 'banbe', x: 0, z: 5.3, to: [0, 14], co: .92, bong: 1.7, cham: [1.1, 1.3], nhan: [0, .05, .98]},
  {id: 'hdan', x: -2.85, y: 3.55, z: Z_BACK + .2, to: [-2.85, 9], co: 1.15, cham: [1.7, .7], nhan: [0, -.95, .1]},
  {id: 'thuong', x: 2.85, y: 3.55, z: Z_BACK + .2, to: [2.85, 9], co: 1.15, cham: [1.7, .7], nhan: [0, -.95, .1]},
  {id: 'caidat', x: 2.45, z: 5.25, to: [1.4, 14], co: .62, bong: .7, cham: [.95, .5], nhan: [0, .05, .62]}
].map(s => { const f = V(s.to[0] - s.x, 0, s.to[1] - s.z).normalize(); return Object.assign(s, {pos: V(s.x, s.y || 0, s.z), face: f, rotY: Math.atan2(f.x, f.z)}); });
/* chỗ camera dừng khi chọn một chế độ: nhìn chúi xuống, bàn nằm ở nửa trên màn, nửa dưới để danh sách phòng */
const TOI = {holdem: [V(0, 6.6, 6.0), V(0, 0, 1.75), 50], sng: [V(0, 4.9, 4.4), V(0, .1, 1.3), 50], pot: [V(0, 4.6, 5.7), V(0, .1, 1.35), 50]};
const em = t => t * t * t * (t * (t * 6 - 15) + 10);

export async function moSanh({cv, dang, yen, nhe, khiNhan, khiXong}) {
  const renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'});
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, .5, .1, 80); scene.background = new THREE.Color(0x0c0408);
  let hong = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); hong = true; dispatchEvent(new Event('sanh3dhong')); });

  /* bụi vàng lơ lửng */
  const n = 36, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * (RW - 1); pos[i * 3 + 1] = .6 + Math.random() * 4.5; pos[i * 3 + 2] = Z_BACK + 1 + Math.random() * 16; }
  const motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({color: 0xffe49a, size: .09, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending})); scene.add(motes);

  const nap = (u, ch) => new Promise((ok, loi) => new ch().load(new URL(u, import.meta.url).href, ok, undefined, loi));
  const [anh, glb] = await Promise.all([nap('../../sanh3d/room/bake_shell.webp?v=91', THREE.TextureLoader), nap('./vo.glb?v=1', GLTFLoader)]);
  anh.flipY = false; anh.colorSpace = THREE.SRGBColorSpace; anh.anisotropy = 4;
  const bo = []; glb.scene.traverse(o => { if (!o.isMesh) return; if (o.name.replace(/\.?\d+$/, '') !== 'shell') bo.push(o); else o.material = new THREE.MeshBasicMaterial({map: anh, toneMapped: false}); });
  bo.forEach(o => { o.removeFromParent(); o.geometry.dispose(); }); scene.add(glb.scene);
  const phong = await dungPhong({renderer, scene, camera, STATIONS: KHU, room: glb.scene, motes, RW, Z_BACK, Z_FRONT});
  const bien = dungBien({scene, env: phong.env, giau: phong.giau, Z_BACK, tu: ['LUMA', 'CARD']});

  /* ---- cỡ vẽ: khung 450 đã được phóng theo máy (--k) nên độ nét tính theo cỡ thật trên màn ---- */
  let net = nhe ? .75 : 1.5, W = 450, H = 900, che = 78;
  function co() {
    W = cv.clientWidth || 450; H = cv.clientHeight || 900; const k = (cv.getBoundingClientRect().width || W) / W;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, net) * k); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); datBien(); capNhan = true;
  }
  /* chữ LUMA CARD nằm gọn dưới thanh trên: đẩy cảnh xuống một chút, thiếu nữa mới hạ chữ */
  function datBien() {
    const c = new THREE.PerspectiveCamera(FOV, 1, .1, 80), q = V(); c.position.copy(CAM); c.lookAt(NHIN); c.updateMatrixWorld(); dayY = 0; let y = bien.y0;
    const dinh = y => { const h = H - che2 - dayY; c.aspect = W / h; c.updateProjectionMatrix(); return (1 - q.set(0, y + bien.cao, bien.nhom.position.z).project(c).y) / 2 * h; };      // cảnh dồn vào phần còn lại dưới tai thỏ và trên vạch vuốt
    const DAY = H * .055 + Math.max(0, che - 86); for (let i = 0; i < 6; i++) dayY = Math.max(0, Math.min(DAY, che - dinh(y))); while (y > 4 && dinh(y) + dayY < che) y -= .04; bien.nhom.position.y = y;
  }
  let dayY = 0, che2 = 0, capNhan = true;
  new ResizeObserver(co).observe(cv);

  /* ---- camera ---- */
  const p = CAM.clone(), l = NHIN.clone(); let bay = null, dangO = '', lechX = 0, lechY = 0, tro = 0;
  const cho = id => { if (!id) return [CAM, NHIN, FOV, 1]; const s = KHU.find(k => k.id === id), t = TOI[id]; return [s.pos.clone().add(t[0]), s.pos.clone().add(t[1]), t[2], 0]; };
  function toi(id, ms = 900) {
    capNhan = true; dangO = id || ''; const [P1, L1, F1, D1] = cho(id), P0 = p.clone(), L0 = l.clone(), F0 = camera.fov, D0 = lechD, t0 = performance.now(), giua = P0.clone().lerp(P1, .5).add(V(0, id ? -.3 : .5, 0)); ms = yen() ? 1 : ms;
    return new Promise(xong => { if (bay) bay.xong(); bay = {xong, buoc(now) { const u = Math.min(1, (now - t0) / ms), t = em(u), a = 1 - t; p.set(0, 0, 0).addScaledVector(P0, a * a).addScaledVector(giua, 2 * a * t).addScaledVector(P1, t * t); l.lerpVectors(L0, L1, t); camera.fov = F0 + (F1 - F0) * t; lechD = D0 + (D1 - D0) * t; if (u >= 1) { bay = null; xong(); } }}; });
  }
  let lechD = 1;
  const dat = id => { if (bay) { bay.xong(); bay = null; } const [P1, L1, F1, D1] = cho(id); capNhan = true; dangO = id || ''; p.copy(P1); l.copy(L1); camera.fov = F1; lechD = D1; };

  const giuaY = s => s.y || s.cham[0] / 2;
  /* ---- chạm: vùng hình trụ quanh từng món; không trúng thì lấy món gần nhất trong 46px ---- */
  const MON = KHU.slice();                                          // KHU của phòng, cộng món sự kiện khi có (api.treo)
  const tia = new THREE.Raycaster(), taoVung = s => { const m = new THREE.Mesh(new THREE.CylinderGeometry(s.cham[1], s.cham[1], s.cham[0], 16).translate(s.x, giuaY(s), s.z), new THREE.MeshBasicMaterial()); m.userData.id = s.id; m.updateMatrixWorld(); return m; }, vung = KHU.map(taoVung), q = V();
  const chieu = (x, y, z) => { q.set(x, y, z).project(camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
  function trung(cx, cy) {
    const r = cv.getBoundingClientRect(), x = (cx - r.left) / r.width, y = (cy - r.top) / r.height; tia.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera);
    const h = tia.intersectObjects(vung, false)[0]; if (h) return h.object.userData.id; let gan = '', d0 = 46;
    for (const s of MON) { const [a, b] = chieu(s.x, giuaY(s), s.z), d = Math.hypot(a - x * W, b - y * H); if (d < d0) { d0 = d; gan = s.id; } } return gan;
  }

  /* ---- vòng vẽ: sảnh khuất (đang ở bàn, đang mở Shop) thì dừng hẳn, chỉ ngó lại bốn lần một giây ---- */
  const sang = {}; let truoc = performance.now(), veCuoi = 0, chay = true, tong = 0, dem = 0, cham = 0, soi = 0, sangId = '';
  function khung(now) {
    if (hong) return; const thay = dang(); if (!thay) { truoc = now; chay = false; dem = tong = 0; return void setTimeout(() => requestAnimationFrame(khung), 250); }
    if (!chay) { chay = true; api.khiVe && api.khiVe(); }
    requestAnimationFrame(khung); const ranh = !bay && !sangId; if ((ranh || nhe) && now - veCuoi < 32) return;
    const dt = Math.min(.05, (now - truoc) / 1000), tt = now / 1000, im = yen(); truoc = now; veCuoi = now; if (bay) bay.buoc(now);
    KHU.forEach(s => { const a = sang[s.id] || 0; sang[s.id] = a + ((s.id === sangId ? 1 : 0) - a) * Math.min(1, dt * 12); }); phong.sang(sang); phong.buoc(tt, im, dangO); bien.buoc(tt, dt, im || nhe, !!dangO); if (tri) tri.buoc(tt, im, sangId === 'sukien');
    if (motes.visible && !im) { const a = motes.geometry.attributes.position; for (let i = 0; i < n; i++) { const y = a.getY(i) + dt * .14; a.setY(i, y > 5.2 ? .6 : y); } a.needsUpdate = true; }
    tro += ((im || bay ? 0 : 1) - tro) * Math.min(1, dt * 4); lechX = Math.sin(tt * .7) * .07 * tro; lechY = Math.cos(tt * .5) * .05 * tro;
    camera.position.set(p.x + lechX, p.y + lechY, p.z); { const dy = dayY * lechD, h = H - dy - che2 * lechD; camera.aspect = W / h; if (H - h > .5) camera.setViewOffset(W, h, 0, -dy, W, H); else camera.clearViewOffset(); } camera.updateProjectionMatrix(); camera.lookAt(l); camera.updateMatrixWorld();
    soi = phong.veGuong(nhe); renderer.render(scene, camera); if (capNhan || bay) { nhan(); capNhan = !!bay; }
    if (!ranh) { tong += dt * 1000; if (++dem >= 24) { const tb = tong / dem; dem = tong = 0; if (tb > 24) { if (++cham >= 2) { cham = 0; if (net > .8) { net = Math.max(.75, net - .25); co(); } else if (!nhe) { nhe = true; motes.visible = false; } } } else cham = 0; } }      // máy yếu: hạ độ nét trước, rồi mới tắt gương sàn và vẽ 30 khung
  }
  const nhan = () => khiNhan(Object.fromEntries(MON.map(s => [s.id, chieu(s.x + s.nhan[0], (s.y || 0) + s.nhan[1], s.z + s.nhan[2])])), dangO);

  dat(''); co(); camera.position.copy(p); camera.lookAt(l); camera.updateMatrixWorld();
  try { await Promise.race([renderer.compileAsync(scene, camera), new Promise(r => setTimeout(r, 3000))]); renderer.initTexture(anh); } catch (e) {}
  /* đồ trang trí theo sự kiện (trang-tri.js), đổi kiểu hoặc '' để gỡ. Trả món chạm được, null nếu chỉ trang trí */
  let tri = null, kieuTri = ''; const goTri = () => { if (!tri) return; if (tri.khu) { MON.pop(); vung.pop(); } tri.bo(); tri = null; };
  async function treo(kieu) {
    kieuTri = kieu; goTri(); capNhan = true; if (!kieu) return null;
    const m = await import('./trang-tri.js?v=1'); if (kieu !== kieuTri || hong) return null; goTri();
    tri = m.treo({scene, env: phong.env, kieu, Z_BACK}); if (tri && tri.khu) { MON.push(tri.khu); vung.push(taoVung(tri.khu)); } capNhan = true; return tri && tri.khu;
  }
  const api = {toi, treo, dat, trung, sang: id => { sangId = id || ''; }, o: id => { const s = MON.find(k => k.id === id), r = cv.getBoundingClientRect(), [x, y] = chieu(s.x, giuaY(s), s.z), k = r.width / W; return {left: r.left + x * k, top: r.top + y * k, width: 0, height: 0}; }, veNgay: phong.veNgay, cheTren: (c, d = 0) => { che = c; che2 = d; co(); },
    info: () => ({goi: renderer.info.render.calls + soi, tam: renderer.info.render.triangles, net, nhe}), get dang() { return dangO; }, khiVe: null};
  phong.veGuong(nhe); renderer.render(scene, camera); nhan(); khiXong(api); requestAnimationFrame(khung); return api;
}
