/* Nước của bể, vẽ bằng WebGL: ảnh nền khúc xạ theo sóng, mặt nước, tia nắng, vân nắng trên cát.
   Không nhận chạm. Máy không có WebGL thì vẫn thấy ảnh nền tĩnh của .tankBg. */
function reefWater(canvas, options) {
  const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }';
  const FRAG = `
precision highp float;
uniform sampler2D img;
uniform vec2 size;     // điểm ảnh của canvas
uniform vec2 imgSize;
uniform float t, light, rich;   // rich 0 = mức Nhẹ: bỏ vân nắng trên đá và lớp hạt thứ hai

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
}
// Mạng vân sáng do mặt nước cong hội tụ nắng
float caustic(vec2 uv, float time){
  vec2 p = mod(uv*6.2832,6.2832)-250., i = p;
  float c = 1.;
  for (int n=0;n<4;n++) {
    float s = time*(1.-3.5/float(n+1));
    i = p + vec2(cos(s-i.x)+sin(s+i.y), sin(s-i.y)+cos(s+i.x));
    c += 1./length(vec2(p.x/(sin(i.x+s)/.005), p.y/(cos(i.y+s)/.005)));
  }
  c = 1.17-pow(c/4.,1.4);
  return clamp(pow(abs(c),8.),0.,1.);
}
void main(){
  vec2 uv = vec2(gl_FragCoord.x, size.y-gl_FragCoord.y)/size;   // gốc ở góc trên trái
  float H = size.y/size.x;
  vec2 q = vec2(uv.x, uv.y*H);                                  // 1 = bề rộng bể

  // Khúc xạ: hai sóng chéo nhau cộng nhiễu trôi chậm
  vec2 bend = vec2(
    sin(q.y*21.+t*1.5+sin(q.x*7.+t*.6))      + .7*sin(q.y*38.-t*2.1+q.x*11.),
    cos(q.x*17.-t*1.2+sin(q.y*9.-t*.5))*.8   + .5*sin(q.x*31.+t*1.8));
  bend *= .0032*mix(1.,.55,smoothstep(.75,1.,uv.y));
  // Cây hai bên đung đưa, gốc đứng yên
  float side = smoothstep(.2,.42,abs(uv.x-.5));
  float sway = side*smoothstep(.98,.55,uv.y)*smoothstep(.1,.45,uv.y);
  bend.x += sway*.011*sin(t*.95+q.y*3.5+uv.x*5.);

  // Phủ kín khung như background-size: cover
  float ia = imgSize.x/imgSize.y, a = 1./H;
  vec2 cover = a>ia ? vec2(1.,ia/a) : vec2(a/ia,1.);
  vec2 at = (uv+bend*vec2(1.,1./H)-.5)*cover+.5;
  vec3 col = texture2D(img,clamp(at,.002,.998)).rgb;
  float iy = (uv.y-.5)*cover.y+.5;

  // Nước sáng dần lên phía mặt
  float up = 1.-uv.y;
  col += vec3(.02,.20,.22)*up*up*(.45+.55*light);

  // Mặt nước nhìn từ dưới lên, thu nhỏ dần về chân trời
  float hz = .27, d = hz-uv.y;
  if (d>0.) {
    float z = .075/(d+.028);
    vec2 w = vec2((uv.x-.5)*z*1.5, z*1.25);
    w += .05*vec2(sin(t*.7+w.y*5.),cos(t*.6+w.x*4.));
    float near = smoothstep(0.,.17,d);
    float c = caustic(w*.62+vec2(t*.012,t*.05),t*.62);
    float roll = noise(w*3.+vec2(t*.22,t*.5));
    float sun = exp(-pow((uv.x-.5+.03*sin(t*.4))*3.1,2.));
    col = mix(col, vec3(.04,.42,.50)+.24*roll, near*.75);
    col += (vec3(.6,1.,.95)*c*(.55+.3*roll)+vec3(.75,.66,.40)*c*sun*light)*near;
    col += vec3(.30,.34,.24)*sun*light*near*near*(.6+.4*roll);
  }

  // Tia nắng tỏa từ phía trên mặt nước
  vec2 s = vec2(uv.x-.5, uv.y*H+.34);
  float ang = s.x/s.y;
  float ray = noise(vec2(ang*9.+t*.16,t*.22))*noise(vec2(ang*21.-t*.24,t*.31+7.));
  ray = smoothstep(.16,.62,ray)*smoothstep(0.,.12,uv.y)*pow(max(0.,1.-uv.y*.92),1.1)*exp(-ang*ang*2.2);
  col += vec3(.38,.80,.74)*ray*.72*light;

  // Vân nắng bò trên cát (theo phối cảnh của ảnh) và lướt nhẹ trên đá, cây
  float g = iy-.80;
  if (g>0.) {
    float z = .11/(g+.045);
    vec2 w = vec2((at.x-.5)*z*2.6, z*1.5);
    float c = caustic(w*.8+vec2(t*.018,-t*.012),t*.55);
    float lum = dot(col,vec3(.3,.5,.2));
    col += col*c*light*smoothstep(.0,.09,g)*vec3(3.4,3.0,2.0)*(.5+lum);
  }
  float rock = smoothstep(.45,.7,iy)*side;
  if (rich>.5) col += col*caustic(q*1.7+t*.02,t*.5)*rock*light*.9;

  // Hạt li ti trôi trong nước
  for (int k=0;k<2;k++) {
    if (k==1 && rich<.5) break;
    float n = 13.+float(k)*9.;
    vec2 m = q*n+vec2(sin(t*.3+float(k))*.5, t*(.16+.1*float(k)));
    vec2 id = floor(m); float r = hash(id+float(k)*17.);
    vec2 o = .5+.32*vec2(sin(t*.5+r*40.),cos(t*.4+r*70.));
    col += vec3(.55,.8,.75)*step(.62,r)*smoothstep(.075,.0,length(fract(m)-o))*(.3+.25*sin(t+r*30.));
  }
  gl_FragColor = vec4(col,1.);
}`;

  // Lá tảo hai bên vẽ lớp 2D riêng phía trên nước: gốc cố định, ngọn uốn theo dòng.
  const net = () => window.LumaGfx ? LumaGfx.dpr(1.6) : Math.min(1.6,devicePixelRatio || 1);
  const tier = () => window.LumaGfx ? LumaGfx.tier() : 'dep';
  const leaves = document.createElement('canvas'), lg = leaves.getContext('2d');
  leaves.setAttribute('aria-hidden','true');
  leaves.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.after(leaves);
  const LW = 450;
  let LH = 0;
  let boxL = {width:0,height:0}, box = {width:0,height:0};
  function fitLeaves() {
    const {width,height} = boxL;
    if (!width || !height) { LH = 0; return; }
    const k = net();
    LH = LW*height/width;
    leaves.width = LW*k; leaves.height = LH*k;
    lg.setTransform(k,0,0,k,0,0);
  }
  new ResizeObserver(([entry]) => { boxL = entry.contentRect; fitLeaves(); }).observe(leaves);
  function fronds(side,t) {
    lg.save();
    lg.translate(side===1?0:LW,LH*.97); lg.scale(side,1);
    for (let i=0;i<22;i++) {
      const base = (i*37)%66, h = (99-base)*(.42+.52*Math.abs(Math.sin(i*13)))*1.15;
      const dx = 29*Math.cos(i*31)+13*Math.sin(t*1.1+i*.29);
      const w = 1.4+i%4;
      const leaf = lg.createLinearGradient(0,0,0,-h);
      leaf.addColorStop(0,'#03232a20');
      leaf.addColorStop(.72,side===1?'#438345ad':'#a84935ad');
      leaf.addColorStop(1,side===1?'#b8ed54cf':'#ff8854cc');
      lg.fillStyle = leaf; lg.beginPath(); lg.moveTo(base,0);
      lg.bezierCurveTo(base-w,-h*.4,base+dx*.45-w,-h*.86,base+dx,-h);
      lg.bezierCurveTo(base+dx*.52+w,-h*.74,base+w,-h*.25,base,0);
      lg.fill();
    }
    lg.restore();
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const image = new Image();
  let gl, loc, W = 0, H = 0, last = 0, t = 20, ready = false;

  function setup() {
    ready = false;
    const opt = {alpha:false,antialias:false,depth:false,powerPreference:'low-power'};
    gl = gl || canvas.getContext('webgl2',opt) || canvas.getContext('webgl',opt);
    if (!gl || gl.isContextLost()) return;
    const prog = gl.createProgram();
    for (const [type,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh,src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) return console.warn('Reef nước:',gl.getShaderInfoLog(sh));
      gl.attachShader(prog,sh);
    }
    gl.bindAttribLocation(prog,0,'p');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog,gl.LINK_STATUS)) return console.warn('Reef nước:',gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    loc = {};
    for (const n of ['size','imgSize','t','light','rich']) loc[n] = gl.getUniformLocation(prog,n);

    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    // Chỉ WebGL2 thu nhỏ mượt được ảnh có cạnh không phải lũy thừa của 2
    const mip = 'texStorage2D' in gl;
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.uniform2f(loc.imgSize,image.naturalWidth,image.naturalHeight);
    ready = true;
  }

  function fitWater() {
    const {width,height} = box;
    const k = net();
    W = Math.round(width*k); H = Math.round(height*k);
    if (W && H) { canvas.width = W; canvas.height = H; }
    last = 0;   // đổi cỡ xóa canvas, vẽ lại ngay
  }
  new ResizeObserver(([entry]) => { box = entry.contentRect; fitWater(); }).observe(canvas);
  if (window.LumaGfx) LumaGfx.on(() => { fitLeaves(); fitWater(); });

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; canvas.style.opacity = 0; });
  canvas.addEventListener('webglcontextrestored', setup);

  function paint(now) {
    requestAnimationFrame(paint);
    if (!ready || !W || !H || document.hidden || now-last < (tier()==='nhe' ? 46 : 30)) return;
    t += Math.min(.07,(now-last)/1000)*(options.calm || still.matches ? .22 : 1);
    last = now;
    gl.viewport(0,0,W,H);
    gl.uniform2f(loc.size,W,H);
    gl.uniform1f(loc.t,t);
    gl.uniform1f(loc.light,options.rays ? 1 : 0);
    gl.uniform1f(loc.rich,tier()==='nhe' ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES,0,3);
    canvas.style.opacity = 1;
    if (LH) { lg.clearRect(0,0,LW,LH); fronds(1,t); fronds(-1,t); }
  }
  canvas.style.opacity = 0;
  image.onload = () => { setup(); requestAnimationFrame(paint); };
  image.src = '../img/reef-depth.webp';
}
