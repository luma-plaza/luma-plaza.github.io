#!/usr/bin/env python3
"""Đóng gói ảnh gian (nguon/codex-bonbon4-20261222) thành bonbon/img/gian-1..4.webp, khay.webp (viên còn gói | cốc giấy), banh.webp (7 bánh theo thứ trong tuần).
Chạy từ gốc: python bonbon/tools/anh/gian_vao_game.py"""
from PIL import Image
D, R = 'nguon/codex-bonbon4-20261222/', 'bonbon/img/'
def vua(f, n, lap=.96):                      # cắt sát hình, đặt giữa ô vuông n px
    m = Image.open(D + f).convert('RGBA'); a = m.getchannel('A').point(lambda v: 0 if v < 40 else v); m.putalpha(a); m = m.crop(a.getbbox())
    k = n * lap / max(m.size); m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS); o = Image.new('RGBA', (n, n)); o.paste(m, ((n - m.width) // 2, (n - m.height) // 2)); return o
def dai(ds, n, ra):
    o = Image.new('RGBA', (n * len(ds), n)); [o.paste(vua(f, n), (n * i, 0)) for i, f in enumerate(ds)]; o.save(R + ra, quality=82, method=6)
dai(['goi.png', 'coc.png'], 160, 'khay.webp')
dai([f'banh-{i}.png' for i in range(1, 8)], 160, 'banh.webp')
for i in range(1, 5): Image.open(D + f'gian-{i}.png').convert('RGB').resize((900, 1600), Image.LANCZOS).save(R + f'gian-{i}.webp', quality=74, method=6)
