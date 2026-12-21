## Bàn giao (cập nhật 21/12/2026 sáng, bởi Claude Opus)

- **Mục tiêu**: poker Texas Hold'em màn dọc, web (PWA) + Android/iOS, offline với bot; bàn thường và Sit & Go, 6/9 ghế. Sếp muốn **chuyên nghiệp, đồng bộ, người lớn 16+ nhưng vẫn đẹp, có nền, nhiều màu** (KHÔNG tối đen), web như app.
- **Vừa xong (đã commit, mới nhất `63f8142`)**:
  - **Online M4 bước 1 (máy chủ)** `63f8142`: `server/src/room.js` (logic bàn thuần, test bằng Node) + `server/src/table-do.js` (Durable Object `TableRoom`, WebSocket ngủ đông, đồng hồ báo thức) + đường `/room` trong `server/src/index.js`. Phòng riêng mã 6 chữ (`POST /room {seats, level}`), vào bàn `GET /room/<MÃ>/ws?k=<khóa bí mật máy khách ≥16 ký tự>&n=<tên>`. Ghế trống bot ngồi; bàn đầy thì chờ; rớt mạng giữ ghế (lượt chỉ chờ 6 giây), 2 phút không về thì mất ghế; hết giờ 20 giây tự xem/bỏ; không ai kết nối thì bàn dừng, bỏ trống 1 ngày thì xóa. Chip là của phòng (100 BB, hết thì cấp lại), KHÔNG đụng ví. Máy khách chỉ nhận `{t:'state', ev:[sự kiện công khai], s:{me, v:view ghế mình, deadline, …}}`. **Chưa có giao diện online trong game, chưa deploy.**
  - Biểu tượng hồ sơ `img/ic-profile.webp` `3120314` (Codex đợt 2 đã vẽ, trước sót chưa nhập).
  - **Sổ tay đối thủ + điểm Thầy** `8c30968`: Thầy tự học cử chỉ và lối chơi bot (không còn đọc `persona.tell.when`). `CO.noteHand` ghi theo ID nhân vật (`view.players[i].id`) hành động công khai và bài lật ở showdown; `readTell` (≥2 lần lật bài: mạnh/hay tố lừa/không chắc), `style` (≥8 ván). Cử chỉ đã học đổi dải bài người tố. Lưu `lpBook`; bảng Thầy có thẻ "Đối thủ". Điểm sao vào `lpHist[0].coach`, hiện ở Hồ sơ › Xem lại bài.
  - Trước đó: tiếng ném đồ `7a932d6`, ảnh nhóm C `e24bdd6`. **Thầy chỉ bài (M2)** `f83a932`: lõi `core/coach.js` (`advise`, `grade`, `review`, `LESSONS`, `TERMS`), giao diện `game/thay.js` (thẻ gợi ý, viền vàng nút nên bấm, chấm sao sau ván, bảng Lượt này / Ván vừa rồi / Đối thủ / Bài học, mở bảng thì dừng đồng hồ `G.holdTurn`). Bật/tắt `lpCoach`. Móc trong `game/app.js`: `G.onHeroTurn/onHeroAct/onHandStart/onHandEnd/onTell`.
- **Đã kiểm**: máy chủ `cd server; npm test` đạt hết (vault, góp ý, 21 bài bàn online: 60 ván 2 người + 4 bot không lệch chip, không rò bài, rớt mạng/lưu-nạp/người chờ/hết giờ); `npm run test:online` 13/13 khi bật `npx wrangler dev --port 8787` (2 máy khách WebSocket thật chơi 3 ván, vào lại đúng ghế). `wrangler deploy --dry-run` đóng gói được (63 KB). Game: `node selftest.js` **104/104** (`LP_VERBOSE=1` in cả dòng đạt). Có test 400 ván thật: Thầy tự học được Lão Hùng vuốt cằm = mạnh (10/12 lần lật bài), Vy vào bài 60% > Hùng 21%; sổ tay không có bài người đã bỏ; Thầy luôn khuyên nước hợp lệ, không thấy bài úp. Trình duyệt 390×844: chơi tự động, thẻ gợi ý, bảng, thẻ Đối thủ, điểm trong Xem lại bài, tiếng ném đồ, ảnh mini-game đều hiện/chạy đúng.
- **Chưa kiểm**: em không nghe được tiếng (bản chọn do máy chấm). Chưa thấy Joker trong ván. Chưa thử điện thoại thật. Thầy chưa có người mới chơi thử 20 ván (tiêu chí đạt trong `docs/THIET-KE.md`).
- **Chờ Sếp**: (1) chơi thử vài ván có Thầy, góp ý câu chữ và chỗ đặt thẻ; (2) nghe tiếng ném đồ; (3) chế độ 16+ (`?thu=16`): ưng thì bỏ điều kiện `V16` trong `game/skin.js` cho thành mặc định.
- **Tiếp theo (thứ tự)**: 1) sửa theo góp ý Thầy/tiếng; 2) bật 16+ mặc định khi Sếp duyệt; 3) online bước 2: giao diện trong game (sảnh: Tạo phòng / Nhập mã; bàn online dùng lại bàn hiện có nhưng nhận `state` từ máy chủ thay vì `core/table.js` chạy tại máy; Thầy vẫn chạy được vì chỉ cần view), rồi deploy (cần Sếp: tài khoản Cloudflare, `npx wrangler login`); 4) bạn bè (mã bạn, lời mời).
- **Lệnh**:
  - Kiểm: `node selftest.js` (đủ, ~10 giây) / `node selftest.js --nhanh`; máy chủ `cd server; npm test`.
  - Xem: `python -m http.server 8741 --bind 127.0.0.1`; thử 16+: thêm `?thu=16` (`?thu=0` để tắt).
  - Tiếng: bật ComfyUI `C:/LUMALab/AI/ComfyUI_windows_portable/python_embeded/python.exe -s tools/am-thanh/chay_comfy.py`, rồi `python tools/am-thanh/sinh.py <dot.json> nguon/am-thanh-<đợt>/goc` và `python tools/am-thanh/xu_ly_m1.py <dot.json> nguon/am-thanh-<đợt> <chon.json>`.
  - Màu: `PYTHONIOENCODING=utf-8 python tools/mau/bang_mau.py --ap-dung`; không viết mã hex mới trong CSS.
  - Codex: `codex exec -s workspace-write --skip-git-repo-check "<lời giao>" < /dev/null` (đóng stdin) chạy nền; nhập ảnh `PYTHONIOENCODING=utf-8 python tools/anh/dua_vao_game.py <thư mục>`.
