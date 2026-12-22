#!/usr/bin/env node
/* Sinh 60 câu "Khay câu đố" của LUMA BONBON → bonbon/core/cau-do-data.js.
 * Chạy: node bonbon/tools/tao-cau-do.js         → ghi tệp + in bảng
 *       node bonbon/tools/tao-cau-do.js --xem   → chỉ in, không ghi
 * Cách làm: DỰNG NGƯỢC từ khay trống. Mỗi bước chèn thêm một nhóm viên (hàng 3, hai hàng 3, hàng có viên đặc biệt kèm
 * những viên nó sẽ xé, hoặc Cầu vồng/cặp đặc biệt) rồi đổi ngược một cặp; chỉ nhận khi đi xuôi đúng nước đó ra lại khay
 * trước. Nhờ vậy câu chắc chắn giải được trong N nước. Sau đó thử HẾT mọi nước để chắc không giải được trong N-1.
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
  const g = game(f, cells);
  if (M.findGroups(g).length || !I.trySwapValid(g, a, b)) return null;
  const t = game(f, copyCells(cells));
  play(t, a, b, null);
  return key(t) === key({W: f.W, H: f.H, cells: B}) ? {cells, move: {a, b}} : null;
}

/* ---------- trùng: chuẩn hóa theo lật ngang và đổi màu ---------- */
function canon(cells, mask) {
  const str = flip => {
    const map = new Map();
    return cells.map((r, y) => {
      const xs = r.map((_, x) => (flip ? r.length - 1 - x : x));
      return xs.map(x => {
        const c = r[x];
        if (!mask[y][x]) return ' ';
        if (!c) return '.';
        if (c.s === 'r') return '*';
        if (!map.has(c.c)) map.set(c.c, map.size);
        return String(map.get(c.c)) + c.s;
      }).join(',');
    }).join('/');
  };
  const a = str(false), b = str(true);
  return a < b ? a : b;
}
// Gần trùng: cùng hình, khác nhau dưới 4 ô (sau chuẩn hóa).
const near = (a, b) => {
  const x = a.split(/[,/]/), y = b.split(/[,/]/);
  if (x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i] && ++d >= 4) return false;
  return true;
};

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
function build(f, spec, n, wantSp) {
  let B = emptyCells(f);
  for (let step = 0; step < n; step++) {
    let got = null;
    for (let tries = 0; tries < 1500 && !got; tries++) {
      let kind = step === 0 ? 'double' : 'plain';
      if (wantSp && rnd() < (step < 2 ? .5 : .25)) kind = spec.tray >= 4 && rnd() < .3 ? (rnd() < .6 ? 'rainbow' : 'pair') : 'special';
      got = reverse(f, B, spec.colors, kind);
    }
    if (!got) return null;
    B = got.cells;
  }
  return B;
}

function toLevel(f, cells, shape, tray, n, sol) {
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
  return {tray, n, shape, map, sp, sol: sol.map(m => [...m.a, ...m.b])};
}

function make() {
  const all = [], seen = [], stats = {tried: 0, short: 0, cut: 0, obvious: 0, dup: 0};
  TRAYS.forEach((T, ti) => {
    const tray = ti + 1, spec = Object.assign({tray}, T);
    T.ns.forEach((n, i) => {
      rnd = R(SEED + tray * 1000 + i);                 // mỗi câu một dãy riêng: đổi một câu không kéo theo câu khác
      const name = T.shapes[i % T.shapes.length], f = frame(S[name]);
      const wantSp = Math.floor((i + 1) * SP_QUOTA[ti] / 12) > Math.floor(i * SP_QUOTA[ti] / 12);
      let best = null, found = 0;
      for (let attempt = 0; found < CHOICE[ti] && !(best && attempt > 4000); attempt++) {
        if (attempt > 20000) throw new Error('Không sinh được khay ' + tray + ' câu ' + (i + 1) + ' (' + JSON.stringify(stats) + ')');
        const cells = build(f, spec, n, wantSp);
        if (!cells) continue;
        const specials = cells.flat().filter(c => c && c.s).length;
        if (wantSp ? !specials : specials) continue;
        const colorsUsed = new Set(cells.flat().filter(c => c && c.c >= 0).map(c => c.c)).size;
        if (colorsUsed < Math.min(spec.colors, n)) continue;
        stats.tried++;
        const can = canon(cells, f.mask);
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
        found++;
        const score = (tray === 1 ? -1 : 1) * hard(list);
        if (!best || score > best.score) best = {score, can, cells, list, attempt};
      }
      const g = game(f, best.cells), sol = C.solve(g, n, C.newSearch());
      seen.push(best.can);
      all.push(Object.assign({id: 'k' + tray + '-' + String(i + 1).padStart(2, '0')}, toLevel(f, best.cells, name, tray, n, sol),
        {_info: {firsts: best.list.length, wins: best.list.filter(o => o.win).length, candies: C.left(g), attempt: best.attempt}}));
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
  for (const l of all) console.log(l.id, 'N=' + l.n, l.shape.padEnd(3), 'viên', String(l._info.candies).padStart(2), 'nước đầu đúng', l._info.wins + '/' + l._info.firsts, l.sp.length || l.map.join('').includes('*') ? 'đặc biệt' : '');
  console.log('Đã xét', JSON.stringify(stats), '·', ((Date.now() - t0) / 1000).toFixed(1) + ' giây');
  if (!process.argv.includes('--xem')) write(all);
}
module.exports = {make, canon};
