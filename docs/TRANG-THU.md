# Trang thử: Sếp chơi trước, duyệt rồi mới lên thật

Sếp chốt 24/12/2026. Mọi bản mới qua trang thử trước; chỉ lên trang thật khi Sếp nói "lên thật" cho đúng số bản đó.

| | Trang thật | Trang thử |
|---|---|---|
| Web | https://luma-plaza.github.io (GitHub Pages, nhánh `master` trên GitHub) | https://luma-plaza-thu.haiduy2405.workers.dev (Cloudflare Worker `luma-plaza-thu`) |
| Máy chủ | `luma-poker` | `luma-poker-thu`, dữ liệu riêng |
| Quản trị | `/quan-tri/index.html` | cùng đường dẫn, sổ riêng |

## Quy trình
1. Sửa, `npm test`, tăng số bản (`python tools/bump.py --build --poker <tệp…>`), commit.
2. `node tools/len-thu.js` (khoảng 1 phút): lấy đúng commit, lên máy chủ thử nếu mã máy chủ đổi, lên web thử, so từng tệp. Rồi `node tools/thu-trang-thu.js [thư-mục-ảnh]`.
3. Báo Sếp số bản và những chỗ cần thử. Sửa tiếp thì tăng số bản rồi lên thử lại.
4. Sếp nói "lên thật": `node tools/len-that.js lpz-vNNN` để xem sẽ đổi gì, rồi thêm `--len`. Xong thì `THAT=1 node tools/thu-trang-thu.js`. Lệnh từ chối nếu khác bản đang ở trang thử, số bản không lớn hơn trang thật, hoặc `origin/master` có commit chưa gộp. Tài liệu và bộ kiểm khác nhau thì không sao.

Trang thử chỉ chứa một bản một lúc: hai phiên cùng muốn thử thì gộp nhánh trước, đừng đè bản Sếp đang thử.

## Hai trang riêng (từ `lpz-v400`, 24/12)
| | Thử | Thật (chưa lên lần nào) |
|---|---|---|
| LUMA World | https://thu.playlumaworld.pages.dev | https://playlumaworld.pages.dev |
| LUMA CARD | https://thu.playlumacard.pages.dev | https://playlumacard.pages.dev |

`node tools/len-app.js` lên thử cả hai (nhánh `thu` của hai dự án Cloudflare Pages, máy chủ `luma-poker-thu`). Sếp nói "lên thật": `node tools/len-app.js lpz-vNNN --that`, đạt thì thêm `--len`. Kiểm trên mạng: `APP=world node tools/thu-trang-thu.js`, `APP=card …`.
Pages tự cắt đuôi `.html`; `tools/trang-app/_worker.js` giữ nguyên đuôi vì nút Back nhận trang theo đuôi đó. `ban.json` ở mỗi trang ghi bản đang chạy.
Google Cloud: thêm cả bốn địa chỉ trên vào Authorized JavaScript origins, không có dấu / ở cuối.

## Cách tách
- `kit/may-chu.js` là nơi duy nhất ghi địa chỉ máy chủ (`LumaMay.api`, `.that`, `.thu`), chọn theo tên miền. Tệp trên hai trang giống hệt nhau, trừ tên trong hai `manifest.webmanifest` (có chữ THỬ) và hai tệp chỉ có ở trang thử: `ban-thu.json`, `_headers`.
- `server/src/cors.js`: máy chủ thử chỉ nhận trang thử, máy chủ thật không nhận trang thử.
- Máy chủ thử dùng chung `server/wrangler.toml`, lên bằng `--name luma-poker-thu`. Bí mật đặt riêng: `SESSION_KEY`, `FEEDBACK_KEY` (ngẫu nhiên, đã đặt), `ADMIN_SUBS` (chưa đặt).
- Khác trang thật: bộ nhớ đệm của Cloudflare và GitHub không giống nhau; ít người nên phần online cần hai máy; dữ liệu cũ của người chơi không có ở đây, bản nào đổi cách lưu thì phải thử riêng việc nâng dữ liệu cũ.

## Google Cloud (Sếp làm một lần, để đăng nhập được trên trang thử)
console.cloud.google.com → dự án `luma-plaza` → APIs & Services → Credentials → mở OAuth client ID loại Web → Authorized JavaScript origins → Add URI → `https://luma-plaza-thu.haiduy2405.workers.dev` → Save. Có thể đợi vài phút tới vài giờ.

Mở quản trị trên trang thử: `cd server; npx wrangler secret put ADMIN_SUBS --name luma-poker-thu`, dán mã tài khoản Google của Sếp (cùng mã đã đặt cho trang thật).

## Lùi bản
- Hai trang riêng: `len-app.js` với commit cũ đã gộp lại và số bản mới.
- Web: `git revert` phần hỏng, tăng số bản, lên thử, lên thật. Đừng đẩy đè lịch sử `master`.
- Máy chủ: `npx wrangler rollback` chỉ khi hai bản cùng migration; xem mục "Đừng vấp" ở `TRANG-THAI.md`.
