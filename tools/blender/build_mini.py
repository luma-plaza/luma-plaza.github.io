"""Dựng hình cho hai mini game của Card: thân máy xèng, 7 biểu tượng, quả nắm cần gạt, bàn Đoán lá.
Chạy: "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P tools/blender/build_mini.py -- <thư-mục-ra> [ten,ten...] [mẫu]
Toạ độ viết theo điểm khung (rộng 450, y xuống dưới), 100 điểm = 1 đơn vị. Ra PNG nền trong; đổi sang webp bằng tools/mini_webp.py."""
import bpy, sys, math, os
from mathutils import Vector
ARG = sys.argv[sys.argv.index('--') + 1:]; OUT = ARG[0]; CHI = ARG[1].split(',') if len(ARG) > 1 and ARG[1] != '-' else None; MAU = int(ARG[2]) if len(ARG) > 2 else 96
os.makedirs(OUT, exist_ok=True)
P = lambda x, y, z=0: Vector((x / 100, -y / 100, z / 100))

def moi():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = MAU; s.cycles.use_denoising = True; s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'; s.view_settings.exposure = -.1
    try:
        pr = bpy.context.preferences.addons['cycles'].preferences
        for t in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
            try: pr.compute_device_type = t; pr.get_devices()
            except Exception: continue
            if any(d.type == t for d in pr.devices):
                for d in pr.devices: d.use = d.type == t
                s.cycles.device = 'GPU'; break
    except Exception as e: print('GPU:', e)
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[1].default_value = .85
    # phòng chụp giả: dải sáng tối theo hướng, để vàng và mặt cắt đá quý có gì mà phản chiếu
    n, k = w.node_tree.nodes, w.node_tree.links; tc = n.new('ShaderNodeTexCoord'); do = n.new('ShaderNodeVectorMath'); do.operation = 'DOT_PRODUCT'; do.inputs[1].default_value = (-.42, .80, .10)
    mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.95; mr.inputs[2].default_value = .95; cr = n.new('ShaderNodeValToRGB'); k.new(tc.outputs['Generated'], do.inputs[0]); k.new(do.outputs['Value'], mr.inputs[0]); k.new(mr.outputs[0], cr.inputs[0]); k.new(cr.outputs[0], bg.inputs[0])
    e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.05, .015, .06, 1); e[1].position = 1; e[1].color = (.55, .40, .32, 1)
    for vt, mau in ((.18, (.30, .13, .10)), (.30, (.03, .01, .03)), (.46, (.20, .11, .12)), (.56, (.85, .66, .46)), (.66, (1.9, 1.65, 1.35)), (.74, (1.9, 1.65, 1.35)), (.80, (.22, .13, .14))): x = e.new(vt); x.color = (*mau, 1)
    return s

def vl(ten, mau, kim=0, nham=.3, son=0, phat=0, bump=0):
    m = bpy.data.materials.new(ten); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*mau, 1); b.inputs['Metallic'].default_value = kim; b.inputs['Roughness'].default_value = nham
    b.inputs['Coat Weight'].default_value = son; b.inputs['Coat Roughness'].default_value = .1
    if phat: b.inputs['Emission Color'].default_value = (*mau, 1); b.inputs['Emission Strength'].default_value = phat
    if bump:
        n = m.node_tree.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump; n.inputs['Detail'].default_value = 4
        u = m.node_tree.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .25; u.inputs['Distance'].default_value = .01
        m.node_tree.links.new(n.outputs[0], u.inputs['Height']); m.node_tree.links.new(u.outputs[0], b.inputs['Normal'])
    return m
def bo():
    return dict(vang=vl('vang', (1, .63, .16), 1, .2), vangmo=vl('vangmo', (.85, .45, .12), 1, .36), man=vl('man', (.052, .003, .088), .35, .3, .4), mansau=vl('mansau', (.010, .001, .018), 0, .45, .15),
                do=vl('do', (.42, .001, .008), .25, .2, .5), den=vl('den', (.002, .001, .003), 0, .5, 0), nga=vl('nga', (.9, .84, .72), 0, .4, .4), tim=vl('tim', (.46, .09, 1), .9, .07, .3), la=vl('la', (.05, .38, .04), 0, .35, .6), luc=vl('luc', (.0, .45, .16), .4, .1, 1))

