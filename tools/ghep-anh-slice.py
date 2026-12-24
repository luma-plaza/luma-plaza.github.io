"""Chỉnh và nén hình Codex giao cho LUMA SLICE: python tools/ghep-anh-slice.py [thư-mục-giao]
nguon/codex-slice-20261223/{nen,logo,phep} -> slice/img/*.webp, img/zone-slice.webp, img/game-slice.webp"""
import sys, os
from PIL import Image, ImageDraw
G = sys.argv[1] if len(sys.argv) > 1 else 'nguon/codex-slice-20261223'
L = Image.LANCZOS
PHEP = 'rong song hut bang lua set khien luoi mua phale trum lieu'.split()
def luu(i, p, q=86): i.save(p, 'WEBP', quality=q, method=6, exact=False); print(p, i.size, os.path.getsize(p) // 1024, 'KB')
def sang(i, mu, nhan): return i.point([min(255, round(255 * (v / 255) ** mu * nhan)) for v in range(256)] * 3)   # nâng vùng tối, giữ màu
# nền sân: bản vẽ tối quá (3%), nâng lên để thấy vân đá; cắt đúng tỉ lệ tấm nền 500x1110 trong canh.js
n = Image.open(G + '/nen/nen-san.png').convert('RGB'); h = round(n.width * 1110 / 500); t = (n.height - h) // 2
luu(sang(n.crop((0, t, n.width, t + h)).resize((800, 1776), L), .72, 1.25), 'slice/img/nen.webp', 84)
o = Image.open(G + '/logo/logo.png').convert('RGBA'); o = o.crop(o.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); luu(o.resize((720, round(o.height * 720 / o.width)), L), 'slice/img/logo.webp', 88)
z = Image.open(G + '/nen/the-slice.png').convert('RGB'); w = round(z.height * 840 / 360); luu(z.crop((z.width - w, 0, z.width, z.height)).resize((840, 360), L), 'img/zone-slice.webp')
b = Image.open(G + '/nen/game-slice.png').convert('RGB'); k = 8; m = Image.new('L', (b.width * k, b.height * k)); ImageDraw.Draw(m).ellipse((k, k, b.width * k - k - 1, b.height * k - k - 1), fill=255); b.putalpha(m.resize(b.size, L)); luu(b.resize((132, 132), L), 'img/game-slice.webp', 90)
for p in PHEP:
    i = Image.open(G + f'/phep/phep-{p}.png').convert('RGBA'); x = i.crop(i.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()); c = max(x.size); v = Image.new('RGBA', (c, c)); v.paste(x, ((c - x.width) // 2, (c - x.height) // 2)); luu(v.resize((160, 160), L), f'slice/img/phep-{p}.webp', 88)
