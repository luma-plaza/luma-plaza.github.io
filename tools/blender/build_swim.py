# Dựng mô hình LUMA SWIM (cá, san hô, lưới, đá, sứa, ngọc trai, trang trí hai bờ) -> swim/models/swim.glb (màu đỉnh, không vật liệu, không ảnh).
#   blender.exe -b --factory-startup -P tools/blender/build_swim.py
# Quy ước: Blender Z-lên, đầu cá hướng +Y (sang Y-lên của glTF thì mũi cá hướng -Z, đúng hướng chạy); gốc tại tâm đáy, ngọc trai/cá tại tâm.
import bpy, bmesh, math, os, random
from mathutils import Matrix, Euler
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'swim', 'models'))
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rnd = random.Random(11)
def hexc(h): return ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)
def lin(c): return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c)   # sRGB -> tuyến tính (glTF cần tuyến tính)
def T(t=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1)):
    sx = Matrix.Diagonal((s[0], s[1], s[2], 1))
    return Matrix.Translation(t) @ Euler(r).to_matrix().to_4x4() @ sx

class Part:
    def __init__(s): s.bm = bmesh.new(); s.col = {}
    def add(s, res, col, fn=None):
        vs = [v for v in res['verts']]
        for v in vs: s.col[v] = col
        return vs
    def cone(s, col, r1, r2, d, m, seg=7):
        r = bmesh.ops.create_cone(s.bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=d)
        vs = r['verts']; bmesh.ops.transform(s.bm, matrix=m, verts=vs)
        for v in vs: s.col[v] = col
        return vs
    def sph(s, col, r, m, u=10, v=7):
        res = bmesh.ops.create_uvsphere(s.bm, u_segments=u, v_segments=v, radius=r)
        vs = res['verts']; bmesh.ops.transform(s.bm, matrix=m, verts=vs)
        for x in vs: s.col[x] = col
        return vs
    def ico(s, col, r, m, sub=1):
        res = bmesh.ops.create_icosphere(s.bm, subdivisions=sub, radius=r)
        vs = res['verts']; bmesh.ops.transform(s.bm, matrix=m, verts=vs)
        for x in vs: s.col[x] = col
        return vs
    def box(s, col, m):
        res = bmesh.ops.create_cube(s.bm, size=1)
        vs = res['verts']; bmesh.ops.transform(s.bm, matrix=m, verts=vs)
        for x in vs: s.col[x] = col
        return vs
    def make(s, name, loc=(0, 0, 0), flat=False, ao=(.5, 0.0, 1.0)):
        """ao=(mức tối ở đáy, z thấp, z cao): tô tối dần xuống phía dưới cho có chiều sâu."""
        bm = s.bm
        lay = bm.loops.layers.color.new('Col')
        zs = [v.co.z for v in bm.verts]; z0, z1 = min(zs), max(zs)
        for f in bm.faces:
            f.smooth = not flat
            for l in f.loops:
                c = s.col.get(l.vert, (1, 1, 1)); t = (l.vert.co.z - z0) / max(1e-6, z1 - z0); k = ao[0] + (1 - ao[0]) * min(1, t * 1.4)
                cc = tuple(min(1, v * k) for v in c); l[lay] = (cc[0], cc[1], cc[2], 1)   # lớp màu byte của Blender là sRGB, bộ xuất tự đổi sang tuyến tính
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc
        return o
def bend(p, fn):
    for v in p.bm.verts: fn(v.co)

# ---------- cá (đầu +Y) ----------
ORG, ORG2, YEL, WHT, BLK = hexc(0xff8a3d), hexc(0xff9f43), hexc(0xffd23a), hexc(0xffffff), hexc(0x151515)
f = Part()
f.sph(ORG, .5, T(s=(.34, .85, .46)), 14, 10)
for v in f.bm.verts:           # thon dần về phía đuôi
    if v.co.y < -.15:
        k = 1 - min(1, (-.15 - v.co.y) / .62) * .6; v.co.x *= k; v.co.z *= k
