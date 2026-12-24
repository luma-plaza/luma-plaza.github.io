#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Dựng ảnh nhỏ Ánh bạc và Pha lê của 8 loài cá Reef từ chính bộ vẽ 3D, để màu trong danh sách, sách cá, đơn hàng giống hệt con cá trong bể.
   Chạy: node tools/lam-mau-ca.js   → fish/sprites/<loài>-silver.webp, <loài>-crystal.webp (216×156). Đổi chất liệu trong ca3d.js thì chạy lại. */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const G = path.join(__dirname, '..'), tam = fs.mkdtempSync(path.join(os.tmpdir(), 'mau-ca-'));
const MA = `(async()=>{const ra={};for(const s of Object.keys(REEF_HINH))for(const v of ['silver','crystal']){
 const c=document.createElement('canvas');c.width=864;c.height=624;const R=ReefFish(c),f=ReefFish.newFish({sp:s,v,seed:2,z:1,x:216,y:156,px:0,yaw:.12});
 for(let i=0;i<100&&!R.ready(s,v);i++)await new Promise(r=>setTimeout(r,50));
 for(let i=0;i<40;i++)ReefFish.pose(f,.03,{want:1,speed:46,size:110,tilt:0,pct:1,calm:true});
 f.yaw=.12;f.x=216;f.y=156;f.px=432*(s==='angel'||s==='discus'?.56:s==='goldfish'||s==='betta'?.68:.8);R.draw([f],432,312,{time:20,light:1,rich:1});
 const o=document.createElement('canvas');o.width=216;o.height=156;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,216,156);ra[s+'-'+v]=o.toDataURL('image/webp',.9);R.free()}return JSON.stringify(ra)})()`;
const log = execFileSync(process.execPath, [path.join(__dirname, 'xem-reef.js'), tam, 'thu', '?vao=be', MA, '100'], { cwd: G, maxBuffer: 1 << 26, timeout: 100000 }).toString();
const anh = JSON.parse(log.split('\n').find(d => d.startsWith('{')));
for (const k in anh) fs.writeFileSync(DUONG.join('fish/sprites', k + '.webp'), Buffer.from(anh[k].split(',')[1], 'base64'));
console.log('đã dựng', Object.keys(anh).length, 'ảnh');
