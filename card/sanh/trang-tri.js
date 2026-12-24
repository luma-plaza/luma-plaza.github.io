/* LUMA CARD — đồ trang trí Sảnh 3D theo sự kiện (lịch ở core/sukien.js). Chỉ tải khi sự kiện đang chạy.
 * treo({scene, env, kieu, Z_BACK}) → {khu, buoc(giây, yên, sáng), bo()}. khu: món chạm được để mở trang sự kiện, null nếu chỉ trang trí.
 * Kiểu mới: thêm một hàm vào KIEU. Khối tĩnh gộp qua taoKho nên mỗi kiểu chỉ vài lệnh vẽ. */
import * as THREE from 'three';
import { TAU, rng, anhVe, quang, tru, cau, ong, hop, tien, vong, taoKho } from '../../sanh3d/do-vat.js?v=15';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- pháo hoa: mọi chùm nằm trong một lưới điểm, vị trí tính trong shader ---------- */
function phaoHoa(scene, Z_BACK, soChum = 7) {
  const TIA = 96, VET = 8, N = soChum * (TIA * VET + 1), rd = rng(2027);
  const huong = new Float32Array(N * 3), chum = new Float32Array(N), tre = new Float32Array(N); let i = 0;
  for (let c = 0; c < soChum; c++) {
    chum[i] = c; tre[i] = -1; i++;                                                   // điểm loé giữa chùm
    for (let k = 0; k < TIA; k++) {
      const y = 1 - 2 * (k + .5) / TIA, r = Math.sqrt(1 - y * y), a = k * 2.39996 + c, q = .82 + rd() * .3;
      for (let v = 0; v < VET; v++) { huong.set([Math.cos(a) * r * q, y * q, Math.sin(a) * r * q * .6], i * 3); chum[i] = c; tre[i] = v; i++; }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(huong, 3)); g.setAttribute('aC', new THREE.BufferAttribute(chum, 1)); g.setAttribute('aT', new THREE.BufferAttribute(tre, 1));
  const tam = Array.from({length: soChum}, () => new THREE.Vector4(0, -99, 0, 1)), mau = Array.from({length: soChum}, () => new THREE.Color()), tuoi = new Float32Array(soChum).fill(9);
  const MAU = [0xffc860, 0xff6a8c, 0x7fb8ff, 0xfff0c0, 0xc58cff, 0x6ff0c8];
  const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: {uTam: {value: tam}, uMau: {value: mau}, uTuoi: {value: tuoi}, uCo: {value: 900}},
    vertexShader: `attribute float aC, aT; uniform vec4 uTam[${soChum}]; uniform vec3 uMau[${soChum}]; uniform float uTuoi[${soChum}]; uniform float uCo; varying vec3 vM;
      void main(){ int c = int(aC + .5); vec4 q = uTam[c]; float t0 = uTuoi[c], loe = step(aT, -.5), t = max(0., t0 - max(aT, 0.) * .024);
        vec3 p = q.xyz + position * q.w * (1. - exp(-2.6 * t)) - vec3(0., .16 * t * t, 0.);
        float song = step(t0, 2.4) * step(0., t0), mo = pow(max(0., 1. - t0 / 2.4), 1.4), nhay = .75 + .25 * sin(t0 * 30. + position.x * 40.);
        vM = song * mix(mix(uMau[c], vec3(1., .95, .8), .35 * exp(-3. * t0)) * mo * nhay * (1. - max(aT, 0.) * .11), uMau[c] * .5 * exp(-7. * t0), loe);
        vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = song * uCo * mix(.064 - .005 * max(aT, 0.), 2.6, loe) / -e.z; }`,
    fragmentShader: `varying vec3 vM; void main(){ float d = length(gl_PointCoord - .5) * 2., a = max(0., 1. - d); gl_FragColor = vec4(vM * (a * a * 1.6), 1.);
      #include <colorspace_fragment>
    }`});
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.userData.dyn = true; o.renderOrder = 5; scene.add(o);
  // bảy ô chia đều hai bên và trên cao, chùm sau không nổ đè chùm trước
  const O = [[-1.9, 6.0], [1.9, 6.3], [-.5, 6.7], [1.0, 5.4], [-2.6, 5.0], [2.6, 5.1], [.2, 5.8]];
  const hen = O.map((_, k) => k * .3 + .1); let truoc = 0, luot = 0;
  const no = c => { const k = O[c % O.length]; tam[c].set(k[0] + (Math.random() - .5) * .9, k[1] + (Math.random() - .5) * .7, Z_BACK + 1.2 + Math.random() * 2.2, 1.05 + Math.random() * .75); mau[c].set(MAU[(luot++ * 5 + c) % MAU.length]); };
  o.onBeforeRender = r => { const t = r.getRenderTarget(); m.uniforms.uCo.value = t ? t.height : r.domElement.height; };
  for (let c = 0; c < soChum; c++) no(c);
  return {khu: null, buoc(tt, yen) {
    if (yen) { for (let c = 0; c < soChum; c++) tuoi[c] = c < 3 ? .55 + c * .12 : 9; return; }      // giảm chuyển động: ba chùm đứng yên
    const dt = Math.min(.1, Math.max(0, tt - truoc)); truoc = tt;
    for (let c = 0; c < soChum; c++) { if (hen[c] > 0) { hen[c] -= dt; tuoi[c] = 9; if (hen[c] <= 0) { no(c); tuoi[c] = 0; } } else { tuoi[c] += dt; if (tuoi[c] > 2.4) hen[c] = .15 + Math.random() * .9; } }
  }, bo() { scene.remove(o); g.dispose(); m.dispose(); }};
}

