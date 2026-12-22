# Dựng phần biển sâu của LUMA SWIM 3: Xác tàu đắm, Vực đêm, mỏ neo, cá đèn lồng, cá voi -> swim/models/bien-sau.glb (nạp ngầm sau tệp chính)
#   blender.exe -b --factory-startup -P tools/blender/build_swim3.py -- [quick] [tên,tên]      rồi: python swim/tools/nen_glb.py bien-sau.glb
# Dùng lại bộ khối và phần nướng sáng của build_swim2.py: chạy đoạn đầu (tới "chướng ngại") và đoạn cuối (từ "nướng sáng") của tệp đó.
import os
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_swim2.py'), encoding='utf-8').read()
_dau, _con = _src.split('# ---------- chướng ngại: đọc được trong nháy mắt ----------'); _than = _con[_con.index('def than('):_con.index('@mon()\ndef ca_map')]
_cuoi = _con[_con.index('# ---------- nướng sáng ----------'):].replace('the-gioi.glb', 'bien-sau.glb').replace("ten in ('duoi_o',", "ten in ('ca_voi', 'mo_neo', 'duoi_o',")
_cuoi = _cuoi.replace("'vp': (", "'tau': (2.3, (.9, 1, .82), (.26, .5, .5), .95), 'vp': (").replace("vung == 'hang'", "vung in ('hang', 'tau')").replace("vung != 'hang'", "vung not in ('hang', 'tau')")
exec(_dau); exec(_than)
GO0, GO1, GO2 = H(0x2b1f18), H(0x6e5038), H(0xa98a5e); REU = H(0x4d7a4a); SAT0, SAT1 = H(0x33261f), H(0x9a5a34); DEN = (H(0xffb040), H(0xfff0b0))

_rong = Vat.rong
def _rong_tat(s, *a, **k):                          # ở biển sâu kênh A là phần phát sáng, nên rong không được mang độ đung đưa vào đó
    n = len(s.rA); _rong(s, *a, **k); s.rA[n:] = [0] * (len(s.rA) - n)
Vat.rong = _rong_tat
def van(v, a, b, rong_, day, c0, c1, huong=(0, 0, 1)):
    """tấm ván: hộp dài từ a tới b, bản rộng theo 'huong', hai đầu gãy lởm chởm"""
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); w = Vector(huong); w = (w - d * w.dot(d)).normalized(); n = d.cross(w); vs, fs, cs = [], [], []; m = 5
    for i in range(m + 1):
        t = i / m; p = a.lerp(b, t) + n * math.sin(t * 3.1 + a.x) * .03; q = mix(c0, c1, .5 + nz(p, .9, 4) * .9); q = mix(q, REU, max(0, nz(p, .7, 9)) * .9)
        for sw, sn in ((-1, -1), (1, -1), (1, 1), (-1, 1)): e = d * (U(-.18, .18) if i in (0, m) else 0); vs.append(p + w * sw * rong_ / 2 + n * sn * day / 2 + e); cs.append(mix(q, (0, 0, 0), .25 if sw < 0 else 0))
    for i in range(m):
        for k in range(4): fs.append((i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k))
    fs += [(3, 2, 1, 0), (m * 4, m * 4 + 1, m * 4 + 2, m * 4 + 3)]; v.them(vs, fs, cs, None, True)
def suon(x, z0, cao, sx, nga=0):
    """điểm sườn tàu: chân ở mép đường, phình ra ngoài rồi khép vào trên"""
    return [(sx * (x + 1.5 * math.sin(t * 2.2) - nga * t), z0 + cao * t) for t in [i / 8 for i in range(9)]]
def thung(v, p, r, h, nam=None):
    x, y, z = p; pts = [(x, y, z + h * t) for t in (0, .12, .5, .88, 1)] if nam is None else [(x + math.cos(nam) * h * (t - .5), y + math.sin(nam) * h * (t - .5), z + r) for t in (0, .12, .5, .88, 1)]
    v.ong(pts, [r * .82, r * .92, r, r * .92, r * .82], GO1, GO2, 12, roi=True)
    for i in (1, 3): a, b = Vector(pts[i]), Vector(pts[2]); d = (b - a).normalized() * .05; v.ong([a - d, a + d], [r * .97, r * .98], SAT0, SAT1, 12, roi=True)
