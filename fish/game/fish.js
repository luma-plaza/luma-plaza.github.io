/* LUMA REEF (Hồ Cá VIP v2) — nhiều bể, thức ăn mua bằng Vàng, sinh thái cá ăn cá, đồng bộ lpSharedWallet */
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

  function readWallet() {
    const sw = lsJ(K_SW);
    if (sw && typeof sw.gold === 'number') {
      return { chips: Math.max(0, Math.floor(sw.chips || 0)), gold: Math.max(0, Math.floor(sw.gold || 0)) };
    }
    return { chips: 20000, gold: 5 };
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

  let st = A.normalizeState(lsJ(K_FISH));
  A.ensureOrders(st, todayIso());
  let tab = 'tank';
  let toastT = 0;

  function save() { lsSet(K_FISH, st); }
  function toast(msg, ms) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.hidden = true; }, ms || 2600);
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
    return `<svg viewBox="0 0 68 38" aria-hidden="true">
      <g class="tail"><path d="M13 19 L2 7 L6 19 L2 31 Z" fill="${c2}" opacity=".95"/></g>
      <path d="M26 8 Q38 0 48 10 Z" fill="${c2}" opacity=".85"/>
      <path d="M28 29 Q35 36 42 28 Z" fill="${c2}" opacity=".75"/>
      <ellipse cx="36" cy="19" rx="23" ry="11.5" fill="${c1}"/>
      <ellipse cx="40" cy="15" rx="13" ry="4.2" fill="#fff" opacity=".16"/>
      <circle cx="49" cy="16" r="2.8" fill="#0f172a"/>
      <circle cx="50" cy="15" r="1.1" fill="#fff"/>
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

    const active = st.activeTank;
    const tk = A.tankById(active);
    const tkState = st.tanks[active];
    const list = A.fishInTank(st, active);
    $('slotText').textContent = `${list.length}/${tkState.slots} ô`;
    $('tankNameTag').textContent = tk.name;
    $('tankBg').style.filter = tk.filter || 'none';

    const hungry = list.filter(f => A.fishStage(f).hungry).length;
    const hb = $('hungryBadge');
    hb.hidden = hungry === 0;
    hb.textContent = hungry;

    const cost = A.nextSlotCost(tkState.slots);
    const btnEx = $('btnExpand');
    if (cost === null) {
      btnEx.disabled = true;
      btnEx.textContent = `Đã đủ ${A.MAX_SLOTS}/${A.MAX_SLOTS} ô`;
    } else {
      btnEx.disabled = w.gold < cost;
      btnEx.textContent = `+1 ô (${cost} V)`;
    }

    const canOrd = st.orders.some(o => !o.claimed && st.fish.some(f => f.mature && f.speciesId === o.speciesId && (o.variant !== 'gold' || f.variant !== 'normal')));
    $('ordDot').hidden = !canOrd;
  }

  function renderTankBar() {
    $('tankBar').innerHTML = A.TANKS.map(t => {
      const owned = st.tanks[t.id] && st.tanks[t.id].owned;
      const on = st.activeTank === t.id;
      const count = owned ? A.fishInTank(st, t.id).length : 0;
      const sub = owned ? `${count}/${st.tanks[t.id].slots} cá` : `Mở ${t.cost}V`;
      return `<button class="tkBtn ${on ? 'on' : ''} ${owned ? '' : 'locked'}" data-tank="${t.id}">
        <span>${t.short}</span><small>${sub}</small>
      </button>`;
    }).join('');
  }

  function renderFoodBar() {
    const w = readWallet();
    $('foodBar').innerHTML = A.FOODS.map(fd => {
      const qty = (st.food && st.food[fd.id]) || 0;
      return `<div class="fdChip" title="${fd.name}: ${fd.desc}">
        <span>${fd.short}: <b>${qty}</b></span>
        <button class="fdBuy" data-food="${fd.id}" ${w.gold >= fd.cost ? '' : 'disabled'}>+${fd.qty} (${fd.cost}V)</button>
      </div>`;
    }).join('');
  }

  function renderTank() {
    const list = A.fishInTank(st, st.activeTank);
    const box = $('tankCanvas');
    if (list.length === 0) {
      const tk = A.tankById(st.activeTank);
      box.innerHTML = `<div class="tankEmpty"><b>${tk.name} đang trống</b><span>Mở thẻ Cửa hàng để thả cá phù hợp.<br>Lưu ý: mua thức ăn trước khi cá đói!</span></div>`;
      return;
    }
    box.innerHTML = list.map((f, idx) => {
      const sp = A.byId(f.speciesId);
      const info = A.fishStage(f);
      const left = 8 + ((idx * 27) % 68);
      const top = 16 + ((idx * 29) % 56);
      const cls = ['swimFish', 'v-' + (f.variant || 'normal')];
      if (info.hungry) cls.push('isHungry');
      if (info.mature) cls.push('isMature');
      const tag = info.mature ? `✨ Bán +${A.sellPrice(f)}V` : info.hungry ? '🍽️ Đói' : fmtTime(info.remainSec);
      return `<div class="${cls.join(' ')}" data-fish="${f.id}" style="left:${left}%;top:${top}%;animation-delay:-${(idx * 1.6).toFixed(1)}s">
        ${fishSvg(sp, f.variant)}
        <span class="fTag">${tag}</span>
      </div>`;
    }).join('');
  }

  function renderPanel() {
    const body = $('panelBody');
    const w = readWallet();
    const list = A.fishInTank(st, st.activeTank);

    if (tab === 'tank') {
      if (list.length === 0) {
        body.innerHTML = `<div class="card"><div class="cardMain"><b>Chưa có cá trong ${A.tankById(st.activeTank).name}</b><small>Thức ăn mua bằng Vàng ở thanh trên. Cẩn thận: cá săn mồi đói sẽ ăn cá mồi nhỏ chung bể!</small></div><button class="miniBtn" data-go="shop">Mở Cửa hàng</button></div>`;
        return;
      }
      body.innerHTML = list.map(f => {
        const sp = A.byId(f.speciesId);
        const fd = A.foodById(sp.food);
        const info = A.fishStage(f);
        const vName = f.variant !== 'normal' ? ` · ${A.VARIANTS[f.variant].name}` : '';
        const badge = sp.predator ? '<span class="tagPred">⚠ Săn mồi</span>' : sp.prey ? '<span class="tagPrey">🐟 Mồi</span>' : '';
        const status = info.mature
          ? `Trưởng thành${vName} · Bán ${A.sellPrice(f)} Vàng`
          : info.hungry
            ? `Đói — cần 1 ${fd.name} (bấm Cho ăn bể này)`
            : `Còn ${fmtTime(info.remainSec)} · ăn ${fd.short} (${f.feedCount}/2)`;
        return `<div class="card">
          <div class="cardMain">
            <b>${sp.name}${vName} ${badge}</b>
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
        const lockedLv = sp.lv > st.level;
        const okTank = A.canPlaceInTank(st.activeTank, sp.id);
        const tkState = st.tanks[st.activeTank];
        const canBuy = !lockedLv && okTank && w.gold >= sp.cost && list.length < tkState.slots;
        const fd = A.foodById(sp.food);
        const homeTank = A.tankById(sp.tank);
        const badge = sp.predator ? '<span class="tagPred">⚠ Săn mồi</span>' : sp.prey ? '<span class="tagPrey">🐟 Mồi</span>' : '';
        const tkTag = `<span class="tagTank">${sp.prey ? 'Mọi bể' : homeTank.short}</span>`;
        const label = lockedLv ? `Cấp ${sp.lv}` : !okTank ? homeTank.short : `Mua ${sp.cost}V`;
        return `<div class="card ${lockedLv || !okTank ? 'locked' : ''}">
          <div class="cardMain">
            <b>${sp.name} ${badge} ${tkTag}</b>
            <small>Ăn: ${fd.name} · Lớn ${fmtTime(sp.growSec)} · Bán ${sp.sell}V</small>
          </div>
          <button class="miniBtn ${lockedLv || !okTank ? 'ghost' : ''}" data-buy="${sp.id}" ${canBuy ? '' : 'disabled'}>${label}</button>
        </div>`;
      }).join('');
      return;
    }

    if (tab === 'orders') {
      const doneAll = st.orders.every(o => o.claimed);
      const head = `<div class="card"><div class="cardMain"><b>Đơn hàng hôm nay (${st.ordersDay})</b><small>${doneAll ? 'Đã hoàn thành cả 3 đơn (+5 Vàng)!' : 'Xong cả 3 đơn nhận thêm +5 Vàng.'}</small></div></div>`;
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
    renderTankBar();
    renderFoodBar();
    renderTank();
    renderPanel();
  }

  function doTick() {
    const res = A.tick(st, Date.now());
    if (res.predations.length > 0) {
      save();
      const p = res.predations[0];
      toast(`⚠ ${p.predator.name} đói đã ăn mất ${p.prey.name} trong bể!`, 3600);
    } else if (res.newlyMature.length > 0) {
      save();
      const rare = res.newlyMature.find(x => x.variant !== 'normal');
      if (rare) toast(`✨ Biến dị ${A.VARIANTS[rare.variant].name}! ${rare.species.name} giá ×${A.VARIANTS[rare.variant].mult}!`, 3400);
    }
    renderAll();
  }

  // Sự kiện chọn / mua bể
  $('tankBar').addEventListener('click', e => {
    const btn = e.target.closest('.tkBtn');
    if (!btn) return;
    const tid = btn.dataset.tank;
    if (st.tanks[tid] && st.tanks[tid].owned) {
      st.activeTank = tid;
      save();
      renderAll();
    } else {
      const w = readWallet();
      const r = A.buyTank(st, tid, w.gold);
      if (!r.ok) return toast(r.err);
      writeWallet(r.goldAfter);
      save();
      toast(`Đã mở ${r.tank.name}!`);
      renderAll();
    }
  });

  // Sự kiện mua thức ăn
  $('foodBar').addEventListener('click', e => {
    const btn = e.target.closest('.fdBuy');
    if (!btn) return;
    const w = readWallet();
    const r = A.buyFood(st, btn.dataset.food, w.gold);
    if (!r.ok) return toast(r.err);
    writeWallet(r.goldAfter);
    save();
    toast(`Đã mua +${r.qtyAdded} ${r.food.name} (-${r.food.cost} Vàng)`);
    renderAll();
  });

  $('btnFeed').addEventListener('click', () => {
    const r = A.feedTank(st, st.activeTank, Date.now());
    save();
    if (r.missingFood.length > 0) {
      const names = r.missingFood.map(id => A.foodById(id).name).join(', ');
      toast(`Thiếu ${names}! Bấm + trên kho thức ăn để mua.${r.fed > 0 ? ` (Đã cho ăn ${r.fed} con)` : ''}`, 3200);
    } else if (r.fed > 0) {
      toast(`Đã cho ăn ${r.fed} con cá trong bể!`);
    } else {
      toast('Chưa có con cá nào đói.');
    }
    renderAll();
  });

  $('btnExpand').addEventListener('click', () => {
    const w = readWallet();
    const r = A.expandTankSlot(st, st.activeTank, w.gold);
    if (!r.ok) return toast(r.err);
    writeWallet(r.goldAfter);
    save();
    toast(`Đã mở rộng ${A.tankById(st.activeTank).name} lên ${r.slots} ô!`);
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
      const r = A.buyFish(st, btn.dataset.buy, w.gold, Date.now(), st.activeTank);
      if (!r.ok) return toast(r.err);
      writeWallet(r.goldAfter);
      save();
      toast(`Đã thả ${A.byId(btn.dataset.buy).name} vào ${A.tankById(st.activeTank).name}!`);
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
