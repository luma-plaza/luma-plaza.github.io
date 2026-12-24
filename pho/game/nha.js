/* PHỐ LUMA — dựng căn hộ và đồ nội thất bằng mã. Luật, chỗ đặt, va chạm ở core/nha.js.
 * dungNha({renderer, gfx}) → {scene, dat(chon), buoc(t, dt), noi: {id ô: Vector3 đặt nhãn}, huy()}. Không tạo renderer, không tải tệp nào.
 * Mỗi ô giữ hình riêng; dat() chỉ dựng lại ô đổi món rồi gộp tất cả theo vật liệu, nên cả phòng chỉ khoảng 10 lần vẽ. */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/utils/BufferGeometryUtils.js';
import '../core/nha.js';

const N = self.PhoNha, TAU = Math.PI * 2, C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
const VANG = 0xf0b84a, GO = 0x9a5a2e, GODAM = 0x5e3420, KEM = 0xf4e6c8, DO = 0xa0142f, TIM = 0x55258a, DEN = 0x1a1424;
const tron01 = (a, b, k) => { const c = new THREE.Color(a), d = new THREE.Color(b); return (x, y, z) => C.copy(c).lerp(d, Math.max(0, Math.min(1, k(x, y, z)))); };
const ve = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/* ---------- xưởng: gom hình của một phần (một ô, hoặc cái phòng) ---------- */
function xuong(nhe) {
  const ro = {}, quang = [], bong = [], vet = [];
  const them = (vl, g, mau, x = 0, y = 0, z = 0) => {
    g.translate(x, y, z); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { if (typeof mau === 'function') C.copy(mau(p.getX(i), p.getY(i), p.getZ(i))); else C.set(mau); c.set([C.r, C.g, C.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); (ro[vl] = ro[vl] || []).push(g); return g;
  };
  const so = n => nhe ? Math.max(5, Math.round(n * .65)) : n;
  /* khối bo tròn: các đỉnh dồn về góc rồi đẩy ra mặt cong */
  const khoiTron = (w, h, d, r) => {
    r = Math.min(r, w / 2, h / 2, d / 2) * .999;
    const k = !nhe && r > .06 && Math.max(w, h, d) > .3 ? 2 : 1, n = 2 * k + 1, g = new THREE.BoxGeometry(2, 2, 2, n, n, n), p = g.attributes.position, nm = g.attributes.normal, nua = [w / 2, h / 2, d / 2], v = [0, 0, 0], tam = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i);
      for (let a = 0; a < 3; a++) { const j = Math.round((v[a] + 1) / 2 * n), t = nua[a] - r, q = j <= k ? -t - r * Math.tan((k - j) / k * Math.PI / 4) : t + r * Math.tan((j - k - 1) / k * Math.PI / 4); tam[a] = Math.max(-t, Math.min(t, q)); v[a] = q - tam[a]; }
      const l = Math.hypot(v[0], v[1], v[2]) || 1; nm.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); p.setXYZ(i, tam[0] + v[0] / l * r, tam[1] + v[1] / l * r, tam[2] + v[2] / l * r);
    }
    return g;
  };
  const B = {
    ro, quang, bong, vet, them, so,
    /* y là đáy khối */
    hop: (vl, mau, x, y, z, w, h, d, r = 0, ry = 0, rz = 0) => { const g = r ? khoiTron(w, h, d, r) : new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return them(vl, g, mau, x, y + h / 2, z); },
    tru: (vl, mau, x, y, z, r0, r1, h, s = 12, ho) => them(vl, new THREE.CylinderGeometry(r1, r0, h, so(s), 1, !!ho), mau, x, y + h / 2, z),
    cau: (vl, mau, x, y, z, rx, ry = rx, rz = rx, s = 12, t = 8) => them(vl, new THREE.SphereGeometry(1, so(s), so(t)).scale(rx, ry, rz), mau, x, y, z),
    xuyen: (vl, mau, x, y, z, R, r, dung, cung = TAU) => { const g = new THREE.TorusGeometry(R, r, nhe ? 4 : 6, so(28), cung); if (!dung) g.rotateX(Math.PI / 2); return them(vl, g, mau, x, y, z); },
    xoay: (vl, mau, x, y, z, v, s = 16) => them(vl, new THREE.LatheGeometry(v.map(p => new THREE.Vector2(p[0], p[1])), so(s)), mau, x, y, z),
    ong: (vl, mau, diem, r, s = 16) => them(vl, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(diem.map(p => new THREE.Vector3(...p))), so(s), r, nhe ? 4 : 6), mau),
    dia: (vl, mau, x, y, z, r, s = 32) => them(vl, new THREE.CircleGeometry(r, so(s)).rotateX(-Math.PI / 2), mau, x, y, z),                                    // đĩa nằm
    mat: (vl, mau, x, y, z, r, tu = 0, cung = TAU, s = 24) => them(vl, new THREE.CircleGeometry(r, so(s), tu, cung).rotateY(Math.PI), mau, x, y, z),           // đĩa dựng, quay về -z
    sang: (x, y, z, co, mau, k = 1, nhay = 0) => quang.push({ p: new THREE.Vector3(x, y, z), co, mau, k, nhay }),
    bongDo: (x, z, w, d, k = 1) => bong.push({ x, z, w, d, k }),
    vetSang: (x, z, co, mau, k) => vet.push({ x, z, co, mau, k })
  };
  return B;
}

