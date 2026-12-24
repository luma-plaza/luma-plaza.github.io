/* Hệ Rank của LUMA CARD trên máy chủ (luật ở poker/core/rank.js, kế hoạch ở docs/KE-HOACH-RANK.md).
 * Một lớp Durable Object "RankBook", hai loại đối tượng theo tên:
 *   'g:<mã Google>' hoặc 'k:<băm khóa bạn bè>' : sổ của một người (rank, điểm tuần, thưởng chưa nhận) → class Me
 *   'b:<tuần>:<rank>'                          : bảng xếp hạng của một rank trong một tuần        → class Board
 * Máy khách gọi POST /rank {a, k, t?}: k = khóa bạn bè (lpMe.k), t = phiên Google (có thì rank gắn với tài khoản, sổ khách của máy đó được chuyển sang).
 *   sync {name, av, dv, mig, ev:[…]} → gửi các ván đã chơi, nhận trạng thái · board {rank} → xem một bảng · claim {nonce} → nhận thưởng
 * Ván với người máy chơi trên máy khách nên máy chủ chỉ chặn điểm phi lý (trần mỗi ván, 150 ván một ngày, nhịp chơi), không chứng minh được là thật.
 */
import { tenSach } from './loc-tu.js';
import R from '../../chung/core/rank.js';
import { readSessionToken } from './vault.js';

const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>&"]/g, '').trim().slice(0, n);
export const GAP_MS = 1500, EV_MAX = 200, DUE_MAX = 8;
const ARTS = /^(p[1-4]|s[1-6]|hung|ba|khang|phu|long|tuan|bin|vy|linh|mai)$/;