- **Đừng vấp**:
  - Trình duyệt giữ bản cũ: đổi `BAN` trong `sw.js` (đang `lp-v30`) mỗi lần sửa; xem thử thì gỡ service worker + `fetch(u,{cache:'reload'})` rồi tải lại.
  - `ffprobe` báo sai độ dài tệp mp3 ngắn (0,2 giây thay vì 1,5): đo bằng `ffmpeg -i x.mp3 -f null -` (xem `time=`).
  - `G.init` gán lại cả `LP.cfg.synth`: âm dự phòng thêm ở tệp khác phải gắn lúc dùng (xem `reg()` trong `game/nem.js`).
  - Thầy chỉ được nhận `Table.view(G.T, HERO)`; bài bot chỉ được nói tới khi đã lật ở showdown. Sổ tay lấy bài lật qua `view.players[i].cards`, không qua `H.hole`.
  - Khối "HỘP THOẠI CHUNG" đặt `position:relative` cho hộp; `.panel` trong bàn phải giữ `absolute`. Lớp `.card` là lá bài, `.dbtn` là nút D.
  - Tọa độ bàn là khung 450×900 (`#stage`); đổi chỗ người chơi phải sửa cùng lúc `SEATS`, `betPos`, `holePos`, `#heroArc`, `#meter`, `#coach`, `FX.chips(128, 754, …)`, `center()` trong `game/nem.js`.
  - Thêm `game/*.js`/`core/*.js` thì thêm vào `index.html` + `sw.js`.
- **Đọc thêm**: `docs/THIET-KE.md` (mục Thầy chỉ bài), `docs/TAI-NGUYEN.md`, `docs/BANG-MAU.md`.


# Lịch sử trạng thái — LUMA POKER

(Dời từ TRANG-THAI.md ngày 21/12/2026; mục mới nối vào đầu.)


## Bàn giao (cập nhật 21/12/2026 tối, bởi Claude Opus)

- **Mục tiêu**: poker Texas Hold'em màn dọc, web (PWA) + Android/iOS; bàn thường và Sit & Go; **chơi online với bạn ngay trong 2 chế độ cũ** (không có chế độ online riêng). Phong cách 16+ sang trọng, không tối đen.
- **Vừa xong (đã commit, đã deploy)**:
  - **Bot nghĩ nhanh như người thật + bị giục** (Sếp 21/12 tối): đa số bấm nhanh (trung vị ~1,4 giây, tối đa 12,5 giây); chỉ ~3% lượt nghĩ lâu. Ai nghĩ quá 7 giây (bot) / 8,5 giây (mình) thì 1–2 người khác trong bàn giục ("Nhanh lên bạn ơi!"…), ~1/3 lần kèm ném cà chua/trứng/bia; bot bị giục thì đánh luôn và mấy ván sau nhanh tay hơn (`BOT.mindHeckled`, `m.hurry` nguôi dần). Offline: `heckle()` trong `game/app.js`; online: máy chủ `Room.heckle` gửi tin `room/heckle` (`seat`, `to`, `text`, `item`), máy khách vẽ bằng `G.heckle` (`game/nem.js`).
  - **Thầy chỉ bài đổi tên thành AI Tool** (biểu tượng chip AI). **Miễn phí 10 ván/ngày** (ván tính khi AI gợi ý lần đầu trong ván; chấm điểm sau ván chỉ cho ván đã dùng; Bài học luôn miễn phí). Hết lượt: thẻ "AI TOOL · HẾT LƯỢT" → bảng **VIP** (1 ngày / 3 ngày / 1 tuần, cộng dồn hạn). Logic thuần `core/aitool.js` (lưu `lpAi`), giao diện `game/thay.js`. **Giá vàng đang tạm 20/50/100** ở `LP_AITOOL.PLANS`, chờ phiên chính chốt; trả vàng qua `G.gold = { have(), spend(n, lýDo) → true/false }` do phần ví Vàng cung cấp (chưa có thì báo "Vàng sắp có").
  - **Không luật nào đoán chắc được bot** (Sếp 21/12 tối: "kể cả anh là người tạo ra cũng không đoán được"): mỗi lần bot ngồi vào bàn là một "người" mới, bốc riêng **lối chơi**, **ảnh** (14 ảnh, gồm cả p1–p4 của người chơi), **tên** (hợp giới tính/tuổi theo ảnh), id. Trong `BOT.mindNew(rng)` mỗi người lệch ±0,1 quanh lối gốc, khả năng cay 10–85% (thua đau mới có thể cay, mức cay 1–5 ván ngẫu nhiên, nguôi không theo nhịp cố định), 12% bot thường cũng khôn, tốc độ nghĩ riêng. Bỏ mẹo sảnh về cử chỉ. Sổ tay Thầy (`lpBook`) theo từng người, giữ 40 người gặp gần nhất.
  - **Bot giả người** `3a7d1a6` (đã deploy): máy khách online không biết ghế nào là bot. Máy chủ không gửi cờ `bot`/mã nhân vật; ai cũng có `id` ngẫu nhiên 8 chữ, `art`, `lv`; lượt bot cũng có đồng hồ 20 giây; tin vào/rời bàn của bot là `sit`/`leave` như người; `kick` trong state = các ghế bot do chính mình mời (chỉ người mời thấy "Mời rời bàn", người khác chạm ghế chỉ thấy tên · cấp · chip); `GET /room/<mã>` không còn đếm riêng người thật; người thật thỉnh thoảng cũng có cử chỉ. Bot nghĩ như người `BOT.thinkMs` (0,35–17,5 giây, tất tay nghĩ lâu, mỗi nhân vật nhanh chậm khác nhau `pace`), dùng cả offline. Lối chơi: đa số bot giữ lối chơi rõ (đoán được sau ~20 ván); 3 bot khôn (`smart`: Giáo sư Khang, Linh Cáo, Cô Mai) có trí nhớ `BOT.mindNew/mindSee` (chỉ hành động công khai) để đổi cách chơi theo người đang tố; bot nào thua pot ≥25 BB cũng cay vài ván (`mindHandEnd`). Hồ sơ chọn được 14 ảnh (cả ảnh giống nhân vật bot).
  - **Bạn bè** `0728304` (đã deploy): mỗi máy có mã bạn 8 chữ (`lpMe {c,k}`, khóa k không bao giờ hiện). Sảnh › nút **Bạn bè** (huy hiệu đỏ = lời mời + lời kết bạn): mã của mình (chép/chia sẻ), nhập mã để kết bạn, đồng ý/từ chối, hủy kết bạn (⋯), danh sách bạn có "Đang online" / "Đang chơi · Phòng X" + nút **Vào cùng**. Trong bàn, chạm ghế › Mời bạn: bảng mã có danh sách bạn, bấm **Mời**; bên kia thấy thông báo nổi ở sảnh "X mời bạn vào …" › **Vào** (đang trong bàn thì chỉ báo nhắc). Máy khách `game/friends.js` hỏi `POST /p` mỗi 20 giây khi app mở. Máy chủ `server/src/friends.js`: Durable Object `PlayerBox` (migration v3), logic class `Box` test bằng Node.
  - **Máy chủ đã deploy** lên Cloudflare (tài khoản Cloudflare của Sếp đã đăng nhập sẵn trong wrangler): `https://luma-poker.haiduy2405.workers.dev`. `game/online.js` `SERVER.live` trỏ tới đó; chạy trên localhost có cổng thì dùng `dev` (127.0.0.1:8787); ép bằng `?srv=live|dev|<url>`.
  - **Bàn 9 ghế bắt đầu trống** (offline lẫn online) `ff1f522` + `8320326`: vào bàn chỉ có mình; chạm ghế trống → "Mời người chơi" (bot trông như người thật) hoặc "Mời bạn". Mời bạn = chuyển bàn đang chơi thành phòng online (giữ nguyên bot và chip), hiện mã 6 chữ; bạn vào bằng nút **Nhập mã mời** ở sảnh. Bỏ lựa chọn 6/9 ghế. Bàn thường: mua vào từ ví (`lpOnSeat` giữ chip đang ở bàn, rời bàn trả về ví; mất kết nối >3 phút lúc mở game thì tự trả). Sit & Go: bấm "Bắt đầu" (≥2 người), mỗi người trả phí từ ví khi giải bắt đầu, thưởng theo số người (`MD.payout`: 3→100%, 6→65/35, 9→50/30/20), `lpOnSng`. Bot online có "Mời rời bàn" (menu ghế / thẻ ném đồ).
  - Bộ biểu tượng i6-* và giao diện 16+ **đã bật mặc định** từ `4cf52e3` (chỉ sửa `game/skin.js`; tắt bằng `?thu=0`). Đừng sửa đè `game/skin.js`.
  - Tên người chơi hiện **dưới avatar**, nhãn FOLD/CHECK/CALL/BB… nằm **dưới tên** (không còn bên cạnh). Ví chip/ngọc ở sảnh làm lại: viên nang viền vàng, biểu tượng lớn tràn mép, số chữ vàng/xanh ngọc.
  - Máy chủ `server/src/room.js`: 9 ghế, mode cash/sng, `POST /room {mode, room:'c1'…'s4', bots:[{seat,id,name,stack}]}`, WS `/room/<MÃ>/ws?k=<khóa>&n=<tên>&buy=<chip>`; gửi lên `act/leave/ping/bot/unbot/rebuy/start`.