/* ================= ĐỒ: toạ độ riêng của ô, mặt trước nhìn về -z, chân đặt ở y = 0 ================= */
const MON = {
  /* ---- sofa 2,2 × 0,95 ---- */
  'sofa-vai': B => {
    const vai = 0x2e7891, sang = 0x46a0b4;
    for (const x of [-.92, .92]) for (const z of [-.33, .33]) B.tru('da', GODAM, x, 0, z, .035, .06, .12, 8);
    B.hop('da', vai, 0, .1, 0, 2.08, .28, .9, .11);
    for (const x of [-.43, .43]) B.hop('da', sang, x, .32, -.07, .85, .2, .72, .09);
    B.hop('da', vai, 0, .3, .31, 2.06, .64, .26, .13);
    for (const x of [-.96, .96]) B.hop('da', vai, x, .16, -.01, .25, .5, .92, .12);
    B.hop('da', 0xf2a552, -.6, .5, .12, .4, .36, .15, .07, 0, .12);
    B.bongDo(0, 0, 2.5, 1.25);
  },
  'sofa-nhung': B => {
    const nh = tron01(0x6e0a22, 0xc0213f, (x, y) => (y - .1) / .8);
    for (const x of [-.94, .94]) for (const z of [-.34, .34]) { B.cau('vang', VANG, x, .07, z, .07); B.tru('vang', VANG, x, .08, z, .03, .055, .08, 8); }
    B.hop('da', nh, 0, .13, 0, 2.08, .26, .92, .1); B.hop('vang', VANG, 0, .17, -.462, 1.9, .035, .02);
    for (const x of [-.43, .43]) B.hop('da', 0xc22544, x, .34, -.09, .83, .2, .7, .095);
    for (let i = 0; i < 7; i++) { const x = -.75 + i * .25, cao = .66 + .1 * Math.sin(i / 6 * Math.PI); B.hop('da', nh, x, .3, .3, .27, cao, .27, .13); }
    for (const x of [-.95, .95]) { B.hop('da', nh, x, .14, -.02, .24, .46, .9, .1); B.them('da', new THREE.CylinderGeometry(.165, .165, .92, B.so(14)).rotateX(Math.PI / 2), nh, x + Math.sign(x) * .02, .6, -.02); B.mat('vang', VANG, x + Math.sign(x) * .02, .6, -.484, .1); }
    for (const [x, g] of [[-.58, .2], [.58, -.2]]) { B.hop('da', 0xf0b648, x, .52, .08, .36, .34, .14, .07, 0, g); B.cau('vang', 0xffe0a0, x, .69, 0, .025); }
    B.bongDo(0, 0, 2.5, 1.25);
  },
  'sofa-hoang': B => {
    const kem = tron01(0xd9c094, 0xfff3d8, (x, y) => y / 1.1), tim = 0x6b2ca0;
    for (const x of [-.98, .98]) for (const z of [-.37, .37]) { B.cau('vang', VANG, x, .07, z, .085, .07, .085); B.tru('vang', VANG, x, .08, z, .035, .07, .1, 8); }
    B.hop('vang', VANG, 0, .15, 0, 2.14, .1, .94, .045); B.hop('da', kem, 0, .22, 0, 2.08, .19, .9, .09);
    for (const x of [-.43, .43]) B.hop('da', tim, x, .37, -.09, .84, .2, .7, .095);
    for (let i = 0; i < 9; i++) {                                                                  // lưng nan quạt cao dần vào giữa, mỗi nan có viền và nút vàng
      const t = (i - 4) / 4, x = (i - 4) * .2, cao = .52 + .52 * Math.cos(t * 1.25); B.hop('da', kem, x, .34, .32, .215, cao, .22, .105);
      B.hop('vang', VANG, x + .1, .42, .215, .018, cao - .14, .02); B.cau('vang', VANG, x, .35 + cao, .32, .045);
    }
    B.cau('vang', 0xffe39a, 0, 1.5, .32, .09); B.xuyen('vang', VANG, 0, 1.5, .32, .14, .018, true); B.cau('ruc', 0xff5a7a, 0, 1.5, .23, .035);
    for (const x of [-.98, .98]) { B.hop('da', kem, x, .2, -.02, .2, .44, .86, .09); B.them('vang', new THREE.CylinderGeometry(.085, .085, .9, B.so(12)).rotateX(Math.PI / 2), VANG, x, .68, -.02); B.cau('vang', VANG, x, .68, -.47, .11); B.xuyen('vang', 0xffe39a, x, .45, -.46, .085, .022, true); }
    for (const [x, g, m] of [[-.6, .22, 0xf0b84a], [.6, -.22, 0xd63a62]]) { B.hop('da', m, x, .54, .08, .36, .34, .14, .07, 0, g); }
    B.bongDo(0, 0, 2.55, 1.3); B.vetSang(0, -.3, 2.6, 0xffb860, .18); B.sang(0, 1.5, .2, .9, 0xffc870, .5, 1);
  },
  /* ---- bàn trà, bán kính 0,45 ---- */
  'ban-go': B => {
    B.tru('da', GO, 0, .38, 0, .43, .45, .075, 24); B.tru('da', GODAM, 0, .05, 0, .09, .07, .34, 10); B.tru('da', GODAM, 0, 0, 0, .28, .22, .06, 20);
    B.tru('da', 0xf5efe4, .16, .455, -.06, .055, .065, .11, 10); B.xuyen('da', 0xf5efe4, .23, .51, -.06, .033, .011, true);
    B.hop('da', 0x2e7891, -.14, .455, .05, .24, .045, .18, .012, .4); B.hop('da', 0xf2a552, -.14, .5, .05, .2, .035, .15, .01, .1);
    B.bongDo(0, 0, 1.05, 1.05);
  },
  'ban-da': B => {
    B.them('da', new THREE.CylinderGeometry(.46, .46, .085, B.so(32), 1), 0xefe9e3, 0, .475, 0);
    for (const v of [[[-.36, -.24], [-.22, -.2], [-.14, -.27], [.02, -.3], [.1, -.42]], [[-.42, .1], [-.27, .16], [-.2, .27], [-.04, .28], [.03, .4]], [[.02, .02], [.09, .08], [.2, .05], [.3, .1], [.43, .04]]]) B.ong('da', 0xb6aec0, v.map(p => [p[0], .5165, p[1]]), .0045, 14);
    B.xuyen('vang', VANG, 0, .43, 0, .42, .016);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4, c = Math.cos(a), s = Math.sin(a); B.ong('vang', VANG, [[c * .36, 0, s * .36], [c * .2, .22, s * .2], [c * .28, .43, s * .28]], .028, 10); }
    B.cau('da', 0x2e7891, -.1, .63, .02, .12, .1, .12); B.cau('vang', VANG, -.1, .74, .02, .03); B.ong('da', 0x2e7891, [[-.2, .62, .02], [-.28, .66, .02], [-.3, .71, .02]], .02, 8); B.xuyen('da', 0x2e7891, .02, .63, .02, .055, .014, true);
    for (const [x, z] of [[.19, -.12], [.2, .17]]) { B.tru('da', 0xfbf6ee, x, .518, z, .075, .075, .012, 14); B.tru('da', 0xfbf6ee, x, .53, z, .035, .05, .065, 10); }
    B.bongDo(0, 0, 1.05, 1.05);
  },
  'ban-tra': B => {
    B.tru('vang', DEN, 0, .46, 0, .45, .45, .05, 32); B.xuyen('vang', VANG, 0, .51, 0, .45, .024); B.xuyen('vang', VANG, 0, .46, 0, .45, .016);
    B.tru('vang', 0x3a1030, 0, .17, 0, .3, .3, .03, 24); B.xuyen('vang', VANG, 0, .2, 0, .3, .016);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; B.dia('vang', VANG, Math.cos(a) * .22, .512, Math.sin(a) * .22, .02, 8); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78, c = Math.cos(a), s = Math.sin(a); B.ong('vang', VANG, [[c * .42, .02, s * .42], [c * .3, .2, s * .3], [c * .4, .47, s * .4]], .025, 12); B.cau('vang', VANG, c * .42, .035, s * .42, .045); }
    B.tru('vang', VANG, -.12, .51, .05, .008, .008, .34, 6); for (const [y, r] of [[.56, .17], [.72, .12]]) { B.tru('da', 0xfff6ee, -.12, y, .05, r, r, .014, 18); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + y * 7; B.cau('da', [0xff8fb0, 0xffd070, 0x9fe0c0][i % 3], -.12 + Math.cos(a) * r * .65, y + .045, .05 + Math.sin(a) * r * .65, .033, .035, .033, 8, 6); } } B.cau('ruc', 0xffd98a, -.12, .87, .05, .022);
    B.cau('vang', VANG, .17, .6, -.08, .09, .1, .09); B.cau('vang', VANG, .17, .71, -.08, .025); B.ong('vang', VANG, [[.24, .59, -.08], [.31, .63, -.08], [.33, .68, -.08]], .016, 8);
    for (const [x, z] of [[.16, .18], [.02, -.24]]) { B.tru('da', 0xfff6ee, x, .51, z, .03, .045, .055, 10); B.xuyen('vang', VANG, x, .565, z, .045, .006); }
    B.bongDo(0, 0, 1.1, 1.1); B.vetSang(0, 0, 1.4, 0xffc870, .16);
  },
  /* ---- giường rộng 1,8 dài 2,2, đầu giường ở +z ---- */
  'giuong-go': B => {
    for (const x of [-.8, .8]) for (const z of [-.98, .98]) B.tru('da', GODAM, x, 0, z, .05, .07, .14, 8);
    B.hop('da', GO, 0, .12, -.02, 1.76, .24, 2.12, .06);
    B.hop('da', 0xf4f0ea, 0, .32, -.03, 1.66, .22, 2.0, .09);
    B.hop('da', 0x3f74b8, 0, .4, -.4, 1.72, .2, 1.32, .09); B.hop('da', 0x8fc0ee, 0, .57, .2, 1.73, .06, .22, .03);
    B.hop('da', 0xfffaf2, 0, .52, .68, .9, .17, .42, .085);
    B.hop('da', GO, 0, .1, 1.02, 1.78, .8, .12, .05); B.them('da', new THREE.CylinderGeometry(.89, .89, .11, B.so(28), 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, .3, 1), GO, 0, .88, 1.02);
    B.hop('da', GODAM, 0, .12, -1.07, 1.78, .36, .08, .035);
    B.bongDo(0, 0, 2.1, 2.45);
  },
  'giuong-may': B => {
    const may = tron01(0xc9b6ee, 0xffffff, (x, y) => (y - .4) / .7), hong = [0xf39bc4, 0xf8b4d4, 0xe98ab9];
    B.hop('da', 0xd9c9f4, 0, .02, -.02, 1.8, .34, 2.14, .17);
    B.hop('da', 0xfffaff, 0, .3, -.03, 1.66, .24, 2.0, .11);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) B.hop('da', hong[(i + j) % 3], -.55 + i * .55, .42, -.82 + j * .42, .6, .23, .46, .11);
    for (const x of [-.4, .4]) B.hop('da', 0xfffdfd, x, .52, .66, .66, .2, .42, .1, x * .25);
    for (const [x, y, r] of [[-.66, .66, .27], [-.36, .92, .33], [.04, 1.04, .39], [.44, .9, .32], [.7, .62, .25], [0, .6, .34], [-.4, .55, .3], [.4, .55, .3]]) B.cau('da', may, x, y, .99, r, r, .13, 14, 10);
    B.cau('da', 0xffd45c, -.58, .73, .5, .13, .13, .07); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; B.cau('da', 0xffd45c, -.58 + Math.sin(a) * .13, .73 + Math.cos(a) * .13, .5, .06, .06, .045, 8, 6); }
    for (const x of [-.035, .035]) B.cau('da', DEN, -.58 + x, .745, .43, .016, .016, .01, 6, 4);
    for (const x of [-.45, 0, .45]) B.sang(x, 1.45 - Math.abs(x) * .3, .85, .45, 0xfff0a8, .9, 1);
    B.bongDo(0, 0, 2.15, 2.5); B.vetSang(0, -.2, 2.4, 0xc8a0ff, .16);
  },
  'giuong-man': B => {
    const nhung = tron01(0x5c0619, 0xb3173a, (x, y) => y / 2.2);
    for (const x of [-.86, .86]) for (const z of [-1.04, 1.04]) { B.cau('vang', VANG, x, .08, z, .08); B.tru('vang', VANG, x, .08, z, .04, .03, 2.22, 10); B.cau('vang', VANG, x, 2.42, z, .075); B.tru('vang', 0xffe39a, x, 2.47, z, .03, 0, .12, 8); }
    B.hop('vang', VANG, 0, .1, -.02, 1.76, .2, 2.1, .05); B.hop('da', nhung, 0, .26, -.02, 1.7, .13, 2.06, .05);
    B.hop('da', 0xfff3e0, 0, .35, -.03, 1.62, .23, 1.98, .1);
    B.hop('da', nhung, 0, .45, -.38, 1.7, .2, 1.34, .09); for (const z of [.2, -.88]) B.hop('vang', VANG, 0, .6, z, 1.6, .065, .09, .03);
    for (let i = 0; i < 5; i++) B.cau('vang', VANG, -.6 + i * .3, .655, -.34, .05, .012, .05, 8, 5);
    for (const x of [-.4, .4]) B.hop('da', 0xfffaf0, x, .56, .7, .66, .2, .4, .1); B.hop('da', 0xf0b84a, 0, .58, .48, .46, .2, .18, .08);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .3, L = .82 - Math.abs(i - 4) * .045; B.hop('vang', VANG, Math.sin(a) * L / 2, .66 + Math.cos(a) * L / 2 - L / 2, 1.02, .075, L, .04, 0, 0, -a); B.cau('vang', 0xffe39a, Math.sin(a) * L, .66 + Math.cos(a) * L, 1.02, .05); }
    B.mat('vang', 0xffe39a, 0, .66, .985, .26, 0, Math.PI);
    for (const z of [-1.04, 1.04]) { B.hop('da', nhung, 0, 2.17, z, 1.74, .19, .06, .028); B.hop('vang', VANG, 0, 2.355, z, 1.78, .035, .08, .012); for (let i = 0; i < 12; i++) B.cau('vang', VANG, -.77 + i * .14, 2.155, z, .026, .034, .026, 6, 4); }
    for (const x of [-.86, .86]) { B.hop('da', nhung, x, 2.17, 0, .06, .19, 2.06, .028); B.hop('vang', VANG, x, 2.355, 0, .08, .035, 2.1, .012); for (let i = 0; i < 14; i++) B.cau('vang', VANG, x, 2.155, -.91 + i * .14, .026, .034, .026, 6, 4); }
    for (const x of [-.84, .84]) for (const z of [-.98, .98]) { B.tru('da', nhung, x, 1.12, z, .045, .1, 1.18, 10); B.tru('da', nhung, x, .3, z, .15, .045, .82, 10); B.xuyen('vang', VANG, x, 1.12, z, .055, .02); }
    B.sang(0, 1.3, .9, 1.3, 0xffb058, .4, 1); B.bongDo(0, 0, 2.15, 2.5); B.vetSang(0, -.2, 2.7, 0xffa850, .2);
  },
  /* ---- đèn đứng, bán kính 0,3 ---- */
  'den-vai': B => {
    B.tru('da', GODAM, 0, 0, 0, .2, .17, .05, 16); B.tru('da', GO, 0, .05, 0, .028, .022, 1.35, 8);
    B.tru('ruc', tron01(0xffc070, 0xfff0c8, (x, y) => (1.62 - y) / .32), 0, 1.3, 0, .28, .17, .34, 20); B.xuyen('da', 0xb8602c, 0, 1.31, 0, .28, .014); B.xuyen('da', 0xb8602c, 0, 1.63, 0, .17, .012);
    B.sang(0, 1.45, -.05, 1.6, 0xffb058, .55); B.vetSang(0, -.2, 1.9, 0xffa848, .34); B.bongDo(0, 0, .6, .6);
  },
  'den-cau': B => {
    B.tru('da', 0xece6df, 0, 0, 0, .22, .2, .09, 20); B.ong('vang', VANG, [[0, .08, .06], [0, 1.1, .1], [0, 1.82, .02], [0, 1.9, -.2]], .022, 24);
    B.ong('vang', VANG, [[0, 1.0, .1], [.16, 1.2, .02], [.22, 1.32, -.04]], .015, 10); B.ong('vang', VANG, [[0, .62, .09], [-.16, .8, 0], [-.21, .9, -.06]], .015, 10);
    for (const [x, y, z, r] of [[0, 1.72, -.23, .19], [.23, 1.42, -.05, .11], [-.22, 1.0, -.07, .1]]) { B.cau('ruc', 0xffeac0, x, y, z, r, r, r, 16, 12); B.tru('vang', VANG, x, y + r - .02, z, .05, .03, .05, 10); B.sang(x, y, z - .05, r * 7.5, 0xffc478, .6); }
    B.vetSang(0, -.25, 1.9, 0xffb860, .34); B.bongDo(0, 0, .6, .6);
  },
  'den-quat': B => {
    B.tru('vang', DEN, 0, 0, 0, .28, .28, .09, 8); B.tru('vang', VANG, 0, .09, 0, .22, .22, .06, 8); B.tru('vang', VANG, 0, .15, 0, .15, .15, .05, 8);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; B.tru('vang', VANG, Math.cos(a) * .045, .2, Math.sin(a) * .045, .022, .022, 1.16, 6); }
    for (const y of [.55, .95, 1.34]) B.xuyen('vang', 0xffe39a, 0, y, 0, .075, .02);
    B.mat('ruc', tron01(0xfff6d8, 0xffae48, (x, y) => (y - 1.42) / .42), 0, 1.42, 0, .4, 0, Math.PI, 28); B.them('ruc', new THREE.CircleGeometry(.4, B.so(28), 0, Math.PI), 0xffb860, 0, 1.42, .012);
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, L = .5 + (i % 2 ? 0 : .09); B.hop('vang', VANG, Math.sin(a) * L / 2, 1.42 + Math.cos(a) * L / 2 - L / 2, -.02, .028, L, .028, 0, 0, -a); B.cau('vang', 0xffe39a, Math.sin(a) * L, 1.42 + Math.cos(a) * L, -.02, .034, .034, .034, 8, 6); }
    B.xuyen('vang', VANG, 0, 1.42, -.02, .4, .022, true, Math.PI); B.hop('vang', VANG, 0, 1.38, 0, .86, .05, .07, .02);
    for (const x of [-.24, .24]) { B.cau('ruc', 0xfff0cc, x, 1.24, -.02, .065); B.tru('vang', VANG, x, 1.29, -.02, .02, .02, .1, 6); B.sang(x, 1.24, -.1, .6, 0xffc070, .7); }
    B.sang(0, 1.65, -.1, 2.1, 0xffb050, .55); B.vetSang(0, -.3, 2.2, 0xffa848, .4); B.bongDo(0, 0, .75, .75);
  },
  /* ---- thảm: nằm sát sàn, dưới bàn ---- */
  'tham-tron': B => {
    for (const [r, m, y] of [[1.08, 0x2e7891, .006], [.9, 0xf0dfc0, .008], [.74, 0x3f94a8, .01], [.3, 0xf0dfc0, .012]]) B.dia('da', m, 0, y, 0, r, 36);
  },
  'tham-soc': B => {
    for (const [w, d, m, y, vl] of [[2.4, 2.1, 0x7a0e28, .006], [2.16, 1.86, VANG, .008], [2.04, 1.74, 0x9c1735, .01], [1.6, 1.3, 0xf0dfc0, .012], [1.5, 1.2, 0x8c122e, .014]]) B.them('da', new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m, 0, y, 0);
    for (let i = 0; i < 17; i++) for (const s of [-1, 1]) B.hop('da', KEM, -1.12 + i * .14, .002, s * 1.11, .035, .006, .14);
    for (const x of [-.55, 0, .55]) B.them('da', new THREE.PlaneGeometry(.22, .22).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), VANG, x, .017, .42 - Math.abs(x) * .2);
  },
  'tham-quat': B => {
    B.dia('da', VANG, 0, .006, 0, 1.3, 48); B.dia('da', 0x2a1656, 0, .009, 0, 1.23, 48);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; B.them('da', new THREE.CircleGeometry(1.14, 4, -.11, .22).rotateX(-Math.PI / 2).rotateY(a), i % 2 ? 0xc99a3c : 0xf6d27a, 0, .012, 0);
      B.dia('da', 0xa0142f, Math.cos(a + TAU / 32) * .98, .015, Math.sin(a + TAU / 32) * .98, .085, 12); }
    for (const [r, m, y] of [[.74, 0xf0dfc0, .018], [.69, 0xa0142f, .02], [.52, VANG, .022], [.47, 0x2a1656, .024]]) B.dia('da', m, 0, y, 0, r, 40);
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; B.hop('da', KEM, Math.cos(a) * 1.34, .002, Math.sin(a) * 1.34, .1, .006, .03, 0, -a); }
  },
  /* ---- tranh: mặt tường ở z = 0, tranh lồi về -z ---- */
  'tranh-nui': B => {
    B.hop('da', GO, 0, 1.55, -.03, 1.0, .74, .06, .02); B.hop('da', 0x1c2a66, 0, 1.62, -.058, .86, .6, .012);
    B.mat('ruc', 0xfff0c0, -.2, 2.04, -.066, .075);
    for (const [x, w, h, m, z] of [[-.17, .27, .28, 0x3c4c96, -.068], [.16, .29, .36, 0x586cb8, -.069], [0, .43, .16, 0x25305e, -.07]]) B.them('da', new THREE.CircleGeometry(1, 3, Math.PI / 2).scale(w / .866, h / 1.5, 1).rotateY(Math.PI), m, x, 1.62 + h / 3, z);
    for (const [x, y] of [[.05, 2.12], [.3, 2.05], [.2, 2.15], [-.35, 2.12]]) B.mat('ruc', 0xdfe6ff, x, y, -.067, .009, 0, TAU, 6);
  },
  'tranh-bo': B => {
    [[-.56, 0xe8745a, 0], [0, 0x2e8c96, .14], [.56, 0xe0a434, 0]].forEach(([x, m, dy], i) => {
      const y = 1.5 + dy; B.hop('vang', VANG, x, y, -.025, .47, .68, .05, .015); B.hop('da', KEM, x, y + .04, -.05, .39, .6, .012);
      if (i === 0) { B.mat('da', m, x, y + .26, -.059, .15, 0, Math.PI); B.hop('da', m, x, y + .08, -.058, .3, .18, .004); B.mat('da', 0x3a2a5a, x, y + .46, -.06, .07); }
      if (i === 1) { B.mat('da', m, x, y + .4, -.059, .15); B.mat('da', KEM, x + .05, y + .45, -.061, .11); B.hop('da', 0x1c4a5a, x, y + .1, -.058, .3, .05, .004); B.hop('da', m, x, y + .17, -.058, .22, .035, .004); }
      if (i === 2) for (let k = 0; k < 3; k++) B.mat('da', [m, KEM, 0xa0142f][k], x, y + .1, -.059 - k * .002, .17 - k * .05, 0, Math.PI);
    });
  },
  'tranh-nang': B => {
    B.hop('vang', VANG, 0, 1.3, -.035, 1.66, 1.18, .07, .03); B.hop('vang', DEN, 0, 1.37, -.072, 1.52, 1.04, .012); B.hop('vang', VANG, 0, 1.41, -.078, 1.42, .96, .006);
    B.them('ruc', new THREE.PlaneGeometry(1.34, .88, 1, 6).rotateY(Math.PI), (x, y) => { const t = Math.max(0, Math.min(1, (y - 1.45) / .88)); return t < .5 ? C.set(0xff9a4a).lerp(new THREE.Color(0xc03a68), t * 2) : C.set(0xc03a68).lerp(new THREE.Color(0x2a1656), t * 2 - 1); }, 0, 1.89, -.084);
    B.mat('ruc', 0xffe6a0, 0, 1.78, -.087, .26, 0, Math.PI);
    for (let i = 1; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 8; B.hop('ruc', 0xffd070, Math.sin(a) * .4, 1.78 + Math.cos(a) * .4 - .07, -.087, .02, .14, .004, 0, 0, -a); }
    B.hop('ruc', 0x2c2a6e, 0, 1.45, -.088, 1.34, .33, .004); for (let k = 0; k < 4; k++) B.hop('ruc', 0xffc468, 0, 1.73 - k * .075, -.092, .52 - k * .11, .022, .004);
    for (let i = -4; i <= 4; i++) { const h = .24 - Math.abs(i) * .035; B.hop('vang', VANG, i * .085, 2.47, -.03, .045, h, .04); B.cau('vang', 0xffe39a, i * .085, 2.47 + h, -.03, .03, .03, .03, 8, 6); }
    for (const x of [-.83, .83]) for (const y of [1.3, 2.48]) B.cau('vang', 0xffe39a, x, y, -.06, .06);
    B.sang(0, 1.9, -.3, 1.7, 0xffa860, .22);
  },
  /* ---- cây, bán kính 0,42 ---- */
  'cay-nho': B => {
    B.tru('da', GO, 0, .4, 0, .23, .23, .05, 18); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; B.ong('da', GODAM, [[Math.cos(a) * .2, 0, Math.sin(a) * .2], [Math.cos(a) * .12, .41, Math.sin(a) * .12]], .02, 2); }
    B.tru('da', 0xc8683c, 0, .45, 0, .11, .17, .24, 14); B.tru('da', 0xd87c4c, 0, .66, 0, .185, .185, .05, 14);
    for (const [x, y, z, r, m] of [[0, .86, 0, .17, 0x3f9a58], [-.13, .79, -.04, .11, 0x4cae62], [.14, .8, .02, .11, 0x2f8250], [.02, 1.02, .03, .11, 0x5cbc6c], [0, .8, -.13, .1, 0x3f9a58]]) B.cau('da', m, x, y, z, r, r, r, 10, 8);
    B.bongDo(0, 0, .65, .65);
  },
  'cay-la': B => {
    B.xoay('da', 0xf2ede4, 0, 0, 0, [[0, 0], [.2, 0], [.29, .16], [.31, .34], [.26, .5], [.28, .53], [.22, .53], [0, .48]], 20); B.xuyen('vang', VANG, 0, .34, 0, .312, .018);
    const la = [[-.3, 1.1, -.05, .9, -.3], [.28, 1.22, .02, -.8, .5], [0, 1.66, 0, 0, 0], [-.2, 1.46, .1, .55, .8], [.22, 1.55, -.1, -.5, -.6], [-.08, .98, -.3, .25, 1.4], [.12, .9, .27, -.3, -1.3], [.31, .88, -.14, -1, .1], [-.3, .84, .16, 1, -.2]];
    for (const [x, y, z, nz, ry] of la) {
      B.ong('da', 0x2c6a44, [[0, .46, 0], [x * .35, (y + .46) / 2 + .06, z * .35], [x, y - .1, z]], .016, 8);
      const g = new THREE.SphereGeometry(1, B.so(12), B.so(8)).scale(.16, .24, .035).rotateZ(nz).rotateY(ry * .5); B.them('da', g, tron01(0x1f7048, 0x58c070, (a, b) => (b - y + .2) / .4), x, y, z);
    }
    B.bongDo(0, 0, .95, .95);
  },
  'cay-quat': B => {
    B.tru('vang', VANG, 0, 0, 0, .3, .26, .07, 8);
    B.xoay('vang', 0xb01838, 0, .07, 0, [[0, 0], [.19, 0], [.3, .14], [.31, .3], [.23, .43], [.27, .48], [.2, .48], [0, .42]], 20); B.xuyen('vang', VANG, 0, .2, 0, .31, .022); B.xuyen('vang', VANG, 0, .53, 0, .25, .022);
    B.tru('da', GODAM, 0, .48, 0, .05, .035, .3, 8);
    const la = tron01(0x14502f, 0x48a84c, (a, b) => (b - .7) / .8), tam = 1.12;
    B.cau('da', la, 0, tam, 0, .31, .36, .31, 16, 12);
    for (let i = 0; i < 16; i++) { const y = 1 - (i + .5) / 8, r = Math.sqrt(1 - y * y), a = i * 2.4; B.cau('da', la, Math.cos(a) * r * .25, tam + y * .32, Math.sin(a) * r * .25, .14, .13, .14, 9, 7); }
    for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 13, r = Math.sqrt(1 - y * y), a = i * 2.4 + 1.2; B.cau('vang', 0xffa018, Math.cos(a) * r * .375, tam + y * .435, Math.sin(a) * r * .375, .056, .056, .056, 8, 6); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; B.hop('ruc', 0xe81f36, Math.cos(a) * .39, .82 + (i % 3) * .14, Math.sin(a) * .39, .07, .12, .012, 0, -a + Math.PI / 2); }
    for (const [x, y] of [[-.2, 1.4], [.24, 1.2], [.05, .92]]) B.sang(x, y, -.36, .3, 0xffd060, .8, 1); B.sang(0, 1.05, -.3, 1.3, 0xffb040, .22);
    B.bongDo(0, 0, .95, .95); B.vetSang(0, 0, 1.5, 0xffb040, .2);
  },
  /* ---- góc giải trí 1,7 × 0,95 ---- */
  'goc-hat': B => {
    for (const x of [-.45, .45]) for (const z of [-.08, .3]) B.tru('da', GODAM, x, 0, z, .025, .045, .22, 8);
    B.hop('da', GO, 0, .2, .11, 1.08, .45, .52, .05); B.hop('da', GODAM, 0, .26, -.152, .92, .32, .012); for (let i = 0; i < 6; i++) B.hop('da', [0xa0142f, 0x2e7891, 0xf0b648, KEM][i % 4], -.3 + i * .08, .28, -.163, .055, .26, .01);
    B.hop('da', GODAM, -.06, .65, .1, .5, .13, .4, .03); B.tru('da', 0x141018, -.06, .78, .1, .18, .18, .018, 24); B.tru('da', 0xd8364a, -.06, .798, .1, .06, .06, .004, 14);
    B.ong('vang', VANG, [[.18, .78, .22], [.24, .98, .22], [.14, 1.1, .16], [.1, 1.14, .08]], .03, 14);
    const loa = new THREE.LatheGeometry([[.035, 0], [.06, .14], [.12, .27], [.22, .36], [.34, .41]].map(p => new THREE.Vector2(...p)), B.so(18)).rotateX(-1.2).rotateY(.95); B.them('vang', loa, VANG, .1, 1.14, .08);
    B.hop('da', 0x2e7891, .41, .65, .1, .07, .28, .28, .01, 0, .15);
    B.bongDo(0, .1, 1.35, .8);
    for (const [x, y] of [[-.34, 1.3], [-.52, 1.6], [-.2, 1.72]]) not(B, x, y, -.05);
  },
  'goc-ca': B => {
    for (const x of [-.72, .72]) for (const z of [-.2, .28]) B.cau('vang', VANG, x, .05, z, .06);
    B.hop('da', 0x241642, 0, .08, .04, 1.6, .55, .62, .05); B.hop('vang', VANG, 0, .6, .04, 1.66, .05, .68, .02);
    for (const x of [-.4, .4]) { B.hop('vang', VANG, x, .16, -.275, .66, .36, .012); B.hop('da', 0x321f58, x, .185, -.285, .6, .31, .012); B.cau('vang', VANG, x - Math.sign(x) * .25, .34, -.3, .028); }
    B.hop('kinh', 0x2aa8d8, 0, .66, .04, 1.5, .76, .52, .02);
    B.hop('ruc', 0x1a5a86, 0, .66, .285, 1.48, .76, .012);
    B.hop('da', 0xcaa86a, 0, .65, .04, 1.48, .07, .5, .02);
    for (let i = 0; i < 26; i++) B.cau('da', [0xe8d8a8, 0x9a7a58, 0xf0f0e8, 0xc86850][i % 4], -.68 + i * .054, .725, .04 + Math.sin(i * 4.7) * .18, .035, .025, .035, 7, 5);
    for (const [x, h, m] of [[-.58, .5, 0x35a860], [-.5, .34, 0x6cc850], [.52, .44, 0x2f9878], [.62, .3, 0x58b848], [.08, .2, 0x35a860]]) B.ong('da', m, [[x, .7, .18], [x + .05, .7 + h * .4, .17], [x - .04, .7 + h * .72, .18], [x + .02, .7 + h, .17]], .022, 10);
    B.cau('da', 0x9a86b8, .3, .76, .14, .14, .1, .09); B.cau('da', 0x7a6a98, .4, .74, .08, .08, .06, .06);
    for (const x of [-.75, .75]) for (const z of [-.22, .3]) B.hop('vang', VANG, x, .65, z, .035, .79, .035);
    for (const y of [.65, 1.41]) { for (const z of [-.22, .3]) B.hop('vang', VANG, 0, y, z, 1.535, .035, .035); for (const x of [-.75, .75]) B.hop('vang', VANG, x, y, .04, .035, .035, .52); }
    B.hop('vang', DEN, 0, 1.44, .04, 1.54, .1, .56, .03); B.hop('ruc', 0xbff4ff, 0, 1.43, .04, 1.3, .012, .3);
    for (let i = 0; i < 6; i++) B.cau('ruc', 0xbfefff, .55 + Math.sin(i * 2) * .04, .85 + i * .09, .06, .012 + i % 2 * .006, undefined, undefined, 6, 4);
    for (const [x, y, z, m, k] of [[-.34, 1.14, -.06, 0xff7a18, 1.15], [.2, .98, -.02, 0xffd228, .95], [-.06, .86, .08, 0xf4385a, .85], [.36, 1.24, .1, 0xff7a18, .75]]) ca(B, x, y, z, m, k);
    B.bongDo(0, .04, 1.95, .95); B.vetSang(0, -.4, 2.2, 0x40c8ff, .3); B.sang(0, 1.05, -.34, 1.8, 0x38c0ff, .22);
  },
  'goc-dan': B => {
    const son = 0x2b2138;                                                                  // sơn đen bóng
    for (const x of [-.74, .74]) { B.hop('vang', son, x, 0, .2, .13, .68, .5, .04); B.hop('vang', VANG, x, 0, -.04, .15, .05, .56, .015); }
    B.hop('vang', son, 0, .06, .26, 1.4, .62, .34, .03); B.hop('vang', son, 0, .68, .22, 1.64, .62, .42, .05); B.hop('vang', son, 0, 1.29, .21, 1.72, .08, .5, .03);
    B.hop('vang', VANG, 0, 1.27, -.03, 1.68, .025, .02); B.hop('vang', VANG, 0, .79, .005, 1.56, .018, .012);
    B.hop('vang', son, 0, .62, -.08, 1.58, .09, .24, .025); B.hop('da', 0xfdf8ee, 0, .71, -.1, 1.4, .035, .17, .008);
    for (let i = 0; i < 27; i++) if ((i % 7) % 7 !== 2 && i % 7 !== 6) B.hop('da', DEN, -.65 + i * .05, .743, -.065, .026, .024, .1);
    for (let i = 1; i < 28; i++) B.hop('da', 0xa89c90, -.7 + i * .05, .744, -.155, .004, .003, .06);
    for (const x of [-.6, .6]) B.ong('vang', VANG, [[x, .62, -.16], [x * 1.04, .34, -.04], [x, .02, -.12]], .03, 10);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; B.hop('vang', VANG, Math.sin(a) * .14, .86 + Math.cos(a) * .14 - .11, .004, .022, .22, .014, 0, 0, -a); }
    B.mat('vang', 0xffe39a, 0, .84, -.008, .075, 0, Math.PI);
    B.hop('da', KEM, -.28, .9, -.012, .24, .3, .014); B.hop('da', KEM, -.04, .9, -.012, .24, .3, .014);
    for (const x of [-.64, .64]) { B.tru('vang', VANG, x, 1.37, .18, .08, .03, .05, 10); B.tru('vang', VANG, x, 1.4, .18, .016, .016, .2, 6); B.hop('vang', VANG, x, 1.55, .18, .24, .025, .025); for (const d of [-.11, 0, .11]) { const y = d ? 1.57 : 1.6; B.tru('da', KEM, x + d, y, .18, .018, .018, .11, 6); B.cau('ruc', 0xffd880, x + d, y + .14, .18, .018, .035, .018, 8, 6); B.sang(x + d, y + .14, .12, .42, 0xffb448, .8, 1); } }
    B.cau('da', 0x2f9878, 0, 1.45, .2, .08, .1, .08); for (const [x, y, z] of [[-.07, 1.6, .2], [.06, 1.63, .18], [0, 1.69, .22]]) B.cau('da', 0xf0507a, x, y, z, .06, .05, .06, 8, 6);
    B.hop('da', DO, 0, .36, -.34, .68, .1, .25, .045); for (const x of [-.27, .27]) B.tru('vang', VANG, x, 0, -.34, .02, .035, .37, 8);
    B.bongDo(0, .08, 2.0, 1.15); B.vetSang(0, -.3, 2.2, 0xffb860, .24);
    for (const [x, y] of [[-.45, 1.85], [.3, 1.95], [.02, 2.15]]) not(B, x, y, -.05);
  }
};
/* nốt nhạc và cá: phần động, nằm ở rổ 'dong' */
function not(B, x, y, z) { B.cau('dong', 0xffe39a, x, y, z, .05, .038, .02, 8, 6); B.hop('dong', 0xffe39a, x + .042, y, z, .014, .17, .014); B.hop('dong', 0xffe39a, x + .075, y + .14, z, .075, .024, .012, 0, 0, -.45); }
function ca(B, x, y, z, mau, k) {
  B.cau('dong', mau, x, y, z, .11 * k, .068 * k, .04 * k, 10, 8);
  B.them('dong', new THREE.ConeGeometry(.065 * k, .09 * k, 3).rotateZ(-Math.PI / 2).scale(1, 1, .25), mau, x - .14 * k, y, z);
  B.cau('dong', 0x140c18, x + .065 * k, y + .012 * k, z - .033 * k, .014 * k, undefined, undefined, 6, 4);
}

