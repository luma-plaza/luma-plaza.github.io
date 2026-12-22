# LUMA BONBON: kế hoạch nâng cấp chiều dọc (bản 2)

Lập 22/12/2026, trên bản `lpz-v331`. **Đợt 0, 1, 2 đã làm xong mã 22/12/2026, chưa lên web** (mục 11, 12). Nối tiếp `KE-HOACH-BONBON.md` (đã xong 40 màn) và phần Bonbon trong Đợt 5 của `KE-HOACH-AAA.md` (cú nổ đã làm lại ở `lpz-v313`).

Mục tiêu: cùng 40 màn, cùng số Vàng, nhưng mỗi ván có hồi hộp, có cao trào, thắng thì sướng, thua thì muốn chơi lại ngay.

## 1. Kết luận

1. **Cú nổ đã tốt, phần quanh cú nổ thì chưa.** Kẹo vỡ, rơi nảy và 6 kiểu kết hợp đã đẹp. Nhưng số điểm và mục tiêu đứng im trong lúc nổ, lượt cuối không căng hơn lượt đầu, thắng thì hiện một bảng chữ.
2. **Bản đồ màn là chỗ yếu nhất về hình.** Nền tối, đường chấm, ô thoi xám; không thấy tiệm sô-cô-la đâu.
3. **Có vài lỗi thật cần sửa trước**, nặng nhất là thắng rồi mà vẫn có thể mất sao (mục 3).

## 2. Đã kiểm thế nào

- Chụp bản đồ, các màn 1, 17, 25, 40, lúc kết màn và bảng thắng ở 390×844; bản đồ và màn 25 ở 360×640, 412×915.
- Đọc phần vẽ, hiệu ứng, tiếng và luật. Cho máy tự chơi 1.000 ván (40 màn × 25).
- **Chưa kiểm:** điện thoại thật, nghe bằng tai, người thật chơi. Tỉ lệ thắng dưới đây là của máy tự chơi, không phải của người.

| Số đo | Kết quả | Ý nghĩa |
|---|---|---|
| Mỗi nước từ lúc vuốt tới lúc bàn yên | thường 1,0–1,7 giây, lâu nhất 2,8 giây | vừa phải; đã nhớ được một nước vuốt trước |
| Nước có nổ dây chuyền | 45%; từ 4 nhịp trở lên 9% | nhiều dịp khen, nhưng hiện mọi dịp gần như nhau |
| Kết hợp hai viên đặc biệt | 1,6 lần mỗi ván | đủ hiếm để làm thành khoảnh khắc lớn |
| Ván thua khi đã sát đích | 59% số ván thua | hồi hộp có sẵn, game chưa dùng tới |
| Lượt dư khi thắng | thường 7, có ván 18 trở lên | cảnh kết màn dài ngắn thất thường |
| Cảnh kết màn khi dư 5 lượt | 5,7 giây, không bỏ qua được | cần nhanh dần và chạm để bỏ qua |
| Khung hình khi hãm CPU 6 lần | 60 khung/giây, cả lúc nổ lớn | CPU còn dư; **chưa nói được gì về chip đồ họa điện thoại** |

"Sát đích" là còn không quá 3 ô kem hoặc sô-cô-la, hay thiếu dưới 15% ở mục tiêu khác.

## 3. Lỗi thật tìm thấy

