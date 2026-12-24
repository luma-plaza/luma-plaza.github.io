/* Durable Object "TableRoom": một bàn online. Bọc Room (room.js) với WebSocket (ngủ đông được) và đồng hồ báo thức.
 * Máy khách nối: GET /room/<MÃ>/ws?k=<khóa bí mật máy khách>&n=<tên>&buy=<chip mang vào>&t=<sessionToken (nếu đăng nhập Google)>
 * Khi người chơi đã đăng nhập Google (header nội bộ X-Luma-Sub từ index.js): mua vào, mua thêm, trả chip bàn thường,
 * phí và thưởng Sit & Go đi qua Durable Object VAULT của tài khoản đó.
 * Gửi lên:  {t:'act', a:{type, to}} · {t:'tip', m} (Tip m BB) · {t:'leave'} · {t:'ping'} · {t:'bot'|'unbot', seat} · {t:'rebuy', amt} · {t:'start'} (Sit & Go)
 *           {t:'me', c, k, w:[chip, vàng]} (giới thiệu mình) · {t:'who', seat} (xem thẻ một người) · {t:'friend', seat} (kết bạn) · {t:'bao', seat, ly} (báo xấu, trả {t:'bao', ok})
 *           {t:'muck', on} (tự úp bài thua) · {t:'show'} (hết ván lật bài khoe)
 * Nhận về:  {t:'state', ev:[sự kiện công khai], s: viewFor(mình), now: giờ máy chủ, w?: {chips, gold}} · {t:'err', msg}
 *           {t:'who', seat, pub, w, f: 'no'|'sent'|'in'|'yes', c?: mã bạn, chỉ khi đã là bạn} · {t:'fr', seat, f} (có người kết bạn với mình)
 */
import { Room } from './room.js';
import { callRank } from './rank.js';
import { okCode, LY } from './friends.js';
import { goiSo } from './so.js';