- **Đã kiểm bot giả người**: `node selftest.js` 125/125 (mục "Bot giả người": sau 300 ván Vy 64% vào bài, Bác Ba 16%; 20 ván đã phân biệt; Khang bỏ 32% khi người chặt tố vs 16% khi người liều tố, Mập Phú 6%/6%; tilt; thời gian nghĩ); `npm test` 50/50 + 32/32; `test-online-dev` 15/15 trên dev và máy chủ thật. Trình duyệt 2 tab: state không có chữ `bot`, Bình chạm ghế bot và ghế An thấy giống hệt, An thấy "Mời rời bàn" chỉ ở 2 bot mình mời.
- **Đã kiểm bạn bè**: `node test-friends.mjs` 32/32 (trong `npm test`); thử trên máy chủ thật bằng script (kết bạn, đồng ý, mời, sai khóa bị chặn); 2 tab trình duyệt qua wrangler dev: kết bạn, Bình thấy lời kết bạn + huy hiệu, đồng ý, An mời Bình từ bàn, Bình nhận thông báo ở sảnh, bấm Vào, mua vào, ngồi cùng bàn; cả hai thấy nhau "Đang chơi · Phòng Đồng". `node selftest.js` 114/114, `npm test` đạt, `test-online-dev` 15/15.
- **Đã kiểm (thật, phiên này)**: `node selftest.js` 113/113; `cd server; npm test` 39/39; `node test-online-dev.mjs` 15/15 với wrangler dev **và** 15/15 với máy chủ thật (`LP_SERVER=https://luma-poker.haiduy2405.workers.dev`). Trình duyệt 390×844, 2 tab khác origin (2 ví riêng): bàn thường với bạn qua máy chủ thật (mã WCAKUH) chơi 3 ván, thấy hành động nhau, 0 lần lộ bài úp, rời bàn trả đúng chip về ví (tổng 20K không lệch). Sit & Go với bạn (dev): phí trừ đúng 1 lần mỗi người, giải chạy hết, hiện "Hạng 3/3". Offline: bàn trống, mời 8 bot, nhãn dưới avatar đúng chỗ.
- **Chưa kiểm / còn dở**: chưa thử điện thoại thật và 2 máy khác mạng; chưa thử Sit & Go qua máy chủ thật; ví vẫn ở máy khách (sửa localStorage là gian được) cho tới khi bật két chip VAULT (cần Google Client ID + `wrangler secret put SESSION_KEY/FEEDBACK_KEY`). Khi pane trình duyệt ẩn, hoạt ảnh dừng nên bàn online chạy chậm (không phải lỗi game). Game chưa đưa lên trang web công khai nào (máy chủ cho phép origin `https://duynh2405.github.io`, localhost, capacitor).
- **Chờ Sếp**: chơi thử bot giả người (đoán được ai là bot không? tốc độ nghĩ có chậm quá không?); chơi thử bạn bè trên 2 máy (Bạn bè › chép mã gửi nhau › Kết bạn › vào bàn › chạm ghế › Mời bạn › Mời); xem nhãn dưới avatar + ví sảnh mới.
- **Tiếp theo (thứ tự)**: 1) sửa theo góp ý chơi thử (bạn bè, bot giả người: bàn giờ chậm hơn vì bot nghĩ như người); 2) đưa game lên web (GitHub Pages) + Android; 3) bật két chip VAULT.
- **Lệnh**:
  - Kiểm: `node selftest.js` (~10 giây) / `--nhanh`; máy chủ `cd server; npm test`; online thật: `cd server; npx wrangler dev --port 8787` rồi `node test-online-dev.mjs` (đổi `LP_SERVER=<url>` để thử máy chủ thật).
  - Deploy máy chủ: `cd server; npx wrangler deploy` (đã đăng nhập; `npx wrangler whoami` để xem).
  - Xem: `python -m http.server 8741 --bind 127.0.0.1` (tự dùng máy chủ dev), thêm `?srv=live` để chơi với máy chủ thật.
- **Đừng vấp**:
  - Đổi `BAN` trong `sw.js` (đang `lp-v38`) mỗi lần sửa; xem thử thì gỡ service worker + `fetch(u,{cache:'reload'})`.
  - Thử 2 người trên 1 máy: dùng 2 origin khác nhau (`localhost:<cổng>` và `127.0.0.1:<cổng>`) để có 2 ví/khóa riêng.
  - Bàn online: máy khách xoay ghế (ghế hiển thị 0 = mình); `G.online.state().S0` là trạng thái thô từ máy chủ, `.V` là view đã xoay. Thầy dùng `G.heroView`.
  - Tọa độ bàn khung 450×900; đổi chỗ người chơi phải sửa cùng lúc `SEATS`, `betPos`, `holePos`, `#heroArc`, `#meter`, `#coach`, `center()` trong `game/nem.js`.
  - Thêm `game/*.js` thì thêm vào `index.html` + `sw.js`. CSS chỉ dùng biến trong `kit/kit.css`.
