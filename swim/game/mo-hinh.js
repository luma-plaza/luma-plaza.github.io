/* LUMA SWIM — kho hình dựng bằng Blender (models/the-gioi.glb, script tools/blender/build_swim2.py; phần biển sâu models/bien-sau.glb, build_swim3.py, nạp ngầm sau) và vật liệu chung. Sơ đồ các tệp ở đầu swim.js.
   Mọi thứ vẽ bằng InstancedMesh: mỗi loại một lệnh vẽ. Chưa nạp xong hoặc nạp lỗi thì dùng khối tạm cùng cỡ. */
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/addons/loaders/GLTFLoader.js';
import { N, nuoc, them } from 'swim/nuoc';

/* sửa mã vẽ: 'dua' = rong đung đưa, 'phat' = chỗ phát sáng (cả hai đọc kênh A của màu đỉnh, ghi dạng 1-a); 'cat' = bỏ phần nằm trên con đường kia ở góc cua */
const DUA = m => them(m, 'dua', sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  { float w = 1. - color.a; w *= w; transformed.x += sin(uNT * 1.5 + position.z * .8 + position.y * .9) * w * .42; transformed.z += cos(uNT * 1.1 + position.x * .7 + position.y * .6) * w * .28; }`); sh.uniforms.uNT = N.uNT; });
const PHAT = (m, k = 1) => them(m, 'phat' + k, sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float g = 1. - vColor.a; outgoingLight += diffuseColor.rgb * g * (${(k * .85).toFixed(2)} + ${(k * .3).toFixed(2)} * sin(uNT * 1.7 + vNP.x * 1.3 + vNP.z * .5)); }\n#include <opaque_fragment>`); });
const CAT = m => them(m, 'cat', sh => {
  sh.vertexShader = 'attribute vec3 aDai; varying float vDai;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  { vec4 pc = instanceMatrix * vec4(transformed, 1.0); vDai = dot(aDai.xy, aDai.xy) < .1 ? 99. : abs(dot(aDai, vec3(pc.xz, 1.0))); }');
  sh.fragmentShader = 'varying float vDai;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (vDai < 3.5) discard;').replace('#include <opaque_fragment>', 'if (!gl_FrontFacing && vColor.a > .98) outgoingLight = outgoingLight * .3; \n#include <opaque_fragment>'); });
