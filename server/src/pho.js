/* Đi phố cùng bạn: phố chung nằm trong hộp PlayerBox của chủ phố (không thêm loại Durable Object nào). Chỉ bạn bè vào được, bằng vé dùng một lần (friends.js: pho / phoban).
 * Máy chủ chỉ chuyển tiếp chỗ đứng, không lưu gì. Không có chữ tự gõ: cử chỉ và câu chào là số thứ tự trong danh sách của máy khách.
 *   Máy gửi:  {t:'v', x, z, h, m} chỗ đứng, hướng, 1 = đang đi · {t:'cu', k} cử chỉ · {t:'cau', k} câu chào · {t:'mac', d, n} bộ đồ và cách bày nhà · {t:'ra', c} chủ phố mời ra
 *   Máy nhận: {t:'hi', chu, ban:[{c, name, d, n, x, z, h}]} · {t:'vao', b} · {t:'di', c} · v, cu, cau, mac kèm c · {t:'bye', why}: 'chu' chủ phố đi rồi, 'ra' bị mời ra, 'ban' hủy kết bạn, 'het' hết giờ hôm nay
 * Giữ cho gói miễn phí của Cloudflare (chung với bàn Card): chỉ gửi khi có từ hai người, tối đa 4 người, cả nền tảng tối đa PHO_NGAY giờ mỗi ngày (sổ chung đếm), hết thì phố tự về một mình, Card không bị ảnh hưởng. */
export const PHO_MAX = 4, PHO_GAP = 140, PHO_NGAY = 8 * 3600000, PHO_BAO = 60000, CU = 3, CAU = 8;
const KHOA = ['mat', 'da', 'toc', 'mToc', 'ao', 'mAo', 'quan', 'mQuan', 'giay', 'mGiay', 'mKem'], ID = /^[a-z0-9-]{1,16}$/, sach = v => Number.isInteger(v) && v >= 0 && v < 32 ? v : typeof v === 'string' && ID.test(v) ? v : undefined;
export function donMac(d) { const r = {}; if (!d || typeof d !== 'object') return r; for (const k of KHOA) { const v = sach(d[k]); if (v !== undefined) r[k] = v; } if (Array.isArray(d.kem)) r.kem = d.kem.filter(x => typeof x === 'string' && ID.test(x)).slice(0, 4); return r; }
export function donNha(n) { const r = {}; if (!n || typeof n !== 'object' || Array.isArray(n)) return r; for (const k of Object.keys(n).slice(0, 12)) if (ID.test(k) && !(k in Object.prototype) && typeof n[k] === 'string' && ID.test(n[k])) r[k] = n[k]; return r; }
const so = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.round(Math.max(a, Math.min(b, v)) * 100) / 100 : null;

export class Pho {
  /* gio(ms) → {con}: báo thời gian đang chạy vào sổ chung, trả về còn hạn mức không; thiếu sổ thì coi như còn */
  constructor(ctx, now, gio) { this.ctx = ctx; this.now = now || Date.now; this.gio = gio || (async () => ({ con: true })); this.rate = new Map(); this.cuoi = 0; this.chay = 0; }
  socks(tru) { return this.ctx.getWebSockets('p').filter(w => w !== tru && (w.readyState === undefined || w.readyState === 1)); }
  cua(c, tru) { return this.socks(tru).find(w => w.deserializeAttachment().c === c) || null; }
  dem(tru) { return this.socks().filter(w => w.deserializeAttachment().c !== tru).length; }
  send(ws, o) { try { ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (e) {} }
  toi(o, tru) { const s = JSON.stringify(o); this.socks(tru).forEach(w => this.send(w, s)); }
  ke(a) { return { c: a.c, name: a.name, d: a.d || {}, n: a.n || {}, x: a.x, z: a.z, h: a.h }; }
  join(ws, who, chu) {
    const cu = this.socks().filter(w => w.deserializeAttachment().c === who.c); this.ctx.acceptWebSocket(ws, ['p']); ws.serializeAttachment(who);
    cu.forEach(w => { try { w.close(4000, 'Mở ở nơi khác'); } catch (e) {} });
    const khac = this.socks(ws).filter(w => w.deserializeAttachment().c !== who.c); this.send(ws, { t: 'hi', chu: { c: chu.code, name: chu.name }, ban: khac.map(w => this.ke(w.deserializeAttachment())) });
    khac.forEach(w => this.send(w, { t: 'vao', b: this.ke(who) }));
  }
  ok(k, gap) { const t = this.now(); if (t - (this.rate.get(k) || -1e9) < gap) return false; this.rate.set(k, t); return true; }
  /* trả về mã người bị chủ phố mời ra, để hộp chặn vào lại một lúc */
  message(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 900) return null; const a = ws.deserializeAttachment(); if (!a || a.role !== 'p') return null;
    let m; try { m = JSON.parse(raw); } catch (e) { return null; } if (!m || typeof m !== 'object') return null; const c = a.c;
    this.nhip();
    if (m.t === 'v') { if (!this.ok('v' + c, PHO_GAP)) return null; const x = so(m.x, -70, 70), z = so(m.z, -60, 70), h = so(m.h, -10, 10); if (x === null || z === null || h === null) return null; const o = { t: 'v', c, x, z, h, m: m.m ? 1 : 0 }; if (!o.m) ws.serializeAttachment(Object.assign({}, a, { x, z, h })); this.toi(o, ws); }
    else if (m.t === 'cu') { const k = m.k | 0; if (k >= 0 && k < CU && this.ok('cu' + c, 700)) this.toi({ t: 'cu', c, k }, ws); }
    else if (m.t === 'cau') { const k = m.k | 0; if (k >= 0 && k < CAU && this.ok('cau' + c, 1200)) this.toi({ t: 'cau', c, k }, ws); }
    else if (m.t === 'mac') { if (!this.ok('mac' + c, 900)) return null; const d = donMac(m.d), n = donNha(m.n); ws.serializeAttachment(Object.assign({}, a, { d, n })); this.toi({ t: 'mac', c, d, n }, ws); }
    else if (m.t === 'ra' && a.nha) { const k = typeof m.c === 'string' ? m.c : ''; if (k && k !== c && this.drop(k, 'ra')) return k; }
    return null;
  }
  /* đếm thời gian hộp thật sự bị giữ thức: mỗi tin cách tin trước tối đa 10 giây */
  nhip() {
    const t = this.now(), d = t - this.cuoi; this.cuoi = t; this.chay += Math.min(10000, Math.max(0, d)); if (this.chay < PHO_BAO) return;
    const ms = this.chay; this.chay = 0; this.gio(ms).then(r => { if (r && r.con === false) this.drop('', 'het'); }).catch(() => {});
  }
  drop(c, why) { const ds = this.socks().filter(w => !c || w.deserializeAttachment().c === c); ds.forEach(w => { this.send(w, { t: 'bye', why }); this.gone(w); try { w.close(4001, why); } catch (e) {} }); return ds.length > 0; }
  gone(ws) {
    const a = ws.deserializeAttachment(); if (!a || a.role !== 'p' || a.roi) return; ws.serializeAttachment(Object.assign({}, a, { roi: 1 })); if (this.cua(a.c, ws)) return;      // roi: báo rời một lần; cùng người còn đường khác (tải lại trang) thì không báo
    if (a.nha) { const con = this.socks(ws); con.forEach(w => { w.serializeAttachment(Object.assign({}, w.deserializeAttachment(), { roi: 1 })); this.send(w, { t: 'bye', why: 'chu' }); try { w.close(4001, 'chu'); } catch (e) {} }); }
    else this.toi({ t: 'di', c: a.c }, ws);
  }
}
