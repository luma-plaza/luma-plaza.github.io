/* Kiểm dữ liệu và bản đồ căn hộ. Chạy: node pho/selftest-nha.js */
const P = require('./core/di.js'), N = require('./core/nha.js'); let dat = 0, hong = 0;
const la = (ten, ok, them) => { ok ? dat++ : (hong++, console.log('HỎNG ' + ten + (them === undefined ? '' : ' → ' + JSON.stringify(them)))); };

la('đủ 8 ô đúng thứ tự', N.O.map(o => o.id).join() === 'sofa,ban,giuong,den,tham,tranh,cay,goc');
for (const o of N.O) la('ô ' + o.id + ' đủ tên, chỗ, hướng', o.ten && [o.x, o.z, o.h].every(Number.isFinite));
la('24 món', N.MON.length === 24, N.MON.length);
la('id không trùng', new Set(N.MON.map(m => m.id)).size === N.MON.length);
for (const m of N.MON) la('id không dấu ' + m.id, /^[a-z0-9-]+$/.test(m.id));
for (const o of N.O) {
  const ds = N.MON.filter(m => m.o === o.id); la('mỗi ô 3 món ' + o.id, ds.length === 3);
  const [a, b, c] = ds.map(m => m.gia);
  la('giá ô ' + o.id, a === 0 && b >= 40 && b <= 120 && c >= 180 && c <= 400, [a, b, c]);
  for (const m of ds) la('tên gọn ' + m.id, m.ten.length >= 3 && m.ten.length <= 22, m.ten);
}

const md = N.macDinh();
la('mặc định đủ ô, toàn món giá 0', N.O.every(o => N.MON.find(m => m.id === md[o.id] && m.o === o.id && m.gia === 0)));
for (const x of [null, undefined, 5, 'abc', [], {}]) la('don dữ liệu hỏng ' + JSON.stringify(x), JSON.stringify(N.don(x)) === JSON.stringify(md));
{ const g = { sofa: 'sofa-hoang', ban: 'sofa-vai', den: 7, la: 'x' }, r = N.don(g);
  la('don giữ món đúng ô', r.sofa === 'sofa-hoang'); la('don bỏ món sai ô', r.ban === md.ban && r.den === md.den); la('don bỏ khóa lạ', !('la' in r)); la('don không sửa bản gốc', g.ban === 'sofa-vai'); }

const thu = (ten, chon) => {
  const B = N.ban(chon), V = B.vao;
  la(ten + ': chỗ vào không vướng', P.trong(V.x, V.z, P.R, B));
  la(ten + ': vào nhà không bị tính là ra ngay', !(Math.abs(V.x) < B.cua.x && V.z > B.cua.z) && V.h === 0);
  la(ten + ': tới được cửa ra', !!P.duong(V.x, V.z, 0, B.cua.z + .08, B) && P.trong(0, B.cua.z + .08, P.R, B));
  for (const n of B.noi) {
    la(ten + ': chỗ đứng trước ' + n.id + ' không vướng', P.trong(n.dung[0], n.dung[1], P.R, B), n.dung);
    const d = P.duong(V.x, V.z, n.dung[0], n.dung[1], B); if (!d) { la(ten + ': có đường tới ' + n.id, false); continue; }
    const ng = { x: V.x, z: V.z, h: 0, vx: 0, vz: 0 }, lo = { duong: d, i: 0, nhanh: .5 };
    for (let i = 0; i < 900 && !lo.xong; i++) P.buoc(ng, P.theo(ng, lo), 1 / 60, B);
    la(ten + ': đi tới được ' + n.id, Math.hypot(ng.x - n.dung[0], ng.z - n.dung[1]) < .2, [ng.x, ng.z]);
    la(ten + ': đứng ở ' + n.id + ' thì gần đồ', Math.hypot(n.dung[0] - n.x, n.dung[1] - n.z) < 1.8);
  }
  for (const b of B.hop) la(ten + ': khối không chắn camera', Math.min(b[2] - b[0], b[3] - b[1]) < 1, b);
};
thu('mặc định', md);
for (const m of N.MON) thu(m.id, { ...md, [m.o]: m.id });
{ const B = N.ban(md);
  for (const o of N.O) { const chan = o.id !== 'tham' && o.id !== 'tranh'; la((chan ? 'đồ chắn đường: ' : 'đi qua được: ') + o.id, chan ? !P.trong(o.x, o.z, .05, B) : true); }
  la('thảm không có vật cản riêng', !N.O.find(o => o.id === 'tham').rong && !N.O.find(o => o.id === 'tham').tron); }

console.log(dat + ' đạt, ' + hong + ' hỏng'); process.exit(hong ? 1 : 0);
