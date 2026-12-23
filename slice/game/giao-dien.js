/* LUMA SLICE — các màn phụ: màn chờ có ba chế độ, kết quả, hướng dẫn. Chỉ dựng HTML vào #overlay qua phu(); không đụng ván chơi. */
export function taoGiaoDien({R, phu, so}) {
  const $ = i => document.getElementById(i);
  /* o: {save, day, mode, onMode(mode), onStart(), onHoc()} */
  function cho(o) { phu('<h1 class="slLogo">LUMA<b>SLICE</b></h1><button class="btnGold" id="goBtn">BẮT ĐẦU</button>', 'cho'); $('goBtn').onclick = o.onStart; }
  /* o: {g, kq: kết quả của R.chot, save, day, onLai(), onCho()} */
  function het(o) { phu('<h2>Hết ván</h2><p class="slDiem">' + so(o.g.diem) + '</p><button class="btnGold" id="goBtn">CHƠI LẠI</button><button class="btnGhost" id="modeBtn">Chế độ</button>', 'het'); $('goBtn').onclick = o.onLai; $('modeBtn').onclick = o.onCho; }
  /* o: {onXong()} */
  function hoc(o) { o.onXong(); }
  return {cho, het, hoc};
}