def den(v, p, k=1):
    x, y, z = p; v.cuc((x, y, z), (.13 * k, .13 * k, .17 * k), DEN[0], DEN[1], 0, 1, 0, 2, 1, roi=True)
    for g in range(4): a = g / 4 * TAU + .4; v.ong([(x + math.cos(a) * .17 * k, y + math.sin(a) * .17 * k, z - .24 * k), (x + math.cos(a) * .17 * k, y + math.sin(a) * .17 * k, z + .24 * k)], [.02 * k] * 2, SAT0, SAT1, 4, roi=True)
    for s_ in (-1, 1): v.ong([(x, y, z + s_ * .24 * k), (x, y, z + s_ * .32 * k)], [.21 * k, .1 * k] if s_ > 0 else [.2 * k, .2 * k], SAT0, SAT1, 8, roi=True)

def tau(seed):
    """mạn tàu gỗ vỡ hai bên: sườn cong, ván còn ván mất, thùng, hòm, dây, đèn còn cháy"""
    global rnd, U; rnd = random.Random(seed); U = rnd.uniform; v = Vat(); v.nhe = True
    for sx in (-1, 1):
        cao = U(5.0, 6.4)
        for i in range(5):                         # sườn
            y = -4.9 + i * 2.45; c = cao * U(.72, 1.08); v.ong([(x, y + .06 * math.sin(z * 2), z) for x, z in suon(4.3, -.3, c, sx, .5)], [.24, .24, .23, .22, .2, .19, .17, .15, .1], GO0, GO1, 7, roi=True)
        for j in range(10):                        # ván bọc ngoài sườn, càng lên cao càng mất nhiều
            t = .04 + j * .085; z = -.3 + cao * t; x = 4.3 + 1.5 * math.sin(t * 2.2) - .5 * t + .24; y = -6
            while y < 5.9:
                L = U(2.2, 4.6); e = min(6, y + L)
                if rnd.random() > .1 + t * .55: van(v, (sx * x, y + .05, z + U(-.05, .05)), (sx * (x + U(-.05, .05)), e - .05, z + U(-.08, .08)), U(.42, .52), .09, GO0 if rnd.random() < .5 else mix(GO0, GO1, .5), GO2 if rnd.random() < .4 else GO1, (sx * .25, 0, 1))
                y = e
        for i in range(3): x = sx * U(3.35, 3.9); y = -4 + i * 3.7 + U(-.7, .7); k = rnd.random(); (thung(v, (x, y, .02), U(.3, .38), U(.75, .95)) if k < .55 else thung(v, (x, y, .02), U(.28, .34), .85, U(0, 3)))
        for i in range(3): x = sx * U(3.4, 4.4); y = U(-5.4, 5.4); van(v, (x, y, .12), (x + U(-.6, .6), y + U(1, 1.8), U(.12, .8)), .3, .08, GO0, GO2)
        for i in range(4): x = sx * U(3.5, 5); v.cuc((x, U(-5.4, 5.4), .02), (U(.4, .8), U(.5, 1), U(.18, .35)), H(0x2c4646), H(0x8a9a7a), .35, 1.3, seed + i * 5 + sx)
        for i in range(3): c = rnd.choice((H(0xd8432f), H(0xe08a2c), H(0x9a48c8))); x = sx * U(4.2, 4.6); v.canh((x, U(-5, 5), .2), (-sx * .3, U(-.4, .4), 1), .4, .08, mix(c, (0, 0, 0), .35), mix(c, KEM_, .5), 2)
        for i in range(3): v.bui((sx * U(3.7, 4.7), U(-5, 5), 0), 4, U(1.2, 2.3), .11, H(0x123f30), H(0x6aa85a), .3)
        y0 = U(-3, 3); z = cao * .62; x = 4.3 + 1.5 * math.sin(.62 * 2.2) - .75; v.ong([(sx * x, y0, z), (sx * (x - .5), y0, z + .02)], [.05, .04], SAT0, SAT1, 5, roi=True); den(v, (sx * (x - .5), y0, z - .42), 1.25)
        for i in range(2): x = sx * U(9.5, 11.5); r = U(1.8, 2.8); v.cuc((x, U(-4, 4), .2), (r, r * 1.2, r * U(.7, 1.2)), H(0x1c3a40), H(0x5a7a74), .35, .6, seed + i * 3 + 200)
    return v
