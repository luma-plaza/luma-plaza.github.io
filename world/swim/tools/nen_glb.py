# Nén models/the-gioi.glb: vị trí về int16, pháp tuyến về int8 (KHR_mesh_quantization); màu giữ 16 bit vì vùng hang rất tối.
# Chạy sau tools/blender/build_swim2.py:  python swim/tools/nen_glb.py     hoặc thêm tên tệp khác: bien-sau.glb     (chạy lại trên tệp đã nén thì không làm gì)
import json, os, struct, sys
import numpy as np
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models', sys.argv[1] if len(sys.argv) > 1 else 'the-gioi.glb')
b = open(P, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[20 + n + 8:]
if 'KHR_mesh_quantization' in j.get('extensionsUsed', []): print('Đã nén rồi'); raise SystemExit
KIEU = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: 'u1'}; SO = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def doc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; assert 'byteStride' not in v and 'sparse' not in a
    k = SO[a['type']]; return np.frombuffer(B, KIEU[a['componentType']], a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
ra, views, accs = bytearray(), [], []
def them(d, ct, typ, dich, norm=False, buoc=None, mm=None):
    while len(ra) % 4: ra.append(0)
    v = {'buffer': 0, 'byteOffset': len(ra), 'byteLength': d.nbytes, 'target': dich}
    if buoc: v['byteStride'] = buoc
    ra.extend(d.tobytes()); views.append(v); a = {'bufferView': len(views) - 1, 'componentType': ct, 'count': len(d), 'type': typ}
    if norm: a['normalized'] = True
    if mm: a['min'], a['max'] = mm
    accs.append(a); return len(accs) - 1
nut = {o['mesh']: o for o in j['nodes'] if 'mesh' in o}; saimax = 0
for mi, m in enumerate(j['meshes']):
    assert len(m['primitives']) == 1; p = m['primitives'][0]; A = p['attributes']; o = nut[mi]; assert not any(k in o for k in ('scale', 'translation', 'rotation', 'matrix'))
    v = doc(A['POSITION']).astype('f8'); tam = (v.max(0) + v.min(0)) / 2; s = float(np.abs(v - tam).max()); q = np.zeros((len(v), 4), '<i2'); q[:, :3] = np.round((v - tam) / s * 32767)
    saimax = max(saimax, float(np.abs(q[:, :3] / 32767 * s + tam - v).max())); nn = np.zeros((len(v), 4), 'i1'); nn[:, :3] = np.round(np.clip(doc(A['NORMAL']), -1, 1) * 127)
    N = {'POSITION': them(q, 5122, 'VEC3', 34962, True, 8, [q[:, :3].min(0).tolist(), q[:, :3].max(0).tolist()]), 'NORMAL': them(nn, 5120, 'VEC3', 34962, True, 4), 'COLOR_0': them(doc(A['COLOR_0']), 5123, 'VEC4', 34962, True)}
    if 'TEXCOORD_0' in A: N['TEXCOORD_0'] = them(doc(A['TEXCOORD_0']), 5126, 'VEC2', 34962)
    ix = doc(p['indices']); p['indices'] = them(ix, j['accessors'][p['indices']]['componentType'], 'SCALAR', 34963); p['attributes'] = N
    o['scale'] = [s] * 3; o['translation'] = tam.tolist()
while len(ra) % 4: ra.append(0)
j.update(bufferViews=views, accessors=accs, buffers=[{'byteLength': len(ra)}], extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'])
J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
open(P, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(ra)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(ra), b'BIN\0') + ra)
print('%d KB -> %d KB, sai lệch lớn nhất %.5f m' % (len(b) // 1024, os.path.getsize(P) // 1024, saimax))