| # | Lỗi | Nguyên nhân |
|---|---|---|
| 1 | **Thắng rồi mà tắt game trong lúc Mưa Bonbon đang rơi thì mất sao và Vàng của màn đó** | kết quả chỉ lưu khi bảng thắng hiện ra (`showEnd`), sau cảnh kết vài giây |
| 2 | Đang chơi dở mà điện thoại đóng trang thì mất cả ván | ván dở không được lưu |
| 3 | Màn chưa chơi lại hiện đủ 3 sao vàng trên bản đồ | một luật màu dành cho Card (`kit/aaa.css:470`, `html body .cur span`) đè lên |
| 4 | Đường vàng và chấm mờ chạy xuyên qua số màn đang tới | cùng luật trên xóa mất nền của ô màn |
| 5 | Biểu tượng dưới số lượt trông như hai nét gãy | hình mũi tên chỉ vẽ nửa đầu |
| 6 | Khay kẹo ở đầu bản đồ lệch phải, bị cắt mép; logo nằm lệch lên trên nó | ảnh `menu-hero.webp` và cách canh |
| 7 | Điểm, mục tiêu và sao không nhúc nhích trong lúc nổ dây chuyền, tới khi bàn yên mới nhảy một phát | `hud(true)` thoát sớm trước khi cập nhật các số đó |

## 4. Cách làm

| Cách | Được | Mất |
|---|---|---|
| A. Thêm hiệu ứng cho cú nổ | nhanh, dễ thấy trong ảnh | phần này đã tốt; thêm nữa dễ rối mắt và nặng máy |
| **B. Hoàn thiện trọn một ván** (chọn) | mỗi ván có mở đầu, hồi hộp, cao trào, phần thưởng | đụng nhiều chỗ, phải chia đợt |
| C. Viết lại phần vẽ bằng WebGL | nhiều hạt hơn | tốn công nhất mà chưa có số đo nào nói là cần; chỉ xét lại nếu điện thoại thật bị khựng |

**Đính chính:** `KE-HOACH-AAA.md` ghi "bàn to hơn". Bàn đã rộng 432 trên 450, không to thêm được. Chỗ còn trống là khoảng phía trên bàn (khoảng 170 trên màn 390×844), Đợt 1 dùng khoảng đó.

## 5. Các đợt

### Đợt 0: sửa lỗi và đặt mốc đo

1. Sửa lỗi 1–6. Kết quả thắng lưu ngay khi luật báo thắng, cảnh kết chỉ là phần diễn. Ván dở được lưu sau mỗi nước, mở lại thì chơi tiếp; lưu cả Thử thách ngày.
2. Thêm `?fps=1` cho Bonbon như Swim để Sếp đo trên điện thoại.

**Đạt khi:** tắt trang giữa lúc Mưa Bonbon rồi mở lại vẫn đủ sao, Vàng chỉ cộng một lần; ảnh trước và sau cho từng lỗi hình.

### Đợt 1: mỗi viên vỡ đều có ích (làm mẫu trước)

1. **Quầy mục tiêu**: mục tiêu chuyển xuống khoảng trống trên bàn, hình to gần gấp đôi, đặt trên quầy kính của tiệm. Số lượt đứng cạnh, luôn đọc được bằng một cái liếc.
2. **Bay về quầy**: kẹo cần thu, vụn kem, mảnh sô-cô-la, hạt cacao bay theo đường cong về đúng mục tiêu; chạm tới thì số giảm, hình nảy, có tiếng. Viên không thuộc mục tiêu thì vỡ như cũ, nên nhìn là biết nước nào có ích.
3. **Điểm chạy theo từng nhịp nổ** (sửa lỗi 7); chạm mốc sao thì sao sáng lên ngay lúc đó.
4. **Lời khen có bậc**: 3, 4, 5 nhịp to dần và khác nhau, không che bàn.
5. Đủ mục tiêu thì ô đó đóng nắp hộp quà, buộc nơ.

**Đạt khi:** Sếp chơi màn 2 (thu kẹo) và màn 4 (kem) trên điện thoại và gật đầu, rồi mới làm Đợt 2. Hạt bay không làm bàn khóa lâu hơn hiện nay.

### Đợt 2: hồi hộp và cao trào

