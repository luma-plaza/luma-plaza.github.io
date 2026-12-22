/* Cờ mở Chrome cho các bài thử. Mặc định chạy ẩn; đặt biến HIEN=1 thì mở cửa sổ thật để xem trực tiếp.
   Dùng: spawn(CHROME, [...require('./cua-so.js')(số thứ tự), …]). Số thứ tự xếp các cửa sổ cạnh nhau. */
module.exports = (i = 0) => !process.env.HIEN ? ['--headless=new'] : ['--window-size=520,960', `--window-position=${(i % 4) * 440},${Math.floor(i / 4) % 3 * 60}`,
  '--no-default-browser-check', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion'];   // bị che vẫn chạy đủ tốc độ

/* Thư mục hồ sơ Chrome tạm, tự dọn: const dir = require('./cua-so.js').dir('lpvang-').
   Chrome cần vài giây mới thả hết tệp sau khi tắt, nên lúc bài thử thoát (kể cả thoát vì lỗi) một tiến trình riêng ở lại xóa.
   Bài bị giết ngang không kịp dọn thì lần chạy sau dọn hộ: mọi thứ trong <Temp>/luma-thu cũ hơn 3 giờ. */
const fs = require('fs'), path = require('path'), GOC = path.join(require('os').tmpdir(), 'luma-thu'), cua = [];
module.exports.dir = ten => {
  fs.mkdirSync(GOC, { recursive: true });
  if (!cua.length) process.on('exit', () => require('child_process').spawn(process.execPath, [__filename, ...cua], { detached: true, stdio: 'ignore', windowsHide: true }).unref());
  cua.push(fs.mkdtempSync(path.join(GOC, ten))); return cua[cua.length - 1];
};
if (require.main === module) (async () => {
  const nghi = ms => new Promise(r => setTimeout(r, ms)), trong = d => path.dirname(path.resolve(d)) === GOC;
  const xoa = d => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} return !fs.existsSync(d); };
  let con = process.argv.slice(2).filter(trong);
  for (let i = 0; i < 40 && con.length; i++) {
    con = con.filter(d => !xoa(d)); if (!con.length) break;
    // sau 5 giây vẫn kẹt: Chrome của chính bài này còn sống (bài thoát mà chưa tắt nó), tắt theo tên thư mục
    if (i === 10 && process.platform === 'win32') for (const d of con) try { require('child_process').execFileSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains('${path.basename(d)}') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`], { stdio: 'ignore', windowsHide: true }); } catch (e) {}
    await nghi(500);
  }
  for (const t of fs.readdirSync(GOC)) { const d = path.join(GOC, t); try { if (Date.now() - fs.statSync(d).mtimeMs > 3 * 3600e3) xoa(d); } catch (e) {} }
})();
