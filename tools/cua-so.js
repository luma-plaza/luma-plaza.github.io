/* Cờ mở Chrome cho các bài thử. Mặc định chạy ẩn; đặt biến HIEN=1 thì mở cửa sổ thật để xem trực tiếp.
   Dùng: spawn(CHROME, [...require('./cua-so.js')(số thứ tự), …]). Số thứ tự xếp các cửa sổ cạnh nhau. */
module.exports = (i = 0) => !process.env.HIEN ? ['--headless=new'] : ['--window-size=520,960', `--window-position=${(i % 4) * 440},${Math.floor(i / 4) % 3 * 60}`,
  '--no-default-browser-check', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion'];   // bị che vẫn chạy đủ tốc độ