/* ---------- Tết: cây đào treo lì xì ở góc trước bên trái (lối vào sự kiện), đèn lồng dọc hai vách, cánh đào rơi ---------- */
function tet(scene, env) {
  const VL = o => new THREE.MeshStandardMaterial(Object.assign({color: 0xffffff, vertexColors: true, envMap: env, metalness: 0}, o));
  const vat = {nham: VL({roughness: .75, envMapIntensity: .6}), bong: VL({roughness: .22, envMapIntensity: .95}), vang: VL({color: 0xf3bf66, roughness: .23, metalness: 1, envMapIntensity: 1.3}), den: new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false})};
  const rd = rng(88), goc = new THREE.Group(); scene.add(goc);
  const khu = {id: 'sukien', x: -2.2, z: 5.5, pos: V(-2.2, 0, 5.5), cham: [1.6, .75], nhan: [.05, .05, .62]};

  const cay = new THREE.Group(); cay.position.copy(khu.pos); goc.add(cay);
  { const k = taoKho(), A = (vl, g, m) => k.them(vl, g, 0, m, null, null);
    A('bong', tien([[0, 0], [.2, 0], [.27, .06], [.33, .2], [.31, .32], [.26, .38], [.29, .43], [.24, .43], [0, .4]], 32), 0xa8182a); A('vang', vong(.275, .018, .43, 32)); A('vang', vong(.225, .016, .03, 32)); A('vang', vong(.325, .012, .22, 32));
    const than = (p, r) => A('nham', ong(p, r, 14), 0x4a2a20), canh = [];
    than([V(0, .38, 0), V(.05, .62, .02), V(-.03, .84, 0), V(.02, 1.05, 0)], .042);
    for (const [a, y, l, len] of [[.3, .66, .5, .34], [2.7, .72, .52, .36], [1.5, .8, .4, .4], [4.4, .78, .42, .36], [5.6, .92, .4, .34], [3.4, .96, .36, .38], [.9, 1.0, .3, .4], [2.1, 1.02, .22, .46]]) {
      const c = Math.cos(a), s = Math.sin(a) * .7, d = V(c * l, y + len, s * l); than([V(0, y, 0), V(c * l * .5, y + len * .35, s * l * .5), d], .018); canh.push([V(0, y, 0), d]); }
    const HOA = [0xff8fb0, 0xff6f9a, 0xffb3c8, 0xff7fa6, 0xffd05a];
    for (let i = 0; i < 150; i++) { const [p, q] = canh[i % canh.length], t = .35 + rd() * .75, e = p.clone().lerp(q, t).add(V((rd() - .5) * .22, (rd() - .3) * .2 + Math.sin(t * 3) * .02, (rd() - .5) * .2)), r = .03 + rd() * .032; A('nham', cau(r, 0, 0, 0, 6).scale(1, .72, 1).rotateX(rd() * 3).translate(e.x, e.y, e.z), HOA[rd() < .1 ? 4 : Math.floor(rd() * 4)]); }
    canh.forEach(([, q], i) => { const y = q.y - .2 - (i % 3) * .05, x = q.x * .92, z = q.z * .9 + .1; A('vang', tru(.004, .004, .14, x, y + .15, z, 5)); A('bong', hop(.105, .17, .016, .006, x, y, z, 1), 0xd01f30); A('vang', cau(.024, 0, 0, 0, 8).scale(1, 1, .4).translate(x, y + .01, z + .01)); });
    k.nuong(vat, cay); }

  const dai = [];                                                     // mỗi đèn lồng một nhóm để đung đưa
  const VI = [[-3.05, 5.2, -2.2, .7], [3.05, 5.2, -2.2, .7], [-3.05, 4.2, -2.2, .95], [3.05, 4.2, -2.2, .95]];
  VI.forEach(([x, y, z, co], i) => {
    const g = new THREE.Group(), k = taoKho(), A = (vl, q, m) => k.them(vl, q, 0, m, null, null); g.position.set(x, y + .9, z); g.scale.setScalar(co);
    A('vang', tru(.006, .006, 1.4, 0, .05, 0, 5)); A('den', tien([[.12, -1.12], [.27, -1.02], [.34, -.86], [.27, -.7], [.12, -.6]], 20), 0xe0301f); A('den', tien([[.0, -1.13], [.12, -1.125]], 20), 0xffc060);
    for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, c = Math.cos(a), s = Math.sin(a); A('vang', ong([V(c * .125, -1.12, s * .125), V(c * .278, -1.02, s * .278), V(c * .348, -.86, s * .348), V(c * .278, -.7, s * .278), V(c * .125, -.6, s * .125)], .007, 10)); }
    A('vang', tru(.13, .13, .05, 0, -.59, 0, 20)); A('vang', tru(.13, .13, .05, 0, -1.14, 0, 20)); A('nham', tru(.018, .035, .3, 0, -1.34, 0, 8), 0xe8b24a); A('vang', cau(.032, 0, -1.19, 0, 8));
    k.nuong(vat, g); goc.add(g); dai.push([g, i * 1.7]);
  });
  const mQ = new THREE.MeshBasicMaterial({map: anhVe(64, 64, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); quang(x, 32, 32, 32, '255,96,48', .5); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false});
  const q = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.9, 1.9).rotateX(-.55), mQ, VI.length); VI.forEach(([x, y, z], i) => q.setMatrixAt(i, new THREE.Matrix4().setPosition(x, y, z + .1))); goc.add(q);

  const SO = 26, canh = new THREE.InstancedMesh(new THREE.CircleGeometry(.05, 6).scale(1, .7, 1), new THREE.MeshBasicMaterial({color: 0xffa3bd, side: THREE.DoubleSide, toneMapped: false}), SO), hat = Array.from({length: SO}, () => [(rd() - .5) * 6.6, rd() * 6, -8 + rd() * 14, rd() * TAU, .28 + rd() * .25]);
  canh.frustumCulled = false; goc.add(canh); const m4 = new THREE.Matrix4(), e = new THREE.Euler(), qt = new THREE.Quaternion(), p = V(0, 0, 0), mot = V(1, 1, 1);
  goc.traverse(o => { o.userData.dyn = true; });
  let co = 1; return {khu, buoc(tt, yen, sang) {
    co += ((sang ? 1.08 : 1) - co) * .3; cay.scale.setScalar(co);
    const t = yen ? 0 : tt; dai.forEach(([g, f]) => { g.rotation.z = yen ? 0 : Math.sin(t * .9 + f) * .035; });
    hat.forEach((h, i) => { const y = ((h[1] - t * h[4]) % 6 + 6) % 6; p.set(h[0] + Math.sin(t * .8 + h[3]) * .3, y + .05, h[2] + Math.cos(t * .6 + h[3]) * .2); e.set(t * 1.1 + h[3], t * .7, t * .9 + h[3]); canh.setMatrixAt(i, m4.compose(p, qt.setFromEuler(e), mot)); }); canh.instanceMatrix.needsUpdate = true;
  }, bo() { scene.remove(goc); goc.traverse(o => { if (o.geometry) o.geometry.dispose(); }); Object.values(vat).forEach(x => x.dispose()); mQ.map.dispose(); mQ.dispose(); canh.material.dispose(); }};
}

const KIEU = {phaohoa: o => phaoHoa(o.scene, o.Z_BACK), tet: o => tet(o.scene, o.env)};
export const treo = o => KIEU[o.kieu] ? KIEU[o.kieu](o) : null;
