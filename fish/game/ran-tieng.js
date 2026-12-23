/* LUMA REEF — Giữ Rạn: âm thanh. Tiếng: audio/tieng-ran.m4a (tools/lam_tieng_ran.py) cộng vài tiếng chung của Reef (audio/tieng.m4a).
   Nhạc hai bài: thong thả (ran-choi) và lúc có thú dữ (ran-nguy), chuyển qua lại theo ván. Mọi thứ chạy trong WebAudio nên iPhone không chặn từng thẻ audio;
   mỗi lần chạm đều thử mở lại nếu máy đã tắt tiếng (nghe điện thoại, đổi ứng dụng).
   RanTieng.play(tên, {x: 0..1, to, cao, tre, vang}) · .not(...) · .chuong(1..5, tần số, {x, to, tre}) chuông ngọc · .canh('chon'|'choi'|'nguy'|'dung'|'het') · .be(id) · .nhun(độ, giây) · .tinh() cho bài thử. */
window.RanTieng = (() => {
  'use strict';
  const XEM = !!window.LumaXem, kep = (x, a, b) => x < a ? a : x > b ? b : x;
  const docP = () => { try { return JSON.parse(localStorage.getItem('lpPrefs')) || {}; } catch (e) { return {}; } };
  let p = docP(); const lamMoi = () => { p = docP(); dat(); };
  const vTieng = () => p.sfx === false ? 0 : p.svol === undefined ? .9 : +p.svol, vNhac = () => p.music === false ? 0 : p.mvol === undefined ? .8 : +p.mvol;
  const BO = {chung: ['audio/tieng.m4a?v=1', () => window.REEF_TIENG], ran: ['audio/tieng-ran.m4a?v=1', () => window.RAN_TIENG]};
  /* độ to gốc từng tiếng, và số giây tối thiểu giữa hai lần phát (bắn liền tay không dồn thành tiếng ù) */
  const TO = {coi: .62, ban: .34, trung: .42, chi: .6, gam: .7, ha: .6, can: .8, nham: .42, lao: .55, muc: .5, dien: .5, vuc: .85, guc: .62, song: .75, ngoc: .2, mua: .42, vo: .6, rac: .5, dop: .32, quay: .34, tom: .6, roi: .5, lon: .36, giot: .26};
  const NGHI = {ngoc: .035, trung: .06, ban: .05, dop: .07, giot: .12, quay: .1, dien: .15, gam: 1.2};
  const NHAC = {choi: 'audio/ran-choi.m4a?v=1', nguy: 'audio/ran-nguy.m4a?v=1'}, NEN = {freshwater: 'nen-ngot', tropical: 'nen-thuysinh', royal: 'nen-hoanggia'};
  const VANG = {freshwater: .1, tropical: .15, royal: .3};
  let ac = null, tong, loc, tiengG, vang, nhacG, nhacLoc, nenG, canhNay = 'chon', beNay = 'freshwater', cuoi = {}, lan = {};
  const tho = {}, kho = {}, lech = {}, vong = {};

  const tai = u => tho[u] || (tho[u] = fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete tho[u]; return null; }));
  async function giai(u) { if (kho[u]) return kho[u]; const b = await tai(u); if (!b || !ac) return null; if (kho[u]) return kho[u]; try { kho[u] = await new Promise((ok, no) => { const q = ac.decodeAudioData(b.slice(0), ok, no); if (q && q.catch) q.catch(() => {}); }); delete tho[u]; } catch (e) { return null; } return kho[u]; }

  function dung() {
    if (ac || XEM) return ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    try { ac = new A({latencyHint: 'interactive'}); } catch (e) { return null; }
    const nen = ac.createDynamicsCompressor(); nen.threshold.value = -14; nen.ratio.value = 5; nen.attack.value = .003; nen.release.value = .16;
    tong = ac.createGain(); loc = ac.createBiquadFilter(); loc.type = 'lowpass'; loc.frequency.value = 18000; loc.Q.value = .4; tong.connect(loc).connect(nen).connect(ac.destination);
    tiengG = ac.createGain(); tiengG.connect(tong);
    // vang dưới nước: đuôi ngắn, tối dần
    const n = Math.floor(ac.sampleRate * 1.5), im = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = im.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * (.5 - .38 * i / n); d[i] = y * Math.pow(1 - i / n, 2.6); } }
    const cv = ac.createConvolver(); cv.buffer = im; vang = ac.createGain(); vang.gain.value = VANG[beNay]; tiengG.connect(vang).connect(cv).connect(tong);
    nhacG = ac.createGain(); nhacG.gain.value = 0; nhacLoc = ac.createBiquadFilter(); nhacLoc.type = 'lowpass'; nhacLoc.frequency.value = 18000; nhacLoc.Q.value = .4; nhacG.connect(nhacLoc).connect(tong);
    nenG = ac.createGain(); nenG.gain.value = 0; nenG.connect(tong);
    for (const k in BO) giai(BO[k][0]).then(b => { const T = BO[k][1](); if (!b || !T) return; const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .05) i++; lech[k] = i / b.sampleRate - T.dau; });
    ['choi', 'nguy'].forEach(k => giai(NHAC[k]).then(dat)); return ac;
  }
  /* mở tiếng: lần chạm nào cũng gọi; đang chạy rồi thì không làm gì */
  function mo() { if (XEM || !dung()) return; if (ac.state !== 'running') { const q = ac.resume(); if (q && q.then) q.then(dat).catch(() => {}); } }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(e => addEventListener(e, mo, {capture: true, passive: true}));
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume().then(dat).catch(() => {}); });
  addEventListener('storage', lamMoi); addEventListener('lumabang', lamMoi);
  if (!XEM) setTimeout(() => { for (const k in BO) tai(BO[k][0]); tai(NHAC.choi); }, 600);      // tải sẵn để lần chạm đầu đã có tiếng

  function chayVong(k, u, ra, batDau, dem) {                    // vòng lặp: tệp có thêm 0,1 giây đệm hai đầu nên chỗ nối không hở
    if (vong[k]) return vong[k]; const b = kho[u]; if (!b) return null; const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 0; s.buffer = b; s.loop = true;
    s.loopStart = dem; s.loopEnd = b.duration - dem; s.connect(g).connect(ra); s.start(ac.currentTime + .02, batDau || dem); return vong[k] = {s, g, u};
  }
  function tatVong(k, giay) { const v = vong[k]; if (!v) return; delete vong[k]; const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, giay / 4); try { v.s.stop(t + giay * 1.5); } catch (e) {} }
  /* đưa nhạc và nền nước về đúng cảnh hiện tại */
  function dat() {
    if (!ac || ac.state !== 'running') return; const t = ac.currentTime, nguy = canhNay === 'nguy' || canhNay === 'dung' && !!vong.nguy, n = vNhac();
    nhacG.gain.setTargetAtTime(n * ({chon: .5, choi: .62, nguy: .74, dung: .3, het: .34}[canhNay]), t, .25);
    nhacLoc.frequency.setTargetAtTime(canhNay === 'dung' ? 620 : canhNay === 'het' ? 1800 : 18000, t, .18);
    if (n > 0) {
      const c = chayVong('choi', NHAC.choi, nhacG, 0, .1); if (c) c.g.gain.setTargetAtTime(nguy ? 0 : 1, t, nguy ? .5 : .9);
      if (nguy) { const q = chayVong('nguy', NHAC.nguy, nhacG, 0, .1); if (q) q.g.gain.setTargetAtTime(1, t, .55); } else tatVong('nguy', 2.4);
    } else { tatVong('choi', .4); tatVong('nguy', .4); }
    const u = 'audio/' + NEN[beNay] + '.m4a', v = vTieng(); nenG.gain.setTargetAtTime(v * (canhNay === 'dung' ? .1 : .3), t, .4);
    if (vong.nen && vong.nen.u !== u) tatVong('nen', 1.2); if (v > 0) { if (kho[u]) { const w = chayVong('nen', u, nenG, 0, .06); if (w) w.g.gain.setTargetAtTime(1, t, .5); } else giai(u).then(b => { if (b) dat(); }); }
    vang.gain.setTargetAtTime(VANG[beNay], t, .3);
  }
  const canh = k => { if (k === canhNay) return; canhNay = k; dat(); }, be = id => { if (NEN[id] && id !== beNay) { beNay = id; dat(); } };
  /* nhạc nhún xuống một nhịp nhường chỗ cho tiếng lớn */
  function nhun(do_, giay) { if (!ac || ac.state !== 'running') return; const t = ac.currentTime, g = tong && nhacLoc; if (!g) return; const n = nhacG.gain; const v = vNhac() * ({chon: .5, choi: .62, nguy: .74, dung: .3, het: .34}[canhNay]); n.cancelScheduledValues(t); n.setTargetAtTime(v * (1 - do_), t, .03); n.setTargetAtTime(v, t + giay, .35); }
  /* cả âm thanh đục lại trong chốc lát: cá bị ăn, khung hình khựng */
  function duc(hz, giay) { if (!ac || ac.state !== 'running') return; const f = loc.frequency, t = ac.currentTime; f.cancelScheduledValues(t); f.setTargetAtTime(hz, t, .02); f.setTargetAtTime(18000, t + giay, .16); }

  function ngo(x, to) { const g = ac.createGain(); g.gain.value = to; let r = g; if (x !== undefined && ac.createStereoPanner) { r = ac.createStereoPanner(); r.pan.value = kep((x - .5) * 1.3, -.65, .65); g.connect(r); } r.connect(tiengG); return g; }
  function play(ten, o) {
    o = o || {}; const v = vTieng(); if (!v || !ac || ac.state !== 'running' || document.hidden) return false; let k = 'ran', T = window.RAN_TIENG; if (!T || !T.v[ten]) { k = 'chung'; T = window.REEF_TIENG; }
    const b = kho[BO[k][0]]; if (!b || lech[k] === undefined || !T.v[ten]) return false; const t = ac.currentTime + (o.tre || 0); if (NGHI[ten] && t - (cuoi[ten] || -9) < NGHI[ten]) return true; cuoi[ten] = t;
    const ds = T.v[ten]; let i = Math.floor(Math.random() * ds.length); if (ds.length > 1 && i === lan[ten]) i = (i + 1) % ds.length; lan[ten] = i;
    const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.cao || 1) * (o.dung ? 1 : .95 + Math.random() * .1); s.connect(ngo(o.x, v * (TO[ten] || .5) * (o.to || 1))); s.start(t, Math.max(0, ds[i][0] + lech[k]), ds[i][1]); return true;
  }
  /* một nốt ngắn: chồng lên tiếng thật để ngọc nghe thành giai điệu */
  function not(f, d, kieu, v, truot, tre, x) { const to = vTieng(); if (!to || !ac || ac.state !== 'running' || document.hidden) return; const t0 = ac.currentTime + (tre || 0), o = ac.createOscillator(), g = ngo(x, 1); o.type = kieu || 'sine'; o.frequency.setValueAtTime(f, t0); if (truot) o.frequency.exponentialRampToValueAtTime(truot, t0 + d); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime((v || .06) * to, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g); o.start(t0); o.stop(t0 + d + .02); }
  /* chuông ngọc: dựng sẵn một lần cho mỗi loại rồi đổi cao độ khi phát. Mỗi thành phần: [bội âm, độ to, thời gian tắt, trễ].
     1 trắng: thủy tinh trong, ngắn · 2 vàng: chuông ấm, dày, có tiếng leng keng theo sau · 3 hồng ngọc: hai nốt óng · 4 kim cương: chùm hạt li ti rải lên · 5 hạt chạm đáy cát */
  const GOC = 523.25, CH = {}, KIEU = [null,
    [[1, 1, .16], [2, .35, .1], [2.76, .5, .07], [5.4, .22, .035], [8.9, .1, .015]],
    [[1, 1, .3], [1.004, .5, .34], [2, .55, .2], [3.01, .4, .14], [4.2, .25, .08], [5.43, .2, .05], [1.5, .55, .26, .07], [3, .32, .15, .07], [4.52, .2, .06, .07]],
    [[1, 1, .3], [2, .5, .22], [2.76, .3, .1], [1.25, .7, .32, .06], [2.5, .4, .2, .06], [1.5, .7, .4, .12], [3, .4, .22, .12], [6.1, .14, .05, .12]],
    [[1, .9, .34], [2, .5, .26], [1.5, .6, .3, .05], [2, .6, .32, .1], [3, .5, .3, .15], [4, .42, .3, .2], [6, .26, .22, .25], [8, .16, .16, .3], [5.4, .2, .06]],
    [[.5, 1, .03], [1.37, .5, .02], [2.9, .3, .012]]];
  function dungChuong(k) {
    if (CH[k]) return CH[k]; const sr = ac.sampleRate, ds = KIEU[k], n = Math.ceil(sr * Math.min(1.5, Math.max(...ds.map(q => q[2] * 5 + (q[3] || 0))))), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); let to = 0;
    for (const [boi, v, tat, tre] of ds) { const w = 2 * Math.PI * GOC * boi / sr, i0 = Math.round((tre || 0) * sr); for (let i = i0; i < n; i++) { const s = (i - i0) / sr; d[i] += Math.sin(w * (i - i0)) * v * Math.min(1, s / .0025) * Math.exp(-s / tat); } }
    for (let i = 0; i < n; i++) to = Math.max(to, Math.abs(d[i])); const ria = Math.min(n, sr * .03 | 0); for (let i = 0; i < n; i++) d[i] *= (i > n - ria ? (n - i) / ria : 1) / to; return CH[k] = b;
  }
  const TO_CH = [0, .15, .19, .21, .21, .07];
  function chuong(k, f, o) { o = o || {}; const v = vTieng(); if (!v || !ac || ac.state !== 'running' || document.hidden) return false; const s = ac.createBufferSource(); s.buffer = dungChuong(k); s.playbackRate.value = f / GOC; s.connect(ngo(o.x, v * TO_CH[k] * (o.to || 1))); s.start(ac.currentTime + (o.tre || 0)); return true; }
  return {play, not, chuong, canh, be, nhun, duc, mo, tinh: () => ({ac: ac ? ac.state : '', canh: canhNay, vong: Object.keys(vong), kho: Object.keys(kho), lech: Object.keys(lech)}), get ac() { return ac; }, get ra() { return tong; }};
})();