1. **Năm lượt cuối**: đèn phòng hạ dần, viền số lượt ấm lên, nhịp tim rất nhẹ. Chỉ còn một chút nữa là xong thì mục tiêu đó sáng lên.
2. **Cú quyết định**: nhịp nổ hoàn tất mục tiêu cuối được làm chậm khoảng nửa giây, rồi bùng sáng.
3. **Mưa Bonbon làm lại**: từng lượt dư bắn từ số lượt xuống bàn, biến thành viên đặc biệt, nhanh dần, điểm chạy theo. Phần diễn không quá 4 giây dù dư bao nhiêu lượt; chạm một cái là tới kết quả. Điểm tính y như cũ.
4. **Màn thắng**: hộp bonbon mở nắp, ba sao rơi vào khay từng ngôi, Vàng bay về ví. Bàn vẫn thấy mờ phía sau.
5. **Màn thua**: nói rõ còn thiếu gì ("Còn 2 ô kem") thay cho "Thử lại nhé".
6. **Nước cứu dùng được ở lượt cuối** (Sếp duyệt 22/12/2026): hết lượt mà chưa dùng Nước cứu thì được đi lại nước vừa rồi, miễn phí, vẫn một lần mỗi màn. Hiện nay hết lượt là nút bị khóa. Kết quả thua (và lần thử của Thử thách ngày) chỉ ghi khi người chơi bỏ qua.

**Đạt khi:** quay ba cảnh (thắng sát nút, thắng dư nhiều lượt, thua sát nút), không cần đọc chữ vẫn hiểu; điểm và sao của cùng một ván trùng bản cũ, trừ ván có dùng Nước cứu ở lượt cuối.

### Đợt 3: vật cản sống và tự dạy người chơi

1. **Băng** nứt dần rồi vỡ; **hộp quà** tuột nơ, bật nắp; **sô-cô-la** phồng nhẹ trước khi lan, thấy nó tràn từ ô nào sang; **kem** bị quệt từng lớp; **hạt cacao** lăn, rơi vào quầy ở đáy.
2. **Viên đặc biệt lúc nằm yên** có dấu hiệu riêng: viên xé lóe theo hướng sẽ nổ, viên nổ phập phồng, Cầu vồng đổi sắc. Hai viên đặc biệt nằm cạnh nhau thì hút về nhau, nhắc là ghép được.
3. **Dạy bằng tay chỉ**: Bonbon chưa có hướng dẫn nào. Lần đầu gặp mỗi thứ mới (vuốt, viên đặc biệt, kem, băng, hộp, sô-cô-la, cacao) có một bàn tay làm mẫu ngay trên bàn, tối đa một dòng chữ, làm theo là tắt, không hiện lại.

**Đạt khi:** một người chưa chơi bao giờ qua 5 màn đầu mà không phải hỏi; mọi chuyển động lúc yên tắt ở mức đồ họa Nhẹ và khi bật Giảm chuyển động.

### Đợt 4: bản đồ là cả một tiệm sô-cô-la

1. **Bốn chương thành bốn gian** nối nhau khi cuộn: Khai trương (mặt tiền sáng đèn), Băng đường (hầm lạnh), Sô-cô-la đen (xưởng nấu), Tuyển chọn (phòng VIP). Ô màn là viên bonbon trong khay, qua màn thì viên có màu, chưa tới thì còn gói giấy.
2. **Nền lúc chơi theo gian** của chương đó, thay một nền dùng chung cho cả 40 màn.
3. **Xong một chương**: hộp 10 viên đóng nắp, gian kế bật đèn. Cảnh này chỉ có hình, không thêm Vàng.
4. Thử thách ngày thành một chiếc bánh riêng trên quầy, đổi theo ngày.

Cần ảnh mới: 4 nền gian và viên bonbon còn gói giấy; em viết phiếu cho Codex như lần trước. **Làm một gian cho Sếp duyệt rồi mới làm ba gian còn lại.**

**Đạt khi:** cuộn mượt cả 40 màn, dung lượng tải thêm trước khi chơi được không quá 300 KB (gian nào tới mới tải).

### Đợt 5: nhạc theo nhịp chơi và chốt trên điện thoại

