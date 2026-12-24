/* Trang quản trị (quan-tri/). Chỉ tài khoản Google có mã nằm trong bí mật ADMIN_SUBS (cách nhau dấu phẩy) mới gọi được; chưa đặt thì không ai vào được.
 *  POST /admin  Bearer <khóa phiên Google> {a, …}
 *    xem                       → người chơi, số liệu 14 ngày, cấu hình, nhật ký, góp ý
 *    qua {c, g, x} · ten {c, name} · khoa {c, on}        một người (mã bạn c)
 *    xemnhom {nhom nay|7ng, g 1–100, x} → {i, n, vang}    chốt danh sách, chưa gửi gì
 *    guinhom {i} → {n, xong, bo, con}                     gửi một lượt; còn con > 0 thì gọi tiếp. Gọi lại bao nhiêu lần mỗi người cũng chỉ nhận một phần
 *    rank {wk?, r?}                                       bảng rank Card theo tuần, chỉ xem (rank.js rankAdmin)
 *    traloi {k góp ý, x, g 0–500, i mã lần gửi}           thư tới người gửi góp ý, hiện ở sảnh
 *    loi {k, on}                                          đánh dấu một lỗi đã xử lý
 *    gopy {k, on} (k của góp ý hoặc của báo xấu) · tb {x, ngay, tu?} (x rỗng: gỡ; tu: giờ bắt đầu) · bohen (bỏ tin hẹn) · dong {g, x, mo?} (x null: mở lại; mo: giờ tự mở)
 *    sukien {i mã | '*', on}                              tắt, mở lại một sự kiện của Card ('*': mọi sự kiện)
 *  Phiên đăng nhập quá 30 ngày thì phải đăng nhập Google lại (401, cu: 1), dù phiên chơi sống 180 ngày.
 *  POST /loi                  → công khai: máy người chơi tự báo lỗi mã (kit/bao-loi.js) {g, ver, msg, src, may, m}
 *  GET  /cau                  → công khai: {tb: {i, x} | null, dong: {game: lý do}, mo: {game: giờ tự mở}, sk: {t: giờ máy chủ, tat: [sự kiện Card đang tắt]}}
 * Báo xấu (bx) chỉ chứa đúng nội dung người báo tự gửi kèm, không mở được cuộc trò chuyện.
 * Không có lệnh nào đọc tin nhắn, bài úp, hay trừ Vàng. Mọi lần chỉnh vào nhật ký.
 */
import { readSessionInfo, SESSION_MS } from './vault.js';
import { cors as corsH } from './cors.js';
import { goiSo } from './so.js';
import { okCode, GAMES, RU } from './friends.js';
import { rankAdmin } from './rank.js';
import SK from '../../card/core/sukien.js';

export const QUA_MAX = 500, NHOM_MAX = 100, LUOT = 40, PHIEN_AD = 30 * 864e5;
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, '').trim().slice(0, n);

const HEN_MAX = 30 * 864e5, gioVN = t => new Date(t + 7 * 3600e3).toISOString().replace(/^\d+-(\d+)-(\d+)T(\d+:\d+).*$/, '$3 $2/$1');
const henGio = v => { if (!v) return { t: 0 }; const t = Math.floor(Number(v)), nay = Date.now(); return !(t > nay) ? { err: 'Giờ hẹn đã qua, chọn lại nhé.' } : t > nay + HEN_MAX ? { err: 'Chỉ hẹn trước tối đa 30 ngày.' } : { t }; };

