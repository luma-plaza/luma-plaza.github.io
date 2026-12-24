/* PHỐ LUMA — căn hộ của người chơi: đi lại trong phòng, chạm món đồ nào thì tới đó, chọn mẫu khác là bày thử ngay.
 * Mẫu đã có thì đổi luôn và được nhớ; mẫu chưa có chỉ là bày thử, đóng bảng thì trả lại. Hình: nha.js; chỗ đặt, giá: core/nha.js; bản lưu, mua: core/do.js.
 * moNha({toi, gfx, renderer, tieng, bao, cha, thoat, denNoi}) → màn đi lại được {scene, camera, ban, cham, toiNoi, ...}; pho.js lo ngón tay và bước chân. */
import * as THREE from 'three';
import { dungNha } from './nha.js?v=2';
import { luu, ghiLuu, vi, truVang, hienVang, VANG, svg, the, so, buzz } from './chung.js';

const D = window.PhoDo, N = window.PhoNha, P = window.PhoDi, lam = (a, b, k) => a + (b - a) * k;
const LECH = { cay: -34, ban: -22, sofa: -26, tham: 8, tranh: -14 };        // xê nhãn (px) cho khỏi che nhau

export function moNha({ toi, gfx, renderer, tieng, bao, cha, thoat, denNoi, tham }) {
  const bayCua = () => tham ? N.don(tham.bay) : luu().nha.bay;        // tham: nhà của bạn, chỉ xem, không bày
  const nha = dungNha({ renderer, gfx }), cam = new THREE.PerspectiveCamera(46, .46, .1, 120), cuNha = toi.nhom.parent, nho = N.ban(bayCua()), ban = Object.assign(nho, { noi: nho.noi });
  nha.dat(bayCua()); nha.scene.add(toi.nhom); Object.assign(toi.ng, { x: ban.vao.x, z: ban.vao.z, h: ban.vao.h, vx: 0, vz: 0 }); toi.lam(null);
  /* vệt sáng ở cửa ra */
  const vet = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, 'rgba(255,214,130,0)'); q.addColorStop(1, 'rgba(255,214,130,.85)'); g.fillStyle = q; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#fff3cc'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(50, 28); g.lineTo(64, 42); g.lineTo(78, 28); g.stroke(); return new THREE.CanvasTexture(c); })() })); vet.position.set(0, .05, 4.05); vet.renderOrder = 6; nha.scene.add(vet);
  const el = the('div', 'canHo', `<div class="cNhan"></div><button type="button" class="cBay" aria-label="Bày nhà">${svg('<path d="M4.500 11V8a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5.500 18v2M18.500 18v2"/>')}</button>
    <div class="tiem bay" hidden><div class="tMon" role="listbox"></div><p class="tTen" aria-live="polite"></p><button type="button" class="btnGold tMua"></button><button type="button" class="bXong">Xong</button></div>`, cha), q = c => el.querySelector(c), bang = q('.bay'), mon = q('.tMon'), ten = q('.tTen'), mua = q('.tMua');
  let W = 1, H = 1, t = 0, o = null, thu = null, dangHoi = false, bayNhan = false, daRa = false, len = 0, fov = 58; const goc = new THREE.Vector3(), nhin = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), v = new THREE.Vector3(); let dau = true;
  const nhan = ban.noi.map(n => { const e = the('button', 'noi', '<span></span>', q('.cNhan')); e.firstChild.textContent = n.ten; e.onclick = () => denNoi(n); return [n, e]; });
  q('.cBay').onclick = () => { bayNhan = !bayNhan; q('.cBay').setAttribute('aria-pressed', bayNhan); tieng('cham', .4); };
  if (tham) q('.cBay').hidden = true;
  const oCua = id => N.O.find(x => x.id === id), monCua = id => N.MON.filter(m => m.o === id);
  function mo(n) { o = n.id; thu = luu().nha.bay[o]; bang.hidden = false; el.classList.add('chon'); requestAnimationFrame(() => bang.classList.add('on')); tieng('cham', .5); ve(); }
  function dong() { if (!o) return; nha.dat(luu().nha.bay); o = null; bang.classList.remove('on'); bang.hidden = true; el.classList.remove('chon'); }
  function ve() {
    const l = luu(); mon.replaceChildren(...monCua(o).map(m => { const i = N.MON.indexOf(m), e = the('button', m.id === thu ? 'on' : '', `<i style="background-position:${i % 6 / 5 * 100}% ${(i / 6 | 0) / 3 * 100}%"></i><small>${D.coNha(l, m.id) ? '&nbsp;' : VANG + ' ' + so(m.gia)}</small>`); e.setAttribute('role', 'option'); e.setAttribute('aria-selected', m.id === thu); e.setAttribute('aria-label', m.ten); e.onclick = () => chon(m.id); return e; }));
    const m = N.MON.find(x => x.id === thu), co = D.coNha(l, thu); ten.textContent = m.ten; mua.classList.toggle('an', co); mua.disabled = co; if (!co) { mua.innerHTML = `<b>Mua</b>${VANG}<b>${so(m.gia)}</b>`; mua.setAttribute('aria-label', 'Mua'); }
  }
  function chon(id) { thu = id; if (D.coNha(luu(), id)) ghiLuu(D.bay(luu(), id)); nha.dat(Object.assign({}, luu().nha.bay, { [o]: id })); tieng('cham', .5); buzz(8); ve(); }
  mua.onclick = async () => {
    const m = N.MON.find(x => x.id === thu), g = vi().gold; if (dangHoi || !m || D.coNha(luu(), m.id)) return; if (g < m.gia) return bao('Còn thiếu {0} Vàng'.replace('{0}', so(m.gia - g)));
    dangHoi = true; const ok = await LumaConfirm.ask({ kicker: 'NHÀ CỦA BẠN', title: 'Mua món này?', lines: [m.ten], cost: m.gia, gold: g, okText: 'MUA' }); dangHoi = false; if (!ok) return;
    const r = D.muaNha(luu(), vi().gold, m.id); if (!r.ok || !truVang(r.tru)) return bao('Còn thiếu {0} Vàng'.replace('{0}', so(Math.max(1, r.tru - vi().gold)))); ghiLuu(r.luu); nha.dat(r.luu.nha.bay); ve(); tieng('duoc', .8); buzz(20); toi.lam('nhay');
  };
  q('.bXong').onclick = dong; hienVang();
  const chieu = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  return {
    scene: nha.scene, camera: cam, el, ban, get o() { return o; }, get thu() { return thu; }, chon,
    co(w, h) { W = w; H = h; cam.aspect = w / h; },
    /* một chạm: đang mở bảng thì chạm ra ngoài là đóng; trúng món đồ thì tới đó; còn lại trả điểm trên sàn */
    cham(x, y, tia) {
      if (o) { dong(); return null; } let g = null, m = 1e9; for (const n of ban.noi) { const w = nha.noi[n.id], thap = n.id === 'tham' ? .05 : w.y * (n.id === 'tranh' ? .72 : .45), [X, Y] = chieu(w.x, thap, w.z), d = Math.hypot(x - X, y - Y) * (n.id === 'tham' ? 1.7 : 1); if (d < m) { m = d; g = n; } } if (m < 46 && !tham) return { noi: g };
      const r = tia.ray; if (r.direction.y > -.02) return null; const k = -r.origin.y / r.direction.y; return { x: r.origin.x + r.direction.x * k, z: r.origin.z + r.direction.z * k };
    },
    toiNoi(n) { const c = oCua(n.id); toi.ng.h = Math.atan2(-(c.x - toi.ng.x), -(c.z - toi.ng.z)); mo(n); },
    keo() { if (o) dong(); if (bayNhan) q('.cBay').click(); },
    buoc(dt) {
      t += dt; nha.buoc(t, dt); const n = toi.ng, k = 1 - Math.exp(-dt * (o ? 5 : 6)); vet.material.opacity = .55 + .3 * Math.sin(t * 2.6);
      if (o) { const c = oCua(o), y = o === 'tranh' ? 1.8 : o === 'tham' ? .1 : .7; a.set(c.x * .52, o === 'tham' ? 4.6 : 2.9, c.z + (o === 'giuong' ? 5.6 : 4.7)); b.set(c.x * .9, y, c.z); } else if (bayNhan) { a.set(0, 10.6, 8.4); b.set(0, .3, -.15); } else { a.set(n.x * .66, 5.9, n.z * .5 + 7.5); b.set(n.x * .7, .7, n.z * .5 - .9); }
      fov = lam(fov, o ? 46 : bayNhan ? Math.min(74, 2 * Math.atan(4.5 / 12.6 * H / W) * 180 / Math.PI) : 58, dau ? 1 : k); cam.fov = fov; cam.updateProjectionMatrix();
      if (dau) { dau = false; goc.copy(a); nhin.copy(b); } goc.lerp(a, k); nhin.lerp(b, k); len = lam(len, o ? H * .15 : 0, k); cam.position.copy(goc); cam.lookAt(nhin); cam.setViewOffset(W, H, 0, len, W, H); cam.updateMatrixWorld();
      /* nhãn: xếp từ trên xuống, chạm nhau thì đẩy nhãn sau xuống */
      const hien = bayNhan && !o, xep = []; for (const [m, e] of nhan) { e.classList.toggle('on', hien); if (!hien) continue; const w = nha.noi[m.id], [X, Y] = chieu(w.x, w.y, w.z + (m.id === 'tham' ? 1.5 : 0)), r = e.offsetWidth / 2 + 4; xep.push({ e, r, x: P.kep(X, r + 4, W - r - 4), y: Math.max(76, Y + (LECH[m.id] || 0)) }); }
      xep.sort((p, c) => p.y - c.y).forEach((p, i) => { for (let l = 0; l < i; l++) for (const c of xep.slice(0, i)) if (Math.abs(p.x - c.x) < p.r + c.r && Math.abs(p.y - c.y) < 45) p.y = c.y + 45; p.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; });
      if (!daRa && n.z > ban.cua.z && Math.abs(n.x) < ban.cua.x) { daRa = true; tieng('cua', .5); thoat(); }
    },
    lui() { if (o) { dong(); return true; } thoat(); return true; },
    dong() { el.remove(); cuNha.add(toi.nhom); nha.scene.remove(vet); vet.material.map.dispose(); vet.material.dispose(); vet.geometry.dispose(); nha.huy(); const pho = window.PhoDi.BAN, cua = pho.noi.find(k => k.id === 'nha'); Object.assign(toi.ng, pho.hoangHon ? { x: cua.dung[0] + .5, z: cua.dung[1], h: 0 } : { x: -4.7, z: -21.4, h: -.12 }, { vx: 0, vz: 0 }, tham && tham.ve); }
  };
}