- **Đọc thêm**: `docs/THIET-KE.md` (mục online, quyết định 21/12 chiều), `server/src/index.js` + `server/src/table-do.js` (giao thức), `game/online.js` (đầu tệp có tóm tắt).

## Bàn giao cũ (21/12/2026 gần 0h, bởi Claude Opus — bàn giao sang tài khoản khác)

- **Mục tiêu**: poker Texas Hold'em màn dọc, web (PWA) + Android/iOS, offline với bot; bàn thường và Sit & Go, 6/9 ghế. Sếp muốn **chuyên nghiệp, đồng bộ, người lớn 16+ nhưng vẫn đẹp, có nền, nhiều màu** (KHÔNG tối đen; chỉ bỏ thứ trẻ con), web như app.
- **Vừa xong (đã commit hết, mới nhất `d2f5abe`)**:
  - Đổi tên + ảnh đại diện (`game/hoso.js`: chụp, ảnh trong máy, 4 ảnh có sẵn; lưu `lpName/lpAvatar/lpPhoto`). Mọi hộp thoại một kiểu (khối "HỘP THOẠI CHUNG" trong `game/game.css`). Bot cố định mức Vừa (bỏ chọn độ khó).
  - Máy xèng / Đoán lá làm lại (đỉnh máy, ô cuộn ngà, bảng LED, chip cược tròn); **trong bàn thu gọn ở dải trên** (`body.atTable`), tới lượt mình không tự đóng; nút ‹ quay lại về bảng chọn 2 mini-game (`#miniDrop`).
  - Bàn: hỏi xác nhận khi rời bàn (`#leaveP`); nút tốc độ 1X/2X/3X dưới nút Rời bàn (`lpSpeed`); **ném đồ** (`game/nem.js`: bấm ảnh bot → thẻ + 8 món, trừ Ngọc qua `ECO.throwItem`, hiệu ứng chạm riêng, bot ném lại/ném nhau); chuyển cảnh sảnh ↔ bàn (CSS `toTable/toLobby`, bản nhẹ khi "Giảm chuyển động"); chữ "Boa" đổi thành "Tip" (nút `#dTip` "Tip cho dealer").
  - Sảnh: menu ☰ chỉ còn Góp ý, Ghi công; hàng trên còn Két chip + Sự kiện (hộp `#events` chứa 2 mục SẮP CÓ chuyển từ trang Mini-game); góc trên: ảnh viền vàng + huy hiệu cấp + tên + thanh cấp, chip/ngọc hai dòng không khung, bấm dòng hiện chú thích (`#pTip`). Ảnh nền mờ cho hộp thoại/bảng (`--veil` + `--bgimg`).
  - Ảnh Codex đợt 3 đã nhập: 16 biểu tượng `img/i6-*` + tiếp viên anime `img/nu-*` (chỉ hiện ở chế độ thử `?thu=16`); băng `nu-banner` đã tô nền tím (`tools/anh/to_bang.py`). Nhóm C (mini-game) mới có `slot-bg`, `slot-top`, `sy-cherry`.
- **Đã kiểm**: `node selftest.js` 86/86. Trình duyệt 390×844 cổng 8742: mọi mục trên bấm thử được, Ngọc trừ đúng khi ném (260→251→243).
- **Chưa làm / chưa kiểm**: Codex nhóm C còn thiếu 6 ảnh (`sy-bell/star/seven/diamond`, `guess-bg`, `card-joker`) vì Codex hết lượt tới 2:39 sáng 21/12 — phiếu ở `docs/YEU-CAU-CODEX-DOT3.md` nhóm C; game chỉ dùng biểu tượng cuộn mới khi đủ bộ. Tiếng ném đồ đang là âm tổng hợp (chưa làm bằng Stable Audio). Điện thoại thật chưa thử.
- **Chờ Sếp**: chế độ 16+ (`?thu=16`: biểu tượng vàng men đen, tiếp viên anime) — Sếp đang xem và góp ý từng chỗ; khi Sếp ưng thì bật làm mặc định (bỏ điều kiện `V16` trong `game/skin.js`).
- **Tiếp theo (thứ tự)**: 1) sau 2:39 sáng chạy Codex vẽ nốt nhóm C, nhập bằng `tools/anh/dua_vao_game.py nguon/codex-dot3-20261221/mini`; 2) tiếng ném đồ bằng Stable Audio (`tools/am-thanh/`); 3) Sếp duyệt 16+ thì bật mặc định; 4) M2 Thầy chỉ bài. Cuối phiên trước em hỏi Sếp chọn làm Thầy chỉ bài hay tiếng ném đồ trước, Sếp chưa trả lời: hỏi lại.
- **Lệnh**:
  - Kiểm: `node selftest.js` (đủ) / `node selftest.js --nhanh`; máy chủ `cd server; npm test`.
  - Xem: `python -m http.server 8741 --bind 127.0.0.1` trong thư mục dự án; thử 16+: thêm `?thu=16` (`?thu=0` để tắt).
  - Màu: `PYTHONIOENCODING=utf-8 python tools/mau/bang_mau.py --ap-dung`; không viết mã hex mới trong CSS.
  - Codex: `codex exec -s workspace-write --skip-git-repo-check "<lời giao>"` chạy nền; nhập ảnh `PYTHONIOENCODING=utf-8 python tools/anh/dua_vao_game.py <thư mục>`.
- **Đừng vấp**:
  - Trình duyệt giữ bản cũ: đổi `BAN` trong `sw.js` (đang `lp-v26`) mỗi lần sửa; xem thử thì gỡ service worker + `fetch(u,{cache:'reload'})` rồi tải lại.
  - Khối "HỘP THOẠI CHUNG" đặt `position:relative` cho hộp; `.panel` trong bàn phải giữ `absolute` (đã có luật riêng).
  - Lớp `.card` là lá bài, `.dbtn` là nút D: đừng đặt trùng tên cho thứ khác.
  - Tọa độ bàn là khung 450×900 (`#stage`); đổi chỗ người chơi phải sửa cùng lúc `SEATS`, `betPos`, `holePos`, `#heroArc`, `#meter`, `FX.chips(128, 754, …)`, `center()` trong `game/nem.js`.
  - Thêm `game/*.js` thì thêm vào `index.html` + `sw.js`; bot chỉ nhận `Table.view`.
- **Đọc thêm**: `docs/YEU-CAU-CODEX-DOT3.md`, `docs/BANG-MAU.md`, `docs/TAI-NGUYEN.md`, `docs/THIET-KE.md`.

## Bàn giao cũ (cập nhật 21/12/2026, bởi Claude Opus)