const nen = o => new THREE.MeshBasicMaterial(Object.assign({vertexColors: true, toneMapped: false}, o));
const VL = {
  vat: nuoc(nen(), {cau: .8, vien: .5}), da: nuoc(nen(), {cau: .5, vien: .75}), map: nuoc(nen(), {cau: .8, vien: .6}),
  ran: CAT(nuoc(DUA(nen({side: THREE.DoubleSide})), {cau: 1, vien: .3})), luu: CAT(nuoc(DUA(nen({side: THREE.DoubleSide})), {cau: .9, vien: .35})), hang: CAT(PHAT(nuoc(nen({side: THREE.DoubleSide}), {cau: .2, vien: .28}))),
  moc: nuoc(nen({side: THREE.DoubleSide}), {cau: .8, vien: .4}), mocHang: PHAT(nuoc(nen({side: THREE.DoubleSide}), {cau: .1, vien: .5}), .7),
  tau: CAT(PHAT(nuoc(nen({side: THREE.DoubleSide}), {cau: .7, vien: .22}), 1.2)), vuc: CAT(PHAT(nuoc(nen({side: THREE.DoubleSide}), {cau: .06, vien: .3}), 1.25)), mocTau: PHAT(nuoc(nen({side: THREE.DoubleSide}), {cau: .6, vien: .35}), 1.2),
  neo: nuoc(nen(), {cau: .8, vien: 1.15, mu: 2}), den: PHAT(nuoc(nen({side: THREE.DoubleSide}), {cau: .06, vien: 1, mu: 2}), 1.3), voi: nuoc(nen({side: THREE.DoubleSide}), {cau: 1, vien: .45}), vang: nuoc(nen({side: THREE.DoubleSide, color: 0xffc655, emissive: 0x7a4300}), {cau: 1.3, vien: 1.5, mu: 1.8}),
  sua: PHAT(nuoc(new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false, transparent: true, opacity: .95, side: THREE.DoubleSide, depthWrite: true}), {cau: .2, vien: 1.1, mu: 1.8}), .8)
};
VL.sua.forceSinglePass = true;
them(VL.sua, 'suab', sh => { sh.uniforms.uNT = N.uNT; sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  { float ph = instanceMatrix[3].z * .7 + instanceMatrix[3].x, b = sin(uNT * 3.4 + ph), v = smoothstep(1.05, 1.5, position.y), t = clamp((1.15 - position.y) / 1.1, 0., 1.); transformed.xz *= 1. + b * .13 * (1. - v) * (1. - t) ; transformed.y += b * .05 * v; transformed.x += sin(uNT * 2.6 + ph - t * 4.) * .17 * t * t; transformed.z += cos(uNT * 2.1 + ph - t * 3.) * .12 * t * t; }`); });
them(VL.map, 'mapb', sh => { sh.uniforms.uNT = N.uNT; sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { float k = clamp((position.z + 1.4) / 3.2, 0., 1.); transformed.x += sin(uNT * 9. - k * 4.) * .34 * k * k; }'); });
them(VL.voi, 'voib', sh => { sh.uniforms.uNT = N.uNT; sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { float k = clamp((position.z + 2.) / 9., 0., 1.); transformed.y += sin(uNT * 1.5 - position.z * .35) * (.12 + 1.5 * k * k) + sin(uNT * 1.5 + .8) * max(0., abs(position.x) - 1.7) * .32 * (1. - k); }'); });
VL.vang.color.setRGB(1.9, 1.12, .28);                       // đá xám nhân lên thành vàng
const luoiTex = (() => {                                      // mắt lưới hình thoi, sợi xoắn có nút
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.lineCap = 'round';
  for (const [w, m] of [[13, '#4d5a3a'], [8, '#d9e6bf'], [2.5, '#ffffff']]) { x.strokeStyle = m; x.lineWidth = w; for (let i = -n; i <= n * 2; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + n, n); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i - n, n); x.stroke(); } }
  x.fillStyle = '#eef6d8'; for (let i = 0; i <= n; i += 32) for (let j = 0; j <= n; j += 32) if ((i / 32 + j / 32) % 2 === 0) { x.beginPath(); x.arc(i, j, 7.5, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1.8); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
VL.luoi = them(nuoc(new THREE.MeshBasicMaterial({map: luoiTex, alphaTest: .35, side: THREE.DoubleSide, toneMapped: false}), {cau: .4, vien: 0}), 'luoib', sh => { sh.uniforms.uNT = N.uNT; sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.z += sin(uNT * 2.2 + position.y * 2.4 + position.x * 1.6) * .09 * sin(uv.x * 3.14159);'); });

/* khối tạm khi chưa có mô hình */
const tam = (g, h) => { const n = g.attributes.position.count, c = new Float32Array(n * 4), k = new THREE.Color(h); for (let i = 0; i < n; i++) c.set([k.r, k.g, k.b, 1], i * 4); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); return g; };
const hop = (w, h, d, m, y = h / 2) => tam(new THREE.BoxGeometry(w, h, d).translate(0, y, 0), m), rong = () => tam(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)).setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)), 0);
const MH = {san_ho: tam(new THREE.ConeGeometry(.8, 1.1, 9).translate(0, .55, 0), 0xff5a70), da: tam(new THREE.DodecahedronGeometry(1).scale(.85, 1.1, .8).translate(0, 1.1, 0), 0x3a5064), luoi_khung: hop(1.7, .16, .1, 0xe8d6a0, 1.2), luoi: new THREE.PlaneGeometry(1.6, 2).translate(0, 2.2, 0), sua: tam(new THREE.SphereGeometry(.6, 14, 10).translate(0, 1.3, 0), 0xc890ff), ca_map: hop(.8, .7, 3, 0x5b7a92, 1), sao: tam(new THREE.OctahedronGeometry(.55), 0xffc040), trai: tam(new THREE.SphereGeometry(.5, 12, 8, 0, 7, 1.57, 1.57), 0xd49bff), ca_con: tam(new THREE.ConeGeometry(.08, .45, 5).rotateX(-Math.PI / 2), 0xffffff), duoi_o: rong(), vach: hop(10, 3.6, 1.4, 0x55707c), lan_can: hop(.4, .4, 6, 0xc8b890, 0)};
for (const k of ['ran_a', 'ran_b', 'hang_a', 'hang_b', 'luu_a', 'luu_b', 'moc_ran', 'moc_hang', 'moc_luu', 'tau_a', 'tau_b', 'vuc_a', 'vuc_b', 'moc_tau', 'moc_vuc', 'ca_voi']) MH[k] = rong();
MH.mo_neo = hop(.9, 2.6, .3, 0x9a5a34, 1.6); MH.den_long = tam(new THREE.SphereGeometry(.75, 14, 10).translate(0, 1.1, 0), 0x6a5aa0);
const cho = [];
const khiCo = fn => { cho.push(fn); };                        // gọi lại khi mô hình thật về
// tệp nén (swim/tools/nen_glb.py) giữ vị trí dạng số nguyên + tỉ lệ ở nút: trả về mét thật một lần lúc nạp
function moNen(o) { const g = o.geometry, p = g.attributes.position, n = p.count, a = new Float32Array(n * 3), k = o.scale.x, t = o.position; for (let i = 0; i < n; i++) { a[i * 3] = p.getX(i) * k + t.x; a[i * 3 + 1] = p.getY(i) * k + t.y; a[i * 3 + 2] = p.getZ(i) * k + t.z; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.boundingBox = g.boundingSphere = null; return g; }
new GLTFLoader().load('models/the-gioi.glb', gl => { gl.scene.traverse(o => { if (o.isMesh) MH[o.name] = moNen(o); }); cho.forEach(f => f()); napSau(); }, undefined, e => { console.warn('Không nạp được mô hình, dùng khối tạm', e); napSau(); });
/* phần biển sâu (từ 1.200 m) nạp ngầm bằng bộ đếm riêng để màn chuyển cảnh không phải chờ nó */
const sauCo = []; let coSau = false; const khiSau = fn => coSau ? fn() : sauCo.push(fn);
function napSau() { new GLTFLoader(new THREE.LoadingManager()).load('models/bien-sau.glb', gl => { gl.scene.traverse(o => { if (o.isMesh) MH[o.name] = moNen(o); }); cho.forEach(f => f()); coSau = true; sauCo.forEach(f => f()); }, undefined, e => console.warn('Không nạp được phần biển sâu, dùng khối tạm', e)); }

/* một loại vật = một InstancedMesh; mỗi khung: xoa() rồi dat(ma trận) cho từng cái, xong() */
class Dan {
  constructor(cha, ten, vl, max, {dai = false, ro = 0} = {}) {
    this.ten = ten; this.im = new THREE.InstancedMesh(MH[ten], vl, max); this.im.frustumCulled = false; this.im.count = 0; this.im.renderOrder = ro; this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.max = max; this.n = 0; this.dai = dai; cha.add(this.im);
    if (dai) { this.a = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); this.a.setUsage(THREE.DynamicDrawUsage); }
    this.gan(); khiCo(() => this.gan());
  }
  gan() { let g = MH[this.ten]; if (g === this.goc) return; this.goc = g; if (this.dai) { g = g.clone(); g.setAttribute('aDai', this.a); } this.im.geometry = g; }
  xoa() { this.n = 0; }
  dat(m, d) { if (this.n >= this.max) return; this.im.setMatrixAt(this.n, m); if (this.dai) this.a.setXYZ(this.n, d ? d[0] : 0, d ? d[1] : 0, d ? d[2] : 0); this.n++; }
  xong() { this.im.count = this.n; this.im.visible = this.n > 0; this.im.instanceMatrix.needsUpdate = true; if (this.dai) this.a.needsUpdate = true; }
}
export { MH, VL, Dan, khiCo, khiSau };
