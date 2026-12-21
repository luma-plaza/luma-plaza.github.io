"""Dựng phòng Sảnh 3D bằng Blender (chạy không giao diện) rồi nướng ánh sáng vào ảnh và xuất GLB.

Chạy từ gốc repo:
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P tools/blender/build_room.py -- [--quick]

Ra: sanh3d/room/room.glb (hình khối + UV), sanh3d/room/bake_shell.png, bake_dome.png, bake_props.png
(sau đó tools/room_textures.py đổi sang WebP). Tọa độ Blender Z-lên; glTF xuất Y-lên: (x,y,z)->(x,z,-y).
Khu thứ i ở góc a=i*2π/7, vị trí Blender (RS*sin a, RS*cos a), mặt hướng về tâm phòng.
Các phần chuyển động (cá, kính bể, xoáy nước, màn hình arcade, bảng lịch) KHÔNG dựng ở đây: trang web vẽ chúng.
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix

QUICK = '--quick' in sys.argv
SAMPLES = 64 if QUICK else 400
OUT = os.path.abspath('sanh3d/room')
os.makedirs(OUT, exist_ok=True)
N, RS, R, H = 7, 6.2, 9.0, 6.0
STEP = 2 * math.pi / N

# ---------- cảnh trống ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def lin(hexs):
    h = hexs.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c] + [1]

MATS = {}
def mat(name, color, rough=.55, emit=0.0, emit_color=None, noise=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = .25
    if emit:
        b.inputs['Emission Color'].default_value = lin(emit_color or color); b.inputs['Emission Strength'].default_value = emit
    if noise:   # vân đá/vải nhẹ: trộn hai sắc theo nhiễu
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.0; n.inputs['Detail'].default_value = 8
        r = nt.nodes.new('ShaderNodeMix'); r.data_type = 'RGBA'; r.inputs[6].default_value = lin(color)
        c2 = [min(1, v * (1 + noise)) for v in lin(color)[:3]] + [1]; r.inputs[7].default_value = c2
        nt.links.new(n.outputs['Fac'], r.inputs[0]); nt.links.new(r.outputs[2], b.inputs['Base Color'])
    MATS[name] = m; return m

GOLD = lambda: mat('gold', '#f2bb48', .35, emit=.18)
WOOD = lambda: mat('wood', '#4a2218', .5, noise=.5)
FELT = lambda: mat('felt', '#0d6b44', .95)
LEATHER = lambda: mat('leather', '#6e1d2c', .6)
BURG = lambda: mat('burg', '#6d1f33', .9, noise=.25)
DARK = lambda: mat('dark', '#1a0c12', .5)

# ---------- primitive có tọa độ cục bộ của khu ----------
class St:
    def __init__(s, i):
        s.a = i * STEP; s.th = -s.a; s.px = RS * math.sin(s.a); s.py = RS * math.cos(s.a)
    def w(s, lx, ly, lz):   # cục bộ -> thế giới (Blender)
        c, n = math.cos(s.th), math.sin(s.th)
        return (s.px + lx * c - ly * n, s.py + lx * n + ly * c, lz)
WORLD = St(0); WORLD.px = WORLD.py = 0; WORLD.th = 0
def W(): return WORLD

def prim(kind, st, loc, size, m, rot=0.0, name='p', coll=None, **kw):
    """kind: cube(size=(x,y,z)) cyl(size=(r,h)) cone(size=(r,h)) sph(size=(rx,ry,rz)) tor(size=(R,r))"""
    x, y, z = st.w(*loc)
    if kind == 'cube':
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = size
    elif kind == 'cyl':
        bpy.ops.mesh.primitive_cylinder_add(vertices=kw.get('v', 28), radius=size[0], depth=size[1], location=(x, y, z)); o = bpy.context.object
    elif kind == 'cone':
        bpy.ops.mesh.primitive_cone_add(vertices=kw.get('v', 24), radius1=size[0], radius2=kw.get('r2', 0), depth=size[1], location=(x, y, z)); o = bpy.context.object
    elif kind == 'sph':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=kw.get('v', 20), ring_count=kw.get('rc', 12), radius=1, location=(x, y, z)); o = bpy.context.object; o.scale = size
    elif kind == 'tor':
        bpy.ops.mesh.primitive_torus_add(major_segments=kw.get('v', 40), minor_segments=kw.get('mv', 10), major_radius=size[0], minor_radius=size[1], location=(x, y, z)); o = bpy.context.object
    o.rotation_euler = (kw.get('rx', 0), kw.get('ry', 0), st.th + rot)
    o.data.materials.append(m); o.name = name; bpy.ops.object.shade_smooth() if kw.get('smooth') else None
    (coll if coll is not None else GROUPS['props']).append(o) if False else None
    return o

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join(); o = bpy.context.object; o.name = name; o.data.name = name
    return o

def inward(o):             # lật pháp tuyến vào trong (tường, vòm)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()

# ===================== VỎ PHÒNG (shell) =====================
shell = []
def S(kind, loc, size, m, **kw): o = prim(kind, WORLD, loc, size, m, **kw); shell.append(o); return o

# sàn đá + vân vàng
S('cyl', (0, 0, -.05), (R, .1), mat('floor', '#2a1219', .28, noise=.35), v=64, name='floor')
for r_in, r_out in ((1.9, 2.05), (5.15, 5.3), (8.35, 8.55)):
    bpy.ops.mesh.primitive_circle_add(vertices=96, radius=(r_in + r_out) / 2, fill_type='NOTHING')
    ring = bpy.context.object; ring.name = 'ring'; bpy.data.objects.remove(ring)    # (giữ mã rõ ràng; vòng tạo bằng cyl phẳng bên dưới)
    S('cyl', (0, 0, .004), (r_out, .01), GOLD(), v=96, name='inlay_o')
    S('cyl', (0, 0, .008), (r_in, .01), mat('floor', '#2a1219', .28, noise=.35), v=96, name='inlay_i')
for i in range(N):                 # tia vàng nối tâm tới từng khu
    a = i * STEP; S('cube', (math.sin(a) * 3.55, math.cos(a) * 3.55, .012), (.07, 3.1, .004), GOLD(), rot=-a + 0, name='ray')
    shell[-1].rotation_euler = (0, 0, -a)
# tường: ốp gỗ dưới, giấy dán trên, phào vàng
def tube(r, h, z, m, v=56, name='wall'):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, end_fill_type='NOTHING', location=(0, 0, z)); o = bpy.context.object
    o.name = name; o.data.materials.append(m); inward(o); shell.append(o); return o
tube(R, 1.3, .65, WOOD(), name='wainscot')
tube(R, 4.55, 1.3 + 2.275, mat('paper', '#7a2238', .85, noise=.3), name='wallpaper')
tube(R, .35, 5.85, mat('cornice', '#4a2218', .5), name='cornice')
for z, rr in ((1.32, .08), (5.62, .09), (5.95, .11)):
    S('tor', (0, 0, z), (R - .05, rr), GOLD(), v=64, mv=8, name='trim')
# cột + chân + đầu cột
for i in range(N * 2):
    a = (i + .5) * STEP / 2; x, y = math.sin(a) * (R - .4), math.cos(a) * (R - .4)
    S('cyl', (x, y, H / 2), (.24, H), mat('col', '#8a3a4c', .45), v=18, name='col')
    S('cyl', (x, y, .09), (.34, .18), GOLD(), v=18, name='colbase'); S('cyl', (x, y, H - .12), (.36, .24), GOLD(), v=18, name='colcap')
# vòm trên (nhóm riêng)
dome = []
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=56, v_segments=20, radius=R)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context='VERTS')
bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
me = bpy.data.meshes.new('dome'); bm.to_mesh(me); bm.free()
do = bpy.data.objects.new('dome', me); bpy.context.collection.objects.link(do); do.location = (0, 0, H)
do.data.materials.append(mat('domec', '#4a1626', .9, noise=.2)); dome.append(do)
for k in (.28, .5, .72, .88):                # vành vàng quanh vòm
    ang = k * math.pi / 2; rr = R * math.cos(ang); zz = H + R * math.sin(ang)
    o = prim('tor', WORLD, (0, 0, zz), (rr - .05, .08), GOLD(), v=64, mv=8, name='domering'); dome.append(o)
o = prim('cyl', WORLD, (0, 0, H + R * .995), (1.5, .06), mat('oculus', '#ffe8b0', .5, emit=14), v=32, name='oculus'); dome.append(o)

# ===================== KHU (props) =====================
props = []
def P(st, kind, loc, size, m, **kw): o = prim(kind, st, loc, size, m, **kw); props.append((st, o)); return o

ST = [St(i) for i in range(N)]
# --- 0 POKER ---
s = ST[0]
P(s, 'cyl', (0, 0, .012), (2.4, .02), mat('carpet', '#4a0f1e', .95, noise=.3), v=48, name='carpet')
P(s, 'tor', (0, 0, .02), (2.3, .03), GOLD(), v=48, mv=6, name='carpetedge')
P(s, 'cyl', (0, 0, .92), (1.55, .14), FELT(), v=44, name='felt')
P(s, 'tor', (0, 0, .98), (1.55, .11), LEATHER(), v=44, mv=10, name='rail')
P(s, 'tor', (0, 0, 1.0), (1.2, .014), GOLD(), v=44, mv=6, name='feltline')
P(s, 'cyl', (0, 0, .46), (.2, .9), mat('woodd', '#2a1218', .5), v=18, name='stem')
P(s, 'cyl', (0, 0, .06), (.62, .12), GOLD(), v=24, name='foot')
for k in range(6):
    a = k / 6 * 2 * math.pi + math.pi / 6; x, y = math.sin(a) * 2.15, math.cos(a) * 2.15
    P(s, 'cyl', (x, y, .5), (.34, .12), LEATHER(), v=20, name='seat')
    P(s, 'cyl', (x, y, .25), (.045, .5), GOLD(), v=8, name='seatleg')
    P(s, 'cube', (x + math.sin(a) * .3, y + math.cos(a) * .3, .85), (.62, .09, .5), LEATHER(), rot=-a, name='seatback')
cols = ['#d83333', '#22aa66', '#3366cc', '#222222', '#eeeeee']
for k in range(9):
    a = k / 9 * 2 * math.pi; rr = .35 + (k % 3) * .35
    for j in range(2 + k % 4):
        P(s, 'cyl', (math.sin(a) * rr, math.cos(a) * rr, 1.03 + j * .036), (.09, .034), mat('chip' + str(k % 5), cols[k % 5], .4), v=14, name='chip')
for k in range(5):
    P(s, 'cube', (-.5 + k * .25, 0, 1.012), (.2, .28, .006), mat('card', '#f4efe0', .6), rot=(k - 2) * .1, name='card')
P(s, 'cyl', (.9, -.5, 1.02), (.1, .02), GOLD(), v=18, name='dealerbtn')
# đèn chùm (cố định, thuộc khu Poker để ngửa lên nhìn)
bulb = mat('bulb', '#fff1c8', .3, emit=18, emit_color='#ffd88a')
P(s, 'tor', (0, 0, 4.7), (.9, .06), GOLD(), v=40, mv=8, name='chand1')
P(s, 'tor', (0, 0, 4.45), (.5, .05), GOLD(), v=32, mv=8, name='chand2')
P(s, 'cyl', (0, 0, 5.4), (.03, 1.4), GOLD(), v=8, name='chandrod')
for k in range(12):
    a = k / 12 * 2 * math.pi; P(s, 'sph', (math.sin(a) * .9, math.cos(a) * .9, 4.75), (.07, .07, .07), bulb, v=10, rc=6, name='bulb')
for k in range(8):
    a = k / 8 * 2 * math.pi; P(s, 'cone', (math.sin(a) * .5, math.cos(a) * .5, 4.2), (.05, .3), mat('crystal', '#e8f4ff', .1, emit=3), v=6, rx=math.pi, name='crystal')
# --- 1 REEF (bể trụ: đáy, nắp, cát, đá, san hô; kính vẽ bằng web) ---
s = ST[1]
P(s, 'cyl', (0, 0, .17), (1.1, .35), GOLD(), v=32, name='base')
P(s, 'cyl', (0, 0, .4), (.9, .1), mat('sand', '#c9b27a', 1), v=32, name='sand')
P(s, 'cyl', (0, 0, 2.95), (1.0, .18), GOLD(), v=32, name='cap')
P(s, 'cyl', (0, 0, 3.1), (.55, .1), GOLD(), v=24, name='cap2')
for k, (x, y, sc) in enumerate(((.3, .2, .3), (-.4, -.1, .25), (.1, -.45, .22))):
    P(s, 'sph', (x, y, .5), (sc, sc, sc * .8), mat('rock', '#4a5560', .9), v=8, rc=6, name='rock')
for k in range(5):
    a = k * 1.3; P(s, 'cone', (math.sin(a) * .5, math.cos(a) * .45, .85), (.07, .8), mat('coral' + str(k % 2), ['#ff6a55', '#ff9a40'][k % 2], .6, emit=.3), v=6, name='coral')
for k in range(3):
    P(s, 'cube', (math.sin(k * 2.1) * .6, math.cos(k * 2.1) * .6, 1.1), (.05, .02, 1.3), mat('weed', '#2a9a4a', .7, emit=.2), name='weed')
# --- 2 BLOCKS (máy arcade; màn hình là web) ---
s = ST[2]
P(s, 'cube', (0, 0, 1.15), (1.25, .95, 2.3), mat('cab', '#2a1050', .45), name='cab')
P(s, 'cube', (0, 0, 2.38), (1.38, 1.08, .16), GOLD(), name='top')
P(s, 'cube', (0, .1, 2.15), (1.0, .8, .28), mat('marquee', '#a050ff', .4, emit=3.2), name='marquee')
P(s, 'cube', (0, -.5, .78), (1.0, .5, .12), mat('panel', '#3a1a66', .5), name='ctrlpanel')
for k in range(3): P(s, 'cyl', (-.25 + k * .25, -.55, .86), (.06, .05), mat('btn' + str(k), ['#ee3333', '#ffbb33', '#33bbee'][k], .35, emit=.6), v=14, name='btn')
P(s, 'cyl', (-.4, -.5, .92), (.025, .16), mat('stick', '#222222', .4), v=8, name='stick'); P(s, 'sph', (-.4, -.5, 1.02), (.06, .06, .06), mat('knob', '#ee3333', .3), v=10, rc=8, name='knob')
P(s, 'cube', (0, -.5, .06), (1.2, .9, .12), GOLD(), name='plinth')
P(s, 'cyl', (.95, -.9, .3), (.28, .06), LEATHER(), v=18, name='stool'); P(s, 'cyl', (.95, -.9, .15), (.04, .3), GOLD(), v=8, name='stoolleg')
# --- 3 CỔNG XOÁY (đĩa xoáy là web) ---
s = ST[3]
P(s, 'tor', (0, 0, 1.5), (1.25, .16), GOLD(), v=48, mv=12, rx=math.pi / 2, name='ring')
P(s, 'cube', (-1.5, 0, .15), (.55, .55, .3), mat('stone', '#4a3a40', .8), name='pedL'); P(s, 'cube', (1.5, 0, .15), (.55, .55, .3), mat('stone', '#4a3a40', .8), name='pedR')
P(s, 'cube', (-1.5, 0, 1.0), (.3, .3, 1.4), mat('stone', '#4a3a40', .8), name='postL'); P(s, 'cube', (1.5, 0, 1.0), (.3, .3, 1.4), mat('stone', '#4a3a40', .8), name='postR')
for sx in (-1.5, 1.5): P(s, 'sph', (sx, 0, 1.85), (.2, .2, .2), mat('orb', '#6fd8ff', .2, emit=5), v=12, rc=8, name='orb')
P(s, 'cube', (0, .06, .02), (2.6, .5, .04), mat('stone', '#4a3a40', .8), name='step')
# --- 4 KÉT VÀNG ---
s = ST[4]
P(s, 'cube', (0, 0, .85), (1.5, 1.1, 1.7), mat('safe', '#9a7a2a', .4, emit=.12), name='safe')
P(s, 'cube', (0, .56, .85), (1.4, .05, 1.6), mat('safedoor', '#c9a040', .35, emit=.12), name='door')
P(s, 'tor', (0, -.6, 1.0), (.42, .05), GOLD(), v=28, mv=8, rx=math.pi / 2, name='wheel')
P(s, 'cyl', (0, -.62, 1.0), (.09, .14), mat('hub', '#222222', .4), v=12, rx=math.pi / 2, name='hub')
for k in range(4):
    P(s, 'cube', (0, -.6, 1.0), (.8, .04, .05), GOLD(), rot=0, ry=k * math.pi / 4, name='spoke')
for k in range(8):
    P(s, 'cube', (1.15 + (k % 2) * .05, -.1 + (k // 2) * .27, .05 + (k // 4) * .08), (.2, .08, .08), GOLD(), name='bar')
for k in range(6):
    P(s, 'cyl', (-1.2 + (k % 3) * .14, -.2 + (k // 3) * .16, .02 + (k % 2) * .03), (.1, .03), GOLD(), v=14, name='coin')
# --- 5 BẢNG ĐIỂM DANH (mặt bảng là web) ---
s = ST[5]
P(s, 'cube', (0, 0, 1.7), (2.1, .1, 1.6), GOLD(), name='frame')
P(s, 'cube', (0, -.04, 1.7), (1.95, .04, 1.46), mat('boardback', '#1b0d16', .6), name='boardback')
P(s, 'cube', (-.7, 0, .5), (.1, .1, 1.0), GOLD(), name='legL'); P(s, 'cube', (.7, 0, .5), (.1, .1, 1.0), GOLD(), name='legR')
P(s, 'cube', (0, 0, .03), (1.8, .5, .06), GOLD(), name='basebar')
for k in range(3): P(s, 'cyl', (-.7 + k * .7, -.3, .03), (.12, .05), mat('gift' + str(k), ['#c33', '#3a6', '#36c'][k], .5), v=14, name='orn')
# --- 6 SOFA ---
s = ST[6]
sofa = mat('sofa', '#7a1f3d', .9, noise=.2)
P(s, 'cube', (0, 0, .3), (2.4, .95, .5), sofa, name='seat'); P(s, 'cube', (0, .42, .85), (2.4, .28, .75), sofa, name='back')
P(s, 'cube', (-1.15, 0, .6), (.28, .95, .7), sofa, name='armL'); P(s, 'cube', (1.15, 0, .6), (.28, .95, .7), sofa, name='armR')
for k in range(2): P(s, 'cube', (-.5 + k * 1.0, -.05, .66), (.9, .8, .12), mat('cush', '#a02a50', .9), name='cushion')
P(s, 'cyl', (1.95, -.4, .55), (.4, .06), GOLD(), v=22, name='tbl'); P(s, 'cyl', (1.95, -.4, .27), (.05, .55), GOLD(), v=8, name='tblleg')
P(s, 'cyl', (-1.9, .1, .9), (.2, .03), GOLD(), v=14, name='lampbase'); P(s, 'cyl', (-1.9, .1, 1.0), (.03, 1.1), GOLD(), v=8, name='lamppole')
P(s, 'sph', (-1.9, .1, 1.7), (.22, .22, .22), mat('lampbulb', '#ffe0a0', .3, emit=14), v=14, rc=8, name='lamp')
# bục tròn dưới mỗi khu
for st in ST[1:]:
    P(st, 'cyl', (0, 0, .015), (2.0, .03), mat('plat', '#3a1620', .35, noise=.2), v=40, name='platform')
    P(st, 'tor', (0, 0, .03), (2.0, .03), GOLD(), v=40, mv=6, name='platedge')

# ===================== ĐÈN =====================
def light(kind, loc, power, color, **kw):
    ld = bpy.data.lights.new('L', kind); ld.energy = power; ld.color = color[:3]
    if kind == 'AREA': ld.shape = kw.get('shape', 'RECTANGLE'); ld.size = kw.get('size', 1); ld.size_y = kw.get('size_y', ld.size)
    if kind == 'SPOT': ld.spot_size = kw.get('spot', 1.0); ld.spot_blend = .5
    if kind == 'POINT': ld.shadow_soft_size = kw.get('soft', .2)
    o = bpy.data.objects.new('L', ld); o.location = loc; o.rotation_euler = kw.get('rot', (0, 0, 0)); bpy.context.collection.objects.link(o); return o
w = bpy.data.worlds.new('W'); scene.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (.05, .02, .03, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .6
ACC = ['#ffdca0', '#6fd8ff', '#b080ff', '#5fb8ff', '#ffc860', '#ffd8a0', '#ff90b0']
for i in range(N):                            # đèn nhấn màu cho từng khu + đèn rọi nền tường
    st = ST[i]; col = lin(ACC[i])
    x, y, z = st.w(0, -1.8, 3.4); light('AREA', (x, y, z), 900 if i else 1400, col, size=2.4, size_y=1.6, rot=(math.radians(35), 0, st.th))
    x, y, z = st.w(0, 2.4, 2.6); light('POINT', (x, y, z), 500, col, soft=.5)
    x, y, z = st.w(0, 2.6, 3.0); light('SPOT', (x, y, z), 1100, col, spot=1.2, rot=(math.radians(100), 0, st.th))
light('POINT', (ST[0].px, ST[0].py, 4.6), 1800, lin('#ffe2a8'), soft=.5)              # đèn chùm
light('SPOT', (ST[0].px, ST[0].py, 5.6), 2600, lin('#ffe2a8'), spot=.9, rot=(0, 0, 0))   # rọi xuống bàn
light('AREA', (0, 0, H + 6.5), 2800, lin('#ffd8a0'), shape='DISK', size=3.2)               # ánh sáng từ lỗ vòm
light('POINT', (0, 0, 3.2), 600, lin('#ffd0a0'), soft=1.0)                                  # ánh sáng nền giữa phòng

# ===================== GỘP + UNWRAP + NƯỚNG =====================
bpy.ops.object.select_all(action='DESELECT')
shell_o = join(shell, 'shell'); dome_o = join(dome, 'dome')
prop_objs = []
for i, st in enumerate(ST):
    parts = [o for (s2, o) in props if s2 is st]; prop_objs.append(join(parts, ['poker', 'reef', 'blocks', 'runner', 'vault', 'daily', 'friends'][i]))

def unwrap(objs, margin):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
        while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])
        if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=margin, correct_aspect=True, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')

GROUPS = [('shell', [shell_o], 2048, .003), ('dome', [dome_o], 1024, .004), ('props', prop_objs, 2048, .004)]
scene.render.engine = 'CYCLES'
cy = scene.cycles; cy.samples = SAMPLES; cy.use_denoising = True
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'OPTIX'
    cy.device = 'GPU'
except Exception as e: print('GPU lỗi, dùng CPU:', e); cy.device = 'CPU'
bk = scene.render.bake; bk.use_pass_direct = True; bk.use_pass_indirect = True; bk.use_pass_color = True; bk.margin = 6
try: bk.use_pass_emit = True
except Exception: pass
cy.bake_type = 'COMBINED'
for name, objs, size, margin in GROUPS:
    unwrap(objs, margin)
    img = bpy.data.images.new('bake_' + name, size, size, alpha=False); img.colorspace_settings.name = 'sRGB'
    for o in objs:
        for slot in o.material_slots:
            nt = slot.material.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n; n.select = True
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    print('NƯỚNG', name, size, 'mẫu', SAMPLES, flush=True)
    bpy.ops.object.bake(type='COMBINED', margin=6, use_clear=True)
    img.filepath_raw = os.path.join(OUT, 'bake_%s.png' % name); img.file_format = 'PNG'; img.save()

# ===================== XUẤT GLB =====================
bpy.ops.object.select_all(action='DESELECT')
for o in [shell_o, dome_o] + prop_objs: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'room.glb'), export_format='GLB', use_selection=True, export_apply=True,
                          export_materials='NONE', export_normals=False, export_yup=True, export_texcoords=True, export_cameras=False, export_lights=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('tools/blender/room.blend'))
print('XONG', OUT)
