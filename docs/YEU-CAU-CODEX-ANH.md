# Yêu cầu gửi Codex — vẽ ảnh LUMA BONBON + bổ sung Plaza (22/12/2026)

Giao vào `nguon/codex-anh-20261222/` (tạo nếu chưa có), mỗi nhóm một thư mục con: `bonbon/`, `plaza/`. Mỗi nhóm viết **sau cùng** `GIAO-<nhóm>.md`: danh sách tệp, cỡ thật, alpha thật hay không, lời nhắc đã dùng, điều chưa đạt. **Không sửa tệp ngoài thư mục đó** (Claude sẽ đưa vào game).

**Bối cảnh:** LUMA Plaza là siêu game điện thoại dọc, phong cách người lớn 16+ sang trọng: đỏ rượu vang, vàng 18K, men đen bóng, ánh đèn ấm. Ảnh hiện có để so phong cách: `img/logo-plaza.webp`, `blocks/img/logo.webp`, `fish/img/logo.webp` (logo chữ vàng), `img/zone-blocks.webp`, `img/zone-swim.webp` (thẻ game ngang), `img/i6-gear.webp`, `img/i6-quest.webp` (biểu tượng vàng + men đen). Game mới **LUMA BONBON** là game ghép 3 chủ đề **tiệm sô-cô-la cao cấp**: viên kẹo như món trang sức ăn được.

**Điều khoản:** tác phẩm gốc. Không bắt chước Candy Crush hay game ghép 3 nào khác (không viên kẹo sọc kiểu kẹo đường, không nhân vật, không bản đồ kiểu đó), không thương hiệu sô-cô-la có thật, không họa sĩ hay người có thật. Không chữ, chữ ký, watermark, logo (trừ tệp logo ghi rõ). **Alpha phải trong suốt thật**, không nền giả ô cờ, không viền xanh/trắng sót quanh vật.

---

## Nhóm A — LUMA BONBON (ưu tiên, 31 tệp)

### A1. Sáu viên bonbon thường (512×512, alpha) — quan trọng nhất

Bản Claude tạm vẽ bằng AI cục bộ chưa đẹp: thiếu đồng bộ, góc nhìn lệch nhau, có viên trông như đồ nhựa. Cần một **bộ đồng bộ**:
- Cùng góc nhìn: **chính diện hơi từ trên xuống (khoảng 20°)**, cùng nguồn sáng studio từ trên trái, cùng độ bóng **men sơn mài**, cùng đường viền vàng lá mảnh.
- Vật chiếm ~86% khung, nằm giữa, không bóng đổ ra nền (bóng tối nhẹ ngay dưới đáy viên trong alpha thì được).
- **Mỗi viên khác cả màu lẫn hình** (người mù màu vẫn phân biệt), thu còn **48 px vẫn đọc rõ hình**. Hình khối gọn, dứt khoát, không chi tiết vụn.

| Tệp | Hình | Màu / chất |
|---|---|---|
| `bb-0.png` | Truffle tròn vòm | Vỏ đỏ ruby bóng, một mảnh vàng lá nhỏ trên đỉnh |
| `bb-1.png` | Praline vuông bo góc | Vàng kim loại bóng, vân chéo dập nổi |
| `bb-2.png` | Hình thoi (kim cương đứng) | Ngọc lam / xanh ngọc, mặt giác cắt như đá quý, cạnh vàng |
| `bb-3.png` | Trái tim đầy đặn | Tím violet đậm bóng, xoáy vàng nhỏ |
| `bb-4.png` | Lục giác | Cam caramel bóng, mặt lục giác trên đỉnh, cạnh vàng |
| `bb-5.png` | Giọt nước đầu nhọn hướng lên | Xanh da trời, vân cẩm thạch trắng, chóp vàng |

### A2. Viên đặc biệt (512×512, alpha) — 13 tệp, phải **cùng hình** với viên thường tương ứng để người chơi nhận ra màu

