"""Ngọc của Giữ Rạn: fish/ran/ngoc-dong.webp (4 hàng: trắng, vàng, hồng ngọc, kim cương; mỗi hàng 24 khung xoay, ô 96 px) và fish/ran/ngoc-1.webp (biểu tượng ô Ngọc).
Ngọc trắng, vàng dựng bằng phép chiếu sáng quả cầu; hồng ngọc, kim cương lấy ảnh ở fish/tools/anh-ngoc rồi cho vệt sáng chạy qua mặt cắt.
Viên nào cũng có viền tối mềm để tách khỏi nền sáng (cẩm thạch, cát). Chạy từ gốc repo: python fish/tools/lam_ngoc.py [ảnh-xem-thử.png]   (cần numpy, scipy, pillow)"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
O, N, S = 96, 24, 4                                            # ô, số khung, vẽ to gấp mấy lần rồi thu lại
C = O * S; yy, xx = np.mgrid[0:C, 0:C]; tam = (C - 1) / 2
mem = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
tron = lambda a, b, k: a + (np.asarray(b) - a) * k[..., None]
def huong(*v): v = np.array(v, float); return v / np.linalg.norm(v)

def cau(loai, goc):
    r = C * .385; x, y = (xx - tam) / r, (yy - tam) / r; d = np.hypot(x, y); z = np.sqrt(np.clip(1 - d * d, 0, 1)); n = np.stack([x, y, z], -1)
    sang = n @ huong(-.45, -.7, .62); vien = 1 - z; bat = np.clip(-(n @ huong(-.35, -.75, .1)), 0, 1)       # hướng sáng, mép cầu, ánh hắt từ dưới
    # xoay mặt ngọc quanh trục nghiêng
    t = huong(.35, 1, .15); c, s = np.cos(goc), np.sin(goc); K = np.array([[0, -t[2], t[1]], [t[2], 0, -t[0]], [-t[1], t[0], 0]]); q = n @ (np.eye(3) + s * K + (1 - c) * K @ K).T
    if loai == 1:
        m = tron(np.array([126, 142, 190.]), [255, 253, 248], mem(-.6, .72, sang))
        van = .5 + .5 * np.sin(q[..., 0] * 4.2 + np.sin(q[..., 1] * 3 + 1) * 1.6 + q[..., 2] * 2); van2 = .5 + .5 * np.sin(q[..., 1] * 5 - q[..., 2] * 3.4 + 2)
        k = mem(.05, .75, vien) * .6 + .24
        m = tron(m, [255, 128, 196], van * k * .85); m = tron(m, [84, 214, 255], van2 * k * .6)            # ánh xà cừ hồng và xanh, đậm dần ra mép
        m = tron(m, [70, 96, 168], mem(.62, 1, vien) * .62); m = tron(m, [190, 246, 255], bat ** 3 * mem(.25, .7, vien) * .75)
    else:
        m = tron(np.array([176, 74, 6.]), [255, 206, 48], mem(-.6, .35, sang)); m = tron(m, [255, 244, 150], mem(.35, .95, sang) * .85)
        van = .5 + .5 * np.sin(q[..., 0] * 4 + q[..., 2] * 3 + np.sin(q[..., 1] * 4)); m = tron(m, [255, 150, 20], van * .22)
        b = q @ huong(.9, .1, .42); dai = 1 - mem(.085, .12, np.abs(b)); canh = 1 - mem(0, .045, np.abs(np.abs(b) - .125))
        m = tron(m, [255, 250, 200], dai * .8 * mem(-.7, .3, sang)); m = tron(m, [140, 56, 0], canh * .6)     # đai vàng sáng chạy quanh, nhìn thấy viên ngọc đang lăn
        m = tron(m, [112, 40, 0], mem(.6, 1, vien) * .7); m = tron(m, [255, 196, 70], bat ** 3 * mem(.25, .7, vien) * .85)
    h = np.exp(-(((x + .33) / .25) ** 2 + ((y + .42) / .17) ** 2) * 1.3); m = tron(m, [255, 255, 255], np.clip(h * 1.25, 0, 1))          # đốm sáng chính và đốm phụ
    h = np.exp(-(((x - .36) / .1) ** 2 + ((y - .45) / .07) ** 2)); m = tron(m, [255, 255, 255], h * .7)
    return m, np.clip((1 - d) * r / S + .5, 0, 1)

def da(ten, i):
    a = Image.open(f'fish/tools/anh-ngoc/ngoc-{ten}.webp').convert('RGBA'); k = C * .82 / max(a.size); a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS)
    nen = Image.new('RGBA', (C, C)); nen.paste(a, ((C - a.width) // 2, (C - a.height) // 2)); p = np.asarray(nen, float); m, al = p[..., :3], p[..., 3] / 255
    L = m.mean(-1, keepdims=True); m = np.clip(L + (m - L) * 1.12, 0, 255); m = 255 * (m / 255) ** .8                                     # tươi và sáng hơn ảnh gốc
    u = ((xx - tam) * .8 + (yy - tam) * .6) / C; w = np.exp(-((u - (-.75 + 1.5 * i / N)) / .075) ** 2); m = tron(m, [255, 255, 255], w * .72)
    lap = .5 + .5 * np.sin(m[..., 0] * .09 + m[..., 2] * .07 + i / N * 2 * np.pi); return tron(m, [255, 255, 255], (lap ** 6) * .32), al    # từng mặt cắt thay nhau lóe

VIEN = {1: (8, 34, 78), 2: (84, 30, 0), 3: (70, 0, 34), 4: (4, 16, 84)}
def khung(loai, i):
    m, al = cau(loai, i / N * 2 * np.pi) if loai < 3 else da(loai, i)
    v = np.clip(gaussian_filter((gaussian_filter(al, 1.6 * S) > .06).astype(float), 1.1 * S) * 1.0, 0, 1) * .82                             # viền tối mềm bao ngoài
    A = al + v * (1 - al); rgb = (m * al[..., None] + np.array(VIEN[loai], float) * (v * (1 - al))[..., None]) / np.maximum(A, 1e-4)[..., None]
    p = np.dstack([rgb * A[..., None], A * 255]).reshape(O, S, O, S, 4).mean((1, 3)); al = p[..., 3:] / 255
    return Image.fromarray(np.dstack([np.clip(p[..., :3] / np.maximum(al, 1e-4), 0, 255), p[..., 3:]]).round().astype(np.uint8), 'RGBA')

to = Image.new('RGBA', (O * N, O * 4))
for k in range(1, 5):
    for i in range(N): to.paste(khung(k, i), (i * O, (k - 1) * O))
to.save('fish/ran/ngoc-dong.webp', quality=88, alpha_quality=92, method=6)
khung(1, 3).crop((5, 5, 91, 91)).save('fish/ran/ngoc-1.webp', quality=92, method=6)
if len(sys.argv) > 1:
    xem = Image.new('RGB', (O * 8, O * 4 + 60))
    for i in range(8): xem.paste([(30, 80, 170), (205, 190, 180), (225, 200, 130), (6, 26, 44)][i % 4], (i * O, 0, (i + 1) * O, O * 4 + 60))
    for i in range(8):
        for k in range(4): f = to.crop((i * 3 * O, k * O, (i * 3 + 1) * O, (k + 1) * O)); xem.paste(f, (i * O, k * O), f); g = f.resize((44, 44), Image.LANCZOS); (k == i % 4) and xem.paste(g, (i * O + 26, O * 4 + 8), g)
    xem.save(sys.argv[1])
