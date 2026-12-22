#!/usr/bin/env python3
"""Hình hệ Rank của LUMA CARD: nguon/codex-rank-20261222/*.png -> poker/img/*.webp.  Chạy: python tools/lam_rank.py
  rk-<1..20>.webp (360, trang Rank và tổng kết) · rk-<n>-s.webp (128, dải chọn rank) · rk-nho-<0..4>.webp (96, ghế ngồi)
  frame-rk<0..4>.webp, frame-champ.webp (320, khung thưởng) · rk-ruong-<1..3>-<dong|mo>.webp · rk-buc, rk-hao, rk-len, rk-giu, rk-tut, bg-rank, bg-rank-tk
Codex vẽ huy-16 thành đồng xu tròn (yêu cầu là khiên trơn) nên lấy khiên nho-bac của cùng bộ."""
import os, sys
from PIL import Image
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
S, D = os.path.join(GOC, 'nguon/codex-rank-20261222'), os.path.join(GOC, 'poker/img')
BAC = ['dong', 'bac', 'vang', 'bachkim', 'kimcuong']; tong = 0

def mo(n, sach=12):
    im = Image.open(f'{S}/{n}.png').convert('RGBA'); a = np.array(im)
    a[a[..., 3] < sach] = 0                       # sương mờ quanh hình: bỏ, không thì thấy mép ô vuông trên nền tối
    return Image.fromarray(a)
def thu(im, w, h=None):                           # thu nhỏ với alpha nhân sẵn, khỏi viền tối
    return im.convert('RGBa').resize((w, h or round(im.height * w / im.width)), Image.LANCZOS).convert('RGBA')
def ghi(im, n, q=84):
    global tong; p = f'{D}/{n}.webp'; im.save(p, quality=q, method=6, alpha_quality=90); k = os.path.getsize(p); tong += k; print(f'{n:18}{im.size}  {k // 1024} KB')

for r in range(1, 21):
    im = mo('nho-bac' if r == 16 else f'huy-{r}'); ghi(thu(im, 360), f'rk-{r}'); ghi(thu(im, 128), f'rk-{r}-s')
for i, b in enumerate(BAC): ghi(thu(mo('nho-' + b), 96), f'rk-nho-{i}'); ghi(thu(mo('khung-' + b), 320), f'frame-rk{i}')
q = np.array(mo('khung-quanquan')).astype(float); q[..., 3] = np.clip((q[..., 3] - 110) / 145, 0, 1) * 255   # bỏ quầng sáng quanh vương miện: nó bị cắt vuông ở mép ảnh
ghi(thu(Image.fromarray(q.astype('uint8')), 320), 'frame-champ')
for i in (1, 2, 3):
    for t in ('dong', 'mo'): ghi(thu(mo(f'ruong-{i}-{t}').crop((90, 230, 930, 970)), 280), f'rk-ruong-{i}-{t}')
ghi(thu(mo('buc').crop((45, 126, 1490, 642)), 1000), 'rk-buc')
ghi(thu(mo('hao-quang', 2), 480), 'rk-hao', 76)
for t in ('len', 'giu', 'tut'):
    im = mo(t); x0, y0, x1, y1 = im.getbbox(); c = max(x1 - x0, y1 - y0); o = Image.new('RGBA', (c, c)); o.paste(im.crop((x0, y0, x1, y1)), ((c - x1 + x0) // 2, (c - y1 + y0) // 2)); ghi(thu(o, 64), 'rk-' + t)
for n, o in (('nen-rank', 'bg-rank'), ('nen-tong-ket', 'bg-rank-tk')): ghi(Image.open(f'{S}/{n}.png').convert('RGB').resize((900, 1600), Image.LANCZOS), o, 80)
print('Tổng', tong // 1024, 'KB')
