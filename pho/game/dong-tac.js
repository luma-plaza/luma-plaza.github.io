/* PHỐ LUMA — động tác nhân vật. Mỗi khung: định chỗ hông và hai bàn chân trước, rồi tính ngược ra đùi, gối, cổ chân (chân chạm đất đứng yên trên đất, không trượt);
 * thân, vai, đầu xoay bù; tay, tóc, tà váy trễ nhịp bằng lò xo. Góc rotation.x dương = đưa ra trước / ngửa mũi chân, mặt nhìn về -z. */
import * as THREE from 'three';
import P from './loi.js';
import { XUONG } from './xuong.js';

const TAU = Math.PI * 2, lam = (a, b, t) => a + (b - a) * t, muot = (a, b, x) => { const t = P.kep((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, kep = P.kep;
const herm = (a, b, m, t) => { const u = t * t, w = u * t; return a * (2 * w - 3 * u + 1) + m * (w - 2 * u + t) + b * (3 * u - 2 * w) + m * (w - u); };
const NGHIENG = .25;                                 // hình nặn dang tay chữ A, thả bớt xuống khi đứng
export const DAI = { vay: 2.1, cui: 2, nhay: 4.4 };

export function taoKhung() {
  const B = {}, goc = {}, ds = XUONG.map(([t, cha, x, y, z]) => { const b = new THREE.Bone(); b.name = t; goc[t] = [x, y, z]; b.position.set(x, y, z); if (cha) { const g = goc[cha]; b.position.set(x - g[0], y - g[1], z - g[2]); B[cha].add(b); } B[t] = b; return b; });
  ds[0].updateMatrixWorld(true); const khung = new THREE.Skeleton(ds);
  /* đặt lại chỗ gắn xương tóc (đuôi ngựa buộc cao, tóc dài xõa lưng); a, b: vị trí trên người, bỏ trống = tóc xõa */
  const datToc = (a, b) => { const q = { toc1: a || goc.toc1, toc2: b || goc.toc2 }; for (const [t, cha] of [['toc1', goc.dau], ['toc2', q.toc1]]) { B[t].position.set(q[t][0] - cha[0], q[t][1] - cha[1], q[t][2] - cha[2]); khung.boneInverses[ds.indexOf(B[t])].makeTranslation(-q[t][0], -q[t][1], -q[t][2]); } };
  return { B, ds, khung, datToc };
}

/* lò xo một chiều */
class Lo { constructor() { this.x = 0; this.v = 0; } chay(dich, k, d, dt) { this.v += ((dich - this.x) * k - this.v * d) * dt; this.x += this.v * dt; return this.x; } }

/* tt: { nu, vay (có tà váy), duoi (tóc buộc đuôi) } — đọc lại mỗi khung nên thay đồ là đổi theo */
export function taoDongTac(nhom, B, tt) {
  const HONG = B.hong.position.y, L1 = B.goiP.position.length(), L2 = B.chanP.position.length(), CO_CHAN = HONG + B.duiP.position.y + B.goiP.position.y + B.chanP.position.y;
  const L = {}, lo = t => L[t] || (L[t] = new Lo()), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), ID = new THREE.Quaternion();
  let t = Math.random() * 20, pha = Math.random(), di = 0, chay = 0, ho = 0, cu = null, cuT = 0, cuCuoi = null, vMuot = 0, hCu = null, xoay = 0, tru = Math.random() < .5 ? 1 : -1, truDoi = 3, nhinX = 0, nhinY = 0, nhinDoi = 1, uCu = [0, 0], hongYcu = HONG, chan = [{}, {}];
  const ra = { onBuoc: null, them: null, get cu() { return cu; }, get pha() { return pha; }, lam(x) { cu = x; cuT = 0; if (x) cuCuoi = x; }, chan, buoc(dt, v) {
    dt = Math.min(dt, .05); if (dt <= 0) return; t += dt; const nu = tt.nu, k = 1 - Math.exp(-dt * 9), r = (n, x, y = 0, z = 0) => B[n].rotation.set(x, y, z);
    di = lam(di, muot(.12, 1, v), 1 - Math.exp(-dt * 11)); chay = lam(chay, kep((v - P.DI) / (P.CHAY - P.DI), 0, 1), k); const gia = kep((v - vMuot) / .22, -9, 9); vMuot = lam(vMuot, v, 1 - Math.exp(-dt * 7));
    const h = nhom.rotation.y; let dh = hCu === null ? 0 : h - hCu; hCu = h; dh -= Math.round(dh / TAU) * TAU; xoay = lam(xoay, kep(dh / dt, -7, 7), 1 - Math.exp(-dt * 8));
    if (cu) { cuT += dt; if (cuT > DAI[cu] || (v > .8 && cu !== 'vay')) cu = null; } ho = lam(ho, cu ? 1 : 0, 1 - Math.exp(-dt * 10)); const nay = ho > .004 ? cu || cuCuoi : null, dung = 1 - di;

    /* ----- nhịp bước ----- */
    const DAI_BUOC = lam(lam(.6, 1.0, kep(v / P.DI, 0, 1)), 1.92, chay) * (tt.dai ? lam(.78, .94, chay) : tt.vay ? .92 : 1), D = lam(.62, .37, chay), S = DAI_BUOC * D, w = pha * TAU, giua = (pha - D / 2) * TAU;
    pha = (pha + v * dt / DAI_BUOC) % 1;
    /* ----- đứng: dồn trọng lượng từ chân này sang chân kia ----- */
    if ((truDoi -= dt) < 0) { truDoi = 3.5 + Math.random() * 5; tru = -tru; } const don = lo('don').chay(tru, 9, 5.4, dt), tho = Math.sin(t * 1.65);
    if ((nhinDoi -= dt) < 0) { nhinDoi = 1.6 + Math.random() * 3.4; const xa = Math.random() < .35 ? 0 : 1; nhinY = (Math.random() - .5) * 1.1 * xa; nhinX = (Math.random() - .5) * .16 * xa; } const ny = lo('ny').chay(nhinY, 34, 10, dt), nx = lo('nx').chay(nhinX, 34, 10, dt);

    /* ----- hông ----- */
    const ngaTruoc = lo('nga').chay(kep(gia * .035, -.16, .16), 60, 11, dt), nghieng = kep(xoay * v * .016, -.17, .17);
    let hx = lam(don * .024, -Math.cos(giua) * lam(nu ? .020 : .015, .008, chay), di), hy = HONG - lam(.011, lam(.03, .062, chay), di) + di * lam(.013, -.034, chay) * Math.cos(giua * 2) + tho * .0016 * dung, hz = 0;
    let hp = -lam(.0, lam(.035, .17, chay), di) - ngaTruoc, hYaw = di * -Math.cos(w) * lam(nu ? .17 : .12, .2, chay), hRoll = lam(don * .055, -Math.cos(giua) * lam(nu ? .085 : .045, .04, chay), di) + nghieng * di;
    /* ----- hai bàn chân: chạm gót → đặt phẳng → nhấc gót đẩy → đưa về trước ----- */
    const dich = [];
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, u = (pha + i * .5) % 1, p0 = lam(.34, .06, chay), pe = lam(.72, 1.05, chay); let f, y = 0, p;
      if (u < D) { const a = u / D; f = S * (.5 - a); p = a < .16 ? lam(p0, 0, muot(0, .16, a)) : -pe * Math.pow(Math.max(0, (a - .52) / .48), 1.7); if (u < uCu[i] && di > .5 && ra.onBuoc) ra.onBuoc(chay); }
      else { const a = (u - D) / (1 - D); f = herm(-S / 2, S / 2, -S * (1 - D) / D * lam(.45, .3, chay), a); y = lam(.045, .14, chay) * Math.pow(Math.sin(Math.PI * Math.pow(a, lam(.85, .72, chay))), 1.2); p = lam(-pe, p0, muot(.06, .86, a)); }
      uCu[i] = u; const got = Math.max(0, -p), bx = s * lam(nu ? .052 : .064, .046, chay);
      const o = { x: lam(s * .084 + (s === Math.sign(don) ? 0 : s * .012), bx, di), z: lam((s === Math.sign(don) ? .012 : -.03) * Math.abs(don), -(f + .075 * (1 - Math.cos(got))), di), y: (y + Math.sin(got) * .075 + Math.max(0, p) * .035) * di, p: p * di, ngua: got * (u < D ? .92 : .92 * (1 - muot(0, .45, (u - D) / (1 - D)))) * di, yaw: -s * lam(nu ? .16 : .26, .05, di) }; dich.push(o);
    }

    /* ----- cử chỉ: phần thân dưới ----- */
    let thanX = 0, thanY = 0, thanZ = 0, dauX = 0, dauZ = 0, e = 0, n = 0;
    if (nay === 'vay') { e = ho * dung; hx = lam(hx, -.026, e); hRoll = lam(hRoll, -.05, e); thanZ = .09 * ho; dauZ = -.12 * ho + Math.sin(cuT * 5.5) * .03 * ho; }
    if (nay === 'cui') { e = muot(.02, .62, cuT) * (1 - muot(1.18, 1.9, cuT)) * Math.min(1, ho * 1.2); hp -= .40 * e; hz += .055 * e; hy -= .008 * e; thanX = -.24 * e; dauX = -.16 * e; hx *= 1 - e; hRoll *= 1 - e; }
    if (nay === 'nhay') { n = cuT * TAU * .95; const c = Math.sin(n), nhun = Math.abs(Math.cos(n)), m = ho * dung; hx = lam(hx, c * .062, m); hy -= (.012 + .034 * nhun) * m; hRoll = lam(hRoll, c * .13, m); hYaw = lam(hYaw, Math.sin(n / 2) * .28, m); thanZ = -c * .12 * m; thanY = -Math.sin(n / 2) * .2 * m; dauZ = c * .10 * m; dauX = (nhun - .5) * .12 * m;
      for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, nhac = Math.max(0, -s * c); dich[i].x = lam(dich[i].x, s * (tt.dai ? .080 : .105) - s * nhac * .03, m); dich[i].y += Math.pow(nhac, 1.6) * .04 * m; dich[i].p = lam(dich[i].p, -nhac * .55, m); dich[i].ngua = lam(dich[i].ngua, nhac * .45, m); } }

    B.hong.position.set(hx, hy, hz); r('hong', hp, hYaw, hRoll); B.hong.updateMatrix(); q4.copy(B.hong.quaternion).invert();
    /* ----- chân: tính ngược từ cổ chân ----- */
    for (let i = 0; i < 2; i++) {
      const S_ = i ? 'P' : 'T', o = dich[i], dui = B['dui' + S_]; v3.copy(dui.position).applyQuaternion(B.hong.quaternion).add(B.hong.position); const gx = v3.x, gy = v3.y, gz = v3.z; v3.set(o.x - gx, CO_CHAN + o.y - gy, o.z - gz); o.goc = Math.atan2(-v3.z, -v3.y); v3.applyQuaternion(q4);
      const R = (L1 + L2) * .9985, m0 = R * lam(.985, .93, di), d0 = v3.length(), d = d0 < m0 ? Math.max(d0, .12) : m0 + (R - m0) * (1 - Math.exp((m0 - d0) / (R - m0))), g1 = Math.acos(kep((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), g2 = Math.PI - Math.acos(kep((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)), nx_ = v3.x / v3.length(), a = Math.atan2(-v3.z, -v3.y);
      dui.rotation.set(a + g1, 0, Math.asin(kep(nx_, -.9, .9)) - (i ? .025 : -.025)); r('goi' + S_, -g2); r('chan' + S_, o.p - (hp + a + g1 - g2), o.yaw - hYaw * di, -hRoll * .8 - dui.rotation.z * .6); r('mui' + S_, o.ngua); o.dui = a + g1 + hp; chan[i] = o;
    }

    /* ----- thân, cổ, đầu: vai xoay ngược hông, đầu giữ thẳng ----- */
    const vaiY = -hYaw * lam(1.1, 1.25, chay); r('lung', -lam(.0, .07, chay * di) + thanX * .5 + tho * .004, -hYaw * .55 + thanY * .4, -hRoll * .62 + thanZ * .4); r('nguc', lam(.02, -.05, chay * di) + thanX * .5 + tho * .012 * lam(1, 2, chay), vaiY - hYaw * .45 + thanY * .6, -hRoll * .5 + thanZ * .6);
    const tx = B.hong.rotation.x + B.lung.rotation.x + B.nguc.rotation.x, ty = hYaw + B.lung.rotation.y + B.nguc.rotation.y, tz = hRoll + B.lung.rotation.z + B.nguc.rotation.z, giu = nay === 'cui' ? 1 - e : 1, quayDau = kep(xoay * .07, -.3, .3) * di;
    r('co', -tx * .4 * giu + dauX * .4, -ty * .45 + ny * .35 * dung, -tz * .35 + dauZ * .4); r('dau', -tx * .5 * giu + dauX + nx * dung + Math.cos(giua * 2) * .012 * di, -ty * .5 + ny * .65 * dung + quayDau, -tz * .4 + dauZ * .6);

    /* ----- tay: đánh ngược chân, khuỷu và cổ tay trễ hơn vai ----- */
    for (let i = 0; i < 2; i++) {
      const S_ = i ? 'P' : 'T', s = i ? 1 : -1, c = x => -Math.cos((pha + i * .5 - x) * TAU), A = lam(nu ? .40 : .44, .82, chay), a = c(.03), b = c(.12), m = c(.19);
      const vx = lam(.05 + (s === Math.sign(don) ? -.03 : .03) * Math.abs(don), a * A + lam(.02, .10, chay), di), vz = lam(.03 + tho * .008, lam(nu ? .03 : .06, .10, chay), di);
      r('don' + S_, 0, s * a * .10 * di, s * (tho * .010 + .02 * chay)); r('vai' + S_, vx, s * lam(.05, lam(.10, .34, chay), di), s * (vz + (tt.vay ? .06 : 0) - NGHIENG)); r('khu' + S_, lam(.22, lam(.26 + Math.max(0, b) * .42 + b * .06, 1.52 + b * .26, chay), di), 0, -s * .05); r('tay' + S_, lam(.04, -m * lam(.14, .10, chay), di), 0, -s * lam(.06, .02, chay)); r('ngon' + S_, 0, 0, -s * lam(lam(.32, .42, di), 1.0, chay));
    }
    const toi = (n_, x, y, z, m) => { const q = B[n_].rotation; q.set(lam(q.x, x, m), lam(q.y, y, m), lam(q.z, z, m)); };
    if (nay === 'vay') { const len = muot(0, .34, cuT) * (1 - muot(1.72, 2.1, cuT)) * Math.min(1, ho * 1.3), lac = Math.sin((cuT - .3) * 10.5) * muot(.24, .42, cuT); toi('donP', 0, 0, .26, len); toi('vaiP', .34, -.1, 1.72 - NGHIENG + lac * .05, len); toi('khuP', .30, 0, .62 + lac * .42, len); toi('tayP', 0, 0, Math.sin((cuT - .38) * 10.5) * .34, len); toi('ngonP', 0, 0, .06, len); }
    if (nay === 'cui') { toi('vaiP', .42, .95, -NGHIENG + .06, e); toi('khuP', 1.72, 0, -.1, e); toi('tayP', .1, 0, -.15, e); toi('vaiT', nu ? .1 : -.42, 0, NGHIENG - (nu ? .34 : .10), e); toi('khuT', nu ? .12 : .9, 0, 0, e); }
    if (nay === 'nhay') { const m = ho * dung; for (let i = 0; i < 2; i++) { const S_ = i ? 'P' : 'T', s = i ? 1 : -1, c = Math.sin(n + (i ? 0 : Math.PI)), c2 = Math.sin(n - .5 + (i ? 0 : Math.PI)); toi('don' + S_, 0, 0, s * (.08 + .08 * c), m); toi('vai' + S_, .62 + c * .34, s * .12, s * (.52 + c * .16 - NGHIENG), m); toi('khu' + S_, 1.55 + c2 * .35, 0, -s * .1, m); toi('tay' + S_, c2 * -.25, 0, 0, m); toi('ngon' + S_, 0, 0, -s * .75, m); } }

    if (ra.them) ra.them(toi, t);                 // tư thế riêng của một màn (cầm cần câu), chỉ đụng tay, đầu

    /* ----- khớp phụ: xoay nửa góc, nhích ra ngoài một chút để chỗ gập không bị bóp ----- */
    for (const S_ of ['T', 'P']) { for (const n_ of ['vai', 'khu', 'dui', 'goi']) B[n_ + 'G' + S_].quaternion.slerpQuaternions(ID, B[n_ + S_].quaternion, .5); const g = B['goiG' + S_], c = B['khuG' + S_]; g.position.copy(B['goi' + S_].position); g.position.z += B['goi' + S_].rotation.x * .007; c.position.copy(B['khu' + S_].position); c.position.z += B['khu' + S_].rotation.x * .005; }

    /* ----- tóc và tà váy ----- */
    const vy = kep((hy - hongYcu) / dt, -1.2, 1.2); hongYcu = hy; const cuiDau = tx + B.co.rotation.x + B.dau.rotation.x, lacDau = tz + B.co.rotation.z + B.dau.rotation.z, gio = Math.sin(t * 1.1) * .012 + Math.sin(t * 2.3) * .006, can = tt.duoi ? 1.2 : 1;
    const m1 = lo('t1').chay(-cuiDau * .8 - v * .034 * can - vy * .20 * can + gio, 70, 8.5, dt), m2 = lo('t2').chay(-v * .03 * can - vy * .26 * can + gio, 48, 6, dt), z1 = lo('t3').chay(-lacDau * .75 + kep(xoay * -.055, -.35, .35), 60, 7, dt), z2 = lo('t4').chay(kep(xoay * -.05, -.3, .3), 40, 5.2, dt), y1 = lo('t5').chay(-(B.co.rotation.y + B.dau.rotation.y) * (tt.duoi ? 0 : .55), 50, 9, dt), tranToc = tt.duoi ? .6 : .06;
    r('toc1', kep(m1, -.9, tranToc), y1, kep(z1, -.5, .5)); r('toc2', kep(m2, -.8, tranToc), 0, kep(z2, -.5, .5)); for (const [S_, s] of [['T', -1], ['P', 1]]) r('bim' + S_, kep(lo('b1').chay(-cuiDau * .7 - v * .045 - vy * .1, 80, 7, dt / 2), -.8, .5), 0, kep(lo('b2' + S_).chay(-lacDau * .6 + s * (.02 - vy * .16) - xoay * .03, 85, 6.5, dt), -.6, .6));
    if (tt.vay) {
      const xoe = Math.abs(xoay) * .025 + .05 * chay * di; let tr = 0, sa = 0; for (const o of chan) { tr = Math.max(tr, o.goc - tt.chung, o.dui * .72 - tt.chung); sa = Math.min(sa, o.goc + tt.chung, o.dui * .9 + tt.chung); }      // chung: vải rộng sẵn bao nhiêu thì chân đưa chừng đó chưa đẩy vải
      const f = Math.max(lo('v1').chay(tr - hp + gio + xoe * .5, 150, 17, dt), (tr - hp) * .92), g = Math.min(lo('v2').chay(sa - hp - v * .012 - xoe * .5 + gio, 110, 13, dt), (sa - hp) * .92); r('vTr', f, 0, -hRoll * .8); r('vSa', g, 0, -hRoll * .8); const ben = i => { const o = chan[i].goc - hp; return lam((f + g) * .4, kep(o, g, f), .55); };      // hai bên tà đi theo chân cùng phía
      r('vT', ben(0), 0, lo('v3').chay(-hRoll * .8 - xoe - .03 * di, 90, 9, dt)); r('vP', ben(1), 0, lo('v4').chay(-hRoll * .8 + xoe + .03 * di, 90, 9, dt));
    }
  } };
  return ra;
}
