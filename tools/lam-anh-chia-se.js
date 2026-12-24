#!/usr/bin/env node
const DUONG = require('./duong.js');   // tệp của trang nằm ở world/, card/, chung/
/* Dựng ảnh xem trước khi gửi link (img/chia-se.jpg, 1200×630) từ hình có sẵn của Plaza.
   Chạy: node tools/lam-anh-chia-se.js. Đổi ảnh thì tăng ?v= ở các thẻ og:image, vì Zalo và Facebook nhớ ảnh cũ theo địa chỉ. */
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), url = require('url'), cs = require('./cua-so.js');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const GOC = path.join(__dirname, '..'), dir = cs.dir('lpchiase-'), g = p => url.pathToFileURL(DUONG.join(p)).href;
const GAME = [['reef', 'Nuôi cá'], ['blocks', 'Xếp hình'], ['swim', 'Bơi'], ['bonbon', 'Ghép kẹo'], ['roe', 'Bắn trứng cá'], ['slice', 'Chém quả']];
fs.writeFileSync(path.join(dir, 'a.html'), `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:B;src:url(${g('fonts/bevietnam-Bold.woff2')})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:B;color:#fff3d6;text-align:center;background:#0b0614}
.n{position:absolute;inset:0;background:url(${g('img/pho-dem.webp')}) 50% 57%/1200px auto}
.t{position:absolute;inset:0;background:radial-gradient(75% 80% at 50% 46%,rgba(10,4,22,.86),rgba(10,4,22,.62) 62%,rgba(10,4,22,.2)),linear-gradient(0deg,rgba(10,4,22,.8),transparent 45%)}
.i{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.l{width:760px;filter:drop-shadow(0 6px 18px #000)}.g{display:flex;gap:10px;margin:44px 0 40px}.g div{width:152px;font-size:23px;line-height:1.2;text-shadow:0 2px 8px #000}.g img{display:block;width:122px;margin:0 auto 14px;filter:drop-shadow(0 6px 14px #000)}
p{font-size:34px;line-height:1.3;color:#ffd98a;text-shadow:0 2px 10px #000}</style><div class="n"></div><div class="t"></div>
<div class="i"><img class="l" src="${g('img/logo-world.webp')}"><div class="g">${GAME.map(x => `<div><img src="${g('img/game-' + x[0] + '.webp')}">${x[1]}</div>`).join('')}</div><p>Mở link là chơi, miễn phí</p></div>`);
const png = path.join(dir, 'a.png');
spawnSync(CHROME, ['--headless=new', '--user-data-dir=' + path.join(dir, 'h'), '--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', '--virtual-time-budget=4000', '--screenshot=' + png, url.pathToFileURL(path.join(dir, 'a.html')).href], { stdio: 'ignore', timeout: 60000 });
const r = spawnSync('python', ['-c', 'import sys;from PIL import Image;m=Image.open(sys.argv[1]).convert("RGB");assert m.size==(1200,630),m.size;m.save(sys.argv[2],quality=86,optimize=True,progressive=True)', png, DUONG.join('img/chia-se.jpg')], { stdio: 'inherit' });
if (r.status) process.exit(1); console.log('img/chia-se.jpg', Math.round(fs.statSync(DUONG.join('img/chia-se.jpg')).size / 1024) + ' KB');
