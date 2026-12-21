# Đăng Bí Trận Kỳ lên CH Play — hồ sơ và các bước

Bản **1.0.3**, versionCode **9**, mã gói `com.lumalab.bitranky`. Ảnh và icon ở [nguon/store-1.0.1-20261220](../nguon/store-1.0.1-20261220/).

## 0. Việc chỉ Sếp làm được
1. **Tài khoản nhà phát triển Google Play** (play.google.com/console), phí một lần 25 USD, xác minh danh tính.
   - Tài khoản **cá nhân tạo sau 13/11/2023** phải **thử kín (closed testing) với ít nhất 12 người trong 14 ngày liên tục** rồi mới được xin lên bản chính thức. Nên rủ trước 12+ người có Gmail.
2. **Tạo khóa ký** (một lần): chạy `tools\tao-khoa-ky.ps1`, tự đặt mật khẩu. Sao lưu `android\upload-key.jks` và `android\keystore.properties` ra nơi riêng (USB/Drive). Mất là không cập nhật app được.
3. Sau khi có khóa, nhờ em build `app-release.aab` đã ký (hoặc tự chạy `npm run android:sync` rồi `android\gradlew.bat -p android bundleRelease`; tệp ra ở `android\app\build\outputs\bundle\release\`).

## 1. Thông tin cửa hàng (Main store listing, tiếng Việt)
- **Tên app** (≤30): `Bí Trận Kỳ`
- **Mô tả ngắn** (≤80): `Cờ Tướng bày binh mù: mua quân, giấu bẫy, chọn Tướng, đánh trên bàn địa hình.`
- **Mô tả đầy đủ**:

```
Bí Trận Kỳ là Cờ Tướng theo một cách khác: không có thế cờ quen thuộc nào để học thuộc. Mỗi ván, bạn tự mua quân, tự bày trận sau màn sương, rồi mới thấy đối thủ đã bày gì.

BÀY BINH MÙ
Bạn có một ngân sách để mua Xe, Pháo, Mã, Sĩ, Tượng, Tốt và tự đặt vào nửa sân của mình. Đối thủ làm điều tương tự mà bạn không nhìn thấy. Khi cả hai sẵn sàng, sương tan và trận đánh bắt đầu.

BÀN CỜ ĐỊA HÌNH
Mỗi ván lộ ra các ô địa hình đối xứng, đổi hẳn cách tính nước:
• Thành Lũy che quân khỏi Xe và Pháo
• Truyền Tống cho quân nhảy giữa hai cổng
• Linh Tuyền thưởng thêm một nước đi
• Bãi Lầy buộc Xe, Pháo dừng lại giữa đường
• Phục Địa: mỗi bên giấu một bẫy, giẫm phải là bị giữ chân

SÁU VỊ TƯỚNG
Chọn một Tướng trước trận, mỗi vị có ưu đãi riêng và một chiêu dùng một lần mỗi ván: Hoán Vị, Xung Phong, Dời Núi, Xuyên Sơn, Phi Mã, Kim Thiền.

NHIỀU CÁCH CHƠI
• Viễn Chinh: 15 ải dàn sẵn trong 3 chương, gồm trận đánh và thế cờ "chiếu hết trong N nước"
• Đấu với máy ba mức Dễ, Vừa và Khó
• Hai người cùng một máy, có màn che khi bày binh
• Đấu với bạn qua hai điện thoại bằng mã phòng 4 số
• Tập chơi từng bước cho người mới, nhiệm vụ ngày và rương thưởng

ĐẸP VÀ GỌN
Giao diện mực đen ánh kim, bàn cờ 2D hoặc 3D, nhạc nền riêng. Cửa hàng chỉ bán đồ trang trí bằng Ngân Lượng kiếm trong game.

Miễn phí. Không quảng cáo. Không mua trong ứng dụng. Không cần tài khoản.
```

- **Icon** 512×512: `icon-512.png` · **Ảnh nổi bật** 1024×500: `feature-1024x500.png`
- **Ảnh điện thoại** 1080×1920 (theo thứ tự): `01-man-chinh`, `02-vien-chinh`, `03-bay-binh`, `04-giao-chien`, `05-online`
- **Danh mục**: Trò chơi → Cờ bàn (Board). Thẻ gợi ý: Cờ, Chiến thuật, Cờ bàn.
- **Liên hệ**: email nhà phát triển (bắt buộc, Sếp điền). Trang web (tùy chọn): `https://duynh2405.github.io/bi-tran-ky/`

## 2. Nội dung ứng dụng (App content)
| Mục | Trả lời |
|---|---|
| Chính sách quyền riêng tư | `https://duynh2405.github.io/bi-tran-ky/privacy.html` |
| Quảng cáo | Không có quảng cáo |
| Quyền truy cập ứng dụng | Mọi chức năng dùng được, không cần đăng nhập |
| Đối tượng mục tiêu | 13–15, 16–17, 18+ (không chọn dưới 13, để khỏi vào chương trình Gia đình) |
| Ứng dụng tin tức / chính phủ / tài chính / sức khỏe | Không |
| Xếp hạng nội dung (IARC) | Danh mục Trò chơi. Bạo lực, máu, tình dục, ngôn từ, cờ bạc, chất kích thích: **Không**. Người dùng tương tác với nhau: **Có** (chơi online với người có mã phòng) nhưng **không trò chuyện**, không chia sẻ vị trí, không mua bán. Dự kiến: 3+ / Mọi người |
| Mua hàng trong ứng dụng | Không |

### An toàn dữ liệu (Data safety)
- Có thu thập hoặc chia sẻ dữ liệu? **Có** (chỉ khi chơi online hoặc tự chọn đăng nhập Google để lưu tiến trình).
- Mã hóa khi truyền: **Có** (WSS/HTTPS). Có cách yêu cầu xóa: **Có** — trong app: Cài đặt → Tài khoản → *Xóa dữ liệu đã lưu trên máy chủ*; trên web: cùng chỗ đó ở `https://duynh2405.github.io/bi-tran-ky/` (dán link này vào ô "URL xóa tài khoản/dữ liệu"). Dữ liệu phòng online tự xóa sau 3 giờ.
- Tài khoản: người dùng **có thể** tạo/đăng nhập (Google, không bắt buộc) → Play yêu cầu có đường xóa dữ liệu trong app **và** trên web: đã có cả hai.
- Loại dữ liệu thu thập, **không chia sẻ** với bên thứ ba, **không bắt buộc** (chỉ khi chọn chơi online), mục đích **Chức năng ứng dụng**:
  - Hoạt động trong ứng dụng → *Tương tác trong ứng dụng* (đội hình, nước đi trong phòng)
  - Mã thiết bị hoặc mã khác → mã ngẫu nhiên do app tạo để giữ chỗ ngồi khi rớt mạng
- Chỉ khi đăng nhập Google (không bắt buộc), mục đích **Chức năng ứng dụng** + **Quản lý tài khoản**, không chia sẻ, xóa được:
  - Thông tin cá nhân → *Mã người dùng* (mã định danh tài khoản Google, lưu trên máy chủ)
  - Thông tin cá nhân → *Địa chỉ email*: nằm trong mã đăng nhập Google gửi qua máy chủ, **xử lý tạm thời (ephemeral), không lưu**
  - Hoạt động trong ứng dụng → *Hoạt động khác trong ứng dụng* (tiến trình chơi: Ngân Lượng, đồ trang trí, sao Viễn Chinh, thành tích)
- Không thu thập: vị trí, tên, số điện thoại, tài chính, danh bạ, ảnh, âm thanh, tệp, lịch, chẩn đoán.

## 3. Các bước trong Play Console
1. Tạo ứng dụng: tên `Bí Trận Kỳ`, ngôn ngữ mặc định Tiếng Việt, loại **Trò chơi**, **Miễn phí**, chấp nhận các cam kết.
2. Điền mục 1 và 2 ở trên.
3. **Thử nghiệm → Thử nghiệm kín**: tạo bản phát hành. Ở bước **Ký ứng dụng** chọn **dùng khóa ký của chính mình** (tải khóa `.jks` hiện có lên theo hướng dẫn PEPK của Play), để bản APK đã phát trên web và bản CH Play **cùng chữ ký** — người cài APK cập nhật được qua CH Play, và đăng nhập Google trên app dùng đúng một mã SHA-1. Sau đó tải `app-release.aab`, dán ghi chú phát hành:
   `Bản đầu tiên: bày binh mù, 5 loại địa hình, 6 vị Tướng, Viễn Chinh 15 ải, chơi online bằng mã phòng.`
4. Thêm danh sách người thử (email), gửi họ đường link tham gia. Giữ ≥12 người cài và mở app trong 14 ngày.
5. Hết 14 ngày: **Bảng điều khiển → Đăng ký quyền truy cập bản chính thức**, trả lời bảng hỏi, chờ Google duyệt (thường vài ngày), rồi **Phát hành chính thức**.

## 4. Mỗi lần cập nhật
Tăng `VERSION` trong `index.html`, `version` trong `package.json`, `versionCode`(+1)/`versionName` trong `android/app/build.gradle`; `node selftest.js`; `npm run android:sync`; `bundleRelease`; tải AAB mới lên Play Console.
