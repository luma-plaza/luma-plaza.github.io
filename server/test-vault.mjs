import { verifyGoogle, handleVault, Vault, readSessionToken } from './src/vault.js';
import { freshWallet, syncDelta, exchangeGold, sellChips, buyCosmetic, buyBundle, buyVip, holdChips, releaseChips, DAILY_CAP_CHIPS, DAILY_CAP_GOLD, SEED_MAX_CHIPS, SEED_MAX_GOLD } from './src/wallet.js';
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
await t('đổi vàng → chip, mua trang trí, mua VIP đi qua máy chủ (không bị trần offline chặn)', async()=>{
  const before = await (await R('GET','/wallet',null,sessionTok)).json();
  const ex = await (await R('POST','/wallet',{op:'exchange',id:'x5'},sessionTok)).json();
  if (!ex.ok || ex.gold !== before.gold - 5 || ex.chips !== before.chips + 15000) throw new Error('exchange');
  const buy = await (await R('POST','/wallet',{op:'buy',id:'back-silk'},sessionTok)).json();
  if (!buy.ok || buy.gold !== ex.gold - 40) throw new Error('buy');
  const vip = await (await R('POST','/wallet',{op:'vip',id:'d1'},sessionTok)).json();
  if (!vip.ok || vip.gold !== buy.gold - 40) throw new Error('vip');
  const bad = await R('POST','/wallet',{op:'buy',id:'frame-quads'},sessionTok);
  if (bad.status !== 400) throw new Error('quads should fail');
});
await t('đổi chip → vàng: mất 10%, trần 100 vàng/ngày, sang ngày mới đổi tiếp, không ăn vào trần kiếm vàng', async()=>{
  const T = Date.UTC(2026, 11, 23, 12), w = freshWallet(T); w.chips = 1000000;
  const a = sellChips(w, 's50', T); if (!a.ok || w.gold !== 50 || w.chips !== 835000 || a.cap.sellLeft !== 50 || a.cap.goldLeft !== DAILY_CAP_GOLD) throw new Error(JSON.stringify(a));
  const b = sellChips(w, 's100', T); if (b.ok || w.gold !== 50 || w.chips !== 835000) throw new Error('quá trần');
  if (!sellChips(w, 's50', T).ok || sellChips(w, 's10', T).ok || w.gold !== 100) throw new Error('đúng trần');
  if (!sellChips(w, 's10', T + 864e5).ok || w.gold !== 110) throw new Error('ngày mới');
  w.chips = 32999; if (sellChips(w, 's10', T + 864e5).ok || sellChips(w, 'xx', T + 864e5).ok || w.chips !== 32999) throw new Error('thiếu chip');
  const r = await (await R('POST','/wallet',{op:'sell',id:'s10'},sessionTok)).json(); if (!r.ok || r.cap.sellLeft !== 90) throw new Error('đường /wallet');
});
await t('shop: mua món giá Chip trừ chip, món nổi bật giảm giá, mua bộ trừ đúng', async()=>{
  const ECO = (await import('../poker/core/economy.js')).default, T = Date.UTC(2026, 11, 22, 12);
  const w = freshWallet(T); w.chips = 100000; w.gold = 5000;
  const r1 = buyCosmetic(w, 'felt-moss', T); if (!r1.ok || w.chips !== 60000 || w.gold !== 5000) throw new Error('chip item');
  const f = ECO.featured('2026-12-22')[0], g0 = w.gold, r2 = buyCosmetic(w, f, T);
  if (!r2.ok || g0 - w.gold !== Math.round(ECO.item(f).gold * .8)) throw new Error('featured');
  const p = ECO.bundlePrice({ owned: {} }, 'b-night'), g1 = w.gold, r3 = buyBundle(w, 'b-night', [], T);
  if (!r3.ok || g1 - w.gold !== p.n) throw new Error('bundle');
  const g2 = w.gold, r4 = buyBundle(w, 'b-night', ['felt-onyx', 'back-ruby', 'chip-obsidian'], T);
  if (r4.ok || w.gold !== g2) throw new Error('bundle owned');
  w.chips = 10; const r5 = buyCosmetic(w, 'back-jade', T); if (r5.ok || w.chips !== 10) throw new Error('chip short');
});
await t('sổ đồ đã mua: mua lại không trừ lần hai, máy khác nhận đủ đồ, quà một lần', async()=>{
  const { takeGift } = await import('./src/wallet.js'), ECO = (await import('../poker/core/economy.js')).default, T = Date.UTC(2026, 11, 22, 12);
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

console.log(res.join('\n'));
if (fail) process.exit(1);
