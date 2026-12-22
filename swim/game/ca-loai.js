/* LUMA SWIM — dựng thân 8 loài cá bằng mã, thiết kế để đẹp khi nhìn từ sau lưng. Màu và dáng theo tranh ở Hồ Cá (fish/sprites). Sơ đồ các tệp ở đầu swim.js.
   Mũi ở -z, đuôi ở +z. Mỗi con 3 lệnh vẽ: thân (ảnh vẽ bằng mã), màng vây (ảnh có tia vây), mắt. */
import * as THREE from 'three';
import { N, nuoc, them } from 'swim/nuoc';

const kep = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, tron = (a, b, x) => { x = kep((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const hex = h => [h >> 16 & 255, h >> 8 & 255, h & 255], pha = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], nhan = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const bam = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const nhieu = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = tron(0, 1, x - i), g = tron(0, 1, y - j); return mix(mix(bam(i, j), bam(i + 1, j), f), mix(bam(i, j + 1), bam(i + 1, j + 1), f), g); };
const may = (x, y) => nhieu(x, y) * .55 + nhieu(x * 2.1 + 7, y * 2.1) * .3 + nhieu(x * 4.3, y * 4.3 + 3) * .15;
function cong(pts, s) {                                       // đường cong mượt qua các điểm cách đều, s 0..1
  const n = pts.length - 1, f = kep(s) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, p = k => pts[kep(k, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
  return Math.max(0, .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t));
}
const vay = (s, v, ns, na) => { const a = s * ns, r = Math.floor(a), b = v * na + (r % 2) * .5, fx = a - r, fy = b - Math.floor(b) - .5, d = Math.hypot(fx, fy * 1.75); return 1.03 + .1 * (1 - fx) * tron(.95, .7, d) - .24 * tron(.7, 1.02, d); };
const tia = (u, v, n) => { const a = Math.abs(v * n - Math.floor(v * n) - .5) * 2, b = Math.abs(v * n * 2 - Math.floor(v * n * 2) - .5) * 2; return Math.max(tron(.62, 1, a), tron(.45, .75, u) * tron(.7, 1, b) * .8); };   // tia vây, tách đôi về phía mép

/* Một màng vây: gốc(v), hướng(v), dài(v), cong (cộng thêm theo u²); o = nửa ảnh dùng (0 đuôi, 1 vây khác) */
function mang(ra, {goc, huong, dai, cong: cg = [0, 0, 0], nu = 9, nv = 14, o = 1, tre = 1}) {
  const b0 = ra.p.length / 3;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv, g = goc(v), h = huong(v), l = dai(v), m = Math.hypot(...h) || 1;
    for (let k = 0; k < 3; k++) ra.p.push(g[k] + h[k] / m * l * u + cg[k] * u * u);
    ra.uv.push((o + .02 + u * .96) / 2, .01 + v * .98); ra.a.push(u * tre);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b0 + i * (nv + 1) + j; ra.i.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); }
}
/* Đuôi một tấm xòe ngang, vồng lên giữa và rủ hai bên như tà áo: nhìn từ sau-trên thấy trọn bản đuôi. goc = nửa góc xòe, ru = độ rủ hai mép, ngua = hướng lên (+) hay rủ xuống (-); rủ xuống thì bản đuôi quay về phía máy quay, che = khoét giữa thành hai thùy */
function duoi(ra, {z, r = .06, dai, goc = 1.15, ru = .3, ngua = -.62, che = 0, mep = 0, tran = 0, y = 0, tre = 1, nu = 10, nv = 28}) {
  mang(ra, {o: 0, tre, nu, nv, goc: v => { const t = (v - .5) * 2; return [t * r * .7, y + r * (.5 - t * t) * .8, z - .03]; },
    huong: v => { const t = (v - .5) * 2, a = t * goc; return [Math.sin(a), ngua - ru * Math.pow(Math.abs(t), 1.5), Math.cos(a)]; },
    dai: v => { const t = Math.abs(v - .5) * 2; return dai * (1 - che * Math.pow(1 - t, 1.25) + mep * Math.sin(v * 52) * .5) * (1 - .16 * Math.pow(t, 7)); }, cong: [0, -tran, 0]});
}
function lung(ra, L, {s0, s1, cao, nghieng = .5, nhon = .6, tran = 0, nv = 16, duoi: d = false}) {  // vây lưng (hoặc vây hậu môn khi duoi=true)
  mang(ra, {nv, goc: v => { const s = mix(s0, s1, v), k = d ? -cong(L.b, s) * .93 : cong(L.t, s) * .93; return [0, k + L.yc(s), L.z(s)]; }, huong: v => [Math.sin(v * 9) * .05, d ? -1 : 1, nghieng + v * .35], dai: v => cao * Math.pow(Math.sin(Math.PI * kep(Math.pow(v, nhon) * .93 + .05)), .7), cong: [0, 0, tran]});
}
function doi(ra, L, {s, th, dai, rong, ngang = 1, ha = .35, sau = .8, tran = 0, nv = 9}) {         // cặp vây ngực / vây bụng
  for (const sx of [-1, 1]) { const a = th * Math.PI, w = cong(L.w, s), k = Math.cos(a) > 0 ? cong(L.t, s) : cong(L.b, s), g = [sx * w * Math.sin(a) * .9, k * Math.cos(a) * .9 + L.yc(s), L.z(s)];
    mang(ra, {nv, nu: 8, goc: v => [g[0], g[1], g[2] + (v - .5) * .07], huong: v => [sx * ngang, -ha + (v - .5) * -.25, sau * (v - .1) * rong * 2.2 + .15], dai: v => dai * Math.pow(Math.sin(Math.PI * (.12 + v * .8)), .6), cong: [0, -tran, 0]}); }
}