KEM_ = H(0xffe9c4)
@mon('tau')
def tau_a(): return tau(7).dung('tau_a', .1, 2600, .06, 1.6)
@mon('tau')
def tau_b(): return tau(23).dung('tau_b', .1, 2600, .06, 1.6)
@mon('tau')
def moc_tau():
    """cổng: hai cột buồm gãy bắt chéo, xà ngang, buồm rách và đèn"""
    v = Vat(); v.ong([(-5.4, .3, -.3), (-3.6, .15, 4), (-.6, 0, 7.6), (.9, 0, 9.2)], [.42, .38, .32, .2], GO0, GO2, 10, roi=True); v.ong([(5.3, -.3, -.3), (4.4, -.15, 3.6), (2.2, 0, 7.2), (1.1, 0, 8.6)], [.4, .36, .3, .22], GO0, GO1, 10, roi=True)
    v.ong([(-5.2, 0, 5.4), (0, .1, 6.3), (4.9, 0, 5.9)], [.14, .2, .13], GO0, GO1, 8, roi=True)
    for x0, x1, h in ((-4.4, -2.2, 1.7), (2.3, 4.3, 1.5)):       # buồm rách rủ hai bên, không che làn
        n, m = 8, 7; vs, fs, cs, al = [], [], [], []
        for j in range(m + 1):
            for i in range(n + 1): a, t = i / n, j / m; L = h * (.7 + .5 * abs(math.sin(a * 7 + x0))); vs.append((x0 + (x1 - x0) * a, .25 * math.sin(a * 5 + t * 2) * t, 5.75 + .25 * a - L * t)); cs.append(mix(H(0xb8b090), H(0x54604e), t * .8 + .3 * nz((a, t, 0), 4))); al.append(0)
        for j in range(m):
            for i in range(n): fs.append((j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i))
        v.them(vs, fs, cs, al, True)
    for x, z, L in ((-1.7, 6.0, .9), (1.6, 6.05, .7)): v.ong([(x, 0, z), (x, 0, z - L)], [.025] * 2, GO0, GO1, 4, roi=True); den(v, (x, 0, z - L - .35), 1.7)
    for sx in (-1, 1):
        for i in range(5): v.ong([(sx * (5.2 - i * .02), U(-.4, .4), .2 + i), (sx * (3.9 - i * .5), U(-.1, .1), 5.6 + i * .1)], [.022] * 2, GO0, GO2, 4, roi=True)
        v.cuc((sx * 5.2, 0, 0), (1.3, 1.2, .6), H(0x2c4646), H(0x8a9a7a), .4, 1.1, sx * 3 + 9); v.bui((sx * 4.9, 0, .3), 5, 2.4, .12, H(0x123f30), H(0x6aa85a), .6)
    return v.dung('moc_tau', .1, 900, .06)