export async function handleAdmin(req, env) {
  const h = Object.assign(corsH(req, 'POST,OPTIONS', 'Authorization,Content-Type'), { 'Cache-Control': 'no-store' });
  const out = (o, status = 200) => Response.json(o, { status, headers: h });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return out({ err: 'Không hỗ trợ.' }, 405);
  const m = (req.headers.get('Authorization') || '').match(/^Bearer ([\w-]+\.[\w-]+)$/), ph = m && env.SESSION_KEY ? await readSessionInfo(env.SESSION_KEY, m[1]) : null, sub = ph && ph.s;
  if (!sub) return out({ err: 'Cần đăng nhập.' }, 401);
  if (!String(env.ADMIN_SUBS || '').split(',').map(s => s.trim()).includes(sub)) return out({ err: 'Tài khoản này không có quyền quản trị.', id: sub }, 403);
  if (Date.now() - (ph.e - SESSION_MS) > PHIEN_AD) return out({ err: 'Đăng nhập đã quá 30 ngày, đăng nhập lại nhé.', cu: 1 }, 401);
  let b = {}; try { b = await req.json() || {}; } catch (e) {}
  const inbox = (p, o) => env.INBOX.get(env.INBOX.idFromName('inbox')).fetch('https://inbox/' + p, o).then(r => r.json());
  if (b.a === 'xem') { const [s, gy, bx] = await Promise.all([goiSo(env, 'xem'), inbox(''), inbox('dsbao')]); return out(Object.assign(s, { gy, bx })); }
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
  if (b.a === 'rank') return out(await rankAdmin(env, b));
  if (b.a === 'xemnhom') {
    const g = Math.floor(Number(b.g)); if (!['nay', '7ng'].includes(b.nhom)) return out({ err: 'Chọn nhóm người nhận.' }); if (!(g >= 1 && g <= NHOM_MAX)) return out({ err: 'Mỗi người từ 1 đến ' + NHOM_MAX + ' Vàng.' });
    return out(await goiSo(env, 'nhomXem', b.nhom, g, str(b.x, 120), crypto.randomUUID().slice(0, 12)));
  }
  if (b.a === 'guinhom') {
    const i = String(b.i || ''); if (!/^[a-f0-9-]{12}$/.test(i)) return out({ err: 'Xem trước rồi mới gửi nhé.' });
    const d = await goiSo(env, 'nhomLay', i, LUOT); if (d.err) return out(d);
    if (d.moi) await goiSo(env, 'nhatKy', 'nhom', d.g + ' Vàng mỗi người, ' + d.n + ' người');
    const xong = [], bo = [];                                       // hộp nào không trả lời thì vẫn nằm trong danh sách chờ, lần sau gửi tiếp
    await Promise.all(d.ds.map(async c => { try { const r = await env.PLAYER.get(env.PLAYER.idFromName(c)).fetch('https://do/admin', { method: 'POST', body: JSON.stringify({ act: 'qua', i: 'nh-' + i, g: d.g, x: d.x }) }).then(z => z.json()); if (r.ok) xong.push([c, r.q]); else if (r.err) bo.push(c); } catch (e) {} }));
    const r = await goiSo(env, 'nhomXong', i, xong, bo); return out(d.ds.length && !xong.length && !bo.length ? { err: 'Máy chủ bận, bấm Gửi tiếp nhé.' } : r);
  }
  if (b.a === 'traloi') {
    const x = str(b.x, 500), g = Math.floor(Number(b.g) || 0), i = 'gy-' + str(b.i, 16);
    if (!x) return out({ err: 'Viết câu trả lời trước nhé.' }); if (!(g >= 0 && g <= QUA_MAX)) return out({ err: 'Vàng kèm theo từ 0 đến ' + QUA_MAX + '.' }); if (!/^gy-[a-z0-9]{8,16}$/.test(i)) return out({ err: 'Thiếu mã lần gửi.' });
    const gy = await inbox('mot', { method: 'POST', body: JSON.stringify({ k: String(b.k || '') }) }); if (gy.err) return out(gy);
    if (!okCode(gy.c)) return out({ err: 'Góp ý này không kèm mã người chơi nên không trả lời được ở đây.' });
    const r = await env.PLAYER.get(env.PLAYER.idFromName(gy.c)).fetch('https://do/admin', { method: 'POST', body: JSON.stringify({ act: 'thu', i, x, g, tr: String(gy.msg).replace(/\s+/g, ' ') }) }).then(z => z.json()); if (r.err) return out(r);
    await inbox('tl', { method: 'POST', body: JSON.stringify({ k: b.k, tl: { i, x, g, t: Date.now() } }) });
    if (!r.lap) await goiSo(env, 'nhatKy', 'traloi', r.name + (g ? ', kèm ' + g + ' Vàng' : ''), gy.c);
    return out({ ok: true });
  }
  if (b.a === 'loi') return out(await goiSo(env, 'loiXong', String(b.k || ''), !!b.on));
  if (b.a === 'gopy') return out(await inbox('done', { method: 'POST', body: JSON.stringify({ k: String(b.k || ''), on: !!b.on }) }));
  if (b.a === 'tb') {
    const x = str(b.x, 200), ngay = [1, 3, 7].includes(b.ngay) ? b.ngay : 1, h = henGio(x && b.tu); if (h.err) return out(h);
    await goiSo(env, 'dat', { tb: x ? Object.assign({ i: crypto.randomUUID().slice(0, 8), x, het: (h.t || Date.now()) + ngay * 864e5 }, h.t ? { tu: h.t } : {}) : null }); nho = null;
    await goiSo(env, 'nhatKy', h.t ? 'hentb' : x ? 'tb' : 'gotb', (h.t ? gioVN(h.t) + ': ' : '') + x); return out({ ok: true });
  }
  if (b.a === 'bohen') { await goiSo(env, 'dat', { hen: null }); nho = null; await goiSo(env, 'nhatKy', 'bohen', ''); return out({ ok: true }); }
  if (b.a === 'dong') {
    if (!RU.includes(b.g)) return out({ err: 'Không có game này.' });
    const x = b.x == null ? null : str(b.x, 120), h = henGio(x != null && b.mo ? b.mo : ''); if (h.err) return out(h); await goiSo(env, 'dat', { dong: b.g, x, mo: h.t }); nho = null;
    await goiSo(env, 'nhatKy', x == null ? 'mo' : 'dong', b.g + (x ? ': ' + x : '') + (h.t ? ', tự mở ' + gioVN(h.t) : '')); return out({ ok: true });
  }
  if (b.a === 'sukien') {
    const i = String(b.i || ''), e = SK.lay(i); if (i !== '*' && !e) return out({ err: 'Không có sự kiện này.' });
    await goiSo(env, 'dat', { sk: i, on: !!b.on }); nho = null;
    await goiSo(env, 'nhatKy', b.on ? 'mosk' : 'tatsk', e ? e.ten : 'Mọi sự kiện'); return out({ ok: true });
  }
  return out({ err: 'Không hiểu yêu cầu.' }, 400);
}