/* ================= phòng ================= */
function dungPhong(B) {
  const tuong = tron01(0x74549e, 0x45306e, (x, y) => y / 3.4), lot = 0x4a3272, H = 3.4;
  /* hai tường bên: chỉ có mặt trong */
  for (const s of [-1, 1]) {
    B.them('da', new THREE.PlaneGeometry(9, H, 1, 4).rotateY(-s * Math.PI / 2), tuong, s * 4, H / 2, 0);
    B.hop('da', lot, s * 3.985, 0, 0, .03, .85, 9); B.hop('vang', VANG, s * 3.975, .85, 0, .05, .04, 9); B.hop('vang', VANG, s * 3.975, .09, 0, .05, .025, 9); B.hop('vang', VANG, s * 3.975, H - .12, 0, .05, .08, 9); B.hop('vang', VANG, s * 3.98, H - .24, 0, .03, .02, 9);
    for (let z = -4; z < 4.3; z += 1.6) B.hop('vang', VANG, s * 3.968, .2, z, .016, .52, .02);
    for (const z of s < 0 ? [-1.55, 3.45] : [-.85, 2.75]) {                                          // đèn tường nan quạt
      for (const d of [-.1, 0, .1]) B.hop('vang', VANG, s * 3.96, 2.02 - Math.abs(d), z + d, .04, .4, .035);
      B.cau('ruc', 0xffe0a0, s * 3.92, 2.02, z, .07, .11, .09); B.sang(s * 3.8, 2.1, z, 1.3, 0xffa848, .55);
      for (const d of [-.34, .34]) B.hop('vang', VANG, s * 3.98, 1.05, z + d, .012, 1.95, .014);
    }
  }
  /* tường cửa sổ */
  for (const s of [-1, 1]) { B.hop('da', tuong, s * 3.45, 0, -4.56, 1.1, H, .12); B.hop('vang', VANG, s * 3.45, H - .12, -4.49, 1.1, .08, .02); for (const d of [-.3, 0, .3]) B.hop('vang', VANG, s * (3.55 + d * .7), 1.0, -4.49, .025, 1.9 - Math.abs(d), .015); }
  B.hop('da', 0x45306e, 0, 2.9, -4.56, 5.8, H - 2.9, .12); B.hop('da', lot, 0, 0, -4.56, 5.8, .34, .12); B.hop('vang', VANG, 0, H - .12, -4.49, 5.8, .08, .02);
  B.hop('vang', VANG, 0, .32, -4.49, 5.86, .06, .1); B.hop('vang', VANG, 0, 2.87, -4.5, 5.86, .07, .08); B.hop('vang', VANG, 0, 2.34, -4.52, 5.7, .03, .03);
  for (let i = 0; i <= 4; i++) B.hop('vang', VANG, -2.8 + i * 1.4, .36, -4.52, i % 4 ? .035 : .07, 2.53, .05);
  for (let i = 0; i < 4; i++) { const x = -2.1 + i * 1.4; for (let k = -3; k <= 3; k++) { const a = k * .36; B.hop('vang', VANG, x + Math.sin(a) * .22, 2.36 + Math.cos(a) * .22 - .21, -4.53, .018, .42, .014, 0, 0, -a); } B.mat('vang', VANG, x, 2.37, -4.515, .09, 0, Math.PI); B.them('vang', new THREE.CircleGeometry(.09, 12, 0, Math.PI), VANG, x, 2.37, -4.505); }
  for (let i = 0; i <= 28; i++) B.hop('vang', VANG, -2.8 + i * .2, .1, -4.85, .018, .62, .018); B.hop('vang', VANG, 0, .72, -4.85, 5.7, .04, .05);           // lan can ngoài cửa
  /* rèm đỏ rượu */
  const rem = tron01(0x4c0a1e, 0x96183a, (x, y) => y / 3);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const x = s * (2.72 + i * .14); B.tru('da', rem, x, .03, -4.36 + (i % 2) * .04, .105, .075, .95, 10); B.tru('da', rem, x, .98, -4.36 + (i % 2) * .04, .06, .09, 1.98, 10); } B.hop('vang', VANG, s * 2.93, .96, -4.3, .62, .07, .14, .03); B.cau('vang', VANG, s * 2.65, .9, -4.22, .055); }
  B.hop('vang', VANG, 0, 2.99, -4.33, 6.5, .06, .06); for (const s of [-1, 1]) B.cau('vang', VANG, s * 3.28, 3.02, -4.33, .08);
  /* tủ thấp cố định dưới tranh */
  { const [x0, z0, x1, z1] = N.TU, x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    for (const k of [-1, 1]) B.tru('vang', VANG, x + .12, 0, z + k * (d / 2 - .14), .025, .045, .16, 8);
    B.hop('da', GODAM, x, .15, z, w, .5, d - .06, .04); B.hop('vang', VANG, x, .64, z, w + .04, .045, d, .015);
    for (const k of [-1, 0, 1]) { B.hop('da', GO, x + w / 2, .2, z + k * .52, .02, .38, .48, .008); B.cau('vang', VANG, x + w / 2 + .025, .4, z + k * .52 + .14, .022); }
    B.xoay('da', 0x2e7891, x, .685, z - .55, [[0, 0], [.07, 0], [.13, .12], [.06, .26], [.09, .32], [0, .3]], 12); for (const [dz, y, m] of [[-.04, 1.12, 0xf0507a], [.07, 1.08, 0xffd070], [0, 1.2, 0xf8f0e8]]) { B.ong('da', 0x35804c, [[x, .95, z - .55], [x, y, z - .55 + dz]], .008, 2); B.cau('da', m, x, y, z - .55 + dz, .05, .04, .05, 8, 6); }
    for (let i = 0; i < 4; i++) B.hop('da', [DO, 0x2e7891, KEM, TIM][i], x, .685, z + .3 + i * .06, .2, .26 - i % 2 * .04, .05, .008);
    B.cau('ruc', 0xffd890, x, .76, z + .65, .075); B.sang(x + .1, .78, z + .65, .8, 0xffb050, .6); B.bongDo(x + .05, z, .75, d + .2); }
  /* ngưỡng cửa, thảm chùi chân, hành lang ngoài cửa */
  B.hop('vang', VANG, 0, 0, 4.5, 8, .02, .07);
  B.them('da', new THREE.PlaneGeometry(1.5, .7).rotateX(-Math.PI / 2), 0x8a1430, 0, .008, 4.02); for (const z of [3.73, 4.31]) B.them('da', new THREE.PlaneGeometry(1.36, .035).rotateX(-Math.PI / 2), VANG, 0, .011, z);
  B.them('da', new THREE.PlaneGeometry(9, 3.5).rotateX(-Math.PI / 2), 0x171028, 0, -.002, 6.25); for (const s of [-1, 1]) B.them('da', new THREE.PlaneGeometry(.06, 2.6).rotateX(-Math.PI / 2), 0x8a6426, s * 1.1, .002, 5.85);
  B.vetSang(0, -3.2, 5.5, 0x6070e0, .2); B.vetSang(.2, .4, 5.6, 0xffa050, .08);
}

