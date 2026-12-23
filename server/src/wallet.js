/* LUMA POKER — lõi ví trên máy chủ (thuần logic, không đụng API Cloudflare: test được bằng Node).
 * Giữ {chips, gold} gắn tài khoản Google trong Durable Object VAULT. Một ví chung cho offline và online.
 *  - Thu nhập máy khách báo lên (chơi offline, nhiệm vụ, két chip, mini-game, điểm danh) có TRẦN MỖI NGÀY:
 *    DAILY_CAP_CHIPS / DAILY_CAP_GOLD. Chi tiêu âm luôn được trừ (không âm dưới 0).
 *  - Các thao tác máy chủ tự xác minh (đổi vàng→chip, đổi chip→vàng có trần riêng ECO.SELL_DAY, mua trang trí, mua AI Tool VIP, mua vào / mua thêm /
 *    trả chip bàn thường online, phí và thưởng Sit & Go online) KHÔNG tính vào trần offline.
 *  - Lần đầu đăng nhập (chưa seeded): nhận số dư khách trên máy tối đa SEED_MAX_CHIPS / SEED_MAX_GOLD để không mất tiến trình cũ.
 */
import ECO from '../../poker/core/economy.js';
import AI from '../../poker/core/aitool.js';

export const START_CHIPS = ECO.START_CHIPS;
export const DAILY_CAP_CHIPS = 100000000;
export const DAILY_CAP_GOLD = 1000;
export const SEED_MAX_CHIPS = 100000000;
export const SEED_MAX_GOLD = 1000;

export const utcDay = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);

export function freshWallet(now = Date.now()) {
  return { v: 1, chips: START_CHIPS, gold: 0, day: utcDay(now), capChips: 0, capGold: 0, holds: {}, seeded: false, t: now };
}

export function normWallet(w, now = Date.now()) {
  if (!w || typeof w !== 'object') return freshWallet(now);
  if (typeof w.chips !== 'number' || !Number.isFinite(w.chips) || w.chips < 0) w.chips = START_CHIPS;
  if (typeof w.gold !== 'number' || !Number.isFinite(w.gold) || w.gold < 0) w.gold = 0;
  w.chips = Math.floor(w.chips); w.gold = Math.floor(w.gold);
  if (!w.holds || typeof w.holds !== 'object') w.holds = {};
  if (!w.own || typeof w.own !== 'object') w.own = {};            // sổ đồ đã mua: có từ 22/12/2026, đồ mua trước đó không nằm trong sổ
  const d = utcDay(now);
  if (w.day !== d) { w.day = d; w.capChips = 0; w.capGold = 0; w.sold = 0; }
  w.sold = Math.max(0, Math.floor(Number(w.sold) || 0));          // Vàng đã đổi từ Chip hôm nay
  w.capChips = Math.max(0, Math.floor(Number(w.capChips) || 0));
  w.capGold = Math.max(0, Math.floor(Number(w.capGold) || 0));
  return w;
}

export function walletView(w, now = Date.now()) {
  normWallet(w, now);
  return {
    chips: w.chips,
    gold: w.gold,
    cap: {
      day: w.day,
      chipsLeft: Math.max(0, DAILY_CAP_CHIPS - w.capChips),
      goldLeft: Math.max(0, DAILY_CAP_GOLD - w.capGold),
      maxChips: DAILY_CAP_CHIPS,
      maxGold: DAILY_CAP_GOLD,
      sellLeft: Math.max(0, ECO.SELL_DAY - w.sold)
    },
    holds: w.holds,
    seeded: !!w.seeded,
    own: Object.keys(w.own),
    gift: w.gift ? 1 : 0,
    t: w.t || now
  };
}

