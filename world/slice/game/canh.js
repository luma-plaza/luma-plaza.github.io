/* LUMA SLICE — sân khấu 3D: máy quay thẳng góc (1 đơn vị = 1px thiết kế, y hướng lên), nền quầy đá, vệt chém, nước quả, vết loang, tia sét, vòng nổ.
 * Chỉ vẽ; luật ở core/slice.js. Mọi hạt và vết lấy từ kho cố định. */
import * as THREE from 'three';

const cv = document.getElementById('cv'), Gfx = window.LumaGfx;
export const rd = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'});
rd.outputColorSpace = THREE.SRGBColorSpace; rd.toneMapping = THREE.NoToneMapping;
export const canh = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 450, 900, 0, 1, 6000); cam.position.z = 3000;
export const tam = {H: 900, k: 1};
const nen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({depthWrite: false})); nen.position.z = -2500; nen.renderOrder = -10; canh.add(nen);
export function khop() {
  const s = getComputedStyle(document.documentElement); tam.H = parseFloat(s.getPropertyValue('--sh')) || 900; tam.k = parseFloat(s.getPropertyValue('--k')) || 1;
  rd.setPixelRatio(Gfx ? Gfx.dpr(2) * tam.k : 1); rd.setSize(450, tam.H, false);
  cam.top = tam.H; cam.updateProjectionMatrix(); nen.scale.set(500, 1110, 1); nen.position.set(225, 530, -2500); if (nenCho) datNen();
}