def den(x, y, z, rx, ry, manh, mau=(1, .93, .82), nhin=None):
    d = bpy.data.lights.new('d', 'AREA'); d.shape = 'RECTANGLE'; d.size = rx; d.size_y = ry; d.energy = manh; d.color = mau
    o = bpy.data.objects.new('d', d); bpy.context.collection.objects.link(o); o.location = P(x, y, z); o.rotation_euler = ((nhin or P(212, 300)) - o.location).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o

def net(ds, dong=True, ban=None):                                     # các đường (danh sách điểm) → curve
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '2D' if ban is None else '3D'
    for pts in ds:
        sp = c.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts): v = P(*p); sp.points[i].co = (v.x, v.y, v.z, 1)
        sp.use_cyclic_u = dong
    return c
def tam(ds, z, day, vat, mep=2, doan=4):                              # tấm phẳng (đường đầu là viền ngoài, còn lại là lỗ), mép vát
    c = net(ds); c.fill_mode = 'BOTH'; c.extrude = day / 200; c.bevel_depth = mep / 100; c.bevel_resolution = doan; c.offset = -mep / 100
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); o.location.z = z / 100; c.materials.append(vat); return o
def ong(pts, z, r, vat, dong=True):
    c = net([pts], dong, True); c.bevel_depth = r / 100; c.bevel_resolution = 6; o = bpy.data.objects.new('o', c); bpy.context.collection.objects.link(o); o.location.z = z / 100; c.materials.append(vat); return o
def cau(x, y, z, r, vat, s=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r / 100, location=P(x, y, z)); o = bpy.context.object; o.scale = s; bpy.ops.object.shade_smooth(); o.data.materials.append(vat); return o
def hop(x0, y0, x1, y1, r, n=10):
    out = []
    for cx, cy, a in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)):
        for i in range(n + 1): t = math.radians(a + 90 * i / n); out.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    return out
def vom(cx, cy, rx, ry, n=64): return [(cx + rx * math.cos(math.pi * i / n), cy - ry * math.sin(math.pi * i / n)) for i in range(n + 1)]
def luoi(dinh, mat, vat):
    m = bpy.data.meshes.new('m'); m.from_pydata([P(*v) for v in dinh], [], mat); m.update(); o = bpy.data.objects.new('m', m); bpy.context.collection.objects.link(o); m.materials.append(vat)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False); return o
def chu(t, x, y, z, co, vat, day=6, mep=1.2, phong='C:/Windows/Fonts/georgiab.ttf'):
    c = bpy.data.curves.new('f', 'FONT'); c.body = t; c.font = bpy.data.fonts.load(phong); c.size = co / 100; c.extrude = day / 200; c.bevel_depth = mep / 100; c.bevel_resolution = 3; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    o = bpy.data.objects.new('f', c); bpy.context.collection.objects.link(o); o.location = P(x, y, z); c.materials.append(vat); return o
def may(s, x0, y0, x1, y1, px, ten):                                  # máy ảnh trực giao đúng khung điểm
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; w, h = x1 - x0, y1 - y0; c.ortho_scale = max(w, h) / 100; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    o.location = P((x0 + x1) / 2, (y0 + y1) / 2, 1500); s.camera = o; s.render.resolution_x = round(w * px); s.render.resolution_y = round(h * px); s.render.filepath = os.path.join(OUT, ten + '.png'); bpy.ops.render.render(write_still=True); print('XONG', ten)

