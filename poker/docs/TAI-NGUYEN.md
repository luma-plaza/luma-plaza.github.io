# Tài nguyên dùng trong LUMA POKER

## Hình ảnh — `img/`
| Tệp | Nguồn | Giấy phép / điều khoản | Ngày |
|---|---|---|---|
| `bg-casino.webp` | Codex (ImageGen của OpenAI), phiếu `docs/YEU-CAU-CODEX.md` mục 1. Gốc: `nguon/codex-thu/bg-casino.png` | Điều khoản OpenAI: người dùng sở hữu đầu ra; đầu ra có thể không độc nhất. Đọc lại bản hiện hành trước khi lên Store. | 20/12/2026 |
| `dealer`, `logo`, `chip`, `gem` (.webp); `icon-512.png`, `splash-1080x2400.png` (chưa dùng) | Codex, nhóm A. Lời nhắc ghi trong `nguon/codex-dot1-20261220/GIAO-A.md` | như trên | 20/12/2026 |
| `av-*.webp` (10 bot + 4 người chơi) | Codex, nhóm B, `GIAO-B.md` | như trên | 20/12/2026 |
| `back-*.webp`, `felt-*.webp`, `throw-*.webp` | Codex, nhóm C, `GIAO-C.md` | như trên | 20/12/2026 |

Ảnh gốc PNG nằm ở `nguon/` (không đưa vào git). Đưa lại vào game: `python tools/anh/dua_vao_game.py nguon/codex-dot1-20261220`.

## Âm thanh — `audio/`
Tất cả sinh bằng **Stable Audio 3** (ComfyUI cục bộ): tiếng hiệu ứng bằng SA3 Small SFX, nhạc nền và không khí bằng SA3 Medium. Giấy phép Stability AI Community: miễn phí khi doanh thu dưới 1 triệu USD/năm, phải ghi "Powered by Stability AI" (đã có trong Ghi công).
- Lời mô tả từng tiếng: `tools/am-thanh/dot-m1.json`. Seed = 4242 + số_bản × 7919.
- Bản đang dùng (số bản): `tools/am-thanh/chon-m1.json`; điểm chấm: `nguon/am-thanh-m1/nghe/bang.json`. Nghe và đổi bản: mở `tools/am-thanh/nghe-m1.html` qua máy chủ thử, chép dòng CHON vào `tools/am-thanh/xu_ly_m1.py`, chạy lại.
- **Tiếng ném đồ (21/12/2026)**: `audio/sfx-nem-*.mp3` (9 tiếng: bay, rose, kiss, tomato, egg, beer, champagne, bomb, cake; mỗi tiếng 8 bản, chọn tự động 3). Lời mô tả: `tools/am-thanh/dot-nem.json`, seed = 4242 + số_bản × 7919, bản đang dùng: `tools/am-thanh/chon-nem.json`. Làm lại: `python tools/am-thanh/sinh.py tools/am-thanh/dot-nem.json nguon/am-thanh-nem/goc` rồi `python tools/am-thanh/xu_ly_m1.py tools/am-thanh/dot-nem.json nguon/am-thanh-nem tools/am-thanh/chon-nem.json`. Nghe: `tools/am-thanh/nghe-m1.html?dot=nem`.
- `sfx-<tên>-<0..2>.mp3`: tối đa 3 bản mỗi tiếng, game phát ngẫu nhiên. `bgm-sanh/ban/cang.mp3`: nhạc sảnh / bàn / lúc căng (all-in). `khong-khi.mp3`: tiếng sảnh casino (chưa dùng).
- **Nhạc Suno (22/12/2026)**: `poker/audio/bgm-card.m4a` (sảnh và bàn, thay `bgm-sanh/ban.mp3`), `audio/bgm-plaza.m4a`, `blocks/audio/bgm-choi.m4a`, `bonbon/audio/bgm-choi.m4a`. Suno v6.1, gói Pro của tác giả, tạo khi gói còn hiệu lực nên được dùng thương mại theo điều khoản Suno. Mã bài: plaza `9d65d910-042e-4ac3-8261-750125b9ac3b`, card `dfa8cf3f-f02c-4644-b723-0b8daabfca20`, blocks `e6b2ddfb-8542-46d0-bb10-a7a7cc5d5c2e`, bonbon `6349e45a-8e52-4ac4-b302-6fccb1ac31d2`. Gốc MP3: `nguon/suno-nhac-20261222/` (ngoài git). Làm lại vòng lặp: `python tools/nhac-plaza/lam_suno.py nguon/suno-nhac-20261222`; phát thử: `node tools/thu-nhac.js`.
- **Nhạc Suno (23/12/2026)**, hai đĩa bán ở Shop Plaza: `audio/bgm-trang.m4a` (Vườn trăng), `audio/bgm-davu.m4a` (Dạ vũ). Suno v6.1, gói Pro của tác giả, tạo và tải 23/12/2026. Mã bài: trang `b130f552-954e-4df6-b197-acfedb609d03`, davu `a2e4afed-cdf0-4f06-a9c9-e4d594992ea3`. Gốc MP3: `nguon/suno-nhac-20261223/` (ngoài git). Làm lại: `python tools/nhac-plaza/lam_suno.py nguon/suno-nhac-20261223 trang davu`. Nhãn đĩa `img/dia-trang.webp`, `img/dia-davu.webp` cắt từ `img/card-garden.webp`, `img/card-palace.webp`.

