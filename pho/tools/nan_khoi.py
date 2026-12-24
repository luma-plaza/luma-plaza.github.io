"""PHỐ LUMA — xưởng nặn nhân vật: hình viết bằng công thức khoảng cách (khối mềm), chạy trong Blender (numpy + openvdb).
Quy ước: mét, y hướng lên, mặt nhìn về -z, tay phải ở x dương. Mỗi món = nhiều mảng, mỗi mảng một ô màu nên mép màu sắc nét."""
import bpy, json, os, struct, numpy as np, openvdb as vdb
F = np.float32
XUONG = [('hong', None, 0, .60, 0), ('lung', 'hong', 0, .70, 0), ('nguc', 'lung', 0, .82, 0), ('dau', 'nguc', 0, 1.03, .005),
  ('vaiT', 'nguc', -.140, .938, 0), ('khuT', 'vaiT', -.212, .775, 0), ('tayT', 'khuT', -.281, .622, 0), ('vaiP', 'nguc', .140, .938, 0), ('khuP', 'vaiP', .212, .775, 0), ('tayP', 'khuP', .281, .622, 0),
  ('duiT', 'hong', -.068, .575, 0), ('goiT', 'duiT', -.074, .335, 0), ('chanT', 'goiT', -.078, .08, .008), ('duiP', 'hong', .068, .575, 0), ('goiP', 'duiP', .074, .335, 0), ('chanP', 'goiP', .078, .08, .008)]
SO = {x[0]: i for i, x in enumerate(XUONG)}; VT = {x[0]: np.array(x[2:], F) for x in XUONG}
SLOT = ['da', 'toc', 'chinh', 'phu', 'nhan', 'quan', 'giay', 'trang', 'den', 'vang', 'dau', 'toc2', 'chinh2', 'quan2', 'giay2']
V = lambda *a: np.array(a, F)
def ha(y): return np.where(y < .08, y, np.where(y < .56, .08 + (y - .08) * CHAN, y + .48 * (CHAN - 1)))
CHAN, DAU, CO = 1.13, .82, 1.045                      # tỉ lệ xuất ra: chân dài thêm, đầu thu quanh cổ (khoảng bốn đầu rưỡi, dáng thanh niên). Trùng với nguoi.js
def thu_dau(P): k = 1 + (DAU - 1) * muot(.97, 1.07, P[:, 1]); P[:, 0] *= k; P[:, 2] *= k; P[:, 1] = np.where(P[:, 1] > CO, CO + (P[:, 1] - CO) * DAU, P[:, 1])
dai = lambda v: np.sqrt(np.einsum('ij,ij->i', v, v))
def muot(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hop(a, b, k=0):                                  # gộp mềm
    if k <= 0: return np.minimum(a, b)
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def giao(a, b, k=.004): return -hop(-a, -b, k)
def tru(a, b, k=.004): return giao(a, -b, k)
def doi(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q      # đối xứng hai bên
def cau(p, c, r):                                    # bầu dục
    r = np.broadcast_to(np.asarray(r, F), (3,)); q = p - V(*c); a = dai(q / r); return np.where(a < 1e-4, -r.min(), a * (a - 1) / np.maximum(dai(q / (r * r)), 1e-6))
def quay(p, c, x=0, y=0, z=0):                       # xoay quanh c (độ), trả toạ độ riêng của khối
    q = p - V(*c)
    for t, (i, j) in ((z, (0, 1)), (y, (2, 0)), (x, (1, 2))):
        if t: a = np.radians(-t); u, v = q[:, i].copy(), q[:, j].copy(); q[:, i] = u * np.cos(a) - v * np.sin(a); q[:, j] = u * np.sin(a) + v * np.cos(a)
    return q
def khoi(q, b, r): d = np.abs(q) - (V(*b) - r); return dai(np.maximum(d, 0)) + np.minimum(d.max(1), 0) - r
def non(p, a, b, ra, rb):
    a, b = V(*a), V(*b); ba = b - a; h = np.clip((p - a) @ ba / max(ba @ ba, 1e-9), 0, 1); return dai(p - a - h[:, None] * ba) - (ra + (rb - ra) * h)
def cong(ds, n=6):                                   # đường cong mềm qua các điểm (x, y, z, bán kính)
    d = np.array(ds, F); 
    if len(d) < 3: return d
    e = np.vstack([2 * d[0] - d[1], d, 2 * d[-1] - d[-2]]); ra = []
    for i in range(1, len(e) - 2):
        a, b, c, g = e[i - 1:i + 3]
        for t in np.arange(n) / n: ra.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - g) * t * t + (3 * b - a - 3 * c + g) * t ** 3))
    return np.array(ra + [d[-1]], F)