def than_may():
    s = moi(); m = bo(); CX = 212
    den(-120, -160, 700, 5, 3, 420); den(560, 60, 600, 2, 6, 200, (1, .8, .95)); den(212, 900, 500, 6, 1.6, 110, (1, .7, .4)); den(212, -260, 260, 6, 1, 160); den(-260, 420, 320, 1, 6, 130, (.8, .6, 1))
    CUA = hop(56, 172, 368, 478, 12)
    # thân sơn mài + viền
    tam([hop(24, 140, 400, 584, 30), CUA], 0, 40, m['man'], 9, 6); ong(hop(24, 140, 400, 584, 30), 16, 4.4, m['vang'])
    # rãnh đèn quanh cửa: hai gờ vàng, lòng rãnh tối
    tam([hop(32, 148, 392, 502, 24), CUA], 24, 6, m['mansau'], 1); ong(hop(34, 150, 390, 500, 23), 29, 3.4, m['vang'])
    tam([hop(51, 167, 373, 483, 15), CUA], 34, 16, m['vang'], 4, 6)
    for x in (161, 263): tam([hop(x - 3.6, 170, x + 3.6, 480, 3)], 26, 10, m['vang'], 3, 5)
    # bóng đèn tắt (mã sẽ vẽ ánh sáng đè lên đúng các vị trí này)
    for x, y in BONG(): cau(x, y, 30, 5.2, m['nga'])
    # vòm: tấm tím, nan quạt vàng, hai gờ
    N = vom(CX, 160, 172, 138); tam([N], 4, 34, m['man'], 5); ong(N, 22, 5, m['vang'], False)
    trong = vom(CX, 158, 136, 94); tam([trong], 24, 8, m['mansau'], 2); ong(trong, 30, 3.4, m['vang'], False)
    for i in range(13):
        a = math.pi * (i + .5) / 13; ca, sa = math.cos(a), math.sin(a)
        if .06 < i / 13 < .95: ong([(CX + 141 * ca, 158 - 99 * sa, 0), (CX + 166 * ca, 158 - 131 * sa, 0)], 24, 1.7, m['vang'], False)
        a2 = math.pi * (i + 1) / 13
        if i < 12: cau(CX + 154 * math.cos(a2), 158 - 115 * math.sin(a2), 24, 6.2, m['do'], (1, 1, .7))
    # chóp quạt
    for k, (g, dai, r) in enumerate(((-52, 40, 8), (52, 40, 8), (-27, 52, 9), (27, 52, 9), (0, 62, 11))):
        t = math.radians(g); x0, y0 = CX, 38; dx, dy = math.sin(t), -math.cos(t); nx, ny = -dy, dx
        tam([[(x0 + dx * 6 - nx * 3, y0 + dy * 6 - ny * 3), (x0 + dx * dai * .8 - nx * r, y0 + dy * dai * .8 - ny * r), (x0 + dx * dai, y0 + dy * dai), (x0 + dx * dai * .8 + nx * r, y0 + dy * dai * .8 + ny * r), (x0 + dx * 6 + nx * 3, y0 + dy * 6 + ny * 3)]], 30 + k * 4, 8, m['vang'] if k != 4 else m['do'], 2.4)
    cau(CX, 40, 46, 11, m['luc'], (1.25, 1, .7)); ong([(CX + 15 * math.cos(i / 24 * math.tau), 40 + 12.4 * math.sin(i / 24 * math.tau)) for i in range(24)], 46, 2.6, m['vang'])
    # vai hai bên
    for dau in (-1, 1):
        for k in range(3): tam([hop(CX + dau * (170 + k * 9) - 5, 118 + k * 13, CX + dau * (170 + k * 9) + 5, 172, 4)], 20 - k * 4, 26, m['vang'], 3)
    # ô kính hiện số thắng, bệ
    tam([hop(52, 512, 372, 572, 14)], 26, 8, m['den'], 2); ong(hop(52, 512, 372, 572, 14), 31, 3.4, m['vang'])
    tam([hop(12, 582, 412, 600, 7)], 10, 60, m['vang'], 4, 6); tam([hop(4, 598, 420, 614, 6)], 10, 76, m['man'], 4, 6); ong([(8, 598, 0), (416, 598, 0)], 46, 2.4, m['vang'], False)
    # ổ cần gạt
    tam([hop(396, 300, 424, 392, 11)], 0, 30, m['vang'], 5, 6); tam([hop(402, 308, 418, 384, 7)], 17, 4, m['den'], 2)
    may(s, 0, -26, 450, 624, 2.4, 'xeng-may')
def BONG():
    out = []; x0, y0, x1, y1 = 42.5, 158.5, 381.5, 491.5
    for i in range(13): out += [(x0 + (x1 - x0) * i / 12, y0), (x0 + (x1 - x0) * i / 12, y1)]
    for i in range(1, 12): out += [(x0, y0 + (y1 - y0) * i / 12), (x1, y0 + (y1 - y0) * i / 12)]
    return out

def den_nho():
    c = P(0, 0); den(-120, -160, 260, 2.2, 1.4, 60, nhin=c); den(170, -40, 200, .8, 2.4, 26, (1, .85, .95), c); den(0, 200, 160, 2.4, .7, 18, (1, .7, .4), c)
