/* SẢNH 3D — chữ LUMA PLAZA: chữ vàng khối gắn tường cuối phòng, đèn hắt sau lưng chữ. LUMA bên trái, PLAZA bên phải, đèn chùm treo đúng khoảng hở giữa.
 * Dáng chữ vẽ tay theo img/logo-plaza.webp (không nạp phông). Hai lệnh vẽ: khối chữ và quầng sáng trên tường. */
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/addons/utils/BufferGeometryUtils.js';
import { anhVe } from './do-vat.js?v=13';

/* mỗi chữ: [bề rộng, nét ngoài, lỗ]; cao 1. Điểm 2 số = đường thẳng, 6 số = cong bậc ba */
const CHU = {
  L: [.68, [[0, 0], [.64, 0], [.68, .3], [.64, .3], [.6, .16, .54, .09, .42, .09], [.31, .09], [.31, .88], [.32, .94, .35, .96, .41, .965], [.41, 1], [0, 1], [0, .965], [.06, .96, .09, .94, .1, .88], [.1, .12], [.09, .06, .06, .04, 0, .035]]],
  U: [.9, [[0, 1], [0, .965], [.06, .96, .09, .94, .1, .88], [.1, .36], [.1, .1, .24, -.02, .47, -.02], [.69, -.02, .81, .11, .81, .36], [.81, .88], [.82, .94, .85, .96, .9, .965], [.9, 1], [.62, 1], [.62, .965], [.68, .96, .72, .94, .72, .88], [.72, .37], [.72, .18, .65, .09, .52, .09], [.38, .09, .31, .18, .31, .37], [.31, .88], [.32, .94, .35, .96, .41, .965], [.41, 1]]],
  M: [1.12, [[0, 0], [.32, 0], [.32, .035], [.24, .04, .2, .07, .205, .14], [.25, .72], [.5, 0], [.56, 0], [.83, .74], [.86, .12], [.86, .06, .83, .04, .77, .035], [.77, 0], [1.12, 0], [1.12, .035], [1.07, .04, 1.05, .06, 1.045, .12], [1.0, .88], [1.0, .94, 1.03, .96, 1.08, .965], [1.08, 1], [.8, 1], [.575, .36], [.35, 1], [.05, 1], [.05, .965], [.11, .96, .15, .94, .15, .88], [.1, .14], [.095, .07, .06, .04, 0, .035]]],
  A: [.94, [[0, 0], [.3, 0], [.3, .035], [.22, .04, .19, .07, .21, .13], [.25, .25], [.58, .25], [.63, .12], [.65, .07, .62, .04, .55, .035], [.55, 0], [.94, 0], [.94, .035], [.89, .04, .86, .07, .84, .12], [.51, 1.02], [.44, 1.02], [.13, .14], [.1, .07, .06, .04, 0, .035]], [[.285, .34], [.545, .34], [.415, .71]]],
  P: [.76, [[0, 0], [.41, 0], [.41, .035], [.35, .04, .32, .06, .31, .12], [.31, .4], [.42, .38], [.65, .38, .76, .51, .76, .7], [.76, .9, .64, 1, .4, 1], [0, 1], [0, .965], [.06, .96, .09, .94, .1, .88], [.1, .12], [.09, .06, .06, .04, 0, .035]], [[.31, .48], [.31, .91], [.37, .91], [.49, .91, .55, .84, .55, .69], [.55, .54, .49, .47, .39, .47]]],
  C: [.86, [[.82, .7], [.8, .98], [.765, .98], [.74, .93, .7, .93, .66, .96], [.6, 1.0, .54, 1.02, .47, 1.02], [.18, 1.02, 0, .8, 0, .5], [0, .2, .18, -.02, .47, -.02], [.66, -.02, .8, .1, .85, .28], [.81, .3], [.76, .16, .67, .08, .55, .08], [.34, .08, .22, .24, .22, .5], [.22, .77, .33, .93, .52, .93], [.66, .93, .76, .84, .785, .7]]],
  R: [.92, [[0, 0], [.41, 0], [.41, .035], [.35, .04, .32, .06, .31, .12], [.31, .42], [.37, .42], [.55, .1], [.6, .02, .66, 0, .76, 0], [.92, 0], [.92, .035], [.86, .04, .82, .07, .77, .14], [.59, .44], [.7, .49, .76, .58, .76, .71], [.76, .9, .64, 1, .4, 1], [0, 1], [0, .965], [.06, .96, .09, .94, .1, .88], [.1, .12], [.09, .06, .06, .04, 0, .035]], [[.31, .5], [.31, .91], [.37, .91], [.49, .91, .55, .84, .55, .7], [.55, .56, .49, .5, .39, .5]]],
  D: [.92, [[0, 0], [.4, 0], [.73, 0, .92, .18, .92, .5], [.92, .82, .73, 1, .4, 1], [0, 1], [0, .965], [.06, .96, .09, .94, .1, .88], [.1, .12], [.09, .06, .06, .04, 0, .035]], [[.31, .09], [.31, .91], [.38, .91], [.6, .91, .7, .78, .7, .5], [.7, .22, .6, .09, .38, .09]]],
  Z: [.8, [[0, 0], [.76, 0], [.8, .3], [.76, .3], [.72, .16, .65, .09, .52, .09], [.27, .09], [.79, .96], [.79, 1], [.07, 1], [.04, .73], [.08, .73], [.12, .85, .18, .91, .3, .91], [.52, .91], [0, .04]]]
};
const KHE = .07;
const di = (p, ds) => { ds.forEach((d, i) => d.length > 2 ? p.bezierCurveTo(...d) : p[i ? 'lineTo' : 'moveTo'](d[0], d[1])); return p; };
const rong = (tu, khe) => [...tu].reduce((s, c, i) => s + CHU[c][0] + (i ? khe - ken(tu, i) : 0), 0);
const ken = (tu, i) => ({LA: .16, AZ: .06, ZA: .06, MA: .05})[tu[i - 1] + tu[i]] || 0;      // kéo sát các cặp hở