| Tệp | Nội dung |
|---|---|
| `bb-0-line.png` … `bb-5-line.png` | **Viên xé** (6 tệp): cùng viên bonbon đó nhưng quấn **3 dải lụa vàng ánh kim nằm ngang** song song, hai đầu có mũi tên vàng nhỏ chỉ sang trái/phải. Game sẽ xoay 90° để làm viên xé dọc, nên giữ đối xứng. |
| `bb-0-bomb.png` … `bb-5-bomb.png` | **Viên nổ** (6 tệp): cùng viên bonbon đó được **gói trong giấy kính vàng trong suốt xoắn hai đầu** như kẹo cao cấp, có vầng sáng vàng nhẹ. |
| `bb-rainbow.png` | **Cầu vồng**: viên truffle sô-cô-la đen tròn phủ cốm 6 màu (đỏ, vàng, ngọc lam, tím, cam, xanh trời), vòng sáng vàng mảnh quanh, lấp lánh. Không cần cùng hình với viên nào. |

### A3. Chướng ngại và vật trên bàn (256×256, alpha trừ khi ghi khác) — 7 tệp

| Tệp | Nội dung |
|---|---|
| `ob-ice1.png` | **Lớp đường kính đông** phủ lên một viên: khối vuông bo góc trong suốt màu trắng xanh, có vân nứt nhẹ, **alpha bán trong suốt** (viên bên dưới nhìn xuyên được ~60%). Chiếm cả ô. |
| `ob-ice2.png` | Như trên nhưng dày gấp đôi, đục hơn (nhìn xuyên ~35%), viền kép. |
| `ob-box1.png` | **Hộp quà** vuông nhìn thẳng từ trên: hộp vàng, ruy băng đỏ rượu chéo chữ thập, nơ nhỏ. Chiếm cả ô. |
| `ob-box2.png` | Hộp quà 2 lớp: hộp đỏ rượu, ruy băng vàng dày, nơ to, trông chắc hơn `ob-box1`. |
| `ob-choc.png` | **Thanh sô-cô-la đen** vuông nhìn thẳng từ trên, chia 4 ô, mặt bóng nhẹ, viền vát. Chiếm cả ô (sẽ lan ra như rêu). |
| `ob-cacao.png` | **Hạt cacao / quả cacao nhỏ** bọc vàng lá một phần, đứng thẳng — vật người chơi phải đưa xuống đáy bàn. |
| `ob-cream.png` | **Lớp kem** dưới nền ô: tấm vuông kem bơ màu ngà, bề mặt có vân phết kem, mép mềm; alpha đặc ~85%. Nằm phẳng (nhìn từ trên). |

### A4. Nền, logo, thẻ (5 tệp)

| Tệp | Cỡ | Nội dung |
|---|---|---|
| `bg.png` | 900×1800, RGB | Nền dọc trong game: bên trong tiệm sô-cô-la sang ban đêm, tường nhung đỏ rượu, viền vàng art deco, tủ kính bày bonbon lấp lánh, đèn pha lê, bokeh vàng. **Nhòe mạnh như chụp xóa phông**, phần giữa (từ 25% tới 80% chiều cao) **tối, trơn, ít chi tiết** để đặt bàn chơi 8×8. Không người. |
| `logo.png` | 640×180, alpha | Chữ **LUMA BONBON** cùng phong cách với `img/logo-plaza.webp` / `blocks/img/logo.webp` (chữ vàng khối có viền, bóng), thay vương miện bằng một viên bonbon nhỏ hoặc nơ ruy băng. (Được phép có chữ.) |
| `zone-bonbon.png` | 840×360, RGB | Thẻ game ngang cho sảnh 2D, cùng chất với `img/zone-blocks.webp` và `img/zone-swim.webp`: hộp sô-cô-la sang mở nắp, các viên bonbon ở A1 xếp như trang sức, vài viên bay ra lấp lánh, nền đỏ rượu tối. **Nửa trái tối hơn** để đặt chữ. Không chữ. |
| `menu-hero.png` | 720×260, RGB | Ảnh đầu màn chọn màn: khay bonbon trên mặt đá cẩm thạch đen, ánh vàng, cùng chất với `blocks/img/menu-hero.webp`. |
| `chandelier.png` | 512×512, alpha | **Đèn chùm bonbon**: vòng đèn chùm vàng mảnh treo xích, thay pha lê bằng bonbon thủy tinh 6 màu của A1 rủ xuống. Dùng làm nhãn/ảnh lối vào ở Sảnh. Nhìn chính diện. |