SO7 = [(-36, -44), (38, -44), (38, -26), (6, 46), (-20, 46), (10, -20), (-14, -20), (-18, -8), (-36, -8)]
def no(pts, d):                                                       # nới viền đa giác ra d
    n = len(pts); out = []; dt = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n)); dau = 1 if dt > 0 else -1
    for i in range(n):
        a, b, c = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % n]); u, v = (b - a).normalized(), (c - b).normalized(); n1, n2 = Vector((u.y, -u.x)) * dau, Vector((v.y, -v.x)) * dau; k = (n1 + n2); k = k / max(.45, k.length_squared / 2); out.append(tuple(b + k * d))
    return out
def bieu_tuong(ten):
    s = moi(); m = bo(); den_nho()
    if ten == 'seven':
        tam([no(SO7, 6)], 0, 16, m['vang'], 4, 6); tam([SO7], 12, 14, m['do'], 5, 8)
    if ten == 'star':
        v = [(0, 2, 26), (0, 2, -10)]
        for i in range(10): a = math.radians(-90 + 36 * i); r = 54 if i % 2 == 0 else 24; v.append((r * math.cos(a), 4 + r * math.sin(a), 0))
        luoi(v, [(0, 2 + i, 2 + (i + 1) % 10) for i in range(10)] + [(1, 2 + (i + 1) % 10, 2 + i) for i in range(10)], m['vang'])
        bpy.context.collection.objects[-1].rotation_euler = (math.radians(13), math.radians(-10), 0); b = bpy.context.collection.objects[-1].modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 3
    if ten == 'bell':
        pf = [(0, -44), (9, -42), (17, -35), (22, -22), (25, -4), (30, 14), (40, 26), (43, 32), (40, 37), (0, 37)]; n = 64; v = []; f = []
        for x, y in pf:
            for i in range(n): a = math.tau * i / n; v.append((x * math.cos(a), y, x * math.sin(a)))
        for j in range(len(pf) - 1):
            for i in range(n): k = (i + 1) % n; f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
        o = luoi(v, f, m['vang']); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; b = o.modifiers.new('s', 'SUBSURF'); b.levels = b.render_levels = 2
        cau(0, 42, 6, 10, m['vangmo']); ong([(31 * math.cos(math.pi * i / 24), 15 - 0 * i, 31 * math.sin(math.pi * i / 24)) for i in range(25)], 0, 1.8, m['vangmo'], False)
        for d in (-1, 1): cau(d * 17, -44, 22, 13, m['do'], (1.25, .78, .6)); tam([[(d * 2, -42), (d * 15, -22), (d * 22, -30)]], 20, 5, m['do'], 1.6)
        cau(0, -44, 28, 7, m['vang'])
    if ten == 'cherry':
        for x, y, r in ((-24, 24, 25), (25, 28, 24)): cau(x, y, 0, r, m['do'])
        ong([(-24, 4, 8), (-17, -16, 10), (-4, -34, 8), (8, -46, 4)], 0, 2.6, m['la'], False); ong([(25, 8, 8), (23, -12, 10), (17, -30, 8), (8, -46, 4)], 0, 2.6, m['la'], False); cau(8, -46, 4, 5, m['vang'])
        L = 13; v = []; f = []
        for i in range(L): t = i / (L - 1); w = 13 * math.sin(math.pi * t) ** .8 * (1 - .25 * t); x, y = 6 - 44 * t, -44 - 4 * math.sin(math.pi * t) + 16 * t; v += [(x - w * .3, y - w, 6), (x, y, 14 + 4 * math.sin(math.pi * t)), (x + w * .3, y + w, 6)]
        for i in range(L - 1): a = i * 3; f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
        o = luoi(v, f, m['la']); [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    if ten == 'diamond':
        n = 8; R = [(26, -30, 0), (50, -14, 11.25 * 2), (0, 46, 0)]; v = []; f = []
        for i in range(n): a = math.tau * i / n + math.radians(22.5); v.append((27 * math.cos(a), -32, 27 * math.sin(a)))
        for i in range(n * 2): a = math.tau * i / (n * 2) + math.radians(22.5); v.append((52 * math.cos(a), -11, 52 * math.sin(a)))
        for i in range(n): a = math.tau * (i + .5) / n + math.radians(22.5); v.append((25 * math.cos(a), 18, 25 * math.sin(a)))
        v.append((0, 48, 0)); G = lambda i: n + i % (n * 2); T = lambda i: i % n; U = lambda i: 3 * n + i % n; E = 4 * n
        f.append(tuple(range(n)))
        for i in range(n): f += [(T(i), G(2 * i), G(2 * i + 1)), (T(i), G(2 * i + 1), T(i + 1)), (T(i + 1), G(2 * i + 1), G(2 * i + 2)), (G(2 * i), G(2 * i + 1), U(i)), (G(2 * i + 1), G(2 * i + 2), U(i)), (U(i), G(2 * i + 2), U(i + 1)), (U(i), U(i + 1), E)]
        o = luoi(v, f, m['tim']); o.rotation_euler = (math.radians(20), math.radians(9), 0)
        b = o.modifiers.new('b', 'BEVEL'); b.width = .006; b.segments = 2
    if ten == 'chip':
        T = lambda r: [(r * math.cos(math.tau * i / 96), r * math.sin(math.tau * i / 96)) for i in range(96)]
        tam([T(50)], 0, 14, m['do'], 3, 6)
        for i in range(8):
            a = math.tau * i / 8; w = .17; tam([[(r * math.cos(a + d), r * math.sin(a + d)) for r, d in [(37, -w)] + [(50.6, -w + 2 * w * k / 6) for k in range(7)] + [(37, w)]]], 2, 16, m['nga'], .3)
        ong(T(35), 9, 2.6, m['vang']); tam([T(32)], 8, 5, m['do'], 1.5); chu('L', 0, 1, 13, 50, m['vang'], 6, 1.4)
    if ten == 'luma':
        tam([hop(-60, -24, 60, 30, 13)], 0, 14, m['vang'], 4, 6); tam([hop(-54, -18, 54, 24, 9)], 9, 8, m['man'], 2, 4)
        chu('LUMA', 0, 4, 16, 40, m['vang'], 8, 1.6)
        for i, (x, h) in enumerate(((-34, 18), (-17, 25), (0, 33), (17, 25), (34, 18))): tam([[(x - 10, -24), (x, -24 - h), (x + 10, -24)]], 2 + (i == 2) * 3, 9, m['vang'], 2, 4); cau(x, -26 - h, 6, 4.6, m['do'] if i % 2 else m['luc'])
        for i, x in enumerate((-30, 0, 30)): cau(x, 33, 6, 5, m['luc'] if i == 1 else m['do'], (1, 1, .7))
    may(s, -64, -64, 64, 64, 2.25, 'sy3-' + ten)
def nam():
    s = moi(); m = bo(); den_nho(); cau(0, 0, 0, 40, m['do']); may(s, -46, -46, 46, 46, 2, 'xeng-nam')
def ban():
    s = moi(); m = bo(); ni = vl('ni', (.10, .0008, .006), 0, .9, 0, 0, 260); da = vl('da', (.018, .007, .010), 0, .36, .5, 0, 60)
    # mặt bàn nằm ngang (trục z lên), nhìn từ ghế người chơi; mép xa cong ngang đầu khung, phần gần tràn ra ngoài khung
    E = lambda a, b, n=160: [(a * math.cos(math.tau * i / n), -200 + b * math.sin(math.tau * i / n)) for i in range(n)]
    tam([E(556, 910)], 0, 10, ni, 1); tam([E(598, 952), E(556, 910)], 8, 26, da, 11, 8); ong(E(556, 910), 11, 4.5, m['vang']); ong(E(599, 953), 0, 5, m['vang'])
    for a, b, r in ((520, 874, 1.3), (510, 864, .6)): ong(E(a, b), 5.6, r, m['vang'])
    den(-60, -520, 520, 3, 2, 230, nhin=P(0, 0)); den(260, 60, 460, 2, 3, 120, (1, .8, .7), P(0, 0)); den(0, 80, 620, 1.6, 1.6, 170, (1, .82, .55), P(0, 60))
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'HORIZONTAL'; c.lens = 69.4; c.shift_y = -.335; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = Vector((0, -9.4, 9.6)); o.rotation_euler = (Vector((0, .55, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
    s.render.resolution_x = 1080; s.render.resolution_y = 2100; s.render.filepath = os.path.join(OUT, 'doan-ban.png'); bpy.ops.render.render(write_still=True); print('XONG ban')
VIEC = {'may': than_may, 'nam': nam, 'ban': ban}; VIEC.update({k: (lambda k=k: bieu_tuong(k)) for k in ('seven', 'star', 'bell', 'cherry', 'diamond', 'chip', 'luma')})
for k, f in VIEC.items():
    if not CHI or k in CHI: f()
