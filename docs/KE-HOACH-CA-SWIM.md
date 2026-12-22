# Kế hoạch: cá đẹp cho LUMA SWIM (22/12/2026)

## Bệnh

| Bệnh | Vì sao |
|---|---|
| Đuôi thành hai dải rời ở màn chờ (ảnh Sếp gửi) | đuôi dựng nằm ngang để nhìn từ sau lúc bơi; màn chờ quay cá ngang ra thì chỉ thấy mép |
| Thân như đồ nhựa, mõm nhọn hình nón, cuống đuôi cụt | thân, vảy, vây đều vẽ bằng công thức, ảnh 384×256 |
| Không giống con cá người chơi nuôi ở Reef | hai game dựng cá bằng hai cách khác nhau |

## Cách làm

Dùng lại tranh nét cao của Reef (`fish/sprites/hd`, 1024×512, đủ 8 loài × thường, vàng, cầu vồng) và đường viền thân, vây đã tách (`fish/game/ca-hinh.js`). Không cần vẽ thêm.

1. **Thân tròn dựng theo viền tranh**, mỗi bên một mặt tranh; vảy nổi theo ánh sáng, vảy lấp lánh.
2. **Mắt là vòm lồi** có đốm sáng, lấy chính con mắt trong tranh.
3. **Đuôi hai dáng**: nhìn ngang thì dựng đứng như cá thật; lúc bơi xòe ngang và rủ hai mép để từ sau lưng thấy trọn bản đuôi. Bấm Bắt đầu thì đuôi xoay dần sang dáng kia.
4. **Vây mềm**: gợn sóng từ gốc ra mép, bóng sáng chạy theo nếp; vây ngực quạt nước.
5. **Biến dị**: vàng và cầu vồng có tranh riêng; bạc và pha lê dùng chất liệu.
6. Tranh tải xong mới hiện cá, màn chuyển cảnh chờ; các cá khác đang nuôi thì tải ngầm.

## Đạt khi

- 8 loài đẹp ở ba góc: ngang, chếch, từ sau; 5 biến dị phân biệt rõ.
- Số lệnh vẽ và khung hình không tệ hơn bản cũ; ngoại tuyến vẫn có cá mặc định.

## Kết quả (22/12/2026, ở máy)

- Mỗi con 2 lệnh vẽ (trước là 3). Máy chậm 4 lần: cũ và mới cùng 55–60 khung/giây, chênh lệch nằm trong mức nhiễu.
- Tranh Cá Bảy Màu nằm sẵn trong kho ngoại tuyến; loài khác lưu lại sau lần xem đầu (60–106 KB mỗi tranh). Mất mạng mà chưa có tranh thì hiện cá một màu.
- Chụp lại: `node tools/xem-swim.js <thư-mục-ảnh> ca menu doi` (`ca-gan-*` soi gần: chếch, đang xoay đuôi, từ sau).
- Chỗ dễ vấp: trong chuỗi mã vẽ đừng ghi chú tiếng Việt, `i18n-quet` sẽ báo thiếu bản dịch. `ca-hinh.js` và tranh `hd` dùng chung với Reef, sửa một nơi là đổi cả hai game.
