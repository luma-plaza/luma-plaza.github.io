# Dựng phòng sảnh 3D (khớp bố cục sanh3d/sanh3d.js) và NƯỚNG ánh sáng. Chạy:
#   blender.exe -b --factory-startup -P tools/blender/build_room.py -- [--quick]
# Ra: sanh3d/room/room.glb (hình + UV, không vật liệu), bake_shell.png, bake_props.png
import bpy, bmesh, math, sys, os
QUICK = '--quick' in sys.argv
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'sanh3d', 'room'))
for _a in sys.argv:
    if _a.startswith('--out='): OUT = os.path.abspath(_a[6:])
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
RW, ZB, ZF, CH = 7.8, -9.1, 9.0, 9.0      # phòng rộng rãi hơn (7.8m) cho 9 khu thoáng đẹp
ST = {  # id: (x, z, tx, tz)  (z kiểu three; to = điểm quay mặt về)
 'poker': (0, -1.7, 0, 9), 'reef': (-2.55, -5.4, .6, 9), 'blocks': (2.55, -5.4, -.6, 9), 'runner': (0, -8.3, 0, 9),
 'vault': (2.45, 2.4, -1.5, 9), 'daily': (3.75, -1.4, -3.0, 2.0), 'friends': (-2.45, 2.4, 1.5, 9),
 'events': (-2.85, -1.4, 2.5, 4.0), 'settings': (2.25, 4.8, -.8, 11)}