- **Mục tiêu**: poker Texas Hold'em màn dọc, web (PWA) + Android/iOS, offline với bot; bàn thường và Sit & Go, 6/9 ghế. Sếp muốn **chuyên nghiệp, đồng bộ mọi chỗ, phong cách người lớn 16+** (không kiểu trẻ con), web có cảm giác như app.
- **Vừa xong (đã commit, mới nhất `e29beed`)**:
  - `f144bf3` dựng lại Cửa hàng (thẻ theo nhóm Mặt bàn/Lưng bài/Khung/Chip/Đồ ném, xem trước to), Xếp hạng (huy hiệu hạng, bục 3 người, hạng của bạn ghim đáy), Mini-game (thẻ to có tranh), Nhiệm vụ (khung vàng). Mã: `paintShop/paintRank/paintMini` trong `game/extra.js`, khối CSS "TRANG PHỤ SANG" cuối `game/game.css`.
  - `066137a` **bảng màu chuẩn**: `tools/mau/bang_mau.py` tính 8 nhóm (tím mận 305°, vàng 85°, xanh lá 135°, đỏ 24°, xanh dương 250°, hồng 345°, cam 55°, xám) × 11 bậc sáng OKLCH; biến `--<nhóm>-<0..10>` và `--<nhóm>-<bậc>-rgb` ghi vào `kit/kit.css`. CSS 386 mã màu → 76 bậc; 54 màu trong JS bắt về bảng (màu vật liệu mặt bàn `FELT` giữ nguyên). WCAG: 13/13 cặp chữ/nền đạt. Quy tắc + bảng: `docs/BANG-MAU.md`, xem màu `tools/mau/bang-mau.html`.
  - `e29beed` bàn chơi: 4 nút góc trái gom thành 1 nút "⋯" nét mảnh, bấm mới xòe (`#tSide/#tMore/#tFan`, logic trong `game/skin.js`); hạ cụm bài người chơi xuống 28 điểm (`SEATS`, `betPos`, `holePos` trong `game/app.js`; `#heroArc`, `#meter`); chia đều ghế hai bên (9 ghế y: 160/290/424/568); nút X nét mảnh đóng bảng Cảm xúc (`#chatX`) và Thứ hạng bài (`#handsX`); bảng mini-game trong bàn thả từ trên xuống (`#miniDrop`, `G.openMiniDrop` trong `game/extra2.js`) có 2 huy hiệu tròn tranh + số lượt miễn phí, công tắc "Tự mở khi bạn bỏ bài" (`lpMiniAuto`). **Trang mẫu hướng 16+**: `docs/mau-16/sanh.html`.
- **Đã kiểm (thật, phiên này)**: `node selftest.js` 84/84 sau mỗi bước. Trình duyệt 390×844: 4 trang phụ, mua + dùng đồ, mở máy xèng / đoán lá từ thẻ mới, bàn chơi tới lượt người chơi, nút ⋯ xòe/đóng; không lỗi JS (chỉ 404 `img/ic-profile.webp` có sẵn từ trước, game tự dùng emoji thay).
- **Chưa làm / chưa kiểm**: đổi hướng 16+ cho toàn game CHƯA làm (chờ Sếp duyệt mẫu). Hồ sơ, Điểm danh, Máy xèng, Đoán lá, Hộp mua vào chưa soát theo hướng mới. Điện thoại thật, iPhone cảm biến nghiêng, tiếng chưa nghe.
- **Chờ Sếp**: duyệt trang mẫu 16+ ở http://localhost:8741/docs/mau-16/sanh.html (tối, vàng tiết chế, chữ đứng in hoa giãn chữ, viền mảnh 1px, biểu tượng SVG nét mảnh; Lumi không ở sảnh). Hỏi kèm: thay hẳn 17 biểu tượng Codex bóng bẩy bằng bộ SVG nét mảnh? bỏ phông Baloo 2 cho tiêu đề? Lumi giữ hay đổi bộ cảm xúc trang nhã?
- **Tiếp theo (thứ tự)**: 1) Sếp duyệt xong → áp hướng 16+ cho sảnh, thanh dưới, trang phụ, bảng (overlay), bàn chơi, bằng biến trong `kit/kit.css` (giữ bảng màu); biểu tượng SVG gom một tệp sprite; 2) soát Hồ sơ/Điểm danh/Máy xèng/Đoán lá/Mua vào; 3) chuyển cảnh sảnh ↔ bàn; 4) ném đồ (`img/throw-*.webp`, `ECO.THROW`); 5) M2 Thầy chỉ bài.
- **Lệnh**:
  - Kiểm: `node selftest.js` (đủ) / `node selftest.js --nhanh`; máy chủ `cd server; npm test`.
  - Xem: `python -m http.server 8741 --bind 127.0.0.1` trong thư mục dự án.
  - Màu: sửa `FAM`/`LS` trong `tools/mau/bang_mau.py` rồi `PYTHONIOENCODING=utf-8 python tools/mau/bang_mau.py --ap-dung` (chạy lại an toàn; không viết mã màu hex mới tay trong CSS, dùng `var(--gold-3)`, `rgba(var(--plum-9-rgb),.8)`).
  - Codex vẽ / nhập ảnh: như cũ (`codex exec ...`, `tools/anh/dua_vao_game.py`).
- **Đừng vấp**:
  - Trình duyệt giữ bản cũ JS/CSS (máy chủ python + service worker): đổi `BAN` trong `sw.js` (đang `lp-v10`) mỗi lần sửa, xem thử thì Ctrl+F5 hoặc `fetch(u,{cache:'reload'})` rồi tải lại.
  - Nút trong `#tSide` dùng `#stage #tSide button` để thắng kiểu nút chung; chấm đỏ nhiệm vụ hiện trên `#tMore` qua `:has(.dot)`.
  - Tọa độ bàn là khung 450×900 (`#stage`); đổi chỗ người chơi phải sửa cùng lúc `SEATS[...][0]`, `betPos`, `holePos`, `#heroArc`, `#meter`, `FX.chips(128, 754, …)` trong `extra.js`.
  - Các mục cũ vẫn đúng: URL ảnh vào biến CSS phải tuyệt đối; `background:...!important` gộp xóa ảnh inline; `.card` là lá bài; thêm `game/*.js` thì thêm vào `index.html` + `sw.js`; bot chỉ nhận `Table.view`.
- **Đọc thêm**: `docs/BANG-MAU.md`, `docs/mau-16/sanh.html`, `docs/NANG-CAP-UI.md`, `docs/THIET-KE.md`, `docs/TAI-NGUYEN.md`.


## Bàn giao cũ (cập nhật 20/12/2026 khuya, bởi Claude Opus — bàn giao sang tài khoản Claude khác)

