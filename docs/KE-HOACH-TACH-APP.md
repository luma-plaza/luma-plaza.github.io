# Tách LUMA CARD khỏi LUMA World

Lập 24/12/2026. Sếp chốt hướng hai app và bảo tiến hành ngày 24/12. Khảo sát từng tệp và dòng: `docs/KHAO-SAT-LUMA-WORLD.md` (nhánh `claude/ra-luma-world-2f90d6`, xem bằng `git show claude/ra-luma-world-2f90d6:docs/KHAO-SAT-LUMA-WORLD.md`).

**Đích:** LUMA World (khoảng 13+, chỉ có Vàng, không dấu vết bài bạc) và LUMA CARD (18+, chỉ có Chip, sảnh riêng) là hai app không có lối sang nhau, người đang chơi không mất gì.

## Sếp đã chốt

- World không poker, tiền là Vàng, không có lối sang Card.
- Card là app riêng 18+, tiền là Chip, sảnh riêng, không phát hành ở Việt Nam.
- Chip và Vàng không đổi qua lại.
- Chữ 16+ chỉ đổi sau khi Card đã ra khỏi World.
- Vẫn qua trang thử trước; "lên thật" mới tới người chơi.

## Em chọn để làm được, Sếp đổi lúc nào cũng được

| Việc | Cách chọn | Vì sao |
|---|---|---|
| Địa chỉ Card | giữ `/poker/` | dữ liệu người chơi nằm theo địa chỉ web |
| Vàng cũ, Chip cũ | Vàng ở lại World, Chip đi theo Card | không ai bị trừ |
| Đồ trong Card bán bằng Vàng | đổi sang Chip, 1 Vàng = 1.000 Chip | khớp các món cùng tầng đang bán bằng Chip (bàn Nỉ rêu 40.000, bàn Lam ngọc 150.000) |
| Thưởng Vàng và giá VIP trong Card | đổi sang Chip, 1 Vàng = 3.000 Chip | đúng giá đổi cũ |
| Đồ đã mua | giữ hết, dùng được ở nơi món đó còn hiện | không lấy lại đồ của ai |
| Cấp Plaza của người chơi Card | giữ phần điểm Card đã có, ngừng cộng thêm | không ai tụt cấp |

## Luật ví (hợp đồng giữa các phần)

- Máy chủ vẫn một hồ sơ `{chips, gold}`. Mỗi app chỉ gửi và chỉ nhận **một** loại tiền.
- `POST /wallet {op:'sync', app:'world', dGold | seedGold}`: máy chủ chỉ đụng Vàng. `{op:'sync', app:'card', dChips | seedChips}`: chỉ đụng Chip. Không có `app` là bản cũ, xử lý như trước.
- Trả về luôn đủ `chips`, `gold`, `seeded`, thêm `sG`, `sC` (đã nhận số dư khách của từng loại chưa). Bản cũ đọc `seeded` = cả hai đã nhận.
- `lpSharedWallet` và `lpSrvW` giữ nguyên dạng `{chips, gold}`. App nào ghi thì giữ nguyên số của loại tiền kia như đang có trong máy.
- `op:'exchange'` và `op:'sell'`: máy chủ từ chối, câu báo "Chip và Vàng không còn đổi qua lại. Hãy mở lại game để cập nhật."

## Chia việc

| # | Việc | Ai | Tệp |
|---|---|---|---|
| 1 | Ví: máy chủ, World, Card theo luật trên | Opus, phiên chính | `server/src/wallet.js`, `vault.js`, `server/test-vault.mjs`, `core/plaza.js`, phần ví của `plaza/plaza.js`, `poker/game/vang.js`, `app.js`, `poker/core/economy.js` |
| 2 | Sảnh 3D: thay bàn bài bằng công trình không bài bạc | phiên `sanh-3d-moi` | `sanh3d/*`, `tools/xem-sanh.js` |
| 3 | Hỏi tuổi, tắt nhận lời kết bạn, giới hạn gửi lời mời, nhắc an toàn | phiên `hoi-tuoi` | `kit/tuoi.js` (mới), `server/src/friends.js`, chỗ gọi rất ngắn trong `plaza/plaza.js`, `plaza/nhan-tin.js` |
| 4 | World hết Card: lối vào, thưởng Chip, nhiệm vụ, thành tựu, bảng điểm, hồ sơ, hướng dẫn | phiên `world-het-card`, sau việc 1 | `plaza/plaza.js`, `kit/quests.js`, `index.html`, `kit/guide.js`, `kit/huy.js`, `selftest.js` |
| 5 | Card tự đứng: sảnh, cài đặt, nhiệm vụ, bạn bè, đăng nhập, quyền riêng tư, hỏi 18 tuổi, bỏ mọi đường về World | Opus, sau việc 1 | `poker/*` |
| 6 | Hình: Kho Vàng không chip, ảnh chia sẻ World, ảnh chia sẻ Card | Codex, em duyệt | `img/kho-vang.webp`, `img/chia-se.jpg`, `poker/img/chia-se.jpg` |
| 7 | Đổi tên LUMA World, chữ 16+ thành 13+ | sau việc 4, 5 | danh sách ở `docs/KE-HOACH-LUMA-WORLD.md` mục 3 |
| 8 | Gộp, chạy đủ bài, lên trang thử | Opus | |

Việc 2 và 3 chạy ngay, không cần chờ ví. Hai phiên không đụng cùng tệp, trừ `plaza/plaza.js` (việc 3 chỉ thêm lời gọi).

**Tiến độ 24/12:** việc 1, 5, 6 xong trên nhánh `an-toan-chat` (còn hỏi 18 tuổi ở Card, chờ `kit/tuoi.js`); việc 2 (`claude/sanh-3d-moi-be85dd`), 3 (`claude/hoi-tuoi-e5064c`), 4 (`claude/world-het-card-1c5020`) xong mã trên nhánh riêng, chờ gộp; việc 7, 8 chưa làm.

Card không còn nhắn tin riêng và xem bạn chơi: bạn bè dùng chung với World 13+, tránh người lớn ở app 18+ nhắn riêng cho trẻ em. Còn mời vào bàn, chat bàn, chặn, báo xấu.

Bài kiểm chính: `node tools/thu-card-rieng.js <thư-mục-ảnh>` (Card đứng riêng, ví tách đôi trên mã máy chủ thật, ba cỡ máy).

## Dễ hỏng, phải có bài kiểm

1. World để Chip về 0 rồi đồng bộ: máy chủ **không được** trừ Chip (`server/test-vault.mjs`).
2. Khách có 500.000 Chip và 200 Vàng, đăng nhập ở World trước rồi mới mở Card: cả hai số đều còn đủ.
3. Máy còn bản cũ gửi `dChips` và `dGold` cùng lúc với bản mới: không cộng đôi, không mất.
4. Chơi Card lúc mất mạng, mở World rồi quay lại Card: phần Chip vừa thắng vẫn được gửi lên.
5. Thưởng rank chưa nhận có Vàng: quy sang Chip, chỉ trả một lần.

## Chưa làm trong đợt này

Đóng gói app cho cửa hàng, chặn Card theo quốc gia, giấy phép, công ty: khi sắp công khai. Chặn theo quốc gia làm bây giờ sẽ khóa luôn Sếp và các bạn đang thử.
