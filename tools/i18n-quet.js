#!/usr/bin/env node
/* Quét chữ tiếng Việt trong mã, so với từ điển tiếng Anh từng khu.
   node tools/i18n-quet.js            → báo cáo độ phủ từng khu, ghi câu thiếu ra tools/i18n-out/thieu-<khu>.json
   node tools/i18n-quet.js --kiem     → như trên, thoát mã 1 nếu còn thiếu (dùng trong npm test)
   node tools/i18n-quet.js poker-ui   → chỉ một khu
   Khóa sinh ra đúng dạng runtime của kit/i18n.js: khoảng trắng gộp, phần biến đổi thành {0},{1}…, tách theo thẻ HTML. */
const fs = require('fs'), path = require('path');
const acorn = require('acorn'), walk = require('acorn-walk');
process.stdout.reconfigure && process.stdout.reconfigure({ encoding: 'utf8' });
const ROOT = path.join(__dirname, '..'), D2 = require('./duong.js');
const VN = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;

// khu → tệp nguồn + từ điển. Mọi khu đều dùng kèm kit/lang/en-chung.js.
const KHU = {
  chung: { src: ['kit/*.js', 'xem.html', 'server/src/*.js', 'plaza/webbar.js'], dict: 'kit/lang/en-chung.js', bo: [/^kit\/chuyen-nha\.js$/ /* tự mang hai thứ tiếng: chạy trước i18n */, /^server\/src\/(admin|so|loc-tu)\.js$/] /* chỉ trang quản trị thấy; loc-tu là danh sách từ tục, không hiện ra */ },
  plaza: { src: ['index.html', 'cai-dat.html', 'privacy.html', 'plaza/*.js', 'core/plaza.js', 'sanh3d/index.html', 'sanh3d/*.js'], dict: 'kit/lang/en-plaza.js', bo: [/^plaza\/webbar\.js$/] /* thanh web dùng chung → khu chung */ },
  'poker-ui': { src: ['poker/index.html', 'poker/privacy.html', 'poker/kit/*.js', 'poker/core/{cards,table,modes,economy,rank,tientrinh,sukien}.js', 'poker/game/{app,bao,chat,depth,extra,extra2,friends,fx,hoso,mini,nem,nguoi-ban,online,pwa,rank,rieng,sanh,shop,sukien,skin,touch,xem-lai}.js'], dict: 'poker/lang/en-ui.js' },
  'poker-dai': { src: ['poker/core/{coach,aitool,tinhhuong,hd,bot,equity,do-nhanh}.js', 'poker/game/{thay,tinhhuong,vang,man-cho}.js'], dict: 'poker/lang/en-dai.js', kem: ['poker/lang/en-ui.js'] },
  blocks: { src: ['blocks/index.html', 'blocks/core/*.js', 'blocks/game/*.js'], dict: 'blocks/lang/en.js' },
  bonbon: { src: ['bonbon/index.html', 'bonbon/core/*.js', 'bonbon/game/*.js'], dict: 'bonbon/lang/en.js' },
  roe: { src: ['roe/index.html', 'roe/core/*.js', 'roe/game/*.js'], dict: 'roe/lang/en.js' },
  pho: { src: ['pho/index.html', 'pho/core/*.js', 'pho/game/*.js'], dict: 'pho/lang/en.js' },
  swim: { src: ['swim/index.html', 'swim/core/*.js', 'swim/game/*.js'], dict: 'swim/lang/en.js' },
  slice: { src: ['slice/index.html', 'slice/core/*.js', 'slice/game/*.js'], dict: 'slice/lang/en.js' },
  reef: { src: ['fish/index.html', 'fish/ran.html', 'fish/vua.html', 'fish/canh.html', 'fish/core/*.js', 'fish/game/*.js'], dict: 'fish/lang/en.js', kem: ['fish/lang/en-canh.js'] }
};
const BO = [/kit\/i18n\.js$/, /\/lang\//, /selftest/, /names\.js$/, /fish\/game\/(water|ca3d)\.js$/ /* mã shader */];

function glob(p) {
  const m = p.match(/^(.*?)([^/]*)$/), dir = m[1], pat = m[2];
  const alts = pat.match(/^\{(.+)\}(\..+)$/);
  const re = alts ? new RegExp('^(' + alts[1].split(',').join('|') + ')' + alts[2].replace('.', '\\.') + '$') : new RegExp('^' + pat.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$');
  const ten = new Set(D2.lop(dir + '_', 'goc').slice(0, dir === 'poker/kit/' ? 1 : 2)   /* poker/kit chỉ của Card; chung/kit đã quét ở khu 'chung' */.map(x => path.join(ROOT, x.slice(0, -1))).filter(fs.existsSync).flatMap(d => fs.readdirSync(d)));
  return [...ten].sort().filter(f => re.test(f)).map(f => dir + f).filter(f => !BO.some(b => b.test(f)));
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', rsaquo: '›', lsaquo: '‹', hellip: '…', ndash: '–', mdash: '—' };
const deent = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (a, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] !== undefined ? ENT[e] : a);
const norm = s => s.replace(/\s+/g, ' ').trim();
const ATTR_RE = /\b(aria-label|title|placeholder|alt|data-tip)\s*=\s*("([^"]*)"|'([^']*)')/gi;

// một chuỗi (có thể chứa HTML và {n}) → các khóa
function keys(str, out, where) {
  str.replace(/<[^>]*>/g, tag => { let m; ATTR_RE.lastIndex = 0; while ((m = ATTR_RE.exec(tag))) add(m[3] !== undefined ? m[3] : m[4]); return ''; });
  str.split(/<[^>]*>/).forEach(add);
  function add(frag) {
    let k = norm(deent(frag || ''));
    if (!k || !VN.test(k)) return;
    // đánh số lại {n} từ 0 trong từng mảnh
    let i = 0; const map = {}; k = k.replace(/\{(\d+)\}/g, (_, n) => '{' + (map[n] !== undefined ? map[n] : (map[n] = i++)) + '}');
    if (!out.has(k)) out.set(k, where);
  }
}

function fromJs(code, file, out) {
  let ast;
  const opt = { ecmaVersion: 'latest', allowHashBang: true, allowReturnOutsideFunction: true, locations: true };
  try { ast = acorn.parse(code, Object.assign({ sourceType: 'script' }, opt)); }
  catch (e) { try { ast = acorn.parse(code, Object.assign({ sourceType: 'module' }, opt)); } catch (e2) { console.warn('! không đọc được', file, e2.message); return; } }
  const used = new Set(), skip = new Set();
  const lit = n => n.type === 'Literal' && typeof n.value === 'string';
  // bỏ: khóa thuộc tính, console.*, import, 'use strict', đối số của querySelector/getElementById…
  walk.full(ast, n => {
    if (n.type === 'Property' && lit(n.key) && !n.computed) skip.add(n.key);
    if (n.type === 'ImportDeclaration') skip.add(n.source);
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'console') n.arguments.forEach(a => walk.full(a, x => skip.add(x)));
  });
  function flat(n, parts) { if (n.type === 'BinaryExpression' && n.operator === '+') { flat(n.left, parts); flat(n.right, parts); } else parts.push(n); return parts; }
  const line = n => file + ':' + (n.loc ? n.loc.start.line : '?');
  // 1) chuỗi ghép bằng + : chỉ lấy chuỗi ngoài cùng (cha không phải phép +)
  walk.fullAncestor(ast, (n, st, anc) => {
    if (n.type !== 'BinaryExpression' || n.operator !== '+') return;
    const par = anc[anc.length - 2];
    if (par && par.type === 'BinaryExpression' && par.operator === '+') return;
    const parts = flat(n, []);
    if (!parts.some(p => lit(p) || p.type === 'TemplateLiteral')) return;
    let s = '', k = 0;
    for (const p of parts) {
      if (lit(p)) { s += p.value; used.add(p); }
      else if (p.type === 'TemplateLiteral') { used.add(p); p.quasis.forEach((q, i) => { s += q.value.cooked; if (i < p.expressions.length) s += '{' + k++ + '}'; }); }
      else s += '{' + k++ + '}';
    }
    keys(s, out, line(n));
  });
  // 2) chuỗi đơn và template còn lại
  walk.full(ast, n => {
    if (used.has(n) || skip.has(n)) return;
    if (n.type === 'TemplateLiteral') {
      let s = ''; n.quasis.forEach((q, i) => { s += q.value.cooked; if (i < n.expressions.length) s += '{' + i + '}'; });
      keys(s, out, line(n));
    } else if (lit(n)) keys(n.value, out, line(n));
  });
}

