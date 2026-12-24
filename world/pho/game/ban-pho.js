/* PHỐ LUMA — đi phố cùng bạn: phố của mỗi người mở cho bạn bè sang (máy chủ: server/src/pho.js). Không có chữ tự gõ, chỉ cử chỉ và câu chào có sẵn, gửi bằng số thứ tự nên mỗi máy đọc theo tiếng của mình.
 * moBanPho({...}) → {ds, buoc(gio, dt), chamVao(n), mo(), chao(), dong(), on, mac(), sang(mã, tên)}. Mất mạng, chưa có bạn hoặc chưa đủ tuổi thì phố chạy như đi một mình. */
import P from './loi.js';
import { luu, lsJ, the, svg } from './chung.js';
export const CU = ['vay', 'cui', 'nhay'], CAU = ['Chào bạn!', 'Theo mình nhé', 'Đợi mình chút', 'Đẹp quá!', 'Chơi gì không?', 'Đồng ý!', 'Haha', 'Hẹn gặp lại!'];
const T = x => window.LpT ? LpT(x) : x, D = window.PhoDo, FL = () => window.LumaFriendsLive, dev = /[?&]srv=dev/.test(location.search), GIU = 200;
const me = () => { const o = lsJ('lpMe'); return o && o.c && o.k && (lsJ('lpTuoi') || {}).n !== 'nho' ? o : null; };
const goi = async (a, b) => { const m = me(); if (!m) return null; try { return await (await fetch(LumaMay.api + '/p', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a, c: m.c, k: m.k, ...b }) })).json(); } catch (e) { return null; } };
const IC = {
  vay: '<path d="M8 13V5.500a1.500 1.500 0 0 1 3 0V11V4a1.500 1.500 0 0 1 3 0v7V5.500a1.500 1.500 0 0 1 3 0V14c0 4-2 7-5.500 7-3 0-4.500-1.500-6-4l-2-3.500a1.500 1.500 0 0 1 2.500-1.600z"/>',
  cui: '<circle cx="15.500" cy="7" r="2.600"/><path d="M13.500 9.500C9 9.500 7 11.500 7 15v6M7 14l5 3"/>', nhay: '<circle cx="12" cy="4.600" r="2.400"/><path d="M12 7.500v6M5.500 6l6.500 3 6.500-3M12 13.500L8 17l1.500 4M12 13.500l4.500 2.500-.5 4"/>',
  blocks: '<path d="M4 13h5.300v5.300H4zM9.300 13h5.300v5.300H9.300zM14.700 13H20v5.300h-5.300zM9.300 7.700h5.300V13H9.300z"/>', nha: '<path d="M3 11l9-7 9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6"/>', xem: '<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', ra: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>'
};

