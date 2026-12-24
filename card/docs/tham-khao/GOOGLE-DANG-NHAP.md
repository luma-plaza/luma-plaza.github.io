# Bật "Lưu tiến trình bằng Google": việc Sếp tự làm (khoảng 15 phút)

Code đã xong và đã lên web, nhưng **đang ẩn** cho tới khi có Client ID. Sếp làm 4 bước dưới đây rồi gửi em **mã Client ID loại Web** (dạng `123456-abc.apps.googleusercontent.com`). Mã này công khai, không phải mật khẩu. Em sẽ dán vào game và máy chủ, thử, rồi bật tính năng.

## 1. Tạo dự án Google Cloud
1. Vào https://console.cloud.google.com/ bằng tài khoản Google của Sếp.
2. Bấm chọn dự án trên thanh trên cùng → **New project** → tên `Bi Tran Ky` → **Create**.

## 2. Màn hình xin phép (OAuth consent screen)
1. Menu ☰ → **APIs & Services → OAuth consent screen** (bản mới gọi là **Google Auth Platform → Branding**) → **Get started**.
2. App name `Bí Trận Kỳ`, email hỗ trợ: email của Sếp.
3. Audience: **External**.
4. Email liên hệ: email của Sếp → đồng ý điều khoản → **Create**.
5. Mục **Branding**: thêm
   - Trang chủ: `https://duynh2405.github.io/bi-tran-ky/`
   - Chính sách riêng tư: `https://duynh2405.github.io/bi-tran-ky/privacy.html`
   - Authorized domain: `duynh2405.github.io`
6. Mục **Data access** (Scopes): chỉ cần mặc định `openid`, `email`, `profile`. **Không** thêm scope nào khác, nên Google không đòi thẩm định.
7. Mục **Audience**: bấm **Publish app** (chuyển sang In production) để ai cũng đăng nhập được. Nếu để Testing thì chỉ những email Sếp thêm vào "Test users" mới đăng nhập được.

## 3. Client ID loại Web (dùng cho cả web lẫn app)
**Clients → Create client** → Application type **Web application**, tên `Web`:
- **Authorized JavaScript origins**: thêm
  - `https://duynh2405.github.io`
  - `http://localhost:8731` (để em thử trên máy)
- Redirect URIs: để trống.
- **Create** → chép **Client ID** gửi em. (Client secret không cần, đừng gửi.)

## 4. Client ID loại Android (cho app điện thoại)
**Create client** → **Android**, tên `Android ký bằng khóa Sếp`:
- Package name: `com.lumalab.bitranky`
- SHA-1: `A5:81:C6:5C:64:26:5C:F7:C6:3A:47:2B:51:F9:EC:61:64:40:37:2F`
  (chứng chỉ CN=Nguyen Hai Duy, chính là khóa đang ký APK/AAB)
- **Create**. Mã Android này **không** cần gửi em; Google chỉ dùng nó để nhận ra app.

Khi lên CH Play: nếu Play Console vẫn tự ký lại bằng khóa của Google (Play App Signing), vào **Play Console → Test and release → App integrity → App signing key certificate**, chép SHA-1 ở đó, rồi tạo thêm **một Client Android nữa** với SHA-1 này. Nếu Sếp chọn dùng khóa của chính mình (như em khuyên trong `CH-PLAY.md`) thì không cần.

## Sau khi Sếp gửi Client ID Web, em sẽ
- Dán vào `GOOGLE_CLIENT_ID` (`index.html`) và `GOOGLE_CLIENT_IDS` (`server/wrangler.toml`), deploy máy chủ.
- Thử đăng nhập thật trên web, đẩy web lên.
- Build APK/AAB **1.0.2** (có plugin đăng nhập), cập nhật bảng Tải APK (thêm quyền "dùng tài khoản trên máy" cho đăng nhập Google), phát hành trên GitHub.

## Các khóa bí mật máy chủ (đã làm, Sếp chỉ cần biết)
`server/BI-MAT.local.txt` (chỉ có trên máy này, không lên git) chứa `SESSION_KEY` và `FEEDBACK_KEY`, đã nạp lên Cloudflare. **Trang đọc góp ý** của Sếp cũng ghi trong tệp đó. Lỡ lộ khóa thì bảo em tạo khóa mới.
