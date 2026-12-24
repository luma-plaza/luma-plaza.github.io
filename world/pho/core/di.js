/* PHỐ LUMA — luật đi lại, thuần logic (chạy được trong Node/Worker), không chạm DOM.
 * Đơn vị mét, giây. Trục z âm là về phía khách sạn, x dương là bên phải. Hướng h: 0 nhìn về -z, tăng thì quay sang trái (cùng chiều rotation.y của three.js).
 * PhoDi.BAN: bản đồ. buoc(ng, vao, dt): một bước đi của nhân vật. duong(x,z,x2,z2): đường đi tránh vật cản. thoang(): tia từ nhân vật tới camera có vướng không. */
(function (root, lam) { const m = lam(); if (typeof module === 'object' && module.exports) module.exports = m; else root.PhoDi = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const R = .34, DI = 2.1, CHAY = 5.4;                         // bán kính người, tốc độ đi bộ, tốc độ chạy (m/s)
  /* hop: [x0, z0, x1, z1, thấp?] (thấp: mặt nước, chắn chân mà không chắn camera); tron: [x, z, bán kính]. Phố chạy theo chiều sâu cho màn dọc: dài 62 m, lòng phố rộng 15 m, quảng trường phình 21 m; phía nam là bờ sông và cầu gỗ bến câu dài 8 m. */
  const BAN = {
    dat: { x0: -10.5, x1: 10.5, z0: -36.2, z1: 33.6 },
    vao: { x: 0, z: 17, h: 0 },
    hop: [
      [-20, 6, -7.5, 26], [7.5, 6, 20, 26],                    // hai dãy nhà gần
      [-20, -8, -7.5, 6], [7.5, -8, 20, 6],
      [-20, -36.2, -10.4, -8], [10.4, -36.2, 20, -8],          // hai dãy nhà quanh quảng trường
      [-20, -40, 20, -34.2],                                   // mặt tiền khách sạn
      [-20, 25.7, -1.75, 40, 1], [1.75, 25.7, 20, 40, 1],      // sông hai bên cầu gỗ
      [-5.6, 12.1, -5, 13.9], [5, 7.1, 5.6, 8.9], [-5.6, -1.9, -5, -.1]    // ghế dài
    ],
    tron: [
      [0, -13, 3.3],                                           // đài phun nước
      [-5.6, 19, .3], [5.6, 19, .3], [-5.6, 10, .3], [5.6, 11, .3], [-5.6, 1, .3], [5.6, 1, .3], [-7.6, -7, .3], [7.6, -7, .3], [-7.6, -19, .3], [7.6, -19, .3],       // cột đèn
      [-5.7, 15.6, .55], [5.7, 15, .55], [-5.7, 5.4, .55], [5.7, 4.6, .55], [-8.4, -12, .6], [8.4, -12, .6], [-8.4, -25, .6], [8.4, -25, .6],                       // cây
      [-2.5, -28.6, .16], [2.5, -28.6, .16], [-2.5, -30.4, .16], [2.5, -30.4, .16],      // cọc dây nhung
      [2.45, 25.1, .12]                                        // cột biển bến câu
    ],
    /* noi: chỗ đến được bằng một chạm. dung = điểm đứng, cua = khoảng cách tính là đã vào */
    noi: [
      { id: 'khachsan', ten: 'LUMA Plaza', x: 0, z: -34, dung: [0, -33.2], cao: 7.6, mo: true },
      { id: 'thoitrang', ten: 'Tiệm thời trang', x: -7.5, z: 9, dung: [-6.6, 8.4], cao: 4.7, mo: true },
      { id: 'benho', ten: 'Bến câu đêm', x: 0, z: 34.2, dung: [0, 32.9], cao: 1.2, mo: true },
      { id: 'nha', ten: 'Nhà của bạn', x: -10.4, z: -21.5, dung: [-9.4, -21.5], cao: 4.7, mo: true }
    ],
    cua: { x: 1.9, z: -32.9 },                                 // qua vạch này trong khoảng |x| là vào khách sạn
    nguoi: [ [[-3, 15], [-3, -5], [-6, -13], [-3, 2]], [[3.4, -4], [3.4, 14], [2, 20], [4, 4]], [[6.5, -16], [0, -20.5], [-6.5, -16], [0, -7]], [[-2, -22], [6, -23], [7, -15], [3, -8]], [[-4, 20], [1, 12], [4, 2], [-1, -6]], [[4.4, -26], [-4.4, -26], [-6, -17], [6, -18]] ]
  };
  const kep = (v, a, b) => v < a ? a : v > b ? b : v, goc = a => { a = (a + Math.PI) % (2 * Math.PI); return (a < 0 ? a + 2 * Math.PI : a) - Math.PI; };

  /* mặt đất: ba bậc thềm trước cửa khách sạn, đi lên như dốc thoải */
  function cao(x, z) { return .54 * kep((-29.6 - z) / 1.6, 0, 1) * kep((9 - Math.abs(x)) / .6, 0, 1); }

  /* mặt nhà chéo (ban.tuong): đổi điểm sang hệ của mặt nhà: u dọc theo mặt, v ra phía phố */
  const heTuong = w => { if (!w.he) { const l = Math.hypot(w[2] - w[0], w[3] - w[1]); w.he = { x: (w[0] + w[2]) / 2, z: (w[1] + w[3]) / 2, dx: (w[2] - w[0]) / l, dz: (w[3] - w[1]) / l, n: l / 2 }; } return w.he; };

  /* đẩy một hình tròn ra khỏi mọi vật cản; trả [x, z] */
  function day(x, z, r, ban) {
    ban = ban || BAN; const D = ban.dat;
    for (let l = 0; l < 10; l++) {
      let cham = false;
      for (const b of ban.hop) {
        const px = kep(x, b[0], b[2]), pz = kep(z, b[1], b[3]), dx = x - px, dz = z - pz, d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue; cham = true;
        if (d2 > 1e-9) { const d = Math.sqrt(d2); x = px + dx / d * r; z = pz + dz / d * r; }
        else { const e = [x - b[0], b[2] - x, z - b[1], b[3] - z], i = e.indexOf(Math.min(...e)); if (i === 0) x = b[0] - r; else if (i === 1) x = b[2] + r; else if (i === 2) z = b[1] - r; else z = b[3] + r; }
      }
      for (const w of ban.tuong || []) {
        const e = heTuong(w), rx = x - e.x, rz = z - e.z, u = rx * e.dx + rz * e.dz, v = -rx * e.dz + rz * e.dx; if (v >= r || v < -w[4] || Math.abs(u) >= e.n + r) continue;
        let U = u, V = v; if (Math.abs(u) <= e.n) V = r; else { const du = Math.abs(u) - e.n, dv = Math.max(v, 0), d = Math.hypot(du, dv); if (d >= r) continue; const k = r / (d || 1e-6); U = Math.sign(u) * (e.n + (d ? du * k : r)); V = v > 0 ? dv * k : v; }
        cham = true; x = e.x + U * e.dx - V * e.dz; z = e.z + U * e.dz + V * e.dx;
      }
      for (const c of ban.tron) {
        const dx = x - c[0], dz = z - c[1], m = r + c[2], d2 = dx * dx + dz * dz; if (d2 >= m * m) continue; cham = true;
        const d = Math.sqrt(d2) || 1e-6; x = c[0] + (d2 ? dx / d : 1) * m; z = c[1] + dz / d * m;
      }
      if (ban.ranh && z <= ban.ranh[0][0]) { const m = ban.ranh, u = kep((m[0][0] - z) / (m[0][0] - m[1][0]), 0, m.length - 1.001), i = u | 0, k = u - i, L = m[i][1] + (m[i + 1][1] - m[i][1]) * k + r, H = m[i][2] + (m[i + 1][2] - m[i][2]) * k - r; if (x < L - 1e-9 || x > H + 1e-9) { cham = true; x = kep(x, L, H); } }      // phố uốn cong: hai mép đường (ban-3.js)
      x = kep(x, D.x0 + r, D.x1 - r); z = kep(z, D.z0 + r, D.z1 - r);
      if (!cham) break;
    }
    return [x, z];
  }
  const trong = (x, z, r, ban) => { const p = day(x, z, r, ban); return Math.abs(p[0] - x) + Math.abs(p[1] - z) < 1e-6; };

  /* ng: {x, z, h, vx, vz}. vao: {x, z} hướng muốn đi trong thế giới, độ dài 0..1 (dưới .55 là đi bộ, trên là chạy dần). Trả tốc độ thật. */
  function buoc(ng, vao, dt, ban) {
    const l = Math.min(1, Math.hypot(vao.x, vao.z)), v = l < .08 ? 0 : l < .55 ? DI * (.55 + .45 * l / .55) : DI + (CHAY - DI) * (l - .55) / .45, n = Math.hypot(vao.x, vao.z) || 1;
    const k = 1 - Math.exp(-dt * (v ? 11 : 15)); ng.vx += (vao.x / n * v - ng.vx) * k; ng.vz += (vao.z / n * v - ng.vz) * k;
    if (v) ng.h = goc(ng.h + goc(Math.atan2(-vao.x, -vao.z) - ng.h) * (1 - Math.exp(-dt * 12)));
    const x0 = ng.x, z0 = ng.z, dai = Math.hypot(ng.vx, ng.vz) * dt, lan = Math.max(1, Math.ceil(dai / .15));       // khung hình giật vẫn không xuyên tường
    for (let i = 0; i < lan; i++) { const p = day(ng.x + ng.vx * dt / lan, ng.z + ng.vz * dt / lan, R, ban); ng.x = p[0]; ng.z = p[1]; }
    const that = dt > 0 ? Math.hypot(ng.x - x0, ng.z - z0) / dt : 0, d = Math.hypot(ng.vx, ng.vz);
    if (d > that + .01) { const s = that / d; ng.vx *= Math.max(s, .2); ng.vz *= Math.max(s, .2); }
    return that;
  }

  /* tia a→b: phần đường đi được trước khi vướng nhà (0..1), nới thêm r. Chỉ xét khối nhà: đèn, cây mảnh không chặn camera */
  function thoang(x, z, x2, z2, r, ban) {
    let t = 1; const dx = x2 - x, dz = z2 - z;
    for (const b of (ban || BAN).hop) {
      if (b[4] || Math.min(b[2] - b[0], b[3] - b[1]) < 1) continue;
      let t0 = 0, t1 = 1, ok = true;
      for (const [o, d, a, c] of [[x, dx, b[0] - r, b[2] + r], [z, dz, b[1] - r, b[3] + r]]) {
        if (Math.abs(d) < 1e-9) { if (o <= a || o >= c) ok = false; continue; }
        let p = (a - o) / d, q = (c - o) / d; if (p > q) { const s = p; p = q; q = s; } t0 = Math.max(t0, p); t1 = Math.min(t1, q);
      }
      if (ok && t0 < t1) t = Math.min(t, t0);
    }
    for (const w of (ban || BAN).tuong || []) {
      const e = heTuong(w), rx = x - e.x, rz = z - e.z; let t0 = 0, t1 = 1, ok = true;
      for (const [o, d, a, c] of [[rx * e.dx + rz * e.dz, dx * e.dx + dz * e.dz, -e.n - r, e.n + r], [-rx * e.dz + rz * e.dx, -dx * e.dz + dz * e.dx, -w[4], r]]) {
        if (Math.abs(d) < 1e-9) { if (o <= a || o >= c) ok = false; continue; }
        let p = (a - o) / d, q = (c - o) / d; if (p > q) { const s = p; p = q; q = s; } t0 = Math.max(t0, p); t1 = Math.min(t1, q);
      }
      if (ok && t0 < t1) t = Math.min(t, t0);
    }
    return t;
  }

  /* đường đi: A* trên lưới nửa mét rồi kéo thẳng */
  const O = .5; let luoi = null;
  function lamLuoi(ban) {
    const D = ban.dat, w = Math.ceil((D.x1 - D.x0) / O), h = Math.ceil((D.z1 - D.z0) / O), o = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o[j * w + i] = trong(D.x0 + (i + .5) * O, D.z0 + (j + .5) * O, R + .06, ban) ? 1 : 0;
    return { ban, w, h, o };
  }
  function thang(x, z, x2, z2, ban) { const n = Math.ceil(Math.hypot(x2 - x, z2 - z) / .2); for (let i = 1; i < n; i++) if (!trong(x + (x2 - x) * i / n, z + (z2 - z) * i / n, R + .02, ban)) return false; return true; }
  function duong(x, z, x2, z2, ban) {
    ban = ban || BAN; if (!luoi || luoi.ban !== ban) luoi = lamLuoi(ban);
    const D = ban.dat, { w, h, o } = luoi, dich = day(x2, z2, R + .03, ban); x2 = dich[0]; z2 = dich[1];
    if (thang(x, z, x2, z2, ban)) return [[x2, z2]];
    const gan = (px, pz) => { let t = -1, m = 1e9; const ci = Math.floor((px - D.x0) / O), cj = Math.floor((pz - D.z0) / O); for (let j = Math.max(0, cj - 4); j <= Math.min(h - 1, cj + 4); j++) for (let i = Math.max(0, ci - 4); i <= Math.min(w - 1, ci + 4); i++) if (o[j * w + i]) { const d = Math.hypot(D.x0 + (i + .5) * O - px, D.z0 + (j + .5) * O - pz); if (d < m) { m = d; t = j * w + i; } } return t; };
    const A = gan(x, z), B = gan(x2, z2); if (A < 0 || B < 0) return null;
    const g = new Float32Array(w * h).fill(1e9), cha = new Int32Array(w * h).fill(-1), xong = new Uint8Array(w * h), bi = B % w, bj = (B / w) | 0, mo = [[0, A]]; g[A] = 0;
    const them = e => { let i = mo.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (mo[p][0] <= e[0]) break; mo[i] = mo[p]; i = p; } mo[i] = e; };
    const lay = () => { const r = mo[0], e = mo.pop(); if (mo.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= mo.length) break; if (c + 1 < mo.length && mo[c + 1][0] < mo[c][0]) c++; if (mo[c][0] >= e[0]) break; mo[i] = mo[c]; i = c; } mo[i] = e; } return r; };
    while (mo.length) {
      const c = lay()[1]; if (xong[c]) continue; xong[c] = 1; if (c === B) break; const ci = c % w, cj = (c / w) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const i = ci + di, j = cj + dj; if ((!di && !dj) || i < 0 || j < 0 || i >= w || j >= h || !o[j * w + i] || (di && dj && (!o[cj * w + i] || !o[j * w + ci]))) continue;
        const n = j * w + i, v = g[c] + (di && dj ? Math.SQRT2 : 1); if (v < g[n]) { g[n] = v; cha[n] = c; them([v + Math.hypot(i - bi, j - bj), n]); }
      }
    }
    if (cha[B] < 0 && A !== B) return null;
    const tho = [[x2, z2]]; for (let c = B; c >= 0; c = cha[c]) tho.push([D.x0 + (c % w + .5) * O, D.z0 + (((c / w) | 0) + .5) * O]); tho.push([x, z]); tho.reverse();
    const ra = []; let i = 0; while (i < tho.length - 1) { let j = tho.length - 1; while (j > i + 1 && !thang(tho[i][0], tho[i][1], tho[j][0], tho[j][1], ban)) j--; ra.push(tho[j]); i = j; }
    return ra;
  }

  /* đi theo đường: trả hướng muốn đi; hết đường thì {x:0,z:0} và lo.xong = true. lo = {duong, i, nhanh} */
  function theo(ng, lo) {
    while (lo.i < lo.duong.length) {
      const p = lo.duong[lo.i], dx = p[0] - ng.x, dz = p[1] - ng.z, d = Math.hypot(dx, dz), cuoi = lo.i === lo.duong.length - 1;
      if (d < (cuoi ? .14 : .3)) { lo.i++; continue; }
      const v = cuoi ? Math.min(lo.nhanh, Math.max(.22, d / 1.3)) : lo.nhanh; return { x: dx / d * v, z: dz / d * v };
    }
    lo.xong = true; return { x: 0, z: 0 };
  }
  const daVao = ng => Math.abs(ng.x) < BAN.cua.x && ng.z < BAN.cua.z;
  return { BAN, R, DI, CHAY, kep, goc, cao, day, trong, buoc, thoang, duong, theo, daVao };
});
