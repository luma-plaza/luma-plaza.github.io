#!/usr/bin/env node
/* Máy tự câu ở bến: node pho/tools/mo-phong-cau.js [phút mỗi mức] → Vàng/phút, cá/phút, tỉ lệ sổng theo ba mức tay. Dùng khi đổi số liệu core/cau.js. */
const C = require('../core/cau.js'), PHUT = +process.argv[2] || 400;
const TAY = { 'người mới': { phan: .42, nham: 1, xa: .5 }, 'quen tay': { phan: .28, nham: .5, xa: .7 }, 'giỏi': { phan: .18, nham: .15, xa: .95 } };
function chay(tay, phut, hat = 5) { const g = C.tao(hat), may = C.mayCau(g, tay); let luu = C.docLuu(), vang = 0, ca = 0, hong = 0, t = 0; const ly = {}; while (t < phut * 60) { may(1 / 60); for (const v of g.buoc(1 / 60)) { if (v === 'duoc') { const r = C.cong(Object.assign(luu, { goldToday: 0 }), g.ca, 'x'); luu = r.luu; vang += r.vang; ca++; } if (/^(dut|tuot|hut)$/.test(v)) { hong++; ly[v] = (ly[v] || 0) + 1; } } t += 1 / 60; } return { vang: vang / phut, ca: ca / phut, song: hong / (hong + ca), ly, luu }; }
module.exports = { chay, TAY };
if (require.main === module) for (const [ten, t] of Object.entries(TAY)) { const r = chay(t, PHUT); console.log(ten.padEnd(10), r.vang.toFixed(2) + ' Vàng/phút', r.ca.toFixed(2) + ' cá/phút', 'sổng ' + (r.song * 100).toFixed(0) + '%', 'hết trần sau ' + (C.TRAN / r.vang).toFixed(0) + ' phút', JSON.stringify(r.ly), Object.entries(r.luu.so).map(([k, v]) => k + ':' + v.n).join(' ')); }
