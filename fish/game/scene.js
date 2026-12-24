/* Phần hiển thị bể và thao tác kéo bằng chuột hoặc ngón tay. */
function createReefScene({st,options, save, toast, renderAll, updateFood, readWallet, writeWallet, sound, buzz, onFish, buyFood, hop, ban}) {
  const A = window.AQUARIUM_CORE, $ = id => document.getElementById(id);
  const tank = $('tankWrap'), water = $('tankCanvas'), props = $('scenery');
  const school = window.createShoal(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const layout = () => st.tanks[st.activeTank].layout;
  const fish = () => A.fishInTank(st, st.activeTank);
  const clamp = (n, a, b) => Math.max(a, Math.min(n,b));
  const reef = document.querySelector('.reef');
  let editing = false, selected, current, drag, last = 0, swimmers = [];
  let width = 0, height = 0, size = 0;
  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    size = Math.min(width * .25, height * .37, 158);
    water.style.setProperty('--fish-size', size + 'px');
    fit3();
  }).observe(water);

  function burst(x, y, color, count = 10) {
    if (!options.bubbles && color === '#dcffff') return;
    if (reduced.matches || options.calm) count = 3;
    else if (window.LumaGfx && count > 3) count = Math.max(3, Math.round(count * LumaGfx.k()));
    for (let i = 0; i < count; i++) {
      const b = document.createElement('i');
      b.className = 'spark';
      b.style.cssText = 'left:'+x+'%;top:'+y+'%;color:'+color;
      $('effects').append(b);
      b.animate([{transform:'scale(.5)',opacity:1},
        {transform:'translate('+(Math.random()-.5)*110+'px,-'+(40+Math.random()*120)+'px) scale(1.3)',opacity:0}],
        {duration:850+Math.random()*800,delay:i*35,fill:'both'}).onfinish = () => b.remove();
    }
  }

  // Cá 3D (game/ca3d.js) vẽ trên một canvas riêng nằm sau lớp cá ảnh; thẻ .swimFish vẫn giữ làm chỗ chạm và nhãn.
  // Loài nào có hình trong ca-hinh.js thì dùng; máy không có WebGL hoặc tranh chưa tải xong thì vẫn là ảnh như cũ.
  const cv3 = document.createElement('canvas'), born = performance.now(), bodies = new Map(), leaving = [];
  cv3.id = 'fish3d'; cv3.setAttribute('aria-hidden','true'); water.before(cv3);
  const R3 = window.ReefFish ? ReefFish(cv3) : null;
  function fit3() {
    const k = window.LumaGfx ? LumaGfx.dpr(2) : Math.min(2,devicePixelRatio||1);
    if (width && height) { cv3.width = Math.round(width*k); cv3.height = Math.round(height*k); }
  }
  if (window.LumaGfx) LumaGfx.on(fit3);
  const LON = {guppy:.80,goldfish:1.02,neon:.64,betta:1.02,angel:1.0,koi:1.62,discus:1.12,arowana:1.95};                                                      // cỡ khi trưởng thành so với cỡ chung
  const grown = pct => .52 + .48*Math.pow(pct,.85);                            // cá con bằng gần nửa cá lớn
  const sizeOf = (f,pct) => size*(LON[f.speciesId]||1)*grown(pct);
  function body3(f) {
    let b = bodies.get(f.id);
    if (!b) bodies.set(f.id, b = ReefFish.newFish({id:f.id,sp:f.speciesId,v:f.variant||'normal'}));
    return b;
  }
  // Cá vừa mua: giấu tới khi người chơi bấm thả (dropIn)
  const cho = new Set();
  // Một khung của cá 3D: p là con trong đàn, trả về cỡ đang dùng
  function live3(p,el,f,dt,still) {
    const info = A.fishStage(f), b = body3(f);
    p.needs = info.hungry; p.kind = f.speciesId;
    const goal = info.mature ? 1 : info.pct;
    b.pct = b.pct === undefined ? goal : b.pct + (goal-b.pct)*(1-Math.exp(-dt*2.5));   // lớn thêm thì phồng dần, không nhảy cỡ
    if (b.mature === false && info.mature) { b.joy = 1; }
    if (info.mature && !f.shown && !b.drop && !b.hide && !window.LumaXem && !waiting.includes(f)) waiting.push(f);
    b.glow = (b.glow||0)+((info.mature ? 1 : 0)-(b.glow||0))*Math.min(1,dt*1.5);
    b.mature = info.mature;
    const s = p.size = sizeOf(f,b.pct), near = p.depth*(.92+.14*p.y);
    if (Math.abs((el._s||0)-s) > .5) { el._s = s; el.style.setProperty('--fish-size',s+'px'); }
    b.z = clamp((p.depth-.86)/.22,0,1)*.75+.25;
    b.px = s*near*.92*(cam && moment && moment.f === f ? 1+.3*cam : 1);
    let y = p.y*height+(still ? 0 : Math.sin(p.phase*.5)*2.4*p.swim), tilt = p.tilt, speed = Math.hypot(p.vx,p.vy);
    if (b.drop) {                                                              // rơi từ mặt nước: lao nhanh, nước hãm lại, rồi ngóc lên
      b.drop.t += dt; const q = Math.min(1,b.drop.t/b.drop.d), k = 1-Math.pow(1-q,2.6);
      y = mix3(-s*.5,y,k); tilt = mix3(46,tilt,q*q); speed += 260*(1-q);
      if ((b.drop.puff -= dt) < 0 && q < .8) { b.drop.puff = .07; burst(p.x*100+(Math.random()-.5)*4,y/height*100,'#dcffff',1); }
      if (q >= 1) { b.drop = null; if (byCount() > 1) school.call(p.x,clamp(p.y,.2,.8),1.9); }   // cả đàn ghé lại chào bạn mới
    }
    ReefFish.pose(b,Math.min(.05,dt*(options.pace||1)),{want:p.want||p.dir,speed,size:s,tilt,pct:b.pct,hungry:info.hungry,open:p.near||0,look:p.look||(moment&&moment.f===f&&moment.t>.45 ? .62 : false),calm:still});
    b.x = p.x*width; b.y = y; b.alpha = b.hide ? 0 : cam && !(moment && moment.f === f) ? 1-.93*cam : 1; b.sand = height*.955;
    return s;
  }
  const byCount = () => fish().length;
  const mix3 = (a,b,k) => a+(b-a)*k;
  // Cá vừa bán hoặc giao đơn: quay lên, quẫy mạnh, bơi ra khỏi mặt nước và tan thành bụi vàng
  function leave(f) {
    sound('roi');
    const b = bodies.get(f.id); if (!R3 || !b || b.x === undefined || !cv3.classList.contains('on')) return;
    bodies.delete(f.id); b.out = 0; b.flash = 0; b.joy = .6; b.vx = Math.cos(b.yaw)*60; b.vy = 0; leaving.push(b);
  }
  function gone3(b,dt) {
    b.out += dt; b.vy -= 520*dt; b.vx *= 1-dt*.6; b.x += b.vx*dt; b.y += b.vy*dt; b.sand = 0;
    b.alpha = clamp((1.15-b.out)/.45,0,1);
    ReefFish.pose(b,dt,{want:b.goal,speed:200,size:b.px,tilt:-48,pct:b.pct,hungry:false});
    if (!b.vot && b.y < b.px*.3) { b.vot = true; sound('tom',b.x/width,.6); gon(clamp(b.x/width,.05,.95),true); burst(b.x/width*100,2,'#dcffff',14); }   // vọt khỏi mặt nước
    if ((b.puff = (b.puff||0)-dt) < 0) { b.puff = .06; burst(b.x/width*100,b.y/height*100,'#ffd873',1); }
    return b.out < 1.15 && b.y > -b.px*.6;
  }

  // Dải khung đuôi quẫy tải ngầm; chưa xong thì cá vẫn hiện ảnh tĩnh.
  const sheets = new Map();
  function sheetReady(name) {
    let s = sheets.get(name);
    if (!s) {
      s = {url:'sprites/swim/'+name+'.webp', ready:false};
      const img = new Image();
      img.onload = () => { s.ready = true; };
      img.src = s.url;
      sheets.set(name,s);
    }
    return s.ready ? s : null;
  }

  const pellets = new Map(), targets = new Map();
  function syncPellets() {
    const stored = st.tanks[st.activeTank].pellets;
    const present = new Set(stored);
    for (const [data, item] of pellets) {
      if (present.has(data)) continue;
      item.node.remove();
      pellets.delete(data);
    }
    for (const data of stored) {
      if (pellets.has(data)) continue;
      const node = document.createElement('i');
      node.className = 'pellet';
      node.dataset.kind = data.food;
      $('effects').append(node);
      pellets.set(data,{data,node,x:data.x,y:0});
    }
  }

  // Khoảnh khắc trưởng thành: cá về giữa bể, máy quay tiến lại, cá quay mặt ra rồi bừng sáng theo độ hiếm. Nhiều con thì lần lượt; chạm bể để bỏ qua.
  // Đang ở cửa chọn game hoặc có bảng che bể thì chờ (ban()).
  const waiting = [], spot = document.createElement('div'); let moment = null, cam = 0, gan3 = .35;
  const TAM = {x:.5,y:.43}, MAU = {normal:'#ffdf8a',silver:'#eef5ff',crystal:'#7fe9ff',gold:'#ffc93c',rainbow:'#ff8fe0'}, BAC = ['normal','silver','crystal','gold','rainbow'];
  spot.id = 'spot'; spot.setAttribute('aria-live','polite'); $('effects').after(spot);
  function quay(dt) {                                                          // máy quay đuổi theo, vào chậm ra nhanh
    const goal = moment && !moment.still && moment.t < moment.d-.35 ? 1 : 0; if (!goal && !cam) return;
    cam += (goal-cam)*(1-Math.exp(-dt*(goal ? 3 : 5))); if (!goal && cam < .004) cam = 0;
    tank.classList.toggle('quayGan',cam > 0); tank.style.setProperty('--cam',(1+cam*gan3).toFixed(4));
  }
  function no(m) {
    const {f,b} = m, v = b.v || 'normal', bac = Math.max(0,BAC.indexOf(v)), sp = A.byId(f.speciesId);
    m.no = true; b.flash = 0; b.joy = 1; sound('lon'); hop(bac); buzz(bac > 2 ? [30,30,60] : bac ? [25] : [12]);
    burst(b.x/width*100,b.y/height*100,MAU[v],[16,22,28,36,46][bac]);
    if (bac > 2) burst(b.x/width*100,b.y/height*100,'#fff6d0',20);
    spot.innerHTML = '<i class="spTia"></i><p><b>'+sp.name+'</b>'+(bac ? '<em class="h-'+v+'">'+A.VARIANTS[v].name+'</em>' : '')+'<span>đã trưởng thành</span></p>';
    spot.dataset.bac = bac; spot.style.setProperty('--sc',MAU[v]); spot.classList.add('bung');
  }
  function celebrate(dt,still) {
    quay(dt);
    if (!moment) {
      if (!waiting.length || editing || gliding || ban()) return;
      const f = waiting.shift(), b = bodies.get(f.id), p = swimmers.find(p => p.id === f.id);
      if (!b || !p || !fish().includes(f)) return;
      f.shown = 1; save();
      gan3 = clamp(width*.5/(b.px||width*.4)-1,.25,.95);                       // cá nhỏ thì máy vào sát hơn
      moment = {f,b,still,t:0,d:still ? 1.9 : 3.9};
      for (const g of waiting.splice(3)) g.shown = 1;                          // vắng lâu có nhiều con lớn: chỉ diễn bốn con đầu
      spot.innerHTML = ''; spot.classList.remove('bung'); spot.classList.add('on');
    }
    const m = moment; m.t += dt;
    if (m.t >= m.d || !bodies.has(m.f.id)) { moment = null; spot.classList.remove('on','bung'); return; }
    const z = 1+cam*gan3, ox = TAM.x*width, oy = TAM.y*height;
    spot.style.setProperty('--sx',ox+(m.b.x-ox)*z+'px'); spot.style.setProperty('--sy',oy+(m.b.y-oy)*z+'px'); spot.style.setProperty('--sr',m.b.px*z*.8+'px');
    const p = swimmers.find(p => p.id === m.f.id), xa = p ? Math.hypot(p.x-TAM.x,p.y-TAM.y) : 0;
    if (!m.no && (still || (m.t > .7 && xa < .09) || m.t > 1.5)) { no(m); m.d = m.t+(still ? 1.7 : 2.5); }
    if (!still) targets.set(m.f.id,{id:m.f.id,x:TAM.x,y:TAM.y});
  }

  // Lướt ngang sang bể khác, nước lướt cùng lúc (game/water.js)
  let gliding = false;
  function glide(dir,ms,swap) {
    if (gliding) return false;
    if (reduced.matches || options.calm) { swap(); return true; }
    gliding = true; moment = null; waiting.length = 0; spot.classList.remove('on','bung');
    const all = [cv3,water,props,$('effects'),gan], half = ms/2;
    const move = (from,to,easing,fade) => all.map(el => el.animate([{translate:from+'% 0',opacity:fade ? 1 : 0},{opacity:1,offset:fade ? .55 : .45},{translate:to+'% 0',opacity:fade ? 0 : 1}],{duration:half,easing,fill:'forwards'}));
    const out = move(0,-50*dir,'cubic-bezier(.55,0,1,.6)',true);
    setTimeout(() => { swap(); out.forEach(a => a.cancel()); const into = move(50*dir,0,'cubic-bezier(0,.4,.45,1)',false); setTimeout(() => { into.forEach(a => a.cancel()); gliding = false; },half); },half);
    return true;
  }

  // Cỏ lá mờ sát kính: vẽ một lần ở cỡ nhỏ rồi phóng to nên tự nhòe, không tốn máy
  const gan = document.createElement('canvas'); let ganKey = '';
  gan.id = 'gan'; gan.setAttribute('aria-hidden','true'); $('effects').after(gan);
  function near() {
    const key = st.activeTank+Math.round(width)+'x'+Math.round(height); if (!width || key === ganKey) return; ganKey = key;
    const w = gan.width = Math.round(width/5), h = gan.height = Math.round(height/5), g = gan.getContext('2d');
    if ('filter' in g) g.filter = 'blur(1.6px)';
    const [n,tall,fat,c0,c1] = {freshwater:[9,.26,.010,'#0f3a2c','#5f9a45'],tropical:[6,.26,.024,'#07251a','#2f7d3d'],royal:[6,.20,.016,'#24163f','#a06bc4']}[st.activeTank];
    for (let i=0;i<n*2;i++) {
      const left = i<n, k = (i%n)/n, r = Math.abs(Math.sin(i*12.9898)), x = (left ? k*.20-.03 : 1.03-k*.20)*w, y = h*(1.02-tall*(1-k*.75)*(.6+.4*r)), bend = (left ? 1 : -1)*w*(.03+.07*r), f = w*fat*(1+r)*1.6;
      const c = g.createLinearGradient(0,h,0,y); c.addColorStop(0,c0); c.addColorStop(1,c1); g.fillStyle = c; g.globalAlpha = .8;
      g.beginPath(); g.moveTo(x-f,h*1.03); g.quadraticCurveTo(x-f*1.5,(h+y)/2,x+bend,y); g.quadraticCurveTo(x+f*1.5,(h+y)/2,x+f,h*1.03); g.fill();
    }
  }

  // Cho riêng một con đang đói: mồi rơi ngay phía trên nó
  function feedOne(f) {
    const food = A.byId(f.speciesId).food, p = swimmers.find(p => p.id === f.id);
    if (targets.has(f.id)) return true;
    if (!st.food[food]) { buyFood(food); return false; }
    drop(food,clamp((p ? p.x : .5)+(Math.random()-.5)*.1,.06,.94)); return true;
  }
  // Rắc một phần đúng loại: rơi gần con đang đói ăn loại đó
  function sprinkle(food) {
    const hungry = fish().filter(f => A.byId(f.speciesId).food === food && A.fishStage(f).hungry && !targets.has(f.id));
    const p = hungry.length && swimmers.find(p => p.id === hungry[0].id);
    const x = clamp((p ? p.x : .5)+(Math.random()-.5)*(p ? .12 : .5),.06,.94);
    drop(food,x);
    return x;
  }
  // Chạm mặt nước hoặc nút bát ăn: mỗi con đang đói được một phần đúng loại
  let feeding = 0;
  function feed() {
    const need = {}, now = performance.now(); if (now < feeding) return;
    for (const f of fish()) if (A.fishStage(f).hungry) { const k = A.byId(f.speciesId).food; need[k] = (need[k]||0)+1; }
    for (const d of st.tanks[st.activeTank].pellets) if (need[d.food]) need[d.food]--;
    const todo = [], out = []; for (const k in need) { const n = Math.min(need[k],st.food[k]||0); for (let i=0;i<n;i++) todo.push(k); if (need[k] > n) out.push(k); }
    if (!todo.length) { if (out.length) buyFood(out[0]); else school.call(.5,.2,1.8); return; }
    feeding = now+todo.length*130+500;
    todo.forEach((k,i) => setTimeout(() => { if (st.food[k]) sprinkle(k); },i*130));
    if (out.length) setTimeout(() => toast('Kho đã hết '+A.foodById(out[0]).name+'.'),todo.length*130+300);
  }

  function drop(food,x) {
    if (!A.dropFood(st,food,x,Date.now())) return toast('Kho đã hết ' + A.foodById(food).name + '.');
    save();
    sound('rac',x);
    burst(x*100,2,'#dcffff',4); gon(x);
    syncPellets();
    updateFood();
  }

  // Vòng sóng dẹt trên mặt nước
  function gon(x,to) {
    const r = document.createElement('i'); r.className = 'gokinh gon'+(to ? ' to' : ''); r.style.left = x*100+'%';
    $('effects').append(r); setTimeout(() => r.remove(),1100);
  }

  // Mồi chìm chậm, mỗi loại một dáng rơi: tảo chao như lá, trùn uốn, tép nặng hơn một chút (giây từ mặt nước tới đáy)
  const CHIM = {algae:12, worm:10, meat:8.5}, CHAO = {algae:.030, worm:.018, meat:.010}, VUN = {algae:'#a9d65a', worm:'#ff7468', meat:'#ffb58f'};
  const MIENG = 3, NHIP = .3, vui = new Map();                                 // ba miếng mỗi phần, cách nhau 0,3 giây; vui = cá ăn xong đang lượn khoe
  function place(item,scale,turn) {
    item.node.style.transform = 'translate3d('+item.x*width+'px,'+item.y*height+'px,0) translate(-50%,-50%) rotate('+turn.toFixed(1)+'deg) scale('+scale.toFixed(2)+')';
  }
  function drift(time,dt) {
    targets.clear();
    for (const [id,v] of vui) {
      const p = swimmers.find(p => p.id === id); v.t += dt;
      if (!p || v.t > 1.5) { vui.delete(id); continue; }
      const a = v.a+v.dir*v.t*4.6; targets.set(id,{id,x:clamp(v.x+Math.cos(a)*.15,.14,.86),y:clamp(v.y+Math.sin(a)*.075,.14,.86)});
    }
    if (!pellets.size) return;
    const available = fish().filter(f => A.fishStage(f).hungry && !cho.has(f.id));
    for (const item of pellets.values()) {                                     // con đang nhai giữ mồi của nó
      if (!item.held) continue;
      const p = swimmers.find(p => p.id === item.held.id);
      if (p && available.some(f => f.id === p.id)) targets.set(p.id,{id:p.id,item,x:p.x,y:p.y,face:item.side}); else item.held = null;
    }
    for (const item of pellets.values()) {
      if (item.held) continue;
      const {data} = item;
      const age = Math.max(0,(time-data.time)/1000), T = CHIM[data.food] || 10, q = Math.min(1,age/T);
      const bottom = Math.max(0,age-T);
      const phase = data.x*12 + data.time%19, sway = Math.min(1,age)*(1-q);
      item.x = clamp(data.x + (CHAO[data.food]||.02)*Math.sin(age*1.7+phase)*sway + .025*(Math.sin(bottom*.58+phase)-Math.sin(phase)),.018,.982);
      item.y = .05*(1-Math.exp(-age*5)) + .86*q + .009*Math.sin(bottom*1.6);
      place(item,1,data.food === 'worm' ? Math.sin(age*5+phase)*16*(.3+sway) : Math.cos(age*1.7+phase)*26*sway);
      let closest = Infinity, id;
      for (const f of available) {
        if ((targets.has(f.id) && targets.get(f.id).item) || A.byId(f.speciesId).food !== data.food) continue;
        const p = swimmers.find(p => p.id === f.id);
        if (!p) continue;
        const distance = Math.hypot((p.x-item.x)*width,(p.y-item.y)*height);
        if (distance < closest) { id = p.id; closest = distance; }
      }
      if (id !== undefined) {
        const b = bodies.get(id);
        // cá 3D: tâm thân phải dừng cách viên mồi đúng một đoạn đầu, để miệng chạm mồi chứ không phải bụng
        // chọn một bên để tới rồi giữ nguyên; mồi sát kính thì chỉ tới được từ phía trong
        if (b && b.px && item.eater !== id) { const p = swimmers.find(p => p.id === id), d = (item.x-p.x)*width; item.eater = id; item.side = item.x*width < b.px*.9 ? -1 : item.x*width > width-b.px*.9 ? 1 : Math.abs(d) > b.px*.3 ? Math.sign(d) : b.goal||1; }
        targets.set(id,b && b.px ? {id,item,face:closest < b.px*1.6 ? item.side : 0,x:item.x-item.side*b.px*.38/width,y:item.y+Math.sin(b.pitch)*b.px*.38/height} : {id,item,x:item.x,y:item.y});
      }
    }
  }
  // Miệng của một con, điểm ảnh trong bể
  const mouthOf = (p,b) => b ? {x:b.x+Math.cos(b.yaw)*b.px*.40,y:b.y-Math.sin(b.pitch)*b.px*.40} : {x:p.x*width+p.dir*size*.36,y:p.y*height};
  // Ngậm mồi rồi nhai từng miếng: há, đớp, vụn bay ra, mồi nhỏ dần. Trả true khi nuốt xong.
  function chew(p,b,item,dt,time) {
    const h = item.held, m = mouthOf(p,b), k = 1-Math.exp(-dt*22), dir = b ? b.goal : p.dir;
    p.vx *= 1-Math.min(1,dt*7);
    item.x += (m.x/width-item.x)*k; item.y += (m.y/height-item.y)*k;
    h.s += ((1-h.n*.3)-h.s)*k; place(item,Math.max(.1,h.s),h.turn += (h.n%2 ? 1 : -1)*dt*160);
    if ((h.t -= dt) > 0) return false;
    h.t = NHIP; h.n++; p.rush = 1;
    if (b) { b.bite = 0; b.joy = Math.max(b.joy,.55); }
    p.vx += dir*(h.n === 1 ? 45 : 28);                                       // mỗi miếng thân giật tới
    sound('dop',item.x,.7+h.n*.2); buzz(8+h.n*4);
    burst(item.x*100,item.y*100,VUN[item.data.food] || '#ffe0a0',h.n === MIENG ? 7 : 4);
    if (h.n < MIENG) return false;
    const f = fish().find(f => f.id === p.id);
    if (!f || !A.eatPellet(st,p.id,item.data,time)) { item.held = null; return false; }
    if (b) { b.belly = 1; b.joy = 1; }
    sound('giot',item.x);
    const no = document.createElement('i'); no.className = 'no'; no.style.cssText = 'left:'+clamp(p.x*100,10,90)+'%;top:'+clamp(p.y*100-(b ? b.px : size)*.34/height*100-1,9,90)+'%';
    no.innerHTML = [1,2].map(n => '<b class="'+(f.feedCount >= n ? 'on' : '')+'"></b>').join(''); $('effects').append(no); setTimeout(() => no.remove(),1500);
    if (!fish().some(f => A.fishStage(f).hungry)) setTimeout(caDanVui,650);    // con đói cuối cùng vừa ăn xong
    if (!options.calm && !reduced.matches) vui.set(p.id,{t:0,x:p.x,y:p.y+.075,a:-Math.PI/2,dir:dir});
    return true;
  }

  function caDanVui() {
    hop(0,.6); buzz([10,40,14]);
    for (const b of bodies.values()) b.joy = 1;
    if (!options.calm && !reduced.matches) { school.call(.5,.4,1.6); for (const p of swimmers) burst(p.x*100,p.y*100,'#ffb3c4',2); }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now-last)/1000);
    last = now;
    if (!width || !height || document.hidden || (window.LumaGuide && LumaGuide.running()) || (window.LumaConfirm && LumaConfirm.isOpen())) return; // hướng dẫn gợi ý đang hiện: bể đứng yên
    const time = Date.now();
    drift(time,dt);
    celebrate(dt,reduced.matches || options.calm);
    near();
    const dem = ReefGio().night.toFixed(2); if (tank._dem !== dem) { tank._dem = dem; tank.style.setProperty('--dem',dem); }
    const lampD = layout().lamp, lamp = lampD && lampD.mode && !gliding ? {x:lampD.x/100,y:lampD.y/100-Math.min(lampD.size/100*width,lampD.size*1.3/100*height)*.66/height} : null;
    options.lamp = lamp;
    const three = [], still3 = reduced.matches || options.calm, byId = new Map(fish().map(f => [f.id,f]));
    swimmers = school.step(dt*options.pace,width,height,size,options.calm,targets);
    quaCau(dt);
    for (let i=0;i<swimmers.length;i++) {
      const p = swimmers[i];
      const el = water.children[i];
      if (!el) continue;
      const still = still3, f = byId.get(p.id), an = cho.has(p.id);
      if (el._an !== an) { el._an = an; el.style.visibility = an ? 'hidden' : ''; }
      const is3 = !!(R3 && f && R3.has(f.speciesId) && R3.ready(f.speciesId,f.variant||'normal'));
      if (el._3 !== is3) { el._3 = is3; el.classList.toggle('in3d',is3); if (!is3) { p.needs = false; el.style.removeProperty('--fish-size'); el._s = 0; } }
      if (is3 && an) body3(f).hide = true;
      if (is3) three.push(body3(f)), live3(p,el,f,dt,still);
      // Cá phía dưới và cá gần to hơn, cá xa nhạt hơn và nằm sau.
      const near = p.depth * (.92 + .14*p.y);
      el.style.transform = 'translate3d('+p.x*width+'px,'+(p.y*height+(still ? 0 : Math.sin(p.phase*.5)*2.4*p.swim))+'px,0) translate(-50%,-50%) scale('+near.toFixed(3)+')';
      if (el._depth !== p.depth) {
        el._depth = p.depth;
        el.style.zIndex = Math.round(p.depth*100);
        el.style.setProperty('--tone',(.7+.3*(p.depth-.86)/.22).toFixed(2));
      }
      if (is3) {
        const b = bodies.get(p.id);
        el.style.transform = 'translate3d('+b.x+'px,'+b.y+'px,0) translate(-50%,-50%)';
        if (p.bubble <= 0 && options.bubbles && p.swim > .35) { p.bubble = 4+Math.random()*6; burst((b.x+Math.cos(b.yaw)*b.px*.42)/width*100,(b.y/height-.012)*100,'#dcffff',1); }
        continue;
      }
      if (still) {
        el.firstElementChild.style.transform = p.dir < 0 ? 'scaleX(-1)' : 'none';
        continue;
      }
      // Thân uốn: đầu và đuôi lắc ngược nhau; có dải khung thật thì đuôi vẫy bằng khung, chỉ giữ chút lắc thân.
      const cycle = p.phase*4.6/6.2832, wag = Math.sin(cycle*6.2832), amp = .35 + .65*p.swim;
      const sheet = sheetReady(el.dataset.sheet);
      let squeeze = ' scale('+(1+wag*.022*amp).toFixed(3)+','+(1-wag*.018*amp).toFixed(3)+')';
      if (sheet) {
        const strip = el.querySelector('.strip');
        if (!el.classList.contains('sheeted')) {
          strip.style.backgroundImage = 'url('+sheet.url+')';
          el.classList.add('sheeted');
        }
        strip.style.backgroundPositionX = (Math.floor((cycle-Math.floor(cycle))*6)*20)+'%';
        squeeze = '';
      }
      el.firstElementChild.style.transform =
        'perspective(450px) rotate('+(p.tilt*p.dir + wag*(sheet ? 2 : 3.2)*amp)+'deg) rotateY('+(p.yaw+Math.sin(p.phase)*11*amp)+'deg)'+squeeze;
      if (p.bubble <= 0 && options.bubbles && p.swim > .35) {
        p.bubble = 4 + Math.random()*6;
        const mouth = p.x + p.dir*size*.36*near/width;
        burst(mouth*100,(p.y-.012)*100,'#dcffff',1);
      }
    }
    for (let i=leaving.length;i--;) if (gone3(leaving[i],dt)) three.push(leaving[i]); else leaving.splice(i,1);
    for (const id of bodies.keys()) if (!byId.has(id)) bodies.delete(id);
    if (R3) {
      const show = three.length > 0;
      if (show || cv3.classList.contains('on')) R3.draw(three,width,height,{time:20+(now-born)/1000*(still3 ? .22 : 1),light:options.rays ? 1 : 0,gio:ReefGio(),lamp,rich:!window.LumaGfx || LumaGfx.tier() !== 'nhe'});
      cv3.classList.toggle('on',show);
    }
    for (const p of swimmers) { p.near = 0; if (!targets.has(p.id)) { p.aimed = false; p.rush = 1; } }
    for (const [id, {item}] of targets) {
      const p = swimmers.find(p => p.id === id);
      if (!item) { if (p) { p.aimed = false; p.rush = 1.3; } continue; }
      if (!p || time-item.data.time < 300) continue;
      const b3 = R3 && cv3.classList.contains('on') ? bodies.get(id) : null;
      if (item.held) { if (chew(p,b3,item,dt,time)) { save(); renderAll(); break; } continue; }
      const m = mouthOf(p,b3), body = b3 ? b3.px : size, far = Math.hypot(m.x-item.x*width,m.y-item.y*height);
      // tới gần thì khựng lại ngắm, há miệng, rồi phóng tới
      if (!p.aimed && far < body*1.1) { p.aimed = true; p.aim = .24; }
      if (p.aimed) { p.aim -= dt; p.rush = p.aim > 0 ? .12 : 1.8; if (b3 && p.aim > 0) b3.joy = Math.max(b3.joy,.35); } else p.rush = 1.15;
      p.near = clamp(1.6-far/(body*.4),0,1);
      if (b3) {                                                                // cá 3D: miệng phải tới đúng viên mồi
        p.wait = far < body*.62 ? (p.wait||0)+dt : 0;
        // quay mặt về mồi rồi mới đớp; gần miệng là mồi bị hút vào
        if ((far > body*.27 || Math.abs(Math.cos(b3.yaw)) < .6) && p.wait < 1.4) continue;
        p.wait = 0;
      } else if (Math.abs(p.x-item.x)*width > size*.51 || Math.abs(p.y-item.y)*height > size*.4) continue;
      item.held = {id,t:0,n:0,s:1,turn:0};
    }
  }
  requestAnimationFrame(frame);

  const applyFrame = () => tank.classList.toggle('framed', !!st.frame);
  function sync() {
    applyFrame();
    if (current !== st.activeTank) {
      if (drag) endDrag({pointerId:drag.pointer});
      moving = null;
      current = st.activeTank;
      selected = null;
    }
    const ids = fish().map(f => f.id);
    school.spots(Object.keys(layout()).map(id => { const d = layout()[id]; return {x:d.x/100,y:clamp(d.y/100-(id === 'bridge' ? .06 : .17),.3,.9)}; }));
    syncPellets();
    school.sync(ids);
    draw();
  }

  const foodBar = $('foodBar');
  foodBar.addEventListener('pointerdown', e => {
    const source = e.target.closest('[data-drag]');
    if (!source || !e.isPrimary || e.button !== 0 || !st.food[source.dataset.drag] || editing) return;
    foodBar.setPointerCapture(e.pointerId);
    const ghost = document.createElement('i');
    ghost.className = 'pellet held';
    ghost.dataset.kind = source.dataset.drag;
    document.body.append(ghost);
    drag = {ghost, food:source.dataset.drag, pointer:e.pointerId, sx:e.clientX, sy:e.clientY};
    move(e);
  });
  function move(e) {
    if (drag?.pointer !== e.pointerId) return;
    if (Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy) > 12) drag.moved = true;
    drag.ghost.hidden = !drag.moved;
    drag.ghost.style.left = e.clientX+'px';
    drag.ghost.style.top = e.clientY+'px';
    const box = tank.getBoundingClientRect();
    const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
    tank.classList.toggle('aiming',inside);
    drag.x = inside ? clamp((e.clientX-box.left)/box.width,.012,.988) : null;
    tank.style.setProperty('--aim',drag.x*100+'%');
  }
  function endDrag(e) {
    if (drag?.pointer !== e.pointerId) return;
    if (e.type === 'pointerup') {
      move(e);
      if (!drag.moved) sprinkle(drag.food);
      else if (drag.x !== null) drop(drag.food,drag.x);
    }
    tank.classList.remove('aiming');
    drag.ghost.remove();
    drag = null;
  }
  foodBar.onpointermove = move;
  foodBar.onpointerup = foodBar.onpointercancel = foodBar.onlostpointercapture = endDrag;
  foodBar.addEventListener('click', e => {
    const source = e.target.closest('[data-drag]');
    if (!source) return;
    if (!st.food[source.dataset.drag]) buyFood(source.dataset.drag);
    else if (!e.detail) sprinkle(source.dataset.drag);
  });

  const art = id => '<img alt="" draggable="false" src="decor/'+id+'.webp">';
  function style(el,d) {
    el.style.cssText = 'left:'+d.x+'%;top:'+d.y+'%;width:min('+d.size+'cqw,'+d.size*1.3+'cqh);--flip:'+(d.flip?-1:1)+';--hue:'+d.mode*85+'deg';
  }
  // Cá bơi vòng sau cầu, thấy qua lòng vòm. Cầu là ảnh phẳng nên chỉ đổi lớp trước/sau khi không con nào đang chạm vùng cầu.
  let che = false, cauDoi = 6, cauCon = null;
  function quaCau(dt) {
    const d = layout().bridge;
    if (!d || d.front || editing) { if (che) datChe(false); return; }
    const w = Math.min(d.size/100*width,d.size*1.3/100*height), cx = d.x/100*width, cy = d.y/100*height-w/2;
    const cham = p => { const r = (p.size||size)*.55; return Math.abs(p.x*width-cx) < w/2+r && Math.abs(p.y*height-cy) < w/2+r; };
    if (che) { const p = swimmers.find(q => q.id === cauCon); if ((!p || !p.via) && !swimmers.some(cham)) datChe(false); return; }
    if ((cauDoi -= dt*options.pace) > 0) return;
    cauDoi = 1;
    if (swimmers.some(cham)) return;
    const y = (d.y/100*height-w*.27)/height;
    const ds = swimmers.filter(p => { const r = (p.size||size)*.62, l = cx-w/2-r, h = cx+w/2+r; return !p.needs && !p.via && !targets.has(p.id) && !cho.has(p.id) && p.kind !== 'arowana' && l > r*.8 && h < width-r*.8; });
    if (!ds.length) return;
    const p = ds[Math.floor(Math.random()*ds.length)], r = (p.size||size)*.62, a = {x:(cx-w/2-r)/width,y}, b = {x:(cx+w/2+r)/width,y};
    school.send(p.id,p.x*width < cx ? [a,b] : [b,a]); cauCon = p.id; datChe(true); cauDoi = 16+Math.random()*16;
  }
  function datChe(on) { che = on; const el = props.querySelector('[data-prop=bridge]'); if (el) el.classList.toggle('che',on); }
  function draw() {
    props.replaceChildren();
    for (const item of A.DECOR) {
      const d = layout()[item.id];
      if (!d) continue;
      const el = document.createElement('button');
      el.dataset.prop = item.id;
      el.className = 'prop' + (editing && selected === item.id ? ' picked' : '');
      el.title = item.name+' · '+(editing?'Kéo để di chuyển':item.effect);
      el.setAttribute('aria-label',el.title);
      el.innerHTML = art(item.id);
      el.classList.toggle('front', d.front);
      el.classList.toggle('che',che && item.id === 'bridge');
      el.classList.toggle('lit',item.id === 'lamp' && !!d.mode);
      style(el,d);
      props.append(el);
    }
  }
  function shop(body) {
    const tools = $('tools'), d = layout()[selected];
    tools.hidden = !editing;
    if (!editing) return;
    tools.innerHTML = d ? '<button data-tool="smaller" aria-label="Thu nhỏ">−</button><button data-tool="larger" aria-label="Phóng to">+</button><button data-tool="flip">Lật</button><button data-tool="layer" title="Đổi lớp trước hoặc sau đàn cá">'+(d.front?'Ra sau':'Ra trước')+'</button><button data-tool="store">Cất</button><button data-tool="done">Xong</button>' :
      '<small>Mua một lần, dùng ở mọi bể. Kéo đồ để sắp xếp.</small>';
    const fr = A.FRAMES.map(item => {
      const owned = st.frames.includes(item.id), on = st.frame === item.id;
      const label = on ? 'Gỡ khung' : owned ? 'Dùng khung' : 'Mua '+item.cost+'<i class="gI"></i>';
      return '<div class="decorCard frameCard"><img src="img/frame.webp" alt=""><div><b>'+item.name+'</b><small>'+item.effect+'. Mua một lần, tùy chọn bật tắt.</small>'+
        '<button class="miniBtn '+(on ? 'ghost' : '')+'" data-frame="'+item.id+'" '+(!owned && readWallet().gold < item.cost ? 'disabled':'')+'>'+label+'</button></div></div>';
    }).join('');
    body.innerHTML = fr + A.DECOR.map(item => {
      const owned = st.decor.includes(item.id), placed = layout()[item.id];
      const label = placed ? (selected === item.id ? 'Đang chọn' : 'Chỉnh') : owned ? 'Đặt vào bể' : 'Mua '+item.cost+'<i class="gI"></i>';
      return '<div class="decorCard">'+art(item.id)+'<b>'+item.name+'</b><small>'+item.effect+'</small><button class="miniBtn" data-item="'+item.id+'" '+(!owned && readWallet().gold < item.cost ? 'disabled':'')+'>'+label+'</button></div>';
    }).join('');
  }
  const ask = o => LumaConfirm.ask(Object.assign({root:reef,gold:readWallet().gold},o));
  $('panelBody').addEventListener('click', async e => {
    const fid = e.target.closest('[data-frame]')?.dataset.frame;
    if (fid) {
      if (!st.frames.includes(fid)) {
        const fr = A.FRAMES.find(x => x.id === fid);
        if (readWallet().gold < fr.cost) return toast('Chưa đủ Vàng.');
        if (!await ask({kicker:'MUA KHUNG BỂ', art:'<img src="img/frame.webp" alt="">', title:fr.name, lines:[LumaConfirm.esc(fr.effect)], cost:fr.cost})) return;
        const r = A.buyFrame(st,fid,readWallet().gold);
        if (!r.ok) return toast('Chưa đủ Vàng.');
        writeWallet(r.goldAfter);
      } else A.setFrame(st, st.frame === fid ? '' : fid);
      save(); applyFrame(); renderAll();
      return;
    }
    const id = e.target.closest('[data-item]')?.dataset.item;
    if (!editing || !id) return;
    if (!st.decor.includes(id)) {
      const di = A.DECOR.find(x => x.id === id);
      if (readWallet().gold < di.cost) return toast('Chưa đủ Vàng.');
      if (!await ask({kicker:'MUA ĐỒ TRANG TRÍ', art:art(id), title:di.name, lines:[LumaConfirm.esc(di.effect),'Mua một lần, dùng ở mọi bể.'], cost:di.cost})) return;
      const r = A.buyDecor(st,id,readWallet().gold);
      if (!r.ok) return toast('Chưa đủ Vàng.');
      writeWallet(r.goldAfter);
    }
    selected = id;
    const n = Object.keys(layout()).length;
    if (!layout()[id]) A.placeDecor(st,id,{x:[24,76,50,11,89,38][n], y:95-n%2*8, size:20});
    save();
    renderAll();
  });
  $('tools').onclick = e => {
    const op = e.target.dataset.tool, d = layout()[selected];
    if (!d || !op) return;
    if (op === 'done') return document.querySelector('[data-tab=tank]').click();
    const size = d.size + (op === 'larger' ? 4 : op === 'smaller' ? -4 : 0);
    A.placeDecor(st,selected,op === 'store' ? null : {...d,size, front:op === 'layer' ? !d.front : d.front, flip:op === 'flip' ? !d.flip : d.flip});
    save();
    renderAll();
  };

  let moving;
  props.onpointerdown = e => {
    const el = e.target.closest('[data-prop]');
    if (!el || !editing || !e.isPrimary) return;
    selected = el.dataset.prop;
    moving = {el, pointer:e.pointerId, x:e.clientX, y:e.clientY, start:{...layout()[selected]}};
    el.setPointerCapture(e.pointerId);
  };
  props.onpointermove = e => {
    if (moving?.pointer !== e.pointerId) return;
    const box = props.getBoundingClientRect(), d = moving.start;
    A.placeDecor(st,selected,{...d, x:d.x+100*(e.clientX-moving.x)/box.width, y:d.y+100*(e.clientY-moving.y)/box.height});
    style(moving.el,layout()[selected]);
  };
  props.onpointerup = props.onpointercancel = props.onlostpointercapture = e => {
    if (moving?.pointer !== e.pointerId) return;
    moving = null;
    save();
    draw();
    shop($('panelBody'));
  };
  props.onclick = e => {
    const el = e.target.closest('[data-prop]');
    if (!el || editing) return;
    const id = el.dataset.prop, d = layout()[id];
    if (id === 'lamp' || id === 'crystal') {
      d.mode = (d.mode+1) % (id === 'lamp'?2:4);
      save();
      draw();
    } else {
      if (id === 'bridge') school.call(d.x/100,d.y/100-.2);
      const box = tank.getBoundingClientRect(), rect = el.getBoundingClientRect();
      if (id === 'shell' || id === 'chest') burst(d.x,d.y-rect.height/box.height*36,id === 'chest'?'#ffcf56':'#dcffff');
      if (id !== 'bridge') sound('giot',d.x/100);
      if (id === 'coral') el.querySelector('img').animate({rotate:['0deg','-4deg','3deg','0deg']},{duration:750});
    }
  };
  tank.addEventListener('click',e => {
    if (editing || gliding || e.target.closest('button,a')) return;
    if (moment) { moment.t = moment.d; return; }
    const el = e.target.closest('[data-fish]');
    if (!el) {
      const r = tank.getBoundingClientRect(), x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
      if (!fish().length) return;
      if (y < .2) return feed();
      const ring = document.createElement('i'); ring.className = 'gokinh'; ring.style.cssText = 'left:'+x*100+'%;top:'+y*100+'%'; $('effects').append(ring); setTimeout(() => ring.remove(),900);
      sound('kinh',x); school.call(clamp(x,.12,.88),clamp(y,.18,.82),2.6,true);
      return;
    }
    const f = fish().find(f => String(f.id) === el.dataset.fish);
    if (!f) return;
    const again = el.classList.contains('showBar');
    if (onFish(f,again)) return;
    if (A.fishStage(f).hungry && !feedOne(f)) return;                          // chạm con đang đói là cho nó ăn luôn
    el.classList.add('showBar');
    clearTimeout(el._barT);
    el._barT = setTimeout(() => el.classList.remove('showBar'),3200);
    const rect = tank.getBoundingClientRect();
    burst((e.clientX-rect.left)/rect.width*100,(e.clientY-rect.top)/rect.height*100,'#cdfaff',4);
  });
  $('watch').onclick = () => {
    const full = tank.classList.toggle('watching');
    ReefSound.watch(full);
    $('watch').setAttribute('aria-pressed',full);
    $('watch').setAttribute('aria-label',full?'Thoát chế độ ngắm':'Ngắm toàn bể');
    $('watch').textContent = full?'×':'⛶';
  };
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && tank.classList.contains('watching')) $('watch').click();
  });
  function panel(tab,decor,body) {
    const before = editing;
    editing = tab === 'shop' && decor;
    reef.classList.toggle('editing',editing);
    $('shopMode').hidden = tab !== 'shop';
    $('stock').classList.toggle('on',!decor);
    $('objects').classList.toggle('on',decor);
    $('tools').hidden = !editing;
    if (before !== editing) draw();
    shop(body);
    return editing;
  }
  // Cá mới mua rơi từ đỉnh bể xuống chỗ nó bơi, rồi bọt nước bắn lên.
  function dropIn(id) {
    let tries = 0; cho.delete(id);
    const go = () => {
      const el = water.querySelector('[data-fish="'+id+'"]');
      if (!el) return ++tries < 8 && requestAnimationFrame(go);
      const i = [...water.children].indexOf(el), p = swimmers[i];
      const f3 = fish().find(f => f.id === id);
      if (f3 && R3 && R3.has(f3.speciesId)) {
        if (tries >= 90) { body3(f3).hide = false; return; }
        if (!p || p.id !== id || !R3.ready(f3.speciesId,f3.variant||'normal')) { tries++; body3(f3).hide = true; return requestAnimationFrame(go); }
        body3(f3).hide = false;
        body3(f3).drop = {t:0,d:options.calm ? .35 : 1.25,puff:.05};
        burst(p.x*100,3,'#dcffff',options.calm ? 4 : 26); gon(p.x,true);
        return;
      }
      const fall = (p ? p.y*height : height*.4) + size;
      const still = options.calm;
      el.classList.add('arriving');
      const a = el.animate([
        {transform:'translateY('+(-fall)+'px) rotate(-14deg)',opacity:.0},
        {transform:'translateY('+(-fall*.7)+'px) rotate(-8deg)',opacity:1,offset:.12},
        {transform:'translateY(0) rotate(0deg)',opacity:1}
      ],{duration:still ? 300 : 950,easing:'cubic-bezier(.45,.02,.85,.6)',composite:'add'});
      a.onfinish = () => {
        el.classList.remove('arriving');
        const q = swimmers[[...water.children].indexOf(el)];
        if (q) burst(q.x*100,q.y*100,'#dcffff',still ? 4 : 16);
      };
    };
    requestAnimationFrame(go);
  }
  return {hold: id => cho.add(id),sync,panel,dropIn,leave,bodies,feed,glide};

}
