/* Hỏi tuổi trung tính (World khoảng 13+, Card 18+). Chỉ nhớ NHÓM tuổi trên máy (lpTuoi = {n, t: lúc hỏi}); năm sinh không lưu, không gửi đi đâu, máy chủ cũng không nhận nhóm.
   LumaTuoi.nhom() → '' chưa hỏi | 'nho' dưới 13 | 'thieu' 13 tới 17 | 'lon' từ 18       tre() → đang ở nhóm dưới 13
   LumaTuoi.hoi({min: 13|18}) → Promise<boolean>: chưa hỏi thì hiện hộp, đã hỏi thì trả lời ngay. Câu trả lời chưa đủ tuổi được giữ nguyên 24 giờ, sau đó mới hỏi lại.
   LumaTuoi.chanBan(el, xong, huy) · chanGg(el, ve) → true: chỗ này chưa được mở (đã vẽ câu thay thế hoặc đang hỏi), trang gọi dừng ở đó.
   LumaTuoi.cong({min, ten, hinh, nen}): cửa vào cả một game có nhãn tuổi (LUMA CARD và các game 18+ sau này): chưa đủ tuổi thì che kín, không vào được.
   Hộp là LumaConfirm (Back, tai thỏ như mọi hộp hỏi). Dạng Node chỉ để kiểm xep(). kit/friends-live.js đọc thẳng lpTuoi (trang game không nạp tệp này). */
