/* Lưu tiến trình và ví {chips, gold} theo tài khoản Google.
 * Máy chủ chỉ giữ: mã định danh Google (sub, dạng số), ví {chips, gold} và khối JSON tiến trình. Không lưu email, tên, ảnh.
 *  POST   /auth    {idToken}               → {token, exp}   (xác minh ID token Google, cấp khóa phiên 180 ngày)
 *  GET    /save    Bearer <token>          → {blob, t} | {blob:null}
 *  PUT    /save    Bearer <token> {blob}   → {t}
 *  DELETE /save    Bearer <token>          → {ok:true}       (xóa sạch dữ liệu của tài khoản)
 *  GET    /wallet  Bearer <token>          → {chips, gold, cap, holds, seeded, t}
 *  POST   /wallet  Bearer <token> {op, …}  → op: 'sync' | 'buy' | 'bundle' | 'gift' | 'vip' | 'sukien', app: 'world' (chỉ Vàng) | 'card' (chỉ Chip)
 * Nội bộ DO (không mở ra ngoài): TableRoom gọi POST /hold, /release; RankBook gọi POST /grant
 */
import { freshWallet, normWallet, walletView, syncDelta, buyCosmetic, buyBundle, takeGift, buyVip, holdChips, releaseChips, grantRank, suKien } from './wallet.js';

const SESSION_DAYS = 180, MAX_BLOB = 64 * 1024;
export const SESSION_MS = SESSION_DAYS * 864e5;
import { cors as corsH } from './cors.js';
import { forgetRank } from './rank.js';

export class Vault {
  constructor(ctx) { this.ctx = ctx; }
  async getW(now) {
    const raw = await this.ctx.storage.get('w');
    return raw ? normWallet(raw, now) : freshWallet(now);
  }
  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, now = Date.now();
    if (p === '/wallet') {
      const w = await this.getW(now);
      if (req.method === 'GET') return Response.json(walletView(w, now));
      if (req.method === 'POST') {
        let body = {}; try { body = await req.json(); } catch (e) { return Response.json({ ok: false, err: 'sai dữ liệu' }, { status: 400 }); }
        let res;
        if (body.op === 'sync') res = syncDelta(w, body, now);
        else if (body.op === 'exchange' || body.op === 'sell') res = { ok: false, err: 'Chip và Vàng không còn đổi qua lại. Hãy mở lại game để cập nhật.', ...walletView(w, now) };
        else if (body.op === 'buy') res = buyCosmetic(w, body.id, now, body.app);
        else if (body.op === 'bundle') res = buyBundle(w, body.id, body.owned, now, body.app);
        else if (body.op === 'gift') res = takeGift(w, body.id, now);
        else if (body.op === 'vip') res = buyVip(w, body.id, now);
        else if (body.op === 'sukien') res = suKien(w, body, now);
        else return Response.json({ ok: false, err: 'thao tác lạ' }, { status: 400 });
        if (res.ok) await this.ctx.storage.put('w', w);
        return Response.json(res, { status: res.ok ? 200 : 400 });
      }
      return new Response('Không hỗ trợ', { status: 405 });
    }
    if (p === '/hold' && req.method === 'POST') {
      const w = await this.getW(now);
      let body = {}; try { body = await req.json(); } catch (e) { return Response.json({ ok: false, err: 'sai dữ liệu' }, { status: 400 }); }
      const res = holdChips(w, body, now);
      if (res.ok) await this.ctx.storage.put('w', w);
      return Response.json(res, { status: res.ok ? 200 : 400 });
    }
    if (p === '/grant' && req.method === 'POST') {                                // chỉ RankBook gọi (rank.js)
      const w = await this.getW(now), body = await req.json(), res = grantRank(w, body.items, now);
      await this.ctx.storage.put('w', w); return Response.json(res);
    }
    if (p === '/release' && req.method === 'POST') {
      const w = await this.getW(now);
      let body = {}; try { body = await req.json(); } catch (e) { return Response.json({ ok: false, err: 'sai dữ liệu' }, { status: 400 }); }
      const res = releaseChips(w, body, now);
      await this.ctx.storage.put('w', w);
      return Response.json(res);
    }
    if (req.method === 'GET') return Response.json((await this.ctx.storage.get('s')) || { blob: null, t: 0 });
    if (req.method === 'PUT') { const t = now; await this.ctx.storage.put('s', { blob: await req.json(), t }); return Response.json({ t }); }
    if (req.method === 'DELETE') { await this.ctx.storage.deleteAll(); return Response.json({ ok: true }); }
    return new Response('Không hỗ trợ', { status: 405 });
  }
}

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const jparse = bytes => JSON.parse(new TextDecoder().decode(bytes));

