#!/usr/bin/env node
/* Sinh 60 câu "Khay câu đố" của LUMA BONBON → bonbon/core/cau-do-data.js.
 * Chạy: node bonbon/tools/tao-cau-do.js         → ghi tệp + in bảng
 *       node bonbon/tools/tao-cau-do.js --xem   → chỉ in, không ghi
 * Cách làm: DỰNG NGƯỢC từ khay trống. Mỗi bước chèn thêm một nhóm viên (hàng 3, hai hàng 3, hàng có viên đặc biệt kèm
 * những viên nó sẽ xé, hoặc Cầu vồng/cặp đặc biệt) rồi đổi ngược một cặp; chỉ nhận khi đi xuôi đúng nước đó ra lại khay
 * trước. Nhờ vậy câu chắc chắn giải được trong N nước. Sau đó thử HẾT mọi nước để chắc không giải được trong N-1.
 * Câu "tạo viên đặc biệt": thêm phép ngược lấy một viên đặc biệt ra khỏi khay rồi chèn nhóm 4/L/5 sinh ra nó; chỉ nhận
 * khi MỌI lời giải ngắn nhất đều phải tạo viên đặc biệt rồi dùng nó ở nước sau.
 * Khay được cắt gọn (mép không có hàng/cột trống). Loại trùng tính cả dịch chuyển, lật ngang, đổi màu; hai câu đứng cạnh
 * nhau khác hình bàn và khác các nước giải. Câu 1 viết tay: hai nhóm rời nhau, đi nước nào trước cũng được.
 * Hạt giống cố định và giới hạn theo số nút (không theo giờ) → chạy lại ra y hệt. */
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../core/cau-do.js');
const M = require('../core/match3.js');
const {play, key, copyCells} = C._internal;
const I = M._internal;

const SEED = 20261223;
const NODE_LIMIT = 400000;          // mỗi lần giải; chạm giới hạn thì bỏ câu (không chứng minh được)
const SP_QUOTA = [0, 0, 8, 9, 10];  // số câu có viên đặc biệt đặt sẵn, theo khay
const BORN_QUOTA = [0, 0, 4, 6, 6]; // số câu phải tạo viên đặc biệt giữa ván, theo khay
const FIRST = ['01 23', '01 23', '10 32'];
const CHOICE = [12, 12, 16, 16, 16];   // mỗi câu gom chừng này ứng viên đạt rồi chọn một