let nho = null;                                                     // mỗi máy chủ biên nhớ 20 giây, khỏi đánh thức sổ ở mỗi lần mở trang
export async function handleCau(req, env) {
  const h = corsH(req, 'GET,OPTIONS'), t = Date.now();
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'GET') return new Response('Không hỗ trợ', { status: 405, headers: h });
  if (!nho || t - nho.t > (Number(env.CAU_MS) || 20000) || t >= nho.o.ke) nho = { t, o: await goiSo(env, 'cau') };
  const { ke, ...o } = nho.o; return Response.json(Object.assign({}, o, { sk: Object.assign({}, o.sk, { t }) }), { headers: Object.assign({ 'Cache-Control': 'no-store' }, h) });
}

const MAY = ['ios', 'android', 'pc'], hits = new Map();             // địa chỉ mạng đã băm, chỉ nằm trong bộ nhớ để chặn gửi dồn, không ghi vào kho
const bam = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
export async function handleLoi(req, env) {
  const h = corsH(req, 'POST,OPTIONS'), xong = (st = 204) => new Response(null, { status: st, headers: h });
  if (req.method === 'OPTIONS') return xong();
  if (req.method !== 'POST') return xong(405);
  const raw = await req.text(); if (raw.length > 3000) return xong(413);
  const ip = await bam((req.headers.get('CF-Connecting-IP') || '') + ':' + (env.SESSION_KEY || '')), t = Date.now(), a = (hits.get(ip) || []).filter(x => t - x < 60000);
  if (a.length >= 10) return xong(429);
  if (hits.size > 2000) hits.clear(); a.push(t); hits.set(ip, a);
  let b; try { b = JSON.parse(raw) || {}; } catch (e) { return xong(400); }
  const g = b.g === 'plaza' || GAMES.includes(b.g) ? b.g : '', msg = str(b.msg, 240); if (!g || !msg) return xong(400);
  const src = str(b.src, 160), k = await bam([g, msg, src.replace(/\?v=[^:]*/, '')].join('|'));
  await goiSo(env, 'loi', { k, g, msg, src, ver: str(b.ver, 20), may: MAY.includes(b.may) ? b.may : 'pc', m: typeof b.m === 'string' && /^[a-z0-9]{8,24}$/.test(b.m) ? b.m : '' });
  return xong();
}
