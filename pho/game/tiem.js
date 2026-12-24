/* PHỐ LUMA — tiệm thời trang và tủ đồ: một phòng thử nhỏ, nhân vật đứng trên bục, chọn món là mặc thử ngay.
 * Món đã có thì mặc luôn và được nhớ; món chưa có chỉ là thử, rời tiệm thì trả lại. Tủ đồ (tu: true) chỉ bày món đã có. Luật và giá: core/do.js. */
import * as THREE from 'three';
import { luu, ghiLuu, vi, truVang, hienVang, VANG, svg, the, so, buzz } from './chung.js';

const D = window.PhoDo, ICON = {
  mat: '<circle cx="12" cy="12" r="8.500"/><path d="M8.800 10.200v.6M15.200 10.200v.6M8.500 14.300c1.800 2 5.200 2 7 0"/>',
  toc: '<path d="M5.500 20c-1.500-4-1.500-9 .5-12.500C7.500 4.700 9.700 3.500 12 3.500s4.500 1.200 6 4c2 3.500 2 8.500.5 12.500M8.500 20v-7.500c3 0 5.500-1.500 6.500-4 .3 2 .5 3 .5 4.500v7"/>',
  ao: '<path d="M8.500 4L3 7l1.800 4.500L7 10.700V20h10v-9.300l2.200.8L21 7l-5.500-3c-.8 1.700-2 2.500-3.500 2.500S9.300 5.700 8.500 4z"/>',
  quan: '<path d="M7 3.500h10l1.200 17h-4.700L12 10l-1.500 10.500H5.800zM6.800 7h10.400"/>',
  giay: '<path d="M3 7.500v9.300h18c0-2.600-1.300-3.900-4-4.400-2.600-.5-4.400-2-5.500-4.900-1.500 1.300-3 1.700-4.500 1.200-1.600-.4-2.700-.8-4-1.200zM3 19.500h18"/>',
  kem: '<circle cx="6.800" cy="13.500" r="3.800"/><circle cx="17.200" cy="13.500" r="3.800"/><path d="M10.600 12.800c.9-.7 1.900-.7 2.800 0M3 12.800L5 7M21 12.800L19 7"/>'
};
/* khung nhìn từng ô: [độ cao giữa, bề cao thấy được] tính bằng mét */
const NHIN = { mat: [1.2, .74], toc: [1.18, .86], ao: [.78, 1.62], quan: [.72, 1.6], giay: [.24, .82], kem: [1.24, .82] };

function phongThu(gfx) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x140a24);
  s.add(new THREE.HemisphereLight(0xe6dcff, 0x8a5a44, 2.2)); const a = new THREE.DirectionalLight(0xffe6c4, 2.0); a.position.set(-3, 6, 6); s.add(a); const b = new THREE.DirectionalLight(0xa99bff, 1.2); b.position.set(4, 3, -5); s.add(b);
  const anh = (w, h, ve) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  /* vách sau: ô gỗ mận viền vàng, vòm gương giữa có quầng sáng ấm */
  const vach = anh(1024, 1024, (g, w, h) => {
    const n = g.createLinearGradient(0, 0, 0, h); n.addColorStop(0, '#1b0d30'); n.addColorStop(.55, '#3b1d55'); n.addColorStop(1, '#241038'); g.fillStyle = n; g.fillRect(0, 0, w, h);
    const vang = g.createLinearGradient(0, 0, w, 0); vang.addColorStop(0, '#8a5a1e'); vang.addColorStop(.5, '#ffdf94'); vang.addColorStop(1, '#8a5a1e'); g.strokeStyle = vang; g.lineWidth = 5;
    for (const x of [150, 262, 674, 786]) { g.strokeRect(x, 470, 88, 380); g.globalAlpha = .45; g.lineWidth = 2; g.strokeRect(x + 11, 481, 66, 358); g.globalAlpha = 1; g.lineWidth = 5; }
    const cx = w / 2, vom = r => { g.beginPath(); g.moveTo(cx - r, 892); g.lineTo(cx - r, 600); g.arc(cx, 600, r, Math.PI, 0); g.lineTo(cx + r, 892); };
    const q = g.createRadialGradient(cx, 690, 20, cx, 690, 260); q.addColorStop(0, '#ffe9bd'); q.addColorStop(.4, '#c98a86'); q.addColorStop(1, '#4b2768'); vom(112); g.fillStyle = q; g.fill();
    g.save(); vom(112); g.clip(); g.globalAlpha = .13; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx - 10, 480); g.lineTo(cx + 50, 480); g.lineTo(cx - 60, 892); g.lineTo(cx - 120, 892); g.fill(); g.restore();
    g.lineWidth = 9; vom(117); g.stroke(); g.lineWidth = 3; vom(130); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 9; i++) { const u = Math.PI * (1.14 + i * .09); g.beginPath(); g.moveTo(cx + Math.cos(u) * 137, 600 + Math.sin(u) * 137); g.lineTo(cx + Math.cos(u) * (162 + (i % 2) * 18), 600 + Math.sin(u) * (162 + (i % 2) * 18)); g.stroke(); }
    g.fillStyle = vang; g.fillRect(0, 874, w, 7); g.fillStyle = '#1a0b2c'; g.fillRect(0, 881, w, 143); g.fillStyle = vang; g.fillRect(0, 400, w, 6);
  });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), new THREE.MeshBasicMaterial({ map: vach, toneMapped: false })); v.position.set(0, 1.85, -1.9); s.add(v);
  /* sàn đá, bục tròn viền sáng */
  const san = anh(512, 512, (g, w) => { g.fillStyle = '#2b1540'; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#38204f' : '#2a153e'; g.fillRect(i * 64, j * 64, 64, 64); } const q = g.createRadialGradient(256, 256, 40, 256, 256, 256); q.addColorStop(0, 'rgba(255,196,120,.5)'); q.addColorStop(1, 'rgba(255,196,120,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: san })); f.position.y = -.16; s.add(f);
  const buc = new THREE.Mesh(new THREE.CylinderGeometry(.62, .68, .16, gfx === 'nhe' ? 28 : 56), new THREE.MeshLambertMaterial({ color: 0x5a2f74 })); buc.position.y = -.08; s.add(buc);
  const vien = new THREE.Mesh(new THREE.TorusGeometry(.63, .014, 8, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffdc8a, toneMapped: false })); s.add(vien); const v2 = vien.clone(); v2.scale.setScalar(1.09); v2.position.y = -.15; s.add(v2);
  const bong = new THREE.Mesh(new THREE.CircleGeometry(.4, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: anh(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.7)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false })); bong.position.y = .003; s.add(bong);
  /* hai màn nhung hai bên */
  const man = new THREE.PlaneGeometry(.9, 4.2, 26, 1), p = man.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 34) * .05); man.computeVertexNormals(); const nhung = new THREE.MeshLambertMaterial({ color: 0x9c1230, side: THREE.DoubleSide });
  for (const k of [-1, 1]) { const m = new THREE.Mesh(man, nhung); m.position.set(k * 1.5, 1.9, -1.2); s.add(m); }
  return { s, bo() { s.traverse(o => { if (o.isMesh && !o.userData.nguoi) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); } };
}