---

## Nhóm B — bổ sung cho Plaza (6 tệp)

Claude đã rà ảnh đang dùng: phần lớn đã đẹp, giữ nguyên. Chỉ thiếu hoặc sai mấy chỗ sau.

| Tệp | Cỡ | Vì sao cần | Nội dung |
|---|---|---|---|
| `zone-reef.png` | 840×360, RGB | ~~Thẻ LUMA REEF đang mượn tranh rương báu~~ — **Claude ghi nhầm** (22/12): thẻ Reef thật dùng `img/hero-reef.jpg` đúng chủ đề; tranh rương chỉ là ảnh dự phòng trong mã. Codex đã vẽ, chưa dùng | Bể cá cảnh VIP trong sảnh khách sạn: cá betta / cá vàng quý màu đỏ vàng bơi giữa san hô và rong, ánh nước xanh lam, khung bể viền vàng. Nửa trái tối hơn để đặt chữ. Cùng chất `img/zone-swim.webp`. |
| `logo-swim.png` | 640×180, alpha | **LUMA SWIM** chưa có logo ảnh (đang là chữ thường) | Chữ **LUMA SWIM** cùng phong cách 3 logo hiện có, điểm nhấn là vây cá / bọt nước thay vương miện. |
| `i6-friends.png` | 256×256, alpha | Bộ biểu tượng i6 chưa có mục Bạn bè | Hai huy hiệu tròn vàng lồng nhau, trong là bóng bán thân men đen (không mặt). Cùng chất `img/i6-profile.webp`. |
| `i6-wheel.png` | 256×256, alpha | Chưa có biểu tượng Vòng quay | Vòng quay may mắn vàng, các ô men đen xen ruby, kim chỉ vàng trên đỉnh. |
| `i6-vault.png` | 256×256, alpha | Chưa có biểu tượng Kho Vàng | Cửa két tròn vàng có tay quay, lõi men đen, vài đồng vàng phía trước. |
| `i6-bonbon.png` | 256×256, alpha | Biểu tượng game mới cho thanh điều hướng / thông báo | Một viên bonbon (giống `bb-0`) đặt trên đế men đen viền vàng, cùng chất bộ i6. |

---

## Ghi chú cho Claude (sau khi Codex giao)

- Đưa ảnh vào game: viết lại `bonbon/tools/anh/dua_vao_game.py` để đọc PNG alpha có sẵn (không cần tách nền xanh nữa), thu A1+A2 về 128 px thành tấm `bonbon/img/bonbons.webp` (hàng 1: 6 thường + Cầu vồng, hàng 2: 6 xé, hàng 3: 6 nổ), A3 thành `bonbon/img/things.webp`, nén `bg`, `logo`, `zone-bonbon`, `menu-hero`.
- Khi có ảnh xé/nổ thật thì bỏ lớp sọc và vòng vàng vẽ bằng canvas trong `paintAtlas`.
- Nhóm B: thay `fish: '../img/zone-adventure.webp'` trong `plaza/plaza.js` bằng `zone-reef`; thêm logo Swim vào `swim/index.html` (`.rnLogo`). Nhớ tăng `?v=` và `BAN` trong `sw.js`.
- `img/zone-arena.webp`, `img/zone-farm.webp` không còn trang nào dùng: hỏi Sếp trước khi xóa.


## Kết quả (22/12, Claude)

- Codex giao đủ 37 tệp. Đã dùng: toàn bộ nhóm A trừ `chandelier.png`; nhóm B: `i6-vault` (Kho Vàng ở thanh dưới Plaza), `i6-friends` (Bạn bè), `logo-swim` (thanh trên LUMA SWIM).
- Chưa dùng: `chandelier.png`, `zone-reef.png` (không cần), `i6-wheel.png` (ô Vòng quay dùng biểu tượng nét mảnh cùng kiểu ô Điểm danh), `i6-bonbon.png` (chưa có chỗ đặt).
