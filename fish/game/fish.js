/* LUMA REEF (Hồ Cá VIP v2) — nhiều bể, thức ăn mua bằng Vàng, sinh thái cá ăn cá, đồng bộ lpSharedWallet */
(function () {
  'use strict';
  const A = window.AQUARIUM_CORE;
  const $ = id => document.getElementById(id);
  const K_FISH = 'lpFishState';
  const K_SW = 'lpSharedWallet';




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


  // ---------- nhạc nền Hồ Cá (audio/bgm-reef.m4a): sau lần chạm đầu, theo lpPrefs.music + mvol, dừng khi tab ẩn ----------
  (function reefMusic() {
    let bgm = null, tm = 0;
    const want = () => { const p = lsJ('lpPrefs') || {}; return p.music === false || document.hidden ? 0 : Math.min(1, p.mvol === undefined ? .8 : p.mvol) * .55; };
    function step() {
      if (!bgm) return; const t = want(); let v = bgm.volume; v += Math.max(-.03, Math.min(.03, t - v)); bgm.volume = Math.max(0, Math.min(1, v));
      if (t > 0 && bgm.paused) { const pr = bgm.play(); if (pr && pr.catch) pr.catch(() => {}); }
      else if (t === 0 && bgm.volume <= .001 && !bgm.paused) bgm.pause();
    }
    const first = () => { removeEventListener('pointerdown', first, true); removeEventListener('keydown', first, true);
      bgm = new Audio('audio/bgm-reef.m4a'); bgm.loop = true; bgm.preload = 'auto'; bgm.volume = 0; tm = setInterval(step, 80); step(); };
    addEventListener('pointerdown', first, true); addEventListener('keydown', first, true);
    document.addEventListener('visibilitychange', step);
  })();

  // ---------- âm thanh (WebAudio, theo lpPrefs.sfx) ----------
  let ac;
  const sfxOn = () => (lsJ('lpPrefs') || {}).sfx !== false;
  function audio() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  function noise(c, dur) {
    const b = c.createBuffer(1, Math.max(1, c.sampleRate * dur | 0), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = c.createBufferSource(); n.buffer = b; return n;
  }
  const vol = () => { const v = (lsJ('lpPrefs') || {}).svol; return v === undefined ? .9 : v; };
  // Tiếng cá rơi xuống nước: vút gió, "tõm" trầm, rồi lăn tăn bọt.
  function sfxSplash() {
    if (!sfxOn()) return;
    const c = audio(); if (!c) return;
    const t = c.currentTime, out = c.createGain(); out.gain.value = .9 * vol(); out.connect(c.destination);
    const w = noise(c, .5), wf = c.createBiquadFilter(), wg = c.createGain();
    wf.type = 'bandpass'; wf.Q.value = 1.2; wf.frequency.setValueAtTime(2600, t); wf.frequency.exponentialRampToValueAtTime(700, t + .5);
    wg.gain.setValueAtTime(.0001, t); wg.gain.exponentialRampToValueAtTime(.3, t + .05); wg.gain.exponentialRampToValueAtTime(.0001, t + .5);
    w.connect(wf).connect(wg).connect(out); w.start(t);
    const tt = t + .3;
    const sp = noise(c, .55), sf = c.createBiquadFilter(), sg = c.createGain();
    sf.type = 'lowpass'; sf.frequency.setValueAtTime(1800, tt); sf.frequency.exponentialRampToValueAtTime(260, tt + .5);
    sg.gain.setValueAtTime(.0001, tt); sg.gain.exponentialRampToValueAtTime(.7, tt + .02); sg.gain.exponentialRampToValueAtTime(.0001, tt + .55);
    sp.connect(sf).connect(sg).connect(out); sp.start(tt);
    const o = c.createOscillator(), og = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(420, tt); o.frequency.exponentialRampToValueAtTime(110, tt + .25);
    og.gain.setValueAtTime(.0001, tt); og.gain.exponentialRampToValueAtTime(.55, tt + .015); og.gain.exponentialRampToValueAtTime(.0001, tt + .32);
    o.connect(og).connect(out); o.start(tt); o.stop(tt + .35);
    [0, .09, .19, .3].forEach((d, i) => {
      const b = c.createOscillator(), bg = c.createGain(), f = 520 + i * 170 + Math.random() * 90;
      b.type = 'sine'; b.frequency.setValueAtTime(f, tt + .12 + d); b.frequency.exponentialRampToValueAtTime(f * 1.9, tt + .12 + d + .07);
      bg.gain.setValueAtTime(.0001, tt + .12 + d); bg.gain.exponentialRampToValueAtTime(.1, tt + .13 + d); bg.gain.exponentialRampToValueAtTime(.0001, tt + .2 + d);
      b.connect(bg).connect(out); b.start(tt + .12 + d); b.stop(tt + .24 + d);
    });
  }
  function sfxPellets() {
    if (!sfxOn()) return;
    const c = audio(); if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 6; i++) {
      const o = c.createOscillator(), g = c.createGain(), at = t + i * .05 + Math.random() * .02;
      o.type = 'sine'; o.frequency.setValueAtTime(900 + Math.random() * 500, at); o.frequency.exponentialRampToValueAtTime(380, at + .07);
      g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.1 * vol(), at + .005); g.gain.exponentialRampToValueAtTime(.0001, at + .09);
      o.connect(g).connect(c.destination); o.start(at); o.stop(at + .1);
    }
  }

  const esc = LumaConfirm.esc;
  const confirmBox = o => LumaConfirm.ask(Object.assign({root: document.querySelector('.reef')}, o));

  let st = A.normalizeState(lsJ(K_FISH));
  const ordersWas = st.ordersDay;
  A.ensureOrders(st, todayIso());
  if (ordersWas !== st.ordersDay) lsSet(K_FISH, st);   // lưu ngay, kẻo lên cấp rồi mở lại là đơn bị đổi
  let tab = 'tank', decor = false;
  const options = Object.assign({pace:1,bubbles:true,rays:true,labels:true},lsJ('lpReefOptions'));
  const applyOptions = () => {
    options.calm = !!lsJ('lpPrefs')?.calm;
    for (const key of ['bubbles','rays','labels','calm']) {
      $(key).checked = options[key];
      document.body.classList.toggle('reef-'+key,!!options[key]);
    }
    $('pace').value = String(options.pace);
  };
  $('options').onchange = e => {
    const key = e.target.id;
    if (key === 'calm') lsSet('lpPrefs',{...lsJ('lpPrefs'),calm:e.target.checked});
    else {
      options[key] = key === 'pace' ? Number(e.target.value) : e.target.checked;
      const {pace,bubbles,rays,labels} = options;
      lsSet('lpReefOptions',{pace,bubbles,rays,labels});
    }
    applyOptions();
  };
  function showOptions(open) {
    $('options').hidden = !open;
    document.querySelector('.reef').inert = open;
    $(open ? 'closeOptions' : 'openOptions').focus();
  }
  $('openOptions').onclick = () => showOptions(true);
  $('closeOptions').onclick = () => showOptions(false);
  $('options').onclick = e => { if (e.target === $('options')) showOptions(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('options').hidden) showOptions(false); });
  addEventListener('storage', e => { if (e.key === 'lpPrefs') applyOptions(); });
  addEventListener('pageshow', applyOptions);
  applyOptions();
  reefWater($('water'),options);
  const scene = createReefScene({st,options,save,toast,renderAll,updateFood:renderFoodBar,readWallet,writeWallet});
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

  const sheetOf = v => (v === 'silver' || v === 'crystal' ? 'normal' : (v || 'normal'));   // màu phụ dùng ảnh thường + bộ lọc màu trong CSS
  function fishSprite(sp, variant = 'normal') {
    return `<img class="fishSprite tn-${variant}" src="sprites/${sp.id}-${sheetOf(variant)}.webp" alt="" draggable="false">`;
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
    $('tankBg').style.filter = tk.filter || 'none';

    const hungry = list.filter(f => A.fishStage(f).hungry).length;
    $('careStatus').innerHTML = hungry ? IC.bowl + hungry : list.length ? IC.ok : '';
    $('careStatus').setAttribute('aria-label', hungry ? hungry + ' cá đang đói' : list.length ? 'Cá đã no' : '');
    $('careStatus').classList.toggle('hot', !!hungry);
    $('styleTank').innerHTML = IC.brush; $('styleTank').setAttribute('aria-label', 'Trang trí bể');


    const cost = A.nextSlotCost(tkState.slots);
    const btnEx = $('btnExpand');
    if (cost === null) {
      btnEx.disabled = true;
      btnEx.innerHTML = IC.slot + A.MAX_SLOTS + '/' + A.MAX_SLOTS;
    } else {
      btnEx.disabled = w.gold < cost;
      btnEx.innerHTML = `${IC.slot}${cost}<i class="gI"></i>`; btnEx.setAttribute('aria-label', 'Mở thêm 1 ô, giá ' + cost + ' Vàng');
    }

    const canOrd = st.orders.some(o => !o.claimed && A.orderPick(st, o));
    $('ordDot').hidden = !canOrd;
  }

  function renderTankBar() {
    $('tankBar').innerHTML = A.TANKS.map(t => {
      const owned = st.tanks[t.id] && st.tanks[t.id].owned;
      const on = st.activeTank === t.id;
      const count = owned ? A.fishInTank(st, t.id).length : 0;
      const sub = owned ? `${count}/${st.tanks[t.id].slots} cá` : `Mở ${t.cost}<i class="gI"></i>`;
      return `<button class="tkBtn ${on ? 'on' : ''} ${owned ? '' : 'locked'}" aria-pressed="${on}" data-tank="${t.id}">
        <span>${t.short}</span><small>${sub}</small>
      </button>`;
    }).join('');
  }

  function renderFoodBar() {
    const w = readWallet();
    $('foodBar').innerHTML = A.FOODS.map(fd => {
      const qty = (st.food && st.food[fd.id]) || 0;
      return `<div class="fdChip" data-kind="${fd.id}" title="${fd.name}: ${fd.desc}">
        <button class="portion" data-drag="${fd.id}" ${qty ? '' : 'disabled'}><i></i>${fd.name} <b>×${qty}</b></button>
        <button class="fdBuy" data-food="${fd.id}" ${w.gold >= fd.cost ? '' : 'disabled'}>+${fd.qty} (${fd.cost}<i class="gI"></i>)</button>
      </div>`;
    }).join('');
  }

  const IC = {
    lock: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    fang: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6c3 2 5 3 8 3s5-1 8-3c-1 6-4 11-8 14-4-3-7-8-8-14z"/></svg>',
    info: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
    give: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h12M11 6l6 6-6 6M20 5v14"/></svg>',
    bowl: '<svg class="ic ic-bowl" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-1.5 1-1.5 1-3M12 7c0-1.5 1-1.5 1-3M16 7c0-1.5 1-1.5 1-3"/></svg>',
    ok: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    brush: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4c-5 2-9 6-11 10l3 3c4-2 8-6 8-13zM9 14c-3 0-4 2-4 4 0 1-1 2-2 2 3 1 8 0 8-4"/></svg>',
    slot: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13v7M13 16.5h7"/></svg>',
    clock: '<svg class="ic ic-clock" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/></svg>',
    fish: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z"/><circle cx="8" cy="11" r="1"/></svg>'
  };
  // Số Vàng thật sẽ vào ví nếu bán ngay bây giờ (đã tính trần ngày)
  const quoteOf = f => A.reefQuote(st, A.sellPrice(f), todayIso(), A.byId(f.speciesId).cost);
  const sellNow = f => quoteOf(f).paid;
  function fishTag(f, info) {
    return info.mature ? '+' + sellNow(f) + '<i class="gI"></i>' : info.hungry ? IC.bowl : fmtTime(info.remainSec);
  }

  // Thanh thời gian lớn nổi trên đầu cá (hiện khi chạm vào cá, tự mờ dần).
  function paintBar(el, f, info) {
    const bar = el.querySelector('.fBar'); if (!bar) return;
    bar.querySelector('b').innerHTML = info.mature ? 'Trưởng thành · bán +' + sellNow(f) + '<i class="gI"></i>' : info.hungry ? 'Đói — cho ăn đi!' : 'Còn ' + fmtTime(info.remainSec);
    bar.querySelector('u').style.width = (info.pct * 100).toFixed(1) + '%';
    bar.classList.toggle('hungry', info.hungry); bar.classList.toggle('mature', info.mature);
  }

  function renderTank() {
    const list = A.fishInTank(st, st.activeTank);
    const box = $('tankCanvas');
    if (list.length === 0) {
      if (box.querySelector('.tankEmpty') && box.dataset.signature === st.activeTank) return;
      box.dataset.signature = st.activeTank;
      const tk = A.tankById(st.activeTank);
      box.innerHTML = `<div class="tankEmpty"><b>${tk.name} đang trống</b><span>Chọn cá giống trong cửa hàng.</span></div>`;
      return;
    }
    const signature = JSON.stringify(list.map(f => [f.id, f.variant, f.speciesId]));
    if (box.dataset.signature === signature && box.children.length === list.length && box.querySelector('.swimFish')) {
      list.forEach((f, i) => {
        const info = A.fishStage(f), el = box.children[i];
        el.classList.toggle('isHungry', info.hungry);
        el.classList.toggle('isMature', info.mature);
        el.querySelector('.fTag').innerHTML = fishTag(f, info);
        paintBar(el, f, info);
      });
      return;
    }
    box.dataset.signature = signature;
    box.innerHTML = list.map((f, idx) => {
      const sp = A.byId(f.speciesId);
      const info = A.fishStage(f);
      const cls = ['swimFish', 'v-' + (f.variant || 'normal')];
      if (info.hungry) cls.push('isHungry');
      if (info.mature) cls.push('isMature');
      const tag = fishTag(f, info);
      return `<div class="${cls.join(' ')}" data-fish="${f.id}" data-sheet="${sp.id}-${sheetOf(f.variant)}">
        <span class="body">${fishSprite(sp, f.variant)}<i class="strip"></i></span>
        <span class="fTag">${tag}</span>
        <span class="fBar"><b></b><i><u></u></i></span>
      </div>`;
    }).join('');
    list.forEach((f, i) => paintBar(box.children[i], f, A.fishStage(f)));
  }

  function renderPanel() {
    const body = $('panelBody');
    const w = readWallet();
    const list = A.fishInTank(st, st.activeTank);

    if (body.dataset.tab !== tab) {
      body.scrollTop = 0;
      document.querySelector('.habitat').scrollTop = 0;
    }
    body.dataset.tab = tab;
    document.querySelector('.reef').dataset.view = tab;
    document.querySelectorAll('.rTabs [data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
    $('panelTitle').textContent = {tank:'Cá trong bể', shop:'Cửa hàng', orders:'Đơn hàng', book:'Sách cá'}[tab];
    const collected = A.SPECIES.reduce((n, sp) => n + ['normal', 'gold', 'rainbow'].filter(v => st.book?.[sp.id]?.[v]).length, 0);
    $('panelCount').textContent = {tank:'', shop:'', orders:st.orders.filter(o => o.claimed).length + '/3 đơn', book:collected + '/24 đã sưu tầm'}[tab];
    if (tab === 'tank') { // tổng số cá + nút mở bảng liệt kê cá trong bể
      const tl = A.fishInTank(st, st.activeTank), slots = (st.tanks[st.activeTank] || {}).slots || tl.length;
      $('panelCount').innerHTML = `<button type="button" class="miniBtn" data-tank-list="1">${IC.fish}${tl.length}/${slots} ›</button>`; $('panelCount').firstChild.setAttribute('aria-label', 'Xem tất cả cá trong bể');;
    }
    if (scene.panel(tab,decor,body)) return;
    if (tab === 'tank') {
      if (list.length === 0) {
        body.innerHTML = `<div class="card"><div class="cardMain"><b>Chọn cá giống</b><small>Cá săn mồi khi đói có thể ăn cá nhỏ cùng bể.</small></div><button class="btnGold" data-go="shop">Mở Cửa hàng</button></div>`;
        return;
      }
      body.innerHTML = list.map(f => {
        const sp = A.byId(f.speciesId);
        const fd = A.foodById(sp.food);
        const info = A.fishStage(f);
        const vName = f.variant !== 'normal' ? ` · ${A.VARIANTS[f.variant].name}` : '';
        const badge = sp.predator ? '<span class="tagPred">⚠ Săn mồi</span>' : sp.prey ? '<span class="tagPrey">Cá mồi</span>' : '';
        const fdI = `<img class="fdI" src="food/${fd.id}.webp" alt="${fd.name}" title="${fd.name}">`;
        const status = info.mature
          ? `Trưởng thành`
          : info.hungry
            ? `${IC.bowl} cần 1 ${fdI}`
            : `${IC.clock}${fmtTime(info.remainSec)} · ${fdI} ${f.feedCount}/2`;
        return `<div class="card" data-fish-id="${f.id}" style="cursor:pointer">
          <div class="cardMain">
            <b>${fishSprite(sp, f.variant)}${sp.name}${vName} ${badge}</b>
            <small>${status}</small>
            <div class="prog"><i style="width:${(info.pct * 100).toFixed(1)}%"></i></div>
          </div>
          ${info.mature ? `<button class="miniBtn" data-sell="${f.id}">Bán +${sellNow(f)}<i class="gI"></i></button>` : `<button class="pct" disabled>${Math.round(info.pct * 100)}%</button>`}
        </div>`;
      }).join('');
      return;
    }

    if (tab === 'shop') {
      body.innerHTML = `<div class="sgBar"><button class="miniBtn" data-shop-guide="1" aria-label="Hướng dẫn độ hiếm và nuôi cá">${IC.info}</button></div>` + A.SPECIES.map(sp => {
        const lockedLv = sp.lv > st.level;
        const okTank = A.canPlaceInTank(st.activeTank, sp.id);
        const tkState = st.tanks[st.activeTank];
        const canBuy = !lockedLv && okTank && w.gold >= sp.cost && list.length < tkState.slots;
        const fd = A.foodById(sp.food);
        const homeTank = A.tankById(sp.tank);
        const badge = sp.predator ? `<span class="tagPred" title="Cá săn mồi: ăn cá nhỏ cùng bể" aria-label="Cá săn mồi">${IC.fang}</span>` : sp.prey ? '<span class="tagPrey" title="Cá mồi">·</span>' : '';
        const label = lockedLv ? `${IC.lock}${sp.lv}` : !okTank ? `${IC.lock}${homeTank.short}` : `${sp.cost}<i class="gI"></i>`;
        const rar = sp.cost >= 60 ? 'legend' : sp.cost >= 8 ? 'rare' : 'common';
        return `<div class="card fcard r-${rar} ${lockedLv || !okTank ? 'locked' : ''}">
          <div class="fArt">${fishSprite(sp)}</div>
          <b class="fName">${sp.name}</b>
          <div class="fTags">${badge}</div>
          <small class="fInfo"><img class="fdI" src="food/${fd.id}.webp" alt="${fd.name}" title="${fd.name}">${IC.clock}${fmtTime(sp.growSec)}<span class="fSell" title="Giá bán">${sp.sell}<i class="gI"></i></span></small>
          <button class="miniBtn buy ${lockedLv || !okTank ? 'ghost' : ''}" data-buy="${sp.id}" ${canBuy ? '' : 'disabled'} aria-label="${lockedLv ? 'Mở khóa ở cấp ' + sp.lv : !okTank ? 'Cần bể ' + homeTank.name : 'Mua ' + sp.name + ' giá ' + sp.cost + ' Vàng'}">${label}</button>
        </div>`;
      }).join('');
      return;
    }

    if (tab === 'orders') {
      const doneAll = st.orders.every(o => o.claimed);
      const head = `<div class="card summary ordSum" title="Xong cả 3 đơn nhận thêm +${A.ORDER_ALL_BONUS} Vàng" aria-label="Xong cả 3 đơn nhận thêm ${A.ORDER_ALL_BONUS} Vàng"><span class="ordDots">${st.orders.map(o => `<i class="${o.claimed ? 'on' : ''}"></i>`).join('')}</span><b>${doneAll ? IC.ok : '+' + A.ORDER_ALL_BONUS + '<i class="gI"></i>'}</b></div>`;
      body.innerHTML = head + st.orders.map(o => {
        const sp = A.byId(o.speciesId);
        const pick = !o.claimed && A.orderPick(st, o), match = pick && pick.fish;
        const req = o.variant === 'gold' ? `${sp.name} (Biến dị)` : sp.name;
        return `<div class="card">
          <div class="cardMain">
            <b title="${req}">${fishSprite(sp, o.variant === 'gold' ? 'gold' : 'normal')}<span class="ordN">×${o.need}</span>${o.variant === 'gold' ? '<span class="ordMut" title="Biến dị">✦</span>' : ''}<em class="ordP">${o.done}/${o.need}</em></b>
            <small class="ordR">+${o.claimed ? o.reward : A.reefQuote(st, o.reward, todayIso(), sp.cost * o.need).paid}<i class="gI"></i></small>
          </div>
          ${o.claimed ? `<button class="miniBtn ghost" disabled aria-label="Đã xong">${IC.ok}</button>` : `<button class="miniBtn" data-deliver="${o.id}" data-fid="${match ? match.id : ''}" ${match ? '' : 'disabled'} aria-label="${match ? 'Giao 1 con' : 'Chưa có cá phù hợp'}">${match ? IC.give : IC.lock}</button>`}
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
              <span class="bDot ${e.normal ? 'on' : ''}" title="Thường">${fishSprite(sp, 'normal')}</span>
              <span class="bDot ${e.gold ? 'on' : ''}" title="Hoàng kim">${fishSprite(sp, 'gold')}</span>
              <span class="bDot ${e.rainbow ? 'on' : ''}" title="Cầu vồng">${fishSprite(sp, 'rainbow')}</span>
              <span class="bDot opt ${e.crystal ? 'on' : ''}" title="Pha lê">${fishSprite(sp, 'crystal')}</span>
              <span class="bDot opt ${e.silver ? 'on' : ''}" title="Ánh bạc">${fishSprite(sp, 'silver')}</span>
            </div>
          </div>
          ${e.claimed ? '<button class="miniBtn ghost" disabled>Đã nhận</button>' : `<button class="miniBtn" data-book="${sp.id}" ${full ? '' : 'disabled'}>+${sp.bookBonus}<i class="gI"></i></button>`}
        </div>`;
      }).join('');
    }
  }

  function renderAll() {
    renderHeader();
    renderTankBar();
    renderFoodBar();
    scene.sync();
    renderTank();
    renderPanel();
  }

  function doTick() {
    const previousDay = st.ordersDay;
    A.ensureOrders(st, todayIso());   // mở qua nửa đêm vẫn có đơn của ngày mới
    if (previousDay !== st.ordersDay) save();
    const res = A.tick(st, Date.now());
    if (res.predations.length > 0) {
      save();
      const p = res.predations[0];
      toast(`⚠ ${p.predator.name} đói đã ăn mất ${p.prey.name} trong bể!`, 3600);
    } else if (res.newlyMature.length > 0) {
      save();
      const rare = res.newlyMature.find(x => x.variant !== 'normal' && !x.revealed);
      if (rare) toast(`✨ Biến dị ${A.VARIANTS[rare.variant].name}! ${rare.species.name} giá ×${A.VARIANTS[rare.variant].mult}!`, 3400);
    }
    if (res.autoFed) save();
    if (res.autoFed || previousDay !== st.ordersDay || res.predations.length || res.newlyMature.length || !$('tankBar').children.length) renderAll();
    else {
      renderHeader();
      renderTank();
      if (tab === 'tank' && st.fish.length) renderPanel();
    }
  }

  // Sự kiện chọn / mua bể
  $('tankBar').addEventListener('click', async e => {
    const btn = e.target.closest('.tkBtn');
    if (!btn) return;
    const tid = btn.dataset.tank;
    if (st.tanks[tid] && st.tanks[tid].owned) {
      st.activeTank = tid;
      save();
      renderAll();
    } else {
      const t0 = A.tankById(tid), g0 = readWallet().gold;
      if (g0 < t0.cost) return toast('Chưa đủ Vàng (cần ' + t0.cost + ' Vàng).');
      const okT = await confirmBox({kicker:'MỞ BỂ MỚI', title:t0.name, lines:['Thêm một bể để nuôi các loài cá riêng của nó.'], cost:t0.cost, gold:g0, okText:'MỞ BỂ'});
      if (!okT) return;
      const w = readWallet();
      const r = A.buyTank(st, tid, w.gold);
      if (!r.ok) return toast(r.err);
      writeWallet(r.goldAfter);
      save();
      toast(`Đã mở ${r.tank.name}!`);
      renderAll();
    }
  });

  // Mua cá: xác nhận → về bể → cá thả từ đỉnh màn hình xuống nước kèm tiếng "tõm".
  // ---------- MỞ HỘP khi mua cá: trứng rơi, rung, nứt, lộ độ hiếm ----------
  const RV = {
    normal:  { name: 'THƯỜNG',   c: '#8fd3ff', tier: 0 },
    silver:  { name: 'ÁNH BẠC',  c: '#e6eef8', tier: 1 },
    crystal: { name: 'PHA LÊ',   c: '#7fe9ff', tier: 2 },
    gold:    { name: 'HOÀNG KIM', c: '#ffcf4a', tier: 3 },
    rainbow: { name: 'CẦU VỒNG', c: '#ff7ad9', tier: 4 }
  };
  function tone(f, d, type, v, when, slide) {
    if (!sfxOn()) return; const c = audio(); if (!c) return;
    const t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * vol(), t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05);
  }
  const buzz = p => { try { const pr = lsJ('lpPrefs') || {}; if (pr.hap !== false && !pr.calm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
  // Thông tin hiện cùng lúc mở cá: kỹ năng dùng ở SWIM (mạnh hơn theo độ hiếm) + chỉ số trong Hồ Cá
  function rvInfo(sp, variant) {
    const S = window.SWIM_CORE, pw = S && S.VARIANT_POWER ? (S.VARIANT_POWER[variant] || 1) : 1;
    const perk = S && S.PERKS[sp.id], stats = S ? S.perkStats(sp.id, pw) : [];
    const price = A.sellPrice({speciesId: sp.id, variant}), fmtN = x => String(x).replace('.', window.LpLang ? LpLang.dec : ',');
    const food = A.foodById(sp.food), role = sp.predator ? 'Săn cá nhỏ khi đói' : sp.prey ? 'Cá mồi (dễ bị ăn)' : 'Hiền, ở yên';
    const skill = perk ? `<div class="rvSk"><small>KỸ NĂNG KHI BƠI Ở SWIM</small><b>${esc(perk.text)}</b>${stats.map(x => `<span>${esc(x.label)}: <em>${esc(x.val)}</em>${pw > 1 ? ' <i>(cá thường ' + esc(x.base) + ')</i>' : ''}</span>`).join('')}</div>` : '';
    const st = [['Giá bán', fmtN(price) + '<i class="gI"></i>'], ['Lớn sau', fmtTime(sp.growSec)], ['Thức ăn', esc(food.short)], ['Mở khóa', 'cấp ' + sp.lv]]
      .map(x => `<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join('');
    return skill + `<div class="rvSt">${st}</div><div class="rvRole">${role}</div>`;
  }
  function revealFish(sp, variant) {
    return new Promise(done => {
      const cfg = RV[variant] || RV.normal, t = cfg.tier, calm = !!(lsJ('lpPrefs') || {}).calm;
      const box = document.createElement('div'); box.className = 'rvl t' + t + ' v-' + variant; box.style.setProperty('--rc', cfg.c);
      const ORDER = ['normal', 'silver', 'crystal', 'gold', 'rainbow'], pct = A.variantPct(variant), one = Math.max(2, Math.round(100 / (pct || 1)));
      const odds = ORDER.map(v => `<span class="rvOd o-${v}" data-v="${v}" style="--oc:${RV[v].c}"><small>${RV[v].name}</small><b>${A.variantPct(v)}%</b></span>`).join('');
      box.innerHTML = `<div class="rvBg"></div><div class="rvRays"></div><div class="rvOdds" aria-hidden="true">${odds}</div>
        <div class="rvEgg"><i class="rvShine"></i><svg class="rvCk" viewBox="0 0 128 164" aria-hidden="true"><path class="c1" pathLength="1" d="M64 6 L58 30 L70 46 L56 66 L66 84"/><path class="c2" pathLength="1" d="M66 84 L48 96 L54 112 L34 124 M66 84 L86 94 L80 110 L100 118"/><path class="c3" pathLength="1" d="M4 82 L20 74 L34 88 L50 76 L64 90 L80 76 L96 90 L112 76 L124 84"/></svg></div>
        <div class="rvStack"><div class="rvFish">${fishSprite(sp, variant)}</div>
        <div class="rvTx"><small>${t ? 'ĐỘ HIẾM · 1 TRONG ' + one + ' LẦN MỞ' : 'MỞ HỘP'}</small><b>${cfg.name}<span class="rvPct">(${pct}%)</span></b><em>${esc(sp.name)}${t ? ' · giá ×' + A.VARIANTS[variant].mult : ''}</em></div>
        <div class="rvInfo">${rvInfo(sp, variant)}</div></div>
        <button type="button" class="rvGo gold">THẢ XUỐNG BỂ</button><div class="rvHint">Chạm để bỏ qua</div>`;
      document.body.appendChild(box);
      let phase = 0, closed = false; const timers = [];
      const at = (ms, fn) => timers.push(setTimeout(fn, ms));
      const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); box.classList.add('out'); setTimeout(() => { box.remove(); done(); }, 320); };
      const eggEl = box.querySelector('.rvEgg'), odEls = [...box.querySelectorAll('.rvOd')];
      const setGlow = c => box.style.setProperty('--gc', c);
      const lockOdds = () => { odEls.forEach(o => { o.classList.remove('cur'); o.classList.toggle('win', o.dataset.v === variant); }); setGlow(cfg.c); };
      // vỏ trứng tách đôi theo đường nứt rồi bay ra hai bên
      const shellSplit = () => {
        const r = eggEl.getBoundingClientRect(); if (!r.width) return;
        [['top', -1], ['bot', 1]].forEach(([k, d]) => {
          const h = document.createElement('i'); h.className = 'rvHalf ' + k; h.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
          box.appendChild(h);
          h.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${d * (40 + t * 8)}px,${d * (150 + t * 20)}px) rotate(${d * (28 + t * 6)}deg)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'forwards' }).onfinish = () => h.remove();
        });
      };
      // vòng sóng lan ra (độ hiếm cao: hai vòng)
      const rings = () => { for (let i = 0; i < (t >= 3 ? 2 : 1); i++) { const g = document.createElement('i'); g.className = 'rvRing'; g.style.animationDelay = (i * .18) + 's'; box.appendChild(g); setTimeout(() => g.remove(), 1400); } };
      // pháo giấy rơi (Hoàng kim, Cầu vồng)
      const confetti = () => {
        const cols = t >= 4 ? ['#ff7a9c', '#ffd24a', '#6dffb6', '#6ab4ff', '#d48aff'] : ['#ffcf4a', '#fff1b0', '#ffb62e'], n = t >= 4 ? 46 : 28;
        for (let i = 0; i < n; i++) {
          const c = document.createElement('i'); c.className = 'rvCf'; c.style.background = cols[i % cols.length]; c.style.left = (Math.random() * 100) + '%'; box.appendChild(c);
          const x = (Math.random() - .5) * 90;
          c.animate([{ transform: 'translate(0,-6vh) rotate(0)', opacity: 1 }, { transform: `translate(${x}px,106vh) rotate(${(Math.random() - .5) * 900}deg)`, opacity: .9 }], { duration: 1700 + Math.random() * 1500, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.2,.5,1)' }).onfinish = () => c.remove();
        }
      };
      const crack = () => {
        if (phase >= 2) return; phase = 2; timers.forEach(clearTimeout);
        box.classList.remove('shaking'); box.classList.add('cracked'); lockOdds(); shellSplit(); rings();
        if (t >= 3 && !calm) { box.classList.add('quake'); setTimeout(() => box.classList.remove('quake'), 700); }
        if (t >= 3 && !calm) confetti();
        tone(180, .25, 'sine', .3, 0, 60); tone(900, .08, 'square', .06, 0);
        const burst = [[784, 1046, 1318], [880, 1175, 1568], [1046, 1318, 1760], [1046, 1568, 2093], [1046, 1318, 1568, 2093, 2637]][t];
        burst.forEach((f, i) => { tone(f, t >= 3 ? .9 : .5, 'triangle', .1, .05 + i * (t >= 3 ? .09 : .07)); tone(f * 2, .4, 'sine', .035, .06 + i * .07); });
        if (t >= 3) tone(130, .9, 'sine', .25, 0, 50);
        buzz(t >= 4 ? [40, 40, 40, 40, 90] : t >= 3 ? [30, 30, 60] : t >= 1 ? [25] : [10]);
        if (window.LumaGold === undefined) {}
        const n = calm ? 8 : [10, 16, 24, 34, 50][t];
        for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.className = 'rvSp'; box.appendChild(s); const a = Math.random() * 6.283, r = 90 + Math.random() * (60 + t * 40); s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(0)`, opacity: 0 }], { duration: 700 + Math.random() * 700, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove(); }
        at(t >= 3 ? 1700 : 1100, () => { box.classList.add('ready'); });
        at(t <= 1 ? 2400 : 99999, close);
      };
      // rơi xuống → rung tăng dần (mỗi nhịp một tiếng tim đập) → nứt
      sfxSplash();
      at(450, () => { phase = 1; box.classList.add('shaking'); });
      const beats = [600, 1050, 1450, 1800, 2100, 2350, 2550, 2720]; beats.forEach((ms, i) => at(ms + 450, () => { tone(70 + i * 6, .16, 'sine', .35 + i * .03, 0, 45); if (t) tone(420 + i * 90, .12, 'sine', .02 + t * .006, .02); buzz(8 + i * 2); }));
      // con trỏ chạy qua dải tỉ lệ, chậm dần rồi dừng đúng ô độ hiếm vừa tung (kèm tiếng tích tắc)
      let lockAt = 2300;
      if (!calm) {
        const L = t ? 15 : 8, start = ((t - L) % 5 + 5) % 5; let ms = 700;
        for (let k = 0; k <= L; k++) {
          const idx = (start + k) % 5, v = ORDER[idx], last = k === L;
          at(ms, () => { odEls.forEach((o, i) => o.classList.toggle('cur', i === idx)); setGlow(RV[v].c); if (last) { tone(740, .14, 'triangle', .09); buzz(14); } else tone(520 + k * 26, .05, 'square', .028); });
          ms += 70 + k * 10;
        }
        lockAt = ms + 40;
      }
      at(lockAt, () => { box.classList.add('hint'); setGlow(cfg.c); odEls.forEach(o => o.classList.toggle('lock', o.dataset.v === variant)); });
      [900, 1600, 2300].forEach((ms, i) => at(ms + 450, () => { box.classList.add('ck' + (i + 1)); tone(300 - i * 40, .07, 'square', .05); }));
      at(Math.max(3350, lockAt + 650), crack);
      box.addEventListener('click', e => { if (phase < 2) crack(); else if (box.classList.contains('ready') || e.target.closest('.rvGo')) close(); });
    });
  }

  async function buyFishFlow(id) {
    const sp = A.byId(id), w0 = readWallet(), tk = A.tankById(st.activeTank);
    const ok = await confirmBox({
      kicker: 'THẢ CÁ VÀO ' + tk.name.toUpperCase(),
      art: fishSprite(sp),
      title: sp.name,
      lines: ['Lớn trong ' + fmtTime(sp.growSec) + ' · bán ' + sp.sell + ' Vàng',
        'Ăn ' + esc(A.foodById(sp.food).short) + (sp.predator ? ' · <em class="warn">săn cá nhỏ khi đói</em>' : '')],
      cost: sp.cost, gold: w0.gold, okText: 'THẢ XUỐNG BỂ'
    });
    if (!ok) return;
    const w = readWallet();
    const r = A.buyFish(st, id, w.gold, Date.now(), st.activeTank);
    if (!r.ok) return toast(r.err);
    writeWallet(r.goldAfter);
    save();
    const newId = st.nextFishId - 1;
    await revealFish(sp, r.variant);
    tab = 'tank'; decor = false;
    document.querySelectorAll('.rTabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === 'tank'));
    renderAll();
    sfxSplash();
    scene.dropIn(newId);
    toast(r.variant !== 'normal' ? `Đã thả ${sp.name} ${A.VARIANTS[r.variant].name} vào ${tk.name}!` : `Đã thả ${sp.name} vào ${tk.name}!`);
  }

  // Sự kiện mua thức ăn (có xác nhận)
  $('foodBar').addEventListener('click', async e => {
    const btn = e.target.closest('.fdBuy');
    if (!btn) return;
    const fd = A.foodById(btn.dataset.food);
    const w0 = readWallet();
    if (w0.gold < fd.cost) return toast('Chưa đủ Vàng (cần ' + fd.cost + ' Vàng).');
    const have = (st.food && st.food[fd.id]) || 0;
    const ok = await confirmBox({
      kicker: 'MUA THỨC ĂN',
      art: '<i class="pellet big" data-kind="' + fd.id + '"></i>',
      title: fd.name + ' ×' + fd.qty,
      lines: [esc(fd.desc || ''), 'Trong kho: <b>' + have + '</b> <em>›</em> <b>' + (have + fd.qty) + '</b>'],
      cost: fd.cost, gold: w0.gold
    });
    if (!ok) return;
    const w = readWallet();
    const r = A.buyFood(st, fd.id, w.gold);
    if (!r.ok) return toast(r.err);
    writeWallet(r.goldAfter);
    save();
    sfxPellets();
    toast(`Đã mua +${r.qtyAdded} ${r.food.name} (-${r.food.cost} Vàng)`);
    renderAll();
  });

  $('styleTank').onclick = () => {
    decor = true;
    document.querySelector('[data-tab=shop]').click();
  };
  $('stock').onclick = () => { decor = false; renderPanel(); };
  $('objects').onclick = () => { decor = true; renderPanel(); };

  $('btnExpand').addEventListener('click', async () => {
    const c0 = A.nextSlotCost(st.tanks[st.activeTank].slots), g0 = readWallet().gold;
    if (c0 === null) return;
    if (g0 < c0) return toast('Chưa đủ Vàng (cần ' + c0 + ' Vàng).');
    const okE = await confirmBox({kicker:'MỞ RỘNG BỂ', title:'+1 ô nuôi cá', lines:[A.tankById(st.activeTank).name + ': <b>' + st.tanks[st.activeTank].slots + '</b> <em>›</em> <b>' + (st.tanks[st.activeTank].slots + 1) + '</b> ô'], cost:c0, gold:g0});
    if (!okE) return;
    const w = readWallet();
    const r = A.expandTankSlot(st, st.activeTank, w.gold);
    if (!r.ok) return toast(r.err);
    writeWallet(r.goldAfter);
    save();
    toast(`Đã mở rộng ${A.tankById(st.activeTank).name} lên ${r.slots} ô!`);
    renderAll();
  });

  document.querySelectorAll('.rTabs [data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      tab = btn.dataset.tab;
      document.querySelectorAll('.rTabs [data-tab]').forEach(b => b.classList.toggle('on', b === btn));
      renderPanel();
    });
  });

  // Bán hoặc giao cá quý là mất hẳn: hỏi trước, nút vàng là giữ lại.
  const VQUY = ['crystal', 'gold', 'rainbow'];
  function askLose(f, kicker, line, okText) {
    const sp = A.byId(f.speciesId);
    return confirmBox({ kicker, art: fishSprite(sp, f.variant), title: `${sp.name} ${A.VARIANTS[f.variant].name}`, lines: [line, 'Không lấy lại được.'], okText, cancelText: 'GIỮ LẠI', giu: true });
  }

  async function handleSell(fid) {
    const f = st.fish.find(x => x.id === fid);
    if (f && f.mature && VQUY.includes(f.variant) && !await askLose(f, 'BÁN CÁ HIẾM', `Bán được <b>${sellNow(f)}</b> Vàng.`, 'BÁN')) return;
    const r = A.sellFish(st, fid, Date.now());
    if (!r.ok) return toast(r.err);
    const pay = A.reefPay(st, r.earned, todayIso(), r.cost);
    const w = readWallet();
    writeWallet(w.gold + pay.paid);
    if (window.LumaGold && pay.paid > 0) LumaGold.gain(pay.paid, { to: w.gold + pay.paid });
    save();
    toast(`Bán ${r.species.name} +${pay.paid} Vàng${pay.capped ? ' (vượt mức lời trong ngày, phần vượt chỉ nhận 20%)' : ''}${r.leveledUp ? ` · Lên cấp ${r.level}!` : ''}`, pay.capped ? 4200 : 2600);
    renderAll();
  }

  function dragScroll(el, axisIn) {
    if (!el) return;
    const axisNow = () => typeof axisIn === 'function' ? axisIn() : axisIn;
    let axis = axisNow();
    let down = false, moved = false, start = 0, pos = 0;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; axis = axisNow();
      start = axis === 'x' ? e.clientX : e.clientY;
      pos = axis === 'x' ? el.scrollLeft : el.scrollTop;
      el.classList.add('dragging');
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const d = (axis === 'x' ? e.clientX : e.clientY) - start;
      if (Math.abs(d) > 6) moved = true;
      if (moved) {
        if (axis === 'x') el.scrollLeft = pos - d;
        else el.scrollTop = pos - d;
      }
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      el.classList.remove('dragging');
    });
    el.addEventListener('click', e => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
  }
  dragScroll($('panelBody'), () => document.querySelector('.reef').dataset.view === 'tank' ? 'x' : 'y'); // màn Bể cá: danh sách cá cuộn ngang

  function ensureDetailEl() {
    let el = $('fishDetail');
    if (!el) {
      el = document.createElement('div');
      el.id = 'fishDetail';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      $('stage').appendChild(el);
      el.addEventListener('click', e => {
        if (e.target === el || e.target.closest('[data-fd-close]')) { el.hidden = true; return; }
        const openBtn = e.target.closest('[data-fd-open]');
        if (openBtn) { showFishDetail(Number(openBtn.dataset.fdOpen)); return; }
        const sellBtn = e.target.closest('[data-fd-sell]');
        if (sellBtn) { el.hidden = true; handleSell(Number(sellBtn.dataset.fdSell)); }
      });
    }
    return el;
  }

  function showFishDetail(fid) {
    const f = st.fish.find(x => x.id === fid);
    if (!f) return;
    const sp = A.byId(f.speciesId);
    const fd = A.foodById(sp.food);
    const info = A.fishStage(f);
    const tk = A.tankById(f.tankId || st.activeTank);
    const vInfo = A.VARIANTS[f.variant] || A.VARIANTS.normal;
    const pct = Math.round(info.pct * 100);
      const badge = sp.predator ? '<span class="tagPred">⚠ Săn mồi</span>' : sp.prey ? '<span class="tagPrey">Cá mồi</span>' : '';
    const statusText = info.mature ? 'Đã trưởng thành' : info.hungry ? `Đói — cần 1 ${fd.name}` : `Còn ${fmtTime(info.remainSec)}`;
    const S = window.SWIM_CORE;
    const pw = (S && S.VARIANT_POWER && S.VARIANT_POWER[f.variant]) || 1;
    const pk = S && S.perkOf ? S.perkOf(f.speciesId, pw) : null;
    const pkLines = S && S.perkLines ? S.perkLines(f.speciesId, pw) : [];
    const swimSkill = pk ? pk.text + (pkLines.length ? ' · ' + pkLines.join(', ') : '') : 'Không có';
    const el = ensureDetailEl();
    el.innerHTML = `<div class="fdSheet">
      <div class="fdHero v-${f.variant || 'normal'}">${fishSprite(sp, f.variant)}</div>
      <h3>${sp.name}</h3>
      <div class="fdSub">${vInfo.name}${badge ? ' · ' + badge : ''}</div>
      <div class="fdProg"><i style="width:${(info.pct * 100).toFixed(1)}%"></i></div>
      <div class="fdStats">
        <div><span>Trạng thái</span><b>${statusText} (${pct}%)</b></div>
        <div><span>Thức ăn</span><b>${fd.name} (${f.feedCount}/2)</b></div>
        <div><span>Môi trường</span><b>${tk ? tk.name : 'Hồ Cá VIP'}</b></div>
        <div><span>Kỹ năng SWIM</span><b>${swimSkill}</b></div>
        <div><span>Giá bán</span><b>${info.mature ? sellNow(f) : A.sellPrice(f)} Vàng${info.mature && quoteOf(f).capped ? '<small class="fdCap">Vượt mức lời trong ngày, phần vượt chỉ nhận 20%</small>' : ''}</b></div>
      </div>
      <div class="fdBtns">
        ${info.mature ? `<button class="btnGold" data-fd-sell="${f.id}">BÁN +${sellNow(f)} VÀNG</button>` : ''}
        <button class="btnSub" data-fd-close="1">Đóng</button>
      </div>
    </div>`;
    el.hidden = false;
  }

  // Bảng liệt kê cá trong bể: tổng số, từng loài, từng con (chạm một con để xem chi tiết)
  function showTankList() {
    const list = A.fishInTank(st, st.activeTank), tk = A.tankById(st.activeTank), slots = (st.tanks[st.activeTank] || {}).slots || list.length;
    const bySp = {}; list.forEach(f => { const n = A.byId(f.speciesId).name; bySp[n] = (bySp[n] || 0) + 1; });
    const sum = Object.keys(bySp).map(n => `${n} ×${bySp[n]}`).join(' · ') || 'Chưa có cá';
    const el = ensureDetailEl();
    el.innerHTML = `<div class="fdSheet">
      <h3>${tk ? tk.name : 'Bể cá'}</h3>
      <div class="fdSub">${list.length}/${slots} cá<br><small>${sum}</small></div>
      <div class="fdList">${list.map(f => {
        const sp = A.byId(f.speciesId), info = A.fishStage(f), vi = A.VARIANTS[f.variant] || A.VARIANTS.normal;
        const stt = info.mature ? 'Trưởng thành' : info.hungry ? 'Đang đói' : `Còn ${fmtTime(info.remainSec)}`;
        return `<button type="button" class="fdRow" data-fd-open="${f.id}"><span class="fdThumb v-${f.variant || 'normal'}">${fishSprite(sp, f.variant)}</span>
          <span class="fdTx"><b>${sp.name}</b><small>${vi.name} · ${stt} · ${info.mature ? sellNow(f) : A.sellPrice(f)} Vàng</small></span></button>`;
      }).join('')}</div>
      <div class="fdBtns"><button class="btnSub" data-fd-close="1">Đóng</button></div></div>`;
    el.hidden = false;
  }

  // Giữ vào cá đang bơi trong bể (~420ms) để mở bảng thông tin chi tiết
  (() => {
    const tc = $('tankCanvas');
    if (!tc) return;
    let holdT = null, sx = 0, sy = 0;
    const clearHold = () => { if (holdT) { clearTimeout(holdT); holdT = null; } };
    tc.addEventListener('pointerdown', e => {
      const fn = e.target.closest('.swimFish[data-fish]');
      if (!fn) return;
      clearHold();
      sx = e.clientX; sy = e.clientY;
      const fid = Number(fn.dataset.fish);
      holdT = setTimeout(() => { holdT = null; showFishDetail(fid); }, 420);
    });
    tc.addEventListener('pointermove', e => {
      if (holdT && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) clearHold();
    });
    tc.addEventListener('pointerup', clearHold);
    tc.addEventListener('pointercancel', clearHold);
    tc.addEventListener('pointerleave', clearHold);
  })();

  function showShopGuide(page) {
    const p = page ? 1 : 0;
    const S = window.SWIM_CORE;
    const sample = A.byId('goldfish') || A.SPECIES[0];
    const order = ['normal', 'silver', 'crystal', 'gold', 'rainbow'];
    const labels = {normal: 'Cơ bản', silver: 'Hiếm', crystal: 'Rất hiếm', gold: 'Cực hiếm', rainbow: 'HIẾM NHẤT'};
    const descs = {
      normal: 'Màu gốc của loài, dễ gặp nhất khi mua cá.',
      silver: 'Ánh bạc lấp lánh, bán được giá hơn cá thường.',
      crystal: 'Ánh pha lê xanh ngọc nổi bật trong bể.',
      gold: 'Hào quang vàng kim rực rỡ, rất hiếm.',
      rainbow: 'Sắc cầu vồng chuyển màu liên tục — đỉnh cao hiếm!'
    };
    const p0Html = `<h3>Độ hiếm của cá</h3>
      <p class="sgLead">Thứ tự từ <b>Thường</b> đến <b>Cầu vồng (hiếm nhất)</b>. Cá càng hiếm bán càng lời &amp; kỹ năng bên <b>LUMA SWIM</b> càng mạnh.</p>
      <div class="sgList">${order.map((v, i) => {
        const vi = A.VARIANTS[v] || {name: v, mult: 1};
        const pw = (S && S.VARIANT_POWER && S.VARIANT_POWER[v]) || 1;
        return `<div class="sgRow ${v === 'rainbow' ? 'best' : ''}">
          <span class="sgPrev v-${v}">${fishSprite(sample, v)}</span>
          <div class="sgInfo">
            <b>${i + 1}. ${vi.name} <em>${labels[v]}</em></b>
            <small>${descs[v]}</small>
            <small class="sgMeta">Giá bán ×${String(vi.mult).replace('.', ',')} · SWIM ×${String(pw).replace('.', ',')}</small>
          </div>
        </div>`;
      }).join('')}</div>`;
    const p1Html = `<h3>Cách nuôi &amp; săn cá hiếm</h3>
      <div class="sgTips">
        <div><b>1. Kéo thức ăn vào bể</b><small>Mua thức ăn ở thanh trên, kéo thả trực tiếp vào bể cho cá đang đói (ăn đủ 2 lần để lớn nhanh).</small></div>
        <div><b>2. Cá săn mồi &amp; cá mồi</b><small>Cá có nhãn ⚠ Săn mồi khi đói có thể ăn cá mồi nhỏ cùng bể — nhớ cho ăn đúng giờ.</small></div>
        <div><b>3. Thu hoạch &amp; giao đơn</b><small>Cá trưởng thành bán lấy Vàng hoặc giao vào mục <b>Đơn hàng</b> để nhận thưởng cao hơn.</small></div>
        <div><b>4. Dùng cá trong LUMA SWIM</b><small>Bấm giữ con cá đang bơi (hoặc bấm dòng cá trong bể) để xem <b>Kỹ năng SWIM</b> chi tiết của nó.</small></div>
      </div>`;
    let el = $('shopGuide');
    if (!el) {
      el = document.createElement('div');
      el.id = 'shopGuide';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      $('stage').appendChild(el);
      el.addEventListener('click', e => {
        if (e.target === el || e.target.closest('[data-sg-close]')) { el.hidden = true; return; }
        const go = e.target.closest('[data-sg-page]');
        if (go) showShopGuide(Number(go.dataset.sgPage));
      });
    }
    el.innerHTML = `<div class="sgSheet">
      ${p === 0 ? p0Html : p1Html}
      <div class="sgNav">
        <button data-sg-page="${p === 0 ? 1 : 0}">${p === 0 ? 'Tiếp: Cách nuôi ›' : '‹ Độ hiếm cá'}</button>
        <span>Trang ${p + 1} / 2</span>
        <button data-sg-close="1">Đóng</button>
      </div>
    </div>`;
    el.hidden = false;
  }

  $('panelCount').addEventListener('click', e => { if (e.target.closest('[data-tank-list]')) showTankList(); });
  $('panelTitle').addEventListener('click', () => { if (document.querySelector('.reef').dataset.view === 'tank') showTankList(); });
  $('panelBody').addEventListener('click', async e => {
    const btn = e.target.closest('button');
    if (!btn) {
      const row = e.target.closest('[data-fish-id]');
      if (row) showFishDetail(Number(row.dataset.fishId));
      return;
    }
    if (btn.dataset.shopGuide) { showShopGuide(0); return; }
    if (btn.dataset.go) {
      decor = false;
      tab = btn.dataset.go;
      document.querySelectorAll('.rTabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
      renderPanel();
      return;
    }
    if (btn.dataset.buy) {
      buyFishFlow(btn.dataset.buy);
      return;
    }
    if (btn.dataset.sell) {
      handleSell(Number(btn.dataset.sell));
      return;
    }
    if (btn.dataset.deliver) {
      const ord = st.orders.find(o => o.id === btn.dataset.deliver), pick = ord && A.orderPick(st, ord);
      if (!pick) return;
      if (pick.better && !await askLose(pick.fish, 'GIAO CÁ QUÝ HƠN ĐƠN CẦN', `Trong bể chỉ còn con này hợp đơn. Bán riêng được <b>${sellNow(pick.fish)}</b> Vàng.`, 'VẪN GIAO')) return;
      const r = A.deliverToOrder(st, ord.id, pick.fish.id, Date.now());
      if (!r.ok) return toast(r.err);
      let pay = {paid: 0};
      if (r.goldReward > 0) { pay = A.reefPay(st, r.goldReward, todayIso(), r.cost); writeWallet(readWallet().gold + pay.paid); if (window.LumaGold && pay.paid > 0) { if (r.allCompleted) LumaReward.show({ title: 'Đủ cả 3 đơn hàng', gold: pay.paid, to: readWallet().gold, tier: 4 }); else LumaGold.gain(pay.paid, { to: readWallet().gold }); } }
      save();
      if (!r.allCompleted || !pay.paid) toast(r.allCompleted ? 'Hoàn tất cả 3 đơn!' : r.orderCompleted ? `Xong đơn hàng +${pay.paid} Vàng!` : 'Đã giao 1 con cá vào đơn!');
      renderAll();
      return;
    }
    if (btn.dataset.book) {
      const r = A.claimBookReward(st, btn.dataset.book);
      if (!r.ok) return toast(r.err);
      writeWallet(readWallet().gold + r.reward);
      if (window.LumaGold) LumaReward.show({ title: 'Sách cá hoàn tất', gold: r.reward, to: readWallet().gold, tier: 5 });
      save();
      renderAll();
    }
  });

  ensureDetailEl().hidden = true;   // tạo sẵn để kit/look.js theo dõi được và làm mờ cảnh phía sau khi bảng mở
  doTick();
  // cho bạn bè ngắm bể (kit/live.js): gửi cả bể khi có thay đổi; máy người xem tự cho cá bơi
  if (window.LumaLive) LumaLive.game({id: 'reef', rate: 1, label: () => A.tankById(st.activeTank).name,
    snap: () => ({st: 'play', s: st}),
    apply: d => { const cu = JSON.stringify(st.fish.map(f => f.id)) + st.activeTank; for (const k in st) if (!(k in d.s)) delete st[k]; Object.assign(st, d.s); if (cu !== JSON.stringify(st.fish.map(f => f.id)) + st.activeTank || d.full) renderAll(); else { renderHeader(); renderTank(); scene.sync(); } }});
  if (!window.LumaXem) setInterval(doTick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !window.LumaXem) doTick(); });   // trở lại: tính ngay phần vắng mặt
})();
