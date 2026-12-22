# Dựng thế giới LUMA SWIM 2: chướng ngại, vật phẩm, vách khúc cua, sáu dải hai bờ, cổng mốc ba vùng, lan can cầu -> swim/models/the-gioi.glb
#   blender.exe -b --factory-startup -P tools/blender/build_swim2.py -- [quick] [tên,tên]   (có tên = chỉ dựng các món đó để xem thử, ghi ra <TEMP>)
# Mỗi món: ghép khối thô -> hòa liền (voxel remesh) -> tạc sần -> giảm lưới -> tô màu theo khối gần nhất -> nướng sáng Cycles vào màu đỉnh.
# Blender Z-lên, +Y = hướng bơi. Kênh A của màu đỉnh: phần PHÁT SÁNG (hang) hoặc phần ĐUNG ĐƯA (rong), ghi dạng 1-a.
import bpy, bmesh, math, os, random, sys, tempfile
from mathutils import Vector, noise, kdtree
ARG = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
QUICK = 'quick' in ARG; CHI = [n for a in ARG if a != 'quick' for n in a.split(',')]
OUT = tempfile.gettempdir() if CHI else os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'swim', 'models'))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rnd = random.Random(5); U = rnd.uniform; TAU = math.tau
def H(h): return ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)
def mix(a, b, t): t = max(0, min(1, t)); return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def ss(a, b, x): x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def nz(p, f, s=0): return noise.fractal(Vector((p[0] * f + s, p[1] * f + s * 1.7, p[2] * f - s)), 1.0, 2.0, 4)
def dat(x): ay = abs(x); return max(0, ay - 2.8) ** 1.5 * .045 if ay < 8 else .5