const DEN = [18, 14, 20], TRANG = [255, 250, 244];
/* w/t/b: nửa bề ngang, chiều cao lưng, chiều sâu bụng tại 7 chỗ từ mũi tới cuống đuôi. than(s, th, v): màu thân, th 0 = sống lưng, 1 = bụng. mang(u, v, k): màu vây [r,g,b,độ đục] k 0 đuôi, 1 vây khác */
const LOAI = {
  guppy: {dai: 1.3, w: [.03, .13, .18, .17, .13, .085, .055], t: [.02, .14, .2, .19, .15, .1, .075], b: [.02, .12, .19, .19, .14, .09, .07], mat: [.13, .3, .05],
    than(s, th, v) { let c = pha(hex(0xff8a2a), hex(0xffc76a), tron(.45, 1, th)); c = pha(c, hex(0x35b9c9), tron(.3, .5, s) * tron(.85, .6, s) * tron(.2, .5, th) * tron(.95, .6, th) * .75); c = pha(c, hex(0x9a3fd0), tron(.5, .62, s) * tron(.8, .66, s) * tron(.35, .6, th) * .5); c = pha(c, hex(0xe0430f), tron(.35, 0, th) * .75); return nhan(c, vay(s, v, 42, 34)); },
    mang(u, v, k) { const n = k ? 7 : 13, a = u * (k ? 3.4 : 6.2), r = Math.floor(a), b = v * n + (r % 2) * .5, d = Math.hypot((a - r - .5) * .95, b - Math.floor(b) - .5), sp = tron(.36, .26, d) * tron(.12, .26, u) * tron(1, .9, u); let c = pha(hex(0xff7a12), hex(0xffc23e), tron(.1, .95, u)); c = pha(c, [66, 18, 22], sp); return [...c, mix(.9, 1, sp)]; },
    dung(L, R) { duoi(R, {z: L.z(1), r: .075, dai: .62, goc: 1.12, ru: .12, mep: .03, tran: .04}); lung(R, L, {s0: .42, s1: .74, cao: .38, nghieng: .9, tran: .12}); doi(R, L, {s: .33, th: .62, dai: .3, rong: .5, ha: .3}); lung(R, L, {s0: .58, s1: .8, cao: .2, nghieng: .8, duoi: true}); }},
  goldfish: {dai: 1.12, w: [.05, .22, .31, .32, .24, .13, .07], t: [.04, .22, .33, .34, .25, .14, .08], b: [.04, .2, .31, .34, .24, .12, .07], mat: [.15, .3, .07],
    than(s, th, v) { const m = may(s * 5 + 3, v * 5), t = tron(.46, .56, m + tron(.7, 1, th) * .18 - tron(.3, 0, s) * .25); return nhan(pha(pha(hex(0xff5a08), hex(0xff9a2a), th), TRANG, t), vay(s, v, 27, 30)); },
    mang(u, v, k) { const c = pha(hex(0xff7416), TRANG, tron(k ? .15 : .1, k ? .8 : .62, u + may(v * 5, u * 2) * .25)); return [...c, mix(.94, .72, u)]; },
    dung(L, R) { duoi(R, {z: L.z(1), r: .08, dai: .8, goc: 1.3, ru: .3, che: .36, tran: .16, tre: 1.25}); duoi(R, {z: L.z(1) - .02, r: .06, dai: .72, goc: .8, ru: .5, ngua: -1.05, che: .4, tran: .1, tre: 1.2}); lung(R, L, {s0: .3, s1: .74, cao: .4, nghieng: .55, nhon: .5, tran: .12}); doi(R, L, {s: .32, th: .66, dai: .3, rong: .6}); doi(R, L, {s: .58, th: .86, dai: .3, rong: .6, ha: .7}); }},
  neon: {dai: 1.35, w: [.025, .11, .15, .15, .125, .085, .045], t: [.02, .13, .18, .18, .14, .09, .06], b: [.02, .12, .18, .18, .13, .08, .055], mat: [.12, .34, .06], sang: 1,
    than(s, th, v) { let c = pha(hex(0x0d2f5e), hex(0x18508c), th * 3); const x = tron(.1, .2, th) * tron(.5, .4, th); c = pha(c, hex(0x23e6ff), x); c = pha(c, hex(0x9ffcff), tron(.22, .28, th) * tron(.38, .32, th) * .8); const d = tron(.44, .54, th) * tron(.34, .5, s); c = pha(c, hex(0xff1f2e), d); c = pha(c, [225, 238, 248], tron(.5, .62, th) * tron(.5, .34, s)); return nhan(c, vay(s, v, 44, 36) * .5 + .5); },
    mang(u, v, k) { const c = k ? pha([190, 226, 255], [235, 250, 255], u) : pha(hex(0xff2a38), [220, 240, 255], tron(.12, .62, u)); return [...c, mix(.85, .5, u)]; },
    dung(L, R) { duoi(R, {z: L.z(1), r: .06, dai: .56, goc: 1.0, ru: .25, che: .5}); lung(R, L, {s0: .44, s1: .62, cao: .3, nghieng: .75}); doi(R, L, {s: .32, th: .62, dai: .26, rong: .4}); lung(R, L, {s0: .56, s1: .82, cao: .17, nghieng: .7, duoi: true}); }},
  betta: {dai: 1.3, w: [.03, .12, .165, .16, .13, .1, .07], t: [.02, .14, .19, .19, .16, .12, .09], b: [.02, .13, .19, .19, .15, .11, .085], mat: [.13, .32, .055],
    than(s, th, v) { let c = pha(hex(0x3b2a9c), hex(0x7a3fd6), tron(.1, .9, th)); c = pha(c, hex(0x4b8cff), vay(s, v, 42, 36) > 1.08 ? .55 : 0); c = pha(c, [40, 24, 80], tron(.2, .02, s) * .7); return nhan(c, vay(s, v, 42, 36)); },
    mang(u, v, k) { const m = may(v * 9, u * 2.2); let c = pha(hex(0x4a1fb4), hex(0xc03ae0), tron(.1, .9, u * .7 + m * .45)); c = pha(c, hex(0xff5ac8), tron(.72, 1, u) * .65); c = pha(c, hex(0x5a7bff), tron(.6, .8, m) * .4); return [...c, mix(.97, .8, u)]; },
    dung(L, R) { duoi(R, {z: L.z(1), r: .09, dai: .9, goc: 1.45, ru: .3, mep: .13, tran: .24, tre: 1.3, nv: 30}); duoi(R, {z: L.z(1) - .02, r: .07, dai: .95, goc: 1.0, ru: .5, ngua: -1.1, mep: .16, tran: .12, tre: 1.4, nv: 26}); lung(R, L, {s0: .34, s1: .84, cao: .56, nghieng: .85, tran: .22, nv: 22}); lung(R, L, {s0: .4, s1: .94, cao: .46, nghieng: .9, tran: .2, duoi: true}); doi(R, L, {s: .32, th: .6, dai: .28, rong: .5}); }},
  angel: {dai: 1.02, w: [.03, .1, .135, .14, .115, .08, .045], t: [.03, .24, .42, .5, .42, .22, .09], b: [.03, .2, .38, .48, .4, .2, .08], mat: [.16, .3, .06],
    than(s, th, v) { let c = pha([206, 212, 224], [246, 248, 252], tron(.1, .7, th)); for (const [m, r] of [[.17, .035], [.42, .055], [.7, .05], [.97, .04]]) c = pha(c, [26, 24, 40], tron(r + .03, r - .01, Math.abs(s - m + Math.sin(th * 4) * .015))); c = pha(c, hex(0xe9b44a), tron(.3, .04, th) * tron(.34, .1, s) * .6); return nhan(c, vay(s, v, 38, 52) * .55 + .45); },
    mang(u, v, k) { const b = k ? tron(.1, .06, Math.abs(v - .42)) : tron(.06, .03, Math.abs(u - .35)) * .7; return [...pha(pha([214, 222, 236], [250, 252, 255], u), [34, 32, 52], b), mix(.92, .62, u)]; },
    dung(L, R) { duoi(R, {z: L.z(1), r: .08, dai: .62, goc: .95, ru: .25, che: .22}); for (const d of [false, true]) mang(R, {nv: 14, nu: 12, tre: 1.1, goc: v => { const s = mix(.44, .92, v), k = d ? -cong(L.b, s) : cong(L.t, s); return [0, k * .93, L.z(s)]; }, huong: v => [0, d ? -1 : 1, .7 + v * .5], dai: v => .95 * Math.pow(1 - v, 1.5) + .16, cong: [0, d ? -.02 : .02, .5]});
      for (const sx of [-1, 1]) mang(R, {nv: 3, nu: 12, tre: 1.6, goc: v => [sx * .05, -.34, L.z(.36) + v * .03], huong: v => [sx * .4, -.6, 1 + v * .05], dai: () => .95, cong: [sx * .12, -.1, .25]}); doi(R, L, {s: .36, th: .58, dai: .26, rong: .4}); }},
  koi: {dai: 1.5, w: [.055, .17, .22, .225, .185, .12, .065], t: [.04, .16, .22, .22, .18, .12, .08], b: [.04, .14, .19, .19, .15, .1, .07], mat: [.13, .3, .045],
    than(s, th, v) { const w = v < .5 ? v : v - 1, m = may(s * 4.6 + 1.3, w * 5 + 9) + (th < .5 ? .1 : -.16) + (s < .17 && s > .05 ? .1 : 0), t = tron(.5, .54, m); let c = pha([252, 248, 242], hex(0xe8230f), t); c = pha(c, DEN, tron(.7, .73, may(s * 9 + 40, w * 9)) * tron(.5, .3, th)); return nhan(c, s < .2 ? 1 : vay(s, v, 38, 34)); },
    mang(u, v, k) { const c = pha(hex(0xf0351a), TRANG, k ? tron(0, .28, u) : tron(.1, .5, u + may(v * 4, 2) * .2 - .1)); return [...c, mix(.96, .74, u)]; },
    dung(L, R) { duoi(R, {z: L.z(1), r: .075, dai: .68, goc: 1.0, ru: .25, che: .4}); lung(R, L, {s0: .36, s1: .7, cao: .3, nghieng: .7, nhon: .45}); doi(R, L, {s: .27, th: .66, dai: .46, rong: .62, ha: .12, sau: .7}); doi(R, L, {s: .56, th: .8, dai: .3, rong: .5, ha: .3}); rau(R, L, .05); }},
  discus: {dai: 1.05, w: [.04, .13, .17, .175, .15, .1, .05], t: [.04, .3, .45, .49, .42, .25, .1], b: [.04, .26, .42, .47, .4, .23, .09], mat: [.17, .32, .06],
    than(s, th, v) { const f = Math.sin((th * 15 + Math.sin(s * 7 + th * 2) * .9 + may(s * 4, th * 4) * 1.6) * 1.9), t = tron(-.15, .25, f); let c = pha(hex(0xb4531c), hex(0x18d3cf), t); c = pha(c, hex(0x0a7fa6), t * tron(.4, 0, th) * .5); c = pha(c, hex(0xf0a030), tron(.2, .05, s) * .6); return nhan(c, vay(s, v, 44, 56) * .4 + .6); },
    mang(u, v, k) { const f = tron(-.2, .3, Math.sin(v * 46 + u * 7)); return [...pha(pha(hex(0xb4531c), hex(0x1fd0d0), f * tron(.75, .3, u)), k ? hex(0xff9a3c) : [190, 240, 240], tron(.55, 1, u) * .8), mix(.98, .7, u)]; },
    dung(L, R) { duoi(R, {z: L.z(1), r: .09, dai: .5, goc: 1.0, ru: .25, che: .06}); lung(R, L, {s0: .2, s1: .97, cao: .2, nghieng: .6, nhon: .8, nv: 24}); lung(R, L, {s0: .34, s1: .97, cao: .2, nghieng: .6, nhon: .8, nv: 24, duoi: true}); doi(R, L, {s: .36, th: .58, dai: .28, rong: .45}); }},
  arowana: {dai: 1.62, w: [.05, .145, .185, .19, .17, .125, .06], t: [.03, .13, .17, .18, .17, .13, .08], b: [.05, .17, .22, .23, .2, .14, .07], mat: [.1, .26, .05], kim: .55,
    than(s, th, v) { const k = vay(s, v, 19, 18); let c = pha(hex(0xa8220c), hex(0xffb23a), tron(.05, .6, th)); c = pha(c, hex(0xffe08a), tron(1.02, 1.12, k) * .6); if (s < .22) c = pha(hex(0xd8481a), hex(0xffa040), th); return nhan(c, s < .2 ? 1 : mix(1, k, 1.9)); },
    mang(u, v) { return [...pha(hex(0xb81c10), hex(0xff6a24), tron(.05, .95, u)), .97]; },
    dung(L, R) { duoi(R, {z: L.z(1) - .02, r: .075, dai: .46, goc: 1.15, ru: .25}); lung(R, L, {s0: .64, s1: .98, cao: .3, nghieng: .75}); lung(R, L, {s0: .52, s1: .98, cao: .3, nghieng: .75, duoi: true}); doi(R, L, {s: .24, th: .66, dai: .52, rong: .38, ha: .22, sau: 1.1}); rau(R, L, .16); }}
};
function rau(R, L, d) { for (const sx of [-1, 1]) mang(R, {nv: 2, nu: 6, tre: 0, goc: v => [sx * (.03 + v * .012), -.03, L.z(.02)], huong: () => [sx * .7, .1, -.7], dai: () => d + .05, cong: [0, -.02, .04]}); }
LOAI.none = LOAI.guppy;

