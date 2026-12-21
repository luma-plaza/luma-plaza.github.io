# Soát âm thanh bằng earshot (16/12/2026)

Công cụ: `../cong-cu/earshot/` (earshot 1.0.0, MIT; model CLAP + AST chạy trên máy). Đặt `EARSHOT_HOME=C:/LUMALab/games/Wishbrawl/cong-cu/earshot/home`. Không dùng lệnh `llm` (gửi tiếng lên Google).
Chạy lại: từ thư mục game, `venv/Scripts/python.exe do_het.py do.json` (đo, khoảng 6 phút), `soi.py do.json` (bảng), `nghe.py` trong `assets/sfx` (model nghe 14 tiếng).

## Đo 1.174 tệp (sfx, nhạc, sfx tướng; chưa đo giọng nói)
- Không tệp nào câm hay dưới -35 LUFS. Không tiếng trúng đòn nào trễ đầu quá 60 ms (193 tệp).
- Vỡ tiếng: `sfx/crate/crate_break` (đỉnh thật +0,8 dBTP, có mẫu kịch trần). Đỉnh vượt trần: `sfx/veya_dash_hit` (+1,1), `sfx/core/parry` (+0,2).
- Lụp bụp đầu tiếng: `status/crit_hit`, `status/shield_break` (mẫu đầu đã ở -8 đến -10 dBFS), nhẹ hơn ở `veya_gust_tick`.
- Cụt đuôi nhẹ (5 ms cuối trên -30 dBFS): 13 tệp, nặng nhất `tail_metal` ×3 (-25).
- Độ to giữa các nhóm lệch xa (trung vị LUFS): `crate` -8, `status` -13, `core` -15, `pack` -17, `v2` khoảng -20. Game có chỉnh mức phát riêng nên chưa kết luận là nghe lệch.
- **Đục:** phần lớn tiếng dồn về trầm. Trung vị mức 95% năng lượng: `pack` 450 Hz, `core` 780 Hz, `v2` 930 Hz; `weapon` 2,3 kHz, sfx Tairen 3,2 kHz. Nhiều tiếng chạm của `v2` gần như không có gì trên 1 kHz (ví dụ `rovan_cham_ket`). Loa nhỏ, tai nghe rẻ sẽ nghe ù, thiếu "bốp".

## Model nghe 14 tiếng (chỉ là gợi ý, không thay tai người)
- Đúng: `rovan_cham_ket` (cú đấm nặng), `swing_fist` (vút), `ko`, `heal`.
- Tạm: `rovan_cham_nhe` (giống đóng nắp hộp), `swing_blade` (giống vút chung, lẫn hi-hat), `jump` (giống vút).
- Không giống: `core/punch`, `core/hit` (nghe như trống kick/snare), `crate_break` (snare roll, không ra gỗ vỡ), `wolf_guc` (vút, không ra tiếng sói), `bow_release` (gõ gỗ), `ui_ok` (chuông báo thành công, không phải bấm nút).

## Đề xuất nâng (chờ Sếp chọn)
1. Sửa lỗi đo được: hạ đỉnh ba tệp, fade đầu/đuôi các tệp lụp bụp và cụt. Nhỏ, không đổi chất tiếng.
2. Thêm lớp "bốp" 2-5 kHz cho tiếng trúng đòn (đấm, chém), làm thử một tướng (Rovan), để Sếp nghe A/B trước khi áp cả bộ.
3. Làm lại bằng Stable Audio 3 các tiếng không giống (thùng vỡ, sói, cung, UI), chọn bản theo earshot rồi Sếp duyệt tai.

## Đã làm
- 16/12: Sếp nghe A/B và chọn bản "bốp". Đã thay 16 tệp tiếng chạm của Rovan (`cham_nhe`, `cham_vua`, `cham_ket`, `phi_cuoc_trung`) bằng `tools/sfx/them_bop.py --ghi`; bản trước khi sửa ở `../nguon/sfx-truoc-bop/rovan/`.
- Nếu chạy lại `tools/sfx/am_v2_xu_ly.py` thì tiếng Rovan mất lớp bốp: xóa `../nguon/sfx-truoc-bop/rovan/` rồi chạy `them_bop.py --ghi`.
- Chưa làm: các tướng khác, các lỗi đỉnh/lụp bụp/cụt đuôi, tiếng tạo lại.

