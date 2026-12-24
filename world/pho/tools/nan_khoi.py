"""PHỐ LUMA — xưởng nặn nhân vật: hình viết bằng công thức khoảng cách (khối mềm), chạy trong Blender (numpy + openvdb).
Quy ước: mét, y hướng lên, mặt nhìn về -z, tay phải ở x dương. Mỗi món = nhiều mảng, mỗi mảng một ô màu nên mép màu sắc nét."""
import bpy, json, os, struct, numpy as np, openvdb as vdb
F = np.float32
# (tên, cha, vị trí khi nặn). Đuôi G = khớp phụ xoay một nửa, giữ thể tích ở chỗ gập. toc*, bim*, v* = tóc, tà váy, chạy bằng lò xo
XUONG = [('hong', None, 0, .60, 0), ('lung', 'hong', 0, .70, 0), ('nguc', 'lung', 0, .82, 0), ('co', 'nguc', 0, .985, .010), ('dau', 'co', 0, 1.045, .008)]
for S, s in (('T', -1), ('P', 1)):
    XUONG += [('don' + S, 'nguc', s * .035, .935, 0), ('vai' + S, 'don' + S, s * .140, .938, 0), ('vaiG' + S, 'don' + S, s * .140, .938, 0), ('khu' + S, 'vai' + S, s * .212, .775, 0), ('khuG' + S, 'vai' + S, s * .212, .775, 0), ('tay' + S, 'khu' + S, s * .281, .622, 0), ('ngon' + S, 'tay' + S, s * .305, .570, -.002),
      ('dui' + S, 'hong', s * .068, .575, 0), ('duiG' + S, 'hong', s * .068, .575, 0), ('goi' + S, 'dui' + S, s * .074, .335, 0), ('goiG' + S, 'dui' + S, s * .074, .335, 0), ('chan' + S, 'goi' + S, s * .078, .08, .008), ('mui' + S, 'chan' + S, s * .080, .022, -.066), ('bim' + S, 'dau', s * .215, 1.305, .036)]
XUONG += [('toc1', 'dau', 0, 1.15, .13), ('toc2', 'toc1', 0, .99, .15), ('vTr', 'hong', 0, .70, -.05), ('vSa', 'hong', 0, .70, .05), ('vT', 'hong', -.07, .70, 0), ('vP', 'hong', .07, .70, 0)]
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
def _khop(W, m, cha, nua, con, t):                   # chia ba quanh khớp: xương trên, khớp phụ, xương dưới (t 0..1)
    W[:, SO[cha]] += m * np.clip(1 - 2 * t, 0, 1); W[:, SO[nua]] += m * (1 - np.abs(2 * t - 1)); W[:, SO[con]] += m * np.clip(2 * t - 1, 0, 1)
def _tay(W, m, q, S, ngon=False):                    # từ bắp tay trở ra
    e = muot(-.05, .05, (q - VT['khuP']) @ _U); h = muot(-.022, .014, (q - VT['tayP']) @ _U); _khop(W, m * (1 - h), 'vai' + S, 'khuG' + S, 'khu' + S, e); n = muot(.040, .070, (q - VT['tayP']) @ _U) * muot(-.044, -.034, q[:, 2]) if ngon else 0 * h; W[:, SO['tay' + S]] += m * h * (1 - n); W[:, SO['ngon' + S]] += m * h * n
_U = (VT['tayP'] - VT['khuP']) / np.linalg.norm(VT['tayP'] - VT['khuP'])
def w_tay(p):
    W = np.zeros((len(p), len(XUONG)), F)
    for s, S in ((-1, 'T'), (1, 'P')): _tay(W, (p[:, 0] * s > 0).astype(F), p * V(s, 1, 1), S, True)
    return W
def w_than(p, tay=True, chan=.0):
    n = len(p); W = np.zeros((n, len(XUONG)), F); y = p[:, 1]; a = muot(.62, .74, y); b = muot(.75, .88, y); W[:, SO['hong']] = 1 - a; W[:, SO['lung']] = a * (1 - b); W[:, SO['nguc']] = b
    if chan:
        k = (1 - muot(.49, .62, y)) * chan; r = muot(-.03, .03, p[:, 0]); W *= (1 - k)[:, None]
        for S, m in (('P', r), ('T', 1 - r)): W[:, SO['duiG' + S]] += k * m
    if tay:
        for s, S in ((-1, 'T'), (1, 'P')):
            q = p * V(s, 1, 1); d = np.minimum(_doan(q, 'vaiP', 'khuP'), _doan(q, 'khuP', 'tayP')); t = dai(q * V(1, 0, .9)) - .115
            u = VT['khuP'] - VT['vaiP']; u = u / np.linalg.norm(u); s1 = (q - VT['vaiP']) @ u
            g = muot(.02, .11, q[:, 0]) * muot(.84, .93, y) * .75; x = W[:, SO['nguc']] * g; W[:, SO['nguc']] -= x; W[:, SO['don' + S]] += x                # vai nhấc theo xương đòn
            k = muot(-.045, .065, s1) * muot(-.045, .02, t - d + .045); W *= (1 - k)[:, None]; W *= 1; nua = k * (1 - k) * 2.2 * (s1 < .07); nua = np.minimum(nua, k); W[:, SO['vaiG' + S]] += nua; _tay(W, k - nua, q, S)
    return W