const R = (s => () => {
  let t = (s = (s + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
});
let rnd;
const rint = n => Math.floor(rnd() * n);
const pick = a => a[rint(a.length)];

/* ---------- hình khay ---------- */
const S = {
  o44: ['....', '....', '....', '....'],
  o54: ['.....', '.....', '.....', '.....'],
  o45: ['....', '....', '....', '....', '....'],
  b55: [' ... ', '.....', '.....', '.....', ' ... '],
  o55: ['.....', '.....', '.....', '.....', '.....'],
  u55: ['.. ..', '.. ..', '.....', '.....', '.....'],
  o65: ['......', '......', '......', '......', '......'],
  b66: [' .... ', '......', '......', '......', '......', ' .... '],
  t65: ['  ..  ', ' .... ', '......', '......', '......'],
  h66: ['..  ..', '......', '......', '......', '......', '..  ..'],
  k56: ['.....', '.....', '.. ..', '.....', '.....', '.....'],
  o66: ['......', '......', '......', '......', '......', '......'],
  v66: ['......', '......', '......', '......', ' .... ', '  ..  '],
  w66: ['......', '......', '..  ..', '......', '......', '......']
};
const TRAYS = [
  {shapes: ['o44', 'o54', 'o45', 'b55'], colors: 3, ns: [2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3]},
  {shapes: ['o55', 'b55', 'u55', 'o54'], colors: 4, ns: [3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4]},
  {shapes: ['o55', 'b66', 't65', 'o65'], colors: 4, ns: [4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5]},
  {shapes: ['o65', 'h66', 'k56', 'b66'], colors: 4, ns: [5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6]},
  {shapes: ['o66', 'v66', 'w66', 'b66'], colors: 5, ns: [6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7]}
];

/* ---------- khay dạng cột (mỗi cột là chồng viên từ đáy lên) ---------- */
function frame(shape) {
  const H = shape.length, W = Math.max(...shape.map(r => r.length));
  const mask = shape.map(r => Array.from({length: W}, (_, x) => (r[x] || ' ') !== ' '));
  const ys = Array.from({length: W}, (_, x) => { const a = []; for (let y = H - 1; y >= 0; y--) if (mask[y][x]) a.push(y); return a; });
  return {W, H, mask, ys, size: ys.reduce((n, a) => n + a.length, 0)};
}
const emptyCells = f => Array.from({length: f.H}, () => Array(f.W).fill(null));
const game = (f, cells) => ({lv: {}, W: f.W, H: f.H, colors: M.MAX_COLORS, mask: f.mask, cells, cream: emptyCells(f).map(r => r.map(() => 0)), rs: 1, collected: {}, score: 0});

// Chèn thêm viên vào đúng các ô targets [[x, y, viên]] (viên cũ bị đẩy lên). Trả null nếu có viên sẽ lơ lửng hoặc tràn.
function insert(f, cells, targets) {
  const cols = f.ys.map((ys, x) => ys.map(y => cells[y][x]).filter(Boolean));
  for (const [x, y, p] of targets.slice().sort((a, b) => b[1] - a[1])) {
    const i = f.ys[x].indexOf(y);
    if (i < 0 || i > cols[x].length || cols[x].length >= f.ys[x].length) return null;
    cols[x].splice(i, 0, p);
  }
  const out = emptyCells(f);
  cols.forEach((col, x) => col.forEach((p, i) => { out[f.ys[x][i]][x] = Object.assign({}, p); }));
  return out;
}

const maskAt = (f, x, y) => x >= 0 && y >= 0 && x < f.W && y < f.H && f.mask[y][x];
function triple(f) {
  const h = rnd() < .5, x = rint(h ? Math.max(1, f.W - 2) : f.W), y = rint(h ? f.H : Math.max(1, f.H - 2));
  const at = [0, 1, 2].map(i => (h ? [x + i, y] : [x, y + i]));
  return at.every(([a, b]) => maskAt(f, a, b)) ? {h, at} : null;
}
const overlap = (a, b) => a.some(([x, y]) => b.some(([u, v]) => x === u && y === v));
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const P = c => I.piece(c);

/* Một phép dựng ngược. Trả {cells, move} với move đi xuôi từ cells ra lại B, hoặc null. */
function reverse(f, B, colors, kind) {
  const col = () => rint(colors);
  let targets = [], core, fixed = null;
  if (kind === 'plain') {
    const t = triple(f); if (!t) return null;
    const c = col();
    targets = t.at.map(([x, y]) => [x, y, P(c)]); core = t.at;
    if (rnd() < .25) {                                   // thêm viên lót: tạo dây chuyền khi rơi
      const x = rint(f.W), y = pick(f.ys[x] || [0]);
      if (y !== undefined && !overlap([[x, y]], core)) targets.push([x, y, P(col())]);
    }
  } else if (kind === 'double') {
    const t = triple(f), u = triple(f); if (!t || !u || overlap(t.at, u.at)) return null;
    const c = col(), d = (c + 1 + rint(colors - 1)) % colors;
    targets = [...t.at.map(([x, y]) => [x, y, P(c)]), ...u.at.map(([x, y]) => [x, y, P(d)])]; core = t.at;
  } else if (kind === 'special') {
    const t = triple(f); if (!t) return null;
    const c = col(), j = rint(3), s = pick(['h', 'v', 'b']), [sx, sy] = t.at[j];
    targets = t.at.map(([x, y], i) => [x, y, I.piece(c, i === j ? s : '')]); core = t.at;
    let area = [];
    if (s === 'h') for (let x = 0; x < f.W; x++) area.push([x, sy]);
    else if (s === 'v') for (let y = 0; y < f.H; y++) area.push([sx, y]);
    else for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) area.push([sx + dx, sy + dy]);
    area = area.filter(([x, y]) => maskAt(f, x, y) && !overlap([[x, y]], core));
    for (const [x, y] of area) if (rnd() < .7) targets.push([x, y, P(col())]);
  } else {                                               // Cầu vồng hoặc cặp đặc biệt: nước đi là đổi hai viên đó
    const x = rint(f.W), y = rint(f.H), [dx, dy] = pick(DIRS), a = [x, y], b = [x + dx, y + dy];
    if (!maskAt(f, ...a) || !maskAt(f, ...b)) return null;
    fixed = [a, b]; core = fixed;
    if (kind === 'rainbow') {
      const c = col();
      targets = [[...a, I.piece(-1, 'r')], [...b, P(c)]];
      for (let i = 2 + rint(3); i > 0; i--) {
        const u = rint(f.W), v = rint(f.H);
        if (maskAt(f, u, v) && !targets.some(([p, q]) => p === u && q === v)) targets.push([u, v, P(c)]);
      }
    } else {
      targets = [[...a, I.piece(col(), pick(['h', 'v', 'b']))], [...b, I.piece(col(), pick(['h', 'v', 'b']))]];
      for (let v = 0; v < f.H; v++) for (let u = 0; u < f.W; u++)
        if (maskAt(f, u, v) && (Math.abs(u - b[0]) <= 1 || Math.abs(v - b[1]) <= 1) && !overlap([[u, v]], core) && rnd() < .35) targets.push([u, v, P(col())]);
    }
  }
  const cells = insert(f, B, targets);
  if (!cells) return null;
  let a, b;
  if (fixed) [a, b] = fixed;
  else {                                                  // đổi ngược: một viên trong hàng với một viên ngoài hàng
    a = pick(core);
    const [dx, dy] = pick(DIRS); b = [a[0] + dx, a[1] + dy];
    if (!maskAt(f, ...b) || overlap([b], core) || !cells[b[1]][b[0]] || !cells[a[1]][a[0]]) return null;
    I.swapCells({cells}, a, b);
    if (rnd() < .5) [a, b] = [b, a];
  }
  return check(f, cells, B, a, b);
}
// Nước a→b đi xuôi từ cells phải hợp lệ và cho ra đúng B.
function check(f, cells, B, a, b) {
  const g = game(f, cells);
  if (M.findGroups(g).length || !I.trySwapValid(g, a, b)) return null;
  const t = game(f, copyCells(cells));
  play(t, a, b, null);
  return key(t) === key({W: f.W, H: f.H, cells: B}) ? {cells, move: {a, b}} : null;
}

/* ---------- cắt gọn mép ---------- */
function crop(f, cells) {
  const xs = [], ys = [];
  cells.forEach((r, y) => r.forEach((c, x) => { if (c) { xs.push(x); ys.push(y); } }));
  const x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, y0 = Math.min(...ys), y1 = Math.max(...ys) + 1;
  const shape = f.mask.slice(y0, y1).map(r => r.slice(x0, x1).map(m => (m ? '.' : ' ')).join(''));
  return {f: frame(shape), cells: cells.slice(y0, y1).map(r => r.slice(x0, x1))};
}

/* ---------- trùng: chuẩn hóa theo dịch chuyển, lật ngang và đổi màu ---------- */
function canon(cells) {
  const t = crop({mask: cells.map(r => r.map(() => true))}, cells).cells;
  const str = flip => {
    const map = new Map();
    return t.map(r => r.map((_, x) => {
      const c = r[flip ? r.length - 1 - x : x];
      if (!c) return '.';
      if (c.s === 'r') return '*';
      if (!map.has(c.c)) map.set(c.c, map.size);
      return String(map.get(c.c)) + c.s;
    }).join(',')).join('/');
  };
  const a = str(false), b = str(true);
  return a < b ? a : b;
}
const shapeOf = level => level.map.map(r => r.replace(/[^ ]/g, '#')).join('/');
// Các nước giải tính tương đối (bỏ vị trí trên bàn, chiều kéo và thứ tự).
function relative(sol) {
  const x0 = Math.min(...sol.flatMap(m => [m[0], m[2]])), y0 = Math.min(...sol.flatMap(m => [m[1], m[3]]));
  return sol.map(m => [[m[0] - x0, m[1] - y0].join(), [m[2] - x0, m[3] - y0].join()].sort().join('-')).sort().join(' ');
}

// Gần trùng: cùng hình, khác nhau dưới 4 ô (sau chuẩn hóa).
const near = (a, b) => {
  const x = a.split(/[,/]/), y = b.split(/[,/]/);
  if (x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i] && ++d >= 4) return false;
  return true;
};

