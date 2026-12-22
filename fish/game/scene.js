/* Phần hiển thị bể và thao tác kéo bằng chuột hoặc ngón tay. */
function createReefScene({st,options, save, toast, renderAll, updateFood, readWallet, writeWallet}) {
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

  function drop(food,x) {
    if (!A.dropFood(st,food,x,Date.now())) return toast('Kho đã hết ' + A.foodById(food).name + '.');
    save();
    syncPellets();
    updateFood();
  }

  function drift(time) {
    targets.clear();
    if (!pellets.size) return;
    const available = fish().filter(f => A.fishStage(f).hungry);
    for (const item of pellets.values()) {
      const {data,node} = item;
      const age = Math.max(0,(time-data.time)/1000);
      const bottom = Math.max(0,age-4);
      const phase = data.x*12 + data.time%19;
      item.x = clamp(data.x + .025*(Math.sin(bottom*.58+phase)-Math.sin(phase)),.018,.982);
      item.y = Math.min(1,age/4)*.91 + .009*Math.sin(bottom*1.6);
      node.style.transform = 'translate3d('+item.x*width+'px,'+item.y*height+'px,0) translate(-50%,-50%)';
      let closest = Infinity, id;
      for (const f of available) {
        if (targets.has(f.id) || A.byId(f.speciesId).food !== data.food) continue;
        const p = swimmers.find(p => p.id === f.id);
        if (!p) continue;
        const distance = Math.hypot((p.x-item.x)*width,(p.y-item.y)*height);
        if (distance < closest) { id = p.id; closest = distance; }
      }
      if (id !== undefined) {
        item.id = id;
        targets.set(id,item);
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now-last)/1000);
    last = now;
    if (!width || !height || document.hidden || (window.LumaGuide && LumaGuide.running()) || (window.LumaConfirm && LumaConfirm.isOpen())) return; // hướng dẫn gợi ý đang hiện: bể đứng yên
    const time = Date.now();
    drift(time);
    swimmers = school.step(dt*options.pace,width,height,size,options.calm,targets);
    for (let i=0;i<swimmers.length;i++) {
      const p = swimmers[i];
      const el = water.children[i];
      if (!el) continue;
      const still = reduced.matches || options.calm;
      // Cá phía dưới và cá gần to hơn, cá xa nhạt hơn và nằm sau.
      const near = p.depth * (.92 + .14*p.y);
      el.style.transform = 'translate3d('+p.x*width+'px,'+(p.y*height+(still ? 0 : Math.sin(p.phase*.5)*2.4*p.swim))+'px,0) translate(-50%,-50%) scale('+near.toFixed(3)+')';
      if (el._depth !== p.depth) {
        el._depth = p.depth;
        el.style.zIndex = Math.round(p.depth*100);
        el.style.setProperty('--tone',(.7+.3*(p.depth-.86)/.22).toFixed(2));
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
    for (const [id, item] of targets) {
      const p = swimmers.find(p => p.id === id);
      if (!p || time-item.data.time < 300) continue;
      const dx = Math.abs(p.x-item.x)*width, dy = Math.abs(p.y-item.y)*height;
      if (dx > size*.51 || dy > size*.4) continue;
      if (A.eatPellet(st,id,item.data,time)) {
        burst(item.x*100,item.y*100,'#b6ffde',6);
        toast(A.byId(fish().find(f => f.id === id).speciesId).name+' đã ăn!',1300);
        save();
        renderAll();
        break;
      }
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
    syncPellets();
    school.sync(ids);
    draw();
  }

  const foodBar = $('foodBar');
  foodBar.addEventListener('pointerdown', e => {
    const source = e.target.closest('[data-drag]');
    if (!source || !e.isPrimary || e.button !== 0 || !st.food[source.dataset.drag]) return;
    foodBar.setPointerCapture(e.pointerId);
    const ghost = document.createElement('i');
    ghost.className = 'pellet held';
    ghost.dataset.kind = source.dataset.drag;
    document.body.append(ghost);
    drag = {ghost, food:source.dataset.drag, pointer:e.pointerId};
    move(e);
  });
  function move(e) {
    if (drag?.pointer !== e.pointerId) return;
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
      if (drag.x !== null) drop(drag.food,drag.x);
    }
    tank.classList.remove('aiming');
    drag.ghost.remove();
    drag = null;
  }
  foodBar.onpointermove = move;
  foodBar.onpointerup = foodBar.onpointercancel = foodBar.onlostpointercapture = endDrag;
  foodBar.addEventListener('click', e => {
    const source = e.target.closest('[data-drag]');
    if (source && !e.detail) drop(source.dataset.drag,.5);
    else if (source) toast('Giữ rồi kéo thức ăn vào bể.');
  });

  const art = id => '<img alt="" draggable="false" src="decor/'+id+'.webp">';
  function style(el,d) {
    el.style.cssText = 'left:'+d.x+'%;top:'+d.y+'%;width:min('+d.size+'cqw,'+d.size*1.3+'cqh);--flip:'+(d.flip?-1:1)+';--hue:'+d.mode*85+'deg';
  }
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
      if (id === 'coral') el.querySelector('img').animate({rotate:['0deg','-4deg','3deg','0deg']},{duration:750});
    }
  };
  water.onclick = e => {
    const el = e.target.closest('[data-fish]');
    if (!el || editing) return;
    const f = fish().find(f => String(f.id) === el.dataset.fish);
    if (!f) return;
    const sp = A.byId(f.speciesId);
    el.classList.add('showBar');
    clearTimeout(el._barT);
    el._barT = setTimeout(() => el.classList.remove('showBar'),3200);
    const rect = tank.getBoundingClientRect();
    burst((e.clientX-rect.left)/rect.width*100,(e.clientY-rect.top)/rect.height*100,'#cdfaff',4);
  };
  $('watch').onclick = () => {
    const full = tank.classList.toggle('watching');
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
    let tries = 0;
    const go = () => {
      const el = water.querySelector('[data-fish="'+id+'"]');
      if (!el) return ++tries < 8 && requestAnimationFrame(go);
      const i = [...water.children].indexOf(el), p = swimmers[i];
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
  return {sync,panel,dropIn};

}
