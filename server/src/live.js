/* Xem bạn chơi trực tiếp: phòng xem nằm ngay trong hộp PlayerBox của người chơi (chủ phòng).
 * Chủ phòng nối WebSocket khi mở một game; bạn bè nối vào bằng vé dùng một lần (friends.js: live / watch).
 * Máy chủ chỉ chuyển tiếp trạng thái ván, không lưu. Trạng thái chỉ được gửi khi có người xem.
 *   Chủ gửi:      {t:'g', g, s} đang ở game nào · {t:'s', d} trạng thái ván · {t:'say', x} · {t:'em', k} · {t:'kick', c}
 *   Người xem gửi: {t:'say', x} · {t:'em', k} · {t:'need'} xin lại trạng thái đầy đủ
 *   Chủ nhận:     {t:'w', list} · {t:'join', c, name} · {t:'need'} · say · em · pm
 *   Người xem nhận: {t:'hi', name, av, on, g, s, log} · {t:'w', list} · {t:'on', g, s} · {t:'off'} · s · say · em · pm · {t:'bye', why}
 */
import { loc } from './loc-tu.js';
export const MAX_VIEW = 8, STATE_MAX = 262144, SAY_MAX = 200, SAY_GAP = 700, EMOTES = 6, LOG_KEEP = 30, KICK_MS = 10 * 60000, PLACES = ['plaza', 'blocks', 'reef', 'swim', 'poker', 'bonbon', 'slice', 'roe', 'pho'];
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
export const placeOf = (g, s) => PLACES.includes(g) ? { g, s: str(loc(s), 28) } : null;

const pheOf = w => ((w.deserializeAttachment() || {}).card ? 1 : 0);

