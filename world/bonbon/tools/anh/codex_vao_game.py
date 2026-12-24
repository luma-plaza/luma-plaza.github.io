"""Đưa ảnh Codex (PNG có alpha sẵn) vào LUMA BONBON.
Chạy:  python -I bonbon/tools/anh/codex_vao_game.py [thư mục nguồn]   (mặc định nguon/codex-anh-20261222)
Ra:
  bonbon/img/bonbons.webp  3 hàng × 7 ô 128 px: hàng 1 = 6 màu + Cầu vồng, hàng 2 = 6 viên xé (ngang), hàng 3 = 6 viên nổ
  bonbon/img/things.webp   7 ô 128 px: băng 1, băng 2, hộp 1, hộp 2, sô-cô-la, hạt cacao, kem
  bonbon/img/bg.webp (900 rộng), bonbon/img/logo.webp, bonbon/img/menu-hero.webp, img/zone-bonbon.webp
"""
import sys, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
SRC = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else 'nguon/codex-anh-20261222', 'bonbon')
OUT = os.path.join(ROOT, 'bonbon', 'img')
C = 128


def cell(name):
    return Image.open(os.path.join(SRC, name)).convert('RGBA').resize((C, C), Image.LANCZOS)


def sheet(rows):
    w = max(len(r) for r in rows)
    im = Image.new('RGBA', (w * C, len(rows) * C), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, n in enumerate(row):
            im.alpha_composite(cell(n), (x * C, y * C))
    return im


def save(im, path, **kw):
    im.save(path, 'WEBP', **kw)
    print(os.path.relpath(path, ROOT), im.size, os.path.getsize(path) // 1024, 'KB')


save(sheet([[f'bb-{i}.png' for i in range(6)] + ['bb-rainbow.png'],
            [f'bb-{i}-line.png' for i in range(6)],
            [f'bb-{i}-bomb.png' for i in range(6)]]), os.path.join(OUT, 'bonbons.webp'), quality=90, method=6)
save(sheet([['ob-ice1.png', 'ob-ice2.png', 'ob-box1.png', 'ob-box2.png', 'ob-choc.png', 'ob-cacao.png', 'ob-cream.png']]),
     os.path.join(OUT, 'things.webp'), quality=90, method=6)

bg = Image.open(os.path.join(SRC, 'bg.png')).convert('RGB')
save(bg.resize((900, round(900 * bg.height / bg.width)), Image.LANCZOS), os.path.join(OUT, 'bg.webp'), quality=78, method=6)
save(Image.open(os.path.join(SRC, 'logo.png')).convert('RGBA'), os.path.join(OUT, 'logo.webp'), quality=90, method=6)
save(Image.open(os.path.join(SRC, 'menu-hero.png')).convert('RGB'), os.path.join(OUT, 'menu-hero.webp'), quality=80, method=6)
save(Image.open(os.path.join(SRC, 'zone-bonbon.png')).convert('RGB'), os.path.join(ROOT, 'img', 'zone-bonbon.webp'), quality=82, method=6)
