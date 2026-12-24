/* PHỐ LUMA — phần dùng chung của các màn trong phố: ví Vàng chung của Plaza, bản lưu tủ đồ và nhà, icon, dựng phần tử. */
const D = window.PhoDo, so = n => n.toLocaleString();
const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
export { lsJ, lsSet, so };
export const $ = i => document.getElementById(i), prefs = () => lsJ('lpPrefs') || {};
export const vi = () => { const w = lsJ('lpSharedWallet'); return w && typeof w.gold === 'number' ? { chips: Math.max(0, Math.floor(w.chips || 0)), gold: Math.max(0, Math.floor(w.gold)) } : { chips: 20000, gold: 5 }; };
const ghiVi = (w, d) => lsSet('lpSharedWallet', { chips: w.chips, gold: w.gold + d, updatedAt: Date.now(), source: 'pho' });
export const hienVang = () => { const e = $('goldNum'); if (e) e.textContent = so(vi().gold); };
/* cộng: ví trước, hiệu ứng sau. trừ: đọc ví ngay lúc trừ, thiếu thì thôi */
export function congVang(n, from) { if (!n) return; ghiVi(vi(), n); hienVang(); if (window.LumaGold) LumaGold.gain(n, { from }); }
export function truVang(n) { const w = vi(); if (!(n > 0) || w.gold < n || !ghiVi(w, -n)) return false; hienVang(); return true; }
let luu_ = null; export const luu = () => luu_ || (luu_ = D.docLuu(lsJ('lpPhoState'))); export const ghiLuu = l => { luu_ = l; lsSet('lpPhoState', l); };
addEventListener('storage', e => { if (e.key === 'lpPhoState') luu_ = null; if (e.key === 'lpSharedWallet') hienVang(); });
export const VANG = '<i class="vg" aria-hidden="true"></i>', svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export function the(l, c, html, cha) { const e = document.createElement(l); if (l === 'button') e.type = 'button'; if (c) e.className = c; if (html != null) e.innerHTML = html; if (cha) cha.appendChild(e); return e; }
export const buzz = p => { try { const q = prefs(); if (q.hap !== false && !q.calm && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(p); } catch (e) {} };
