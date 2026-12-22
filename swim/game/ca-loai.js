/* LUMA SWIM — dựng 8 loài cá từ tranh nét cao của Reef (fish/sprites/hd) và viền thân, vây đã tách (fish/game/ca-hinh.js, sinh bằng tools/lam_ca3d.py).
   Mũi ở -z, đuôi ở +z. Mỗi con 2 lệnh vẽ: thân kèm mắt lồi, màng vây. Đuôi có hai dáng: đứng (nhìn ngang, màn chờ) và xòe ngang rủ mép (nhìn từ sau lúc bơi), trộn bằng uXoe.
   Sơ đồ các tệp ở đầu swim.js; kế hoạch: docs/KE-HOACH-CA-SWIM.md. */
import * as THREE from 'three';
import { nuoc, them } from 'swim/nuoc';

const TAU = Math.PI * 2, kep = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, tron = (a, b, x) => { x = kep((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
/* dai: chiều dài cả đuôi · day: thêm bề dày thân · nga: đuôi ngả xuống · ru: hai mép rủ · rong: đuôi xòe rộng hơn tranh · han: chỉ xòe phần trong khoảng này tính từ trục (điểm tranh), để vây lưng dài không bị xoay theo
   mem: vây mềm · nguc: [x, y, cỡ] mượn vây bụng làm vây ngực cho loài mà tranh vẽ vây ngực dính vào thân · mau: màu tạm khi mất mạng, chưa có tranh */
const LOAI = {
  guppy: {dai: 1.95, day: 1.12, nga: .46, ru: .5, rong: 1, mem: 1.1, nguc: [585, 262, 1.15], mau: 0xff8a2a},
  goldfish: {dai: 1.8, day: 1.02, nga: .5, ru: .55, rong: 1.08, mem: 1.25, mau: 0xff7a1c},
  neon: {dai: 1.85, day: 1.15, nga: .34, ru: .3, rong: 1.15, mem: .6, nguc: [600, 262, .95], mau: 0x23b6ff},
  betta: {dai: 2.05, day: 1.15, nga: .5, ru: .6, rong: 1, mem: 1.5, nguc: [500, 252, .8], mau: 0x7a3fd6},
  angel: {dai: 1.5, day: 1.15, nga: .36, ru: .35, rong: 1.15, han: [62, 92], mem: .9, mau: 0xdfe4ee},
  koi: {dai: 2.05, day: 1.06, nga: .4, ru: .4, rong: 1.1, mem: .85, mau: 0xf4552e},
  discus: {dai: 1.45, day: 1.25, nga: .36, ru: .3, rong: 1.1, han: [78, 100], mem: .7, mau: 0x1fbfc4},
  arowana: {dai: 2.1, day: 1.12, nga: .36, ru: .35, rong: 1.25, han: [78, 104], mem: .7, mau: 0xc84a22}
};
LOAI.none = LOAI.guppy;
const ten = l => LOAI[l] && l !== 'none' ? l : 'guppy';

const tuyen = (p, x) => { let i = 1; while (i < p.length - 1 && p[i][0] < x) i++; const a = p[i - 1], b = p[i]; return mix(a[1], b[1], kep((x - a[0]) / (b[0] - a[0]))); };
const muot = (p, x) => (tuyen(p, x - 9) + 2 * tuyen(p, x) + tuyen(p, x + 9)) / 4;
/* hình một loài: dựng một lần, giữ lại dùng chung */
const khoHinh = {};
function hinh(l) {
  if (khoHinh[l]) return khoHinh[l];
  const h = window.REEF_HINH[l], D = LOAI[l], k = D.dai / (h.x1 - h.x0), bx0 = h.top[0][0], bx1 = h.top[h.top.length - 1][0], B = bx1 - bx0, xm = mix(bx0, bx1, .5), cy = (tuyen(h.top, xm) + tuyen(h.bot, xm)) / 2;
  const Z = x => (xm - x) * k + .06, Y = y => (cy - y) * k, uv = (x, y) => [x / h.w, y / h.h];
  const day = (x, r) => r * D.day * mix(h.day, Math.max(h.day, .5), kep((x - bx1 + B * .28) / (B * .28))) * Math.min(1, Math.pow(kep((x - bx0) / (B * .25)), .7) * .8 + .2);
  /* 1. thân */
  const p = [], n = [], t = [], id = [], NX = 44, NT = 24, vong = [];
  for (let i = 0; i <= NX; i++) { const q = i / NX, x = mix(bx1, bx0, q < .3 ? q * q / .6 + q * .5 : q), a = muot(h.top, x) + 1, b = muot(h.bot, x) - 1; vong.push([x, (a + b) / 2, Math.max(.5, (b - a) / 2)]); }
  for (let i = 0; i <= NX; i++) {
    const [x, y, r] = vong[i], a = vong[Math.max(0, i - 1)], b = vong[Math.min(NX, i + 1)], doc = kep((b[2] - a[2]) / Math.max(1, a[0] - b[0]), -.35, 1.2), dz = i === 0 ? r * .4 : i === NX ? 0 : day(x, r);      // vòng cuối khép lại thành mép đứng, nấp trong gốc đuôi
    for (let j = 0; j <= NT; j++) { const w = j / NT * TAU, c = Math.cos(w), s = Math.sin(w), e = Math.sign(s) * Math.pow(Math.abs(s), .86), ny = c / r, nx = s / Math.max(dz, r * .2), m = Math.hypot(nx, ny) || 1, q = Math.hypot(1, doc);
      p.push(e * dz * k, Y(y - c * r), Z(x)); n.push(nx / m / q, ny / m / q, -doc / q); t.push(...uv(x, y - c * r)); }
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  /* 2. mắt: vòm lồi khỏi má, dùng chính con mắt trong tranh */
  const be = (x, y) => { const a = muot(h.top, x), b = muot(h.bot, x), r = (b - a) / 2; return Math.pow(Math.max(.04, 1 - Math.pow((y - (a + b) / 2) / r, 2)), .43) * day(x, r); }, [ex, ey] = h.eye, R = h.mat * 1.08;
  for (const sx of [-1, 1]) { const g = p.length / 3, V = 5, G = 18;
    for (let i = 0; i <= V; i++) for (let j = 0; j <= G; j++) { const f = i / V * 1.45, w = j / G * TAU, d = Math.sin(f) / Math.sin(1.45), x = ex + Math.cos(w) * d * R, y = ey + Math.sin(w) * d * R;
      p.push(sx * (mix(be(ex, ey), be(x, y), d * .85) + (Math.cos(f) - .16) * R * .46) * k, Y(y), Z(x)); const m = Math.sin(f) * .8; n.push(sx * Math.sqrt(1 - m * m), -Math.sin(w) * m, -Math.cos(w) * m); t.push(...uv(x, y)); }
    for (let i = 0; i < V; i++) for (let j = 0; j < G; j++) { const a = g + i * (G + 1) + j, b = a + G + 1; if (sx > 0) id.push(a, a + 1, b, a + 1, b + 1, b); else id.push(a, b, a + 1, a + 1, b, b + 1); } }
  const than = new THREE.BufferGeometry(), at = (g, a, m, c) => g.setAttribute(a, new THREE.Float32BufferAttribute(m, c));
  at(than, 'position', p, 3); at(than, 'normal', n, 3); at(than, 'uv', t, 2); than.setIndex(id);
  /* 3. vây liền (đuôi, lưng, hậu môn) theo ô lưới của tranh. aX = chỗ của đỉnh khi đuôi xòe ngang, aW = phần được xòe */
  const vp = [], vx = [], vt = [], vm = [], vw = [], vc = [], vi = [], thay = new Map(), o = h.cell; let xa = 1, cao = 1;
  for (const [x, y] of h.cells) { if (x > h.tail && x < bx1) xa = Math.max(xa, tuyen(h.top, x) - y, y - tuyen(h.bot, x)); if (x < h.tail) cao = Math.max(cao, Math.abs(y - cy)); }
  const goc = (tuyen(h.top, h.tail) + tuyen(h.bot, h.tail)) / 2;                                // trục đuôi
  const dinh = (x, y) => { const key = x + ',' + y; if (thay.has(key)) return thay.get(key);
    const cx = kep(x, bx0, bx1), ng = Math.max(0, tuyen(h.top, cx) - y, y - tuyen(h.bot, cx)) / xa, sau = (h.tail - x) / (h.tail - h.x0), m = kep(x < h.tail ? Math.max(sau, ng * .9) : ng);
    const dy = (goc - y) * k, dz = Math.max(0, h.tail - x) * k, w = tron(0, .3, sau) * (D.han ? 1 - tron(D.han[0], D.han[1], Math.abs(y - goc)) : 1), rx = dy * D.rong, a = Math.abs(rx);
    vp.push(0, Y(y), Z(x)); vx.push(mix(0, rx, w), mix(Y(y), Y(goc) - dz * D.nga - Math.pow(a, 1.5) * D.ru, w), Z(x) - dz * .1 * w); vt.push(...uv(x, y)); vm.push(m); vw.push(w); vc.push(0); thay.set(key, vp.length / 3 - 1); return vp.length / 3 - 1; };
  for (const [x, y] of h.cells) { const a = dinh(x, y), b = dinh(x + o, y), c = dinh(x, y + o), d = dinh(x + o, y + o); vi.push(a, b, c, b, d, c); }
  const nLien = vi.length;
  /* 4. vây đôi: gốc bám mặt thân, cả bản vây quạt quanh gốc (aC = khoảng cách tới gốc, dấu là bên) */
  const doi = (f, x0, y0, c) => { y0 -= 7;                                                  // gốc vây cắm sâu vào thân một chút cho khỏi hở
    const [sx, sy, sw, sh] = f.src, [rx, ry] = f.root, G = 6, g0 = be(x0, y0);
    for (const s of [-1, 1]) { const g = vp.length / 3;
      for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const x = x0 + (sx + sw * i / G - rx) * c, y = y0 + (sy + sh * j / G - ry) * c, d = Math.hypot(x - x0, y - y0) * k, q = [s * g0 * .94 * k, Y(y), Z(x)]; vp.push(...q); vx.push(...q); vt.push(...uv(f.at[0] + sw * i / G, f.at[1] + sh * j / G)); vm.push(kep(d * 1.4)); vw.push(0); vc.push(s * d); }
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = g + j * (G + 1) + i, b = a + G + 1; vi.push(a, a + 1, b, a + 1, b + 1, b); } } };
  for (const f of Object.values(h.fins)) doi(f, ...f.root, 1);
  if (D.nguc && !h.fins.nguc) doi(h.fins.bung, ...D.nguc);
  const vay = new THREE.BufferGeometry(); at(vay, 'position', vx, 3); vay.setIndex(vi); vay.computeVertexNormals(); at(vay, 'aNX', Array.from(vay.attributes.normal.array), 3);
  at(vay, 'position', vp, 3); at(vay, 'normal', vp.map((_, i) => i % 3 ? 0 : 1), 3); at(vay, 'aX', vx, 3); at(vay, 'uv', vt, 2); at(vay, 'aM', vm, 1); at(vay, 'aW', vw, 1); at(vay, 'aC', vc, 1);
  const xep = ds => new THREE.BufferAttribute(new Uint16Array(ds), 1); vay.userData = {ngang: vay.index, sau: xep(vi.slice(nLien).concat(vi.slice(0, nLien)))};      // vây trong suốt phải vẽ từ xa tới gần: nhìn ngang thì vây đôi vẽ sau, nhìn từ sau thì đuôi vẽ sau
  return khoHinh[l] = {than, vay, mat: new THREE.Vector3(ex / h.w, ey / h.h, h.mat / h.w)};
}

/* tranh: tải một lần mỗi loài và màu; bạc và pha lê dùng tranh thường rồi đổi chất liệu */
const khoTranh = {}, nap = new THREE.TextureLoader();
function tranh(l, bien) {
  const k = l + '-' + (bien === 'gold' || bien === 'rainbow' ? bien : 'normal'); if (khoTranh[k]) return khoTranh[k];
  const e = khoTranh[k] = {xong: false, hong: false, doi: []}, het = hong => { e.xong = true; e.hong = hong; if (hong) delete khoTranh[k]; e.doi.splice(0).forEach(f => f()); };
  e.t = nap.load(new URL('../../fish/sprites/hd/' + k + '.webp', import.meta.url).href, () => het(false), undefined, () => het(true));
  e.t.flipY = false; e.t.colorSpace = THREE.SRGBColorSpace; e.t.anisotropy = 4; return e;
}
const napTruoc = ds => ds.forEach(([l, b]) => tranh(ten(l), b));

/* chuyển động bơi: sóng chạy từ đầu tới đuôi, rẽ thì thân uốn (đầu đi trước), màng vây trễ hơn thân, tăng tốc thì khép vây */
const caU = {uPha: {value: 0}, uBien: {value: .16}, uUon: {value: 0}, uKhep: {value: 0}, uDoc: {value: 0}, uXoe: {value: 1}};
const UON = `vec3 uonCa(vec3 q, float m) { float k = clamp((q.z + .7) / 1.4, 0., 1.9);
  q.x += sin(uPha - k * 3.6 - m * 1.2) * uBien * (.12 * (1. - k) * (1. - k) + .55 * k * k + m * .42) + uUon * (k - .25) * (k - .25) * sign(k - .25);
  q.y += sin(uPha * .5 - k * 2.2 - m * 1.6) * (.012 + .04 * m) + uDoc * k * k; return q; }
`;
// gon(): nếp gợn chạy từ gốc vây ra mép
const boi = (mat, u, vay, mem) => them(mat, 'boi2' + (vay ? 'v' + mem : 't'), sh => {
  Object.assign(sh.uniforms, u); const dau = 'uniform float uPha, uBien, uUon, uKhep, uDoc, uXoe;\n' + UON;
  if (!vay) { sh.vertexShader = dau + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = uonCa(transformed, 0.);'); return; }
  sh.vertexShader = dau + `attribute vec3 aX, aNX; attribute float aM, aW, aC;
    float gon(vec2 g, float m) { return m * ${mem.toFixed(2)} * (.05 * sin(uPha * .8 - g.y * 5.5 - abs(g.x) * 6.) + .02 * sin(uPha * .55 + g.x * 17. - g.y * 4.)); }
  ` + sh.vertexShader.replace('#include <beginnormal_vertex>', `
    float xo = uXoe * aW; vec3 vP = mix(position, aX, uXoe), n0 = normalize(mix(normal, aNX, xo) + 1e-4), tA = mix(vec3(0., 1., 0.), vec3(1., 0., 0.), xo);
    vec2 gg = position.yz; float r0 = gon(gg, aM), rA = (gon(gg + vec2(.02, 0.), aM) - r0) / .02, rB = (gon(gg + vec2(0., .02), aM) - r0) / .02;
    vP += n0 * r0; vec3 objectNormal = normalize(n0 - tA * rA - vec3(0., 0., 1.) * rB);
    if (aC != 0.) { float d = abs(aC), s = sign(aC), g = mix(.62, .95, uXoe) * (1. - uKhep * .7) + .3 * sin(uPha * .7 - d * 5.); vP.x += s * d * sin(g); vP.y += d * .32 * (1. - cos(g)); vP.z += d * .15 * uKhep; objectNormal = normalize(vec3(s * cos(g), sin(g) * .8, -.2)); }
    vP.x *= 1. - uKhep * .42 * xo; vP.y = mix(vP.y, position.y * .9, uKhep * .25 * aM * (1. - aW));`).replace('#include <begin_vertex>', 'vec3 transformed = uonCa(vP, aM);');
});
/* môi trường nước để vảy kim loại và pha lê có cái để phản chiếu */
let env = null;
function moiTruong(rd) {
  if (env) return env; const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), p = g.attributes.position, c = [], a = new THREE.Color(0x06324f), b = new THREE.Color(0x3fb6e0), t = new THREE.Color(0xffffff), m = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 10; m.copy(a).lerp(b, tron(-.6, .5, h)).lerp(t, tron(.62, .9, h)); if (h > .5) m.multiplyScalar(1 + tron(.6, 1, h) * 3); c.push(m.r, m.g, m.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
  for (const x of [-5, 5]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 9), new THREE.MeshBasicMaterial({color: new THREE.Color(5, 4.8, 4)})); q.position.set(x, 6, -2); q.lookAt(0, 0, 0); sc.add(q); }
  const pm = new THREE.PMREMGenerator(rd); env = pm.fromScene(sc, .03).texture; pm.dispose(); g.dispose(); return env;
}
/* biến dị: xam = bỏ màu gốc rồi nhuộm c; cau = ánh cầu vồng đổi theo góc nhìn; lap = vảy lấp lánh */
const CHAT = {
  normal: {}, silver: {c: 0xe8eef8, xam: .84, metal: .8, rough: .24, env: 1.1, vien: .8, lap: 1.3}, gold: {metal: .5, rough: .24, env: 1.1, vien: .6, lap: 1.8},
  crystal: {c: 0xaeeaff, xam: .74, metal: .15, rough: .06, env: 1.4, vien: 1.5, duc: .62, lap: 1.5}, rainbow: {metal: .3, rough: .22, env: .9, vien: .7, cau: .42, lap: 1.5}
};
function dungCa(loai, bien, rd) {
  const l = ten(loai), D = LOAI[l], V = CHAT[bien] || CHAT.normal, H = hinh(l), A = tranh(l, bien), U = {uMat: {value: H.mat}}, g = new THREE.Group(); for (const k in caU) U[k] = {value: caU[k].value};
  const so = x => x.toFixed(3), mau = new THREE.Color(V.c || 0xffffff).toArray().map(so).join(',');
  // đoạn cuối của thân: vảy là các ô so le, mỗi vảy bắt nắng một góc riêng khi cá uốn mình
  const chat = (m, than) => them(m, 'chat2' + (than ? 't' : 'v') + (bien in CHAT ? bien : 'normal'), sh => { sh.uniforms.uMat = U.uMat; sh.uniforms.uPha = U.uPha;
    sh.fragmentShader = 'uniform vec3 uMat; uniform float uPha; float lMat, lap; float bamCa(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        lMat = ${than ? 'smoothstep(uMat.z * 1.1, uMat.z * .9, length((vMapUv - uMat.xy) * vec2(1., .5)))' : '0.'}; vec3 goc = diffuseColor.rgb;
        ${V.xam ? `{ float l = dot(goc, vec3(.35, .5, .15)); diffuseColor.rgb = mix(goc, vec3(${than ? '.3 + l * .95' : '.5 + l * .75'}) * vec3(${mau}), ${so(V.xam)}); }` : ''}
        ${V.cau ? `{ float h = vMapUv.x * 1.6 + vMapUv.y * .9 + dot(normalize(vNormal), vec3(.4, .9, .2)) * .6; vec3 r = .55 + .45 * cos(6.2832 * (h + vec3(0., .33, .67))); diffuseColor.rgb = mix(diffuseColor.rgb, r * (.4 + dot(goc, vec3(.4))), ${so(V.cau)}); }` : ''}
        diffuseColor.rgb = mix(diffuseColor.rgb, goc, lMat);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .06, lMat);')
      .replace('#include <opaque_fragment>', than ? `{
        vec2 sc = vMapUv * vec2(74., 42.); sc.x += .5 * mod(floor(sc.y), 2.); vec2 fc = fract(sc) - .5; float s = pow(max(0., sin(bamCa(floor(sc)) * 6.28 + dot(normalize(vNormal), vec3(7., 5., 3.)) + uPha * .22)), 14.);
        outgoingLight += (diffuseColor.rgb * 1.3 + .06) * s * ${so((V.lap || 1) * .2)} * smoothstep(.62, .0, length(fc * vec2(.8, 1.3))) * smoothstep(uMat.x - uMat.z * 1.5, uMat.x - uMat.z * 3.2, vMapUv.x) * smoothstep(.02, .3, dot(goc, vec3(.33))); }
        #include <opaque_fragment>` : `${V.xam ? 'outgoingLight += diffuseColor.rgb * .34;' : ''}\n#include <opaque_fragment>`); });
  const ph = moiTruong(rd), than = new THREE.MeshStandardMaterial({map: A.t, bumpMap: A.t, bumpScale: 1.4, roughness: V.rough ?? .36, metalness: V.metal ?? .06, envMap: ph, envMapIntensity: V.env ?? .5, emissive: 0xffffff, emissiveMap: A.t, emissiveIntensity: V.xam ? 0 : .2});
  if (V.duc) { than.transparent = true; than.opacity = V.duc + .2; }
  const vay = new THREE.MeshStandardMaterial({map: A.t, roughness: .46, metalness: V.metal ? .2 : 0, envMap: ph, envMapIntensity: .45, side: THREE.DoubleSide, transparent: true, depthWrite: false, alphaTest: .03, opacity: .96, emissive: 0xffffff, emissiveMap: A.t, emissiveIntensity: V.xam ? 0 : .3}); vay.forceSinglePass = true;
  const ms = [[H.than, nuoc(boi(chat(than, true), U), {cau: .5, vien: V.vien ?? .26, mu: 2.8})], [H.vay, nuoc(boi(chat(vay, false), U, true, D.mem), {cau: .35, vien: 0})]];
  ms.forEach(([h, m], i) => { const o = new THREE.Mesh(h, m); o.frustumCulled = false; o.renderOrder = 2 + i; g.add(o); if (i) o.onBeforeRender = () => { h.index = U.uXoe.value > .5 ? h.userData.sau : h.userData.ngang; }; });
  const hien = () => { if (A.hong) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 2; x.globalAlpha = .6; x.fillStyle = '#' + D.mau.toString(16).padStart(6, '0'); x.fillRect(0, 0, 2, 2); A.t.image = c; A.t.needsUpdate = true; } g.visible = true; };      // mất mạng, chưa có tranh: cá trơn một màu, vẫn chơi được; lần dựng sau tải lại
  if (!A.xong) { g.visible = false; A.doi.push(hien); }
  g.userData = {U, bo() { for (const o of g.children) o.material.dispose(); }}; return g;
}
export { dungCa, napTruoc, LOAI, CHAT, caU };