- **Mục tiêu**: poker Texas Hold'em màn dọc, casino sang trọng, web (PWA) + Android/iOS, offline với bot. Hai chế độ: bàn thường và Sit & Go, mỗi loại 6 hoặc 9 ghế. Sếp muốn game **trông sang, chuyên nghiệp như game thương mại** và bản web **có cảm giác như app thật** (không như trang web).
- **Đã có (đã commit, mới nhất `374a0fc`)**:
  - M1: bàn chơi đầy đủ (`game/app.js`, `game/fx.js`), bàn phối cảnh SVG, bot tên giống người thật (`core/names.js`), lớp 2.5D (`game/depth.js`).
  - M1.5 (học tính năng game mẫu, KHÔNG chép hình): PWA (`manifest.webmanifest`, `sw.js`, `game/pwa.js`); `game/extra.js` (sảnh 5 thẻ, két chip, máy xèng, xếp hạng tuần, cửa hàng Ngọc, hộp mua vào, dealer nói + boa); `game/extra2.js` (hồ sơ, thành tích, xem lại 20 ván, điểm danh 7 ngày, mini-game Đoán lá, thứ hạng bài, chat + cảm xúc). Luật tiền trong `core/economy.js`. Ghi chép: `docs/HOC-TU-GAME-MAU.md`.
  - **Nâng cấp UI (`f108163`)**: chiến thuật `docs/NANG-CAP-UI.md`. Codex đợt 2 (`docs/YEU-CAU-CODEX-DOT2.md`, gốc `nguon/codex-dot2-20261220/` — thư mục `nguon` bị git bỏ qua) vẽ: 17 biểu tượng `img/ic-*`, 9 tranh phòng `img/room-c1..c5, s1..s4`, `mini-slot/guess`, `ribbon`, 24 cảm xúc mascot **Lumi** (chip đỏ có mắt, găng trắng) `img/emo-01..24`, nền sảnh `bg-lobby`, `banner-event`, `card-sng`, `card-cash` (chưa dùng).
    - Sảnh dựng lại (`index.html` #pgHome + `paintLobby` trong `game/app.js`): nền đại lộ casino sáng, hàng sự kiện vật to, băng "Quà đăng nhập" (mở điểm danh), khu HOLD'EM (`#rooms`, thẻ dọc có tranh) + khu SIT & GO (`#roomsS`, thẻ ngang có cúp) cùng một trang, bỏ thẻ chuyển chế độ.
    - Chất liệu chung (cuối `game/game.css`, các khối "LỚP CHẤT LIỆU", "SẢNH SANG", "cảm giác app"): nút 3D lún khi bấm, khung viền vàng đôi, chữ viền đậm, phông **Baloo 2** (`fonts/baloo2-var.woff2`, OFL, Sếp đã đồng ý tải; biến `--display`).
    - `game/skin.js`: dò ảnh có trong `img/`, có thì thay emoji bằng ảnh (thiếu thì giữ emoji, không vỡ).
    - Lumi: 6 cái sẵn + 18 mở theo số ván / chip thắng / số ngày (`ECO.emotes`, `ECO.EMO`); thẻ "Cảm xúc" trong Hồ sơ; bot cũng thả Lumi.
    - `game/touch.js`: kéo bằng chuột như vuốt (có đà, dừng gọn vào thẻ), lăn chuột dọc trên dải ngang thì cuộn ngang, không bôi đen, không menu chuột phải, không kéo ảnh, ẩn thanh cuộn.
- **Đã kiểm (thật, phiên này)**: `node selftest.js` 84/84 (có kiểm cú pháp mọi `game/*.js` + `sw.js`). Trình duyệt 390×844: sảnh mới, kéo dải phòng bằng chuột thật (trôi + dừng gọn, không bấm nhầm, không bôi đen), bấm phòng mở hộp mua vào, vào bàn gửi Lumi hiện trên đầu, bảng Lumi có ổ khóa; không lỗi console. Ảnh sảnh: `docs/sanh-moi-20261220.jpg`.
- **Chưa kiểm / chưa làm**:
  - Điện thoại thật (vuốt, cài PWA thật, tắt mạng); iPhone xin quyền cảm biến nghiêng chưa làm.
  - Cửa hàng, Xếp hạng, Hồ sơ, Nhiệm vụ, Máy xèng, Đoán lá mới chỉ ăn nút/khung mới, CHƯA dựng lại theo phong cách sảnh (nền sáng, băng bóng, ảnh to). Bàn chơi chưa soát lại với phong cách mới.
  - Tiếng: tai Sếp chưa nghe.
- **Chờ Sếp**: xem sảnh mới ở http://localhost:8741/ (Ctrl+F5); trả lời "có dựng lại Cửa hàng / Xếp hạng / Hồ sơ theo phong cách sảnh không" (em đã hỏi, chưa có trả lời); nghe tiếng ở http://localhost:8741/tools/am-thanh/nghe-m1.html.
- **Tiếp theo (thứ tự)**: 1) dựng lại các trang còn lại theo phong cách sảnh (mỗi trang: băng tiêu đề bóng `.pill`, thẻ có ảnh, chữ viền; cần ảnh thì thêm nhóm mới vào `docs/YEU-CAU-CODEX-DOT2.md` và cho Codex vẽ); 2) soát bàn chơi cho hợp phong cách mới; 3) chuyển cảnh mượt giữa sảnh và bàn (cảm giác app); 4) ném đồ (`img/throw-*.webp`, giá `ECO.THROW`); 5) M2 Thầy chỉ bài.
- **Lệnh**:
  - Kiểm: `node selftest.js` (đầy đủ) hoặc `node selftest.js --nhanh`; máy chủ `cd server; npm test`.
  - Xem: `python -m http.server 8741 --bind 127.0.0.1` trong thư mục dự án.
  - Codex vẽ: `codex exec -s workspace-write --skip-git-repo-check "<yêu cầu, chỉ ghi vào nguon/...>" < /dev/null > log.txt 2>&1 &` (chạy song song được nhiều nhóm, mỗi nhóm ~20–30 phút).
  - Nhập ảnh: `PYTHONIOENCODING=utf-8 python tools/anh/dua_vao_game.py nguon/<thư-mục>` (cỡ theo tiền tố trong bảng `CO`; tiền tố mới phải thêm vào `CO` trước).
- **Đừng vấp**:
  - URL ảnh đưa vào biến CSS phải tuyệt đối (`new URL(url, location.href).href`), không thì bị hiểu theo thư mục `game/`.
  - Quy tắc `background:...!important` dạng gộp sẽ xóa `background-image` đặt inline: dùng `background-position/size` riêng hoặc biến `--ic`.
  - Kiểu nút chung dùng `:where(#stage) button` (độ ưu tiên thấp) để kiểu riêng từng chỗ còn ăn.
  - Class `.card` là lá bài (position:absolute): đừng đặt tên class khác trùng.
  - Sửa `sw.js` danh sách tệp thì đổi `BAN` (đang `lp-v5`). Thêm `game/*.js` mới thì thêm vào `index.html` + `sw.js`.
  - Khung trình duyệt ẩn thì hoạt ảnh dừng, đừng tin FPS lúc đó. Bot chỉ nhận `Table.view`.
- **Đọc thêm**: `docs/NANG-CAP-UI.md`, `docs/YEU-CAU-CODEX-DOT2.md`, `docs/HOC-TU-GAME-MAU.md`, `docs/THIET-KE.md`, `docs/TAI-NGUYEN.md`.

