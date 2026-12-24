"""Rút gọn phòng 3D cho sảnh LUMA CARD: chỉ giữ khối vỏ (shell), bỏ sẵn các tam giác mà card/sanh/phong.js bỏ lúc chạy, lượng tử hóa còn 16 bit.
Chạy ở gốc dự án: python tools/gon_phong_card.py  (đọc chung/sanh3d/room/room.glb, ghi card/sanh/vo.glb). Đổi room.glb hoặc CAY, chỗ bàn Hold'em trong phong.js/sanh.js thì chạy lại."""
import json, struct
import numpy as np
d = open('chung/sanh3d/room/room.glb', 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20+n]); b = d[20+n+8:]
def doc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5123: 'u2', 5125: 'u4', 5126: 'f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(b, '<'+t, a['count']*k, v.get('byteOffset', 0)+a.get('byteOffset', 0)).reshape(-1, k)
m = j['meshes'][next(x for x in j['nodes'] if x['name'].startswith('shell'))['mesh']]['primitives'][0]
p, uv, ix = doc(m['attributes']['POSITION']).astype('f8'), doc(m['attributes']['TEXCOORD_0']).astype('f8'), doc(m['indices']).reshape(-1, 3)
CAY = [[-3.35, -.2], [3.35, -.2], [-3.2, -3.4], [3.3, -3.4], [-3.3, -8.3], [3.3, -8.3], [-2.95, 4.35]]
bo = [(x, z, .62, 0, 2.1) for x, z in CAY] + [(-2.3, -8, .42, 0, 1.75), (2.3, -8, .42, 0, 1.75), (0, -2.0, 1.05, 3.5, 4.8)]
loai = p[:, 1] <= .13
for x, z, r, y0, y1 in bo: loai |= (abs(p[:, 0]) < 3.78) & (p[:, 1] >= y0) & (p[:, 1] <= y1) & (np.hypot(p[:, 0]-x, p[:, 2]-z) < r)
giu = ix[~loai[ix].all(1)]; dung, moi = np.unique(giu, return_inverse=True); p, uv = p[dung], uv[dung]; moi = moi.reshape(-1).astype('u4')
lo, co = p.min(0), (p.max(0)-p.min(0)).max(); assert uv.min() >= -1e-6 and uv.max() <= 1+1e-6
P = np.zeros((len(p), 4), 'u2'); P[:, :3] = np.round((p-lo)/co*65535); U = np.round(np.clip(uv, 0, 1)*65535).astype('u2'); I = moi.astype('u2' if len(p) < 65536 else 'u4')
ra, bv = b'', []
for x, st, tg in ((P, 8, 34962), (U, 4, 34962), (I, 0, 34963)):
    t = x.tobytes(); bv.append({'buffer': 0, 'byteOffset': len(ra), 'byteLength': len(t), 'target': tg, **({'byteStride': st} if st else {})}); ra += t + b'\0'*(-len(t) % 4)
g = {'asset': {'version': '2.0'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': [0]}],
  'nodes': [{'name': 'shell', 'mesh': 0, 'translation': lo.tolist(), 'scale': [co]*3}], 'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'TEXCOORD_0': 1}, 'indices': 2}]}],
  'accessors': [{'bufferView': 0, 'componentType': 5123, 'normalized': True, 'count': len(p), 'type': 'VEC3', 'min': [0, 0, 0], 'max': P[:, :3].max(0).tolist()}, {'bufferView': 1, 'componentType': 5123, 'normalized': True, 'count': len(p), 'type': 'VEC2'},
    {'bufferView': 2, 'componentType': 5123 if I.dtype == 'u2' else 5125, 'count': len(I), 'type': 'SCALAR'}], 'bufferViews': bv, 'buffers': [{'byteLength': len(ra)}]}
h = json.dumps(g, separators=(',', ':')).encode(); h += b' '*(-len(h) % 4)
open('card/sanh/vo.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(h)+len(ra)) + struct.pack('<I4s', len(h), b'JSON') + h + struct.pack('<I4s', len(ra), b'BIN\0') + ra)
print(f'tam giác {len(ix)} → {len(giu)}, đỉnh {len(dung)}, {len(d)//1024} KB → {(28+len(h)+len(ra))//1024} KB')
