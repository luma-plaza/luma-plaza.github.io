# Đổi ảnh nướng đường LUMA SWIM từ PNG sang WebP. Chạy sau tools/blender/build_road.py
import os
from PIL import Image
d = os.path.join(os.path.dirname(__file__), '..', 'swim', 'img')
im = Image.open(os.path.join(d, 'road_bake.png')).convert('RGB')
im.save(os.path.join(d, 'road_bake.webp'), quality=88, method=6)
print('road_bake', os.path.getsize(os.path.join(d, 'road_bake.webp')) // 1024, 'KB')
