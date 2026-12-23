/* SẢNH 3D — thú nuôi mua ở Shop Plaza: vẹt đậu cạnh quầy, mèo đen nằm trên sofa. Chỉ nạp tệp này khi người chơi đang dùng ít nhất một con.
 * Mỗi con 2 lượt vẽ: thân gắn xương cứng (mỗi khối theo đúng một xương, không uốn da) và phần còn lại (cọc đậu / mắt mèo). Không vẽ vào gương sàn. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from '../vendor/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const bau = (rx, ry, rz, x, y, z, s = 10) => new THREE.SphereGeometry(1, s, Math.ceil(s * .7)).scale(rx, ry, rz).translate(x, y, z);      // khối bầu
const non = (r, h, seg = 8) => new THREE.ConeGeometry(r, h, seg);
const ong = (pts, r, seg = 6, canh = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, canh);
/* một mặt liền chạy theo sống: moc = [x, y, z, rộng, cao] tại từng mốc (sống nằm ngang: rộng là bề sâu z; sống đứng: rộng là x, cao là z).
 * Hai đầu bán kính 0 thì khép kín. Pháp tuyến mượt, không có khấc giữa các đoạn. */
export function lien(moc, so, canh) {
  const duong = i => new THREE.CatmullRomCurve3(moc.map(m => V(m[i[0]], m[i[1]], i[2] === undefined ? 0 : m[i[2]])), false, 'catmullrom', .5);
  const tam = duong([0, 1, 2]), bk = duong([3, 4]), pos = [], idx = [];
  for (let i = 0; i <= so; i++) {
    const u = i / so, k = u * (moc.length - 1), t = Math.min(1, k / (moc.length - 1)), c = tam.getPoint(t), r = bk.getPoint(t), tt = tam.getTangent(t);
    const ngang = V(0, 0, 0).crossVectors(Math.abs(tt.y) > .8 ? V(0, 0, 1) : V(0, 1, 0), tt).normalize(), dung = V(0, 0, 0).crossVectors(tt, ngang);
    for (let j = 0; j < canh; j++) { const a = j / canh * TAU, q = c.clone().addScaledVector(ngang, Math.cos(a) * Math.max(0, r.x)).addScaledVector(dung, Math.sin(a) * Math.max(0, r.y)); pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < so; i++) for (let j = 0; j < canh; j++) { const a = i * canh + j, b = i * canh + (j + 1) % canh, c = a + canh, d = b + canh; idx.push(a, b, d, a, d, c); }
  return tinh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setIndex(idx));
}
const tinh = g => { g.computeVertexNormals(); return g; };
/* nặn một khối có sẵn: f(đỉnh) sửa toạ độ tại chỗ */
function nan(g, f) { const p = g.attributes.position, q = V(0, 0, 0); for (let i = 0; i < p.count; i++) { f(q.fromBufferAttribute(p, i)); p.setXYZ(i, q.x, q.y, q.z); } return tinh(g); }
/* khối cầu khép kín không đường nối (đỉnh trùng được gộp) để pháp tuyến mượt sau khi nặn */
const cau = (s, t) => { const g = new THREE.SphereGeometry(1, s, t); g.deleteAttribute('uv'); g.deleteAttribute('normal'); return mergeVertices(g, 1e-4); };
const muot = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* bộ xương: khai báo [tên, cha, điểm xoay trong toạ độ con vật]; phan(tên xương, khối, màu) */
function xuong(ds) {
  const bone = {}, so = {}, goc = {}, list = [];
  ds.forEach(([ten, cha, p], i) => { const b = new THREE.Bone(), q = V(...p); goc[ten] = q; b.position.copy(q); if (cha) { b.position.sub(goc[cha]); bone[cha].add(b); } bone[ten] = b; so[ten] = i; list.push(b); });
  const ro = [[], []];
  const phan = (ten, g, mau, lop = 0) => {
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    const n = g.attributes.position.count, c = new THREE.Color(), col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), P = g.attributes.position;
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      c.set(typeof mau === 'function' ? mau(x, y, z, i) : mau); col.set([c.r, c.g, c.b], i * 3);
      (typeof ten === 'function' ? ten(x, y, z) : [[ten, 1]]).forEach(([t, w], k) => { si[i * 4 + k] = so[t]; sw[i * 4 + k] = w; });     // chỗ nối hai xương thì pha, mặt không gãy
    }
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
  const LAM = 0x1669dd, DAM = 0x0b3a93, VANG = 0xffb414, DEN = 0x17131a, TRANG = 0xf4efe2, LUC = 0x1f9e6e;
  // thân liền đầu: một mặt, yếm vàng, lưng lam, trán lục
  const TRUC = [[0, .06, -.05, 0, 0], [0, .09, -.043, .056, .052], [0, .15, -.014, .1, .094], [0, .222, 0, .122, .116], [0, .29, .008, .108, .104], [0, .345, .018, .089, .089], [0, .402, .03, .103, .1], [0, .458, .03, .09, .09], [0, .502, .024, .056, .056], [0, .524, .02, 0, 0]];
  const song = y => { let i = 1; while (i < TRUC.length - 1 && TRUC[i][1] < y) i++; const a = TRUC[i - 1], b = TRUC[i], t = (y - a[1]) / (b[1] - a[1] || 1); return [a[2] + (b[2] - a[2]) * t, a[4] + (b[4] - a[4]) * t]; };
  const than = lien(TRUC, 17, 20).toNonIndexed(), M = than.attributes.position, giua = (i, k) => { const f = i - i % 3; return (M.array[f * 3 + k] + M.array[f * 3 + 3 + k] + M.array[f * 3 + 6 + k]) / 3; };     // tô theo từng mặt: yếm không lem sang lưng
  P((x, y) => { const d = muot(.315, .385, y); return [['dau', d], ['than', 1 - d]]; }, than, (px, py, pz, i) => {
    const x = giua(i, 0), y = giua(i, 1), z = giua(i, 2), goc = Math.atan2(Math.abs(x), z - song(y)[0]);      // góc quanh thân, 0 là chính diện
    if (y > .462 && goc < 1.27) return LUC;
    return goc < 1.27 && y > .085 && y < .39 ? VANG : LAM;
  });
  // cánh: một phiến dày giữa, nhọn đuôi, ôm sát sườn
  for (const [s, ten] of [[-1, 'canhT'], [1, 'canhP']]) P(ten, lien([[s * .082, .33, 0, 0, 0], [s * .112, .295, -.004, .026, .052], [s * .124, .215, -.018, .027, .08], [s * .11, .145, -.05, .018, .058], [s * .072, .085, -.094, .006, .022], [s * .05, .055, -.11, 0, 0]], 8, 10), (x, y) => y < .15 ? DAM : y < .2 ? 0x1052b8 : LAM);
  // mảng mặt trắng phẳng, mắt nhỏ có vành vàng nhạt
  for (const s of [-1, 1]) {
    const mang = (g, ra, y) => g.rotateY(s * .72).translate(s * (.064 + ra * .66), y, .1 + ra * .75);
    P('dau', mang(bau(.036, .034, .0065, 0, 0, 0, 10), 0, .43), TRANG);
    P('mat', mang(bau(.0175, .0175, .0045, 0, 0, 0, 10), .005, .436), 0xf2d878);
    P('mat', mang(bau(.0128, .0128, .0045, 0, 0, 0, 8), .0075, .436), DEN);
    P('mat', mang(bau(.0042, .0042, .003, s * .004, 0, 0, 5), .0115, .4418), 0xffffff);
  }
  // mỏ khoằm thuôn về mũi, hàm dưới nhỏ
  P('dau', lien([[0, .438, .095, 0, 0], [0, .442, .12, .031, .036], [0, .444, .156, .025, .03], [0, .424, .183, .016, .018], [0, .392, .182, .007, .008], [0, .372, .17, 0, 0]], 12, 10), DEN);
  P('dau', lien([[0, .402, .09, 0, 0], [0, .398, .12, .022, .016], [0, .386, .146, .012, .009], [0, .388, .158, 0, 0]], 5, 8), 0x4a4350);
  // đuôi ba lông dài
  [[0, LAM, .42, 0], [-.032, DAM, .34, -.13], [.032, DAM, .34, .13]].forEach(([x, mau, l, z]) => P('duoi', lien([[0, .02, 0, 0, 0], [0, -l * .15, 0, .028, .012], [0, -l * .6, 0, .022, .008], [0, -l, 0, 0, 0]], 6, 8).rotateZ(z).rotateX(.44).translate(x, .1, -.085), mau));
  for (const s of [-1, 1]) for (const z of [-.03, .03]) P('goc', ong([[s * .05, .075, 0], [s * .058, .024, z * .6], [s * .058, .012, z * 1.1]], .012, 4, 5), 0x6d6258);
  X.dung(nhom, VL({roughness: .48, envMapIntensity: .65}));
  // cọc đậu: đế, thân, thanh ngang, hai chén; tâm thanh ngang ở y = 0
  const coc = [new THREE.CylinderGeometry(.022, .028, 1.12, 8).translate(0, -.59, 0), new THREE.CylinderGeometry(.19, .23, .05, 16).translate(0, -1.135, 0), new THREE.TorusGeometry(.19, .016, 4, 18).rotateX(Math.PI / 2).translate(0, -1.11, 0),
    new THREE.CylinderGeometry(.02, .02, .5, 8).rotateZ(Math.PI / 2).translate(0, -.012, 0), bau(.032, .032, .032, -.26, -.012, 0, 6), bau(.032, .032, .032, .26, -.012, 0, 6), bau(.045, .03, .045, 0, -.05, 0, 7), new THREE.CylinderGeometry(.05, .032, .05, 10).translate(-.21, .03, 0)];
  const cocM = new THREE.Mesh(mergeGeometries(coc.map(g => { g.deleteAttribute('uv'); return g; })), VL({vertexColors: false, color: 0xe2ad55, roughness: .26, metalness: 1, envMapIntensity: 1.25})); cocM.userData.dyn = true; nhom.add(cocM);
  return {nhom, bone: X.bone};
}