/* sàn gỗ và thành phố ngoài cửa kính */
function sanGo() {
  let h = 5; const r = () => (h = (h * 16807) % 2147483647) / 2147483647;
  return ve(512, 576, (c, w, H) => {
    const n = 22, bw = w / n;
    for (let i = 0; i < n; i++) { let y = -r() * 200; while (y < H) { const L = 80 + r() * 110; c.fillStyle = `hsl(${18 + r() * 7},${36 + r() * 8}%,${24 + r() * 5}%)`; c.fillRect(i * bw, y, bw, L); c.strokeStyle = 'rgba(255,205,150,.09)'; c.lineWidth = 1; for (let k = 0; k < 4; k++) { const x = i * bw + 3 + r() * (bw - 6); c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + (r() - .5) * 8, y + L / 2, x + (r() - .5) * 5, y + L - 4); c.stroke(); } c.fillStyle = 'rgba(20,6,10,.55)'; c.fillRect(i * bw, y, bw, 2); y += L; } c.fillStyle = 'rgba(20,6,10,.5)'; c.fillRect(i * bw, 0, 1.5, H); }
  });
}
function thanhPho(diem) {
  let h = 29; const r = () => (h = (h * 16807) % 2147483647) / 2147483647;
  const W = 10, Ht = 4.8, Y0 = -1.6, Z = -6.1;
  return { W, Ht, Y0, Z, t: ve(1024, 448, (c, w, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0830'); g.addColorStop(.22, '#2a1660'); g.addColorStop(.45, '#8a3270'); g.addColorStop(.6, '#d8686a'); g.addColorStop(1, '#2a1038'); c.fillStyle = g; c.fillRect(0, 0, w, H);
    for (let i = 0; i < 220; i++) { c.globalAlpha = .3 + r() * .7; c.fillStyle = r() < .2 ? '#ffe2b0' : '#e8ecff'; const s = r() < .1 ? 3 : 1.6; c.fillRect(r() * w, r() * H * .3, s, s); } c.globalAlpha = 1;
    const mx = w * .64, my = H * .17, mg = c.createRadialGradient(mx, my, 20, mx, my, 95); mg.addColorStop(0, 'rgba(255,236,200,.55)'); mg.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = mg; c.fillRect(mx - 100, my - 100, 200, 200); c.fillStyle = '#fff0cc'; c.beginPath(); c.arc(mx, my, 30, 0, 7); c.fill();
    for (const [mau, cao, rong, sang, chan] of [['#3a2072', .3, 46, .28, .58], ['#22124e', .26, 62, .45, .66], ['#100a2e', .17, 80, .55, .73]]) {
      let x = -10; while (x < w) { const b = rong * (.6 + r() * .8), cc = H * cao * (.45 + r() * .8), y = H * chan - cc; c.fillStyle = mau; c.fillRect(x, y, b, H - y);
        if (r() < .45) { c.fillRect(x + b * .2, y - 14, b * .6, 16); c.fillRect(x + b * .36, y - 26, b * .28, 14); c.fillRect(x + b * .48, y - 48, 3, 24); c.fillStyle = '#e8b050'; c.fillRect(x + b * .2, y - 15, b * .6, 2); if (diem && r() < .5) diem.push([(x + b * .5) / w, (y - 48) / H]); }
        for (let i = x + 6; i < x + b - 7; i += 11) for (let j = y + 8; j < H - 6; j += 13) if (r() < sang) { c.fillStyle = r() < .72 ? '#ffc66e' : r() < .5 ? '#9fd0ff' : '#ff8fb8'; c.fillRect(i, j, 5, 6); if (diem && r() < .02) diem.push([(i + 2) / w, (j + 3) / H]); }
        x += b + 3; }
    }
    c.fillStyle = 'rgba(255,170,80,.85)'; for (let x = 0; x < w; x += 22) c.fillRect(x + r() * 8, H * .7 + r() * 5, 6, 4);
  }) };
}