export function syncDelta(w, body = {}, now = Date.now()) {
  normWallet(w, now);
  if (!w.seeded) {
    if (body.seedChips != null && Number.isFinite(Number(body.seedChips))) {
      w.chips = Math.max(0, Math.min(SEED_MAX_CHIPS, Math.floor(Number(body.seedChips))));
    }
    if (body.seedGold != null && Number.isFinite(Number(body.seedGold))) {
      w.gold = Math.max(0, Math.min(SEED_MAX_GOLD, Math.floor(Number(body.seedGold))));
    }
    w.seeded = true;
    w.t = now;
    return { ok: true, ...walletView(w, now), capped: { chips: 0, gold: 0 } };
  }
  const dc = Math.trunc(Number(body.dChips) || 0);
  const dg = Math.trunc(Number(body.dGold) || 0);
  let cappedChips = 0, cappedGold = 0;
  if (dc > 0) {
    const allow = Math.min(dc, Math.max(0, DAILY_CAP_CHIPS - w.capChips));
    w.chips += allow; w.capChips += allow; cappedChips = dc - allow;
  } else if (dc < 0) {
    w.chips = Math.max(0, w.chips + dc);
  }
  if (dg > 0) {
    const allow = Math.min(dg, Math.max(0, DAILY_CAP_GOLD - w.capGold));
    w.gold += allow; w.capGold += allow; cappedGold = dg - allow;
  } else if (dg < 0) {
    w.gold = Math.max(0, w.gold + dg);
  }
  w.t = now;
  return { ok: true, ...walletView(w, now), capped: { chips: cappedChips, gold: cappedGold } };
}

export function exchangeGold(w, id, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  const pack = ECO.EXCHANGE.find(x => x.id === id);
  if (!pack) return { ok: false, err: 'Không có gói này', ...walletView(w, now) };
  if (w.gold < pack.gold) return { ok: false, err: 'Thiếu ' + (pack.gold - w.gold) + ' vàng', ...walletView(w, now) };
  w.gold -= pack.gold; w.chips += pack.chips; w.t = now;
  return { ok: true, pack, ...walletView(w, now) };
}

export function sellChips(w, id, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  const pack = ECO.SELL.find(x => x.id === id), err = ECO.sellChips(w, id, w.sold);
  if (err) return { ok: false, err, ...walletView(w, now) };
  w.sold += pack.gold; w.t = now;
  return { ok: true, pack, ...walletView(w, now) };
}

export function buyCosmetic(w, id, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  const item = ECO.item(id);
  if (!item) return { ok: false, err: 'Không có món này', ...walletView(w, now) };
  if (w.own[id]) return { ok: true, item, had: true, ...walletView(w, now) };       // đã mua rồi (máy khác, hoặc gửi lại vì rớt mạng): không trừ lần hai
  if (item.cho) return { ok: false, err: 'Món này chưa bán', ...walletView(w, now) };
  if (!item.chips && item.gold < 0) return { ok: false, err: 'Chỉ mở được bằng thành tích', ...walletView(w, now) };
  const p = ECO.price(id, utcDay(now));            // giá theo tầng, món nổi bật hôm nay (ngày UTC) được giảm
  if (!(p.n > 0)) return { ok: true, item, ...walletView(w, now) };
  if (p.cur === 'chips') {
    if (w.chips < p.n) return { ok: false, err: 'Thiếu ' + (p.n - w.chips) + ' chip', ...walletView(w, now) };
    w.chips -= p.n;
  } else {
    if (w.gold < p.n) return { ok: false, err: 'Thiếu ' + (p.n - w.gold) + ' vàng', ...walletView(w, now) };
    w.gold -= p.n;
  }
  w.own[id] = 1; w.t = now;
  return { ok: true, item, paid: p, ...walletView(w, now) };
}

// bộ trọn gói: máy khách gửi kèm danh sách món đã có (owned) để không tính lại; máy chủ tự tính giá từ lõi chung
export function buyBundle(w, id, owned, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  const b = ECO.bundle(id); if (!b) return { ok: false, err: 'Không có bộ này', ...walletView(w, now) };
  if (!ECO.bundleReady(b)) return { ok: false, err: 'Bộ này chưa bán', ...walletView(w, now) };
  const have = {}; b.items.forEach(k => { if (w.own[k]) have[k] = 1; }); (Array.isArray(owned) ? owned : []).forEach(k => { if (b.items.includes(k)) have[k] = 1; });
  const p = ECO.bundlePrice({ owned: have }, id, utcDay(now));
  if (!p.left) return { ok: false, err: 'Đã có cả bộ', ...walletView(w, now) };
  if (w.gold < p.n) return { ok: false, err: 'Thiếu ' + (p.n - w.gold) + ' vàng', ...walletView(w, now) };
  w.gold -= p.n; b.items.forEach(k => { w.own[k] = 1; }); w.t = now;
  return { ok: true, bundle: b, paid: p, ...walletView(w, now) };
}