def day(p, ds, n=6, det=None, xa=.06):               # ống mềm; det = (tâm, tỉ lệ): ép dẹt theo hướng ra xa tâm; ngoài vùng lân cận trả về xa
    d = cong(ds, n); r = d[:, 3].max(); lo, hi = d[:, :3].min(0) - r - xa * .6, d[:, :3].max(0) + r + xa * .6; m = ((p > lo) & (p < hi)).all(1); ra = np.full(len(p), xa, F)
    if not m.any(): return ra
    q = p[m]; best = np.full(len(q), 9, F)
    for a, b in zip(d[:-1], d[1:]):
        ba = b[:3] - a[:3]; h = np.clip((q - a[:3]) @ ba / max(ba @ ba, 1e-9), 0, 1); v = q - a[:3] - h[:, None] * ba
        if det is not None: u = a[:3] - V(*det[0]); u = u / np.linalg.norm(u); v = v + np.outer(v @ u, u) * (1 / det[1] - 1)
        best = np.minimum(best, dai(v) - np.maximum(a[3] + (b[3] - a[3]) * h, .001))
    ra[m] = np.minimum(best, xa); return ra
def mat_z(f, x, y, z0=-.4, z1=.05):                  # mặt trước của khối tại (x, y)
    z = np.linspace(z0, z1, 700, dtype=F); d = f(np.column_stack([np.full(700, x, F), np.full(700, y, F), z])); i = np.argmax(d < 0); return float(z[i])

# ---------------------------------------------------------------- xương → trọng số
def _doan(p, a, b): return non(p, VT[a], VT[b], 0, 0)
def w_than(p, tay=True, chan=.0):
    n = len(p); W = np.zeros((n, len(XUONG)), F); y = p[:, 1]; a = muot(.63, .73, y); b = muot(.76, .87, y); W[:, SO['hong']] = 1 - a; W[:, SO['lung']] = a * (1 - b); W[:, SO['nguc']] = b
    if chan:
        k = (1 - muot(.50, .62, y)) * chan; r = muot(-.03, .03, p[:, 0]); W *= (1 - k)[:, None]; W[:, SO['duiP']] += k * r; W[:, SO['duiT']] += k * (1 - r)
    if tay:
        for s, S in ((-1, 'T'), (1, 'P')):
            q = p * V(s, 1, 1); d = np.minimum(_doan(q, 'vaiP', 'khuP'), _doan(q, 'khuP', 'tayP')); t = dai((q - V(0, 0, 0)) * V(1, 0, .9)) - .115
            u = VT['khuP'] - VT['vaiP']; u = u / np.linalg.norm(u); s1 = (q - VT['vaiP']) @ u
            k = muot(-.035, .055, s1) * muot(-.045, .02, t - d + .045); e = muot(-.045, .045, (q - VT['khuP']) @ u); W *= (1 - k)[:, None]; W[:, SO['vai' + S]] += k * (1 - e); W[:, SO['khu' + S]] += k * e
    return W
def w_chan(p):
    W = np.zeros((len(p), len(XUONG)), F); y = p[:, 1]; r = muot(-.012, .012, p[:, 0]); h = muot(.53, .64, y); g = muot(.29, .38, y); W[:, SO['hong']] = h
    for S, k in (('T', 1 - r), ('P', r)): W[:, SO['dui' + S]] = (1 - h) * g * k; W[:, SO['goi' + S]] = (1 - h) * (1 - g) * k
    return W
def w_vay(p, tu=.62, den=.30):
    W = np.zeros((len(p), len(XUONG)), F); y = p[:, 1]; k = np.minimum(1 - muot(den, tu, y), .85); r = muot(-.10, .10, p[:, 0]); T = w_than(p, False); W = T * (1 - k)[:, None]; W[:, SO['duiP']] += k * r; W[:, SO['duiT']] += k * (1 - r); return W
def w_mot(t):
    def f(p): W = np.zeros((len(p), len(XUONG)), F); W[:, SO[t]] = 1; return W
    return f
def w_hai(t):                                        # theo bên trái/phải
    def f(p): W = np.zeros((len(p), len(XUONG)), F); W[p[:, 0] > 0, SO[t + 'P']] = 1; W[p[:, 0] <= 0, SO[t + 'T']] = 1; return W
    return f
def w_toc(p):
    k = muot(.93, 1.08, p[:, 1]); W = np.zeros((len(p), len(XUONG)), F); W[:, SO['dau']] = k; W[:, SO['nguc']] = 1 - k; return W

