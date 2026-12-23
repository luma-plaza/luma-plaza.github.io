"""Vẽ bonbon/img/vat-moi.webp cho màn 41-80: 6 hũ mứt (viên kẹo trong hũ thủy tinh nắp vàng), hũ chung cho ô mục tiêu, bánh quy 1 lớp, bánh quy phủ sô-cô-la.
9 ô 128 px, cùng khổ với things.webp. Chạy từ gốc dự án: python bonbon/tools/ve-vat-moi.py"""
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
N = 512
MAU = [(196, 24, 48), (236, 164, 30), (18, 160, 112), (122, 52, 206), (232, 112, 30), (44, 132, 232), (214, 142, 74)]
keo = Image.open('bonbon/img/bonbons.webp').convert('RGBA')

def mask(fn, mo=0):
    m = Image.new('L', (N, N), 0); fn(ImageDraw.Draw(m)); return m.filter(ImageFilter.GaussianBlur(mo)) if mo else m
def doc(a, b, y0=0, y1=N):
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im)
    for y in range(N):
        t = min(1, max(0, (y - y0) / (y1 - y0))); d.line([(0, y), (N, y)], fill=tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,))
    return im
def ngang(stops):
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im)
    for x in range(N):
        t = x / N
        for (p, a), (q, b) in zip(stops, stops[1:]):
            if p <= t <= q: u = (t - p) / (q - p); d.line([(x, 0), (x, N)], fill=tuple(int(a[i] + (b[i] - a[i]) * u) for i in range(3)) + (255,)); break
    return im
def dan(nen, lop, m, k=1.0):
    a = ImageChops.multiply(lop.getchannel('A'), m.point(lambda v: int(v * k))); l = lop.copy(); l.putalpha(a); nen.alpha_composite(l)
def phang(c): return Image.new('RGBA', (N, N), c + (255,))
def bong(nen, m, dy=10, mo=12, k=.5): dan(nen, phang((0, 0, 0)), ImageChops.offset(m, 0, dy).filter(ImageFilter.GaussianBlur(mo)), k)

def hu(i):
    im = Image.new('RGBA', (N, N)); c = MAU[i]; toi = tuple(int(v * .34) for v in c); sang = tuple(int(v + (255 - v) * .35) for v in c)
    than = mask(lambda d: d.rounded_rectangle((44, 120, 468, 496), 92, 255)); bong(im, than, 6, 10, .55)
    dan(im, doc((225, 236, 245), (150, 165, 185)), than, .55)                                        # thủy tinh
    ruot = mask(lambda d: d.rounded_rectangle((62, 150, 450, 480), 78, 255)); dan(im, doc(c, toi, 150, 490), ruot)
    dan(im, phang(sang), ImageChops.multiply(mask(lambda d: d.ellipse((90, 120, 422, 330), 255), 46), ruot), .55)
    if i < 6:                                                                                       # viên kẹo cùng màu: nhìn hình cũng biết màu, không chỉ dựa vào sắc
        v = keo.crop((i * 128, 0, i * 128 + 128, 128)).resize((292, 292), Image.LANCZOS); l = Image.new('RGBA', (N, N)); l.paste(v, (110, 168), v)
        bong(im, l.getchannel('A'), 8, 14, .6); im.alpha_composite(l)
    canh = ImageChops.subtract(than, than.filter(ImageFilter.GaussianBlur(20)).point(lambda v: max(0, min(255, (v - 150) * 3)))); dan(im, phang((255, 255, 255)), canh, .5)
    dan(im, phang((255, 255, 255)), mask(lambda d: d.rounded_rectangle((78, 190, 104, 400), 13, 255), 4), .8); dan(im, phang((255, 255, 255)), mask(lambda d: d.rounded_rectangle((420, 230, 432, 340), 6, 255), 4), .5)
    nap = mask(lambda d: d.rounded_rectangle((62, 22, 450, 142), 34, 255)); bong(im, nap, 12, 10, .6)
    dan(im, ngang([(0, (110, 66, 14)), (.18, (196, 136, 44)), (.34, (255, 236, 160)), (.5, (214, 154, 52)), (.8, (176, 112, 30)), (1, (96, 54, 10))]), nap)
    for x in range(86, 440, 22): dan(im, phang((70, 36, 4)), mask(lambda d: d.rounded_rectangle((x, 64, x + 5, 132), 2, 255), 1), .42)
    dan(im, phang((255, 248, 208)), mask(lambda d: d.rounded_rectangle((84, 32, 428, 44), 6, 255), 3), .75)
    return im