class Vat:
    """gom khối: lien = phần hòa liền thành một khối; roi = phần giữ nguyên (rong, vây, gai)"""
    def __init__(s): s.V, s.F, s.C, s.A = [], [], [], []; s.rV, s.rF, s.rC, s.rA = [], [], [], []; s.nhe = False      # nhe: nhánh san hô giữ nguyên dạng ống, không hòa vào đá (mảnh lớn dùng ô thô sẽ làm nhòe nhánh)
    def them(s, vs, fs, cs, als=None, roi=False):
        V, F, C, A = (s.rV, s.rF, s.rC, s.rA) if roi else (s.V, s.F, s.C, s.A); b = len(V)
        V += [tuple(v) for v in vs]; F += [tuple(b + i for i in f) for f in fs]; C += cs; A += als or [0] * len(vs)
    def cuc(s, p, r, col, col2=None, amp=.18, f=1.3, seed=0, sub=3, a=0, nang=.5, roi=False):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); vs, cs = [], []; r = r if hasattr(r, '__len__') else (r, r, r)
        for v in bm.verts:
            k = 1 + amp * nz(v.co, f, seed + 3.1); q = Vector((v.co.x * r[0] * k + p[0], v.co.y * r[1] * k + p[1], v.co.z * r[2] * k + p[2])); vs.append(q)
            cs.append(mix(col, col2 or col, .5 + v.co.z * nang + nz(q, 1.4, seed) * .5))
        s.them(vs, [[v.index for v in f_.verts] for f_ in bm.faces], cs, [a] * len(vs), roi); bm.free()
    def ong(s, pts, rs, c0, c1, seg=8, a0=0, a1=0, mu=1.0, roi=False):
        pts = [Vector(p) for p in pts]; n = len(pts); vs, fs, cs, al = [], [], [], []
        for i, p in enumerate(pts):
            d = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized(); u = d.cross(Vector((.3, .9, .2)) if abs(d.y) < .9 else Vector((1, 0, 0))).normalized(); w = d.cross(u); t = (i / (n - 1)) ** mu
            for k in range(seg): a = k / seg * TAU; vs.append(p + (u * math.cos(a) + w * math.sin(a)) * rs[i]); cs.append(mix(c0, c1, t)); al.append(a0 + (a1 - a0) * t)
        for i in range(n - 1):
            for k in range(seg): fs.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
        for e, i, sg in ((pts[0], 0, -1), (pts[-1], n - 1, 1)):
            d = (pts[i] - pts[i - sg]).normalized(); vs.append(e + d * rs[i] * .8); cs.append(c0 if sg < 0 else c1); al.append(a0 if sg < 0 else a1); m = len(vs) - 1
            for k in range(seg): f = (i * seg + k, i * seg + (k + 1) % seg, m); fs.append(f if sg > 0 else f[::-1])
        s.them(vs, fs, cs, al, roi)
    def canh(s, p, d, L, r, c0, c1, sau=2, xoe=.6, a1=0, a0=0, roi=False):
        """san hô sừng hươu: nhánh cong tách đôi"""
        roi = roi or s.nhe; m = 3 if s.nhe else 4; p, d = Vector(p), Vector(d).normalized(); pts = [p]; q = p.copy(); e = d.copy()
        for i in range(m): e = (e + Vector((U(-.22, .22), U(-.22, .22), .13))).normalized(); q = q + e * L / m; pts.append(q.copy())
        t0 = 1 - sau / 3; s.ong(pts, [r * (1 - .28 * i / m) for i in range(m + 1)], mix(c0, c1, t0 ** 1.5), mix(c0, c1, (t0 + .34) ** 1.5), 5 if s.nhe else 7, a0, a1 if sau == 0 else a0 + (a1 - a0) * .4, roi=roi)
        if sau > 0:
            for k in range(2 if sau > 1 else rnd.choice((2, 2, 3))):
                g = U(0, TAU); s.canh(pts[-1 - k % 2], e + Vector((math.cos(g), math.sin(g), .25)) * xoe, L * U(.6, .78), r * .76, c0, c1, sau - 1, xoe, a1, a0, roi)
    def dia(s, p, r, col, col2, day=.09, a=0):
        """san hô bàn: đĩa mỏng mép lượn trên cuống"""
        n = 18 if s.nhe else 26; vs, fs, cs, al = [], [], [], []; ph = U(0, 9)
        for z, kr in ((0, .25), (day * .2, .98), (day, 1.0), (day * 1.25, .5)):
            for i in range(n): g = i / n * TAU; R_ = r * kr * (1 + (.1 * math.sin(g * 5 + ph) + .05 * math.sin(g * 11)) * (kr > .4)); vs.append((p[0] + math.cos(g) * R_, p[1] + math.sin(g) * R_, p[2] + z + .1 * r * math.sin(g * 2 + ph) * kr)); cs.append(mix(col, col2, kr * kr)); al.append(a * kr)
        for j in range(3):
            for i in range(n): fs.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        fs += [tuple(range(n))[::-1], tuple(range(3 * n, 4 * n))]; s.them(vs, fs, cs, al, s.nhe); s.ong([(p[0], p[1], p[2] - r * .7), (p[0], p[1], p[2] + .04)], [r * .22, r * .3], mix(col, (0, 0, 0), .4), col, roi=s.nhe)
    def rong(s, p, h, rong, c0, c1, nga=(0, 0), song=.16, g=None):
        """lá rong: dải mỏng mép gợn; A = độ đung đưa tăng về ngọn"""
        g = U(0, TAU) if g is None else g; n = 9; vs, fs, cs, al = [], [], [], []; ca, sa = math.cos(g), math.sin(g); ph = U(0, 9)
        for i in range(n):
            t = i / (n - 1); w = rong * (math.sin(math.pi * (t * .86 + .12)) ** .7) * (1 + .22 * math.sin(i * 2.4 + ph)); o = math.sin(t * 4.2 + ph) * song * t * h * .5
            c = (p[0] + nga[0] * h * t ** 1.6 + o * ca, p[1] + nga[1] * h * t ** 1.6 + o * sa, p[2] + h * t * math.sqrt(max(.1, 1 - min(.85, (nga[0] ** 2 + nga[1] ** 2)) * t)))
            for k in (-1, 0, 1): vs.append((c[0] - sa * w * k, c[1] + ca * w * k, c[2] - (.06 * h * .3 if k == 0 else 0))); cs.append(mix(mix(c0, c1, t ** .8), (1, 1, .8), .12 * (k == 0))); al.append(t * .95)
        for i in range(n - 1):
            for k in (0, 1): fs.append((i * 3 + k, i * 3 + k + 1, i * 3 + k + 4, i * 3 + k + 3))
        s.them(vs, fs, cs, al, True)
    def bui(s, p, n, h, w, c0, c1, tan=.4, nga=(0, 0)):
        for _ in range(n): s.rong((p[0] + U(-tan, tan), p[1] + U(-tan, tan), p[2] - .05), h * U(.6, 1.1), w * U(.8, 1.2), c0, c1, (nga[0] + U(-.12, .12), nga[1] + U(-.12, .12)))
    def dung(s, ten, voxel=.07, tam=2500, san=.03, f=2.6, seed=1, tron_=2):
        o = None; ob = []
        if s.V:
            me = bpy.data.meshes.new(ten); me.from_pydata(s.V, [], s.F); me.update(); o = bpy.data.objects.new(ten, me); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o
            def ap(t, **k):
                m = o.modifiers.new('m', t)
                for a, b in k.items(): setattr(m, a, b)
                bpy.ops.object.modifier_apply(modifier=m.name)
            if voxel: ap('REMESH', mode='VOXEL', voxel_size=voxel, use_smooth_shade=True); ap('SMOOTH', factor=.5, iterations=tron_)
            if san:
                vs = o.data.vertices; nn = [v.normal.copy() for v in vs]
                for v, n in zip(vs, nn): v.co += n * nz(v.co, f, seed) * san
            q = len(o.data.polygons) * 2
            if tam and q > tam: ap('DECIMATE', ratio=tam / q)
            ap('TRIANGULATE'); kd = kdtree.KDTree(len(s.V))
            for i, v in enumerate(s.V): kd.insert(v, i)
            kd.balance(); me = o.data; C = []
            for v in me.vertices:
                k = kd.find_n(v.co, 3); w = [1 / (d + .012) ** 2 for _, _, d in k]; W = sum(w); c = [sum(s.C[i][j] * w_ for (_, i, _), w_ in zip(k, w)) / W for j in range(3)]; a = sum(s.A[i] * w_ for (_, i, _), w_ in zip(k, w)) / W; g = 1 + .16 * nz(v.co, 7, 2)
                C.append(tuple(max(0, min(1, x * g)) for x in c) + (1 - a,))
            mau(me, C); ob.append(o)
        if s.rV:
            me = bpy.data.meshes.new(ten + '_r'); me.from_pydata(s.rV, [], s.rF); me.update(); r = bpy.data.objects.new(ten + '_r', me); sc.collection.objects.link(r); mau(me, [tuple(c) + (1 - a,) for c, a in zip(s.rC, s.rA)]); ob.append(r)
        for x in ob:
            for p in x.data.polygons: p.use_smooth = True
        bpy.ops.object.select_all(action='DESELECT')
        for x in ob: x.select_set(True)
        bpy.context.view_layer.objects.active = ob[0]
        if len(ob) > 1: bpy.ops.object.join()
        ob[0].name = ten; ob[0].data.name = ten; return ob[0]
def mau(me, C):
    a = me.color_attributes.new('Alb', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(C): a.data[i].color = tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c[:3]) + (c[3],)

DON = {}
def mon(vung='rai'):
    def g(fn): DON[fn.__name__] = (fn, vung); return fn
    return g
HONG, CAM, KEM, VANG, TIM, SAN = H(0xff4d6d), H(0xff8a3c), H(0xffe9c4), H(0xffc93f), H(0xa95cff), H(0xe8455a)
DA0, DA1, DA2 = H(0x2c4254), H(0x6b8796), H(0xb3a68c)

