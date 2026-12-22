"""Đổi PNG của tools/blender/build_mini.py thành webp trong poker/img, đậm màu nhẹ. Chạy: python tools/mini_webp.py <thư-mục-png>"""
import sys, os
from PIL import Image, ImageEnhance
S = sys.argv[1]; R = os.path.join(os.path.dirname(__file__), '..', 'poker', 'img')
for ten, co, dam, tp in [('xeng-may', None, 1.45, 1.12), ('xeng-nam', 160, 1.25, 1.1), ('doan-ban', None, 1.5, 1.12)] + [('sy3-' + k, 256, 1.3, 1.1) for k in ('seven', 'star', 'bell', 'cherry', 'diamond', 'chip', 'luma')]:
    a = Image.open(os.path.join(S, ten + '.png')).convert('RGBA')
    if co: a = a.resize((co, round(co * a.height / a.width)), Image.LANCZOS)
    al = a.getchannel('A'); c = ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(a.convert('RGB')).enhance(1.38 if 'star' in ten else 1)).enhance(dam)).enhance(tp); c.putalpha(al)
    p = os.path.join(R, ten + '.webp'); c.save(p, quality=86, method=6, alpha_quality=90); print(ten, c.size, os.path.getsize(p) // 1024, 'KB')