function fromHtml(html, file, out) {
  html = html.replace(/<!--[\s\S]*?-->/g, '');
  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (a, attrs, js) => { if (!/type=["']?(application\/ld\+json|text\/template|importmap|application\/json)/i.test(attrs) && js.trim()) fromJs(js, file + ' (script)', out); return ' '; });
  html = html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const t = html.match(/<title>([\s\S]*?)<\/title>/i); if (t) keys(t[1], out, file + ' <title>');
  keys(html.replace(/<head\b[\s\S]*?<\/head>/i, m => (m.match(/<title>[\s\S]*?<\/title>/i) || [''])[0]), out, file);
}

function scan(spec) {
  const out = new Map();
  spec.src.flatMap(glob).filter(f => !(spec.bo || []).some(r => r.test(f))).forEach(f => {
    const s = fs.readFileSync(D2.tep(f), 'utf8');
    if (f.endsWith('.html')) fromHtml(s, f, out); else fromJs(s, f, out);
  });
  return out;
}

// nạp từ điển trong Node bằng LpLang giả
function loadDict(files) {
  const D = new Map(), P = [];
  global.LpLang = { lang: 'en', add(o) { for (const raw in o) { const v = o[raw]; if (typeof v !== 'string' || !v) continue; const k = norm(raw); if (/\{\d+\}/.test(k)) P.push(k); D.set(k, v); } } };
  for (const f of files) { const p = D2.tep(f); if (fs.existsSync(p)) { try { new Function(fs.readFileSync(p, 'utf8'))(); } catch (e) { console.error('! từ điển lỗi cú pháp:', f, e.message); process.exitCode = 1; } } }
  return { D, P };
}

const args = process.argv.slice(2), KIEM = args.includes('--kiem'), chon = args.filter(a => !a.startsWith('--'));
const outDir = path.join(ROOT, 'tools', 'i18n-out'); fs.mkdirSync(outDir, { recursive: true });
let tong = 0, thieu = 0;
for (const [ten, spec] of Object.entries(KHU)) {
  if (chon.length && !chon.includes(ten)) continue;
  const found = scan(spec);
  const { D } = loadDict(['kit/lang/en-chung.js'].concat(spec.kem || [], spec.dict));
  const miss = {}; let n = 0;
  for (const [k, where] of found) { if (D.has(k)) continue; miss[k] = where; n++; }
  // câu thiếu xếp theo tệp để người dịch đọc theo ngữ cảnh
  const sorted = Object.fromEntries(Object.entries(miss).sort((a, b) => a[1].localeCompare(b[1], 'en', { numeric: true })));
  fs.writeFileSync(path.join(outDir, 'thieu-' + ten + '.json'), JSON.stringify(sorted, null, 1));
  tong += found.size; thieu += n;
  console.log(`${n ? '…' : 'ĐẠT'} ${ten.padEnd(10)} ${found.size - n}/${found.size} câu có bản dịch${n ? ' · thiếu ' + n + ' → tools/i18n-out/thieu-' + ten + '.json' : ''}`);
}
console.log(`Tổng: ${tong - thieu}/${tong}`);
if (KIEM && thieu) { console.log('CHƯA ĐẠT: còn câu tiếng Việt chưa có bản dịch tiếng Anh.'); process.exitCode = 1; }