export class Live {
  /* ctx: getWebSockets(tag), acceptWebSocket(ws, tags) như Durable Object; now() → ms */
  constructor(ctx, now) { this.ctx = ctx; this.now = now || Date.now; this.logs = [[], []]; this.rate = new Map(); }
  socks(tag) { return this.ctx.getWebSockets(tag).filter(w => w.readyState === undefined || w.readyState === 1); }
  host() { const a = this.socks('h'); return a[a.length - 1] || null; }
  /* Phe: 1 = LUMA CARD (18+), 0 = World (13+). Người xem vào từ app nào chỉ thấy, chat và được đếm khi chủ phòng đang ở app đó;
     chủ sang app kia thì với họ là đã rời, quay lại thì xem tiếp. -1 = chủ không có mặt. */
  phe() { const p = this.place(); return p ? (p.g === 'poker' ? 1 : 0) : -1; }
  viewers(k = this.phe()) { return this.socks('v').filter(w => k < 0 || pheOf(w) === k); }
  send(ws, o) { try { ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (e) {} }
  toHost(o) { const h = this.host(); if (h) this.send(h, o); return !!h; }
  toViewers(o, k) { const s = typeof o === 'string' ? o : JSON.stringify(o); this.viewers(k).forEach(w => this.send(w, s)); }
  all(o) { this.toHost(o); this.toViewers(o); }
  list(except) { return this.viewers().filter(w => w !== except).map(w => w.deserializeAttachment()).map(a => ({ c: a.c, name: a.name, av: a.av })); }
  room(except) { const o = { t: 'w', list: this.list(except) }; this.all(o); }
  place() { const h = this.host(), a = h && h.deserializeAttachment(); return a && a.g ? { g: a.g, s: a.s } : null; }

  // nối vào. who: {role:'h'} hoặc {role:'v', c, name, av}; me: {name, av} của chủ phòng
  join(ws, who, me) {
    const old = this.ctx.getWebSockets(who.role === 'h' ? 'h' : who.c);
    old.forEach(w => { try { w.close(4000, 'Mở ở nơi khác'); } catch (e) {} });
    this.ctx.acceptWebSocket(ws, who.role === 'h' ? ['h'] : ['v', who.c]);
    ws.serializeAttachment(who);
    if (who.role === 'h') { this.send(ws, { t: 'w', list: this.list() }); return; }
    const k = pheOf(ws), hop = this.phe() === k, p = hop ? this.place() : null;
    this.send(ws, { t: 'hi', name: me.name, av: me.av, on: !!p, g: p ? p.g : '', s: p ? p.s : '', log: this.logs[k] });
    if (this.phe() >= 0 && !hop) return;
    this.room();
    this.toHost({ t: 'join', c: who.c, name: who.name });
  }
  ok(key, gap) { const t = this.now(); if (t - (this.rate.get(key) || 0) < gap) return false; this.rate.set(key, t); return true; }
  // trả về mã người bị mời ra (để hộp chặn vào lại một lúc)
  message(ws, raw) {
    if (typeof raw !== 'string' || raw.length > STATE_MAX) return null;
    const a = ws.deserializeAttachment(); if (!a) return null;
    const host = a.role === 'h';
    if (host && raw.startsWith('{"t":"s"')) { this.toViewers(raw); return null; }        // trạng thái ván: chuyển thẳng, không giải mã
    let m; try { m = JSON.parse(raw); } catch (e) { return null; }
    if (!m || typeof m !== 'object') return null;
    const c = host ? '' : a.c, phe = this.phe(), k = host ? phe : pheOf(ws);
    if (!host && phe >= 0 && k !== phe) return null;                                         // chủ phòng đang ở app kia: không nói, không thả cảm xúc sang đó được
    if (m.t === 'say') {
      const x = str(loc(m.x), SAY_MAX); if (!x || !this.ok('say' + c, SAY_GAP)) return null;
      const o = { t: 'say', c, name: host ? '' : a.name, x };
      const s = k < 0 ? 0 : k; this.logs[s] = this.logs[s].concat(o).slice(-LOG_KEEP); this.toHost(o); this.toViewers(o, k);
    } else if (m.t === 'em') {
      const e = m.k | 0; if (e < 0 || e >= EMOTES || !this.ok('em' + c, 180)) return null;
      this.toHost({ t: 'em', c, k: e }); this.toViewers({ t: 'em', c, k: e }, k);
    } else if (host && m.t === 'g') {
      const p = placeOf(m.g, m.s); if (!p) return null;
      ws.serializeAttachment(Object.assign({}, a, p)); const moi = this.phe();
      if (phe >= 0 && moi !== phe) this.toViewers({ t: 'off' }, phe);
      this.toViewers(Object.assign({ t: 'on' }, p)); if (moi !== phe) this.room();
    } else if (host && m.t === 'kick') { const x = str(m.c, 8); if (this.drop(x, 'kick')) return x; }
    else if (!host && m.t === 'need') { if (this.ok('need' + c, 500)) this.toHost({ t: 'need' }); }
    return null;
  }
  // đuổi một người xem (hủy kết bạn, bị mời ra) hoặc tất cả (tắt cho xem)
  drop(code, why) {
    if (code && why === 'friend' && this.pho) this.pho.drop(code, 'ban');                                       // hủy kết bạn: cũng rời phố chung
    const a = code ? this.ctx.getWebSockets(code) : this.ctx.getWebSockets('v'); if (!a.length) return false;
    a.forEach(w => { this.send(w, { t: 'bye', why }); try { w.close(4001, why); } catch (e) {} });
    this.toHost({ t: 'w', list: this.list().filter(x => code && x.c !== code) });
    return true;
  }
  // hộp bị xóa: ngắt mọi máy đang nối (chủ phòng, người xem, đường báo tin)
  shut() { this.drop('', 'off'); if (this.pho) this.pho.drop('', 'chu'); ['h', 'i'].forEach(t => this.socks(t).forEach(w => { try { w.close(4000, 'bye'); } catch (e) {} })); this.logs = [[], []]; }
  gone(ws) {
    const a = ws.deserializeAttachment(); if (!a || a.role === 'i' || a.role === 'p') return;
    if (a.role === 'h') { if (!this.socks('h').some(w => w !== ws)) { this.logs = [[], []]; this.toViewers({ t: 'off' }, a.g ? (a.g === 'poker' ? 1 : 0) : -1); } }
    else if (!this.socks(a.c).some(w => w !== ws)) this.room(ws);
  }
}