/* Dựng ngược việc SINH viên đặc biệt: lấy một viên đặc biệt khỏi B, chèn nhóm ghép 4/L/5 sinh ra đúng viên đó. */
function reverseBorn(f, B, colors) {
  const have = [];
  B.forEach((r, y) => r.forEach((c, x) => { if (c && c.s) have.push([x, y, c]); }));
  if (!have.length) return null;
  const [x, y, p] = pick(have), c = p.c >= 0 ? p.c : rint(colors);
  const rowRun = n => { const x0 = x - rint(n); return Array.from({length: n}, (_, k) => [x0 + k, y]); };
  const colRun = n => Array.from({length: n}, (_, k) => [x, y - k]);       // viên sinh ra rơi xuống đáy nhóm (hàng y)
  let core;
  if (p.s === 'v') core = rowRun(4);
  else if (p.s === 'h') core = colRun(4);
  else if (p.s === 'r') core = rnd() < .5 ? rowRun(5) : colRun(5);
  else {                                                                   // L/T: một hàng 3 và một cột 3 chung một ô
    const row = rowRun(3), k = pick(row), up = rint(3);
    const col = [0, 1, 2].map(i => [k[0], k[1] + up - i]);
    core = [...row, ...col.filter(([u, v]) => u !== k[0] || v !== k[1])];
    if (Math.max(...core.filter(q => q[0] === x).map(q => q[1])) !== y) return null;
  }
  if (!core.every(([u, v]) => maskAt(f, u, v))) return null;
  const cols = f.ys.map((ys, u) => ys.map(v => B[v][u]).filter(Boolean));
  cols[x].splice(f.ys[x].indexOf(y), 1);
  const B0 = emptyCells(f);
  cols.forEach((col, u) => col.forEach((q, i) => { B0[f.ys[u][i]][u] = q; }));
  const cells = insert(f, B0, core.map(([u, v]) => [u, v, P(c)]));
  if (!cells) return null;
  let a = pick(core.filter(q => q[0] === x));
  const [dx, dy] = pick(DIRS);
  let b = [a[0] + dx, a[1] + dy];
  if (!maskAt(f, ...b) || overlap([b], core) || !cells[b[1]][b[0]] || !cells[a[1]][a[0]]) return null;
  I.swapCells({cells}, a, b);
  if (rnd() < .5) [a, b] = [b, a];
  return check(f, cells, B, a, b);
}

