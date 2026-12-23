# Yêu cầu gửi Codex: hình cho LUMA Reef, chế độ Vua Rạn (23/12/2026)

Giao vào `nguon/codex-vua-20261223/` của thư mục chính. **Không sửa tệp nào ngoài thư mục đó.** Mỗi nhóm viết sau cùng `GIAO-<nhóm>.md`: tệp, cỡ thật, alpha thật hay không, điều chưa đạt.

**Bối cảnh:** game cá lớn nuốt cá bé trên điện thoại dọc, người lớn 16+, sang trọng. Camera nhìn ngang, bơi theo cá trong biển sâu dần. Xem để khớp chất liệu: `fish/sprites/hd/koi-normal.webp`, `fish/ran/map.webp`, `fish/ran/nhong.webp` (cá), `fish/ran/ran-hero.webp` (không khí).
**Luật chung:** tác phẩm gốc, không bắt chước hình của Feeding Frenzy, Hungry Shark hay game khác. Không chữ, số, logo, watermark, người. Ánh sáng từ trên trái.

## Nhóm A: nền biển (PNG 1024×1536, không alpha)
Cá nhiều màu bơi đè lên, nên nền phải **êm, tương phản thấp, hơi mờ như ở xa**, không có con cá nào, giữa khung trống.
- `nen-1.png` rạn san hô nông: nước xanh ngọc trong, nắng xiên từ trên, rạn san hô xa mờ dồn hai bên và phía dưới.
- `nen-2.png` rừng tảo bẹ: xanh lục sẫm ánh lam, thân tảo cao mờ xa, vài tia nắng yếu, dưới tối dần. Mép trên phải nối êm màu với mép dưới của `nen-1.png`.
- `hero.png` cảnh dọc cho màn chờ: một con cá bảy màu nhỏ rực rỡ ở nửa trên, đối mặt bóng cá mập khổng lồ lờ mờ trong nước sâu phía sau; 40% dưới tối và trống cho chữ.

## Nhóm B: cá mồi và vật (PNG alpha trong suốt thật)
Cá: nhìn ngang tuyệt đối, đầu quay sang **PHẢI**, thân duỗi thẳng, 768×480, chiếm 92% bề ngang, không bóng đổ, không bọt nước. Tả thực cách điệu, đẹp, **mỗi loài một dáng khác hẳn khi thu còn 30 px**.
- `tep.png` cá cơm bạc nhỏ, thon, sọc xanh lam · `trich.png` cá trích vàng chanh, thân thuôn, đuôi chẻ · `he.png` cá hề biển sâu cam sẫm viền ngà, thân bầu · `thia.png` cá thia lam ngọc, thân cao tròn · `mu.png` cá mú đỏ rượu đốm sáng, miệng rộng, vẻ dữ · `mu-can.png` đúng con đó, cùng vị trí và cỡ, há miệng để đớp
- `nhong-can.png` lấy `fish/ran/nhong.webp` làm gốc, cùng vị trí và cỡ, há miệng
- `tao.png` 768×1152: một bụi tảo bẹ cao, lá dài mềm lục vàng, gốc ở đáy khung

# Đợt 2
Cùng bối cảnh và luật chung. Xem lại `nen-1.png`, `nen-2.png`, `mu.png`, `mu-can.png` đã giao để khớp.

## Nhóm C: nền và ảnh cửa (PNG, không alpha)
- `nen-3.png` 1024×1536, xác tàu: xanh lam sẫm, bóng con tàu gỗ đắm mờ xa dồn một bên và phía dưới, cột buồm gãy, ánh sáng yếu; giữa khung trống. Mép trên nối êm màu với mép dưới của `nen-2.png` (lục lam sẫm).
- `nen-4.png` 1024×1536, vực sâu: chàm đen nhưng **vẫn đủ sáng để thấy cá**, vách đá hai bên có san hô và sứa nhỏ phát quang lam ngọc, tím; giữa trống. Mép trên nối êm với mép dưới của `nen-3.png`.
- `cua.png` 1536×1024, ảnh cửa vào chế độ: đàn cá nhỏ chạy dạt ra trước cái miệng há của một con cá lớn lộng lẫy ánh vàng, biển sâu ấm sáng; bên trái 45% tối và êm cho chữ.

## Nhóm D: cá (PNG alpha thật, 768×480, đầu quay PHẢI, chiếm 92% bề ngang; cặp `-can` là đúng con đó, cùng vị trí và cỡ, há miệng)
- `chinh.png`, `chinh-can.png` cá chình moray xanh ngọc vân đen, thân dài khỏe, vẻ dữ, duỗi thẳng
- `toi-nhong.png`, `toi-nhong-can.png` cá nhồng của người chơi: xanh lam thép, sọc và vây vàng kim, đẹp và oai, khác hẳn `fish/ran/nhong.webp`
- `toi-map.png`, `toi-map-can.png` cá mập vua của người chơi: thân trắng ngà ánh ngọc trai, vây và hoa văn vàng kim, mắt xanh, oai vệ, khác hẳn `fish/ran/map.webp`
