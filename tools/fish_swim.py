"""Tạo dải khung hình bơi (đuôi quẫy) cho từng ảnh cá trong fish/sprites.

Cách làm: uốn thân cá theo sóng chạy từ đầu về đuôi, biên độ tăng dần về phía đuôi, bằng cv2.remap
trên chính ảnh gốc, nên màu và nét vẽ giữ nguyên, không dùng AI. Ảnh cá nhìn sang phải, đuôi bên trái.
Chạy từ gốc repo: python tools/fish_swim.py   (cần numpy, opencv-python, Pillow)
Ra: fish/sprites/swim/<loài>-<biến thể>.webp, một dải FRAMES khung ngang, mỗi khung cao hơn ảnh gốc PAD*2 px."""
import glob, os, sys
import cv2, numpy as np
from PIL import Image

FRAMES, PAD = 6, 10
SRC, OUT = 'fish/sprites', 'fish/sprites/swim'
# Hệ số biên độ theo loài (nhân với chiều dài thân): cá đuôi dài mềm uốn nhiều hơn cá thân cứng
AMP = {'betta': .085, 'goldfish': .08, 'guppy': .085, 'angel': .07, 'koi': .07,
       'neon': .075, 'arowana': .06, 'discus': .045}
# u0: đoạn thân gần đầu còn đứng yên; sau đó biên độ tăng dần
START = {'discus': .45, 'angel': .4}

def frames(path, species):
    rgba = np.array(Image.open(path).convert('RGBA'))
    h, w = rgba.shape[:2]
    cols = np.where(rgba[..., 3].max(0) > 24)[0]
    x0, x1 = cols.min(), cols.max()             # đuôi ở x0, đầu ở x1
    length = float(x1 - x0)
    pre = rgba.astype(np.float32)
    pre[..., :3] *= pre[..., 3:] / 255.0        # nhân alpha trước khi nội suy để không viền
    pre = cv2.copyMakeBorder(pre, PAD, PAD, 0, 0, cv2.BORDER_CONSTANT, value=0)
    H = h + 2 * PAD
    xs, ys = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(H, dtype=np.float32))
    u = np.clip((x1 - xs) / length, 0, 1)       # 0 ở đầu, 1 ở đuôi
    s = START.get(species, .3)
    grow = np.clip((u - s) / (1 - s), 0, 1) ** 1.7
    amp = AMP.get(species, .07) * length
    out = []
    for k in range(FRAMES):
        theta = 2 * np.pi * k / FRAMES
        dy = amp * grow * np.sin(theta - 3.4 * u)
        # Đuôi nghiêng theo sóng nên co nhẹ theo chiều dài: tạo cảm giác đuôi vẫy chứ không chỉ trượt
        dx = -.18 * amp * grow * np.cos(theta - 3.4 * u) * (u > s)
        frame = cv2.remap(pre, (xs + dx).astype(np.float32), (ys - dy).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        a = frame[..., 3:]
        rgb = np.where(a > 0, frame[..., :3] / np.maximum(a, 1e-3) * 255.0, 0)
        out.append(np.clip(np.concatenate([rgb, a], -1), 0, 255).astype(np.uint8))
    return np.concatenate(out, 1)

def main():
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for f in sorted(glob.glob(SRC + '/*.webp')):
        name = os.path.basename(f)
        strip = frames(f, name.split('-')[0])
        dest = os.path.join(OUT, name)
        Image.fromarray(strip, 'RGBA').save(dest, quality=82, method=6, alpha_quality=90)
        size = os.path.getsize(dest); total += size
        print(f'{name}: {strip.shape[1]}x{strip.shape[0]}, {size//1024} KB')
    print(f'Tong {total//1024} KB')

if __name__ == '__main__':
    sys.exit(main())