/* ---------- ánh sáng: đèn vàng từ trên trái, viền lạnh bên phải; môi trường nhỏ để vỏ quả bóng ---------- */
canh.add(new THREE.HemisphereLight('#fff1d8', '#2a3a44', 1.25));
const den = new THREE.DirectionalLight('#ffe6b8', 2.6); den.position.set(-260, 520, 620); canh.add(den);
const vien = new THREE.DirectionalLight('#9fd6ff', 1.1); vien.position.set(420, 60, 180); canh.add(vien);
{ const s = new THREE.Scene(), o = (c, k, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color('#1a1713'); o('#ffe9c4', 7, -4, 6, 5, 4, 3); o('#ffd9a0', 3, 5, 3, 4, 2, 4); o('#88b7d8', 1.5, 6, -2, -3, 3, 5); o('#3a2a1c', 1, 0, -6, 0, 14, 14);
  const pm = new THREE.PMREMGenerator(rd); canh.environment = pm.fromScene(s, .03).texture; pm.dispose(); }

/* ---------- nền: đá đen ấm, quầng đèn ở giữa trên, tối dần ra mép ---------- */
let nenDa = null;
{ const c = document.createElement('canvas'); c.width = 512; c.height = 1136; const x = c.getContext('2d'); let h = 5; const r = () => (h = h * 16807 % 2147483647) / 2147483647;
  x.fillStyle = '#14191b'; x.fillRect(0, 0, 512, 1136);
  let g = x.createRadialGradient(256, 380, 20, 256, 470, 700); g.addColorStop(0, '#4b4336'); g.addColorStop(.35, '#2f2f2b'); g.addColorStop(.75, '#171d1f'); g.addColorStop(1, '#0a0e10'); x.fillStyle = g; x.fillRect(0, 0, 512, 1136);
  for (let i = 0; i < 9000; i++) { x.fillStyle = i % 3 ? 'rgba(0,0,0,.13)' : 'rgba(255,230,190,.045)'; const s = .6 + r() * 1.8; x.fillRect(r() * 512, r() * 1136, s, s); }
  x.lineCap = 'round'; for (let i = 0; i < 9; i++) { let X = r() * 512, Y = r() * 1136, a = .6 + r() * .7; for (let k = 0; k < 46; k++) { const X2 = X + Math.cos(a) * 17, Y2 = Y + Math.sin(a) * 17; x.strokeStyle = 'rgba(232,206,156,' + (.02 + .05 * Math.sin(k / 46 * 3.14)) + ')'; x.lineWidth = .6 + r() * 2.2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke(); X = X2; Y = Y2; a += (r() - .5) * .5; } }
  g = x.createLinearGradient(0, 860, 0, 1136); g.addColorStop(0, 'rgba(4,6,8,0)'); g.addColorStop(1, 'rgba(4,6,8,.8)'); x.fillStyle = g; x.fillRect(0, 860, 512, 276);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; nen.material.map = t;
  /* hình đá thật về thì thay; tranh vẽ tay ở trên giữ chỗ lúc chờ và khi không tải được */ new THREE.TextureLoader().load('img/nen.webp', a => { a.colorSpace = THREE.SRGBColorSpace; nenDa = a; nen.material.map = a; nen.material.needsUpdate = true; t.dispose(); datNen(); }); nenDa = t; }
/* màn chờ có cảnh riêng (quầy trái cây lúc hoàng hôn); vào ván trả lại nền đá để quả nổi rõ. Ảnh cắt giữa theo tỉ lệ tấm nền */
var nenCho = null;      // var: khop() có thể chạy trước dòng này
function datNen() { const cho = /(^| )(cho|hoc)-man( |$)/.test(document.body.className), m = cho && nenCho ? nenCho : nenDa;      /* tranh chờ neo mép trên màn hình */ nen.position.y = cho && nenCho ? tam.H - 555 + Math.max(0, 974 - tam.H) * .45 : 530; if (nen.material.map !== m) { nen.material.map = m; nen.material.needsUpdate = true; } }
new THREE.TextureLoader().load('img/nen-cho.webp?v=1', a => { a.colorSpace = THREE.SRGBColorSpace; const k = (500 / 1110) / (a.image.width / a.image.height); if (k < 1) { a.repeat.x = k; a.offset.x = (1 - k) / 2; } else { a.repeat.y = 1 / k; a.offset.y = (1 - 1 / k) / 2; } nenCho = a; datNen(); });
new MutationObserver(datNen).observe(document.body, {attributes: true, attributeFilter: ['class']});

/* ---------- dải sáng (vệt chém, nhát phụ, sét) ---------- */
export class Dai {
  constructor(n, mau, z = 900) {
    this.n = n; this.p = new Float32Array(n * 6); this.u = new Float32Array(n * 4); const idx = []; for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(this.u, 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx); g.setDrawRange(0, 0);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, uniforms: {mau: {value: new THREE.Color(mau)}, mo: {value: 1}},
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 v;uniform vec3 mau;uniform float mo;void main(){float d=abs(v.x*2.-1.);float loi=1.-smoothstep(.18,.42,d);float q=pow(1.-d,1.6);vec3 c=mix(mau,vec3(1.,.985,.93),loi);float a=max(loi,q*.8)*smoothstep(0.,.35,v.y)*mo;gl_FragColor=vec4(c,a);}'}));
    this.m.position.z = z; this.m.renderOrder = 50; this.m.frustumCulled = false; canh.add(this.m);
  }
  /* pts: [x, y, sức sống 0..1] từ đuôi tới mũi; rong: nửa bề rộng lớn nhất */
  ve(pts, rong, mo = 1) {
    const c = Math.min(pts.length, this.n), o = pts.length - c; if (c < 2) return this.an();
    for (let i = 0; i < c; i++) {
      const a = pts[o + Math.max(0, i - 1)], b = pts[o + Math.min(c - 1, i + 1)], p = pts[o + i]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1, s = p[2], w = rong * Math.sqrt(s) * (i > c - 4 ? .28 + .72 * (c - 1 - i) / 3 : 1); nx = nx / l * w; ny = ny / l * w;
      this.p.set([p[0] + nx, p[1] + ny, 0, p[0] - nx, p[1] - ny, 0], i * 6); this.u.set([0, s, 1, s], i * 4);
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.uv.needsUpdate = true; this.g.setDrawRange(0, (c - 1) * 6); this.m.material.uniforms.mo.value = mo; this.m.visible = true;
  }
  an() { this.m.visible = false; }
}
/* vệt ngắn tự tắt: nhát phụ, sét, đường cắt trên trùm */
const vetKho = [...Array(12)].map(() => ({d: new Dai(14, '#ffd36a', 880), t: 0, T: 1, w: 1, p: null})); let vi = 0;
export function vet(pts, mau, rong, T = .16) { const v = vetKho[vi++ % vetKho.length]; v.d.m.material.uniforms.mau.value.set(mau); v.t = v.T = T; v.w = rong; v.p = pts.length > 2 ? pts : [0, .25, .5, .75, 1].map(k => [pts[0][0] + (pts[1][0] - pts[0][0]) * k, pts[0][1] + (pts[1][1] - pts[0][1]) * k, .4 + .6 * k]); }

/* ---------- giọt nước quả ---------- */
const NG = 420, gp = new Float32Array(NG * 3), gc = new Float32Array(NG * 3), gs = new Float32Array(NG), gv = new Float32Array(NG * 2), gt = new Float32Array(NG), gT = new Float32Array(NG), g0 = new Float32Array(NG); let gi = 0;
const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gg.setAttribute('color', new THREE.BufferAttribute(gc, 3)); gg.setAttribute('s', new THREE.BufferAttribute(gs, 1));
const gm = new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, uniforms: {k: {value: 1}}, vertexShader: 'attribute vec3 color;attribute float s;varying vec3 c;uniform float k;void main(){c=color;gl_PointSize=s*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 c;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);if(d>.5)discard;float a=1.-smoothstep(.42,.5,d);float h=1.-smoothstep(.0,.16,length(p-vec2(-.14,-.16)));vec3 o=c*(1.05-.55*smoothstep(.1,.5,d))+h*.75;gl_FragColor=vec4(o,a*.95);}'});
const giot = new THREE.Points(gg, gm); giot.position.z = 700; giot.renderOrder = 40; giot.frustumCulled = false; canh.add(giot);
export function phun(x, y, c, n, goc, luc, toa = 1.1, to = 1) {
  n = Math.round(n * (Gfx ? Gfx.k() : 1));
  for (let k = 0; k < n; k++) { const i = gi++ % NG, a = goc + (Math.random() - .5) * 2 * toa * Math.random() + (Math.random() < .3 ? Math.PI : 0), v = luc * (.25 + Math.random()); gp.set([x + (Math.random() - .5) * 16, y + (Math.random() - .5) * 16, 0], i * 3); gv.set([Math.cos(a) * v, Math.sin(a) * v + 60], i * 2); const s = .75 + Math.random() * .45; gc.set([c.r * s, c.g * s, c.b * s], i * 3); g0[i] = (3 + Math.random() * Math.random() * 13) * to; gt[i] = gT[i] = .45 + Math.random() * .5; }
}

