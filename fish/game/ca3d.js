/* Cá 3D của Reef (WebGL). Thân là ống tròn dựng từ đường viền tranh, uốn theo xương sống 24 đốt; vây là tấm mỏng trễ theo thân.
   Tranh và lưới: tools/lam_ca3d.py. Dùng:
     const R = ReefFish(canvas, {onReady});  R.has(loài);  R.pose(con, dt, vào);  R.draw(danh sách con, rộng, cao, {light, calm});  R.free();
   "con" là một object giữ trạng thái chuyển động của riêng nó (góc quay, nhịp vẫy, độ đói…), xem newFish(). */
(function () {
  'use strict';
  const N = 24, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const VI = {normal: 0, silver: 1, crystal: 2, gold: 3, rainbow: 4}, SHEET = {silver: 'normal', crystal: 'normal'};

  // Dáng bơi từng loài: nhip (nhịp vẫy), bien (biên độ), song (số sóng trên thân), mem (vây mềm), cheo (vây đôi quạt nhanh), lech (chếch về người xem)
  const TINH = {
    koi: {nhip: 1, bien: 1, song: 5.2, mem: 1, cheo: 1, lech: .30}, guppy: {nhip: 1.55, bien: .85, song: 4.4, mem: 1.5, cheo: 1.8, lech: .34},
    goldfish: {nhip: .82, bien: 1.05, song: 4.6, mem: 1.7, cheo: 1.2, lech: .36}, neon: {nhip: 1.9, bien: .72, song: 5.6, mem: .7, cheo: 1.8, lech: .26},
    betta: {nhip: .62, bien: .8, song: 4.6, mem: 2.5, cheo: 1.5, lech: .30}, angel: {nhip: .7, bien: .42, song: 3.6, mem: 1.3, cheo: 1.1, lech: .42},
    discus: {nhip: .72, bien: .40, song: 3.4, mem: .9, cheo: 1.6, lech: .46}, arowana: {nhip: .78, bien: 1.2, song: 6.6, mem: .9, cheo: .7, lech: .24}
  };

  /* Cá cảnh theo tuổi, t = phần đời đã qua 0..1: Trẻ < .2, Sung sức < .65, Chín < .88, rồi Già. Bốn tuổi nối liền nhau, không nhảy bậc. */
  const KHONG = {vay: 1, ruc: 1, tram: 0, bac: 0}, em = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const tuoi = t => ({co: .8 + .2 * em(.02, .3, t) + .25 * em(.55, .75, t), vay: .92 + .26 * em(.12, .45, t) + .1 * em(.6, .8, t), ruc: .92 + .34 * em(.12, .35, t) - .16 * em(.65, .8, t) - .35 * em(.86, 1, t), tram: .75 * em(.6, .78, t) * (1 - .6 * em(.86, 1, t)), bac: .9 * em(.84, .99, t), nhanh: 1.3 - .35 * em(.1, .4, t) - .25 * em(.6, .8, t) - .3 * em(.86, 1, t)});

  const VERT = `
precision highp float;
attribute vec3 aP;      // x dọc thân tính từ mũi (0) tới chót đuôi (1), y lên, z dày; đơn vị = chiều dài cá
attribute vec3 aN;
attribute vec2 aUV;
attribute vec4 aF;      // loại (0 thân, 1 vây liền, 2 vây ngực, 3 vây bụng), khoảng cách tới gốc, bên (-1/1), độ mềm
uniform vec4 bone[25];  // x, z, cos, sin của từng đốt
uniform vec4 place;     // tâm (điểm ảnh), cỡ (điểm ảnh/chiều dài), bề rộng canvas
uniform vec4 pose;      // sin, cos góc ngóc đầu, sin góc nhìn từ trên, cao canvas
uniform vec4 beat;      // pha vẫy, biên độ, pha vây ngực, xòe vây
uniform vec4 form;      // bán kính mắt, mũi (uv x), y của miệng, độ mềm vây của loài
uniform vec4 tuoi;      // vây dài, độ rực, độ trầm, độ bạc (cá cảnh theo tuổi)
uniform vec4 life;      // lớn 0..1, há miệng, no bụng, z của cá
varying vec2 uv; varying vec3 nor, loc; varying float kind, rim;
void main(){
  vec3 p = aP, n = aN; float g = life.x;
  // cá con: thân ngắn, đầu to, vây nhỏ
  float body = smoothstep(.12,.42,p.x);
  if (aF.x > .5 && aF.x < 1.5) p.y *= mix(.86,1.,g);
  if (aF.x > .5 && aF.x < 1.5) { p.y *= 1.+(tuoi.x-1.)*aF.w*1.2; p.x += smoothstep(.6,.8,p.x)*aF.w*(tuoi.x-1.)*.34; }
  p.y *= mix(mix(1.24,.90,body),1.,g);
  p.z *= mix(mix(1.26,.95,body),1.,g);
  p.x = p.x < .28 ? p.x*mix(1.16,1.,g) : .28*mix(1.16,1.,g)+(p.x-.28)*mix(.72,1.,g);
  // bụng căng khi vừa ăn
  float belly = exp(-pow((aP.x-.40)/.13,2.))*life.z;
  if (aF.x < .5) { p.y *= 1.+belly*(p.y<0. ? .16 : .02); p.z *= 1.+belly*.2; }
  // hàm dưới mở ra
  float jaw = smoothstep(.085,.0,aP.x)*life.y;
  p.y -= jaw*(aP.y < form.z ? .034 : -.010); p.x -= jaw*.012;
  float side = aF.z;
  if (aF.x > 1.5) {
    float paddle = aF.x < 2.5 ? .55+.42*sin(beat.z-aF.y*7.) : .34+.16*sin(beat.z*.6+1.-aF.y*6.);
    paddle *= mix(.75,1.15,beat.w);
    float d = aF.y*tuoi.x;
    p.z += side*d*sin(paddle);
    p.y += d*.30*(1.-cos(paddle)) + d*.12*sin(beat.z-1.2);
    n = normalize(vec3(-.2,sin(paddle)*.8,side*cos(paddle)));
  }
  float s = clamp(p.x,0.,1.)*24., i = min(floor(s),23.), f = s-i;
  vec4 b = mix(bone[int(i)],bone[int(i)+1],f); b.zw = normalize(b.zw);
  // mép vây trễ hơn thân, càng xa gốc càng trễ
  if (aF.x > .5 && aF.x < 1.5) {
    float lag = aF.w*(.35+beat.y)*form.w;
    p.z += lag*(.085*sin(beat.x-p.x*5.2-abs(p.y)*9.)+.018*sin(beat.x*.5+p.y*30.));
  }
  vec3 q = vec3(b.x-p.z*b.w, p.y, b.y+p.z*b.z);
  vec3 m = vec3(n.x*b.z-n.z*b.w, n.y, n.x*b.w+n.z*b.z);
  // ngóc hay chúi đầu quanh tâm thân, theo hướng đầu đang quay
  vec2 fwd = bone[0].zw; float al = dot(q.xz,fwd), y0 = q.y;
  q.y = y0*pose.y+al*pose.x; q.xz += fwd*(al*(pose.y-1.)-y0*pose.x);
  float ma = dot(m.xz,fwd), my = m.y; m.y = my*pose.y+ma*pose.x; m.xz += fwd*(ma*(pose.y-1.)-my*pose.x);
  // nhìn hơi từ trên xuống để thấy lưng
  float c = sqrt(1.-pose.z*pose.z);
  float y = q.y*c-q.z*pose.z, z = q.z*c+q.y*pose.z;
  nor = vec3(m.x, m.y*c-m.z*pose.z, m.z*c+m.y*pose.z);
  float per = 1.+z*.30;
  vec2 px = place.xy+vec2(q.x,-y)*place.z*per;
  loc = vec3(px/place.w, z); uv = aUV; kind = aF.x; rim = aF.w;
  gl_Position = vec4(px.x/place.w*2.-1., 1.-px.y/pose.w*2., -z*.5, 1.);
}`;

  const FRAG = `
precision highp float;
uniform sampler2D img;
uniform vec4 tuoi;
uniform vec4 look;      // màu (0..4), lớn, đói, chớp sáng khi trưởng thành (0..1, <0 là tắt)
uniform vec4 form;
uniform vec3 tint, sun;   // màu theo giờ trong ngày, giống nước
uniform vec4 lamp;       // đèn đá: x, y (theo bề rộng canvas), sáng, đêm
uniform float ngoc;      // đã trưởng thành: viền ánh vàng
uniform vec4 env;       // thời gian, nắng, xa 0..1, đậm
uniform vec4 eye;       // tâm mắt (uv), phóng to, mức vẽ (1 đủ, 0 nhẹ)
varying vec2 uv; varying vec3 nor, loc; varying float kind, rim;
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float caustic(vec2 w, float time){
  vec2 p = mod(w*6.2832,6.2832)-250., i = p; float c = 1.;
  for (int n=0;n<3;n++) { float s = time*(1.-3.5/float(n+1));
    i = p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));
    c += 1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005))); }
  return clamp(pow(abs(1.17-pow(c/3.,1.4)),8.),0.,1.);
}
vec3 pal(float h){ return .56+.44*cos(6.2832*(h+vec3(0.,.33,.67))); }
void main(){
  vec2 t = uv; vec4 tx;
  bool than = kind < .5;
  if (than) { // mắt cá con to hơn
    vec2 d = (t-eye.xy)*vec2(2.,1.); float r = length(d);
    t = eye.xy+(t-eye.xy)*(1.-eye.z*smoothstep(form.x*2.9,form.x*1.1,r));
  }
  tx = texture2D(img,t);
  float a = than ? 1. : tx.a; if (a < .03) discard;
  vec3 col = tx.rgb/max(tx.a,.02);
  vec3 n = normalize(nor); if (!than && n.z < 0.) n = -n;
  float isEye = than ? smoothstep(form.x*1.12,form.x*.9,length((uv-eye.xy)*vec2(2.,1.))) : 0.;
  float lum = dot(col,vec3(.3,.55,.15));
  // vảy: ô so le theo tranh, mỗi vảy bắt sáng một góc riêng
  vec2 sc = uv*vec2(46.,34.); sc.x += .5*mod(floor(sc.y),2.); vec2 id = floor(sc);
  float khoi = than ? smoothstep(eye.x-form.x*1.6,eye.x-form.x*2.7,uv.x)*(1.-isEye) : 0.;
  vec2 fc = fract(sc)-.5; float glint = pow(max(0.,sin(hash(id)*6.28+n.x*7.+n.y*5.+env.x*.7)),14.)*khoi*smoothstep(.46,.05,length(fc*vec2(1.,1.15)))*smoothstep(.05,.45,lum);
  vec3 L = normalize(vec3(.18+.15*sin(env.x*.4),.86,.52)), V = vec3(0.,0.,1.), Hh = normalize(L+V);
  float dif = clamp(dot(n,L)*.5+.5,0.,1.), sp = pow(max(dot(n,Hh),0.),than ? 38. : 14.), fr = pow(1.-abs(n.z),2.4);
  float v = look.x;
  if (v > .5 && v < 1.5) { // ánh bạc: kim loại, phản chiếu trời sáng, đáy tối
    float m = smoothstep(-.35,.75,n.y+.35*(lum-.5));
    vec3 bac = mix(vec3(.52,.61,.72),vec3(1.05,1.07,1.09),m)*(.66+.55*lum);
    col = mix(bac,col,isEye*.9); sp *= 1.9; glint *= 1.3;
  } else if (v > 1.5 && v < 2.5) { // pha lê: trong, viền sáng
    vec3 pl = mix(vec3(.10,.50,.68),vec3(.78,1.,1.),pow(lum,1.1))*1.08+pal(n.x*.5+n.y*.6+uv.x)*.12;
    col = mix(pl,col,isEye*.9); a *= than ? mix(.62,1.,clamp(fr*1.6+isEye+lum*.35,0.,1.)) : .72; col += vec3(.45,.95,1.)*fr*.9; sp *= 2.2;
  } else if (v > 2.5 && v < 3.5) { // hoàng kim
    col = mix(col*vec3(1.05,.95,.72),col,isEye); col += vec3(.95,.62,.16)*pow(max(n.y,0.),2.)*.30*(1.-isEye); sp *= 2.; glint *= 2.6;
  } else if (v > 3.5) { // cầu vồng: đổi sắc theo góc bơi
    vec3 cv = pal(n.x*.55+n.y*.40+uv.x*1.1+env.x*.05)*(.62+.80*lum);
    col = mix(col,cv,(than ? .50 : .42)*(1.-isEye)); col += cv*fr*.5; sp *= 1.6; glint *= 1.8;
  }
  { float g0 = dot(col,vec3(.3,.55,.15)); col = max(vec3(0.),mix(vec3(g0),col,tuoi.y)); col = pow(col,vec3(1.+tuoi.z*.45));      // tuổi: rực, trầm, rồi bạc dần từ mép vây
    col = mix(col,vec3(g0*.55+.42)*vec3(.93,.97,1.03),tuoi.w*(than ? .5*(1.-isEye) : .35+.65*rim)); }
  vec3 bong = v > 2.5 && v < 3.5 ? vec3(1.,.86,.5) : vec3(.92,1.,1.);
  vec3 o = col*mix(vec3(.26,.44,.56),vec3(1.12,1.10,1.04),pow(dif,1.25));
  if (!than) o = mix(o,col*vec3(.98,1.04,1.04),.45);          // vây mỏng, nắng xuyên qua
  o += bong*sp*(than ? .42 : .16)*(1.-isEye*.5)+bong*glint*.34*env.y+bong*fr*.10;
  if (isEye > 0.) o += vec3(1.)*pow(max(dot(n,Hh),0.),120.)*isEye;
  // gợn nắng chạy trên lưng, cùng kiểu với vân nắng dưới cát
  if (eye.w > .5) { float c = caustic(loc.xy*1.9+vec2(loc.z*.4,env.x*.03),env.x*.55); o += (col*.75+.14)*c*env.y*smoothstep(.0,.75,n.y)*(than ? 1.5 : .5)*vec3(1.,.98,.80)*sun*(1.-lamp.w*.5); }
  // cá con nhạt màu; đói thì xỉn đi
  float gr = dot(o,vec3(.3,.55,.15));
  o = mix(o,vec3(1.,.97,.93)*(gr*.75+.34),(1.-look.y)*(v < .5 ? .40 : .14)*(1.-isEye));
  o = mix(o,vec3(gr)*vec3(.98,1.02,1.02)+.03,look.z*.30*(1.-isEye));
  // vệt sáng quét từ mũi tới đuôi lúc trưởng thành
  if (look.w >= 0.) { float w = (form.y-uv.x)-(look.w*1.15-.15); o += mix(bong,vec3(1.,.93,.70),.5)*exp(-w*w*160.)*1.5*(1.-look.w*.5); }
  // càng xa càng tan vào màu nước
  o = mix(o,vec3(.05,.33,.42)+.10*gr,env.z*.36);
  o *= mix(vec3(1.),tint,.66);
  if (lamp.w > .3 && v > 1.5) o += col*fr*lamp.w*.55;        // cá quý tự phát sáng nhẹ ban đêm
  if (lamp.z > 0.) { vec2 d = loc.xy-lamp.xy; o += col*vec3(1.,.68,.32)*exp(-dot(d,d)*11.)*lamp.z*(.35+1.1*lamp.w); }
  o += vec3(1.,.74,.28)*ngoc*(fr*.85+.07)*(.75+.25*sin(env.x*2.2));
  if (!than) a *= mix(.90,.74,rim*.6);
  a *= env.w;
  gl_FragColor = vec4(clamp(o,0.,1.)*a,a);
}`;

  const SV = 'attribute vec3 aP; uniform vec4 place, pose; varying vec2 q; void main(){ q=aP.xy; vec2 p=place.xy+aP.xy*vec2(place.z,place.z*pose.x); gl_Position=vec4(p.x/place.w*2.-1.,1.-p.y/pose.w*2.,0.,1.); }';
  const SF = 'precision mediump float; varying vec2 q; uniform vec4 env; void main(){ float a=1.-smoothstep(0.,1.,length(q)); a*=mix(a,1.,env.x*.6)*env.w; gl_FragColor=env.x>.5?vec4(vec3(1.,.80,.34)*a,a*.85):vec4(0.,.03*a,.06*a,a); }'; // env.x = 1: quầng vàng của cá bán được, 0: bóng dưới cát

  function line(pts, x) { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const a = pts[i - 1], b = pts[i], k = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return mix(a[1], b[1], k); }

  function mesh(h) {
    const v = [], tri = [], L = h.x1 - h.x0, xm = mix(h.top[0][0], h.top[h.top.length - 1][0], .46), cy = (line(h.top, xm) + line(h.bot, xm)) / 2, S = x => (h.x1 - x) / L, Y = y => (cy - y) / L;
    const put = (x, y, z, n, u, w, f) => (v.push(S(x), Y(y), z, n[0], n[1], n[2], u / h.w, w / h.h, f[0], f[1], f[2], f[3]), v.length / 12 - 1);
    // thân: vòng tròn dẹt quanh trục, mỗi bên lấy đúng một mặt tranh
    const bx0 = h.top[0][0], bx1 = h.top[h.top.length - 1][0], RX = 40, RT = 20, half = [];
    const smooth = (p, x) => (line(p, x - 9) + 2 * line(p, x) + line(p, x + 9)) / 4;
    for (let i = 0; i <= RX; i++) { const k = i / RX, x = mix(bx1, bx0, k < .3 ? k * k / .6 + k * .5 : k), t = smooth(h.top, x) + 1.2, b = smooth(h.bot, x) - 1.2; half.push([x, (t + b) / 2, Math.max(.5, (b - t) / 2)]); }
    const B = bx1 - bx0, thick = (x, r) => r * mix(h.day, Math.max(h.day, .5), clamp((x - bx1 + B * .28) / (B * .28), 0, 1)) * Math.min(1, Math.pow(clamp((x - bx0) / (B * .25), 0, 1), .7) * .85 + .15) * 1.03;
    for (let i = 0; i <= RX; i++) {
      const [x, y, r] = half[i], a = half[Math.max(0, i - 1)], b = half[Math.min(RX, i + 1)], sl = (b[2] - a[2]) / Math.max(1, a[0] - b[0]), tz = i === 0 ? r * .4 : thick(x, r);
      for (let j = 0; j <= RT; j++) {
        const w = j / RT * TAU, c = Math.cos(w), s = Math.sin(w), e = Math.sign(s) * Math.pow(Math.abs(s), .86);
        const ny = c / r, nz = s / tz, m = Math.hypot(ny, nz) || 1; let nx = clamp(-sl, -.2, .9); const q = Math.hypot(nx, 1);
        put(x, y - c * r, e * tz / L, [nx / q, ny / m / q, nz / m / q], x, y - c * r, [0, 0, 0, 0]);
      }
    }
    for (let i = 0; i < RX; i++) for (let j = 0; j < RT; j++) { const a = i * (RT + 1) + j, b = a + RT + 1; tri.push(a, b, a + 1, a + 1, b, b + 1); }
    const nBody = tri.length;
    // vây liền: đuôi, lưng, hậu môn, râu
    let far = 1; for (const [x, y] of h.cells) if (x > h.tail && x < bx1) far = Math.max(far, line(h.top, x) - y, y - line(h.bot, x));
    const seen = new Map(), o = h.cell, at = (x, y) => { const k = x + ',' + y; if (!seen.has(k)) {
      const cx = clamp(x, bx0, bx1), t = line(h.top, cx), b = line(h.bot, cx), d = x < h.tail ? Math.max((h.tail - x) / (h.tail - h.x0), Math.max(0, t - y, y - b) / far * .9) : x > bx1 - B * .1 ? .05 : Math.max(0, t - y, y - b) / far;
      seen.set(k, put(x, y, 0, [0, .25, .97], x, y, [1, 0, 0, clamp(d, 0, 1)])); } return seen.get(k); };
    for (const [x, y] of h.cells) { const a = at(x, y), b = at(x + o, y), c = at(x, y + o), d = at(x + o, y + o); tri.push(a, c, b, b, c, d); }
    // vây đôi, mỗi loại hai bên
    Object.keys(h.fins).forEach(n => { const k = n === 'nguc' ? 0 : 1, f = h.fins[n], [sx, sy, sw, sh] = f.src, [rx, ry] = f.root, G = 6, r = (line(h.bot, rx) - line(h.top, rx)) / 2, yc = (line(h.bot, rx) + line(h.top, rx)) / 2, dz = Math.sqrt(Math.max(.05, 1 - Math.pow((ry - yc) / r, 2))) * thick(rx, r) / L;
      for (const side of [-1, 1]) { const base = v.length / 12;
        for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const x = sx + sw * i / G, y = sy + sh * j / G, d = Math.hypot(x - rx, y - ry) / L; put(x, y, side * (dz * .93 + .002), [0, 0, side], f.at[0] + sw * i / G, f.at[1] + sh * j / G, [k + 2, d, side, clamp(d * 3, 0, 1)]); }
        for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = base + j * (G + 1) + i, b = a + G + 1; tri.push(a, b, a + 1, a + 1, b, b + 1); }
      } });
    return {v: new Float32Array(v), i: new Uint16Array(tri), nBody, n: tri.length, eye: [h.eye[0] / h.w, h.eye[1] / h.h], form: [h.mat / 512, h.x1 / h.w, (cy - h.mieng) / L]};
  }

  /* Trạng thái chuyển động của một con. Đầu vào mỗi khung (a): want (-1/1 hướng muốn bơi), speed (điểm ảnh/giây), size, tilt (độ, dương = chúi), pct, hungry */
  function newFish(o) { return Object.assign({yaw: 0, rate: 0, goal: 1, hold: 0, turn: 1, ph: Math.random() * 6, fin: Math.random() * 6, amp: .4, pitch: 0, mouth: 0, bite: 9, belly: 0, joy: 0, flash: -1, dull: 0, grow: 1, hist: [], bones: new Float32Array((N + 1) * 4), alpha: 1, z: .5, seed: Math.random() * 9}, o); }

  function pose(f, dt, a) {
    const t = f.t = (f.t || 0) + dt, T = TINH[f.sp] || TINH.koi;
    f.grow = a.pct === undefined ? 1 : clamp(a.pct, 0, 1);
    // đổi hướng: chỉ khi đã muốn quay đủ lâu; mỗi lần quay chọn đi qua phía người xem (thấy mặt) hoặc phía trong (thấy lưng)
    if (a.want && a.want !== f.goal) { f.hold += dt; if (f.hold > .16) { f.goal = a.want; f.hold = 0; f.turn = Math.random() < .68 ? 1 : -1; f.base = undefined; } } else f.hold = 0;
    if (f.base === undefined) { // bội chẵn của π = nhìn phải, lẻ = nhìn trái
      const n = Math.round(f.yaw / Math.PI), odd = Math.abs(n) % 2 === 1;
      f.base = ((f.goal < 0) === odd ? n : n + (odd ? -f.turn : f.turn)) * Math.PI;
    }
    // khi bơi thẳng vẫn chếch nhẹ về phía người xem, đổi chậm, để thấy thân tròn và nhịp đuôi
    const lean = (a.look ? (a.look === true ? .95 : a.look) : T.lech + .16 * Math.sin(t * .31 + f.seed)) * (Math.cos(f.base) > 0 ? 1 : -1);
    const w = a.calm ? 3.2 : 4.4, acc = (f.base + lean - f.yaw) * w * w - f.rate * 2 * w * .92;
    f.rate = clamp(f.rate + acc * dt, -5.2, 5.2); f.yaw += f.rate * dt;
    const sp = clamp(a.speed / Math.max(30, a.size) , 0, 2.2), turning = Math.min(1, Math.abs(f.rate) / 3);
    // quẫy rồi lướt: từng đợt quẫy mạnh, giữa các đợt gần như chỉ lướt
    const glide = .62 + .38 * Math.sin(t * 1.15 + f.seed * 3), amp = a.calm ? .16 : clamp(.16 + sp * .55 * glide + turning * .35 + f.joy * .7, .14, 1.15) * (1 - .35 * f.dull);
    f.amp += (amp - f.amp) * (1 - Math.exp(-dt * 4));
    f.ph += dt * (2.6 + 6.2 * f.amp + sp * 2.2 + f.joy * 9) * (1 + (1 - f.grow) * .7) * T.nhip; f.fin += dt * T.cheo * (2.2 + turning * 5 + (1 - Math.min(1, sp)) * 1.6);
    f.dull += ((a.hungry ? 1 : 0) - f.dull) * (1 - Math.exp(-dt * 1.4));
    f.joy = Math.max(0, f.joy - dt * .75); f.belly = Math.max(0, f.belly - dt * .11); if (f.flash >= 0 && (f.flash += dt / 1.25) > 1) f.flash = -1;
    // miệng: đớp nhanh khi ăn; đói thì ngáp chậm ở mặt nước
    f.bite += dt; const snap = f.bite < .62 ? Math.max(0, Math.sin(f.bite / .62 * Math.PI * 2.0)) : 0, gulp = f.dull * Math.pow(Math.max(0, Math.sin(t * 2.4 + f.seed)), 3) * .8;
    f.mouth += (Math.max(snap, gulp, a.open || 0) - f.mouth) * (1 - Math.exp(-dt * 22));
    f.pitch += (clamp(-(a.tilt || 0) * .0175 * 1.15 + f.dull * .20, -.75, .75) - f.pitch) * (1 - Math.exp(-dt * 5));
    // xương sống: đầu dẫn, thân đi theo góc đầu lúc trước, cộng sóng quẫy lớn dần về đuôi
    f.hist.unshift(t, f.yaw); if (f.hist.length > 180) f.hist.length = 180;
    const past = dtBack => { const h = f.hist, q = t - dtBack; for (let i = 2; i < h.length; i += 2) if (h[i] <= q) { const k = (q - h[i]) / Math.max(1e-4, h[i - 2] - h[i]); return mix(h[i + 1], h[i - 1], k); } return h[h.length - 1]; };
    const B = f.bones, ds = 1 / N; let x = 0, z = 0;
    for (let i = 0; i <= N; i++) {
      const s = i / N, wave = f.amp * T.bien * (.05 + .62 * Math.pow(s, 1.7)) * Math.sin(f.ph - s * T.song) - f.amp * T.bien * .07 * Math.sin(f.ph);
      const th = f.yaw + clamp(past(s * .34) - f.yaw, -1.5, 1.5) + wave, c = Math.cos(th), n = Math.sin(th);
      B[i * 4] = x; B[i * 4 + 1] = z; B[i * 4 + 2] = c; B[i * 4 + 3] = n; x -= c * ds; z -= n * ds;
    }
    // đặt tâm quay ở khoảng 40% thân
    const m = Math.round(N * .4) * 4, mx = B[m], mz = B[m + 1]; for (let i = 0; i <= N; i++) { B[i * 4] -= mx; B[i * 4 + 1] -= mz; }
    return f;
  }

  function ReefFish(canvas, opt) {
    opt = opt || {}; const H = window.REEF_HINH || {}; let gl, P, Q, loc, sloc, tick = 0, dead = false; const geo = {}, tex = {};
    const o = {alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'low-power'};
    function prog(vs, fs, names) {
      const p = gl.createProgram();
      for (const [ty, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('Cá 3D:', gl.getShaderInfoLog(s)); return null; } gl.attachShader(p, s); }
      ['aP', 'aN', 'aUV', 'aF'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('Cá 3D:', gl.getProgramInfoLog(p)); return null; }
      const l = {}; names.forEach(n => l[n] = gl.getUniformLocation(p, n)); return {p, l};
    }
    function setup() {
      P = null; gl = gl || canvas.getContext('webgl', o); if (!gl || gl.isContextLost()) return false;
      const a = prog(VERT, FRAG, ['bone', 'place', 'pose', 'beat', 'life', 'img', 'look', 'env', 'eye', 'form', 'tint', 'sun', 'lamp', 'ngoc', 'tuoi']), b = prog(SV, SF, ['place', 'pose', 'env']); if (!a || !b) return false;
      for (const k in geo) delete geo[k]; for (const k in tex) delete tex[k];
      Q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, Q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), gl.STATIC_DRAW);
      P = a.p; loc = a.l; sloc = b.l; sloc.p = b.p;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
      return true;
    }
    function shape(id) {
      if (geo[id]) return geo[id]; const m = mesh(H[id]); m.vb = gl.createBuffer(); m.ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW); return geo[id] = m;
    }
    function skin(id, v) {
      const k = id + '-' + (SHEET[v] || v); if (tex[k]) return tex[k].ok ? tex[k].t : null;
      const e = tex[k] = {ok: false}, im = new Image();
      im.onload = () => { if (dead || !gl || gl.isContextLost() || tex[k] !== e) return; e.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        e.ok = true; if (opt.onReady) opt.onReady(k); };
      im.src = 'sprites/hd/' + k + '.webp'; return null;
    }
    function attr(b, full) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, full ? 48 : 0, 0);
      for (let i = 1; i < 4; i++) if (full) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, [3, 3, 2, 4][i], gl.FLOAT, false, 48, [0, 12, 24, 32][i]); } else gl.disableVertexAttribArray(i); }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); P = null; if (opt.onLost) opt.onLost(); });
    canvas.addEventListener('webglcontextrestored', setup);
    setup();
    return {
      ok: () => !!P, has: id => !!(P && H[id]), ready: (id, v) => !!(P && H[id] && skin(id, v)),
      /* list: con cá đã pose, kèm x, y, px (chiều dài, điểm CSS), sp, v, z (0 xa .. 1 gần), alpha, sand (y của cát) */
      draw(list, w, h, e) {
        if (!P) return; const k = canvas.width / w; tick = e.time;
        gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (!list.length) return; const W = canvas.width, Hh = canvas.height;
        gl.useProgram(sloc.p); gl.disable(gl.DEPTH_TEST); attr(Q, false);
        for (const f of list) if (f.sand) { const up = clamp((f.sand - f.y) / h, 0, 1); gl.uniform4f(sloc.place, f.x * k, f.sand * k, f.px * k * (.36 + up * .25) * (.45 + .55 * Math.abs(Math.cos(f.yaw))), W); gl.uniform4f(sloc.pose, .2, 1, 0, Hh); gl.uniform4f(sloc.env, 0, 0, 0, .42 * (1 - up * .85) * f.alpha); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        // quầng sáng vàng sau lưng cá đã trưởng thành: nhìn bể là biết con nào bán được; mỗi con thở một nhịp riêng
        for (const f of list) if (f.glow > .01) { const th = .5 + .5 * Math.sin(e.time * 1.6 + f.seed), cao = f.sp === 'angel' || f.sp === 'discus'; gl.uniform4f(sloc.place, f.x * k, f.y * k, f.px * k * ((cao ? .92 : .80) + .05 * th) * (.62 + .38 * Math.abs(Math.cos(f.yaw))), W); gl.uniform4f(sloc.pose, cao ? 1 : .74, 1, 0, Hh); gl.uniform4f(sloc.env, 1, 0, 0, (.78 + .20 * th) * (1 - .3 * (e.gio ? e.gio.night : 0)) * f.glow * f.alpha); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        gl.useProgram(P); gl.enable(gl.DEPTH_TEST); gl.uniform1i(loc.img, 0);
        const g = e.gio || {tint: [1, 1, 1], sun: [1, 1, 1], night: 0}, lp = e.lamp; gl.uniform3fv(loc.tint, g.tint); gl.uniform3fv(loc.sun, g.sun); gl.uniform4f(loc.lamp, lp ? lp.x : 0, lp ? lp.y * h / w : 0, lp ? 1 : 0, g.night);
        for (const f of list.slice().sort((a, b) => a.z - b.z)) {
          const t = skin(f.sp, f.v); if (!t) continue; const m = shape(f.sp);
          gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, t); attr(m.vb, true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
          gl.uniform4fv(loc.bone, f.bones); gl.uniform4f(loc.place, f.x * k, f.y * k, f.px * k, W); gl.uniform4f(loc.pose, Math.sin(f.pitch), Math.cos(f.pitch), .20, Hh);
          gl.uniform4f(loc.beat, f.ph, f.amp, f.fin, clamp(1 - f.dull * .5 + f.joy, 0, 1.4)); gl.uniform4f(loc.life, f.grow, f.mouth, f.belly, f.z);
          gl.uniform4f(loc.look, VI[f.v] || 0, f.grow, f.dull, f.flash); gl.uniform4f(loc.env, e.time, e.light, 1 - f.z, f.alpha); gl.uniform4f(loc.eye, m.eye[0], m.eye[1], .44 * (1 - f.grow), e.rich ? 1 : 0);
          { const u = f.tuoi || KHONG; gl.uniform4f(loc.tuoi, u.vay, u.ruc, u.tram, u.bac); }
          gl.uniform1f(loc.ngoc, f.glow || 0); gl.uniform4f(loc.form, m.form[0], m.form[1], m.form[2], (TINH[f.sp] || TINH.koi).mem);
          gl.depthMask(true); gl.drawElements(gl.TRIANGLES, m.nBody, gl.UNSIGNED_SHORT, 0);
          gl.depthMask(false); gl.drawElements(gl.TRIANGLES, m.n - m.nBody, gl.UNSIGNED_SHORT, m.nBody * 2); gl.depthMask(true);
        }
      },
      free() { dead = true; P = null; const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    };
  }
  /* Chân dung sống: phủ canvas lên một ảnh cá có sẵn (mở hộp, bảng chi tiết). Tự dừng và trả bộ nhớ khi ảnh rời trang hoặc bị ẩn. */
  function portrait(img, sp, v, o) {
    o = o || {}; if (!img || !(window.REEF_HINH || {})[sp]) return;
    const c = document.createElement('canvas'), box = img.parentNode; c.className = 'ca3d'; c.setAttribute('aria-hidden', 'true');
    const R = ReefFish(c); if (!R.ok()) return; box.appendChild(c);
    const f = newFish({sp, v, seed: 2, z: 1, x: 0, y: 0, px: 0, yaw: .3}), t0 = performance.now(); let last = t0, W = 0, seen = false, turned = 0;
    (function step(now) {
      if (!c.isConnected || (seen && !c.offsetWidth)) { R.free(); c.remove(); return; }
      requestAnimationFrame(step); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      if (!c.offsetWidth || document.hidden || !R.ready(sp, v)) return;
      if (!seen) { seen = true; img.style.visibility = 'hidden'; }
      const w = c.offsetWidth, h = c.offsetHeight, k = Math.min(2.5, (devicePixelRatio || 1) * 1.1); if (W !== w) { W = w; c.width = w * k; c.height = h * k; }
      turned += dt; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || o.calm;
      pose(f, dt, {want: calm || turned % 9 < 5.2 ? 1 : -1, speed: 46, size: 110, tilt: 0, look: o.look, pct: o.pct === undefined ? 1 : o.pct, hungry: !!o.hungry, calm});
      f.x = w / 2 + f.px * .09 * Math.cos(f.yaw) + (calm ? 0 : Math.sin(now / 1400) * w * .015); f.y = h / 2 + Math.sin(now / 900) * h * .012; f.px = w * (sp === 'angel' || sp === 'discus' ? .56 : sp === 'goldfish' || sp === 'betta' ? .66 : .74) * mix(.8, 1, f.grow);
      R.draw([f], w, h, {time: 20 + (now - t0) / 1000, light: 1, rich: 1});
    })(t0);
  }
  ReefFish.portrait = portrait; ReefFish.newFish = newFish; ReefFish.pose = pose; ReefFish.mesh = mesh; ReefFish.TINH = TINH; ReefFish.tuoi = tuoi; window.ReefFish = ReefFish;
})();
