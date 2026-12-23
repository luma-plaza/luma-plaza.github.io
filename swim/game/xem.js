/* LUMA SWIM — cho bạn bè xem ván đang bơi (kit/live.js). Máy người chơi gửi vị trí 10 lần/giây, đường và chướng ngại khi có thay đổi;
   máy người xem bơi tiếp giữa hai lần nhận cho mượt, không tự tính va chạm hay thưởng. */
import { S, R, $, fmt } from 'swim/chung';
import { guiCa, xemCa } from 'swim/dua';
import { overlay, updateHud, paintHearts, paintGoals, run } from 'swim/giao-dien';
const LV = window.LumaLive, BO = {rng: 1, rngS: 1, events: 1, obs: 1, turns: 1, segs: 1, decks: 1, buf: 1, kqXem: 1};
let ghe = '', evs = [];
export const phatSuKien = ev => { if (LV && LV.on) LV.ev(ev); };
const gon = o => { const r = {}; for (const k in o) { const v = o[k]; if (typeof v === 'number') r[k] = Math.round(v * 1000) / 1000; else if (typeof v !== 'function') r[k] = v; } return r; };
const ma = o => [o.row, o.lane, o.type, o.tier || 0, o.dyn ? '' : Math.round(o.z * 10)].join();
function snap(full) {
  const g = S.g; if (!g || S.mode === 'ready') return {st: 'ready'};
  const n = {}; for (const k in g) if (!BO[k] && typeof g[k] !== 'function') n[k] = typeof g[k] === 'number' ? Math.round(g[k] * 1000) / 1000 : g[k];
  if (g.man) { const m = g.man; n.man = {id: m.id, san: m.san, L: m.L, v: m.v, vung: m.vung, mt: m.mt, ruot: m.ruot}; }
  const d = {st: S.mode === 'play' ? 'play' : S.mode === 'over' || g.over ? 'over' : 'paused', sc: R.score(g), kq: S.mode === 'over' && g.kqXem || undefined, n};
  const dc = guiCa(); if (dc) d.ca = dc;
  const san = g.man || g.dua, ob = san ? g.obs.filter(o => o.z > g.dist - 9 && o.z < g.dist + 115 && !o.sot && !(o.hit && o.type === 'pearl')) : g.obs;      // đường dựng sẵn cả màn: chỉ gửi đoạn đang thấy
  const key = [san ? Math.floor(g.dist / 40) : g.obs.length, g.nextZ, g.turns.length, san ? ob.reduce((a, o) => a + (o.type === 'pearl' ? 0 : o.hit ? 1 : 0), 0) : g.obs.reduce((a, o) => a + (o.hit ? 1 : 0), 0)].join();
  if (full || key !== ghe) { ghe = key; d.obs = ob.map(gon); d.turns = g.turns; d.segs = g.segs; d.decks = g.decks; }
  else { const dyn = g.obs.filter(o => o.dyn && o.dyn !== 'neo' && o.go).map(gon); if (dyn.length) d.dyn = dyn; }
  return d;
}
let dich = null, lanCuoi = 0, v = 0;
function gop(ds) {                                             // giữ nguyên đối tượng cũ: phần vẽ gắn hình theo từng đối tượng
  const cu = new Map(S.g.obs.map(o => [ma(o), o]));
  return ds.map(o => { const c = cu.get(ma(o)); return c ? Object.assign(c, o) : o; });
}
function apply(d) {
  if (d.st === 'ready') { if (S.g) { S.g = null; dich = null; xemCa(null); S.manDon(); } return; }
  if (!S.g || d.n.dist < S.g.dist - 30) { if (!d.obs) return; S.g = R.newGame(); S.g.obs = []; Object.assign(S.g, d.n); if (d.obs) { S.g.turns = d.turns; S.g.segs = d.segs; S.g.decks = d.decks; } xemCa(null); S.manDon(); if (S.g.man) { S.dungMan(S.g.man); S.lastZone = S.g.man.vung; } paintGoals(); overlay(''); }
  const g = S.g, now = performance.now(), x = g.x, dist = g.dist;
  if (dich && now > lanCuoi) v += ((d.n.dist - dich.dist) / Math.max(.03, (now - lanCuoi) / 1000) - v) * (v ? .25 : 1);
  dich = d.n; lanCuoi = now; Object.assign(g, d.n);
  if (Math.abs(d.n.dist - dist) < 6) { g.x = x; g.dist = dist; }   // lệch ít thì trôi dần về đúng chỗ, không giật
  if (d.obs) { g.obs = gop(d.obs); g.turns = d.turns; g.segs = d.segs; g.decks = d.decks; }
  if (d.dyn) { const cu = new Map(g.obs.map(o => [ma(o), o])); d.dyn.forEach(o => { const c = cu.get(ma(o)); if (c) Object.assign(c, o); }); }
  S.mode = d.st === 'play' ? 'play' : 'paused'; if (d.st !== 'play') v = 0;
  if (d.ev) g.events = evs.concat(d.ev.filter(e => e.e !== 'over'));
  xemCa(d.ca); paintHearts(); updateHud(); if (g.man) paintGoals();
}
function troi(dt, suKien) {
  const g = S.g; if (!g || !dich || S.mode !== 'play') return;
  const tre = Math.min(.4, (performance.now() - lanCuoi) / 1000), e = 1 - Math.exp(-dt * 8);
  g.dist += v * dt; g.dist += (dich.dist + v * tre - g.dist) * e; g.x += (dich.x - g.x) * (1 - Math.exp(-dt * 16));
  g.t += dt; g.luot = Math.max(0, g.luot - dt); g.jumpT = Math.max(0, g.jumpT - dt); g.diveT = Math.max(0, g.diveT - dt); g.invul = Math.max(0, g.invul - dt); g.boostT = Math.max(0, g.boostT - dt);
  for (const o of g.obs) if (o.dyn === 'roll' && o.go) o.z -= (R.ROLL_V || 0) * dt; else if (o.dyn === 'neo') o.mx = R.neoX(o, g.t);
  if (g.man || g.dua) for (const o of g.obs) if (o.type === 'pearl' && !o.hit && (o.tier || 0) === g.tier && Math.abs(o.z - g.dist) < .7 && Math.abs(R.laneX(o.lane) - g.x) < R.LANE_W * .5) o.hit = true;      // ngọc biến mất ngay trên máy người xem, không cần gửi lại
  suKien();
}
if (LV) {
  LV.game({id: 'swim', rate: 10, label: () => S.g && S.mode !== 'ready' ? (S.g.daily ? 'Thử thách ngày' : S.g.practice ? 'Tập luyện' : S.g.man ? (S.g.man.san ? 'Săn ngọc' : 'Hành trình') : S.dua ? (S.dua.che === 'nr' ? 'Nước rút' : 'Đua cá') : '') : 'Màn chờ', snap, apply});
  if (LV.xem) S.xem = troi;
}