1. Nhạc nghe khép lại lúc yên, mở sáng dần khi nổ dây chuyền, dồn ở năm lượt cuối, bung ở Mưa Bonbon. Làm bằng bộ lọc trên bài đang có, không cần nhạc mới.
2. **Kiểm giọng của tiếng chuông với nhạc**: chuông được chọn theo giọng Fa của bài cũ, trong khi nhạc lúc chơi đã đổi sang bài Suno. Có thể đang lệch giọng, em chưa đo.
3. Đo trên máy Android của Sếp: khung hình, nóng máy, 10 phút liên tục. Có khựng thì tìm nguyên nhân rồi mới sửa, kể cả xét lại cách C.
4. Soát mốc 3 sao: máy tự chơi đạt 3 sao ở 14% số ván thắng, riêng màn 29 là 0 trong 25 ván. Chạy lại nhiều ván hơn; màn nào gần như không thể thì hạ mốc, không nâng mốc màn nào.

**Đạt khi:** 60 khung/giây khi chơi, không dưới 45 ở mức Nhẹ trên máy thử; Sếp nghe loa ngoài và tai nghe thấy ổn.

## 6. Thứ tự

**0 → 1 → 2 → 3 → 4 → 5**. Đo điện thoại ngay sau Đợt 0 và Đợt 1, không đợi tới cuối.

- Đợt 1 trước Đợt 2 vì cao trào cần các con số chạy đúng nhịp nổ.
- Đợt 4 cần ảnh, nên phiếu Codex gửi từ lúc làm Đợt 2 để khỏi chờ.
- Nếu Sếp chỉ muốn làm một phần: **Đợt 0, 1, 2** đổi cảm giác chơi nhiều nhất và không cần ảnh mới.

## 7. Không làm trong bản này

- Không thêm màn, loại viên, vật cản, cửa hàng; không đổi giá hay trần 35 Vàng/ngày.
- Khay quà, Viên vàng lá, bảng điểm bạn bè: là chiều ngang, để sau.
- Không bán lượt, không giới hạn số lần chơi.

## 8. Giữ chất lượng

- Luật nằm ở `bonbon/core/match3.js`, chỉ đụng tới cho Nước cứu ở lượt cuối và lưu ván dở; thêm ca vào `bonbon/selftest.js`. Mốc sao sửa ở `bonbon/tools/tao-man.js`, không sửa tay `levels.js`.
- Bạn bè xem trực tiếp phải thấy đúng các cảnh mới và không được nhận thưởng thay (`tools/thu-xem.js`).
- Mỗi đợt: `npm test`, `tools/xem-bonbon.js`, `tools/thu-back.js`, `tools/thu-vuot.js`, `audit-ui` ở 360×640, 390×844, 412×915, zoom từng cụm; chữ mới có bản tiếng Anh; tăng `BAN` trong `sw.js`.
- Mỗi đợt một commit, quay lui được. Sếp duyệt rồi mới đẩy web.

## 9. Cần Sếp trả lời

1. ~~Nước cứu dùng được ở lượt cuối không?~~ **Sếp chốt 22/12/2026: có**, miễn phí, vẫn một lần mỗi màn.
2. **Làm hết 5 đợt hay dừng xem ở Đợt 2?** Em đề xuất làm Đợt 0 và 1 trước, Sếp chơi thử rồi quyết tiếp.

## 10. Sổ tay cho phiên làm thay

Viết 22/12/2026 cho người chưa biết gì về phiên lập kế hoạch. Số dòng là của commit `8740905`; mã đổi thì tìm theo tên hàm.

### Bắt đầu

1. Việc được giao: làm bản kế hoạch này. Nước cứu ở lượt cuối (Đợt 2, mục 6) **đã được Sếp duyệt**. Câu 2 ở mục 9 chưa trả lời: làm Đợt 0 và 1 trước, xong thì dừng cho Sếp chơi thử rồi hỏi có làm tiếp không.
2. Commit theo từng đợt được; đẩy web, đổi máy chủ phải xin Sếp.
3. `git status` và `git fetch` trước: có phiên khác làm Swim song song trên cùng repo. Chỉ `git add` tệp của mình (`.gitignore` đang sửa dở không phải của việc này).