def w_chan(p):
    W = np.zeros((len(p), len(XUONG)), F); y = p[:, 1]; r = muot(-.012, .012, p[:, 0]); h = 1 - muot(.50, .64, y); g = 1 - muot(.275, .395, y); W[:, SO['hong']] = np.clip(1 - 2 * h, 0, 1)
    for S, k in (('T', 1 - r), ('P', r)): W[:, SO['duiG' + S]] += k * (1 - np.abs(2 * h - 1)); _khop(W, k * np.clip(2 * h - 1, 0, 1), 'dui' + S, 'goiG' + S, 'goi' + S, g)
    return W
def w_vay(p, tu=.68, den=.40, hai=False):            # tà váy theo bốn xương trước, sau, hai bên
    k = 1 - muot(den, tu, p[:, 1]); W = w_than(p, False) * (1 - k)[:, None]; r = np.maximum(np.sqrt(p[:, 0] ** 2 + p[:, 2] ** 2), 1e-4); c, s = p[:, 2] / r, p[:, 0] / r
    if hai: f = muot(-.03, .03, p[:, 2]); W[:, SO['vSa']] += k * f; W[:, SO['vTr']] += k * (1 - f); return W
    W[:, SO['vTr']] += k * c * c * (c < 0); W[:, SO['vSa']] += k * c * c * (c >= 0); W[:, SO['vT']] += k * s * s * (s < 0); W[:, SO['vP']] += k * s * s * (s >= 0); return W
def w_giay(p):                                       # giày: mũi gập được khi nhón chân
    W = np.zeros((len(p), len(XUONG)), F); m = 1 - muot(-.082, -.050, p[:, 2]); P_ = p[:, 0] > 0
    for S, b in (('P', P_), ('T', ~P_)): W[b, SO['mui' + S]] = m[b]; W[b, SO['chan' + S]] = 1 - m[b]
    return W
def w_mot(t):
    def f(p): W = np.zeros((len(p), len(XUONG)), F); W[:, SO[t]] = 1; return W
    return f
def w_dau(p):                                        # đầu và cổ
    W = np.zeros((len(p), len(XUONG)), F); a = muot(.955, 1.0, p[:, 1]); b = muot(1.015, 1.075, p[:, 1]); W[:, SO['nguc']] = 1 - a; W[:, SO['co']] = a * (1 - b); W[:, SO['dau']] = a * b; return W
def w_toc(p):                                        # tóc dài: đầu → hai đốt
    W = np.zeros((len(p), len(XUONG)), F); a = 1 - muot(1.02, 1.19, p[:, 1]); b = 1 - muot(.86, 1.02, p[:, 1]); W[:, SO['dau']] = 1 - a; W[:, SO['toc1']] = a * (1 - b); W[:, SO['toc2']] = a * b; return W
def w_duoi(p):                                       # đuôi ngựa: tính theo quãng đường xa chỗ buộc
    d = np.maximum(dai(p - V(0, 1.385, .17)) - .03, 0) * (p[:, 2] > .175); W = np.zeros((len(p), len(XUONG)), F); a = muot(0, .10, d); b = muot(.12, .28, d); W[:, SO['dau']] = 1 - a; W[:, SO['toc1']] = a * (1 - b); W[:, SO['toc2']] = a * b; return W
def w_bim(p):
    W = np.zeros((len(p), len(XUONG)), F); a = muot(.235, .30, np.abs(p[:, 0])); P_ = p[:, 0] > 0; W[:, SO['dau']] = 1 - a; W[P_, SO['bimP']] = a[P_]; W[~P_, SO['bimT']] = a[~P_]; return W
def ghi_xuong(tep):                                  # nguồn chung cho game: vị trí xương sau khi áp tỉ lệ
    ds = []
    for t, c, x, y, z in XUONG:
        P = np.array([[x, y, z]], np.float64)
        if t in ('dau', 'toc1', 'toc2', 'bimT', 'bimP'): thu_dau(P)
        P[:, 1] = ha(P[:, 1]); ds.append([t, c] + [round(float(v), 4) for v in P[0]])
    with open(tep, 'w', encoding='utf-8', newline='\n') as h: h.write('/* Sinh từ pho/tools/nan_khoi.py (python pho/tools/nan_nguoi.py xuong), đừng sửa tay. */\nexport const CHAN = %s, DAU = %s, CO = %s;\nexport const XUONG = %s;\n' % (CHAN, DAU, CO, json.dumps(ds, ensure_ascii=False).replace('], [', '],\n  [')))

