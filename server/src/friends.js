/* Bạn bè LUMA POKER: mỗi người chơi một Durable Object "PlayerBox" (tên = mã bạn 8 chữ).
 * Chưa có đăng nhập: máy khách tự sinh khóa bí mật k (≥16 ký tự), hộp chỉ lưu băm của k; ai có k mới dùng được mã đó.
 * Logic nằm trong class Box (thuần, test bằng Node với kho giả); PlayerBox chỉ nối Box với storage và hộp của người khác.
 *
 * Bảng điểm Blocks nằm ở máy khách: nó đọc các khóa bb/bs/bu/bd/by trong thống kê công khai của bạn bè.
 * Máy khách gửi (POST /p, JSON {c, k, a, ...}):
 *   hello {name, lv, rk, av, room}  → (lv cấp Plaza, chỉ Plaza gửi; rk rank Card, chỉ Card gửi) đăng ký (lần đầu) / cập nhật hồ sơ; trả me
 *         fr, cd, tt: mã khung, thẻ tên, danh hiệu đang đeo; mã lạ bị bỏ (ECO.cleanLook)
 *   me {full, room, s?}         → lời mời, lời kết bạn, danh sách bạn (full: kèm trạng thái online/đang chơi)
 *   add {to} · accept {from} · decline {from} · remove {who}
 *   invite {to, room:{code, mode, rn}} · dismiss {from}
 *   ping {to, game, dc?}        → mời chơi nhanh một game (blocks|reef|swim|poker|bonbon|slice), không cần phòng; bạn nhận thấy trong lời mời
 *         dc: mã phòng đấu Blocks 1-1 (duel.js); lời mời được báo ngay {t:'inv', c, name, av, game, dc}
 *   live                        → vé cho chính mình mở phòng xem · watch {who} → vé vào xem một người bạn đang chơi (live.js)
 *   pho                         → vé mở phố của mình cho bạn vào đi cùng · phoban {who} → vé sang phố của một người bạn (pho.js)
 *   watchset {on}               → bật/tắt cho bạn bè xem mình chơi
 *   addset {on}                 → bật/tắt nhận lời kết bạn (view.nk: đang tắt). Người gửi chỉ thấy câu báo chung. Lệnh add: tối đa 10 lời/giờ, 30 lời/ngày; gửi lại cho người đang chờ không tính
 *   msg {to, text|game, i, q}   → nhắn tin (i mã tin do máy khách đặt, gửi lại không trùng; q mã tin được trả lời)
 *   chat {with} · read {with} · react {with, i, e} · unsend {with, i} · inbox → vé mở đường báo tin (docs/KE-HOACH-CHAT.md)
 *   quaok {ids}                 → đã nhận quà quản trị tặng (view.qua: [{i, g, x}])
 *   thuok {ids}                 → đã đọc thư trả lời góp ý (view.thu: [{i, x, g Vàng kèm, tr trích góp ý}])
 *   chan {who} · mochan {who}   → chặn: hết là bạn, tin giữa hai bên bị xóa, người kia không kết bạn lại được và không được báo là bị chặn · bỏ chặn (view.chan: [{code, name, av}])
 *   bao {who, ly, i?}           → báo xấu một người bạn hoặc người đang xin kết bạn. i: mã MỘT tin người đó gửi; máy chủ tự chép đúng tin đó từ hộp của người báo, không kèm tin nào khác
 *   bye                         → xóa hẳn hộp này: hồ sơ, danh sách bạn, tin nhắn (cả ở phía bạn bè)
 *   mọi lệnh có thể kèm g, gs   → đang ở đâu (blocks|reef|swim|poker|bonbon|slice|roe|plaza) và chế độ, để bạn bè biết đang làm gì
 * Hộp gọi nhau (không ra ngoài): in_req, in_ok, in_no, in_rm, in_inv, in_pub, in_msg, in_rd, in_ty, in_re, in_un, in_watch, in_bye
 */
import { forgetRank } from './rank.js';
import ECO from '../../chung/core/economy.js';
import { goiSo, cheDo } from './so.js';
import { loc, tenSach } from './loc-tu.js';
import { Live, placeOf, MAX_VIEW, KICK_MS } from './live.js';
import { Pho, PHO_MAX } from './pho.js';
export const TICKET_MS = 60000;    // vé vào phòng xem: dùng một lần, sống 60 giây
export const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ON_MS = 90000;        // thấy trong 90 giây gần đây = đang online
export const INV_MS = 10 * 60000;  // lời mời giữ 10 phút
export const PING_MS = 30000;      // mời chơi nhanh: một người gửi cho cùng một bạn tối đa 1 lần / 30 giây
export const GAMES = ['blocks', 'reef', 'swim', 'poker', 'bonbon', 'slice', 'roe'];
export const RU = [...GAMES, 'pho'];                              // rủ được: các game và đi phố cùng (Phố không tính là ván chơi)
export const MSG_MAX = 500, CHAT_KEEP = 200, MSG_BURST = 5, MSG_WIN = 5000;   // tối đa 5 tin / 5 giây cho mỗi bạn
export const EMO = 6, UNDO_MS = 24 * 3600000, INBOX_MAX = 4, TY_GAP = 2000;     // 6 cảm xúc; thu hồi trong 24 giờ; 4 máy cùng mở; báo "đang soạn" 2 giây một lần
const MAX_FRIENDS = 100, MAX_REQ = 50, MAX_INV = 10;
export const MAX_CHAN = 200, BAO_NGAY = 10, LY = ['quayroi', 'tinhduc', 'luadao', 'spam', 'ten', 'khac'];   // chặn tối đa 200 người (đầy thì bỏ người cũ nhất); 10 lần báo xấu trong 24 giờ
export const KB_GIO = 10, KB_NGAY = 30, KB_LOI = 'Chưa gửi được lời kết bạn.';
export const BAO_MS = 60000, QUA_CHO = 20, THU_CHO = 10;       // báo vào sổ quản trị (so.js) tối đa mỗi phút; quà chờ nhận tối đa 20
const KHOA_CAM = ['add', 'accept', 'invite', 'ping', 'msg', 'react', 'live', 'watch', 'pho', 'phoban'], LOI_KHOA = 'Phần online của bạn đang tạm khóa.';

