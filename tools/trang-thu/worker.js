/* Trang thử luma-plaza-thu: tệp tĩnh do Cloudflare trả thẳng; chỉ khi không khớp tệp nào mới vào đây, để địa chỉ thư mục chạy giống GitHub Pages. */
export default {
  async fetch(req, env) {
    const u = new URL(req.url), lay = p => env.ASSETS.fetch(new Request(new URL(p, u), { method: req.method, headers: req.headers }));
    if (u.pathname.endsWith('/')) return lay(u.pathname + 'index.html');
    if (!/\.[a-z0-9]+$/i.test(u.pathname) && (await lay(u.pathname + '/index.html')).ok) return Response.redirect(u.origin + u.pathname + '/' + u.search, 301);
    return new Response('Không có trang này', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
};
