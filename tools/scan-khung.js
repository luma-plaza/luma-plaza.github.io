/* Quét phần tử đang "đóng khung" (nền, viền, kính mờ) để dọn theo chuẩn AAA không hộp.
 * Dùng: eval(await (await fetch('/tools/scan-khung.js',{cache:'reload'})).text())  -> chuỗi JSON {selector: số lượng} */
(()=>{const out={};document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<14||r.height<14)return;const cs=getComputedStyle(e);
if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return;
const m=cs.backgroundColor.match(/rgba?\(([^)]+)\)/);let a=0;if(m){const p=m[1].split(',').map(Number);a=p.length>3?p[3]:1}
const hasBg=a>0.04&&r.width<420&&!(r.width>380&&r.height>600);
const bw=parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=='none'&&!/rgba\(\d+, \d+, \d+, 0\)/.test(cs.borderTopColor);
const bf=cs.backdropFilter!=='none';
const bi=cs.backgroundImage!=='none'&&/gradient/.test(cs.backgroundImage)&&r.width<420&&r.height<120&&e.tagName!=='IMG';
if(hasBg||bw||bf||bi){const k=e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');out[k]=(out[k]||0)+1}});return JSON.stringify(out)})()