/* moTiem({toi, gfx, tieng, bao, cha: phần tử màn, tu: true là tủ đồ}) → màn {scene, camera, co(W, H), buoc(dt), lui() (Back: true là còn lớp để lùi), dong()} */
export function moTiem({ toi, gfx, tieng, bao, cha, tu, thoat }) {
  const P = phongThu(gfx), cam = new THREE.PerspectiveCamera(24, .46, .1, 40), cuNha = toi.nhom.parent, cu = [toi.nhom.position.clone(), toi.nhom.rotation.y]; P.s.add(toi.nhom); toi.nhom.position.set(0, 0, 0); toi.lam(null);
  let mac = D.donMac(luu().mac), o = 'ao', xoay = Math.PI + .28, quay = 0, nhin = NHIN.ao.slice(), W = 1, H = 1, keo = null, dangHoi = false;
  const el = the('div', 'tiem', `<div class="tMon" role="listbox"></div><p class="tTen" aria-live="polite"></p><div class="tMau" role="group" aria-label="Màu"></div><button type="button" class="btnGold tMua"></button><nav class="tLoai" aria-label="Loại đồ"></nav>`, cha), q = c => el.querySelector(c), mon = q('.tMon'), mau = q('.tMau'), mua = q('.tMua'), ten = q('.tTen');
  const nutLoai = D.LOAI.map(l => { const b = the('button', '', svg(ICON[l.id]), q('.tLoai')); b.setAttribute('aria-label', l.ten); b.onclick = () => { o = l.id; tieng('cham', .4); ve(); mon.scrollLeft = 0; hienChon(); }; return [l.id, b]; });
  const hex = m => '#' + m.toString(16).padStart(6, '0'), dangMang = m => m.o === 'kem' ? mac.kem.includes(m.id) : mac[m.o] === m.id;
  function hienChon() { const c = mon.querySelector('.on'); if (c) mon.scrollLeft = c.offsetLeft - mon.clientWidth / 2 + c.offsetWidth / 2; }
  function mang(m2) { mac = m2; const l = luu(); ghiLuu(Object.assign({}, l, { mac: D.hop(l, mac) })); toi.mac(D.dang(mac)); }
  function ve() {
    const l = luu(); for (const [id, b] of nutLoai) { b.classList.toggle('on', id === o); b.setAttribute('aria-pressed', id === o); }
    const ds = D.MON.filter(m => m.o === o && (!tu || D.coMon(l, m.id)));
    mon.replaceChildren(...ds.map(m => { const i = D.MON.indexOf(m), b = the('button', dangMang(m) ? 'on' : '', `<i style="background-position:${i % 8 / 7 * 100}% ${(i / 8 | 0) / 3 * 100}%"></i><small>${D.coMon(l, m.id) ? '&nbsp;' : VANG + so(m.gia)}</small>`); b.setAttribute('role', 'option'); b.setAttribute('aria-selected', dangMang(m)); b.setAttribute('aria-label', m.ten); b.onclick = () => { const x = mon.scrollLeft; mang(D.chon(mac, m.id)); tieng('cham', .5); toi.mat(2, 1.2); if (o === 'ao' || o === 'quan') quay = 1; ve(); mon.scrollLeft = x; }; return b; }));
    if (!ds.length) the('p', 'tTrong', 'Chưa có món nào. Ghé Tiệm thời trang trên phố để mua.', mon);
    const coMau = o !== 'kem' || mac.kem.length; mau.replaceChildren(...(coMau ? D.MAU[o] : []).map((c, i) => { const b = the('button', mac[D.KHOA[o]] === i ? 'on' : '', `<i style="background:${hex(Array.isArray(c) ? c[0] : c)}"></i>`); b.setAttribute('aria-label', (o === 'mat' ? 'Màu da {0}' : 'Màu {0}').replace('{0}', i + 1)); b.setAttribute('aria-pressed', mac[D.KHOA[o]] === i); b.onclick = () => { mang(D.chonMau(mac, o, i)); tieng('cham', .4); ve(); }; return b; }));
    const c = D.chuaCo(l, mac), tong = c.reduce((a, m) => a + m.gia, 0), dang = o === 'kem' ? mac.kem.map(i => D.TRA[i].ten) : [D.TRA[mac[o]].ten]; ten.textContent = o === 'quan' && D.TRA[mac.ao].trum ? 'Đầm dài không mặc cùng quần' : dang.length ? dang.join(', ') : ' ';
    mua.classList.toggle('an', !c.length); mua.disabled = !c.length; if (c.length) { mua.innerHTML = `<b>Mua</b>${VANG}<b>${so(tong)}</b>`; mua.setAttribute('aria-label', 'Mua'); }
  }
  mua.onclick = async () => {
    const c = D.chuaCo(luu(), mac), tong = c.reduce((a, m) => a + m.gia, 0), co_ = vi().gold; if (!c.length || dangHoi) return;
    if (co_ < tong) { bao('Còn thiếu {0} Vàng'.replace('{0}', so(tong - co_))); return; }
    dangHoi = true; const ok = await LumaConfirm.ask({ kicker: 'TIỆM THỜI TRANG', title: c.length > 1 ? 'Mua {0} món?'.replace('{0}', c.length) : 'Mua món này?', lines: [c.map(m => m.ten).join(', ')], cost: tong, gold: co_, okText: 'MUA' }); dangHoi = false; if (!ok) return;
    const r = D.mua(luu(), vi().gold, c.map(m => m.id)); if (!r.ok || !truVang(r.tru)) return bao('Còn thiếu {0} Vàng'.replace('{0}', so(Math.max(1, r.tru - vi().gold)))); ghiLuu(r.luu); mang(mac); ve(); tieng('duoc', .8); buzz(20); toi.lam('nhay'); quay = 1;
  };
  /* kéo trên người để xoay */
  const vung = the('div', 'tXoay'); el.prepend(vung); vung.onpointerdown = e => { keo = e.clientX; quay = 0; try { vung.setPointerCapture(e.pointerId); } catch (_) {} }; vung.onpointermove = e => { if (keo === null) return; xoay += (e.clientX - keo) * .011; keo = e.clientX; }; vung.onpointerup = vung.onpointercancel = () => { keo = null; };
  toi.mac(D.dang(mac)); ve(); hienVang(); requestAnimationFrame(() => { el.classList.add('on'); hienChon(); });
  return {
    scene: P.s, camera: cam, el, get mac() { return mac; }, get o() { return o; },
    co(w, h) { W = w; H = h; cam.aspect = W / H; },
    buoc(dt) {
      const k = 1 - Math.exp(-dt * 7), n = NHIN[o]; nhin[0] += (n[0] - nhin[0]) * k; nhin[1] += (n[1] - nhin[1]) * k; if (quay > 0) { const d = Math.min(quay, dt * 1.6); quay -= d; xoay += d * Math.PI * 2; }
      const day = el.querySelector('.tMon').getBoundingClientRect().top - el.getBoundingClientRect().top, tren = 64, cao = Math.max(120, day - tren - 6), mpp = Math.max(nhin[1] / cao, .92 / W * Math.min(1, nhin[1])), cach = mpp * H / 2 / Math.tan(cam.fov * Math.PI / 360);      // cho người vừa khoảng trống phía trên bảng chọn
      cam.position.set(0, nhin[0] + .1 * cach * .5, cach); cam.lookAt(0, nhin[0], 0); cam.setViewOffset(W, H, 0, H / 2 - (tren + cao / 2), W, H); toi.nhom.rotation.y = xoay; toi.nhom.position.set(0, 0, 0); toi.buoc(dt, 0);
    },
    lui() { thoat(); return true; },
    dong() { const l = luu(); mac = D.hop(l, mac); toi.mac(D.dang(mac)); el.remove(); cuNha.add(toi.nhom); toi.nhom.position.copy(cu[0]); toi.nhom.rotation.y = cu[1]; P.bo(); }
  };
}