# ---------- chướng ngại: đọc được trong nháy mắt ----------
@mon()
def san_ho():                                     # nhảy qua: thấp, ấm, đầu nhánh sáng
    v = Vat(); v.cuc((0, 0, .1), (.82, .62, .3), H(0xb5304e), H(0xff6d7c), .2, 1.6, 3)
    for i in range(9):
        g = i / 9 * TAU + U(-.2, .2); r = .34 if i % 2 else .52; x = math.cos(g) * r * 1.15; y = math.sin(g) * r * .8; v.canh((x, y, .2), (x * .9, y * .7, 1), U(.3, .4), .098, H(0xf0384f), KEM if i % 3 else H(0xffd27a), 2, .62)
    v.canh((0, 0, .25), (0, 0, 1), .42, .12, H(0xf23a56), KEM, 2, .55); v.cuc((.56, -.34, .26), .27, H(0xd9691e), H(0xffb648), .1, 3, 5); v.cuc((-.6, -.3, .22), .22, H(0xd9691e), H(0xffc25a), .1, 3, 8); return v.dung('san_ho', .04, 5200, .012, 6)
@mon()
def da():                                         # phải tránh: cao, tối, chắn kín
    v = Vat(); K0, K1 = H(0x1d2a38), H(0x51687a)
    for i, (x, y, z, r) in enumerate([(0, 0, .55, .84), (.1, .05, 1.25, .68), (-.16, 0, 1.85, .5), (.5, -.12, .4, .5), (-.55, -.1, .42, .46), (.24, .02, 2.2, .3)]): v.cuc((x, y, z), (r, r * .82, r * .95), K0, K1, .5, 1.1, i * 4.3)
    for x, y, z, r in ((.42, -.52, .95, .15), (.24, -.55, 1.12, .11), (-.44, -.42, 1.28, .14), (-.3, -.42, 1.5, .1), (.05, -.46, 1.92, .1)): v.cuc((x, y, z), r, H(0x5b2f8a), H(0xb06cf0), .1, 2, r * 90)
    return v.dung('da', .055, 3600, .11, 2.1)
@mon()
def luoi_khung():                                 # lặn qua: treo từ mặt nước, phao trên, chì dưới
    v = Vat(); D0, D1 = H(0xb99a62), H(0xf0dcae); W = .8
    def day(z, vong, r): return [(-W + 2 * W * i / 12, 0, z - vong * (1 - (i / 6 - 1) ** 2)) for i in range(13)], [r] * 13
    p, r = day(3.25, .13, .045); v.ong(p, r, D0, D1, 7, roi=True); p, r = day(1.2, .1, .04); v.ong(p, r, D0, D1, 7, roi=True)
    for sx in (-1, 1): v.ong([(sx * W, 0, 3.25), (sx * (W + .02), 0, 2.2), (sx * W, 0, 1.2)], [.04] * 3, D0, D1, 6, roi=True); v.ong([(sx * W, 0, 3.3), (sx * .9, 0, 5.2), (sx * .82, 0, 7.5)], [.03, .025, .02], D1, D0, 5, roi=True)
    for i in range(5):
        x = -W + W * i / 2; k = .13 * (1 - (i / 2 - 1) ** 2); v.cuc((x, 0, 3.36 - k), .155 if i % 2 == 0 else .12, H(0xd8431c) if i % 2 == 0 else H(0xe8e2d0), H(0xff9a4a) if i % 2 == 0 else H(0xffffff), 0, 1, 0, 2, roi=True)
    for i in range(6): x = -W + 2 * W * i / 5; v.cuc((x, 0, 1.13 - .1 * (1 - (i / 2.5 - 1) ** 2)), (.075, .075, .1), H(0x59616e), H(0xaab4c0), 0, 1, 0, 1, roi=True)
    return v.dung('luoi_khung')