export const newFriendCode = rnd => { let s = ''; for (let i = 0; i < 8; i++) s += ALPHA[Math.floor(rnd() * ALPHA.length)]; return s; };
export const okCode = c => typeof c === 'string' && c.length === 8 && [...c].every(ch => ALPHA.includes(ch));
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
// nội dung tin: giữ xuống dòng, bỏ ký tự điều khiển và dấu < >, không cắt đôi biểu tượng cảm xúc
const msgStr = v => loc(v).replace(/\r\n?/g, '\n').replace(/<3/g, '❤️').replace(/[\u0000-\u0009\u000b-\u001f<>]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, MSG_MAX).replace(/[\ud800-\udbff]$/, '');
const midOf = v => typeof v === 'string' && /^[a-z0-9]{8,16}$/.test(v) ? v : [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('');
const GAME_VI = { blocks: 'LUMA BLOCKS', reef: 'LUMA REEF', swim: 'LUMA SWIM', poker: 'LUMA CARD', bonbon: 'LUMA BONBON', slice: 'LUMA SLICE', roe: 'LUMA ROE' };
const peek = m => m.x.replace(/\n/g, ' ').slice(0, 60).replace(/[\ud800-\udbff]$/, '');
// thống kê công khai cho thẻ chi tiết bạn bè: chỉ số nguyên, đúng các khóa này (ph/pw ván và pot thắng Poker, pc chip, bb/bl Blocks, sb/sp Swim, rl/rs Reef, ad/aa thành tựu)
// Blocks cho bảng điểm bạn bè: bs Sprint (phần trăm giây, 0 = chưa có), bu Ultra, bd điểm Thử thách ngày, by ngày của bd (yyyymmdd)
export const STAT_KEYS = ['ph', 'pw', 'pc', 'bb', 'bl', 'sb', 'sp', 'rl', 'rs', 'ad', 'aa', 'bs', 'bu', 'bd', 'by', 'sd', 'sy', 'bm', 'sm', 'gd', 'ck', 'hd', 'hy', 'ht', 'hw', 'nr', 'sn', 'sh', 'gv', 'hs', 'dt', 'rb', 'ro', 'rd', 'ry', 'lb', 'lg', 'lw', 'ld', 'ly'];
// Slice: lb kỷ lục Vô tận · lg kỷ lục 60 giây · lw đợt xa nhất · ld điểm Thử thách ngày, ly ngày của ld (yyyymmdd)
// gd: Vàng hiện có (chip hiện có = pc); ck: số ngày điểm danh trong tháng
// hd: điểm Thử thách ngày Bonbon, hy: ngày của hd (yyyymmdd) · ht: số khách Tiệm Bonbon cao nhất tuần, hw: thứ Hai của tuần đó
// nr: Nước rút Swim nhanh nhất (phần trăm giây) · sn: điểm Săn ngọc cao nhất · sh: số sao Hành trình Swim
// Bonbon: gv điểm Giờ vàng cao nhất · hs mét Hầm sô-cô-la sâu nhất · dt số trận thắng Đấu đầu bếp
// ROE: rb kỷ lục Vô tận · ro số sao Giải đố · rd điểm Thử thách ngày, ry ngày của rd
// bm: Blocks đã chơi chế độ nào (bit 1 Marathon, 2 Sprint, 4 Ultra, 8 Thử thách ngày, 16 Đấu bot); sm: Swim (1 thường, 2 Thử thách ngày)
// Hoạt động gần đây, tối đa 8 mục, mới nhất đứng đầu:
//   {k, v, t}         kỷ lục, lên cấp, thành tựu: so thống kê cũ/mới (hello, hoặc nhịp me kèm s); cùng loại trong 30 phút thì gộp
//   {k:'g', g, v, t}  chơi game g được v ms: cộng từ nhịp báo online của game (playAct); dưới 1 phút thì chưa cho bạn bè thấy
const ACT_KEYS = { bb: 'Blocks kỷ lục', bs: 'Sprint kỷ lục', bu: 'Ultra kỷ lục', sb: 'Swim kỷ lục', rb: 'ROE kỷ lục', lb: 'Slice kỷ lục', rl: 'Reef lên cấp', ad: 'Thành tựu' };
export const ACT_MS = 30 * 60000, ACT_MAX = 8, PLAY_GAP = 10 * 60000, PLAY_MIN = 60000;   // rời game dưới 10 phút rồi chơi tiếp: vẫn là một lượt
export function diffAct(old, nu, act, t) {
  if (!old || !nu) return act;
  const out = (act || []).slice();
  for (const k of Object.keys(ACT_KEYS)) {
    const a = old[k] | 0, b = nu[k] | 0;
    const better = k === 'bs' ? (b > 0 && (a === 0 || b < a)) : b > a && !(k === 'rl' && b < 2);      // Reef cấp 1 là lúc mới vào, chưa phải lên cấp
    if (!better) continue;
    const i = out.findIndex(x => x.k === k && t - x.t < ACT_MS);
    const e = { k, v: b, t };
    if (i >= 0) out.splice(i, 1);
    out.unshift(e);
  }
  return out.sort((x, y) => y.t - x.t).slice(0, ACT_MAX);
}
export function playAct(act, g, t) {
  if (!GAMES.includes(g)) return act;
  const out = (act || []).filter(x => x.k !== 'g' || x.v >= PLAY_MIN || t - x.t < PLAY_GAP), i = out.findIndex(x => x.k === 'g' && x.g === g && t - x.t < PLAY_GAP);
  const cu = i >= 0 ? out.splice(i, 1)[0] : { v: 0, t };
  out.unshift({ k: 'g', g, v: cu.v + Math.max(0, Math.min(ON_MS, t - cu.t)), t });
  return out.slice(0, ACT_MAX);
}
// thành tích ở LUMA CARD (cs): máy khách Card gửi, chỉ trả cho bạn đang mở Card. lv cấp · h ván · w ván thắng · p pot lớn nhất · b bài đẹp nhất (0-9) · c chuỗi thắng · n giải Sit & Go, t vào top, v vô địch
//   ch Chip đang có · r rank cao nhất (1 là nhất) · tp điểm rank tuần này · a/aa thành tích đã đạt/tất cả · bc năm lá đẹp nhất (hệ 53, mỗi lá +1)
//   vp ván vào pot trước flop · ac lượt hành động, ra lượt tố · fo ván bỏ bài · sd lần lật bài, sw lần thắng khi lật
export const CARD_KEYS = ['lv', 'h', 'w', 'p', 'b', 'c', 'n', 'v', 't', 'ch', 'r', 'tp', 'a', 'aa', 'bc', 'vp', 'ac', 'ra', 'fo', 'sd', 'sw'];
// mốc mới ở Card (ca), để riêng khỏi hoạt động của World: {k: lv lên cấp | p pot lớn nhất | b bài đẹp nhất | v vô địch Sit & Go | r rank cao nhất | a thành tích, v, t}
const CA_KEYS = ['lv', 'p', 'b', 'v', 'r', 'a'];
export function diffCard(old, nu, act, t) {
  if (!old || !nu) return act || [];
  const out = (act || []).slice();
  for (const k of CA_KEYS) {
    if (!(k in old) || !(k in nu) || !(k === 'r' ? nu.r > 0 && nu.r < old.r : nu[k] > old[k])) continue;
    const i = out.findIndex(x => x.k === k && t - x.t < ACT_MS); if (i >= 0) out.splice(i, 1);
    out.unshift({ k, v: nu[k], t });
  }
  return out.sort((x, y) => y.t - x.t).slice(0, ACT_MAX);
}
const cardOf = o => { if (!o || typeof o !== 'object') return null; const r = {}; for (const k of CARD_KEYS) { const v = Number(o[k]); if (Number.isFinite(v)) r[k] = Math.max(0, Math.min(k === 'b' ? 9 : 1e12, Math.floor(v))); } return Object.keys(r).length ? r : null; };
const statsOf = o => { if (!o || typeof o !== 'object') return null; const r = {}; for (const k of STAT_KEYS) { const v = Number(o[k]); if (Number.isFinite(v)) r[k] = Math.max(0, Math.min(1e12, Math.floor(v))); } return Object.keys(r).length ? r : null; };
const prof = o => { const p = { name: tenSach(str(o.name, 18), '') || 'Người chơi', lv: Math.max(1, Math.min(999, o.lv | 0 || 1)), av: str(o.av, 24) }; if (o.rk >= 1 && o.rk <= 20) p.rk = o.rk | 0; const s = statsOf(o.s); if (s) p.s = s; return Object.assign(p, ECO.cleanLook(o)); };
const deo = o => ECO.cleanLook(o || {});                         // {fr, cd, tt} chỉ gồm mã đang có
const thayDeo = (o, r) => { delete o.fr; delete o.cd; delete o.tt; return Object.assign(o, deo(r)); };
const dauOf = (c, g) => g === 'blocks' && typeof c === 'string' && /^[A-Z0-9]{6}$/.test(c) ? c : '';
const roomOf = r => r && /^[A-Z0-9]{6}$/.test(r.code) ? { code: r.code, mode: r.mode === 'sng' ? 'sng' : 'cash', rn: str(loc(r.rn), 24) } : null;

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

// tóm tắt cuộc trò chuyện cho danh sách bạn: u chưa đọc, lm tin cuối, lt lúc nào, lo tin cuối do mình gửi
const chatInfo = (me, code) => { const c = (me.cv || {})[code]; return c && c.lt ? { u: c.u | 0, lm: c.lx || '', lt: c.lt, lo: c.lo ? 1 : 0 } : {}; };

const wipe = m => { m.x = ''; m.d = 1; delete m.g; delete m.q; delete m.rm; delete m.rt; delete m.stk; delete m.bb; };   // thu hồi: xóa hẳn nội dung, chỉ giữ chỗ

export class Box {
  /* kho: {get(key), put(key, v), del(key), wipe()} bất đồng bộ; peer(code) → async (action, body) => kết quả; now() → ms */
  constructor(kho, peer, now, live, push, bao, xau) { this.bao = bao || null; this.xau = xau || null; this.kho = kho; this.peer = peer; this.now = now || Date.now; this.live = live || null; this.push = push || (() => {}); this.cc = {}; this.rl = new Map(); }   // push(tin): báo ngay tới các máy đang mở của chủ hộp
  async load() {
    if (this.s) return this.s;
    const s = (await this.kho.get('s')) || null; if (this.s) return this.s;
    this.s = s; if (!s) return null;
    delete s.ct; delete s.msgAt; Object.values(s.friends || {}).forEach(f => { delete f.ct; });                                  // liên hệ gọi thoại: đã bỏ 22/12/2026
    if (s.chat) {                                                  // bản cũ: mọi cuộc trò chuyện nằm chung trong 's' → mỗi cuộc một khóa
      const old = s.chat; s.cv = s.cv || {};
      for (const f of Object.keys(old)) { if (!s.friends[f] || !old[f].m.length) continue; const l = old[f].m[old[f].m.length - 1]; this.cc[f] = { m: old[f].m }; s.cv[f] = { u: old[f].u | 0, lx: peek(l), lt: l.t, lo: l.o }; await this.kho.put('c:' + f, this.cc[f]); }
      delete s.chat; await this.save();
    }
    return s;
  }
  // ----- cuộc trò chuyện với bạn f -----
  async conv(f) { if (!this.cc[f]) { const c = await this.kho.get('c:' + f); if (!this.cc[f]) this.cc[f] = c || { m: [] }; } return this.cc[f]; }
  cv(f) { const s = this.s; s.cv = s.cv || {}; return s.cv[f] = s.cv[f] || { u: 0 }; }
  async putConv(f, c) { const v = this.cv(f), l = c.m[c.m.length - 1]; if (l) { v.lx = l.d ? 'Tin đã thu hồi' : peek(l); v.lt = l.t; v.lo = l.o; } await this.kho.put('c:' + f, c); }
  async dropConv(f) { delete this.cc[f]; if (this.s.cv) delete this.s.cv[f]; await this.kho.del('c:' + f); }
  slow(k, n, ms) { const t = this.now(), a = (this.rl.get(k) || []).filter(x => t - x < ms); if (a.length >= n) return true; a.push(t); this.rl.set(k, a); return false; }
  async addMsg(f, m, qi) {                                         // thêm một tin; đã có mã này (gửi lại vì rớt mạng) thì thôi
    const c = await this.conv(f); if (c.m.some(x => x.i === m.i && x.o === m.o)) return null;
    const q = qi && c.m.find(x => x.i === qi && !x.d); if (q) m.q = { o: q.o, x: peek(q) };
    c.m = c.m.concat(m).slice(-CHAT_KEEP); if (!m.o) { const v = this.cv(f); v.u = Math.min(99, (v.u | 0) + 1); }
    await this.putConv(f, c); return m;
  }
  async markRead(f) { const v = (this.s.cv || {})[f]; if (!v || !v.u) return; v.u = 0; this.push({ t: 'mr', c: f }); await this.save(); await this.call(f, 'in_rd'); }
  async typing(f) { const s = await this.load(); if (!s || !s.friends[f] || this.slow('ty' + f, 1, TY_GAP)) return; await this.call(f, 'in_ty'); }
  async save() { await this.kho.put('s', this.s); }
  // đang nối phòng xem thì chỗ đang chơi lấy ngay từ đó, khỏi chờ nhịp báo 20 giây
  pubOf() { const s = this.s, noi = this.live && this.live.place(); const on = !!noi || this.now() - (s.seen || 0) < ON_MS; return { name: s.name, lv: s.lv, rk: s.rk || 0, av: s.av, ...deo(s), s: s.s || null, cs: s.cs || null, ca: s.ca || [], on, seen: s.seen || 0, act: (s.act || []).filter(x => x.k !== 'g' || x.v >= PLAY_MIN), room: on && s.room ? s.room : null, g: noi || (on && s.g ? s.g : null), w: this.canWatch() ? 1 : 0 }; }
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
    if (v.x < this.now() || (v.role === 'v' && (!s.friends[v.c] || s.nw)) || (v.role === 'p' && !v.nha && !s.friends[v.c])) return null;
    delete v.x; return v;
  }

  // ----- máy khách gọi -----
  async pub(code, b) {
    const r = await this.lam(code, b);
    if (this.bao && this.s && r && r.code && (b.a === 'me' || b.a === 'hello')) await this.baoSo();
    return r;
  }
  // cộng thời gian ở từng game từ nhịp báo online (hai nơi báo xen kẽ, như bảng Plaza mở trong game, vẫn cộng riêng từng nơi)
  nhip() { const me = this.s, t = this.now(), g = me.g.g, kc = g + '|' + cheDo(g, me.g.s), at = me.na = me.na || {}, ms = me.nm = me.nm || {}, d = t - (at[g] || 0); if (d > 0 && d <= ON_MS) { ms[g] = (ms[g] || 0) + d; if (g !== 'plaza') { const mc = me.mc = me.mc || {}; mc[kc] = (mc[kc] || 0) + d; } } at[g] = t; }
  // không chờ sổ trả lời: sổ hỏng hay chậm thì người chơi vẫn vào game bình thường, thời gian chưa báo được cộng lại cho lần sau
  async baoSo() {
    const me = this.s, t = this.now(), k = [me.name, me.lv, me.g && me.g.g, (me.qua || []).length, me.khoa].join('|'), qua = t - (me.bt || 0);
    if (qua < BAO_MS && (k === this.bk || qua < 10000)) return;
    const ms = me.nm || {}, mc = me.mc || {}, st = me.s || {}; this.bk = k; me.bt = t; me.nm = {}; me.mc = {}; await this.save();
    this.dangBao = this.bao('bao', { c: me.code, name: me.name, lv: me.lv, rk: me.rk, av: me.av, tao: me.tao || 0, g: me.g ? me.g.g : '', s: me.g ? me.g.s : '', ms, mc, gd: st.gd, pc: st.pc, q: (me.qua || []).length, khoa: me.khoa })
      .catch(async () => { if (this.s !== me) return; me.nm = me.nm || {}; for (const g of Object.keys(ms)) me.nm[g] = (me.nm[g] || 0) + ms[g]; me.mc = me.mc || {}; for (const g of Object.keys(mc)) me.mc[g] = (me.mc[g] || 0) + mc[g]; await this.save(); });
  }
  // ----- trang quản trị gọi (admin.js): chỉ tặng, đổi tên, khóa; không có đường đọc tin nhắn -----
  async admin(act, b) {
    const me = await this.load(); if (!me) return { err: 'Hồ sơ này không còn.', gone: true };
    const cu = me.name, i = typeof b.i === 'string' && /^[a-z0-9-]{8,40}$/.test(b.i) ? b.i : crypto.randomUUID().slice(0, 12), da = me.quaI = me.quaI || [];
    if (act === 'qua' || act === 'thu') {                          // cùng một mã i gửi lại (rớt mạng, bấm hai lần): chỉ nhận một lần
      if (da.includes(i)) return { ok: true, lap: 1, name: me.name, cu, q: (me.qua || []).length, khoa: me.khoa ? 1 : 0, ban: '' };
      if (act === 'thu' && (me.thu || []).length >= THU_CHO) return { err: 'Người này còn ' + THU_CHO + ' thư chưa đọc.' };
    }
    if (act === 'thu') { (me.thu = me.thu || []).push({ i, x: msgStr(b.x), g: b.g | 0, tr: str(b.tr, 120), t: this.now() }); me.quaI = da.concat(i).slice(-60); }
    else if (act === 'qua') { const q = me.qua = me.qua || []; if (q.length >= QUA_CHO) return { err: 'Người này còn ' + QUA_CHO + ' món quà chưa nhận.' }; q.push({ i, g: b.g, x: str(b.x, 120), t: this.now() }); me.quaI = da.concat(i).slice(-60); }
    else if (act === 'ten') { const n = str(b.name, 18); if (n && n !== cu) { me.tenAd = { cu: me.tenAd && me.tenAd.n === cu ? me.tenAd.cu : cu, n }; me.name = n; } }
    else if (act === 'khoa') { if (b.on) { me.khoa = 1; if (this.live) { this.live.drop('', 'off'); if (this.live.pho) this.live.pho.drop('', 'chu'); } } else delete me.khoa; }
    else return { err: 'Không hiểu.' };
    await this.save(); this.push({ t: 'qt' });
    return { ok: true, name: me.name, cu, q: (me.qua || []).length, khoa: me.khoa ? 1 : 0, ban: me.ban || '' };
  }
  // góp ý gửi kèm mã bạn: đúng khóa của mã đó mới gắn tên (inbox.js)
  async aiLa(k) { const s = await this.load(); return s && typeof k === 'string' && k.length <= 128 && s.kh === await sha(k) ? { ok: true, name: s.name } : { ok: false }; }
  async lam(code, b) {
    const s = await this.load();
    if (typeof b.k !== 'string' || b.k.length < 16 || b.k.length > 128) return { err: 'Khóa không hợp lệ.' };
    if (s && b.fresh) return { taken: true };
    const kh = await sha(b.k);
    if (!s) {
      if (b.a !== 'hello') return { err: 'Chưa có mã này.', gone: true };
      this.s = Object.assign({ code, kh, tao: this.now(), seen: 0, room: null, friends: {}, reqIn: {}, reqOut: {}, inv: [] }, prof(b));
    } else if (s.kh !== kh) return { err: 'Sai khóa.' };
    const me = this.s; me.seen = this.now();
    if ('room' in b) me.room = roomOf(b.room);
    if ('g' in b) { me.g = placeOf(b.g, b.gs); if (me.g) this.nhip(); }
    this.oCard = b.g === 'poker'; if (this.oCard && b.cs) { const cs = cardOf(b.cs); if (cs) { me.ca = diffCard(me.cs, cs, me.ca, this.now()); me.cs = cs; } }
    const a = b.a;
    if (me.khoa && KHOA_CAM.includes(a)) { await this.save(); return { err: LOI_KHOA, khoa: 1 }; }
    if (a !== 'bye' && me.g && 'g' in b) me.act = playAct(me.act, me.g.g, this.now());
    if (a === 'me' && b.s) { const cu = me.s, s = statsOf(b.s); if (s) { me.s = s; me.act = diffAct(cu, s, me.act, this.now()); } }
    if (a === 'hello') { const old = me.s, p = prof(b); if (me.tenAd) { if (p.name === me.tenAd.cu) p.name = me.tenAd.n; else if (p.name !== me.tenAd.n) delete me.tenAd; } if ('s' in b) delete me.s; if (!('lv' in b)) p.lv = me.lv || 1; if ('fr' in b) thayDeo(me, b); Object.assign(me, p); me.act = diffAct(old, me.s, me.act, this.now()); }   // Card báo hồ sơ không kèm thống kê: giữ số cũ
    else if (a === 'bye') return this.bye();
    else if (a === 'add') { const r = await this.add(str(b.to, 8).toUpperCase()); if (r) { await this.save(); return r; } }
    else if (a === 'accept') { const r = await this.accept(str(b.from, 8)); if (r) { await this.save(); return r; } }
    else if (a === 'decline') { const f = str(b.from, 8); if (me.reqIn[f]) { delete me.reqIn[f]; await this.call(f, 'in_no'); } }
    else if (a === 'remove') { const f = str(b.who, 8); if (me.friends[f]) { delete me.friends[f]; await this.dropConv(f); if (this.live) this.live.drop(f, 'friend'); await this.call(f, 'in_rm'); } }
    else if (a === 'chan') { const r = await this.chan(str(b.who, 8)); if (r) { await this.save(); return r; } }
    else if (a === 'mochan') { if (me.chan) delete me.chan[str(b.who, 8)]; }
    else if (a === 'bao') { const r = await this.baoXau(str(b.who, 8), b); await this.save(); return r; }
    else if (a === 'invite') {
      const f = str(b.to, 8), room = roomOf(b.room);
      if (!me.friends[f]) { await this.save(); return { err: 'Người này chưa là bạn.' }; }
      if (!room) { await this.save(); return { err: 'Bàn không hợp lệ.' }; }
      const r = await this.call(f, 'in_inv', { room });
      if (!r || r.err) { await this.save(); return { err: (r && r.err) || 'Không gửi được lời mời.' }; }
    }
    else if (a === 'ping') {
      const f = str(b.to, 8), game = RU.includes(b.game) ? b.game : '';
      if (!me.friends[f]) { await this.save(); return { err: 'Người này chưa là bạn.' }; }
      if (!game) { await this.save(); return { err: 'Game không hợp lệ.' }; }
      me.pinged = me.pinged || {};
      if (this.now() - (me.pinged[f] || 0) < PING_MS) { await this.save(); return { err: 'Vừa mời xong, đợi một chút nhé.' }; }
      const r = await this.call(f, 'in_inv', { game, dc: dauOf(b.dc, game) });
      if (!r || r.err) { await this.save(); return { err: (r && r.err) || 'Không gửi được lời mời.' }; }
      me.pinged[f] = this.now();
    }
    else if (a === 'msg') {
      // nhãn dán, bong bóng: chỉ nhận mã có trong danh mục, mã lạ thì bỏ qua. Tin nhãn dán mang chữ thay thế cho máy khách cũ
      const f = str(b.to, 8), g = GAMES.includes(b.game) ? b.game : '', stk = !g && ECO.sticker(b.stk) ? b.stk : '', bb = g || stk ? '' : ECO.bubble(b.bb);
      const x = g ? 'Rủ bạn chơi ' + GAME_VI[g] : stk ? 'Nhãn dán: ' + ECO.sticker(stk).name : msgStr(b.text), i = midOf(b.i), qi = typeof b.q === 'string' ? b.q : '';
      if (!me.friends[f]) { await this.save(); return { err: 'Người này chưa là bạn.' }; }
      if (!x) { await this.save(); return { err: 'Tin nhắn trống.' }; }
      if (this.slow('m' + f, MSG_BURST, MSG_WIN)) { await this.save(); return { err: 'Gửi chậm lại một chút nhé.', slow: 1 }; }
      const r = await this.call(f, 'in_msg', { text: x, g, i, q: qi, stk, bb });
      if (!r || r.err) { await this.save(); return { err: (r && r.err) || 'Không gửi được tin.' }; }
      if (!me.friends[f]) return { err: 'Người này chưa là bạn.' };
      const m = await this.addMsg(f, Object.assign({ o: 1, i, t: this.now(), x }, g ? { g } : {}, stk ? { stk } : {}, bb ? { bb } : {}), qi);
      if (m) { this.push({ t: 'dm', c: f, m });
        if (this.live) this.live.socks(f).forEach(w => this.live.send(w, { t: 'pm', c: me.code, x })); }   // bạn đang xem mình: tin riêng tới ngay
      await this.save(); return Object.assign(this.view(true), { sent: i, at: this.now() });
    }
    else if (a === 'chat' || a === 'read') {
      const f = str(b.with, 8);
      if (!me.friends[f]) { await this.save(); return { err: 'Người này chưa là bạn.' }; }
      const un = this.cv(f).u | 0; await this.markRead(f); await this.save();
      if (a === 'read') return { ok: true };
      const c = await this.conv(f);
      return Object.assign(this.view(true), { chatWith: f, msgs: c.m, un, rd: this.cv(f).rd || 0 });
    }
    else if (a === 'react' || a === 'unsend') {
      const f = str(b.with, 8), i = String(b.i || ''); await this.save();
      if (!me.friends[f]) return { err: 'Người này chưa là bạn.' };
      if (this.slow('r' + f, 10, MSG_WIN)) return { err: 'Gửi chậm lại một chút nhé.', slow: 1 };
      const c = await this.conv(f), m = c.m.find(x => x.i === i && !x.d && (a === 'react' || x.o === 1));
      if (!m) return { err: 'Tin này không còn.' };
      if (a === 'unsend') {
        if (this.now() - m.t > UNDO_MS) return { err: 'Chỉ thu hồi được tin trong 24 giờ.' };
        const r = await this.call(f, 'in_un', { i }); if (!r || r.err) return { err: (r && r.err) || 'Không liên lạc được.' };
        wipe(m); await this.putConv(f, c); this.push({ t: 'un', c: f, i });
      } else {
        const e = Number.isInteger(b.e) && b.e >= 0 && b.e < EMO ? b.e : -1;
        const r = await this.call(f, 'in_re', { i, e, me: m.o }); if (!r || r.err) return { err: (r && r.err) || 'Không liên lạc được.' };
        if (e < 0) delete m.rm; else m.rm = e; await this.putConv(f, c); this.push({ t: 're', c: f, i, by: 1, e });
      }
      await this.save(); return { ok: true };
    }
    else if (a === 'inbox') { const tk = this.ticket({ role: 'i' }); await this.save(); return { tk }; }
    else if (a === 'live') { const tk = this.ticket({ role: 'h' }); await this.save(); return { tk, nw: !!me.nw, fr: Object.keys(me.friends).length }; }
    /* đi phố cùng bạn (pho.js): pho = vé mở phố của mình · phoban {who} = vé sang phố của một người bạn */
    else if (a === 'pho') { const tk = this.ticket({ role: 'p', nha: 1, c: me.code, name: me.name }); await this.save(); return { tk, fr: Object.keys(me.friends).length }; }
    else if (a === 'phoban') {
      const f = str(b.who, 8); await this.save(); if (!me.friends[f]) return { err: 'Người này chưa là bạn.' };
      const r = await this.call(f, 'in_pho'); return r && r.tk ? { tk: r.tk } : { err: (r && r.err) || 'Chưa sang phố của bạn này được.' };
    }
    else if (a === 'watchset') { if (b.on) delete me.nw; else { me.nw = 1; if (this.live) this.live.drop('', 'off'); } await this.save(); return { ok: true, nw: !!me.nw }; }
    else if (a === 'addset') { if (b.on) delete me.nk; else me.nk = 1; await this.save(); return { ok: true, nk: !!me.nk }; }
    else if (a === 'watch') {
      const f = str(b.who, 8); await this.save();
      if (!me.friends[f]) return { err: 'Người này chưa là bạn.' };
      const r = await this.call(f, 'in_watch', { card: b.app === 'card' ? 1 : 0 });
      return r && r.tk ? { tk: r.tk } : { err: (r && r.err) || 'Chưa vào xem được.' };
    }
    else if (a === 'quaok') me.qua = (me.qua || []).filter(q => !(Array.isArray(b.ids) && b.ids.includes(q.i)));
    else if (a === 'thuok') me.thu = (me.thu || []).filter(q => !(Array.isArray(b.ids) && b.ids.includes(q.i)));
    else if (a === 'dismiss') me.inv = me.inv.filter(i => i.from !== b.from);
    else if (a !== 'me') { await this.save(); return { err: 'Không hiểu yêu cầu.' }; }
    if (a === 'me' && b.full) await this.refresh();
    await this.save();
    return this.view(a === 'me' && b.full);
  }
  async call(code, act, body) { try { return await this.peer(code)(act, Object.assign({ from: this.s.code, p: prof(this.s) }, body || {})); } catch (e) { return { err: 'Không liên lạc được.' }; } }
  // xóa hẳn: báo mọi người liên quan gỡ mình ra, ngắt các máy đang nối, rồi xóa sạch kho
  async bye() {
    const me = this.s, ai = [...new Set([...Object.keys(me.friends), ...Object.keys(me.reqIn), ...Object.keys(me.reqOut)])];
    await Promise.all(ai.map(async c => { const r = await this.call(c, 'in_bye'); if (r && r.err && !r.gone) await this.call(c, 'in_bye'); }));   // vẫn hỏng thì refresh() của người kia tự dọn khi thấy hộp này không còn
    if (this.live) this.live.shut();
    this.s = null; this.cc = {}; this.rl.clear(); await this.kho.wipe();
    if (this.bao) await this.bao('xoa', me.code).catch(() => this.bao('xoa', me.code)).catch(() => {});
    return { ok: true, bye: true };
  }
  // người bị chặn không được báo gì: phía họ chỉ thấy như bị hủy kết bạn, xin kết bạn lại thì mãi ở trạng thái đã gửi
  async chan(f) {
    const me = this.s, q = me.friends[f] || me.reqIn[f];
    if (!okCode(f) || f === me.code) return { err: 'Mã bạn không hợp lệ.' };
    if (this.daChan(f)) return null;
    if (!q) return { err: 'Người này không còn trong danh sách.' };
    me.chan = Object.fromEntries(Object.entries(me.chan || {}).sort((x, y) => x[1].t - y[1].t).slice(-(MAX_CHAN - 1))); me.chan[f] = { t: this.now(), name: q.name, av: q.av };
    delete me.friends[f]; delete me.reqIn[f]; delete me.reqOut[f]; me.inv = me.inv.filter(i => i.from !== f);
    await this.dropConv(f); if (this.live) this.live.drop(f, 'friend'); await this.save(); await this.call(f, 'in_rm');
    return null;
  }
  daChan(f) { return !!(this.s.chan && Object.prototype.hasOwnProperty.call(this.s.chan, f)); }
  async baoXau(f, b) {
    const me = this.s, t = this.now(), q = me.friends[f] || me.reqIn[f], ly = LY.includes(b.ly) ? b.ly : ''; let x = '';
    if (!q) return { err: 'Người này không còn trong danh sách.' }; if (!ly) return { err: 'Chọn lý do trước nhé.' };
    if (b.i) { const m = me.friends[f] && (await this.conv(f)).m.find(m => m.i === b.i && !m.o && !m.d); if (!m) return { err: 'Tin này không còn.' }; x = m.x; }
    me.baoT = (me.baoT || []).filter(z => t - z < 864e5); if (me.baoT.length >= BAO_NGAY) return { err: 'Hôm nay bạn đã gửi nhiều báo xấu. Mai gửi tiếp nhé.' };
    const r = this.xau ? await this.xau({ c: me.code, name: me.name, w: f, ten: q.name, noi: x ? 'chat' : 'hoso', ly, x }).catch(() => null) : null;
    if (!r || !r.ok) return { err: 'Chưa gửi được, thử lại nhé.' };
    me.baoT.push(t); return { ok: true };
  }
  async add(to) {
    const me = this.s;
    if (!okCode(to)) return { err: 'Mã bạn gồm 8 chữ.' };
    if (to === me.code) return { err: 'Đây là mã của bạn.' };
    if (me.friends[to]) return { err: 'Hai bạn đã là bạn.' };
    if (this.daChan(to)) return { err: 'Bạn đang chặn người này. Bỏ chặn trước nhé.' };
    if (Object.keys(me.friends).length >= MAX_FRIENDS) return { err: 'Danh sách bạn đã đầy.' };
    if (me.reqIn[to]) return this.accept(to);
    if (!me.reqOut[to]) {                                            // đếm cả lời không tới nơi, khỏi dò mã
      const t = this.now(), a = me.kbT = (me.kbT || []).filter(z => t - z < 864e5);
      if (a.length >= KB_NGAY) return { err: 'Hôm nay bạn đã gửi nhiều lời kết bạn. Mai gửi tiếp nhé.' };
      if (a.filter(z => t - z < 36e5).length >= KB_GIO) return { err: 'Bạn đã gửi nhiều lời kết bạn. Một lúc nữa gửi tiếp nhé.' };
      a.push(t);
    }
    const r = await this.call(to, 'in_req'); this.imReq = !!(r && r.im);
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
    for (let i = 0; i < codes.length; i++) if (rs[i] && rs[i].gone) { delete me.friends[codes[i]]; await this.dropConv(codes[i]); }
    codes.forEach((c, i) => {
      const r = rs[i]; if (!me.friends[c]) return;
      if (r && !r.err) Object.assign(thayDeo(me.friends[c], r), { name: r.name, lv: r.lv, rk: r.rk || 0, av: r.av, s: r.s || null, cs: r.cs || null, ca: r.ca || [], on: r.on, seen: r.seen || 0, act: r.act || [], room: r.room || null, g: r.g || null, w: r.w || 0 });
    });
  }
  view(full) {
    const me = this.s, t = this.now();
    me.inv = me.inv.filter(i => t - i.t < INV_MS && me.friends[i.from]);
    const fr = Object.entries(me.friends).map(([code, f]) => Object.assign({ code, name: f.name, lv: f.lv, rk: f.rk || 0, av: f.av, ...deo(f), s: f.s || null, since: f.t || 0 }, this.oCard && f.cs ? { cs: f.cs, ca: f.ca || [] } : {}, chatInfo(me, code), full ? { on: !!f.on, seen: f.seen || 0, act: f.act || [], room: f.room || null, g: f.on && f.g ? f.g : null, w: f.w ? 1 : 0 } : {}));
    fr.sort((a, b) => (b.room ? 2 : b.on ? 1 : 0) - (a.room ? 2 : a.on ? 1 : 0) || a.name.localeCompare(b.name));
    return {
      ...(me.qua && me.qua.length ? { qua: me.qua.map(q => ({ i: q.i, g: q.g, x: q.x })) } : {}), ...(me.thu && me.thu.length ? { thu: me.thu.map(q => ({ i: q.i, x: q.x, g: q.g, tr: q.tr })) } : {}), ...(me.tenAd ? { doiTen: me.tenAd } : {}), ...(me.khoa ? { khoa: 1 } : {}),
      code: me.code, name: me.name, nw: !!me.nw, nk: !!me.nk, friends: fr, chan: Object.entries(me.chan || {}).sort((a, b) => b[1].t - a[1].t).map(([code, p]) => ({ code, name: p.name, av: p.av })),
      reqIn: Object.entries(me.reqIn).map(([code, p]) => ({ code, name: p.name, lv: p.lv, rk: p.rk || 0, av: p.av, ...deo(p) })),
      reqOut: Object.keys(me.reqOut),
      inv: me.inv.map(i => Object.assign({ from: i.from, name: (me.friends[i.from] || {}).name || i.name, room: i.room || null, t: i.t }, i.game ? { game: i.game } : {}, i.dc ? { dc: i.dc } : {}))
    };
  }

  // từ bàn chơi: quan hệ với một người ('no' | 'sent' | 'in' | 'yes'), hoặc gửi / nhận lời kết bạn
  async tuBan(act, to) {
    const s = await this.load(); if (!s) return { err: 'Hồ sơ bạn bè chưa sẵn sàng.' };
    if (s.khoa && (act === 'add' || act === 'ngoi')) return { err: LOI_KHOA, khoa: 1 };
    if (act === 'ngoi') { if (s.ban !== to) { s.ban = to; await this.save(); } return { ok: true }; }   // bàn Card đang ngồi: khóa phần online thì admin.js báo đúng bàn này
    if (act === 'add' && !s.friends[to] && !s.reqOut[to]) { this.imReq = false; const r = await this.add(to); await this.save(); if (r) return r; if (this.imReq) return { f: 'sent', im: 1 }; }
    return { f: s.friends[to] ? 'yes' : s.reqIn[to] ? 'in' : s.reqOut[to] ? 'sent' : 'no' };
  }

  // ----- hộp khác gọi -----
  async inner(act, b) {
    const me = await this.load();
    if (!me) return { err: 'Không có mã này.', gone: true };
    const f = b.from, p = prof(b.p || {});
    if (!okCode(f)) return { err: 'Mã lạ.' };
    let out = { ok: true };
    if (this.daChan(f)) {                                            // in_rm lúc chặn mà rớt mạng thì lần hỏi sau người kia tự gỡ (gone)
      if (act === 'in_pub') return { err: 'Người này chưa kết bạn với bạn.', gone: true };
      if (act === 'in_req') return { ok: true, im: 1 };              // im: bàn Card khỏi báo cho người đã chặn (table-do.js); không gửi ra máy khách
      if (act !== 'in_rm' && act !== 'in_bye' && act !== 'in_no') return { err: 'Người này chưa kết bạn với bạn.' };
    }
    if (act === 'in_pub') return Object.assign({ ok: true }, this.pubOf());
    if (act === 'in_req') {
      if (me.friends[f]) { Object.assign(me.friends[f], p); out = { ok: true, mutual: true, p: prof(me) }; }
      else if (me.reqOut[f]) { delete me.reqOut[f]; me.friends[f] = Object.assign({ t: this.now() }, p); out = { ok: true, mutual: true, p: prof(me) }; }
      else if (me.nk && !me.reqIn[f]) return { err: KB_LOI };
      else if (Object.keys(me.reqIn).length >= MAX_REQ && !me.reqIn[f]) return { err: 'Người này đang có quá nhiều lời kết bạn.' };
      else me.reqIn[f] = Object.assign({ t: this.now() }, p);
    } else if (act === 'in_ok') {
      if (!me.reqOut[f] && !me.friends[f]) return { err: 'Lời kết bạn đã hủy.' };
      delete me.reqOut[f]; me.friends[f] = Object.assign({ t: this.now() }, p); out = { ok: true, p: prof(me) };
    } else if (act === 'in_no') delete me.reqOut[f];
    else if (act === 'in_rm') { delete me.friends[f]; delete me.reqIn[f]; delete me.reqOut[f]; me.inv = me.inv.filter(i => i.from !== f); await this.dropConv(f); if (this.live) this.live.drop(f, 'friend'); this.push({ t: 'rmf', c: f }); }
    else if (act === 'in_bye') { const la = !!me.friends[f]; if (me.chan) delete me.chan[f]; delete me.friends[f]; delete me.reqIn[f]; delete me.reqOut[f]; me.inv = me.inv.filter(i => i.from !== f); await this.dropConv(f); if (la) { if (this.live) this.live.drop(f, 'friend'); this.push({ t: 'rmf', c: f }); } }
    else if (act === 'in_msg') {
      if (!me.friends[f]) return { err: 'Người này chưa kết bạn với bạn.' };
      const x = msgStr(b.text), g = GAMES.includes(b.g) ? b.g : '', stk = ECO.sticker(b.stk) ? b.stk : '', bb = ECO.bubble(b.bb); if (!x) return { err: 'Tin nhắn trống.' };
      const m = await this.addMsg(f, Object.assign({ o: 0, i: midOf(b.i), t: this.now(), x }, g ? { g } : {}, stk ? { stk } : {}, bb ? { bb } : {}), b.q);
      if (m) {
        const w = this.live && this.live.socks(f).length ? 1 : 0; if (w) this.live.toHost({ t: 'pm', c: f, name: p.name, x });
        this.push({ t: 'dm', c: f, name: p.name, av: p.av, m, u: this.cv(f).u, w });                       // w: đã hiện trong phòng xem, khỏi báo lần nữa
      }
    }
    else if (act === 'in_rd') { if (!me.friends[f] || !(me.cv || {})[f]) return out; me.cv[f].rd = this.now(); this.push({ t: 'rd', c: f, rd: me.cv[f].rd }); }
    else if (act === 'in_ty') { if (me.friends[f]) this.push({ t: 'ty', c: f }); return out; }
    else if (act === 'in_un' || act === 'in_re') {
      if (!me.friends[f]) return { err: 'Người này chưa kết bạn với bạn.' };
      const c = await this.conv(f), o = act === 'in_un' ? 0 : b.me ? 0 : 1, m = c.m.find(x => x.i === b.i && x.o === o && !x.d); if (!m) return out;   // tin đã trôi khỏi 200 tin: bỏ qua
      if (act === 'in_un') { wipe(m); this.push({ t: 'un', c: f, i: m.i }); }
      else { const e = Number.isInteger(b.e) && b.e >= 0 && b.e < EMO ? b.e : -1; if (e < 0) delete m.rt; else m.rt = e; this.push({ t: 're', c: f, i: m.i, by: 0, e }); }
      await this.putConv(f, c);
    }
    else if (act === 'in_watch') {
      if (!me.friends[f]) return { err: 'Người này chưa kết bạn với bạn.' };
      if (me.nw) return { err: 'Bạn này đang tắt chế độ cho xem.' };
      if (((me.kick || {})[f] || 0) > this.now()) return { err: 'Bạn này đang muốn chơi riêng. Thử lại sau nhé.' };
      if (!this.canWatch() || (this.live.place().g === 'poker') !== !!b.card) return { err: 'Bạn này vừa rời game.' };      // ván Card chỉ xem được từ Card, game World chỉ xem được từ World
      if (this.live.list().filter(v => v.c !== f).length >= MAX_VIEW) return { err: 'Phòng xem đã đủ người.' };
      out = { ok: true, tk: this.ticket(Object.assign({ role: 'v', c: f, name: p.name, av: p.av }, b.card ? { card: 1 } : {})) };
    }
    else if (act === 'in_pho') {
      const ph = this.live && this.live.pho; if (!me.friends[f]) return { err: 'Người này chưa kết bạn với bạn.' };
      if (((me.kick || {})[f] || 0) > this.now()) return { err: 'Bạn này đang muốn đi một mình. Thử lại sau nhé.' };
      if (!ph || !ph.cua(me.code)) return { err: 'Bạn này vừa rời phố.' }; if (ph.dem(f) >= PHO_MAX) return { err: 'Phố của bạn này đã đủ người.' };
      const g = await ph.gio(0).catch(() => null); if (g && g.con === false) return { err: 'Đi phố cùng bạn đã hết lượt hôm nay, mai mở lại nhé.' };
      out = { ok: true, tk: this.ticket({ role: 'p', c: f, name: p.name }) };
    }
    else if (act === 'in_inv') {
      if (!me.friends[f]) return { err: 'Người này chưa kết bạn với bạn.' };
      const room = roomOf(b.room), game = RU.includes(b.game) ? b.game : '', dc = dauOf(b.dc, game);
      if (!room && !game) return { err: 'Bàn không hợp lệ.' };
      me.inv = me.inv.filter(i => i.from !== f).concat(room ? { from: f, name: p.name, room, t: this.now() } : Object.assign({ from: f, name: p.name, game, t: this.now() }, dc ? { dc } : {})).slice(-MAX_INV);
      if (dc || game === 'pho') this.push({ t: 'inv', c: f, name: p.name, av: p.av, game, dc });
    } else return { err: 'Không hiểu.' };
    await this.save();
    return out;
  }
}

