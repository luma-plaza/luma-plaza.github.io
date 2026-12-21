# Đổi ảnh nướng PNG của sanh3d/room sang WebP (nhẹ hơn nhiều). Chạy sau tools/blender/build_room.py
import os
from PIL import Image
d = os.path.join(os.path.dirname(__file__), '..', 'sanh3d', 'room')
for n in ('bake_shell', 'bake_props'):
    im = Image.open(os.path.join(d, n + '.png')).convert('RGB')
    im.save(os.path.join(d, n + '.webp'), quality=88, method=6)
    print(n, os.path.getsize(os.path.join(d, n + '.webp')) // 1024, 'KB')