/* chuyển động bơi: sóng chạy từ đầu tới đuôi, rẽ thì thân uốn (đầu đi trước), màng vây trễ hơn thân, tăng tốc thì khép vây */
const caU = {uPha: {value: 0}, uBien: {value: .16}, uUon: {value: 0}, uKhep: {value: 0}, uDoc: {value: 0}};
const boi = (mat, key, u, laMang) => them(mat, 'boi' + key + (laMang ? 1 : 0), sh => {
  Object.assign(sh.uniforms, u);
  sh.vertexShader = 'uniform float uPha, uBien, uUon, uKhep, uDoc;' + (laMang ? ' attribute float aM;' : '') + '\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float m = ${laMang ? 'aM' : '0.'}, k = clamp((position.z + .7) / 1.4, 0., 1.9);
      transformed.x *= 1. - uKhep * .5 * min(m, 1.); transformed.y *= 1. - uKhep * .22 * min(m, 1.);
      transformed.x += sin(uPha - k * 3.6 - m * 1.5) * uBien * (.12 * (1. - k) * (1. - k) + .55 * k * k + m * .5) + uUon * (k - .25) * (k - .25) * sign(k - .25);
      transformed.y += sin(uPha * .5 - k * 2.2 - m * 1.8) * (.012 + .05 * m) + uDoc * k * k; }`);
});
const kho = {};
function anhThan(ten, L) {
  if (kho[ten]) return kho[ten]; const W = 384, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H);
  for (let j = 0; j < H; j++) { const v = 1 - (j + .5) / H, th = v < .5 ? v * 2 : 2 - v * 2; for (let i = 0; i < W; i++) { const s = (i + .5) / W, r = L.than(s, th, v), o = (j * W + i) * 4, mg = 1 - .3 * tron(.012, .004, Math.abs(s - .245 - Math.sin(th * 3.1) * .035)) * tron(.15, .3, th); for (let k = 0; k < 3; k++) im.data[o + k] = r[k] * mg; im.data[o + 3] = 255; } }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapT = THREE.RepeatWrapping;
  const F = 256, d = document.createElement('canvas'); d.width = F * 2; d.height = F; const y = d.getContext('2d'), jm = y.createImageData(F * 2, F);
  for (let j = 0; j < F; j++) for (let i = 0; i < F * 2; i++) { const k = i >= F ? 1 : 0, u = kep(((i % F + .5) / F - .02) / .96), v = kep((1 - (j + .5) / F - .01) / .98), r = L.mang(u, v, k), t2 = tia(u, v, k ? 9 : 17), o = (j * F * 2 + i) * 4;
    for (let n = 0; n < 3; n++) jm.data[o + n] = r[n] * (1 - t2 * .3); jm.data[o + 3] = 255 * kep(r[3] * (.74 + t2 * .5)) * tron(1, .965, u + bam(Math.floor(v * 60), k) * .012); }
  y.putImageData(jm, 0, 0); const f = new THREE.CanvasTexture(d); f.colorSpace = THREE.SRGBColorSpace; f.anisotropy = 4;
  return kho[ten] = {than: t, mang: f};
}
function hinhThan(L) {
  const NS = 34, NA = 26, p = [], uv = [], id = [];
  for (let i = 0; i <= NS; i++) { const s = i / NS, w = cong(L.w, s), t = cong(L.t, s), b = cong(L.b, s); for (let j = 0; j <= NA; j++) { const v = j / NA, a = v * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a); p.push(w * Math.sign(sn) * Math.pow(Math.abs(sn), .88), (cs > 0 ? t : b) * Math.sign(cs) * Math.pow(Math.abs(cs), .94) + L.yc(s), L.z(s)); uv.push(s, v); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j; id.push(a, a + NA + 1, a + 1, a + 1, a + NA + 1, a + NA + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= NS; i++) { const a = i * (NA + 1), b = a + NA, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
function hinhMat(L) {
  const [s, th, r] = L.mat, P = [], Nn = [], C = [], sp = new THREE.SphereGeometry(1, 14, 10).toNonIndexed(), v = new THREE.Vector3(), a = th * Math.PI, w = cong(L.w, s), h = cong(L.t, s);
  // mắt dẹt ôm theo má: vành sẫm, mống vàng đồng, con ngươi lớn, đốm sáng; thêm khe miệng
  const lop = [[1.02, .5, 0, [.09, .07, .08]], [.86, .5, .13, [.95, .62, .16]], [.6, .5, .3, [.012, .01, .02]], [.2, .4, .52, [2.6, 2.6, 2.6]]];
  const them1 = (cx, cy, cz, rx, ry, rz, col) => { for (let i = 0; i < sp.attributes.position.count; i++) { v.fromBufferAttribute(sp.attributes.position, i); P.push(cx + v.x * rx, cy + v.y * ry, cz + v.z * rz); Nn.push(v.x, v.y, v.z); C.push(...col); } };
  for (const sx of [-1, 1]) for (const [k, det, d, col] of lop) { const up = k < .3 ? .28 : 0; them1(sx * (w * Math.sin(a) * .9 + d * r), h * Math.cos(a) * .9 + L.yc(s) + up * r, L.z(s) - up * r, r * k * det, r * k, r * k, col); }
  them1(0, L.yc(.02) - .012, L.z(.012), Math.max(.022, cong(L.w, .02) * .75), .009, .02, [.16, .05, .05]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
/* môi trường nước để vảy kim loại và pha lê có cái để phản chiếu */
let env = null;
function moiTruong(rd) {
  if (env) return env; const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), p = g.attributes.position, c = [], a = new THREE.Color(0x06324f), b = new THREE.Color(0x3fb6e0), t = new THREE.Color(0xffffff), m = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 10; m.copy(a).lerp(b, tron(-.6, .5, h)).lerp(t, tron(.62, .9, h)); if (h > .5) m.multiplyScalar(1 + tron(.6, 1, h) * 3); c.push(m.r, m.g, m.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
  for (const x of [-5, 5]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 9), new THREE.MeshBasicMaterial({color: new THREE.Color(5, 4.8, 4)})); q.position.set(x, 6, -2); q.lookAt(0, 0, 0); sc.add(q); }
  const pm = new THREE.PMREMGenerator(rd); env = pm.fromScene(sc, .03).texture; pm.dispose(); g.dispose(); return env;
}
/* biến dị: bạc, pha lê, vàng, cầu vồng có chất liệu riêng, không chỉ nhuộm màu */
const CHAT = {
  normal: {}, silver: {c: 0xe8eef8, xam: .82, metal: .85, rough: .24, env: 1.15, vien: .8}, gold: {c: 0xffc23c, xam: .78, metal: .95, rough: .2, env: 1.35, vien: .7},
  crystal: {c: 0xaeeaff, xam: .7, metal: .2, rough: .05, env: 1.5, vien: 1.5, duc: .62}, rainbow: {metal: .45, rough: .2, env: 1.1, vien: .7, cau: 1}
};
function dungCa(loai, bien, rd) {
  const D = LOAI[loai] || LOAI.guppy, V = CHAT[bien] || CHAT.normal, L = Object.assign({z: s => (s - .52) * D.dai, yc: () => 0}, D), A = anhThan(LOAI[loai] ? loai : 'guppy', L), U = {}, g = new THREE.Group(); for (const k in caU) U[k] = {value: caU[k].value};
  const chat = (m, key) => them(m, 'chat' + key + (V.xam || 0) + (V.cau || 0), sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + (V.xam ? `{ float l = dot(diffuseColor.rgb, vec3(.35, .5, .15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.35 + l * .9) * vec3(${new THREE.Color(V.c).toArray().map(x => x.toFixed(3)).join(',')}), ${V.xam.toFixed(2)}); }` : '') + (V.cau ? '{ float h = vMapUv.x * 1.6 + vMapUv.y * .9 + dot(normalize(vNormal), vec3(.4, .9, .2)) * .6; vec3 r = .55 + .45 * cos(6.2832 * (h + vec3(0., .33, .67))); diffuseColor.rgb = mix(diffuseColor.rgb, r * (.55 + dot(diffuseColor.rgb, vec3(.4))), .72); }' : '')); });
  const than = new THREE.MeshStandardMaterial({map: A.than, roughness: V.rough ?? .38, metalness: V.metal ?? (D.kim || .12), envMap: moiTruong(rd), envMapIntensity: V.env ?? .5});
  if (V.duc) { than.transparent = true; than.opacity = V.duc + .2; } if (D.sang && !V.xam) { than.emissive.set(0xffffff); than.emissiveMap = A.than; than.emissiveIntensity = .38; }
  const vt = new THREE.MeshStandardMaterial({map: A.mang, roughness: .5, metalness: V.metal ? .25 : 0, envMap: moiTruong(rd), envMapIntensity: .5, side: THREE.DoubleSide, transparent: true, alphaTest: .04, emissive: 0xffffff, emissiveMap: A.mang, emissiveIntensity: V.xam ? .12 : .3}); vt.forceSinglePass = true;
  const mt = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .12, metalness: 0, envMap: moiTruong(rd), envMapIntensity: .8});
  const R = {p: [], uv: [], a: [], i: []}; L.dung(L, R); const gv = new THREE.BufferGeometry(); gv.setAttribute('position', new THREE.Float32BufferAttribute(R.p, 3)); gv.setAttribute('uv', new THREE.Float32BufferAttribute(R.uv, 2)); gv.setAttribute('aM', new THREE.Float32BufferAttribute(R.a, 1)); gv.setIndex(R.i); gv.computeVertexNormals();
  const ms = [[hinhThan(L), nuoc(boi(chat(than, 't'), 't', U), {cau: .55, vien: V.vien ?? .55, mu: 2.6})], [gv, nuoc(boi(chat(vt, 'v'), 'v', U, true), {cau: .4, vien: .12})], [hinhMat(L), boi(mt, 'm', U)]];
  ms.forEach(([h, m], i) => { const o = new THREE.Mesh(h, m); o.frustumCulled = false; o.renderOrder = i === 1 ? 3 : 2; g.add(o); });
  g.userData = {U, bo() { for (const o of g.children) { o.geometry.dispose(); o.material.dispose(); } }}; return g;
}
export { dungCa, LOAI, CHAT, caU };
