# Reef Đợt 1: cửa chọn game

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Đợt 2, 3, 4 có kế hoạch kỹ thuật riêng, viết sau khi đợt trước gộp xong.

**Goal:** Cửa Reef mỗi lúc chỉ hiện một game, có hàng hình tròn để đổi, thêm game chỉ cần khai một mục.

**Architecture:** `fish/game/cua.js` giữ danh sách game và toàn bộ cửa; `fish.js` chỉ đưa tình trạng bể vào và mở bể khi được gọi. Kiểu dáng tách ra `fish/game/cua.css`.

**Tech Stack:** JS thuần, CSS, Chrome ẩn trong `tools/`.

**Spec:** `docs/superpowers/specs/2026-12-24-reef-nuoi-ca-2-design.md` mục 3.

## Global Constraints
- Không đổi `lpFishState`, `lpVuaState`, `lpRanState`, máy chủ, luật chơi.
- Đúng một nút vàng ở cửa. Không hộp, không nền mờ. Vùng chạm ít nhất 44px.
- Sạch `audit-ui` ở 360x640, 390x844, 412x915, Việt và Anh; chữ mới có bản dịch.
- `?vao=be`, `?xem=1`, `?mau=1` vẫn vào thẳng bể.
- Giảm chuyển động: đổi cảnh tức thì.

## Review Focus
1. `lpReefCua` chứa mã lạ hoặc game đã gỡ: đứng ở Nuôi cá.
2. Mở thẳng Vua Rạn từ Nhiệm vụ rồi Back: cửa đứng ở Vua Rạn.
3. Vuốt ngang trên cảnh rồi nhả ngay trên nút VÀO: không được vào game.
4. Chạm VÀO hai lần liền: chỉ vào một lần.
5. Sáu game: hình đang chọn luôn cuộn vào tầm nhìn.

## Hợp đồng giữa mã và bài thử
| Thứ | Nghĩa |
|---|---|
| `#cua[data-game]` | mã game đang đứng: `nuoi`, `vua`, `ran` |
| `#cuaHang .cuaChon[data-game]` | nút tròn; `aria-pressed="true"` ở game đang chọn |
| `#cuaTen`, `#cuaTa`, `#cuaTin` | tên, mô tả, tình trạng của game đang chọn |
| `#cuaVao` | nút vàng; chữ `VÀO BỂ` ở Nuôi cá, `VÀO` ở game khác |
| `.cuaChon[data-game=nuoi] .tkDoi` | số cá đói mọi bể, `hidden` khi bằng 0 |
| `.cuaCanh[data-game]` | lớp cảnh; chỉ lớp `.on` thấy được |
| `localStorage.lpReefCua` | mã game vào gần nhất, ghi lúc bấm `#cuaVao` |
| `ReefCua.them({id,name,line,anh,hinh,url})` | thêm game lúc chạy (bài thử dùng để giả game 4, 5, 6) |
| `ReefCua.chon(id)` | đổi game đang đứng |

Bỏ hẳn: `#cuaNuoi`, `#cuaVua`, `#cuaRan`, `#cuaDoi`, `#cuaRanTin`, `#cuaVuaTin`, `#cuaNuoiTin`, `.cuaBien`.

### Task 1: Cửa mới (Opus)
**Files:** Create `fish/game/cua.js`, `fish/game/cua.css`. Modify `fish/index.html`, `fish/game/fish.js` (`veCua`, khối CỬA VÀO), `fish/game/fish.css` (bỏ khối `#cua`), `fish/lang/en.js`, `sw.js`.
**Interfaces:** Produces `window.ReefCua = {GAMES, them(g), chon(id), mo(), ve(), dang}` và `ReefCua.noi({tin(id) -> {html, so, tip}, vaoBe(), tieng(ten), calm()})`.

- [ ] Viết `cua.js` theo hợp đồng; cảnh nạp khi được chọn, các cảnh còn lại nạp lúc máy rảnh.
- [ ] Game vừa chơi lấy từ `document.referrer`, sau đó `lpReefCua`, cuối cùng `nuoi`.
- [ ] Nối `fish.js`, gỡ mã và CSS cũ. `npm test` đạt.
- [ ] Commit.

### Task 2: Bài thử (Sonnet, phiên phụ)
**Files:** Modify `tools/xem-reef.js` (phần `cua`), `tools/thu-back.js` (`fish-cua`), `tools/thu-tai-tho.js`, `tools/thu-xem.js` và bài khác nếu còn dùng mã cũ.

- [ ] `xem-reef.js <ảnh> cua [360|390|412] [en|trong|nhieu]`: đổi đủ ba game; đúng tên, tình trạng, chữ nút; số cá đói 3; đúng một `.cuaCanh.on`; vào bể, lùi, đứng ở `nuoi`; vào `ran` và `vua`, lùi, đứng đúng game đó.
- [ ] `nhieu`: thêm 3 game giả; hình đang chọn nằm trong màn; `audit-ui` sạch.
- [ ] Một ca cho mỗi dòng Review Focus.
- [ ] `thu-back.js fish-cua` theo hợp đồng mới. Commit.

### Task 3: Kiểm và gộp (Opus)
- [ ] `npm test`; `xem-reef cua` ba cỡ, hai ngôn ngữ, `nhieu`, `trong`; `thu-back` fish, fish-cua, fish-ran, fish-vua; `dem-nut-vang`; `thu-tai-tho`; `thu-offline`.
- [ ] So dung lượng tải ở cửa với bản cũ (`bien.webp` 295 KB, `dan.webp` 54 KB, `vua-ca.webp` 104 KB, `map.webp` 45 KB).
- [ ] Phóng to từng cụm, gửi Sếp ảnh.
