# Nướng sáng đoạn đường LUMA SWIM bằng Cycles: ánh nắng xiên xuống nước + bóng đổ của sỏi + hai bờ dốc.
#   blender.exe -b --factory-startup -P tools/blender/build_road.py   (thêm  -- quick  để nướng nhanh)
# Ra: swim/models/road.glb (mặt đường có UV + sỏi tô màu đỉnh), swim/img/road_bake.png (đổi sang webp bằng tools/road_texture.py)
# Đoạn đường dài ROAD_L theo Y, nối liền với đoạn kế: lúc nướng có thêm 2 bản sao ở ±ROAD_L để ánh sáng/bóng đổ liền mạch ở mép.
import bpy, bmesh, math, os, random, sys
from mathutils import Matrix, Euler
QUICK = 'quick' in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__))
OUTM = os.path.abspath(os.path.join(HERE, '..', '..', 'swim', 'models')); OUTI = os.path.abspath(os.path.join(HERE, '..', '..', 'swim', 'img'))
os.makedirs(OUTM, exist_ok=True); os.makedirs(OUTI, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
rnd = random.Random(11)
def hexc(h): return ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)
def T(t=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1)):
    return Matrix.Translation(t) @ Euler(r).to_matrix().to_4x4() @ Matrix.Diagonal((s[0], s[1], s[2], 1))
ROAD_L, ROAD_W = 12.0, 16.0
def road_h(x, y):
    ay = abs(x)
    ripple = .025 * math.sin(math.tau * 2 * y / ROAD_L + x * .9) + (.035 * math.sin(math.tau * 3 * y / ROAD_L + 1.7 + x * .5)) * min(1, max(0, ay - 2.2))
    return ripple + (max(0, ay - 2.8) ** 1.5) * .045
def hsh(i, j): return (math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1

# ---------- mặt đường: lưới, màu đỉnh, UV nhìn từ trên xuống ----------
bm = bmesh.new(); col = bm.loops.layers.color.new('Col'); uvl = bm.loops.layers.uv.new('UVMap')
XS = [-8 + .8 * i for i in range(21)]; NY = 12; vg = {}; vc = {}
for iy in range(NY + 1):
    y = -ROAD_L / 2 + ROAD_L * iy / NY
    for ix, x in enumerate(XS):
        vg[(ix, iy)] = bm.verts.new((x, y, road_h(x, y)))
        ay = abs(x); base = hexc(0xd9c48c) if ay < 2.6 else hexc(0xb59f6e)
        sh = .93 + .1 * hsh(ix, iy % NY) - min(.3, max(0, ay - 3.0) * .07)
        vc[(ix, iy)] = tuple(min(1, c * sh) for c in base)
for iy in range(NY):
    for ix in range(len(XS) - 1):
        ks = [(ix, iy), (ix + 1, iy), (ix + 1, iy + 1), (ix, iy + 1)]
        f = bm.faces.new([vg[k] for k in ks]); f.smooth = False
        for l, k in zip(f.loops, ks):
            c = vc[k]; l[col] = (c[0], c[1], c[2], 1)
            x, y, _ = l.vert.co; l[uvl].uv = ((x + ROAD_W / 2) / ROAD_W, (y + ROAD_L / 2) / ROAD_L)
me = bpy.data.meshes.new('road_ground'); bm.to_mesh(me); bm.free()
ground = bpy.data.objects.new('road_ground', me); sc.collection.objects.link(ground)

# ---------- sỏi, vỏ sò (hình riêng, tô màu đỉnh) ----------
pb = bmesh.new(); pcol = pb.loops.layers.color.new('Col')
for i in range(34):
    ax = rnd.choice([-1, 1]) * (rnd.uniform(1.9, 7.6) if rnd.random() < .85 else rnd.uniform(.4, 1.9)); y = rnd.uniform(-ROAD_L / 2 + .3, ROAD_L / 2 - .3)
    rr = rnd.uniform(.06, .22) if abs(ax) < 2.6 else rnd.uniform(.12, .4)
    c = rnd.choice([hexc(0x8d8272), hexc(0x9c8f78), hexc(0x77706a), hexc(0xcfc2a2), hexc(0xe9b9a0)])
    res = bmesh.ops.create_icosphere(pb, subdivisions=0, radius=rr)
    bmesh.ops.transform(pb, matrix=T((ax, y, road_h(ax, y) + rr * .25), (rnd.uniform(0, 1), rnd.uniform(0, 1), rnd.uniform(0, 6)), (1, rnd.uniform(.8, 1.3), .55)), verts=res['verts'])
    for v in res['verts']:
        for f in v.link_faces:
            f.smooth = False
            for l in f.loops:
                if l.vert is v: l[pcol] = (min(1, c[0] * (.8 + .4 * (v.co.z - (road_h(ax, y))) / rr)), min(1, c[1] * (.8 + .4 * (v.co.z - road_h(ax, y)) / rr)), min(1, c[2] * (.8 + .4 * (v.co.z - road_h(ax, y)) / rr)), 1)
pme = bpy.data.meshes.new('road_pebbles'); pb.to_mesh(pme); pb.free()
pebbles = bpy.data.objects.new('road_pebbles', pme); sc.collection.objects.link(pebbles)

# ---------- vật liệu nướng: màu cát đỉnh + vạch phân làn nét đứt (tính theo tọa độ) ----------
def build_mat(name, img=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = 1
    ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], bs.inputs['Base Color']); nt.links.new(bs.outputs['BSDF'], out.inputs['Surface'])
    return m, nt, bs, ca