### M1 → M1.5 (20/12/2026 tối, bản Hiện tại cũ)

- **Mục tiêu**: poker Texas Hold'em màn dọc, casino sang trọng, web + Android, offline với bot, đăng nhập Google, bạn bè chung bàn. Texas Hold'em + Sit & Go, mỗi loại 6 hoặc 9 ghế.
- **Vừa xong (M1, commit `c31a112`)**: sảnh thật + bàn chơi dọc trong `index.html` + `game/app.js` (giao diện, phát sự kiện thành hoạt ảnh, lượt người/bot, Sit & Go tăng blind, mua lại, hết giải), `game/fx.js` (hạt canvas, chip bay, rung, đèn rọi ALL-IN, màn tay hiếm, đếm số), `game/game.css` (khung 450×900 thu phóng vừa màn). Thanh tố dọc (MIN/1/2 POT/POT, kéo), đặt trước Xem/Bỏ + Theo mọi mức, đồng hồ lượt 20 s, ô "Có thể lên", thanh sức mạnh tay, hé lá river khi pot lớn, nhiệm vụ trong sảnh, cứu trợ chip.
- **Ảnh**: Codex (ImageGen) vẽ hết phiếu `docs/YEU-CAU-CODEX.md` đợt 1 → gốc `nguon/codex-dot1-20261220/` (+ `GIAO-A/B/C.md`), đưa vào `img/` bằng `python tools/anh/dua_vao_game.py nguon/codex-dot1-20261220`. Đang dùng: nền, người chia bài, logo, chip, ngọc, 14 avatar, lưng bài, mặt bàn. Chưa dùng: đồ ném, icon, splash. ComfyUI/Z-Image bỏ (Sếp chê).
- **Tiếng**: SA3 sinh 34 loại × 2–8 bản (`tools/am-thanh/dot-m1.json`), `tools/am-thanh/xu_ly_m1.py` chấm điểm, chọn 3 bản/tiếng vào `audio/` (bản đang chọn: `tools/am-thanh/chon-m1.json`). Ghi nguồn: `docs/TAI-NGUYEN.md`.
- **Đã kiểm**: `node selftest.js` 61/61. Trình duyệt 390×844: sảnh, bàn 9 và 6 ghế, máy tự chơi nhiều ván bàn thường + một Sit & Go tới lúc bị loại (bảng "Hạng 5/6") không lỗi console; thanh tố kéo được; 60 FPS, khung chậm nhất 24 ms (máy tính, không phải điện thoại).
- **Chưa kiểm**: tai chưa nghe tiếng nào (chỉ chọn theo số đo), hé bài bằng tay, màn tay hiếm/thắng lớn, vô địch Sit & Go, điện thoại thật, đăng nhập Google, máy chủ (chưa deploy).
- **Sau M1 (20/12 khuya)**: bàn làm lại theo ảnh mẫu Sếp gửi: bàn dài phối cảnh vẽ SVG (`drawTable` trong `game/app.js`), mặt mặc định "Bàn Đá nâu" (`felt-stone`, mới thêm vào `core/economy.js`), ghế có huy hiệu cấp + ô tiền, bài úp đè avatar, nhãn FOLD/CALL/RAISE kèm số tiền, bài người chơi giữa đáy với vòng cung đếm giờ, pot vàng, ô "Có thể" có lá nhỏ, thanh tố tím + nhãn "Raise to", nút FOLD/CHECK/RAISE tiếng Anh như mẫu. Tên bot giả tài khoản người thật, khớp giới tính và tuổi avatar: `core/names.js`. Số tiền dạng 1.25K / 2.6M. Đã xem ở 390×844, máy tự chơi không lỗi; chưa xem trên điện thoại thật.
- **Lớp 2.5D (xong, `game/depth.js` + cuối `game/game.css`)**: nền tách lớp `#bgLayer` trôi theo nghiêng máy (deviceorientation) hoặc chuột, tự "thở" nhẹ; người chia bài trôi ít hơn (chiều sâu); đèn chùm lấp lánh (`FX.twinkle`); quầng sáng ấm + vệt sáng lướt mặt bàn 11 s/lần (SVG trong `drawTable`); chip nổi khối `.c3`, chồng chip pot rơi nảy (`DEPTH.pile`); lật bài nảy lên + ánh sáng chạy qua mặt; all-in làm mờ nền + người chia bài. Tắt hết khi bật Giảm chuyển động. Đo 61 FPS (máy tính, khung trình duyệt hiện). iPhone cần xin quyền cảm biến nghiêng: chưa làm, iPhone chỉ có "thở" nhẹ.
- **M1.5 học từ game mẫu (xong, 20/12 khuya)**: ghi chép ở `docs/HOC-TU-GAME-MAU.md`, gồm những gì em xem trên trang và 25 ảnh Sếp chụp. Chỉ học tính năng, không chép hình, chữ hay logo.
  - Cài như app: `manifest.webmanifest`, `sw.js` (lấy code từ mạng trước, ảnh và tiếng từ bộ nhớ trước, chơi được khi không có mạng; đổi `BAN` khi muốn xóa bộ nhớ cũ), `game/pwa.js`, `icons/`. Máy tính có thanh trên cùng: Cài vào máy, Google Play / App Store "sắp có", Lưu trang.
  - `game/extra.js`:
    - sảnh có 5 thẻ dưới đáy (Cửa hàng bằng Ngọc, Nhiệm vụ, Sảnh, Xếp hạng, Mini-game);
    - hàng sự kiện: két chip 2 giờ, máy xèng, xếp hạng, nhiệm vụ; mẹo poker đổi liên tục;
    - xếp hạng tuần 20 người, có vùng lên/xuống hạng và thưởng Ngọc;
    - máy xèng 3×3, 5 đường, trả lại khoảng 95%, mỗi ngày 3 lượt miễn phí;
    - hộp mua vào có tự mua thêm và tự bù chip;
    - dealer nói câu ngắn, có nút boa;
    - chữ "+tiền" màu xanh khi thắng;
    - bảng nhỏ báo xong nhiệm vụ ngay trong bàn.
  - `game/extra2.js`:
    - Hồ sơ: phong cách chơi, tần suất tố/bỏ theo từng vòng, bảng ghi, Sit & Go, bài đẹp nhất;
    - Thành tích;
    - Xem lại bài: 20 ván, lưu ở `lpHist`;
    - Tay chơi hàng đầu: theo mùa (tháng), mình ghim ở đáy;
    - điểm danh 7 ngày bật lên khi vào game lần đầu trong ngày;
    - Đoán lá (Đen/Đỏ ×1.9, Át ×13, Joker ×26);
    - trong bàn: bảng thứ hạng bài, cảm xúc và câu nói nhanh, bot đáp lại.
  - Luật tiền nằm trong `core/economy.js` (CHEST, SLOT, GUESS, LEAGUE), có test.
  - Đã kiểm: `node selftest.js` 73/73. Trình duyệt 390×844 và máy tính: sảnh, các thẻ, máy xèng, đoán lá, mua vào, bàn chơi kèm boa, trò chuyện, thứ hạng bài, hồ sơ. Không có lỗi console.
  - Chưa kiểm: bấm cài app thật trên Android/iPhone, chơi khi tắt mạng.