/* kho: {get, put, wipe} · peer(tên) → async (action, body) · grant(sub, items) → ví sau khi cộng, hoặc null */
export class Me {
  constructor(id, kho, peer, grant, now) { this.id = id; this.kho = kho; this.peer = peer; this.grant = grant; this.now = now || Date.now; this.q = Promise.resolve(); this.hits = []; }
  // mỗi lúc một việc: trong lúc chờ bảng trả lời, lệnh khác không được chen vào chốt tuần lần hai
  run(b) { const p = this.q.then(() => this.doing(b)); this.q = p.catch(() => {}); return p; }
  async doing(b) {
    if (!this.s) this.s = (await this.kho.get('s')) || null;
    const a = b.a, t = this.now();
    if (a === 'xemthuong') { const s = this.s; return { tt: !s ? 'mat' : (s.nhan || []).includes(b.wk) ? 'roi' : (s.due || []).some(x => x.wk === b.wk) ? 'cho' : s.wk <= b.wk ? 'chua' : 'khong' }; }      // trang quản trị hỏi, chỉ đọc: không chốt tuần hộ, không tạo sổ
    if (a === 'bye' || a === 'take') { if (this.s && a === 'take') await this.turn(); const s = this.s; if (s) { await this.off(s); this.s = null; await this.kho.wipe(); } return { ok: true, s }; }
    if (a === 'add') { if (!this.s) return { ok: false }; await this.turn(); this.feed(b.ev, '', true); await this.put(); await this.save(); return { ok: true }; }
    this.hits = this.hits.filter(x => t - x < 60000); if (this.hits.length >= 40) return { err: 'Chậm lại một chút nhé.' }; this.hits.push(t);
    if (!this.s) {
      let s = null; if (b.from) { const r = await this.peer(b.from)({ a: 'take' }); s = r && r.s; }
      this.s = s || Object.assign(R.fresh(b.mig, t), { dv: {}, due: [] });
    }
    const s = this.s; if (b.name != null) { s.name = tenSach(str(b.name, 18), '') || 'Người chơi'; s.av = ARTS.test(b.av) ? b.av : 'p1'; }
    await this.turn();
    if (a === 'claim') return this.claim(str(b.nonce, 40));
    if (a === 'board') { await this.save(); const r = R.clampR(b.rank), x = await this.peer('b:' + s.wk + ':' + r)({ a: 'rows', wk: s.wk, r, id: this.id }); return Object.assign({ rank: r, wk: s.wk }, x); }
    if (a !== 'sync') return { err: 'Không hiểu yêu cầu.' };
    this.feed(b.ev, str(b.dv, 24), false);
    const pos = await this.put(); await this.save();
    return this.view(pos, str(b.dv, 24));
  }
  async save() { await this.kho.put('s', this.s); }
  async off(s) { await this.peer('b:' + s.wk + ':' + s.r)({ a: 'del', wk: s.wk, r: s.r, id: this.id }); }
  // sang tuần mới: hỏi bảng cũ hạng cuối cùng rồi mới chốt
  async turn() {
    const s = this.s, t = this.now(); if (!(s.wk < R.week(t))) return;
    const fin = s.n >= R.MIN_HANDS ? await this.peer('b:' + s.wk + ':' + s.r)({ a: 'fin', wk: s.wk, r: s.r, id: this.id }) : null;
    if (fin && fin.err) throw new Error('bảng chưa trả lời');                     // chưa chắc hạng thì đừng chốt, lần gọi sau làm lại
    const out = R.roll(s, fin && fin.pos ? fin : null, t);
    if (out) { s.due = (s.due || []).concat(out).slice(-DUE_MAX); if (out.r === 1 && out.pos === 1) s.champ = out.wk; }
    await this.save();
  }
  feed(ev, dv, trusted) {
    const s = this.s, t = this.now(); if (!Array.isArray(ev)) return; s.dv = s.dv || {};
    let last = trusted ? 0 : s.dv[dv] || 0;
    for (const x of ev.slice(0, EV_MAX)) {
      if (!x || typeof x !== 'object') continue;
      let at = Math.floor(Number(x.t)) || 0; const m = trusted ? x.m : x.m === 's' ? 's' : 'h';
      if (!trusted) { if (at <= last) continue; const gap = at - last; last = at; if (m === 'h' && gap < GAP_MS) continue; }
      at = Math.min(at, t); if (R.week(at) !== s.wk) continue;                    // ván của tuần đã chốt: không tính nữa
      if (R.day(at) < s.d) at = t;                                                // máy thứ hai gửi muộn: tính vào hôm nay, không mở lại trần của hôm qua
      const e = { t: at, m, b: Math.max(-250, Math.min(250, Number(x.b) || 0)), c: Math.max(0, Math.min(4, x.c | 0)), x: x.x ? 1 : 0 };
      if (m === 's') { e.b = Math.max(-1, Math.min(30, e.b)); e.n = Math.max(1, Math.min(200, x.n | 0)); } if (trusted && x.o) e.o = 1;
      R.score(s, e); s.at = t;
    }
    if (!trusted && dv) { s.dv[dv] = Math.min(last, t); const k = Object.keys(s.dv); if (k.length > 8) { k.sort((a, b) => s.dv[a] - s.dv[b]); delete s.dv[k[0]]; } }
  }
  async put() {
    const s = this.s, row = s.n >= R.MIN_HANDS ? { name: s.name || 'Người chơi', av: s.av || 'p1', p: s.p, t: s.at || this.now() } : null;
    const r = await this.peer('b:' + s.wk + ':' + s.r)({ a: 'put', wk: s.wk, r: s.r, id: this.id, row }); return r && !r.err ? r : null;
  }
  view(pos, dv) {
    const s = this.s; return { id: this.id, r: s.r, wk: s.wk, p: s.p, n: s.n, d: s.d, dn: s.dn, od: s.od, idle: s.idle || 0, best: s.best, fw: s.fw || 0, champ: s.champ || '', due: s.due || [], pos: pos && pos.pos || 0, N: pos && pos.n || R.BOARD, last: (s.dv || {})[dv] || 0, now: this.now() };
  }
  /* Nhận mọi phần thưởng đang chờ. Mất mạng giữa chừng thì gọi lại với đúng nonce: trả lại kết quả cũ, không cộng hai lần.
     Có tài khoản Google: cộng thẳng vào ví VAULT (chặn trùng theo tuần). Khách: máy khách tự cộng vào ví trên máy. */
  async claim(nonce) {
    const s = this.s, due = s.due || [], v = async (pay) => Object.assign(this.view(await this.put(), ''), { pay });
    if (!nonce) return { err: 'Thiếu mã nhận.' };
    if (s.pay && s.pay.nonce === nonce) return v(s.pay);
    if (!due.length) return v(null);
    const pay = { nonce, chips: due.reduce((a, x) => a + x.chips, 0), gold: due.reduce((a, x) => a + x.gold, 0), srv: 0 };
    if (this.id.startsWith('g:') && (pay.chips || pay.gold)) {
      const w = await this.grant(this.id.slice(2), due.map(x => ({ wk: x.wk, chips: x.chips, gold: x.gold })));
      if (!w || !w.ok) return { err: 'Chưa cộng được vào ví, thử lại sau nhé.' }; pay.srv = 1;
    }
    s.pay = pay; s.due = []; s.nhan = (s.nhan || []).concat(due.map(x => x.wk)).slice(-20); await this.save(); return v(pay);
  }
}

