import { Inbox, handleFeedback } from './src/inbox.js';
// bộ nhớ giả cho Durable Object
const mem = new Map();
const storage = { put: async (k, v) => mem.set(k, v), delete: async ks => ks.forEach(k => mem.delete(k)),
  list: async ({ prefix, reverse, limit } = {}) => { let ks = [...mem.keys()].filter(k => k.startsWith(prefix || '')).sort(); if (reverse) ks.reverse(); if (limit) ks = ks.slice(0, limit); return new Map(ks.map(k => [k, mem.get(k)])); } };
const box = new Inbox({ storage });
const env = { FEEDBACK_KEY: 'k3y', INBOX: { idFromName: n => n, get: () => ({ fetch: (u, o = {}) => box.fetch(new Request(u, o)) }) } };
const post = (body, ip = '1.2.3.4') => handleFeedback(new Request('https://x/feedback', { method: 'POST', headers: { Origin: 'https://haiduy2405.github.io', 'CF-Connecting-IP': ip }, body: JSON.stringify(body) }), env, new URL('https://x/feedback'));
const get = key => handleFeedback(new Request('https://x/feedback?key=' + key), env, new URL('https://x/feedback?key=' + key));
const res = []; const t = async (n, f) => { try { await f(); res.push('ok   ' + n); } catch (e) { res.push('FAIL ' + n + ' ' + e.message); } };
await t('góp ý trống bị từ chối', async () => { if ((await post({ msg: ' ' })).status !== 400) throw new Error(); });
await t('gửi góp ý được', async () => { const r = await post({ msg: 'Hay <b>lắm</b>', contact: 'a@b.c', ver: '1.0.2', plat: 'web' }); if (r.status !== 200) throw new Error(r.status); });
await t('sai khóa không đọc được', async () => { if ((await get('sai')).status !== 403) throw new Error(); });
await t('đúng khóa đọc được, chữ đã thoát HTML', async () => { const h = await (await get('k3y')).text(); if (!h.includes('Hay &lt;b&gt;lắm') || !h.includes('a@b.c')) throw new Error(h.slice(0, 200)); });
await t('chặn gửi dồn: lần thứ 6 trong giờ bị từ chối', async () => { for (let i = 0; i < 4; i++) await post({ msg: 'góp ý ' + i }); { const st = (await post({ msg: 'quá' })).status; if (st !== 429) throw new Error('status ' + st + ' sau ' + mem.size + ' góp ý'); } if ((await post({ msg: 'máy khác' }, '9.9.9.9')).status !== 200) throw new Error('ip khác'); });
await t('không lưu IP', async () => { if (JSON.stringify([...mem.values()]).includes('1.2.3.4')) throw new Error(); });
console.log(res.join('\n'));
