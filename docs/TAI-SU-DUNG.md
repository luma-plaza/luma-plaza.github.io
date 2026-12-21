# Tài nguyên và mã tái sử dụng

Ghi rõ các tệp mượn từ dự án khác trong LUMALab (chỉ chép sang, không sửa dự án gốc):

- `kit/kit.css`: chép từ `games/LUMA-POKER/kit/kit.css` (bảng màu OKLCH, cảm giác app, nút vàng lá/sơn mài, modal, toast) để đồng bộ hoàn toàn giao diện giữa LUMA Plaza và LUMA POKER.
- `fonts/bevietnam-*.woff2`: chép từ `games/LUMA-POKER/fonts/` (phông Be Vietnam Pro, giấy phép SIL OFL).
- Máy chủ API (`https://luma-poker.haiduy2405.workers.dev`) & Google OAuth Client ID (`luma-plaza`): dùng chung trực tiếp endpoint `/auth` và `/wallet` với `LUMA-POKER` để một tài khoản Google chia sẻ cùng một `VAULT` `{chips, gold}`.
