/* LUMA SWIM — một lớp nước chung cho mọi vật: xa thì cong xuống và tan vào xanh, gợn nắng chạy trên lưng vật, viền sáng tách khỏi nền.
   Tệp này sửa bộ mã vẽ của three.js nên phải nạp trước mọi vật liệu. Luật ở core/swim.js; sơ đồ các tệp ở đầu swim.js. */
import * as THREE from 'three';

/* 1. Mặt biển cong nhẹ xuống phía xa (mọi vật liệu, không tốn thêm gì): che chân trời cứng và chỗ vật hiện ra */
const CONG = '.0021';
{ const a = 'gl_Position = projectionMatrix * mvPosition;', c = THREE.ShaderChunk;
  c.project_vertex = c.project_vertex.replace(a, '{ float dx = max(0., -mvPosition.z - 9.); mvPosition.xyz -= viewMatrix[1].xyz * dx * dx * ' + CONG + '; }\n' + a); }

/* 2. Ảnh gợn nắng lặp kín, tính một lần khi mở game */
const cauTex = (() => {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), TAU = Math.PI * 2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const px = i / N * TAU - 250, py = j / N * TAU - 250; let ix = px, iy = py, k = 1;
    for (let n = 0; n < 5; n++) {
      const t = 23 * (1 - 3.5 / (n + 1)), nx = px + Math.cos(t - ix) + Math.sin(t + iy), ny = py + Math.sin(t - iy) + Math.cos(t + ix); ix = nx; iy = ny;
      k += 1 / Math.hypot(px / (Math.sin(ix + t) / .005), py / (Math.cos(iy + t) / .005));
    }
    k = Math.pow(Math.abs(1.17 - Math.pow(k / 5, 1.4)), 8); const v = Math.min(255, k * 255), o = (j * N + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = v; im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
})();
const N = {tCau: {value: cauTex}, uInv: {value: new THREE.Matrix4()}, uNT: {value: 0}, uCauK: {value: 1}, uCauM: {value: new THREE.Color(1, .97, .8)}, uVien: {value: new THREE.Color(0x8fe9ff)}, uTat: {value: 1}};

/* 3. nuoc(vật liệu, {cau, vien}): thêm gợn nắng và viền sáng. key phân biệt các bản dịch mã khác nhau */
let dem = 0;
function them(mat, key, fn) {                                 // nối thêm một bước sửa mã vẽ mà không mất bước trước
  const cu = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile') ? mat.onBeforeCompile : null, k0 = cu ? mat.customProgramCacheKey() : '';
  mat.onBeforeCompile = (sh, r) => { if (cu) cu.call(mat, sh, r); fn(sh, r); }; const k = k0 + '|' + (key || 'r' + dem++); mat.customProgramCacheKey = () => k; return mat;
}
function nuoc(mat, o = {}) {
  const cau = (o.cau ?? 1).toFixed(2), vien = (o.vien ?? .5).toFixed(2), mu = (o.mu ?? 3).toFixed(1);
  return them(mat, 'nuoc' + cau + vien + mu, sh => {
    Object.assign(sh.uniforms, N);
    sh.vertexShader = 'uniform mat4 uInv; uniform float uNT; varying vec3 vNP, vNN, vNV;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 wp = vec4(transformed, 1.0); vec3 wn = normal;
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
      #endif
      wp = modelMatrix * wp; vNN = mat3(modelMatrix) * wn; vNV = cameraPosition - wp.xyz; vNP = (uInv * wp).xyz; }`);
    sh.fragmentShader = 'uniform sampler2D tCau; uniform float uNT, uCauK, uTat; uniform vec3 uCauM, uVien; varying vec3 vNP, vNN, vNV;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{
      vec3 nn = normalize(vNN); if (!gl_FrontFacing) nn = -nn;
      vec2 cp = vNP.xz * .155 + vNP.y * vec2(.05, .08);
      float ca = min(texture2D(tCau, cp + vec2(uNT * .021, uNT * .034)).r, texture2D(tCau, cp * 1.27 - vec2(uNT * .027, -uNT * .017) + .37).r);
      outgoingLight += diffuseColor.rgb * uCauM * ca * uCauK * ${cau} * 1.9 * clamp(nn.y * .75 + .3, 0., 1.);
      float vi = pow(1. - clamp(dot(nn, normalize(vNV)), 0., 1.), ${mu}); outgoingLight += uVien * vi * ${vien} * uTat;
    }
    #include <opaque_fragment>`);
  });
}

/* 4. Vòm nước: sáng ở mặt biển, chân trời đúng bằng màu nước xa nên không còn vạch cứng */
const vomU = {uXa: {value: new THREE.Color()}, uTren: {value: new THREE.Color()}, uNang: {value: new THREE.Color()}, uNT: N.uNT, tCau: N.tCau};
const vom = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), new THREE.ShaderMaterial({uniforms: vomU, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }',
  fragmentShader: `uniform vec3 uXa, uTren, uNang; uniform sampler2D tCau; uniform float uNT; varying vec3 vD;
    void main() { vec3 d = normalize(vD); float h = clamp(d.y, 0., 1.); vec3 c = mix(uXa, uTren, smoothstep(.02, .62, h));
      float s = max(0., dot(d, normalize(vec3(-.18, .62, -.76)))); c += uNang * (pow(s, 6.) * .28 + pow(s, 40.) * .35);
      if (h > .12) { vec2 p = d.xz / h * .32; float g = min(texture2D(tCau, p + uNT * .012).r, texture2D(tCau, p * 1.4 - uNT * .016).r); c += uNang * g * smoothstep(.2, .75, h) * .55; }
      gl_FragColor = vec4(c, 1.0); 
      #include <colorspace_fragment>
    }`}));
vom.frustumCulled = false; vom.renderOrder = -100;

function nuocStep(world, tt, dt) { N.uNT.value = tt; world.updateMatrixWorld(); N.uInv.value.copy(world.matrixWorld).invert(); }

export { N, nuoc, them, vom, vomU, nuocStep, cauTex };
