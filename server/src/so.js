/* Sổ chung cho trang quản trị (docs/superpowers/specs/2026-12-24-quan-tri-design.md).
 * Hộp mỗi người (friends.js Box) tự báo vào đây tối đa mỗi phút một lần; sổ không bao giờ nhận tin nhắn hay danh sách bạn.
 * Logic trong class So (thuần, test bằng Node); SoChung chỉ nối với storage. Chỉ PlayerBox và admin.js gọi, không mở ra ngoài.
 * l:<khóa> một lỗi game tự báo (kit/bao-loi.js), gộp theo game + câu lỗi + chỗ lỗi; giữ 30 ngày từ lần cuối, không gắn với hồ sơ
 * Kho: p:<mã> một người · d:<yyyy-mm-dd> một ngày (giờ Việt Nam) · cfg thông báo và game đang đóng · log nhật ký chỉnh
 * d.m {game: {chế độ: ms}} · d.v {mã: [Vàng đầu ngày, Vàng mới nhất, Chip đầu ngày, Chip mới nhất]} · d.t [tổng Vàng, tổng Chip mọi người lúc cuối ngày]; Vàng, Chip do máy người chơi báo
 * ban {mã bàn: {n người, may, m kiểu, r phòng, t0, t}} bàn Card online đang có người, bàn tự báo (table-do.js)
 * quà nhiều người: qn bản xem trước (một bản, sống 30 phút) · q:<mã đợt> đợt đã gửi, còn danh sách chờ thì gửi tiếp được; xong thì chỉ còn số đếm
 */
import { PHO_NGAY } from './pho.js';
export const ON_SO = 150000, NGAY_GIU = 60, LOG_GIU = 300, LOI_NGAY = 30, LOI_MAX = 200, LOI_MAY = 500, LOI_PHUT = 60, XEM_GIU = 30 * 60000, DOT_GIU = 20, BAN_MS = 15 * 60000, CD_MAX = 30;         // online: báo trong 2 phút rưỡi gần đây (hộp báo mỗi phút, máy khách báo mỗi 30 giây)
export const ngayVN = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 10);
const soBan = v => Number((String(v || '').match(/v(\d+)$/) || [])[1]) || 0;
const MS_MAX = 10 * 60000, so = v => Math.max(0, Math.floor(Number(v) || 0));

// tên chế độ để đếm phút chơi: bỏ số màn và tên bể người chơi tự đặt, chỉ còn tên chế độ
export const cheDo = (g, s) => { s = String(s || ''); if (g === 'reef') return /^(Giữ Rạn|Vua Rạn)$/.test(s) ? s : 'Nuôi cá'; if (s === 'Màn chờ' || s === 'Chọn màn' || !s) return 'Màn chờ'; if (g === 'bonbon' && /^Màn \d/.test(s)) return 'Hành trình'; return s.replace(/[|\d]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 24) || 'Khác'; };

