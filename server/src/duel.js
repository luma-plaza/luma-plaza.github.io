/* LUMA BLOCKS đấu 1-1 online. Luật xếp hình chạy ở máy từng người; máy chủ giữ phòng, dãy khối chung, tổng hàng rác và kết quả.
 *   POST /duel                       → {code}
 *   GET  /duel/<MÃ>/ws?k=…&n=…&av=…  → WebSocket (k: khóa của tab, nối lại cùng khóa thì về đúng chỗ)
 * Máy gửi:  {t:'rd', on} sẵn sàng / đấu lại · {t:'b', b, p, g} bàn của mình (220 chữ số, khối đang rơi, rác chờ) · {t:'at', v, tot} tổng hàng rác đã gửi trong ván v
 *           {t:'over', v} mình đầy bàn · {t:'an'} / {t:'ve'} trang bị ẩn / quay lại · {t:'im'} lâu không thấy bàn đối thủ, nhờ máy chủ xem họ còn nối không · {t:'leave'}; 'ping' → 'pong'
 * Máy nhận: {t:'s', me, st, van, seed, in, win, why, p:[{n, av, rd, on, w}], tot} · {t:'b', …} · {t:'at', v, tot} · {t:'err', why:'full'|'gone'}
 * tot luôn là TỔNG nên gửi lại hay nối lại không cộng trùng, không mất. Không có Vàng: máy chủ không kiểm được từng nước đi.
 */
import { tenSach } from './loc-tu.js';
export const AWAY_MS = 20000, SEAT_MS = 60000, ROOM_MS = 10 * 60000, COUNT_MS = 3600, BOARD_GAP = 90, IM_MS = 11000, MSG_MAX = 700;
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

/* Luật phòng, thuần logic: mọi hàm nhận giờ hiện tại, trả true nếu phải lưu và báo cả phòng. */
export class Duel {
  constructor(s) { this.s = s; }
  static create(code, now) { return new Duel({ code, st: 'cho', van: 0, seed: '', at: 0, win: -1, why: '', idle: now, p: [] }); }
  at(k) { return this.s.p.findIndex(p => p.k === k); }
  join(k, n, av, now) {
    const s = this.s, i = this.at(k);
    if (i >= 0) { const p = s.p[i]; this.back(p, now); p.on = true; if (n) p.n = n; if (av) p.av = av; return true; }
    if (s.p.length >= 2) return false;
    s.p.push({ k, n: n || 'Khách', av: av || 'p1', rd: false, on: true, w: 0, tot: 0, away: 0, used: 0 });
    return true;
  }
  back(p, now) { if (p.away) { if (this.s.st === 'choi') p.used += Math.max(0, now - Math.max(p.away, this.s.at)); p.away = 0; } }
  gone(k, now) { const p = this.s.p[this.at(k)]; if (!p) return false; p.on = false; this.s.idle = now; if (!p.away) p.away = now; if (this.s.st !== 'choi') p.rd = false; return true; }
  end(lose, why) { const s = this.s; if (s.st !== 'choi') return false; s.st = 'het'; s.win = 1 - lose; s.why = why; s.p[s.win].w++; s.p.forEach(p => { p.rd = false; }); return true; }
  leave(k) {
    const s = this.s, i = this.at(k); if (i < 0) return false;
    this.end(i, 'bo'); s.p.splice(i, 1);
    s.p.forEach(p => { p.w = 0; p.rd = false; });
    if (s.st === 'het') s.win = s.win === i ? -1 : 0;      // người ở lại luôn thành số 0
    return true;
  }
  msg(k, m, now, seed) {
    const s = this.s, i = this.at(k), p = s.p[i]; if (!p) return false;
    if (m.t === 'rd') {
      if (s.st === 'choi') return false;
      p.rd = m.on !== false;
      if (s.p.length === 2 && s.p.every(x => x.rd && x.on)) {
        Object.assign(s, { st: 'choi', van: s.van + 1, seed, at: now + COUNT_MS, win: -1, why: '' });
        s.p.forEach(x => { x.tot = 0; x.used = 0; x.rd = false; if (x.away) x.away = now; });
      }
      return true;
    }
    if (m.t === 'over') return m.v === s.van && this.end(i, 'day');
    if (m.t === 'an') { if (p.away) return false; p.away = now; return true; }
    if (m.t === 've') { if (!p.away) return false; this.back(p, now); return true; }
    if (m.t === 'leave') return this.leave(k);
    return false;
  }
  // tổng hàng rác mới của người k, hoặc -1 nếu không hợp lệ. Trần theo thời gian: không ai gửi nổi quá 4 hàng mỗi giây
  attack(k, m, now) {
    const s = this.s, p = s.p[this.at(k)];
    if (!p || s.st !== 'choi' || m.v !== s.van || !int(m.tot, p.tot + 1, 9999)) return -1;
    if (m.tot > 20 + Math.max(0, now - s.at) / 250) return -1;
    return p.tot = m.tot;
  }
  limit(p) { return this.s.st === 'choi' ? Math.max(p.away, this.s.at) + Math.max(0, AWAY_MS - p.used) : p.on ? Infinity : p.away + SEAT_MS; }
  due(now) { const t = Math.min(...this.s.p.filter(p => p.away).map(p => this.limit(p)), this.s.p.some(p => p.on) ? Infinity : this.s.idle + ROOM_MS); return t === Infinity ? 0 : Math.max(now + 50, t); }
  tick(now) {
    const s = this.s, late = s.p.filter(p => p.away && this.limit(p) <= now).sort((a, b) => a.away - b.away); if (!late.length) return false;
    if (s.st === 'choi') return this.end(s.p.indexOf(late[0]), 'mat');
    late.forEach(p => this.leave(p.k)); return true;
  }
  dead(now) { return !this.s.p.some(p => p.on) && now - this.s.idle >= ROOM_MS; }
  view(k, now) {
    const s = this.s, me = this.at(k), foe = s.p[1 - me];
    return { t: 's', me, st: s.st, van: s.van, seed: s.seed, in: s.st === 'choi' ? Math.max(0, s.at - now) : 0, win: s.win, why: s.why, tot: foe ? foe.tot : 0, my: s.p[me].tot, p: s.p.map(p => ({ n: p.n, av: p.av, rd: p.rd, on: p.on && !p.away, w: p.w })) };
  }
}
/* Bàn đối thủ gửi sang: chỉ nhận đúng khuôn, bỏ mọi thứ khác. */
export function cleanBoard(m) {
  if (typeof m.b !== 'string' || !/^[0-8]{220}$/.test(m.b)) return null;
  const p = Array.isArray(m.p) && m.p.length === 4 && int(m.p[0], 0, 6) && int(m.p[1], 0, 3) && int(m.p[2], -4, 12) && int(m.p[3], -4, 24) ? m.p : null;
  return { t: 'b', b: m.b, p, g: int(m.g, 0, 9999) ? m.g : 0 };
}

