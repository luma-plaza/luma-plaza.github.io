/* LUMA REEF — Bể Cảnh: luật thuần (không chạm DOM, chạy được cả Node và trình duyệt). Thiết kế: docs/superpowers/specs/2026-12-24-reef-be-canh-design.md
 * Cá đã lớn ở chỗ nuôi được đem về làm cảnh, sống theo giờ thật rồi về biển. Mọi chỉ số 0..1. Giờ (`now`, ms) nhận từ ngoài.
 * Một con: {ma, sp, v, ten, den: lúc về bể, doi: phần đời đã qua 0..1, song: ms đã sống, no, vui, cs: [no, trong, vui cộng theo giờ], het: lúc hết đời}
 * `da`: mã những con đã lấy khỏi chỗ nuôi. Ghi bể trước, dọn chỗ nuôi sau (donTrai), nên đứt giữa chừng không mất và không nhân đôi. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./aquarium.js'));
  else root.CANH_CORE = factory(root.AQUARIUM_CORE);
})(typeof self !== 'undefined' ? self : this, function (A) {
  'use strict';
  var GIO = 3600e3, NGAY = 24 * GIO, TRAN = 30 * NGAY, KHA = .4, TE = .15, CHO = 3, SO_MAX = 200, BUOC = GIO / 4;
  var DOI = { guppy: 12, neon: 24, goldfish: 48, betta: 72, angel: 120, koi: 240, discus: 288, arowana: 384 };      // giờ sống khi chăm bình thường
  var HIEM = { normal: 1, silver: 1.15, crystal: 1.3, gold: 1.6, rainbow: 2 };
  var TUOI = [[.2, 'Trẻ'], [.65, 'Sung sức'], [.88, 'Chín'], [2, 'Già']], SAP_VE = .9;
  var kep = function (x, a, b) { return x < a ? a : x > b ? b : x; }, so = function (x, m) { return typeof x === 'number' && isFinite(x) ? x : m; };

  function docLuu(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var ca = (Array.isArray(r.ca) ? r.ca : []).filter(function (f) { return f && f.ma && DOI[f.sp]; }).map(function (f) {
      return { ma: String(f.ma), sp: f.sp, v: HIEM[f.v] ? f.v : 'normal', ten: String(f.ten || '').slice(0, 14), den: so(f.den, 0), doi: kep(so(f.doi, 0), 0, 1), song: Math.max(0, so(f.song, 0)), no: kep(so(f.no, .7), 0, 1), vui: kep(so(f.vui, .6), 0, 1),
        cs: [0, 1, 2].map(function (i) { return Math.max(0, so(f.cs && f.cs[i], 0)); }), het: so(f.het, 0) }; });
    return { v: 1, cho: Math.max(CHO, Math.min(8, so(r.cho, CHO))), t: so(r.t, 0), nuoc: kep(so(r.nuoc, 1), 0, 1), reu: kep(so(r.reu, 0), 0, 1), hat: so(r.hat, 1), ca: ca,
      so: (Array.isArray(r.so) ? r.so : []).filter(function (x) { return x && DOI[x.sp]; }).slice(-SO_MAX), da: (Array.isArray(r.da) ? r.da : []).map(String).slice(-60),
      ngay: Math.max(0, Math.floor(so(r.ngay, 0))), ngayC: /^\d{4}-\d\d-\d\d$/.test(r.ngayC) ? r.ngayC : '' };
  }
  var song = function (st) { return st.ca.filter(function (f) { return !f.het; }); };
  /* nước nhìn thấy trong hay đục: nước cũ là chính, rêu trên kính góp một phần */
  var trong = function (st) { return kep(st.nuoc - .2 * st.reu, 0, 1); };
  /* tốc độ già: chăm tốt .8, thường 1, mỗi thứ bị bỏ bê thêm .25, tối đa 1.5 */
  function nhanh(no, tr, vui) { if (Math.min(no, tr, vui) >= KHA) return .8; return Math.min(1.5, 1 + .25 * ((no < TE) + (tr < TE) + (vui < TE))); }
  /* sống được bao nhiêu ms với một tốc độ già; không bao giờ quá 30 ngày */
  function doiCa(sp, v, toc) { return Math.min(TRAN, DOI[sp] * GIO * (HIEM[v] || 1) / (toc || 1)); }
  function tuoi(doi) { for (var i = 0; i < 4; i++) if (doi < TUOI[i][0]) return { i: i, ten: TUOI[i][1] }; return { i: 3, ten: TUOI[3][1] }; }
  function vuiVe(st, f, n, tr) { var x = n > 1 ? .62 : .5; if (f.no < TE || tr < TE) x = .1; else if (f.no < KHA || tr < KHA) x = .32; return x; }

  /* đưa bể tới giờ `now`. Đồng hồ bị vặn lùi thì đứng yên, cá không trẻ lại. Trả về những con vừa hết đời */
  function tick(st, now) {
    if (!st.t) { st.t = now; return []; }
    var con = now - st.t, t = st.t, het = []; st.t = now; if (con <= 0) return het;
    if (con > 2 * TRAN) { t += con - 2 * TRAN; con = 2 * TRAN; }
    while (con > 0) {
      var ds = song(st), n = ds.length, d = Math.min(con, n ? BUOC : con), h = d / GIO; t += d; con -= d;
      if (!n) { st.reu = Math.min(1, st.reu + h / 240); continue; }      // bể trống: nước đứng yên, chỉ rêu mọc chậm
      st.nuoc = Math.max(0, st.nuoc - h * .0065 * (.55 + .15 * n)); st.reu = Math.min(1, st.reu + h / 96); var tr = trong(st);
      for (var i = 0; i < n; i++) {
        var f = ds[i]; f.no = Math.max(0, f.no - h * .045); f.vui += (vuiVe(st, f, n, tr) - f.vui) * (1 - Math.exp(-h / 20));
        var them = d / doiCa(f.sp, f.v, nhanh(f.no, tr, f.vui)), k = f.doi + them >= 1 ? (1 - f.doi) / them : 1;
        f.doi = Math.min(1, f.doi + them); f.song += d * k; f.cs[0] += f.no * h * k; f.cs[1] += tr * h * k; f.cs[2] += f.vui * h * k;
        if (f.doi >= 1 - 1e-9) { f.doi = 1; f.het = t - d + d * k; het.push(f); }
      }
    }
    return het;
  }
  /* còn sống khoảng bao lâu nữa nếu cứ chăm như lúc này */
  function conLai(st, f) { return Math.max(0, (1 - f.doi) * doiCa(f.sp, f.v, nhanh(f.no, trong(st), f.vui))); }

  // ---------- đem cá về ----------
  var maCua = function (f) { return f.id + '-' + f.speciesId + '-' + (f.variant || 'normal'); };
  var lonRoi = function (st, trai) { return ((trai && trai.fish) || []).filter(function (f) { return f && f.mature && DOI[f.speciesId] && st.da.indexOf(maCua(f)) < 0; }); };
  function demVe(st, f, now) {
    if (!f || !f.mature || !DOI[f.speciesId]) return { ok: false, err: 'Cá chưa trưởng thành.' };
    var ma = maCua(f); if (st.da.indexOf(ma) >= 0) return { ok: false, err: 'Con này đã ở trong bể.' };
    if (st.ca.length >= st.cho) return { ok: false, err: 'Bể đã đủ cá.' };
    tick(st, now); var c = { ma: ma + '@' + now, sp: f.speciesId, v: HIEM[f.variant] ? f.variant : 'normal', ten: '', den: now, doi: 0, song: 0, no: .7, vui: .7, cs: [0, 0, 0], het: 0 };
    if (!st.ca.length) st.nuoc = Math.max(st.nuoc, .9);
    st.ca.push(c); st.da.push(ma); st.da = st.da.slice(-60); return { ok: true, ca: c };
  }
  /* bỏ khỏi chỗ nuôi những con đã nằm trong bể; gọi sau khi đã lưu bể, và mỗi lần mở trang */
  function donTrai(st, trai) { if (!trai || !Array.isArray(trai.fish)) return 0; var n = trai.fish.length; trai.fish = trai.fish.filter(function (f) { return !f || st.da.indexOf(maCua(f)) < 0; }); return n - trai.fish.length; }

  // ---------- chăm ----------
  /* rắc đúng món cho từng con chưa no, trừ thẳng vào kho thức ăn chung với chỗ nuôi */
  function choAn(st, kho) {
    var an = [], thieu = {}, no = 0;
    song(st).sort(function (a, b) { return a.no - b.no; }).forEach(function (f) {
      var mon = A.byId(f.sp).food; if (f.no >= .8) { no++; return; }
      if ((kho[mon] || 0) > 0) { kho[mon]--; f.no = 1; f.vui = Math.min(1, f.vui + .06); an.push({ ma: f.ma, mon: mon }); } else thieu[mon] = (thieu[mon] || 0) + 1;
    });
    return { an: an, thieu: thieu, no: no };
  }
  function lau(st, con) { st.reu = kep(Math.min(st.reu, con), 0, 1); if (st.reu < .02) { st.reu = 0; st.hat = (st.hat * 48271 + 11) % 2147483647; } return st.reu; }
  function thayNuoc(st) { st.nuoc = Math.min(1, st.nuoc + .7); return st.nuoc; }
  /* đếm ngày có chăm bể (cho ăn, thay nước, lau sạch kính), mỗi ngày một lần: cấp Plaza đọc số này (kit/quests.js) */
  function chamNgay(st, now) { var d = new Date(now), k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); if (!song(st).length || k <= st.ngayC) return false; st.ngayC = k; st.ngay++; return true; }
  function choi(st, f) { if (f && !f.het) f.vui = Math.min(1, f.vui + .12); }
  function datTen(f, ten) { f.ten = String(ten || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); return f.ten; }
  /* việc đang cần làm, để hiện chấm nhắc */
  function can(st) { var ds = song(st); return { an: ds.filter(function (f) { return f.no < KHA; }).length, nuoc: ds.length > 0 && st.nuoc < .45, reu: ds.length > 0 && st.reu > .5, tay: st.ca.length - ds.length }; }
  var chiSo = function (st) { var ds = song(st), tb = function (k) { return ds.length ? ds.reduce(function (a, f) { return a + f[k]; }, 0) / ds.length : 0; }; return { no: tb('no'), trong: trong(st), vui: tb('vui') }; };

  /* chia tay: con hết đời (hoặc người chơi thả sớm) rời bể, để lại một trang trong Sổ kỷ niệm */
  function chiaTay(st, ma, now) {
    var i = st.ca.findIndex(function (f) { return f.ma === ma; }); if (i < 0) return null; var f = st.ca.splice(i, 1)[0];
    var x = { sp: f.sp, v: f.v, ten: f.ten, den: f.den, di: f.het || now, song: Math.round(f.song), doi: Math.round(f.doi * 1000) / 1000, som: f.het ? 0 : 1 }; st.so.push(x); if (st.so.length > SO_MAX) st.so.shift(); return x;
  }

  // ---------- kỹ năng ở Swim, Roe và cá bơi ở bể kính ngoài sảnh ----------
  /* Kỹ năng chỉ tính cá đang sống trong Bể Cảnh. Ai đang có cá ở chỗ nuôi vào lần đầu gặp luật này thì được 14 ngày chuyển tiếp: cá ở chỗ nuôi vẫn cho kỹ năng.
   * may: {doc(khóa) → dữ liệu hoặc null, ghi(khóa, dữ liệu)}. Trả về {ca: {loài: {v: màu mạnh nhất, trai: 1 nếu chỉ có ở chỗ nuôi}}, con: số ngày chuyển tiếp còn lại} */
  var CHUYEN = 14, K_CHUYEN = 'lpCanhChuyen';
  function nay(may, now) { var st = docLuu(may.doc('lpCanhState')); if (st.t) tick(st, now); return st; }      // bản chép đưa tới giờ này, không lưu
  function kyNang(may, now) {
    var trai = may.doc('lpFishState'), ds = ((trai && Array.isArray(trai.fish) && trai.fish) || []).filter(function (f) { return f && DOI[f.speciesId]; }), m = may.doc(K_CHUYEN), out = {};
    if (!m || typeof m.t !== 'number') { m = { t: ds.length ? now : 0 }; may.ghi(K_CHUYEN, m); }
    var con = m.t ? Math.min(CHUYEN, Math.ceil(CHUYEN - (now - m.t) / NGAY)) : 0; if (con < 0) con = 0;
    var them = function (sp, v, t) { v = HIEM[v] ? v : 'normal'; var c = out[sp]; if (!c || HIEM[v] > HIEM[c.v]) out[sp] = { v: v, trai: t }; };
    song(nay(may, now)).forEach(function (f) { them(f.sp, f.v, 0); }); if (con) ds.forEach(function (f) { them(f.speciesId, f.variant, 1); });
    return { ca: out, con: con };
  }

  return { CHUYEN: CHUYEN, nay: nay, kyNang: kyNang, GIO: GIO, NGAY: NGAY, TRAN: TRAN, KHA: KHA, TE: TE, CHO: CHO, SAP_VE: SAP_VE, DOI: DOI, HIEM: HIEM, TUOI: TUOI, docLuu: docLuu, tick: tick, song: song, trong: trong, nhanh: nhanh, doiCa: doiCa, conLai: conLai, tuoi: tuoi, maCua: maCua, lonRoi: lonRoi, demVe: demVe, donTrai: donTrai,
    choAn: choAn, lau: lau, thayNuoc: thayNuoc, chamNgay: chamNgay, choi: choi, datTen: datTen, can: can, chiSo: chiSo, chiaTay: chiaTay };
});
