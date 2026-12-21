/* Chuyển động chỉ phục vụ hiển thị, không ghi vào ví hay tiến trình nuôi. */
(function (root, factory) {
  if (typeof module === 'object') module.exports = factory;
  else root.createShoal = factory;
})(this, function createShoal(random = Math.random) {
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  let school = [], lure, time = 0;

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

  function call(x, y, seconds = 3.4) {
    lure = {x, y, until: time + seconds};
    school.forEach(p => { p.next = 0; });
  }

  function step(dt, width, height, size, gentle = false, meal) {
    time += dt;
    const marginX = Math.min(.45, size * .5 / width);
    const marginY = Math.min(.45, size * .42 / height);
    const playing = lure && time < lure.until;
    const speed = clamp(width * .12, 42, 120);
    school.forEach((p, i) => {
      if (time >= p.next && !playing) {
        p.next = time + 2.6 + random() * 4;
        p.tx = p.x < .5 ? .56 + .39 * random() : .05 + .39 * random();
        p.ty = .12 + .76 * random();
        // Theo bạn một đoạn, sau đó tách đàn.
        p.buddy = school.length > 1 && random() < .32 ? school[(i + 1) % school.length] : null;
      }
      const angle = time * 1.7 + i * 6.283 / school.length;
      const radius = Math.min(size * .58, height * .24);
      let x = p.buddy ? p.buddy.x : p.tx, y = p.buddy ? p.buddy.y : p.ty;
      if (playing) {
        x = lure.x + Math.cos(angle) * radius / width;
        y = lure.y + Math.sin(angle) * radius * .75 / height;
      }
      const target = meal instanceof Map ? meal.get(p.id) : meal;
      const eating = target && target.id === p.id;
      if (eating) {
        x = target.x;
        y = target.y;
      }
      let dx = (clamp(x, marginX, 1-marginX) - p.x) * width;
      let dy = (clamp(y, marginY, 1-marginY) - p.y) * height;
      const limit = speed * (gentle && !eating ? .55 : 1) * p.pace * (eating ? 3.4 : playing ? 2.35 : p.buddy ? 1.35 : 1);
      const scale = limit / Math.max(size * .55, Math.hypot(dx, dy));
      dx *= scale;
      dy = dy * scale + Math.sin(p.phase) * 7;
      for (const q of school) {
        if (eating || q === p) continue;
        const a = (p.x-q.x)*width, b = (p.y-q.y)*height;
        const distance = Math.max(1, Math.hypot(a,b));
        const push = Math.max(0, size * .81 - distance) * 2.8 / distance;
        dx += a * push;
        dy += b * push;
      }
      const ease = 1 - Math.exp(-dt * (playing ? 5 : 2.6));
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
  return {sync, call, step};
});