/* ---------- mọi lời giải ngắn nhất, và lời giải có tạo rồi dùng viên đặc biệt không ---------- */
// Mọi dãy n nước dọn sạch khay; null nếu nhiều quá 400 (coi như không kết luận được).
function allSolutions(level) {
  const fail = new Set(), out = [];
  const g = C.newGame(level);
  const walk = (depth, path) => {
    if (!C.left(g)) { out.push(path.slice()); return true; }
    if (!depth || out.length > 400) return false;
    const k = depth + key(g), cells = g.cells;
    if (fail.has(k)) return false;
    let any = false;
    for (const m of C.legalMoves(g)) {
      g.cells = copyCells(cells); g.collected = {};
      play(g, m.a, m.b, null);
      path.push([...m.a, ...m.b]);
      if (walk(depth - 1, path)) any = true;
      path.pop();
      g.cells = cells;
    }
    if (!any) fail.add(k);
    return any;
  };
  walk(level.n, []);
  return out.length > 400 ? null : out;
}
// Có viên đặc biệt nào sinh ra ở một nước và bị dùng (kích nổ hoặc kết hợp) ở một nước SAU đó không.
function makesAndUses(level, sol) {
  const g = C.newGame(level), born = new Set();
  let used = false;
  for (const m of sol) {
    const specials = () => g.cells.flat().filter(c => c && c.s);
    const before = new Set(specials());
    C.swap(g, [m[0], m[1]], [m[2], m[3]]);
    const now = new Set(specials());
    for (const c of born) if (!now.has(c)) used = true;
    for (const c of now) if (!before.has(c)) born.add(c);
  }
  return used;
}