@mon('tau')
def mo_neo():
    """mỏ neo treo, gốc tọa độ ở mặt đường; trục đung đưa ở cao 7 m (canh trong mã)"""
    v = Vat(); v.ong([(0, 0, .55), (0, 0, 1.6), (0, 0, 2.75)], [.15, .12, .1], SAT0, SAT1, 10, roi=True); v.ong([(-.52, 0, 2.38), (0, 0, 2.42), (.52, 0, 2.38)], [.085, .1, .085], GO0, GO2, 8, roi=True)
    v.ong([(.78 * math.sin(a), 0, 1.28 - .82 * math.cos(a)) for a in [(-1.25 + 2.5 * i / 12) for i in range(13)]], [.07 + .1 * math.cos((i / 6 - 1) * 1.4) for i in range(13)], SAT0, SAT1, 9, roi=True)
    for sx in (-1, 1): p = Vector((sx * .74, 0, 1.02)); vay_dac(v, ((sx * .58, 0, .78), (sx * .86, 0, 1.0)), ((sx * .5, 0, 1.28), (sx * .95, 0, 1.42)), .1, SAT0, H(0xd08a4a))
    n = 16; ring = [(.2 * math.cos(i / n * TAU), 0, 2.95 + .2 * math.sin(i / n * TAU)) for i in range(n + 1)]; v.ong(ring, [.045] * (n + 1), SAT0, SAT1, 6, roi=True)
    z = 3.2; i = 0
    while z < 7.6:
        e = [(.1 * math.cos(q / 10 * TAU), 0, z + .16 * math.sin(q / 10 * TAU)) for q in range(11)]; e = e if i % 2 else [(0, x, zz) for x, _, zz in e]; v.ong(e, [.035] * 11, SAT0, SAT1, 5, roi=True); z += .24; i += 1
    for a, b, c in ((.1, 0, .6), (-.5, 0, .62), (.3, 0, 2.4)): v.cuc((a, -.08, c), .1, H(0x9a4a78), H(0xf0a0c8), .2, 2, c, 2, roi=True)
    return v.dung('mo_neo')

def vuc(seed):
    """vực đêm: nền đá đen thấp, ống khói nóng, giun ống, hải quỳ và rong sợi tự sáng"""
    global rnd, U; rnd = random.Random(seed); U = rnd.uniform; v = Vat(); v.nhe = True; K0, K1 = H(0x0c1024), H(0x333d66); S = [(H(0x1488ff), H(0x9ff4ff)), (H(0x12c8a0), H(0xc0ffe8)), (H(0x7a3cff), H(0xe0b8ff)), (H(0xff3c8a), H(0xffc0d8))]
    for sx in (-1, 1):
        for i in range(5): y = -4.9 + i * 2.45 + U(-.5, .5); x = sx * U(5.4, 8.4); r = U(1.1, 2.0); v.cuc((x, y, r * .1), (r * 1.1, r, r * U(.6, 1.3)), K0, K1, .5, .9, seed + i * 9 + sx)
        for i in range(2):                         # ống khói: cột đá xù xì, miệng rực
            x = sx * U(5.6, 7.6); y = -3 + i * 6 + U(-1, 1); h = U(3.2, 6.2); n = 7
            for q in range(n): t = q / (n - 1); r = .62 - .3 * t; v.cuc((x + .25 * math.sin(q * 1.7 + seed), y + .2 * math.cos(q * 2.1), h * t), (r, r, h / n * .75), K0, K1, .5, 1.6, seed + q * 3.7 + i)
            v.cuc((x + .25 * math.sin((n - 1) * 1.7 + seed), y + .2 * math.cos((n - 1) * 2.1), h + .32), (.26, .26, .12), H(0xff5a1e), H(0xffd070), 0, 1, 0, 2, 1, roi=True)
        for i in range(4):                         # giun ống
            x0 = sx * U(3.7, 4.9); y0 = -5 + i * 3 + U(-.8, .8); a, b = S[(i + seed) % 4]
            for q in range(7): h = U(.5, 1.5); px, py = x0 + U(-.35, .35), y0 + U(-.35, .35); tx = px + U(-.15, .15); v.ong([(px, py, -.05), (px, py, h * .5), (tx, py, h)], [.05, .055, .06], K1, H(0xb8c0e0), 6, roi=True); v.cuc((tx, py, h + .1), (.1, .1, .15), a, b, 0, 1, 0, 2, .95, roi=True)
        for i in range(5): x = sx * U(3.5, 6.2); y = U(-5.5, 5.5); a, b = rnd.choice(S); [v.ong([(x, y, 0), (x + U(-.2, .2), y + U(-.2, .2), L * .5), (x + U(-.5, .5), y + U(-.4, .4), L)], [.035, .025, .01], mix(a, K0, .5), b, 5, .2, 1, roi=True) for L in (U(1.0, 2.0), U(1.4, 2.8), U(.8, 1.6))]
        for i in range(3): x = sx * U(3.5, 4.4); v.cuc((x, U(-5, 5), .02), (U(.35, .7), U(.4, .8), U(.15, .35)), K0, K1, .4, 1.4, seed + i * 5 + 60 + sx)
        for i in range(2): x = sx * U(10, 12); r = U(2, 3.4); v.cuc((x, U(-4, 4), .4), (r, r * 1.1, r * U(1.1, 1.9)), K0, mix(K0, K1, .6), .4, .5, seed + i * 3 + 200)
    return v
