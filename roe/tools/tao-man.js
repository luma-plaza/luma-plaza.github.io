/* Dựng 30 màn Giải đố của LUMA ROE: hình đối xứng, máy giải thử nhiều lần để biết số trứng ít nhất, rồi đặt số trứng và mốc sao.
   Chạy: node roe/tools/tao-man.js  → ghi roe/core/man.js (khoảng một phút, chạy song song theo số nhân máy) */
const {Worker, isMainThread, parentPort, workerData} = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os');
const C = require('../core/roe.js'), B = require('../core/bot.js');
const RNG = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* khuôn: 1 = có trứng, x = trứng đá; hàng lẻ lệch nửa ô nên đối xứng qua cột 4,5 ở hàng chẵn và cột 4 ở hàng lẻ (cột 9 bỏ trống) */
const KHUON = [
  ['...1111...', '..11111...', '...1111...'], ['.11....11.', '.11...11..', '..1....1..'], ['1111111111', '..11111...', '....11....'], ['11......11', '111...111.', '.111..111.', '..11111...'],
  ['.11111111.', '.1.....1..', '.11....11.', '..11.11...', '....11....'], ['1.1.11.1.1', '1.1...1.1.', '1.1.11.1.1', '..11111...'], ['....11....', '...111....', '..111111..', '.1111111..', '1111111111'],
  ['1111..1111', '.1.....1..', '.11.11.11.', '.11.1.11..', '..1.11.1..'], ['11.1111.11', '11.111.11.', '11..11..11', '11.....11.'], ['..111111..', '.11...11..', '11..11..11', '.11...11..', '..111111..']];
const X = [null, null, null, null, null, null, ['4,4'], null, ['2,4', '2,5'], ['2,4', '2,5']];
function dung(id, r) {
  const kh = KHUON[(id - 1) % KHUON.length], vong = Math.floor((id - 1) / KHUON.length), nc = Math.min(6, 3 + vong + (id % 10 > 5 ? 1 : 0)), rows = [];
  const m = kh.concat(vong ? [kh.length % 2 ? '..11111...' : '...1111...'] : []).concat(vong > 1 ? [(kh.length + 1) % 2 ? '...111....' : '....11....'] : []);
  m.forEach((h, i) => { const a = new Array(10).fill('.'), g = i % 2 ? 8 : 9;
    for (let j = 0; j <= g / 2; j++) if (h[j] === '1') { let c; const x = r(); if (x < .42 && j && a[j - 1] !== '.') c = a[j - 1]; else if (x < .62 && i && rows[i - 1][j] !== '.' && rows[i - 1][j] !== 'x') c = rows[i - 1][j]; else c = String(Math.floor(r() * nc)); a[j] = a[g - j] = c; }
    rows.push(a.join('')); });
  if (vong && X[(id - 1) % 10]) X[(id - 1) % 10].forEach(q => { const [i, j] = q.split(',').map(Number), s = [...rows[i]]; if (s[j] !== '.') { s[j] = 'x'; rows[i] = s.join(''); } });
  const g0 = C.make({mode: 'gd', man: {shots: 9, sao: [1, 2], rows, seq: '0'}}); C.lung(g0).forEach(([i, j]) => { const s = [...rows[i]]; s[j] = '.'; rows[i] = s.join(''); });      // bỏ quả không có chỗ bám
  let seq = ''; while (seq.length < 24) { const c = String(Math.floor(r() * nc)); if (!(seq.endsWith(c + c))) seq += c; }
  return {id, rows, seq};
}
function giai(m, r, max) {
  const g = C.make({mode: 'gd', man: Object.assign({}, m, {shots: max, sao: [0, 0]}), seed: 1});
  while (!g.over) { const ds = B.xet(g, 110, true); if (!ds.length) return 99; const q = ds[Math.min(ds.length - 1, Math.floor(-Math.log(1 - r()) * 1.1))]; if (q.doi) C.swap(g); C.shoot(g, q.a); let n = 0; while (g.ball && n++ < 400) C.step(g, 1 / 60); g.ev = []; }
  return g.won ? g.shots : 99;
}
function motMan(id) {
  const mt = 5 + id * .28; let best = null;
  for (let t = 0; t < 14; t++) { const r = RNG(id * 1000 + t), m = dung(id, r); let it = 24, th = 0; const N = 70;
    for (let k = 0; k < N; k++) { const s = giai(m, r, Math.min(24, it + 6)); if (s < 99) th++; it = Math.min(it, s); }
    if (!th || it < 3) continue; const d = Math.abs(it - mt); if (!best || d < best.d) best = {m, it, th, d}; if (d < .8) break; }
  const {m, it, th} = best, du = id <= 10 ? 5 : id <= 20 ? 4 : 3; return Object.assign(m, {shots: it + du, sao: [it + 1, it + 2 + (id <= 20 ? 1 : 0)], it, th});
}
if (!isMainThread) parentPort.on('message', id => parentPort.postMessage(motMan(id)));
else {
  const out = [], ids = Array.from({length: 30}, (_, i) => i + 1); let n = Math.max(2, Math.min(8, os.cpus().length - 4)), song = n;
  for (let i = 0; i < n; i++) { const w = new Worker(__filename), tiep = () => { const id = ids.pop(); if (id) w.postMessage(id); else { w.terminate(); if (!--song) xong(); } }; w.on('message', m => { out.push(m); tiep(); }); w.on('error', e => { throw e; }); tiep(); }
  const xong = () => { out.sort((a, b) => a.id - b.id); out.forEach(m => console.log(m.id, 'ít nhất', m.it, 'cho', m.shots, 'sao', m.sao.join('/'), 'giải được', m.th + '/70')); out.forEach(m => { delete m.th; delete m.it; });
    fs.writeFileSync(path.join(__dirname, '../core/man.js'), '/* TỆP SINH TỰ ĐỘNG bởi roe/tools/tao-man.js. rows: 0–5 màu, x đá, . trống; shots số trứng; sao: dùng không quá [3 sao, 2 sao] */\n(function (r, f) { if (typeof module === \'object\' && module.exports) module.exports = f; else r.ROE_MAN = f; })(typeof self !== \'undefined\' ? self : this, [\n' + out.map(m => '  ' + JSON.stringify(m)).join(',\n') + '\n]);\n'); };
}
