#!/usr/bin/env python3
"""Đưa tranh mặt tiền vào màn chờ Plaza: nén webp, dò bóng đèn quanh cửa, ghi bản mờ + mép cửa + danh sách bóng vào world/sanh3d/index.html.
Chạy: python tools/lam_man_cho.py [tranh.png]. Đổi tranh thì đo lại CUA (mép trong khung cửa, điểm ảnh) rồi đặt tên tệp mới ở TEN (phố cũ ?cu vẫn cắt từ mat-tien.webp)."""
import base64, io, os, re, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'world')
TEN = 'mat-tien-2.webp'
TRANH = sys.argv[1] if len(sys.argv) > 1 else os.path.join(GOC, '..', 'nguon/codex-world-20261224/dot1/a/mat-tien-moi.png')
CUA = (225.5, 703.5, 627.5, 1267)           # trái, trên, phải, dưới
VONG = (185, 660, 668, 1280)            # vùng có bóng đèn
im = Image.open(TRANH).convert('RGB'); W, H = im.size
os.makedirs(os.path.join(GOC, 'sanh3d/img'), exist_ok=True)
ra = os.path.join(GOC, 'sanh3d/img', TEN); im.save(ra, quality=80, method=6)
b = io.BytesIO(); im.filter(ImageFilter.GaussianBlur(14)).resize((26, 56), Image.LANCZOS).save(b, 'WEBP', quality=45, method=6)
mo = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
A = np.asarray(im).astype(int); m = (A[:, :, 0] > 245) & (A[:, :, 1] > 215) & (A[:, :, 2] > 120)
x0, y0, x1, y1 = VONG; k = np.zeros_like(m); k[y0:y1, x0:x1] = 1; k[int(CUA[1]) + 5:, int(CUA[0]) - 1:int(CUA[2])] = 0; m &= k
l, n = nd.label(nd.binary_dilation(m)); tam = nd.center_of_mass(m, l, range(1, n + 1)); to = nd.sum(m, l, range(1, n + 1))
bong = [(round(x), round(y)) for (y, x), s in zip(tam, to) if s >= 60 and (abs(x - 202) < 3 or abs(x - 650) < 3 or abs(y - 680) < 3)]
# thứ tự bật: hai bên từ chân cửa lên, rồi chạy vào giữa trên
def duong(p):
    ben = p[0] < CUA[0] or p[0] > CUA[2]; cao = y1 - p[1]
    return cao if ben and p[1] > CUA[1] - 5 else (y1 - 681) + min(abs(p[0] - 205), abs(p[0] - 648))
bong.sort(key=duong)
p = os.path.join(GOC, 'sanh3d/index.html'); s = open(p, encoding='utf-8', newline='').read()
def thay(mau, moi):
    global s
    s, c = re.subn(mau, lambda _: moi, s, count=1); assert c == 1, mau
thay(r'--x0:[\d.]+;--x1:[\d.]+;--y0:[\d.]+;--y1:[\d.]+;', f'--x0:{CUA[0]/W:.5f};--x1:{CUA[2]/W:.5f};--y0:{CUA[1]/H:.5f};--y1:{CUA[3]/H:.5f};')
thay(r'--mo:[^;]*(?:;base64,[^;]*)?;', f'--mo:url({mo});')
thay(r'/\*BONG\*/.*?/\*HET\*/', '/*BONG*/' + str([list(q) for q in bong]).replace(' ', '') + '/*HET*/')
open(p, 'w', encoding='utf-8', newline='').write(s)
sys.stdout.reconfigure(encoding='utf-8'); print(W, 'x', H, '|', os.path.getsize(ra) // 1024, 'KB | bản mờ', len(mo), 'ký tự |', len(bong), 'bóng')
