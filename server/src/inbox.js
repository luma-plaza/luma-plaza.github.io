/* Hộp góp ý: người chơi gửi lời nhắn (không cần tài khoản), tác giả đọc ở trang riêng có khóa bí mật.
 *  POST /feedback  {msg, contact?, ver?, plat?, c?, k?}  → {ok:true}   (c mã bạn, k khóa của mã đó: đúng khóa mới gắn tên, để trang quản trị trả lời được; k không lưu)
 *  GET  /feedback?key=<FEEDBACK_KEY>            → trang HTML liệt kê góp ý (mới nhất trước)
 * Không lưu địa chỉ IP: chỉ dùng bản băm IP trong bộ nhớ để chặn gửi dồn (tối đa 5 lần/giờ). */
const MAX_MSG = 1500, MAX_CONTACT = 120, PER_HOUR = 5, KEEP = 2000;
import { cors as corsH } from './cors.js';
const BAO_GIU = 90 * 864e5, BAO_MAX = 1000, BAO_GIO = 10;            // báo xấu giữ 90 ngày, tối đa 1000 cái; một người ở bàn Card báo tối đa 10 lần mỗi giờ

export class Inbox {
  constructor(ctx) { this.ctx = ctx; this.hits = new Map(); }
  async fetch(req) {
    const p = new URL(req.url).pathname, kho = this.ctx.storage;
    // ba đường chỉ admin.js và friends.js gọi: đọc một góp ý · ghi câu trả lời (gửi lại cùng mã i thì thôi) · người chơi xóa hồ sơ: gỡ tên, mã và câu trả lời
    if (req.method === 'POST' && (p === '/mot' || p === '/tl' || p === '/quen')) {
      const b = await req.json();
      if (p === '/quen') { for (const [k, v] of await kho.list({ prefix: 'b:' })) { if (v.w === b.c) await kho.delete([k]); else if (v.c === b.c) { delete v.c; delete v.name; await kho.put(k, v); } }
        for (const [k, v] of await kho.list({ prefix: 'f:' })) if (v.c === b.c) { delete v.c; delete v.name; delete v.tl; await kho.put(k, v); } return Response.json({ ok: true }); }
      const v = /^f:/.test(b.k) ? await kho.get(b.k) : null; if (!v) return Response.json({ err: 'Góp ý này không còn.' });
      if (p === '/tl') { v.tl = (v.tl || []).filter(x => x.i !== b.tl.i).concat(b.tl).slice(-5); v.done = 1; await kho.put(b.k, v); return Response.json({ ok: true }); }
      return Response.json(v);
    }
    // báo xấu (friends.js, table-do.js gọi): {c, name người báo, w, ten người bị báo, noi chat|hoso|ban, ly, x nội dung người báo gửi kèm, may 1 = người máy}
    if (req.method === 'POST' && p === '/bao') {
      const d = await req.json(), now = Date.now();
      if (d.tu) { const h = 'b:' + await sha(d.tu), a = (this.hits.get(h) || []).filter(t => now - t < 3600e3); if (a.length >= BAO_GIO) return Response.json({ err: 'Bạn đã gửi nhiều báo xấu. Đợi một lúc nhé.' }); a.push(now); this.hits.set(h, a); }
      await kho.put('b:' + String(now).padStart(15, '0') + ':' + Math.random().toString(36).slice(2, 6), Object.assign({ t: now, name: d.name, ten: d.ten, noi: d.noi, ly: d.ly }, d.c ? { c: d.c } : {}, d.w ? { w: d.w } : {}, d.x ? { x: String(d.x).slice(0, 700) } : {}, d.may ? { may: 1 } : {}));
      const ds = [...await kho.list({ prefix: 'b:' })], cu = ds.filter(([, v], i) => now - v.t > BAO_GIU || i < ds.length - BAO_MAX).map(x => x[0]); while (cu.length) await kho.delete(cu.splice(0, 100));
      return Response.json({ ok: true });
    }
    if (p === '/dsbao') { const now = Date.now(), ds = [...await kho.list({ prefix: 'b:', reverse: true })], cu = ds.filter(x => now - x[1].t >= BAO_GIU).map(x => x[0]); while (cu.length) await kho.delete(cu.splice(0, 100)); return Response.json(ds.filter(x => now - x[1].t < BAO_GIU).slice(0, 300).map(([k, v]) => Object.assign({ k }, v))); }      // chỉ admin.js gọi
    if (req.method === 'POST' && new URL(req.url).pathname === '/done') {     // chỉ admin.js gọi
      const { k, on } = await req.json(), v = /^[fb]:/.test(k) ? await this.ctx.storage.get(k) : null; if (!v) return Response.json({ err: 'Góp ý này không còn.' });
      if (on) v.done = 1; else delete v.done; await this.ctx.storage.put(k, v); return Response.json({ ok: true });
    }
    if (req.method === 'POST') {
      const d = await req.json(), now = Date.now(), h = d.who || '';
      const list = (this.hits.get(h) || []).filter(t => now - t < 3600e3);
      if (list.length >= PER_HOUR) return Response.json({ error: 'gửi nhiều quá' }, { status: 429 });
      list.push(now); this.hits.set(h, list);
      const key = 'f:' + String(now).padStart(15, '0') + ':' + Math.random().toString(36).slice(2, 6);
      await this.ctx.storage.put(key, Object.assign({ t: now, msg: d.msg, contact: d.contact, ver: d.ver, plat: d.plat }, d.c ? { c: d.c, name: d.name } : {}));
      const keys = [...(await this.ctx.storage.list({ prefix: 'f:' })).keys()];
      if (keys.length > KEEP) await this.ctx.storage.delete(keys.slice(0, keys.length - KEEP));
      return Response.json({ ok: true });
    }
    const all = [...(await this.ctx.storage.list({ prefix: 'f:', reverse: true, limit: 500 }))].map(([k, v]) => Object.assign({ k }, v));
    return Response.json(all);
  }
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cors = req => corsH(req, 'POST,OPTIONS');
async function sha(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join(''); }

export async function handleFeedback(req, env, url) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  const stub = env.INBOX.get(env.INBOX.idFromName('inbox'));
  if (req.method === 'POST') {
    let d; try { d = await req.json(); } catch (e) { return Response.json({ error: 'sai dữ liệu' }, { status: 400, headers: cors(req) }); }
    const msg = String(d.msg || '').trim().slice(0, MAX_MSG);
    if (msg.length < 3) return Response.json({ error: 'trống' }, { status: 400, headers: cors(req) });
    const who = await sha((req.headers.get('CF-Connecting-IP') || '') + ':' + (env.FEEDBACK_KEY || ''));
    let ai = null; if (/^[A-Z2-9]{8}$/.test(d.c) && typeof d.k === 'string' && env.PLAYER) { try { ai = await env.PLAYER.get(env.PLAYER.idFromName(d.c)).fetch('https://do/aila', { method: 'POST', body: JSON.stringify({ k: d.k }) }).then(z => z.json()); } catch (e) {} }
    const r = await stub.fetch('https://inbox/', { method: 'POST', body: JSON.stringify({ who, msg, ...(ai && ai.ok ? { c: d.c, name: ai.name } : {}),
      contact: String(d.contact || '').trim().slice(0, MAX_CONTACT), ver: String(d.ver || '').slice(0, 20), plat: String(d.plat || '').slice(0, 20) }) });
    return new Response(await r.text(), { status: r.status, headers: { 'content-type': 'application/json', ...cors(req) } });
  }
  if (req.method === 'GET') {
    if (!env.FEEDBACK_KEY || url.searchParams.get('key') !== env.FEEDBACK_KEY) return new Response('Không có quyền', { status: 403 });
    const list = await (await stub.fetch('https://inbox/')).json();
    const rows = list.map(f => `<article><header>${esc(new Date(f.t).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }))} · ${esc(f.plat)} ${esc(f.ver)}${f.contact ? ' · <b>' + esc(f.contact) + '</b>' : ''}</header><p>${esc(f.msg).replace(/\n/g, '<br>')}</p></article>`).join('');
    return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Góp ý · LUMA CARD</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:0 auto;padding:16px;background:#14120f;color:#eee}h1{color:#f3dd9b;font-size:20px}article{background:#221e18;border:1px solid #4a4030;border-radius:10px;padding:10px 12px;margin:10px 0}header{font-size:12px;color:#b9a985}p{margin:6px 0 0;line-height:1.5}</style>
<h1>Góp ý LUMA CARD (${list.length})</h1>${rows || '<p>Chưa có góp ý nào.</p>'}`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  }
  return new Response('Không hỗ trợ', { status: 405 });
}
