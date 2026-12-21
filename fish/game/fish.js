/* LUMA HỒ CÁ — giao diện bể cá kính viền vàng & đồng bộ Vàng chung lpSharedWallet */
(function () {
  'use strict';
  const A = window.AQUARIUM_CORE;
  const $ = id => document.getElementById(id);
  const K_FISH = 'lpFishState';
  const K_SW = 'lpSharedWallet';

  function fit() {
    const k = Math.min(innerWidth / 450, innerHeight / 900);
    document.documentElement.style.setProperty('--k', k.toFixed(4));
  }
  addEventListener('resize', fit);
  fit();

  const lsJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const todayIso = () => new Date().toLocaleDateString('sv-SE');

  // Đọc & ghi ví chung toàn Plaza (lpSharedWallet)
  function readWallet() {
    const sw = lsJ(K_SW);
    if (sw && typeof sw.gold === 'number') {
      return { chips: Math.max(0, Math.floor(sw.chips || 0)), gold: Math.max(0, Math.floor(sw.gold || 0)) };
    }
    return { chips: 20000, gold: 20 }; // tặng 20 Vàng khởi đầu nếu mở trực tiếp lần đầu
  }
  function writeWallet(gold) {
    const cur = readWallet();
    lsSet(K_SW, {
      chips: cur.chips,
      gold: Math.max(0, Math.floor(gold)),
      updatedAt: Date.now(),
      source: 'fish'
    });
  }

  let st = Object.assign(A.freshState(), lsJ(K_FISH) || {});
  A.ensureOrders(st, todayIso());
  let tab = 'tank';
  let toastT = 0;

  function save() { lsSet(K_FISH, st); }
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function fmtTime(sec) {
    if (sec <= 0) return 'Trưởng thành';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}g ${m}p`;
    if (m > 0) return `${m}p ${s}s`;
    return `${s}s`;
  }

  function fishSvg(sp, variant) {
    const c1 = variant === 'gold' ? '#facc15' : variant === 'rainbow' ? '#f472b6' : sp.color;
    const c2 = variant === 'gold' ? '#fef08a' : variant === 'rainbow' ? '#38bdf8' : sp.accent;
    return `<svg viewBox="0 0 64 36" aria-hidden="true">
      <path d="M10 18 L2 8 L4 18 L2 28 Z" fill="${c2}"/>
      <ellipse cx="34" cy="18" rx="22" ry="11" fill="${c1}"/>
      <path d="M28 7 Q38 1 44 9 Z" fill="${c2}" opacity=".9"/>
      <circle cx="46" cy="15" r="2.6" fill="#0f172a"/>
      <circle cx="47" cy="14" r="1" fill="#fff"/>
    </svg>`;
  }

  function renderHeader() {
    const w = readWallet();
    st.level = A.levelFromXp(st.xp);
    $('goldNum').textContent = w.gold.toLocaleString('vi-VN');
    $('lvNum').textContent = st.level;
    const nextXp = A.xpForNextLevel(st.level);
    const curBase = A.LEVEL_XP[st.level] || 0;
    if (nextXp === null) {
      $('xpFill').style.width = '100%';
      $('xpText').textContent = 'Cấp tối đa';
    } else {
      const pct = Math.min(100, Math.max(0, ((st.xp - curBase) / (nextXp - curBase)) * 100));
      $('xpFill').style.width = pct.toFixed(1) + '%';
      $('xpText').textContent = `${st.xp}/${nextXp} XP`;
    }
    $('slotText').textContent = `${st.fish.length}/${st.slots} ô`;

    const hungry = st.fish.filter(f => A.fishStage(f).hungry).length;
    const hb = $('hungryBadge');
    hb.hidden = hungry === 0;
    hb.textContent = hungry;

    const cost = A.nextSlotCost(st.slots);
    const btnEx = $('btnExpand');
    if (cost === null) {
      btnEx.disabled = true;
      btnEx.textContent = 'Đã đủ 10/10 ô';
    } else {
      btnEx.disabled = w.gold < cost;
      btnEx.innerHTML = `+1 ô bể (<span>${cost}</span> V)`;
    }

    const canOrd = st.orders.some(o => !o.claimed && st.fish.some(f => f.mature && f.speciesId === o.speciesId && (o.variant !== 'gold' || f.variant !== 'normal')));
    $('ordDot').hidden = !canOrd;
  }

  function renderTank() {
    const box = $('tankCanvas');
    if (st.fish.length === 0) {
      box.innerHTML = '<div class="tankEmpty"><b>Bể đang trống</b><span>Mở thẻ Cửa hàng bên dưới để thả cá đầu tiên nhé!</span></div>';
      return;
    }
    box.innerHTML = st.fish.map((f, idx) => {
      const sp = A.byId(f.speciesId);
      const info = A.fishStage(f);
      const left = 8 + ((idx * 27) % 68);
      const top = 16 + ((idx * 31) % 58);
      const cls = ['swimFish', 'v-' + (f.variant || 'normal')];
      if (info.hungry) cls.push('isHungry');
      if (info.mature) cls.push('isMature');
      const tag = info.mature ? `✨ Bán +${A.sellPrice(f)}V` : info.hungry ? '🍽️ Đói' : fmtTime(info.remainSec);
      return `<div class="${cls.join(' ')}" data-fish="${f.id}" style="left:${left}%;top:${top}%;animation-delay:-${(idx * 1.7).toFixed(1)}s">
        ${fishSvg(sp, f.variant)}
        <span class="fTag">${tag}</span>
      </div>`;
    }).join('');
  }

  function renderPanel() {
    const body = $('panelBody');
    const w = readWallet();

    if (tab === 'tank') {
      if (st.fish.length === 0) {
        body.innerHTML = '<div class="card"><div class="cardMain"><b>Chưa có cá trong bể</b><small>Vào thẻ Cửa hàng để mua Cá Bảy Màu (chỉ 2 Vàng, 3 phút lớn).</small></div><button class="miniBtn" data-go="shop">Mở Cửa hàng</button></div>';
        return;
      }
      body.innerHTML = st.fish.map(f => {
        const sp = A.byId(f.speciesId);
        const info = A.fishStage(f);
        const vName = f.variant !== 'normal' ? ` · ${A.VARIANTS[f.variant].name}` : '';
        const status = info.mature ? `Trưởng thành${vName} · Bán ${A.sellPrice(f)} Vàng` : info.hungry ? 'Đang đói — bấm Cho ăn cả bể để lớn tiếp' : `Còn ${fmtTime(info.remainSec)} (ăn ${f.feedCount}/2)`;
        return `<div class="card">
          <div class="cardMain">
            <b>${sp.name}${vName}</b>
            <small>${status}</small>
            <div class="prog"><i style="width:${(info.pct * 100).toFixed(1)}%"></i></div>
          </div>
          ${info.mature ? `<button class="miniBtn" data-sell="${f.id}">Bán +${A.sellPrice(f)}V</button>` : `<button class="miniBtn ghost" disabled>${Math.round(info.pct * 100)}%</button>`}
        </div>`;
      }).join('');
      return;
    }

    if (tab === 'shop') {
      body.innerHTML = A.SPECIES.map(sp => {
        const locked = sp.lv > st.level;
        const canBuy = !locked && w.gold >= sp.cost && st.fish.length < st.slots;
        const label = locked ? `Cấp ${sp.lv}` : `Mua ${sp.cost}V`;
        return `<div class="card ${locked ? 'locked' : ''}">
          <div class="cardMain">
            <b>${sp.name}</b>
            <small>Lớn ${fmtTime(sp.growSec)} · Bán ${sp.sell}V (Lời +${sp.sell - sp.cost}V)</small>
          </div>
          <button class="miniBtn ${locked ? 'ghost' : ''}" data-buy="${sp.id}" ${canBuy ? '' : 'disabled'}>${label}</button>
        </div>`;
      }).join('');
      return;
    }

    if (tab === 'orders') {
      const doneAll = st.orders.every(o => o.claimed);
      const head = `<div class="card"><div class="cardMain"><b>Đơn hàng hôm nay (${st.ordersDay})</b><small>${doneAll ? 'Đã hoàn thành cả 3 đơn (+20 Vàng)!' : 'Xong cả 3 đơn nhận thêm +20 Vàng.'}</small></div></div>`;
      body.innerHTML = head + st.orders.map(o => {
        const sp = A.byId(o.speciesId);
        const match = !o.claimed && st.fish.find(f => f.mature && f.speciesId === o.speciesId && (o.variant !== 'gold' || f.variant !== 'normal'));
        const req = o.variant === 'gold' ? `${sp.name} (Biến dị)` : sp.name;
        return `<div class="card">
          <div class="cardMain">
            <b>Cần ${o.need} ${req} (${o.done}/${o.need})</b>
            <small>Thưởng: +${o.reward} Vàng</small>
          </div>
          ${o.claimed ? '<button class="miniBtn ghost" disabled>Đã xong</button>' : `<button class="miniBtn" data-deliver="${o.id}" data-fid="${match ? match.id : ''}" ${match ? '' : 'disabled'}>${match ? 'Giao 1 con' : 'Chưa có'}</button>`}
        </div>`;
      }).join('');
      return;
    }

    if (tab === 'book') {
      body.innerHTML = A.SPECIES.map(sp => {
        const e = (st.book && st.book[sp.id]) || {};
        const full = e.normal && e.gold && e.rainbow;
        return `<div class="card">
          <div class="cardMain">
            <b>${sp.name}</b>
            <div class="bookDots">
              <span class="bDot ${e.normal ? 'on' : ''}">Thường</span>
              <span class="bDot ${e.gold ? 'on' : ''}">Hoàng kim</span>
              <span class="bDot ${e.rainbow ? 'on' : ''}">Cầu vồng</span>
            </div>
          </div>
          ${e.claimed ? '<button class="miniBtn ghost" disabled>Đã nhận</button>' : `<button class="miniBtn" data-book="${sp.id}" ${full ? '' : 'disabled'}>+${sp.bookBonus}V</button>`}
        </div>`;
      }).join('');
    }
  }

  function renderAll() {
    renderHeader();
    renderTank();
    renderPanel();
  }

  function doTick() {
    const newly = A.tick(st, Date.now());
    if (newly.length > 0) {
      save();
      const rare = newly.find(x => x.variant !== 'normal');
      if (rare) toast(`✨ Biến dị ${A.VARIANTS[rare.variant].name}! ${rare.species.name} giá ×${A.VARIANTS[rare.variant].mult}!`);
    }
    renderAll();
  }

  // Sự kiện nút
  $('btnFeed').addEventListener('click', () => {
    const r = A.feedAll(st, Date.now());
    save();
    toast(r.fed > 0 ? `Đã cho ăn ${r.fed} con cá!` : 'Chưa có con cá nào đói.');
    renderAll();
  });

  $('btnExpand').addEventListener('click', () => {
    const w = readWallet();
    const r = A.expandSlot(st, w.gold);
    if (!r.ok) return toast(r.err);
    writeWallet(r.goldAfter);
    save();
    toast(`Đã mở rộng bể lên ${r.slots} ô!`);
    renderAll();
  });

  document.querySelectorAll('.rTabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      tab = btn.dataset.tab;
      document.querySelectorAll('.rTabs button').forEach(b => b.classList.toggle('on', b === btn));
      renderPanel();
    });
  });

  function handleSell(fid) {
    const r = A.sellFish(st, fid, Date.now());
    if (!r.ok) return toast(r.err);
    const w = readWallet();
    writeWallet(w.gold + r.earned);
    save();
    toast(`Bán ${r.species.name} +${r.earned} Vàng${r.leveledUp ? ` · Lên cấp ${r.level}!` : ''}`);
    renderAll();
  }

  $('tankCanvas').addEventListener('click', e => {
    const el = e.target.closest('.swimFish');
    if (!el) return;
    const fid = Number(el.dataset.fish);
    const f = st.fish.find(x => x.id === fid);
    if (!f) return;
    const info = A.fishStage(f);
    if (info.mature) handleSell(fid);
    else if (info.hungry) $('btnFeed').click();
  });

  $('panelBody').addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.go) {
      tab = btn.dataset.go;
      document.querySelectorAll('.rTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
      renderPanel();
      return;
    }
    if (btn.dataset.buy) {
      const w = readWallet();
      const r = A.buyFish(st, btn.dataset.buy, w.gold, Date.now());
      if (!r.ok) return toast(r.err);
      writeWallet(r.goldAfter);
      save();
      toast(`Đã thả ${A.byId(btn.dataset.buy).name} vào bể!`);
      renderAll();
      return;
    }
    if (btn.dataset.sell) {
      handleSell(Number(btn.dataset.sell));
      return;
    }
    if (btn.dataset.deliver) {
      const r = A.deliverToOrder(st, btn.dataset.deliver, Number(btn.dataset.fid), Date.now());
      if (!r.ok) return toast(r.err);
      if (r.goldReward > 0) writeWallet(readWallet().gold + r.goldReward);
      save();
      toast(r.allCompleted ? `Hoàn tất cả 3 đơn! +${r.goldReward} Vàng!` : r.orderCompleted ? `Xong đơn hàng +${r.goldReward} Vàng!` : 'Đã giao 1 con cá vào đơn!');
      renderAll();
      return;
    }
    if (btn.dataset.book) {
      const r = A.claimBookReward(st, btn.dataset.book);
      if (!r.ok) return toast(r.err);
      writeWallet(readWallet().gold + r.reward);
      save();
      toast(`Sách cá hoàn tất +${r.reward} Vàng!`);
      renderAll();
    }
  });

  doTick();
  setInterval(doTick, 1000);
})();