f.cone(YEL, .42, 0, .6, T((0, -.1, .52), (math.radians(-18), 0, 0), (.1, 1, 1)), 3)   # vây lưng
for sx in (-1, 1):
    f.cone(YEL, .17, 0, .34, T((sx * .3, .22, -.05), (math.radians(20), math.radians(sx * 70), 0), (1, .3, 1)), 3)   # vây ngực
    f.sph(WHT, .115, T((sx * .25, .5, .16)), 8, 6); f.sph(BLK, .065, T((sx * .31, .56, .17)), 6, 5)
f.cone(YEL, .2, 0, .4, T((0, -.15, -.38), (math.radians(160), 0, 0), (.1, 1, 1)), 3)   # vây bụng
fish_body = f.make('fish_body', ao=(.55, 0, 1))
t = Part()   # đuôi xòe hai thùy như đuôi cá vàng, nằm gần ngang để nhìn từ trên-sau thấy rõ; gốc xoay ở (0,-.8,0)
def fin(pts, col_in, col_out, z0=0.0, th=.05):
    """pts: đường viền (x,y) theo thứ tự; tô màu từ gốc (y=0) ra mép; đùn dày th."""
    bm = t.bm; top = [bm.verts.new((x, y, z0 + th / 2)) for x, y in pts]; bot = [bm.verts.new((x, y, z0 - th / 2)) for x, y in pts]
    ft = bm.faces.new(top); fb = bm.faces.new(bot[::-1])
    n = len(pts)
    for i in range(n): bm.faces.new((top[i], bot[i], bot[(i + 1) % n], top[(i + 1) % n]))
    for i, (x, y) in enumerate(pts):
        k = min(1, abs(y) / .75); c = tuple(col_in[j] + (col_out[j] - col_in[j]) * k for j in range(3)); t.col[top[i]] = c; t.col[bot[i]] = c
    bmesh.ops.triangulate(bm, faces=[ft, fb])
OUTLINE = [(0, 0), (.1, -.12), (.34, -.4), (.5, -.72), (.4, -.78), (.2, -.62), (0, -.7), (-.2, -.62), (-.4, -.78), (-.5, -.72), (-.34, -.4), (-.1, -.12)]
fin([(x * .5, y * .62) for x, y in OUTLINE], ORG, hexc(0xffd23a), z0=-.02, th=.04)
fish_tail = t.make('fish_tail', loc=(0, -.8, 0), ao=(1, -1, 1))

# ---------- san hô (nhảy qua) ----------
c = Part(); PINK, ORA, PUR = hexc(0xff4f7a), hexc(0xff9a3d), hexc(0xc060ff)
for i, (x, y, h, col) in enumerate([(0, 0, 1.2, PINK), (.38, .1, .85, ORA), (-.4, -.05, .95, ORA), (.12, .3, .7, PINK), (-.15, -.3, .6, PUR)]):
    lean = (rnd.uniform(-.25, .25), rnd.uniform(-.25, .25), 0)
    c.cone(col, .17 + .03 * (i % 2), .05, h, T((x, y, h / 2), lean), 7)
    c.sph(col, .12, T((x, y, h), lean, (1, 1, 1)), 6, 5)
c.sph(PINK, .45, T((0, 0, .08), s=(1.2, 1, .35)), 10, 6)
coral = c.make('coral', ao=(.45, 0, 1))
# ---------- lưới treo: cọc, phao, dây ----------
n = Part(); WOOD, RED, ROPE = hexc(0x6b4f33), hexc(0xff7a33), hexc(0xd8c8a0)
for sx in (-1, 1):
    n.cone(WOOD, .08, .06, 3.2, T((sx * .8, 0, 1.6)), 6); n.ico(RED, .17, T((sx * .8, 0, 3.25)), 1)
