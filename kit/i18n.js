/* LUMA Plaza — song ngữ Việt / Anh (vi mặc định, en tùy chọn).
   Cách dùng:
   - Nạp trong <head>, TRƯỚC mọi script khác: <script src="kit/i18n.js"></script> rồi các từ điển (kit/lang/en-chung.js, …).
   - Từ điển: LpLang.add({ "câu tiếng Việt": "English", "Cần thêm {0} chip để lên hạng {1}": "{0} more chips to rank {1}" }).
     Khóa là câu tiếng Việt đúng như trong mã (khoảng trắng gộp lại). {0},{1}… là phần thay đổi (số, tên).
   - Khi chọn English, mọi chữ trên trang (kể cả chữ thêm sau bằng innerHTML/textContent, thông báo, lỗi máy chủ) được đổi tự động.
     Chữ vẽ bằng canvas / 3D thì gọi LpT('câu') trực tiếp.
   - Chỗ không được dịch (chữ người chơi tự gõ, tên người chơi): gắn thuộc tính data-noi18n.
   - Chữ trùng nghĩa ở chỗ cụ thể: <button data-en="Lobby">Sảnh</button> (bản dịch riêng cho phần tử đó).
   - Đổi ngôn ngữ: LpLang.set('en' | 'vi') → lưu lpPrefs.lang rồi tải lại trang. Thử nhanh: thêm ?lang=en vào địa chỉ.
   - Gỡ lỗi: ?i18n=debug in ra console các câu tiếng Việt chưa có bản dịch (LpLang.missing()). */
