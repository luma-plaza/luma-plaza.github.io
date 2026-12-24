/* LUMA REEF (Hồ Cá VIP v2) — nhiều hồ, thức ăn mua bằng Vàng, sinh thái cá ăn cá, đồng bộ lpSharedWallet */
(function () {
  'use strict';
  const A = window.AQUARIUM_CORE;
  const $ = id => document.getElementById(id);
  const K_FISH = 'lpFishState', K_CANH = 'lpCanhState', C = window.CANH_CORE;
  const K_SW = 'lpSharedWallet';




  // Bản thử ?mau=1: xem trọn đời một con Koi trong khoảng 40 giây. Hồ và ví nằm trong bộ nhớ, không đụng dữ liệu thật.
  const MAU = /[?&]mau=1/.test(location.search), tam = {};
  if (MAU) {
    A.byId('koi').growSec = 36;
    if (window.LumaGuide) LumaGuide.tourSeen = () => true;   // không bật mẹo lần đầu giữa lúc xem thử
    tam[K_SW] = {chips: 0, gold: 999};
    tam[K_FISH] = Object.assign(A.freshState(), {xp: 1600, food: {algae: 10, worm: 20, meat: 5}});
  }
  const lsJ = k => { if (MAU && (k === K_FISH || k === K_SW)) return tam[k]; try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { if (MAU && (k === K_FISH || k === K_SW)) { tam[k] = v; return; } try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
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


  // Âm thanh: game/sound.js. Ở đây chỉ còn chuông tổng hợp của màn mở hộp (hàm tone).
  const tieng = (n, x, to) => ReefSound.play(n, x, to), amBe = () => ReefSound.tank(st.activeTank);
  const audio = () => ReefSound.ctx(), sfxOn = () => ReefSound.volume() > 0, vol = () => ReefSound.volume();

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
  addEventListener('pageshow', e => { if (e.persisted && !MAU && !window.LumaXem) location.reload(); else applyOptions(); });      // Bể Cảnh có thể vừa đổi kho thức ăn và đàn cá: đọc lại từ đầu
  applyOptions();
  const nuoc = reefWater($('water'),options);
  const scene = createReefScene({st,options,save,toast,renderAll,updateFood:renderFoodBar,readWallet,writeWallet,sound:(n,x,to) => tieng(n,x,to),buzz:p => buzz(p),onFish,buyFood,hop:(b,to) => hopAm(b,to),ban:() => banBe()});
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
    const s = sec % 60, en = window.LpLang && LpLang.isEn, G = en ? 'h' : 'g', P = en ? 'm' : 'p';
    if (h > 0) return m ? `${h}${G} ${m}${P}` : `${h}${G}`;
    if (m > 0) return s ? `${m}${P} ${s}s` : `${m}${P}`;
    return `${s}s`;
  }

  const sheetOf = v => (v === 'silver' || v === 'crystal' ? 'normal' : (v || 'normal'));   // dải bơi (máy không có WebGL): màu phụ dùng dải thường + bộ lọc màu trong CSS. Ảnh tĩnh thì đủ 5 màu, xem tools/lam-mau-ca.js
  function fishSprite(sp, variant = 'normal') {
    return `<img class="fishSprite tn-${variant}" src="sprites/${sp.id}-${variant || 'normal'}.webp" alt="" draggable="false">`;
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
    const tkState = st.tanks[active];
    const list = A.fishInTank(st, active);

    // nút trên mặt nước: từng loại mồi cá đang thèm và số con; kho không đủ thì số đỏ
    const need = canAn(), hungry = Object.values(need).reduce((a, b) => a + b, 0);
    const fa = $('feedAll'); fa.hidden = !hungry;
    dat(fa, A.FOODS.filter(fd => need[fd.id]).map(fd => `<span class="${(st.food[fd.id] || 0) < need[fd.id] ? 'thieu' : ''}">${mon(fd)}<b>${need[fd.id]}</b></span>`).join(''));
    danhDau(need);
    fa.setAttribute('aria-label', 'Rắc thức ăn cho ' + hungry + ' cá đang đói');
    $('styleTank').innerHTML = IC.brush;
    $('tankList').innerHTML = IC.fish + '<b>' + list.length + '/' + tkState.slots + '</b>';

    const canOrd = st.orders.some(o => !o.claimed && A.orderPick(st, o));
    $('ordDot').hidden = !canOrd;
  }

  // Nhãn hồ: số đỏ = cá đang đói; icon đơn hàng = có cá giao được đơn; icon Vàng = có cá lớn bán được (có đơn thì chỉ hiện đơn).
  // Chạy mỗi giây nên chỉ sửa phần đổi, không dựng lại nút (dựng lại đúng lúc đang chạm là mất cú chạm).
  function renderTankBar() {
    const bar = $('tankBar'), t_ = window.LpLang ? LpLang.t : s => s, giao = {};
    st.orders.forEach(o => { const p = !o.claimed && A.orderPick(st, o); if (p) giao[p.fish.tankId || 'freshwater'] = 1; });
    if (bar.children.length !== A.TANKS.length) bar.innerHTML = A.TANKS.map(t => `<button class="tkBtn" data-tank="${t.id}"><span class="tkTen">${t.short}<b class="tkDoi" hidden></b></span><small></small></button>`).join('');
    A.TANKS.forEach((t, i) => {
      const btn = bar.children[i], owned = !!(st.tanks[t.id] && st.tanks[t.id].owned), on = st.activeTank === t.id;
      const ca = owned ? A.fishInTank(st, t.id) : [], gd = ca.map(f => A.fishStage(f)), doi = gd.filter(g => g.hungry).length, lon = gd.filter(g => g.mature).length, don = owned && giao[t.id];
      btn.classList.toggle('on', on); btn.classList.toggle('locked', !owned); btn.setAttribute('aria-pressed', on);
      const so = btn.querySelector('.tkDoi'); so.hidden = !doi; dat(so, doi ? String(doi) : '');
      const soCa = owned ? `${ca.length}/${st.tanks[t.id].slots} cá` : '';
      const bao = don ? '<img class="tkBao" src="img/nav-orders.webp" alt="" draggable="false">' : lon ? '<i class="gI tkBao"></i>' : '';
      dat(btn.querySelector('small'), owned ? soCa + bao : `Mở ${t.cost}<i class="gI"></i>`);
      const viec = [doi && t_(`${doi} cá đang đói`), don && t_('Có cá giao được đơn hàng'), lon && t_(`${lon} cá đã lớn, bán được`)].filter(Boolean);
      const tip = '<b>' + t_(t.name) + '</b> ' + (viec.length ? viec.join(' · ') : t_(owned ? 'Chưa có việc cần làm.' : 'Chạm để mở hồ này.'));
      if (btn._tip !== tip) { btn._tip = tip; btn.setAttribute('data-tip', tip); }
    });
    veCua();
  }

  // Tình trạng từng game cho cửa vào (game/cua.js): html = dòng dưới tên, so = số đỏ, tip = lời nhấn giữ, anh = cảnh
  const SAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>';
  const CANH = { freshwater: 'img/be-ngot.webp', tropical: 'img/be-thuysinh.webp', royal: 'img/be-hoanggia.webp' };
  const TIN = {
    nuoi(t_) {
      const gd = st.fish.map(f => A.fishStage(f)), doi = gd.filter(g => g.hungry).length, don = st.orders.some(o => !o.claimed && A.orderPick(st, o)), lon = gd.some(g => g.mature);
      const viec = [doi && t_(`${doi} cá đang đói`), don && t_('Có cá giao được đơn hàng'), lon && t_('Có cá lớn bán được')].filter(Boolean);
      return { so: doi, anh: CANH[st.activeTank], tip: '<b>' + t_('Trại Cá') + '</b> ' + (viec.length ? viec.join(' · ') : t_('Chưa có việc cần làm.')),
        html: `<span>Cấp ${st.level}</span><span>${doi ? `${doi} cá đang đói` : `${st.fish.length} cá`}</span>` + (don ? '<img class="tkBao" src="img/nav-orders.webp" alt="" draggable="false">' : '') + (lon ? '<i class="gI tkBao"></i>' : '') };
    },
    canh(t_) {
      const s = C.docLuu(lsJ(K_CANH)); if (s.t) C.tick(s, Date.now()); const c = C.can(s), viec = [c.tay && t_('Có cá chờ chia tay'), c.an && t_(`${c.an} cá đang đói`), c.nuoc && t_('Cần thay nước'), c.reu && t_('Kính bám rêu')].filter(Boolean);
      return { so: c.an, html: `<span>${s.ca.length}/${s.cho} cá</span>` + (viec.length ? `<span>${viec[0]}</span>` : ''), tip: '<b>' + t_('Bể Cảnh') + '</b> ' + (viec.length ? viec.join(' · ') : t_('Đem cá đã lớn về làm cảnh, chăm khéo thì cá ở với bạn lâu hơn.')) };
    },
    vua(t_) {
      const best = Number((lsJ('lpVuaState') || {}).best) || 0;
      return { html: best > 0 ? `<span>Kỷ lục: ${best.toLocaleString('vi-VN')}</span>` : '', tip: '<b>' + t_('Vua Rạn') + '</b> ' + t_('Ăn con nhỏ hơn để lớn lên, hạ Chúa vực là lên ngôi.') };
    },
    ran(t_) {
      const sao = (lsJ('lpRanState') || {}).sao || {}, qua = Object.keys(sao).filter(k => sao[k] & 1).length, tong = Object.values(sao).reduce((n, b) => n + (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), 0);
      return { html: `<span>Màn ${Math.min(15, qua + 1)}/15</span><span class="cuaSao">${SAO}${tong}/45</span>`, tip: '<b>' + t_('Giữ Rạn') + '</b> ' + t_('Chế độ chơi nhanh: cho cá ăn, nhặt ngọc, bắn thú dữ.') };
    }
  };
  function veCua() {
    if ($('cua').hidden) return;
    dat($('cuaVang'), readWallet().gold.toLocaleString('vi-VN'));
    const loai = [...new Set(st.fish.map(f => f.speciesId))].slice(0, 3); for (const id of ['koi', 'goldfish', 'guppy']) if (loai.length < 3 && !loai.includes(id)) loai.push(id);
    dat($('cuaCa'), loai.map(id => `<img class="${id}" src="sprites/cua/${id}.webp" alt="" draggable="false">`).join(''));
    ReefCua.ve();
  }

  // Mỗi loại thức ăn đang có mấy con đói cần
  function canAn() {
    const need = {}; for (const f of A.fishInTank(st, st.activeTank)) if (A.fishStage(f).hungry) { const k = A.byId(f.speciesId).food; need[k] = (need[k] || 0) + 1; }
    return need;
  }
  const mon = fd => `<img class="fdI" src="food/${fd.id}.webp" alt="${fd.name}" draggable="false">`;
  const dat = (el, html) => { if (el._html !== html) { el._html = html; el.innerHTML = html; } };   // chỉ vẽ lại khi đổi, kẻo ảnh nháy mỗi giây
  const danhDau = need => document.querySelectorAll('.fdChip').forEach(c => c.classList.toggle('can', !!need[c.dataset.kind]));

  function renderFoodBar() {
    const w = readWallet();
    $('foodBar').innerHTML = A.FOODS.map(fd => {
      const qty = (st.food && st.food[fd.id]) || 0;
      return `<div class="fdChip" data-kind="${fd.id}">
        <button class="portion ${qty ? '' : 'het'}" data-drag="${fd.id}" title="${fd.name}: ${fd.desc}" aria-label="${fd.name}: ${fd.desc}"><i></i><b>${qty}</b></button>
        <button class="fdBuy" data-food="${fd.id}" ${w.gold >= fd.cost ? '' : 'disabled'} aria-label="Mua ${fd.qty} ${fd.name}, giá ${fd.cost} Vàng">+</button>
      </div>`;
    }).join('');
    danhDau(canAn());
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
    return info.hungry ? mon(A.foodById(A.byId(f.speciesId).food)) : '';   // con đói nghĩ tới đúng món nó ăn
  }

  // Thanh thời gian lớn nổi trên đầu cá (hiện khi chạm vào cá, tự mờ dần).
  function paintBar(el, f, info) {
    const bar = el.querySelector('.fBar'); if (!bar) return;
    const fd = A.foodById(A.byId(f.speciesId).food);
    dat(bar.querySelector('b'), info.mature ? 'Trưởng thành · bán +' + sellNow(f) + '<i class="gI"></i>' : info.hungry ? 'Thèm ' + mon(fd) + fd.name : 'Còn ' + fmtTime(info.remainSec));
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
      box.innerHTML = `<div class="tankEmpty ${box.querySelector('.swimFish') ? '' : 'ngay'}"><b>${tk.name} đang trống</b><span>Chọn cá giống trong cửa hàng.</span><button class="btnGold" data-go="shop">Mở Cửa hàng</button></div>`;
      return;
    }
    const signature = JSON.stringify(list.map(f => [f.id, f.variant, f.speciesId]));
    if (box.dataset.signature === signature && box.children.length === list.length && box.querySelector('.swimFish')) {
      list.forEach((f, i) => {
        const info = A.fishStage(f), el = box.children[i];
        el.classList.toggle('isHungry', info.hungry);
        el.classList.toggle('isMature', info.mature);
        dat(el.querySelector('.fTag'), fishTag(f, info));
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
        <span class="body">${fishSprite(sp, sheetOf(f.variant))}<i class="strip"></i></span>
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
    $('panelTitle').textContent = {tank:'Cá trong hồ', shop:'Cửa hàng', orders:'Đơn hàng', book:'Sách cá'}[tab];
    const collected = A.SPECIES.reduce((n, sp) => n + ['normal', 'gold', 'rainbow'].filter(v => st.book?.[sp.id]?.[v]).length, 0);
    $('panelCount').textContent = {tank:'', shop:'', orders:st.orders.filter(o => o.claimed).length + '/3 đơn', book:collected + '/24 đã sưu tầm'}[tab];
    if (tab === 'shop') $('panelCount').innerHTML = `<button class="miniBtn" data-shop-guide="1" aria-label="Hướng dẫn độ hiếm và nuôi cá">${IC.info}</button>`;
    if (scene.panel(tab,decor,body)) return;
    if (tab === 'tank') { body.innerHTML = ''; return; }   // cá xem ngay trong hồ; danh sách nằm ở nút góc phải

    if (tab === 'shop') {
      const tkState = st.tanks[st.activeTank], full = list.length >= tkState.slots;
      // mua được ở hồ này → cần hồ khác → chưa đủ cấp
      const rank = sp => (sp.lv > st.level ? 2 : A.canPlaceInTank(st.activeTank, sp.id) ? 0 : 1);
      const dau = full ? `<div class="chDay"><span>Hồ đã đầy.</span><button class="nutChu" data-tank-list="1">Danh sách cá ›</button></div>` : '';
      body.innerHTML = dau + A.SPECIES.slice().sort((a, b) => rank(a) - rank(b)).map(sp => {
        const lockedLv = sp.lv > st.level, okTank = A.canPlaceInTank(st.activeTank, sp.id);
        const fd = A.foodById(sp.food), homeTank = A.tankById(sp.tank), poor = w.gold < sp.cost;
        const badge = sp.predator ? `<span class="tagPred" title="Cá săn mồi: ăn cá nhỏ cùng hồ" aria-label="Cá săn mồi">${IC.fang}</span>` : '';
        const so = `<span class="chSo">${sp.cost}<i class="gI"></i></span>`;
        const gia = lockedLv ? `${so}<button class="miniBtn buy ghost" disabled aria-label="Mở khóa ở cấp ${sp.lv}">${IC.lock}Cấp ${sp.lv}</button>`
          : !okTank ? `${so}<button class="miniBtn buy go" data-goto="${homeTank.id}" aria-label="Sang ${homeTank.name}">${homeTank.short} ›</button>`
          : `<button class="miniBtn buy gia ${full ? 'kin' : poor ? 'poor' : ''}" data-buy="${sp.id}" ${full || poor ? 'disabled' : ''} aria-label="${full ? 'Hồ đã đầy, mở thêm ô' : `Mua ${sp.name} giá ${sp.cost} Vàng`}">${sp.cost}<i class="gI"></i></button>`;
        return `<div class="fcard ${lockedLv ? 'locked' : okTank ? '' : 'other'}">
          <div class="fArt">${fishSprite(sp)}</div>
          <div class="chTin"><b class="fName">${sp.name}${badge}</b>
            <small class="fInfo"><img class="fdI" src="food/${fd.id}.webp" alt="${fd.name}" title="${fd.name}">${IC.clock}${fmtTime(sp.growSec)}<span class="fSell" title="Giá bán">Bán ${sp.sell}<i class="gI"></i></span></small></div>
          <div class="chGia">${gia}</div>
        </div>`;
      }).join('');
      return;
    }

    if (tab === 'orders') {
      const doneAll = st.orders.every(o => o.claimed);
      const head = `<div class="ordSum" title="Xong cả 3 đơn nhận thêm +${A.ORDER_ALL_BONUS} Vàng" aria-label="Xong cả 3 đơn nhận thêm ${A.ORDER_ALL_BONUS} Vàng"><span class="ordDots">${st.orders.map(o => `<i class="${o.claimed ? 'on' : ''}"></i>`).join('')}</span>${doneAll ? `<span>${IC.ok}<span>Đã nhận thưởng thêm</span></span>` : ''}<b>+${A.ORDER_ALL_BONUS}<i class="gI"></i></b></div>`;
      body.innerHTML = head + st.orders.map(o => {
        const sp = A.byId(o.speciesId), gold = o.variant === 'gold';
        const pick = !o.claimed && A.orderPick(st, o), match = pick && pick.fish;
        const who = khach(o.id), v = match ? match.variant || 'normal' : gold ? 'gold' : 'normal';
        // chưa có con giao được: con cùng loài đang nuôi gần lớn nhất (đơn biến dị chỉ tính con khác màu thường)
        const nuoi = o.claimed || match ? [] : st.fish.filter(f => f.speciesId === o.speciesId && !f.mature && (!gold || (f.variant || 'normal') !== 'normal'))
          .map(f => Object.assign({id: f.id}, A.fishStage(f))).filter(i => !i.mature).sort((x, y) => y.pct - x.pct);
        const phu = match ? `<small class="h-${v}">${A.VARIANTS[v].name}</small>` : gold ? '<small class="h-gold" title="Biến dị">✦ Biến dị</small>' : '';
        const viec = o.claimed ? `<span class="ordOk" aria-label="Đã xong">${IC.ok}</span>`
          : match ? `<button class="nutChu ordGiao" data-deliver="${o.id}" data-fid="${match.id}" aria-label="Giao 1 con">Giao ›</button>`
          : (nuoi.length ? `<span class="ordCho"><small>Đang nuôi</small><small data-con="${nuoi[0].id}" data-truoc="Còn " ${nuoi[0].hungry ? 'data-doi="1"' : ''}>${nuoi[0].hungry ? 'Đang đói' : `Còn ${fmtTime(nuoi[0].remainSec)}`}</small></span>` : '')
            + (nuoi.length < o.need - o.done ? '<button class="nutChu ordTim" data-go="shop" aria-label="Chưa đủ cá, mở cửa hàng">Tìm cá ›</button>' : '');
        return `<div class="card ordC ${o.claimed ? 'xong' : match ? 'co' : ''}">
          <span class="ordWho"><img src="../poker/img/av-${who[0]}.webp" alt=""><small data-noi18n>${who[1]}</small></span>
          <span class="ordWant">${fishSprite(sp, v)}<b>${sp.name}</b>${phu}</span>
          <span class="ordNum"><small class="ordR">+${o.claimed ? o.reward : A.reefQuote(st, o.reward, todayIso(), sp.cost * o.need).paid}<i class="gI"></i></small><b>${o.done}/${o.need}</b>${viec}</span>
        </div>`;
      }).join('');
      return;
    }

    if (tab === 'book') renderBook(body);
  }

  // Khách đặt đơn: lấy theo mã đơn nên mở lại vẫn đúng người đó
  const KHACH = [['mai', 'Mai'], ['hung', 'Hùng'], ['linh', 'Linh'], ['khang', 'Khang'], ['vy', 'Vy'], ['tuan', 'Tuấn'], ['long', 'Long'], ['phu', 'Phú']];
  const khach = id => { let h = 0; for (const c of id.slice(0, -1)) h = (h * 31 + c.charCodeAt(0)) % 9973; return KHACH[(h + Number(id.slice(-1)) * 3) % KHACH.length]; };

  // Sách cá: mỗi loài một trang; màu đã có thì bơi thật, chưa có thì chỉ thấy bóng
  const NET = { guppy: 'Nhanh nhẹn, thích lượn gần mặt nước.', goldfish: 'Chậm rãi, đuôi mềm, hay dạo gần đáy.', neon: 'Luôn bơi thành đàn.', betta: 'Thích một mình, vây xòe như lụa.', angel: 'Đứng thẳng, lướt nhẹ giữa hồ.', koi: 'Điềm tĩnh, lượn chậm sát đáy.', discus: 'Hiền, gần như đứng yên.', arowana: 'Tuần tra ngay dưới mặt nước.' };
  const MAUS = ['normal', 'silver', 'crystal', 'gold', 'rainbow'];
  let trang = 0, mauXem = '';
  function renderBook(body) {
    const sp = A.SPECIES[trang], e = (st.book && st.book[sp.id]) || {}, co = MAUS.filter(v => e[v]), full = e.normal && e.gold && e.rainbow;
    const v = mauXem || co[co.length - 1] || 'normal', has = !!e[v], fd = A.foodById(sp.food);
    body.innerHTML = `<div class="bkStrip">${A.SPECIES.map((x, i) => `<button class="${i === trang ? 'on' : ''} ${MAUS.some(k => st.book?.[x.id]?.[k]) ? '' : 'bong'}" data-trang="${i}" aria-label="${x.name}">${fishSprite(x)}</button>`).join('')}</div>
      <div class="bkStage ${has ? '' : 'bong'}">${fishSprite(sp, v)}</div>
      <h3 class="bkName">${sp.name}</h3><p class="bkNet">${NET[sp.id]}</p>
      <div class="bkFacts"><span><img class="fdI" src="food/${fd.id}.webp" alt="${fd.name}" title="${fd.name}">${fd.short}</span><span>${IC.clock}${fmtTime(sp.growSec)}</span><span>${A.tankById(sp.tank).short}</span></div>
      <div class="bkMaus">${MAUS.map(k => `<button class="${k === v ? 'on' : ''} ${e[k] ? '' : 'bong'}" data-mau="${k}"><span class="v-${k}">${fishSprite(sp, k)}</span><small>${A.VARIANTS[k].name}</small></button>`).join('')}</div>
      ${e.claimed ? `<p class="bkDone">${IC.ok}Đã nhận</p>` : full ? `<button class="btnGold" data-book="${sp.id}">Nhận ${sp.bookBonus}<i class="gI"></i></button>` : `<p class="bkDone">Đủ Thường, Hoàng kim, Cầu vồng: +${sp.bookBonus}<i class="gI"></i></p>`}`;
    if (has && window.ReefFish) ReefFish.portrait(body.querySelector('.bkStage img'), sp.id, v, {calm: options.calm});
    body.querySelector('.bkStrip .on').scrollIntoView({block: 'nearest', inline: 'center'});
  }
  (() => {   // vuốt ngang khung cá để sang trang
    let x0 = null, y0 = 0;
    $('panelBody').addEventListener('pointerdown', e => { x0 = e.target.closest('.bkStage') ? e.clientX : null; y0 = e.clientY; });
    addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(e.clientY - y0)) { trang = (trang + (d < 0 ? 1 : 7)) % 8; mauXem = ''; renderBook($('panelBody')); } });
  })();

  let beNow = '';
  function renderAll() {
    if (beNow !== st.activeTank) { nuoc.go(st.activeTank, 0); beNow = st.activeTank; amBe(); }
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
      save(); anMat.push(...res.predations);
      const p = res.predations[0];
      toast(`⚠ ${p.predator.name} đói đã ăn mất ${p.prey.name} trong hồ!`, 3600);
    } else if (res.newlyMature.length > 0) {
      save();
      const rare = res.newlyMature.find(x => x.variant !== 'normal' && !x.revealed);
      if (rare) toast(`✨ Biến dị ${A.VARIANTS[rare.variant].name}! ${rare.species.name} giá ×${A.VARIANTS[rare.variant].mult}!`, 3400);
    }
    if (res.autoFed) save();
    if (res.autoFed || previousDay !== st.ordersDay || res.predations.length || res.newlyMature.length || !$('tankBar').children.length) renderAll();
    else {
      renderHeader();
      renderTankBar();
      renderTank();
    }
    demLui();
    if (!choChao && !document.hidden && !document.body.classList.contains('dangCua') && Date.now() - lanGhe > 1e4) ghiGhe();
  }
  // ---------- CHÀO KHI QUAY LẠI (game/cam-xuc.js): vắng từ 10 phút, có con lớn, con đói hoặc con bị ăn ----------
  const K_GHE = 'lpReefGhe', VANG = 6e5; let choChao = false, anMat = [];
  let lanGhe = Number(lsJ(K_GHE)) || Math.max(0, ...st.fish.map(f => f.lastTickAt || 0));
  function ghiGhe() { lanGhe = Date.now(); if (!window.LumaXem && !MAU) lsSet(K_GHE, lanGhe); }
  function chao() {
    choChao = false; const vang = Date.now() - lanGhe, cu = lanGhe, mat = anMat; anMat = [];
    if (document.hidden || document.body.classList.contains('dangCua')) return;
    ghiGhe();
    if (window.LumaXem || MAU || !cu || vang < VANG || $('chao') || (window.LumaGuide && LumaGuide.running && LumaGuide.running())) return;
    const lon = st.fish.filter(f => f.mature && !f.shown), doi = st.fish.filter(f => A.fishStage(f).hungry), moi = A.chiaMoi(st);
    if (!lon.length && !doi.length && !mat.length) return;
    ReefCam.chao({ vang: fmtTime(vang / 1000), lon, doi, mat, moi, anh: f => fishSprite(A.byId(f.speciesId), f.variant), mon, calm: it(), tieng,
      choAn() {
        const ke = A.chiaMoi(st), khac = ke.chia.filter(m => m.tank !== st.activeTank);      // hồ đang mở: mồi rơi thật; hồ khác: thả sẵn, cá tự ăn
        khac.forEach((m, i) => A.dropFood(st, m.food, .2 + (i * .17) % .6, Date.now(), m.tank));
        if (khac.length) { save(); doTick(); renderFoodBar(); }
        if (ke.chia.length > khac.length) setTimeout(() => scene.feed(), it() ? 0 : 450);
        else if (khac.length) toast('Đã cho cá ở hồ khác ăn.');
      } });
  }
  // Giờ "Còn …" ở danh sách cá, chi tiết cá, đơn hàng chạy theo từng giây; cá vừa đói hoặc vừa lớn thì dựng lại đúng màn đó
  function demLui() {
    const el = $('fishDetail'), mo = el && !el.hidden; let doi = false;
    document.querySelectorAll('[data-con]:not([data-con=""])').forEach(x => {
      if (mo ? !el.contains(x) : !x.offsetParent) return;
      const f = st.fish.find(k => k.id === Number(x.dataset.con)), info = f && A.fishStage(f);
      if (!info || info.hungry !== (x.dataset.doi === '1') || info.mature) { doi = true; return; }
      if (!info.hungry) dat(x, (x.dataset.truoc || '') + fmtTime(info.remainSec));
    });
    if (!doi) return;
    if (!mo) return renderPanel();
    const ds = el.querySelector('.fdList'), ca = el.querySelector('.ctCa');
    if (ds) { const c = ds.scrollTop; showTankList(); el.querySelector('.fdList').scrollTop = c; }
    else if (ca && st.fish.some(f => f.id === Number(ca.dataset.ca))) showFishDetail(Number(ca.dataset.ca), !!el.querySelector('[data-fd-back]'));
    else el.hidden = true;
  }

  // Sang hồ khác: máy quay lướt ngang, nước và cá trôi cùng lúc
  function sangBe(tid) {
    if (tid === st.activeTank) return;
    const at = id => A.TANKS.findIndex(t => t.id === id), dir = Math.sign(at(tid) - at(st.activeTank)), ms = 900, still = options.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const inTank = tab === 'tank' || (tab === 'shop' && decor);
    const swap = () => { st.activeTank = tid; beNow = tid; save(); amBe(); renderAll(); };
    if (still || !inTank) { nuoc.go(tid, 0); swap(); return; }
    if (scene.glide(dir, ms, swap)) { nuoc.go(tid, dir, ms); tieng('quay'); document.querySelectorAll('.tkBtn').forEach(b => { b.classList.toggle('on', b.dataset.tank === tid); b.setAttribute('aria-pressed', b.dataset.tank === tid); }); }
  }

  // Vuốt ngang trong hồ: sang hồ đã mở kế tiếp (vuốt sang trái là hồ bên phải). Bắt đầu từ nút thì bỏ qua; cú click sau khi vuốt do kit/phone.js nuốt.
  (() => {
    const be = $('tankWrap'); let v = null;
    be.addEventListener('pointerdown', e => { v = e.isPrimary && tab === 'tank' && !window.LumaXem && !e.target.closest('button:not([data-prop]),a') ? {id: e.pointerId, x: e.clientX, y: e.clientY} : null; });
    be.addEventListener('pointermove', e => {
      if (!v || v.id !== e.pointerId) return;
      const dx = e.clientX - v.x, dy = e.clientY - v.y;
      if (Math.abs(dy) > 36 && Math.abs(dy) > Math.abs(dx)) { v = null; return; }
      if (Math.abs(dx) < be.clientWidth * .14 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
      v = null; const i = A.TANKS.findIndex(t => t.id === st.activeTank), ben = dx < 0 ? A.TANKS.slice(i + 1) : A.TANKS.slice(0, i).reverse(), toi = ben.find(t => st.tanks[t.id] && st.tanks[t.id].owned);
      if (toi) sangBe(toi.id); else if (ben.length) toast(ben[0].name + ' chưa mở.');
    });
    for (const t of ['pointerup', 'pointercancel']) be.addEventListener(t, () => { v = null; });
  })();

  // Sự kiện chọn / mua hồ
  $('tankBar').addEventListener('click', async e => {
    const btn = e.target.closest('.tkBtn');
    if (!btn) return;
    const tid = btn.dataset.tank;
    if (st.tanks[tid] && st.tanks[tid].owned) {
      sangBe(tid);
    } else {
      const t0 = A.tankById(tid), g0 = readWallet().gold;
      if (g0 < t0.cost) return toast('Chưa đủ Vàng (cần ' + t0.cost + ' Vàng).');
      const okT = await confirmBox({kicker:'MỞ HỒ MỚI', title:t0.name, lines:['Thêm một hồ để nuôi các loài cá riêng của nó.'], cost:t0.cost, gold:g0, okText:'MỞ HỒ'});
      if (!okT) return;
      const w = readWallet();
      const r = A.buyTank(st, tid, w.gold);
      if (!r.ok) return toast(r.err);
      writeWallet(r.goldAfter);
      save();
      toast(`Đã mở ${r.tank.name}!`);
      renderAll();
      sangBe(tid);
    }
  });

  // Mua cá: xác nhận → về hồ → cá thả từ đỉnh màn hình xuống nước kèm tiếng "tõm".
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
  // Hợp âm của từng độ hiếm (0 thường … 4 cầu vồng): mở hộp và lúc cá lớn dùng chung
  const HOP = [[784, 1046, 1318], [880, 1175, 1568], [1046, 1318, 1760], [1046, 1568, 2093], [1046, 1318, 1568, 2093, 2637]];
  function hopAm(t, to = 1) {
    HOP[t].forEach((f, i) => { tone(f, t >= 3 ? .9 : .5, 'triangle', .1 * to, .05 + i * (t >= 3 ? .09 : .07)); tone(f * 2, .4, 'sine', .035 * to, .06 + i * .07); });
    if (t >= 3) tone(130, .9, 'sine', .25 * to, 0, 50);
  }
  const tiengXu = () => { tone(1318, .12, 'triangle', .07, .28); tone(1976, .3, 'triangle', .08, .36); buzz([12, 40, 22]); };
  // Hồ đang bị che (cửa, bảng, hộp hỏi, thẻ khác): khoảnh khắc trong hồ phải chờ
  const banBe = () => tab !== 'tank' || document.body.classList.contains('dangCua') || !!$('chao') || !!document.querySelector('.rvl,.cfm:not(.out),.lgT,.lkRw') || ['fishDetail', 'shopGuide', 'options'].some(i => $(i) && !$(i).hidden);
  const buzz = p => { try { const pr = lsJ('lpPrefs') || {}; if (pr.hap !== false && !pr.calm && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
  // Thông tin hiện cùng lúc mở cá: kỹ năng dùng ở SWIM (mạnh hơn theo độ hiếm) + chỉ số trong Hồ Cá
  const nghe = sp => sp.predator ? IC.fang + 'Săn cá nhỏ khi đói' : sp.prey ? 'Cá mồi (dễ bị ăn)' : '';
  function rvInfo(sp, variant) {
    const S = window.SWIM_CORE, pw = S && S.VARIANT_POWER ? (S.VARIANT_POWER[variant] || 1) : 1;
    const perk = S && S.PERKS[sp.id], stats = S ? S.perkStats(sp.id, pw) : [];
    const price = A.sellPrice({speciesId: sp.id, variant});
    const food = A.foodById(sp.food), role = nghe(sp);
    const facts = `<div class="rvSt"><span>Bán ${price.toLocaleString()}<i class="gI"></i></span><span>${IC.clock}${fmtTime(sp.growSec)}</span><span>${mon(food)}${esc(food.short)}</span></div>`;
    const skill = perk ? `<div class="rvSk"><small>KỸ NĂNG Ở SWIM, KHI VỀ BỂ CẢNH</small><b>${esc(perk.text)}</b>${stats.map(x => `<span>${esc(x.label)}: <em>${esc(x.val)}</em>${pw > 1 && x.val !== x.base ? ' <i>(cá thường ' + esc(x.base) + ')</i>' : ''}</span>`).join('')}</div>` : '';
    const R = window.ROE_CORE, rw = (R && R.VARIANT_POWER[variant]) || 1, rp = R && R.PERKS[sp.id], rStats = R ? R.perkStats(sp.id, rw) : [];
    const roe = rp ? `<div class="rvSk"><small>KỸ NĂNG Ở ROE, KHI VỀ BỂ CẢNH</small><b>${esc(rp.text)}</b>${rStats.map(x => `<span>${esc(x.label)}: <em>${esc(x.val)}</em>${rw > 1 && x.val !== x.base ? ' <i>(cá thường ' + esc(x.base) + ')</i>' : ''}</span>`).join('')}</div>` : '';
    return facts + (role ? `<div class="rvRole">${role}</div>` : '') + skill + roe;
  }
  // Mở hộp: bong bóng ngọc có bóng cá bơi bên trong → sáng dần theo màu đang quay → vỡ, lộ cá. Nằm trong #stage nên mọi cỡ máy cùng một bố cục.
  // Màn đứng yên chờ tới khi người chơi bấm THẢ XUỐNG HỒ; onGo chạy ngay lúc bấm, trước khi màn tan.
  function revealFish(sp, variant, onGo) {
    return new Promise(done => {
      const cfg = RV[variant] || RV.normal, t = cfg.tier, calm = !!(lsJ('lpPrefs') || {}).calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
      const box = document.createElement('div'); box.className = 'rvl t' + t + ' v-' + variant; box.style.setProperty('--rc', cfg.c);
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      const ORDER = ['normal', 'silver', 'crystal', 'gold', 'rainbow'], pct = A.variantPct(variant), one = Math.max(2, Math.round(100 / (pct || 1)));
      const odds = ORDER.map(v => `<span class="rvOd" data-v="${v}" style="--oc:${RV[v].c}"><small>${RV[v].name}</small><b>${A.variantPct(v)}%</b></span>`).join('');
      const mult = String(A.VARIANTS[variant].mult).replace('.', window.LpLang ? LpLang.dec : ',');
      box.innerHTML = `<div class="rvBg"></div><div class="rvOdds" aria-hidden="true">${odds}</div>
        <div class="rvSan"><div class="rvRays"></div><div class="rvBong"><i class="rvAura"></i><i class="rvCau"></i>${fishSprite(sp)}<i class="rvKinh"></i></div><div class="rvFish">${fishSprite(sp, variant)}</div></div>
        <div class="rvTx">${t ? `<small>ĐỘ HIẾM · 1 TRONG ${one} LẦN MỞ</small>` : ''}<b>${t ? cfg.name : esc(sp.name)}</b>${t ? `<em>${esc(sp.name)} · giá ×${mult}</em>` : ''}</div>
        <div class="rvInfo">${rvInfo(sp, variant)}</div>
        <div class="rvDay"><button type="button" class="rvGo gold">THẢ XUỐNG HỒ</button><div class="rvHint">Chạm để mở ngay</div></div>`;
      $('stage').appendChild(box); document.querySelector('.reef').inert = true;
      if (window.ReefFish) ReefFish.portrait(box.querySelector('.rvFish img'), sp.id, variant, {calm});
      let phase = 0, closed = false; const timers = [], go = box.querySelector('.rvGo'), san = box.querySelector('.rvSan');
      const at = (ms, fn) => timers.push(setTimeout(fn, ms));
      // bấm thả: bọt nước cuốn lên che màn, hồ hiện ra phía sau
      const close = () => {
        if (closed) return; closed = true; timers.forEach(clearTimeout); document.querySelector('.reef').inert = false; if (onGo) onGo();
        box.classList.add('out'); tieng('quay');
        if (!calm) for (let i = 0; i < 22; i++) { const c = document.createElement('i'), s = 14 + Math.random() * 46; c.className = 'rvBot'; c.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px`; box.appendChild(c); c.animate([{transform: 'translateY(0)', opacity: .95}, {transform: `translate(${(Math.random() - .5) * 80}px,-1150px)`, opacity: .5}], {duration: 460 + Math.random() * 300, easing: 'cubic-bezier(.4,.1,.7,1)', fill: 'both'}); }
        setTimeout(() => { box.remove(); done(); }, calm ? 260 : 620);
      };
      const odEls = [...box.querySelectorAll('.rvOd')], setGlow = c => box.style.setProperty('--gc', c); setGlow(RV.normal.c);
      const chon = (cls, v) => odEls.forEach(o => { o.classList.remove('cur', 'win'); o.classList.toggle(cls, o.dataset.v === v); });
      const them = (cls, css) => { const g = document.createElement('i'); g.className = cls; if (css) g.style.cssText = css; san.appendChild(g); return g; };
      const rings = () => { for (let i = 0; i < (t >= 3 ? 3 : t ? 2 : 1); i++) { const g = them('rvRing', 'animation-delay:' + i * .16 + 's'); setTimeout(() => g.remove(), 1500); } };
      // pháo giấy rơi (Hoàng kim, Cầu vồng)
      const confetti = () => {
        const cols = t >= 4 ? ['#ff7a9c', '#ffd24a', '#6dffb6', '#6ab4ff', '#d48aff'] : ['#ffcf4a', '#fff1b0', '#ffb62e'], n = t >= 4 ? 46 : 28;
        for (let i = 0; i < n; i++) {
          const c = document.createElement('i'); c.className = 'rvCf'; c.style.background = cols[i % cols.length]; c.style.left = (Math.random() * 100) + '%'; box.appendChild(c);
          const x = (Math.random() - .5) * 90;
          c.animate([{ transform: 'translate(0,-40px) rotate(0)', opacity: 1 }, { transform: `translate(${x}px,1100px) rotate(${(Math.random() - .5) * 900}deg)`, opacity: .9 }], { duration: 1900 + Math.random() * 1600, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.2,.5,1)', fill: 'backwards' }).onfinish = () => c.remove();
        }
      };
      const crack = () => {
        if (phase >= 2) return; phase = 2; timers.forEach(clearTimeout);
        box.classList.remove('shaking'); box.classList.add('cracked'); chon('win', variant); setGlow(cfg.c); rings();
        if (t >= 3 && !calm) { box.classList.add('quake'); setTimeout(() => box.classList.remove('quake'), 700); confetti(); }
        tieng('tom', .5, .8); tone(180, .25, 'sine', .3, 0, 60);
        hopAm(t);
        buzz(t >= 4 ? [40, 40, 40, 40, 90] : t >= 3 ? [30, 30, 60] : t >= 1 ? [25] : [10]);
        const n = calm ? 8 : [16, 20, 26, 36, 50][t];
        for (let i = 0; i < n; i++) { const s = them('rvSp'), a = Math.random() * 6.283, r = 100 + Math.random() * (70 + t * 34); s.animate([{ transform: `translate(${Math.cos(a) * 70}px,${Math.sin(a) * 70}px) scale(1)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 60}px) scale(.2)`, opacity: 0 }], { duration: 700 + Math.random() * 700, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }).onfinish = () => s.remove(); }
        at(t >= 3 ? 1500 : 950, () => { box.classList.add('ready'); go.focus({preventScroll: true}); });
      };
      tieng('tom', .5, .5);
      at(420, () => { phase = 1; box.classList.add('shaking'); });
      // con trỏ chạy qua dải tỉ lệ, chậm dần rồi dừng đúng ô độ hiếm vừa tung (kèm tiếng tích tắc)
      let lockAt = 1500;
      if (!calm) {
        const L = t ? 15 : 10, start = ((t - L) % 5 + 5) % 5; let ms = 600;
        for (let k = 0; k <= L; k++) {
          const v = ORDER[(start + k) % 5], last = k === L;
          at(ms, () => { chon('cur', v); setGlow(RV[v].c); if (last) { tone(740, .14, 'triangle', .09); buzz(14); } else tone(520 + k * 26, .05, 'square', .028); });
          ms += 60 + k * 10;
        }
        lockAt = ms;
      }
      [.35, .65, 1].forEach((k, i) => at(420 + (lockAt - 420) * k, () => { box.classList.add('ck' + (i + 1)); tieng('nut', .5, .5 + i * .2); tone(70 + i * 14, .18, 'sine', .4, 0, 45); buzz(10 + i * 4); }));
      at(lockAt, () => { box.classList.add('hint'); chon('cur', variant); setGlow(cfg.c); });
      at(lockAt + 650, crack);
      go.addEventListener('click', e => { e.stopPropagation(); if (box.classList.contains('ready')) close(); });   // chỉ nút này mới thả cá
      box.addEventListener('click', () => { if (phase < 2) crack(); });
    });
  }

  let mauLan = -1;   // bản thử: lần lượt đủ năm màu
  async function buyFishFlow(id) {
    const sp = A.byId(id), w0 = readWallet(), tk = A.tankById(st.activeTank);
    const fd = A.foodById(sp.food), hoi = confirmBox({
      kicker: 'MUA CÁ', art: fishSprite(sp), title: sp.name,
      lines: [`<span class="cfSt"><span>${IC.clock}${fmtTime(sp.growSec)}</span><span>${mon(fd)}${esc(fd.short)}</span><span>Bán ${sp.sell}<i class="gI"></i></span></span>`,
        ...(sp.predator ? [`<em class="warn">${nghe(sp)}</em>`] : []), 'Có thể ra màu hiếm, bán tới ×8'],
      cost: sp.cost, gold: w0.gold, okText: 'MUA'
    });
    const tranh = document.querySelector('.cfm:not(.out) .cfmArt img'); if (tranh && window.ReefFish) ReefFish.portrait(tranh, sp.id, 'normal', {calm: options.calm});
    const ok = await hoi;
    if (!ok) return;
    const w = readWallet();
    const r = A.buyFish(st, id, w.gold, Date.now(), st.activeTank);
    if (!r.ok) return toast(r.err);
    writeWallet(r.goldAfter);
    save();
    const newId = st.nextFishId - 1;
    if (MAU) { mauLan = (mauLan + 1) % 5; r.variant = st.fish.find(x => x.id === newId).variant = ['normal', 'rainbow', 'gold', 'crystal', 'silver'][mauLan]; }
    scene.hold(newId);   // cá mới chỉ hiện trong hồ sau khi người chơi bấm thả
    await revealFish(sp, r.variant, () => {
      tab = 'tank'; decor = false;
      document.querySelectorAll('.rTabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === 'tank'));
      renderAll();
    });
    tieng('tom');
    scene.dropIn(newId);
    toast(r.variant !== 'normal' ? `Đã thả ${sp.name} ${A.VARIANTS[r.variant].name} vào ${tk.name}!` : `Đã thả ${sp.name} vào ${tk.name}!`);
  }

  // Sự kiện mua thức ăn (có xác nhận)
  $('foodBar').addEventListener('click', e => { const btn = e.target.closest('.fdBuy'); if (btn) buyFood(btn.dataset.food); });
  async function buyFood(id) {
    const fd = A.foodById(id);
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
    tieng('rac');
    toast(`Đã mua +${r.qtyAdded} ${r.food.name} (-${r.food.cost} Vàng)`);
    renderAll();
  }
  $('panelCount').onclick = e => { if (e.target.closest('[data-shop-guide]')) showShopGuide(0); };
  $('feedAll').onclick = () => scene.feed();
  $('tankList').onclick = () => showTankList();
  // Chạm cá: con đã lớn thì mở bảng luôn (để bán); con đang lớn thì hiện giờ, chạm lần nữa mới mở bảng
  function onFish(f, again) { if (!f.mature && !again) return false; showFishDetail(f.id); return true; }
  $('tankCanvas').addEventListener('click', e => { if (e.target.closest('[data-go]')) document.querySelector('[data-tab=shop]').click(); });

  $('styleTank').onclick = () => {
    decor = true;
    document.querySelector('[data-tab=shop]').click();
  };
  const doiHang = d => { if (decor === d) return; const n = duong.length; if (n && duong[n - 1][0] === 'shop' && duong[n - 1][1] === d) duong.pop(); else nhoCho(); decor = d; renderPanel(); };
  $('stock').onclick = () => doiHang(false);
  $('objects').onclick = () => doiHang(true);

  async function expandTank() {
    const c0 = A.nextSlotCost(st.tanks[st.activeTank].slots), g0 = readWallet().gold;
    if (c0 === null) return;
    if (g0 < c0) return toast('Chưa đủ Vàng (cần ' + c0 + ' Vàng).');
    const okE = await confirmBox({kicker:'MỞ RỘNG HỒ', title:'+1 ô nuôi cá', lines:[A.tankById(st.activeTank).name + ': <b>' + st.tanks[st.activeTank].slots + '</b> <em>›</em> <b>' + (st.tanks[st.activeTank].slots + 1) + '</b> ô'], cost:c0, gold:g0});
    if (!okE) return;
    const w = readWallet();
    const r = A.expandTankSlot(st, st.activeTank, w.gold);
    if (!r.ok) return toast(r.err);
    writeWallet(r.goldAfter);
    save();
    toast(`Đã mở rộng ${A.tankById(st.activeTank).name} lên ${r.slots} ô!`);
    renderAll();
  }

  // Hồ cá là thẻ chính: bấm thẻ dưới đáy rồi Back thì về hồ. Đi từ thẻ này sang thẻ kia bằng nút trong trang (Đơn hàng → Cửa hàng) hay đổi Cá giống ↔ Trang trí thì Back về đúng chỗ vừa đứng.
  let duong = [];
  const nhoCho = () => { duong.push([tab, decor, $('panelBody').scrollTop]); };
  function luiThe() {
    if (document.body.classList.contains('dangCua') || (tab === 'tank' && !duong.length)) return false;
    const t = duong.pop() || ['tank', decor, 0]; tab = t[0]; decor = t[1];
    document.querySelectorAll('.rTabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    renderPanel(); $('panelBody').scrollTop = t[2]; return true;
  }
  document.querySelectorAll('.rTabs [data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      duong = []; tab = btn.dataset.tab;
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
    scene.leave(f); tiengXu();
    save();
    toast(`Bán ${r.species.name} +${pay.paid} Vàng${pay.capped ? ' (vượt mức lời trong ngày, phần vượt chỉ nhận 20%)' : ''}${r.leveledUp ? ` · Lên cấp ${r.level}!` : ''}`, pay.capped ? 4200 : 2600);
    renderAll();
  }

  // Đem cá đã lớn về Bể Cảnh (core/canh.js): ghi bể trước, xóa ở trại sau, nên đứt giữa chừng không mất và không nhân đôi
  const songKhoang = f => { const h = C.doiCa(f.speciesId, f.variant || 'normal', 1) / C.GIO; return h >= 47.5 ? `Cá sống khoảng ${Math.round(h / 24)} ngày rồi về biển.` : `Cá sống khoảng ${Math.round(h)} giờ rồi về biển.`; };
  async function demVeCanh(fid) {
    const f = st.fish.find(x => x.id === fid); if (!f || !f.mature || MAU || window.LumaXem) return;
    const s0 = C.docLuu(lsJ(K_CANH)); if (s0.ca.length >= s0.cho) return toast('Bể Cảnh đã đủ cá. Khi có con về biển thì mới đón thêm được.', 3600);
    if (!await confirmBox({ giu: true, art: fishSprite(A.byId(f.speciesId), f.variant), title: 'Đem về Bể Cảnh?', lines: [songKhoang(f), 'Cá cho kỹ năng ở Swim và Roe, nhưng không bán được nữa.'], okText: 'Đem về', cancelText: 'ĐỂ LẠI NUÔI' })) return;
    const s = C.docLuu(lsJ(K_CANH)), r = C.demVe(s, f, Date.now()); if (!r.ok) return toast(r.err);
    lsSet(K_CANH, s); if (!C.docLuu(lsJ(K_CANH)).ca.some(c => c.ma === r.ca.ma)) return toast('Máy hết chỗ lưu, cá vẫn ở Trại Cá.', 3600);
    scene.leave(f); C.donTrai(s, st); save(); tieng('tom'); buzz(18); toast('Cá đã về Bể Cảnh.', 2600); renderAll();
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
  dragScroll($('panelBody'), 'y');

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
        if (e.target.closest('[data-fd-expand]')) { el.hidden = true; expandTank(); return; }
        if (e.target.closest('[data-fd-shop]')) { el.hidden = true; document.querySelector('[data-tab=shop]').click(); return; }
        const openBtn = e.target.closest('[data-fd-open]');
        if (openBtn) { const cuon = el.querySelector('.fdList').scrollTop; showFishDetail(Number(openBtn.dataset.fdOpen), true); el._cuon = cuon; return; }
        if (e.target.closest('[data-fd-back]')) { showTankList(); el.querySelector('.fdList').scrollTop = el._cuon || 0; return; }   // về đúng chỗ đang cuộn
        const canhBtn = e.target.closest('[data-fd-canh]');
        if (canhBtn) { el.hidden = true; demVeCanh(Number(canhBtn.dataset.fdCanh)); return; }
        const sellBtn = e.target.closest('[data-fd-sell]');
        if (sellBtn) { el.hidden = true; handleSell(Number(sellBtn.dataset.fdSell)); }
      });
    }
    return el;
  }

  function showFishDetail(fid, tuDanhSach) {   // tuDanhSach: mở từ danh sách cá trong hồ thì có đường quay lại
    const f = st.fish.find(x => x.id === fid);
    if (!f) return;
    const sp = A.byId(f.speciesId);
    const fd = A.foodById(sp.food);
    const info = A.fishStage(f);
    const tk = A.tankById(f.tankId || st.activeTank);
    const vInfo = A.VARIANTS[f.variant] || A.VARIANTS.normal;
    const v = f.variant || 'normal', S = window.SWIM_CORE, R = window.ROE_CORE, t_ = window.LpLang ? LpLang.t : s => s;
    const pw = (S && S.VARIANT_POWER && S.VARIANT_POWER[v]) || 1, pk = S && S.perkOf ? S.perkOf(f.speciesId, pw) : null;
    const rw = (R && R.VARIANT_POWER[v]) || 1, rp = R && R.PERKS[f.speciesId];
    // kỹ năng: hiện một câu, nhấn giữ ra số liệu
    const kn = (logo, ten, chu, so) => `<div class="ctKn" data-tip="<b>${t_(ten)}</b> ${so.join('. ')}"><img src="${logo}" alt="" draggable="false"><span>${chu}</span></div>`;
    const knSwim = pk ? kn('../swim/img/logo.webp', 'Kỹ năng SWIM', pk.text, S.perkLines(f.speciesId, pw).map(t_)) : '';
    const knRoe = rp ? kn('../roe/img/logo.webp', 'Kỹ năng ROE', rp.text, R.perkStats(f.speciesId, rw).map(x => t_(x.label) + ': ' + t_(x.val))) : '';
    const tt = info.mature ? 'Đã trưởng thành' : info.hungry ? 'Đang đói' : `Còn ${fmtTime(info.remainSec)}`;
    const el = ensureDetailEl(), gia = info.mature ? sellNow(f) : A.sellPrice(f);
    el.className = 'nuocSau';
    el.innerHTML = `<div class="fdSheet ctCa${info.mature ? ' daLon' : ''}" data-ca="${f.id}">
      <div class="fdHero to v-${v}">${fishSprite(sp, v)}</div>
      <h3>${sp.name}</h3>
      <p class="ctHiem h-${v}"><span>${vInfo.name}</span>${sp.predator ? `<i class="ctSan" data-tip="<b>${t_('Cá săn mồi')}</b> ${t_('Đói thì ăn cá mồi thường còn bé trong cùng hồ.')}">${IC.fang}</i>` : ''}</p>
      <div class="ctLon ${info.hungry ? 'doi' : info.mature ? 'xong' : ''}"><div class="fdProg"><i style="width:${(info.pct * 100).toFixed(1)}%"></i></div><b data-con="${info.mature ? '' : f.id}" data-truoc="Còn " ${info.hungry ? 'data-doi="1"' : ''}>${tt}</b></div>
      <div class="ctSo">
        <span data-tip="<b>${t_(fd.name)}</b> ${t_('Cá ăn đủ 2 lần mới lớn hết.')}"><img class="fdI" src="food/${fd.id}.webp" alt="" draggable="false">${f.feedCount}/2</span>
        <span data-tip="<b>${t_('Hồ đang ở')}</b>"><img class="ni" src="img/nav-tank.webp" alt="" draggable="false">${tk ? tk.short : ''}</span>
        <span data-tip="<b>${t_('Giá bán')}</b>"><i class="gI"></i>${gia}</span>
      </div>
      <div class="ctKns">${knSwim || knRoe ? '<small>Kỹ năng khi ở Bể Cảnh</small>' : ''}${knSwim}${knRoe}</div>
      <div class="fdBtns">
        ${info.mature ? `${quoteOf(f).capped ? '<small class="fdCap">Vượt mức lời trong ngày, phần vượt chỉ nhận 20%</small>' : ''}<button class="btnGold" data-fd-sell="${f.id}"><span>BÁN</span> +${gia}<i class="gI"></i></button>${MAU ? '' : `<div class="nutChuHang"><button class="nutChu" data-fd-canh="${f.id}">Đem về Bể Cảnh</button></div>`}` : ''}
        <div class="nutChuHang">${tuDanhSach ? '<button class="nutChu" data-fd-back="1">‹ <span>Danh sách cá</span></button>' : ''}<button class="nutChu" data-fd-close="1">Đóng</button></div>
      </div>
    </div>`;
    el.hidden = false;
    if (window.ReefFish) ReefFish.portrait(el.querySelector('.fdHero img'), sp.id, f.variant || 'normal', {pct: info.mature ? 1 : info.pct, hungry: info.hungry, look: true, calm: options.calm});
  }

  // Bảng cá trong hồ: con có việc đứng trước (giao được đơn, bán được, đang đói), rồi tới con sắp lớn. Chạm một con để xem chi tiết.
  function showTankList() {
    const list = A.fishInTank(st, st.activeTank), tk = A.tankById(st.activeTank), slots = (st.tanks[st.activeTank] || {}).slots || list.length;
    const ex = A.nextSlotCost(slots), t_ = window.LpLang ? LpLang.t : s => s;
    const giao = {}; st.orders.forEach(o => { const p = !o.claimed && A.orderPick(st, o); if (p) giao[p.fish.id] = 1; });
    const hang = list.map(f => { const info = A.fishStage(f); return {f, info, k: giao[f.id] ? 0 : info.mature ? 1 : info.hungry ? 2 : 3}; })
      .sort((a, b) => a.k - b.k || (a.k === 3 ? a.info.remainSec - b.info.remainSec : 0));
    const el = ensureDetailEl();
    el.className = 'nuocSau';
    el.innerHTML = `<div class="fdSheet dsCa">
      <h3>${tk ? tk.name : 'Hồ cá'}</h3>
      <p class="dsSo"><span data-tip="<b>${t_('Số cá trong hồ')}</b> ${t_('Số con đang nuôi trên số ô của hồ.')}">${IC.fish}${list.length}/${slots}</span></p>
      <div class="fdList">${hang.map(({f, info}) => {
        const sp = A.byId(f.speciesId), v = f.variant || 'normal', vi = A.VARIANTS[v] || A.VARIANTS.normal, fd = A.foodById(sp.food);
        const phai = info.mature ? `<button class="nutChu dsBan" data-fd-sell="${f.id}">Bán +${sellNow(f)}<i class="gI"></i></button>`
          : info.hungry ? `<span class="dsMon" data-tip="<b>${t_(fd.name)}</b> ${t_('Cá đang đói, thèm món này.')}"><img class="fdI" src="food/${fd.id}.webp" alt="" draggable="false"><i data-con="${f.id}" data-doi="1" hidden></i></span>`
          : `<span class="dsGio" data-tip="<b>${t_('Thời gian còn lại')}</b> ${t_('Đến lúc cá trưởng thành và bán được.')}">${IC.clock}<span data-con="${f.id}">${fmtTime(info.remainSec)}</span></span>`;
        return `<div class="fdLine"><button type="button" class="fdRow" data-fd-open="${f.id}"><span class="fdThumb v-${v}">${fishSprite(sp, v)}</span>
          <span class="fdTx"><b>${sp.name}</b><small class="h-${v}">${vi.name}</small>${info.hungry ? '<small class="dsDoi">Đang đói</small>' : ''}</span></button>
          ${giao[f.id] ? `<span class="dsDon" data-tip="<b>${t_('Giao được đơn hàng')}</b> ${t_('Có đơn đang cần con cá này.')}"><img src="img/nav-orders.webp" alt="" draggable="false"></span>` : ''}${phai}</div>`;
      }).join('') || '<div class="dsTrong"><p>Hồ chưa có cá.</p><button class="btnGold" data-fd-shop="1">Mở Cửa hàng</button></div>'}</div>
      <div class="nutChuHang">${ex === null ? '' : `<button class="nutChu" data-fd-expand="1" ${readWallet().gold < ex ? 'disabled' : ''}>Thêm 1 ô · ${ex}<i class="gI"></i></button>`}<button class="nutChu" data-fd-close="1">Đóng</button></div></div>`;
    el.hidden = false;
  }

  // Giữ vào cá đang bơi trong hồ (~420ms) để mở bảng thông tin chi tiết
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
      crystal: 'Ánh pha lê xanh ngọc nổi bật trong hồ.',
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
        <div><b>1. Chạm mặt nước để cho ăn</b><small>Cá đói hiện đúng món nó thèm. Chạm vào con cá đó để cho riêng nó ăn, hoặc kéo thức ăn vào hồ. Cá ăn đủ 2 lần mới lớn hết.</small></div>
        <div><b>2. Cá săn mồi &amp; cá mồi</b><small>Cá săn mồi khi đói có thể ăn cá mồi nhỏ cùng hồ — nhớ cho ăn đúng giờ.</small></div>
        <div><b>3. Thu hoạch &amp; giao đơn</b><small>Cá trưởng thành bán lấy Vàng hoặc giao vào mục <b>Đơn hàng</b> để nhận thưởng cao hơn.</small></div>
        <div><b>4. Dùng cá trong LUMA SWIM</b><small>Bấm giữ con cá đang bơi để xem <b>Kỹ năng SWIM</b> chi tiết của nó.</small></div>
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

  $('panelBody').addEventListener('click', async e => {
    const btn = e.target.closest('button');
    if (!btn) {
      // chạm hình cá trong cửa hàng = bấm nút của thẻ đó (mua, sang hồ, mở thêm ô)
      const art = e.target.closest('.fcard .fArt'), nut = art && art.parentNode.querySelector('.buy');
      if (nut) { if (!nut.disabled) nut.click(); else toast(nut.classList.contains('poor') ? 'Chưa đủ Vàng.' : nut.getAttribute('aria-label')); return; }
      const row = e.target.closest('[data-fish-id]');
      if (row) showFishDetail(Number(row.dataset.fishId));
      return;
    }
    if (btn.dataset.trang) { trang = Number(btn.dataset.trang); mauXem = ''; renderBook($('panelBody')); return; }
    if (btn.dataset.mau) { mauXem = btn.dataset.mau; renderBook($('panelBody')); return; }
    if (btn.dataset.tankList) { showTankList(); return; }
    if (btn.dataset.goto) { const to = A.tankById(btn.dataset.goto); if (st.tanks[to.id].owned) sangBe(to.id); else document.querySelector('[data-tank=' + to.id + ']').click(); return; }
    if (btn.dataset.shopGuide) { showShopGuide(0); return; }
    if (btn.dataset.go) {
      if (tab !== 'tank') nhoCho();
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
      if (pick.better && !await askLose(pick.fish, 'GIAO CÁ QUÝ HƠN ĐƠN CẦN', `Trong hồ chỉ còn con này hợp đơn. Bán riêng được <b>${sellNow(pick.fish)}</b> Vàng.`, 'VẪN GIAO')) return;
      const r = A.deliverToOrder(st, ord.id, pick.fish.id, Date.now());
      if (!r.ok) return toast(r.err);
      const bay = ReefCam.giaoTu(btn.closest('.ordC'));
      scene.leave(pick.fish);
      let pay = {paid: 0};
      if (r.goldReward > 0) { pay = A.reefPay(st, r.goldReward, todayIso(), r.cost); writeWallet(readWallet().gold + pay.paid); if (window.LumaGold && pay.paid > 0) { if (r.allCompleted) LumaReward.show({ title: 'Đủ cả 3 đơn hàng', gold: pay.paid, to: readWallet().gold, tier: 4 }); else LumaGold.gain(pay.paid, { to: readWallet().gold }); } }
      save();
      if (!r.allCompleted || !pay.paid) toast(r.allCompleted ? 'Hoàn tất cả 3 đơn!' : r.orderCompleted ? `Xong đơn hàng +${pay.paid} Vàng!` : 'Đã giao 1 con cá vào đơn!');
      renderAll();
      bay(r.orderCompleted, it()); tone(988, .1, 'triangle', .07, .42); tone(1318, .28, 'triangle', .08, .5); buzz(r.orderCompleted ? [14, 50, 14, 50, 30] : [16]);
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

  // ---------- CỬA VÀO (game/cua.js). Vào thẳng hồ: ?vao=be. Khung xem bạn chơi và bản thử ?mau=1 bỏ qua cửa ----------
  const cua = $('cua'), it = () => options.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  ReefCua.noi({ tin: id => TIN[id] && TIN[id](window.LpLang ? LpLang.t : s => s), vaoBe: () => vaoBe(), tieng, calm: it });
  function moCua(id) { document.body.classList.add('dangCua'); ReefCua.mo(id); veCua(); }
  function vaoBe(nhanh) {
    const xong = () => { cua.hidden = true; cua.className = ''; if (window.LumaGuide && LumaGuide.meo) LumaGuide.meo(); choChao = true; setTimeout(() => { doTick(); chao(); }, 350); };
    document.body.classList.remove('dangCua');
    if (nhanh || it()) return xong();
    cua.className = 'vao'; setTimeout(xong, 560);
  }
  $('veCua').onclick = e => { e.preventDefault(); if (!window.LumaXem) moCua('nuoi'); };
  if (window.LumaBack) LumaBack.the = luiThe;
  if (window.LumaBack) LumaBack.dung = () => document.body.classList.contains('dangCua') ? '' : 'be';      // sang game khác rồi lùi về thì đứng lại đúng trong hồ
  if (window.LumaXem || MAU || /[?&]vao=be/.test(location.search) || window.LumaBack && LumaBack.dungLai === 'be') vaoBe(true); else moCua();
  ensureDetailEl().hidden = true;   // tạo sẵn để kit/look.js theo dõi được và làm mờ cảnh phía sau khi bảng mở
  doTick();
  if (MAU) { document.querySelector('[data-tab=shop]').click(); toast('Bản thử: mua Cá Koi, lớn trong 36 giây. Không đụng hồ và ví thật.', 6000); }
  // cho bạn bè ngắm hồ (kit/live.js): gửi cả hồ khi có thay đổi; máy người xem tự cho cá bơi
  if (window.LumaLive) LumaLive.game({id: 'reef', rate: 1, label: () => A.tankById(st.activeTank).name,
    snap: () => ({st: 'play', s: st}),
    apply: d => { if (d.ran || d.vua) { location.replace((d.ran ? 'ran' : 'vua') + '.html?xem=1'); return; } const cu = JSON.stringify(st.fish.map(f => f.id)) + st.activeTank; for (const k in st) if (!(k in d.s)) delete st[k]; Object.assign(st, d.s); if (cu !== JSON.stringify(st.fish.map(f => f.id)) + st.activeTank || d.full) renderAll(); else { renderHeader(); renderTank(); scene.sync(); } }});
  if (!window.LumaXem) setInterval(doTick, 1000);
  document.addEventListener('visibilitychange', () => { if (window.LumaXem) return; if (document.hidden) { if (!choChao && !document.body.classList.contains('dangCua')) ghiGhe(); return; } choChao = true; doTick(); chao(); });   // trở lại: tính ngay phần vắng mặt
})();