n.box(ROPE, T((0, 0, 3.05), s=(1.7, .06, .06))); n.box(ROPE, T((0, 0, 1.0), s=(1.7, .08, .08)))
for k in range(4): n.ico(hexc(0x8d8d96), .09, T((-.6 + k * .4, 0, .93)), 1)   # chì
net_posts = n.make('net_posts', ao=(.6, 0, 1))
# ---------- đá chắn ----------
def rock(col, r, seed, name, loc=(0, 0, 0)):
    p = Part(); rr = random.Random(seed)
    p.ico(col, r, T((0, 0, r * .75), s=(1, 1, .85)), 1)
    for v in p.bm.verts: k = 1 + rr.uniform(-.14, .14); v.co.x *= k; v.co.y *= k; v.co.z = (v.co.z - r * .75) * k + r * .75
    return p
rk = rock(hexc(0x7c8794), .85, 3, 'rock'); 
for pos, rad in (((.55, .35, 0), .38), ((-.5, -.3, 0), .3)): rk.ico(hexc(0x69727e), rad, T((pos[0], pos[1], rad * .7), s=(1, 1, .8)), 1)
rock_o = rk.make('rock', flat=True, ao=(.5, 0, 1))
# ---------- sứa ----------
j = Part(); JT, JB = hexc(0xd69bff), hexc(0xff7ac8)
bm = j.bm
res = bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.58); vs = res['verts']
bmesh.ops.transform(bm, matrix=T((0, 0, 1.25), s=(1, 1, .75)), verts=vs)
bmesh.ops.delete(bm, geom=[v for v in vs if v.co.z < 1.2], context='VERTS')
for v in bm.verts: j.col[v] = JT
for k in range(7):
    a = k / 7 * math.tau; vs2 = j.cone(JB, .035, .012, 1.0, T((math.cos(a) * .32, math.sin(a) * .32, .75)), 5)
    for v in vs2: v.co.x += math.sin(v.co.z * 7 + k) * .05
jelly = j.make('jelly', ao=(.7, .3, 1.5))
# ---------- ngọc trai ----------
pe = Part(); pe.ico(hexc(0xffffff), .24, T(), 2); pearl = pe.make('pearl', ao=(1, 0, 1))
# ---------- trang trí hai bờ ----------
d = Part(); 
for i, (h, r1) in enumerate([(1.4, .45), (1.1, .38), (.8, .3), (.55, .22)]):
    d.cone(hexc((0xff6f91, 0xff9a3d, 0xb56cff, 0xe84a5f)[i]), r1, r1 * .35, h, T((math.cos(i * 1.9) * .4, math.sin(i * 1.9) * .4, h / 2 + i * .1), (rnd.uniform(-.15, .15), rnd.uniform(-.15, .15), 0)), 7)
decor_a = d.make('decor_a', ao=(.4, 0, 1))
d = Part(); 
for i, (r, pos) in enumerate([(1.1, (0, 0)), (.7, (1.1, .3)), (.55, (-.9, .5)), (.4, (.4, -.9))]):
    d.ico(hexc((0x6f7c8a, 0x7e8a96, 0x5d6975, 0x889aa8)[i]), r, T((pos[0], pos[1], r * .7), s=(1, 1, .85)), 1)
for v in d.bm.verts: k = 1 + rnd.uniform(-.1, .1); v.co.x *= k; v.co.y *= k
decor_b = d.make('decor_b', flat=True, ao=(.45, 0, 1))
d = Part()
for k in range(4):
    off = (k - 1.5) * .35; v0 = d.cone(hexc((0x2fa36b, 0x3bbf7e, 0x258a5a, 0x46c98a)[k]), .09, .03, 4.2 + k * .5, T((off, rnd.uniform(-.2, .2), (4.2 + k * .5) / 2)), 4)