/* kho: {all() → Map, put(id, row), del(id)} · once() gọi một lần khi bảng có dòng đầu tiên (đặt hẹn dọn) */
export class Board {
  constructor(kho, now, once) { this.kho = kho; this.now = now || Date.now; this.once = once || (() => {}); }
  async run(b) {
    if (!this.m) { const m = await this.kho.all(); if (!this.m) this.m = m; }
    const t = this.now(), end = R.weekEnd(b.wk), done = t >= end;
    const full = () => R.board(b.wk, b.r, [...this.m].map(([id, x]) => Object.assign({ id }, x)), Math.min(t, end));
    if (b.a === 'put') {
      if (done) return { err: 'Tuần này đã chốt.' };
      if (b.row) { if (!this.m.size) this.once(end); this.m.set(b.id, b.row); await this.kho.put(b.id, b.row); }
      const a = full(), i = a.findIndex(x => x.id === b.id); return { pos: i + 1, n: a.length };
    }
    if (b.a === 'del') { if (!done && this.m.delete(b.id)) await this.kho.del(b.id); return { ok: true }; }
    if (b.a === 'fin') { if (!done) return { err: 'Chưa hết tuần.' }; const a = full(), i = a.findIndex(x => x.id === b.id); return { pos: i + 1, n: a.length }; }
    if (b.a === 'dem') return { that: this.m.size };                              // hai lệnh của trang quản trị (rankAdmin), chỉ đọc
    if (b.a === 'xem') { const a = full(); return { n: a.length, that: this.m.size, rows: a.map(x => Object.assign({ pos: x.pos, name: x.name, av: x.av, p: x.p }, this.m.has(x.id) ? { id: x.id } : {})).filter(x => x.id || x.pos <= 10).slice(0, 200) }; }
    if (b.a === 'rows') { const a = full(); return { n: a.length, rows: R.slice(a, b.id) }; }
    return { err: 'Không hiểu.' };
  }
}

export class RankBook {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.o = null; }
  make(id) {
    const st = this.ctx.storage;
    if (id.startsWith('b:')) return new Board({ all: async () => new Map([...await st.list({ prefix: 'p:' })].map(([k, v]) => [k.slice(2), v])), put: (k, v) => st.put('p:' + k, v), del: k => st.delete('p:' + k) }, null, end => st.setAlarm(end + 120 * 864e5));
    const grant = async (sub, items) => { const r = await this.env.VAULT.get(this.env.VAULT.idFromName('g:' + sub)).fetch('https://vault/grant', { method: 'POST', body: JSON.stringify({ items }) }); return r.json(); };
    return new Me(id, { get: k => st.get(k), put: (k, v) => st.put(k, v), wipe: () => st.deleteAll() }, n => b => callRank(this.env, n, b), grant);
  }
  async fetch(req) { const { id, b } = await req.json(); this.o = this.o || this.make(id); try { return Response.json(await this.o.run(b)); } catch (e) { return Response.json({ err: 'Máy chủ bận, thử lại sau.' }); } }
  async alarm() { await this.ctx.storage.deleteAll(); this.o = null; }                // bảng cũ hơn 120 ngày: dọn
}
export const callRank = (env, id, b) => env.RANK.get(env.RANK.idFromName(id)).fetch('https://rank/', { method: 'POST', body: JSON.stringify({ id, b }) }).then(r => r.json());

