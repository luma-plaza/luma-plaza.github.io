# Khai tiếng cho tướng và quái

Đường đi: sự kiện của trận → `match_main._on_world_event` → `brawl_stage.gd` → `sfx.gd`. Bảng tra ở `src/presentation/sound_book.gd`.

## Thêm tiếng
1. Đặt tệp `assets/sfx/v2/<nhóm>/<mã>_<n>.wav`, n = 0..4 (mono, 44,1 kHz, 16 bit, đỉnh -3 dBFS, lặng đầu dưới 10 ms với tiếng chạm). Chạy `--import`.
2. Khai mã vào bảng. Không sửa mã game.
3. Soát: `godot --headless --path . --script res://tools/check/check_sfx.gd` (đòn còn mượn tiếng cũ, tệp khai mà thiếu). Test: `CHAY-TEST.bat sfx`.

Mã chưa có tệp thì đúng nhịp đó dùng tiếng cũ, không báo lỗi.

## Bảng tướng `data/sfx/heroes/<model>.json`
```json
{"model": "rovan", "group": "rovan",
 "moves": {"beam": {"gong": "rovan_gong_chuong", "vung": "rovan_day_chuong", "cham": "rovan_cham_nhe"}},
 "muc": {"rovan_day_chuong": -4}}
```
- Khóa của `moves` là `AttackData.key()` (tên tệp `.tres` của đòn). Khai cả đòn nối.
- `gong`: lúc bắt đầu đòn. `vung`: lúc đòn ra. `ban`: lúc tên, sỏi rời tay. `cham`: lúc trúng. `ket`: lúc nối sang đòn kết (đòn đã khai `ket` thì không kêu tiếng vung cũ).
- `muc` (không bắt buộc): mức dB theo mã. Không khai thì theo đuôi mã (`LEVELS` trong `sound_book.gd`).

## Bảng quái `data/sfx/creatures/<loài>.json`
`creature`, `group`, `looks` (giá trị `look` của quái), `material`, và `bao_don` (bắt đầu đòn), `danh` (đòn ra), `dau` (trúng đòn), `guc` (hạ).

## Chất liệu người trúng
Năm mã `cl_thit`, `cl_long`, `cl_da`, `cl_giap`, `cl_nhay` (nhóm `chat-lieu`). Quái đã khai lấy `material` trong bảng quái; còn lại tra `data/sfx/materials.json` theo `look` (quái) hoặc `model` (tướng), mặc định `cl_thit`.
Lớp này chỉ phủ khi người đánh hoặc người trúng có bảng.

## Cú trúng
Vung + chạm + chất liệu phát trong cùng một khung. Vung vừa kêu dưới 60 ms thì không phát lần hai; trúng muộn (đòn quét, đòn bay) thì vung kêu lại cùng cú chạm; đòn nhiều nhịp không phát lại vung.
Có lớp `cham` thì tiếng trúng cũ (`hit`, `punch`, `slam`) im; tiếng chí mạng, chuỗi, máu mình giữ nguyên.

## Vị trí
Sự kiện của người chơi máy này (đánh hoặc bị đánh, kể cả chơi chung máy) phát phẳng; của kẻ khác phát theo chỗ xảy ra. Loại sự kiện được đặt chỗ: `Sfx.PLACED_KINDS`; tiếng luôn phẳng: `Sfx.FLAT`.
Gọi `sfx.play` bên trong sự kiện là đủ, không cần tự gọi `play_at`.

## Kênh
16 kênh phẳng, 16 kênh vị trí. Ba bậc: đòn của mình và báo đòn nguy hiểm (quái, boss, tuyệt kỹ địch) > tiếng trong `Sfx.PRIORITY` > còn lại. Tiếng mới chỉ cướp kênh cùng bậc hoặc thấp hơn, cũ nhất trước; không còn thì bỏ.
Cùng một mã gọi dồn trong 50 ms (quái đau, gục: 90 ms) gộp thành một. Mỗi lần phát đổi bản (không lặp bản vừa phát), mã mới lệch cao độ tối đa 4%.

## Chưa bao phủ
- Tiếng hẹn giờ sau sự kiện (tiếng tích sỏi của Seren) vẫn phát phẳng.
- Phiêu lưu (RPG) chưa có tiếng `dau`, `guc` theo bảng.