export class So {
  /* kho: {list(tiền tố) → Map, get, put, del} bất đồng bộ */
  constructor(kho, now) { this.kho = kho; this.now = now || Date.now; }
  load() {
    return this.ld = this.ld || (async () => {
      const [p, d, l, cfg, log] = await Promise.all([this.kho.list('p:'), this.kho.list('d:'), this.kho.list('l:'), this.kho.get('cfg'), this.kho.get('log')]);
      this.p = new Map([...p].map(([k, v]) => [k.slice(2), v])); this.d = new Map([...d].map(([k, v]) => [k.slice(2), v])); this.l = new Map([...l].map(([k, v]) => [k.slice(2), v]));
      this.cfg = Object.assign({ tb: null, hen: null, dong: {} }, cfg); this.log = log || [];
      this.tv = 0; this.tc = 0; for (const p of this.p.values()) { this.tv += so(p.gd); this.tc += so(p.pc); }
    })().catch(e => { this.ld = null; throw e; });
  }
  async ngay(k) {
    let d = this.d.get(k);
    if (!d) { this.d.set(k, d = { n: 0, u: {}, g: {} }); for (const x of [...this.d.keys()].sort().slice(0, -NGAY_GIU)) { this.d.delete(x); await this.kho.del('d:' + x); } }
    return d;
  }
  // o: {c, name, lv, rk, av, tao (lúc tạo hồ sơ, 0 = không rõ), g, s, ms: {game: mili giây từ lần báo trước}, gd, pc, q, khoa}
  async bao(o) {
    await this.load(); const t = this.now(), k = ngayVN(t), cu = this.p.get(o.c), d = await this.ngay(k);
    const p = cu || { c: o.c, t0: o.tao || t, cu: o.tao ? 0 : 1, ng: 0, d: '', tg: {} };           // cu: hồ sơ có từ trước khi có sổ, không rõ ngày vào đầu
    if (!cu && o.tao && ngayVN(o.tao) === k) d.n++;
    if (p.d !== k) { p.d = k; p.ng++; }
    const co = o.gd != null && o.pc != null, gd = co ? so(o.gd) : so(p.gd), pc = co ? so(o.pc) : so(p.pc);      // lần báo không kèm ví: giữ số cũ, không coi là 0
    if (co) {
      const v = d.v = d.v || {}, moi = !p.cu && ngayVN(p.t0) === k && !p.vi;                       // người mới bắt đầu từ 0 Vàng, 20.000 Chip; người chưa từng ghi ví thì lấy lần đầu thấy làm mốc
      if (!v[o.c]) v[o.c] = moi ? [0, 0, 20000, 20000] : p.vi ? [so(p.gd), 0, so(p.pc), 0] : [gd, 0, pc, 0]; v[o.c][1] = gd; v[o.c][3] = pc; p.vi = 1;
      this.tv += gd - (cu ? so(p.gd) : 0); this.tc += pc - (cu ? so(p.pc) : 0); d.t = [this.tv, this.tc];
    }
    Object.assign(p, { name: o.name, lv: o.lv, rk: o.rk || 0, av: o.av, g: o.g || '', s: o.s || '', gd, pc, q: so(o.q), khoa: o.khoa ? 1 : 0, seen: t });
    d.u[o.c] = d.u[o.c] || 0;
    for (const [g, v] of Object.entries(o.ms || {})) {
      const ms = Math.min(MS_MAX, so(v)); if (!ms) continue;
      p.tg[g] = (p.tg[g] || 0) + ms; d.u[o.c] += ms;
      const x = d.g[g] = d.g[g] || { ms: 0, u: {} }; x.ms += ms; x.u[o.c] = 1;
    }
    for (const [z, v] of Object.entries(o.mc || {})) {
      const i = z.indexOf('|'), g = z.slice(0, i), c = z.slice(i + 1), ms = Math.min(MS_MAX, so(v)); if (i < 1 || !ms) continue;
      const x = (d.m = d.m || {})[g] = d.m[g] || {}, ten = Object.prototype.hasOwnProperty.call(x, c) || Object.keys(x).length < CD_MAX ? c : 'Khác'; x[ten] = (x[ten] || 0) + ms;      // tên do máy khách gửi: chặn số lượng
    }
    this.p.set(o.c, p); await this.kho.put('p:' + o.c, p); await this.kho.put('d:' + k, d);
    return { ok: true };
  }
  // người chơi xóa hồ sơ: gỡ tên và mã, số liệu ngày chỉ còn mã vô danh
  async xoa(c) {
    await this.load(); const cp = this.p.get(c); if (cp) { this.tv -= so(cp.gd); this.tc -= so(cp.pc); } this.p.delete(c); await this.kho.del('p:' + c);
    for (const [k, d] of this.d) {
      if (!(c in d.u)) continue; const an = 'x' + crypto.randomUUID().slice(0, 12);
      d.u[an] = d.u[c]; delete d.u[c]; if (d.v && d.v[c]) { d.v[an] = d.v[c]; delete d.v[c]; } Object.values(d.g).forEach(x => { if (x.u[c]) { x.u[an] = 1; delete x.u[c]; } });
      await this.kho.put('d:' + k, d);
    }
    const qn = await this.kho.get('qn'); if (qn && qn.cho.includes(c)) { qn.cho = qn.cho.filter(x => x !== c); await this.kho.put('qn', qn); }
    for (const [k, v] of await this.kho.list('q:')) if (v.cho && v.cho.includes(c)) { v.cho = v.cho.filter(x => x !== c); v.bo++; if (!v.cho.length) delete v.cho; await this.kho.put(k, v); }
    if (this.log.some(x => x.c === c)) { this.log = this.log.map(x => x.c === c ? { t: x.t, a: x.a, x: '(đã xóa hồ sơ)' } : x); await this.kho.put('log', this.log); }
    return { ok: true };
  }
  // một lần máy khách báo lỗi. o: {k khóa gộp, g, ver, msg, src, may: ios|android|pc, m: mã ngẫu nhiên của máy}
  async loi(o) {
    await this.load(); const t = this.now(), ph = Math.floor(t / 60000);
    if (this.lp !== ph) { this.lp = ph; this.ln = 0; } if (++this.ln > LOI_PHUT) return { ok: true, bo: 1 };       // chặn dồn dập cả sổ
    await this.donLoi(t);
    let x = this.l.get(o.k);
    if (!x) {
      if (this.l.size >= LOI_MAX) { const cu = [...this.l].sort((a, b) => (b[1].done ? 1 : 0) - (a[1].done ? 1 : 0) || a[1].t - b[1].t)[0][0]; this.l.delete(cu); await this.kho.del('l:' + cu); }   // đầy: bỏ lỗi đã xử lý trước, rồi tới lỗi cũ nhất
      x = { g: o.g, msg: o.msg, src: o.src, n: 0, m: [], may: {}, t0: t };
    }
    if (x.done && soBan(o.ver) > soBan(x.done)) { delete x.done; x.lai = 1; }                                        // đã xử lý mà bản mới hơn vẫn gặp: mở lại; máy còn chạy bản cũ thì không
    x.n++; if (soBan(o.ver) >= soBan(x.ver)) x.ver = o.ver; x.t = t; x.src = o.src; x.may[o.may] = (x.may[o.may] || 0) + 1; if (o.m && !x.m.includes(o.m) && x.m.length < LOI_MAY) x.m.push(o.m);
    this.l.set(o.k, x); await this.kho.put('l:' + o.k, x); return { ok: true };
  }
  async donLoi(t) { for (const [k, x] of [...this.l]) if (t - x.t > LOI_NGAY * 864e5) { this.l.delete(k); await this.kho.del('l:' + k); } }
  async loiXong(k, on) { await this.load(); const x = this.l.get(k); if (!x) return { err: 'Lỗi này không còn trong sổ.' }; if (on) { x.done = x.ver || '-'; delete x.lai; } else delete x.done; await this.kho.put('l:' + k, x); return { ok: true }; }
  // tỉ lệ quay lại theo ngày vào đầu, 28 ngày: n người mới; d1 vào lại hôm sau; d7 vào lại ít nhất một lần trong 7 ngày sau. null: chưa đủ ngày để biết
  quayLai(nay) {
    const cong = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10), out = [];
    for (let i = 1; i <= 28; i++) {
      const d = cong(nay, -i), ai = [...this.p.values()].filter(p => !p.cu && ngayVN(p.t0) === d); if (!ai.length) continue;
      const co = (c, n) => { const x = this.d.get(cong(d, n)); return !!x && c in x.u; };
      out.push({ d, n: ai.length, d1: cong(d, 1) < nay ? ai.filter(p => co(p.c, 1)).length : null, d7: cong(d, 7) < nay ? ai.filter(p => [1, 2, 3, 4, 5, 6, 7].some(n => co(p.c, n))).length : null });
    }
    return out;
  }
  // Vàng và Chip 14 ngày. ngay: [{d, v, c tổng cuối ngày | null, vt, vg, ct, cg tăng và giảm trong ngày}] · top.v1, v7, c1, c7: [{c, n tăng ròng, m ngày tăng nhiều nhất}]
  // Tăng = số cuối trừ số đầu ngày của từng người. Đây là số máy người chơi tự báo: dấu hiệu để xem, không phải bằng chứng.
  vang(nay) {
    const ds = [...this.d.keys()].sort().slice(-14).reverse(), top = {};
    const ngay = ds.map(k => { const d = this.d.get(k), o = { d: k, v: d.t ? d.t[0] : null, c: d.t ? d.t[1] : null, vt: 0, vg: 0, ct: 0, cg: 0 }; for (const [a, b, x, y] of Object.values(d.v || {})) { if (b > a) o.vt += b - a; else o.vg += a - b; if (y > x) o.ct += y - x; else o.cg += x - y; } return o; });
    for (const [ten, i, n] of [['v1', 0, 1], ['v7', 0, 7], ['c1', 2, 1], ['c7', 2, 7]]) {
      const g = {}; for (const k of ds) { if ((Date.parse(nay) - Date.parse(k)) / 864e5 >= n) continue; for (const [c, v] of Object.entries(this.d.get(k).v || {})) { if (!this.p.has(c)) continue; const x = g[c] = g[c] || { c, n: 0, m: 0 }, t = v[i + 1] - v[i]; x.n += t; x.m = Math.max(x.m, t); } }
      top[ten] = Object.values(g).filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 10);
    }
    return { ngay, top };
  }
  async banBao(code, o) {
    const t = this.now(), b = await this.kho.get('ban') || {}; for (const k of Object.keys(b)) if (t - b[k].t > BAN_MS) delete b[k];
    if (o && o.n > 0) b[code] = { n: o.n, may: o.may, m: o.m, r: o.r, t0: b[code] ? b[code].t0 : t, t }; else delete b[code]; await this.kho.put('ban', b); return { ok: true };
  }
  async banDang() { const t = this.now(); return Object.values(await this.kho.get('ban') || {}).filter(x => t - x.t <= BAN_MS).sort((a, b) => b.n - a.n || a.t0 - b.t0).map(({ t: _, ...x }) => x); }      // không trả mã bàn
  async xem() {
    await this.load(); const t = this.now(); await this.donLoi(t); await this.toiGio();
    const ng = [...this.p.values()].map(({ vi, ...p }) => Object.assign(p, { on: t - p.seen < ON_SO ? 1 : 0 })).sort((a, b) => b.on - a.on || b.seen - a.seen);
    // u: {mã: mili giây chơi trong ngày}; mỗi ngày kèm mã người theo từng game, để trang admin đếm đúng người khi gộp nhiều ngày
    const ngay = [...this.d.keys()].sort().slice(-14).reverse().map(k => { const d = this.d.get(k); return { d: k, n: d.n, u: d.u, m: d.m || {}, g: Object.fromEntries(Object.entries(d.g).map(([g, x]) => [g, { ms: x.ms, u: Object.keys(x.u) }])) }; });
    const loi = [...this.l].map(([k, x]) => { const { m, done, ...y } = x; return Object.assign({ k, u: m.length }, y, done ? { done: 1 } : {}); }).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || b.t - a.t);
    return { now: t, nay: ngayVN(t), ng, ngay, ql: this.quayLai(ngayVN(t)), loi, vang: this.vang(ngayVN(t)), ban: await this.banDang(), cfg: this.cfg, log: this.log.slice(0, 100), dot: [...await this.kho.list('q:')].map(([, { cho, ...v }]) => Object.assign(v, { con: (cho || []).length })).sort((a, b) => b.t - a.t) };
  }
  // việc đã tới giờ: tin hẹn thành tin đang hiện, game hẹn mở thì mở. Gọi trước mọi lần đọc cấu hình, không cần đồng hồ riêng
  async toiGio() {
    const t = this.now(), c = this.cfg; let doi = false, log = false;
    if (c.hen && c.hen.tu <= t) { const { tu, ...b } = c.hen; c.tb = Object.assign(b, { t: tu }); c.hen = null; doi = true; }
    for (const [g, v] of Object.entries(c.dong)) if (v.mo && v.mo <= t) { delete c.dong[g]; this.log.unshift({ t: v.mo, a: 'tumo', x: g }); doi = log = true; }
    if (doi) await this.kho.put('cfg', c); if (log) { this.log.sort((a, b) => b.t - a.t); await this.kho.put('log', this.log); }
  }
  // dong: {game: lý do}; mo: {game: giờ tự mở}; ke: lần đổi kế tiếp, để máy chủ biên khỏi giữ bản cũ quá giờ
  async cau() {
    await this.load(); await this.toiGio(); const { tb: b, hen, dong } = this.cfg, t = this.now(), co = b && b.het > t, mo = Object.fromEntries(Object.entries(dong).filter(x => x[1].mo).map(([g, v]) => [g, v.mo]));
    return { tb: co ? { i: b.i, x: b.x } : null, dong: Object.fromEntries(Object.entries(dong).map(([g, v]) => [g, v.x])), mo, sk: { t, tat: this.cfg.sk || [] }, ke: Math.min(...[co && b.het, hen && hen.tu, ...Object.values(mo)].filter(Boolean), 9e15) };
  }
  // ----- quà cho nhiều người -----
  // chốt danh sách ngay lúc xem trước: gửi đúng những người đã đếm. nhom 'nay' | '7ng'
  async nhomXem(nhom, g, x, i) {
    await this.load(); const t = this.now(), nay = ngayVN(t), tu = nhom === 'nay' ? nay : ngayVN(t - 6 * 864e5), cho = [...this.p.values()].filter(p => p.d >= tu).map(p => p.c);
    await this.kho.put('qn', { i, nhom, g, x, t, cho }); return { i, n: cho.length, vang: cho.length * g };
  }
  async dot(i) { return (await this.kho.get('q:' + i)) || null; }
  // lấy tối đa max người còn chờ của đợt i; lần đầu thì biến bản xem trước thành đợt thật
  async nhomLay(i, max) {
    await this.load(); let d = await this.dot(i), moi = 0;
    if (!d) {
      const q = await this.kho.get('qn'); if (!q || q.i !== i || this.now() - q.t > XEM_GIU) return { err: 'Bản xem trước đã cũ, xem lại nhé.' };
      if (!q.cho.length) return { err: 'Nhóm này chưa có ai.' };
      d = { i, nhom: q.nhom, g: q.g, x: q.x, t: this.now(), n: q.cho.length, xong: 0, bo: 0, cho: q.cho }; await this.kho.put('q:' + i, d); await this.kho.del('qn'); moi = 1;
      const cu = [...await this.kho.list('q:')].filter(([, v]) => !(v.cho || []).length).sort((a, b) => b[1].t - a[1].t).slice(DOT_GIU); for (const [k] of cu) await this.kho.del(k);
    }
    return { g: d.g, x: d.x, n: d.n, moi, ds: (d.cho || []).slice(0, max) };
  }
  // xong: [[mã, số quà chờ]] đã vào hộp; bo: [mã] không nhận được (đã xóa hồ sơ, đầy quà)
  async nhomXong(i, xong, bo) {
    await this.load(); const d = await this.dot(i); if (!d) return { err: 'Không còn đợt quà này.' };
    const cho = new Set(d.cho || []); for (const [c, q] of xong) if (cho.delete(c)) { d.xong++; const p = this.p.get(c); if (p) { p.q = q; await this.kho.put('p:' + c, p); } } for (const c of bo) if (cho.delete(c)) d.bo++;
    if (cho.size) d.cho = [...cho]; else delete d.cho; await this.kho.put('q:' + i, d); return { n: d.n, xong: d.xong, bo: d.bo, con: cho.size };
  }
  async ghi(c, o) { await this.load(); const p = this.p.get(c); if (p) { Object.assign(p, o); await this.kho.put('p:' + c, p); } return { ok: true }; }
  // {tb: {i, x, het, tu?} | null} (tu ở tương lai: để vào cfg.hen, tin đang hiện vẫn giữ tới giờ đó) · {hen: null} bỏ hẹn · {sk: mã sự kiện | '*', on} · {dong: game, x: lý do | null, mo?: giờ tự mở}
  async dat(o) {
    await this.load(); await this.toiGio(); const t = this.now();
    if (o.tb && o.tb.tu > t) this.cfg.hen = { i: o.tb.i, x: o.tb.x, tu: o.tb.tu, het: o.tb.het };
    else if ('tb' in o) this.cfg.tb = o.tb ? { i: o.tb.i, x: o.tb.x, t, het: o.tb.het } : null;
    if ('hen' in o) this.cfg.hen = null;
    if (o.sk) { const c = (this.cfg.sk || []).filter(x => x !== o.sk); this.cfg.sk = o.on ? c : c.concat(o.sk); }      // sự kiện Card đang tắt; '*' là tắt hết
    if (o.dong) { if (o.x == null) delete this.cfg.dong[o.dong]; else this.cfg.dong[o.dong] = Object.assign({ x: o.x, t }, o.mo > t ? { mo: o.mo } : {}); }
    await this.kho.put('cfg', this.cfg); return { ok: true };
  }
  /* giờ chạy phố chung trong ngày (pho.js). Quá PHO_NGAY hoặc Sếp đóng phố ở trang quản trị thì con = false */
  async phoGio(ms) { await this.load(); const d = ngayVN(this.now()), p = await this.kho.get('pho') || {}, v = p.d === d ? p.ms : 0, moi = v + Math.min(600000, Math.max(0, +ms || 0)); if (moi !== v || p.d !== d) await this.kho.put('pho', { d, ms: moi }); return { con: moi < PHO_NGAY && !this.cfg.dong.pho, ms: moi }; }
  async nhatKy(a, x, c) { await this.load(); this.log.unshift(Object.assign({ t: this.now(), a, x }, c ? { c } : {})); this.log = this.log.slice(0, LOG_GIU); await this.kho.put('log', this.log); return { ok: true }; }
}

const LENH = ['bao', 'xoa', 'xem', 'cau', 'ghi', 'dat', 'nhatKy', 'loi', 'loiXong', 'nhomXem', 'nhomLay', 'nhomXong', 'banBao', 'phoGio'];
export class SoChung {
  constructor(ctx) {
    const st = ctx.storage;
    this.so = new So({ list: prefix => st.list({ prefix }), get: k => st.get(k), put: (k, v) => st.put(k, v), del: k => st.delete(k) });
  }
  async fetch(req) { const { f, a } = await req.json(); if (!LENH.includes(f)) return Response.json({ err: 'Không hiểu.' }, { status: 400 }); return Response.json(await this.so[f](...a)); }
}
export const goiSo = async (env, f, ...a) => { const r = await env.SO.get(env.SO.idFromName('so')).fetch('https://so/', { method: 'POST', body: JSON.stringify({ f, a }) }); if (!r.ok) throw new Error('sổ ' + r.status); return r.json(); };