const okKey = k => typeof k === 'string' && k.length >= 16 && k.length <= 128;
export async function guestId(k) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rank:' + k)); return 'k:' + [...new Uint8Array(b)].slice(0, 20).map(x => x.toString(16).padStart(2, '0')).join(''); }
// xóa hồ sơ bạn bè hoặc xóa dữ liệu tài khoản thì xóa luôn rank
export async function forgetRank(env, { k, sub }) { if (!env.RANK) return; if (okKey(k)) await callRank(env, await guestId(k), { a: 'bye' }); if (sub) await callRank(env, 'g:' + sub, { a: 'bye' }); }

/* Trang quản trị (admin.js) xem bảng, không sửa gì. Mã sổ (mã Google hoặc khóa đã băm) không ra khỏi đây.
   {wk} → {wk, nay, end giờ chốt, xong, thuong, dem: [số người thật ở rank 1…20]} · {wk, r} → {…, r, n, that, rows: [{pos, name, av, p, that 1 = người thật, chips, gold, tt}]}
   tt (tuần đã chốt, người thật trong top 10): roi đã nhận · cho đã chốt, chưa bấm nhận · chua chưa mở Card từ lúc chốt · mat sổ đã xóa hoặc đã chuyển sang tài khoản Google · khong không có thưởng */
export async function rankAdmin(env, { wk, r }) {
  const t = Date.now(), nay = R.week(t); if (wk == null || wk === '') wk = nay;
  if (typeof wk !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(wk) || !(Date.parse(wk) > 0) || R.week(R.weekStart(wk) + 1) !== wk || wk > nay || t - R.weekEnd(wk) > 110 * 864e5) return { err: 'Tuần này không có bảng.' };
  const end = R.weekEnd(wk), chung = { wk, nay, end, xong: t >= end ? 1 : 0, thuong: wk >= R.SEASON0 ? 1 : 0 };
  if (r == null) return Object.assign(chung, { dem: await Promise.all(Array.from({ length: R.MAX }, (_, i) => callRank(env, 'b:' + wk + ':' + (i + 1), { a: 'dem', wk, r: i + 1 }).then(x => x.that | 0))) });
  if (!(Number.isInteger(r) && r >= 1 && r <= R.MAX)) return { err: 'Không có rank này.' };
  const b = await callRank(env, 'b:' + wk + ':' + r, { a: 'xem', wk, r }); if (b.err) return b;
  const rows = await Promise.all(b.rows.map(async ({ id, ...x }) => {
    const w = chung.thuong && R.reward(r, x.pos); if (id) x.that = 1; if (w) Object.assign(x, w);
    if (id && w && t >= end) x.tt = (await callRank(env, id, { a: 'xemthuong', wk })).tt || 'mat'; return x;
  }));
  return Object.assign(chung, { r, n: b.n, that: b.that, rows });
}

/* Worker: POST /rank */
export async function handleRank(req, env, h) {
  if (req.method === 'OPTIONS') return new Response(null, { headers: h });
  if (req.method !== 'POST') return new Response('Không hỗ trợ', { status: 405, headers: h });
  const out = o => Response.json(o, { headers: h });
  const raw = await req.text(); if (raw.length > 32768) return out({ err: 'Quá lớn.' });
  let b = {}; try { b = JSON.parse(raw) || {}; } catch (e) {}
  if (!['sync', 'board', 'claim'].includes(b.a)) return out({ err: 'Không hiểu yêu cầu.' });
  const sub = b.t && env.SESSION_KEY ? await readSessionToken(env.SESSION_KEY, b.t) : null, gid = okKey(b.k) ? await guestId(b.k) : '';
  if (!sub && !gid) return out({ err: 'Thiếu khóa.' });
  delete b.k; delete b.t; delete b.from; if (sub && gid) b.from = gid;
  return out(await callRank(env, sub ? 'g:' + sub : gid, b));
}
