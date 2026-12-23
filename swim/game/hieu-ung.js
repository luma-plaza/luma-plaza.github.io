/* LUMA SWIM — hiệu ứng ăn ngọc và né sát. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';
import { S, $, calm, beep } from 'swim/chung';
import { camera, stage } from 'swim/canh';
import { fish, spawnBub } from 'swim/ca';

S.combo = 0, S.lastPearl = -9, S.gulp = 0, S.fovKick = 0, S.renderMs = 0;
const speedFx = $('speedFx'), frameRing = new Float32Array(300); S.frameI = 0;
const vproj = new THREE.Vector3();
function toStage(pos) { vproj.copy(pos).project(camera); return {x: (vproj.x * .5 + .5) * stage.offsetWidth, y: (-vproj.y * .5 + .5) * stage.offsetHeight}; }
let dangBay = 0, chuNo = null;                               // hút cả chùm ngọc thì chỉ vài viên bay và một dòng chữ, không dồn hàng chục phần tử lên trang
function pearlFx(cb, pts) {
  if (chuNo && chuNo.isConnected && performance.now() - chuNo.t < 90) { chuNo.remove(); pts += chuNo.pts; }
  const p0 = toStage(v3p.set(fish.position.x, fish.position.y + .7, 0));
  const pop = document.createElement('div'); pop.className = 'pPop' + (cb >= 3 ? ' big' : ''); pop.style.left = p0.x + 'px'; pop.style.top = p0.y + 'px';
  chuNo = pop; pop.t = performance.now(); pop.pts = pts; pop.innerHTML = '+' + pts + (cb >= 2 ? '<small>COMBO ×' + cb + '</small>' : ''); stage.appendChild(pop); setTimeout(() => pop.remove(), 950);
  if (calm()) return;
  const hud = document.querySelector('.pearlI'), sr = stage.getBoundingClientRect();
  if (hud && sr.width && dangBay < 5) {
    const hr = hud.getBoundingClientRect(), k = stage.offsetWidth / sr.width, tx = (hr.left + hr.width / 2 - sr.left) * k, ty = (hr.top + hr.height / 2 - sr.top) * k;
    const fl = document.createElement('div'); fl.className = 'pFly'; dangBay++; fl.style.left = p0.x + 'px'; fl.style.top = p0.y + 'px'; stage.appendChild(fl);
    const an = fl.animate([{transform: 'translate(-50%,-50%) scale(1.4)', opacity: 1}, {transform: 'translate(' + (tx - p0.x) * .35 + 'px,' + ((ty - p0.y) * .35 - 40) + 'px) translate(-50%,-50%) scale(1.2)', opacity: 1, offset: .4}, {transform: 'translate(' + (tx - p0.x) + 'px,' + (ty - p0.y) + 'px) translate(-50%,-50%) scale(1)', opacity: 1}], {duration: 560, easing: 'cubic-bezier(.35,.1,.3,1)'});
    an.onfinish = () => { dangBay--; fl.remove(); const pb = $('pearls').parentNode; pb.classList.remove('pop'); requestAnimationFrame(() => pb.classList.add('pop')); beep(1568, .06, 'sine', .03); };
  }
  S.gulp = .2; S.fovKick = 3.2; for (let i = 0; i < 10; i++) spawnBub(fish.position.x, fish.position.y + .7, -.8, 1.2);
}
const v3p = new THREE.Vector3();
function nearPop(chu, lop) {
  if (calm()) return;
  const el = document.createElement('div'); el.className = 'nearPop' + (lop ? ' ' + lop : ''); el.textContent = chu || 'SÁT NÚT!'; stage.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

export { pearlFx, nearPop, speedFx, frameRing };