### Mã nằm ở đâu

| Tệp | Việc | Hàm cần biết |
|---|---|---|
| `bonbon/core/match3.js` | luật thuần, không chạm DOM | `swap` 544, `undo` 366, `bonusRain` 498, `finish`, `normalizeSave` 571, `claimLevel` 583, `claimDaily` 606 |
| `bonbon/game/bonbon.js` | vẽ bàn, chạm, HUD, bảng, bản đồ | `play` 201, `next` 203, `finishAnim` 259, `hud` 520, `begin` 542, `tryMove` 570, `showEnd` 585, `showLevels` 632, xem trực tiếp `LV.game` 732 |
| `bonbon/game/juice.js` | mảnh vỡ, nhịp nổ, rung; canvas `#fxc` phủ rộng hơn bàn 150 ở trên và dưới (`MY`) | `plan` 138 (chia giờ cho từng ô), `shatter` 106, `at` 124 (hẹn giờ), `cap` 18 (số hạt theo mức đồ họa), `draw` 271 |
| `bonbon/game/sound.js` | tiếng, nhạc | `LIB`, `smp`, `music`, `dip` |
| `bonbon/game/bonbon.css`, `bonbon/index.html` | bố cục | `.bbHud`, `.bbBoard`, `.lvMap` |

**Luồng một nước đi:** `M.swap` tính **xong hết cả nước ngay lập tức** (nổ dây chuyền, Mưa Bonbon, thắng hay thua) và trả về `steps`: `swap`, `clear`, `fall`, `choc`, `shuffle`, `bonus`, `win`, `lose`. `play` cho chúng vào hàng đợi, `next` diễn từng bước. Vì vậy `g.score`, `g.moves`, `M.goals(g)` luôn là số **cuối cùng**, không phải số đang diễn.

### Gợi ý cho Đợt 0

- **Lỗi 1:** sau `M.swap` trong `tryMove` và `playBuffered`, nếu `g.over` thì nhận kết quả (`claimLevel` hoặc `claimDaily`) và cộng Vàng vào ví ngay, giữ kết quả lại; `showEnd` chỉ hiển thị. Đừng gọi nhận lần hai: `claimDaily` tăng số lần thử mỗi lần gọi. Số Vàng trên thanh trên vẫn nên nhảy lúc bảng thắng hiện. Bỏ qua khi `g.lv.trial` hoặc đang xem bạn chơi (`window.LumaXem`).
- **Lỗi 2:** `normalizeSave` vứt mọi trường lạ, nên lưu ván dở ở khóa riêng (ví dụ `lpBonbonVan`), ghi sau mỗi nước và sau Nước cứu, xóa khi ván xong hoặc bỏ. Ván gồm cả `rs` (hạt giống đang chạy) để diễn biến không đổi, và cả `undo`. Đọc lại phải kiểm hợp lệ; Thử thách ngày của hôm trước thì bỏ. Câu "Màn đang chơi sẽ bị bỏ" ở `LumaConfirm.risk` (673) phải sửa theo: rời game mà ván được giữ thì không mất gì. Thêm khóa lưu mới thì soát `privacy.html`.
- **Lỗi 3, 4:** giới hạn luật ở `kit/aaa.css:470` cho Card, hoặc đổi tên lớp `cur` trong bản đồ Bonbon. Cách sau an toàn hơn: tệp kia dùng chung cả Plaza. Lớp `cur` nằm ở `showLevels` và ba luật trong `bonbon.css`.
- **Lỗi 5, 6:** `bonbon/index.html` (svg trong `.bbMoves`), `.lvHero` trong `bonbon.css`.
- `?fps=1`: xem cách làm ở `swim/game/swim.js:282`.

