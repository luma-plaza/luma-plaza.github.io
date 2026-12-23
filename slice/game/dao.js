/* LUMA SLICE — lưỡi dao mạnh dần: mỗi phép đang có thêm một lớp lên vệt chém; bậc 3 "thức tỉnh" thêm quầng sáng lớn. */
import * as THREE from 'three';
import { Dai, phun } from 'slice/canh';

export const sucManh = ph => Object.values(ph || {}).reduce((a, b) => a + b, 0);
const chinh = new Dai(40, '#ffc64d', 900), quang = new Dai(40, '#ffc64d', 860), lop = {lua: new Dai(40, '#ff4a0a', 870), bang: new Dai(40, '#39c6ff', 880), set: new Dai(40, '#a86bff', 920), s1: new Dai(40, '#ffd05a', 895), s2: new Dai(40, '#ffd05a', 896)};
const MAU = {rong: '#ffe3a0', song: '#ffd05a', bang: '#8fe4ff', lua: '#ff8a2a', set: '#c9a8ff', khien: '#9ff0b8', hut: '#ff7a7a', luoi: '#c4f08a', mua: '#ffcf6b', phale: '#eeb0ff', trum: '#ff7a80', lieu: '#ff3a52'};
const HAT = Object.fromEntries(Object.entries(MAU).map(([k, v]) => [k, new THREE.Color(v)]));
let luc = 0, vong = 0;
/* dời vệt sang bên: lech(i, n) là số px lệch theo pháp tuyến */
const doi = (pts, lech) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1, d = lech(i, pts.length); return [p[0] + nx / l * d, p[1] + ny / l * d, p[2]]; });

export function veDao(pts, ph, now, lang) {
  const lv = sucManh(ph), rong = 18 + Math.min(14, lv * 1.1) + (ph.rong || 0) * 3;
  chinh.m.material.uniforms.mau.value.set(lv >= 14 ? '#ffe9a0' : lv >= 7 ? '#ffd766' : '#ffc64d'); chinh.ve(pts, rong);
  if (pts.length < 2) { quang.an(); for (const k in lop) lop[k].an(); return; }
  const thuc = Object.keys(ph).filter(p => ph[p] >= 3);
  if (thuc.length || lv >= 10) { const p = thuc.length ? thuc[Math.floor(now / 160) % thuc.length] : null; quang.m.material.uniforms.mau.value.set(p ? MAU[p] : '#ffb030'); quang.ve(pts, rong * (thuc.length ? 2.7 : 2), thuc.length ? .55 : .3); } else quang.an();
  const to = k => ph[k] >= 3 ? 1.5 : 1;
  if (ph.lua) lop.lua.ve(doi(pts, (i, n) => lang ? 0 : Math.sin(now / 45 + i * 1.3) * 6 * (1 - i / n)), rong * (1.1 + .18 * ph.lua) * to('lua'), .7); else lop.lua.an();
  if (ph.bang) lop.bang.ve(doi(pts, () => -rong * .55), (5 + 2.5 * ph.bang) * to('bang'), .95); else lop.bang.an();
  if (ph.set) lop.set.ve(doi(pts, i => (i % 2 ? 1 : -1) * (lang ? rong * .6 : rong * .45 + Math.random() * (10 + 7 * ph.set))), 4.5 * to('set'), 1); else lop.set.an();
  if (ph.song) { const xa = ph.song > 2 ? 33 : 24; lop.s1.ve(doi(pts, () => xa), 6 + ph.song, .85); if (ph.song > 1) lop.s2.ve(doi(pts, () => -xa), 6 + ph.song, .85); else lop.s2.an(); } else { lop.s1.an(); lop.s2.an(); }
  /* hạt rơi theo mũi dao */
  if (lang || now - luc < 34) return; luc = now; const co = Object.keys(ph); if (!co.length) return;
  for (let k = 0; k < Math.min(3, co.length); k++) { const p = co[vong++ % co.length], q = pts[Math.floor(pts.length * (.45 + Math.random() * .55)) % pts.length]; phun(q[0] + (Math.random() - .5) * rong * 2.6, q[1] + (Math.random() - .5) * rong * 2.6, HAT[p], 1 + ph[p], p === 'bang' ? -1.57 : 1.57, p === 'lua' ? 280 : 190, 2.4, 1 + .25 * ph[p]); }
}
