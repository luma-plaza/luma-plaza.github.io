/* LUMA POKER — Cửa hàng mới (22/12/2026): tủ kính món nổi bật xoay vòng, tab danh mục, món theo 5 tầng độ hiếm
 * (quầng sáng + sao, không đóng khung), bảng chi tiết khi chạm. Luật giá/mua nằm trong core/economy.js (đã test);
 * file này chỉ vẽ và gọi. Trả bằng Chip; khi đăng nhập Google thì mua qua máy chủ (op 'buy' / 'bundle'); máy chủ cũ chưa
 * biết món mới thì mua trong máy rồi đồng bộ như mọi khoản chi khác. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const ECO = LP_ECO, A = G.api, W = () => A.W(), fmt = A.fmt, esc = A.esc;
  const S = (n, o) => A.S(n, o);
  const save = () => A.saveW();
  const day = () => new Date().toISOString().slice(0, 10);   // ngày UTC: món nổi bật đổi lúc 0 giờ UTC (7 giờ sáng VN)
  const TN = ['', 'Thường', 'Hiếm', 'Sử thi', 'Huyền thoại', 'Thần thoại'];
  const SLOTN = { felt: 'Mặt bàn', back: 'Lưng bài', chip: 'Chip', throw: 'Đồ ném', bundle: 'Trọn bộ', ai: 'AI Tool', frame: 'Khung ảnh', avatar: 'Ảnh đại diện', card: 'Thẻ tên', title: 'Danh hiệu', music: 'Nhạc sảnh' };
  // AI Tool VIP: hạn dùng cộng dồn nên mua lại được mãi. Giá ở core/aitool.js; gói dài so với mua lẻ từng ngày.
  const AIP = LP_AITOOL.PLANS, AIM = AIP.map((p, i) => ({ slot: 'ai', id: 'ai-' + p.id, plan: p, name: 'AI Tool ' + p.label, tier: i + 2, desc: 'Gợi ý mỗi lượt và chấm điểm sau ván, không giới hạn số ván.' }));
  const TABS = [['tu', 'Tủ đồ'], ['ai', 'AI Tool'], ['felt', 'Bàn'], ['back', 'Lưng bài'], ['chip', 'Chip'], ['throw', 'Đồ ném'], ['frame', 'Khung'], ['avatar', 'Ảnh'], ['card', 'Thẻ tên'], ['title', 'Danh hiệu'], ['music', 'Nhạc'], ['bundle', 'Trọn bộ']];
  const IC = { // biểu tượng tab vẽ nét vàng
    tu: '<rect x="5" y="3" width="14" height="17" rx="1.5"/><path d="M12 3v17M10 10.5v2M14 10.5v2M7 20v1.5M17 20v1.5"/>',
    card: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="8" cy="12" r="2.2"/><path d="M12.5 10.5h5.5M12.5 13.5h3.5"/>',
    title: '<path d="M4 17.5L3 8l5 3.5L12 5l4 6.5L21 8l-1 9.5z"/><path d="M5 20.5h14"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    ai: '<circle cx="12" cy="10" r="7"/><path d="M7 20h10M9 16.5L8 20M15 16.5l1 3.5"/><path d="M12 6l1.2 2.8L16 10l-2.8 1.2L12 14l-1.2-2.8L8 10l2.8-1.2z"/>',
    felt: '<ellipse cx="12" cy="13" rx="10" ry="6.5"/><ellipse cx="12" cy="13" rx="6.5" ry="3.6"/>',
    back: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8l3-2.5L15 8l-3 2.5zM9 16l3-2.5 3 2.5-3 2.5z"/>',
    chip: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    frame: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/>',
    avatar: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
    throw: '<path d="M12 21c-4-3-7-6-7-9.5A3.8 3.8 0 0 1 12 9a3.8 3.8 0 0 1 7 2.5C19 15 16 18 12 21z"/><path d="M12 9V4M10 5.5l2-2 2 2"/>',
    bundle: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>'
  };
  const THR_TIER = bb => bb >= 8 ? 4 : bb >= 5 ? 3 : bb >= 2 ? 2 : 1;
  const stars = t => '★'.repeat(t);
  let cat = LP.ls.get('lpShopCat') || 'felt'; if (!TABS.some(t => t[0] === cat)) cat = 'felt';
  let heroT = 0, tickT = 0;

  // ---------- hình xem trước (ảnh Codex nếu có, không có thì vẽ bằng CSS) ----------
  function feltBg(c, co) {
    const l = c.look || {}, col = l.c || ['#555', '#333', '#111'], tex = A.ART[c.id] || (c.id === 'felt-stone' ? '' : `img/${c.id}.webp`);
    const go = l.rim ? '#ffe9a8,#d9a03a 40%,#6b430f' : '#b9794a,#5a3220 45%,#22110c';      // gờ bàn vẽ ở phần viền trong suốt
    return `radial-gradient(70% 60% at 42% 18%,rgba(255,244,214,.4),transparent 70%) padding-box,${tex ? `url(${tex}) center/${co || 110}px padding-box,` : ''}radial-gradient(ellipse at 50% 35%,${col[0]},${col[1]} 55%,${col[2]}) padding-box,linear-gradient(180deg,${go}) border-box`;
  }
  function art(c, big) {
    if (c.slot === 'felt') {
      const l = c.look || {}, rim = l.rim ? ' rim' : '';
      return `<i class="sa felt${rim}" style="background:${feltBg(c)};${l.glow ? `--gl:${l.glow}` : ''}"></i>`;
    }
    if (c.slot === 'back') { const u = A.ART[c.id] || new URL(`img/${c.id}.webp`, location.href).href; return `<i class="sa back ${c.id}"${u ? ` style="--u:url(${u})"` : ''}><b></b><b></b></i>`; }
    if (c.slot === 'chip') {
      const u = A.ART[c.id] || (c.id === 'chip-classic' ? A.ART.chip : new URL(`img/${c.id}.webp`, location.href).href);
      if (u) return `<i class="sa chip img" style="--u:url(${u})"></i>`;
      const d = (c.look && c.look.den) || [['#dc2936', '#f88f89']];
      return `<i class="sa chip" style="--c1:${d[1] ? d[1][0] : d[0][0]};--c2:${d[1] ? d[1][1] : d[0][1]}"></i>`;
    }
    if (c.slot === 'throw') return `<i class="sa thr" style="--u:url(${new URL(`img/throw-${c.id}.webp`, location.href).href})"></i>`;
    if (c.slot === 'frame') { const k = c.id === 'frame-rank' ? ECO.frameOf(Object.assign({}, W(), { eq: { frame: 'frame-rank' } }), G.rank.r()) : c.id === 'frame-none' ? '' : c.id; return `<i class="sa khung"><b style="background-image:url(${anh(A.heroArt())})"></b>${k ? `<img src="img/${k}.webp" alt="" draggable="false">` : ''}</i>`; }
    if (c.slot === 'avatar') return `<i class="sa khung"><b style="background-image:url(${anh(c.id.slice(3))})"></b></i>`;
    if (c.slot === 'card') { const n = LumaDeo.nen(c.id); return big ? toi(c.id, W().eq.title) : `<i class="sa the${n.lop}"${n.kieu}></i>`; }
    if (c.slot === 'title') return `<i class="sa hieu${c.id === 'title-none' ? ' khong' : ''}"${c.id === 'title-none' ? '' : ` style="--u:url(img/hieu-${c.id.slice(6)}.webp)"`}></i>`.replace('url(img/', 'url(' + GOC + 'img/');
    if (c.slot === 'music') return `<i class="sa dia${dangNghe === c.id ? ' quay' : ''}" style="background-image:url(${GOC}img/dia-${{ 'nhac-trang': 'trang', 'nhac-davu': 'davu' }[c.id] || 'goc'}.webp)"></i>`;
    if (c.slot === 'ai') return '<i class="sa ait"></i>';
    if (c.slot === 'bundle') return `<i class="sa bun">${c.items.map(k => art(ECO.item(k))).join('')}</i>`;
    return '';
  }
  const anh = a => { if (a === 'photo') a = 'p1'; return A.ART['av-' + a] || LumaDeo.anh(a) || 'img/av-' + a + '.webp'; };
  const GOC = new URL('./', location.href).href;
  // dòng của mình như người khác nhìn thấy, thử thẻ tên hoặc danh hiệu
  function toi(cd, tt, fr, av) {
    const n = LumaDeo.nen(cd), k = LumaDeo.khung(fr || LumaDeo.cua().fr, G.rank.r());
    return `<i class="sa toi${n.lop}"${n.kieu}><i class="sa khung"><b style="background-image:url(${anh(av || A.heroArt())})"></b>${k ? `<img src="${k}" alt="" draggable="false">` : ''}</i><span><b data-noi18n>${esc(A.heroName())}</b>${LumaDeo.hieu(tt)}</span></i>`;
  }
  // thử trên bàn: góc bàn thật với đồ đang dùng của mình, thay riêng món đang xem (cả bộ thì thay cả bộ)
  const THU = { felt: 1, back: 1, chip: 1, throw: 1, frame: 1, avatar: 1, card: 1, title: 1, bundle: 1 };
  function canh(c) {
    const eq = Object.assign({}, W().eq), moi = {}; let av = A.heroArt();
    (c.slot === 'bundle' ? c.items.map(k => ECO.item(k)) : [c]).forEach(x => { moi[x.slot] = ' moi'; if (x.slot === 'avatar') av = x.id.slice(3); else if (x.slot !== 'throw') eq[x.slot] = x.id; });
    const m = k => moi[k] || '', chip = art(ECO.item(eq.chip)), f = ECO.item(eq.felt), gl = f.look && f.look.glow;
    return `<div class="cb s-${c.slot}"><i class="cbF${m('felt')}" style="background:${feltBg(f, 230)}${gl ? `;--gl:${gl}` : ''}"></i><div class="cbW"><i class="cbB${m('back')}">${art(ECO.item(eq.back))}</i>
      <div class="cbL">${[48, 37, 34].map(k => A.makeCard(k, 'board', true).outerHTML).join('')}</div>
      <i class="cbC${m('chip')}">${[4, 6, 3].map((n, k) => `<i style="left:${k * 42}px">${Array.from({ length: n }, (_, j) => `<i style="bottom:${j * 6}px">${chip}</i>`).join('')}</i>`).join('')}</i>
      <div class="cbT${m('card') || m('title') || m('frame') || m('avatar')}">${toi(eq.card, eq.title, eq.frame, av)}</div>${c.slot === 'throw' ? `<i class="cbN">${art(c)}</i>` : ''}</div></div>`;
  }
  // ---------- nhạc sảnh: bài đang chọn thay bài mặc định ở sảnh, trong bàn vẫn là nhạc bàn ----------
  let dangNghe = '';
  const baiCua = id => { const it = ECO.item(id); return it && it.slot === 'music' && CO_NHAC[id] || ''; };
  const CO_NHAC = { 'nhac-trang': 'audio/bgm-trang.m4a', 'nhac-davu': 'audio/bgm-davu.m4a' };
  { const M = LP.music, goc = M.url; M.url = function (m) { return m === 'menu' && baiCua(dangNghe || W().eq.music) || goc.call(this, m); }; }
  function doiNhac() { const M = LP.music; if (M.on && M.mood === 'menu') M.swap(); }
  const curI = '<i class="chipI"></i>';
  const dangAnh = c => 'av-' + (LP.ls.get('lpAvatar') || 'p1') === c.id;
  function dung(c) { if (c.slot === 'avatar') LP.ls.set('lpAvatar', c.id.slice(3)); else ECO.equip(W(), c.id); if (c.slot === 'music') { dangNghe = ''; doiNhac(); } }

  const ten = c => c.id === ECO.DEFAULT.music ? 'Nhạc sảnh gốc' : c.name, moTa = c => c.id === ECO.DEFAULT.music ? 'Bài quen thuộc của sảnh LUMA CARD.' : c.desc;

  // ---------- trạng thái một món ----------
  function state(c) {
    const w = W();
    if (c.slot === 'throw') return { k: 'thr', tier: THR_TIER(c.bb) };
    if (c.slot === 'ai') { const le = AIP[0].chips * c.plan.days; return { k: 'buy', tier: c.tier, p: { n: c.plan.chips, was: le > c.plan.chips ? le : 0 } }; }
    if (c.slot === 'bundle') { const p = ECO.bundlePrice(w, c.id, day(), 'card'); return { k: p.left ? 'buy' : 'own', tier: c.tier, p: { n: p.n, was: p.was }, left: p.left }; }
    const own = ECO.owns(w, c.id), on = c.slot === 'avatar' ? dangAnh(c) : w.eq[c.slot] === c.id, p = ECO.price(c.id, day(), 'card');
    return { k: on ? 'on' : own ? 'own' : (!c.chips && c.gold < 0) ? 'lock' : 'buy', tier: c.tier, p };
  }
  function priceHtml(st, c) {
    if (st.k === 'thr') return `<i class="chipI"></i>${c.bb} BB`;
    if (st.k === 'on') return '<em class="ok">✓</em>';
    if (st.k === 'own') return '<em class="own">ĐÃ CÓ</em>';
    if (st.k === 'lock') return '<em class="lock" role="img" aria-label="Chưa mở">🏅</em>';
    return `${st.p.was ? `<s>${fmt(st.p.was)}</s>` : ''}${curI}${fmt(st.p.n)}`;
  }
  function list() {
    if (cat === 'ai') return AIM;
    if (cat === 'throw') return ECO.THROW.slice().sort((a, b) => b.bb - a.bb).map(t => Object.assign({ slot: 'throw' }, t));
    if (cat === 'bundle') return BO().map(b => Object.assign({ slot: 'bundle' }, b));
    return ECO.COSMETIC.filter(c => c.slot === cat && bay(c)).slice().sort((a, b) => b.tier - a.tier || ((b.chips || b.gold || 0) - (a.chips || a.gold || 0)));
  }

  const BO = () => ECO.BUNDLES.concat(ECO.PBUNDLES.filter(ECO.bundleReady));
  // món có trong Card: đồ mở bằng game của LUMA World chỉ hiện khi đã có; đĩa nhạc chỉ những bài Card có tệp
  const TICH = {}; LP_TIENTRINH.THEM.forEach(x => { if (x.mo) TICH[x.mo] = 1; }); Object.keys(LP_TIENTRINH.MO_SIDE).forEach(k => { TICH[LP_TIENTRINH.MO_SIDE[k]] = 1; });
  const bay = c => !c.cho && (c.slot === 'music' ? c.id === ECO.DEFAULT.music || !!CO_NHAC[c.id] : c.chips || c.gold >= 0 || ECO.owns(W(), c.id) || TICH[c.id] || c.unlock === 'rank');
  // Tủ đồ: mọi món đang có, gồm món có sẵn, xếp theo loại
  const TU = ['frame', 'avatar', 'card', 'title', 'felt', 'back', 'chip', 'music'];
  const tuDo = () => TU.map(k => [k, ECO.COSMETIC.filter(c => c.slot === k && bay(c) && ECO.owns(W(), c.id)).sort((a, b) => b.tier - a.tier)]).filter(g => g[1].length);

  // ---------- tủ kính: món nổi bật hôm nay + các bộ ----------
  function heroSlides() {
    return ECO.featured(day()).map(id => ECO.item(id)).concat(BO().sort((a, b) => b.tier - a.tier).map(b => Object.assign({ slot: 'bundle' }, b)));
  }
  function paintHero() {
    const sl = heroSlides(), cho = $('shHero').scrollLeft;
    $('shHero').innerHTML = sl.map((c, i) => {
      const st = state(c), sub = c.slot === 'bundle' ? `<span>Trọn bộ ${c.items.length} món</span> · <span>−${Math.round(ECO.BUNDLE_OFF * 100)}%</span>` : `<span>${SLOTN[c.slot]}</span> · <span>−${Math.round(ECO.FEAT_OFF * 100)}% hôm nay</span>`;
      return `<button class="shs t${st.tier}" data-i="${i}" data-id="${c.id}" data-k="${c.slot === 'bundle' ? 'bundle' : 'item'}">
        <span class="stage">${art(c, true)}</span>
        <span class="tx"><span class="st">${stars(st.tier)}</span><b>${esc(c.name)}</b><small>${sub}</small></span>
        <span class="pr">${priceHtml(st, c)}</span></button>`;
    }).join('');
    $('shDots').innerHTML = sl.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('');
    $('shHero').querySelectorAll('.shs').forEach(b => b.onclick = () => { ds = sl; openDet(sl[+b.dataset.i]); });
    if (cho) $('shHero').scrollLeft = cho;
    $('shHero').onscroll = () => { const i = Math.round($('shHero').scrollLeft / $('shHero').clientWidth); $('shDots').querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === i)); };
  }
  function autoHero() {
    clearInterval(heroT);
    heroT = setInterval(() => {
      const h = $('shHero'); if (!h || $('pgShop').hidden || !$('shDet').hidden || h.matches(':hover') || (LP.prefs && LP.prefs().calm)) return;
      const n = h.children.length, i = (Math.round(h.scrollLeft / h.clientWidth) + 1) % n;
      h.scrollTo({ left: i * h.clientWidth, behavior: 'smooth' });
    }, 5000);
  }
  function tick() {
    const t = new Date(), end = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1), s = Math.max(0, Math.floor((end - t) / 1000));
    if ($('shTime')) $('shTime').textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  // ---------- trang Shop ----------
  let ds = [];   // danh sách đang xem: bảng chi tiết vuốt sang món kế bên
  function paint(doi) {
    const w = W();
    $('shChips').textContent = fmt(w.chips || 0);
    const tb = $('shTabs');
    if (!tb.firstChild) {
      tb.innerHTML = TABS.map(([k, n]) => `<button data-c="${k}"><svg viewBox="0 0 24 24">${IC[k]}</svg><span>${n}</span></button>`).join('');
      tb.querySelectorAll('button').forEach(b => b.onclick = () => { if (cat === b.dataset.c) return; cat = b.dataset.c; LP.ls.set('lpShopCat', cat); S('tap'); paint(true); });
    }
    tb.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === cat));
    { const t = tb.querySelector('.on'), x = t.offsetLeft - (tb.clientWidth - t.offsetWidth) / 2; if (doi && !LP.P.calm) tb.scrollTo({ left: x, behavior: 'smooth' }); else tb.scrollLeft = x; }
    const nhom = cat === 'tu' ? tuDo() : null, L = nhom ? [].concat(...nhom.map(g => g[1])) : list();
    $('shopList').className = 'shg' + (doi ? ' doiMuc' : '') + (cat === 'bundle' ? ' wide' : cat === 'card' ? ' doi' : '');
    const o = c => {
      const st = state(c);
      return `<button class="shi t${st.tier}${st.k === 'on' ? ' on' : ''}" data-id="${c.id}"><span class="st">${c.slot === 'ai' ? '' : stars(st.tier)}</span>
        <span class="stage">${art(c)}</span><b>${esc(ten(c))}</b><span class="pr">${nhom && st.k === 'own' ? '' : priceHtml(st, c)}</span></button>`;
    };
    $('shopList').innerHTML = nhom ? nhom.map(g => `<h3 class="shH">${SLOTN[g[0]]} <small data-noi18n>${g[1].length}</small></h3>${g[1].map(o).join('')}`).join('') : L.map(o).join('');
    $('shopList').querySelectorAll('.shi').forEach(b => b.onclick = () => { const c = L.find(x => x.id === b.dataset.id); S('tap'); ds = L; openDet(c); });
    if (doi) { const cu = $('shopList').closest('.lpage'); if (cu && cu.scrollTop > $('shTabs').offsetTop) cu.scrollTop = $('shTabs').offsetTop; }
    naoTruoc();
    $('shNote').textContent = '';
    if (cat === 'ai') { const con = G.aiTool && G.aiTool.con(); $('shNote').textContent = con ? 'VIP còn ' + con : `Mỗi ngày dùng miễn phí ${LP_AITOOL.FREE_PER_DAY} ván.`; }
    if (cat === 'throw') $('shNote').textContent = 'Ném vào người khác trong bàn · giá theo BB của bàn';
    tick();
  }
  // tải sẵn hình của hai mục kế bên, chuyển mục là thấy ngay
  function naoTruoc() {
    const i = TABS.findIndex(t => t[0] === cat), giu = cat; clearTimeout(naoTruoc.t);
    naoTruoc.t = setTimeout(() => [i + 1, i - 1].forEach(k => {
      if (!TABS[k] || TABS[k][0] === 'tu' || naoTruoc[TABS[k][0]]) return; naoTruoc[TABS[k][0]] = 1; cat = TABS[k][0]; const h = list().map(c => art(c)).join(''); cat = giu;
      new Set((h.match(/(?:url\(|src=")[^)"]+/g) || []).map(u => u.replace(/^(url\(|src=")/, ''))).forEach(u => { new Image().src = u; });
    }), 500);
  }
  function open() {
    paintHero(); paint(); autoHero();
    clearInterval(tickT); tickT = setInterval(() => { if ($('pgShop').hidden) return; tick(); }, 1000);
  }

  // ---------- bảng chi tiết ----------
  let detC = null;
  function openDet(c, huong) {
    if (!c) return; const cu = detC; detC = c;
    const st = state(c), d = $('shDet');
    const lines = [];
    if (c.slot === 'bundle') c.items.forEach(k => { const it = ECO.item(k); lines.push(`<li class="t${it.tier}"><span class="st">${stars(it.tier)}</span>${esc(it.name)}${ECO.owns(W(), k) ? ' <em class="own">ĐÃ CÓ</em>' : ''}</li>`); });
    else if (c.slot === 'ai') { const con = G.aiTool && G.aiTool.con(); lines.push('<li>Tỉ lệ thắng và mức cần để theo</li>', '<li>Sổ tay lối chơi từng đối thủ</li>', con ? `<li>VIP còn ${con}, mua thêm thì cộng dồn</li>` : '<li>Tính giờ ngay khi mua</li>'); }
    else if (c.slot === 'throw') lines.push('<li>Chạm ghế người chơi trong bàn để ném</li>', `<li>Giá mỗi lần ném = ${c.bb} × big blind của bàn</li>`);
    else {
      const x = st.k === 'lock' && G.nvTich().find(y => y.mo === c.id);
      if (x) lines.push(`<li><span>${x.label}</span> · <b data-noi18n>${x.prog.toLocaleString()}/${x.n.toLocaleString()}</b></li>`); else if (st.k === 'lock' && c.how) lines.push(`<li>${c.how}</li>`);
      if (c.slot === 'music') lines.push('<li>Phát ở sảnh, vào bàn thì đổi sang nhạc bàn</li>');
    }
    let btn;
    if (st.k === 'buy') btn = `<button class="shbuy gold" id="shBuy">${st.p.was ? `<s>${fmt(st.p.was)}</s>` : ''}${curI}${fmt(st.p.n)}</button>`;
    else if (st.k === 'own' && c.slot !== 'bundle') btn = '<button class="shbuy gold" id="shEq">DÙNG</button>';
    else if (st.k === 'on') btn = '<button class="shbuy used" disabled>✓ Đang dùng</button>';
    else if (st.k === 'own') btn = '<button class="shbuy used" disabled>✓ Đã có cả bộ</button>';
    else btn = '';
    if (st.k === 'buy' && st.p.n > (W().chips || 0)) btn += `<small class="thieu"><span>Còn thiếu</span> <b data-noi18n>${fmt(st.p.n - (W().chips || 0))}</b></small>`;
    if (c.slot === 'music' && st.k === 'buy') btn += `<button class="shNghe" id="shNghe">${dangNghe === c.id ? 'Dừng nghe' : 'Nghe thử'}</button>`;
    const vt = ds.findIndex(x => x.id === c.id), ke = k => vt >= 0 && ds[vt + k]; d.className = 't' + st.tier + (d.classList.contains('in') ? ' in' : '') + (THU[c.slot] ? ' thu' : '');
    d.innerHTML = `<button class="shx" id="shX" aria-label="Đóng"><svg class="li"><use href="#li-x"/></svg></button>
      <div class="big${huong ? huong > 0 ? ' tuP' : ' tuT' : cu === c ? '' : ' hien'}">${THU[c.slot] ? canh(c) : art(c, true)}</div>
      ${ke(-1) ? '<button class="shKe tr" aria-label="Món trước"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' : ''}${ke(1) ? '<button class="shKe sa2" aria-label="Món sau"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>' : ''}
      <div class="rl">${c.slot === 'ai' ? '<span>VIP</span>' : `<span class="st">${stars(st.tier)}</span><span>${TN[st.tier]}</span><span>·</span><span>${SLOTN[c.slot]}</span>`}</div>
      <h2>${esc(ten(c))}</h2>${moTa(c) ? `<p>${esc(moTa(c))}</p>` : ''}
      <ul>${lines.join('')}</ul><div class="act">${btn}</div>`;
    d.hidden = false; document.body.classList.add('shDetOn'); requestAnimationFrame(() => { if (detC) d.classList.add('in'); }); if (!cu) S('open'); else if (huong) S('slide', { gain: .4 });
    $('shX').onclick = closeDet;
    const sang = k => { if (!ke(k)) return; if (dangNghe) { dangNghe = ''; doiNhac(); } openDet(ke(k), k); };
    d.querySelectorAll('.shKe').forEach(b => b.onclick = () => sang(b.classList.contains('tr') ? -1 : 1));
    { const g = d.querySelector('.big'); let x0 = null, dx = 0;
      g.onpointerdown = e => { x0 = e.clientX; dx = 0; g.classList.remove('hien', 'tuP', 'tuT'); try { g.setPointerCapture(e.pointerId); } catch (x) {} };
      g.onpointermove = e => { if (x0 == null) return; dx = e.clientX - x0; const co = ke(dx < 0 ? 1 : -1); g.style.transform = `translateX(${dx * (co ? .8 : .2)}px)`; };
      g.onpointerup = g.onpointercancel = () => { if (x0 == null) return; x0 = null; const k = dx < 0 ? 1 : -1; if (Math.abs(dx) > 46 && ke(k)) sang(k); else { g.style.transition = 'transform .2s'; g.style.transform = ''; setTimeout(() => { g.style.transition = ''; }, 210); } }; }
    if ($('shNghe')) $('shNghe').onclick = () => { dangNghe = dangNghe === c.id ? '' : c.id; if (dangNghe && !LP.P.music) LP.toast('Nhạc nền đang tắt trong Cài đặt'); doiNhac(); openDet(c); };
    if ($('shBuy')) $('shBuy').onclick = () => buy(c);
    if ($('shEq')) $('shEq').onclick = () => { dung(c); save(); S('tap'); A.paintLobby(); refresh(); };
  }
  function closeDet() { const d = $('shDet'); d.classList.remove('in'); d.hidden = true; d.innerHTML = ''; document.body.classList.remove('shDetOn'); detC = null; if (dangNghe) { dangNghe = ''; doiNhac(); } S('tap'); }
  G.closeDet = closeDet;      // nút Back của điện thoại (kit/back.js)
  function refresh() { const p = $('shopList').closest('.lpage'), y = p ? p.scrollTop : 0; paintHero(); paint(); if (p) p.scrollTop = y; if (detC) openDet(detC); }
  function done(msg, c) {
    save(); S('gem');
    LumaReward.show({ title: msg, name: c.name, art: art(c, true), tier: c.tier, quiet: true });
    A.paintLobby(); if (G.reskin) G.reskin(); refresh();
  }
  function fail(e) { if (/^Thiếu/.test(e || '')) { const c = detC; closeDet(); G.needChip(e, c && (() => openDet(c))); } else LP.toast(e); }
  const oldSrv = e => /Không có món này|Không có bộ này|thao tác lạ/.test(e || '');
  async function buy(c) {
    const b = $('shBuy'); if (b) b.disabled = true;
    if (c.slot === 'ai') { const e = await G.aiTool.mua(c.plan); if (e) { if (b) b.disabled = false; fail(e); return; } done('Đã mở VIP', c); return; }
    const srv = G.srvWallet && G.srvWallet.on();
    if (c.slot === 'bundle') {
      if (srv) {
        const r = await G.srvWallet.op('bundle', { id: c.id, owned: c.items.filter(k => ECO.owns(W(), k)) });
        if (!r.offline && r.ok) { c.items.forEach(k => { W().owned[k] = 1; dung(ECO.item(k)); }); A.saveW(true); done('Đã mua cả bộ', c); return; }
        if (!r.offline && !oldSrv(r.err)) { if (b) b.disabled = false; fail(r.err); return; }
      }
      const e = ECO.buyBundle(W(), c.id, day(), 'card'); if (e) { if (b) b.disabled = false; fail(e); return; }
      c.items.forEach(k => dung(ECO.item(k))); done('Đã mua cả bộ', c); return;
    }
    if (srv) {
      const r = await G.srvWallet.op('buy', { id: c.id });
      if (!r.offline && r.ok) { W().owned[c.id] = 1; dung(c); A.saveW(true); done('Đã mua và dùng', c); return; }
      if (!r.offline && !oldSrv(r.err)) { if (b) b.disabled = false; fail(r.err); return; }
    }
    const e = ECO.buy(W(), c.id, day(), 'card'); if (e) { if (b) b.disabled = false; fail(e); return; }
    dung(c); done('Đã mua và dùng', c);
  }
  $('shDet').addEventListener('click', e => { if (e.target === $('shDet')) closeDet(); });
  { const im = new Image(); im.onload = () => document.documentElement.style.setProperty('--shopHero', `url(${im.src})`); im.src = 'img/shop-hero.webp'; }
  $('shBal').onclick = () => { S('tap'); G.kiemChip(); };
  G.paintShop = open;
  // trang sự kiện: hình một món, và mở bảng thử món (vuốt qua các món cùng bộ)
  G.artMon = id => art(ECO.item(id)); G.xemMon = (id, cac) => { ds = cac.map(k => ECO.item(k)); openDet(ECO.item(id)); };
  // mở thẳng một mục của Shop (hồ sơ gọi để vào Tủ đồ)
  G.moShop = k => { if (TABS.some(t => t[0] === k)) cat = k; document.querySelector('#ltabs [data-pg=Shop]').click(); };
})();
