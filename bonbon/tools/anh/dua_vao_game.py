"""Đưa ảnh AI (nền xanh lá) vào LUMA BONBON.
Chạy từ gốc repo: python -I bonbon/tools/anh/dua_vao_game.py <thư-mục-ảnh> [chon.json]
- chon.json: {"bb0-ruby": 1, ...} chọn bản số mấy (mặc định 0).
- Tách nền xanh (tools/chroma.py, kiểu flood để giữ viên màu ngọc lam), cắt sát vật, đặt giữa ô vuông, thu về 128 px.
- Ghép 7 viên thành một tấm bonbon/img/bonbons.webp (thứ tự 6 màu rồi Cầu vồng), nền tiệm thành bonbon/img/bg.webp.
- Thêm: --soi  → xuất tấm xem thử mọi bản (soi.png) vào thư mục ảnh để chọn."""
import json, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
import numpy as np  # noqa: E402
from scipy import ndimage  # noqa: E402

TEN = ['bb0-ruby', 'bb1-gold', 'bb2-mint', 'bb3-violet', 'bb4-caramel', 'bb5-sky', 'bb-rainbow']
O = 128


def key(img):
    """Nền xanh do AI vẽ không phải xanh chuẩn và có bóng đổ: lấy màu nền ở 4 góc, phần giống nền (kể cả bóng tối hơn)
    nối liền mép ảnh thì bỏ; mép vật mềm theo khoảng cách màu; khử ánh xanh hắt lên viền."""
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    h, w, _ = a.shape
    c = np.concatenate([a[:16, :16].reshape(-1, 3), a[:16, -16:].reshape(-1, 3), a[-16:, :16].reshape(-1, 3), a[-16:, -16:].reshape(-1, 3)])
    bg = np.median(c, axis=0)
    # so sắc độ (chuẩn hoá theo độ sáng) để bóng đổ cùng sắc xanh vẫn bị coi là nền
    eps = 1e-3
    chroma = a / (a.sum(-1, keepdims=True) + eps)
    bgc = bg / (bg.sum() + eps)
    dc = np.sqrt(((chroma - bgc) ** 2).sum(-1)) * 255
    spill = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    lum = a.sum(-1)
    like = ((dc < 22) & (spill > 12)) | ((spill > 26) & (a[..., 2] < a[..., 1] * .74)) \
        | ((spill > 5) & (lum < bg.sum() * .88) & (a[..., 2] < a[..., 1] * .92))   # bóng đổ: tối hơn nền, vẫn ngả xanh
    lab, _ = ndimage.label(like)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = np.isin(lab, list(edge))
    bgm = ndimage.binary_fill_holes(~bgm) == 0
    soft = ndimage.gaussian_filter((~bgm).astype(np.float32), 1.2)
    alpha = np.clip((soft - .15) / .7, 0, 1)
    g2 = np.where(alpha < .98, np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 4), a[..., 1])
    out = np.dstack([a[..., 0], g2, a[..., 2], alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def cat(img):
    rgba = key(img)
    box = rgba.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    rgba = rgba.crop(box)
    s = max(rgba.size)
    sq = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    sq.paste(rgba, ((s - rgba.width) // 2, (s - rgba.height) // 2))
    pad = int(s * .04)
    out = Image.new('RGBA', (s + pad * 2, s + pad * 2), (0, 0, 0, 0))
    out.paste(sq, (pad, pad))
    return out.resize((O, O), Image.LANCZOS)


def main():
    src = Path(sys.argv[1])
    if '--soi' in sys.argv:
        rows = []
        for t in TEN:
            row = Image.new('RGBA', (O * 3 + 20, O), (40, 10, 20, 255))
            for i in range(3):
                f = src / f'{t}_{i}.png'
                if f.exists():
                    im = cat(Image.open(f))
                    row.alpha_composite(im, (i * (O + 10), 0))
            rows.append(row)
        sheet = Image.new('RGBA', (O * 3 + 20, (O + 10) * len(rows)), (40, 10, 20, 255))
        for j, r in enumerate(rows):
            sheet.alpha_composite(r, (0, j * (O + 10)))
        sheet.save(src / 'soi.png')
        print('xong', src / 'soi.png')
        return
    chon = json.loads(Path(sys.argv[2]).read_text(encoding='utf-8')) if len(sys.argv) > 2 else {}
    atlas = Image.new('RGBA', (O * len(TEN), O), (0, 0, 0, 0))
    for i, t in enumerate(TEN):
        atlas.alpha_composite(cat(Image.open(src / f"{t}_{chon.get(t, 0)}.png")), (i * O, 0))
    dst = ROOT / 'bonbon' / 'img'
    dst.mkdir(exist_ok=True)
    atlas.save(dst / 'bonbons.webp', quality=90, method=6)
    bg = Image.open(src / f"nen-tiem_{chon.get('nen-tiem', 0)}.png").convert('RGB')
    bg = bg.resize((900, round(900 * bg.height / bg.width)), Image.LANCZOS)
    # nền chỉ để gợi không khí: làm mờ mạnh + tối dần vào giữa (chỗ đặt bàn) để viên kẹo nổi rõ
    from PIL import ImageFilter
    bg = bg.filter(ImageFilter.GaussianBlur(9))
    w, h = bg.size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx - w / 2) / (w * .62)) ** 2 + ((yy - h * .52) / (h * .42)) ** 2)
    k = np.clip(.34 + .3 * d, .34, .72)[..., None]
    bg = Image.fromarray((np.asarray(bg).astype(np.float32) * k).clip(0, 255).astype(np.uint8))
    bg.save(dst / 'bg.webp', quality=78, method=6)
    for f in ('bonbons.webp', 'bg.webp'):
        print(f, (dst / f).stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
