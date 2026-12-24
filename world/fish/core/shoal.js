/* Chuyển động chỉ phục vụ hiển thị, không ghi vào ví hay tiến trình nuôi. */
(function (root, factory) {
  if (typeof module === 'object') module.exports = factory;
  else root.createShoal = factory;
})(this, function createShoal(random = Math.random) {
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  let school = [], lure, time = 0, spots = [];

  function sync(ids) {
    school.forEach(p => { if (p.buddy && !ids.includes(p.buddy.id)) p.buddy = null; });
    school = ids.map((id, i) => school.find(p => p.id === id) || {
      id, x: .18 + (i * .37) % .62, y: .32 + (i * .29) % .48,
      vx: 0, vy: 0, phase: random() * 6.28, next: 0, dir: 1, yaw: 0,
      pace: .85 + random() * .35, tilt: 0, swim: .3, bubble: 2 + random() * 5,
      depth: .86 + ((i * 7) % 11) / 11 * .22
    });
    lure = null;
  }

  // Tính nết từng loài (chỉ cá 3D đặt p.kind): lop = tầng nước hay ở, toc = tốc độ, dan = đi thành đàn, rieng = giữ khoảng cách, nghi = thời gian đứng một chỗ
  const NET = {
    guppy: {lop: [.12, .60], toc: 1.15, nghi: 1}, goldfish: {lop: [.38, .80], toc: .72, nghi: 1.3}, neon: {lop: [.28, .68], toc: 1.2, dan: 1, nghi: 1},
    betta: {lop: [.22, .62], toc: .55, rieng: 1.7, nghi: 1.8}, angel: {lop: [.26, .66], toc: .48, nghi: 2.2}, koi: {lop: [.50, .84], toc: .85, nghi: 1.4},
    discus: {lop: [.34, .72], toc: .50, nghi: 2}, arowana: {lop: [.10, .30], toc: .95, nghi: 1.6}
  };
  // Chọn chỗ đến: thử vài điểm, lấy điểm vắng nhất để đàn dàn ra khắp bể
  function roam(p, net) {
    // thỉnh thoảng ghé chơi quanh cầu, đèn, san hô trong bể
    if (spots.length && !p.needs && p.kind !== 'arowana' && random() < .24) {
      const s = spots[Math.floor(random()*spots.length)]; p.tx = clamp(s.x + (random()-.5)*.12,.06,.94); p.ty = s.y; return;
    }
    let best = -1;
    for (let k = 0; k < 5; k++) {
      const x = p.x < .5 ? .5 + .45 * random() : .05 + .45 * random(), y = p.needs ? .1 + .12 * random() : net.lop[0] + (net.lop[1] - net.lop[0]) * random();
      let free = 1; for (const q of school) if (q !== p && !(net.dan && q.kind === p.kind)) free = Math.min(free, Math.hypot(x - (q.tx === undefined ? q.x : q.tx), y - (q.ty === undefined ? q.y : q.ty)));
      if (free > best) { best = free; p.tx = x; p.ty = y; }
    }
  }

  // glass: gõ vào kính, cá tới nơi thì quay mặt ra nhìn người xem
  function call(x, y, seconds = 3.4, glass = false) {
    lure = {x, y, glass, until: time + seconds};
    school.forEach(p => { p.next = 0; });
  }

  function step(dt, width, height, size, gentle = false, meal) {
    time += dt;
    const playing = lure && time < lure.until;
    const speed = clamp(width * .12, 42, 120);
    school.forEach((p, i) => {
      const s = p.size || size, marginX = Math.min(.45, s * .5 / width), marginY = Math.min(.45, s * .42 / height);
      if (p.via && (p.needs || time > p.via.until)) p.via = null;
      if (time >= p.next && !playing && !p.via) {
        const net = NET[p.kind];
        p.next = time + (2.6 + random() * 4) * (net ? net.nghi : 1);
        if (net) {
          roam(p, net);
          // cá đi đàn bám con đầu đàn cùng loài, mỗi con lệch một chút
          const head = net.dan && !p.needs ? school.find(q => q.kind === p.kind) : null;
          p.buddy = null; p.lead = head && head !== p ? head : null; p.ox = -.05 - random() * .14; p.oy = (random() - .5) * .16;
        } else {
        p.tx = p.x < .5 ? .56 + .39 * random() : .05 + .39 * random();
        p.ty = p.needs ? .1 + .12 * random() : .12 + .76 * random();   // needs: cá 3D đang đói thì lảng vảng gần mặt nước
        // Theo bạn một đoạn, sau đó tách đàn.
        p.buddy = school.length > 1 && random() < .32 ? school[(i + 1) % school.length] : null;
        }
      }
      const angle = time * 1.7 + i * 6.283 / school.length;
      const radius = Math.min(size * .58, height * .24);
      let x = p.buddy ? p.buddy.x : p.tx, y = p.buddy ? p.buddy.y : p.ty;
      if (p.lead) { if (school.includes(p.lead) && !p.lead.needs) { x = p.lead.x + p.ox * (p.lead.want || p.lead.dir); y = p.lead.y + p.oy; } else p.lead = null; }
      // bơi vòng sau cầu: tới mép này rồi băng sang mép kia
      if (p.via) {
        const v = p.via.pts[p.via.leg]; x = v.x; y = v.y;
        if (Math.hypot((clamp(x,marginX,1-marginX)-p.x)*width,(clamp(y,marginY,1-marginY)-p.y)*height) < s*.3 && ++p.via.leg >= p.via.pts.length) { p.via = null; p.next = 0; }
      }
      if (playing) {
        x = lure.x + Math.cos(angle) * radius / width;
        y = lure.y + Math.sin(angle) * radius * .75 / height;
      }
      p.look = !!(playing && lure.glass && Math.hypot((p.x-x)*width,(p.y-y)*height) < size*.55);
      const target = meal instanceof Map ? meal.get(p.id) : meal;
      const eating = target && target.id === p.id;
      if (eating) {
        x = target.x;
        y = target.y;
      }
      let dx = (clamp(x, marginX, 1-marginX) - p.x) * width;
      let dy = (clamp(y, marginY, 1-marginY) - p.y) * height;
      const limit = speed * (gentle && !eating ? .55 : 1) * p.pace * (NET[p.kind] && !eating && !playing ? NET[p.kind].toc : 1) * (eating ? 3.4 * (p.rush || 1) : playing ? 2.35 : p.buddy ? 1.35 : 1);
      const scale = limit / Math.max(eating && p.size ? p.size * (p.rush > 1.2 ? .5 : .22) : size * .55, Math.hypot(dx, dy));
      dx *= scale;
      dy = dy * scale + Math.sin(p.phase) * 7;
      for (const q of school) {
        if (eating || q === p) continue;
        const a = (p.x-q.x)*width, b = (p.y-q.y)*height;
        const distance = Math.max(1, Math.hypot(a,b));
        const room = p.size && q.size ? (p.size + q.size) * .40 * (NET[p.kind] && NET[p.kind].rieng || 1) * (p.lead === q || (p.lead && p.lead === q.lead) ? .6 : 1) : size * .81;
        const push = Math.max(0, room - distance) * 2.8 / distance;
        dx += a * push;
        dy += b * push;
      }
      if (eating && target.face) p.want = target.face;         // sát mồi hoặc đang nhai: giữ mặt về phía mồi, không quay qua quay lại
      else if (Math.abs(dx) > limit * .3) p.want = Math.sign(dx);   // hướng muốn bơi, có trước khi vận tốc đổi dấu: cá 3D quay đầu theo hướng này
      const ease = 1 - Math.exp(-dt * (eating && p.rush > 1.2 ? 9 : playing ? 5 : 2.6));
      p.vx += (dx - p.vx) * ease;
      p.vy += (dy - p.vy) * ease;
      p.phase += dt * (2.5 + Math.hypot(p.vx,p.vy) * .04);
      p.x = clamp(p.x + dt*p.vx/width, marginX, 1-marginX);
      p.y = clamp(p.y + dt*p.vy/height, marginY, 1-marginY);
      // Nghiêng mình và biên độ vẫy đuôi đổi từ từ, không giật theo từng khung
      p.tilt += (clamp(p.vy * .37, -17, 17) - p.tilt) * (1 - Math.exp(-dt * 6));
      p.swim += (clamp(Math.hypot(p.vx, p.vy) / 70, .22, 1) - p.swim) * (1 - Math.exp(-dt * 3));
      p.bubble -= dt * (.4 + p.swim);
      if (Math.abs(p.vx) > 9) p.dir = Math.sign(p.vx);
      p.yaw += ((p.dir < 0 ? 180 : 0) - p.yaw) * (1 - Math.exp(-dt*9));
    });
    return school;
  }
  // cho một con đi qua các điểm pts lần lượt
  function send(id, pts, seconds = 14) { const p = school.find(q => q.id === id); if (p) { p.via = {pts, leg:0, until:time+seconds}; p.buddy = p.lead = null; } return !!p; }
  return {send, spots: list => { spots = list; }, sync, call, step};
});
