/* CORS dùng chung cho mọi đường của máy chủ LUMA Plaza (một nơi duy nhất, sửa danh sách ở đây).
 * Trang web công khai: GitHub Pages của tổ chức luma-plaza (https://luma-plaza.github.io/); địa chỉ cũ haiduy2405.github.io vẫn cho phép tạm.
 * Máy dev: localhost / 127.0.0.1 cổng nào cũng được. App: Capacitor.
 */
export const ORIGINS = ['https://luma-plaza.github.io', 'https://haiduy2405.github.io', 'http://localhost:8741', 'http://127.0.0.1:8741', 'https://localhost', 'http://localhost', 'capacitor://localhost'];
const DEV = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
export const originOk = o => ORIGINS.includes(o) || DEV.test(o || '');
export function cors(req, methods = 'GET,POST,OPTIONS', headers = 'Content-Type') {
  const o = req.headers.get('Origin') || '';
  return { 'Access-Control-Allow-Origin': originOk(o) ? o : ORIGINS[0], 'Access-Control-Allow-Methods': methods, 'Access-Control-Allow-Headers': headers, 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
}
