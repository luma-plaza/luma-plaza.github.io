/* SẢNH 3D — thú nuôi mua ở Shop Plaza: vẹt đậu cạnh quầy, mèo đen nằm trên sofa. Chỉ nạp tệp này khi người chơi đang dùng ít nhất một con.
 * Mỗi con 2 lượt vẽ: thân gắn xương cứng (mỗi khối theo đúng một xương, không uốn da) và phần còn lại (cọc đậu / mắt mèo). Không vẽ vào gương sàn. */
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const bau = (rx, ry, rz, x, y, z, s = 10) => new THREE.SphereGeometry(1, s, Math.ceil(s * .7)).scale(rx, ry, rz).translate(x, y, z);      // khối bầu
const non = (r, h, seg = 8) => new THREE.ConeGeometry(r, h, seg);
const ong = (pts, r, seg = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 6);

/* bộ xương: khai báo [tên, cha, điểm xoay trong toạ độ con vật]; phan(tên xương, khối, màu) */
function xuong(ds) {
  const bone = {}, so = {}, goc = {}, list = [];
  ds.forEach(([ten, cha, p], i) => { const b = new THREE.Bone(), q = V(...p); goc[ten] = q; b.position.copy(q); if (cha) { b.position.sub(goc[cha]); bone[cha].add(b); } bone[ten] = b; so[ten] = i; list.push(b); });
  const ro = [[], []];
  const phan = (ten, g, mau, lop = 0) => {
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    const n = g.attributes.position.count, c = new THREE.Color(mau), col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { col.set([c.r, c.g, c.b], i * 3); si[i * 4] = so[ten]; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    ro[lop].push(g);
  };
  const dung = (nhom, ...vl) => {
    nhom.add(list[0]); nhom.updateMatrixWorld(true); const khung = new THREE.Skeleton(list);
    vl.forEach((m, i) => { const mesh = new THREE.SkinnedMesh(mergeGeometries(ro[i]), m); mesh.userData.dyn = true; mesh.frustumCulled = false; nhom.add(mesh); mesh.updateMatrixWorld(true); mesh.bind(khung); });
  };
  return {bone, phan, dung};
}

function vet(VL) {
  const nhom = new THREE.Group(), X = xuong([['goc', null, [0, 0, 0]], ['than', 'goc', [0, .03, 0]], ['dau', 'than', [0, .33, .02]], ['mat', 'dau', [0, .437, .09]], ['canhT', 'than', [-.11, .31, -.01]], ['canhP', 'than', [.11, .31, -.01]], ['duoi', 'than', [0, .09, -.08]]]), P = X.phan;
  const LAM = 0x1766d6, DAM = 0x0c3f96, VANG = 0xffb816, DEN = 0x141016, TRANG = 0xf2ede4;
  P('than', bau(.125, .19, .125, 0, .2, -.005, 12).rotateX(.12), LAM); P('than', bau(.108, .165, .092, 0, .185, .056, 12).rotateX(.1), VANG);
  for (const [x, ten] of [[-.122, 'canhT'], [.122, 'canhP']]) { P(ten, bau(.038, .15, .092, x, .2, -.022).rotateX(.22), LAM); P(ten, bau(.028, .105, .06, x * 1.08, .13, -.062).rotateX(.4), DAM); }
  P('dau', bau(.102, .1, .1, 0, .42, .03, 12), LAM); P('dau', bau(.066, .04, .06, 0, .488, .074), 0x2ea65a); P('dau', bau(.092, .062, .075, 0, .372, .055), VANG);
  for (const s of [-1, 1]) { P('dau', bau(.026, .038, .042, s * .08, .428, .08, 8), TRANG); P('mat', bau(.015, .017, .015, s * .1, .436, .097, 7), DEN); P('mat', bau(.005, .005, .005, s * .111, .443, .107, 5), TRANG); }
  P('dau', ong([[0, .446, .11], [0, .445, .158], [0, .418, .18], [0, .385, .172]], .021, 7), DEN); P('dau', bau(.023, .028, .03, 0, .438, .122, 8), DEN); P('dau', non(.016, .036, 6).rotateX(Math.PI).translate(0, .37, .17), DEN); P('dau', bau(.022, .016, .028, 0, .388, .122, 7), 0x4a4350);
  [[0, LAM, .4, 0], [-.04, DAM, .33, -.14], [.04, DAM, .33, .14]].forEach(([x, mau, l, z]) => P('duoi', non(.042, l, 6).scale(1, 1, .45).rotateX(Math.PI).translate(0, -l / 2, 0).rotateZ(z).rotateX(.42).translate(x, .1, -.09), mau));
  for (const s of [-1, 1]) for (const z of [-.03, .03]) P('goc', ong([[s * .05, .06, 0], [s * .058, .024, z * .6], [s * .058, .012, z * 1.1]], .012, 5), 0x6d6258);
  X.dung(nhom, VL({roughness: .5, envMapIntensity: .7}));
  // cọc đậu: đế, thân, thanh ngang, hai chén; tâm thanh ngang ở y = 0
  const coc = [new THREE.CylinderGeometry(.022, .028, 1.12, 8).translate(0, -.59, 0), new THREE.CylinderGeometry(.19, .23, .05, 18).translate(0, -1.135, 0), new THREE.TorusGeometry(.19, .016, 5, 22).rotateX(Math.PI / 2).translate(0, -1.11, 0),
    new THREE.CylinderGeometry(.02, .02, .5, 8).rotateZ(Math.PI / 2).translate(0, -.012, 0), bau(.032, .032, .032, -.26, -.012, 0, 6), bau(.032, .032, .032, .26, -.012, 0, 6), bau(.045, .03, .045, 0, -.05, 0, 7), new THREE.CylinderGeometry(.05, .032, .05, 10).translate(-.21, .03, 0)];
  const cocM = new THREE.Mesh(mergeGeometries(coc.map(g => { g.deleteAttribute('uv'); return g; })), VL({vertexColors: false, color: 0xe2ad55, roughness: .26, metalness: 1, envMapIntensity: 1.25})); cocM.userData.dyn = true; nhom.add(cocM);
  return {nhom, bone: X.bone};
}

function meo(VL) {
  const nhom = new THREE.Group(), X = xuong([['goc', null, [0, 0, 0]], ['than', 'goc', [0, .02, 0]], ['dau', 'than', [.2, .25, .06]], ['mat', 'dau', [.22, .345, .215]], ['taiT', 'dau', [.135, .43, .09]], ['taiP', 'dau', [.305, .43, .09]], ['d1', 'goc', [-.3, .07, -.02]], ['d2', 'd1', [-.37, .05, .17]], ['d3', 'd2', [-.17, .045, .27]]]), P = X.phan;
  const DEN = 0x1b1822, SANG = 0x2a2533;
  P('than', bau(.3, .175, .19, -.04, .165, -.01, 14), DEN); P('than', bau(.17, .172, .185, -.19, .165, -.02, 12), DEN); P('than', bau(.125, .16, .14, .17, .17, .04, 12), DEN);
  for (const x of [.12, .29]) { P('goc', ong([[x, .1, .08], [x, .042, .17], [x + .005, .038, .25]], .04, 6), DEN); P('goc', bau(.05, .037, .055, x + .005, .037, .262, 8), SANG); }
  P('goc', bau(.1, .04, .06, -.2, .04, .155, 8), SANG);
  P('dau', bau(.128, .115, .11, .22, .335, .115, 14), DEN); P('dau', bau(.058, .038, .04, .22, .3, .208, 10), SANG); P('dau', bau(.016, .011, .012, .22, .316, .247, 6), 0xd9798c);
  for (const [s, ten] of [[-1, 'taiT'], [1, 'taiP']]) { P(ten, non(.055, .115, 4).scale(1, 1, .55).rotateZ(-s * .25).translate(.22 + s * .082, .452, .095), DEN); P(ten, non(.03, .072, 4).scale(1, 1, .3).rotateZ(-s * .25).translate(.22 + s * .082, .445, .122), 0x7a3b52); }
  P('than', new THREE.TorusGeometry(.098, .013, 5, 20).rotateX(1.25).translate(.2, .252, .085), 0xe8b24c); P('than', bau(.024, .026, .018, .215, .198, .188, 8), 0xf6c866);
  P('d1', ong([[-.3, .08, -.04], [-.4, .055, .06], [-.37, .048, .17]], .045), DEN); P('d2', ong([[-.37, .048, .17], [-.29, .045, .25], [-.17, .043, .27]], .04), DEN); P('d3', ong([[-.17, .043, .27], [-.07, .048, .275], [.01, .075, .27]], .034), DEN);
  for (const [n, x, y, z, r] of [['d1', -.37, .048, .17, .045], ['d2', -.17, .043, .27, .04], ['d3', .01, .075, .27, .034]]) P(n, bau(r, r, r, x, y, z, 8), DEN);
  for (const s of [-1, 1]) { P('mat', bau(.028, .03, .012, .22 + s * .05, .348, .217, 10), 0xffc531, 1); P('mat', bau(.007, .022, .006, .22 + s * .05, .348, .228, 6), 0x0a0806, 1); }
  X.dung(nhom, VL({roughness: .62, envMapIntensity: .85}), new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false}));
  return {nhom, bone: X.bone};
}

