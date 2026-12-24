/* LUMA POKER — lõi ví trên máy chủ (thuần logic, không đụng API Cloudflare: test được bằng Node).
 * Giữ {chips, gold} gắn tài khoản Google trong Durable Object VAULT. Một ví chung cho offline và online.
 *  - Thu nhập máy khách báo lên (chơi offline, nhiệm vụ, két chip, mini-game, điểm danh) có TRẦN MỖI NGÀY:
 *    DAILY_CAP_CHIPS / DAILY_CAP_GOLD. Chi tiêu âm luôn được trừ (không âm dưới 0).
 *  - Các thao tác máy chủ tự xác minh (đổi vàng→chip, đổi chip→vàng có trần riêng ECO.SELL_DAY, mua trang trí, mua AI Tool VIP, mua vào / mua thêm /
 *    trả chip bàn thường online, phí và thưởng Sit & Go online) KHÔNG tính vào trần offline.
 *  - Lần đầu đăng nhập: nhận số dư khách trên máy tối đa SEED_MAX_CHIPS / SEED_MAX_GOLD để không mất tiến trình cũ.
 *  - HAI APP (24/12/2026, docs/KE-HOACH-TACH-APP.md): LUMA World chỉ đụng Vàng, LUMA CARD chỉ đụng Chip, không đổi qua lại.
 *    Máy khách mới gửi kèm app: 'world' | 'card'; không có app là bản cũ, nhận cả hai loại. sG, sC: đã nhận số dư khách của Vàng, của Chip chưa.
 */
import ECO from '../../chung/core/economy.js';
import AI from '../../card/core/aitool.js';
import SK from '../../card/core/sukien.js';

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
  if (w.seeded && !w.sG && !w.sC) w.sG = w.sC = 1;                 // ví có từ trước khi tách hai app
  if (!w.holds || typeof w.holds !== 'object') w.holds = {};
  if (!w.own || typeof w.own !== 'object') w.own = {};            // sổ đồ đã mua: có từ 22/12/2026, đồ mua trước đó không nằm trong sổ
  const d = utcDay(now);
  if (w.day !== d) { w.day = d; w.capChips = 0; w.capGold = 0; }
  w.capChips = Math.max(0, Math.floor(Number(w.capChips) || 0));
  w.capGold = Math.max(0, Math.floor(Number(w.capGold) || 0));
  return w;
}

// đánh dấu đã nhận số dư khách. seeded giữ lại cho máy khách cũ: chỉ đúng khi đã nhận cả hai loại
const nhan = (w, k) => { w[k] = 1; w.seeded = !!(w.sG && w.sC); };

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
      sellLeft: 0                                                  // bản cũ còn hiện bảng đổi: báo hết lượt
    },
    holds: w.holds,
    seeded: !!(w.sG && w.sC),
    sG: w.sG ? 1 : 0,
    sC: w.sC ? 1 : 0,
    own: Object.keys(w.own),
    gift: w.gift ? 1 : 0,
    t: w.t || now
  };
}

