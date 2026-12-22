/* Bạn bè LUMA POKER: mỗi người chơi một Durable Object "PlayerBox" (tên = mã bạn 8 chữ).
 * Chưa có đăng nhập: máy khách tự sinh khóa bí mật k (≥16 ký tự), hộp chỉ lưu băm của k; ai có k mới dùng được mã đó.
 * Logic nằm trong class Box (thuần, test bằng Node với kho giả); PlayerBox chỉ nối Box với storage và hộp của người khác.
 *
 * Bảng điểm Blocks nằm ở máy khách: nó đọc các khóa bb/bs/bu/bd/by trong thống kê công khai của bạn bè.
 * Máy khách gửi (POST /p, JSON {c, k, a, ...}):
 *   hello {name, lv, av, room}  → đăng ký (lần đầu) / cập nhật hồ sơ; trả me
 *   me {full, room}             → lời mời, lời kết bạn, danh sách bạn (full: kèm trạng thái online/đang chơi)
 *   add {to} · accept {from} · decline {from} · remove {who}
 *   invite {to, room:{code, mode, rn}} · dismiss {from}
 *   ping {to, game}             → mời chơi nhanh một game (blocks|reef|swim|poker), không cần phòng; bạn nhận thấy trong lời mời
 *   live                        → vé cho chính mình mở phòng xem · watch {who} → vé vào xem một người bạn đang chơi (live.js)
 *   watchset {on}               → bật/tắt cho bạn bè xem mình chơi
 *   mọi lệnh có thể kèm g, gs   → đang ở đâu (blocks|reef|swim|poker|bonbon|plaza) và chế độ, để bạn bè biết đang làm gì
 * Hộp gọi nhau (không ra ngoài): in_req, in_ok, in_no, in_rm, in_inv, in_pub, in_msg, in_watch
 */
import { Live, placeOf, MAX_VIEW, KICK_MS } from './live.js';
export const TICKET_MS = 60000;    // vé vào phòng xem: dùng một lần, sống 60 giây
export const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ON_MS = 90000;        // thấy trong 90 giây gần đây = đang online
export const INV_MS = 10 * 60000;  // lời mời giữ 10 phút
export const PING_MS = 30000;      // mời chơi nhanh: một người gửi cho cùng một bạn tối đa 1 lần / 30 giây
export const GAMES = ['blocks', 'reef', 'swim', 'poker', 'bonbon'];
export const MSG_MAX = 300, CHAT_KEEP = 80, MSG_GAP = 1000;
const MAX_FRIENDS = 100, MAX_REQ = 50, MAX_INV = 10;