@mon('hang')
def vuc_a(): return vuc(5).dung('vuc_a', .11, 2600, .12, 1.8)
@mon('hang')
def vuc_b(): return vuc(18).dung('vuc_b', .11, 2600, .12, 1.8)
@mon('hang')
def moc_vuc():
    """cổng: hai chiếc sừng đá cong gần chạm nhau, gân sáng chạy dọc"""
    v = Vat(); K0, K1 = H(0x0c1024), H(0x3a4474)
    for sx in (-1, 1):
        P = [(sx * (5.3 + .7 * math.sin(t * 2.6) - 4.6 * t ** 2.4), .2 * math.sin(t * 5), -.3 + 8.2 * math.sin(t * 1.5)) for t in [i / 11 for i in range(12)]]
        for i, p in enumerate(P): r = 1.05 * (1 - i / 11) ** .7 + .16; v.cuc(p, (r, r * .95, r), K0, K1, .4, 1.1, i * 3.1 + sx)
        for g in (-.5, .5): v.ong([(p[0] - sx * (1.05 * (1 - i / 11) ** .7 + .2) * .75, p[1] - (1.05 * (1 - i / 11) ** .7 + .2) * .75 + g * .3, p[2] + g * .4) for i, p in enumerate(P[:9])], [.08 * (1 - i / 9) + .004 for i in range(9)], H(0x1488ff), H(0xa8f6ff), 6, .8, 1, roi=True)
        for q in range(9): a = q / 9 * TAU; h = U(.6, 1.7); v.ong([(sx * 5 + math.cos(a), math.sin(a), 0), (sx * 5 + math.cos(a) * 1.25, math.sin(a) * 1.2, h)], [.05, .03], K1, H(0xc0ffe8), 5, .3, 1, roi=True)
    return v.dung('moc_vuc', .1, 2000, .08, 2)
@mon('hang')
def den_long():
    """cá đèn lồng: thân tròn đen, miệng rộng răng nhọn, cần câu sáng; mũi hướng +Y"""
    v = Vat(); L0, B0 = H(0x171330), H(0x4a3a72); vs, fs = than(v, [(.95, -.05, .3, .22, .34), (.8, 0, .56, .5, .56), (.4, .04, .72, .74, .7), (-.1, .04, .66, .7, .62), (-.6, .03, .4, .42, .38), (-1.0, .02, .16, .2, .18), (-1.15, .02, .08, .12, .12)], 22)
    vs = [(x, y, z + 1.12) for x, y, z in vs]; v.them(vs, fs, [mix(B0, L0, ss(-.4, .3, z - 1.12 + .1 * nz((x, y, z), 3))) for x, y, z in vs], None, True)
    v.cuc((0, .86, 1.0), (.42, .18, .2), H(0x5a0a30), H(0xb0205a), 0, 1, 0, 2, .35, roi=True)
    for k in range(9):
        a = -1 + k / 4; x = a * .4
        for s_, z in ((1, .84), (-1, 1.2)): v.ong([(x, .96 - abs(a) * .1, z), (x * .94, 1.06 - abs(a) * .1, z + s_ * (.24 if k % 2 else .16))], [.032, .004], H(0xf4f0d8), H(0xffffff), 5, .3, .3, roi=True)
    for sx in (-1, 1): v.cuc((sx * .46, .56, 1.46), (.1, .13, .13), H(0xfff0a0), H(0xffffff), 0, 1, 0, 2, .9, roi=True); v.cuc((sx * .5, .66, 1.47), (.05, .06, .07), (0, 0, 0), (.02, .02, .04), 0, 1, 0, 1, roi=True); vay_dac(v, ((sx * .62, .1, 1.05), (sx * .6, -.3, 1.0)), ((sx * 1.12, -.3, 1.2), (sx * 1.0, -.55, .85)), .03, B0, H(0x9a7ad8))
    vay_dac(v, ((0, -1.05, 1.24), (0, -1.12, 1.0)), ((0, -1.62, 1.62), (0, -1.66, .66)), .03, B0, H(0x9a7ad8)); vay_dac(v, ((0, .1, 1.84), (0, -.6, 1.52)), ((0, -.2, 2.2), (0, -.8, 1.85)), .03, B0, H(0x9a7ad8))
    v.ong([(0, .42, 1.8), (0, .5, 2.25), (0, .85, 2.5), (0, 1.25, 2.36)], [.04, .032, .026, .022], L0, B0, 6, roi=True); v.cuc((0, 1.32, 2.24), .19, H(0x7af0ff), H(0xffffff), 0, 1, 0, 2, 1, roi=True)
    for i in range(6): a = i * 1.1; v.cuc((.6 * math.sin(a) * (1 if i % 2 else -1), .3 - i * .17, 1.0 + .3 * math.cos(a)), .045, H(0x3ad0ff), H(0xc0ffff), 0, 1, 0, 1, 1, roi=True)
    return v.dung('den_long')
