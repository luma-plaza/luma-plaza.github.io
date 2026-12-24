"""Đóng gói hình Codex (nguon/codex-roe-20261223) vào roe/img và img/. Chạy từ gốc repo: python -I roe/tools/dua_vao_game.py [thư-mục-nguồn]"""
import sys
from pathlib import Path
from PIL import Image
N = Path(sys.argv[1] if len(sys.argv) > 1 else 'nguon/codex-roe-20261223'); G = Path('roe/img'); G.mkdir(parents=True, exist_ok=True)
def mo(p): return Image.open(N / p).convert('RGBA')
def cat(im, nguong=24):                                   # cắt sát phần thấy được
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > nguong else 0).getbbox())
def vuong(im, s, le=0.0):                                 # đặt giữa ô vuông s
    im = cat(im); k = s * (1 - le) / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); o = Image.new('RGBA', (s, s)); o.alpha_composite(im, ((s - im.width) // 2, (s - im.height) // 2)); return o
def ghi(im, p, q=88): im.save(p, 'WEBP', quality=q, method=6, alpha_quality=95); print(p, im.size, Path(p).stat().st_size // 1024, 'KB')
def rong(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
S = 128; b = Image.new('RGBA', (S * 9, S * 2))
for i, t in enumerate(['t0', 't1', 't2', 't3', 't4', 't5', 'da', 'cau', 'no']): b.alpha_composite(vuong(mo(f'trung/{t}.png'), S, .03), (i * S, 0))
for i in range(6): b.alpha_composite(vuong(mo(f'trung/con{i}.png'), S, .04), (i * S, S))
ghi(b, G / 'trung.webp', 92)
for t in ('bg', 'menu'): ghi(rong(mo(f'canh/{t}.png').convert('RGB'), 900), G / f'{t}.webp', 82)
ghi(rong(cat(mo('canh/logo.png')), 640), G / 'logo.webp')
for t in ('vt', 'gd', 'ngay', 'dau'): im = mo(f'canh/cd-{t}.png').convert('RGB'); w, h = im.size; c = round(w * .9); ghi(im.crop(((w - c) // 2, (h - round(c * .9)) // 2, (w + c) // 2, (h + round(c * .9)) // 2)).resize((220, 198), Image.LANCZOS), G / f'cd-{t}.webp', 84)
for t, w in (('ca-me', 860), ('duoi', 900), ('mam', 180)): ghi(rong(cat(mo(f'vat/{t}.png')) if t == 'mam' else mo(f'vat/{t}.png'), w), G / f'{t}.webp', 86)
ghi(vuong(mo('vat/muc.png'), 160), G / 'muc.webp'); ghi(vuong(mo('vat/na.png'), 300), G / 'na.webp')
z = mo('canh/zone.png').convert('RGB'); ghi(rong(z, 900), 'img/zone-roe.webp', 82); ghi(vuong(mo('canh/icon.png'), 132), 'img/game-roe.webp')
N = Path('nguon/codex-roe-2')                             # đợt 2: cảnh biển đổi theo cấp
for t in ('bg1', 'bg3', 'bg4'):
    if (N / f'canh/{t}.png').exists(): ghi(rong(mo(f'canh/{t}.png').convert('RGB'), 900), G / f'{t}.webp', 82)