/* ---------- nước đầu có hiển nhiên không ---------- */
function openings(f, cells, n, st) {
  const g = game(f, cells), total = C.left(g), out = [];
  for (const m of C.legalMoves(g)) {
    const t = game(f, copyCells(cells));
    play(t, m.a, m.b, null);
    const win = C.solve(t, n - 1, st) !== null;
    if (st.cut) return null;
    out.push({gain: total - C.left(t), win});
  }
  return out;
}
function tooObvious(tray, list) {
  const wins = list.filter(o => o.win), max = Math.max(...list.map(o => o.gain));
  if (tray === 1) return list.length < 3 || wins.length === list.length;
  if (list.length < 4) return true;
  const greedy = list.filter(o => o.gain === max);
  if (greedy.length === 1 && greedy[0].win) return true;             // nước "ăn nhiều nhất" lại là nước đúng
  return tray >= 3 && wins.length / list.length > .5;
}

// Điểm khó: ít nước đầu đúng, nhiều nước để chọn. Khay 1 chọn câu dễ nhất; các khay sau chọn câu khó nhất.
const hard = (list) => (1 - list.filter(o => o.win).length / list.length) + Math.min(list.length, 12) / 24;

/* ---------- một câu ---------- */
function build(f, spec, n, wantSp, wantBorn) {
  let B = emptyCells(f);
  // bước dựng ngược nào sinh viên đặc biệt (dựng ngược sau = đi xuôi trước): sau bước 1 là bước đặt viên sẽ dùng
  const bornAt = wantBorn ? 2 + rint(n - 2) : -1;
  for (let step = 0; step < n; step++) {
    let got = null;
    for (let tries = 0; tries < (step === bornAt ? 4000 : 1500) && !got; tries++) {
      if (step === bornAt) { got = reverseBorn(f, B, spec.colors); continue; }
      let kind = step === 0 ? 'double' : 'plain';
      if (wantBorn && step === 1) kind = spec.tray >= 4 && rnd() < .15 ? 'rainbow' : 'special';
      else if (wantSp && rnd() < (step < 2 ? .5 : .25)) kind = spec.tray >= 4 && rnd() < .3 ? (rnd() < .6 ? 'rainbow' : 'pair') : 'special';
      got = reverse(f, B, spec.colors, kind);
    }
    if (!got) return null;
    B = got.cells;
  }
  return B;
}

function toLevel(f, cells, tray, n, sol) {
  const map = [], sp = [];
  for (let y = 0; y < f.H; y++) {
    let row = '';
    for (let x = 0; x < f.W; x++) {
      const c = cells[y][x];
      row += !f.mask[y][x] ? ' ' : !c ? '.' : c.s === 'r' ? '*' : String(c.c);
      if (c && c.s && c.s !== 'r') sp.push([x, y, c.s]);
    }
    map.push(row);
  }
  return {tray, n, map, sp, sol: sol.map(m => [...m.a, ...m.b])};
}

const spread = (i, quota) => Math.floor((i + 1) * quota / 12) > Math.floor(i * quota / 12);

