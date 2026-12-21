/* Máy chủ LUMA POKER (Cloudflare Worker + Durable Object).
 * Lấy khung từ Bí Trận Kỳ (server/src/index.js): đăng nhập Google + lưu tiến trình (vault.js), hộp góp ý (inbox.js).
 * Bàn chơi online (M4): Durable Object "TableRoom" (table-do.js + room.js) giữ bộ bài và chip của bàn, khác Bí Trận Kỳ.
 *   POST /room {mode: 'cash'|'sng', room: 'c1'…'s4', bots: [{seat,id,name,stack}]} → {code}  bàn 9 ghế, mời bạn bằng mã
 *   GET  /room/<MÃ>                    → thông tin phòng
 *   GET  /room/<MÃ>/ws?k=…&n=…         → WebSocket vào bàn
 *   POST /p {c, k, a, …}               → bạn bè (friends.js): mã bạn, kết bạn, lời mời vào bàn
 */
import { Vault, handleVault, readSessionToken } from './vault.js';
import { Inbox, handleFeedback } from './inbox.js';
import { TableRoom } from './table-do.js';
import { newCode } from './room.js';
import { PlayerBox, handleFriends } from './friends.js';
export { Vault, Inbox, TableRoom, PlayerBox };

const ORIGINS = ['https://duynh2405.github.io', 'http://localhost:8741', 'http://127.0.0.1:8741', 'https://localhost', 'http://localhost', 'capacitor://localhost'];
const DEV = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/; // máy dev (cổng nào cũng được)
const cors = req => { const o = req.headers.get('Origin') || ''; return { 'Access-Control-Allow-Origin': ORIGINS.includes(o) || DEV.test(o) ? o : ORIGINS[0], 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' }; };

async function handleRoom(req, env, url) {
  const h = cors(req);
  if (req.method === 'OPTIONS') return new Response(null, { headers: h });
  const m = url.pathname.match(/^\/room(?:\/([A-Z0-9]{6}))?(\/ws)?$/);
  if (!m) return new Response('Không có', { status: 404, headers: h });
  if (!m[1]) {
    if (req.method !== 'POST') return new Response('Không hỗ trợ', { status: 405, headers: h });
    let o = {}; try { o = await req.json(); } catch (e) {}
    const bots = Array.isArray(o.bots) ? o.bots.slice(0, 8).map(b => ({ seat: b.seat | 0, id: String(b.id || '').slice(0, 20), name: String(b.name || '').slice(0, 18), stack: Math.floor(Number(b.stack)) || 0, art: String(b.art || '').slice(0, 12), lv: Math.max(1, Math.min(99, b.lv | 0)) })) : [];
    const cfg = { mode: o.mode === 'sng' ? 'sng' : 'cash', room: String(o.room || '').slice(0, 4), bots };
    for (let t = 0; t < 5; t++) { // mã trùng thì thử mã khác
      const code = newCode(() => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296);
      const r = await env.TABLE.get(env.TABLE.idFromName(code)).fetch('https://do/init', { method: 'POST', body: JSON.stringify(Object.assign({ code }, cfg)) });
      if (r.status === 200) return Response.json({ code }, { headers: h });
    }
    return Response.json({ err: 'busy' }, { status: 503, headers: h });
  }
  const stub = env.TABLE.get(env.TABLE.idFromName(m[1]));
  if (m[2]) {
    const h2 = new Headers(req.headers);
    h2.delete('X-Luma-Sub');
    const tok = url.searchParams.get('t');
    if (tok && env.SESSION_KEY) {
      const sub = await readSessionToken(env.SESSION_KEY, tok);
      if (sub) h2.set('X-Luma-Sub', sub);
    }
    return stub.fetch(new Request(req, { headers: h2 }));
  }
  const r = await stub.fetch(new Request('https://do/info'));
  return new Response(r.body, { status: r.status, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8' }, h) });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/auth' || url.pathname === '/save' || url.pathname === '/wallet') return handleVault(req, env, url.pathname);
    if (url.pathname === '/feedback') return handleFeedback(req, env, url);
    if (url.pathname.startsWith('/room')) return handleRoom(req, env, url);
    if (url.pathname === '/p') return handleFriends(req, env, cors(req));
    if (url.pathname === '/') return new Response('LUMA POKER · máy chủ', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return new Response('Không có', { status: 404 });
  }
};