export const newFriendCode = rnd => { let s = ''; for (let i = 0; i < 8; i++) s += ALPHA[Math.floor(rnd() * ALPHA.length)]; return s; };
export const okCode = c => typeof c === 'string' && c.length === 8 && [...c].every(ch => ALPHA.includes(ch));
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
// thống kê công khai cho thẻ chi tiết bạn bè: chỉ số nguyên, đúng các khóa này (ph/pw ván và pot thắng Poker, pc chip, bb/bl Blocks, sb/sp Swim, rl/rs Reef, ad/aa thành tựu)
// Blocks cho bảng điểm bạn bè: bs Sprint (phần trăm giây, 0 = chưa có), bu Ultra, bd điểm Thử thách ngày, by ngày của bd (yyyymmdd)
export const STAT_KEYS = ['ph', 'pw', 'pc', 'bb', 'bl', 'sb', 'sp', 'rl', 'rs', 'ad', 'aa', 'bs', 'bu', 'bd', 'by', 'sd', 'sy', 'bm', 'sm', 'gd', 'ck'];
// gd: Vàng hiện có (chip hiện có = pc); ck: số ngày điểm danh trong tháng
// bm: Blocks đã chơi chế độ nào (bit 1 Marathon, 2 Sprint, 4 Ultra, 8 Thử thách ngày, 16 Đấu bot); sm: Swim (1 thường, 2 Thử thách ngày)
// Hoạt động gần đây: máy chủ so thống kê cũ/mới khi hello, giữ tối đa 6 mục {k, v, t}; cùng loại trong 30 phút thì gộp
const ACT_KEYS = { bb: 'Blocks kỷ lục', bs: 'Sprint kỷ lục', bu: 'Ultra kỷ lục', sb: 'Swim kỷ lục', rl: 'Reef lên cấp', ad: 'Thành tựu', ph: 'Poker' };
export const ACT_MS = 30 * 60000, ACT_MAX = 6;
export function diffAct(old, nu, act, t) {
  if (!old || !nu) return act;
  const out = (act || []).slice();
  for (const k of Object.keys(ACT_KEYS)) {
    const a = old[k] | 0, b = nu[k] | 0;
    const better = k === 'bs' ? (b > 0 && (a === 0 || b < a)) : b > a;
    if (!better) continue;
    const i = out.findIndex(x => x.k === k && t - x.t < ACT_MS);
    const e = { k, v: b, t };
    if (i >= 0) out.splice(i, 1);
    out.unshift(e);
  }
  return out.sort((x, y) => y.t - x.t).slice(0, ACT_MAX);
}
const statsOf = o => { if (!o || typeof o !== 'object') return null; const r = {}; for (const k of STAT_KEYS) { const v = Number(o[k]); if (Number.isFinite(v)) r[k] = Math.max(0, Math.min(1e12, Math.floor(v))); } return Object.keys(r).length ? r : null; };
const prof = o => { const p = { name: str(o.name, 18) || 'Người chơi', lv: Math.max(1, Math.min(999, o.lv | 0 || 1)), av: str(o.av, 24) }; const s = statsOf(o.s); if (s) p.s = s; return p; };
// liên hệ gọi thoại ngoài app (chỉ bạn bè thấy): m = tên Messenger (m.me/<tên>), z = số Zalo (zalo.me/<số>)
export const ctOf = o => { if (!o || typeof o !== 'object') return null; const m = String(o.m || '').trim().replace(/^.*m\.me\//, '').replace(/^@/, ''), z = String(o.z || '').replace(/[\s.\-()]/g, '').replace(/^\+84/, '0'); const r = {}; if (/^[A-Za-z0-9.]{5,50}$/.test(m)) r.m = m; if (/^\d{9,12}$/.test(z)) r.z = z; return Object.keys(r).length ? r : null; };
const roomOf = r => r && /^[A-Z0-9]{6}$/.test(r.code) ? { code: r.code, mode: r.mode === 'sng' ? 'sng' : 'cash', rn: str(r.rn, 24) } : null;

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

const chatInfo = (me, code) => { const c = (me.chat || {})[code]; if (!c || !c.u) return {}; const l = c.m[c.m.length - 1]; return { u: c.u, lm: l ? l.x.slice(0, 60) : '' }; };

export class Box {
  /* kho: {get(key), put(key, v)} bất đồng bộ; peer(code) → async (action, body) => kết quả; now() → ms */
  constructor(kho, peer, now, live) { this.kho = kho; this.peer = peer; this.now = now || Date.now; this.live = live || null; }
  async load() { return this.s || (this.s = (await this.kho.get('s')) || null); }
  async save() { await this.kho.put('s', this.s); }
  pubOf() { const s = this.s; const on = this.now() - (s.seen || 0) < ON_MS; return { name: s.name, lv: s.lv, av: s.av, s: s.s || null, on, seen: s.seen || 0, act: s.act || [], ct: s.ct || null, room: on && s.room ? s.room : null, g: on && s.g ? s.g : null, w: this.canWatch() ? 1 : 0 }; }
  canWatch() { return !!(this.live && !this.s.nw && this.live.place()); }
  // vé dùng một lần vào phòng xem của hộp này
  ticket(who) {
    const s = this.s, t = this.now(), tk = [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, '0')).join('');
    s.tks = Object.fromEntries(Object.entries(s.tks || {}).filter(([, v]) => v.x > t).slice(-20)); s.tks[tk] = Object.assign({ x: t + TICKET_MS }, who);
    return tk;
  }
  async useTicket(tk) {
    const s = await this.load(), v = s && s.tks && Object.prototype.hasOwnProperty.call(s.tks, tk) ? s.tks[tk] : null; if (!v) return null;
    delete s.tks[tk]; await this.save();
    if (v.x < this.now() || (v.role === 'v' && (!s.friends[v.c] || s.nw))) return null;
    delete v.x; return v;
  }

  // ----- máy khách gọi -----
  async pub(code, b) {
    const s = await this.load();
    if (typeof b.k !== 'string' || b.k.length < 16 || b.k.length > 128) return { err: 'Khóa không hợp lệ.' };
    if (s && b.fresh) return { taken: true };
    const kh = await sha(b.k);
    if (!s) {
      if (b.a !== 'hello') return { err: 'Chưa có mã này.', gone: true };
      this.s = Object.assign({ code, kh, seen: 0, room: null, friends: {}, reqIn: {}, reqOut: {}, inv: [] }, prof(b));
    } else if (s.kh !== kh) return { err: 'Sai khóa.' };
    const me = this.s; me.seen = this.now();
    if ('room' in b) me.room = roomOf(b.room);
    if ('g' in b) me.g = placeOf(b.g, b.gs);
    const a = b.a;
    if (a === 'hello') { const old = me.s; delete me.s; Object.assign(me, prof(b)); if ('ct' in b) { const c = ctOf(b.ct); if (c) me.ct = c; else delete me.ct; } me.act = diffAct(old, me.s, me.act, this.now()); }
    else if (a === 'add') { const r = await this.add(str(b.to, 8).toUpperCase()); if (r) { await this.save(); return r; } }
    else if (a === 'accept') { const r = await this.accept(str(b.from, 8)); if (r) { await this.save(); return r; } }
    else if (a === 'decline') { const f = str(b.from, 8); if (me.reqIn[f]) { delete me.reqIn[f]; await this.call(f, 'in_no'); } }
    else if (a === 'remove') { const f = str(b.who, 8); if (me.friends[f]) { delete me.friends[f]; if (me.chat) delete me.chat[f]; if (this.live) this.live.drop(f, 'friend'); await this.call(f, 'in_rm'); } }
    else if (a === 'invite') {
      const f = str(b.to, 8), room = roomOf(b.room);
      if (!me.friends[f]) { await this.save(); return { err: 'Người này chưa là bạn.' }; }
      if (!room) { await this.save(); return { err: 'Bàn không hợp lệ.' }; }
      const r = await this.call(f, 'in_inv', { room });
      if (!r || r.err) { await this.save(); return { err: (r && r.err) || 'Không gửi được lời mời.' }; }
    }
    else if (a === 'ping') {
      const f = str(b.to, 8), game = GAMES.includes(b.game) ? b.game : '';
      if (!me.friends[f]) { await this.save(); return { err: 'Người này chưa là bạn.' }; }
      if (!game) { await this.save(); return { err: 'Game không hợp lệ.' }; }
      me.pinged = me.pinged || {};
      if (this.now() - (me.pinged[f] || 0) < PING_MS) { await this.save(); return { err: 'Vừa mời xong, đợi một chút nhé.' }; }
      const r = await this.call(f, 'in_inv', { game });
      if (!r || r.err) { await this.save(); return { err: (r && r.err) || 'Không gửi được lời mời.' }; }
      me.pinged[f] = this.now();
    }
    else if (a === 'msg') {
      const f = str(b.to, 8), x = str(b.text, MSG_MAX);
      if (!me.friends[f]) { await this.save(); return { err: 'Người này chưa là bạn.' }; }
      if (!x) { await this.save(); return { err: 'Tin nhắn trống.' }; }
      me.msgAt = me.msgAt || {};
      if (this.now() - (me.msgAt[f] || 0) < MSG_GAP) { await this.save(); return { err: 'Gửi chậm lại một chút nhé.' }; }
      const r = await this.call(f, 'in_msg', { text: x });
      if (!r || r.err) { await this.save(); return { err: (r && r.err) || 'Không gửi được tin.' }; }
      me.msgAt[f] = this.now();
      const c = (me.chat = me.chat || {})[f] = me.chat[f] || { m: [], u: 0 };
      c.m.push({ o: 1, t: this.now(), x }); c.m = c.m.slice(-CHAT_KEEP);
      if (this.live) this.live.socks(f).forEach(w => this.live.send(w, { t: 'pm', c: me.code, x }));   // bạn đang xem mình: tin riêng tới ngay
    }
    else if (a === 'chat') {
      const f = str(b.with, 8), c = (me.chat || {})[f];
      if (!me.friends[f]) { await this.save(); return { err: 'Người này chưa là bạn.' }; }
      if (c) c.u = 0;
      await this.save();
      return Object.assign(this.view(true), { chatWith: f, msgs: c ? c.m.slice(-CHAT_KEEP) : [] });
    }
    else if (a === 'live') { const tk = this.ticket({ role: 'h' }); await this.save(); return { tk, nw: !!me.nw, fr: Object.keys(me.friends).length }; }
    else if (a === 'watchset') { if (b.on) delete me.nw; else { me.nw = 1; if (this.live) this.live.drop('', 'off'); } await this.save(); return { ok: true, nw: !!me.nw }; }
    else if (a === 'watch') {
      const f = str(b.who, 8); await this.save();
      if (!me.friends[f]) return { err: 'Người này chưa là bạn.' };
      const r = await this.call(f, 'in_watch');
      return r && r.tk ? { tk: r.tk } : { err: (r && r.err) || 'Chưa vào xem được.' };
    }
    else if (a === 'dismiss') me.inv = me.inv.filter(i => i.from !== b.from);
    else if (a !== 'me') { await this.save(); return { err: 'Không hiểu yêu cầu.' }; }
    if (a === 'me' && b.full) await this.refresh();
    await this.save();
    return this.view((a === 'me' && b.full) || a === 'msg');
  }
  async call(code, act, body) { try { return await this.peer(code)(act, Object.assign({ from: this.s.code, p: prof(this.s) }, body || {})); } catch (e) { return { err: 'Không liên lạc được.' }; } }
  async add(to) {
    const me = this.s;
    if (!okCode(to)) return { err: 'Mã bạn gồm 8 chữ.' };
    if (to === me.code) return { err: 'Đây là mã của bạn.' };
    if (me.friends[to]) return { err: 'Hai bạn đã là bạn.' };
    if (Object.keys(me.friends).length >= MAX_FRIENDS) return { err: 'Danh sách bạn đã đầy.' };
    if (me.reqIn[to]) return this.accept(to);
    const r = await this.call(to, 'in_req');
    if (!r || r.err) return { err: (r && r.err) || 'Không có mã này.' };
    if (r.mutual) me.friends[to] = Object.assign({ t: this.now() }, r.p);
    else me.reqOut[to] = this.now();
    return null;
  }
  async accept(f) {
    const me = this.s, q = me.reqIn[f];
    if (!q) return { err: 'Lời kết bạn không còn.' };
    const r = await this.call(f, 'in_ok');
    delete me.reqIn[f];
    if (!r || r.err) return { err: (r && r.err) || 'Không liên lạc được.' };
    me.friends[f] = Object.assign({ t: this.now() }, r.p || q);
    return null;
  }
  async refresh() {
    const me = this.s, codes = Object.keys(me.friends);
    const rs = await Promise.all(codes.map(c => this.call(c, 'in_pub')));
    codes.forEach((c, i) => {
      const r = rs[i];
      if (r && r.gone) { delete me.friends[c]; return; }
      if (r && !r.err) Object.assign(me.friends[c], { name: r.name, lv: r.lv, av: r.av, s: r.s || null, on: r.on, seen: r.seen || 0, act: r.act || [], ct: r.ct || null, room: r.room || null, g: r.g || null, w: r.w || 0 });
    });
  }
  view(full) {
    const me = this.s, t = this.now();
    me.inv = me.inv.filter(i => t - i.t < INV_MS && me.friends[i.from]);
    const fr = Object.entries(me.friends).map(([code, f]) => Object.assign({ code, name: f.name, lv: f.lv, av: f.av, s: f.s || null, since: f.t || 0 }, chatInfo(me, code), full ? { on: !!f.on, seen: f.seen || 0, act: f.act || [], ct: f.ct || null, room: f.room || null, g: f.on && f.g ? f.g : null, w: f.w ? 1 : 0 } : {}));
    fr.sort((a, b) => (b.room ? 2 : b.on ? 1 : 0) - (a.room ? 2 : a.on ? 1 : 0) || a.name.localeCompare(b.name));
    return {
      code: me.code, name: me.name, nw: !!me.nw, friends: fr,
      reqIn: Object.entries(me.reqIn).map(([code, p]) => ({ code, name: p.name, lv: p.lv, av: p.av })),
      reqOut: Object.keys(me.reqOut),
      inv: me.inv.map(i => Object.assign({ from: i.from, name: (me.friends[i.from] || {}).name || i.name, room: i.room || null, t: i.t }, i.game ? { game: i.game } : {}))
    };
  }

  // ----- hộp khác gọi -----
  async inner(act, b) {
    const me = await this.load();
    if (!me) return { err: 'Không có mã này.', gone: true };
    const f = b.from, p = prof(b.p || {});
    if (!okCode(f)) return { err: 'Mã lạ.' };
    let out = { ok: true };
    if (act === 'in_pub') return Object.assign({ ok: true }, this.pubOf());
    if (act === 'in_req') {
      if (me.friends[f]) { Object.assign(me.friends[f], p); out = { ok: true, mutual: true, p: prof(me) }; }
      else if (me.reqOut[f]) { delete me.reqOut[f]; me.friends[f] = Object.assign({ t: this.now() }, p); out = { ok: true, mutual: true, p: prof(me) }; }
      else if (Object.keys(me.reqIn).length >= MAX_REQ && !me.reqIn[f]) return { err: 'Người này đang có quá nhiều lời kết bạn.' };
      else me.reqIn[f] = Object.assign({ t: this.now() }, p);
    } else if (act === 'in_ok') {
      if (!me.reqOut[f] && !me.friends[f]) return { err: 'Lời kết bạn đã hủy.' };
      delete me.reqOut[f]; me.friends[f] = Object.assign({ t: this.now() }, p); out = { ok: true, p: prof(me) };
    } else if (act === 'in_no') delete me.reqOut[f];
    else if (act === 'in_rm') { delete me.friends[f]; me.inv = me.inv.filter(i => i.from !== f); if (me.chat) delete me.chat[f]; if (this.live) this.live.drop(f, 'friend'); }
    else if (act === 'in_msg') {
      if (!me.friends[f]) return { err: 'Người này chưa kết bạn với bạn.' };
      const x = str(b.text, MSG_MAX); if (!x) return { err: 'Tin nhắn trống.' };
      const c = (me.chat = me.chat || {})[f] = me.chat[f] || { m: [], u: 0 };
      c.m.push({ o: 0, t: this.now(), x }); c.m = c.m.slice(-CHAT_KEEP); c.u = Math.min(99, (c.u || 0) + 1);
      if (this.live && this.live.socks(f).length) this.live.toHost({ t: 'pm', c: f, name: p.name, x });
    }
    else if (act === 'in_watch') {
      if (!me.friends[f]) return { err: 'Người này chưa kết bạn với bạn.' };
      if (me.nw) return { err: 'Bạn này đang tắt chế độ cho xem.' };
      if (((me.kick || {})[f] || 0) > this.now()) return { err: 'Bạn này đang muốn chơi riêng. Thử lại sau nhé.' };
      if (!this.canWatch()) return { err: 'Bạn này vừa rời game.' };
      if (this.live.list().filter(v => v.c !== f).length >= MAX_VIEW) return { err: 'Phòng xem đã đủ người.' };
      out = { ok: true, tk: this.ticket({ role: 'v', c: f, name: p.name, av: p.av }) };
    }
    else if (act === 'in_inv') {
      if (!me.friends[f]) return { err: 'Người này chưa kết bạn với bạn.' };
      const room = roomOf(b.room), game = GAMES.includes(b.game) ? b.game : '';
      if (!room && !game) return { err: 'Bàn không hợp lệ.' };
      me.inv = me.inv.filter(i => i.from !== f).concat(room ? { from: f, name: p.name, room, t: this.now() } : { from: f, name: p.name, game, t: this.now() }).slice(-MAX_INV);
    } else return { err: 'Không hiểu.' };
    await this.save();
    return out;
  }
}

export class PlayerBox {
  constructor(state, env) {
    const kho = { get: k => state.storage.get(k), put: (k, v) => state.storage.put(k, v) };
    const peer = code => async (act, body) => {
      const r = await env.PLAYER.get(env.PLAYER.idFromName(code)).fetch('https://do/in', { method: 'POST', body: JSON.stringify(Object.assign({ act }, body)) });
      return r.json();
    };
    this.live = new Live(state);
    this.box = new Box(kho, peer, null, this.live);
    this.state = state;
    if (state.setWebSocketAutoResponse) state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));   // giữ kết nối mà không đánh thức hộp
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/live') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Cần WebSocket', { status: 426 });
      const who = await this.box.useTicket(url.searchParams.get('tk') || '');
      if (!who) return new Response('Vé không hợp lệ', { status: 403 });
      const pair = new WebSocketPair(), s = this.box.s;
      this.live.join(pair[1], who, { name: s.name, av: s.av });
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    let b = {}; try { b = await req.json(); } catch (e) {}
    return Response.json(await this.run(url.pathname, b));
  }
  async webSocketMessage(ws, msg) {
    const k = this.live.message(ws, msg); if (!k) return;
    const s = await this.box.load(), t = Date.now(); if (!s) return;
    s.kick = Object.fromEntries(Object.entries(s.kick || {}).filter(([, x]) => x > t)); s.kick[k] = t + KICK_MS; await this.box.save();
  }
  async webSocketClose(ws) { this.live.gone(ws); }
  async webSocketError(ws) { this.live.gone(ws); }
  run(path, b) {
    if (path === '/in') return this.box.inner(b.act, b);
    if (path === '/pub') return this.box.pub(b.c, b);
    return { err: 'Không có' };
  }
}

/* Worker: POST /p */
export async function handleFriends(req, env, h) {
  if (req.method === 'OPTIONS') return new Response(null, { headers: h });
  if (req.method !== 'POST') return new Response('Không hỗ trợ', { status: 405, headers: h });
  let b = {}; try { b = await req.json(); } catch (e) {}
  const call = c => env.PLAYER.get(env.PLAYER.idFromName(c)).fetch('https://do/pub', { method: 'POST', body: JSON.stringify(Object.assign({}, b, { c })) }).then(r => r.json());
  let out;
  if (!b.c && b.a === 'hello') { // mã mới
    for (let t = 0; t < 5 && !out; t++) {
      const c = newFriendCode(() => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296);
      b.fresh = true; const r = await call(c);
      if (!r.taken) out = r;
    }
    out = out || { err: 'Máy chủ bận, thử lại.' };
  } else if (!okCode(b.c)) out = { err: 'Mã bạn không hợp lệ.' };
  else { delete b.fresh; out = await call(b.c); }
  return Response.json(out, { headers: h });
}
