/* LUMA REEF — cảm xúc khi nuôi: cảnh chào lúc quay lại, cá bay tới khách khi giao đơn.
   Chỉ dựng hình; luật và ví do fish.js giữ. Khoảnh khắc cá lớn xong nằm ở scene.js (máy quay). */
window.ReefCam = (() => {
  'use strict';
  const A = window.AQUARIUM_CORE, $ = id => document.getElementById(id), t_ = s => window.LpLang ? LpLang.t(s) : s;
  const DAI = 5;      // mỗi hàng nhiều nhất năm con, còn lại ghi +n

  function dong() {
    const el = $('chao'); if (!el || el.classList.contains('ra')) return false;
    document.querySelector('.reef').inert = false; el.classList.add('ra'); el.removeAttribute('id'); setTimeout(() => el.remove(), 380); return true;
  }
  function hang(ds, chu, anh, lop) {
    return ds.length ? `<div class="chNhom ${lop}"><b>${chu}</b><div class="chCa">${ds.slice(0, DAI).map((f, i) => `<span style="--i:${i}">${anh(f)}</span>`).join('')}${ds.length > DAI ? `<em>+${ds.length - DAI}</em>` : ''}</div></div>` : '';
  }
  /* o: {vang, lon[], doi[], mat[], moi:{chia,thieu}, anh(f), mon(food), calm, tieng, choAn()} */
  function chao(o) {
    const dem = {}; o.moi.chia.forEach(m => { dem[m.food] = (dem[m.food] || 0) + 1; });
    const du = o.moi.chia.length, thieu = Object.keys(o.moi.thieu);
    const ke = (d, ks) => ks.map(k => `<span>${o.mon(A.foodById(k))}${d[k]}</span>`).join('');
    const el = document.createElement('div'); el.id = 'chao'; el.className = 'nuocSau' + (o.calm ? ' yen' : '');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'chTen');
    el.innerHTML = `<div class="chTrong"><h3 id="chTen">Mừng bạn về</h3><p class="chVang"><span>Bạn vắng</span> <span>${o.vang}</span></p>
      ${hang(o.lon, `${o.lon.length} con đã lớn`, o.anh, 'lon')}${hang(o.doi, `${o.doi.length} con đang đói`, o.anh, 'doi')}
      ${o.mat.slice(0, 2).map(p => `<p class="chMat"><span>${p.predator.name}</span> <span>đói quá đã ăn mất</span> <span>${p.prey.name}</span></p>`).join('')}
      <div class="chMoi">${du ? `<span>Cần</span>${ke(dem, Object.keys(dem))}` : ''}${thieu.length ? `<span class="thieu">Kho thiếu</span>${ke(o.moi.thieu, thieu)}` : ''}</div>
      <button class="btnGold">${du ? 'CHO ĂN HẾT' : 'VÀO TRẠI'}</button>${du ? '<button class="nutChu">Để sau</button>' : ''}</div>`;
    $('stage').appendChild(el); document.querySelector('.reef').inert = true; o.tieng('quay');
    el.querySelector('.btnGold').onclick = () => { if (dong() && du) o.choAn(); };      // dong() chỉ đúng một lần, chạm hai lần không trừ mồi hai lần
    const sau = el.querySelector('.nutChu'); if (sau) sau.onclick = dong;
    el.querySelector('.btnGold').focus({ preventScroll: true });
  }
  if (window.LumaBack) LumaBack.add(dong);

  // Vị trí một phần tử theo đơn vị của khung 450
  function o450(el) { const s = $('stage').getBoundingClientRect(), k = s.width / $('stage').offsetWidth || 1, r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - s.left) / k, y: (r.top + r.height / 2 - s.top) / k, w: r.width / k }; }
  // Gọi trước khi vẽ lại màn đơn hàng; trả về hàm chạy cảnh giao sau khi vẽ xong
  function giaoTu(don) {
    if (!don) return () => {};
    const img = don.querySelector('.ordWant img'), a = o450(img), b = o450(don.querySelector('.ordWho img')), src = img.src, i = [...don.parentNode.querySelectorAll('.ordC')].indexOf(don);
    return (xong, calm) => {
      const den = () => {
        const mat = document.querySelectorAll('.ordC')[i], nguoi = mat && mat.querySelector('.ordWho img');
        if (nguoi && !calm) nguoi.animate([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
        const c = document.createElement('p'); c.className = 'camOn'; c.style.cssText = `left:${b.x}px;top:${b.y - b.w * .62}px`; c.textContent = xong ? 'Đẹp quá, cảm ơn!' : 'Cảm ơn!'; $('stage').appendChild(c); setTimeout(() => c.remove(), 1700);
        if (!calm && window.LpTim) for (let n = 0; n < (xong ? 5 : 2); n++) {
          const h = document.createElement('i'); h.className = 'giaoTim'; h.innerHTML = LpTim(); h.style.cssText = `left:${b.x}px;top:${b.y}px`; $('stage').appendChild(h);
          h.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(${(n - (xong ? 2 : .5)) * 26 - 10}px,${-70 - Math.random() * 40}px) scale(1)`, opacity: 0 }], { duration: 1000 + n * 90, easing: 'ease-out', fill: 'both' }).onfinish = () => h.remove();
        }
      };
      if (calm) return den();
      const c = document.createElement('img'); c.src = src; c.alt = ''; c.className = 'giaoCa'; c.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.w}px`; $('stage').appendChild(c);
      c.animate([{ transform: 'translate(-50%,-50%) scaleX(-1) scale(1)' }, { transform: `translate(calc(-50% + ${(b.x - a.x) * .5}px),calc(-50% - 54px)) scaleX(-1) scale(1.12)`, offset: .5 }, { transform: `translate(calc(-50% + ${b.x - a.x}px),calc(-50% + ${b.y - a.y}px)) scaleX(-1) scale(.35)`, opacity: .5 }], { duration: 520, easing: 'ease-in-out', fill: 'both' }).onfinish = () => { c.remove(); den(); };
    };
  }
  return { chao, dong, giaoTu };
})();