def banh(phu):
    R = random.Random(7); im = Image.new('RGBA', (N, N))
    def vien(d, le=0):                                                                                # mép răng cưa của bánh bơ
        d.rounded_rectangle((52 + le, 52 + le, 460 - le, 460 - le), 40, 255)
        for t in range(9):
            p = 76 + t * 45
            for q in ((p, 54 + le), (p, 458 - le), (54 + le, p), (458 - le, p)): d.ellipse((q[0] - 24, q[1] - 24, q[0] + 24, q[1] + 24), fill=255)
    m = mask(vien); bong(im, m, 8, 10, .6); dan(im, doc((252, 222, 164), (206, 142, 72)), m)
    mep = ImageChops.subtract(m, m.filter(ImageFilter.GaussianBlur(26)).point(lambda v: max(0, min(255, (v - 170) * 4)))); dan(im, phang((150, 82, 26)), mep, .62)
    hat = Image.effect_noise((N, N), 60).filter(ImageFilter.GaussianBlur(2.2)); dan(im, phang((120, 66, 20)), ImageChops.multiply(hat.point(lambda v: max(0, 128 - v) * 5), m), .5); dan(im, phang((255, 244, 208)), ImageChops.multiply(hat.point(lambda v: max(0, v - 128) * 5), m), .5)
    khung = mask(lambda d: (d.rounded_rectangle((104, 104, 408, 408), 22, 255), d.rounded_rectangle((114, 114, 398, 398), 16, 0)), 2); dan(im, phang((138, 78, 28)), khung, .7); dan(im, phang((255, 240, 200)), ImageChops.offset(khung, 3, 6), .4)
    for a in range(3):
        for b in range(3):
            x, y = 170 + a * 86, 170 + b * 86; dan(im, phang((106, 54, 14)), mask(lambda d: d.ellipse((x - 13, y - 13, x + 13, y + 13), 255), 2), .85); dan(im, phang((255, 240, 200)), mask(lambda d: d.arc((x - 15, y - 11, x + 15, y + 19), 20, 160, 255, 4), 1), .5)
    dan(im, phang((255, 252, 232)), mask(lambda d: d.ellipse((70, 60, 330, 190), 255), 44), .4)
    if phu:                                                                                          # nửa dưới nhúng sô-cô-la, mép chảy
        def chay(d):
            pts = [(0, N)] + [(x, 214 + 26 * math.sin(x / 47) + 14 * math.sin(x / 19 + 1)) for x in range(0, N + 1, 6)] + [(N, N)]; d.polygon(pts, 255)
        s = ImageChops.multiply(mask(chay, 2), m.filter(ImageFilter.GaussianBlur(1))); bong(im, s, 6, 8, .4); dan(im, doc((112, 58, 34), (44, 18, 10), 200, 470), s)
        tren = ImageChops.subtract(s, ImageChops.offset(s, 0, 14)); dan(im, phang((214, 142, 100)), tren.filter(ImageFilter.GaussianBlur(4)), .75)
        dan(im, phang((255, 226, 200)), ImageChops.multiply(mask(lambda d: d.ellipse((90, 270, 250, 330), 255), 16), s), .5)
        for _ in range(9):
            x, y, g = R.randint(110, 400), R.randint(300, 420), R.random() * math.pi; dx, dy = 15 * math.cos(g), 15 * math.sin(g); dan(im, phang((255, 214, 107)), mask(lambda d: d.line((x - dx, y - dy, x + dx, y + dy), 255, 9), 1))
    return im

ra = Image.new('RGBA', (128 * 9, 128))
for i, v in enumerate([hu(i) for i in range(7)] + [banh(False), banh(True)]): ra.paste(v.resize((128, 128), Image.LANCZOS), (i * 128, 0))
ra.save('bonbon/img/vat-moi.webp', quality=92, method=6)
