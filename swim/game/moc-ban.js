/* LUMA SWIM — phao mốc bạn bè: gần tới kỷ lục của một người bạn thì có phao mang ảnh và tên bên lề đường, bơi qua là "VƯỢT …!".
   Danh sách lấy từ kit/friends-live.js (vốn đã hỏi máy chủ định kỳ), tệp này không gọi mạng. Mỗi lúc một phao; luật gom nhóm ở core (R.mocBan). Sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { S, R, Snd, buzz, fmt } from 'swim/chung';
import { FLOOR_W, world } from 'swim/canh';
import { nearPop } from 'swim/hieu-ung';

const CO = 320, cv = document.createElement('canvas'); cv.width = CO; cv.height = CO; const cx = cv.getContext('2d');
const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
const phao = new THREE.Group(), bien = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, fog: false}));
const day = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1, 5).translate(0, -.5, 0), new THREE.MeshBasicMaterial({color: 0xcfb273, fog: true}));
bien.renderOrder = 4; phao.add(day, bien); phao.visible = false; world.add(phao);

const anh = {};                                             // ảnh đại diện tải từ màn chờ, vào ván chỉ còn việc vẽ
function anhCua(av) { const u = LumaFriendsLive.avatar(av); if (!anh[u]) { const i = anh[u] = new Image(); i.src = u; } return anh[u]; }
const dsBan = () => { const L = window.LumaFriendsLive; return L && L.list ? R.mocBan(L.list()) : []; };
setInterval(() => { if (S.mode !== 'play' && !document.hidden) for (const b of dsBan()) anhCua(b.av); }, 2000);

const nhan = b => b.ten + (b.them ? ' +' + b.them : '');
function ve(b) {
  const r = 92, x = CO / 2, y = 104, i = anhCua(b.av); cx.clearRect(0, 0, CO, CO);
  const g = cx.createRadialGradient(x, y, r * .8, x, y, r * 1.12); g.addColorStop(0, 'rgba(255,214,110,.75)'); g.addColorStop(1, 'rgba(255,214,110,0)'); cx.fillStyle = g; cx.fillRect(0, 0, CO, y + r * 1.15);
  cx.save(); cx.beginPath(); cx.arc(x, y, r - 8, 0, 7); cx.fillStyle = '#123a5c'; cx.fill(); cx.clip();
  if (i.complete && i.naturalWidth) cx.drawImage(i, x - r, y - r, r * 2, r * 2); else { cx.fillStyle = '#ffe9a8'; cx.font = '800 96px "Be Vietnam Pro",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(b.ten.slice(0, 1).toUpperCase(), x, y + 6); }
  cx.restore(); cx.beginPath(); cx.arc(x, y, r - 5, 0, 7); cx.lineWidth = 9; cx.strokeStyle = '#f2bb48'; cx.stroke();
  cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(2,14,30,.92)'; cx.shadowColor = 'transparent';
  let t = nhan(b), c = 50; do { cx.font = '800 ' + c + 'px "Be Vietnam Pro",sans-serif'; } while (cx.measureText(t).width > CO - 20 && (c -= 3) > 26);
  cx.lineWidth = 10; cx.strokeText(t, x, 254); cx.fillStyle = '#fff'; cx.fillText(t, x, 254);
  t = fmt(b.d) + ' m'; cx.font = '800 38px "Be Vietnam Pro",sans-serif'; cx.lineWidth = 9; cx.strokeText(t, x, 302); cx.fillStyle = '#ffe08a'; cx.fillText(t, x, 302); tex.needsUpdate = true;
}

let ds = [], nay = null, co = true; const _q = {};
function banLai() { ds = []; co = !!(S.dua || S.g.man || S.g.practice || S.g.tut || S.g.daily || S.xem); nay = null; phao.visible = false; }      // gọi khi vào ván
function banStep(gg, dist, tt) {
  if (!gg || gg !== S.g || S.mode === 'over') { phao.visible = false; return; } if (S.mode !== 'play' && S.mode !== 'paused') return;
  const sc = R.score(gg); if (!co) { const a = dsBan(); if (a.length) { co = true; ds = a.filter(b => b.d > sc); } }      // vào ván trước khi danh sách về thì lấy muộn
  if (!nay && ds.length) {
    const b = ds[0], con = (b.d - sc) / Math.max(1, sc / Math.max(60, dist));      // điểm gồm cả ngọc nên ước theo nhịp của ván này
    if (sc > b.d) { ds.shift(); if (dist > 60) vuot(b); }
    else if (con < 62 && con > 26 && dist > 40) {
      let s = dist + con; if (S.kl && Math.abs(S.kl.s - s) < 7) s = S.kl.s + 7; for (const t of gg.turns) if (Math.abs(t.s - s) < 9) s = t.s + 9;
      nay = {b, s, cao: 0}; for (const d of gg.decks || []) if (s >= d.s0 - 8 && s <= d.sDropEnd + 8) nay.cao = 2.2; ds.shift(); ve(b);
    }
  }
  if (!nay) { phao.visible = false; return; }
  if (!nay.qua && sc > nay.b.d && (dist > nay.s - 1 || sc > nay.b.d + 25)) { nay.qua = true; vuot(nay.b); }
  phao.visible = dist < nay.s + 4; if (!phao.visible) { if (nay.qua) nay = null; return; }
  R.pathPos(gg, nay.s, FLOOR_W / 2 + .8, _q); const y = 3.9 + nay.cao + Math.sin(tt * 1.6) * .12;
  phao.position.set(_q.x, 0, _q.z); phao.rotation.y = -_q.h; bien.position.y = y; bien.rotation.z = Math.sin(tt * 1.1) * .05; day.position.y = y - .85; day.scale.y = y - .85;
}
function vuot(b) { nearPop('VƯỢT ' + nhan(b) + '!', 'luot'); Snd('ring'); buzz([12, 24, 18]); }
/* bảng kết quả: người bạn kế tiếp phía trước điểm sc, chỉ khi gần hơn kỷ lục của chính mình (moc) */
function banKe(sc, moc) { const b = S.g.daily || S.g.practice ? null : dsBan().find(b => b.d >= sc); return b && (moc <= sc || b.d < moc) ? {ten: nhan(b), con: b.d - sc + 1} : null; }
S.banKe = banKe;                                            // giao-dien.js gọi qua S để khỏi nạp vòng
export { banLai, banStep };
