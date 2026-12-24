"""Đưa ảnh Codex vẽ (docs/YEU-CAU-CODEX-PLAZA.md) vào img/ dạng webp nhỏ.
Dùng: python tools/lam_anh_plaza.py <thư mục nguon/codex-plaza-20261223> [ABC]   (cần Pillow, numpy, scipy)"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chroma import key
G = sys.argv[1]; RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'world', 'img')

def mo(p):
    im = Image.open(os.path.join(G, p)).convert('RGBA'); a = np.asarray(im)
    if a[..., 3].min() > 250: im = key(im, flood=True)                   # Codex giao nền xanh lá thay vì alpha
    return im
def hop(im): return im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
def vuong(im, b, le=.02):
    w, h = b[2] - b[0], b[3] - b[1]; n = int(max(w, h) * (1 + 2 * le)); o = Image.new('RGBA', (n, n)); c = im.crop(b); o.paste(c, ((n - w) // 2, (n - h) // 2)); return o
def ghi(im, ten, n, q=86):
    im = im.resize((n, round(im.height * n / im.width)), Image.LANCZOS); p = os.path.join(RA, ten + '.webp'); im.save(p, quality=q, method=6, alpha_quality=90); print(ten, im.size, os.path.getsize(p) // 1024, 'KB')
def tron(im):                                                            # nhãn đĩa: gọt đúng hình tròn
    m = Image.new('L', (im.width * 2, im.height * 2)); ImageDraw.Draw(m).ellipse((4, 4, im.width * 2 - 5, im.height * 2 - 5), fill=255); im.putalpha(m.resize(im.size, Image.LANCZOS)); return im

if __name__ == '__main__':
    NH = sys.argv[2] if len(sys.argv) > 2 else 'ABC'
    if 'A' in NH:
        v = mo('A/vong-vien.png'); ghi(vuong(v, hop(v), 0), 'vong-vien', 620)
        v = mo('A/vong-num.png'); ghi(vuong(v, hop(v), 0), 'vong-num', 140)
        v = mo('A/vong-kim.png'); ghi(vuong(v, hop(v), 0), 'vong-kim', 132)
        for m in ('lam', 'hong', 'vang'):
            a, b = mo(f'A/ruong-{m}-dong.png'), mo(f'A/ruong-{m}-mo.png'); x, y = hop(a), hop(b)
            ho = (min(x[0], y[0]), min(x[1], y[1]), max(x[2], y[2]), max(x[3], y[3]))   # cùng một khung cắt để thân không nhảy khi mở
            ghi(a.crop(ho), f'ruong-{m}-dong', 260); ghi(b.crop(ho), f'ruong-{m}-mo', 260)
    if 'B' in NH:
        for t in ('card', 'blocks', 'swim', 'reef', 'bonbon', 'plaza'): v = mo(f'B/game-{t}.png'); ghi(vuong(v, hop(v), 0), f'game-{t}', 132)
        for t in ('regular', 'host', 'diver', 'tank', 'stack', 'candy', 'bluff', 'sprint', 'champ', 'top'): v = mo(f'B/hieu-{t}.png'); ghi(vuong(v, hop(v)), ('../../chung/img/' if t in ('regular', 'host', 'bluff', 'champ', 'top') else '') + f'hieu-{t}', 300)
    if 'C' in NH:
        ghi(Image.open(os.path.join(G, 'C/kho-vang.png')).convert('RGB'), 'kho-vang', 900, 82)
        ghi(Image.open(os.path.join(G, 'C/the-reef.png')).convert('RGB'), 'zone-reef', 960, 84)
        v = mo('C/ban-be.png'); ghi(v.crop(hop(v)), 'ban-be', 480)
        for t in ('card', 'blocks', 'bonbon'): v = mo(f'C/dia-{t}.png'); ghi(tron(vuong(v, hop(v), 0)), f'dia-{t}', 240)
        for i in range(1, 5): v = mo(f'C/qua-{i}.png'); ghi(vuong(v, hop(v)), f'qua-{i}', 160)