### Gợi ý cho Đợt 1

- **Số chạy theo nhịp:** mỗi bước `clear` có `score` riêng, `cleared` (ô, màu), `hits` (vật cản), `cream` (bàn kem sau bước); `fall` có `outs` (cacao rơi ra). Giữ một bộ số "đang hiện" riêng, cộng dần theo bước, về đúng `g` khi hàng đợi hết. Bước `bonus` không có `score` (mỗi lượt dư 500 điểm, `PTS.bonus`): lấy số lượt dư từ `turned.length`, phần lệch chốt lại ở cuối. Nước cứu, chơi lại, xem bạn chơi đều phải đặt lại bộ số này.
- **Bay về quầy:** hẹn theo giờ vỡ của từng ô (`plan().at`), vẽ bằng `#fxc` hoặc một canvas riêng. Quầy nằm cao hơn vùng phủ 150 thì phải nới `MY`, vùng vẽ lớn hơn tốn chip đồ họa hơn. Bay xong sau khi bàn đã mở khóa cũng được, đừng kéo dài `anim.dur`. Nhiều viên quá thì gộp, theo `cap()`.
- **Bố cục:** khung rộng 450, cao 800–1060 (`--sh`). Khoảng trống trên bàn ở 360×640 hẹp hơn nhiều so với 390×844: bố trí cỡ nhỏ trước. Sếp không thích hộp, viền, nền mờ quanh UI: quầy phải là cảnh, không phải khung.
- `Giảm chuyển động` không gọi `juice.js`: số vẫn phải chạy đúng ở nhánh `clearFx`.

### Gợi ý cho Nước cứu ở lượt cuối (Đợt 2)

- `undo` trong `match3.js` đang chặn khi `g.over`, và `hud` khóa nút theo `g.over`. Chỉ mở cho ván **thua** còn `undoLeft`; ván thắng vẫn chặn, vì sao và Vàng đã nhận.
- Bản lưu để hoàn tác chụp trước khi trừ lượt, nên đi lại là được trả 1 lượt và hạt giống cũ: đi đúng nước cũ thì ra đúng kết quả cũ, phải chọn nước khác.
- Chưa ghi kết quả thua khi còn mời dùng Nước cứu. Với Thử thách ngày, `claimDaily` (tăng số lần thử, ghi kỷ lục) chỉ gọi khi người chơi bỏ qua. Tắt trang lúc đang mời thì mở lại vẫn thấy lời mời. Phần nhận kết quả ngay ở lỗi 1 vì vậy chỉ áp dụng cho ván thắng và ván thua đã hết Nước cứu.
- Lời mời theo luật nút: tối đa một nút vàng khối.
- Thêm ca vào `bonbon/selftest.js`: thua rồi hoàn tác được đúng một lần; thắng thì không; Thử thách ngày không bị tính hai lần thử.

### Lệnh kiểm

Chạy từ gốc `LUMA-PLAZA`:

- `npm run test:bonbon` khi sửa luật; `npm test` trước khi báo xong.
- `node tools/xem-bonbon.js <thư-mục-ảnh>`: dải khung hình từng kiểu nổ, 3 cỡ máy, tự chơi, nhịp khi CPU chậm.
- `node tools/thu-back.js`, `node tools/thu-vuot.js`, `node tools/thu-xem.js <thư-mục-ảnh> bonbon` (cần `cd server; npx wrangler dev --port 8787`).
- Mở tay: `python -m http.server 8741 --bind 127.0.0.1`, rồi `bonbon/index.html?fx=1` (máy Sếp tắt hiệu ứng động, không có `fx=1` thì không thấy chuyển động); bàn thử đủ viên đặc biệt: `?mau=1&fx=1`. Trong console: `BONBON_DEBUG.start(24)` mở màn 25, `BONBON_DEBUG.M.hint(BONBON_DEBUG.g)` cho nước đi, `BONBON_DEBUG.tryMove(a,b)` để đi.
- Tăng phiên bản: `python tools/bump.py <tệp đã sửa> --build`, rồi `node tools/kiem-tham-chieu.js`. Tệp mới phải thêm vào `CORE` trong `sw.js`.