@mon()
def ca_voi():
    """cá voi lưng gù dài 14 m, mũi hướng +Y, gốc ở giữa thân; nhìn từ dưới lên nên bụng có rãnh sáng"""
    v = Vat(); L0, B0 = H(0x1e3a52), H(0xd4e4ea); S = [(6.6, -.1, .12, .1, .1), (6.2, -.12, .75, .35, .4), (5.2, -.1, 1.25, .75, .95), (3.6, 0, 1.6, 1.15, 1.4), (1.6, .05, 1.75, 1.35, 1.55), (-.6, .05, 1.55, 1.3, 1.25), (-2.8, .08, 1.0, .95, .8), (-4.8, .12, .5, .55, .45), (-6.0, .15, .26, .28, .24), (-6.7, .16, .16, .12, .12)]
    P = []                                         # thêm vòng ở giữa cho thân mượt
    for a, b in zip(S, S[1:]): P += [tuple(a[k] + (b[k] - a[k]) * t for k in range(5)) for t in (0, .33, .66)]
    vs, fs = than(v, P + [S[-1]], 28); cs = []
    for x, y, z in vs:
        c = mix(B0, L0, ss(-.45, .1, z + .12 * math.sin(y * 2.1)))
        if z < -.1 and y > -.4: c = mix(c, H(0x6f8fa0), .55 * (math.sin(math.atan2(x, -z) * 22) > .2))
        cs.append(mix(c, H(0x8fb0c0), max(0, nz((x, y, z), .8, 3)) * .5))
    v.them(vs, fs, cs, None, True)
    for sx in (-1, 1): vay_dac(v, ((sx * 1.5, 2.9, -.5), (sx * 1.6, 1.7, -.45)), ((sx * 4.6, .4, -1.5), (sx * 4.2, -.2, -1.35)), .16, L0, B0); vay_dac(v, ((sx * .06, -6.2, .16), (sx * .06, -6.95, .16)), ((sx * 2.3, -7.7, .3), (sx * 2.0, -8.05, .3)), .1, L0, H(0x3f6076)); v.cuc((sx * 1.22, 4.5, -.05), (.07, .13, .13), (.01, .01, .02), (.03, .04, .06), 0, 1, 0, 2, roi=True)
    vay_dac(v, ((0, -2.0, 1.02), (0, -3.2, .85)), ((0, -2.9, 1.6), (0, -3.3, 1.35)), .1, L0, L0)
    for i in range(16): v.cuc((U(-.9, .9), U(4.4, 6.1), U(.35, .62)), .07, L0, H(0x6f8fa0), 0, 1, 0, 1, roi=True)
    return v.dung('ca_voi')
exec(_cuoi)
