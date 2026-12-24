/* Máy chủ LUMA POKER (Cloudflare Worker + Durable Object).
 * Lấy khung từ Bí Trận Kỳ (server/src/index.js): đăng nhập Google + lưu tiến trình (vault.js), hộp góp ý (inbox.js).
 * Bàn chơi online (M4): Durable Object "TableRoom" (table-do.js + room.js) giữ bộ bài và chip của bàn, khác Bí Trận Kỳ.
 *   POST /room {mode: 'cash'|'sng', room: 'c1'…'s4', bots: [{seat,id,name,stack,art,rk,ng:{lang,chat}}]} → {code}  bàn 9 ghế, mời bạn bằng mã
 *   GET  /room/<MÃ>                    → thông tin phòng
 *   GET  /room/<MÃ>/ws?k=…&n=…         → WebSocket vào bàn
 *   POST /p {c, k, a, …}               → bạn bè (friends.js): mã bạn, kết bạn, lời mời vào bàn
 *   POST /rank {a, k, t?, …}           → hệ Rank của Card (rank.js): gửi điểm, xem bảng, nhận thưởng tuần
 *   GET  /live/<MÃ BẠN>?tk=…           → WebSocket phòng xem bạn chơi (live.js), vé lấy từ /p live | watch
 *   POST /duel → {code} · GET /duel/<MÃ>/ws → phòng đấu Blocks 1-1 (duel.js)
 *   POST /admin {a, …} · GET /cau      → trang quản trị, thông báo và game tạm đóng (admin.js, so.js)
 */
import { Vault, handleVault, readSessionToken } from './vault.js';
import { Inbox, handleFeedback } from './inbox.js';
import { TableRoom } from './table-do.js';
import { newCode } from './room.js';
import { PlayerBox, handleFriends, okCode } from './friends.js';
import { RankBook, handleRank } from './rank.js';
import { DuelRoom } from './duel.js';
import { SoChung } from './so.js';
import { handleAdmin, handleCau, handleLoi } from './admin.js';
export { Vault, Inbox, TableRoom, PlayerBox, RankBook, DuelRoom, SoChung };

import { cors, originOk } from './cors.js';

// người máy mang từ bàn offline sang: chỉ nhận tiếng nói và độ nói (room.js botSit), giá trị lạ thì bỏ
function botNg(g) {
  const o = {};
  if (g && (g.lang === 'vi' || g.lang === 'en')) o.lang = g.lang;
  if (g && [0, 1, 2].includes(g.chat)) o.chat = g.chat;
  return o.lang || 'chat' in o ? o : null;
}

async function handleRoom(req, env, url) {
  const h = cors(req);
  if (req.method === 'OPTIONS') return new Response(null, { headers: h });
  const m = url.pathname.match(/^\/room(?:\/([A-Z0-9]{6}))?(\/ws)?$/);
  if (!m) return new Response('Không có', { status: 404, headers: h });
  if (!m[1]) {
    if (req.method !== 'POST') return new Response('Không hỗ trợ', { status: 405, headers: h });
    let o = {}; try { o = await req.json(); } catch (e) {}
    const bots = Array.isArray(o.bots) ? o.bots.slice(0, 8).map(b => ({ seat: b.seat | 0, id: String(b.id || '').slice(0, 20), name: String(b.name || '').slice(0, 18), stack: Math.floor(Number(b.stack)) || 0, art: String(b.art || '').slice(0, 12), rk: Math.max(0, Math.min(20, b.rk | 0)), ng: botNg(b.ng) })) : [];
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
    const og = req.headers.get('Origin'); // trình duyệt luôn gửi Origin: chặn trang lạ mở WebSocket bằng phiên người khác
    if (og && !originOk(og, req)) return new Response('Origin không được phép', { status: 403 });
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

function handleLive(req, env, url) {
  const c = url.pathname.slice(6), og = req.headers.get('Origin');
  if (!okCode(c)) return new Response('Không có', { status: 404 });
  if (og && !originOk(og, req)) return new Response('Origin không được phép', { status: 403 });
  return env.PLAYER.get(env.PLAYER.idFromName(c)).fetch(new Request('https://do/live' + url.search, req));
}

async function handleDuel(req, env, url) {
  const h = cors(req), m = url.pathname.match(/^\/duel(?:\/([A-Z0-9]{6})\/ws)?$/);
  if (req.method === 'OPTIONS') return new Response(null, { headers: h });
  if (!m) return new Response('Không có', { status: 404, headers: h });
  const og = req.headers.get('Origin'); if (og && !originOk(og, req)) return new Response('Origin không được phép', { status: 403 });
  if (m[1]) return env.DUEL.get(env.DUEL.idFromName(m[1])).fetch(req);
  if (req.method !== 'POST') return new Response('Không hỗ trợ', { status: 405, headers: h });
  for (let t = 0; t < 5; t++) {
    const code = newCode(() => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296);
    const r = await env.DUEL.get(env.DUEL.idFromName(code)).fetch('https://do/init', { method: 'POST', body: JSON.stringify({ code }) });
    if (r.status === 200) return Response.json({ code }, { headers: h });
  }
  return Response.json({ err: 'busy' }, { status: 503, headers: h });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/auth' || url.pathname === '/save' || url.pathname === '/wallet') return handleVault(req, env, url.pathname);
    if (url.pathname === '/feedback') return handleFeedback(req, env, url);
    if (url.pathname.startsWith('/room')) return handleRoom(req, env, url);
    if (url.pathname.startsWith('/duel')) return handleDuel(req, env, url);
    if (url.pathname.startsWith('/live/')) return handleLive(req, env, url);
    if (url.pathname === '/rank') return handleRank(req, env, cors(req));
    if (url.pathname === '/admin') return handleAdmin(req, env);
    if (url.pathname === '/cau') return handleCau(req, env);
    if (url.pathname === '/loi') return handleLoi(req, env);
    if (url.pathname === '/p') return handleFriends(req, env, cors(req));
    if (url.pathname === '/') return new Response('LUMA CARD · máy chủ', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return new Response('Không có', { status: 404 });
  }
};