### Số liệu ở mục 2 đo thế nào

- 1.000 ván: `bonbon/core/bot.js` với `choose(g, .75, r)`, mỗi màn 25 ván, hạt giống `s*7919` (s từ 1 tới 25). Mỗi màn chỉ 25 ván nên số của từng màn còn thô; số chung thì tin được hơn.
- Nhịp và ảnh: Chrome ẩn, 390×844, độ nét 2; nước đi lấy từ gợi ý của game trên màn 1, 12, 25. Cảnh kết 5,7 giây là **một** lần đo. Bài đo tạm đã xóa, không nằm trong repo.
- Chưa chạy trong phiên này: `npm test`, `audit-ui`, `xem-bonbon.js`. Chưa sửa mã nào; mọi số đo là của Bonbon ở `lpz-v331`.

## 11. Đã làm: Đợt 0 và Đợt 1 (22/12/2026)

**Đợt 0**
- Kết quả và Vàng ghi ngay khi luật báo xong (`ghi()` trong `bonbon.js`), `showEnd` chỉ hiển thị (`kq`).
- Ván dở lưu ở khóa `lpBonbonVan` sau mỗi nước và sau Nước cứu (`packGame`, `loadGame` trong `match3.js`, có kiểm hợp lệ). Mở game là vào thẳng ván đó. Thử thách ngày hôm trước thì bỏ.
- Rời game khi ván đã lưu thì không hỏi; chơi lại hoặc sang màn khác vẫn hỏi. `kit/confirm.js` truyền `true` cho `risk(fn)` khi là rời game.
- Bản đồ: lớp `cur` đổi thành `dang`, ô khóa vẽ đặc, logo và khay kẹo đúng giữa. Biểu tượng lượt vẽ lại. `?fps=1`.

**Đợt 1**
- Quầy kính và hộp quà do Codex vẽ (`docs/YEU-CAU-CODEX-BONBON-2.md`), vào game là `bonbon/img/quay.webp`, `hop.webp`.
- `ht` trong `bonbon.js` là bộ số đang hiện; số trên quầy = `left + bay`; `hud()` chốt lại theo luật lúc bàn yên. `J.fly` vẽ hình bay, `toiDa()` giới hạn số hình theo mức đồ họa.
- Bàn dời xuống sát thanh công cụ để lấy chỗ cho quầy, cỡ bàn giữ nguyên.
- Lời khen trước đây không hề hiện: mã `#toast` trùng luật chung `opacity:0` của `kit/kit.css`. Đã đổi mã thành `#loi`.
- Bản đồ dùng `scrollIntoView` làm cả khung game cuộn theo; đã thay bằng cuộn riêng danh sách.

**Kiểm:** `node tools/thu-bonbon.js` (tắt trang lúc thắng, ván dở, Thử thách ngày, số trên quầy khớp luật ở 10 màn, cả khi Giảm chuyển động).

## 12. Đã làm: Đợt 2 (22/12/2026)