(function () {
  'use strict';
  const VN = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}; } catch (e) { prefs = {}; }
  let qs = null;
  try { qs = new URLSearchParams(location.search); } catch (e) { qs = null; }
  const ql = qs && qs.get('lang');
  const lang = ql === 'en' || ql === 'vi' ? ql : prefs.lang === 'en' ? 'en' : 'vi';
  const DEBUG = !!(qs && qs.get('i18n') === 'debug');
  const D = new Map(), DL = new Map(), P = [], miss = new Set();
  let memo = new Map(), sorted = true;
  const norm = s => String(s).replace(/\s+/g, ' ').trim();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function addPat(k, v) {
    const ids = [];
    const src = k.split(/(\{\d+\})/).map(part => {
      if (/^\{\d+\}$/.test(part)) { ids.push(+part.slice(1, -1)); return '(.*?)'; }
      return esc(part);
    }).join('');
    P.push({ re: new RegExp('^' + src + '$'), ids, v, w: k.replace(/\{\d+\}/g, '').length });
    sorted = false;
  }
  function add(o) {
    if (lang !== 'en' || !o) return;
    for (const raw in o) {
      const v = o[raw]; if (typeof v !== 'string' || !v) continue;
      const k = norm(raw);
      if (/\{\d+\}/.test(k)) addPat(k, v); else { D.set(k, v); DL.set(k.toLowerCase(), v); }
    }
    memo = new Map();
  }
  function look(k) {
    if (memo.has(k)) return memo.get(k);
    let r = D.get(k);
    if (r === undefined && VN.test(k)) {
      if (!sorted) { P.sort((a, b) => b.w - a.w); sorted = true; }
      for (const p of P) {
        const m = k.match(p.re); if (!m) continue;
        r = p.v.replace(/\{(\d+)\}/g, (_, i) => {
          const j = p.ids.indexOf(+i); const val = j >= 0 ? m[j + 1] : '';
          const tv = look(norm(val)); return tv == null ? val : tv;
        });
        break;
      }
    }
    // chữ VIẾT HOA (MẬU THẦU) mà từ điển chỉ có bản thường → dịch rồi in hoa
    if (r === undefined && k === k.toUpperCase() && k !== k.toLowerCase()) { const v = DL.get(k.toLowerCase()); if (v !== undefined) r = v.toUpperCase(); }
    if (r === undefined) { r = null; if (VN.test(k)) miss.add(k); }
    if (memo.size > 5000) memo = new Map();
    memo.set(k, r);
    return r;
  }
  function t(s) {
    if (lang !== 'en' || s == null) return s;
    s = String(s);
    const k = norm(s); if (!k) return s;
    const r = look(k); if (r == null) return s;
    return s.match(/^\s*/)[0] + r + s.match(/\s*$/)[0];
  }

  // sảnh 2D: nạp lại trang xong thì mở lại đúng bảng Cài đặt đang xem (plaza.js đọc lpMo)
  const nhoBang = () => { try { const o = document.getElementById('settingsOvl'); if (window.top === window && o && !o.hidden) sessionStorage.setItem('lpMo', 'settings'); } catch (e) {} };
  const api = window.LpLang = {
    lang, isEn: lang === 'en', t, add,
    missing: () => [...miss],
    set(l) {
      let p = {}; try { p = JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}; } catch (e) { p = {}; }
      p.lang = l === 'en' ? 'en' : 'vi';
      try { localStorage.setItem('lpPrefs', JSON.stringify(p)); } catch (e) {}
      nhoBang();
      // bỏ ?lang= khỏi địa chỉ để lựa chọn mới có hiệu lực
      try { const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); } catch (e) { location.reload(); }
    }
  };
  window.LpT = t;
  try { document.documentElement.lang = lang; } catch (e) {}
  // cách viết số (lpPrefs.num): 'dot' 19.000 (mặc định) | 'comma' 19,000 — độc lập với ngôn ngữ
  let SEP;
  const kieuSo = v => { SEP = v === 'comma' ? ',' : '.'; api.sep = SEP; api.dec = SEP === '.' ? ',' : '.'; try { document.documentElement.setAttribute('data-num', SEP === ',' ? 'comma' : 'dot'); } catch (e) {} };
  kieuSo(prefs.num);
  // Đọc lại lpPrefs sau khi bảng Cài đặt nhúng vừa đổi: số thì áp dụng ngay (nơi gọi tự vẽ lại), trả {so, ngu} cho biết đổi gì. Đổi ngôn ngữ thì nơi gọi phải nạp lại trang
  api.docLai = () => {
    let p = {}; try { p = JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}; } catch (e) { p = {}; }
    const cu = SEP; kieuSo(p.num); return { so: SEP !== cu, ngu: (p.lang === 'en' ? 'en' : 'vi') !== lang };
  };
  const nOrig = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function (loc, opt) {
    const s = nOrig.call(this, 'en-US', opt);
    return SEP === ',' ? s : s.replace(/[.,]/g, c => c === ',' ? '.' : ',');
  };
  // nút chọn ngôn ngữ dùng chung: <button data-lang="vi|en"> (đặt trong khối data-noi18n để tên ngôn ngữ không bị dịch)
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('button[data-lang]'); if (!b) return;
    const l = b.getAttribute('data-lang'); if (l !== 'vi' && l !== 'en') return;
    e.preventDefault(); if (l !== lang) api.set(l);
  }, true);
  // nút chọn cách viết số: <button data-num="dot|comma">
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('button[data-num]'); if (!b) return; // chỉ nút: <html> cũng mang data-num, đừng chặn mọi cú bấm
    const v = b.getAttribute('data-num') === 'comma' ? 'comma' : 'dot';
    e.preventDefault(); if ((prefs.num === 'comma' ? 'comma' : 'dot') === v) return;
    let p = {}; try { p = JSON.parse(localStorage.getItem('lpPrefs') || '{}') || {}; } catch (er) { p = {}; }
    p.num = v; try { localStorage.setItem('lpPrefs', JSON.stringify(p)); } catch (er) {}
    nhoBang(); location.reload();
  }, true);
  if (lang !== 'en') return;

  // ---------- đổi chữ trên trang ----------
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1, svg: 0 };
  const ATTRS = ['aria-label', 'title', 'placeholder', 'alt', 'data-tip'];
  const banned = el => !!(el && el.closest && el.closest('[data-noi18n],[contenteditable=""],[contenteditable="true"],textarea,input:not([type=button]):not([type=submit])'));
  function doText(n) {
    const v = n.data; if (!v || !v.trim()) return;
    const pe = n.parentNode; if (pe && pe.nodeType === 1 && pe.hasAttribute('data-en')) { doEl(pe); return; }
    const r = t(v); if (r !== v) n.data = r;
  }
  function doAttr(el, a) {
    const v = el.getAttribute(a); if (!v) return;
    const r = t(v); if (r !== v) el.setAttribute(a, r);
  }
  function doEl(el) {
    // chữ trùng nghĩa ("Sảnh" = sảnh chờ / bộ Sảnh): ghi thẳng bản dịch cho đúng chỗ bằng data-en="…"
    const de = el.getAttribute('data-en');
    if (de) for (let c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.data.trim()) { if (c.data.trim() !== de) c.data = de; break; }
    for (let i = 0; i < ATTRS.length; i++) if (el.hasAttribute(ATTRS[i])) doAttr(el, ATTRS[i]);
    if (el.nodeName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && el.value) { const r = t(el.value); if (r !== el.value) el.value = r; }
  }
  const filter = { acceptNode: n => n.nodeType === 1 && (SKIP[n.nodeName] || n.hasAttribute('data-noi18n') || n.isContentEditable) ? 2 /* REJECT */ : 1 };
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (root.parentNode && !SKIP[root.parentNode.nodeName] && !banned(root.parentNode)) doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (SKIP[root.nodeName] || banned(root)) return; doEl(root); }
    const w = document.createTreeWalker(root, 5 /* ELEMENT | TEXT */, filter);
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  const mo = new MutationObserver(list => {
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (m.type === 'characterData') { const p = m.target.parentNode; if (p && !SKIP[p.nodeName] && !banned(p)) doText(m.target); }
      else if (m.type === 'attributes') { if (!banned(m.target)) doAttr(m.target, m.attributeName); }
      else for (let j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  // tiêu đề tab + phần đã có sẵn trước khi từ điển nạp xong
  const all = () => { try { document.title = t(document.title); walk(document.body || document.documentElement); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  // ngày giờ: mã viết 'vi-VN' → kiểu Anh khi chơi tiếng Anh (cách viết số thì theo lpPrefs.num, xem trên)
  const swap = loc => (typeof loc === 'string' && /^vi\b/i.test(loc)) ? 'en-US' : loc;
  [[Date.prototype, 'toLocaleString'], [Date.prototype, 'toLocaleDateString'], [Date.prototype, 'toLocaleTimeString']].forEach(([o, f]) => {
    const orig = o[f]; o[f] = function (loc, opt) { return orig.call(this, swap(loc), opt); };
  });
  // hộp thoại gốc của trình duyệt
  ['alert', 'confirm', 'prompt'].forEach(f => { const o = window[f]; if (typeof o === 'function') window[f] = function (msg, ...rest) { return o.call(window, t(msg), ...rest); }; });
  if (DEBUG) setTimeout(function rep() { const m = api.missing(); if (m.length) console.info('[i18n] chưa dịch (' + m.length + '):\n' + m.join('\n')); setTimeout(rep, 8000); }, 4000);
})();