@mon()
def luoi():
    n, m = 14, 12; me = bpy.data.meshes.new('luoi'); W = .8; vs = []
    for j in range(m + 1):
        for i in range(n + 1): t, s = i / n, j / m; b = (1 - (2 * t - 1) ** 2); vs.append((-W + 2 * W * t, .22 * b * math.sin(math.pi * s) + .03 * math.sin(i * 1.7 + j), 1.2 - .1 * b + (2.05 - .03 * b) * s))
    me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]); uv = me.uv_layers.new(name='UVMap')
    for l in me.loops: i = l.vertex_index; uv.data[l.index].uv = ((i % (n + 1)) / n, (i // (n + 1)) / m)
    o = bpy.data.objects.new('luoi', me); sc.collection.objects.link(o); mau(me, [(.9, .95, .85, 1)] * len(vs)); return o
@mon()
def sua():
    v = Vat(); S0, S1, S2 = H(0x8a3bff), H(0xf0b8ff), H(0xff7ad0); n = 32; P = [(.02, 1.86), (.2, 1.83), (.38, 1.72), (.52, 1.55), (.6, 1.36), (.61, 1.2), (.54, 1.12), (.42, 1.18), (.28, 1.4), (.02, 1.5)]; vs, fs, cs, al = [], [], [], []
    for j, (r, z) in enumerate(P):
        for i in range(n): g = i / n * TAU; k = 1 + (.06 * math.sin(g * 8) if 3 < j < 8 else 0); vs.append((math.cos(g) * r * k, math.sin(g) * r * k, z + (.05 * math.sin(g * 8) if 4 < j < 8 else 0))); cs.append(mix(mix(S1, S0, j / 5), S2, ss(3, 6, j) * (.6 + .4 * math.sin(g * 8)))); al.append(.9 if 4 < j < 7 else .35 + .3 * (math.sin(g * 4) > .6))
    for j in range(len(P) - 1):
        for i in range(n): fs.append((j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n))
    v.them(vs, fs, cs, al, True)
    for k in range(12):
        g = k / 12 * TAU; r = .5; L = 1.0 + .3 * (k % 3) / 2; v.ong([(math.cos(g) * r * (1 - .25 * t), math.sin(g) * r * (1 - .25 * t), 1.18 - L * t) for t in [i / 8 for i in range(9)]], [.026 * (1 - .75 * i / 8) for i in range(9)], S2, S1, 5, .3, .9, roi=True)
    for k in range(4):
        g = k / 4 * TAU + .4; pts = [i / 9 for i in range(10)]; w = .13; vs, fs, cs, al = [], [], [], []
        for i, t in enumerate(pts):
            for q in (-1, 0, 1): vs.append((math.cos(g) * .16 + math.cos(g + 1.57) * q * w * (1 - .6 * t), math.sin(g) * .16 + math.sin(g + 1.57) * q * w * (1 - .6 * t) + .05 * math.sin(i * 2.2 + q * 2), 1.4 - 1.0 * t)); cs.append(mix(H(0xffffff), S2, t)); al.append(.4)
        for i in range(9):
            for q in (0, 1): fs.append((i * 3 + q, i * 3 + q + 1, i * 3 + q + 4, i * 3 + q + 3))
        v.them(vs, fs, cs, al, True)
    return v.dung('sua')
def than(v, S, n=18):
    """thân thuôn: S = [(y, z tâm, nửa ngang, nửa cao trên, nửa cao dưới)]; lưng sẫm, bụng sáng"""
    vs, fs = [], []; m = len(S)
    for y, z, w, t, b in S:
        for i in range(n): a = i / n * TAU; c, s_ = math.cos(a), math.sin(a); vs.append((w * s_, y, z + (t if c > 0 else b) * c))
    for j in range(m - 1):
        for i in range(n): fs.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    fs += [tuple(range(n))[::-1], tuple(range((m - 1) * n, m * n))]; return vs, fs
def vay_dac(v, goc, ngon, day, c0, c1):
    """vây dày: gốc = 2 điểm (trước, sau), ngọn = 2 điểm"""
    a, b = map(Vector, goc); c, d = map(Vector, ngon); k = (b - a).cross(c - a).normalized(); vs, fs, cs = [], [], []; n, m = 5, 5
    for sg in (1, -1):
        for j in range(m + 1):
            for i in range(n + 1): u, t = i / n, j / m; p = a.lerp(b, u).lerp(c.lerp(d, u), t); vs.append(p + k * sg * day * math.sin(math.pi * u) ** .7 * (1 - .75 * t)); cs.append(mix(c0, c1, t))
    q = (n + 1) * (m + 1)
    for o in (0, q):
        for j in range(m):
            for i in range(n): f = (o + j * (n + 1) + i, o + j * (n + 1) + i + 1, o + (j + 1) * (n + 1) + i + 1, o + (j + 1) * (n + 1) + i); fs.append(f if o == 0 else f[::-1])
    v.them(vs, fs, cs, None, True)
@mon()
def ca_map():
    v = Vat(); L0, B0 = H(0x3f5f78), H(0xe6eef2); S = [(1.62, .02, .03, .03, .03), (1.45, .03, .15, .11, .1), (1.15, .03, .27, .21, .18), (.75, .02, .36, .31, .27), (.25, 0, .4, .37, .32), (-.3, 0, .34, .32, .27), (-.85, .02, .21, .2, .17), (-1.3, .05, .1, .11, .09), (-1.55, .07, .055, .07, .06)]
    vs, fs = than(v, S, 20); vs = [(x, y, z + 1.0) for x, y, z in vs]; cs = []
    for x, y, z in vs:
        c = mix(B0, L0, ss(-.09, .05, z - 1.0 + .03 * math.sin(y * 9)))
        if .42 < y < .8 and abs(z - .98) < .15 and abs((y * 11) % 1 - .5) < .16: c = mix(c, H(0x1c2c3a), .8)
        cs.append(c)
    v.them(vs, fs, cs, None, True); D1 = H(0x2c4659)
    vay_dac(v, ((0, .38, 1.3), (0, -.28, 1.28)), ((0, -.12, 1.95), (0, -.36, 1.88)), .05, L0, D1)
    for sx in (-1, 1): vay_dac(v, ((sx * .3, .55, .88), (sx * .3, .02, .86)), ((sx * 1.08, -.18, .62), (sx * .98, -.4, .62)), .045, L0, D1); v.cuc((sx * .27, 1.02, 1.09), (.03, .05, .05), (.01, .01, .02), (.02, .02, .03), 0, 1, 0, 2, roi=True); vay_dac(v, ((sx * .12, -.75, .88), (sx * .12, -1.0, .9)), ((sx * .4, -1.05, .72), (sx * .36, -1.16, .72)), .03, L0, D1)
    vay_dac(v, ((0, -1.35, 1.12), (0, -1.58, 1.08)), ((0, -2.0, 1.78), (0, -2.08, 1.68)), .04, L0, D1); vay_dac(v, ((0, -1.35, 1.03), (0, -1.58, 1.06)), ((0, -1.8, .62), (0, -1.88, .68)), .035, L0, D1); vay_dac(v, ((0, -.95, 1.17), (0, -1.12, 1.16)), ((0, -1.12, 1.33), (0, -1.2, 1.3)), .02, L0, D1); return v.dung('ca_map')
# ---------- vật phẩm ----------
@mon('vp')
def sao():
    v = Vat(); v.cuc((0, 0, 0), (.24, .14, .24), H(0xff7a1c), H(0xffc84a), 0, 1, 0, 3)
    for k in range(5):
        g = math.pi / 2 + k / 5 * TAU; v.ong([(math.cos(g) * t, .03 * math.sin(t * 9), math.sin(g) * t) for t in (.05, .2, .35, .5, .6)], [.2, .165, .125, .085, .05], H(0xffa62c), H(0xff6a1a), 10)
        for t in (.16, .27, .38, .48): v.cuc((math.cos(g) * t, -.135 + t * .13, math.sin(g) * t), .034, H(0xfff0b8), H(0xffffff), 0, 1, 0, 1)
    return v.dung('sao', .026, 2200, 0)
@mon('vp')
def trai():                                       # nửa vỏ sò, miệng hướng lên, bản lề ở +Y
    v = Vat(); n, m = 40, 9; vs, fs, cs = [], [], []
    for lop, (dz, C0, C1) in enumerate(((0, H(0x8a4fd0), H(0xffc6ea)), (.05, H(0xfff2fb), H(0xf3dcff)))):
        for j in range(m + 1):
            for i in range(n + 1):
                t = j / m; a = (i / n - .5) * 2.75; rb = .035 * math.cos(i / n * TAU * 9) * t; r = .02 + .62 * t * (1 - .1 * abs(i / n - .5)); vs.append((math.sin(a) * r, .34 - math.cos(a) * r * 1.02, -.3 * math.sin(min(1, t * 1.02) * math.pi * .5 + .0) ** .8 * (1 - t ** 5 * .75) * 1.15 + rb + dz - .02)); cs.append(mix(C0, C1, t * (.75 + .25 * math.cos(t * 26))))
        b = lop * (n + 1) * (m + 1)
        for j in range(m):
            for i in range(n): f = (b + j * (n + 1) + i, b + j * (n + 1) + i + 1, b + (j + 1) * (n + 1) + i + 1, b + (j + 1) * (n + 1) + i); fs.append(f if lop else f[::-1])
    b = (n + 1) * (m + 1)
    for i in range(n): p = m * (n + 1) + i; fs.append((p, p + 1, b + p + 1, b + p))
    v.them(vs, fs, cs, None, True); return v.dung('trai')
@mon('vp')
def ca_con():
    v = Vat(); vs, fs = than(v, [(.24, 0, .01, .01, .01), (.16, 0, .035, .05, .05), (.02, 0, .045, .075, .075), (-.12, 0, .025, .045, .045), (-.2, 0, .01, .018, .018)], 8); v.them(vs, fs, [(1, 1, 1)] * len(vs), None, True); v.them([(0, -.18, 0), (0, -.32, .085), (0, -.27, 0), (0, -.32, -.085)], [(0, 1, 2), (0, 2, 3)], [(.8, .8, .8)] * 4, None, True); return v.dung('ca_con')
@mon()
def duoi_o():                                     # cá đuối lướt trên cao
    v = Vat(); n, m = 24, 10; vs, fs, cs = [], [], []; A, B = H(0x16415e), H(0x9fd8ec)
    for sg in (1, -1):
        for i in range(n + 1):
            x = -2.6 + 5.2 * i / n; ax = abs(x) / 2.6; y0 = 1.0 - 1.25 * ax ** 1.4 + .1 * ss(.14, .07, ax); y1 = -.95 + 1.0 * ax ** .8 - .35 * ax ** 3
            for j in range(m + 1): t = j / m; vs.append((x, y0 + (y1 - y0) * t, sg * .3 * (1 - ax) ** 1.5 * math.sin(math.pi * t) ** .6)); cs.append(mix(A, H(0x2f6d8c), t) if sg > 0 else B)
    q = (n + 1) * (m + 1)
    for o in (0, q):
        for i in range(n):
            for j in range(m): f = (o + i * (m + 1) + j, o + i * (m + 1) + j + 1, o + (i + 1) * (m + 1) + j + 1, o + (i + 1) * (m + 1) + j); fs.append(f if o else f[::-1])
    v.them(vs, fs, cs, None, True); v.ong([(0, -.9 - i * .4, .02 * i) for i in range(7)], [.05 - i * .007 for i in range(7)], A, A, 5, roi=True)
    for sx in (-1, 1): vay_dac(v, ((sx * .28, .95, 0), (sx * .42, .85, 0)), ((sx * .2, 1.35, -.08), (sx * .3, 1.32, -.08)), .04, A, A)
    return v.dung('duoi_o')
# ---------- vách khúc cua ----------
def vach_da(v, x0, x1, y, h, C0, C1, sd=0, day=1.2):
    n = int((x1 - x0) / 1.1) + 1
    for i in range(n):
        x = x0 + (x1 - x0) * i / (n - 1); hh = h * U(.78, 1.12); z = 0; k = 0
        while z < hh: r = U(.8, 1.15); v.cuc((x + U(-.25, .25), y + U(-.3, .3) - .25 * math.sin(k * 2 + i), z + r * .3), (r, day * U(.8, 1.1), r * .72), C0, C1, .4, 1.1, sd + i * 7 + k * 3.3); z += r * .82; k += 1
@mon()
def vach():
    v = Vat(); v.nhe = True; vach_da(v, -5.4, 5.4, .9, 3.5, DA0, DA1, 2)
    for i in range(12): x = U(-5, 5); v.cuc((x, -.5 + U(-.3, .1), U(.05, .25)), U(.25, .55), DA0, DA2, .35, 1.5, i)
    for i, x in enumerate((-4.7, -3.6, 3.5, 4.8)): c = (H(0xf0385a), H(0xff8a30), H(0xb04cf0), H(0xffb52e))[i]; [v.canh((x + U(-.3, .3), -.5, .35), (U(-.5, .5), -.4, 1), .42, .09, mix(c, (0, 0, 0), .3), mix(c, KEM, .6), 2) for _ in range(3)]
    for x, z in ((-2.9, 3.1), (-1.2, 3.55), (.7, 3.45), (2.7, 3.2), (4.3, 3.0), (-4.5, 2.9)): c = rnd.choice((H(0xff6a4d), H(0xffa53a), H(0xd05cf0))); v.canh((x, -.05, z), (U(-.3, .3), -.35, 1), .34, .085, mix(c, (0, 0, 0), .25), mix(c, KEM, .6), 2); v.dia((x + .7, -.35, z - .5), U(.35, .5), mix(c, DA0, .4), mix(c, KEM, .35))
    for x in (-5.2, -4.2, 4.1, 5.3): v.bui((x, .2, 2.6 if abs(x) < 5 else .3), 4, 1.8, .11, H(0x0f5a45), H(0x6fe08a), .5)
    return v.dung('vach', .1, 5200, .12, 1.7)
# ---------- dải hai bờ, mỗi đoạn 12 m ----------
def hai_bo(v, f):
    for sx in (-1, 1): f(v, sx)
def ran(seed):
    global rnd, U; rnd = random.Random(seed); U = rnd.uniform; v = Vat(); v.nhe = True; MAU = [(H(0xe8324f), H(0xffc0a8)), (H(0xf07a1e), H(0xffe2a0)), (H(0xb23fe0), H(0xf6c4ff)), (H(0xf2b01e), H(0xfff3c0)), (H(0x1fa5a0), H(0xc6fff0))]
    def bo(v, sx):
        for i in range(4): y = -4.6 + i * 3.05 + U(-.6, .6); x = sx * U(6.2, 9.0); r = U(1.2, 1.9); v.cuc((x, y, dat(x) + r * .18), (r * 1.15, r, r * U(.55, .85)), H(0x3b5a68), H(0x9fb0a4), .32, .8, seed + i * 9 + sx)
        for i in range(3): y = -4.4 + i * 4 + U(-1, 1); x = sx * U(3.8, 4.9); r = U(.4, .7); v.cuc((x, y, dat(x) + .1), (r * 1.2, r, r * .7), H(0x4d6a72), H(0xc4bfa2), .35, 1.2, seed + i * 5 + 70 + sx)
        for i in range(6):
            y = -5.2 + i * 2.05 + U(-.5, .5); x = sx * U(3.7, 7.2); a, b = rnd.choice(MAU); z = dat(x) + (.45 if abs(x) > 6 else .05); k = rnd.random()
            if k < .5: [v.canh((x + U(-.25, .25), y + U(-.25, .25), z), (U(-.5, .5), U(-.5, .5), 1), U(.4, .62), .1, a, b, 2) for _ in range(3)]
            elif k < .75: v.dia((x, y, z + U(.6, .9)), U(.6, .95), a, b); v.dia((x + .4, y + .35, z + .4), U(.4, .55), a, b)
            else:
                for q in range(5): h = U(.5, 1.15); px, py = x + U(-.35, .35), y + U(-.35, .35); tx = px + U(-.1, .1); v.ong([(px, py, z), (px, py, z + h * .5), (tx, py, z + h)], [.1, .13, .16], a, b, 9, roi=True); v.cuc((tx, py, z + h + .1), (.1, .1, .05), mix(a, (0, 0, 0), .65), mix(a, (0, 0, 0), .5), 0, 1, 0, 1, roi=True)
        for i in range(3): x = sx * U(4.2, 8.5); v.bui((x, U(-5.4, 5.4), dat(x) + .1), 5, U(1.9, 3.4), .13, H(0x0c5a4c), H(0x8fe07a), .55)
        for i in range(2): x = sx * U(9.5, 11.5); r = U(2, 3); v.cuc((x, U(-4, 4), .2), (r, r * 1.1, r * U(.9, 1.5)), H(0x2f5266), H(0x7fa0a8), .35, .6, seed + i * 3 + 200)
    hai_bo(v, bo); return v
def hang(seed):
    global rnd, U; rnd = random.Random(seed); U = rnd.uniform; v = Vat(); v.nhe = True; K0, K1 = H(0x1a1636), H(0x54467e); SANG = [(H(0x2a7dff), H(0x8ff6ff)), (H(0xc02cff), H(0xffb0ff)), (H(0x14b8a0), H(0xb0ffd8))]
    def bo(v, sx):
        for i in range(6):                         # vách hang cong vào phía trên thành vòm
            y = -5.4 + i * 2.16
            for k, (x, z, r) in enumerate(((5.7, .5, 1.25), (6.5, 2.1, 1.35), (6.6, 3.9, 1.3), (5.9, 5.6, 1.3), (4.5, 7.0, 1.25), (2.6, 8.0, 1.25), (.6, 8.4, 1.2))): v.cuc((sx * (x + U(-.35, .35)), y + U(-.5, .5), z + U(-.2, .2)), (r, r * 1.15, r), K0, K1, .42, .9, seed + i * 11 + k * 5 + sx, 2, nang=-.2 if k > 3 else .4)
        for i in range(5): y = -5 + i * 2.4 + U(-.5, .5); x = sx * U(1.2, 5); z = 8.0 - max(0, abs(x) - 2) * .75; L = U(.7, 1.9); v.ong([(x, y, z), (x + U(-.1, .1), y, z - L * .5), (x + U(-.12, .12), y, z - L)], [.34, .2, .05], K1, mix(K1, H(0x8f7ad0), .6), 8)
        for i in range(6):
            y = -5.2 + i * 2.05 + U(-.4, .4); x = sx * U(3.6, 5.0); a, b = rnd.choice(SANG); z = dat(x); k = rnd.random()
            if k < .55: [v.canh((x + U(-.2, .2), y + U(-.2, .2), z), (U(-.4, .4), U(-.4, .4), 1), U(.34, .55), .085, mix(a, K0, .5), b, 2, .6, .95, .1) for _ in range(3)]
            elif k < .8:                           # nấm biển phát sáng
                for q in range(3): h = U(.4, 1.1); px, py = x + U(-.4, .4), y + U(-.4, .4); v.ong([(px, py, z), (px, py, z + h)], [.06, .05], K1, b, 7, .1, .5); v.cuc((px, py, z + h), (.3, .3, .14), a, b, 0, 1, 0, 2, .95)
            else:                                  # tinh thể
                for q in range(5): g = U(0, TAU); L = U(.5, 1.3); v.ong([(x, y, z), (x + math.cos(g) * .3 * L, y + math.sin(g) * .3 * L, z + L * .8), (x + math.cos(g) * .42 * L, y + math.sin(g) * .42 * L, z + L)], [.12, .13, .02], a, b, 6, .5, .9, roi=True)
        for i in range(4): x = sx * U(5.0, 5.6); a, b = rnd.choice(SANG); v.cuc((x, U(-5, 5), U(2, 5.2)), U(.12, .24), a, b, 0, 1, 0, 2, 1)
    hai_bo(v, bo); return v
def luu(seed):
    global rnd, U; rnd = random.Random(seed); U = rnd.uniform; v = Vat(); v.nhe = True; G0, G1 = H(0x0a6a78), H(0x9af5c8)
    def bo(v, sx):
        for i in range(4):                         # đá bị dòng nước mài thuôn dài theo chiều chảy
            y = -4.6 + i * 3.05 + U(-.5, .5); x = sx * U(5.6, 9); r = U(.9, 1.6); v.cuc((x, y, dat(x) + r * .1), (r * .8, r * 2.1, r * U(.6, 1.0)), H(0x2b5e74), H(0xb8dcd6), .22, .7, seed + i * 9 + sx)
        for i in range(2): x = sx * U(3.8, 4.6); v.cuc((x, U(-5, 5), dat(x)), (.4, 1.1, .32), H(0x3a7488), H(0xd4ece0), .2, 1, seed + i + 40 + sx)
        for i in range(7): x = sx * U(3.6, 8); v.bui((x, -5.4 + i * 1.75 + U(-.4, .4), dat(x)), 5, U(1.5, 2.7), .13, G0, G1 if i % 2 else H(0xffe08a), .4, (sx * .06, .82))   # rong rạp hẳn theo chiều chảy
        for i in range(3): x = sx * U(4, 6); y = U(-5, 5); [v.canh((x + U(-.2, .2), y, dat(x)), (sx * .1, .9, .9), .45, .085, H(0x1c86a8), H(0xe8fff4), 2, .35) for _ in range(3)]
        for i in range(2): x = sx * U(9.5, 11.5); r = U(2, 2.8); v.cuc((x, U(-4, 4), .2), (r, r * 2, r * U(1, 1.5)), H(0x22566e), H(0x86bcc4), .3, .5, seed + i * 3 + 200)
    hai_bo(v, bo); return v
@mon()
def ran_a(): return ran(21).dung('ran_a', .1, 5200, .09, 1.8)
@mon()
def ran_b(): return ran(34).dung('ran_b', .1, 5200, .09, 1.8)
@mon('hang')
def hang_a(): return hang(12).dung('hang_a', .115, 6400, .12, 1.6)
@mon('hang')
def hang_b(): return hang(47).dung('hang_b', .115, 6400, .12, 1.6)
@mon('luu')
def luu_a(): return luu(15).dung('luu_a', .1, 4200, .05, 1.2)
@mon('luu')
def luu_b(): return luu(28).dung('luu_b', .1, 4200, .05, 1.2)
# ---------- cổng mốc để nhớ từng vùng ----------
@mon()
def moc_ran():                                    # cổng đá san hô
    v = Vat(); v.nhe = True; n = 17
    for i in range(n): a = math.pi * i / (n - 1); r = 1.05 - .3 * math.sin(a) + U(-.1, .12); v.cuc((math.cos(a) * 4.6, U(-.15, .15), .1 + math.sin(a) * 6.3), (r, r * .95, r * .9), H(0x4a5f66), H(0xc8b890), .4, 1, i * 3.7)
    for i in range(2, n - 2):
        a = math.pi * i / (n - 1); c = rnd.choice((H(0xf0385a), H(0xff8a30), H(0xb04cf0), H(0xffc02e))); x, z = math.cos(a) * 4.95, .1 + math.sin(a) * 6.62; v.canh((x, -.2, z), (math.cos(a) * .8, -.4, math.sin(a) + .3), .42, .1, mix(c, (0, 0, 0), .25), mix(c, KEM, .6), 2)
        if i % 3 == 0: v.dia((x * .98, -.6, z), .5, mix(c, (0, 0, 0), .2), mix(c, KEM, .5))
    for sx in (-1, 1): v.bui((sx * 5, -.3, .2), 6, 3, .14, H(0x0c5a4c), H(0x8fe07a), .8)
    return v.dung('moc_ran', .1, 5200, .1, 1.8)
@mon('hang')
def moc_hang():                                   # chùm tinh thể khổng lồ hai bên
    v = Vat()
    for sx in (-1, 1):
        for q in range(9):
            L = U(1.8, 5.2); g = U(-.5, .5); r = U(.2, .42); x, y = sx * U(4.0, 5.2), U(-1.2, 1.2); d = Vector((-sx * U(-.1, .32), g * .5, 1)).normalized(); c = rnd.choice(((H(0x3a5cff), H(0x9ffaff)), (H(0xa02cff), H(0xffc0ff)))); p = Vector((x, y, -.2)); v.ong([p, p + d * L * .82, p + d * L], [r, r * 1.05, r * .06], c[0], c[1], 6, .35, 1, roi=True)
        v.cuc((sx * 4.8, 0, .1), (1.5, 1.6, .7), H(0x1a1636), H(0x54467e), .4, 1, sx)
    return v.dung('moc_hang', .1, 1500, .08)
@mon('luu')
def moc_luu():                                    # khung xương cá voi
    v = Vat(); X0, X1 = H(0x8fb0b0), H(0xfff8e4)
    for i in range(6):
        y = -5 + i * 2; k = 1 - .1 * abs(i - 2.5)
        for sx in (-1, 1): v.ong([(sx * (3.3 + 2.1 * math.sin(t * 2.5)) * (1 if t < .75 else 1 - (t - .75) * 1.1), y + t * .9, -.4 + 6.6 * k * t) for t in [j / 9 for j in range(10)]], [.3, .3, .28, .26, .24, .21, .18, .15, .11, .06], X0, X1, 8)
        v.cuc((3.2 * -1.5, y, .1), (.3, .3, .3), X0, X1, .1)
    return v.dung('moc_luu', .07, 4600, .04, 2.2)
# ---------- cầu tầng 2: lan can san hô dài 6 m, trụ xuống đáy ----------
@mon()
def lan_can():
    v = Vat()
    for i in range(9): y = -3 + i * .75; r = .3 + .05 * math.sin(i * 2.1); v.cuc((0, y, -.12), (r, .55, r * .8), H(0x51707a), H(0xd8c8a0), .35, 1.4, 5 + (i % 8) * 3)
    for i in range(8): y = -2.7 + i * .77; c = (H(0xf0385a), H(0xff8a30), H(0xffc02e), H(0xb04cf0))[i % 4]; v.canh((.08, y, .08), (.4, U(-.3, .3), .9), .2, .065, mix(c, (0, 0, 0), .2), mix(c, KEM, .65), 1)
    for i in range(6): t = i / 5; v.cuc((.05 + .25 * t, 0, -.4 - 3.1 * t), (.3 + .22 * t, .34 + .3 * t, .5), H(0x2f4c5c), H(0x8a9c94), .35, 1.2, 60 + i * 3)
    return v.dung('lan_can', .06, 2600, .05, 2.4)

# ---------- nướng sáng ----------
sc.render.engine = 'CYCLES'; sc.cycles.device = 'GPU'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d_ in pr.devices: d_.use = True
except Exception as e_: print('GPU?', e_)
sc.cycles.samples = 48 if QUICK else 220; sc.cycles.use_denoising = False; sc.view_settings.view_transform = 'Standard'; sc.render.bake.target = 'VERTEX_COLORS'
m = bpy.data.materials.new('alb'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o_ = nt.nodes.new('ShaderNodeOutputMaterial'); b_ = nt.nodes.new('ShaderNodeBsdfPrincipled'); b_.inputs['Roughness'].default_value = .9; c_ = nt.nodes.new('ShaderNodeVertexColor'); c_.layer_name = 'Alb'; nt.links.new(c_.outputs['Color'], b_.inputs['Base Color']); nt.links.new(b_.outputs['BSDF'], o_.inputs['Surface'])
sand = bpy.data.materials.new('cat'); sand.use_nodes = True; sand.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.6, .52, .36, 1)
sd = bpy.data.lights.new('sun', 'SUN'); so = bpy.data.objects.new('sun', sd); so.rotation_euler = (math.radians(34), math.radians(10), math.radians(-28)); sc.collection.objects.link(so); sd.angle = math.radians(9)
w_ = bpy.data.worlds.new('w'); w_.use_nodes = True; bg = w_.node_tree.nodes['Background']; sc.world = w_
gp = bpy.data.meshes.new('gp'); gp.from_pydata([(-80, -80, 0), (80, -80, 0), (80, 80, 0), (-80, 80, 0)], [], [(0, 1, 2, 3)]); gpo = bpy.data.objects.new('gp', gp); sc.collection.objects.link(gpo); gp.materials.append(sand)
VUNG = {'rai': (3.4, (1, .95, .82), (.3, .6, .82), 1.0), 'luu': (3.2, (.92, 1, .95), (.3, .72, .86), 1.15), 'hang': (.0, (1, 1, 1), (.62, .56, .95), 1.25), 'vp': (3.0, (1, .97, .9), (.7, .85, 1), 1.0)}
xong = []
for ten, (fn, vung) in DON.items():
    if CHI and ten not in CHI: continue
    rnd = random.Random(sum(map(ord, ten))); U = rnd.uniform; o = fn(); me = o.data; e, sc_, wc, wk = VUNG[vung]; sd.energy = e; sd.color = sc_; bg.inputs['Color'].default_value = wc + (1,); bg.inputs['Strength'].default_value = wk; gpo.hide_render = vung == 'vp' or ten in ('duoi_o', 'lan_can', 'ca_map', 'sua')
    me.materials.clear(); me.materials.append(m); lit = me.color_attributes.new('Lit', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = lit
    if ten not in ('luoi', 'sua', 'ca_con'):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='COMBINED')
    A, L_ = me.color_attributes['Alb'].data, me.color_attributes['Lit'].data; nuong = ten not in ('luoi', 'sua', 'ca_con')
    for i in range(len(L_)):
        a, l = A[i].color, L_[i].color; g = (1 - a[3]) if vung == 'hang' else 0; L_[i].color = tuple(min(1, max(l[k], a[k] * (.2 if vung != 'hang' else .16)) if nuong else a[k]) * (1 - g) + a[k] * g for k in range(3)) + (a[3],)
    me.color_attributes.remove(me.color_attributes['Alb']); me.validate(); me.materials.clear(); me.color_attributes.active_color_index = 0; me.color_attributes.render_color_index = 0; o.hide_render = True; xong.append(o); print('MÓN', ten, len(me.polygons), 'mặt', len(me.vertices), 'đỉnh')
bpy.ops.object.select_all(action='DESELECT')
for o in xong: o.hide_render = False; o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'the-gioi.glb'), use_selection=True, export_format='GLB', export_materials='NONE', export_normals=True, export_yup=True, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True)
print('XONG', os.path.join(OUT, 'the-gioi.glb'), os.path.getsize(os.path.join(OUT, 'the-gioi.glb')) // 1024, 'KB')