/* mèo đen nằm ổ bánh mì: thân một mặt liền, đầu quay ra khách, đuôi vòng quanh người */
function meo(VL) {
  const nhom = new THREE.Group(), X = xuong([['goc', null, [0, 0, 0]], ['than', 'goc', [0, .02, 0]], ['dau', 'than', [.2, .25, .06]], ['mat', 'dau', [.22, .348, .217]], ['taiT', 'dau', [.145, .415, .105]], ['taiP', 'dau', [.295, .415, .105]], ['d1', 'goc', [-.3, .07, -.02]], ['d2', 'd1', [-.37, .05, .17]], ['d3', 'd2', [-.17, .045, .27]], ['tay', 'goc', [.238, .07, .095]]]), P = X.phan;     // tay: chân trước phải, nhãn dán giơ riêng
  const DEN = 0x070a1c, SANG = 0x171f42;                  // đen ánh lam; viền sáng lạnh thêm ở chất liệu bên dưới
  // lưng: hông nổi, hơi võng, vai nổi; đùi và bả vai đẩy ra mặt trước
  const than = lien([[-.35, .09, -.015, 0, 0], [-.325, .1, -.015, .092, .08], [-.26, .137, -.012, .146, .13], [-.17, .16, -.01, .17, .16], [-.06, .158, -.008, .17, .158], [.05, .161, .004, .164, .16], [.13, .172, .02, .146, .156], [.205, .185, .035, .104, .12], [.245, .19, .045, 0, 0]], 20, 18);
  const BUOU = [[-.2, .105, .16, .085, .036], [.1, .14, .16, .068, .042]];
  P('than', nan(than, q => {
    for (const [x, y, z, r, cao] of BUOU) { const d2 = (q.x - x) ** 2 + (q.y - y) ** 2 + (q.z - z) ** 2, k = cao * Math.exp(-d2 / (r * r)); q.x += (q.x - x) * k * 2; q.y += (q.y - y) * k * 3; q.z += Math.sign(z) * k; }
    if (q.y < .006) q.y = .006;                            // bụng phẳng trên nệm
  }), DEN);
  // chân: hai chân trước thò dưới cằm, một bàn chân sau lộ dưới đùi
  for (const [x, z, dx, dz, chan] of [[.152, .2, .14, 1, 'goc'], [.268, .162, .42, .9, 'tay']]) {
    const L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, q = (d, y) => [x + ux * d, y, z + uz * d];
    P(chan, lien([[...q(-.1, .075), 0, 0], [...q(-.055, .056), .052, .044], [...q(.004, .034), .044, .03], [...q(.034, .032), .042, .028], [...q(.05, .029), .028, .019], [...q(.055, .028), 0, 0]], 8, 8), DEN);
    for (const k of [-.012, .012]) P(chan, ong([[x + ux * .034 + uz * k, .0595, z + uz * .034 - ux * k], [x + ux * .051 + uz * k, .048, z + uz * .051 - ux * k]], .0016, 1, 3), 0x565c80);
  }
  P('goc', lien([[-.23, .045, .13, 0, 0], [-.19, .042, .17, .042, .036], [-.11, .032, .198, .033, .028], [-.082, .03, .2, .022, .019], [-.074, .03, .2, 0, 0]], 6, 8), DEN);
  // đầu: má phính, mõm nhỏ nhô ra
  const DC = V(.22, .335, .115), mom = (x, y) => Math.exp(-((x / .36) ** 2 + ((y + .4) / .25) ** 2));
  P('dau', nan(cau(18, 13), q => {
    const {x, y, z} = q, ma = 1 + .13 * Math.exp(-(((y + .3) / .3) ** 2));
    q.set(x * .122 * ma, y * .106, z * .104 + (z > 0 ? .042 * mom(x, y) : 0)).add(DC);
  }), (x, y, z) => z > .21 && y < .318 && Math.abs(x - .22) < .055 ? SANG : DEN);
  // tai tam giác có lòng tai
  for (const [s, ten] of [[-1, 'taiT'], [1, 'taiP']]) {
    const dat = g => g.rotateZ(-s * .3).rotateY(s * .22).translate(.22 + s * .07, .41, .11);
    P(ten, dat(lien([[0, 0, 0, .05, .026], [0, .038, -.003, .035, .016], [0, .072, -.003, .016, .008], [0, .104, 0, 0, 0]], 4, 8)), DEN);
    P(ten, dat(tinh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-.03, .014, .0255, .03, .014, .0255, .014, .05, .019, 0, .082, .0115, -.014, .05, .019], 3)).setIndex([0, 1, 2, 0, 2, 4, 4, 2, 3]))), (x, y) => 0xa4546e);
  }
  // vòng cổ và chuông
  P('dau', new THREE.TorusGeometry(.076, .0095, 4, 18).scale(1, .86, 1).rotateX(Math.PI / 2 + .2).translate(.22, .2475, .117), 0xe8b24c);
  P('dau', bau(.018, .02, .015, .22, .222, .187, 6), 0xf6c866);
  // mõm: hai gối ria nhô ra, mũi, miệng
  for (const s of [-1, 1]) P('dau', nan(cau(8, 6), q => q.set(q.x * .021, q.y * .0155, q.z * .014).add(V(.22 + s * .016, .2965, .2475))), SANG);
  P('dau', nan(cau(8, 6), q => q.set(q.x * .015 * (1 + q.y * .7), q.y * .0095, q.z * .008).add(V(.22, .309, .2565))), 0xc9687f);
  for (const s of [-1, 1]) P('dau', ong([[.22, .3, .263], [.22 + s * .008, .2885, .2625], [.22 + s * .022, .29, .2565]], .0017, 4, 3), 0x565c80);
  // mắt hổ phách lồi nhẹ, con ngươi dọc, đốm sáng; ria mảnh (lớp không bắt sáng)
  for (const s of [-1, 1]) {
    const x = .22 + s * .049, dat = g => g.rotateY(s * .34).translate(x, .348, .207);
    P('mat', dat(bau(.031, .027, .015, 0, 0, 0, 10)), (px, py, pz) => { const r = Math.hypot((px - x) / .031, (py - .348) / .027); return new THREE.Color(0xffd04a).lerp(new THREE.Color(0xa85a06), muot(.35, 1, r)).lerp(new THREE.Color(0x6a3600), muot(.352, .375, py) * .6); }, 1);
    P('mat', dat(bau(.0062, .0225, .004, 0, 0, .0139, 6)), 0x050305, 1);
    P('mat', bau(.0058, .0058, .003, x + .009 + s * .002, .359, .2262, 5), 0xffffff, 1);
    for (const [dy, cuoi] of [[.004, .022], [-.004, .002], [-.012, -.02]]) P('dau', ong([[.22 + s * .026, .299 + dy, .245], [.22 + s * .085, .3 + dy * 2, .243], [.22 + s * .15, .296 + cuoi, .212]], .0011, 4, 3), 0x8e9ac4, 1);
  }
  // đuôi một mặt, thuôn dần, vòng ra trước; ba xương pha nhau nên quẫy không gãy
  const duoi = [[-.29, .1, -.035, 0, 0], [-.345, .082, -.01, .05, .048], [-.402, .052, .075, .046, .042], [-.36, .044, .19, .042, .038], [-.24, .042, .258, .038, .035], [-.1, .042, .272, .033, .031], [.005, .045, .272, .027, .026], [.07, .062, .262, .019, .019], [.096, .078, .25, 0, 0]];
  P((x, y, z) => { if (x < -.33 && z < .16 || z < .1) { const b = muot(.04, .16, z); return [['d2', b], ['d1', 1 - b]]; } const b = muot(-.24, -.1, x); return [['d3', b], ['d2', 1 - b]]; }, lien(duoi, 18, 8), DEN);
  const long = VL({roughness: .63, envMapIntensity: .32});
  long.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.026, .048, .17) * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);'); };
  long.customProgramCacheKey = () => 'long-meo';
  X.dung(nhom, long, new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false}));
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
