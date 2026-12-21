"""Tách nền xanh lá (#00FF00) của ảnh do Codex sinh ra thành PNG trong suốt, rồi cắt từng vật riêng.
Dùng: from tools.chroma import key, objects   (chạy với python -I từ gốc repo, cần numpy, scipy, Pillow)"""
import numpy as np
from PIL import Image
from scipy import ndimage

def key(img, lo=18, hi=70, flood=False, big=0):
    """Trả ảnh RGBA: nền xanh lá thành trong suốt (mép mềm), khử viền xanh ở mép vật."""
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = g - np.maximum(r, b)                      # độ "xanh hơn" các kênh còn lại
    alpha = np.clip(1 - (spill - lo) / (hi - lo), 0, 1)
    g2 = np.minimum(g, np.maximum(r, b) + 6)           # khử màu xanh còn sót ở viền
    if flood:   # chỉ bỏ phần xanh nối với mép ảnh: vật thể màu xanh lá (ngọc lục bảo...) được giữ nguyên
        bgm = ndimage.binary_dilation(spill > lo, iterations=1)
        lab, _ = ndimage.label(bgm)
        edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        bg = np.isin(lab, list(edge))
        near = ndimage.binary_dilation(bg, iterations=3)          # dải mép: dùng alpha mềm
        alpha = np.where(bg, np.minimum(alpha, 0.0 + alpha * 0), np.where(near, alpha, 1.0))
        g2 = np.where(near, g2, g)
    if big:     # khung/viền: bỏ mọi mảng xanh lớn (cả ruột khung), giữ các mảng xanh nhỏ là hoa văn của ảnh
        lab, n = ndimage.label(spill > lo)
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        hole = np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v >= big])
        near = ndimage.binary_dilation(hole, iterations=3)
        alpha = np.where(hole, 0.0, np.where(near, alpha, 1.0))
        g2 = np.where(near, g2, g)
    out = np.dstack([r, g2, b, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')

def objects(rgba, min_area=3000, pad=12, gap=24):
    """Các vật rời nhau trong ảnh đã tách nền, sắp theo hàng rồi theo cột. Trả danh sách ảnh đã cắt."""
    alpha = np.asarray(rgba)[..., 3] > 40
    alpha = ndimage.binary_dilation(alpha, iterations=gap)   # nối các mảnh của cùng một vật
    lab, n = ndimage.label(alpha)
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        if (lab[sl] == i).sum() < min_area:
            continue
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        boxes.append((y0, y1, x0, x1))
    h = rgba.size[1]
    boxes.sort(key=lambda b: (round((b[0] + b[1]) / 2 / (h / 4)), (b[2] + b[3]) / 2))
    out = []
    for y0, y1, x0, x1 in boxes:
        W, H = rgba.size
        out.append(rgba.crop((max(0, x0 + gap - pad), max(0, y0 + gap - pad), min(W, x1 - gap + pad), min(H, y1 - gap + pad))))
    return out

def fit(img, size, margin=0.06):
    """Thu vào khung vuông size×size (giữ tỉ lệ, canh giữa, chừa lề)."""
    s = size * (1 - 2 * margin)
    k = min(s / img.width, s / img.height)
    r = img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)
    c = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    c.alpha_composite(r, ((size - r.width) // 2, (size - r.height) // 2))
    return c
