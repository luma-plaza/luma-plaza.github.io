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
        lay = bm.loops.layers.color.new('Col'); alb = bm.loops.layers.color.new('Alb')
        zs = [v.co.z for v in bm.verts]; z0, z1 = min(zs), max(zs)
        for f in bm.faces:
            f.smooth = not flat
            for l in f.loops:
                c = s.col.get(l.vert, (1, 1, 1)); t = (l.vert.co.z - z0) / max(1e-6, z1 - z0); k = ao[0] + (1 - ao[0]) * min(1, t * 1.4)
                cc = tuple(min(1, v * k) for v in c); l[lay] = (cc[0], cc[1], cc[2], 1); l[alb] = (c[0], c[1], c[2], 1)   # lớp màu byte của Blender là sRGB, bộ xuất tự đổi sang tuyến tính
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

# (đoạn đường cát nằm riêng ở tools/blender/build_road.py, nướng sáng Cycles -> swim/models/road.glb)

# ---------- nướng sáng vào màu đỉnh (Cycles): cùng nắng xiên + nước xanh với đoạn đường (build_road.py) ----------
BAKE = [coral, net_posts, rock_o, decor_a, decor_b, decor_d]   # tảo bẹ (decor_c) mỏng, nướng ra màu bạc nhợt nên giữ màu đỉnh
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'GPU'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d_ in pr.devices: d_.use = True
except Exception as e_: print('GPU?', e_)
sc.cycles.samples = 48 if 'quick' in __import__('sys').argv else 256; sc.cycles.use_denoising = False
sc.view_settings.view_transform = 'Standard'; sc.render.bake.target = 'VERTEX_COLORS'
sun_d = bpy.data.lights.new('sun', 'SUN'); sun_d.energy = 2.6; sun_d.color = (1.0, .97, .88); sun_d.angle = math.radians(6)
sun_o = bpy.data.objects.new('sun', sun_d); sun_o.rotation_euler = (math.radians(32), math.radians(8), math.radians(-24)); sc.collection.objects.link(sun_o)
w_ = bpy.data.worlds.new('w'); w_.use_nodes = True
w_.node_tree.nodes['Background'].inputs['Color'].default_value = (.26, .56, .82, 1); w_.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0; sc.world = w_
def mat_alb(name, attr, rough=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o_ = nt.nodes.new('ShaderNodeOutputMaterial'); b_ = nt.nodes.new('ShaderNodeBsdfPrincipled'); b_.inputs['Roughness'].default_value = rough
    if attr: c_ = nt.nodes.new('ShaderNodeVertexColor'); c_.layer_name = attr; nt.links.new(c_.outputs['Color'], b_.inputs['Base Color'])
    else: b_.inputs['Base Color'].default_value = (.78, .66, .42, 1)
    nt.links.new(b_.outputs['BSDF'], o_.inputs['Surface']); return m
gp = bpy.data.meshes.new('gp'); gp.from_pydata([(-300, -300, 0), (300, -300, 0), (300, 300, 0), (-300, 300, 0)], [], [(0, 1, 2, 3)])
gpo = bpy.data.objects.new('gp', gp); sc.collection.objects.link(gpo); gpo.data.materials.append(mat_alb('sand', None))   # mặt cát: nhận bóng và hắt sáng
home = {}
for i_, o in enumerate(BAKE):
    home[o] = tuple(o.location); o.location = (i_ * 14.0 - 42.0, 0, 0)
    me_ = o.data; me_.materials.append(mat_alb('m_' + o.name, 'Alb'))
    lit = me_.color_attributes.new('Lit', 'BYTE_COLOR', 'CORNER'); me_.color_attributes.active_color = lit
bpy.ops.object.select_all(action='DESELECT')
for o in BAKE: o.select_set(True)
bpy.context.view_layer.objects.active = BAKE[0]
bpy.ops.object.bake(type='COMBINED')
# sửa sau nướng: đỉnh nằm lọt trong hình khác (chóp san hô chạm quả cầu...) bị đen -> sàn tối thiểu = 42% màu gốc; đá tối hơn cho dễ nhận là vật cản
for o in BAKE:
    me_ = o.data; lit_ = me_.color_attributes['Lit']; alb_ = me_.color_attributes['Alb']; dim = .72 if o.name in ('rock', 'decor_b') else 1.0
    for i_ in range(len(lit_.data)):
        c_ = lit_.data[i_].color; a_ = alb_.data[i_].color
        lit_.data[i_].color = tuple(max(c_[k] * dim, a_[k] * .42 * dim) for k in range(3)) + (1,)
for o in BAKE:
    o.location = home[o]; o.data.materials.clear()
    ca_ = o.data.color_attributes; lit = ca_['Lit']; ca_.active_color = lit; ca_.render_color_index = list(ca_.keys()).index('Lit') if hasattr(ca_, 'keys') else 0
bpy.data.objects.remove(gpo); bpy.data.objects.remove(sun_o)
print('đã nướng', [o.name for o in BAKE])
for o in bpy.context.scene.objects:
    if o.type == 'MESH' and o not in BAKE: o.data.color_attributes.active_color = o.data.color_attributes['Col']   # vật chưa nướng giữ màu đỉnh cũ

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