- **Đồng hồ của ván** (`gio`, `toc` trong `juice.js`): mọi diễn hoạt của bàn đọc giờ ở đây, nên làm chậm hay tăng tốc chỉ là `J.toc(số)`. Mã mới trong `bonbon.js`, `juice.js` dùng `gio()`, không dùng `performance.now()` (trừ khi cần giờ thật, như giới hạn 4 giây).
- **Năm lượt cuối** (`veCang`): lớp `#toi` chỉ phủ cảnh nền; tim đập tối đa 8 nhịp mỗi nước; mục tiêu gần xong có lớp `gan`. Đang diễn nước cuối thì giữ nguyên để không lộ kết quả.
- **Cú quyết định** (`danhDau` tìm bước, `quyetDinh` diễn): chậm còn 0,28 lần trong nửa giây rồi `J.bung`.
- **Mưa Bonbon** (`muaBan`, `nhipMua`, `ketMua`): cả phần diễn tối đa 3,9 giây giờ thật; quá giờ hoặc người chơi chạm thì về thẳng bàn cuối. Điểm lấy từ luật, không đổi.
- **Màn thắng**: hộp mở nắp, sao rơi vào khay (`img/hop-to.webp`, ghép từ ảnh gốc của Đợt 1). **Màn thua**: nói còn thiếu gì.
- **Nước cứu ở lượt cuối** (`canRescue`, `undo`, `loadGame` trong `match3.js`): thua mà còn Nước cứu thì ván vẫn được lưu và chưa tính lần thử; `ghi(true)` mới tính thua khi người chơi chọn Chơi lại hoặc Chọn màn.

**Kiểm:** `node tools/thu-bonbon.js [thư-mục-ảnh]` có thêm mục `cuu`, `mua`; có thư mục ảnh thì chụp cả chuỗi cao trào và chạy audit-ui ở 3 cỡ máy. Đừng chạy chung lúc với `thu-back.js`, `thu-vuot.js`: máy quá tải làm hai bài đó báo hỏng nhầm.

## 13. Đã làm: Đợt 3, 4, 5 (22/12/2026, `lpz-v339`)

**Đợt 3**
- Vật cản: băng nứt trước khi vỡ, nơ tuột rồi nắp bật (`nut`, `moHop` trong `juice.js`), sô-cô-la phồng từ ô bên rồi tràn sang, kem bị quệt theo hướng ghép, cacao lăn khi rơi. Kẹo đặc biệt có dấu hiệu lúc đứng yên (`veLap`); tắt khi Giảm chuyển động hoặc đồ họa nhẹ.
- Dạy bằng tay chỉ (`BAI`, `dayGi`, `veTay`, `xongBai`): gặp thứ mới thì hiện, làm theo là tắt, tối đa 3 lần mỗi thứ. Khóa lưu `lpBonbonDay` (9 = đã biết). Người đã qua màn có thứ đó thì không bị dạy lại.

**Đợt 4**
- Bốn gian do Codex vẽ (`docs/YEU-CAU-CODEX-BONBON-4.md`), vào game bằng `bonbon/tools/anh/gian_vao_game.py`. Mỗi chương một gian, vừa là nền bản đồ vừa là nền lúc chơi (`veGian`); chỉ tải khi cuộn tới. Gian 1, cốc giấy và bánh thêm khoảng 136 KB; ba gian sau 53–64 KB mỗi gian.
- Màn chưa mở là kẹo còn gói, đã mở là viên màu trong cốc giấy. Xong 10 màn thì hộp đóng nắp, bản đồ cuộn sang gian kế đang bật đèn (`chuongMoi`), không thêm Vàng. Thử thách ngày có 7 loại bánh theo thứ trong tuần.
- Kế hoạch ghi duyệt một gian rồi mới làm ba gian còn lại; Sếp bảo làm tiếp cho xong nên làm cả bốn.

**Đợt 5**
- Nhạc đục và nhanh dần tối đa khoảng 7% ở năm lượt cuối (`sac` trong `sound.js`). Chuông nâng một cung khi nhạc chơi đang bật, vì đo ra nhạc chơi giọng Sol trưởng, nhạc bản đồ giọng Fa trưởng.
- Ngưỡng ba sao: bot chơi 500 ván mỗi màn, 8–24% số ván thắng đạt ba sao. Không đổi `levels.js`.
- Còn lại: đo FPS, độ nóng và nghe bằng tai trên điện thoại thật.

**Kiểm:** `node tools/thu-bonbon.js [thư-mục-ảnh] [mục,mục]`, thêm mục `day`; mục `anh-*` chụp thêm bản đồ, nền từng gian, cảnh xong chương và ba vật cản.