export function moBanPho({ cha, nut, toi, them, bo, ghiNhan, tieng, bao, chao, thamNha, trongPhong, vaoLai }) {
  const ds = new Map(); let ws = null, pho = null, nhip = 0, henNoi = 0, lan = 0, dangNoi = false, tat = false, cuoi = 0, daGui = '', cuGio = 0, bang = null, gioDs = 0;
  const gui = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }, nha = () => !!pho && pho.nha;
  const mac = () => gui({ t: 'mac', d: luu().mac, n: luu().nha.bay });

  /* ---------- nối phố: của mình (cho bạn sang) hoặc của một người bạn ---------- */
  async function noi(ban, ten) {
    if (dangNoi || tat || window.top !== window) return; dangNoi = true; clearTimeout(henNoi);
    const r = await goi(ban ? 'phoban' : 'pho', ban ? { who: ban } : {}); dangNoi = false;
    if (ban && (!r || !r.tk)) { bao(r && r.err || 'Chưa nối được máy chủ, thử lại nhé.'); if (!ws) noi(); return; }
    if (!r) return lai(); if (!r.tk || (!ban && !r.fr)) return;          // máy chủ bản cũ, hoặc chưa có bạn nào
    roi(); const w = ws = new WebSocket(LumaMay.api.replace(/^http/, 'ws') + '/live/' + (ban || me().c) + '?tk=' + encodeURIComponent(r.tk)); pho = { nha: !ban, c: ban || '', ten: ten || '' };
    w.onopen = () => { lan = 0; clearInterval(nhip); nhip = setInterval(() => { if (w.readyState === 1) w.send('ping'); }, 25000); mac(); daGui = ''; };
    w.onmessage = e => { if (ws !== w || e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } nhan(m); };
    w.onclose = e => { if (ws !== w) return; const khach = !nha(); don(); if (e.code === 4000) { tat = true; return; } if (khach) noi(); else lai(); };       // 4000: đang ra phố ở máy hoặc trang khác
  }
  function lai() { clearTimeout(henNoi); if (lan < 7 && !document.hidden) henNoi = setTimeout(() => noi(), Math.min(60000, 3000 * 1.8 ** lan++)); }
  function don() { ws = null; pho = null; clearInterval(nhip); for (const c of [...ds.keys()]) xoa(c); veNut(); if (bang) dong(); }
  function roi() { if (!ws) return; const w = ws; don(); try { w.close(1000); } catch (e) {} }
  addEventListener('pagehide', () => { tat = true; clearTimeout(henNoi); roi(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !ws && !tat && me()) { lan = 0; noi(); } });

  function nhan(m) {
    if (m.t === 'hi') { if (pho && !pho.nha) { pho.ten = m.chu.name; bao(T('Bạn đang ở phố của {0}').replace('{0}', m.chu.name)); } m.ban.forEach(vao); if (pho && !pho.nha) { const c = m.ban.find(b => b.c === pho.c); if (c && c.x != null) canh(c); else pho.cho = m.ban.length > 0; } guiCho(true); }
    else if (m.t === 'vao') { vao(m.b); bao(T('{0} vừa sang phố của bạn').replace('{0}', m.b.name)); tieng('chao', .5); guiCho(true); }
    else if (m.t === 'di') { const n = ds.get(m.c); if (n) { bao(T('{0} vừa rời phố').replace('{0}', n.ten)); xoa(m.c); } }
    else if (m.t === 'bye') bao(m.why === 'chu' ? T('{0} vừa rời phố').replace('{0}', pho && pho.ten || '') : m.why === 'het' ? T('Đi phố cùng bạn đã hết lượt hôm nay, mai mở lại nhé.') : T('Bạn đã về phố của mình'));
    const n = ds.get(m.c); if (!n) return;
    if (m.t === 'v') { n.dich = { x: m.x, z: m.z, h: m.h }; if (!n.thay) { n.thay = true; n.nhom.visible = true; Object.assign(n.ng, n.dich); } if (pho && pho.cho && m.c === pho.c) { pho.cho = false; canh(m); guiCho(true); } }
    else if (m.t === 'mac') { n.nhaBay = m.n; n.mac(D.dang(D.donMac(m.d))); }
    else if (m.t === 'cu') n.lam(CU[m.k]);
    else if (m.t === 'cau') noiCau(n, m.k);
  }
  function vao(b) {
    xoa(b.c); const n = them(D.dang(D.donMac(b.d)), b.x || 0, b.z || 0, b.h || 0); Object.assign(n, { ma: b.c, ten: String(b.name).slice(0, 18), nhaBay: b.n || {}, dich: null, thay: b.x != null, chaoLuc: -99 }); n.nhom.visible = n.thay; if (n.thay) n.dich = { x: b.x, z: b.z, h: b.h };
    ghiNhan(n, { that: true, ten: n.ten }); n.nhan.classList.add('ban'); ds.set(b.c, n); veNut();
  }
  function xoa(c) { const n = ds.get(c); if (!n) return; ds.delete(c); bo(n); veNut(); if (bang && bang.ma === c) dong(); }
  /* sang phố bạn thì đứng chếch sau lưng bạn, cùng hướng nhìn: hai máy đều thấy nhau ngay, không phải đi tìm */
  function canh(b) { if (trongPhong()) return; const s = Math.sin(b.h || 0), c = Math.cos(b.h || 0); for (const [n, l] of [[1.1, 1.5], [-1.1, 1.5], [1.2, 0], [-1.2, 0], [1.1, -1.5], [-1.1, -1.5]]) { const x = b.x + c * n + s * l, z = b.z - s * n + c * l; if (P.trong(x, z, P.R)) return vaoLai(x, z, l < 0 ? P.goc((b.h || 0) + Math.PI) : b.h || 0); } }

  /* ---------- chỗ đứng: tối đa năm lần một giây, đứng yên thì không gửi ---------- */
  function guiCho(ep) {
    if (ep && performance.now() - cuoi < GIU) { daGui = ''; return; }        // vừa gửi xong: máy chủ sẽ bỏ tin dồn, để nhịp sau gửi chỗ đứng mới nhất
    if (!ds.size || trongPhong() || (pho && pho.cho)) return; const g = toi.ng, di = toi.v > .15 ? 1 : 0, s = [g.x.toFixed(1), g.z.toFixed(1), g.h.toFixed(1), di].join(); if (!ep && s === daGui) return;
    daGui = s; cuoi = performance.now(); gui({ t: 'v', x: +g.x.toFixed(2), z: +g.z.toFixed(2), h: +g.h.toFixed(2), m: di });
  }
  function buoc(gio, dt) {
    cuGio = gio; if (performance.now() - cuoi >= GIU) guiCho(false); if (gio - gioDs > 4) { gioDs = gio; veNut(); }
    for (const n of ds.values()) {
      const d = n.dich, g = n.ng; let v = 0;
      if (d) { const dx = d.x - g.x, dz = d.z - g.z, l = Math.hypot(dx, dz); if (l > 7) { g.x = d.x; g.z = d.z; } else if (l > .02) { v = Math.min(l * 5, P.CHAY * 1.25); const b = Math.min(l, v * dt); g.x += dx / l * b; g.z += dz / l * b; } g.h = P.goc(g.h + P.goc((l > .5 ? Math.atan2(-dx, -dz) : d.h) - g.h) * Math.min(1, dt * 9)); }
      n.v = v < .12 ? 0 : v; n.buoc(dt, n.v); if (n.loiHet && gio > n.loiHet) { n.loiHet = 0; n.nhan.classList.remove('noiCau'); }
    }
  }
  function noiCau(n, k) { if (!CAU[k]) return; let e = n.nhan.querySelector('em'); if (!e) e = the('em', '', '', n.nhan); e.textContent = CAU[k]; n.nhan.prepend(e); n.nhan.classList.add('noiCau'); n.loiHet = cuGio + 4; if (n === toi) toi.chaoLuc = cuGio + 1; tieng('chao', .35); }

  /* ---------- nút và bảng: chữ nổi trên nền mờ dần, chạm ra ngoài là đóng ---------- */
  const online = () => (FL() ? FL().list() : []).filter(f => f.on), oPho = f => f.g && f.g.g === 'pho';
  function veNut() { nut.hidden = (lsJ('lpTuoi') || {}).n === 'nho'; const n = ds.size || online().filter(oPho).length, b = nut.querySelector('b'); b.textContent = n || ''; b.hidden = !n; nut.classList.toggle('co', !!ds.size); }
  function bangMoi(loai, ma) { dong(true); const e = the('div', 'bpBang', '', cha); e.setAttribute('role', 'dialog'); bang = { e, loai, ma: ma || '' }; document.body.classList.add('coBang'); requestAnimationFrame(() => e.classList.add('on')); tieng('cham', .5); return e; }
  function dong() { if (!bang) return false; const e = bang.e; bang = null; document.body.classList.remove('coBang'); e.classList.remove('on'); setTimeout(() => e.remove(), 200); return true; }
  const nutTo = (ic, chu, lam, cha2) => { const b = the('button', 'bpN', svg(IC[ic]) + '<b></b>', cha2); b.lastChild.textContent = chu; b.onclick = lam; return b; };
  const nguoi = (e, f, phu, chu, lam) => { const h = the('div', 'bpH', '<i></i><p><b data-noi18n></b><small></small></p>', e); h.firstChild.style.backgroundImage = `url(${FL().avatar(f.av)})`; h.querySelector('b').textContent = f.name; h.querySelector('small').textContent = phu; const b = the('button', 'bpA', '', h); b.textContent = chu; b.onclick = () => lam(b); };
  function mo() {
    const e = bangMoi('ds'), on = online().sort((a, b) => oPho(b) - oPho(a)); the('h3', '', 'Đi phố cùng bạn', e);
    if (pho && !pho.nha) { const b = the('button', 'bpA rong', '', e); b.textContent = 'Về phố của mình'; b.onclick = () => { dong(); noiLai(); }; }
    const o = the('div', 'bpDs', '', e); for (const n of ds.values()) { const f = (FL() ? FL().list() : []).find(x => x.code === n.ma) || { av: 'p1', name: n.ten }; if (FL()) nguoi(o, { av: f.av, name: n.ten }, 'Đang đi cùng bạn', 'Chọn', () => chamVao(n)); }
    for (const f of on.filter(f => !ds.has(f.code)).slice(0, 20)) nguoi(o, f, FL().doing(f), oPho(f) ? 'Sang' : 'Rủ', b => { if (oPho(f)) { dong(); sang(f.code, f.name); } else ru(f, b); });
    if (!on.length && !ds.size) { the('p', 'bpT', me() ? 'Chưa có bạn nào đang online' : 'Kết bạn rồi rủ nhau ra phố', o); }
    const b = the('button', 'bpA rong', '', e); b.textContent = 'Mở Bạn bè'; b.onclick = () => { dong(); LumaBang.open('friends'); };
  }
  async function ru(f, b) { b.disabled = true; const r = await goi('ping', { to: f.code, game: 'pho' }); if (r && !r.err) { b.textContent = 'Đã rủ'; if (!ws) noi(); } else { b.disabled = false; dong(); bao(r && r.err || 'Chưa nối được máy chủ, thử lại nhé.'); } }
  function noiLai() { roi(); lan = 0; noi(); }
  function sang(c, ten) { if (pho && pho.c === c && ws) return; tat = false; noi(c, ten); }
  function chamVao(n) {
    const e = bangMoi('ban', n.ma), h = the('h3', '', '', e); h.textContent = n.ten; h.setAttribute('data-noi18n', ''); const o = the('div', 'bpO', '', e), f = online().find(x => x.code === n.ma);
    nutTo('vay', 'Vẫy tay', () => { dong(); guiCu(0); }, o); nutTo('blocks', 'Đấu Blocks', () => { dong(); dau(n); }, o); nutTo('nha', 'Thăm nhà', () => { dong(); thamNha(n); }, o);
    if (f && f.w) nutTo('xem', 'Xem chơi', () => { dong(); FL().watch(f); }, o); if (nha()) nutTo('ra', 'Mời ra', () => { dong(); gui({ t: 'ra', c: n.ma }); xoa(n.ma); bao(T('Đã mời {0} ra').replace('{0}', n.ten)); }, o);
  }
  /* đấu Blocks 1-1: mở phòng, gửi lời mời cho bạn rồi vào trước chờ */
  async function dau(n) {
    try { const r = await (await fetch(LumaMay.api + '/duel', { method: 'POST' })).json(); if (!r.code) throw 0; const q = await goi('ping', { to: n.ma, game: 'blocks', dc: r.code }); if (!q || q.err) return bao(q && q.err || 'Không gửi được lời mời.'); LumaBack.go('../blocks/index.html?dau=' + r.code + (dev ? '&srv=dev' : '')); } catch (e) { bao('Chưa nối được máy chủ, thử lại nhé.'); }
  }
  function guiCu(k) { chao(CU[k]); gui({ t: 'cu', k }); }
  function moChao() {
    const e = bangMoi('chao'), o = the('div', 'bpO', '', e); ['Vẫy tay', 'Cúi chào', 'Nhún nhảy'].forEach((s, k) => nutTo(CU[k], s, () => { dong(); guiCu(k); }, o));
    const c = the('div', 'bpC', '', e); CAU.forEach((s, k) => { const b = the('button', 'bpA', '', c); b.textContent = s; b.onclick = () => { dong(); gui({ t: 'cau', k }); noiCau(toi, k); }; });
  }
  nut.onclick = () => bang ? dong() : mo(); veNut();
  if (FL()) { FL().api.sangPho = (c, ten) => { dong(); if (window.LumaBang && LumaBang.on) LumaBang.close && LumaBang.close(); sang(c, ten); }; }
  if (me()) { const b = new URLSearchParams(location.search).get('ban'); setTimeout(() => /^[A-Z2-9]{8}$/.test(b || '') ? noi(b) : noi(), b ? 300 : 1800); }
  return { ds, buoc, chamVao, mo, dong, mac, sang, chao: moChao, noi, get on() { return bang ? bang.loai : ''; }, get pho() { return pho; }, get ws() { return ws; } };
}
