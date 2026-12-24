/* LUMA SWIM — đo khung hình và tự chỉnh độ nét. Phần này không dùng gì của trang nên chạy được trong Node (swim/selftest.js). Sơ đồ các tệp ở đầu swim.js. */

/* Tự chỉnh độ nét, nhắm đủ 60 khung/giây. Mỗi nửa giây gọi nhip(ms trung bình, giây hiện tại, lúc này có khó thấy không) → trả độ nét mới hoặc 0 (giữ nguyên).
   - Dưới ~57 khung/giây trong hai nhịp liền thì hạ một nấc; tụt nặng thì hạ ngay hai nấc.
   - Hạ hai lần mà không nhanh hơn thì lỗi không nằm ở độ nét (máy khóa 30 khung/giây, CPU nghẽn): trả lại mức cũ và thôi.
   - Đủ nhanh một lúc thì thử tăng lại một nấc; tăng mà tụt thì lùi và lần sau chờ lâu gấp đôi. */
export class DoNet {
  constructor(k = 1) { this.k = k; this.cham = 0; this.on = 0; this.cho = 8; this.thu = 0; this.tran = 1; this.haTu = 0; this.haMs = 0; this.haN = 0; this.thoi = false; this.NAC = [1, .88, .77, .68, .6]; }
  nac(d) { const a = this.NAC, i = a.reduce((b, v, j) => Math.abs(v - this.k) < Math.abs(a[b] - this.k) ? j : b, 0); return a[Math.max(0, Math.min(a.length - 1, i + d))]; }
  dat(k) { if (k === this.k) return 0; this.k = k; this.cham = 0; this.on = 0; return k; }
  nhip(ms, t, khuat) {
    if (!(ms > 0) || this.thoi) return 0;
    if (ms > 17.6) {
      this.on = 0; this.cham++;
      if (this.thu && t - this.thu < 4) { this.thu = 0; this.cho = Math.min(120, this.cho * 2); return this.dat(this.nac(1)); }      // vừa thử tăng mà tụt
      if (this.cham < 2 && ms < 26) return 0;
      if (this.haN >= 2 && ms > this.haMs * .93) { this.thoi = true; return this.dat(this.haTu); }
      if (this.k <= .6) return 0;
      if (!this.haN) { this.haTu = this.k; this.haMs = ms; } this.haN++;
      return this.dat(this.nac(ms > 26 ? 2 : 1));
    }
    this.cham = 0; this.haN = 0; if (this.k >= 1) return 0;
    this.on += .5; if (this.on < this.cho || !khuat && this.on < this.cho + 6) return 0;
    this.thu = t; return this.dat(this.nac(-1));
  }
}

/* Sổ đo một ván (?do=1): khung nào trễ hơn 25 ms, ở mét nào, độ nét đổi lúc nào. */
export class SoDo {
  constructor() { this.xoa(); }
  xoa() { this.k = []; this.tre = []; this.net = []; }
  khung(ms, met) { this.k.push(ms); if (ms > 25) this.tre.push([Math.round(ms), Math.round(met)]); if (this.k.length > 40000) this.k.splice(0, 10000); }
  doi(net, met) { this.net.push([net, Math.round(met)]); }
  tong() {
    const a = this.k.slice().sort((x, y) => x - y), n = a.length; if (!n) return null; const s = a.reduce((x, y) => x + y, 0), p = q => a[Math.min(n - 1, Math.floor(n * q))];
    return {giay: s / 1000, fps: 1000 * n / s, giua: p(.5), p95: p(.95), p99: p(.99), xau: a[n - 1], tre: this.tre.length, nang: this.tre.slice().sort((x, y) => y[0] - x[0]).slice(0, 8), net: this.net};
  }
}