## Phông chữ
Be Vietnam Pro (SIL OFL 1.1), lấy từ Bí Trận Kỳ.

## Phông Baloo 2 (thêm 20/12/2026, Sếp đồng ý tải)
- Nguồn: https://github.com/google/fonts/tree/main/ofl/baloo2 (Baloo2[wght].ttf, tác giả EkType). Giấy phép **SIL Open Font License 1.1**: `fonts/OFL-Baloo2.txt`. Được đóng gói kèm app, không bán riêng phông.
- Đã cắt chỉ giữ Latin + tiếng Việt, trục độ đậm 400–800, xuất `fonts/baloo2-var.woff2` (38 KB) bằng fontTools. Dùng cho tiêu đề và số tiền (biến `--display`).

## Ảnh Codex đợt 2 (20/12/2026)
- Phiếu: `docs/YEU-CAU-CODEX-DOT2.md`. Gốc: `nguon/codex-dot2-20261220/` kèm `GIAO-*.md` (lời nhắc từng nhóm). Vẽ bằng công cụ tạo ảnh của OpenAI qua Codex CLI theo chỉ đạo của tác giả. Biểu tượng `ic-*`, thẻ phòng `room-*`, `mini-*`, `ribbon`, mascot Lumi `emo-01..24` là thiết kế gốc của LUMA POKER.

## Đợt 3 (21/12/2026) — Codex (OpenAI) vẽ theo `docs/YEU-CAU-CODEX-DOT3.md`, dùng tự do trong game
- `img/i6-*.webp` (16 biểu tượng vàng + men đen, nhóm A). Nguồn gốc: `nguon/codex-dot3-20261221/`.
- `img/nu-banner.webp`, `img/nu-host.webp`, `img/nu-lounge.webp`: nữ tiếp viên anime (người lớn, đầm dạ hội), nhóm B, chỉ hiện ở chế độ thử `?thu=16`. Nguồn: `nguon/codex-dot3-20261221/anime/` (bản ảnh thật cũ cất ở `anh-that/`, không dùng).
- `img/slot-bg.webp`, `img/slot-top.webp`, `img/sy-cherry.webp`: nhóm C (mini-game). 2:42 sáng 21/12 Codex vẽ nốt 6 tệp: `img/sy-bell/star/seven/diamond.webp`, `img/guess-bg.webp`, `img/card-joker.webp`; lời mô tả trong `nguon/codex-dot3-20261221/mini/GIAO-C.md`. Đủ bộ nên máy xèng đã dùng biểu tượng ảnh.
- 21/12: `img/nu-banner.webp` tô lại nền đen sang tím mận bằng `tools/anh/to_bang.py` (bản tô: `nguon/codex-dot3-20261221/anime-tim/`, gốc giữ ở `anime/`).