(function () {
  'use strict';
  const KHOA = 'lpTuoi', NGAY = 864e5, NHOM = ['nho', 'thieu', 'lon'];
  // chưa chắc đã qua sinh nhật: đúng ranh giới thì xếp vào nhóm nhỏ hơn
  function xep(namSinh, namNay) {
    const t = namNay - namSinh;
    return !Number.isInteger(namSinh) || !Number.isInteger(namNay) || t < 0 || t > 120 ? '' : t <= 13 ? 'nho' : t <= 18 ? 'thieu' : 'lon';
  }
  const du = (n, min) => n === 'lon' || (min < 18 && n === 'thieu');
  if (typeof module !== 'undefined' && module.exports) { module.exports = { xep, du }; return; }

  const CAU = 'Bạn cứ chơi thoải mái mọi game nhé. Đăng nhập, bạn bè và nhắn tin để dành khi bạn lớn hơn một chút.';
  function doc() { try { const o = JSON.parse(localStorage.getItem(KHOA) || 'null'); if (o && NHOM.includes(o.n)) return { n: o.n, t: +o.t || 0 }; } catch (e) {} return { n: '', t: 0 }; }
  const nhom = () => doc().n;
  // đã có câu trả lời và chưa tới lúc được hỏi lại
  const chot = min => { const c = doc(); return !!c.n && (du(c.n, min) || Date.now() - c.t < NGAY); };

  const css = document.createElement('style');
  css.textContent = `html body .cfm .tuoiChon{display:block;width:100%;max-width:260px;min-height:48px;margin:6px auto 4px;padding:0 12px;border:1.5px solid #b9a26a;border-radius:12px;background:#0d1630;color:#fff3d6;font:700 17px/1.2 var(--font,"Be Vietnam Pro",sans-serif);text-align:center;text-align-last:center;color-scheme:dark}
html body .tuoiCau{margin:14px 6px;color:#e8e2d4;font:600 14px/1.55 var(--font,"Be Vietnam Pro",sans-serif);text-align:center;text-wrap:balance}
html body #stage .tuoiGg:not(#_#_#_#_#_#_){display:block;min-height:44px;margin:0 auto;padding:0 16px;background:none!important;border:0!important;box-shadow:none!important;color:#ffe08c!important;font:800 15px/1.2 var(--font,"Be Vietnam Pro",sans-serif)!important}
#cong18{position:absolute;inset:0;z-index:190;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:32px 30px calc(48px + env(safe-area-inset-bottom,0px));background:#07060a center/cover;text-align:center;color:#fff3d6;font:600 16px/1.55 var(--font,"Be Vietnam Pro",sans-serif)}
#cong18 img{width:230px;max-width:70%;margin-bottom:14px;filter:drop-shadow(0 6px 16px #000)}#cong18 h2{margin:0;font:800 22px/1.3 var(--font,"Be Vietnam Pro",sans-serif);color:#ffe39a;text-wrap:balance}#cong18 p{margin:0;max-width:320px;text-wrap:pretty;color:#e8e2d4}
#cong18 button{margin-top:16px;min-height:52px;padding:0 34px}#cong18 a{display:inline-flex;align-items:center;min-height:44px;color:#ffe08c;font-size:14px;text-decoration:none}`;
  document.head.appendChild(css);

  let dang = null;
  async function hop() {
    const nay = new Date().getFullYear(); let nam = 0;
    const cho = LumaConfirm.ask({ kicker: 'TRƯỚC KHI TIẾP TỤC', title: 'Bạn sinh năm nào?', okText: 'TIẾP TỤC', cancelText: 'ĐỂ SAU',
      lines: [`Năm sinh không được lưu lại và không gửi đi đâu.</p><select class="tuoiChon" aria-label="Năm sinh"><option value="">Chọn năm sinh</option>${Array.from({ length: 101 }, (_, i) => `<option value="${nay - i}">${nay - i}</option>`).join('')}</select><p hidden>`] });
    const el = [...document.querySelectorAll('.cfm:not(.out)')].pop(), o = el && el.querySelector('.tuoiChon'); if (!o) return;      // đang có hộp khác mở
    const ok = el.querySelector('.cfmOk'); ok.disabled = true;
    o.onchange = () => { nam = +o.value; ok.disabled = !nam; };
    if (!await cho || !nam) return;                                      // Để sau, Back, hoặc Enter khi chưa chọn: chưa tính là đã hỏi
    const n = xep(nam, nay); if (n) try { localStorage.setItem(KHOA, JSON.stringify({ n, t: Date.now() })); } catch (e) {}
  }
  async function hoi(o) {
    const min = (o && o.min) || 13;
    if (!chot(min)) { dang = dang || hop().finally(() => { dang = null; }); await dang; }
    return du(nhom(), min);
  }
  const cau = chu => `<p class="tuoiCau">${chu}</p>`;
  let choBan = false;
  function chanBan(el, xong, huy) {
    if (du(nhom(), 13)) return false;
    el.innerHTML = cau(chot(13) ? CAU : 'Đợi một chút…');
    if (!chot(13) && !choBan) { choBan = true; hoi({ min: 13 }).then(() => { choBan = false; (chot(13) ? xong : huy)(); }); }
    return true;
  }
  function chanGg(el, ve) {
    if (du(nhom(), 13)) return false;
    if (chot(13)) el.innerHTML = cau(CAU);
    else { el.innerHTML = '<button type="button" class="tuoiGg">Đăng nhập Google</button>'; el.firstChild.onclick = () => hoi({ min: 13 }).then(() => { if (chot(13)) ve(); }); }
    return true;
  }
  function cong(o) {
    if (du(nhom(), o.min)) return;
    const el = document.createElement('div'); el.id = 'cong18'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    if (o.nen) el.style.backgroundImage = 'linear-gradient(180deg,rgba(7,6,10,.72),rgba(7,6,10,.9)),url(' + o.nen + ')';
    const ve = () => {
      if (du(nhom(), o.min)) return el.remove();
      const roi = chot(o.min);
      el.innerHTML = `${o.hinh ? `<img src="${o.hinh}" alt="${o.ten}">` : ''}<h2>${roi ? 'Bạn chưa vào được game này' : `Dành cho người từ ${o.min} tuổi`}</h2>
        <p>${roi ? `Game này chỉ dành cho người từ ${o.min} tuổi.` : 'Chip trong game là tiền ảo: không mua bằng tiền thật, không đổi ra tiền hay quà.'}</p>
        ${roi ? '' : '<button type="button" class="gold">Nhập năm sinh</button>'}<a href="privacy.html">Quyền riêng tư</a>`;
      const b = el.querySelector('button'); if (b) { b.onclick = () => hoi({ min: o.min }).then(ve); setTimeout(() => b.focus(), 60); }
    };
    ve(); document.getElementById('stage').appendChild(el);
  }
  window.LumaTuoi = { cong, xep, nhom, tre: () => nhom() === 'nho', hoi, chanBan, chanGg };
})();
