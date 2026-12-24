"""Đưa ảnh Codex giao vào img/ (webp, thu đúng cỡ dùng trong game). Chạy từ thư mục dự án:
python tools/anh/dua_vao_game.py nguon/codex-dot1-20261220
Ảnh có hậu tố -green được tách nền xanh thành alpha.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

S = Path(sys.argv[1]); O = Path('img'); O.mkdir(exist_ok=True)
CO = {  # tên gốc -> (cỡ tối đa, chất lượng)
    'bg-casino': ((900, 1800), 82), 'dealer': ((450, 550), 88), 'logo': ((640, 320), 90), 'chip': ((96, 96), 90), 'gem': ((96, 96), 90),
    'back-': ((180, 252), 88), 'felt-': ((512, 512), 80), 'throw-': ((160, 160), 88), 'av-': ((256, 256), 85),
    'bg-lobby': ((900, 1800), 80), 'banner-event': ((760, 182), 88), 'card-cash': ((336, 426), 84), 'card-sng': ((640, 300), 84),
    'ic-': ((128, 128), 90), 'room-': ((336, 426), 84), 'mini-': ((420, 280), 84), 'ribbon': ((600, 118), 90), 'emo-': ((160, 160), 88),
    'i6-': ((128, 128), 90), 'nu-banner': ((760, 182), 88), 'nu-host': ((360, 540), 86), 'nu-lounge': ((600, 400), 84),
    'frame-': ((320, 320), 90), 'chip-': ((256, 256), 90), 'shop-hero': ((900, 380), 84), 'slot-bg': ((900, 1800), 80), 'slot-top': ((760, 254), 88), 'sy-': ((128, 128), 90), 'guess-bg': ((900, 1200), 80), 'card-joker': ((260, 364), 88),
}


def khu_xanh(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = np.clip((g - np.maximum(r, b) - 40) / 60, 0, 1)  # 1 = nền xanh
    al = (1 - k) * 255
    g2 = np.minimum(g, np.maximum(r, b) + 10)  # khử viền xanh tràn
    out = np.dstack([r, g2, b, al]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


n = 0
for f in sorted(S.glob('*.png')):
    stem = f.stem
    if stem.startswith(('icon', 'splash')): continue
    green = stem.endswith('-green'); name = stem[:-6] if green else stem
    key = next((k for k in CO if name == k or (k.endswith('-') and name.startswith(k))), None)
    if not key: continue
    im = Image.open(f); im = khu_xanh(im) if green else im
    im.thumbnail(CO[key][0], Image.LANCZOS)
    im.save(O / f'{name}.webp', quality=CO[key][1], method=6)
    n += 1; print(name, im.size, im.mode)
print('xong', n, 'ảnh')