# ---------------------------------------------------------------- khối → lưới
def luoi(f, lo, hi, vox, tam, che, w, ao=1., vuong=False, fn=None):      # fn: khối chưa cắt, để lấy hướng mặt ở mép cắt
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / vox).astype(int) + 1; ax = [lo[i] + vox * np.arange(n[i], dtype=F) for i in range(3)]
    d = np.empty(n, F); buoc = max(1, int(400000 // (n[1] * n[2])))
    for i in range(0, n[0], buoc): X = np.stack(np.meshgrid(ax[0][i:i + buoc], ax[1], ax[2], indexing='ij'), -1).reshape(-1, 3).astype(F); d[i:i + buoc] = f(X).reshape(-1, n[1], n[2])
    d[[0, -1]] = np.maximum(d[[0, -1]], vox); d[:, [0, -1]] = np.maximum(d[:, [0, -1]], vox); d[:, :, [0, -1]] = np.maximum(d[:, :, [0, -1]], vox)
    g = vdb.FloatGrid(background=1.); g.copyFromArray(d); v, t, q = g.convertToPolygons(0., 0.); v = v.astype(F) * vox + lo
    fs = [list(map(int, a)) for a in t] + [list(map(int, a)) for a in q]; me = bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float, a)) for a in v], [], fs); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob)
    tong = sum(len(a) - 2 for a in fs)
    lam_vuong = False
    if vuong and tong > tam * 1.2:                   # dựng lại thành ô vuông chạy vòng quanh tay, chân, thân (QuadriFlow): gập khớp mượt hơn lưới rút gọn
        m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 14000 / tong); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); me = ob.data
        for q in me.polygons: q.use_smooth = True
        try: lam_vuong = 'FINISHED' in bpy.ops.object.quadriflow_remesh(use_mesh_symmetry=False, use_preserve_sharp=False, use_preserve_boundary=False, mode='FACES', target_faces=max(60, int(tam / 2)), seed=1)
        except RuntimeError as e: print('quadriflow', e)
        if not (tam * .5 < sum(len(q.vertices) - 2 for q in ob.data.polygons) < tam * 1.8): lam_vuong = False; print('LUOI VUONG LECH', len(ob.data.polygons), tam)
        tong = sum(len(q.vertices) - 2 for q in ob.data.polygons)
    if not lam_vuong and tong > tam: m = ob.modifiers.new('g', 'DECIMATE'); m.ratio = tam / tong; m.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles(); P = np.empty(len(ev.vertices) * 3, F); ev.vertices.foreach_get('co', P); P = P.reshape(-1, 3); I = np.empty(len(ev.loop_triangles) * 3, np.int32); ev.loop_triangles.foreach_get('vertices', I); I = I.reshape(-1, 3)
    bpy.data.objects.remove(ob)
    def grad(p, e, f=f): return np.column_stack([f(p + V(e, 0, 0)) - f(p - V(e, 0, 0)), f(p + V(0, e, 0)) - f(p - V(0, e, 0)), f(p + V(0, 0, e)) - f(p - V(0, 0, e))]) / (2 * e)
    for _ in range(2): G = grad(P, .0015); P = P - np.clip(f(P) / np.maximum(np.einsum('ij,ij->i', G, G), .3), -vox, vox)[:, None] * G
    N = grad(P, max(.0022, vox * .6), fn or f); N /= np.maximum(dai(N), 1e-6)[:, None]
    fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); 
    if (np.einsum('ij,ij->i', fn, N[I].sum(1)) > 0).mean() < .5: I = I[:, ::-1]; fn = -fn
    L = dai(fn); I = I[L > 1e-9]
    A = np.ones(len(P), F)                           # tối ở khe kẽ
    for h, k in ((.012, .9), (.03, .75), (.07, .5)): A -= k * np.clip((h - che(P + N * h)) / h, 0, 1) * .42
    A = np.clip(1 - (1 - A) * ao, .34, 1)
    W = w(P); e = np.unique(np.sort(np.vstack([I[:, :2], I[:, 1:], I[:, ::2]]), 1), axis=0); bac = np.maximum(np.bincount(e.ravel(), minlength=len(P)), 1)[:, None]
    for _ in range(3 if vuong else 1): T = np.zeros_like(W); np.add.at(T, e[:, 0], W[e[:, 1]]); np.add.at(T, e[:, 1], W[e[:, 0]]); W = W * .5 + T / bac * .5            # san trọng số cho mịn
    o = np.argsort(-W, 1)[:, :4]; ww = np.take_along_axis(W, o, 1); ww = ww / ww.sum(1, keepdims=True); wi = np.round(ww * 255).astype(int); wi[:, 0] += 255 - wi.sum(1)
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
