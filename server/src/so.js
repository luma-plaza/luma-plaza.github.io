/* Sổ chung cho trang quản trị (docs/superpowers/specs/2026-12-24-quan-tri-design.md).
 * Hộp mỗi người (friends.js Box) tự báo vào đây tối đa mỗi phút một lần; sổ không bao giờ nhận tin nhắn hay danh sách bạn.
 * Logic trong class So (thuần, test bằng Node); SoChung chỉ nối với storage. Chỉ PlayerBox và admin.js gọi, không mở ra ngoài.
 * Kho: p:<mã> một người · d:<yyyy-mm-dd> một ngày (giờ Việt Nam) · cfg thông báo và game đang đóng · log nhật ký chỉnh
 */
export const ON_SO = 150000, NGAY_GIU = 60, LOG_GIU = 300;         // online: báo trong 2 phút rưỡi gần đây (hộp báo mỗi phút, máy khách báo mỗi 30 giây)
export const ngayVN = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 10);
const MS_MAX = 10 * 60000, so = v => Math.max(0, Math.floor(Number(v) || 0));

export class So {
  /* kho: {list(tiền tố) → Map, get, put, del} bất đồng bộ */
  constructor(kho, now) { this.kho = kho; this.now = now || Date.now; }
  load() {
    return this.ld = this.ld || (async () => {
      const [p, d, cfg, log] = await Promise.all([this.kho.list('p:'), this.kho.list('d:'), this.kho.get('cfg'), this.kho.get('log')]);
      this.p = new Map([...p].map(([k, v]) => [k.slice(2), v])); this.d = new Map([...d].map(([k, v]) => [k.slice(2), v]));
      this.cfg = cfg || { tb: null, dong: {} }; this.log = log || [];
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
    Object.assign(p, { name: o.name, lv: o.lv, rk: o.rk || 0, av: o.av, g: o.g || '', s: o.s || '', gd: so(o.gd), pc: so(o.pc), q: so(o.q), khoa: o.khoa ? 1 : 0, seen: t });
    d.u[o.c] = d.u[o.c] || 0;
    for (const [g, v] of Object.entries(o.ms || {})) {
      const ms = Math.min(MS_MAX, so(v)); if (!ms) continue;
      p.tg[g] = (p.tg[g] || 0) + ms; d.u[o.c] += ms;
      const x = d.g[g] = d.g[g] || { ms: 0, u: {} }; x.ms += ms; x.u[o.c] = 1;
    }
    this.p.set(o.c, p); await this.kho.put('p:' + o.c, p); await this.kho.put('d:' + k, d);
    return { ok: true };
  }
  // người chơi xóa hồ sơ: gỡ tên và mã, số liệu ngày chỉ còn mã vô danh
  async xoa(c) {
    await this.load(); this.p.delete(c); await this.kho.del('p:' + c);
    for (const [k, d] of this.d) {
      if (!(c in d.u)) continue; const an = 'x' + crypto.randomUUID().slice(0, 12);
      d.u[an] = d.u[c]; delete d.u[c]; Object.values(d.g).forEach(x => { if (x.u[c]) { x.u[an] = 1; delete x.u[c]; } });
      await this.kho.put('d:' + k, d);
    }
    if (this.log.some(x => x.c === c)) { this.log = this.log.map(x => x.c === c ? { t: x.t, a: x.a, x: '(đã xóa hồ sơ)' } : x); await this.kho.put('log', this.log); }
    return { ok: true };
  }
  async xem() {
    await this.load(); const t = this.now();
    const ng = [...this.p.values()].map(p => Object.assign({}, p, { on: t - p.seen < ON_SO ? 1 : 0 })).sort((a, b) => b.on - a.on || b.seen - a.seen);
    // mỗi ngày kèm mã người theo từng game, để trang admin đếm đúng người khi gộp nhiều ngày
    const ngay = [...this.d.keys()].sort().slice(-14).reverse().map(k => { const d = this.d.get(k); return { d: k, n: d.n, u: Object.keys(d.u), g: Object.fromEntries(Object.entries(d.g).map(([g, x]) => [g, { ms: x.ms, u: Object.keys(x.u) }])) }; });
    return { now: t, nay: ngayVN(t), ng, ngay, cfg: this.cfg, log: this.log.slice(0, 100) };
  }
  async cau() { await this.load(); const b = this.cfg.tb; return { tb: b && b.het > this.now() ? { i: b.i, x: b.x } : null, dong: Object.fromEntries(Object.entries(this.cfg.dong).map(([g, v]) => [g, v.x])) }; }
  async ghi(c, o) { await this.load(); const p = this.p.get(c); if (p) { Object.assign(p, o); await this.kho.put('p:' + c, p); } return { ok: true }; }
  async dat(o) {                                                    // {tb: {i, x, het} | null} hoặc {dong: game, x: lý do | null}
    await this.load(); const t = this.now();
    if ('tb' in o) this.cfg.tb = o.tb ? { i: o.tb.i, x: o.tb.x, t, het: o.tb.het } : null;
    if (o.dong) { if (o.x == null) delete this.cfg.dong[o.dong]; else this.cfg.dong[o.dong] = { x: o.x, t }; }
    await this.kho.put('cfg', this.cfg); return { ok: true };
  }
  async nhatKy(a, x, c) { await this.load(); this.log.unshift(Object.assign({ t: this.now(), a, x }, c ? { c } : {})); this.log = this.log.slice(0, LOG_GIU); await this.kho.put('log', this.log); return { ok: true }; }
}

const LENH = ['bao', 'xoa', 'xem', 'cau', 'ghi', 'dat', 'nhatKy'];
export class SoChung {
  constructor(ctx) {
    const st = ctx.storage;
    this.so = new So({ list: prefix => st.list({ prefix }), get: k => st.get(k), put: (k, v) => st.put(k, v), del: k => st.delete(k) });
  }
  async fetch(req) { const { f, a } = await req.json(); if (!LENH.includes(f)) return Response.json({ err: 'Không hiểu.' }, { status: 400 }); return Response.json(await this.so[f](...a)); }
}
export const goiSo = async (env, f, ...a) => { const r = await env.SO.get(env.SO.idFromName('so')).fetch('https://so/', { method: 'POST', body: JSON.stringify({ f, a }) }); if (!r.ok) throw new Error('sổ ' + r.status); return r.json(); };