let jwks = null, jwksAt = 0;
async function googleKeys(force) {
  if (!force && jwks && Date.now() - jwksAt < 3600e3) return jwks;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs'); jwks = (await r.json()).keys || []; jwksAt = Date.now(); return jwks;
}
// Xác minh ID token Google (RS256): chữ ký, nơi cấp, người nhận (client ID của game), hạn.
export async function verifyGoogle(idToken, clientIds) {
  const parts = String(idToken || '').split('.'); if (parts.length !== 3) throw new Error('token');
  const head = jparse(unb64u(parts[0])), body = jparse(unb64u(parts[1]));
  if (head.alg !== 'RS256') throw new Error('alg');
  let jwk = (await googleKeys()).find(k => k.kid === head.kid); if (!jwk) jwk = (await googleKeys(true)).find(k => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64u(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('sig');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(body.iss)) throw new Error('iss');
  if (!clientIds.includes(body.aud)) throw new Error('aud');
  if (!(body.exp * 1000 > Date.now() - 60e3)) throw new Error('exp');
  if (!/^\d{5,40}$/.test(String(body.sub))) throw new Error('sub');
  return body;
}
async function hmac(secret, data) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
}
async function makeSession(secret, sub) {
  const exp = Date.now() + SESSION_DAYS * 864e5, p = b64u(enc.encode(JSON.stringify({ s: sub, e: exp })));
  return { token: p + '.' + await hmac(secret, p), exp };
}
export const readSessionToken = async (secret, token) => ((await readSessionInfo(secret, token)) || {}).s || null;
// {s: mã Google, e: hết hạn}; phiên cấp lúc e - SESSION_MS
export async function readSessionInfo(secret, token) {
  const m = String(token || '').match(/^([\w-]+)\.([\w-]+)$/); if (!m) return null;
  if (await hmac(secret, m[1]) !== m[2]) return null;
  try { const o = jparse(unb64u(m[1])); return o && o.e > Date.now() && /^\d{5,40}$/.test(o.s) ? o : null; }
  catch (e) { return null; }
}
async function readSession(secret, req) {
  const m = (req.headers.get('Authorization') || '').match(/^Bearer ([\w-]+\.[\w-]+)$/);
  return m ? readSessionToken(secret, m[1]) : null;
}

const cors = req => corsH(req, 'GET,PUT,POST,DELETE,OPTIONS', 'Authorization,Content-Type');
const json = (req, o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...cors(req) } });

export async function handleVault(req, env, path) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (!env.SESSION_KEY || !env.GOOGLE_CLIENT_IDS) return json(req, { error: 'chưa cấu hình' }, 503);
  if (path === '/auth' && req.method === 'POST') {
    let body; try { body = await req.json(); } catch (e) { return json(req, { error: 'sai dữ liệu' }, 400); }
    try { const g = await verifyGoogle(body.idToken, env.GOOGLE_CLIENT_IDS.split(',').map(s => s.trim()));
      return json(req, await makeSession(env.SESSION_KEY, String(g.sub))); }
    catch (e) { return json(req, { error: 'đăng nhập không hợp lệ' }, 401); }
  }
  if (path !== '/save' && path !== '/wallet') return json(req, { error: 'không có' }, 404);
  const sub = await readSession(env.SESSION_KEY, req); if (!sub) return json(req, { error: 'hết phiên' }, 401);
  const stub = env.VAULT.get(env.VAULT.idFromName('g:' + sub));
  if (path === '/wallet') {
    if (req.method === 'GET') { const r = await stub.fetch('https://vault/wallet', { method: 'GET' }); return json(req, await r.json(), r.status); }
    if (req.method === 'POST') {
      const raw = await req.text(); if (raw.length > 4096) return json(req, { error: 'quá lớn' }, 413);
      const r = await stub.fetch('https://vault/wallet', { method: 'POST', body: raw });
      return json(req, await r.json(), r.status);
    }
    return json(req, { error: 'không hỗ trợ' }, 405);
  }
  if (req.method === 'PUT') {
    const raw = await req.text(); if (raw.length > MAX_BLOB) return json(req, { error: 'quá lớn' }, 413);
    let blob; try { blob = JSON.parse(raw).blob; } catch (e) { return json(req, { error: 'sai dữ liệu' }, 400); }
    if (!blob || blob.v !== 1 || typeof blob.k !== 'object') return json(req, { error: 'sai dữ liệu' }, 400);
    const r = await stub.fetch('https://vault/', { method: 'PUT', body: JSON.stringify(blob) }); return json(req, await r.json());
  }
  if (req.method === 'DELETE') await forgetRank(env, { sub });
  if (req.method === 'GET' || req.method === 'DELETE') { const r = await stub.fetch('https://vault/', { method: req.method }); return json(req, await r.json()); }
  return json(req, { error: 'không hỗ trợ' }, 405);
}