export function syncDelta(w, body = {}, now = Date.now()) {
  normWallet(w, now);
  const coC = body.app !== 'world', coG = body.app !== 'card';      // app này được đụng loại tiền nào
  const so = v => v != null && Number.isFinite(Number(v)) ? Math.max(0, Math.floor(Number(v))) : null;
  const moiC = coC && !w.sC, moiG = coG && !w.sG;
  if (moiC) { const n = so(body.seedChips); if (n !== null) w.chips = Math.min(SEED_MAX_CHIPS, n); nhan(w, 'sC'); }
  if (moiG) { const n = so(body.seedGold); if (n !== null) w.gold = Math.min(SEED_MAX_GOLD, n); nhan(w, 'sG'); }
  const dc = coC && !moiC ? Math.trunc(Number(body.dChips) || 0) : 0;
  const dg = coG && !moiG ? Math.trunc(Number(body.dGold) || 0) : 0;
  let cappedChips = 0, cappedGold = 0;
  if (dc > 0) {
    const allow = Math.min(dc, Math.max(0, DAILY_CAP_CHIPS - w.capChips));
    w.chips += allow; w.capChips += allow; cappedChips = dc - allow;
  } else if (dc < 0) {
    const mat = Math.min(w.chips, -dc); w.chips -= mat; w.capChips = Math.max(0, w.capChips - mat);      // trần tính trên lãi ròng trong ngày: thua rồi thắng lại không bị trần nuốt; chỉ trả lại đúng số thật sự đã mất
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

// app 'card': mọi món trả bằng Chip; World (và bản cũ): đồ Plaza trả bằng Vàng
export function buyCosmetic(w, id, now = Date.now(), app = '') {
  normWallet(w, now);
  const item = ECO.item(id);
  if (!item) return { ok: false, err: 'Không có món này', ...walletView(w, now) };
  if (w.own[id]) return { ok: true, item, had: true, ...walletView(w, now) };       // đã mua rồi (máy khác, hoặc gửi lại vì rớt mạng): không trừ lần hai
  if (item.cho) return { ok: false, err: 'Món này chưa bán', ...walletView(w, now) };
  if (!item.chips && item.gold < 0) return { ok: false, err: 'Chỉ mở được bằng thành tích', ...walletView(w, now) };
  const p = ECO.price(id, utcDay(now), app);            // giá theo tầng, món nổi bật hôm nay (ngày UTC) được giảm
  if (!(p.n > 0)) return { ok: true, item, ...walletView(w, now) };
  if (p.cur === 'chips') {
    if (w.chips < p.n) return { ok: false, err: 'Thiếu ' + (p.n - w.chips) + ' chip', ...walletView(w, now) };
    w.chips -= p.n; nhan(w, 'sC');
  } else {
    if (w.gold < p.n) return { ok: false, err: 'Thiếu ' + (p.n - w.gold) + ' vàng', ...walletView(w, now) };
    w.gold -= p.n; nhan(w, 'sG');
  }
  w.own[id] = 1; w.t = now;
  return { ok: true, item, paid: p, ...walletView(w, now) };
}

// bộ trọn gói: máy khách gửi kèm danh sách món đã có (owned) để không tính lại; máy chủ tự tính giá từ lõi chung
export function buyBundle(w, id, owned, now = Date.now(), app = '') {
  normWallet(w, now);
  const b = ECO.bundle(id); if (!b) return { ok: false, err: 'Không có bộ này', ...walletView(w, now) };
  if (!ECO.bundleReady(b)) return { ok: false, err: 'Bộ này chưa bán', ...walletView(w, now) };
  const have = {}; b.items.forEach(k => { if (w.own[k]) have[k] = 1; }); (Array.isArray(owned) ? owned : []).forEach(k => { if (b.items.includes(k)) have[k] = 1; });
  const p = ECO.bundlePrice({ owned: have }, id, utcDay(now), app);
  if (!p.left) return { ok: false, err: 'Đã có cả bộ', ...walletView(w, now) };
  const loai = p.cur === 'chips' ? 'chips' : 'gold';
  if (w[loai] < p.n) return { ok: false, err: loai === 'chips' ? 'Thiếu ' + (p.n - w.chips) + ' chip' : 'Thiếu ' + (p.n - w.gold) + ' vàng', ...walletView(w, now) };
  w[loai] -= p.n; nhan(w, loai === 'chips' ? 'sC' : 'sG'); b.items.forEach(k => { w.own[k] = 1; }); w.t = now;
  return { ok: true, bundle: b, paid: p, ...walletView(w, now) };
}

// quà ghé Shop Plaza lần đầu: một thẻ tên tầng Thường, mỗi tài khoản một lần
export function takeGift(w, id, now = Date.now()) {
  normWallet(w, now);
  const s = { gift: w.gift, owned: w.own }, e = ECO.gift(s, id);
  if (e) return { ok: false, err: e, ...walletView(w, now) };
  w.gift = 1; w.t = now;
  return { ok: true, item: ECO.item(id), ...walletView(w, now) };
}

export function buyVip(w, id, now = Date.now()) {
  normWallet(w, now);
  const plan = AI.PLANS.find(x => x.id === id);
  if (!plan) return { ok: false, err: 'Không có gói VIP này', ...walletView(w, now) };
  if (w.chips < plan.chips) return { ok: false, err: 'Thiếu ' + (plan.chips - w.chips) + ' chip', ...walletView(w, now) };
  w.chips -= plan.chips; nhan(w, 'sC'); w.t = now;
  return { ok: true, plan, ...walletView(w, now) };
}

// thưởng Rank hằng tuần: items [{wk, chips, gold}]. Mỗi tuần chỉ cộng một lần (w.rkw = tuần cuối đã cộng), không tính vào trần ngày.
export function grantRank(w, items, now = Date.now()) {
  normWallet(w, now);
  let last = w.rkw || '';
  for (const x of (Array.isArray(items) ? items : []).slice().sort((a, b) => a.wk < b.wk ? -1 : 1)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(x.wk) || x.wk <= last) continue;
    const n = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
    w.chips += n(x.chips, 5e6) + n(x.gold, 200) * ECO.GOLD_CHIPS; last = x.wk; nhan(w, 'sC');     // tuần chốt trước khi tách app còn ghi Vàng: quy ra Chip
  }
  w.rkw = last; w.t = now;
  return { ok: true, ...walletView(w, now) };
}

/* sự kiện theo ngày lễ (card/core/sukien.js). so: {ng, nhan} máy khách đang giữ, gộp vào sổ máy chủ (lấy số lớn hơn từng ô).
 * lay: nhận mọi mốc đã đủ dấu. Mỗi mốc mỗi tài khoản một lần, Chip cộng ở đây, không tính vào trần ngày. Trả sk: sổ sau khi gộp. */
export function suKien(w, { id, so, lay } = {}, now = Date.now()) {
  normWallet(w, now);
  const e = SK.lay(String(id || ''));
  if (!e || !e.moc) return { ok: false, err: 'Không có sự kiện này', ...walletView(w, now) };
  SK.gop(w, e, so, now);
  const q = lay ? SK.nhan(w, e, now) : { chips: 0, mon: [], n: 0 };
  if (q.chips) { w.chips += q.chips; nhan(w, 'sC'); }
  const s = SK.soCua(w, e); if (s.nhan[e.moc.length - 1]) e.mon.forEach(k => { w.own[k] = 1; });
  w.t = now;
  return { ok: true, ...walletView(w, now), qua: q, sk: s };
}

export function holdChips(w, { code, amt, mode } = {}, now = Date.now()) {
  normWallet(w, now);
  const n = Math.floor(Number(amt) || 0);
  const c = String(code || '').slice(0, 12);
  if (!(n > 0) || !c) return { ok: false, err: 'Số chip không hợp lệ', ...walletView(w, now) };
  if (w.chips < n) return { ok: false, err: 'Ví trên máy chủ không đủ chip.', ...walletView(w, now) };
  w.chips -= n; nhan(w, 'sC');
  const prev = w.holds[c];
  w.holds[c] = { amt: (prev ? prev.amt : 0) + n, mode: mode === 'sng' ? 'sng' : 'cash', at: now };
  w.t = now;
  return { ok: true, ...walletView(w, now) };
}

// rid: mã lệnh trả (bàn gửi lại khi lỗi mạng) — trả trùng mã thì bỏ qua, không cộng 2 lần.
// part: chỉ trả lại một phần đã giữ (vd. giữ trùng do 2 kết nối cùng lúc), không xóa cả mục giữ của bàn.
export function releaseChips(w, { code, amt, rid, part } = {}, now = Date.now()) {
  normWallet(w, now);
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
