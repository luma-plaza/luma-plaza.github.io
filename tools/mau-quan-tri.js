/* Dữ liệu mẫu cho trang quản trị, chỉ chạy trên máy: quan-tri/index.html?mau=<số người>. Cùng khuôn với So.xem() + gy (server/src/so.js, admin.js). Cố định theo hạt giống để ảnh chụp so được. */
window.MAU_QT = function (N) {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, ri = n => Math.floor(r() * n), now = Date.now(), H = 864e5, vn = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 10), A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const G = ['blocks', 'reef', 'swim', 'poker', 'bonbon', 'slice', 'roe'], TEN = ['Nam', 'Hà', 'Minh Anh', 'Tuấn', 'Người chơi tên dài', 'Linh', '<i>Bảo</i>', 'Khánh Vy'];
  const ngay = Array.from({ length: 14 }, (_, i) => ({ d: vn(now - i * H), n: 0, u: {}, g: {} })), ng = [];
  for (let i = 0; i < N; i++) {
    const c = Array.from({ length: 8 }, () => A[ri(A.length)]).join(''), tu = ri(14), p = { c, name: TEN[i % TEN.length] + (i >= TEN.length ? ' ' + i : ''), lv: 1 + ri(30), rk: ri(3) ? 0 : 1 + ri(20), av: 'p1', ng: 0, d: '', tg: {}, gd: ri(3000), pc: ri(900000), q: ri(9) ? 0 : 1, khoa: ri(25) ? 0 : 1, t0: now - tu * H, cu: ri(8) ? 0 : 1, seen: 0, g: '', s: '' };
    for (let k = tu; k >= 0; k--) { if (k !== tu && r() < .55) continue; const D = ngay[k]; p.ng++; p.d = D.d; p.seen = now - k * H - (k ? 0 : ri(5) ? ri(4e7) : 0); if (k === tu && !p.cu) D.n++; D.u[c] = 0;
      for (let j = 0; j <= ri(3); j++) { const g = G[Math.min(ri(7), ri(7))], ms = 60000 * (1 + ri(40)); p.g = g; p.tg[g] = (p.tg[g] || 0) + ms; D.u[c] += ms; const x = D.g[g] = D.g[g] || { ms: 0, u: [] }; x.ms += ms; if (!x.u.includes(c)) x.u.push(c); } }
    p.on = now - p.seen < 150000 ? 1 : 0; if (p.on) p.s = ['Vô tận', 'Màn 12', ''][ri(3)]; ng.push(p);
  }
  ng.sort((a, b) => b.on - a.on || b.seen - a.seen);
  const ql = []; for (let i = 1; i < 14; i++) { const ai = ng.filter(p => !p.cu && vn(p.t0) === ngay[i].d); if (ai.length) ql.push({ d: ngay[i].d, n: ai.length, d1: i > 1 ? ai.filter(p => p.c in ngay[i - 1].u).length : null, d7: i > 7 ? ai.filter(p => [1, 2, 3, 4, 5, 6, 7].some(k => p.c in ngay[i - k].u)).length : null }); }
  const loi = N ? [{ k: 'a1', g: 'slice', msg: 'TypeError: Cannot read properties of null (reading \'x\')', src: '/slice/game/slice.js?v=12:240', ver: 'lpz-v389', n: 14, u: 3, may: { ios: 12, android: 2 }, t0: now - 2 * H, t: now - 6e5, lai: 1 }, { k: 'a2', g: 'plaza', msg: 'RangeError: Invalid array length <b>', src: '/plaza/plaza.js?v=140:88', ver: '', n: 1, u: 1, may: { pc: 1 }, t0: now - 5e6, t: now - 5e6 }, { k: 'a3', g: 'reef', msg: 'ReferenceError: caVoi is not defined', src: '/fish/game/fish.js?v=60:1204', ver: 'lpz-v388', n: 40, u: 9, may: { android: 30, ios: 10 }, t0: now - 6 * H, t: now - 3 * H, done: 1 }] : [];
  const gy = N ? [{ k: 'f:1', t: now - 4e6, msg: 'Slice hay quá <b>!</b> Cho thêm trùm đi ạ', contact: 'Zalo Hà', ver: 'plaza lpz-v389', plat: 'web' }, { k: 'f:0', t: now - 3 * H, msg: 'Chữ hơi nhỏ', contact: '', ver: 'plaza lpz-v388', plat: 'ios-web', done: 1 }] : [];
  return { now, nay: vn(now), ng, ngay: ngay.filter(x => Object.keys(x.u).length), ql, loi, gy, cfg: { tb: null, dong: N ? { roe: { x: 'Đang sửa lỗi', t: now - 9e6 } } : {} }, log: N ? [{ t: now - 9e6, a: 'dong', x: 'roe: Đang sửa lỗi' }, { t: now - 1e7, a: 'qua', x: '50 Vàng cho Nam' }] : [] };
};
