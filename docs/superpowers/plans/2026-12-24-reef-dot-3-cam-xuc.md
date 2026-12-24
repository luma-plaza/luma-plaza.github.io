# Reef Đợt 3: cảm xúc khi nuôi

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** Lúc cá lớn, lúc quay lại, lúc cho ăn, bán, giao đơn đều có một khoảnh khắc riêng, ngắn, bỏ qua được.

**Architecture:** Máy quay và cá nằm trong `fish/game/scene.js`; cảnh chào và cá bay tới khách nằm ở tệp mới `fish/game/cam-xuc.js`; `fish.js` chỉ nối dây. Luật thêm đúng một hàm thuần `chiaMoi` trong `fish/core/aquarium.js`.

**Spec:** `docs/superpowers/specs/2026-12-24-reef-nuoi-ca-2-design.md` mục 4, Đợt 3.

## Global Constraints
- Không đổi số Vàng, giờ lớn, tỉ lệ hiếm. Không hộp, không nền mờ, một nút vàng mỗi màn.
- "Giảm chuyển động": không máy quay, không bay, vẫn có chữ và tiếng.
- Chữ mới có bản dịch. Không diễn gì trong khung xem bạn (`LumaXem`).

## Review Focus
1. Cá lớn khi đang ở cửa chọn game hoặc màn khác: chờ, về bể mới diễn.
2. Vắng lâu, đói ở nhiều bể mà thiếu mồi: cho ăn được bao nhiêu thì cho, nói rõ còn thiếu gì, không trừ âm.
3. Vắng vài giây hoặc bể trống: không hiện cảnh chào.
4. Chạm nút cho ăn hai lần: chỉ trừ mồi một lần.
5. Back khi cảnh chào đang mở: đóng cảnh chào, không rời bể.

### Task 1: Cá lớn xong (`scene.js`, `bang.css`)
- [ ] Cá bơi về giữa, máy quay tiến lại 1,35 lần, cá quay mặt ra; ánh sáng, tia và hợp âm theo độ hiếm; chạm bể để bỏ qua.
### Task 2: Cảnh chào (`cam-xuc.js`)
- [ ] `chiaMoi(st)` trả `{chia:[{tank,food}], thieu:{food:n}}`, bể đang mở được trước; `dropFood` nhận thêm bể. Bài kiểm trong `fish/selftest.js`.
- [ ] Vắng từ 10 phút và có cá lớn, đói hoặc bị ăn: hiện cảnh chào. Nút vàng CHO ĂN HẾT, không có gì để cho ăn thì VÀO BỂ.
### Task 3: Phản hồi từng việc
- [ ] Con đói cuối cùng ăn xong: cả đàn mừng. Bán: cá vọt khỏi mặt nước, tiếng xu. Giao đơn: cá bay tới khách, khách cảm ơn.
### Task 4: Bài thử `node tools/xem-reef.js <ảnh> camxuc [390|360|412] [en|calm]` phủ năm điểm Review Focus.