mats = {}
def mat(c, rough=.6, metal=0.0, emit=0.0):
    k = (c, rough, metal, emit)
    if k in mats: return mats[k]
    m = bpy.data.materials.new('m%d' % len(mats)); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = ((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value = emit
    mats[k] = m; return m
def rgba(c): return ((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, 1)
def tex_mat(name, c1, c2, kind='noise', scale=12.0, rough=.65, metal=0.0, bump=.12, wave_dir='X'):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    if kind == 'wave':
        tn = nt.nodes.new('ShaderNodeTexWave'); tn.wave_type = 'BANDS'; tn.bands_direction = wave_dir
        tn.inputs['Scale'].default_value = scale; tn.inputs['Distortion'].default_value = 3.2; tn.inputs['Detail'].default_value = 3.0
        fac = tn.outputs['Fac']
    else:
        tn = nt.nodes.new('ShaderNodeTexNoise'); tn.inputs['Scale'].default_value = scale; tn.inputs['Detail'].default_value = 6.0; tn.inputs['Roughness'].default_value = .55
        fac = tn.outputs['Fac']
    nt.links.new(tc.outputs['Object'], tn.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = .25; cr.color_ramp.elements[0].color = rgba(c1)
    cr.color_ramp.elements[1].position = .78; cr.color_ramp.elements[1].color = rgba(c2)
    nt.links.new(fac, cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = rough; bsdf.inputs['Metallic'].default_value = metal
    if bump > 0:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        nt.links.new(fac, bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], bsdf.inputs['Normal'])
    return m
def set_bsdf(bsdf, key, val):
    if key in bsdf.inputs: bsdf.inputs[key].default_value = val
def marble_tile_mat(name, c1, c2, grout_c, scale=1.3, rough=.16, metal=.16, bump=.10, coat=.55):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'DIAGONAL'
    wv.inputs['Scale'].default_value = 1.8; wv.inputs['Distortion'].default_value = 6.2; wv.inputs['Detail'].default_value = 6.0
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].position = .20; cr.color_ramp.elements[0].color = rgba(c1)
    cr.color_ramp.elements[1].position = .80; cr.color_ramp.elements[1].color = rgba(c2)
    nt.links.new(wv.outputs['Fac'], cr.inputs['Fac'])
    br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = 0.0
    br.inputs['Scale'].default_value = scale; br.inputs['Mortar Size'].default_value = .016; br.inputs['Mortar Smooth'].default_value = .12
    br.inputs['Brick Width'].default_value = 1.0; br.inputs['Row Height'].default_value = 1.0
    br.inputs['Mortar'].default_value = rgba(grout_c)
    nt.links.new(tc.outputs['Object'], br.inputs['Vector'])
    nt.links.new(cr.outputs['Color'], br.inputs['Color1']); nt.links.new(cr.outputs['Color'], br.inputs['Color2'])
    nt.links.new(br.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = rough; bsdf.inputs['Metallic'].default_value = metal
    set_bsdf(bsdf, 'Coat Weight', coat); set_bsdf(bsdf, 'Coat Roughness', .08)
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .015
    nt.links.new(br.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], bsdf.inputs['Normal'])
    return m
def gold_mat():
    k = ('__gold_brushed__',)
    if k in mats: return mats[k]
    m = tex_mat('gold_brushed', 0xd69f2c, 0xffdf80, kind='noise', scale=42.0, rough=.24, metal=.88, bump=.06)
    mats[k] = m; return m
GOLD = gold_mat
def lin(c): return c  # giữ nguyên
def tb(x, y, z): return (x, -z, y)   # three -> blender
class Grp:
    def __init__(s, name, x=0, z=0, rot=0):
        s.e = bpy.data.objects.new(name, None); sc.collection.objects.link(s.e)
        s.e.location = tb(x, 0, z); s.e.rotation_euler = (0, 0, rot); s.objs = []
    def _fin(s, o, m, p, r=(0, 0, 0)):
        o.parent = s.e; o.location = tb(*p); o.rotation_euler = r; o.data.materials.append(m); s.objs.append(o); return o
    def box(s, w, h, d, p, m, r=(0, 0, 0)):
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object; o.scale = (w, d, h); return s._fin(o, m, p, r)
    def cyl(s, rad, h, p, m, seg=28, r=(0, 0, 0), open_=False):
        bpy.ops.mesh.primitive_cylinder_add(radius=rad, depth=h, vertices=seg, end_fill_type='NOTHING' if open_ else 'NGON'); return s._fin(bpy.context.active_object, m, p, r)
    def tor(s, R, r, p, m, seg=40, flat=True):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=8); return s._fin(bpy.context.active_object, m, p)
    def sph(s, rad, p, m):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=rad, segments=10, ring_count=6); return s._fin(bpy.context.active_object, m, p)
    def cone(s, rad, h, p, m, r=(0, 0, 0)):
        bpy.ops.mesh.primitive_cone_add(radius1=rad, depth=h, vertices=8); return s._fin(bpy.context.active_object, m, p, r)
def quad(g, pts, m):
    me = bpy.data.meshes.new('q'); me.from_pydata(pts, [], [(0, 1, 2, 3)]); me.update()
    o = bpy.data.objects.new('q', me); sc.collection.objects.link(o); o.parent = g.e; o.data.materials.append(m); g.objs.append(o)
def light(kind, p, energy, col=(1, .78, .5), size=.3, spot=None):
    d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = col
    if kind in ('POINT', 'SPOT'): d.shadow_soft_size = size
    if kind == 'SPOT': d.spot_size = spot or .9; d.spot_blend = .6
    o = bpy.data.objects.new('l', d); o.location = tb(*p); sc.collection.objects.link(o)
    if kind == 'SPOT': o.rotation_euler = (0, 0, 0)  # nhìn xuống -Z (mặc định)
    return o

def aim(o, target):
    from mathutils import Vector
    d = Vector(tb(*target)) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return o

# ---------- vỏ phòng ----------
shell = Grp('shell'); w = RW / 2; y0, y1 = -ZF, -ZB   # blender y
wallm = tex_mat('wall_sapphire', 0x0c1632, 0x1a2e5c, kind='wave', scale=18.0, rough=.74, bump=.16, wave_dir='X')
set_bsdf(wallm.node_tree.nodes['Principled BSDF'], 'Sheen Weight', .30)
floorm = marble_tile_mat('floor_marble_tile', 0x0c1326, 0x203056, 0x8f6b24, scale=1.3, rough=.16, metal=.16, bump=.10, coat=.55)
ceilm = mat(0x091128, .92)
wood = tex_mat('wood_walnut', 0x22120c, 0x3f2216, kind='wave', scale=18.0, rough=.34, bump=.16, wave_dir='Z')
set_bsdf(wood.node_tree.nodes['Principled BSDF'], 'Coat Weight', .35)
carpetm = tex_mat('carpet_velvet', 0x4b0c1e, 0x761832, kind='noise', scale=38.0, rough=.92, bump=.16)
set_bsdf(carpetm.node_tree.nodes['Principled BSDF'], 'Sheen Weight', .55)
quad(shell, [(-w, y0, 0), (w, y0, 0), (w, y1, 0), (-w, y1, 0)], floorm)
quad(shell, [(-w, y1, CH), (w, y1, CH), (w, y0, CH), (-w, y0, CH)], ceilm)
quad(shell, [(-w, y1, 0), (w, y1, 0), (w, y1, CH), (-w, y1, CH)], wallm)
quad(shell, [(-w, y0, 0), (-w, y1, 0), (-w, y1, CH), (-w, y0, CH)], wallm)
quad(shell, [(w, y1, 0), (w, y0, 0), (w, y0, CH), (w, y1, CH)], wallm)
dep = ZF - ZB; zc = (ZF + ZB) / 2
for y in (1.2, CH - .15):
    shell.box(RW, .07, .07, (0, y, ZB + .04), GOLD())
    for sx in (-1, 1): shell.box(.07, .07, dep, (sx * (w - .04), y, zc), GOLD())
for sx in (-1, 1): shell.box(.1, 1.2, dep, (sx * (w - .05), .6, zc), wood)
shell.box(RW, 1.2, .1, (0, .6, ZB + .05), wood)
shell.box(1.3, .012, dep - .2, (0, .006, zc), carpetm)
shell.box(.05, .014, dep - .2, (-.67, .007, zc), GOLD()); shell.box(.05, .014, dep - .2, (.67, .007, zc), GOLD())
shell.box(.025, .014, dep - .2, (-.58, .007, zc), GOLD()); shell.box(.025, .014, dep - .2, (.58, .007, zc), GOLD())
shell.cyl(2.4, .012, (0, .012, ST['poker'][1]), carpetm, seg=48)
shell.tor(2.4, .035, (0, .018, ST['poker'][1]), GOLD(), seg=56)
# 2 đèn cây art-deco ở hai góc trước (tạo chiều sâu sang trọng, ngoài vùng bấm khu)
for sx in (-1, 1):
    lx, lz = sx * 3.45, 6.2
    shell.cyl(.26, .08, (lx, .04, lz), GOLD(), seg=20)
    shell.cyl(.035, 2.35, (lx, 1.2, lz), GOLD(), seg=12)
    shell.sph(.20, (lx, 2.48, lz), mat(0xffe9b5, .35, 0, 12))
    light('POINT', (lx, 2.55, lz), 45, (1, .86, .58), .25)
for k in range(6):
    for sx in (-1, 1):
        z = 8.0 - k * 2.6
        shell.sph(.09, (sx * (w - .15), 2.4, z), mat(0xffe0a0, .5, 0, 6)); shell.cyl(.05, .22, (sx * (w - .1), 2.25, z), GOLD(), seg=8)
        light('POINT', (sx * (w - .5), 2.4, z), 70, (1, .74, .42), .12)
        if k < 5:    # phào khung tranh vàng dát dọc hai tường tạo vẻ biệt thự cổ điển sang trọng
            fz = z - 1.3
            shell.box(.035, 2.6, .045, (sx * (w - .03), 3.05, fz - .85), GOLD())
            shell.box(.035, 2.6, .045, (sx * (w - .03), 3.05, fz + .85), GOLD())
            shell.box(.035, .045, 1.74, (sx * (w - .03), 4.35, fz), GOLD())
            shell.box(.035, .045, 1.74, (sx * (w - .03), 1.75, fz), GOLD())
# ---------- hoa văn, họa tiết lấp đầy các chỗ trống ----------
leaf = tex_mat('leaf', 0x174a26, 0x2f8a45, kind='noise', scale=34.0, rough=.7, bump=.2)
burg = tex_mat('banner_burgundy', 0x5a0f24, 0x8a1c3a, kind='wave', scale=22.0, rough=.85, bump=.14, wave_dir='Z')
inset = tex_mat('wood_inset', 0x3a2014, 0x5a3220, kind='wave', scale=20.0, rough=.4, bump=.12, wave_dir='Z')
navy = mat(0x102248, .45); gold_ = GOLD()
# viền vàng chạy quanh sàn (hai đường)
for off, th in ((.42, .06), (.62, .025)):
    shell.box(RW - 2 * off, .012, th, (0, .011, ZB + off), gold_)
    shell.box(RW - 2 * off, .012, th, (0, .011, ZF - off), gold_)
    for sx in (-1, 1): shell.box(th, .012, dep - 2 * off, (sx * (w - off), .011, zc), gold_)
# thảm tròn + vòng vàng dưới từng khu
for k2 in ('reef', 'blocks', 'vault', 'friends', 'events', 'settings'):
    sx_, sz_ = ST[k2][0], ST[k2][1]
    shell.cyl(1.45, .012, (sx_, .009, sz_), carpetm, seg=40)
    shell.tor(1.45, .03, (sx_, .017, sz_), gold_, seg=48); shell.tor(1.05, .015, (sx_, .017, sz_), gold_, seg=40)
shell.cyl(1.9, .012, (0, .009, ST['runner'][1]), carpetm, seg=40); shell.tor(1.9, .03, (0, .017, ST['runner'][1]), gold_, seg=48)
pz = ST['poker'][1]
shell.tor(3.0, .03, (0, .02, pz), gold_, seg=64)
for i in range(20):
    a = i / 20 * math.tau; shell.sph(.06, (math.cos(a) * 2.75, .04, pz + math.sin(a) * 2.75), gold_)
# (đã bỏ thoi vàng giữa thảm chạy theo yêu cầu Sếp)
# ốp tường lửng có khung vàng dọc hai bên và tường sau
def panel_side(sx, z):
    shell.box(.03, .74, 1.1, (sx * (w - .12), .62, z), inset)
    shell.box(.04, .025, 1.18, (sx * (w - .12), .98, z), gold_); shell.box(.04, .025, 1.18, (sx * (w - .12), .26, z), gold_)
    for dz in (-.59, .59): shell.box(.04, .74, .025, (sx * (w - .12), .62, z + dz), gold_)
for sx in (-1, 1):
    for k2 in range(12): panel_side(sx, ZF - 1.1 - k2 * 1.5)
for bx in (-2.9, -1.45, 0, 1.45, 2.9):
    shell.box(1.2, .74, .03, (bx, .62, ZB + .13), inset)
    shell.box(1.28, .025, .04, (bx, .98, ZB + .13), gold_); shell.box(1.28, .025, .04, (bx, .26, ZB + .13), gold_)
    for dx in (-.64, .64): shell.box(.025, .74, .04, (bx + dx, .62, ZB + .13), gold_)
# tia nắng vàng hình quạt và trụ ốp phía sau cổng SWIM
for dg in range(-80, 81, 16):
    a = math.radians(dg)
    shell.box(.05, 1.4, .02, (math.sin(a) * 1.7, 3.2 + math.cos(a) * 1.7, ZB + .07), gold_, r=(0, a, 0))
shell.cyl(.38, .05, (0, 3.2, ZB + .07), gold_, seg=28, r=(math.pi / 2, 0, 0))
for sx in (-1, 1): shell.box(.18, 3.4, .12, (sx * 2.0, 1.7, ZB + .08), gold_)
shell.box(4.2, .1, .12, (0, 3.45, ZB + .08), gold_)
# biển vải nhung đỏ rượu treo tường sau, viền vàng và tua rua
for sx in (-1, 1):
    bx = sx * 3.05
    shell.box(.8, 2.9, .05, (bx, 3.1, ZB + .07), burg)
    shell.box(.9, .07, .07, (bx, 4.58, ZB + .08), gold_); shell.box(.9, .05, .07, (bx, 1.66, ZB + .08), gold_)
    for dx in (-.32, -.16, 0, .16, .32): shell.sph(.045, (bx + dx, 1.58, ZB + .09), gold_)
# (đã bỏ lưới dầm trần: camera nhìn từ trên xuống nên chỉ thấy dải đen ngang màn)
# chậu cây cảnh tỉa và hoa ở các góc trống
flower = (mat(0xff7aa8, .6), mat(0xfff0f0, .6), mat(0xffc24a, .6))
for px_, pz_ in ((-3.2, 4.6), (3.3, 0.4), (-3.2, -3.4), (3.3, -3.4), (-3.3, -8.3), (3.3, -8.3)):
    shell.cyl(.32, .55, (px_, .28, pz_), navy, seg=20); shell.tor(.32, .035, (px_, .56, pz_), gold_, seg=24)
    shell.sph(.42, (px_, 1.05, pz_), leaf); shell.sph(.3, (px_ + .15, 1.55, pz_ + .05), leaf); shell.sph(.28, (px_ - .17, 1.48, pz_ - .1), leaf)
    for j in range(6):
        a = j * 1.05; shell.sph(.07, (px_ + math.cos(a) * .38, 1.1 + (j % 3) * .22, pz_ + math.sin(a) * .38), flower[j % 3])
# bình cổ trên bệ vàng hai bên cổng SWIM
for sx in (-1, 1):
    ux, uz = sx * 2.3, -8.0
    shell.cyl(.28, .9, (ux, .45, uz), navy, seg=20); shell.cyl(.34, .08, (ux, .94, uz), gold_, seg=24)
    shell.sph(.3, (ux, 1.28, uz), gold_); shell.cyl(.12, .18, (ux, 1.62, uz), gold_, seg=14)
# nửa trên tường: gờ vàng thứ hai, khung cửa sổ vòm xanh đêm phát sáng, cột ốp, đèn hắt
wallm2 = mat(0x122042, .88); glass = mat(0x2255a8, .35, 0, 2.0); stone = mat(0x1a284c, .65)
shell.box(RW, .09, .09, (0, 4.9, ZB + .05), GOLD()); shell.box(RW, .09, .09, (0, 6.0, ZB + .05), GOLD())
for sx in (-1, 1): shell.box(.09, .09, dep, (sx * (w - .05), 4.9, zc), GOLD()); shell.box(.09, .09, dep, (sx * (w - .05), 6.0, zc), GOLD())
for k in range(3):                      # tường sau: 3 cửa sổ
    x = -1.9 + k * 1.9
    shell.box(1.0, 2.6, .05, (x, 7.4, ZB + .04), glass); shell.box(1.16, .1, .08, (x, 8.75, ZB + .05), GOLD()); shell.box(1.16, .1, .08, (x, 6.05, ZB + .05), GOLD()); shell.box(.05, 2.6, .07, (x, 7.4, ZB + .06), GOLD())
    shell.cyl(.5, .05, (x, 8.7, ZB + .045), glass, seg=24, r=(math.pi / 2, 0, 0))
for sx in (-1, 1):                      # hai tường bên: cửa sổ dọc theo phòng
    for k in range(5):
        z = ZF - 1.2 - k * 2.9 - 1.0
        shell.box(.05, 2.6, 1.0, (sx * (w - .04), 7.4, z), glass); shell.box(.07, .1, 1.16, (sx * (w - .05), 8.75, z), GOLD()); shell.box(.07, .1, 1.16, (sx * (w - .05), 6.05, z), GOLD())
        shell.cyl(.5, .05, (sx * (w - .045), 8.7, z), glass, seg=24, r=(0, math.pi / 2, 0))
        shell.box(.16, 4.0, .22, (sx * (w - .09), 4.3 + 2.0, z + 1.45), stone)     # cột ốp giữa hai cửa sổ
        aim(light('SPOT', (sx * (w - .6), 7.2, z), 900, (.55, .62, 1), .35, spot=.55), (-sx * 1.2, 0, z + 1.0))
        light('POINT', (sx * (w - .8), 7.4, z), 10, (.4, .45, 1), .5)
light('POINT', (0, 7.4, ZB + .8), 25, (.45, .5, 1), .6)
aim(light('SPOT', (0, 7.2, ZB + .6), 1200, (.6, .66, 1), .4, spot=.7), (0, 0, ZB + 4.5))
# đèn chùm (nướng cố định)
cp = (0, 3.9, ST['poker'][1])
shell.tor(.9, .06, cp, GOLD()); shell.tor(.5, .05, (cp[0], cp[1] - .25, cp[2]), GOLD()); shell.cyl(.025, .8, (cp[0], cp[1] + .4, cp[2]), GOLD(), seg=6)
for i in range(12):
    a = i / 12 * math.tau; shell.sph(.07, (math.cos(a) * .9, cp[1] - .05, cp[2] + math.sin(a) * .9), mat(0xfff1c8, .5, 0, 25))
light('SPOT', (0, 4.6, ST['poker'][1]), 800, size=.2, spot=1.3)
light('POINT', (0, 3.5, ST['poker'][1]), 50, (1, .9, .65), .4)

# ---------- các khu ----------
G = {}
for k, (x, z, tx, tz) in ST.items():
    fx, fz = tx - x, tz - z; n = math.hypot(fx, fz); fx /= n; fz /= n
    G[k] = Grp(k, x, z, math.atan2(fx, fz))
    if k != 'poker':
        light('POINT', (x + fx * 1.2, 2.8, z + fz * 1.2), 45, (1, .8, .5), .3)
        aim(light('SPOT', (x, 4.2, z), 170, (1, .84, .55), .25, spot=.8), (x, 0, z))
        light('POINT', (x - fx * 1.0, .9, z - fz * 1.0), 5, (.7, .3, .9), .4)
g = G['poker']; felt = tex_mat('poker_felt', 0x095838, 0x0e784c, kind='noise', scale=42.0, rough=.92, bump=.08); red = tex_mat('poker_rail', 0x3b131c, 0x571c28, kind='noise', scale=28.0, rough=.45, bump=.10)
g.cyl(1.55, .14, (0, .92, 0), felt, seg=40); g.tor(1.55, .11, (0, .98, 0), red, 48); g.tor(1.2, .015, (0, 1.0, 0), GOLD(), 48)
g.cyl(.5, .9, (0, .45, 0), mat(0x2a1218), seg=16)
for i in range(6):
    a = i / 6 * math.tau + math.pi / 6; x, z = math.sin(a) * 2.1, math.cos(a) * 2.1
    g.cyl(.32, .1, (x, .5, z), mat(0x6e1d2c), seg=16); g.cyl(.04, .5, (x, .25, z), GOLD(), seg=8)
cc = [0xd83333, 0x22aa66, 0x3366cc, 0x222222, 0xeeeeee]
for k2 in range(9):
    a = k2 / 9 * math.tau; rr = .35 + (k2 % 3) * .35
    for j in range(2 + k2 % 4): g.cyl(.09, .035, (math.sin(a) * rr, 1.02 + j * .036, math.cos(a) * rr), mat(cc[k2 % 5], .4), seg=12)
for k2 in range(5): g.box(.2, .01, .28, (-.5 + k2 * .25, 1.0, 0), mat(0xf4efe0, .6))
g = G['reef']; sand = mat(0xc9b27a, 1)
g.cyl(1.1, .35, (0, .17, 0), GOLD(), seg=32); g.cyl(1.0, .18, (0, 2.95, 0), GOLD(), seg=32); g.cyl(.9, .1, (0, .4, 0), sand, seg=32)
for i in range(5):
    a = i * 1.3; g.cone(.12, .5 + (i % 3) * .2, (math.cos(a) * .5, .7, math.sin(a) * .5), mat([0xff5a6a, 0xff9a3a, 0xc050ff][i % 3], .6, 0, .3))
g = G['blocks']
g.box(1.25, 2.3, .95, (0, 1.15, 0), mat(0x2a1050, .4)); g.box(1.35, .16, 1.05, (0, 2.38, 0), GOLD()); g.box(1.0, .12, .5, (0, .78, .55), mat(0x3a1a66))
g.box(.99, 1.44, .02, (0, 1.55, .47), mat(0x08040f, .5))
for i in range(3): g.cyl(.06, .05, (-.25 + i * .25, .86, .6), mat([0xdd3333, 0xffbb33, 0x33bbee][i], .4), seg=12)
g = G['runner']
g.tor(1.25, .16, (0, 1.5, 0), GOLD(), 48); g.box(.5, .3, .5, (-1.5, .15, 0), mat(0x3a1a28)); g.box(.5, .3, .5, (1.5, .15, 0), mat(0x3a1a28))
g = G['vault']; brass = tex_mat('vault_brass', 0x8f6e22, 0xc89e3c, kind='noise', scale=26.0, rough=.35, metal=.55, bump=.08)
g.box(1.5, 1.7, 1.1, (0, .85, 0), brass); g.cyl(.5, .1, (0, 1.0, .58), GOLD(), seg=28, r=(math.pi / 2, 0, 0)); g.cyl(.08, .16, (0, 1.0, .65), mat(0x222222), seg=10, r=(math.pi / 2, 0, 0))
for k2 in range(6): g.cyl(.12, .04, (1.0 + (k2 % 2) * .05, .03 + (k2 // 2) * .045, .1 + (k2 % 2) * .25), GOLD(), seg=14)
g = G['daily']
g.box(2.0, 1.45, .1, (0, 2.6, 0), GOLD()); g.box(1.86, 1.32, .02, (0, 2.6, .06), mat(0x0c1730, .55))
g = G['friends']; sofa = tex_mat('sofa_velvet', 0x4f122a, 0x6b1a39, kind='noise', scale=32.0, rough=.92, bump=.16); pillow = tex_mat('pillow_gold', 0xc99c3c, 0xe8c468, kind='noise', scale=26.0, rough=.85, bump=.12)
g.box(2.4, .5, .95, (0, .3, 0), sofa); g.box(2.4, .75, .28, (0, .85, -.42), sofa); g.box(.28, .7, .95, (-1.15, .6, 0), sofa); g.box(.28, .7, .95, (1.15, .6, 0), sofa)
g.box(.36, .34, .14, (-.78, .72, -.20), pillow, r=(.25, 0, .28)); g.box(.36, .34, .14, (.78, .72, -.20), pillow, r=(.25, 0, -.28))
g.cyl(.4, .06, (1.9, .55, .5), GOLD(), seg=20); g.cyl(.05, .55, (1.9, .27, .5), GOLD(), seg=8)
# bục hộp quà SỰ KIỆN (đối xứng với bảng Điểm danh bên phải)
g = G['events']; gift_r = tex_mat('gift_crimson', 0x7c1428, 0xb82040, kind='noise', scale=28.0, rough=.42, bump=.08)
g.cyl(.62, .14, (0, .07, 0), GOLD(), seg=28); g.cyl(.48, .92, (0, .58, 0), mat(0x102248, .45), seg=24); g.cyl(.58, .12, (0, 1.08, 0), GOLD(), seg=28)
g.box(.88, .76, .88, (0, 1.52, 0), gift_r)
g.box(.92, .14, .92, (0, 1.92, 0), gift_r)
g.box(.14, .9, .92, (0, 1.56, 0), GOLD()); g.box(.92, .9, .14, (0, 1.56, 0), GOLD())
g.tor(.18, .055, (-.14, 2.08, 0), GOLD(), seg=16); g.tor(.18, .055, (.14, 2.08, 0), GOLD(), seg=16)
# bục CÀI ĐẶT VIP (góc phải phía trước)
g = G['settings']
g.cyl(.58, .14, (0, .07, 0), GOLD(), seg=28); g.cyl(.42, .84, (0, .54, 0), mat(0x102248, .45), seg=24); g.cyl(.52, .12, (0, 1.02, 0), GOLD(), seg=28)
g.tor(.42, .08, (0, 1.52, 0), GOLD(), seg=24); g.cyl(.26, .12, (0, 1.52, 0), mat(0x0c1730, .4), seg=16, r=(math.pi / 2, 0, 0))

# ---------- gộp thành 1 vật thể mỗi nhóm ----------
bpy.context.view_layer.update()
def merge(g, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in g.objs: o.select_set(True)
    bpy.context.view_layer.objects.active = g.objs[0]
    for o in g.objs:      # bỏ cha nhưng giữ vị trí
        mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    bpy.ops.object.join(); o = bpy.context.active_object; o.name = name; o.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
merged = {'shell': merge(shell, 'shell')}
for k in ST: merged[k] = merge(G[k], k)
for g2 in [shell] + list(G.values()): bpy.data.objects.remove(g2.e)

# ---------- UV + nướng ----------
sc.render.engine = 'CYCLES'; sc.cycles.device = 'GPU'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = True
except Exception as e: print('GPU?', e)
sc.cycles.samples = 48 if QUICK else 192; sc.cycles.use_denoising = True
try:
    sc.view_settings.view_transform = 'Standard'
except Exception:
    sc.view_settings.view_transform = 'Standard'
w_ = bpy.data.worlds.new('w'); w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs['Color'].default_value = (.10, .06, .22, 1); w_.node_tree.nodes['Background'].inputs['Strength'].default_value = .55; sc.world = w_
def grade(path):
    # Phối màu điện ảnh sau nướng (dùng bpy+numpy): tương phản chữ S, bão hòa mạnh vùng giữa, bóng sẫm ngả tím, sáng ngả vàng ấm.
    import numpy as np
    im = bpy.data.images.load(path, check_existing=False)
    n = im.size[0] * im.size[1]
    buf = np.empty(n * 4, dtype=np.float32); im.pixels.foreach_get(buf)
    px = buf.reshape(-1, 4); a = px[:, :3]
    lum = (a * np.array([.2126, .7152, .0722], dtype=np.float32)).sum(-1, keepdims=True)
    sat = 1.0 + .16 * (1 - np.abs(lum * 2 - 1) * .6)
    a = a * .88
    a = lum + (a - lum) * sat
    a = a + (np.array([.05, .02, .11], dtype=np.float32) * (1 - lum) ** 2.2) * .5
    a = a * (1 + np.array([.07, .035, -.06], dtype=np.float32) * lum ** 1.6)
    a = np.clip(a, 0, 1)
    a = a * a * (3 - 2 * a) * .4 + a * .6
    px[:, :3] = np.clip(a * 1.04, 0, 1)
    im.pixels.foreach_set(buf); im.file_format = 'PNG'; im.filepath_raw = path; im.save()
    bpy.data.images.remove(im)
    print('đã phối màu', path)

def bake(objs, size, fname):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.004)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.004)
    bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new(fname, size, size)
    for o in objs:
        for m in o.data.materials:
            n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
    for o in objs: o.select_set(True)
    sc.render.bake.margin = 6
    bpy.ops.object.bake(type='COMBINED')
    img.filepath_raw = os.path.join(OUT, fname); img.file_format = 'PNG'; img.save(); print('đã nướng', fname)
    grade(os.path.join(OUT, fname))
bake([merged['shell']], 3072 if not QUICK else 2048, 'bake_shell.png')
props = [merged[k] for k in ST]
bake(props, 2048, 'bake_props.png')
# ---------- xuất GLB (chỉ hình + UV) ----------
bpy.ops.object.select_all(action='DESELECT')
for o in merged.values(): o.select_set(True); o.data.materials.clear()
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'room.glb'), use_selection=True, export_format='GLB', export_materials='NONE', export_normals=False, export_yup=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__), 'room.blend'))
print('XONG', sum(len(o.data.polygons) for o in merged.values()), 'mặt')