gm, nt, bs, ca = build_mat('ground')
pos = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(pos.outputs['Position'], sep.inputs['Vector'])
def M(op, a=None, b=None, av=None, bv=None):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op
    if a is not None: nt.links.new(a, n.inputs[0])
    elif av is not None: n.inputs[0].default_value = av
    if b is not None: nt.links.new(b, n.inputs[1])
    elif bv is not None: n.inputs[1].default_value = bv
    return n.outputs[0]
ax_ = M('ABSOLUTE', sep.outputs['X']); dx = M('ABSOLUTE', M('SUBTRACT', ax_, bv=.85)); mx = M('LESS_THAN', dx, bv=.045)
wy = M('MODULO', M('ADD', sep.outputs['Y'], bv=12.95), bv=4.0); my = M('LESS_THAN', wy, bv=1.5)
mask = M('MULTIPLY', mx, my)
mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs['B'].default_value = (.84, .78, .6, 1)
nt.links.new(mask, mix.inputs['Factor']); nt.links.new(ca.outputs['Color'], mix.inputs['A']); nt.links.new(mix.outputs['Result'], bs.inputs['Base Color'])
ground.data.materials.append(gm)
pm, pnt, pbs, pca = build_mat('peb'); pebbles.data.materials.append(pm)

# ---------- bản sao ±ROAD_L để bóng/ánh sáng liền mạch ----------
for k in (-1, 1):
    for src in (ground, pebbles):
        o = bpy.data.objects.new(src.name + '_ctx', src.data); o.location = (0, k * ROAD_L, 0); sc.collection.objects.link(o)

# ---------- ánh sáng dưới nước: nắng xiên ấm + trời nước xanh ----------
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 2.6; sun.color = (1.0, .97, .88); sun.angle = math.radians(6)
so = bpy.data.objects.new('sun', sun); so.rotation_euler = (math.radians(32), math.radians(8), math.radians(-24)); sc.collection.objects.link(so)
w_ = bpy.data.worlds.new('w'); w_.use_nodes = True
w_.node_tree.nodes['Background'].inputs['Color'].default_value = (.26, .56, .82, 1); w_.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0; sc.world = w_
sc.render.engine = 'CYCLES'; sc.cycles.device = 'GPU'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = True
except Exception as e: print('GPU?', e)
sc.cycles.samples = 32 if QUICK else 256; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'Standard'

# ---------- nướng chỉ mặt đường ----------
W, H = (1024, 768) if "sd" in sys.argv else (2048, 1536)      # mặc định HD; thêm  -- sd  để nướng bản 1024
img = bpy.data.images.new('road_bake', W, H)
tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = img; nt.nodes.active = tn
bpy.ops.object.select_all(action='DESELECT'); ground.select_set(True); bpy.context.view_layer.objects.active = ground
sc.render.bake.margin = 10
bpy.ops.object.bake(type='COMBINED')
img.filepath_raw = os.path.join(OUTI, 'road_bake.png'); img.file_format = 'PNG'; img.save(); print('đã nướng road_bake.png')

# ---------- xuất GLB: mặt đường (UV) + sỏi (màu đỉnh), bỏ bản sao ----------
for o in [o for o in sc.objects if o.name.endswith('_ctx')]: bpy.data.objects.remove(o)
ground.data.materials.clear(); pebbles.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT'); ground.select_set(True); pebbles.select_set(True)
kw = dict(filepath=os.path.join(OUTM, 'road.glb'), use_selection=True, export_format='GLB', export_materials='NONE', export_normals=True, export_yup=True)
try: bpy.ops.export_scene.gltf(export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, **kw)
except TypeError: bpy.ops.export_scene.gltf(**kw)
print('XONG', len(ground.data.polygons), len(pebbles.data.polygons))
