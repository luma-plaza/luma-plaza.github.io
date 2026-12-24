#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Thử Bonbon bằng Chrome ẩn: không mất kết quả khi tắt trang, ván dở mở lại đúng, số trên quầy khớp luật.
   Chạy: node tools/thu-bonbon.js [thư-mục-ảnh] [mục,mục]   → in từng mục, mã 1 nếu có mục hỏng (khoảng 1 phút, các mục chạy song song)
   Có thư mục ảnh thì chụp thêm năm lượt cuối, cú quyết định, Mưa Bonbon, màn thắng, màn thua ở 3 cỡ máy và chạy audit-ui */
const ANH = process.argv[2] && require('path').resolve(process.argv[2]);
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const GOC = path.join(__dirname, '..'), nghi = ms => new Promise(r => setTimeout(r, ms));
const KIEU = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', m4a: 'audio/mp4', woff2: 'font/woff2', svg: 'image/svg+xml' };
const VI = `JSON.parse(localStorage.lpSharedWallet||'{"gold":5}').gold`, SAO = i => `(JSON.parse(localStorage.lpBonbonState).levels[BONBON_LEVELS[${i}].id]||0)`;
// tự chơi tới khi luật báo hết ván, không chờ phần diễn của nước cuối
const CHOI = dk => `(async()=>{const D=BONBON_DEBUG,ng=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now();while(!(${dk})&&performance.now()-t0<50000){const h=D.M.hint(D.g);if(!h)break;D.tryMove(h.a,h.b);if(${dk})break;while(D.busy)await ng(16)}return D.g.over+','+D.g.won+','+D.g.movesUsed})()`;
const DEMAN = i => `localStorage.setItem('lpBonbonState',JSON.stringify({v:1,levels:Object.fromEntries(BONBON_LEVELS.slice(0,${i}).map(l=>[l.id,1])),day:'',goldToday:0}));localStorage.removeItem('lpBonbonVan')`;
const MUC = {
  // thắng rồi tắt trang ngay khi phần diễn cuối còn chạy: đủ sao, Vàng cộng đúng một lần
  'tat-luc-thang': async (b, sai) => {
    for (let lan = 0; lan < 4; lan++) {
      await b.js(DEMAN(1)); await b.mo(); await b.js('BONBON_DEBUG.start(1)'); const v0 = await b.js(VI);
      const r = await b.js(CHOI('D.g.over')); if (!/true,true/.test(r)) continue;
      const dien = await b.js('BONBON_DEBUG.busy'), sao = await b.js(SAO(1)), v1 = await b.js(VI);
      await b.mo(); const s2 = await b.js(SAO(1)), v2 = await b.js(VI);
      if (!dien || !sao || v1 - v0 !== sao || s2 !== sao || v2 !== v1) sai(JSON.stringify({ dien, sao, v0, v1, s2, v2 }));
      if (await b.js('localStorage.lpBonbonVan')) sai('ván đã xong mà còn lưu ván dở');
      return `sao ${sao}, Vàng ${v0} → ${v1}, mở lại vẫn ${v2}`;
    }
    sai('4 ván không ván nào thắng');
  },
  // đi vài nước, dùng Nước cứu, tắt giữa lúc đang nổ → mở lại đúng ván; rời game không hỏi, chơi lại vẫn hỏi
  'van-do': async (b, sai) => {
    await b.js(DEMAN(9)); await b.mo(); await b.js('BONBON_DEBUG.start(6)'); await b.js(CHOI('D.g.movesUsed>=3||D.g.over')); 
    for (let i = 0; i < 80 && await b.js('BONBON_DEBUG.busy'); i++) await nghi(100);
    await b.js(`document.getElementById('btnUndo').click()`); await b.js(CHOI('D.g.movesUsed>=3||D.g.over'));
    const G = `JSON.stringify([BONBON_DEBUG.g.lv.id,BONBON_DEBUG.g.moves,BONBON_DEBUG.g.score,BONBON_DEBUG.g.rs,BONBON_DEBUG.g.undoLeft,BONBON_DEBUG.g.cells])`, a = await b.js(G);
    await b.mo(); const c = await b.js(G); if (a !== c) sai('ván mở lại khác ván cũ'); if (await b.js(`!document.getElementById('ovl').hidden`)) sai('mở lại không vào thẳng bàn');
    if (await b.js('LumaConfirm.risky()')) sai('ván đã giữ mà rời game vẫn báo mất'); await b.js(`document.getElementById('btnRestart').click()`); await nghi(200);
    if (!await b.js(`!!document.querySelector('.cfm:not(.out)')`)) sai('chơi lại không hỏi'); await b.js(`document.querySelector('.cfmOk').click()`); await nghi(400);
    if (await b.js('BONBON_DEBUG.g.movesUsed') || await b.js('localStorage.lpBonbonVan')) sai('chơi lại rồi mà ván cũ còn'); return 'mở lại đúng ' + JSON.parse(a).slice(0, 3).join(' / ');
  },
  // Thử thách ngày: mở lại đúng ván, xong chỉ tính một lần thử
  'ngay': async (b, sai) => {
    await b.js(DEMAN(5)); await b.mo(); await b.js(`document.querySelector('[data-go=daily]').click()`); await nghi(300); await b.js(CHOI('D.g.movesUsed>=2')); const d = await b.js('BONBON_DEBUG.g.score');
    await b.mo(); if (await b.js('BONBON_DEBUG.g.score') !== d || !await b.js('!!BONBON_DEBUG.g.lv.daily')) sai('không mở lại được ván ngày');
    const r = await b.js(CHOI('D.g.over')); await b.mo(); if (!/true,true/.test(r)) await b.js(`document.querySelector('[data-go=levels],[data-go=modes]').click()`); const s = JSON.parse(await b.js('JSON.stringify(JSON.parse(localStorage.lpBonbonState).daily)')); if (s.tries !== 1 || s.won !== /true,true/.test(r)) sai(JSON.stringify(s) + r); return JSON.stringify(s);
  },
};
// số trên quầy đi theo từng bước nổ nhưng lúc bàn yên phải khớp luật; Giảm chuyển động và Nước cứu cũng vậy
const QUAY = (man, nuoc, qua = 39) => async (b, sai) => {
  const KHOP = `(()=>{const D=BONBON_DEBUG,h=D.ht,g=D.g,m=D.M.goals(g).map(o=>['cream','choc','hu','quy'].includes(o.k)?o.have:Math.max(0,o.need-o.have)),chu=[...document.querySelectorAll('#goals .goal')].map(e=>e.classList.contains('done')?0:+e.lastChild.textContent.replace(/\\D/g,''));const cho=D.M.goals(g).map((o,i)=>o.k==='score'?Math.max(0,o.need-g.score):m[i]);return h.v===g.score&&h.bay.every(x=>!x)&&JSON.stringify(h.left)===JSON.stringify(m)&&JSON.stringify(chu)===JSON.stringify(cho)&&+document.getElementById('score').textContent.replace(/\\D/g,'')===g.score?'':JSON.stringify([h,g.score,m,chu,cho])})()`;
  await b.js(DEMAN(qua)); await b.mo(); let so = 0, giua = 0;
  for (const calm of [0, 1]) for (const i of man) {
    await b.js(`localStorage.setItem('lpPrefs',JSON.stringify({calm:!!${calm}}));history.replaceState(0,'','?x=1')`); await b.js(`BONBON_DEBUG.start(${i})`);
    for (let n = 0; n < (calm ? 2 : nuoc) && !await b.js('BONBON_DEBUG.g.over'); n++) {
      giua += await b.js(`(async()=>{const D=BONBON_DEBUG,h=D.M.hint(D.g);let doi=0,x=D.ht.v;D.tryMove(h.a,h.b);while(D.busy||D.ht.bay.some(x=>x)||D.ht.v!==D.ht.d){await new Promise(r=>setTimeout(r,16));if(D.busy&&D.ht.v!==x)doi=1}return doi})()`); so++;
      const k = await b.js(KHOP); if (k) sai(`màn ${i + 1} nước ${n + 1}${calm ? ' (giảm chuyển động)' : ''}: ${k}`);
    }
    if (!await b.js('BONBON_DEBUG.g.over')) { await b.js(`document.getElementById('btnUndo').click()`); const k = await b.js(KHOP); if (k) sai(`màn ${i + 1} sau Nước cứu: ${k}`); }
  }
  if (giua < so * .6) sai(`điểm chỉ chạy giữa chừng ở ${giua}/${so} nước`); return `${so} nước khớp luật, điểm chạy giữa chừng ở ${giua}`;
};
const cho = async (b, dk, ms = 15000) => { for (let i = 0; i < ms / 50; i++) { if (await b.js(dk)) return true; await nghi(50); } return false; };
// dựng ván sắp xong: màn i, còn n lượt, mục tiêu thu/kem chỉ thiếu một chút, nước kế tiếp (gợi ý) là thắng
const SAP = (i, n) => `(()=>{const D=BONBON_DEBUG;D.start(${i});const g=D.g;for(let s=1;s<400;s++){D.start(${i});const g=D.g,G=D.M.goals(g);g.moves=${n};g.movesUsed=g.lv.moves-${n};G.forEach(o=>{if(o.k==='collect')g.collected[o.c]=o.need-1});const c=D.M.clone(g),h=D.M.hint(c),r=D.M.swap(c,h.a,h.b);if(c.won){D.datLai();return JSON.stringify({a:h.a,b:h.b,diem:c.score,sao:c.stars,du:c.movesLeftAtWin})}}return ''})()`;
Object.assign(MUC, {
  // hết lượt: mời Nước cứu, chưa tính thua; tắt trang mở lại vẫn mời; dùng thì đi tiếp, bỏ qua thì mới tính (ngày: đúng một lần thử)
  'cuu': async (b, sai) => {
    const THUA = `(async()=>{const D=BONBON_DEBUG,ng=ms=>new Promise(r=>setTimeout(r,ms));for(let k=0;k<30;k++){const g=D.g;g.moves=1;g.movesUsed=g.lv.moves-1;const h=D.M.hint(g),c=D.M.clone(g);D.M.swap(c,h.a,h.b);if(c.over&&!c.won){D.datLai();D.tryMove(h.a,h.b);return true}return false}})()`;
    const MOI = `!document.getElementById('ovl').hidden&&!!document.querySelector('[data-go=cuu]')`;
    await b.js(DEMAN(9)); await b.mo(); await b.js(`document.querySelector('[data-go=daily]').click()`); await nghi(200);
    if (!await b.js(THUA)) return sai('không dựng được ván thua');
    if (!await cho(b, MOI)) return sai('hết lượt không mời Nước cứu'); if (!await b.js(`!JSON.parse(localStorage.lpBonbonState).daily`)) sai('chưa bỏ qua mà đã tính lần thử');
    if (await b.js(`document.querySelectorAll('#ovl .gold').length`) !== 1) sai('phải có đúng một nút vàng');
    await b.mo(); if (!await cho(b, MOI)) return sai('mở lại không còn mời');
    await b.js(`document.querySelector('[data-go=cuu]').click()`); await nghi(200);
    if (await b.js(`BONBON_DEBUG.g.over||BONBON_DEBUG.g.moves!==1||!document.getElementById('ovl').hidden||+document.getElementById('moves').textContent!==1`)) sai('Nước cứu không trả lại lượt cuối');
    if (!await b.js(THUA)) return sai('không thua lần hai'); await cho(b, `!document.getElementById('ovl').hidden`);
    if (await b.js(`!!document.querySelector('[data-go=cuu]')`)) sai('mời Nước cứu lần hai'); const t = await b.js(`JSON.parse(localStorage.lpBonbonState).daily.tries`); if (t !== 1) sai('số lần thử ' + t);
    await b.js(`document.querySelector('[data-go=again]').click()`); await nghi(200); if (!await b.js(THUA)) return sai('không thua lần ba'); await cho(b, MOI);
    await b.js(`document.querySelector('[data-go=levels],[data-go=modes]').click()`); const t2 = await b.js(`JSON.parse(localStorage.lpBonbonState).daily.tries`); if (t2 !== 2 || await b.js('localStorage.lpBonbonVan')) sai('bỏ qua mà không tính thua: ' + t2);
    return 'mời, mở lại vẫn mời, đi lại được, bỏ qua thì tính một lần thử';
  },
  // dạy bằng tay chỉ: gặp thứ mới thì hiện, làm theo là tắt và không hiện lại kể cả khi mở lại trang; người chơi cũ không bị dạy lại
  'day': async (b, sai) => {
    const HIEN = `!document.getElementById('tay').hidden&&!document.getElementById('day').hidden&&BONBON_DEBUG.bai.k`, ra = [];
    await b.js('localStorage.clear()'); await b.mo(); if (await b.js(HIEN)) sai('dạy khi bản đồ còn mở'); await b.js(`document.querySelector('[data-lv="0"]').click()`);
    if (!await cho(b, HIEN, 4000) || await b.js('BONBON_DEBUG.bai.k') !== 'vuot') return sai('màn 1 không dạy vuốt'); await b.js('(q=>BONBON_DEBUG.tryMove(q.a,q.b))(BONBON_DEBUG.bai)');
    if (await b.js(HIEN)) sai('làm theo mà chưa tắt'); if (await b.js('JSON.parse(localStorage.lpBonbonDay).vuot') !== 9) sai('chưa ghi là đã biết vuốt'); ra.push('vuốt');
    for (const [i, k] of [[3, 'kem'], [7, 'cacao'], [10, 'bang'], [16, 'hop'], [20, 'choc'], [40, 'hu'], [50, 'quy']]) {
      await b.js(`localStorage.setItem('lpBonbonDay',JSON.stringify({vuot:9,db:9${k === 'bang' ? ',kem:9' : ''}}))`); await b.mo(); let ok = false;
      for (let l = 0; l < 6 && !ok; l++) { await b.js(`BONBON_DEBUG.start(${i});document.getElementById('ovl').hidden=true`); ok = await cho(b, HIEN, 1500); for (let m = 0; k === 'cacao' && m < 9 && !ok; m++) { await b.js('(h=>BONBON_DEBUG.tryMove(h.a,h.b))(BONBON_DEBUG.M.hint(BONBON_DEBUG.g))'); await cho(b, '!BONBON_DEBUG.busy'); ok = await cho(b, HIEN, 1000); } }
      if (!ok) { sai(`màn ${i + 1} không dạy ${k}`); continue; } const c = await b.js('BONBON_DEBUG.bai.k'); if (c !== k) sai(`màn ${i + 1} dạy ${c}, cần ${k}`);
      if (b.anh && ANH) { await nghi(900); await b.anh(path.join(ANH, 'day-' + k + '.jpg')); }
      await b.js('(q=>BONBON_DEBUG.tryMove(q.a,q.b))(BONBON_DEBUG.bai)'); if (await b.js(HIEN)) sai('chưa tắt ' + k); if (await b.js(`JSON.parse(localStorage.lpBonbonDay)['${k}']`) !== 9) sai('chưa ghi ' + k); ra.push(k);
    }
    await b.js(`localStorage.removeItem('lpBonbonDay');${DEMAN(30)}`); await b.mo(); await b.js(`BONBON_DEBUG.start(24);document.getElementById('ovl').hidden=true`); if (await cho(b, HIEN, 1500)) sai('dạy lại người đã qua 30 màn');
    return ra.join(', ');
  },
  // Mưa Bonbon: dư bao nhiêu lượt cũng không quá 4 giây, điểm đúng như luật, lượt trừ về 0; chạm một cái là tới kết quả
  'mua': async (b, sai) => {
    const ra = []; await b.js(DEMAN(39)); await b.mo();
    for (const [n, cham] of [[4, 0], [12, 0], [26, 0], [26, 1]]) {
      const q = JSON.parse(await b.js(SAP(1, n)) || 'null'); if (!q) return sai('không dựng được ván sắp thắng');
      const cham1 = await b.js(`(async()=>{const D=BONBON_DEBUG,ng=ms=>new Promise(r=>setTimeout(r,ms));window.__cham=0;D.tryMove(${JSON.stringify(q.a)},${JSON.stringify(q.b)});let chot=0;for(let i=0;i<3000&&(D.busy||!D.ht.xongMua);i++){await ng(8);if(D.J.tocDo<.5)chot=1;if(${cham}&&D.ht.mua&&!window.__cham&&performance.now()-D.ht.mua>700){window.__cham=performance.now();document.getElementById('board').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:200,clientY:500}))}}return JSON.stringify({ms:Math.round(D.ht.xongMua),chot})})()`);
      await cho(b, `!document.getElementById('ovl').hidden`); await nghi(600); const r = JSON.parse(cham1), s = JSON.parse(await b.js(`JSON.stringify([BONBON_DEBUG.g.score,+document.getElementById('score').textContent.replace(/\\D/g,''),+document.getElementById('moves').textContent,document.querySelectorAll('.hopThang .on').length,BONBON_DEBUG.J.tocDo])`));
      if (r.ms > 4000 || (cham && r.ms > 900) || !r.chot || s[0] !== q.diem || s[1] !== q.diem || s[2] !== 0 || s[3] !== q.sao || s[4] !== 1) sai(JSON.stringify([n, cham, r, s, q])); ra.push(`dư ${q.du}${cham ? ' chạm bỏ qua' : ''}: ${r.ms} ms`);
    }
    return ra.join(' · ');
  },
  'quay-thu': QUAY([1, 33, 21], 6), 'quay-kem': QUAY([3, 10, 31], 6), 'quay-khac': QUAY([0, 7, 20, 27], 5), 'quay-hu': QUAY([40, 44, 61], 6, 79), 'quay-quy': QUAY([51, 53, 79], 6, 79) });
