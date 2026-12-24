/* Trang riêng của World, Card trên Cloudflare Pages. Pages tự cắt đuôi .html (chuyển /fish/ran.html sang /fish/ran), mà nút Back và các game nhận trang theo đuôi đó:
   ở đây trả thẳng nội dung, giữ nguyên địa chỉ, giống GitHub Pages. Ảnh, tiếng, mã không qua đây (_routes.json). */
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!/\.html$/i.test(u.pathname)) return env.ASSETS.fetch(req);
    u.pathname = u.pathname.replace(/(^|\/)index\.html$/i, '$1').replace(/\.html$/i, '');
    return env.ASSETS.fetch(new Request(u, req));
  }
};
