import { verifyGoogle, handleVault, Vault, readSessionToken } from './src/vault.js';
import { freshWallet, walletView, syncDelta, buyCosmetic, buyBundle, buyVip, grantRank, holdChips, releaseChips, suKien, DAILY_CAP_CHIPS, DAILY_CAP_GOLD, SEED_MAX_CHIPS, SEED_MAX_GOLD } from './src/wallet.js';
import { Room } from './src/room.js';

const { publicKey, privateKey } = await crypto.subtle.generateKey({ name:'RSASSA-PKCS1-v1_5', modulusLength:2048, publicExponent:new Uint8Array([1,0,1]), hash:'SHA-256' }, true, ['sign','verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid:'k1', alg:'RS256', use:'sig' };
globalThis.fetch = async () => ({ json: async () => ({ keys:[jwk] }) });
const b64u = b => Buffer.from(b).toString('base64url');
async function tok(body, kid='k1'){ const h=b64u(JSON.stringify({alg:'RS256',kid})), p=b64u(JSON.stringify(body)); const s=await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(h+'.'+p)); return h+'.'+p+'.'+b64u(new Uint8Array(s)); }
const now=Math.floor(Date.now()/1000), good={iss:'https://accounts.google.com',aud:'CID',sub:'1234567890',exp:now+600};
const res=[]; let fail=0;
const t=async(name,fn)=>{ try{ await fn(); res.push('ok   '+name);}catch(e){ fail++; res.push('FAIL '+name+' '+e.message);} };

await t('token hợp lệ', async()=>{ const b=await verifyGoogle(await tok(good),['CID']); if(b.sub!=='1234567890') throw new Error('sub'); });
for (const [n,b] of [['sai aud',{...good,aud:'X'}],['hết hạn',{...good,exp:now-3600}],['sai iss',{...good,iss:'evil.com'}]])
  await t(n+' bị chặn', async()=>{ let ok=false; try{ await verifyGoogle(await tok(b),['CID']); }catch(e){ ok=true; } if(!ok) throw new Error('lọt'); });
await t('sửa nội dung bị chặn', async()=>{ const x=(await tok(good)).split('.'); x[1]=b64u(JSON.stringify({...good,sub:'999999999'})); let ok=false; try{ await verifyGoogle(x.join('.'),['CID']); }catch(e){ ok=true; } if(!ok) throw new Error('lọt'); });

// Vault DO thật bọc bộ nhớ Map
function makeEnv() {
  const dos = new Map();
  const getDO = id => {
    if (!dos.has(id)) {
      const kv = new Map();
      const ctx = { storage: { get: async k => kv.get(k), put: async (k, v) => kv.set(k, structuredClone(v)), deleteAll: async () => kv.clear() } };
      dos.set(id, new Vault(ctx));
    }
    return dos.get(id);
  };
  return { SESSION_KEY:'secret', GOOGLE_CLIENT_IDS:'CID', VAULT:{ idFromName:n=>n, get:n=>({ fetch:(u,o)=>getDO(n).fetch(new Request(u, o)) }) }, getDO };
}
const env = makeEnv();
const R=(m,path,body,auth)=>handleVault(new Request('https://x'+path,{method:m,headers:{Origin:'https://haiduy2405.github.io',...(auth?{Authorization:'Bearer '+auth}:{})},body:body?JSON.stringify(body):undefined}),env,path);

let sessionTok = '';
await t('đăng nhập → lưu → tải → xóa', async()=>{ const a=await (await R('POST','/auth',{idToken:await tok(good)})).json(); if(!a.token) throw new Error('no token');
  sessionTok = a.token;
  if (await readSessionToken('secret', sessionTok) !== '1234567890') throw new Error('readSessionToken');
  if((await R('PUT','/save',{blob:{v:1,t:1,k:{lpWallet:'{}'}}},a.token)).status!==200) throw new Error('put');
  const g=await (await R('GET','/save',null,a.token)).json(); if(g.blob.k.lpWallet!=='{}') throw new Error('get');
  await R('DELETE','/save',null,a.token); const g2=await (await R('GET','/save',null,a.token)).json(); if(g2.blob) throw new Error('del'); });
await t('khóa phiên giả bị chặn', async()=>{ const r=await R('GET','/save',null,'eyJzIjoiMTIzNDU2Nzg5MCIsImUiOjk5OTk5OTk5OTk5OTl9.abc'); if(r.status!==401) throw new Error(r.status); });
await t('CORS lạ không được', async()=>{ const r=await handleVault(new Request('https://x/save',{method:'OPTIONS',headers:{Origin:'https://evil.com'}}),env,'/save'); if(r.headers.get('Access-Control-Allow-Origin')==='https://evil.com') throw new Error('mở'); });

// ---------- Ví trên máy chủ (VAULT) ----------
await t('ví mới: 20K chip, 0 vàng, chưa seeded', async()=>{
  const r = await (await R('GET','/wallet',null,sessionTok)).json();
  if (r.chips !== 20000 || r.gold !== 0 || r.seeded !== false) throw new Error(JSON.stringify(r));
});
await t('lần đầu đăng nhập (seed) bị giới hạn trần chống gian', async()=>{
  const r = await (await R('POST','/wallet',{op:'sync',seedChips:999999999,seedGold:99999},sessionTok)).json();
  if (r.chips !== SEED_MAX_CHIPS || r.gold !== SEED_MAX_GOLD || !r.seeded) throw new Error(JSON.stringify(r));
});
await t('thu nhập offline bị giới hạn trần mỗi ngày', async()=>{
  const r1 = await (await R('POST','/wallet',{op:'sync',dChips:DAILY_CAP_CHIPS + 100000,dGold:DAILY_CAP_GOLD + 20},sessionTok)).json();
  if (r1.chips !== SEED_MAX_CHIPS + DAILY_CAP_CHIPS) throw new Error('chips ' + r1.chips);
  if (r1.gold !== SEED_MAX_GOLD + DAILY_CAP_GOLD) throw new Error('gold ' + r1.gold);
  if (r1.capped.chips !== 100000 || r1.capped.gold !== 20) throw new Error('capped ' + JSON.stringify(r1.capped));
  // gọi thêm trong cùng ngày: không cộng thêm được
  const r2 = await (await R('POST','/wallet',{op:'sync',dChips:10000,dGold:5},sessionTok)).json();
  if (r2.chips !== r1.chips || r2.gold !== r1.gold) throw new Error('over cap');
});
await t('mua trang trí, mua VIP trả bằng Chip qua máy chủ; đổi Chip và Vàng bị từ chối, không mất gì', async()=>{
  const before = await (await R('GET','/wallet',null,sessionTok)).json();
  for (const [op, id] of [['exchange', 'x5'], ['sell', 's10']]) { const q = await R('POST','/wallet',{op,id},sessionTok), j = await q.json(); if (q.status !== 400 || !/không còn đổi/.test(j.err) || j.chips !== before.chips || j.gold !== before.gold) throw new Error(op); }
  const buy = await (await R('POST','/wallet',{op:'buy',id:'back-silk',app:'card'},sessionTok)).json();
  if (!buy.ok || buy.chips !== before.chips - 40000 || buy.gold !== before.gold) throw new Error('buy');
  const vip = await (await R('POST','/wallet',{op:'vip',id:'d1',app:'card'},sessionTok)).json();
  if (!vip.ok || vip.chips !== buy.chips - 120000 || vip.gold !== before.gold) throw new Error('vip');
  const kh = await (await R('POST','/wallet',{op:'buy',id:'frame-silver',app:'card'},sessionTok)).json();
  if (!kh.ok || kh.gold !== before.gold || kh.chips >= vip.chips) throw new Error('khung mua trong Card phải trả Chip');
  const bad = await R('POST','/wallet',{op:'buy',id:'frame-quads'},sessionTok);
  if (bad.status !== 400) throw new Error('quads should fail');
});
await t('hai app: World chỉ đụng Vàng, Card chỉ đụng Chip, World không bao giờ trừ được Chip', async()=>{
  const w = freshWallet(1000); w.chips = 500000; w.gold = 200; w.seeded = true;
  syncDelta(w, { app: 'world', dChips: -500000, dGold: 5 }, 1000); if (w.chips !== 500000 || w.gold !== 205) throw new Error('world ' + w.chips + '/' + w.gold);
  syncDelta(w, { app: 'card', dChips: -1000, dGold: -205 }, 1000); if (w.chips !== 499000 || w.gold !== 205) throw new Error('card ' + w.chips + '/' + w.gold);
  syncDelta(w, { dChips: 1000, dGold: -5 }, 1000); if (w.chips !== 500000 || w.gold !== 200) throw new Error('bản cũ');
});
await t('hai app: khách có Chip và Vàng, đăng nhập World trước rồi mới mở Card (và ngược lại): đủ cả hai', async()=>{
  const a = freshWallet(1000), v = syncDelta(a, { app: 'world', seedChips: 9, seedGold: 200 }, 1000);
  if (v.gold !== 200 || v.sG !== 1 || v.sC !== 0 || v.seeded !== false || v.chips !== 20000) throw new Error(JSON.stringify(v));
  const c = syncDelta(a, { app: 'card', seedChips: 500000, seedGold: 9 }, 1000); if (c.chips !== 500000 || c.gold !== 200 || !c.seeded) throw new Error(JSON.stringify(c));
  if (syncDelta(a, { app: 'card', seedChips: 9e6 }, 1000).chips !== 500000) throw new Error('nhận số dư khách hai lần');
  const b = freshWallet(1000); syncDelta(b, { app: 'card', seedChips: 70000 }, 1000);
  const o = syncDelta(b, { seedChips: 1, seedGold: 30 }, 1000); if (o.chips !== 70000 || o.gold !== 30 || !o.seeded) throw new Error('bản cũ gặp ví mới nhận một nửa');
});
await t('hai app: ví có từ trước giữ nguyên; thưởng rank cũ còn Vàng quy ra Chip, một lần', async()=>{
  const w = { v: 1, chips: 1000, gold: 50, seeded: true }, v = walletView(w, 1000); if (!v.seeded || !v.sG || !v.sC || v.chips !== 1000 || v.gold !== 50) throw new Error(JSON.stringify(v));
  const x = [{ wk: '2026-12-21', chips: 2000, gold: 3 }]; grantRank(w, x, 1000); grantRank(w, x, 1000); if (w.chips !== 1000 + 2000 + 9000 || w.gold !== 50) throw new Error(w.chips + '/' + w.gold);
});
await t('shop: mua món giá Chip trừ chip, món nổi bật giảm giá, mua bộ trừ đúng', async()=>{
  const ECO = (await import('../chung/core/economy.js')).default, T = Date.UTC(2026, 11, 22, 12);
  const w = freshWallet(T); w.chips = 100000; w.gold = 5000;
  const r1 = buyCosmetic(w, 'felt-moss', T); if (!r1.ok || w.chips !== 60000 || w.gold !== 5000) throw new Error('chip item');
  w.chips = 5e6; const f = ECO.featured('2026-12-22')[0], g0 = w.chips, r2 = buyCosmetic(w, f, T);
  if (!r2.ok || g0 - w.chips !== Math.round(ECO.item(f).chips * .8) || w.gold !== 5000) throw new Error('featured');
  const p = ECO.bundlePrice({ owned: {} }, 'b-night'), g1 = w.chips, r3 = buyBundle(w, 'b-night', [], T);
  if (!r3.ok || g1 - w.chips !== p.n) throw new Error('bundle');
  const g2 = w.chips, r4 = buyBundle(w, 'b-night', ['felt-onyx', 'back-ruby', 'chip-obsidian'], T);
  if (r4.ok || w.chips !== g2) throw new Error('bundle owned');
  w.chips = 10; const r5 = buyCosmetic(w, 'back-jade', T); if (r5.ok || w.chips !== 10) throw new Error('chip short');
});
await t('sổ đồ đã mua: mua lại không trừ lần hai, máy khác nhận đủ đồ, quà một lần', async()=>{
  const { takeGift } = await import('./src/wallet.js'), ECO = (await import('../chung/core/economy.js')).default, T = Date.UTC(2026, 11, 22, 12);
  const w = freshWallet(T); w.gold = 1000;
  const a = buyCosmetic(w, 'nhac-card', T); if (!a.ok || w.gold !== 968 || !a.own.includes('nhac-card')) throw new Error('giá ra mắt ' + w.gold);
  const b = buyCosmetic(w, 'nhac-card', T); if (!b.ok || !b.had || w.gold !== 968) throw new Error('trừ hai lần');
  const giu = ['card-silk', 'card-garden'].map(ECO.item); giu.forEach(c => { c.cho = 1; });       // giả như chưa có hình
  try { if (buyCosmetic(w, 'card-silk', T).ok || takeGift(w, 'card-silk', T).ok || buyBundle(w, 'pb-garden', [], T).ok || w.gold !== 968) throw new Error('món chưa bán'); } finally { giu.forEach(c => { delete c.cho; }); }
  if (buyCosmetic(w, 'title-champ', T).ok) throw new Error('danh hiệu không bán');
  const g = takeGift(w, 'card-silk', T); if (!g.ok || !g.gift || w.gold !== 968 || !g.own.includes('card-silk') || takeGift(w, 'card-slate', T).ok) throw new Error('quà');
  buyCosmetic(w, 'av-s3', T); const v = w.gold, ng = new Date(T).toISOString().slice(0, 10), p = ECO.bundlePrice({ owned: { 'av-s3': 1 } }, 'pb-garden', ng), r = buyBundle(w, 'pb-garden', [], T);   // máy khách khai thiếu: sổ máy chủ vẫn biết đã có ảnh
  if (!r.ok || v - w.gold !== p.n || !r.own.includes('frame-laurel') || p.n >= ECO.price('frame-laurel', ng).n + ECO.price('card-garden', ng).n) throw new Error('bộ');
});
await t('Card mua bộ khung, thẻ, ảnh bằng Chip, không đụng Vàng', async()=>{
  const ECO = (await import('../chung/core/economy.js')).default, T = Date.UTC(2026, 11, 22, 12), w = freshWallet(T); w.gold = 9000; w.chips = 5e6;
  const p = ECO.bundlePrice({ owned: {} }, 'pb-garden', '2026-12-22', 'card'), r = buyBundle(w, 'pb-garden', [], T, 'card');
  if (!r.ok || w.gold !== 9000 || p.cur !== 'chips' || 5e6 - w.chips !== p.n || !r.own.includes('card-garden')) throw new Error(JSON.stringify([w.gold, w.chips, p]));
});
await t('hold / release không gọi được từ ngoài (404)', async()=>{
  const r1 = await R('POST','/hold',{code:'ABC123',amt:1000},sessionTok);
  const r2 = await R('POST','/release',{code:'ABC123',amt:1000},sessionTok);
  if (r1.status !== 404 || r2.status !== 404) throw new Error(r1.status + '/' + r2.status);
});
await t('hold / release nội bộ DO trừ và trả chip đúng (kể cả thắng lớn vượt trần offline)', async()=>{
  const stub = env.VAULT.get(env.VAULT.idFromName('g:1234567890'));
  const w0 = await (await stub.fetch('https://vault/wallet', { method: 'GET' })).json();
  const h = await (await stub.fetch('https://vault/hold', { method: 'POST', body: JSON.stringify({ code: 'ROOM99', amt: 50000, mode: 'cash' }) })).json();
  if (!h.ok || h.chips !== w0.chips - 50000 || !h.holds.ROOM99) throw new Error('hold');
  const rel = await (await stub.fetch('https://vault/release', { method: 'POST', body: JSON.stringify({ code: 'ROOM99', amt: 800000, mode: 'cash' }) })).json();
  if (!rel.ok || rel.chips !== w0.chips - 50000 + 800000 || rel.holds.ROOM99) throw new Error('release');
});
await t('sang ngày mới UTC: trần offline đặt lại', async()=>{
  const d1 = Date.UTC(2026, 11, 21, 10, 0, 0), d2 = Date.UTC(2026, 11, 22, 1, 0, 0);
  const w = freshWallet(d1); w.seeded = true;
  syncDelta(w, { dChips: DAILY_CAP_CHIPS, dGold: DAILY_CAP_GOLD }, d1);
  const s1 = syncDelta(w, { dChips: 1000, dGold: 5 }, d1);
  if (s1.capped.chips !== 1000 || s1.capped.gold !== 5) throw new Error('day1 cap');
  const s2 = syncDelta(w, { dChips: 1000, dGold: 5 }, d2);
  if (s2.capped.chips !== 0 || s2.capped.gold !== 0) throw new Error('day2 reset');
});
await t('bàn online (Room) phát lệnh trả chip về Vault khi rời bàn và khi thắng S&G, không lộ sub', async()=>{
  const r = Room.create({ code: 'VLT001', mode: 'cash', room: 'c1' }, 1000);
  if (!r.needsCashHold('k1')) throw new Error('needsCashHold');
  r.join('k1', 'An', 1000, 6000, { sub: '1234567890', held: true });
  if (r.needsCashHold('k1')) throw new Error('already seated');
  const v = JSON.stringify(r.viewFor('k1'));
  if (v.includes('1234567890')) throw new Error('leaked sub');
  r.leave('k1', 2000);
  const ops = r.drainVault();
  if (ops.length !== 1 || ops[0].op !== 'release' || ops[0].sub !== '1234567890' || ops[0].amt !== 6000) throw new Error(JSON.stringify(ops));
  // S&G: canStart trả danh sách sub cần trừ phí; thưởng giải phát lệnh release
  const s = Room.create({ code: 'SNG001', mode: 'sng', room: 's1' }, 1000);
  s.join('k1', 'An', 1000, 0, { sub: '1234567890' });
  s.bot('k1', 1, 1000);
  const chk = s.canStart('k1');
  if (!chk.ok || chk.subs.length !== 1 || chk.subs[0].sub !== '1234567890') throw new Error(JSON.stringify(chk));
});
await t('người đăng nhập vào ghế mà chưa giữ chip VAULT (vd. từ hàng chờ) ngồi với 0 chip, không in chip mới', async () => {
  const r = Room.create({ code: 'VLT002', mode: 'cash', room: 'c1' }, 1000);
  const i = r.join('k9', 'Bo', 1000, 6000, { sub: '555' });
  if (i < 0 || r.s.T.seats[i].stack !== 0) throw new Error('stack ' + (i >= 0 && r.s.T.seats[i].stack));
  r.leave('k9', 2000); const ops = r.drainVault();
  if (ops.length !== 1 || ops[0].amt !== 0) throw new Error(JSON.stringify(ops));
});
await t('trả chip VAULT: gửi lại cùng rid không cộng 2 lần; part chỉ trừ một phần mục giữ', async () => {
  const w = freshWallet(1000);
  holdChips(w, { code: 'ABC123', amt: 5000, mode: 'cash' }, 1000);
  holdChips(w, { code: 'ABC123', amt: 5000, mode: 'cash' }, 1000);
  releaseChips(w, { code: 'ABC123', amt: 5000, rid: 'r1', part: true }, 1000);
  if (!w.holds.ABC123 || w.holds.ABC123.amt !== 5000) throw new Error('part ' + JSON.stringify(w.holds));
  const c0 = w.chips; releaseChips(w, { code: 'ABC123', amt: 7000, rid: 'r2' }, 1000); releaseChips(w, { code: 'ABC123', amt: 7000, rid: 'r2' }, 1000);
  if (w.chips !== c0 + 7000 || w.holds.ABC123) throw new Error('dup ' + w.chips);
});

await t('sự kiện Card: mỗi mốc một lần, bỏ ngày chưa tới, trọn bộ ở mốc cuối', async () => {
  const L = Date.parse('2027-02-08T03:00:00Z'), w = freshWallet(L), c0 = w.chips, ng = {}; for (let i = 0; i < 14; i++) ng[new Date(Date.parse('2027-01-30') + i * 864e5).toISOString().slice(0, 10)] = [10, 3, 1];
  let a = suKien(w, { id: 'tet-2027', so: { ng: { '2027-01-30': [10, 3, 1] } }, lay: 1 }, Date.parse('2027-01-30T03:00:00Z')); if (!a.ok || a.qua.chips !== 20000 || w.chips !== c0 + 20000) throw new Error('mốc 1 ' + JSON.stringify(a.qua));
  a = suKien(w, { id: 'tet-2027', so: { ng, nhan: {} } }, L); if (a.qua.chips || Object.keys(a.sk.ng).length !== 10 || w.own['felt-tet']) throw new Error('gộp ' + JSON.stringify(a.sk));
  a = suKien(w, { id: 'tet-2027', lay: 1 }, L); if (a.qua.chips !== 480000 || w.chips !== c0 + 500000 || !['felt-tet', 'back-tet', 'chip-tet', 'frame-tet'].every(k => w.own[k])) throw new Error('trọn bộ ' + JSON.stringify(a.qua));
  a = suKien(w, { id: 'tet-2027', so: { ng, nhan: {} }, lay: 1 }, L); if (a.qua.chips || w.chips !== c0 + 500000) throw new Error('nhận lại được');
  if (suKien(w, { id: 'nam-moi-2027', lay: 1 }, L).ok || suKien(w, { id: '__proto__', lay: 1 }, L).ok || suKien(w, undefined, L).ok) throw new Error('mã lạ');
  const s = freshWallet(1); if (suKien(s, { id: 'tet-2027', so: { ng }, lay: 1 }, Date.parse('2027-01-20T00:00:00Z')).qua.chips) throw new Error('nhận trước ngày mở');
  if (buyCosmetic(w, 'felt-tet', L).ok && !w.own['felt-tet']) throw new Error('mua được');
  const k = freshWallet(L); if (buyCosmetic(k, 'back-tet', L).ok) throw new Error('mua được món sự kiện');
});
await t('trần ngày tính trên lãi ròng: thua rồi thắng lại không bị nuốt, trừ quá số có thì không lách được trần', () => {
  const w = freshWallet(1000); syncDelta(w, { app: 'card', seedChips: 5e7 }, 1000); const c0 = w.chips;
  for (let i = 0; i < 60; i++) { syncDelta(w, { app: 'card', dChips: -5e6 }, 1000); syncDelta(w, { app: 'card', dChips: 5e6 }, 1000); }
  if (w.chips !== c0) throw new Error('mất ' + (c0 - w.chips));
  syncDelta(w, { app: 'card', dChips: DAILY_CAP_CHIPS * 3 }, 1000); if (w.chips > c0 + DAILY_CAP_CHIPS || w.chips < c0 + DAILY_CAP_CHIPS - 5e6) throw new Error('trần ' + w.chips);
  syncDelta(w, { app: 'card', dChips: -1e12 }, 1000); syncDelta(w, { app: 'card', dChips: 1e12 }, 1000); if (w.chips > c0 + DAILY_CAP_CHIPS) throw new Error('lách ' + w.chips);
});
await t('sự kiện Card qua POST /wallet', async () => {
  const r = await (await R('POST', '/wallet', { op: 'sukien', id: 'tet-2027', app: 'card' }, sessionTok)).json(); if (!r.ok || !r.sk) throw new Error(JSON.stringify(r));
});

console.log(res.join('\n'));
if (fail) process.exit(1);
