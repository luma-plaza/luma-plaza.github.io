"""Tô lại nền đen của băng quà (nu-banner) sang tím mận, giữ người và viền vàng.
Dò vùng tối liền nhau bắt đầu từ phần trống bên phải (flood fill), đổi sang màu tím theo độ sáng gốc.
Chạy: python tools/anh/to_bang.py <vào.png> <ra.png> [ngưỡng-sáng] [ngưỡng-lệch-màu]"""
import sys
from collections import deque
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
LMAX = int(sys.argv[3]) if len(sys.argv) > 3 else 120
SMAX = int(sys.argv[4]) if len(sys.argv) > 4 else 22
im = Image.open(src).convert('RGBA'); W, H = im.size; px = im.load()
def ok(p, x):
    if p[3] <= 200: return False
    hi, sp = max(p[:3]), max(p[:3]) - min(p[:3])
    if W * .07 < x < W * .30: return hi < 34 and sp < 9   # vùng cô tiếp viên: chỉ ăn đen thật, tránh tóc
    return hi < LMAX and sp < SMAX
seen = bytearray(W * H); q = deque()
for x in list(range(int(W * .45), int(W * .95), 7)) + list(range(int(W * .02), int(W * .06), 3)):
    for y in range(int(H * .4), int(H * .9), 7):
        if ok(px[x, y], x): q.append((x, y)); seen[y * W + x] = 1
while q:
    x, y = q.popleft()
    for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
        if 0 <= nx < W and 0 <= ny < H and not seen[ny*W+nx] and ok(px[nx, ny], nx):
            seen[ny*W+nx] = 1; q.append((nx, ny))
# màu: tím mận đậm ở đáy, sáng dần lên trên; độ sáng gốc giữ ánh bóng
top, bot = (92, 38, 110), (46, 16, 60)
n = 0
for y in range(H):
    t = y / H; base = tuple(int(top[i] * (1 - t) + bot[i] * t) for i in range(3))
    for x in range(W):
        if seen[y*W+x]:
            r, g, b, a = px[x, y]; l = (r + g + b) / 3
            px[x, y] = tuple(min(255, int(base[i] + l * 1.6)) for i in range(3)) + (a,); n += 1
im.save(dst); print('đã tô', n, 'điểm ảnh', f'({n * 100 // (W * H)}%)')
