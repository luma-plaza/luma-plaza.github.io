# Chia thư mục theo độ tuổi, mỗi app một địa chỉ

Lập 24/12/2026. Sếp muốn: thư mục 13+ riêng, 18+ riêng (sau thêm nữa), mỗi game một link, dùng địa chỉ miễn phí trước. Số liệu đo trên `an-toan-chat` commit `9f3cc33`. **Chưa dời tệp nào**: chờ phiên chính báo đã xong trang thử.

## 1. Đích

```
world/    13+  → trang LUMA World (gốc trang = thư mục này)
card/     18+  → trang LUMA CARD  (gốc trang = thư mục này)
chung/    phần cả hai cùng nạp
server/   một máy chủ
tools/  docs/
```

**Mỗi trang = thư mục của nó chồng lên `chung/`.** Trang tìm `kit/x.js` trong thư mục riêng, không có thì lấy trong `chung/`. Nhờ vậy World giữ nguyên gần hết đường dẫn (`kit/…`, `img/…`, `../kit/…`), Card chỉ đổi `../kit` thành `kit`. Cần hai công cụ mới:
- `tools/web.js <world|card> [cổng]`: máy chủ thử chồng hai thư mục (thay `python -m http.server`).
- `tools/dong-goi.js <world|card> <nơi-ra>`: chép `chung/` rồi chép đè thư mục riêng; báo lỗi nếu một tệp có ở cả hai.

## 2. Tệp đi đâu

| Sang | Gồm |
|---|---|
| `chung/kit/` | 23 tệp Card đang nạp: `aaa.css look.css look.js back.js bao-loi.js bao-xau.js cao.js cau.js confirm.js deo.js dragscroll.js friends-live.js fullscreen.js gfx.js hold-tip.js huy.js i18n.js lang/en-chung.js live.js may-chu.js scene.js tuoi.js vol.js` |
| `chung/luat/` | `poker/core/economy.js`, `rank.js` (World, Card và máy chủ cùng cần) |
| `chung/img/`, `chung/fonts/` | hình rank và khung (`rk-nho-*`, `rk-N-s`, `frame-rk*`, `rk-buc`, `i6-crown`, `logo` của Card), `chip.webp`, `gold.webp`, font dùng chung |
| `card/` | toàn bộ còn lại của `poker/` (gốc trang), hình gốc chỉ Card dùng (`bg-casino`, `room-c*`, `room-s1`…) |
| `world/` | `index.html sw.js manifest.webmanifest privacy.html cai-dat.html xem.html core plaza sanh3d pho fish blocks swim bonbon slice roe quan-tri audio icons vendor`, phần còn lại của `img/`, `fonts/`, `kit/` (`bang goiy goldfx guide live.css ngoai phone ready.css sound xem quests icons kit.css …`) |

Trước khi dời phải dò thêm tệp nạp bằng chuỗi trong mã (`import`, `new Image`, danh sách của `sw.js`): công cụ đóng gói kèm một bước kiểm mọi đường dẫn có tệp thật.

## 3. Đường dẫn phải đổi

- **Card:** `../kit`, `../../img` trong `poker/index.html`, `privacy.html`, `game/*.js`, `lang/`; `sw.js`, `manifest.webmanifest` (đã là phạm vi `./`).
- **World:** mọi chỗ trỏ `poker/core`, `poker/img`: `index.html`, `sw.js`, `plaza/shop.js`, `plaza/plaza.css`, `plaza/nhan-tin.js`, `kit/huy.js`, `kit/scene.js`, `kit/lang/en-plaza.js`.
- **Máy chủ:** `server/src/{friends,rank,room,wallet}.js` đang import `../../poker/core/*`.
- **Công cụ và bài kiểm:** khoảng 52 tệp trong `tools/`, `selftest.js`, `server/*.mjs`, `package.json` có chữ `poker/`, `kit/`, `plaza/`; `tools/bump.py`, `kiem-tham-chieu.js`, `i18n-quet.js` quét theo gốc kho; `.github/workflows/test.yml`; `CLAUDE.md`.
- **Lên bản:** `tools/len-chung.js`, `len-thu.js`, `len-that.js`, `trang-thu/worker.js` chỉ biết một trang.

## 4. Thứ tự dời (mỗi bước một commit, chạy đủ bài rồi mới đi tiếp)

1. Chuyển `economy.js`, `rank.js` và hình dùng chung ra khỏi `poker/`, chưa đổi tên thư mục.
2. `git mv` sang `world/`, `card/`, `chung/` (chỉ dời, chưa sửa nội dung, để git giữ lịch sử).
3. `tools/web.js`, `dong-goi.js`, sửa đường dẫn mục 3 cho bài kiểm chạy lại đủ.
4. Sửa công cụ lên bản cho hai trang.
5. Chuyển dữ liệu và trang báo địa chỉ mới (mục 5, 6).
6. Lên trang thử cả hai; Sếp thử; "lên thật".

