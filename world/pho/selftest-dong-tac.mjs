/* Kiểm xương và động tác nhân vật Phố LUMA (không cần trình duyệt). Chạy: node pho/selftest-dong-tac.mjs */
import { register, createRequire } from 'node:module'; import fs from 'node:fs';
const goc = new URL('../', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export const resolve=(s,c,n)=>s==='three'?{url:${JSON.stringify(goc.replace(/world\/$/, 'chung/') + 'vendor/three.module.min.js')},shortCircuit:true,format:'module'}:n(s,c);export const load=async(u,c,n)=>u.startsWith(${JSON.stringify(goc)})&&u.endsWith('.js')&&!u.includes('/core/')?{format:'module',shortCircuit:true,source:(await import('node:fs')).readFileSync(new URL(u))}:n(u,c);`));
globalThis.window = { PhoDi: createRequire(import.meta.url)('./core/di.js') }; const P = window.PhoDi;
const THREE = await import('three'), { taoKhung, taoDongTac, DAI } = await import('./game/dong-tac.js'), { XUONG } = await import('./game/xuong.js');
let hat = 7; Math.random = () => (hat = hat * 16807 % 2147483647) / 2147483647;
let dat = 0, hong = 0; const la = (ten, ok, them) => { ok ? dat++ : (hong++, console.log('HỎNG ' + ten + (them === undefined ? '' : ' → ' + them))); };

/* tệp hình khớp với bộ xương */
for (const f of fs.readdirSync(new URL('nguoi/', import.meta.url)).filter(f => f.endsWith('.bin'))) {
  const b = fs.readFileSync(new URL('nguoi/' + f, import.meta.url)), l = b.readUInt32LE(0), dau = b.subarray(4, 4 + l).toString(); let m = null; try { m = JSON.parse(dau); } catch { /* */ }
  la(f + ' đọc được', !!m); if (!m) continue; const n = m.n, o0 = b.length - m.t * 3 * 2 - n * 8, si = b.subarray(o0, o0 + n * 4), w = b.subarray(o0 + n * 4, o0 + n * 8); let lon = 0, lech = 0;
  for (let i = 0; i < n * 4; i++) if (w[i]) lon = Math.max(lon, si[i]); for (let i = 0; i < n; i++) lech = Math.max(lech, Math.abs(w[i * 4] + w[i * 4 + 1] + w[i * 4 + 2] + w[i * 4 + 3] - 255)); la(f + ' chỉ số xương', lon < XUONG.length, lon); la(f + ' tổng trọng số', lech <= 3, lech);
}

const p = new THREE.Vector3(), dt = 1 / 60;
for (const nu of [false, true]) for (const vay of [false, true]) for (const v of [0, 1, P.DI, (P.DI + P.CHAY) / 2, P.CHAY]) {
  const nhom = new THREE.Group(), { B, ds } = taoKhung(); nhom.add(ds[0]); const tt = { nu, vay, dai: vay, chung: vay ? .1 : 0, duoi: nu }, d = taoDongTac(nhom, B, tt), ten = `${nu ? 'nữ' : 'nam'}${vay ? ' váy' : ''} v=${v.toFixed(1)}`; let buoc = 0, hongSo = 0, truot = 0, nTruot = 0, thap = 9, giat = 0, cu = null, cuQ = null, xg = ''; d.onBuoc = () => buoc++;
  for (let k = 0; k < 600; k++) {
    nhom.position.z -= v * dt; d.buoc(dt, v); nhom.updateMatrixWorld(true); for (const b of ds) if (!Number.isFinite(b.quaternion.x + b.quaternion.w + b.position.y)) hongSo++;
    const chan = ['T', 'P'].map(s => B['mui' + s].getWorldPosition(p).clone()); if (k > 120) {
      for (const c of chan) thap = Math.min(thap, c.y); if (cu) chan.forEach((c, i) => { if (c.y < .034 && cu[i].y < .034 && Math.abs(c.y - cu[i].y) < .003) { truot += Math.hypot(c.x - cu[i].x, c.z - cu[i].z) / dt; nTruot++; } });
      const q = ds.map(b => b.quaternion.clone()); if (cuQ) q.forEach((x, i) => { const g = x.angleTo(cuQ[i]); if (g > giat) { giat = g; xg = ds[i].name; } }); cuQ = q; } cu = chan;
  }
  la(ten + ': không có số hỏng', !hongSo); la(ten + ': mũi chân không chìm', thap > .008, thap); if (!v) la(ten + ': đứng thì bàn chân sát đất', cu.every(c => c.y < .030), cu.map(c => c.y.toFixed(3))); la(ten + ': chân trụ không trượt', nTruot > 20 && truot / nTruot < .12 + v * .09, (truot / nTruot).toFixed(3) + ' m/s, ' + nTruot + ' khung'); la(ten + ': không giật khớp', giat < (v > P.DI + .1 ? .6 : .5), giat.toFixed(2) + ' ' + xg);
  la(ten + ': số tiếng bước', v < .5 ? buoc === 0 : buoc > 10 && buoc < 70, buoc);
}
for (const c of Object.keys(DAI)) { const nhom = new THREE.Group(), { B, ds } = taoKhung(); nhom.add(ds[0]); const d = taoDongTac(nhom, B, { nu: true }); for (let i = 0; i < 60; i++) d.buoc(dt, 0); d.lam(c); let giat = 0, q0 = null; for (let k = 0; k < (DAI[c] + 1) * 60; k++) { d.buoc(dt, 0); const q = ds.map(b => b.quaternion.clone()); if (q0) q.forEach((x, i) => { giat = Math.max(giat, x.angleTo(q0[i])); }); q0 = q; } la(c + ': tự hết', d.cu === null); la(c + ': vào ra mượt', giat < .3, giat.toFixed(2)); la(c + ': tay hạ xuống lại', Math.abs(B.vaiP.rotation.z) < .4, B.vaiP.rotation.z); }
console.log(`Động tác Phố LUMA: ${dat} đạt, ${hong} hỏng`); process.exit(hong ? 1 : 0);