export class DuelRoom {
  constructor(ctx) {
    this.ctx = ctx; this.d = null; this.nhip = new Map();
    if (ctx.setWebSocketAutoResponse) ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async load() { if (!this.d) { const s = await this.ctx.storage.get('d'); if (s) this.d = new Duel(s); } return this.d; }
  socks(k) { return this.ctx.getWebSockets(k).filter(w => w.readyState === 1); }
  send(k, o) { const s = JSON.stringify(o); this.socks(k).forEach(w => { try { w.send(s); } catch (e) {} }); }
  async save(all) {
    const now = Date.now(), d = this.d; if (d.s.p.some(p => p.on)) d.s.idle = now;
    await this.ctx.storage.put('d', d.s);
    const t = d.due(now); if (t) await this.ctx.storage.setAlarm(t); else await this.ctx.storage.deleteAlarm();
    if (all) d.s.p.forEach(p => this.send(p.k, d.view(p.k, now)));
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/init') {
      if (await this.load()) return Response.json({ err: 'exists' }, { status: 409 });
      this.d = Duel.create((await req.json()).code, Date.now()); await this.save(); return Response.json({ ok: true });
    }
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Không có', { status: 404 });
    const k = (url.searchParams.get('k') || '').slice(0, 64); if (!/^[A-Za-z0-9]{16,64}$/.test(k)) return new Response('Thiếu khóa', { status: 400 });
    const pair = new WebSocketPair(), [client, ws] = Object.values(pair), d = await this.load(), now = Date.now();
    const why = !d ? 'gone' : !d.join(k, tenSach(str(url.searchParams.get('n'), 18), ''), str(url.searchParams.get('av'), 12), now) ? 'full' : '';
    if (why) { ws.accept(); ws.send(JSON.stringify({ t: 'err', why })); ws.close(4004, why); return new Response(null, { status: 101, webSocket: client }); }   // trình duyệt không đọc được lý do nếu từ chối bằng mã HTTP
    this.ctx.getWebSockets(k).forEach(w => { try { w.close(4000, 'Mở ở nơi khác'); } catch (e) {} });
    this.ctx.acceptWebSocket(ws, [k]); ws.serializeAttachment({ k, t: now });
    await this.save(true);
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > MSG_MAX) return;
    const d = await this.load(), a = ws.deserializeAttachment(); if (!d || !a) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; } if (!m || typeof m !== 'object') return;
    const now = Date.now(), foe = d.s.p[1 - d.at(a.k)];
    if (m.t === 'b') {
      if (!foe || d.s.st !== 'choi' || now - (this.nhip.get(a.k) || 0) < BOARD_GAP) return;
      const o = cleanBoard(m); if (o) { this.nhip.set(a.k, now); this.send(foe.k, o); } return;
    }
    if (m.t === 'at') { const tot = d.attack(a.k, m, now); if (tot < 0) return; if (foe) this.send(foe.k, { t: 'at', v: d.s.van, tot }); await this.ctx.storage.put('d', d.s); return; }
    if (m.t === 'im') {                                       // mất mạng âm thầm thì không có sự kiện đóng: xem lần cuối máy kia lên tiếng (ping 5 giây một lần)
      if (!foe || !foe.on || d.s.st !== 'choi') return; const ws2 = this.socks(foe.k), cuoi = Math.max(this.nhip.get(foe.k) || 0, ...ws2.map(w => Math.max(+(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0), (w.deserializeAttachment() || {}).t || 0)));
      if (now - cuoi < IM_MS) return; ws2.forEach(w => { try { w.close(4001, 'im'); } catch (e) {} }); if (d.gone(foe.k, now)) await this.save(true); return;
    }
    const co = d.msg(a.k, m, now, crypto.randomUUID()); if (m.t === 'leave') { try { ws.close(1000, 'bye'); } catch (e) {} }
    if (co) await this.save(true);
  }
  async webSocketClose(ws) {
    try { ws.close(1000); } catch (e) {}                      // không đáp lại thì máy khách kẹt ở trạng thái đang đóng, không nối lại được
    const d = await this.load(), a = ws.deserializeAttachment(); if (!d || !a || this.socks(a.k).some(w => w !== ws)) return;
    if (d.gone(a.k, Date.now())) await this.save(true);
  }
  async webSocketError(ws) { return this.webSocketClose(ws); }
  async alarm() {
    const d = await this.load(); if (!d) return; const now = Date.now(), co = d.tick(now);
    if (d.dead(now)) { this.d = null; await this.ctx.storage.deleteAll(); return; }
    await this.save(co);
  }
}