# ---------------------------------------------------------------- khối → lưới
def luoi(f, lo, hi, vox, tam, che, w, ao=1.):
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / vox).astype(int) + 1; ax = [lo[i] + vox * np.arange(n[i], dtype=F) for i in range(3)]
    d = np.empty(n, F); buoc = max(1, int(400000 // (n[1] * n[2])))
    for i in range(0, n[0], buoc): X = np.stack(np.meshgrid(ax[0][i:i + buoc], ax[1], ax[2], indexing='ij'), -1).reshape(-1, 3).astype(F); d[i:i + buoc] = f(X).reshape(-1, n[1], n[2])
    d[[0, -1]] = np.maximum(d[[0, -1]], vox); d[:, [0, -1]] = np.maximum(d[:, [0, -1]], vox); d[:, :, [0, -1]] = np.maximum(d[:, :, [0, -1]], vox)
    g = vdb.FloatGrid(background=1.); g.copyFromArray(d); v, t, q = g.convertToPolygons(0., 0.); v = v.astype(F) * vox + lo
    fs = [list(map(int, a)) for a in t] + [list(map(int, a)) for a in q]; me = bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float, a)) for a in v], [], fs); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob)
    tong = sum(len(a) - 2 for a in fs)
    if tong > tam: m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = tam / tong; m.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles(); P = np.empty(len(ev.vertices) * 3, F); ev.vertices.foreach_get('co', P); P = P.reshape(-1, 3); I = np.empty(len(ev.loop_triangles) * 3, np.int32); ev.loop_triangles.foreach_get('vertices', I); I = I.reshape(-1, 3)
    bpy.data.objects.remove(ob)
    def grad(p, e): return np.column_stack([f(p + V(e, 0, 0)) - f(p - V(e, 0, 0)), f(p + V(0, e, 0)) - f(p - V(0, e, 0)), f(p + V(0, 0, e)) - f(p - V(0, 0, e))]) / (2 * e)
    for _ in range(2): G = grad(P, .0015); P = P - np.clip(f(P) / np.maximum(np.einsum('ij,ij->i', G, G), .3), -vox, vox)[:, None] * G
    N = grad(P, max(.0022, vox * .6)); N /= np.maximum(dai(N), 1e-6)[:, None]
    fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); 
    if (np.einsum('ij,ij->i', fn, N[I].sum(1)) > 0).mean() < .5: I = I[:, ::-1]; fn = -fn
    L = dai(fn); I = I[L > 1e-9]
    A = np.ones(len(P), F)                           # tối ở khe kẽ
    for h, k in ((.012, .9), (.03, .75), (.07, .5)): A -= k * np.clip((h - che(P + N * h)) / h, 0, 1) * .42
    A = np.clip(1 - (1 - A) * ao, .34, 1)
    W = w(P); o = np.argsort(-W, 1)[:, :4]; ww = np.take_along_axis(W, o, 1); ww = ww / ww.sum(1, keepdims=True); wi = np.round(ww * 255).astype(int); wi[:, 0] += 255 - wi.sum(1)
    return P, N, A, I, o, wi
def ghi(ten, mang, thu_muc, meta):
    """mang: [(slot, bóng 0..1, (P, N, A, I, o, wi))...] → <ten>.bin: đầu JSON, rồi các mảng số"""
    P = np.vstack([m[2][0] for m in mang]); N = np.vstack([m[2][1] for m in mang]); A = np.concatenate([m[2][2] for m in mang]); so = 0; I = []; S = []; B = []
    for s, b, m in mang: I.append(m[3] + so); so += len(m[0]); S += [SLOT.index(s)] * len(m[0]); B += [round(b * 255)] * len(m[0])
    I = np.vstack(I); o = np.vstack([m[2][4] for m in mang]); w = np.vstack([m[2][5] for m in mang]); assert so < 65536, ten
    dau = json.dumps(dict(meta, n=so, t=len(I)), ensure_ascii=False, separators=(',', ':')).encode(); dau += b' ' * (-(len(dau) + 4) % 4)
    if meta.get('dau'): thu_dau(P)
    P[:, 1] = ha(P[:, 1])
    than = np.round(P * 20000).astype('<i2').tobytes(); than += b'\0' * (-len(than) % 4)
    for a, k in ((np.hstack([np.round(N * 127).astype(np.int8), np.zeros((so, 1), np.int8)]), 1), (np.column_stack([np.round(A * 255), S, B, np.zeros(so)]).astype(np.uint8), 1), (o.astype(np.uint8), 1), (w.astype(np.uint8), 1), (I.astype('<u2'), 1)): than += a.tobytes()
    with open(os.path.join(thu_muc, ten + '.bin'), 'wb') as h: h.write(struct.pack('<I', len(dau)) + dau + than)
    print('XONG %-12s %5d đỉnh %5d tam giác %4d KB' % (ten, so, len(I), (len(than) + len(dau)) // 1024), flush=True)
