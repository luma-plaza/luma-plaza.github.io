/* LUMA POKER — một bàn online (thuần logic, không đụng API Cloudflare: test được bằng Node).
 * Máy chủ giữ bộ bài, bài úp và chip của bàn. Mỗi người chỉ nhận Table.view của ghế mình + sự kiện công khai.
 *
 * Cách vào bàn (Sếp 21/12 chiều): bàn 9 ghế, mới tạo chỉ có ghế người mời (+ bot người đó đã mời sẵn khi chuyển bàn offline lên).
 * Ai đang ngồi cũng mời được người chơi máy (bot) vào ghế trống, hoặc mời bạn bằng mã phòng.
 *   const r = Room.create({ code, mode: 'cash'|'sng', room: 'c1'|'s1'…, bots: [{seat, id, name, stack}] }, now)
 *   r.join(key, name, now, buy)  → ghế. Bàn thường: buy = chip người đó mang từ ví vào (máy khách trừ ví). Sit & Go: phí trả ở máy khách.
 *   r.leave(key, now) / r.drop(key, now)   rời hẳn / rớt mạng (giữ ghế, tới lượt thì tự xem/bỏ)
 *   r.act(key, {type, to}, now)           → null nếu được, chuỗi lỗi nếu không
 *   r.tip(key, m, now)                    → Tip người chia bài m BB (1..3), chỉ bàn thường
 *   r.bot(key, seat, now) / r.unbot(key, seat, now) / r.rebuy(key, amt, now) / r.start(key, now)
 *   r.step(now)  r.wake()  r.drain()  r.viewFor(key)  r.toJSON() / Room.from(obj)
 *
 * Chip: bàn thường mua vào từ ví (ví ở máy người chơi), rời bàn trả lại; thắng thua chip của nhau trong ván thì được (THIET-KE).
 * Không có tặng/chuyển chip ngoài ván bài. Bot có chip riêng của bàn (hết thì tự mua lại).
 */
import { loc, tenSach } from './loc-tu.js';
import TB from '../../poker/core/table.js';
import BOT from '../../poker/core/bot.js';
import K from '../../poker/core/cards.js';
import NAMES from '../../poker/core/names.js';
import NG from '../../poker/core/nguoi.js';
import RK from '../../poker/core/rank.js';
import MD from '../../poker/core/modes.js';
import ECO from '../../poker/core/economy.js';
const THROW_IDS = ['rose', 'tomato', 'egg', 'kiss', 'beer', 'champagne', 'bomb', 'cake']; // khớp ECO.THROW

