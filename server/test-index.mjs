// Thử cổng POST /room (index.js): danh sách người máy chuyển từ bàn offline sang phòng online. node test-index.mjs
import worker from './src/index.js';
import { Room } from './src/room.js';
import BOT from '../poker/core/bot.js';
const res = []; let bad = 0;
const ok = (c, name, extra) => { res.push((c ? 'ok   ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); if (!c) bad++; };

// DO giả: giữ lại đúng gói /init mà index.js gửi sang bàn
let cfg = null;
const env = { TABLE: { idFromName: n => n, get: () => ({ fetch: async (u, o) => { cfg = JSON.parse(o.body); return Response.json({ code: cfg.code }); } }) } };
const tao = async bots => (await worker.fetch(new Request('https://x/room', { method: 'POST', body: JSON.stringify({ mode: 'cash', room: 'c1', bots }) }), env)).status;
const bot = (seat, ng) => ({ seat, id: BOT.PERSONAS[seat].id, name: 'Khách ' + seat, stack: 5000, art: 'p' + seat, ng });

ok(await tao([bot(1, { lang: 'en', chat: 2 }), bot(2, { lang: 'vi', chat: 0 }), bot(3, { lang: 'fr', chat: 9, muck: true }), bot(4, null), bot(5, 'en'), bot(6, { chat: '1' })]) === 200, 'tạo phòng được');
const ng = i => cfg.bots.find(b => b.seat === i).ng;
ok(ng(1).lang === 'en' && ng(1).chat === 2, 'giữ lang, chat hợp lệ', ng(1));
ok(ng(2).lang === 'vi' && ng(2).chat === 0, 'chat = 0 không bị bỏ', ng(2));
ok([3, 4, 5, 6].every(i => Object.keys(ng(i) || {}).length === 0), 'giá trị lạ và khóa khác bị bỏ', [ng(3), ng(4), ng(5), ng(6)]);

const r = Room.create(cfg, 0);
ok(r.s.ng[1].lang === 'en' && r.s.ng[1].chat === 2, 'phòng online giữ tiếng Anh và độ nói của người máy', [r.s.ng[1].lang, r.s.ng[1].chat]);
ok(r.s.ng[2].lang === 'vi' && r.s.ng[2].chat === 0, 'phòng online giữ tiếng Việt, ít nói', [r.s.ng[2].lang, r.s.ng[2].chat]);

console.log(res.join('\n')); console.log(bad ? `\n${bad} LỖI` : `\nĐẠT ${res.length}/${res.length}`);
if (bad) process.exit(1);