/* ---------- vết loang trên nền ---------- */
const tranhLoang = [0, 1, 2, 3].map(j => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let h = 31 + j * 77; const r = () => (h = h * 16807 % 2147483647) / 2147483647; x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 9;
  x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, d = 46 + Math.sin(a * 3 + j) * 9 + Math.sin(a * 7 + j * 2) * 7; x.lineTo(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); } x.fill();
  x.shadowBlur = 0; for (let i = 0; i < 16; i++) { const a = r() * 6.2832, d = r() * 40, s = 7 + r() * 17, X = 128 + Math.cos(a) * d, Y = 128 + Math.sin(a) * d, g = x.createRadialGradient(X, Y, 0, X, Y, s); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, s, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.shadowBlur = 5;
  for (let i = 0; i < 26; i++) { const a = r() * 6.2832, d = 50 + r() * 66, s = 2 + r() * 9 * (1 - (d - 50) / 90); x.beginPath(); x.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, s * 1.7, s, a, 0, 7); x.fill(); if (r() < .35) { x.lineWidth = s; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); x.lineTo(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.stroke(); } }
  return new THREE.CanvasTexture(c); });
const tranhChay = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = 'round'; for (const [X, dai, to] of [[38, 74, 5], [66, 112, 6.5], [92, 52, 4]]) { x.lineWidth = to; x.beginPath(); x.moveTo(X, 4); x.lineTo(X + 2, dai); x.stroke(); x.beginPath(); x.ellipse(X + 2, dai, to * .85, to * 1.15, 0, 0, 7); x.fill(); } return new THREE.CanvasTexture(c); })();
const mat1 = new THREE.PlaneGeometry(1, 1), loangKho = [...Array(18)].map((_, i) => { const m = new THREE.Mesh(mat1, new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, alphaMap: tranhLoang[i % 4], opacity: 0})); m.position.z = -2000 + i; m.renderOrder = -5; m.visible = false; canh.add(m); const d = new THREE.Mesh(mat1, new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, alphaMap: tranhChay, opacity: 0})); d.position.z = -2000 + i - .5; d.renderOrder = -5; d.visible = false; canh.add(d); return {m, d, t: 0}; }); let li = 0;
export function loang(x, y, c, r, goc) { const o = loangKho[li++ % loangKho.length]; o.t = 3.6; o.m.visible = true; o.m.material.color.copy(c).multiplyScalar(c.r + c.g + c.b > 1.9 ? .42 : .62); o.mo = c.r + c.g + c.b > 1.9 ? .2 : .62; /* nước trắng (dừa) thì dịu đi, khỏi thành mảng xám */ o.m.position.x = x; o.m.position.y = y; o.m.rotation.z = goc; o.r = r; o.m.scale.set(r * 4.6, r * 3.4, 1);
  o.d.visible = r >= 33; o.d.material.color.copy(o.m.material.color); o.d.position.x = x + (Math.random() - .5) * r; o.dai = r * (1.6 + Math.random()); o.d.scale.set(r * 1.7 * (Math.random() < .5 ? -1 : 1), 1, 1); o.d.position.y = y; o.tuoi = 0; }

