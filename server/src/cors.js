/* CORS dùng chung cho mọi đường của máy chủ LUMA Plaza (một nơi duy nhất, sửa danh sách ở đây).
 * Trang web công khai: GitHub Pages của tổ chức luma-plaza (https://luma-plaza.github.io/); địa chỉ cũ haiduy2405.github.io vẫn cho phép tạm.
 * Máy dev: localhost / 127.0.0.1 cổng nào cũng được. App: Capacitor.
 */
export const ORIGINS = ['https://luma-plaza.github.io', 'https://playlumaworld.pages.dev', 'https://playlumacard.pages.dev', 'https://haiduy2405.github.io', 'http://localhost:8741', 'http://127.0.0.1:8741', 'https://localhost', 'http://localhost', 'capacitor://localhost'];
const DEV = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
// Máy chủ thử (luma-poker-thu, docs/TRANG-THU.md) chỉ nhận trang thử; máy chủ thật không nhận trang thử, để hai bên không lẫn dữ liệu.
const THU = ['https://luma-plaza-thu.haiduy2405.workers.dev', 'https://thu.playlumaworld.pages.dev', 'https://thu.playlumacard.pages.dev'];
const nhan = req => /^luma-poker-thu\./.test(new URL(req.url).hostname) ? THU : ORIGINS;
export const originOk = (o, req) => nhan(req).includes(o) || DEV.test(o || '');
export function cors(req, methods = 'GET,POST,OPTIONS', headers = 'Content-Type') {
  const o = req.headers.get('Origin') || '';
  return { 'Access-Control-Allow-Origin': originOk(o, req) ? o : nhan(req)[0], 'Access-Control-Allow-Methods': methods, 'Access-Control-Allow-Headers': headers, 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
}