- **Nâng cấp UI (commit `f108163`, 20/12 khuya)**: chiến thuật `docs/NANG-CAP-UI.md`, phiếu Codex `docs/YEU-CAU-CODEX-DOT2.md` (nhóm A biểu tượng, B thẻ phòng/mini/băng rôn, C 24 cảm xúc Lumi, D nền sảnh + băng sự kiện + thẻ Sit & Go; gốc ở `nguon/codex-dot2-20261220/`). Sảnh dựng lại: nền đại lộ casino sáng, hàng sự kiện vật to, băng quà điểm danh, khu HOLD'EM (thẻ có tranh) + khu SIT & GO (thẻ ngang có cúp) trên cùng một trang, bỏ thẻ chuyển chế độ. Nút 3D, khung vàng, phông Baloo 2 (`fonts/`, OFL). `game/skin.js` thay emoji bằng ảnh (thiếu ảnh thì giữ emoji). Lumi: 6 cái sẵn + 18 mở theo ván / chip thắng / ngày (`ECO.emotes`), thẻ Cảm xúc trong Hồ sơ. `game/touch.js`: kéo bằng chuột có đà, dừng gọn vào thẻ, không bôi đen, không menu chuột phải. Đã kiểm: 84/84 test, trình duyệt 390×844 (sảnh, kéo ngang bằng chuột, bấm phòng mở hộp mua vào, gửi Lumi trong bàn), không lỗi console. Ảnh sảnh: `docs/sanh-moi-20261220.jpg`. Chưa kiểm: điện thoại thật; các màn khác (cửa hàng, xếp hạng, hồ sơ) chưa làm lại theo chất liệu mới; thẻ `card-cash.webp` chưa dùng.
- **Chờ Sếp**: nghe chọn tiếng ở http://localhost:8741/tools/am-thanh/nghe-m1.html (chép dòng CHON gửi Claude); chơi thử http://localhost:8741/ ; xem ảnh trong `nguon/codex-dot1-20261220/`.
- **Tiếp theo**: 0) Codex vẽ bộ cảm xúc LUMA để mở khóa dần theo mốc (như game mẫu), gom chữ L·U·M·A, bộ sưu tập thẻ; 1) sửa theo ý Sếp sau khi chơi + nghe; 2) ném đồ (ảnh đã có `img/throw-*.webp`, giá trong `core/economy.js` THROW) + cửa hàng trang trí; 3) M2 Thầy chỉ bài + bot dùng dải bài, Codex đợt 2 (ảnh cử chỉ lộ bài, thầy giáo); 4) icon/splash khi đóng gói.
- **Lệnh**: `node selftest.js [--nhanh]`; `cd server; npm test`; xem: `python -m http.server 8741 --bind 127.0.0.1` (trong thư mục dự án). Codex vẽ ảnh: `codex exec -s workspace-write --skip-git-repo-check "<yêu cầu>"` (Codex CLI 0.179, đã đăng nhập ChatGPT, có `image_generation`).
- **Đừng vấp**: URL ảnh đưa vào biến CSS phải là đường dẫn tuyệt đối (biến dùng trong `game/game.css` sẽ hiểu đường dẫn tương đối theo thư mục `game/`). SA3 không nhận độ dài < 1 s: sinh 1 s, trường `cat` để cắt ngắn. Bot chỉ nhận `Table.view`. Khung trình duyệt ẩn thì hoạt ảnh dừng, đừng tin tốc độ khi khung ẩn. Bàn dùng DOM/CSS + canvas hiệu ứng, KHÔNG dùng PixiJS (đổi so với kế hoạch: chữ nét, không thư viện).
- **Đọc thêm**: `docs/THIET-KE.md`, `docs/TAI-NGUYEN.md`, `docs/YEU-CAU-CODEX.md`.

### M0 (20/12/2026)

- **Mục tiêu**: poker Texas Hold'em màn dọc, casino sang trọng, web + Android, offline với bot, đăng nhập Google, bạn bè chung bàn. Hai chế độ Texas Hold'em và Sit & Go, mỗi chế độ 6 hoặc 9 ghế.
- **Vừa xong (M0)**: lõi luật `core/` (đánh giá tay, ván chơi với pot phụ, tỉ lệ thắng + "có thể lên", 10 bot cá tính có cử chỉ lộ bài, cấu hình bàn thường / Sit & Go, ví chip + ngọc, nhiệm vụ ngày/chính/phụ). Bộ giao diện `kit/` và máy chủ `server/` lấy từ Bí Trận Kỳ, công cụ tiếng SA3 lấy từ Bí Trận Kỳ + Wishbrawl (danh sách: `docs/TAI-SU-DUNG.md`). Sảnh tạm `index.html` để kiểm kit.
- **Đã kiểm**: `node selftest.js` 61 đạt 0 lỗi (so 120.000 cặp tay với bộ đánh giá độc lập, tần suất 9 hạng tay trên 1 triệu tay khớp lý thuyết, 20.000 ván ngẫu nhiên mỗi cỡ 2/6/9 ghế bảo toàn chip, Sit & Go 6 và 9 bot chơi tới cuối, bot không thấy bài người khác). `cd server; npm test` 14 ok. Sảnh tạm mở ở 375×812: Cài đặt, Ghi công, Góp ý chạy, không lỗi console.
- **Chưa kiểm**: đăng nhập Google (chưa tạo Client ID), máy chủ chưa deploy, chưa có tiếng thật, chưa chạy trên điện thoại thật.
- **Chờ Sếp**: xem sảnh tạm và tài liệu thiết kế; đổi tên "Ngọc" nếu muốn.
- **Tiếp theo (M1, bàn mẫu đẹp)**: 1) cài PixiJS v8 + `build.py` (lấy từ Bí Trận Kỳ); 2) bàn dọc 6/9 ghế theo bố cục ảnh mẫu, chơi Texas offline với bot; 3) sinh ảnh nền/avatar/người chia bài bằng Z-Image; 4) sinh tiếng SA3 (chạy đêm) + trang nghe cho Sếp chọn; 5) FX + hé bài; 6) đo 60 FPS trên vivo.
- **Lệnh**: `node selftest.js [--nhanh]`; `cd server; npm test`; xem: `python -m http.server 8741 --bind 127.0.0.1`.
- **Đừng vấp**: bot chỉ nhận `Table.view`. Tố phải ≥ `legal().minTo` trừ khi all-in. Bot preflop dùng sức tay so với mức trung bình (không dùng pot odds vì pot nhiều người còn lớn thêm).