export class TableRoom {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.room = null; this.nhip = new Map(); }
  async load() {
    if (!this.room) { const s = await this.ctx.storage.get('room'); if (s) this.room = Room.from(s); }
    return this.room;
  }
  async vaultOp(sub, path, body) {
    if (!sub || !this.env || !this.env.VAULT) return { ok: true };
    const stub = this.env.VAULT.get(this.env.VAULT.idFromName('g:' + sub));
    const r = await stub.fetch('https://vault' + path, { method: 'POST', body: JSON.stringify(body) });
    try { return await r.json(); } catch (e) { return { ok: false, err: 'Lỗi ví máy chủ.' }; }
  }
  async hop(code, path, body) {                             // hỏi hộp bạn bè (PlayerBox)
    try { const r = await this.env.PLAYER.get(this.env.PLAYER.idFromName(code)).fetch('https://do' + path, { method: 'POST', body: JSON.stringify(body) }); return await r.json(); } catch (e) { return { err: 'Không liên lạc được.' }; }
  }
  nhanh(key, n, ms) { const t = Date.now(), a = (this.nhip.get(key) || []).filter(x => t - x < ms); if (a.length >= n) return true; a.push(t); this.nhip.set(key, a); return false; }
  // phần online bị khóa: rời bàn như tự rời (giữa ván thì bỏ bài, chip còn lại trả về ví). Quên mã bạn để nối lại giữa ván cũng phải hỏi khóa lại từ đầu
  async moiRa(key) {
    const r = this.room, now = Date.now(), p = r.s.people[key], ws = this.ctx.getWebSockets(key); if (p) p.fc = '';
    ws.forEach(w => { try { w.send(JSON.stringify({ t: 'err', msg: 'Phần online của bạn đang tạm khóa.' })); } catch (e) {} });
    r.leave(key, now); r.step(now); await this.flush();
    ws.forEach(w => { try { w.close(4003, 'khoa'); } catch (e) {} });
  }
  // thẻ người chơi: không đụng ván bài, không gửi lại trạng thái cho cả bàn
  async theNguoi(ws, key, m) {
    const r = this.room, gui = o => { try { ws.send(JSON.stringify(o)); } catch (e) {} };
    if (this.nhanh(key + m.t, m.t === 'bao' ? 2 : m.t === 'friend' ? 5 : 15, 10000)) { if (m.t !== 'me') gui({ t: 'err', msg: 'Chậm lại một chút nhé.' }); return; }
    if (m.t === 'me') {
      const p = r.s.people[key]; if (!p) return; let fc = '';
      if (okCode(m.c) && typeof m.k === 'string' && m.k.length <= 128) { if (p.fc === m.c) fc = null; else { const q = await this.hop(m.c, '/pub', { a: 'me', c: m.c, k: m.k }); if (q && q.khoa) return this.moiRa(key); fc = q && q.code === m.c ? m.c : ''; if (fc && (await this.hop(fc, '/ban', { act: 'ngoi', to: r.s.code })).khoa) return this.moiRa(key); } }
      if (r.setMe(key, fc, m.w)) await this.ctx.storage.put('room', r.toJSON());
      return;
    }
    const i = Number(m.seat), x = r.who(key, i); if (!x) return;
    if (m.t === 'bao') {                                              // người thật hay người máy đều ghi như nhau, trả lời như nhau
      if (!LY.includes(m.ly)) return; const toi = r.s.people[key]; let q = null;
      try { q = await this.env.INBOX.get(this.env.INBOX.idFromName('inbox')).fetch('https://inbox/bao', { method: 'POST', body: JSON.stringify({ c: toi.fc || '', name: toi.name, tu: key, w: x.fc || '', noi: 'ban', ly: m.ly, ...r.tuXau(i) }) }).then(z => z.json()); } catch (e) {}
      if (q && q.ok) gui({ t: 'bao', ok: 1 }); else gui({ t: 'err', msg: q && q.err || 'Chưa gửi được, thử lại nhé.' }); return;
    }
    const fc = r.s.people[key].fc || '', that = x.fc && fc && x.fc !== fc; let f = x.asked ? 'sent' : 'no', done = 0;
    if (m.t === 'friend') {
      if (!fc) { gui({ t: 'err', msg: 'Hồ sơ bạn bè chưa sẵn sàng. Thử lại sau vài giây nhé.' }); return; }
      if (that) {
        const nk = r.keyAt(i), q = await this.hop(fc, '/ban', { act: 'add', to: x.fc }); if (q.err) { gui({ t: 'err', msg: q.err }); return; }
        f = q.f; const toi = r.seatOf(key);
        if (nk && toi >= 0 && !q.im) this.ctx.getWebSockets(nk).forEach(w => { try { w.send(JSON.stringify({ t: 'fr', seat: toi, f: f === 'yes' ? 'yes' : 'in' })); } catch (e) {} });
      } else { await new Promise(z => setTimeout(z, 60 + Math.random() * 160)); if (r.s.people[key]) { r.xin(key, x.pub); await this.ctx.storage.put('room', r.toJSON()); } f = 'sent'; }
      done = 1;
    } else if (that) { const q = await this.hop(fc, '/ban', { act: 'rel', to: x.fc }); if (q.f) f = q.f; }
    else await new Promise(z => setTimeout(z, 20 + Math.random() * 60));                     // trả lời nhanh chậm như nhau
    gui(Object.assign({ t: 'who', seat: i, pub: x.pub, w: x.w, f }, f === 'yes' ? { c: x.fc } : {}, done ? { done } : {}));
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/init') {
      if (await this.load()) return Response.json({ err: 'exists' }, { status: 409 });
      const cfg = await req.json();
      this.room = Room.create(cfg, Date.now());
      await this.flush();
      return Response.json({ code: cfg.code });
    }
    if (!(await this.load())) return new Response('Không có phòng', { status: 404 });
    if (url.pathname === '/khoa') { const { c } = await req.json(); for (const k of Object.keys(this.room.s.people)) if (c && this.room.s.people[k] && this.room.s.people[k].fc === c) await this.moiRa(k); return Response.json({ ok: true }); }   // chỉ admin.js gọi
    if (req.headers.get('Upgrade') !== 'websocket') return Response.json(this.room.info());
    const key = (url.searchParams.get('k') || '').slice(0, 64);
    if (key.length < 16) return new Response('Thiếu khóa', { status: 400 });
    const sub = (req.headers.get('X-Luma-Sub') || '').slice(0, 48);
    const pair = new WebSocketPair();
    const wallets = {};
    let held = 0;
    if (sub && this.room.needsCashHold(key)) {
      const buy = this.room.clampBuy(url.searchParams.get('buy'));
      const hr = await this.vaultOp(sub, '/hold', { code: this.room.s.code, amt: buy, mode: 'cash' });
      if (!hr.ok) {
        this.ctx.acceptWebSocket(pair[1], ['err']);
        try { pair[1].send(JSON.stringify({ t: 'err', msg: hr.err || 'Ví trên máy chủ không đủ chip.' })); pair[1].close(4002, 'no_chips'); } catch (e) {}
        return new Response(null, { status: 101, webSocket: pair[0] });
      }
      if (hr.chips != null) wallets[key] = { chips: hr.chips, gold: hr.gold };
      held = buy;
    }
    // một máy khách một kết nối: đóng kết nối cũ cùng khóa
    this.ctx.getWebSockets(key).forEach(ws => { try { ws.close(4000, 'Mở ở nơi khác'); } catch (e) {} });
    this.ctx.acceptWebSocket(pair[1], [key]);
    // trong lúc chờ VAULT, kết nối khác cùng khóa có thể đã vào, hoặc bàn đã đủ ghế: trả lại phần vừa giữ
    const existed = !!this.room.s.people[key];
    const seat = this.room.join(key, url.searchParams.get('n'), Date.now(), url.searchParams.get('buy'), { art: url.searchParams.get('a'), rk: url.searchParams.get('rk'), fr: url.searchParams.get('fr'), cd: url.searchParams.get('cd'), tt: url.searchParams.get('tt'), rid: sub ? 'g:' + sub : /^k:[0-9a-f]{40}$/.test(url.searchParams.get('rid') || '') ? url.searchParams.get('rid') : '', sub, held: held > 0 && !existed });
    if (held && (existed || seat < 0)) this.room.s.vops.push({ op: 'release', sub, key, amt: held, mode: 'cash', part: true, rid: crypto.randomUUID() });
    await this.flush(wallets);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  async webSocketMessage(ws, msg) {
    await this.load(); if (!this.room) return;
    const key = this.ctx.getTags(ws)[0], now = Date.now();
    if (!key || key === 'err') return;
    let m; try { m = JSON.parse(msg); } catch (e) { return; }
    if (m.t === 'me' || m.t === 'who' || m.t === 'friend' || m.t === 'bao') return this.theNguoi(ws, key, m);
    const wallets = {};
    if (m.t === 'act') { const e = this.room.act(key, m.a || {}, now); if (e) ws.send(JSON.stringify({ t: 'err', msg: e })); }
    else if (m.t === 'time') { const e = this.room.time(key, now); if (e) ws.send(JSON.stringify({ t: 'err', msg: e })); }
    else if (m.t === 'tip') { const e = this.room.tip(key, m.m, now); if (e) ws.send(JSON.stringify({ t: 'err', msg: e })); }
    else if (m.t === 'leave') this.room.leave(key, now);
    else if (m.t === 'rebuy') {
      const chk = this.room.canRebuy(key, m.amt);
      if (!chk.ok) { ws.send(JSON.stringify({ t: 'err', msg: chk.err })); return; }
      if (chk.sub) {
        const hr = await this.vaultOp(chk.sub, '/hold', { code: this.room.s.code, amt: chk.amt, mode: 'cash' });
        if (!hr.ok) { ws.send(JSON.stringify({ t: 'err', msg: hr.err || 'Ví trên máy chủ không đủ chip.' })); return; }
        if (hr.chips != null) wallets[key] = { chips: hr.chips, gold: hr.gold };
      }
      const e = this.room.rebuy(key, chk.amt, now);
      if (e) {
        if (chk.sub) await this.vaultOp(chk.sub, '/release', { code: this.room.s.code, amt: chk.amt, mode: 'cash' });
        ws.send(JSON.stringify({ t: 'err', msg: e }));
      }
    }
    else if (m.t === 'start') {
      const chk = this.room.canStart(key);
      if (!chk.ok) { ws.send(JSON.stringify({ t: 'err', msg: chk.err })); return; }
      const held = [];
      for (const u of chk.subs) {
        const hr = await this.vaultOp(u.sub, '/hold', { code: this.room.s.code, amt: chk.fee, mode: 'sng' });
        if (hr.ok) {
          held.push(u);
          if (hr.chips != null) wallets[u.key] = { chips: hr.chips, gold: hr.gold };
        } else {
          this.room.leave(u.key, now);
          this.ctx.getWebSockets(u.key).forEach(w => { try { w.send(JSON.stringify({ t: 'err', msg: hr.err || 'Ví không đủ phí để vào giải.' })); } catch (e) {} });
        }
      }
      const e = this.room.start(key, now);
      if (e) {
        for (const u of held) {
          const rr = await this.vaultOp(u.sub, '/release', { code: this.room.s.code, amt: chk.fee, mode: 'sng' });
          if (rr && rr.chips != null) wallets[u.key] = { chips: rr.chips, gold: rr.gold };
        }
        ws.send(JSON.stringify({ t: 'err', msg: e }));
      }
    }
    else if (m.t === 'bot' || m.t === 'unbot') {
      const e = this.room[m.t](key, m.seat, now);
      if (e) ws.send(JSON.stringify({ t: 'err', msg: e }));
    }
    else if (m.t === 'throw') {
      const e = this.room.throwAt(key, m.seat, String(m.item || ''), now);
      if (e) ws.send(JSON.stringify({ t: 'err', msg: e }));
    }
    else if (m.t === 'chat') {
      const e = this.room.chat(key, m.text, now);
      if (e) ws.send(JSON.stringify({ t: 'err', msg: e }));
    }
    else if (m.t === 'muck') { this.room.muck(key, !!m.on); }
    else if (m.t === 'show') {
      const e = this.room.show(key, now);
      if (e) ws.send(JSON.stringify({ t: 'err', msg: e }));
    }
    else if (m.t === 'chatlog') { ws.send(JSON.stringify({ t: 'chatlog', msgs: this.room.chatLog() })); return; }
    else if (m.t === 'ping') { ws.send(JSON.stringify({ t: 'pong' })); return; }
    this.room.step(now);
    await this.flush(wallets);
  }
  async webSocketClose(ws) { await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  async gone(ws) {
    await this.load(); if (!this.room) return;
    const key = this.ctx.getTags(ws)[0];
    if (!key || key === 'err') return;
    if (this.ctx.getWebSockets(key).some(w => w !== ws && w.readyState === 1)) return; // đã có kết nối mới
    this.room.drop(key, Date.now());
    await this.flush();
  }
  async alarm() {
    await this.load(); if (!this.room) return;
    // phòng bỏ trống quá 1 ngày: trả chip còn kẹt về Vault rồi xóa
    if (!this.ctx.getWebSockets().length && this.room.s.idleSince && Date.now() - this.room.s.idleSince > 23 * 3600e3) {
      this.room.releaseAllCash();
      await this.settleVault({});
      await this.ctx.storage.deleteAll(); this.room = null; return;
    }
    this.room.step(Date.now());
    await this.flush();
  }
  async settleVault(wallets) {
    const vops = this.room.drainVault(), retry = [];
    for (const op of vops) {
      if (op.op === 'release' && op.sub) {
        let rr = null;
        try { rr = await this.vaultOp(op.sub, '/release', { code: this.room.s.code, amt: op.amt, mode: op.mode, rid: op.rid, part: op.part }); } catch (e) {}
        if (rr && rr.ok) { if (op.key && rr.chips != null) wallets[op.key] = { chips: rr.chips, gold: rr.gold }; }
        else if ((op.tries = (op.tries || 0) + 1) < 30) retry.push(op); // lỗi mạng/ví: giữ lại, lần flush/alarm sau gửi lại (rid chống cộng trùng)
      }
    }
    if (retry.length) this.room.s.vops = retry.concat(this.room.s.vops || []);
  }
  // báo vào sổ quản trị: chỉ số người và tên phòng, không có bài hay tên ai. Đổi số người hoặc quá 5 phút mới báo; sổ hỏng thì bàn vẫn chạy
  baoBan() {
    if (!this.env || !this.env.SO || !this.room) return; const s = this.room.s, t = Date.now();
    const n = new Set(this.ctx.getWebSockets().filter(w => w.readyState === 1).map(w => this.ctx.getTags(w)[0]).filter(k => k && k !== 'err')).size, k = n + '|' + s.cfg.room;
    if (k === this.bk && (!n || t - this.bt < 300000)) return; this.bk = k; this.bt = t;
    const ngoi = s.T.seats.filter(x => x).length, nguoi = Object.values(s.people).filter(p => p && p.seat >= 0).length;
    this.ctx.waitUntil(goiSo(this.env, 'banBao', s.code, { n, may: Math.max(0, ngoi - nguoi), m: s.mode, r: s.cfg.name }).catch(() => { this.bk = ''; }));
  }
  async flush(wallets = {}) {
    const r = this.room;
    await this.settleVault(wallets);
    const rk = r.drainRank();
    if (rk.length && this.env.RANK) this.ctx.waitUntil(Promise.all(rk.map(x => callRank(this.env, x.rid, { a: 'add', ev: [x.e] }).catch(() => {}))));
    const ev = r.drain(), socks = this.ctx.getWebSockets();
    for (const ws of socks) {
      const key = this.ctx.getTags(ws)[0];
      if (!key || key === 'err') continue;
      const msg = { t: 'state', ev, s: r.viewFor(key), now: Date.now() };
      if (wallets[key]) msg.w = wallets[key];
      try { ws.send(JSON.stringify(msg)); } catch (e) {}
    }
    this.baoBan();
    const idle = !socks.length && (!r.s.T.hand || r.s.T.hand.done);
    r.s.idleSince = idle ? (r.s.idleSince || Date.now()) : 0;
    await this.ctx.storage.put('room', r.toJSON());
    const w = r.wake(), pend = (r.s.vops || []).length ? Date.now() + 20000 : 0; // còn lệnh trả VAULT chưa xong: 20 giây sau thử lại
    const at = idle ? Date.now() + 24 * 3600e3 : Math.max(Date.now() + 50, w || Date.now() + 5000);
    await this.ctx.storage.setAlarm(pend ? Math.min(at, pend) : at);
  }
}