export const TURN_MS = 20000, DROP_MS = 6000, DROP_MOI_MS = 12000, MOI_MS = 30000, VE_MS = 8000, THEM_MS = 15000, THEM_LAN = 3, TIP_MS = 3000, BETWEEN_MS = 4000, GONE_MS = 120000, SEATS = MD.SEATS;
// Giả người (Sếp 21/12): máy khách không bao giờ biết ghế nào là bot. Không gửi cờ bot / mã nhân vật; ai cũng có id ngẫu nhiên,
// cấp, ảnh, đồng hồ lượt như nhau; tin vào/rời bàn giống người; bot nghĩ lâu nhanh như người (BOT.thinkMs).
const tok = () => { const A = 'abcdefghijkmnpqrstuvwxyz23456789'; let t = ''; for (let i = 0; i < 8; i++) t += A[Math.floor(Math.random() * A.length)]; return t; };
const ARTS = ['p1', 'p2', 'p3', 'p4'];
const DEO = ['fr', 'cd', 'tt'], deo = o => { const c = ECO.cleanLook(o || {}), r = {}; DEO.forEach(k => { r[k] = c[k] || ''; }); return r; };   // khung, thẻ tên, danh hiệu đang đeo; mã lạ thành ''
const PUBLIC = { hand: 1, ante: 1, blind: 1, deal: 1, act: 1, street: 1, showdown: 1, refund: 1, win: 1, end: 1, show: 1 };
// lớp người thật (Sếp 22/12, core/nguoi.js): mỗi bot có danh tính riêng (s.ng[ghế]): độ nói, kiểu gõ, thời gian ngồi, treo máy, khoe bài, úp bài
const clean = n => tenSach(String(n || 'Khách').replace(/[<>&"]/g, '').trim().slice(0, 18), '') || 'Khách';
// người chưa đặt tên (bản cũ gửi chữ "Bạn"): thành "Khách 1234", số cố định theo khóa máy khách
const tenKhach = (n, key) => { n = clean(n); if (!/^(bạn|you|khách)$/i.test(n)) return n; let h = 0; for (const c of String(key)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `Khách ${1000 + h % 9000}`; };

export class Room {
  static create(cfg, now) {
    const r = new Room(), sng = cfg.mode === 'sng';
    const room = (sng ? MD.SNG : MD.CASH).find(x => x.id === cfg.room) || (sng ? MD.SNG : MD.CASH)[0];
    const L0 = MD.level(0);
    r.s = { code: cfg.code, mode: sng ? 'sng' : 'cash',
      cfg: sng ? { seats: SEATS, room: room.id, name: room.name, fee: room.fee, stack: room.stack, sb: L0.sb, bb: L0.bb }
        : { seats: SEATS, room: room.id, name: room.name, sb: room.sb, bb: room.bb, buyMin: room.buyMin, buyMax: room.buyMax },
      people: {},            // key → {seat, name, on, seen, leave, buy, place, prize}
      bots: {},              // ghế → persona id
      botBy: {},             // ghế bot → key người mời (chỉ người mời mới mời ra được); '*' = người vào đầu tiên
      minds: {},             // ghế bot → trí nhớ lối chơi đối thủ (BOT.mindNew)
      wait: [],              // key đang chờ ghế (bàn đủ 9)
      sng: sng ? { started: false, at: 0, n0: 0, prizes: [], out: 0, over: false } : null,
      T: null, deadline: 0, botAt: 0, nextAt: now + 1500, seq: 0, out: [], vops: [], rops: [] };
    const seats = []; for (let i = 0; i < SEATS; i++) seats.push(null);
    r.s.T = TB.create({ seats, sb: r.s.cfg.sb, bb: r.s.cfg.bb, button: 0 });
    r.now = now;
    (cfg.bots || []).slice(0, SEATS - 1).forEach(b => { const i = b.seat | 0; if (i > 0 && i < SEATS && !r.s.T.seats[i]) { r.botSit(i, b.id, b.name, b.stack, b.art, b.ng); r.s.botBy[i] = '*'; if (b.rk > 0) r.s.T.seats[i].rk = RK.clampR(b.rk); } });
    return r;
  }
  static from(obj) { const r = new Room(); r.s = obj; obj.botBy = obj.botBy || {}; obj.minds = obj.minds || {}; obj.vops = obj.vops || []; obj.ng = obj.ng || {}; obj.say = obj.say || [];
    obj.T.seats.forEach((x, i) => { if (x && x.bot && !obj.ng[i]) obj.ng[i] = NG.make(Math.random, { art: x.art }); }); obj.T.seats.forEach((x, i) => { if (x && !x.pub) x.pub = tok(); if (x && x.bot && !obj.minds[i]) obj.minds[i] = r.triNho(); }); return r; }
  toJSON() { return this.s; }

  // ---------- ghế ----------
  // bậc phòng 0–4: phòng cao gặp người máy khôn hơn (poker/core/bot.js BAC), giống bàn offline
  bac() { const s = this.s; return Math.max(0, (s.mode === 'sng' ? MD.SNG : MD.CASH).findIndex(x => x.id === s.cfg.room)); }
  triNho() { return BOT.mindNew(Math.random, this.bac(), this.s.mode === 'sng'); }
  botStack() { const c = this.s.cfg; return this.s.mode === 'sng' ? c.stack : Math.round(40 + Math.random() * 60) * c.bb; }
  botSit(i, id, name, stack, art, hint) {
    const used = new Set(Object.values(this.s.bots));
    let p = id && BOT.PERSONAS.find(x => x.id === id && !used.has(x.id));
    if (!p) { p = BOT.chon(Math.random, this.bac(), x => used.has(x)); name = null; }
    const c = this.s.cfg, st = this.s.mode === 'sng' ? c.stack : Math.max(c.bb * 20, Math.min(c.bb * 250, Math.floor(Number(stack)) || this.botStack()));
    // ảnh và tên bốc riêng, không gắn với lối chơi (Sếp 21/12: không luật nào đoán chắc được bot)
    const all = ARTS.concat(BOT.PERSONAS.map(x => x.id)), taken = new Set(this.s.T.seats.map(x => x && x.art));
    if (!all.includes(art) || taken.has(art)) { const free = all.filter(a => !taken.has(a)); art = free[Math.floor(Math.random() * free.length)] || 'p1'; name = null; }
    this.s.bots[i] = p.id; this.s.minds[i] = this.triNho();
    this.s.ng = this.s.ng || {};
    const ng = this.s.ng[i] = NG.make(Math.random, { art, persona: p.id, noChatty: Object.values(this.s.ng).some(q => q && q.chat === 2) });
    if (name) { ng.name = clean(name); ng.lang = hint && hint.lang === 'en' ? 'en' : 'vi'; if (hint && [0, 1, 2].includes(hint.chat)) ng.chat = hint.chat; } // người mang sang từ bàn offline: giữ tiếng nói và độ nói
    ng.sat = this.now || 0; ng.st0 = st; ng.hh = 0;
    this.s.T.seats[i] = { id: 'b' + i, pub: tok(), name: ng.name, stack: st, bot: true, out: false, art, rk: this.rkNear(), ...deo(ECO.botLook(ng.name)) };
    TB.setMuck(this.s.T, i, ng.muck);
    this.emit({ t: 'room', kind: 'sit', seat: i, name: this.s.T.seats[i].name });
    this.botTalk(i, 'hi', (this.now || 0) + 800 + Math.random() * 2500);
  }
  // rank của người máy: quanh rank của người thật ở bàn (cộng trừ 2)
  rkNear() { const p = Object.values(this.s.people).find(x => x.rk), b = p ? p.rk : (this.s.T.seats.find(x => x && x.rk) || {}).rk || 18; return Math.max(1, Math.min(20, b + Math.floor(Math.random() * 5) - 2)); }
  // điểm Rank của người thật ở ghế i, máy chủ tự tính (table-do.js gửi sang RankBook). look.rid = mã sổ rank
  rankOp(i, e) {
    const s = this.s, p = this.personAt(i); if (!p || !p.rid) return; const list = s.mode === 'sng' ? MD.SNG : MD.CASH;
    (s.rops = s.rops || []).push({ rid: p.rid, e: Object.assign({ t: this.now, c: Math.max(0, list.findIndex(x => x.id === s.cfg.room)), o: 1 }, e) });
  }
  drainRank() { const o = this.s.rops || []; this.s.rops = []; return o; }
  // ----- thẻ người chơi (chạm vào ghế) -----
  setMe(key, fc, w) {                                      // fc: mã bạn đã kiểm (table-do.js); w: [chip, vàng] trong ví, máy khách tự khai, chỉ để hiện
    const p = this.s.people[key]; if (!p) return false; const so = x => Math.max(0, Math.min(1e12, Math.floor(Number(x)) || 0));
    if (fc != null) p.fc = fc; if (Array.isArray(w)) p.w = [so(w[0]), so(w[1])]; return true;
  }
  // {pub, w, fc, asked} của người ở ghế i, null nếu ghế trống. fc chỉ dùng trong máy chủ, không gửi thẳng cho máy khách
  who(key, i) {
    const s = this.s, x = Number.isInteger(i) && i >= 0 && i < SEATS ? s.T.seats[i] : null, me = s.people[key]; if (!x || !me) return null;
    const p = this.personAt(i); if (p === me) return null;
    return { pub: x.pub, w: p ? p.w || null : NG.wallet(x.name, s.cfg.bb), fc: p ? p.fc || '' : '', asked: !!(me.xin && me.xin.includes(x.pub)) };
  }
  // báo xấu người ở ghế i: tên và tối đa 5 câu gần nhất họ nói ở bàn (cả bàn đều đã đọc được). may: người máy, chỉ trang quản trị thấy, không gửi về máy khách
  tuXau(i) { const x = this.s.T.seats[i]; return { ten: x.name, x: (this.s.chatLog || []).filter(e => e.seat === i && e.name === x.name && !/^L:\d+$/.test(e.text)).slice(-5).map(e => e.text).join('\n'), ...(x.bot ? { may: 1 } : {}) }; }
  xin(key, pub) { const p = this.s.people[key]; p.xin = (p.xin || []).filter(q => q !== pub).concat(pub).slice(-20); }   // đã gửi lời kết bạn tới người không có hồ sơ bạn bè
  keyAt(i) { return Object.keys(this.s.people).find(k => this.s.people[k].seat === i) || ''; }
  seatOf(key) { const p = this.s.people[key]; return p ? p.seat : -1; }
  inHand(i) { const H = this.s.T.hand; return !!(H && !H.done && H.p[i]); }
  humans() { return Object.values(this.s.people).filter(p => p.seat >= 0); }
  locked() { return this.s.mode === 'sng' && this.s.sng.started; }
  clampBuy(b) { const c = this.s.cfg; return Math.max(c.buyMin, Math.min(c.buyMax, Math.floor(Number(b)) || c.buyMin)); }

  join(key, name, now, buy, look) {
    name = tenKhach(name, key); look = look || {};
    const art = ARTS.includes(look.art) || /^s[1-6]$/.test(look.art) || BOT.PERSONAS.some(x => x.id === look.art) ? look.art : 'p1', rk = RK.clampR(look.rk), rid = String(look.rid || '').slice(0, 64), dl = deo(look);
    const sub = String(look.sub || '').slice(0, 48);
    const s = this.s; let me = s.people[key];
    if (me) {
      // về lại sau quá lâu (khách không đăng nhập, máy khách đã trả chip về ví): coi như mua vào mới; đã đăng nhập thì máy chủ vẫn giữ chip trên bàn
      if (s.mode === 'cash' && me.seat >= 0 && !me.on && now - me.seen > GONE_MS && !this.inHand(me.seat) && !me.sub) s.T.seats[me.seat].stack = this.clampBuy(buy);
      me.on = true; me.seen = now; me.leave = false; me.name = name; me.art = art; me.rk = rk; me.rid = rid; Object.assign(me, dl); if (sub) me.sub = sub;
      if (me.seat >= 0 && s.T.seats[me.seat]) Object.assign(s.T.seats[me.seat], { name, art, rk, ...dl });
      // nối lại đúng lúc tới lượt mình mà sắp hết giờ: cho đủ VE_MS để nhìn lại bài, mỗi ván một lần (khỏi ngắt mạng để câu giờ)
      const H = s.T.hand; if (H && !H.done && H.toAct === me.seat && s.deadline && s.deadline - now < VE_MS && me.veVan !== H.n) { me.veVan = H.n; s.deadline = now + VE_MS; }
      return me.seat;
    }
    me = s.people[key] = { seat: -1, name, art, rk, ...dl, rid, sub, on: true, seen: now, leave: false, held: false, buy: s.mode === 'cash' ? this.clampBuy(buy) : 0 };
    Object.keys(s.botBy).forEach(i => { if (s.botBy[i] === '*') s.botBy[i] = key; }); // bot mang sang từ bàn offline: của người mở bàn
    if (this.locked()) { this.emit({ t: 'room', kind: 'watch', name }); return -1; } // giải đã bắt đầu: chỉ xem
    const seat = s.T.seats.findIndex(x => !x);
    if (seat < 0) { s.wait.push(key); this.emit({ t: 'room', kind: 'wait', name }); return -1; }
    me.held = !!look.held; // chip mua vào đã giữ trong VAULT (chỉ tính khi ngồi được ngay)
    this.seat(key, seat, now);
    return seat;
  }
  needsCashHold(key) {
    const s = this.s;
    if (s.mode !== 'cash' || s.people[key]) return false;
    return s.T.seats.some(x => !x);
  }
  canRebuy(key, amt) {
    const s = this.s, i = this.seatOf(key);
    if (i < 0) return { ok: false, err: 'Bạn chưa có ghế.' };
    if (s.mode !== 'cash') return { ok: false, err: 'Giải không mua thêm được.' };
    if (s.T.seats[i].stack > 0 || this.inHand(i)) return { ok: false, err: 'Còn chip thì chưa mua thêm được.' };
    const p = s.people[key];
    return { ok: true, amt: this.clampBuy(amt), sub: p ? p.sub || '' : '' };
  }
  canStart(key) {
    const s = this.s;
    if (s.mode !== 'sng') return { ok: false, err: 'Bàn thường tự chạy.' };
    if (this.seatOf(key) < 0) return { ok: false, err: 'Bạn chưa có ghế.' };
    if (s.sng.started) return { ok: false, err: 'Giải đã bắt đầu.' };
    const n = s.T.seats.filter(x => x).length;
    if (n < 2) return { ok: false, err: 'Cần ít nhất 2 người.' };
    const subs = Object.keys(s.people).filter(k => s.people[k].seat >= 0 && s.people[k].sub).map(k => ({ key: k, sub: s.people[k].sub }));
    return { ok: true, fee: s.cfg.fee, subs };
  }
  releaseAllCash() {
    const s = this.s;
    if (s.mode !== 'cash') return;
    Object.keys(s.people).forEach(k => {
      const p = s.people[k], i = p.seat;
      this.tipRa(i, p);
      if (p.sub && i >= 0 && s.T.seats[i]) {
        s.vops.push({ op: 'release', sub: p.sub, key: k, amt: Math.max(0, s.T.seats[i].stack | 0), mode: 'cash', rid: tok() + tok() });
        s.T.seats[i].stack = 0;
      }
    });
  }
  drainVault() { const o = this.s.vops || []; this.s.vops = []; return o; }
  seat(key, i, now) {
    const s = this.s, p = s.people[key];
    delete s.bots[i]; delete s.botBy[i]; delete s.minds[i];
    s.T.seats[i] = { id: 'u' + i, pub: tok(), name: p.name, stack: s.mode === 'sng' ? s.cfg.stack : (p.sub && !p.held ? 0 : p.buy), bot: false, out: false, art: p.art, rk: p.rk, ...deo(p) };
    p.seat = i;
    this.emit({ t: 'room', kind: 'sit', seat: i, name: p.name });
    this.kick(now);
  }
  kick(now) { if (!this.s.T.hand || this.s.T.hand.done) this.s.nextAt = Math.min(this.s.nextAt || Infinity, (now || 0) + 1500); }
  drop(key, now) { const p = this.s.people[key]; if (p) { p.on = false; p.seen = now; this.emit({ t: 'room', kind: 'drop', seat: p.seat, name: p.name }); } }
  leave(key, now) {
    const s = this.s, p = s.people[key]; if (!p) return;
    p.on = false; p.leave = true; p.seen = now;
    s.wait = s.wait.filter(k => k !== key);
    if (p.seat < 0) { delete s.people[key]; return; }
    this.emit({ t: 'room', kind: 'leave', seat: p.seat, name: p.name });
    if (!this.inHand(p.seat)) this.free(key, now);
    else if (s.T.hand.toAct === p.seat) this.auto(p.seat, now); // đang tới lượt thì bỏ luôn
  }
  free(key, now) { // người rời hẳn: bàn thường để ghế trống (hoặc người chờ ngồi); giải đang chơi thì bot ngồi thay giữ chip
    const s = this.s, p = s.people[key], i = p.seat;
    this.tipRa(i, p);
    if (s.mode === 'cash' && p.sub && i >= 0 && s.T.seats[i]) {
      s.vops.push({ op: 'release', sub: p.sub, key, amt: Math.max(0, s.T.seats[i].stack | 0), mode: 'cash', rid: tok() + tok() });
    }
    delete s.people[key];
    if (i < 0) return;
    if (this.locked() && !s.T.seats[i].out) { const st = s.T.seats[i].stack; this.botSit(i); s.T.seats[i].stack = st; return; }
    if (this.locked()) return; // đã bị loại: ghế giữ nguyên trạng thái bị loại
    s.T.seats[i] = null;
    const w = s.wait.shift();
    if (w && s.people[w]) this.seat(w, i, now);
  }
  // mời / mời ra người chơi máy (ai đang ngồi cũng làm được)
  bot(key, i, now) {
    this.now = now;
    const s = this.s; if (this.seatOf(key) < 0) return 'Bạn chưa có ghế.';
    if (this.locked()) return 'Giải đã bắt đầu.';
    i = i | 0; if (i < 0 || i >= SEATS || s.T.seats[i]) return 'Ghế này không trống.';
    if (Object.keys(s.bots).length >= BOT.PERSONAS.length) return 'Hết người chơi rảnh để mời.';
    this.botSit(i); s.botBy[i] = key; this.kick(now); return null;
  }
  unbot(key, i, now) { // chỉ người đã mời mới mời ra được; lời báo giống nhau với mọi ghế (không lộ ghế nào là bot)
    const s = this.s; if (this.seatOf(key) < 0) return 'Bạn chưa có ghế.';
    if (this.locked()) return 'Giải đã bắt đầu.';
    i = i | 0; const x = s.T.seats[i];
    if (!x || !x.bot || s.botBy[i] !== key || x.leave) return 'Không mời người này rời bàn được.';
    this.emit({ t: 'room', kind: 'leave', seat: i, name: x.name });
    if (this.inHand(i)) { x.leave = true; if (s.T.hand.toAct === i) { s.botD = { type: TB.legal(s.T).canCheck ? 'check' : 'fold' }; s.botAt = now + 400 + Math.random() * 600; } }
    else this.dropBot(i);
    return null;
  }
  // ném đồ: chỉ là hiệu ứng báo cho cả bàn (chip đã trừ ở ví máy khách như offline); chặn spam bằng nhịp tối thiểu
  throwAt(key, to, item, now) {
    const s = this.s, from = this.seatOf(key); if (from < 0) return 'Bạn chưa có ghế.';
    to = to | 0; if (to === from || to < 0 || to >= SEATS || !s.T.seats[to]) return 'Không ném được người này.';
    if (THROW_IDS.indexOf(item) < 0) return 'Không có món này.';
    s.thrAt = s.thrAt || {}; if (now - (s.thrAt[key] || 0) < 700) return null; // quá nhanh: lặng lẽ bỏ
    s.thrAt[key] = now;
    this.emit({ t: 'room', kind: 'throw', seat: from, to, item }); return null;
  }
  // chat trong bàn: lưu 60 tin gần nhất (có trong trạng thái phòng), 1 tin / 1,2 giây / người, tối đa 120 ký tự
  chat(key, text, now) {
    const s = this.s, p = s.people[key]; if (!p) return 'Bạn chưa vào bàn.';
    const x = loc(text).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!x) return null;
    s.chatAt = s.chatAt || {}; if (now - (s.chatAt[key] || 0) < 1200) return 'Chat chậm lại một chút nhé.';
    s.chatAt[key] = now;
    const e = { seat: p.seat, name: String(p.name || '').slice(0, 18), text: x, at: now };
    s.chatLog = (s.chatLog || []).concat(e).slice(-60);
    this.emit(Object.assign({ t: 'room', kind: 'chat' }, e));
    // người máy đáp lại (đa số im, tối đa 2 người)
    const kind = { 'Xin chào!': 'replyHi', 'Cảm ơn!': 'replyThanks', 'Chúc may mắn!': 'replyLuck', 'Bluff à?': 'replyBluff', 'Tạm biệt!': 'replyBye' }[x] || (/^(hi|hello|chao|chào|alo)\b/i.test(x) ? 'replyHi' : 'replyAny');
    let n = 0, gap = 0; s.T.seats.map((y, j) => j).filter(j => s.T.seats[j] && s.T.seats[j].bot).sort(() => Math.random() - .5).forEach(j => {
      if (n < 2 && this.botTalk(j, kind, now + 400 + gap)) { n++; gap += 1500 + Math.random() * 1500; } });
    return null;
  }
  chatLog() { return (this.s.chatLog || []).slice(-40); }
  dropBot(i) { const s = this.s; delete s.bots[i]; delete s.botBy[i]; delete s.minds[i]; if (s.ng) delete s.ng[i]; s.say = (s.say || []).filter(x => x.seat !== i); TB.setMuck(s.T, i, false); s.T.seats[i] = null; }
  // bot nói một câu (theo độ nói của họ), hiện sau khi "gõ" xong như người; vào lịch sử chat như mọi người
  botTalk(i, kind, at) {
    const s = this.s, q = s.ng && s.ng[i], x = s.T.seats[i]; if (!q || !x || !x.bot) return false;
    const t = NG.line(q, kind, { hero: this.heroName(i) }); if (!t) return false;
    s.say = (s.say || []).concat({ at: Math.round(at + NG.typeMs(t)), seat: i, text: t }); return true;
  }
  heroName(i) { const h = this.humans(); return h.length ? h[Math.floor(Math.random() * h.length)].name : ''; }
  flushSay(now) {
    const s = this.s; if (!s.say || !s.say.length) return;
    const due = s.say.filter(x => x.at <= now); if (!due.length) return;
    s.say = s.say.filter(x => x.at > now);
    due.forEach(x => { const seat = s.T.seats[x.seat]; if (!seat || !seat.bot) return; const e = { seat: x.seat, name: seat.name, text: x.text, at: now };
      s.chatLog = (s.chatLog || []).concat(e).slice(-60); this.emit(Object.assign({ t: 'room', kind: 'chat' }, e)); });
  }
  // người chơi bật/tắt "tự úp bài thua"
  muck(key, on) { const i = this.seatOf(key); if (i < 0) return 'Bạn chưa có ghế.'; TB.setMuck(this.s.T, i, !!on); return null; }
  // hết ván: lật bài khoe cả bàn
  show(key, now) {
    const i = this.seatOf(key); if (i < 0) return 'Bạn chưa có ghế.';
    const e = TB.show(this.s.T, i); if (!e) return 'Không lật được lúc này.';
    this.emit(e); this.reactShow(i, e.cards, now); return null;
  }
  reactShow(i, cards, now) {
    const s = this.s, H = s.T.hand; if (!H) return;
    const weak = H.board.length >= 3 && K.category(K.evaluate(cards.concat(H.board))) === 0;
    const f = s.T.seats.map((x, j) => j).filter(j => j !== i && s.T.seats[j] && s.T.seats[j].bot && H.p[j] && H.p[j].folded);
    if (f.length) this.botTalk(f[Math.floor(Math.random() * f.length)], weak ? 'loseBig' : 'praise', now + 300);
  }
  rebuy(key, amt, now) {
    const s = this.s, i = this.seatOf(key); if (i < 0) return 'Bạn chưa có ghế.';
    if (s.mode !== 'cash') return 'Giải không mua thêm được.';
    if (s.T.seats[i].stack > 0 || this.inHand(i)) return 'Còn chip thì chưa mua thêm được.';
    s.T.seats[i].stack = this.clampBuy(amt); s.T.seats[i].busted = 0;
    this.emit({ t: 'room', kind: 'rebuy', seat: i, amt: s.T.seats[i].stack }); this.kick(now); return null;
  }
  start(key, now) { // Sit & Go: bắt đầu giải với số người đang ngồi
    const s = this.s; if (s.mode !== 'sng') return 'Bàn thường tự chạy.';
    if (this.seatOf(key) < 0) return 'Bạn chưa có ghế.';
    if (s.sng.started) return 'Giải đã bắt đầu.';
    const n = s.T.seats.filter(x => x).length; if (n < 2) return 'Cần ít nhất 2 người.';
    s.sng.started = true; s.sng.at = now; s.sng.n0 = n; s.sng.prizes = MD.prizes(n, s.cfg.fee);
    s.wait.forEach(k => { if (s.people[k]) s.people[k].seat = -1; }); s.wait = [];
    this.emit({ t: 'room', kind: 'start', n, prizes: s.sng.prizes });
    this.kick(now); return null;
  }

  // ---------- hành động ----------
  act(key, a, now) {
    const s = this.s, H = s.T.hand, i = this.seatOf(key);
    if (i < 0) return 'Bạn chưa có ghế.';
    if (!H || H.done) return 'Ván chưa bắt đầu.';
    if (H.toAct !== i) return 'Chưa tới lượt bạn.';
    const L = TB.legal(s.T);
    const type = a && a.type;
    if (type === 'check' && !L.canCheck) return 'Không được xem lúc này.';
    if (type === 'call' && !L.canCall) return 'Không có gì để theo.';
    if (type === 'raise') {
      if (!L.canRaise) return 'Không được tố lúc này.';
      const to = Math.floor(Number(a.to));
      if (!(to >= L.minTo || to === L.maxTo) || to > L.maxTo) return 'Mức tố không hợp lệ.';
    } else if (type !== 'fold' && type !== 'check' && type !== 'call') return 'Hành động lạ.';
    s.people[key].seen = now;
    this.apply(i, type === 'raise' ? { type, to: Math.floor(Number(a.to)) } : { type }, now);
    return null;
  }
  // thêm giờ: THEM_LAN lần mỗi phiên ngồi, mỗi lần THEM_MS, chỉ trong lượt mình
  time(key, now) {
    const s = this.s, H = s.T.hand, p = s.people[key], i = this.seatOf(key); if (i < 0) return 'Bạn chưa có ghế.';
    if (!H || H.done || H.toAct !== i || !s.deadline) return 'Chưa tới lượt bạn.';
    if ((p.them || 0) >= THEM_LAN) return 'Bạn đã dùng hết lượt thêm giờ.';
    p.them = (p.them || 0) + 1; p.seen = now; s.deadline += THEM_MS; return null;
  }
  // Tip người chia bài: chip rời khỏi bàn, không vào pot, không sang ai.
  // Người còn trong ván (chưa bỏ bài) thì chip còn dùng để theo, tố, all-in: trừ ngay sẽ đổi luật cược giữa ván (mức all-in, side pot).
  // Vì vậy chỉ ghi nợ, trừ lúc ván xong (bàn offline cũng đợi qua ván). Đã bỏ bài hoặc đang giữa hai ván thì trừ ngay.
  tip(key, m, now) {
    const s = this.s, p = s.people[key], i = this.seatOf(key); if (i < 0 || p.leave) return 'Bạn chưa có ghế.';
    if (s.mode !== 'cash') return 'Chỉ tip được ở bàn thường.';
    if (m !== 1 && m !== 2 && m !== 3) return 'Hành động lạ.';
    const x = s.T.seats[i], bb = s.T.bb, amt = bb * m;
    if (x.stack - (p.tipQ || 0) < bb * (m + 2)) return 'Còn ít chip quá, giữ lại chơi nhé.';   // như bàn offline: tip xong còn ít nhất 2 BB
    if (p.tipAt != null && now - p.tipAt < TIP_MS) return 'Chờ một chút rồi Tip tiếp nhé.';
    p.tipAt = now; p.seen = now; p.tipQ = (p.tipQ || 0) + amt;
    this.emit({ t: 'room', kind: 'tip', seat: i, name: x.name, bb: m, amt });
    const H = s.T.hand; if (!H || H.done || !H.p[i] || H.p[i].folded) this.tipRa(i, p);
    return null;
  }
  // trừ phần Tip còn nợ vào chip trên bàn. 'tipra' báo máy khách hạ số chip đang vẽ; điểm Rank không tính Tip là thua bài
  tipRa(i, p) {
    const s = this.s, x = i >= 0 ? s.T.seats[i] : null, t = x && p.tipQ ? Math.min(x.stack, p.tipQ) : 0;
    p.tipQ = 0; if (!t) return;
    x.stack -= t; const H = s.T.hand; if (H && !H.done && s.stk0 && s.stk0[i] != null) s.stk0[i] -= t;
    this.emit({ t: 'room', kind: 'tipra', seat: i, amt: t });
  }
  apply(i, a, now) {
    const evs = TB.act(this.s.T, i, a);
    evs.forEach(e => this.emit(e));
    this.afterAct(now);
  }
  auto(i, now) { // hết giờ, rớt mạng: xem nếu được, không thì bỏ. Người đã rời: bỏ luôn.
    const L = TB.legal(this.s.T), p = this.personAt(i);
    this.emit({ t: 'room', kind: 'timeout', seat: i });
    this.apply(i, { type: L.canCheck && !(p && p.leave) ? 'check' : 'fold' }, now);
  }
  afterAct(now) {
    const s = this.s, H = s.T.hand;
    if (H.done) { this.endHand(now); return; }
    this.armTurn(now);
  }
  armTurn(now) {
    const s = this.s, i = s.T.hand.toAct;
    s.deadline = 0; s.botAt = 0; s.hkAt = 0; s.botD = null;
    const x = s.T.seats[i];
    if (x.bot) { // quyết ngay (view ghế mình), rồi "nghĩ" một lúc như người; đồng hồ lượt chạy như người
      const v = TB.view(s.T, i), P = BOT.persona(s.bots[i]);
      v.players.forEach((p, k) => { if (p) p.id = s.T.seats[k].pub; }); // trí nhớ bot theo id công khai
      const d = x.leave ? { type: v.legal.canCheck ? 'check' : 'fold' } : BOT.decide(v, P, Math.random, 'normal', s.minds[i]);
      const q = s.ng && s.ng[i]; if (q) q.lastEq = d.eq;
      s.deadline = now + TURN_MS;
      if (!x.leave && q && NG.afk(q)) { q.afkN = (q.afkN || 0) + 1; } // treo máy: để hết giờ như người (bàn tự xem/bỏ)
      else {
        s.botD = { type: d.type, to: d.to, tell: d.tell ? d.tell.text : null, emo: d.tell && d.tell.kind === 'emo' ? d.tell.emo : null };
        s.botAt = now + (x.leave ? 500 + Math.random() * 800 : BOT.thinkMs(v, d, P, Math.random, s.minds[i]));
      }
    }
    else { const p = this.personAt(i); s.deadline = now + (p && p.on && !p.leave ? TURN_MS : p && p.leave ? 50 : p && now - p.seen < MOI_MS ? DROP_MOI_MS : DROP_MS); }   // vừa rớt mạng thì chờ lâu hơn
    s.hkAt = x.leave ? 0 : now + BOT.HECKLE_MS + Math.random() * 2500; // nghĩ quá lâu thì bị giục
  }
  personAt(i) { return Object.values(this.s.people).find(p => p.seat === i); }
  keyAt(i) { return Object.keys(this.s.people).find(k => this.s.people[k].seat === i) || null; }
  endHand(now) {
    const s = this.s, T = s.T;
    s.deadline = 0; s.botAt = 0; s.hkAt = 0; s.nextAt = now + BETWEEN_MS;
    // all-in lật bài: máy khách diễn từng lá (chừng 1 đến 1,5 giây mỗi vòng), chừa đủ giờ để ván sau không dồn
    const ev = T.hand.events || [], lat = ev.findIndex(e => e.t === 'street' && e.reveal); if (lat >= 0) s.nextAt += 1500 + 1300 * ev.slice(lat).filter(e => e.t === 'street').length;
    this.now = now;
    if (s.mode === 'cash' && s.stk0) T.seats.forEach((x, i) => { if (x && !x.bot && T.hand.p[i] && s.stk0[i] != null) { const p = this.personAt(i); this.rankOp(i, { m: 'o', b: (x.stack - s.stk0[i]) / T.bb, x: p && !p.on ? 1 : 0 }); } });
    Object.values(s.people).forEach(p => { if (p.seat >= 0) this.tipRa(p.seat, p); });   // Tip ghi nợ trong ván: trừ sau khi tính Rank, trước khi trả ghế
    if (s.mode === 'sng') this.places(now);
    // người đã rời: trả ghế; người rớt mạng quá lâu: coi như rời
    Object.keys(s.people).forEach(k => { const p = s.people[k]; if (p.seat >= 0 && (p.leave || (!p.on && now - p.seen > GONE_MS))) this.free(k, now); });
    // bot được mời ra: rời ghế
    // bot nhớ ván thua đau (cay cú vài ván)
    T.seats.forEach((x, i) => { if (x && x.bot && s.minds[i] && s.stk0 && s.stk0[i] != null) BOT.mindHandEnd(s.minds[i], (s.stk0[i] - x.stack) / T.bb); });
    this.afterHandBots(now);
    T.seats.forEach((x, i) => { if (x && x.bot && x.leave) this.dropBot(i); });
    // người chờ: vào ghế trống
    while (s.wait.length && !this.locked()) { const i = T.seats.findIndex(x => !x); if (i < 0) break; const k = s.wait.shift(); if (s.people[k]) this.seat(k, i, now); }
    if (s.mode === 'cash') {
      // bot hết chip tự mua lại (chip của bàn); người hết chip mua thêm từ ví (máy khách gửi rebuy)
      // bot: hết giờ ngồi thì đứng dậy, thắng đậm có khi "ăn rồi chạy", hết chip thì mua lại hoặc đi (core/nguoi.js)
      T.seats.forEach((x, i) => {
        if (!x || !x.bot) return; const q = s.ng && s.ng[i], busted = x.stack <= 0;
        const lv = q ? NG.leave(q, { min: (now - (q.sat || now)) / 60e3, netBB: (x.stack - (q.st0 || x.stack)) / T.bb, busted }) : null;
        if (busted && !lv) { x.stack = this.botStack(); x.busted = 0; if (q) q.st0 = (q.st0 || 0) + x.stack; this.emit({ t: 'room', kind: 'rebuy', seat: i, amt: x.stack }); this.botTalk(i, 'rebuy', now + 300); return; }
        if (!lv) return;
        if (lv.say && q) { const t = NG.line(q, lv.say, { hero: this.heroName(i) }); if (t) { const e = { seat: i, name: x.name, text: t, at: now }; s.chatLog = (s.chatLog || []).concat(e).slice(-60); this.emit(Object.assign({ t: 'room', kind: 'chat' }, e)); } }
        this.emit({ t: 'room', kind: 'leave', seat: i, name: x.name }); this.dropBot(i);
      });
      // ghế trống: thỉnh thoảng có người tự vào (bàn vắng thì hay có hơn)
      const nb = T.seats.filter(x => x && x.bot).length, empty = T.seats.map((x, j) => j).filter(j => !T.seats[j]);
      if (empty.length && !s.wait.length && Math.random() < (nb <= 1 ? .3 : nb < 5 ? .07 : .02)) { const j = empty[Math.floor(Math.random() * empty.length)]; this.now = now; this.botSit(j); s.botBy[j] = '*'; }
      T.seats.forEach((x, i) => { if (x && !x.bot && x.stack <= 0) this.emit({ t: 'room', kind: 'bust', seat: i }); });
    }
  }
  // sau ván: người máy nói gì, có người lật bài khoe (thắng nhờ tố láo), vừa treo máy xong thì xin lỗi
  afterHandBots(now) {
    const s = this.s, T = s.T, H = T.hand; if (!H || !H.result || !s.ng) return;
    const bb = T.bb, won = H.result.won, sd = H.result.showdown, potBB = Object.values(won).reduce((a, b) => a + b, 0) / bb;
    const humanWon = T.seats.some((x, i) => x && !x.bot && H.p[i] && (won[i] || 0) > H.p[i].total);
    let said = 0; const say = (i, k, d) => { if (said < 2 && this.botTalk(i, k, now + (d || 0))) said++; };
    const bots = T.seats.map((x, i) => i).filter(i => T.seats[i] && T.seats[i].bot && s.ng[i] && H.p[i]);
    bots.forEach(i => { s.ng[i].hh = (s.ng[i].hh || 0) + 1; });
    if (!sd) {
      const w = +Object.keys(won).find(k => H.p[k] && won[k] > H.p[k].total), q = s.ng[w];
      if (q && T.seats[w].bot) {
        const bluff = (q.lastEq == null ? 1 : q.lastEq) < .35;
        if (NG.showOff(q, { bluff, potBB }, Math.random)) { const e = TB.show(T, w); if (e) { this.emit(e); say(w, bluff ? 'showBluffHero' : 'showNuts', 200); } }
      }
    }
    bots.forEach(i => {
      const net = (T.seats[i].stack - (s.stk0 ? s.stk0[i] : T.seats[i].stack)) / bb;
      if (net <= -20) { const strong = sd && !H.mucked[i] && K.category(K.evaluate(H.hole[i].concat(H.board))) >= 2; say(i, strong ? (humanWon ? 'badBeatHero' : 'badBeat') : 'loseBig'); if (humanWon && net <= -40) say(i, 'revenge', 2500); }
      else if (net >= 25) say(i, 'winBig');
      if (s.ng[i].afkN) { s.ng[i].afkN = 0; say(i, 'afkBack', 1500); }
    });
    const hw = T.seats.findIndex((x, i) => x && !x.bot && H.p[i] && !H.p[i].folded && (won[i] || 0) > H.p[i].total);
    if (sd && hw >= 0 && bots.length && (K.category(K.evaluate(H.hole[hw].concat(H.board))) >= 5 || potBB >= 40)) say(bots[Math.floor(Math.random() * bots.length)], 'praise', 600);
  }
  // Sit & Go: người hết chip bị loại, nhận hạng (và thưởng nếu vào top); còn 1 người là xong giải
  places(now) {
    const s = this.s, T = s.T, G = s.sng; if (!G.started || G.over) return;
    const busted = []; T.seats.forEach((x, i) => { if (x && !x.out && x.stack <= 0) busted.push(i); });
    let alive = T.seats.filter(x => x && !x.out && x.stack > 0).length;
    // cùng bị loại một ván: ai vào ván với nhiều chip hơn xếp trên
    busted.sort((a, b) => (T.hand.p[b] ? T.hand.p[b].total : 0) - (T.hand.p[a] ? T.hand.p[a].total : 0));
    busted.forEach((i, k) => this.placeSeat(i, alive + 1 + k));
    if (alive === 1) { const w = T.seats.findIndex(x => x && !x.out && x.stack > 0); this.placeSeat(w, 1); G.over = true; this.emit({ t: 'room', kind: 'over' }); }
  }
  placeSeat(i, place) {
    const s = this.s, x = s.T.seats[i], prize = s.sng.prizes[place - 1] || 0;
    if (place > 1) x.out = true;
    x.place = place;
    const p = this.personAt(i);
    if (p) {
      p.place = place; p.prize = prize;
      this.rankOp(i, { m: 's', b: s.cfg.fee ? prize / s.cfg.fee - 1 : 0, n: s.T.handNo || 1 });
      if (p.sub) s.vops.push({ op: 'release', sub: p.sub, key: this.keyAt(i), amt: prize, mode: 'sng' });
    }
    this.emit({ t: 'room', kind: 'place', seat: i, name: x.name, place, prize });
  }

  // ---------- đồng hồ ----------
  canDeal() {
    const s = this.s, T = s.T;
    if (s.mode === 'sng' && (!s.sng.started || s.sng.over)) return false;
    return T.seats.filter(x => x && !x.out && x.stack > 0).length >= 2;
  }
  step(now) {
    this.now = now; this.flushSay(now);
    const s = this.s, H = s.T.hand;
    if (!H || H.done) {
      if (now < s.nextAt) return;
      if (!this.humans().some(p => p.on) || !this.canDeal()) { s.nextAt = now + 3000; return; } // không ai kết nối / chưa đủ người: chờ
      if (s.mode === 'sng') { const L = MD.level(Math.floor((now - s.sng.at) / (MD.MINUTES_PER_LEVEL * 60000)) * MD.HANDS_PER_LEVEL); if (L.bb !== s.T.bb) this.emit({ t: 'room', kind: 'level', idx: L.idx, sb: L.sb, bb: L.bb, ante: L.ante }); s.T.sb = L.sb; s.T.bb = L.bb; s.T.ante = L.ante; s.cfg.sb = L.sb; s.cfg.bb = L.bb; s.lvl = L.idx; }
      s.stk0 = s.T.seats.map(x => x ? x.stack : null);
      const evs = TB.startHand(s.T, K.cryptoRng());
      evs.forEach(e => this.emit(e));
      if (s.T.hand.done) this.endHand(now); else this.armTurn(now);
      return;
    }
    const i = H.toAct;
    if (s.botAt && now >= s.botAt && s.botD) {
      const L = TB.legal(s.T), d = s.botD; let a = { type: d.type, to: d.to };
      if (a.type === 'raise' && a.to < L.minTo && a.to < L.maxTo) a.to = L.minTo;
      if (a.type === 'check' && !L.canCheck) a = { type: 'fold' };
      if (d.tell && H.street > 0) this.emit({ t: 'tell', seat: i, text: d.tell, emo: d.emo || null });
      s.botAt = 0; s.botD = null;
      this.apply(i, a, now);
    } else if (s.deadline && now >= s.deadline) this.auto(i, now);
    else if (s.hkAt && now >= s.hkAt) { s.hkAt = 0; this.heckle(i, now); }
  }
  // ai nghĩ quá lâu: người chơi máy khác giục (có khi ném đồ); bot bị giục thì đánh luôn và mấy ván sau nhanh tay hơn
  heckle(i, now) {
    const s = this.s, bots = s.T.seats.map((x, j) => j).filter(j => j !== i && s.T.seats[j] && s.T.seats[j].bot && !s.T.seats[j].out);
    const by = bots.filter(() => Math.random() < .35).slice(0, 2);
    if (!by.length && bots.length && Math.random() < .6) by.push(bots[Math.floor(Math.random() * bots.length)]);
    // giục ngầm như cũ (bot nghĩ lâu thì đánh nhanh), nhưng chỉ thỉnh thoảng (25%) mới có một bot phản ứng, và là ném đồ chứ không nói (Sếp 22/12)
    if (by.length && Math.random() < .25) this.emit({ t: 'room', kind: 'throw', seat: by[0], to: i, item: ['tomato', 'egg', 'beer'][Math.floor(Math.random() * 3)] });
    if (by.length && s.T.seats[i].bot && s.botAt) { BOT.mindHeckled(s.minds[i]); s.botAt = Math.min(s.botAt, now + 500 + Math.random() * 1200); }
  }
  wake() {
    const s = this.s, H = s.T.hand, say = (s.say || []).map(x => x.at);
    if (!H || H.done) return Math.min(s.nextAt, ...say);
    const w = [s.botAt, s.deadline, s.hkAt].concat(say).filter(x => x > 0); return w.length ? Math.min(...w) : 0;
  }

  // ---------- gửi ----------
  emit(e) {
    if (!PUBLIC[e.t] && e.t !== 'room' && e.t !== 'tell') return;
    if (/^(hand|act|street|blind|ante|showdown)$/.test(e.t)) { // bot nhớ hành động công khai của đối thủ
      const ids = this.s.T.seats.map(x => x ? x.pub : null);
      Object.keys(this.s.minds || {}).forEach(i => BOT.mindSee(this.s.minds[i], e, ids, +i));
    }
    const c = Object.assign({}, e); delete c.deck; delete c.hole; // phòng xa: sự kiện không bao giờ mang bộ bài
    this.s.out.push(Object.assign(c, { q: ++this.s.seq }));
  }
  drain() { const o = this.s.out; this.s.out = []; return o; }
  info() { const s = this.s; return { code: s.code, mode: s.mode, cfg: s.cfg, started: !!(s.sng && s.sng.started), seated: s.T.seats.filter(x => x).length, free: s.T.seats.filter(x => !x).length }; }
  viewFor(key) {
    const s = this.s, seat = this.seatOf(key), v = TB.view(s.T, seat), me = s.people[key];
    v.players.forEach((p, i) => { if (p) { const x = s.T.seats[i]; p.id = x.pub; p.art = x.art || 'p1'; p.rk = x.rk || 20; DEO.forEach(k => { if (x[k]) p[k] = x[k]; }); const h = this.personAt(i); p.on = h ? h.on : true; if (x.place) p.place = x.place; } });
    const kick = Object.keys(s.botBy).filter(i => s.botBy[i] === key && s.T.seats[i] && !s.T.seats[i].leave).map(Number);
    return { code: s.code, mode: s.mode, cfg: s.cfg, me: seat, waiting: s.wait.indexOf(key) >= 0, deadline: s.deadline, q: s.seq, v, kick, tq: s.mode === 'cash' && seat >= 0 ? me.tipQ || 0 : undefined, tg: seat >= 0 ? Math.max(0, THEM_LAN - (me.them || 0)) : 0,
      sng: s.sng ? { started: s.sng.started, over: s.sng.over, n0: s.sng.n0, prizes: s.sng.prizes, lvl: s.lvl || 0, at: s.sng.at } : null,
      mine: me && me.place ? { place: me.place, prize: me.prize } : null };
  }
}

// mã phòng: 6 chữ dễ đọc (bỏ 0/O, 1/I/L)
export function newCode(rnd = Math.random) { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) c += A[Math.floor(rnd() * A.length)]; return c; }
