/* LUMA POKER — lớp "người thật" cho người chơi máy (thuần logic: chạy ở máy, Worker và máy chủ; không chạm DOM).
 * bot.js lo đánh bài; file này lo phần còn lại của một con người ngồi bàn online:
 *   - danh tính: 75% tên Việt (names.js), 25% tên quốc tế; người nước ngoài chat tiếng Anh
 *   - độ nói: 60% im lặng, 30% thỉnh thoảng, 10% nói nhiều (mỗi bàn tối đa 1 người nói nhiều)
 *   - câu chat kiểu gõ thật: không dấu, chữ thường, lỗi gõ, viết tắt; gõ xong mới hiện (typeMs)
 *   - đến / đi: thời gian ngồi riêng (trung vị ~25 phút), ăn rồi chạy, hết chip thì mua lại hoặc đi; mời thì chờ, có lúc không ai nhận
 *   - treo máy: hiếm (~0,2% lượt) để hết giờ; lật bài khoe sau khi tố láo thắng; úp bài thua
 *   - người quen: mỗi máy nhớ tối đa 15 người đã ngồi lâu cùng mình; gặp lại thì nhận ra, cấp lên dần theo ngày
 * Sếp 22/12: bạn bè phải tin là người thật. Không chỉnh bộ bài, bot vẫn chỉ thấy Table.view của mình.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../chung/core/names.js'));
  else root.LP_NGUOI = factory(root.LP_NAMES);
})(typeof self !== 'undefined' ? self : this, function (NAMES) {
  'use strict';
  var pick = function (a, r) { return a[Math.floor(r() * a.length)]; };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  function gauss(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  // ---------- tên quốc tế ----------
  var FOREIGN = [
    { m: ['mike', 'john', 'alex', 'david', 'chris', 'tom', 'james', 'ryan', 'kevin', 'mark', 'dan', 'jack', 'sam', 'nick'], f: ['anna', 'emma', 'lisa', 'sarah', 'kate', 'amy', 'jess', 'linda', 'mia', 'chloe'], w: 4 },
    { m: ['kenji', 'hiro', 'takumi', 'ryo', 'daiki', 'sho', 'yuto'], f: ['yuki', 'sakura', 'aiko', 'haruka', 'mei'], w: 2 },
    { m: ['minho', 'jun', 'hyun', 'taeyang', 'jisung', 'dong'], f: ['jisoo', 'seoyeon', 'minji', 'yuna'], w: 2 },
    { m: ['somchai', 'niran', 'arthit', 'krit'], f: ['ploy', 'nok', 'fah', 'mint'], w: 1.5 },
    { m: ['jomar', 'paolo', 'jun_jun', 'rico', 'migs'], f: ['rhea', 'joy', 'bea', 'aira'], w: 1.5 },
    { m: ['budi', 'agus', 'rizky', 'dimas'], f: ['dewi', 'putri', 'sari'], w: 1 },
    { m: ['lukas', 'marco', 'pierre', 'sven', 'ivan', 'mateo'], f: ['elena', 'sofia', 'nina', 'clara'], w: 1.5 }
  ];
  var HANDLE = ['lucky_dragon', 'ace_hunter', 'river_rat', 'nightowl', 'bluffking', 'sharkbait', 'chipleader', 'pokerface', 'coolcat', 'silentfox',
    'allin_andy', 'big_stack', 'royal_flush', 'luckyseven', 'tiltproof', 'cardshark', 'midnight', 'goldenboy', 'ice_cold', 'drawdead'];
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  function foreignName(f, r) {
    var tot = 0; FOREIGN.forEach(function (g) { tot += g.w; });
    var x = r() * tot, g = FOREIGN[0]; for (var i = 0; i < FOREIGN.length; i++) { x -= FOREIGN[i].w; if (x <= 0) { g = FOREIGN[i]; break; } }
    var n = pick(f ? g.f : g.m, r), nn = String(10 + Math.floor(r() * 89)), L = String.fromCharCode(65 + Math.floor(r() * 26));
    var mau = [
      function () { return cap(n); }, function () { return n + '_' + nn; }, function () { return cap(n) + '.' + L; }, function () { return n + nn; },
      function () { return cap(n) + ' ' + L + '.'; }, function () { return pick(HANDLE, r); }, function () { return pick(HANDLE, r) + nn; },
      function () { return n.toUpperCase(); }, function () { return 'its' + n; }, function () { return n + '_' + pick(['pk', 'poker', 'gg', 'x'], r); }
    ];
    var s = pick(mau, r)(); return s.length > 16 ? cap(n) : s;
  }

  // ---------- ví của người chơi máy (chạm vào họ thì thấy như người thật) ----------
  // cố định theo tên và mức bàn: [chip, vàng]
  function wallet(name, bb) {
    var h = 2166136261, s = String(name); for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    var a = (h % 1000) / 1000, b = ((h >>> 10) % 1000) / 1000, c = Math.max(1, bb | 0) * (60 + Math.pow(a, 3) * 2600), u = Math.max(1, (bb | 0) / 2);
    return [Math.round(c / u) * u + (h % 7 ? 0 : h % 90), Math.round(3 + Math.pow(b, 2.4) * 420)];
  }

  // ---------- câu chat ----------
  // {ten} = tên người chơi (rút gọn). Câu Việt viết có dấu; người gõ không dấu sẽ được bỏ dấu khi nói.
  var VI = {
    hi: ['chào cả nhà', 'hello ae', 'hi', 'chào mọi người', 'vào làm vài ván', 'ae chơi vui', 'tối rồi làm vài tay', 'xin chào', 'yo', 'chào'],
    back: ['lại gặp {ten} à', '{ten} hôm nay chơi tiếp hả', 'ơ {ten} quen quen', 'gặp lại rồi {ten}', '{ten} lại vào à', 'hi {ten}'],
    backBeef: ['hôm trước {ten} ăn mình đậm đấy', '{ten} lần trước chơi ác thế', 'lần này không để {ten} ăn đâu', 'nhớ mặt {ten} rồi nhé'],
    bye: ['thôi ngủ đây', 'mai làm sớm, nghỉ ae', 'gg ae', 'đi ăn cơm đã', 'vợ gọi rồi, out', 'hết pin rồi', 'bye ae', 'đủ rồi, nghỉ', 'out đây', 'đi tắm đã'],
    hitrun: ['ăn rồi chạy hehe', 'đủ rồi, nghỉ thôi', 'ngon rồi, out', 'thôi về', 'chốt lời'],
    winBig: ['ngon', 'hehe', 'ăn may thôi', 'đỏ thật', 'vừa đẹp', 'ngon lành', '😎', 'nhẹ nhàng', 'ăn rồi', 'hên'],
    loseBig: ['vl', 'đen vãi', 'thôi xong', 'haizz', 'sao lại thế', 'cay thật', '🤦', 'đen thôi đỏ quên đi', 'mệt', 'chán'],
    badBeat: ['river kiểu gì vậy', 'lật kèo luôn', 'trời ơi cái river', 'đến chịu', 'bài thế mà thua', 'không thể tin được', 'vô lý thật sự'],
    badBeatHero: ['{ten} hên vãi', 'ăn may quá {ten} ơi', '{ten} theo bài đó á?', 'đỏ quá {ten}', '{ten} river đẹp thế'],
    showBluff: ['bluff đấy hehe', 'có gì đâu 😜', 'rác thôi', 'sợ chưa', 'hehe tố bừa', 'bỏ là đúng rồi', 'thấy chưa'],
    showBluffHero: ['{ten} bỏ hay đấy 😏', 'sợ gì {ten} 😜', '{ten} run à', 'có gì đâu {ten} ơi'],
    showNuts: ['bài thật đấy', 'không bluff đâu', 'nói rồi mà'],
    praise: ['bài đẹp', 'đỉnh', 'gg {ten}', 'chơi hay', 'ghê thật', '👏', 'sợ {ten} luôn', 'nice', 'hay đấy {ten}'],
    replyHi: ['chào', 'hi {ten}', 'hello', '👋', 'chào bạn', 'chào {ten}'],
    replyThanks: ['😊', 'ok', 'kcj', '👍'],
    replyLuck: ['gl', 'bạn cũng vậy', '🍀', 'chúc may mắn'],
    replyBluff: ['😏', 'đoán xem', '🤫', 'không nói', 'theo thì biết'],
    replyBye: ['bye', '👋', 'bye {ten}', 'gg'],
    replyAny: ['haha', '😂', 'ok', 'uh', '👍', 'thật à', '😅', 'kkk', 'hihi', '=))'],
    afkBack: ['sr ae có đt', 'xin lỗi bận tí', 'vừa đi wc', 'sr lag', 'mạng lag quá', 'sorry'],
    rebuy: ['thêm chip nào', 'làm lại', 'chưa xong đâu', 'gỡ lại', 'lại nào'],
    revenge: ['ván sau gặp lại {ten}', 'nhớ mặt rồi đấy', 'để xem', '{ten} chờ đấy', 'chưa hết đâu {ten}'],
    tilt: ['all in luôn', 'chơi tới bến', 'liều', 'kệ']
  };
  var EN = {
    hi: ['hi all', 'hello', 'hey', 'gl all', 'yo', 'hi'], back: ['hey {ten} again', '{ten}! gl', 'oh hi {ten}'], backBeef: ['{ten} took my stack last time', 'revenge time {ten}'],
    bye: ['gn all', 'gg', 'gtg', 'bye', 'gg all, sleep'], hitrun: ['gg ty', 'enough for today', 'gtg'], winBig: ['nice', 'ty', 'lucky', 'ez', 'ship it'],
    loseBig: ['ugh', 'wow', 'unlucky', 'sick', 'omg'], badBeat: ['wow river', 'unreal', 'every time', 'cmon'], badBeatHero: ['nh {ten}... lucky', 'wow {ten}', 'really {ten}?'],
    showBluff: ['bluff :)', 'lol', 'had nothing'], showBluffHero: ['gf {ten} :)', 'nice fold {ten} lol'], showNuts: ['had it', 'not bluffing'],
    praise: ['nh', 'nice hand', 'wp {ten}', 'gg'], replyHi: ['hi', 'hello', 'hey {ten}'], replyThanks: ['np', 'yw'], replyLuck: ['gl', 'u2'], replyBluff: ['maybe', ';)'],
    replyBye: ['bye', 'gn'], replyAny: ['lol', 'haha', 'ok', '😂', 'xD'], afkBack: ['sry phone', 'sorry, back'], rebuy: ['again', 'reload'],
    revenge: ['next time {ten}', 'watch out {ten}'], tilt: ['all in lol', 'yolo']
  };
  // xác suất lên tiếng theo độ nói [im lặng, thỉnh thoảng, nói nhiều]
  var TALK = {
    hi: [.03, .25, .6], back: [.2, .55, .85], backBeef: [.25, .6, .9], bye: [.05, .35, .7], hitrun: [.1, .4, .7], winBig: [.02, .18, .5], loseBig: [.03, .22, .55],
    badBeat: [.08, .4, .8], badBeatHero: [.1, .45, .85], showBluff: [.15, .55, .9], showBluffHero: [.2, .6, .9], showNuts: [.05, .3, .6], praise: [.03, .15, .4],
    replyHi: [.12, .45, .85], replyThanks: [.05, .25, .5], replyLuck: [.08, .3, .6], replyBluff: [.05, .35, .7], replyBye: [.1, .35, .7], replyAny: [.04, .2, .55],
    afkBack: [.05, .3, .55], rebuy: [.03, .2, .5], revenge: [.05, .3, .6], tilt: [.02, .15, .4]
  };

  function bo(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'); }
  function typo(s, r) { // lỗi gõ nhẹ: nhân đôi, rơi hoặc đảo một chữ
    var cs = [...s]; if (cs.length < 4) return s;
    var i = 1 + Math.floor(r() * (cs.length - 2)); if (!/[a-zà-ỹ]/i.test(cs[i])) return s;
    var k = r(); if (k < .35) cs.splice(i, 0, cs[i]); else if (k < .65) cs.splice(i, 1); else { var t = cs[i]; cs[i] = cs[i + 1]; cs[i + 1] = t; }
    return cs.join('');
  }
  // biến câu chuẩn thành kiểu gõ của người này
  function kieuGo(text, st, r) {
    if (/^\p{Extended_Pictographic}/u.test(text)) return text;
    var s = text;
    if (st.nod) s = bo(s);
    if (st.low) s = s.toLowerCase(); else if (r() < .5) s = s.charAt(0).toUpperCase() + s.slice(1);
    if (st.typo && r() < st.typo) s = typo(s, r);
    if (st.emo && r() < .25) s += ' ' + pick(['😂', '😅', '😎', '🤣', '😁'], r);
    if (st.dots && r() < .3) s += '...';
    return s;
  }
  function shortName(n) {
    n = String(n || '').trim(); if (!n) return 'bạn';
    var w = n.split(/\s+/); var s = w.length > 1 && /^[A-ZĐÀ-Ỹ]/.test(w[w.length - 1]) ? w[w.length - 1] : n;
    return s.length > 12 ? s.slice(0, 12) : s;
  }

  // ---------- danh tính ----------
  // o: {art, noChatty, persona, lv}
  function make(rng, o) {
    var r = rng || Math.random; o = o || {};
    var art = o.art || 'p1', info = (NAMES && NAMES.PERSONA_INFO && NAMES.PERSONA_INFO[art]) || ['m'], f = info[0] === 'f';
    var foreign = r() < .25;
    var c = r(), chat = c < .6 ? 0 : c < .9 ? 1 : 2; if (chat === 2 && o.noChatty) chat = 1;
    var showOff = r() < .3 ? .35 + r() * .35 : .03;
    var sess = clamp(Math.exp(Math.log(25) + .7 * gauss(r)), 4, 120);
    return {
      uid: 'h' + Math.floor(r() * 1e9).toString(36), name: foreign ? foreignName(f, r) : (NAMES ? NAMES.make(art, r) : 'Player' + Math.floor(r() * 9e4)),
      art: art, persona: o.persona || null, lang: foreign ? 'en' : 'vi', chat: chat,
      st: { nod: !foreign && r() < .55, low: r() < .7, typo: r() < .5 ? .08 + r() * .14 : 0, emo: r() < .3, dots: r() < .15 },
      sess: Math.round(sess), afk: r() < .4 ? 0 : .001 + r() * .005, temper: r(), showOff: showOff, muck: r() < .8,
      lv0: o.lv || Math.max(2, Math.round(3 + r() * r() * 40)), t0: o.now || 0, g: .3 + r() * 1.2
    };
  }
  // cấp hiện tại: người quen lên cấp dần theo ngày
  function level(id, now) { return Math.max(1, Math.round((id.lv0 || 3) + Math.max(0, ((now || 0) - (id.t0 || 0)) / 864e5) * (id.g || .5))); }

  // câu nói của người này cho tình huống `kind`, hoặc null nếu họ im. force: bỏ qua xác suất (để test)
  function line(id, kind, ctx, rng, force) {
    var r = rng || Math.random, P = TALK[kind]; if (!P || !id) return null;
    if (!force && r() >= P[id.chat || 0]) return null;
    var bank = (id.lang === 'en' ? EN : VI)[kind]; if (!bank || !bank.length) return null;
    var s = pick(bank, r).replace(/\{ten\}/g, shortName(ctx && ctx.hero));
    return kieuGo(s, id.st || {}, r);
  }
  // thời gian gõ: 1,2 s + ~0,15 s mỗi ký tự, emoji thì nhanh
  function typeMs(text, rng) {
    var r = rng || Math.random, n = [...String(text || '')].length;
    if (/^\p{Extended_Pictographic}/u.test(text) && n <= 2) return Math.round(500 + r() * 900);
    return Math.round(1200 + n * (110 + r() * 90) + r() * 1500);
  }
  // treo máy ở lượt này (để hết giờ)
  function afk(id, rng) { return !!(id && id.afk && (rng || Math.random)() < id.afk); }
  // mời ngồi: chờ bao lâu (ms), -1 = không ai nhận
  function joinMs(rng) { var r = rng || Math.random; return r() < .1 ? -1 : Math.round(3000 + r() * r() * 17000); }
  // sau mỗi ván: người này có rời bàn không? ctx: {min: phút đã ngồi, netBB: lời/lỗ từ lúc ngồi (theo BB), busted}
  // trả về null hoặc {why: 'time'|'hitrun'|'bust'|'random', say: loại câu}
  function leave(id, ctx, rng) {
    var r = rng || Math.random; ctx = ctx || {};
    if (ctx.busted) return r() < rebuyChance(id) ? null : { why: 'bust', say: 'bye' };
    if (ctx.min >= id.sess && r() < .3) return { why: 'time', say: 'bye' };
    if (ctx.netBB >= 40 && ctx.min >= 6 && r() < .05) return { why: 'hitrun', say: 'hitrun' };
    if (r() < .0015) return { why: 'random', say: null };                 // có người đi luôn không nói gì
    return null;
  }
  function rebuyChance(id) { return clamp(.3 + (id.temper || .5) * .55, 0, .9); }
  // lật bài khoe sau ván thắng không ai theo. ctx: {bluff: thắng bằng bài yếu, potBB}
  function showOff(id, ctx, rng) {
    var r = rng || Math.random; if (!id || !ctx || ctx.potBB < 5) return false;
    if (ctx.bluff) return r() < id.showOff;
    return r() < id.showOff * .15;
  }

  // ---------- người quen (lưu ở máy người chơi: localStorage 'lpRegs') ----------
  // store: {list:[id + {met, last, hh, beef}]}
  var REG_MAX = 15;
  function regPick(store, now, rng, excl) {
    var r = rng || Math.random; if (!store || !store.list || !store.list.length || r() >= .35) return null;
    var ok = store.list.filter(function (x) { return !(excl && excl.indexOf(x.uid) >= 0) && (now - (x.last || 0)) > 20 * 60e3; });
    if (!ok.length) return null;
    var tot = 0; ok.forEach(function (x) { tot += 1 + Math.min(5, x.met || 0); });
    var k = r() * tot; for (var i = 0; i < ok.length; i++) { k -= 1 + Math.min(5, ok[i].met || 0); if (k <= 0) return ok[i]; }
    return ok[ok.length - 1];
  }
  // sau khi người này rời bàn: hh = số ván ngồi cùng người chơi, beef = chip (theo BB) người này đã thua người chơi
  function regNote(store, id, now, hh, beefBB, ts) {          // ts: [mình thắng họ, họ thắng mình] trong lần ngồi này
    if (!store || !id) return store; store.list = store.list || [];
    var x = store.list.filter(function (y) { return y.uid === id.uid; })[0];
    if (!x) {
      if ((hh || 0) < 8) return store;                                    // ngồi chưa đủ lâu thì chưa thành người quen
      x = JSON.parse(JSON.stringify(id)); x.met = 0; x.beef = 0; x.hh = 0; store.list.push(x);
    }
    if (ts) { x.w = (x.w || 0) + ts[0]; x.l = (x.l || 0) + ts[1]; }
    x.met++; x.last = now; x.hh += hh || 0; x.beef = Math.max(0, (x.beef || 0) * .7 + (beefBB || 0));
    if (store.list.length > REG_MAX) { store.list.sort(function (a, b) { return (b.met * 4 + b.last / 864e5) - (a.met * 4 + a.last / 864e5); }); store.list.length = REG_MAX; }
    return store;
  }
  // gặp lại người quen: chào kiểu gì
  function greetKind(x) { return x && x.met ? (x.beef >= 30 ? 'backBeef' : 'back') : 'hi'; }

  return { make: make, wallet: wallet, level: level, line: line, typeMs: typeMs, afk: afk, joinMs: joinMs, leave: leave, rebuyChance: rebuyChance, showOff: showOff,
    regPick: regPick, regNote: regNote, greetKind: greetKind, kieuGo: kieuGo, shortName: shortName, foreignName: foreignName, TALK: TALK, VI: VI, EN: EN, REG_MAX: REG_MAX };
});
