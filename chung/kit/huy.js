/* Huy hiệu cạnh ảnh đại diện: LumaHuy.html(số, kiểu) → chuỗi HTML. Ở trang LUMA CARD số là rank LUMA CARD (1–20);
 * mọi trang khác (LUMA World) số là cấp Plaza, hình theo bậc ở các mốc cấp MOC, và LumaHuy.hang(cấp) đổi ra rank cùng bậc để vẽ khung ảnh.
 *   kiểu: '' hình 128 riêng từng rank · 'to' hình lớn · 'nho' hình theo bậc cho avatar, ghế ngồi.
 * Hình nền do Codex vẽ (img/rk-*.webp), số vẽ bằng SVG và đẹp dần: mỗi bậc một chất liệu (đồng, bạc, vàng, bạch kim, kim cương),
 * trong bậc thì thêm dần viền kim loại, vệt bóng, quầng sáng; rank 4–1 có tia lấp lánh, riêng rank 1 số vàng lửa và nhấp nháy. */
(function () {
  'use strict';
  const GOC = new URL('../img/', document.currentScript.src).href, xong = {};
  const CARD = document.documentElement.getAttribute('data-app') === 'card', MOC = [1, 10, 20, 35, 50];       // bậc Đồng, Bạc, Vàng, Bạch kim, Kim cương theo cấp Plaza
  const bacCap = lv => MOC.reduce((t, m, i) => lv >= m ? i : t, 0);
  // [sáng, giữa, tối, viền tối, viền sáng, quầng]; ô thứ 6 là rank 1
  const MAU = [['#ffe9d2', '#eda76c', '#a5562a', '#3b1206', '#d98f58', '#ff9a55'], ['#ffffff', '#d3dcec', '#7d8cab', '#0a1638', '#aebbd4', '#9fc0ff'], ['#fffbe0', '#ffd45c', '#c47a14', '#4a080c', '#ffe9a0', '#ffc14a'],
    ['#ffffff', '#c4f8e4', '#3da585', '#03302a', '#dffff4', '#63f0c0'], ['#ffffff', '#e6d8ff', '#a377ff', '#220747', '#ffffff', '#c49bff'], ['#fffef2', '#ffe27a', '#ff8a1f', '#4d0a2a', '#fff6cf', '#ffb43c']];
  const bac = r => Math.floor((20 - r) / 4), tia = (x, y, s, i) => `<path class="hyT" style="animation-delay:${-i * .7}s" transform="translate(${x} ${y}) scale(${s})" d="M0-7Q.7-.7 7 0Q.7.7 0 7Q-.7.7-7 0Q-.7-.7 0-7z"/>`;
  const TIA = [[69, 34, .8], [32, 64, .6], [66, 66, .5], [33, 35, .55]];
  function dung() {                                   // màu chuyển và kiểu chữ: đặt một lần cho cả trang
    if (xong.d) return; xong.d = 1;
    const gr = (id, m, a, b) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${a}" y2="${b}"><stop offset="0" stop-color="${m[0]}"/><stop offset=".47" stop-color="${m[1]}"/><stop offset=".53" stop-color="${m[2]}"/><stop offset="1" stop-color="${m[0]}"/></linearGradient>`;
    const d = document.createElement('div'); d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${MAU.map((m, i) => gr('hyS' + i, m, 38, 62) + `<linearGradient id="hyN${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="33" y2="67"><stop offset=".1" stop-color="${m[0]}"/><stop offset=".55" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[2]}"/></linearGradient>` + `<linearGradient id="hyV${i}" gradientUnits="userSpaceOnUse" x1="30" y1="36" x2="70" y2="64"><stop offset="0" stop-color="${m[4]}"/><stop offset=".5" stop-color="${m[2]}"/><stop offset="1" stop-color="${m[4]}"/></linearGradient>`).join('')}<linearGradient id="hyB" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="38" y2="51"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></svg>`;
    document.body.appendChild(d.firstChild);
    const c = document.createElement('style'); c.textContent = `@font-face{font-family:HuySo;src:url(${new URL('../../fonts/baloo2-var.woff2', GOC).href}) format("woff2");font-weight:400 800;font-display:swap}
.huy{position:relative;display:inline-block;width:44px;height:44px;flex:none;line-height:0}.huy img{width:100%;height:100%;display:block;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.7))}
.huy svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.huy text{font-family:HuySo,"Baloo 2","Be Vietnam Pro","Segoe UI",sans-serif;font-weight:800;stroke-linejoin:round;letter-spacing:-.5px}
.huy.to{width:104px;height:104px}.huy.nho{width:28px;height:28px}.me .huy.quy{transform:translate(-7px,2px)}.frRow .huy.quy{transform:translate(-6px,1px)}.huy.nhat img{filter:drop-shadow(0 0 7px rgba(255,205,96,.9))}
.hyT{fill:#fff;transform-box:view-box;animation:hyT 2.8s ease-in-out infinite}@keyframes hyT{0%,100%{opacity:.25}50%{opacity:1}}
.huy:not(.nhat) .hyT,.calm .hyT{animation:none;opacity:.95}@media (prefers-reduced-motion:reduce){.hyT{animation:none;opacity:.95}}`; document.head.insertBefore(c, document.head.firstChild);
  }
  function so(r, nho) {
    const t = bac(r), s = (20 - r) % 4, k = r === 1 ? 5 : t, m = MAU[k], mot = r < 10, chu = (y, a, cs) => `<text x="${mot ? 50 : 49.7}" y="${y}" text-anchor="middle" font-size="${cs}" ${a}>${r}</text>`;
    if (nho) { const c = r <= 3 ? 50 : mot ? 54 : 45, y = 50 + c * .32;      // nhỏ 26–30px: ít lớp cho rõ
      return chu(y, `fill="none" stroke="${m[3]}" stroke-width="${t > 1 ? 10 : 8}"`, c) + (r <= 4 ? chu(y, `fill="none" stroke="${m[4]}" stroke-width="${r === 1 ? 5 : 3}" stroke-opacity=".9"`, c) + chu(y, `fill="none" stroke="${m[3]}" stroke-width="1.6"`, c) : '') + chu(y, `fill="url(#hyN${k})"`, c); }
    const vien = s >= 1 || t >= 2, bong = s >= 2 || t >= 3, sang = s >= 3 || t >= 4, c = (mot ? 35 : 29) + s * .5 + (r === 16 ? 9 : 0) + (r === 1 ? 2 : 0), y = 50 + c * .32, w = vien ? 2.2 + t * .25 : 0;
    return `<g${sang ? ` style="filter:drop-shadow(0 0 ${r === 1 ? 5 : 3}px ${m[5]})"` : ''}>` + chu(y + 1.1, `fill="none" stroke="#000" stroke-opacity=".55" stroke-width="${w + 3.4}"`, c) + (vien ? chu(y, `fill="none" stroke="url(#hyV${k})" stroke-width="${w + 2}"`, c) : '')
      + chu(y, `fill="none" stroke="${m[3]}" stroke-width="${vien ? w : 2.4}"`, c) + chu(y, `fill="url(#hyS${k})"`, c) + (bong ? chu(y, 'fill="url(#hyB)"', c) : '') + '</g>' + (t === 4 ? TIA.slice(0, s + 1).map((a, i) => tia(...a, i)).join('') : '');
  }
  function htmlCap(lv, lop) {
    lv = Math.max(1, Math.floor(+lv) || 1); if (document.body) dung(); const t = bacCap(lv), m = MAU[t], c = lv < 10 ? 52 : lv < 100 ? 43 : 32, y = 50 + c * .32;
    const chu = a => `<text x="49.7" y="${y}" text-anchor="middle" font-size="${c}" ${a}>${lv}</text>`;
    return `<span class="huy t${t}${lop ? ' ' + lop : ''}" role="img" aria-label="Cấp ${lv}"><img src="${GOC}rk-nho-${t}.webp" alt="" draggable="false"><svg viewBox="0 0 100 100" aria-hidden="true" data-noi18n>${chu(`fill="none" stroke="${m[3]}" stroke-width="${t > 1 ? 10 : 8}"`)}${chu(`fill="url(#hyN${t})"`)}</svg></span>`;
  }
  function html(r, lop) {
    if (!CARD) return htmlCap(r, lop);
    r = Math.floor(+r); if (!(r >= 1 && r <= 20)) r = 20; if (document.body) dung(); const nho = lop === 'nho', to = lop === 'to', quy = nho && r <= 3;   // ba rank đầu: hình riêng có cánh, vương miện, phóng to cho mặt số bằng hình nhỏ
    return `<span class="huy t${bac(r)}${lop ? ' ' + lop : ''}${quy ? ' quy' : ''}${r === 1 ? ' nhat' : ''}" role="img" aria-label="Rank ${r}" data-noi18n><img src="${GOC}rk-${nho && !quy ? 'nho-' + bac(r) : to ? r : r + '-s'}.webp" alt="" draggable="false"${quy ? ' style="transform:scale(1.36)"' : ''}${to ? ` onerror="this.onerror=null;this.src='${GOC}rk-${r}-s.webp'"` : ''}><svg viewBox="0 0 100 100" aria-hidden="true">${so(r, nho)}</svg></span>`;
  }
  // rank đang có trên máy này (Card ghi vào lpRank); chưa chơi Card thì 20
  function rank() { try { const o = JSON.parse(localStorage.getItem('lpRank') || 'null'), r = o && o.st && o.st.r; return r >= 1 && r <= 20 ? r : 20; } catch (e) { return 20; } }
  // số trên huy hiệu của chính mình: rank ở Card, cấp Plaza ở World
  function cua() { if (CARD) return rank(); try { return window.LumaQuests ? LumaQuests.level(localStorage).lv : 1; } catch (e) { return 1; } }
  const hang = x => CARD ? x : 20 - 4 * bacCap(+x || 1);
  // số liệu rank trên máy này cho bảng hồ sơ: {r, bac 0–4, p điểm tuần, n số ván tuần, pos, N, best}. Tuần đã qua thì điểm và ván về đầu tuần (luật: core/rank.js)
  function tin() {
    let o; try { o = JSON.parse(localStorage.getItem('lpRank') || 'null'); } catch (e) {}
    const s = o && o.st || {}, r = rank(), d = Math.floor((Date.now() + (o && o.skew || 0) + 7 * 36e5) / 864e5), nay = s.wk === new Date((d - (d + 3) % 7) * 864e5).toISOString().slice(0, 10), n = nay ? s.n | 0 : 0;
    return { r, bac: bac(r), p: nay ? Math.round(s.p) || 0 : 1000, n, pos: n >= 30 ? o.pos | 0 : 0, N: o && o.N | 0, best: s.best >= 1 && s.best < r ? s.best : r };
  }
  window.LumaHuy = { html, cua, tin, hang, bacCap, MOC };
})();