/* ---------- vòng nổ, chớp ---------- */
const vongKho = [...Array(6)].map(() => { const m = new THREE.Mesh(mat1, new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, uniforms: {t: {value: 0}, c: {value: new THREE.Color()}}, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 v;uniform float t;uniform vec3 c;void main(){float d=length(v);float r=1.-pow(1.-t,3.);float w=.05+.2*(1.-t);float a=smoothstep(r-w,r,d)*(1.-smoothstep(r,r+.03,d));a+=(1.-smoothstep(0.,r*.8+.01,d))*.35*(1.-t);gl_FragColor=vec4(mix(c,vec3(1.),.35*(1.-t)),a*(1.-t));}'})); m.position.z = 850; m.renderOrder = 45; m.visible = false; canh.add(m); return {m, t: 0, T: 1}; }); let oi = 0;
export function vong(x, y, r, mau, T = .4) { const o = vongKho[oi++ % 6]; o.t = 0; o.T = T; o.m.visible = true; o.m.material.uniforms.c.value.set(mau); o.m.position.x = x; o.m.position.y = y; o.m.scale.set(r * 2.1, r * 2.1, 1); }

export function chayHat(dt, dtThat) {
  for (let i = 0; i < NG; i++) { if (gt[i] <= 0) { gs[i] = 0; continue; } gt[i] -= dt; gv[i * 2 + 1] -= 900 * dt; gp[i * 3] += gv[i * 2] * dt; gp[i * 3 + 1] += gv[i * 2 + 1] * dt; gs[i] = gt[i] > 0 ? g0[i] * Math.min(1, gt[i] / gT[i] * 2.2) : 0; }
  gg.attributes.position.needsUpdate = gg.attributes.s.needsUpdate = gg.attributes.color.needsUpdate = true; gm.uniforms.k.value = rd.getPixelRatio();
  let day = 0; for (const o of loangKho) if (o.t > 0) day++; const mau = day > 8 ? 1 + (day - 8) * .18 : 1;      // sân đông thì vệt cũ tan nhanh hơn
  for (const o of loangKho) if (o.t > 0) { o.t -= dt * mau; o.m.material.opacity = Math.max(0, Math.min(1, o.t / 2.4)) * o.mo; o.m.position.y -= dt * 5; if (o.d.visible) { o.tuoi += dt; const h = Math.max(1, o.dai * (1 - Math.exp(-1.6 * o.tuoi))); o.d.scale.y = h; o.d.position.y = o.m.position.y - h / 2; o.d.material.opacity = o.m.material.opacity * .6; } if (o.t <= 0) o.m.visible = o.d.visible = false; }
  for (const o of vongKho) if (o.m.visible) { o.t += dtThat; o.m.material.uniforms.t.value = Math.min(1, o.t / o.T); if (o.t >= o.T) o.m.visible = false; }
  for (const v of vetKho) { if (v.t <= 0) { v.d.an(); continue; } v.t -= dtThat; v.d.ve(v.p, v.w, Math.max(0, v.t / v.T)); }
}
export function donSan() { gt.fill(0); for (const o of loangKho) { o.t = 0; o.m.visible = o.d.visible = false; } for (const v of vetKho) v.t = 0; }
khop(); addEventListener('resize', () => setTimeout(khop, 30)); if (Gfx) Gfx.on(khop);