// Tiệm đông khách: số trên đơn, số lượt, số khách khớp luật sau từng nước; chạm chọn khách; mở lại ván dở; hết lượt thì cứu, đóng cửa thì trả Vàng một lần
const TIEM_KHOP = `(()=>{const D=BONBON_DEBUG,g=D.g,t=g.tiem,sai=[];t.don.forEach((d,i)=>d.mon.forEach((m,j)=>{const e=document.querySelector('#goals [data-m="'+(i*2+j)+'"]'),v=e?(e.classList.contains('done')?0:+e.lastChild.textContent):-1;if(v!==m.n-m.d)sai.push([i,j,v,m.n-m.d])}));if(+document.getElementById('moves').textContent!==g.moves)sai.push('lượt '+document.getElementById('moves').textContent+'/'+g.moves);if(+document.getElementById('score').textContent!==t.so)sai.push('khách');if(document.querySelectorAll('#goals [data-m]').length!==t.don[0].mon.length+t.don[1].mon.length)sai.push('số món');if(document.querySelector('.khach.chon').dataset.k!=t.chon)sai.push('chọn');if(D.ht.bay.some(x=>x))sai.push('bay '+D.ht.bay);return sai.length?JSON.stringify(sai):''})()`;
const TIEM_DI = `(async()=>{const D=BONBON_DEBUG,h=D.M.hint(D.g);D.tryMove(h.a,h.b);const t0=performance.now();while((D.busy||D.ht.bay.some(x=>x))&&performance.now()-t0<15000)await new Promise(r=>setTimeout(r,16));return D.g.over})()`;
MUC['tiem'] = async (b, sai) => {
  await b.js(DEMAN(4)); await b.mo(); if (!await b.js(`document.querySelector('[data-go=tiem]').disabled`)) sai('chưa qua màn 5 mà đã mở');
  let nuoc = 0, khach = 0; for (const calm of [0, 1]) {
    await b.js(DEMAN(5)); await b.js(`localStorage.setItem('lpPrefs',JSON.stringify({calm:!!${calm}}))`); await b.mo(); await b.js(`document.querySelector('[data-go=tiem]').click()`); await nghi(400);
    if (!await b.js('!!BONBON_DEBUG.g.tiem&&document.getElementById("ovl").hidden')) return sai('không vào được tiệm');
    for (let n = 0; n < 11; n++) {
      const k = 1 - await b.js('BONBON_DEBUG.g.tiem.chon'); if (n % 3 === 0) { await b.js(`document.querySelector('.khach[data-k="${k}"]').click()`); if (await b.js('BONBON_DEBUG.g.tiem.chon') !== k) sai('chạm khách mà không chọn'); }
      const het = await b.js(TIEM_DI); nuoc++; const e = await b.js(TIEM_KHOP); if (e) sai(`nước ${n + 1}${calm ? ' (giảm chuyển động)' : ''}: ${e}`); if (het) break;
    }
    khach += await b.js('BONBON_DEBUG.g.tiem.so');
    if (!await b.js('BONBON_DEBUG.g.over')) { await b.js(`document.getElementById('btnUndo').click()`); const e = await b.js(TIEM_KHOP); if (e) sai('sau Nước cứu ' + e); }
  }
  const G = `JSON.stringify([BONBON_DEBUG.g.moves,BONBON_DEBUG.g.cells,BONBON_DEBUG.g.tiem.don,BONBON_DEBUG.g.tiem.so,BONBON_DEBUG.g.tiem.chon])`, x = await b.js(G); await b.mo(); if (await b.js(G) !== x) sai('mở lại khác ván cũ'); const e = await b.js(TIEM_KHOP); if (e) sai('mở lại ' + e);
  // đóng cửa: ván mới, ép còn 1 lượt và đã phục vụ 11 khách
  const HET = `(async()=>{const D=BONBON_DEBUG;for(let k=0;k<40;k++){D.startTiem();const g=D.g;g.moves=1;g.tiem.so=11;const h=D.M.hint(g),c=D.M.clone(g);D.T.swap(c,h.a,h.b);if(c.over){D.datLai();D.tryMove(h.a,h.b);return true}}return false})()`;
  const HIEN = `!document.getElementById('ovl').hidden`; const v0 = await b.js(VI); if (!await b.js(HET)) return sai('không dựng được ván hết lượt'); if (!await cho(b, HIEN)) return sai('không hiện bảng');
  if (!await b.js(`!!document.querySelector('[data-go=cuu]')`) || await b.js(VI) !== v0) sai('chưa mời Nước cứu hoặc đã trả Vàng sớm');
  await b.js(`document.querySelector('[data-go=levels],[data-go=modes]').click()`); const v1 = await b.js(VI), s = JSON.parse(await b.js('JSON.stringify(JSON.parse(localStorage.lpBonbonState).tiem)')); if (v1 - v0 !== 5 || s.best !== 11 || s.moc !== 2 || s.n !== 1) sai(`Vàng ${v0} → ${v1}, ${JSON.stringify(s)}`);
  await b.mo(); if (await b.js(VI) !== v1 || await b.js('localStorage.lpBonbonVan')) sai('mở lại trả Vàng lần nữa hoặc còn ván'); return `${nuoc} nước khớp, ${khach} khách, Vàng +${v1 - v0}`;
};
// Khay câu đố: giải bằng lời giải lưu sẵn, số màu còn lại khớp khay; hết nước thì hoàn tác được; mỗi câu trả Vàng đúng một lần
const CAU_CHO = `(async()=>{const D=BONBON_DEBUG,t0=performance.now();while((D.busy||D.ht.bay.some(x=>x))&&performance.now()-t0<15000)await new Promise(r=>setTimeout(r,16))})()`;
MUC['caudo'] = async (b, sai) => {
  const KHOP = `(()=>{const D=BONBON_DEBUG,g=D.g,con={};g.cells.forEach(r=>r.forEach(c=>{if(c&&c.c>=0)con[c.c]=(con[c.c]||0)+1}));const mau=[...new Set(g.lv.map.join('').match(/[0-5]/g))].sort(),chu=[...document.querySelectorAll('#goals .goal')].map(e=>e.classList.contains('done')?0:+e.lastChild.textContent),cho=mau.map(c=>con[c]||0);return +document.getElementById('moves').textContent!==g.moves?'lượt':JSON.stringify(chu)!==JSON.stringify(cho)?JSON.stringify([chu,cho]):''})()`;
  await b.js(DEMAN(4)); await b.mo(); if (!await b.js(`document.querySelector('[data-go=khay]').disabled`)) sai('chưa qua màn 5 mà đã mở');
  await b.js(DEMAN(5)); await b.mo(); const v0 = await b.js(VI); await b.js(`document.querySelector('[data-go=khay]').click()`); await nghi(200); if (await b.js(`document.querySelectorAll('.kLuoi button').length`) !== 60) sai('không đủ 60 câu');
  await b.js(`document.querySelector('.kLuoi [data-cau]').click()`); await nghi(300); if (!await b.js('!!BONBON_DEBUG.g.cd')) return sai('không vào được câu');
  // đi sai cho hết nước rồi hoàn tác
  await b.js(`(()=>{const D=BONBON_DEBUG,g=D.g;g.moves=1;const m=D.K.legalMoves(g)[0];D.tryMove(m.a,m.b)})()`); await b.js(CAU_CHO); if (!await b.js(`BONBON_DEBUG.g.over&&!BONBON_DEBUG.g.won&&document.getElementById('ovl').hidden&&document.getElementById('btnUndo').classList.contains('goi')`)) sai('hết nước phải mời hoàn tác, không hiện bảng thua');
  await b.js(`document.getElementById('btnUndo').click()`); if (await b.js('BONBON_DEBUG.g.over||BONBON_DEBUG.g.history.length')) sai('không hoàn tác được'); let nuoc = 0;
  for (const i of [0, 1, 13, 25, 37, 50]) { await b.js(`BONBON_DEBUG.startCau(BONBON_DEBUG.CAU[${i}])`); const n = await b.js('BONBON_DEBUG.g.lv.sol.length'); { const e = await b.js(KHOP); if (e) sai(`câu ${i} lúc đầu: ${e}`); }
    for (let k = 0; k < n; k++) { await b.js(`(q=>BONBON_DEBUG.tryMove([q[0],q[1]],[q[2],q[3]]))(BONBON_DEBUG.g.lv.sol[${k}])`); if (k < n - 1) { await b.js(CAU_CHO); const e = await b.js(KHOP); if (e) sai(`câu ${i} nước ${k + 1}: ${e}`); } nuoc++; }
    if (!await b.js('BONBON_DEBUG.g.won')) { sai('lời giải không thắng câu ' + i); continue; } if (!await cho(b, `!document.getElementById('ovl').hidden`)) sai('không hiện bảng câu ' + i); if (await b.js(`document.querySelectorAll('#ovl .gold').length`) !== 1) sai('phải một nút vàng'); }
  const v1 = await b.js(VI); if (v1 - v0 !== 6) sai(`Vàng ${v0} → ${v1}, cần +6`);
  await b.js('BONBON_DEBUG.startCau(BONBON_DEBUG.CAU[0]);(q=>BONBON_DEBUG.tryMove([q[0],q[1]],[q[2],q[3]]))(BONBON_DEBUG.g.lv.sol[0])'); await b.js(CAU_CHO); await b.js('(q=>BONBON_DEBUG.tryMove([q[0],q[1]],[q[2],q[3]]))(BONBON_DEBUG.g.lv.sol[1])'); await cho(b, `!document.getElementById('ovl').hidden`); await b.mo(); if (await b.js(VI) !== v1) sai('giải lại mà vẫn trả Vàng');
  return `6 câu, ${nuoc} nước khớp, Vàng +${v1 - v0}`;
};
if (ANH) for (const [w, h] of [[360, 640], [390, 844], [412, 915]]) MUC['anh-cd-' + w] = async (b, sai) => {
  const SOI = async t => { const r = await b.js(`(async()=>JSON.stringify(eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); if (!/KHÔNG THẤY LỖI/.test(r)) sai(t + ' ' + r.slice(0, 500)); }, C = t => b.anh(path.join(ANH, 'cd-' + w + '-' + t + '.jpg'));
  await b.co(w, h, 2); await b.js(DEMAN(39)); await b.js(`(()=>{const s=JSON.parse(localStorage.lpBonbonState);s.cd={};for(let i=1;i<=9;i++)s.cd['k1-0'+i]=1;localStorage.lpBonbonState=JSON.stringify(s)})()`); await b.mo(); await C('0-ban-do'); await SOI('bản đồ');
  await b.js('BONBON_DEBUG.showKhay()'); await nghi(500); await C('1-chon'); await SOI('chọn câu'); await b.js('BONBON_DEBUG.startCau(BONBON_DEBUG.CAU[0])'); await nghi(600); await C('2-de'); await SOI('câu dễ'); await b.js('BONBON_DEBUG.startCau(BONBON_DEBUG.CAU[55])'); await nghi(600); await C('3-kho'); await SOI('câu khó');
  await b.js(`(()=>{const D=BONBON_DEBUG,g=D.g;g.moves=1;const m=D.K.legalMoves(g)[0];D.tryMove(m.a,m.b)})()`); await b.js(CAU_CHO); await nghi(150); await C('4-het-nuoc'); await b.js('BONBON_DEBUG.startCau(BONBON_DEBUG.CAU[0])');
  for (const k of [0, 1]) { await b.js(`(q=>BONBON_DEBUG.tryMove([q[0],q[1]],[q[2],q[3]]))(BONBON_DEBUG.g.lv.sol[${k}])`); await b.js(CAU_CHO); } await cho(b, `!document.getElementById('ovl').hidden`); await nghi(1300); await C('5-sach'); await SOI('khay sạch');
};
if (ANH) { fs.mkdirSync(ANH, { recursive: true });
  for (const [w, h] of [[360, 640], [390, 844], [412, 915]]) MUC['anh-tiem-' + w] = async (b, sai) => {
    const SOI = async t => { const r = await b.js(`(async()=>JSON.stringify(eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); if (!/KHÔNG THẤY LỖI/.test(r)) sai(t + ' ' + r.slice(0, 500)); }, C = t => b.anh(path.join(ANH, 'tiem-' + w + '-' + t + '.jpg'));
    await b.co(w, h, 2); await b.js(DEMAN(39)); await b.mo(); await C('0-ban-do'); await SOI('bản đồ'); await b.js('BONBON_DEBUG.startTiem()'); await nghi(1200); await C('1-vao'); await SOI('vào tiệm');
    const DON = `(()=>{const t=BONBON_DEBUG.g.tiem;t.don=[{ai:5,mon:[{k:'mau',c:0,n:14,d:0},{k:'hop',n:1,d:0}],luot:4,vat:''},{ai:2,mon:[{k:'mau',c:3,n:28,d:0},{k:'xe',n:2,d:0}],luot:4,vat:''}];t.chon=1;t.so=12;BONBON_DEBUG.datLai()})()`;
    await b.js(DON); await nghi(300); await C('2-don-dai'); await SOI('đơn dài'); await b.js(`(()=>{const t=BONBON_DEBUG.g.tiem;t.don=[{ai:0,mon:[{k:'mau',c:1,n:3,d:0},{k:'no',n:1,d:1}],luot:4,vat:''},{ai:1,mon:[{k:'cv',n:1,d:0},{k:'mau',c:2,n:9,d:0}],luot:4,vat:''}];t.chon=0;BONBON_DEBUG.datLai()})()`); await nghi(300); await C('3-don-khac');
    for (let n = 0; n < 12 && await b.js('BONBON_DEBUG.g.tiem.so') < 13; n++) { if (await b.js(`(async()=>{const D=BONBON_DEBUG,h=D.M.hint(D.g);D.tryMove(h.a,h.b);while(D.busy){if(document.querySelector('.khach.vui')){return true}await new Promise(r=>setTimeout(r,8))}return false})()`)) { await C('4-giao-xong'); await cho(b, '!BONBON_DEBUG.busy'); break; } }
    await nghi(500); await C('5-khach-moi');
    await b.js(`(async()=>{const D=BONBON_DEBUG;for(let k=0;k<40;k++){D.startTiem();const g=D.g;g.moves=1;g.tiem.so=11;const h=D.M.hint(g),c=D.M.clone(g);D.T.swap(c,h.a,h.b);if(c.over){g.undoLeft=0;D.datLai();D.tryMove(h.a,h.b);return true}}})()`); await cho(b, `!document.getElementById('ovl').hidden`); await nghi(1500); await C('6-dong-cua'); await SOI('đóng cửa');
  };
}
if (ANH) { fs.mkdirSync(ANH, { recursive: true });
  for (const [w, h] of [[360, 640], [390, 844], [412, 915]]) MUC['anh-' + w] = async (b, sai) => {
    const SOI = async t => { const r = await b.js(`(async()=>JSON.stringify(eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); if (!/KHÔNG THẤY LỖI/.test(r)) sai(t + ' ' + r.slice(0, 500)); }, C = t => b.anh(path.join(ANH, w + '-' + t + '.jpg'));
    await b.co(w, h, 2); await b.js(DEMAN(39)); await b.mo(); await nghi(500);
    const q = JSON.parse(await b.js(SAP(1, 5)) || 'null'); if (!q) return sai('không dựng được'); await nghi(1500); await C('1-nam-luot'); await SOI('năm lượt');
    await b.js(`BONBON_DEBUG.tryMove(${JSON.stringify(q.a)},${JSON.stringify(q.b)})`); await cho(b, 'BONBON_DEBUG.J.tocDo<.5'); await nghi(200); await C('2-quyet-dinh'); await nghi(330); await C('3-bung');
    await cho(b, 'BONBON_DEBUG.ht.mua'); await nghi(500); await C('4-mua'); await nghi(700); await C('5-mua'); await cho(b, `!document.getElementById('ovl').hidden`); await nghi(700); await C('6-thang'); await nghi(1900); await C('7-thang'); await SOI('thắng');
    await b.js(DEMAN(39)); await b.js('BONBON_DEBUG.start(3);BONBON_DEBUG.g.moves=1;BONBON_DEBUG.datLai();(h=>BONBON_DEBUG.tryMove(h.a,h.b))(BONBON_DEBUG.M.hint(BONBON_DEBUG.g))'); await cho(b, `!document.getElementById('ovl').hidden`); await nghi(700); await C('8-thua'); await SOI('thua');
    await b.js('document.querySelector("[data-go=levels]").click()'); await nghi(700); await C('9-ban-do'); await SOI('bản đồ');
    if (w === 390) for (const i of [15, 25, 35]) { await b.js(`BONBON_DEBUG.start(${i})`); await nghi(900); await C('nen-' + i); }
    // sô-cô-la phồng lên rồi tràn sang ô bên; hộp bật nắp; băng nứt
    if (w === 390) for (const [i, dk, ten] of [[20, "D.anim&&D.anim.which==='choc'&&D.J.gio()-D.anim.t0>240", 'lan'], [16, "D.J.stats.shards&&D.anim&&D.anim.step&&D.anim.step.hits&&D.anim.step.hits.some(h=>h.k==='box')&&D.J.gio()-D.anim.t0>190", 'hop'], [12, "D.J.stats.shards&&D.anim&&D.anim.step&&D.anim.step.hits&&D.anim.step.hits.some(h=>h.k==='ice')&&D.J.gio()-D.anim.t0>150", 'bang']]) {
      const thay = await b.js(`(async()=>{const D=BONBON_DEBUG;for(let v=0;v<8;v++){D.start(${i});for(let n=0;n<6&&!D.g.over;n++){const h=D.M.hint(D.g);D.tryMove(h.a,h.b);while(D.busy){if(${dk}){D.J.toc(.0001);return true}await new Promise(r=>setTimeout(r,8))}}}return false})()`);
      if (!thay) sai('không gặp cảnh ' + ten); await nghi(150); await C('can-' + ten); await b.js('BONBON_DEBUG.J.toc(1)');
    }
    // xong chương 1: hộp đóng nắp rồi cuộn sang gian kế bật đèn
    await b.js(DEMAN(9)); await b.mo(); await b.js(`BONBON_DEBUG.start(9)`); let ok = false;
    for (let k = 0; k < 12 && !ok; k++) { await b.js(`BONBON_DEBUG.start(9)`); ok = await b.js(`(()=>{const D=BONBON_DEBUG,g=D.g,h=D.M.hint(g);for(const r of g.cream)r.fill(0);D.datLai();D.tryMove(h.a,h.b);return D.g.won})()`); }
    if (!ok) return sai('không dựng được cảnh xong chương'); await cho(b, `!!document.querySelector('[data-go=next]')&&!document.getElementById('ovl').hidden`); await b.js(`document.querySelector('[data-go=next]').click()`);
    await nghi(1500); await C('a-xong-chuong'); await nghi(1700); await C('b-gian-ke'); await nghi(2200); await C('c-gian-ke'); if (await b.js(`!!document.querySelector('[data-lv="10"]').disabled`)) sai('gian kế chưa mở'); await SOI('gian kế');
  };
}
// Đấu đầu bếp: máy tự đi sau mình, điểm trên quầy khớp luật, tới lượt máy thì không chạm được, mở lại đúng ván (kể cả lúc máy sắp đi), xong ván trả Vàng một lần
const DAU_KHOP = `(()=>{const g=BONBON_DEBUG.g,s=[...document.querySelectorAll('.bep .mon b')].map(e=>+e.textContent.replace(/\\D/g,'')),l=+document.getElementById('score').textContent.replace('−','-').replace(/[^\\d-]/g,''),d=g.dau.diem;return s[0]===d[0]&&s[1]===d[1]&&l===d[0]-d[1]&&+document.getElementById('moves').textContent===BONBON_DEBUG.D.con(g,0)?'':JSON.stringify([s,l,d,g.moves])})()`;
const DEN_TOI = `!BONBON_DEBUG.busy&&(BONBON_DEBUG.g.over||BONBON_DEBUG.D.phe(BONBON_DEBUG.g)===0)&&BONBON_DEBUG.ht.v===BONBON_DEBUG.ht.d`, DI_DAU = `(h=>BONBON_DEBUG.tryMove(h.a,h.b))(BONBON_DEBUG.M.hint(BONBON_DEBUG.g))`;
MUC['dau'] = async (b, sai) => {
  await b.js(DEMAN(4)); await b.mo(); if (!await b.js(`document.querySelector('[data-go=dau]').disabled`)) sai('chưa qua màn 5 mà đã mở');
  let nuoc = 0; for (const calm of [0, 1]) {
    await b.js(DEMAN(5)); await b.js(`localStorage.setItem('lpPrefs',JSON.stringify({calm:!!${calm}}))`); await b.mo(); await b.js(`document.querySelector('[data-go=dau]').click()`); await nghi(200);
    await b.js(`document.querySelector('[data-muc="${calm + 1}"]').click();document.querySelector('[data-go=vaobep]').click()`); await nghi(400); if (await b.js('(BONBON_DEBUG.g.dau||{}).muc') !== calm + 1) return sai('không vào được bếp');
    for (let n = 0; n < 4; n++) {
      await b.js(DI_DAU); if (await b.js(`(()=>{const u=BONBON_DEBUG.g.movesUsed;${DI_DAU};return BONBON_DEBUG.g.movesUsed!==u})()`)) sai('đi được trong lượt máy');
      if (!await cho(b, DEN_TOI, 20000)) return sai('máy không đi ở nước ' + n); const k = await b.js(DAU_KHOP); if (k) sai('nước ' + n + ' ' + k); nuoc++;
    }
  }
  const G = `JSON.stringify([BONBON_DEBUG.g.cells,BONBON_DEBUG.g.moves,BONBON_DEBUG.g.dau.diem])`; const x = await b.js(G); await b.mo(); if (await b.js(G) !== x) sai('mở lại khác ván cũ');
  await b.js(DI_DAU); await b.mo(); const u = await b.js('BONBON_DEBUG.g.movesUsed'); if (!await cho(b, DEN_TOI, 20000) || await b.js('BONBON_DEBUG.g.movesUsed') !== (u % 2 ? u + 1 : u)) sai('mở lại lúc máy sắp đi mà máy không đi');
  await b.js(`document.getElementById('btnMap').click()`); await nghi(200); if (await b.js(`document.querySelectorAll('#ovl .gold').length`) !== 1 || !await b.js(`!!document.querySelector('.bepDs')&&!!document.querySelector('#ovl .gold[data-go=close]')`)) sai('nút về không ra danh sách đầu bếp có nút Chơi tiếp'); await b.js(`document.querySelector('[data-go=close]').click()`);
  const v0 = await b.js(VI); await b.js(`(()=>{const D=BONBON_DEBUG,g=D.g;g.moves=2;g.movesUsed=22;g.score=99999;g.dau.diem=[99999,0];D.datLai()})()`); await b.js(DI_DAU);
  if (!await cho(b, `BONBON_DEBUG.g.over&&!document.getElementById('ovl').hidden`, 25000)) return sai('hết ván mà không ra kết quả'); await nghi(900); const t = JSON.parse(await b.js('JSON.stringify(JSON.parse(localStorage.lpBonbonState).dau)')), v1 = await b.js(VI);
  if (v1 - v0 !== 5 || t.w[2] !== 1 || t.tran !== 1) sai('Vàng ' + (v1 - v0) + ' ' + JSON.stringify(t)); if (!/BẠN THẮNG/.test(await b.js(`document.getElementById('ovl').textContent`)) || await b.js(`document.querySelectorAll('#ovl .gold').length`) !== 1) sai('bảng kết quả');
  await b.mo(); if (await b.js(VI) !== v1 || await b.js('!!BONBON_DEBUG.g.dau')) sai('mở lại sau khi xong'); return `${nuoc} lượt khớp luật, mở lại đúng, thắng +${v1 - v0} Vàng`;
};
if (ANH) for (const [w, h] of [[360, 640], [390, 844], [412, 915]]) MUC['anh-dau-' + w] = async (b, sai) => {
  const SOI = async t => { const r = await b.js(`(async()=>JSON.stringify(eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); if (!/KHÔNG THẤY LỖI/.test(r)) sai(t + ' ' + r.slice(0, 700)); }, C = t => b.anh(path.join(ANH, 'dau-' + w + '-' + t + '.jpg'));
  await b.co(w, h, 2); await b.js(DEMAN(17)); await b.js(`localStorage.setItem('lpPrefs',JSON.stringify({lang:'${process.env.NGU || 'vi'}'}))`); await b.mo(); await C('0-che-do'); await SOI('chọn chế độ'); await b.js(`document.querySelector('[data-go=map]').click()`); await nghi(500); await C('1-ban-do'); await SOI('bản đồ');
  await b.js('BONBON_DEBUG.showDau()'); await nghi(400); await C('2-chon-bep'); await SOI('chọn bếp'); await b.js('BONBON_DEBUG.startDau(2)'); await nghi(4200); await C('3-vao'); await SOI('vào ván'); await b.js(DI_DAU); await cho(b, '!BONBON_DEBUG.busy'); await nghi(600); await C('4-may-nghi'); await SOI('lượt máy');
  await cho(b, DEN_TOI, 20000); await b.js(`(()=>{const D=BONBON_DEBUG,g=D.g;g.moves=2;g.movesUsed=22;g.score=123456;g.dau.diem=[99999,23457];D.datLai()})()`); await nghi(1300); await C('5-nuoc-cuoi'); await SOI('nước cuối'); await b.js(DI_DAU);
  await cho(b, `BONBON_DEBUG.g.over&&!document.getElementById('ovl').hidden`, 25000); await nghi(1800); await C('6-ket-qua'); await SOI('kết quả');
};
// Giờ vàng: đồng hồ chỉ chạy lúc bàn yên, mở bảng là dừng, mở lại đúng giờ, hết giờ trả Vàng một lần. In ra số giây kẹo nổ mỗi nước để cân Vàng (tools/mo-phong-che-do.js, biến NO)
const GIO = 'BONBON_DEBUG.g.gio.con', CHAM = `document.getElementById('nutGio').click()`, KIN = `!document.getElementById('ovl').hidden`, VAN = `JSON.stringify([BONBON_DEBUG.g.cells,BONBON_DEBUG.g.score,BONBON_DEBUG.g.moves])`;
MUC['gio'] = async (b, sai) => {
  await b.js(DEMAN(4)); await b.mo(); if (!await b.js(`document.querySelector('[data-go=gio]').disabled&&document.querySelector('[data-go=ham]').disabled`)) sai('chưa qua màn 5 mà đã mở');
  await b.js(DEMAN(5)); await b.mo(); await b.js(`document.querySelector('[data-go=gio]').click()`); await nghi(500);
  const g0 = await b.js(GIO); await nghi(700); if (g0 !== 60000 || await b.js(GIO) !== 60000) sai('chưa chạm đã chạy giờ ' + g0); await b.js(DI_DAU); if (await b.js('BONBON_DEBUG.g.movesUsed')) sai('đang dừng mà đi được');
  await b.js(CHAM); await nghi(1500); const g1 = await b.js(GIO); if (g1 > 58900 || g1 < 57800) sai('sau 1,5 giây còn ' + g1);
  let no = 0, n = 0; for (; n < 12; n++) { const r = await b.js(`(async()=>{const D=BONBON_DEBUG,h=D.M.hint(D.g),t=performance.now();D.tryMove(h.a,h.b);const c=${GIO};while(D.busy)await new Promise(r=>setTimeout(r,20));return [performance.now()-t,c-${GIO}]})()`); no += r[0]; if (r[1] > 130) sai('đồng hồ chạy lúc kẹo nổ: ' + r[1]); }
  await b.js(`document.getElementById('btnMap').click()`); await nghi(400); const g2 = await b.js(GIO); await nghi(600); if (await b.js(GIO) !== g2 || !await b.js('BONBON_DEBUG.dung')) sai('mở bảng mà giờ vẫn chạy'); await b.js(`document.querySelector('[data-go=close]').click()`);
  const x = await b.js(VAN); await b.mo(); if (await b.js(VAN) !== x) sai('mở lại khác ván cũ'); const g3 = await b.js(GIO); if (Math.abs(g3 - g2) > 50 || !await b.js('BONBON_DEBUG.dung')) sai(`mở lại còn ${g3}, trước đó ${g2}`);
  const v0 = await b.js(VI); await b.js(`BONBON_DEBUG.g.score=BONBON_DEBUG.X.MOC[1]+5;BONBON_DEBUG.g.gio.con=600;BONBON_DEBUG.datLai();${CHAM}`); if (!await cho(b, 'BONBON_DEBUG.g.over&&' + KIN, 12000)) return sai('hết giờ không hiện bảng');
  const v = await b.js('BONBON_DEBUG.X.vang(BONBON_DEBUG.g.score)'), v1 = await b.js(VI); if (v < 2 || v1 - v0 !== v) sai(`Vàng ${v0} → ${v1}, đáng ra +${v}`); await b.mo(); if (await b.js(VI) !== v1 || await b.js('localStorage.lpBonbonVan')) sai('mở lại trả Vàng lần nữa hoặc còn ván');
  return `giờ dừng đúng, Vàng +${v}, kẹo nổ ${(no / n / 1000).toFixed(2)} giây mỗi nước`;
};
const DAO = `(h=>BONBON_DEBUG.tryMove(h.a,h.b))(BONBON_BOT.choose(BONBON_DEBUG.g,1,()=>0))`;      // nước đào nhiều đất nhất
MUC['ham'] = async (b, sai) => {
  const KHOP = `(()=>{const g=BONBON_DEBUG.g;return document.getElementById('score').textContent===g.ham.sau+' m'&&+document.getElementById('moves').textContent===g.moves&&document.querySelectorAll('.mocO.on').length===BONBON_DEBUG.H.vang(g.ham.sau)?'':[document.getElementById('score').textContent,g.ham.sau,document.getElementById('moves').textContent,g.moves].join()})()`;
  let nuoc = 0, sau = 0; for (const calm of [0, 1]) {
    await b.js(DEMAN(5)); await b.js(`localStorage.setItem('lpPrefs',JSON.stringify({calm:!!${calm}}))`); await b.mo(); await b.js(`document.querySelector('[data-go=ham]').click()`); await nghi(400); if (!await b.js('!!BONBON_DEBUG.g.ham&&document.getElementById("ovl").hidden')) return sai('không vào được hầm');
    for (let n = 0; n < 16; n++) { await b.js(DAO); await cho(b, '!BONBON_DEBUG.busy&&BONBON_DEBUG.ht.v===BONBON_DEBUG.ht.d', 15000); nuoc++; const e = await b.js(KHOP); if (e) sai('nước ' + n + ' ' + e); if (await b.js('BONBON_DEBUG.g.over')) break; } sau += await b.js('BONBON_DEBUG.g.ham.sau');
  }
  if (!await b.js('BONBON_DEBUG.g.over')) { const x = await b.js(VAN); await b.mo(); if (await b.js(VAN) !== x) sai('mở lại khác ván cũ'); const e = await b.js(KHOP); if (e) sai('mở lại ' + e); }
  const v0 = await b.js(VI); if (!await b.js(`(()=>{const D=BONBON_DEBUG;for(let k=0;k<60;k++){D.startHam();const g=D.g;g.ham.sau=9;g.moves=1;const h=D.M.hint(g),c=D.M.clone(g);D.H.swap(c,h.a,h.b);if(c.over&&c.ham.sau===9){D.datLai();D.tryMove(h.a,h.b);return true}}return false})()`)) return sai('không dựng được ván hết lượt');
  if (!await cho(b, KIN, 12000)) return sai('không hiện bảng'); const v1 = await b.js(VI); if (v1 - v0 !== 3) sai(`Vàng ${v0} → ${v1}`); await b.mo(); if (await b.js(VI) !== v1 || await b.js('localStorage.lpBonbonVan')) sai('mở lại trả Vàng lần nữa hoặc còn ván');
  if (sau < 3) sai('đào ' + nuoc + ' nước mà chỉ sâu ' + sau + ' m: chưa kiểm được phần sụt');
  return `${nuoc} nước khớp, sâu ${sau} m, Vàng +${v1 - v0}`;
};
if (ANH) for (const [w, h] of [[360, 640], [390, 844], [412, 915]]) MUC['anh-moi-' + w] = async (b, sai) => {
  const SOI = async t => { const r = await b.js(`(async()=>JSON.stringify(eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); if (!/KHÔNG THẤY LỖI/.test(r)) sai(t + ' ' + r.slice(0, 700)); }, C = t => b.anh(path.join(ANH, 'moi-' + w + '-' + t + '.jpg'));
  await b.co(w, h, 2); await b.js(DEMAN(17)); await b.js(`(s=>{s.gio={best:123450,n:3};s.ham={best:27,n:2};localStorage.setItem('lpBonbonState',JSON.stringify(s))})(JSON.parse(localStorage.lpBonbonState));localStorage.setItem('lpPrefs',JSON.stringify({lang:'${process.env.NGU || 'vi'}'}))`); await b.mo(); await C('0-che-do'); await SOI('chọn chế độ');
  await b.js('BONBON_DEBUG.startGio()'); await nghi(4300); await C('1-gio-cho'); await SOI('chờ chạm'); await b.js(CHAM); await b.js(DI_DAU); await cho(b, '!BONBON_DEBUG.busy'); await b.js('BONBON_DEBUG.g.score=20400;BONBON_DEBUG.g.gio.con=8900;BONBON_DEBUG.datLai()'); await nghi(500); await C('2-gio-choi'); await SOI('Giờ vàng'); await cho(b, KIN, 25000); await nghi(1500); await C('3-gio-het'); await SOI('hết giờ');
  await b.js('BONBON_DEBUG.startHam()'); await nghi(4300); await C('4-ham'); await SOI('Hầm'); for (let i = 0; i < 40 && !await b.js('BONBON_DEBUG.g.ham.sau>4||BONBON_DEBUG.g.over'); i++) { await b.js(DAO); await cho(b, '!BONBON_DEBUG.busy', 9000); } await nghi(300); await C('5-ham-sau'); if (!await b.js(KIN)) await SOI('Hầm sâu');
  await b.js(`(()=>{const D=BONBON_DEBUG;for(let k=0;k<60;k++){D.startHam();const g=D.g;g.ham.sau=9;g.moves=1;const h=D.M.hint(g),c=D.M.clone(g);D.H.swap(c,h.a,h.b);if(c.over&&c.ham.sau===9){D.datLai();D.tryMove(h.a,h.b);return true}}})()`); await cho(b, KIN, 12000); await nghi(1500); await C('6-ham-het'); await SOI('hết lượt');
};
// Màn 41–80: bản đồ 8 chương, bàn có hũ mứt và bánh quy, bảng hết lượt
if (ANH) for (const [w, h] of [[360, 640], [390, 844], [412, 915]]) MUC['anh-man-' + w] = async (b, sai) => {
  const C = t => b.anh(path.join(ANH, 'man-' + w + '-' + t + '.jpg')), SOI = async t => { const r = await b.js(`(async()=>JSON.stringify(eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); if (!/KHÔNG THẤY LỖI/.test(r)) sai(t + ' ' + r.slice(0, 700)); };
  await b.co(w, h, 2); await b.js(DEMAN(55)); await b.js(`localStorage.setItem('lpPrefs',JSON.stringify({lang:'${process.env.NGU || 'vi'}'}))`); await b.mo();
  await b.js(`document.querySelector('[data-go=map]').click()`); await nghi(900); await C('0-ban-do'); await SOI('bản đồ');
  if (await b.js(`document.querySelectorAll('.gian').length`) !== 8) sai('không đủ 8 chương');
  await b.js(DEMAN(79)); await b.mo();
  for (const [i, t] of [[44, '1-hu'], [53, '2-quy'], [79, '3-du']]) { await b.js(`BONBON_DEBUG.start(${i});document.getElementById('ovl').hidden=true`); await nghi(900); await C(t); await SOI(t); }
  await b.js('BONBON_DEBUG.g.moves=1;BONBON_DEBUG.datLai();(h=>BONBON_DEBUG.tryMove(h.a,h.b))(BONBON_DEBUG.M.hint(BONBON_DEBUG.g))'); if (!await cho(b, `!document.getElementById('ovl').hidden`)) sai('không ra bảng hết lượt'); await nghi(900); await C('4-het'); await SOI('hết lượt');
};
// Bảng điểm ở Plaza đọc đúng kỷ lục ba chế độ mới
if (ANH) for (const [w, h] of [[360, 640], [390, 844], [412, 915]]) MUC['anh-bang-' + w] = async (b, sai) => {
  await b.co(w, h, 2); await b.js(DEMAN(9)); await b.js(`(s=>{s.gio={best:41200,n:3};s.ham={best:27,n:2};s.dau={w:[2,1,0],l:[0,0,4]};localStorage.setItem('lpBonbonState',JSON.stringify(s))})(JSON.parse(localStorage.lpBonbonState));localStorage.setItem('lpFrOff','1');localStorage.setItem('lpPrefs',JSON.stringify({lang:'${process.env.NGU || 'vi'}'}));location.href='/index.html?lobby=2d'`);
  await nghi(4500); await b.js(`document.querySelectorAll('.panel [data-close],#checkinOvl .x').forEach(e=>e.click());document.getElementById('lbBan').click()`); await nghi(700); await b.js(`document.querySelector('[data-lg=bonbon]').click()`);
  for (const [k, v] of [['gv', '41.200'], ['hs', '27'], ['dt', '3']]) { await b.js(`document.querySelector('[data-lb=${k}]').click()`); await nghi(200); const t = await b.js(`document.querySelector('#lbList .me em').textContent`); if (t !== v) sai(k + ' ra ' + t); }
  await b.anh(path.join(ANH, 'bang-' + w + '-0.jpg')); const r = await b.js(`(async()=>JSON.stringify(eval(await (await fetch('/tools/audit-ui.js',{cache:'reload'})).text())))()`); if (!/KHÔNG THẤY LỖI/.test(r)) sai(r.slice(0, 600));
};
async function chay(ten, fn, i) {
  const CONG = 18810 + (+process.env.LECH || 0) + i, dir = require('./cua-so.js').dir('bbt-'); let loi = 0; const sai = t => { loi++; console.log('HỎNG', ten + ':', t); };
  const sv = require('http').createServer((q, r) => { const p = DUONG.join(decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(GOC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': KIEU[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(r); }).listen(CONG + 100, '127.0.0.1');
  const ch = spawn(CHROME, [...require('./cua-so.js')(), '--remote-debugging-port=' + CONG, '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  try {
    let tg; for (let k = 0; k < 120 && !tg; k++) { await nghi(200); try { tg = (await (await fetch('http://127.0.0.1:' + CONG + '/json')).json()).find(t => t.type === 'page'); } catch (e) {} }
    const ws = new WebSocket(tg.webSocketDebuggerUrl), cho = new Map(); let id = 0; await new Promise(r => ws.onopen = r);
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') sai('lỗi trang ' + JSON.stringify(d.params.exceptionDetails).slice(0, 400)); if (cho.has(d.id)) { cho.get(d.id)(d.result || {}); cho.delete(d.id); } };
    const cmd = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async s => { const r = await cmd('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(s.slice(0, 90) + ' → ' + ((r.exceptionDetails.exception || {}).description || '').slice(0, 300)); return r.result.value; };
    const mo = async () => { await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (CONG + 100) + '/bonbon/index.html?n=' + Date.now() }); await nghi(300); for (let k = 0; k < 60; k++) { try { if (await js('!!(window.BONBON_DEBUG&&document.readyState==="complete")')) break; } catch (e) {} await nghi(100); } await nghi(300); };
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] }); await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('lpGuide',JSON.stringify({off:1}))}catch(e){}` });
    await mo(); const anh = async f => fs.writeFileSync(f, Buffer.from((await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64')), co = (width, height, deviceScaleFactor) => cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: true });
    const kq = await fn({ js, mo, anh, co }, sai); if (!loi) console.log('ĐẠT', ten + ':', kq || ''); ws.close();
  } catch (e) { sai(e.message); } finally { sv.close(); ch.kill(); await nghi(500); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) {} }
  return loi;
}
(async () => {                                       // ảnh chụp chạy sau, để máy không quá tải làm lệch nhịp đo
  const CHI = (process.argv[3] || '').split(',').filter(Boolean), L = Object.entries(MUC).map(([t, f], i) => [t, f, i]).filter(x => !CHI.length || CHI.some(c => x[0].startsWith(c))), chup = L.filter(x => x[0].startsWith('anh-')), nhip = L.filter(x => x[0] === 'mua'), con = L.filter(x => !chup.includes(x) && !nhip.includes(x)), a = [];
  for (const g of [con, nhip, chup]) a.push(...await Promise.all(g.map(x => chay(...x)))); process.exit(a.some(Boolean) ? 1 : 0);
})();