**`be-canh`:** đã nằm trong `an-toan-chat` (0 commit nằm ngoài), nên coi như gộp trước khi dời. Nhánh chưa gộp còn lại (`reef-cuu-ho`, `bonbon-4`, `len-vang` và các nhánh tài liệu): hỏi Sếp còn cần không **trước bước 2**, vì gộp sau khi dời sẽ rất khó.

## 5. Chuyển dữ liệu người chơi sang địa chỉ mới

Địa chỉ mới = bộ nhớ trình duyệt mới. Người đăng nhập Google chỉ lấy lại được phần máy chủ giữ (ví, bạn bè…); người chưa đăng nhập mất hết nếu không chuyển.

- Trang cũ có nút **"Mang dữ liệu sang địa chỉ mới"**: gom các khóa `lp*`, nén, đặt sau dấu `#` của địa chỉ mới (phần này không gửi lên máy chủ nào).
- **Không mang** khóa đăng nhập (`lpAcct`, `lpPlazaAcct`): đăng nhập lại. **Phải mang** `lpMe` (danh tính bạn bè của khách), `lpTuoi`, ví, `lpSrvW`, mọi `lp*State`.
- Trang mới chỉ nhận khi **chưa có dữ liệu chơi**, hỏi một lần, chỉ nhận khóa trong danh sách, kiểm JSON và cỡ, rồi xóa phần `#`. Lý do: ai cũng có thể gửi một link giả chứa dữ liệu bịa.
- World mang tất cả khóa trừ đăng nhập; Card mang ví, rank, lịch sử, bàn, cài đặt, tên, ảnh, tuổi.
- iPhone: app đã "thêm vào màn hình chính" có bộ nhớ tách khỏi Safari, nên nút phải bấm trong đúng app cũ. Cần thử trên máy thật.

## 6. Trang cũ

`luma-plaza.github.io` và `/poker/` đổi thành trang nhỏ: địa chỉ mới, nút mang dữ liệu, hướng dẫn gỡ biểu tượng cũ. Kèm `sw.js` mới tự xóa bộ đệm cũ, nếu không máy đã cài vẫn mở game cũ. Giữ ít nhất vài tháng. Không tự chuyển hướng khi người chơi chưa bấm.

## 7. Địa chỉ miễn phí

| Cách | Địa chỉ | Ghi chú |
|---|---|---|
| Cloudflare (đề xuất) | `<tên>.pages.dev` | dùng tài khoản đang có; `lumaworld.pages.dev` đã có người lấy |
| GitHub tổ chức mới | `<tên>.github.io` | Sếp phải tự tạo tổ chức |

**Sếp chọn 24/12: `playlumaworld` (13+) và `playlumacard` (18+).**

Đã tạo 24/12 hai dự án Cloudflare Pages `playlumaworld` và `playlumacard` (https://playlumaworld.pages.dev, https://playlumacard.pages.dev), chưa đưa gì lên. Lên bản bằng `wrangler pages deploy <thư-mục> --project-name <tên>`, không dùng `--force`, và luôn chỉ rõ thư mục.

 Sau đó: thêm hai địa chỉ vào `server/src/cors.js`, `kit/may-chu.js`; Sếp thêm vào Google Cloud (đăng nhập); trang thử thành hai Worker.

## 8. Đã làm (24/12, nhánh `chia-thu-muc`)

- Mục 4 bước 1–5 xong: dời bằng `git mv` ở commit riêng (`a5aa4de`), sửa đường dẫn ở các commit sau. `names.js` cũng sang `chung/core/` (vì `rank.js` cần). `chung/kit` có thêm `live.css`; `poker/kit` thành `card/kit`.
- Khác kế hoạch: máy chủ thử, bài kiểm và công cụ dùng chung `tools/duong.js`; `len-that.js` đẩy mã nguồn sang nhánh `nguon` và đẩy bản dựng phẳng lên `master` (GitHub Pages đọc ở đó). **Chưa chạy thật lần nào.**
- Chưa làm: bước 6 (đưa hai trang lên `playlumaworld`, `playlumacard`); công cụ lên bản riêng cho hai trang; Sếp thêm hai địa chỉ vào Google Cloud; máy chủ thật chưa nhận hai địa chỉ (mã đã sửa ở `server/src/cors.js`, chưa đưa lên). `tools/lam_rank.py` còn ghi vào chỗ cũ `poker/img`, sửa khi cần vẽ lại.
- Gộp sửa nhỏ từ `an-toan-chat`: git tự theo tệp đã đổi chỗ; tệp MỚI thêm vào `poker/`, `kit/`, `img/`… phải tự dời sang đúng thư mục rồi chạy `node tools/kiem-tham-chieu.js`.