function make() {
  const all = [], seen = [], stats = {tried: 0, short: 0, cut: 0, obvious: 0, dup: 0, born: 0};
  const clash = (level, can) => {
    const last = all[all.length - 1];
    return seen.some(o => o === can || near(o, can)) || (last && (shapeOf(last) === shapeOf(level) || relative(last.sol) === relative(level.sol)));
  };
  const add = (tray, i, level, can, info) => {
    seen.push(can);
    all.push(Object.assign({id: 'k' + tray + '-' + String(i + 1).padStart(2, '0')}, level, {_info: info}));
  };
  TRAYS.forEach((T, ti) => {
    const tray = ti + 1, spec = Object.assign({tray}, T);
    T.ns.forEach((n, i) => {
      if (tray === 1 && i === 0) {                     // câu mở đầu viết tay
        const level = {tray, n, map: FIRST, sp: [], sol: [[0, 2, 1, 2], [3, 2, 4, 2]]};
        add(tray, i, level, canon(C.newGame(level).cells), {firsts: 2, wins: 2, candies: 12, attempt: 0});
        return;
      }
      rnd = R(SEED + tray * 1000 + i);                 // mỗi câu một dãy riêng
      const name = T.shapes[i % T.shapes.length], wantBorn = spread(i, BORN_QUOTA[ti]);
      const wantSp = !wantBorn && spread(i, SP_QUOTA[ti]);
      const want = wantBorn ? 4 : CHOICE[ti];
      let best = null, found = 0;
      for (let attempt = 0; found < want && !(best && attempt > (wantBorn ? 3000 : 4000)); attempt++) {
        if (attempt > 60000) throw new Error('Không sinh được khay ' + tray + ' câu ' + (i + 1) + ' (' + JSON.stringify(stats) + ')');
        // hình được giao trước; bí quá lâu (hoặc hình không xếp nổi nhóm 4) thì xoay sang hình khác của khay
        const shape = T.shapes[(T.shapes.indexOf(name) + Math.floor(attempt / 6000)) % T.shapes.length];
        const full = frame(S[shape]), raw = build(full, spec, n, wantSp, wantBorn);
        if (!raw) continue;
        const {f, cells} = crop(full, raw);
        const specials = cells.flat().filter(c => c && c.s).length;
        if (wantBorn ? false : wantSp ? !specials : specials) continue;
        const colorsUsed = new Set(cells.flat().filter(c => c && c.c >= 0).map(c => c.c)).size;
        if (colorsUsed < Math.min(spec.colors, n)) continue;
        stats.tried++;
        const can = canon(cells);
        if (seen.some(o => o === can || near(o, can))) { stats.dup++; continue; }
        const st = C.newSearch(NODE_LIMIT), g = game(f, cells);
        const quick = C.solve(g, n - 1, st);
        if (st.cut) { stats.cut++; continue; }
        if (quick) { stats.short++; continue; }
        const st2 = C.newSearch(NODE_LIMIT * 2);
        st2.fail = st.fail;
        const list = openings(f, cells, n, st2);
        if (!list) { stats.cut++; continue; }
        if (tooObvious(tray, list)) { stats.obvious++; continue; }
        const sol = C.solve(g, n, C.newSearch()).map(m => [...m.a, ...m.b]);
        const level = toLevel(f, cells, tray, n, sol.map(m => ({a: [m[0], m[1]], b: [m[2], m[3]]})));
        if (clash(level, can)) { stats.dup++; continue; }
        if (wantBorn) {
          const sols = allSolutions(level);
          if (!sols || !sols.every(s => makesAndUses(level, s))) { stats.born++; continue; }
        }
        found++;
        const score = (tray === 1 ? -1 : 1) * hard(list);
        if (!best || score > best.score) best = {score, can, level, list, attempt, candies: C.left(g)};
      }
      add(tray, i, best.level, best.can, {firsts: best.list.length, wins: best.list.filter(o => o.win).length, candies: best.candies, attempt: best.attempt, born: wantBorn});
    });
  });
  return {all, stats};
}

function write(all) {
  const line = l => {
    const {id, tray, n, map, sp, sol} = l;
    return '    ' + JSON.stringify({id, tray, n, map, sp, sol});
  };
  const out = '/* TỆP SINH TỰ ĐỘNG bởi bonbon/tools/tao-cau-do.js — đừng sửa tay. Định dạng câu: đầu tệp core/cau-do.js. */\n' +
    '(function (root, factory) {\n' +
    '  if (typeof module === \'object\' && module.exports) module.exports = factory();\n' +
    '  else root.BONBON_CAUDO_DATA = factory();\n' +
    '})(this, function () {\n' +
    '  return [\n' + all.map(line).join(',\n') + '\n  ];\n' +
    '});\n';
  fs.writeFileSync(path.join(__dirname, '../core/cau-do-data.js'), out);
}

if (require.main === module) {
  const t0 = Date.now();
  const {all, stats} = make();
  for (const l of all) console.log(l.id, 'N=' + l.n, (l.map[0].length + 'x' + l.map.length), 'viên', String(l._info.candies).padStart(2), 'nước đầu đúng', l._info.wins + '/' + l._info.firsts, l.sp.length || l.map.join('').includes('*') ? 'đặc biệt' : '', l._info.born ? 'TẠO' : '');
  console.log('Đã xét', JSON.stringify(stats), '·', ((Date.now() - t0) / 1000).toFixed(1) + ' giây');
  if (!process.argv.includes('--xem')) write(all);
}
module.exports = {make, canon, shapeOf, relative, allSolutions, makesAndUses};