// quà ghé Shop Plaza lần đầu: một thẻ tên tầng Thường, mỗi tài khoản một lần
export function takeGift(w, id, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  const s = { gift: w.gift, owned: w.own }, e = ECO.gift(s, id);
  if (e) return { ok: false, err: e, ...walletView(w, now) };
  w.gift = 1; w.t = now;
  return { ok: true, item: ECO.item(id), ...walletView(w, now) };
}

export function buyVip(w, id, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  const plan = AI.PLANS.find(x => x.id === id);
  if (!plan) return { ok: false, err: 'Không có gói VIP này', ...walletView(w, now) };
  if (w.gold < plan.gold) return { ok: false, err: 'Thiếu ' + (plan.gold - w.gold) + ' vàng', ...walletView(w, now) };
  w.gold -= plan.gold; w.t = now;
  return { ok: true, plan, ...walletView(w, now) };
}

// thưởng Rank hằng tuần: items [{wk, chips, gold}]. Mỗi tuần chỉ cộng một lần (w.rkw = tuần cuối đã cộng), không tính vào trần ngày.
export function grantRank(w, items, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  let last = w.rkw || '';
  for (const x of (Array.isArray(items) ? items : []).slice().sort((a, b) => a.wk < b.wk ? -1 : 1)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(x.wk) || x.wk <= last) continue;
    w.chips += Math.max(0, Math.min(5e6, Math.floor(Number(x.chips) || 0))); w.gold += Math.max(0, Math.min(200, Math.floor(Number(x.gold) || 0))); last = x.wk;
  }
  w.rkw = last; w.t = now;
  return { ok: true, ...walletView(w, now) };
}

export function holdChips(w, { code, amt, mode } = {}, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  const n = Math.floor(Number(amt) || 0);
  const c = String(code || '').slice(0, 12);
  if (!(n > 0) || !c) return { ok: false, err: 'Số chip không hợp lệ', ...walletView(w, now) };
  if (w.chips < n) return { ok: false, err: 'Ví trên máy chủ không đủ chip.', ...walletView(w, now) };
  w.chips -= n;
  const prev = w.holds[c];
  w.holds[c] = { amt: (prev ? prev.amt : 0) + n, mode: mode === 'sng' ? 'sng' : 'cash', at: now };
  w.t = now;
  return { ok: true, ...walletView(w, now) };
}

// rid: mã lệnh trả (bàn gửi lại khi lỗi mạng) — trả trùng mã thì bỏ qua, không cộng 2 lần.
// part: chỉ trả lại một phần đã giữ (vd. giữ trùng do 2 kết nối cùng lúc), không xóa cả mục giữ của bàn.
export function releaseChips(w, { code, amt, rid, part } = {}, now = Date.now()) {
  normWallet(w, now); w.seeded = true;
  const n = Math.max(0, Math.floor(Number(amt) || 0));
  const c = String(code || '').slice(0, 12);
  const r = String(rid || '').slice(0, 32);
  if (!Array.isArray(w.rids)) w.rids = [];
  if (r && w.rids.includes(r)) return { ok: true, dup: true, ...walletView(w, now) };
  if (r) { w.rids.push(r); if (w.rids.length > 64) w.rids.splice(0, w.rids.length - 64); }
  if (c && part && w.holds[c]) { w.holds[c].amt -= n; if (!(w.holds[c].amt > 0)) delete w.holds[c]; }
  else if (c) delete w.holds[c];
  if (n > 0) w.chips += n;
  w.t = now;
  return { ok: true, ...walletView(w, now) };
}
