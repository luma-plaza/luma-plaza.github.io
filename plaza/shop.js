/* LUMA World — Shop Plaza: đồ dùng chung mọi nơi, trả bằng Vàng: khung, thẻ tên, ảnh đại diện, danh hiệu, nhạc sảnh, nội thất Sảnh 3D, trọn bộ (docs/KE-HOACH-SHOP.md).
 * Món nào chỉ dùng ở bàn bài thì bán trong LUMA CARD. Danh mục, giá, giảm giá, luật mua: poker/core/economy.js; máy chủ tính lại giá và giữ sổ đồ đã mua (server/src/wallet.js).
 * Đồ đã có và đang đeo nằm trong ví Card (lpWallet), riêng ảnh đại diện là lpAvatar. Vẽ đồ đeo: kit/deo.js.
 * Một bảng, hai chế độ: Shop chỉ bày món bán bằng Vàng; Tủ đồ (tu = true, mở từ Hồ sơ) bày món đã có, món mặc định và món mở bằng rank hoặc thành tựu để đeo.
 * plaza.js gọi LumaShop.init(ctx) một lần; paint() khi mở bảng; dong() khi đóng; khung() trả địa chỉ hình khung đang đeo ('' là không khung). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), ECO = LP_ECO, LQ = window.LumaQuests;
  const HINH = new URL('../poker/img/', document.currentScript.src).href, src = id => HINH + id + '.webp';
  const ANH = new URL('../img/', document.currentScript.src).href, anhPhong = id => ANH + id + '.webp';       // ảnh chụp Sảnh 3D
  const BAC = ['Đồng', 'Bạc', 'Vàng', 'Bạch kim', 'Kim cương'];                          // khung theo cấp: mốc cấp ở LumaHuy.MOC
  // Món dính bàn bài (đồ rank, đồ mở bằng việc ở LUMA CARD, đĩa nhạc bàn bài): Shop World không bày, ai đã có thì vẫn dùng được
  const BAI = ['frame-quads', 'frame-rk0', 'frame-rk1', 'frame-rk2', 'frame-rk3', 'frame-rk4', 'frame-champ', 'card-a-diamond', 'nhac-card', 'title-bluff', 'title-champ', 'title-top'];
  const anBai = id => BAI.includes(id) && !ECO.owns(docVi(), id);
  const hang = () => LumaHuy.hang(LumaHuy.cua());                                       // rank cùng bậc với cấp đang có
  const goi = c => c.id === 'frame-rank' ? Object.assign({}, c, { name: 'Khung theo cấp', desc: 'Tự đổi theo cấp Plaza: Đồng, Bạc, Vàng, Bạch kim, Kim cương.' }) : c;
  const IC = { sao: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>', frame: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/>', card: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M12.5 10.5h5.5M12.5 13.5h4"/>',
    avatar: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>', title: '<path d="M4 18h16M4.5 15L3.5 7l5 3.500L12 5l3.5 5.5 5-3.5-1 8z"/>', music: '<circle cx="7.5" cy="17" r="2.5"/><circle cx="17" cy="15" r="2.5"/><path d="M10 17V6l9.5-2v11"/>', bo: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 7 7 5.5 8 4s3.5 0 4 3c.5-3 3-4.5 4-3s-1 3-4 3"/>',
    room: '<path d="M6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v1.500h10V13a2 2 0 0 1 4 0v5H3zM5.500 18v2M18.500 18v2"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01"/>',
    icon: '<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7.200a4.200 4.200 0 0 1 8 2C20 15 12 20 12 20z"/>', phat: '<path d="M8 5l11 7-11 7z"/>', dung: '<path d="M8 5v14M16 5v14"/>' };
  const ic = n => `<svg class="lpic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  const TAB = [['sao', 'Nổi bật'], ['frame', 'Khung'], ['card', 'Thẻ tên'], ['avatar', 'Ảnh đại diện'], ['title', 'Danh hiệu'], ['room', 'Sảnh'], ['chat', 'Nhắn tin'], ['icon', 'Bộ icon'], ['bo', 'Trọn bộ']];
  // hai tab gộp nhiều loại, mỗi loại một đoạn có tên: Sảnh (nhạc, nội thất, thú nuôi), Nhắn tin (nhãn dán, bong bóng)
  const NHOM = { room: [['Nhạc sảnh', ['music']], ['Nội thất', ['room']], ['Bể cá', ['tank']], ['Thú nuôi', ['parrot', 'cat']]], chat: [['Nhãn dán', ['sticker']], ['Bong bóng', ['bubble']]] };
  const tabCua = slot => Object.keys(NHOM).find(t => NHOM[t].some(n => n[1].includes(slot))) || slot;
  const nhanCua = goi => Object.keys(ECO.STICKER).filter(k => ECO.STICKER[k].pack === goi), anhNhan = k => `<img src="${ANH}stk/${k}.webp" alt="${ECO.STICKER[k].name}" draggable="false">`;
  const bongMau = (id, chu) => `<i class="kBong ${id === 'bubble-none' ? '' : id}">${chu}</i>`;
  let X = null, chon = '', tab = 'sao', ban = false, nghe = '', tu = false;

  const docVi = () => ECO.unpack(X.ls.get('lpWallet') || 'null'), ghiVi = w => X.ls.set('lpWallet', ECO.pack(w));
  const ngay = () => new Date().toISOString().slice(0, 10), so = n => n.toLocaleString();       // ngày UTC, cùng cách tính giá với máy chủ
  const khungId = () => ECO.frameOf(docVi(), hang()), khung = () => { const f = khungId(); return f ? src(f) : ''; };
  const laBo = id => /^pb-/.test(id), mon = id => laBo(id) ? ECO.bundle(id) : goi(ECO.item(id)), art = id => id.slice(3);
  // món đang dùng ở một loại; khung bậc hay Quán quân đều là "theo cấp"
  const dang = (w, slot) => slot === 'avatar' ? 'av-' + (X.ls.get('lpAvatar') || 'p1') : slot === 'frame' && ECO.item(w.eq.frame).unlock === 'rank' ? 'frame-rank' : w.eq[slot];
  const bay = c => !c.cho && c.unlock !== 'rank';
  const THU = ['parrot', 'cat'], laThu = slot => THU.includes(slot), phongAnh = slot => slot === 'room' || slot === 'tank' || laThu(slot);      // thú nuôi nằm chung tab Nội thất, mỗi con một ô bật/cất riêng
  const bayO = c => { if (!tu) return c.gold > 0; if (laThu(c.slot)) return !/-none$/.test(c.id) && ECO.owns(docVi(), c.id); return !(c.gold > 0) || ECO.owns(docVi(), c.id); };      // Shop: món bán; Tủ đồ: món có sẵn, đã mua, hoặc mở bằng rank và thành tựu
  const trongDoan = s => rieng(s);
  const LIST = slot => NHOM[slot] ? NHOM[slot].flatMap(n => n[1].flatMap(trongDoan)) : rieng(slot);
  const rieng = slot => { const w = docVi(), hang = c => c.id === ECO.DEFAULT[slot] ? -2 : /-none$/.test(c.id) ? -1 : ECO.owns(w, c.id) ? !tu ? 1e6 + c.gold : c.gold < 0 ? 0 : c.gold / 1e4 : c.gold < 0 ? 1e6 + c.tier : c.gold; return ECO.COSMETIC.filter(c => c.slot === slot && bay(c) && bayO(c) && !anBai(c.id)).sort((a, b) => hang(a) - hang(b)).map(goi); };
  const BO = () => ECO.PBUNDLES.filter(ECO.bundleReady), coTab = k => k === 'sao' || k === 'bo' ? !tu && (k === 'sao' || BO().length > 0) : !(tu && k === 'avatar') && LIST(k).length > (tu ? 1 : 0);      // ảnh đại diện đã mua chọn ngay ở Hồ sơ
  const gia = id => { if (laBo(id)) { const p = ECO.bundlePrice(docVi(), id, ngay()); return p.left ? { n: p.n, was: p.was } : { n: 0, was: 0 }; } return ECO.price(id, ngay()); };
  const co = (w, id) => laBo(id) ? !ECO.bundlePrice(w, id).left : ECO.owns(w, id);
  const thanhTuu = c => c.ach && LQ ? LQ.view(localStorage, X.today()).ach.find(a => a.id === c.ach) : null;
  const quaDuoc = (w, id) => !laBo(id) && !w.gift && ECO.giftable(id) && !ECO.owns(w, id);

  const quaDau = w => w.gift ? [] : ECO.COSMETIC.filter(c => bay(c) && quaDuoc(w, c.id)).map(c => c.id);       // quà ghé lần đầu: các thẻ được chọn

  // ---------- hình một món ----------
  const vongKhung = id => { const w = docVi(), f = id === 'frame-rank' ? ECO.frameOf(Object.assign(w, { eq: { frame: id } }), hang()) : id === 'frame-none' ? '' : id; return f ? `<img src="${src(f)}" alt="" draggable="false">` : ''; };
  const nguoi = (anh, k, lop) => `<i class="kAv ${lop || ''}"><b style="background-image:url(${anh})"></b>${k}</i>`;
  const boIcon = (id, lop) => { const b = id.slice(5), h = (n, l) => LpBo.hinh(n, b, l); return `<i class="kIc ${lop || ''}">${h('tim')}${lop ? h('tim') + h('tim', 'mat') : ''}${h('sao')}${h('rang')}</i>`; };      // ô nhỏ: tim, sao, bánh răng; trên bục: thêm một tim đã mất
  function hinh(id) {
    if (laBo(id)) { const b = ECO.bundle(id), l = s => b.items.find(k => ECO.item(k).slot === s); return `<i class="kThe bo" style="background-image:url(${LumaDeo.the(l('card'))})">${nguoi(LumaDeo.anh(art(l('avatar'))), vongKhung(l('frame')), 'be')}</i>`; }
    const c = ECO.item(id);
    if (c.slot === 'frame') return nguoi(X.anh(), vongKhung(id));
    if (c.slot === 'avatar') return nguoi(LumaDeo.anh(art(id)), '', 'tron');
    if (c.slot === 'card') return `<i class="kThe${id === 'card-none' ? ' khong' : ''}"${id === 'card-none' ? '' : ` style="background-image:url(${LumaDeo.the(id)})"`}></i>`;
    if (phongAnh(c.slot)) return `<i class="kPhong" style="background-image:url(${anhPhong(id)})"></i>`;
    if (c.slot === 'sticker') return `<i class="kNhan">${nhanCua(id).slice(0, 4).map(anhNhan).join('')}</i>`;
    if (c.slot === 'bubble') return `<span class="kBongO">${bongMau(id, 'Chào bạn')}</span>`;
    if (c.slot === 'icon') return boIcon(id);
    if (c.slot === 'music') return `<i class="kDia${nghe === id ? ' quay' : ''} ${id}"></i>`;
    return `<i class="kHieu${id === 'title-none' ? ' khong' : ''}">${id === 'title-none' ? LpIc('crown') : `<img src="img/hieu-${id.slice(6)}.webp" alt="">`}</i>`;
  }
  function nhanGia(w, id) {
    if (!laBo(id) && id === dang(w, ECO.item(id).slot)) return '<em class="on" aria-label="Đang dùng">✓</em>';
    if (co(w, id)) return tu ? '' : '<em aria-label="Đã có">✓</em>';
    if (!laBo(id) && ECO.item(id).gold < 0) return `<em class="khoa" role="img" aria-label="Chưa mở">${LpIc('lock')}</em>`;
    if (quaDuoc(w, id)) return '<em class="on">Quà</em>';
    const p = gia(id); return `<i class="goldI"></i>${so(p.n)}${p.was > p.n ? `<s>${so(p.was)}</s>` : ''}`;
  }
  const giam = (w, id) => { if (tu || co(w, id) || quaDuoc(w, id)) return ''; const p = gia(id); if (!laBo(id) && ECO.isNew(ECO.item(id), ngay())) return '<u class="spGiam moi">Mới</u>'; return p.was > p.n ? `<u class="spGiam" data-noi18n>-${Math.round(100 - 100 * p.n / p.was)}%</u>` : ''; };
  const o = (w, id) => { const c = mon(id); return `<button type="button" class="spI t${c.tier}${id === chon ? ' chon' : ''}" data-k="${id}" aria-pressed="${id === chon}"><span class="spO">${hinh(id)}${giam(w, id)}</span><b>${X.esc(c.name)}</b><span class="spG">${nhanGia(w, id)}</span></button>`; };
  // trọn bộ ở Nổi bật: một tấm ngang hết bề rộng
  const tam = (w, id) => { const b = ECO.bundle(id), l = s => b.items.find(k => ECO.item(k).slot === s); return `<button type="button" class="spTam t${b.tier}${id === chon ? ' chon' : ''}" data-k="${id}" aria-pressed="${id === chon}"><i class="spTamN" style="background-image:url(${LumaDeo.the(l('card'))})"></i>${nguoi(LumaDeo.anh(art(l('avatar'))), vongKhung(l('frame')), 'vua')}<span class="spTamC"><b>${X.esc(b.name)}</b><span class="spG">${nhanGia(w, id)}</span></span></button>`; };

  // ---------- món đang xem, đặt trên bục đèn rọi ----------
  function veToi(w) {
    const E = $('spMe'), slot = laBo(chon) ? 'bo' : ECO.item(chon).slot; E.className = 'spMe';
    if (phongAnh(slot)) { E.className = 'spMe phong'; E.innerHTML = `<img src="${anhPhong(chon)}" alt="" draggable="false">`; return; }       // nội thất, thú nuôi: ảnh chụp Sảnh 3D
    if (slot === 'sticker') { E.className = 'spMe nhan'; E.innerHTML = nhanCua(chon).map(anhNhan).join(''); return; }
    if (slot === 'bubble') { E.className = 'spMe bong'; E.innerHTML = bongMau(chon, 'Tối nay vào chơi không?') + bongMau(chon, 'Vào liền, đợi mình chút!'); return; }
    if (slot === 'icon') { E.innerHTML = boIcon(chon, 'to'); return; }
    if (slot === 'music') { E.innerHTML = `<i class="kDia to${nghe === chon ? ' quay' : ''} ${chon}"></i>`; return; }
    if (slot === 'frame' || slot === 'avatar') { E.innerHTML = nguoi(slot === 'avatar' ? LumaDeo.anh(art(chon)) : X.anh(), slot === 'frame' ? vongKhung(chon) : '', slot === 'frame' ? 'to' : 'to tron'); return; }
    // thẻ tên, danh hiệu, trọn bộ: hiện nguyên tấm như bạn bè sẽ thấy
    const thu = {}; (laBo(chon) ? ECO.bundle(chon).items : [chon]).forEach(k => { const c = ECO.item(k); if (c) thu[c.slot] = k; });
    const the = LumaDeo.the(thu.card || w.eq.card), hieu = LumaDeo.hieu(thu.title || w.eq.title), anh = thu.avatar && LumaDeo.anh(art(thu.avatar)) || X.anh();
    E.innerHTML = `<div class="spThe${the ? '' : ' khong'}"${the ? ` style="background-image:url(${the})"` : ''}>${nguoi(anh, vongKhung(thu.frame || dang(w, 'frame')), 'vua')}<div class="spTen"><b data-noi18n>${X.esc(X.ten())}</b>${hieu}</div></div>`;
  }

  // ---------- mục tiêu để dành ----------
  const VK = 'lpVangNgay';                                            // {l: số Vàng lần xem trước, d: {ngày: Vàng kiếm được}}, giữ 7 ngày; chỉ để ước lượng số ngày
  function ghiVang(vang) {
    let s; try { s = JSON.parse(X.ls.get(VK)); } catch (e) {} if (!s || !s.d) s = { l: vang, d: {} };
    const n = X.today(), cu = JSON.stringify(s); if (s.d[n] === undefined) s.d[n] = 0;
    if (vang > s.l) s.d[n] = Math.min(150, s.d[n] + vang - s.l);        // chặn 150: đăng nhập nhận ví máy khác không tính là kiếm trong ngày
    s.l = vang; Object.keys(s.d).sort().slice(0, -7).forEach(k => delete s.d[k]);
    if (JSON.stringify(s) !== cu || !X.ls.get(VK)) X.ls.set(VK, JSON.stringify(s));
  }
  function moiNgay() {
    let s; try { s = JSON.parse(X.ls.get(VK)); } catch (e) {} const k = s && s.d ? Object.keys(s.d).sort() : []; if (!k.length) return 0;
    const dai = Math.min(7, Math.round((Date.parse(X.today()) - Date.parse(k[0])) / 864e5) + 1); return dai < 2 ? 0 : k.reduce((a, d) => a + s.d[d], 0) / dai;
  }
  const muon = () => { const id = X.ls.get('lpShopMuon'); return id && mon(id) && (laBo(id) ? ECO.bundleReady(mon(id)) : bay(mon(id)) && !anBai(id)) && !co(docVi(), id) ? id : ''; };
  const conThieu = id => { const t = gia(id).n - (X.st().gold || 0), m = moiNgay(); return t <= 0 ? '' : `<span>Thiếu ${so(t)} Vàng</span>${m >= 1 ? `<span>khoảng ${so(Math.ceil(t / m))} ngày</span>` : ''}`; };

  // ---------- vẽ ----------
  function paint() {
    const w = docVi(), td = ngay(); if (!coTab(tab)) tab = tu ? 'frame' : 'sao';
    const tuan = ECO.weekly(td).filter(k => !co(w, k) && !anBai(k)), moi = ECO.COSMETIC.filter(c => ECO.isPlaza(c) && bay(c) && c.gold > 0 && ECO.isNew(c, td) && !anBai(c.id)).map(c => c.id).filter(k => !tuan.includes(k) && !co(w, k) && !quaDuoc(w, k)), qua1 = quaDau(w).filter(k => !anBai(k)), mt = muon();
    if (!chon || !mon(chon) || !laBo(chon) && !bay(mon(chon)) && ECO.item(chon).slot !== 'avatar') chon = tu ? 'frame-rank' : BO()[0].id;
    const c = mon(chon), daCo = co(w, chon), deo = !laBo(chon) && chon === dang(w, c.slot), phong = phongAnh(c.slot) || c.slot === 'icon', p = daCo ? null : gia(chon), tt = !daCo && !laBo(chon) ? thanhTuu(c) : null, nhac = c.slot === 'music', qua = quaDuoc(w, chon);
    $('spGold').textContent = X.fmt(X.st().gold); $('spTua').textContent = tu ? 'Tủ đồ' : 'Shop Plaza'; $('shopOvl').classList.toggle('tu', tu); $('spMe').parentNode.className = 'spSan t' + c.tier; veToi(w);
    const cat = deo && laThu(c.slot);       // thú nuôi đang dùng thì nút là cất đi (chữ nổi, không phải nút vàng)
    const nut = cat ? '<button type="button" class="spCat" id="spGo">CẤT ĐI</button>' : daCo && c.slot === 'sticker' ? '<p class="spDeo">✓ Đã có, dùng trong nhắn tin</p>' : deo ? `<p class="spDeo">✓ ${nhac ? 'Đang phát' : phong ? 'Đang dùng' : 'Đang đeo'}</p>` : laBo(chon) && daCo ? '<p class="spDeo">✓ Đã có cả bộ</p>' : daCo ? `<button class="gold" id="spGo">${nhac || phong ? 'DÙNG' : 'ĐEO'}</button>`
      : qua ? '<button class="gold" id="spGo">NHẬN QUÀ</button>' : p.n > 0 ? `<button class="gold" id="spGo"><i class="goldI"></i>${so(p.n)}${p.was > p.n ? `<s>${so(p.was)}</s>` : ''} · MUA</button>` : '';
    const phu = (nhac ? `<button type="button" class="spN" id="spNghe" aria-label="Nghe thử" aria-pressed="${nghe === chon}">${ic(nghe === chon ? 'dung' : 'phat')}</button>` : '') + (p && p.n > 0 && !qua ? `<button type="button" class="spN${mt === chon ? ' on' : ''}" id="spMuon" aria-label="Món muốn có" aria-pressed="${mt === chon}">${ic('sao')}</button>` : '');
    $('spXem').className = 't' + c.tier;
    $('spXem').innerHTML = `<h3>${X.esc(c.name)}</h3><div class="spSao" role="img" aria-label="${ECO.TIERS[c.tier].name}">${'<i></i>'.repeat(c.tier)}</div><p>${laBo(chon) ? c.items.map(k => `<span>${X.esc(ECO.item(k).name)}</span>`).join(' · ') : X.esc(c.desc)}</p>` +
      (chon === 'frame-rank' ? veBac(w) : '') +
      (tt ? `<div class="spCach"><span>${X.esc(tt.t)}</span><b data-noi18n>${so(tt.prog)}/${so(tt.n)}</b><i style="--p:${Math.round(100 * tt.prog / tt.n)}%"></i></div>` : '') +
      `<div class="spHang">${nut}${phu}</div>` + (p && p.n > 0 && !qua ? `<div class="spThieu">${conThieu(chon)}</div>` : '');
    $('spTab').innerHTML = TAB.filter(t => coTab(t[0])).map(t => `<button type="button" data-t="${t[0]}" aria-label="${t[1]}" aria-pressed="${t[0] === tab}">${ic(t[0])}${t[0] === tab ? `<span>${t[1]}</span>` : ''}</button>`).join('');
    const L = $('spList'), ke = (ten, phai, ds, lop) => ds.length ? `<div class="dsec"><span>${ten}</span><small>${phai}</small></div><div class="spKe${lop || ''}">${ds.map(k => o(w, k)).join('')}</div>` : '';
    L.className = 'l-' + tab;
    if (tab === 'sao') {
      const het = 7 - (Math.floor(Date.now() / 864e5) + 3) % 7;
      const boMoi = BO().map(b => b.id).filter(k => !co(w, k));
      L.innerHTML = (mt ? `<div class="dsec"><span>Món muốn có</span></div><button type="button" class="spMt" data-k="${mt}">${hinh(mt)}<p><b>${X.esc(mon(mt).name)}</b><i style="--p:${Math.min(100, Math.floor(100 * (X.st().gold || 0) / gia(mt).n))}%"></i><small>${conThieu(mt) || '<span>Đủ Vàng rồi, mua được ngay.</span>'}</small></p></button>` : '')
        + ke('Quà chào mừng', 'chọn một, miễn phí', qua1, ' doi')
        + ke('Giảm giá tuần này', `còn ${het} ngày`, tuan, ' doi') + (boMoi.length ? `<div class="dsec"><span>Trọn bộ</span><small>rẻ hơn mua lẻ 20%</small></div>${boMoi.map(k => tam(w, k)).join('')}` : '') + ke('Mới lên kệ', 'giảm 20%', moi);
    } else if (NHOM[tab]) L.innerHTML = NHOM[tab].filter(n => n[1].some(k => trongDoan(k).length > (tu && !laThu(k) ? 1 : 0))).map(n => `<div class="dsec"><span>${n[0]}</span></div>` + n[1].flatMap(trongDoan).map(x => o(w, x.id)).join('')).join('');
    else L.innerHTML = (tab === 'bo' ? BO().map(b => b.id) : LIST(tab).map(x => x.id)).map(k => o(w, k)).join('') + '';
    if (tu) { L.insertAdjacentHTML('beforeend', '<button type="button" class="spThem" id="spThem">Thêm ở Shop Plaza ›</button>'); $('spThem').onclick = () => X.mo(); }
    L.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { chon = b.dataset.k; if (nghe && nghe !== chon) ngheThu(''); veLai(); });
    $('spTab').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; if (nghe) ngheThu(''); if (tab !== 'sao') chon = tab === 'bo' ? BO()[0].id : LIST(tab).some(x => x.id === dang(w, tab)) ? dang(w, tab) : LIST(tab)[0].id; paint(); L.scrollTop = 0; });
    if ($('spGo')) $('spGo').onclick = () => { if (ban) return; if (cat) deoVao([c.slot + '-none']); else if (daCo) deoVao([chon]); else if (qua) giaoDich('gift', chon); else mua(chon); };
    if ($('spNghe')) $('spNghe').onclick = () => { ngheThu(nghe === chon ? '' : chon); veLai(); };
    if ($('spMuon')) $('spMuon').onclick = () => { if (mt === chon) X.ls.del('lpShopMuon'); else { X.ls.set('lpShopMuon', chon); X.toast('Đã đặt làm món muốn có.'); } veLai(); };
  }
  // vẽ lại mà giữ chỗ đang cuộn (danh sách và từng kệ ngang)
  function veLai() { const L = $('spList'), y = L.scrollTop, x = [...L.querySelectorAll('.spKe')].map(k => k.scrollLeft); paint(); L.scrollTop = y; L.querySelectorAll('.spKe').forEach((k, i) => { k.scrollLeft = x[i] || 0; }); }
  function veBac(w) {
    const bac = LumaHuy.bacCap(LumaHuy.cua()), vua = ECO.owns(w, 'frame-champ');
    return `<div class="spBac">${BAC.map((b, i) => `<span class="${!vua && i === bac ? 'on' : ''}"><img src="${src('frame-rk' + i)}" alt=""><b>${b}</b><small>Cấp ${LumaHuy.MOC[i]}</small></span>`).join('')}${vua ? `<span class="on"><img src="${src('frame-champ')}" alt=""><b>Quán quân</b><small>Đang giữ</small></span>` : ''}</div>`;
  }

  // ---------- nhạc sảnh ----------
  const loa = () => { try { if (X.embed && window.top.LumaSound && window.top.LumaSound.thu) return window.top.LumaSound; } catch (e) {} return window.LumaSound; };   // Sảnh 3D phát nhạc ở trang ngoài
  function ngheThu(id) { nghe = id; const l = loa(); if (l && l.thu) l.thu(id ? ECO.item(id).file : ''); }
  // Sảnh 3D đọc lpPhongSanh và nghe sự kiện storage: đổi ngay cả khi mua trong bảng nhúng
  function datPhong() { const id = String(docVi().eq.room || ''), f = id.startsWith('room-') && id !== 'room-none' ? id.slice(5) : ''; if (f === (X.ls.get('lpPhongSanh') || '')) return; if (f) X.ls.set('lpPhongSanh', f); else X.ls.del('lpPhongSanh'); }
  function datThu() { const e = docVi().eq, f = THU.filter(s => e[s] && e[s] !== s + '-none').join(); if (f === (X.ls.get('lpThuSanh') || '')) return; if (f) X.ls.set('lpThuSanh', f); else X.ls.del('lpThuSanh'); }      // Sảnh 3D đọc lpThuSanh
  const datIcon = () => { const b = String(docVi().eq.icon || '').slice(5) || 'ruby'; if (b !== LpBo.nay()) LpBo.dat(b); };      // mọi game đọc lpBoIcon
  function datBe() { const id = String(docVi().eq.tank || ''), f = id.startsWith('tank-') && id !== 'tank-none' ? id.slice(5) : ''; if (f === (X.ls.get('lpBeSanh') || '')) return; if (f) X.ls.set('lpBeSanh', f); else X.ls.del('lpBeSanh'); }      // Sảnh 3D đọc lpBeSanh
  const datSanh = () => { datNhac(); datPhong(); datBe(); datThu(); datIcon(); };
  function datNhac() { const c = ECO.item(docVi().eq.music), f = c && c.id !== ECO.DEFAULT.music ? c.file : '', cu = X.ls.get('lpNhacSanh') || ''; if (f === cu) return; if (f) X.ls.set('lpNhacSanh', f); else X.ls.del('lpNhacSanh'); const l = loa(); if (l && l.nhac) l.nhac(); }

  // ---------- đeo, mua ----------
  function xong() { X.paint(); veLai(); X.hoSo(); luuMay(); }
  function mac(w, ds) { let e = null; ds.forEach(k => { const c = ECO.item(k); if (c.slot === 'avatar') X.ls.set('lpAvatar', art(k)); else if (c.slot !== 'sticker') e = ECO.equip(w, k) || e; }); return e; }
  function deoVao(ds) { const w = docVi(), e = mac(w, ds); if (e) return X.toast(e); ghiVi(w); if (nghe) ngheThu(''); datSanh(); xong(); }
  async function mua(id) {
    const c = mon(id), p = gia(id), v = X.st().gold || 0; if (v < p.n) { X.toast(`Thiếu ${X.fmt(p.n - v)} Vàng.`); return; }
    if (await LumaConfirm.ask({ kicker: 'SHOP PLAZA', title: c.name, lines: ['Mua một lần, giữ mãi.'], cost: p.n, gold: v, okText: 'MUA' })) await giaoDich(laBo(id) ? 'bundle' : 'buy', id);
  }
  async function giaoDich(op, id) {
    if (ban) return; ban = true; const c = mon(id), ds = laBo(id) ? c.items : [id];
    try {
      let w;
      if (X.loggedIn()) {                                             // ví nằm trên máy chủ: đẩy phần chưa gửi lên trước, rồi để máy chủ trừ Vàng
        if (!await X.syncWallet(false)) { X.toast('Chưa nối được máy chủ.'); return; }
        w = docVi(); const r = await X.api('POST', '/wallet', { op, id, owned: ds.filter(k => ECO.owns(w, k)) });
        if (r.data && typeof r.data.gold === 'number') X.applyServerVault(r.data);
        if (!r.ok) { nhanSo(r.data); X.saveSt(); X.paint(); veLai(); X.toast(r.data && r.data.err || 'Không mua được.'); return; }
        w = docVi(); ds.forEach(k => { w.owned[k] = 1; }); if (op === 'gift') w.gift = 1; w.gold = X.st().gold;
      } else {
        w = docVi(); w.gold = X.st().gold; const e = op === 'gift' ? ECO.gift(w, id) : op === 'bundle' ? ECO.buyBundle(w, id, ngay()) : ECO.buy(w, id, ngay()); if (e) { X.toast(e); return; }
        X.st().gold = w.gold;
      }
      mac(w, ds); ghiVi(w); X.saveSt();                                // ghi sau ví Card: số Vàng ở đây là số mới nhất
      if (nghe) ngheThu(''); datSanh(); if (X.ls.get('lpShopMuon') === id) X.ls.del('lpShopMuon');
      LumaReward.show({ title: { frame: 'Khung ảnh mới', card: 'Thẻ tên mới', avatar: 'Ảnh đại diện mới', music: 'Đĩa nhạc mới', room: 'Nội thất mới', parrot: 'Thú nuôi mới', cat: 'Thú nuôi mới', sticker: 'Nhãn dán mới', bubble: 'Bong bóng mới', icon: 'Bộ icon mới' }[c.slot] || 'Trọn bộ mới', name: c.name, tier: c.tier, art: c.slot === 'frame' ? `<img alt="" src="${src(id)}">` : `<span class="spQua">${hinh(id)}</span>` });
      xong();
    } catch (e) { if (e.message !== '401') X.toast('Chưa nối được máy chủ.'); }
    finally { ban = false; }
  }
  // sổ đồ đã mua trên máy chủ: máy này thiếu món nào thì thêm vào
  function nhanSo(d) {
    if (!X || !d || !Array.isArray(d.own)) return; const w = docVi(), thieu = d.own.filter(k => ECO.item(k) && !w.owned[k]); if (!thieu.length && !(d.gift && !w.gift)) return;
    thieu.forEach(k => { w.owned[k] = 1; }); if (d.gift) w.gift = 1; ghiVi(w);
  }
  // món mở bằng thành tựu: đạt rồi thì có, không cần bấm gì
  function moThuong() {
    if (!LQ) return; const w = docVi(), dat = {}; LQ.view(localStorage, X.today()).ach.forEach(a => { if (a.done || a.claimed) dat[a.id] = 1; });
    Object.keys(LQ.cardDone(localStorage)).forEach(id => { dat[id] = 1; });       // thành tựu Card đạt từ trước: đồ mở theo vẫn được nhận
    const ds = ECO.COSMETIC.filter(c => c.ach && bay(c) && dat[c.ach] && !w.owned[c.id]); if (!ds.length) return;
    ds.forEach(c => { w.owned[c.id] = 1; }); ghiVi(w); luuMay();
    X.toast(ds.length > 1 ? `Bạn vừa mở ${ds.length} danh hiệu và thẻ tên. Xem ở Hồ sơ, mục Tủ đồ.` : `Vừa mở: ${ds[0].name}. Xem ở Hồ sơ, mục Tủ đồ.`);
  }
  // đồ đã có đi theo tài khoản Google: gộp hai chiều với bản lưu của Card (/save), không bỏ món nào, món đang đeo lấy lần đổi sau cùng
  let dangLuu = false;
  async function luuMay() {
    if (!X.loggedIn() || dangLuu) return; dangLuu = true;
    try {
      const g = await X.api('GET', '/save'); if (!g.ok) return;
      const b = g.data.blob || { v: 1, k: {} }, w = docVi(), m = b.k && b.k.lpWallet ? ECO.unpack(b.k.lpWallet) : null, truoc = JSON.stringify([w.owned, w.eq]);
      if (m) {
        const cu = JSON.stringify([m.owned, m.eq]), all = Object.assign({}, m.owned, w.owned); Object.keys(m.owned).forEach(k => { all[k] = Math.max(+all[k] || 0, +m.owned[k] || 0); });
        const moi = (m.eqAt || 0) > (w.eqAt || 0) ? m : w, eq = Object.assign({}, moi.eq), at = moi.eqAt; [m, w].forEach(x => { x.owned = Object.assign({}, all); x.eq = Object.assign({}, eq); if (at) x.eqAt = at; });
        if (JSON.stringify([w.owned, w.eq]) !== truoc) { ghiVi(w); datSanh(); X.paint(); if (!$('shopOvl').hidden) veLai(); }
        if (JSON.stringify([m.owned, m.eq]) === cu) return;
        b.k.lpWallet = ECO.pack(m);
      } else { if (!X.ls.get('lpWallet')) return; b.k = Object.assign({}, b.k, { lpWallet: X.ls.get('lpWallet') }); }
      b.t = Date.now(); await X.api('PUT', '/save', { blob: b });
    } catch (e) {} finally { dangLuu = false; }
  }
  // ảnh đại diện đã mua, cho bảng chọn ảnh ở Hồ sơ
  const anhCo = () => { const w = docVi(); return ECO.COSMETIC.filter(c => c.slot === 'avatar' && bay(c) && ECO.owns(w, c.id)).map(c => art(c.id)); };
  let moTu = '';
  window.LumaShop = { init: ctx => { X = ctx; setTimeout(() => { moThuong(); datPhong(); datThu(); datIcon(); }, 1500); }, paint: () => { moThuong(); if (!moTu) { tu = false; chon = muon() || quaDau(docVi()).filter(k => !anBai(k))[0] || ECO.weekly(ngay()).filter(k => !co(docVi(), k) && !anBai(k)).sort((a, b) => ECO.item(b).gold - ECO.item(a).gold)[0] || BO()[0].id; tab = 'sao'; } else { tu = true; tab = moTu; chon = dang(docVi(), tab); } moTu = ''; paint(); $('spList').scrollTop = 0; },
    tuDo: t => { moTu = t || 'frame'; X.mo(); }, laTu: () => tu, bac: () => veBac(docVi()), dong: () => { if (nghe) ngheThu(''); }, khung, luuMay, nhanSo, ghiVang, anhCo };
})();
