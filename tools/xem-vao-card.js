#!/usr/bin/env node
/* Chụp hoạt ảnh từ sảnh Plaza vào LUMA CARD (kit/scene.js) và sảnh Card sau khi vào. Chạy: node tools/xem-vao-card.js <thư-mục-ảnh> [rộng] */
const s = require('fs').readFileSync(__dirname + '/thu-card-3.js', 'utf8'), i = s.indexOf("    await cmd('Page.navigate'"), j = s.indexOf("  } catch (e) { ok(false");
const than = `
    await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (P + 1) + '/index.html?2d' });
    await doi("!!window.LumaScene", 'sảnh Plaza'); await nghi(2500);
    await js("localStorage.setItem('lpPrefs',JSON.stringify({calm:false}));1"); await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await js("LumaScene.go('/poker/index.html',{min:2600});1"); await nghi(250); await anh('vao-1'); await nghi(250); await anh('vao-kin');
    await doi("!!(window.G&&G.api&&G.api.ART&&G.api.ART.logo)", 'sang Card'); await nghi(2500); await anh('vao-sanh');
    ok(await js("document.title==='LUMA CARD'&&!/LUMA POKER/.test(document.documentElement.innerText)"), 'không còn chữ LUMA POKER ở sảnh Card');
`;
new Function('require', '__dirname', 'process', s.slice(s.indexOf('const LANG'), i) + than + s.slice(j))(require, __dirname, process);