/* RONG: nửa bề ngang chữ được trải; HO: nửa khoảng hở giữa cho đèn chùm; CAO: chiều cao chữ */
const NGANG = 3.64, HO = .98, CAO = .84;
export function dungBien({scene, env, giau, Z_BACK, tu: TU = ['LUMA', 'PLAZA']}) {
  const nhom = new THREE.Group(); nhom.position.set(0, 7, Z_BACK + .16); scene.add(nhom);
  const cho = [];                                                   // [chữ, x, tỉ lệ ngang]
  TU.forEach((tu, t) => {
    const lo = NGANG - HO, n = tu.length - 1, co = Math.min(CAO, lo / rong(tu, KHE)), khe = KHE + (lo / co - rong(tu, KHE)) / n; let x = t ? HO : -NGANG;      // hai từ trải bằng nhau nên hai bên đèn chùm cân
    [...tu].forEach((c, i) => { if (i) x += (khe - ken(tu, i)) * co; cho.push([c, x, co]); x += CHU[c][0] * co; });
  });
  const khoi = mergeGeometries(cho.map(([c, x, co]) => {
    const s = di(new THREE.Shape(), CHU[c][1]); if (CHU[c][2]) s.holes.push(di(new THREE.Path(), CHU[c][2]));
    return new THREE.ExtrudeGeometry(s, {depth: .1, bevelEnabled: true, bevelSize: .024, bevelThickness: .035, bevelSegments: 2, curveSegments: 10}).scale(co, CAO, 1).translate(x, 0, 0);
  }));
  const uLuot = {value: -9}, uTo = {value: 1};      // uTo: 1 = sáng, 0 = tắt (đang mở bảng)
  const vang = new THREE.MeshStandardMaterial({color: 0xe9a53c, envMap: env, roughness: .3, metalness: 1, envMapIntensity: .55});
  vang.onBeforeCompile = sh => { sh.uniforms.uLuot = uLuot; sh.uniforms.uTo = uTo;      // mặt chữ bốn nấc vàng như logo (chân đồng, thân vàng, dải sáng, đỉnh vàng đậm), thêm vệt sáng lướt ngang
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vChu; varying float vMat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvChu = position; vMat = step(.9, normal.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vChu; varying float vMat; uniform float uLuot, uTo;')
      .replace('#include <opaque_fragment>', 'outgoingLight *= uTo;\n#include <opaque_fragment>')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float h = clamp(vChu.y / ${CAO.toFixed(2)}, 0., 1.);
        vec3 v = mix(vec3(.34, .085, .004), vec3(.95, .38, .03), smoothstep(0., .42, h)); v = mix(v, vec3(1.5, .80, .16), smoothstep(.40, .60, h)); v = mix(v, vec3(1.0, .40, .03), smoothstep(.62, 1., h));
        totalEmissiveRadiance += v * (.07 + .60 * vMat);
        float d = (vChu.x + vChu.y * .45 - uLuot) / .2; totalEmissiveRadiance += vec3(1., .82, .46) * exp(-d * d) * .8; }`); };
  const chu = new THREE.Mesh(khoi, vang);
  /* đèn hắt: vẽ chính dáng chữ rồi làm nhòe, áp lên tường */
  const LE = .7, W = 1024, m = W / (2 * (NGANG + LE)), H = Math.round((CAO + 2 * LE) * m);
  const sang = new THREE.Mesh(new THREE.PlaneGeometry(2 * (NGANG + LE), CAO + 2 * LE).translate(0, CAO / 2, 0), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    map: anhVe(W, H, x => {
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      for (const [mo, mau] of [[60, 'rgba(255,120,28,.34)'], [26, 'rgba(255,140,44,.26)'], [9, 'rgba(255,170,70,.2)']]) {
        x.shadowColor = mau; x.shadowBlur = mo; x.shadowOffsetX = 4000; x.fillStyle = '#fff';      // chỉ lấy bóng nhòe, chữ thật vẽ ngoài khung
        for (const [c, cx, co] of cho) { const X = v => (v * co + cx + NGANG + LE) * m - 4000, Y = v => H - (v * CAO + LE) * m; x.beginPath(); CHU[c][1].forEach((d, i) => d.length > 2 ? x.bezierCurveTo(X(d[0]), Y(d[1]), X(d[2]), Y(d[3]), X(d[4]), Y(d[5])) : x[i ? 'lineTo' : 'moveTo'](X(d[0]), Y(d[1]))); x.fill(); }
      }
    })}));
  sang.position.z = -.1; chu.userData.dyn = sang.userData.dyn = true; nhom.add(sang, chu); giau(sang); giau(chu);
  return {nhom, cao: CAO, y0: 5.13, buoc(tt, dt, yen, tat) {      // tat: bảng đang phủ lên phòng thì chữ tắt dần, khỏi lẫn với tiêu đề bảng
    uLuot.value = yen ? -9 : -5 + (tt % 9) * 4.2; uTo.value += ((tat ? 0 : 1) - uTo.value) * Math.min(1, dt * 9);
    sang.material.color.setScalar(uTo.value); nhom.visible = uTo.value > .03;
  }};
}