/* chỗ đứng theo toạ độ riêng của khu (khu quầy Shop thu nhỏ .86 như đồ vật trong đó) */
const CHO = {parrot: {khu: 'shop', p: [-1.14, 1.17, -.18], ry: .25, to: 1.36, tam: .25, tl: .86, dung: vet}, cat: {khu: 'friends', p: [-.22, .595, .09], ry: -.12, to: 1.12, tam: .27, tl: 1, dung: meo}};

export function dungThu({scene, env, STATIONS, giau}) {
  const VL = o => new THREE.MeshStandardMaterial(Object.assign({vertexColors: true, envMap: env, metalness: 0}, o));
  const con = {}, tam = V(0, 0, 0);
  function tao(id) {
    const c = CHO[id], s = STATIONS.find(k => k.id === c.khu), k = c.dung(VL), ngoai = new THREE.Group();
    ngoai.position.set(s.x, 0, s.z); ngoai.rotation.y = s.rotY; ngoai.scale.setScalar(c.tl);
    k.nhom.position.set(...c.p); k.nhom.rotation.y = c.ry; k.nhom.scale.setScalar(c.to); ngoai.add(k.nhom); scene.add(ngoai); giau(ngoai); ngoai.updateMatrixWorld(true);
    return con[id] = {id, ngoai, nhom: k.nhom, bone: k.bone, t: Math.random() * 9, vui: 0, chop: 2, quay: 0, dich: 0, doi: 1, phe: 0};
  }
  const chu = (a, b, k) => a + (b - a) * Math.min(1, k);
  function buoc(q, dt, calm) {
    const B = q.bone; q.t += dt; const t = q.t, v = q.vui = Math.max(0, q.vui - dt), e = v > 0 ? Math.sin(Math.min(1, v / 1.5) * Math.PI) : 0, dong = calm ? 0 : 1;
    q.chop -= dt; if (q.chop < -.14) q.chop = 2.2 + Math.random() * 3.5;
    B.mat.scale.y = q.chop < 0 || (calm && v > .4) ? .12 : 1;
    q.doi -= dt; if (q.doi <= 0) { q.doi = 2.5 + Math.random() * 4; q.dich = (Math.random() - .5) * (q.id === 'parrot' ? 1.5 : .8); if (Math.random() < .5) q.phe = 1.6; }
    q.phe = Math.max(0, q.phe - dt);
    q.quay = chu(q.quay, v > 0 ? 0 : q.dich * dong, dt * (q.id === 'parrot' ? 6 : 2.5));
    const tho = Math.sin(t * (q.id === 'parrot' ? 2.6 : 1.7)) * dong;
    B.than.scale.set(1, 1 + tho * (q.id === 'parrot' ? .018 : .035), 1 + tho * .012);
    if (q.id === 'parrot') {
      B.dau.rotation.set(dong * Math.sin(t * .9) * .05 + (calm ? 0 : e * Math.sin(t * 16) * .28), q.quay, dong * Math.sin(t * .6) * .09 + (calm ? 0 : e * .12));
      const vay = calm ? 0 : e * (.75 + .55 * Math.sin(t * 24));
      B.canhT.rotation.z = -vay; B.canhP.rotation.z = vay;
      B.duoi.rotation.x = dong * Math.sin(t * 1.4) * .05 + (calm ? 0 : e * .35);
      B.goc.position.y = calm ? 0 : e * Math.abs(Math.sin(t * 9)) * .07;
    } else {
      B.dau.rotation.set(-e * .28 * dong + tho * .012, q.quay, e * .3 * dong);
      const tai = calm ? 0 : q.phe > 1.3 ? Math.sin((q.phe - 1.3) * 21) * .25 : 0; B.taiT.rotation.z = tai; B.taiP.rotation.z = -tai * .4;
      const ve = dong * ((q.phe > 0 ? Math.sin(q.phe / 1.6 * Math.PI) : 0) * .5 + e * .9 + .06), n = t * (e > 0 ? 9 : 3.2);
      B.d1.rotation.y = Math.sin(n) * ve * .06; B.d2.rotation.y = Math.sin(n - .9) * ve * .22; B.d3.rotation.y = Math.sin(n - 1.8) * ve * .55; B.d3.rotation.z = Math.max(0, Math.sin(n - 1.8)) * ve * .45;
    }
  }
  return {
    con,                                                   // nhãn dán nhắn tin được chụp từ đúng hai mô hình này (tools/ve-nhan-dan.js)
    dat(ds) { for (const id of Object.keys(CHO)) { const co = ds.includes(id); if (co && !con[id]) tao(id); if (con[id]) con[id].ngoai.visible = co; } },
    buoc(dt, calm) { for (const id in con) if (con[id].ngoai.visible) buoc(con[id], dt, calm); },
    /* con vật đang ở dưới ngón tay (x, y theo trang): vùng chạm tròn ít nhất 44px quanh giữa thân */
    trung(x, y, camera, r) {
      let gan = null, gd = 1e9;
      for (const id in con) { const q = con[id]; if (!q.ngoai.visible) continue; tam.set(0, CHO[id].tam, .05); q.nhom.localToWorld(tam); tam.project(camera);
        const px = (tam.x + 1) / 2 * r.width + r.left, py = (1 - tam.y) / 2 * r.height + r.top, d = Math.hypot(px - x, py - y); if (d < 28 && d < gd) { gd = d; gan = id; } }
      return gan;
    },
    vui(id) { if (con[id] && con[id].vui <= 0) con[id].vui = 1.5; },
    /* cho bài đo: số lượt vẽ và tam giác của từng con */
    do() { return Object.fromEntries(Object.values(con).map(q => { let luot = 0, tg = 0; q.ngoai.traverse(o => { if (o.isMesh) { luot++; tg += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); return [q.id, {hien: q.ngoai.visible, luot, tg, vui: q.vui > 0}]; })); }
  };
}
