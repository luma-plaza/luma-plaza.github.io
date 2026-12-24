/* Dữ liệu mẫu cho trang quản trị, chỉ chạy trên máy: quan-tri/index.html?mau=<số người>. Cùng khuôn với So.xem() + gy (server/src/so.js, admin.js). Cố định theo hạt giống để ảnh chụp so được.
   Trường hợp khó luôn có khi đủ người: tên đúng 18 chữ, chế độ đúng 28 chữ (người đầu tiên, đang online), người chưa chơi phút nào (người thứ ba), một ngày không ai vào (4 ngày trước),
   câu lỗi 240 ký tự, góp ý 1500 ký tự; ?mau=0 là sổ trống hẳn. Khuôn được so với máy chủ thật trong tools/thu-admin.js (node tools/thu-admin.js --mau). */
window.MAU_LENH = function (o, N) {                                 // các lệnh trả dữ liệu riêng, cùng khuôn với server/src/admin.js
  if (o.a === 'xemnhom') { const n = N ? Math.ceil(N * (o.nhom === 'nay' ? .3 : .7)) : 0; return { i: 'mau000000003', n, vang: n * o.g }; }
  if (o.a === 'guinhom') return { n: 60, xong: 60, bo: 0, con: 0 };
  if (o.a !== 'rank') return null;
  const nay = '2027-01-04', wk = o.wk || nay, end = Date.parse(wk + 'T00:00:00+07:00') + 7 * 864e5, dau = { wk, nay, end, xong: wk < nay ? 1 : 0, thuong: wk >= '2026-12-28' ? 1 : 0 };
  if (o.r == null) return Object.assign(dau, { dem: Array.from({ length: 20 }, (_, i) => N ? [0, 0, 0, 1, 0, 0, 2, 0, 0, 3, 1, 0, 4, 2, 5, 3, 8, 12, 25, 140][i] : 0) });
  const TT = ['roi', 'cho', 'chua', 'mat'], rows = Array.from({ length: 14 }, (_, i) => { const x = { pos: i < 10 ? i + 1 : i * 3, name: i === 2 ? 'Nguyễn Thị Hà Anhh' : 'Người ' + (i + 1), av: 'p1', p: 2400 - i * 97.5 }; if (N && (i % 2 === 0 || i > 9)) x.that = 1; if (dau.thuong && i < 10) { x.chips = 3000000 / (i + 1) | 0; x.gold = 120 - i * 9; if (x.that && wk !== nay) x.tt = TT[i / 2 % 4]; } return x; });
  return Object.assign(dau, { r: o.r, n: 50, that: rows.filter(x => x.that).length, rows });
};
window.MAU_QT = function (N) {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, ri = n => Math.floor(r() * n), now = Date.now(), H = 864e5, vn = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 10), A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const G = ['blocks', 'reef', 'swim', 'poker', 'bonbon', 'slice', 'roe'], TEN = ['Nam', 'Hà', 'Minh Anh', 'Tuấn', 'Người chơi tên dài', 'Linh', '<i>Bảo</i>', 'Khánh Vy'];
  const DAI = 'Nguyễn Hoàng Phương Anh Thư'.slice(0, 18), CHE_DO = 'Thử thách ngày, cực khó nhất nhé'.slice(0, 28), TRONG = 4, dai = (x, n) => x.repeat(Math.ceil(n / x.length)).slice(0, n);
  const ngay = Array.from({ length: 14 }, (_, i) => ({ d: vn(now - i * H), n: 0, u: {}, g: {} })), ng = [];
  for (let i = 0; i < N; i++) {
    const c = Array.from({ length: 8 }, () => A[ri(A.length)]).join(''), tu = i ? ri(14) || 0 : 13, p = { c, name: i ? TEN[i % TEN.length] + (i >= TEN.length ? ' ' + i : '') : DAI, lv: 1 + ri(30), rk: ri(3) ? 0 : 1 + ri(20), av: 'p1', ng: 0, d: '', tg: {}, gd: ri(3000), pc: ri(900000), q: ri(9) ? 0 : 1, khoa: ri(25) ? 0 : 1, t0: now - (tu === TRONG ? tu + 1 : tu) * H, cu: ri(8) ? 0 : 1, seen: 0, g: '', s: '' };
    const dau = tu === TRONG ? tu + 1 : tu;
    for (let k = dau; k >= 0; k--) { if (k === TRONG || (k !== dau && (i || k) && r() < .55)) continue; const D = ngay[k]; p.ng++; p.d = D.d; p.seen = now - k * H - (k || !i ? 0 : ri(5) ? ri(4e7) : 0); if (k === dau && !p.cu) D.n++; D.u[c] = 0; if (i === 2) continue;
      for (let j = 0; j <= ri(3); j++) { const g = G[Math.min(ri(7), ri(7))], ms = 60000 * (1 + ri(40)); p.g = g; p.tg[g] = (p.tg[g] || 0) + ms; D.u[c] += ms; const x = D.g[g] = D.g[g] || { ms: 0, u: [] }; x.ms += ms; if (!x.u.includes(c)) x.u.push(c); } }
    p.on = now - p.seen < 150000 ? 1 : 0; if (p.on) p.s = i ? ['Vô tận', 'Màn 12', ''][ri(3)] : CHE_DO; ng.push(p);
  }
  ng.sort((a, b) => b.on - a.on || b.seen - a.seen);
  const ql = []; for (let i = 1; i < 14; i++) { const ai = ng.filter(p => !p.cu && vn(p.t0) === ngay[i].d); if (ai.length) ql.push({ d: ngay[i].d, n: ai.length, d1: i > 1 ? ai.filter(p => p.c in ngay[i - 1].u).length : null, d7: i > 7 ? ai.filter(p => [1, 2, 3, 4, 5, 6, 7].some(k => p.c in ngay[i - k].u)).length : null }); }
  const loi = N ? [{ k: 'a1', g: 'slice', msg: 'TypeError: Cannot read properties of null (reading \'x\')', src: '/slice/game/slice.js?v=12:240', ver: 'lpz-v389', n: 14, u: 3, may: { ios: 12, android: 2 }, t0: now - 2 * H, t: now - 6e5, lai: 1 }, { k: 'a2', g: 'plaza', msg: 'RangeError: Invalid array length <b>', src: '/plaza/plaza.js?v=140:88', ver: '', n: 1, u: 1, may: { pc: 1 }, t0: now - 5e6, t: now - 5e6 }, { k: 'a3', g: 'reef', msg: 'ReferenceError: caVoi is not defined', src: '/fish/game/fish.js?v=60:1204', ver: 'lpz-v388', n: 40, u: 9, may: { android: 30, ios: 10 }, t0: now - 6 * H, t: now - 3 * H, done: 1 }, { k: 'a4', g: 'bonbon', msg: dai('TypeError: khongPhaiHamNaoCaDayNhe_', 240), src: '/bonbon/game/' + dai('tep-rat-dai-', 120) + '.js:1', ver: 'lpz-v389', n: 1234, u: 500, may: { ios: 700, android: 500, pc: 34 }, t0: now - 20 * H, t: now - 9e6 }] : [];
  if (loi.length) loi.sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || b.t - a.t);
  const gy = N ? [{ k: 'f:1', t: now - 4e6, msg: 'Slice hay quá <b>!</b> Cho thêm trùm đi ạ', contact: 'Zalo Hà', ver: 'plaza lpz-v389', plat: 'web', c: 'ABCDEFGH', name: 'Hà' }, { k: 'f:2', t: now - 8e6, msg: dai('Góp ý rất dài để xem khung có giữ được không. ', 1500), contact: dai('lienhe@vidu.vn ', 120), ver: 'plaza lpz-v389', plat: 'android' }, { k: 'f:0', t: now - 3 * H, msg: 'Chữ hơi nhỏ', contact: '', ver: 'plaza lpz-v388', plat: 'ios-web', done: 1, c: 'ABCDEFGH', name: 'Hà', tl: [{ i: 'gy-mau00001', x: 'Cảm ơn bạn, bản sau chữ to hơn.', g: 20, t: now - 2 * H }] }] : [];
  return { now, nay: vn(now), ng, ngay: ngay.filter(x => Object.keys(x.u).length), ql, loi, gy, cfg: { tb: N ? { i: 'mau00001', x: dai('Tối nay có bản mới, mọi người vào thử nhé! ', 200), t: now - 36e5, het: now + 2 * H } : null, hen: N ? { i: 'mau00002', x: 'Mùa rank đầu tiên bắt đầu hôm nay!', tu: now + H, het: now + 4 * H } : null, dong: N ? { roe: { x: 'Đang sửa lỗi', t: now - 9e6, mo: now + 6 * 36e5 }, swim: { x: '', t: now - 9e6 } } : {} }, log: N ? [{ t: now - 9e6, a: 'dong', x: 'roe: Đang sửa lỗi' }, { t: now - 1e7, a: 'qua', x: '50 Vàng cho Nam', c: 'ABCDEFGH' }] : [],
    dot: N ? [{ i: 'mau000000001', nhom: 'nay', g: 10, x: 'Cảm ơn mọi người', t: now - 6e5, n: 180, xong: 120, bo: 2, con: 58 }, { i: 'mau000000002', nhom: '7ng', g: 5, x: '', t: now - H, n: 90, xong: 90, bo: 0, con: 0 }] : [] };
};