export function dungNha({ renderer, gfx } = {}) {
  const nhe = gfx === 'nhe', scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0718);

  const troi = new THREE.HemisphereLight(0xfff0e0, 0x553a6a, nhe ? 2.5 : 1.9); scene.add(troi);
  const tren = new THREE.DirectionalLight(0xffdcb0, 1.35); tren.position.set(1.5, 7, 6); scene.add(tren);
  const lanh = new THREE.DirectionalLight(0x9aa8ff, .7); lanh.position.set(-2, 3, -8); scene.add(lanh);
  const denAm = nhe ? null : new THREE.PointLight(0xffa04c, 9, 7, 1.6); if (denAm) scene.add(denAm);
  const giua = nhe ? null : new THREE.PointLight(0xffc48a, 4.5, 10, 1.5); if (giua) { giua.position.set(.3, 2.9, -.6); scene.add(giua); }

  /* ảnh phản chiếu cho vàng */
  let moi = null;
  if (renderer) {
    const s = new THREE.Scene(); s.background = ve(64, 32, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4a3a6a'); g.addColorStop(.4, '#8a5a60'); g.addColorStop(.5, '#ffe2a8'); g.addColorStop(.6, '#9a5a2a'); g.addColorStop(1, '#1a0e18'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6da'; for (const x of [5, 22, 39, 55]) c.fillRect(x, 8, 4, 9); }); s.background.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer); moi = pm.fromScene(s).texture; pm.dispose(); s.background.dispose();
  }
  const VL = {
    da: new THREE.MeshLambertMaterial({ vertexColors: true }),
    vang: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .9, roughness: .33, envMap: moi, envMapIntensity: 1.55, side: THREE.DoubleSide, emissive: 0x140b02 }),
    ruc: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    kinh: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .26, depthWrite: false, toneMapped: false }),
    dong: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  };

  /* sàn */
  const anhSan = sanGo(), san = new THREE.Mesh(new THREE.PlaneGeometry(8, 9).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: anhSan })); scene.add(san);
  /* thành phố ngoài cửa */
  const nhay = [], tp = thanhPho(nhay), nen = new THREE.Mesh(new THREE.PlaneGeometry(tp.W, tp.Ht), new THREE.MeshBasicMaterial({ map: tp.t, toneMapped: false })); nen.position.set(0, tp.Y0 + tp.Ht / 2, tp.Z); scene.add(nen);

  /* phần cố định */
  const phong = xuong(nhe); dungPhong(phong);
  for (const [u, v] of nhay) phong.sang((u - .5) * tp.W, tp.Y0 + (1 - v) * tp.Ht, tp.Z + .06, .22, 0xffd890, .9, 1);

  /* ---- gộp: mỗi vật liệu một lưới ---- */
  const luoi = {};
  for (const [ten, vl] of Object.entries(VL)) { const m = new THREE.Mesh(new THREE.BufferGeometry(), vl); m.visible = false; m.name = ten; m.frustumCulled = false; scene.add(m); luoi[ten] = m; }
  luoi.kinh.renderOrder = 4;

  const tronMo = ve(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const anhBong = ve(128, 128, (c) => { c.shadowColor = '#000'; c.shadowBlur = 24; c.shadowOffsetX = 200; c.fillStyle = '#000'; c.beginPath(); c.roundRect(-200 + 26, 26, 76, 76, 26); c.fill(); });
  const bongM = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: anhBong, transparent: true, opacity: .62, depthWrite: false })); bongM.renderOrder = 1;
  const vetM = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: tronMo, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); vetM.renderOrder = 2; vetM.visible = !nhe;
  const coMan = new THREE.Vector2(), quangVL = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: tronMo }, T: { value: 0 }, H: { value: 800 } },
    vertexShader: 'attribute float co;attribute float pha;attribute vec3 color;varying vec3 c;uniform float H,T;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=-v.z;c=color*smoothstep(.5,2.5,d)*(pha>0.?.75+.25*sin(T*2.3+pha)*sin(T*.9+pha*3.):1.);gl_Position=projectionMatrix*v;gl_PointSize=min(co*H*projectionMatrix[1][1]*.5/d,H*.5);}',
    fragmentShader: 'uniform sampler2D t;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*texture2D(t,gl_PointCoord).a;\n#include <colorspace_fragment>\n}' });
  const quangM = new THREE.Points(new THREE.BufferGeometry(), quangVL); quangM.renderOrder = 5; quangM.frustumCulled = false; quangM.onBeforeRender = r => { quangVL.uniforms.H.value = r.getDrawingBufferSize(coMan).y; };
  bongM.frustumCulled = vetM.frustumCulled = false; scene.add(bongM, vetM, quangM);

  const phan = {};                                                        // id ô → {mon, B (đã đặt vào phòng)}
  function datCho(B, o) {
    const q = new THREE.Vector3();
    for (const ds of Object.values(B.ro)) for (const g of ds) { g.rotateY(o.h); g.translate(o.x, 0, o.z); }
    for (const s of B.quang) { s.p.applyAxisAngle(UP, o.h); s.p.x += o.x; s.p.z += o.z; }
    const ngang = Math.abs(Math.sin(o.h)) > .5;
    for (const b of B.bong) { q.set(b.x, 0, b.z).applyAxisAngle(UP, o.h); b.x = q.x + o.x; b.z = q.z + o.z; if (ngang) [b.w, b.d] = [b.d, b.w]; }
    for (const v of B.vet) { q.set(v.x, 0, v.z).applyAxisAngle(UP, o.h); v.x = q.x + o.x; v.z = q.z + o.z; }
  }
  const bo = B => { for (const ds of Object.values(B.ro)) for (const g of ds) g.dispose(); };
  const thay = (m, g) => { m.geometry.dispose(); m.geometry = g; };
  const nam = (x, y, z, w, d, mau) => { const g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z); if (mau) { const c = new Float32Array(12); for (let i = 0; i < 4; i++) c.set([mau.r, mau.g, mau.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); } return g; };
  const gopDem = (ds, m) => { if (!ds.length) return thay(m, new THREE.BufferGeometry()); thay(m, mergeGeometries(ds)); ds.forEach(g => g.dispose()); };
  function gopLai(ds = [phong, ...N.O.map(o => phan[o.id].B)]) {
    for (const [ten, m] of Object.entries(luoi)) { const g = ds.flatMap(B => B.ro[ten] || []); thay(m, g.length ? mergeGeometries(g) : new THREE.BufferGeometry()); m.visible = g.length > 0; }
    gopDem(ds.flatMap(B => B.bong).map((b, i) => nam(b.x, .027 + i * .0001, b.z, b.w, b.d)), bongM);
    gopDem(ds.flatMap(B => B.vet).map(v => nam(v.x, .034, v.z, v.co, v.co, C.set(v.mau).multiplyScalar(v.k).clone())), vetM);
    const q = ds.flatMap(B => B.quang), n = q.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), co = new Float32Array(n), pha = new Float32Array(n);
    q.forEach((s, i) => { p.set([s.p.x, s.p.y, s.p.z], i * 3); C.set(s.mau).multiplyScalar(s.k); c.set([C.r, C.g, C.b], i * 3); co[i] = s.co; pha[i] = s.nhay ? .5 + i * 1.7 : 0; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('co', new THREE.BufferAttribute(co, 1)); g.setAttribute('pha', new THREE.BufferAttribute(pha, 1)); thay(quangM, g);
  }
  const MAU_DEN = { 'den-vai': [0xffa04c, 9, 1.4], 'den-cau': [0xffc070, 10, 1.6], 'den-quat': [0xffa844, 14, 1.6] };
  function dat(chon) {
    const c = N.don(chon); let doi = false;
    for (const o of N.O) {
      if (phan[o.id] && phan[o.id].mon === c[o.id]) continue;
      if (phan[o.id]) bo(phan[o.id].B);
      const B = xuong(nhe); MON[c[o.id]](B); datCho(B, o); phan[o.id] = { mon: c[o.id], B }; doi = true;
      if (o.id === 'den' && denAm) { const [m, i, y] = MAU_DEN[c.den]; denAm.color.set(m); denAm.intensity = i; denAm.position.set(o.x + .45, y, o.z); }
    }
    if (doi) gopLai();
  }

  const noi = Object.fromEntries(N.O.map(o => [o.id, new THREE.Vector3(o.x, o.nhan, o.z)])); noi.tranh.x += .12;
  dat(N.macDinh());

  function buoc(t) {
    quangVL.uniforms.T.value = t;
    const m = phan.goc.mon === 'goc-ca';                                  // cá bơi qua lại dọc bể, nốt nhạc nhấp nhô
    luoi.dong.position.set(0, m ? Math.sin(t * 1.3) * .018 : Math.sin(t * 2) * .05, m ? Math.sin(t * .55) * .11 : 0);
  }
  function huy() {
    for (const o of N.O) bo(phan[o.id].B); bo(phong);
    scene.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } });
    for (const v of Object.values(VL)) v.dispose(); tronMo.dispose(); if (moi) moi.dispose();
  }
  /* chỉ vẽ một ô, không có phòng: cho pho/tools/chup-nha.js */
  const chi = o => { for (const m of scene.children) if (!m.isLight && !Object.values(luoi).includes(m)) m.visible = false; gopLai([phan[o].B]); };
  return { scene, dat, buoc, noi, huy, chi };
}