export class PlayerBox {
  constructor(state, env) {
    const kho = { get: k => state.storage.get(k), put: (k, v) => state.storage.put(k, v), del: k => state.storage.delete(k), wipe: () => state.storage.deleteAll() };
    const peer = code => async (act, body) => {
      const r = await env.PLAYER.get(env.PLAYER.idFromName(code)).fetch('https://do/in', { method: 'POST', body: JSON.stringify(Object.assign({ act }, body)) });
      return r.json();
    };
    this.live = new Live(state); this.live.pho = new Pho(state, null, env.SO ? ms => goiSo(env, 'phoGio', ms) : null);
    this.box = new Box(kho, peer, null, this.live, o => { const x = JSON.stringify(o); this.live.socks('i').forEach(w => this.live.send(w, x)); },
      env.SO ? (f, o) => { const p = goiSo(env, f, o); if (state.waitUntil) state.waitUntil(p.catch(() => {})); return p; } : null,
      env.INBOX ? o => env.INBOX.get(env.INBOX.idFromName('inbox')).fetch('https://inbox/bao', { method: 'POST', body: JSON.stringify(o) }).then(r => r.json()) : null);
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
      if (who.role === 'i') {                                      // đường báo tin nhắn của chính chủ hộp
        const old = this.live.socks('i'); old.slice(0, Math.max(0, old.length - INBOX_MAX + 1)).forEach(w => { try { w.close(4000, 'Mở ở nơi khác'); } catch (e) {} });
        this.state.acceptWebSocket(pair[1], ['i']); pair[1].serializeAttachment(who);
        return new Response(null, { status: 101, webSocket: pair[0] });
      }
      if (who.role === 'p') { this.live.pho.join(pair[1], who, { code: s.code, name: s.name }); return new Response(null, { status: 101, webSocket: pair[0] }); }
      this.live.join(pair[1], who, { name: s.name, av: s.av });
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    let b = {}; try { b = await req.json(); } catch (e) {}
    return Response.json(await this.run(url.pathname, b));
  }
  async webSocketMessage(ws, msg) {
    if ((ws.deserializeAttachment() || {}).role === 'i') {
      let m = null; try { if (typeof msg === 'string' && msg.length < 200) m = JSON.parse(msg); } catch (e) {}
      if (m && m.t === 'ty' && okCode(m.c)) await this.box.typing(m.c);
      return;
    }
    const k = ((ws.deserializeAttachment() || {}).role === 'p' ? this.live.pho : this.live).message(ws, msg); if (!k) return;
    const s = await this.box.load(), t = Date.now(); if (!s) return;
    s.kick = Object.fromEntries(Object.entries(s.kick || {}).filter(([, x]) => x > t)); s.kick[k] = t + KICK_MS; await this.box.save();
  }
  async webSocketClose(ws) { this.live.gone(ws); this.live.pho.gone(ws); }
  async webSocketError(ws) { this.live.gone(ws); this.live.pho.gone(ws); }
  run(path, b) {
    if (path === '/ban') return this.box.tuBan(b.act, b.to);          // chỉ TableRoom gọi, sau khi đã kiểm khóa của chủ hộp
    if (path === '/in') return this.box.inner(b.act, b);
    if (path === '/pub') return this.box.pub(b.c, b);
    if (path === '/aila') return this.box.aiLa(b.k);                  // chỉ inbox.js gọi
    if (path === '/admin') return this.box.admin(b.act, b);          // chỉ admin.js gọi, sau khi đã kiểm quyền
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
  else { delete b.fresh; out = await call(b.c); if (out && out.bye) { await forgetRank(env, b); if (env.INBOX) await env.INBOX.get(env.INBOX.idFromName('inbox')).fetch('https://inbox/quen', { method: 'POST', body: JSON.stringify({ c: b.c }) }).catch(() => {}); } }
  return Response.json(out, { headers: h });
}