bmesh.ops.subdivide_edges(d.bm, edges=d.bm.edges[:], cuts=8)
for v in d.bm.verts: v.co.x += math.sin(v.co.z * 1.1 + v.co.y * 3) * (.12 + v.co.z * .06)
decor_c = d.make('decor_c', ao=(.45, 0, 4.5))
d = Part()
for k in range(5):
    a = k / 5 * math.tau; d.cone(hexc((0xffd166, 0xff9f43, 0xffb4a2, 0xffd166, 0xff9f43)[k]), .2, .34, 1.0 + (k % 3) * .3, T((math.cos(a) * .5, math.sin(a) * .5, (1 + (k % 3) * .3) / 2), (math.cos(a) * .12, math.sin(a) * .12, 0)), 8)
decor_d = d.make('decor_d', ao=(.45, 0, 1))

# ---------- đoạn đường cát lát lặp được (dài ROAD_L theo trục Y, tuần hoàn để nối liền các đoạn) ----------
ROAD_L, ROAD_W = 12.0, 16.0
def road_h(x, y):
    ay = abs(x)
    ripple = .025 * math.sin(math.tau * 2 * y / ROAD_L + x * .9) + (.035 * math.sin(math.tau * 3 * y / ROAD_L + 1.7 + x * .5)) * min(1, max(0, ay - 2.2))
    return ripple + (max(0, ay - 2.8) ** 1.5) * .045
def hsh(i, j): return (math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1
r_ = Part()
XS = [-8 + .8 * i for i in range(21)]; NY = 12
vg = {}
for iy in range(NY + 1):
    y = -ROAD_L / 2 + ROAD_L * iy / NY
    for ix, x in enumerate(XS):
        v = r_.bm.verts.new((x, y, road_h(x, y))); vg[(ix, iy)] = v
        ay = abs(x); base = hexc(0xd9c48c) if ay < 2.6 else hexc(0xb59f6e)
        shade = .93 + .1 * hsh(ix, iy % NY) - min(.3, max(0, ay - 3.0) * .07)       # hàng cuối dùng cùng số ngẫu nhiên với hàng đầu để nối liền
        r_.col[v] = tuple(min(1, c * shade) for c in base)
for iy in range(NY):
    for ix in range(len(XS) - 1):
        r_.bm.faces.new((vg[(ix, iy)], vg[(ix + 1, iy)], vg[(ix + 1, iy + 1)], vg[(ix, iy + 1)]))
# vạch phân làn (nét đứt) tại x = ±LANE_W/2
for sx in (-1, 1):
    for k in range(3):
        y = -ROAD_L / 2 + 1.0 + k * 4.0 + .8
        r_.box(hexc(0xf0e2b8), T((sx * .85, y, road_h(sx * .85, y) + .035), s=(.09, 1.5, .025)))
# sỏi, vỏ sò rải hai bên
for i in range(34):
    ax = rnd.choice([-1, 1]) * (rnd.uniform(1.9, 7.6) if rnd.random() < .85 else rnd.uniform(.4, 1.9)); y = rnd.uniform(-ROAD_L / 2 + .3, ROAD_L / 2 - .3)
    rr = rnd.uniform(.06, .22) if abs(ax) < 2.6 else rnd.uniform(.12, .4)
    col = rnd.choice([hexc(0x8d8272), hexc(0x9c8f78), hexc(0x77706a), hexc(0xcfc2a2), hexc(0xe9b9a0)])
    r_.ico(col, rr, T((ax, y, road_h(ax, y) + rr * .25), (rnd.uniform(0, 1), rnd.uniform(0, 1), rnd.uniform(0, 6)), (1, rnd.uniform(.8, 1.3), .55)), 0)
road_tile = r_.make('road_tile', flat=True, ao=(1, 0, 1))

# ---------- xuất ----------
bpy.ops.object.select_all(action='DESELECT')
objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
for o in objs: o.select_set(True)
try:
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'swim.glb'), use_selection=True, export_format='GLB', export_materials='NONE', export_normals=True, export_yup=True,
                              export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True)
except TypeError:
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'swim.glb'), use_selection=True, export_format='GLB', export_materials='NONE', export_normals=True, export_yup=True)
print('XONG', [(o.name, len(o.data.polygons)) for o in objs])
