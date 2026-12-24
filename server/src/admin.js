/* Trang quản trị (quan-tri/). Chỉ tài khoản Google có mã nằm trong bí mật ADMIN_SUBS (cách nhau dấu phẩy) mới gọi được; chưa đặt thì không ai vào được.
 *  POST /admin  Bearer <khóa phiên Google> {a, …}
 *    xem                       → người chơi, số liệu 14 ngày, cấu hình, nhật ký, góp ý
 *    qua {c, g, x} · ten {c, name} · khoa {c, on}        một người (mã bạn c)
 *    gopy {k, on} · tb {x, ngay} (x rỗng: gỡ) · dong {g, x} (x null: mở lại)
 *  GET  /cau                  → công khai: {tb: {i, x} | null, dong: {game: lý do}}
 * Không có lệnh nào đọc tin nhắn, bài úp, hay trừ Vàng. Mọi lần chỉnh vào nhật ký.
 */
import { readSessionToken } from './vault.js';
import { cors as corsH } from './cors.js';
import { goiSo } from './so.js';
import { okCode, GAMES } from './friends.js';

export const QUA_MAX = 500;
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, '').trim().slice(0, n);

export async function handleAdmin(req, env) {
  const h = Object.assign(corsH(req, 'POST,OPTIONS', 'Authorization,Content-Type'), { 'Cache-Control': 'no-store' });
  const out = (o, status = 200) => Response.json(o, { status, headers: h });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return out({ err: 'Không hỗ trợ.' }, 405);
  const m = (req.headers.get('Authorization') || '').match(/^Bearer ([\w-]+\.[\w-]+)$/), sub = m && env.SESSION_KEY ? await readSessionToken(env.SESSION_KEY, m[1]) : null;
  if (!sub) return out({ err: 'Cần đăng nhập.' }, 401);
  if (!String(env.ADMIN_SUBS || '').split(',').map(s => s.trim()).includes(sub)) return out({ err: 'Tài khoản này không có quyền quản trị.', id: sub }, 403);
  let b = {}; try { b = await req.json() || {}; } catch (e) {}
  const inbox = (p, o) => env.INBOX.get(env.INBOX.idFromName('inbox')).fetch('https://inbox/' + p, o).then(r => r.json());
  if (b.a === 'xem') { const [s, gy] = await Promise.all([goiSo(env, 'xem'), inbox('')]); return out(Object.assign(s, { gy })); }
  if (b.a === 'qua' || b.a === 'ten' || b.a === 'khoa') {
    if (!okCode(b.c)) return out({ err: 'Mã người chơi không hợp lệ.' });
    const g = Math.floor(Number(b.g)), name = str(b.name, 18).replace(/[<>]/g, ''), x = str(b.x, 120);
    if (b.a === 'qua' && !(g >= 1 && g <= QUA_MAX)) return out({ err: 'Mỗi lần tặng từ 1 đến ' + QUA_MAX + ' Vàng.' });
    if (b.a === 'ten' && !name) return out({ err: 'Tên không được trống.' });
    const r = await env.PLAYER.get(env.PLAYER.idFromName(b.c)).fetch('https://do/admin', { method: 'POST', body: JSON.stringify({ act: b.a, g, x, name, on: !!b.on }) }).then(z => z.json());
    if (r.err) return out(r);
    if (r.khoa && b.a === 'khoa' && r.ban) await env.TABLE.get(env.TABLE.idFromName(r.ban)).fetch('https://do/khoa', { method: 'POST', body: JSON.stringify({ c: b.c }) }).catch(() => {});   // đang ngồi bàn Card: mời ra ngay
    await goiSo(env, 'ghi', b.c, { q: r.q, name: r.name, khoa: r.khoa });
    await goiSo(env, 'nhatKy', b.a === 'khoa' && !b.on ? 'mokhoa' : b.a, b.a === 'qua' ? g + ' Vàng cho ' + r.name : b.a === 'ten' ? r.cu + ' → ' + r.name : r.name, b.c);
    return out({ ok: true });
  }
  if (b.a === 'gopy') return out(await inbox('done', { method: 'POST', body: JSON.stringify({ k: String(b.k || ''), on: !!b.on }) }));
  if (b.a === 'tb') {
    const x = str(b.x, 200), ngay = [1, 3, 7].includes(b.ngay) ? b.ngay : 1;
    await goiSo(env, 'dat', { tb: x ? { i: crypto.randomUUID().slice(0, 8), x, het: Date.now() + ngay * 864e5 } : null }); nho = null;
    await goiSo(env, 'nhatKy', x ? 'tb' : 'gotb', x); return out({ ok: true });
  }
  if (b.a === 'dong') {
    if (!GAMES.includes(b.g)) return out({ err: 'Không có game này.' });
    const x = b.x == null ? null : str(b.x, 120); await goiSo(env, 'dat', { dong: b.g, x }); nho = null;
    await goiSo(env, 'nhatKy', x == null ? 'mo' : 'dong', b.g + (x ? ': ' + x : '')); return out({ ok: true });
  }
  return out({ err: 'Không hiểu yêu cầu.' }, 400);
}

let nho = null;                                                     // mỗi máy chủ biên nhớ 20 giây, khỏi đánh thức sổ ở mỗi lần mở trang
export async function handleCau(req, env) {
  const h = corsH(req, 'GET,OPTIONS'), t = Date.now();
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'GET') return new Response('Không hỗ trợ', { status: 405, headers: h });
  if (!nho || t - nho.t > (Number(env.CAU_MS) || 20000)) nho = { t, o: await goiSo(env, 'cau') };
  return Response.json(nho.o, { headers: Object.assign({ 'Cache-Control': 'no-store' }, h) });
}
