"""PHỐ LUMA — các món của nhân vật (dáng hơi chibi, cao 1,5 m). Chạy: python pho/tools/nan_nguoi.py [món ...]  (không ghi tên = làm hết, chia nhiều tiến trình)."""
import sys, os, subprocess
sys.stdout.reconfigure(encoding='utf-8')
O_DAY = os.path.dirname(os.path.abspath(__file__)); RA = os.path.join(O_DAY, '..', 'nguoi')
if 'bpy' not in sys.modules and not any('blender' in a.lower() for a in sys.argv[:1]):
    try: import bpy
    except ImportError:
        import glob, re
        from concurrent.futures import ThreadPoolExecutor
        B = os.environ.get('BLENDER') or sorted(glob.glob('C:/Program Files/Blender Foundation/*/blender.exe'))[-1]
        ds = sys.argv[1:] or ['xuong'] + re.findall(r"^@mon\('([\w-]+)'", open(__file__, encoding='utf-8').read(), re.M)
        def chay(t): r = subprocess.run([B, '-b', '--factory-startup', '--python-exit-code', '3', '--python', os.path.abspath(__file__), '--', t], capture_output=True, text=True, encoding='utf-8', errors='replace', env=dict(os.environ, OMP_NUM_THREADS='2', OPENBLAS_NUM_THREADS='2')); return t, r
        hong = 0
        with ThreadPoolExecutor(8) as ex:
            for t, r in ex.map(chay, ds):
                x = [l for l in r.stdout.splitlines() if l.startswith('XONG')]
                if r.returncode or not x: hong = 1; print('HỎNG', t, '\n'.join((r.stdout + r.stderr).splitlines()[-14:]))
                else: print(' | '.join(x))
        sys.exit(hong)
sys.path.insert(0, O_DAY)
from nan_khoi import *
MON = {}; NHE = [1., 1.]                              # bản nhẹ cho khách đi đường: ít tam giác hơn
def mon(ten, **meta):
    if 'duoi' in meta: P = np.array(meta['duoi'], np.float64); thu_dau(P); P[:, 1] = ha(P[:, 1]); meta['duoi'] = P.round(4).tolist()      # chỗ đặt xương đuôi tóc
    def g(f): MON[ten] = (f, meta); return f
    return g

# ================================================================ thân mẫu
T = (0, 1.245, 0)                                    # tâm sọ
def so(p):
    p = p.copy(); p[:, 0] /= 1 - .10 * muot(1.18, 1.05, p[:, 1])
    d = cau(p, T, (.177, .196, .19)); d = hop(d, cau(doi(p), (.052, 1.15, -.042), (.104, .1, .134)), .06); return hop(d, cau(p, (0, 1.09, -.088), (.066, .056, .07)), .06)
def tai(p): q = doi(p); d = cau(quay(q, (.176, 1.185, .012), z=-8), (0, 0, 0), (.02, .04, .03)); return tru(d, cau(q, (.198, 1.187, -.004), (.013, .025, .018)), .008)
def co(p): return non(p, (0, .96, .012), (0, 1.09, .012), .05, .045)
def than(p): return hop(hop(cau(p, (0, .885, .002), (.136, .125, .09)), cau(p, (0, .745, 0), (.096, .12, .080)), .05), cau(p, (0, .632, .004), (.119, .098, .096)), .05)
def tay(p, r=(.043, .035, .029)): q = doi(p); return hop(non(q, VT['vaiP'], VT['khuP'], r[0], r[1]), non(q, VT['khuP'], VT['tayP'], r[1], r[2]), .012)
def chan(p, r=(.067, .05, .036)): q = doi(p); return hop(non(q, VT['duiP'], VT['goiP'], r[0], r[1]), non(q, VT['goiP'], (.078, .06, .006), r[1], r[2]), .015)
U = (VT['tayP'] - VT['khuP']) / np.linalg.norm(VT['tayP'] - VT['khuP'])          # hướng cẳng tay
def ban_tay(p):                                      # ngón mũm mĩm, hơi khum về trước
    q = doi(p); c = VT['tayP']; t = lambda a, b, z: c + U * a + V(.907, .421, 0) * b + V(0, 0, z)          # a: dọc tay, b: ra ngoài, z âm: phía trước
    d = hop(non(q, VT['tayP'] - U * .03, t(.02, 0, 0), .027, .028), cau(q, t(.042, 0, -.002), (.026, .034, .036)), .02)
    for i, (z, l) in enumerate(((-.027, .036), (-.009, .042), (.009, .039), (.026, .031))): d = hop(d, day(q, [(*t(.056, 0, z), .0125), (*t(.056 + l * .55, -.004, z * 1.04), .0122), (*t(.056 + l, -.016, z * 1.0), .0108)], 3), .007)
    return hop(d, day(q, [(*t(.022, -.004, -.024), .0145), (*t(.042, -.01, -.046), .0135), (*t(.062, -.016, -.051), .0118)], 3), .012)
def nguoi_mau(p): return np.minimum.reduce([so(p), co(p), than(p), tay(p), chan(p)])
def che_cung(*fs): return lambda p: np.minimum.reduce([nguoi_mau(p)] + [f(p) for f in fs])
HOP_DAU = ((-.26, .93, -.26), (.26, 1.5, .3))
def L(slot, f, lo, hi, tam, w, vox=.004, bong=0., ao=1., che=None, vuong=False, fn=None): return slot, bong, luoi(f, lo, hi, vox * NHE[1], tam * NHE[0], che or che_cung(f), w, ao, vuong and NHE[0] == 1, fn)
def dx(x, y0, y1, z0, z1): return (-x, y0, z0), (x, y1, z1)

@mon('dau')
def _():
    f = lambda p: hop(hop(hop(so(p), tai(p), .012), cau(p, (0, 1.16, -.19), (.0095, .0085, .0125)), .014), co(p), .02)
    return [L('dau', f, *dx(.25, .95, 1.46, -.23, .22), 2200, w_dau, .0045, .12, .55, None, True)]
ca_tay = lambda p: hop(tay(p), ban_tay(p), .01)
def ban(): f = lambda p: giao(ca_tay(p), -((doi(p) - VT['tayP']) @ U) - .035); return L('da', f, *dx(.39, .49, .7, -.08, .08), 1300, w_tay, .0026, .1, .7, ca_tay, fn=ca_tay)
U1 = (VT['khuP'] - VT['vaiP']) / np.linalg.norm(VT['khuP'] - VT['vaiP'])
@mon('tay-tran')
def _(): return [L('da', lambda p: giao(giao(ca_tay(p), (doi(p) - VT['tayP']) @ U + .026), .046 - (doi(p) - VT['vaiP']) @ U1), *dx(.34, .58, 1.0, -.08, .08), 1000, w_tay, .0032, .1, .7, ca_tay, True, ca_tay), ban()]
@mon('ban-tay')
def _(): return [ban()]
@mon('chan-tran')
def _(): return [L('da', chan, *dx(.15, .04, .64, -.09, .09), 900, w_chan, .004, .1, .8, None, True)]

@mon('bap-chan')                                     # chỉ bắp chân, cho đầm dài (đùi nằm trong váy, vẽ ra sẽ lòi khi bước)
def _(): return [L('da', lambda p: giao(chan(p), p[:, 1] - .235), *dx(.15, .04, .26, -.09, .09), 460, w_chan, .004, .1, .8, fn=chan)]

# ================================================================ tóc: vỏ ôm sọ + từng lọn
def cuc(az, el, r):                                  # az độ từ trước mặt sang phải, el độ lên cao, r mét từ tâm sọ
    a, e = np.radians(az), np.radians(el); return (T[0] + r * .935 * np.sin(a) * np.cos(e), T[1] + r * np.sin(e), T[2] - r * np.cos(a) * np.cos(e))
def lon(*d): return [(*cuc(*q[:3]), q[3]) for q in d]                             # (az, el, r, bán kính)
def bo_lon(p, d, ds, k=.012, det=.62):
    for l in ds: d = hop(d, day(p, l, 5, (T, det)), k)
    return d
def vo(p, day_=.02, mat=(.158, .17), gay=1.03):      # vỏ tóc: khoét chỗ mặt và cổ
    d = cau(p, (0, 1.252, .008), (.180 + day_, .197 + day_, .192 + day_)); d = tru(d, cau(p, (0, 1.15, -.21), (mat[0] - .008, mat[1] + .034, .235)), .02); d = tru(d, np.maximum(p[:, 1] - 1.165, p[:, 2] - .012), .03); return giao(d, gay - p[:, 1], .02)
@mon('toc-ngan')                                     # rẽ ngôi lệch, mái vuốt phồng
def _():
    g = [lon((-28, 52, .2, .03), (-8, 58, .232, .04), (18, 46, .236, .038), (42, 26, .222, .022), (52, 12, .212, .006)), lon((-30, 60, .2, .032), (-2, 72, .238, .042), (40, 58, .24, .04), (66, 34, .225, .024), (72, 16, .214, .007)),
      lon((-34, 48, .205, .024), (-46, 34, .22, .028), (-58, 18, .216, .02), (-62, 4, .21, .006)), lon((-24, 48, .206, .022), (-10, 44, .226, .028), (8, 34, .222, .02), (20, 25, .212, .005))]
    g += [lon((s * 80, 30, .208, .03), (s * 82, 8, .212, .026), (s * 84, -16, .207, .012), (s * 84, -26, .203, .003)) for s in (-1, 1)]
    g += [lon((a, 40, .21, .036), (a * 1.02, 8, .216, .036), (a * 1.03, -22, .206, .026), (a * 1.0, -44 + abs(180 - a) * .1, .2, .007)) for a in (112, 135, 158, 180, 202, 225, 248)] + [lon((a - 40, 88, .214, .034), (a - 18, 66, .228, .044), (a, 36, .218, .032)) for a in (75, 125, 180, 235, 288)]
    f = lambda p: bo_lon(p, vo(p, .012, (.17, .178), 1.1), g); return [L('toc', f, *HOP_DAU, 2600, w_mot('dau'), .0042, .55, 1.)]
@mon('toc-dai')                                      # dài lượn sóng quá vai, mái rẽ
def _():
    g = [lon((s * 6, 66, .21, .03), (s * 30, 48, .234, .036), (s * 54, 22, .232, .032), (s * 68, -6, .23, .026), (s * 72, -30, .238, .02), (s * 74, -46, .27, .006)) for s in (-1, 1)]
    g += [lon((8, 62, .21, .026), (-10, 48, .23, .03), (-30, 30, .226, .022), (-42, 14, .214, .006)), lon((4, 60, .21, .024), (16, 46, .228, .026), (30, 30, .222, .018), (38, 18, .212, .005))]
    for i, a in enumerate((92, 114, 137, 159, 180, 201, 223, 246, 268)):
        r = np.radians(a); x, z = np.sin(r), -np.cos(r); s = .5 + .5 * z; h = .84 - .06 * s; g.append([(*cuc(a, 55, .21), .034), (*cuc(a, 18, .226), .042), (x * .212, 1.12, .012 + z * .195, .04), (x * .175, 1.0, .04 + z * .135, .038), (x * .185 + .012 * (-1) ** i, .91, .045 + z * .12, .034), (x * .165, h, .05 + z * .115, .006)])
    f = lambda p: bo_lon(p, vo(p, .016, (.168, .172), 1.06), g, .013, .72); return [L('toc', f, (-.27, .74, -.26), (.27, 1.5, .27), 3200, w_toc, .0045, .6, 1.)]
@mon('toc-bob')                                      # ngắn ngang cằm, mái bằng
def _():
    g = [lon((a * .7, 62, .208, .026), (a * .95, 44, .232, .028), (a * 1.05, 27, .226, .023), (a * 1.08, 14 + abs(a) * .05, .214, .009)) for a in (-46, -31, -16, 0, 16, 31, 46)]
    for a in (66, 88, 112, 135, 158, 180, 202, 225, 248, 272, 294): r = np.radians(a); x, z = np.sin(r), -np.cos(r); g.append([(*cuc(a, 60, .21), .032), (*cuc(a, 24, .23), .042), (x * .232, 1.17, .008 + z * .222, .04), (x * .214, 1.085, .008 + z * .2, .03), (x * .17, 1.045, .0 + z * .158, .008)])
    def trong(p): d = tru(cau(p, (0, 1.17, .02), (.222, .14, .206)), cau(p, (0, 1.13, -.03), (.172, .16, .165)), .01); d = tru(d, cau(p, (0, 1.14, -.22), (.17, .2, .2)), .012); return giao(d, 1.052 - p[:, 1], .01)
    f = lambda p: bo_lon(p, hop(vo(p, .016, (.166, .17), 1.07), trong(p), .015), g, .014, .72); return [L('toc', f, (-.28, 1.0, -.27), (.28, 1.5, .28), 2800, w_mot('dau'), .0044, .6, 1.)]

# ================================================================ áo
def tay_ao(p, r=(.057, .05, .045), het=.93): q = doi(p); return giao(tay(p, r), (q - VT['khuP']) @ U - .168 * het, .006)
def tam(p, day_, vung, mep=.004): return giao(than(p) - day_, vung, mep)            # tấm vải bám thân, vung(x, y) < 0 là có vải
W_AO = lambda p: w_than(p, True, .5)
@mon('vest', tay='ban-tay')
def _():
    ho = lambda p: np.where(p[:, 1] > .715, np.abs(p[:, 0]) - .004 - (p[:, 1] - .715) * .33, 1.) * .95                          # chữ V trước ngực
    def ao(p):
        y = p[:, 1]; d = hop(hop(than(p) - .02, cau(p, (0, .6, .002), (.142, .1, .116)), .03), tay_ao(p), .03); d = giao(d, .53 - y, .012); d = tru(d, non(p, (0, .985, .012), (0, 1.2, .012), .062, .062), .01)
        d = tru(d, np.maximum(ho(p), p[:, 2] + .01), .005); return tru(d, np.maximum(np.abs(p[:, 0]) - .003 - np.maximum(.665 - y, 0) ** 1.4 * 1.1, np.maximum(p[:, 2] + .01, y - .72)), .005)
    def ve(p):                                       # ve áo tròn, chạy liền ra sau cổ
        y = p[:, 1]; x = np.abs(p[:, 0]); g = .003 + (y - .715) * .33; r = .010 + .040 * muot(.72, .87, y) - .012 * muot(.9, .97, y); return tam(p, .0285, np.maximum(np.maximum(np.abs(x - g - r * .5) - r * .5, .722 - y), p[:, 2] - .02), .006)
    def co_ao(p): q = doi(p); r = np.sqrt(q[:, 0] ** 2 + (q[:, 2] - .010) ** 2); y = q[:, 1]; d = np.maximum(np.abs(r - .070 - (1.0 - y) * .5) - .0075, np.abs(y - .985) - .017); return giao(d, -.035 - q[:, 2], .01)
    somi = lambda p: tam(p, .009, np.maximum(np.maximum(np.abs(p[:, 0]) - .1, p[:, 2] + .02), .69 - p[:, 1]))
    def co_somi(p):
        q = doi(p); r = np.sqrt(q[:, 0] ** 2 + (q[:, 2] - .008) ** 2); y = q[:, 1]; vanh = np.maximum(np.abs(r - .061 - (1.02 - y) * .16) - .0055, np.abs(y - .992) - .026); return tru(vanh, np.maximum(q[:, 0] - (1.022 - y) * .55, q[:, 2]), .003)
    def cavat(p): y = p[:, 1]; r = .012 + .013 * muot(.95, .76, y); d = tam(p, .018, np.maximum(np.maximum(np.abs(p[:, 0]) - r, .70 - y), np.maximum(y - .955, p[:, 2])), .004); return hop(d, cau(p, (0, .962, mat_z(somi, 0, .955) - .006), (.018, .017, .012)), .004)
    nut = lambda p: np.minimum(cau(p, (.0, .692, mat_z(ao, .012, .692) - .001), (.0085, .0085, .005)), cau(p, (.0, .652, mat_z(ao, .016, .652) - .001), (.0085, .0085, .005)))
    def khan(p): q = quay(p, (-.078, .892, mat_z(ao, -.078, .892)), y=22); return np.minimum(khoi(quay(q, (-.007, .006, 0), z=38), (.009, .012, .004), .002), khoi(quay(q, (.008, .004, 0), z=52), (.008, .011, .004), .002))
    c = che_cung(ao); C = lambda *a, **k: L(*a, che=c, **k)
    return [L('chinh', ao, *dx(.35, .5, 1.03, -.15, .15), 2600, W_AO, .0042, .08, vuong=True), C('chinh2', ve, *dx(.13, .7, .98, -.14, .0), 420, W_AO, vox=.003, bong=.25), C('chinh2', co_ao, *dx(.13, .92, 1.03, -.08, .13), 300, W_AO, vox=.0035, bong=.25),
      C('phu', somi, *dx(.12, .67, 1.0, -.13, 0), 260, W_AO, vox=.0038, ao=.8), C('phu', co_somi, *dx(.09, .95, 1.03, -.08, .09), 320, W_AO, vox=.0026, ao=.7), C('nhan', cavat, *dx(.05, .68, .99, -.14, -.03), 260, W_AO, vox=.003, bong=.35),
      C('vang', nut, *dx(.03, .63, .71, -.15, -.08), 90, W_AO, vox=.002, bong=.9), C('phu', khan, (-.12, .86, -.14), (-.04, .93, -.05), 90, W_AO, vox=.0022)]
@mon('dam', tay='tay-tran', quan=False, chan='bap-chan', chung=.10)     # đầm dạ hội dài chấm cổ chân, ôm eo, cổ thuyền, tay lỡ ôm vai
def _():
    def vay(p):
        y = p[:, 1]; t = np.clip((.735 - y) / .625, 0, 1); a = np.arctan2(p[:, 0], p[:, 2]); hong = .034 * np.sin(np.clip(t / .42, 0, 1) * np.pi / 2); rx = .093 + hong + .088 * np.maximum(t - .2, 0) ** 1.5 / .72; r = np.sqrt(p[:, 0] ** 2 + (p[:, 2] / (.86 + .1 * t)) ** 2); n = muot(.25, 1, t)
        d = (r - rx - .011 * n * np.cos(a * 9 + .4 * t) - .004 * n * np.cos(a * 19 + 1)) * .8; d = np.maximum(d, -(d + .012 + .02 * (1 - t))); return giao(giao(d, .108 + .006 * np.cos(a * 9) - y, .006), y - .745, .01)
    def ao(p):
        y = p[:, 1]; x = np.abs(p[:, 0]); d = hop(than(p) - .008, giao(tay(p, (.052, .046, .04)), (doi(p) - VT['vaiP']) @ ((VT['khuP'] - VT['vaiP']) / np.linalg.norm(VT['khuP'] - VT['vaiP'])) - .062, .006), .02); return tru(giao(d, .722 - y, .006), np.maximum(cau(p, (0, 1.0, .0), (.098, .062, .2)), .80 - y), .008)
    eo = lambda p: tam(p, .015, np.abs(p[:, 1] - .735) - .015, .004)
    khoa = lambda p: cau(p, (0, .735, mat_z(eo, 0, .735)), (.017, .017, .009))
    dai_cheo = lambda p: giao(ao(p) - .004, np.maximum(np.abs(p[:, 1] - .845 - p[:, 0] * .95) - .010, np.maximum(p[:, 2] + .02, np.abs(p[:, 0]) - .1)), .003)
    chuoi = lambda p: np.minimum.reduce([cau(p, (.060 * np.sin(a), .982 - .022 * np.cos(a) ** 2 * (np.cos(a) > 0), .010 - .064 * np.cos(a)), .0066) for a in np.radians(np.arange(-153, 154, 18))])
    c = che_cung(ao, vay); C = lambda *a, **k: L(*a, che=c, **k); W = lambda p: w_vay(p, .69, .36)
    return [L('chinh', ao, *dx(.24, .7, 1.0, -.13, .13), 1400, W_AO, .004, .2, vuong=True), L('chinh', vay, *dx(.24, .08, .76, -.24, .24), 2300, W, .005, .2, vuong=True, che=lambda p: np.minimum(vay(p), than(p))), C('phu', dai_cheo, *dx(.12, .72, .97, -.14, 0), 200, W_AO, vox=.003, bong=.3),
      C('nhan', eo, *dx(.14, .69, .77, -.12, .12), 280, W_AO, vox=.0034, bong=.6), C('trang', khoa, *dx(.04, .7, .77, -.15, -.06), 100, W_AO, vox=.0024, bong=1.), C('trang', chuoi, *dx(.09, .94, 1.0, -.09, .09), 460, w_dau, vox=.0022, bong=.8)]

# ================================================================ quần, giày
@mon('quan-au')
def _():
    f = lambda p: giao(hop(cau(p, (0, .622, .004), (.128, .095, .104)), hop(chan(p, (.078, .061, .051)), non(doi(p), (.078, .2, .004), (.08, .06, -.006), .052, .050), .01), .03), .062 - p[:, 1], .005)
    ly = lambda p: tru(f(p), 0 * p[:, 0] + np.maximum(np.abs(doi(p)[:, 0] - .077) - .0015, np.maximum(p[:, 2] + .03, p[:, 1] - .5)), .006); return [L('quan', f, *dx(.17, .04, .72, -.13, .13), 1300, w_chan, .0045, .08, vuong=True)]
def giay_dang(p, r=.0): q = doi(p); return q, hop(hop(cau(q, (.082, .035, -.066), (.052 + r, .043, .07)), cau(q, (.079, .04, .01), (.045 + r, .05, .055)), .04), non(q, (.078, .05, .008), (.078, .085, .01), .046, .044), .02)
@mon('giay-tay')
def _():
    f = lambda p: giao(giay_dang(p)[1], .014 - p[:, 1], .003); de = lambda p: giao(giao(giay_dang(p, .004)[1] - .003, p[:, 1] - .016, .003), .001 - p[:, 1], .002); de2 = lambda p: np.where(doi(p)[:, 2] > -.03, de(p), de(p))
    mui = lambda p: giao(f(p) - .0035, np.maximum(np.abs(p[:, 2] + .072) - .004, .02 - p[:, 1]), .002)
    return [L('giay', f, *dx(.15, 0, .12, -.15, .08), 700, w_giay, .0036, .9, .6), L('den', de, *dx(.15, -.006, .03, -.15, .08), 260, w_giay, .0034, .2, .4, f), L('giay2', mui, *dx(.15, .0, .1, -.09, -.05), 160, w_giay, .0026, .7, .4, f)]
@mon('cao-got')
def _():
    def f(p):
        q = doi(p); d = hop(cau(q, (.08, .034, -.07), (.042, .034, .062)), cau(quay(q, (.079, .062, .0), x=-24), (0, 0, 0), (.036, .034, .062)), .03); long = cau(quay(q, (.079, .098, -.018), x=-20), (0, 0, 0), (.03, .044, .07)); return giao(tru(d, long, .005), .004 - q[:, 1], .003)
    got = lambda p: non(doi(p), (.079, .055, .034), (.079, .007, .04), .017, .009); ban = lambda p: non(doi(p), (.079, .1, .003), (.079, .05, -.03), .034, .036)
    no = lambda p: cau(doi(p), (.08, .066, -.106), (.018, .010, .010))
    return [L('giay', f, *dx(.14, -.004, .12, -.15, .08), 700, w_giay, .0032, .7, .6), L('giay', got, *dx(.12, -.008, .09, .0, .07), 160, w_giay, .003, .7, .4, f), L('da', ban, *dx(.13, .01, .14, -.08, .06), 260, w_giay, .004, .1, .6, f), L('nhan', no, *dx(.12, .04, .09, -.13, -.08), 100, w_giay, .0028, .9, .2, f)]

# ================================================================ tủ đồ đợt hai
@mon('toc-bui')                                      # búi cao, tóc mai hai bên
def _():
    g = [lon((s * 5, 64, .206, .026), (s * 32, 46, .222, .03), (s * 58, 24, .216, .024), (s * 72, 2, .212, .015), (s * 73, -20, .208, .010), (s * 70, -32, .203, .003)) for s in (-1, 1)] + [lon((-4, 60, .206, .022), (-20, 44, .222, .024), (-38, 24, .214, .014), (-46, 12, .205, .004))]
    g += [lon((a, 4, .204, .03), (a, 30, .214, .034), (a + (180 - a) * .2, 56, .216, .034), (180, 72, .22, .03)) for a in (92, 116, 140, 164, 196, 220, 244, 268)]
    def bui(p): c = (0, 1.478, .072); d = cau(p, c, (.078, .07, .076)); q = p - V(*c); a = np.arctan2(q[:, 0], q[:, 2]); return d - .006 * np.sin(a * 3 + q[:, 1] * 55)
    vong = lambda p: khoi_vong(p, (0, 1.432, .052), .05, .013, 24)
    f = lambda p: hop(bo_lon(p, vo(p, .010, (.162, .168), 1.085), g, .014, .6), bui(p), .008); return [L('toc', f, (-.26, 1.0, -.26), (.26, 1.57, .27), 2800, w_mot('dau'), .0044, .6, 1.), L('nhan', vong, (-.09, 1.38, -.04), (.09, 1.48, .14), 300, w_mot('dau'), .0035, .7, .5, f)]
def khoi_vong(p, c, R, r, nghieng=0): q = quay(p, c, x=nghieng); return np.sqrt((np.sqrt(q[:, 0] ** 2 + q[:, 2] ** 2) - R) ** 2 + q[:, 1] ** 2) - r
@mon('toc-duoi', duoi=[[0, 1.385, .17], [0, 1.36, .315]])                                     # đuôi ngựa cao, mái thưa
def _():
    g = [lon((a * .8, 62, .206, .024), (a, 44, .224, .025), (a * 1.05, 28, .216, .018), (a * 1.05, 16, .206, .005)) for a in (-40, -22, -4, 14, 34)] + [lon((s * 40, 50, .206, .024), (s * 62, 22, .216, .022), (s * 71, -6, .211, .013), (s * 70, -30, .204, .003)) for s in (-1, 1)]
    g += [lon((a, 2, .204, .03), (a, 28, .214, .034), (a + (180 - a) * .3, 50, .214, .03)) for a in (92, 116, 140, 164, 196, 220, 244, 268)]
    d2 = [[(0, 1.385, .17, .034), (x * .4, 1.43, .25, .044), (x, 1.36, .315, .05), (x * 1.3, 1.22, .325, .046), (x * 1.0, 1.08, .30, .034), (x * 1.6, .98, .315, .005)] for x in (-.035, 0, .035)]
    def f(p):
        d = bo_lon(p, vo(p, .010, (.162, .168), 1.085), g, .014, .6)
        for l in d2: d = hop(d, day(p, l, 6), .016)
        return d
    vong = lambda p: khoi_vong(p, (0, 1.388, .182), .036, .013, 62)
    return [L('toc', f, (-.26, .96, -.26), (.26, 1.5, .39), 3000, w_duoi, .0046, .6, 1.), L('nhan', vong, (-.07, 1.33, .13), (.07, 1.45, .24), 260, w_mot('dau'), .0034, .7, .5, f)]
@mon('toc-xoan')                                     # xoăn bồng
def _():
    ra = np.random.default_rng(7); ds = []
    for i in range(74):
        el = np.degrees(np.arcsin(1 - 1.42 * (i + .5) / 74)); az = (i * 137.508) % 360 - 180
        if abs(az) < 74 and el < 40 - (abs(az) < 40) * 0 and not (abs(az) > 62 and el > 6): continue
        ds.append((*cuc(az, el, .213 + ra.uniform(-.006, .012)), ra.uniform(.036, .05)))
    for a in (-44, -22, 0, 22, 44): ds.append((*cuc(a + ra.uniform(-4, 4), 36 + ra.uniform(-3, 5), .216), ra.uniform(.034, .042)))
    def f(p):
        d = vo(p, .012, (.166, .17), 1.09)
        for x, y, z, r in ds: d = hop(d, cau(p, (x, y, z), r), .016)
        q = p * 95; return d + .0024 * np.sin(q[:, 0] + 2 * np.sin(q[:, 1] * .5)) * np.sin(q[:, 1]) * np.sin(q[:, 2])
    return [L('toc', f, (-.28, 1.0, -.28), (.28, 1.53, .29), 3000, w_mot('dau'), .0046, .4, 1.)]
@mon('toc-hai-bim')                                  # hai chùm hai bên
def _():
    g = [lon((a * .7, 62, .206, .026), (a * .95, 44, .226, .027), (a * 1.05, 28, .22, .021), (a * 1.08, 15, .21, .007)) for a in (-44, -29, -14, 2, 17, 31, 45)]
    g += [lon((180 + s * 4, 60, .206, .026), (180 - s * 28, 34, .212, .034), (180 - s * 66, 14, .21, .032), (s * 98, 16, .216, .022)) for s in (-1, 1)] + [lon((s * 66, 44, .206, .026), (s * 80, 24, .214, .028), (s * 94, 14, .216, .02)) for s in (-1, 1)] + [lon((180 - s * 18, 6, .206, .03), (180 - s * 52, -4, .206, .03), (s * 100, 8, .212, .018)) for s in (-1, 1)]
    def f(p):
        d = bo_lon(p, vo(p, .012, (.164, .17), 1.085), g, .014, .66); q = doi(p)
        for x in (-.022, .022): d = hop(d, day(q, [(.215, 1.3, .035, .028), (.268, 1.335, .04 + x, .042), (.315, 1.26, .045 + x * 1.5, .047), (.312, 1.14, .045 + x * 1.4, .036), (.335, 1.05, .04 + x * 2, .005)], 6), .014)
        return d
    vong = lambda p: khoi(quay(doi(p), (.226, 1.305, .036), z=-58), (.032, .011, .032), .01)
    return [L('toc', f, (-.38, 1.0, -.26), (.38, 1.5, .26), 3200, w_bim, .0048, .6, 1.), L('nhan', vong, *dx(.28, 1.25, 1.36, -.02, .09), 260, w_mot('dau'), .0036, .7, .5, f)]

def ong_ao(p, day_, r, gau, no=.0, het=.93):         # thân áo + hai tay áo, gấu ở độ cao gau
    y = p[:, 1]; d = hop(hop(than(p) - day_, cau(p, (0, .595, .002), (.128 + no, .17, .102 + no)), .03), tay_ao(p, r, het), .03); return tru(giao(d, gau - y, .012), non(p, (0, .985, .012), (0, 1.2, .012), .058, .058), .01)
def co_tay(p, r, t, w=.02, day_=.006): q = doi(p); s = (q - VT['khuP']) @ U; v = dai(q - VT['khuP'] - np.outer(s, U)); return np.maximum(np.abs(v - r) - day_, np.abs(s - t) - w) - .003
def vong_co(p, r, y0, y1, day_=.007, loe=0.): q = np.sqrt(p[:, 0] ** 2 + (p[:, 2] - .010) ** 2); y = p[:, 1]; return np.maximum(np.abs(q - r - (y1 - y) * loe) - day_, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2) - .003
def dai_gau(p, day_, y0, y1, no=.0): return np.maximum(hop(than(p) - day_, cau(p, (0, .595, .002), (.128 + no, .17, .102 + no)), .03), np.abs(p[:, 1] - (y0 + y1) / 2) - (y1 - y0) / 2) - .002
def sao(p, c, R, day_=.008):                         # ngôi sao năm cánh dán trước ngực
    x, y = p[:, 0] - c[0], p[:, 1] - c[1]; a = np.arctan2(x, y); r = np.sqrt(x * x + y * y); k = 2 * np.pi / 5; a = np.abs((a + k / 2) % k - k / 2); return np.maximum((r * np.cos(a) - R * .5) * .55 + (r * np.sin(a)) * .8 - R * .16, p[:, 2] + .02)
@mon('ao-thun', tay='tay-tran')
def _():
    ao = lambda p: ong_ao(p, .017, (.06, .06, .06), .545, .004, -.35); hinh = lambda p: tam_ao(p, ao, .0035, sao(p, (0, .84), .05)); c = che_cung(ao); C = lambda *a, **k: L(*a, che=c, **k)
    return [L('chinh', ao, *dx(.3, .52, 1.0, -.14, .14), 1500, W_AO, .0044, vuong=True), C('nhan', vong_co_thun, *dx(.09, .93, 1.0, -.08, .1), 300, W_AO, vox=.003), C('phu', hinh, *dx(.07, .78, .9, -.14, -.05), 220, W_AO, vox=.0028)]
vong_co_thun = lambda p: vong_co(p, .062, .955, .978, .005, .5)
def tam_ao(p, ao, day_, vung, mep=.003): return giao(ao(p) - day_, vung, mep)
@mon('hoodie', tay='ban-tay')
def _():
    ao = lambda p: ong_ao(p, .026, (.066, .062, .056), .56, .02, .86); mu = lambda p: tru(day(doi(p), [(0, .945, -.094, .015), (.055, .962, -.074, .023), (.092, .985, -.005, .032), (.07, .995, .075, .042), (0, .975, .115, .05)], 6), non(p, (0, .97, .012), (0, 1.2, .0), .055, .07), .01)
    tui = lambda p: tam_ao(p, ao, .007, np.maximum(np.maximum(np.abs(p[:, 0]) - .085 + np.maximum(p[:, 1] - .64, 0) * .55, np.abs(p[:, 1] - .655) - .042), p[:, 2] + .02), .005); gau = lambda p: dai_gau(p, .028, .545, .575, .02); ct = lambda p: co_tay(p, .048, .157)
    d1 = lambda p: day(doi(p), [(.03, .945, -.108, .0045), (.034, .90, -.125, .0045), (.031, .845, -.126, .0045), (.031, .835, -.126, .0075)], 4); c = che_cung(ao, mu); C = lambda *a, **k: L(*a, che=c, **k)
    return [L('chinh', ao, *dx(.36, .5, 1.0, -.16, .16), 2000, W_AO, .0045, vuong=True), C('chinh', mu, *dx(.15, .9, 1.06, -.14, .19), 900, W_AO, vox=.0042), C('chinh2', tui, *dx(.11, .59, .72, -.16, -.03), 260, W_AO, vox=.0032), C('chinh2', gau, *dx(.18, .53, .59, -.16, .16), 320, W_AO, vox=.0036), C('chinh2', ct, *dx(.36, .56, .72, -.08, .08), 300, w_tay, vox=.0034), C('nhan', d1, *dx(.06, .8, .97, -.15, -.08), 260, W_AO, vox=.0024, bong=.3)]
@mon('khoac', tay='ban-tay')                         # áo khoác bóng chày: thân một màu, tay một màu
def _():
    mo = lambda p: np.maximum(np.abs(p[:, 0]) - .022 - np.maximum(p[:, 1] - .80, 0) * .22, p[:, 2] + .01)
    ao = lambda p: tru(tru(giao(hop(than(p) - .026, cau(p, (0, .595, .002), (.148, .17, .122)), .03), .56 - p[:, 1], .01), non(p, (0, .985, .012), (0, 1.2, .012), .06, .06), .01), mo(p), .005); ta = lambda p: tay_ao(p, (.066, .061, .055), .86)
    trong = lambda p: giao(giao(than(p) - .011, np.maximum(np.abs(p[:, 0]) - .08, p[:, 2] + .01), .004), .6 - p[:, 1], .004); gau = lambda p: tru(dai_gau(p, .028, .545, .577, .02), mo(p), .003); ct = lambda p: co_tay(p, .047, .157); cv = lambda p: tru(vong_co(p, .068, .965, .995, .007, .35), np.maximum(np.abs(p[:, 0]) - .03, p[:, 2]), .004)
    vien = lambda p: tam_ao(p, lambda q: than(q) - .027, .002, np.maximum(np.maximum(np.abs(np.abs(p[:, 0]) - .024 - np.maximum(p[:, 1] - .80, 0) * .22) - .0035, p[:, 2] + .01), np.abs(p[:, 1] - .76) - .185), .002); hieu = lambda p: tam_ao(p, lambda q: than(q) - .026, .005, sao(p, (-.075, .875), .032)); c = che_cung(ao, ta); C = lambda *a, **k: L(*a, che=c, **k)
    return [L('chinh', ao, *dx(.18, .53, 1.03, -.16, .16), 1500, W_AO, .0044, .1, vuong=True), C('phu', ta, *dx(.36, .59, 1.02, -.09, .09), 1200, W_AO, vox=.0044, bong=.12, vuong=True), C('trang', trong, *dx(.1, .59, 1.0, -.13, 0), 240, W_AO, vox=.004), C('nhan', gau, *dx(.18, .53, .59, -.16, .16), 320, W_AO, vox=.0036), C('nhan', ct, *dx(.36, .56, .72, -.08, .08), 300, w_tay, vox=.0034), C('nhan', cv, *dx(.11, .94, 1.02, -.1, .12), 320, W_AO, vox=.0032), C('vang', vien, *dx(.09, .57, .95, -.16, -.03), 240, W_AO, vox=.0026, bong=.8), C('nhan', hieu, (-.12, .82, -.16), (-.03, .92, -.04), 120, W_AO, vox=.0026)]
@mon('ao-len', tay='ban-tay')                        # len cổ lọ, hai sọc ngực
def _():
    van = lambda p: .0016 * np.cos(np.arctan2(p[:, 0], p[:, 2]) * 34)
    ao = lambda p: ong_ao(p, .021, (.061, .057, .051), .555, .012, .88); soc = lambda y0: (lambda p: tam_ao(p, ao, .0028, np.abs(p[:, 1] - y0) - .011, .002)); cl = lambda p: vong_co(p, .06, .955, 1.02, .011, .12) - van(p); gau = lambda p: dai_gau(p, .023, .54, .572, .012) - van(p); ct = lambda p: co_tay(p, .044, .157); c = che_cung(ao); C = lambda *a, **k: L(*a, che=c, **k)
    gh = lambda f: (lambda p: np.maximum(f(p), np.abs(p[:, 0]) - .118))
    return [L('chinh', ao, *dx(.36, .5, 1.0, -.15, .15), 1900, W_AO, .0045, vuong=True), C('nhan', gh(soc(.862)), *dx(.14, .84, .89, -.15, .15), 300, W_AO, vox=.0034), C('phu', gh(soc(.828)), *dx(.14, .81, .85, -.15, .15), 300, W_AO, vox=.0034), C('chinh', cl, *dx(.1, .93, 1.04, -.1, .12), 700, W_AO, vox=.0034), C('chinh2', gau, *dx(.17, .52, .59, -.15, .15), 400, W_AO, vox=.0036), C('chinh2', ct, *dx(.36, .56, .72, -.08, .08), 300, w_tay, vox=.0034)]
@mon('ao-dai', tay='ban-tay', vay=True, chung=.03)
def _():
    ao = lambda p: tru(giao(hop(than(p) - .010, tay_ao(p, (.05, .044, .042), .97), .025), .66 - p[:, 1], .006), non(p, (0, .985, .012), (0, 1.2, .012), .055, .055), .008)
    def ta(p):                                       # hai tà trước sau, xẻ hai bên
        y = p[:, 1]; t = np.clip((.70 - y) / .55, 0, 1); g = 1 + .008 * np.cos(p[:, 0] * 70) * t; r = ((p[:, 0] / (.124 + .034 * muot(0, .35, t) + .012 * t)) ** 4 + (p[:, 2] / ((.113 + .024 * t) * g)) ** 4) ** .25; d = (r - 1) * .1; d = np.maximum(d, -(d + .011)); return giao(giao(giao(d, .15 - y, .005), y - .70, .005), (.012 + .03 * t) * muot(.67, .62, y) - np.abs(p[:, 2]), .004)
    cv = lambda p: tru(vong_co(p, .057, .962, 1.008, .004, .12), np.maximum(np.abs(p[:, 0]) - .005 - np.maximum(p[:, 1] - .99, 0) * .7, p[:, 2]), .002)
    def hoa(cs, f):
        def g(p):
            d = np.full(len(p), .05, F)
            for x, y, R in cs:
                z = mat_z(f, x, y); d = np.minimum(d, cau(p, (x, y, z - .004), (R * .36, R * .36, .005)))
                for a in np.radians(np.arange(5) * 72 + x * 900): d = np.minimum(d, cau(quay(p, (x + np.sin(a) * R * .62, y + np.cos(a) * R * .62, z - .001), z=-np.degrees(a)), (0, 0, 0), (R * .30, R * .44, .0042)))
            return d
        return g
    h1 = hoa([(-.055, .27, .03), (.02, .22, .034), (.075, .28, .022), (-.012, .33, .02), (-.085, .2, .02), (.045, .37, .014)], ta); h2 = hoa([(-.062, .90, .02), (-.03, .865, .015), (-.085, .855, .013)], ao); nut = lambda p: np.minimum.reduce([cau(p, (x, y, mat_z(ao, x, y) - .002), .0058) for x, y in ((.0, .962), (.028, .945), (.055, .925), (.078, .9))]); c = che_cung(ao); C = lambda *a, **k: L(*a, che=c, **k)
    return [L('chinh', ao, *dx(.35, .59, 1.02, -.13, .13), 1700, W_AO, .0042, .2, vuong=True), L('chinh', ta, *dx(.18, .13, .72, -.16, .16), 1500, lambda p: w_vay(p, .69, .36, True), .0044, .2, vuong=True), C('chinh2', cv, *dx(.08, .94, 1.03, -.08, .09), 320, W_AO, vox=.0028, bong=.2), L('nhan', h1, *dx(.13, .17, .41, -.17, -.05), 620, lambda p: w_vay(p, .69, .36, True), .0026, .4), C('nhan', h2, (-.12, .82, -.14), (0, .94, -.05), 260, W_AO, vox=.0022, bong=.4), C('vang', nut, *dx(.1, .88, .98, -.13, -.03), 160, W_AO, vox=.0022, bong=.9)]

def chan_quan(p, r, het): return giao(hop(cau(p, (0, .622, .004), (.128, .095, .104)), chan(p, r), .03), het - p[:, 1], .005)
@mon('jean')
def _():
    f = lambda p: chan_quan(p, (.08, .067, .06), .085); g = lambda p: np.maximum(np.maximum(chan(p, (.08, .072, .068)), -(chan(p, (.08, .072, .068)) + .012)), np.abs(p[:, 1] - .092) - .017) - .003; return [L('quan', f, *dx(.17, .07, .72, -.13, .13), 1300, w_chan, .0045, .05, vuong=True), L('quan2', g, *dx(.17, .06, .13, -.1, .1), 500, w_chan, .0036, .05, 1., f)]
@mon('quan-ngan', chan=True)
def _():
    f = lambda p: giao(hop(cau(p, (0, .622, .004), (.13, .095, .106)), non(doi(p), (.07, .56, 0), (.082, .33, 0), .082, .078), .025), .365 - p[:, 1], .006); g = lambda p: np.maximum(np.abs(non(doi(p), (.07, .56, 0), (.082, .33, 0), .082, .078) - .002) - .004, np.abs(p[:, 1] - .374) - .012) - .002; return [L('quan', f, *dx(.18, .35, .72, -.13, .13), 1000, w_chan, .0045, .05, vuong=True), L('quan2', g, *dx(.19, .34, .4, -.1, .1), 420, w_chan, .0036, .05, 1., f)]
@mon('vay-xep', chan=True, vay=True, chung=.26)
def _():
    def f(p):
        y = p[:, 1]; t = np.clip((.70 - y) / .27, 0, 1); a = np.arctan2(p[:, 0], p[:, 2]) * 18 / (2 * np.pi); rang = np.abs((a % 1) - .5) * 2; d = (np.sqrt(p[:, 0] ** 2 + (p[:, 2] / .92) ** 2) - (.150 + .082 * t) - (rang - .5) * .02 * t) * .72; d = np.maximum(d, -(d + .012 + .02 * (1 - t))); return giao(giao(d, .43 - y, .004), y - .70, .006)
    s = lambda p: np.maximum(f(p) - .0022, np.abs(p[:, 1] - .455) - .007); return [L('quan', f, *dx(.27, .41, .72, -.25, .25), 1900, lambda p: w_vay(p, .69, .50), .0046, .05), L('quan2', s, *dx(.27, .44, .47, -.25, .25), 700, lambda p: w_vay(p, .69, .50), .0036, .05, .6, f)]
@mon('sneaker')
def _():
    f = lambda p: giao(hop(giay_dang(p, .004)[1] - .004, non(doi(p), (.078, .06, .008), (.078, .102, .010), .05, .047), .01), .022 - p[:, 1], .004); de = lambda p: giao(giao(giay_dang(p, .008)[1] - .009, p[:, 1] - .029, .005), .001 - p[:, 1], .004); mui = lambda p: np.maximum(f(p) - .004, np.maximum(p[:, 2] + .102, p[:, 1] - .052)) - .001
    day_ = lambda p: np.minimum.reduce([giao(f(p) - .006, np.maximum(np.maximum(np.abs(p[:, 2] + z) - .0045, np.abs(doi(p)[:, 0] - .08) - .021), .06 - p[:, 1]), .003) for z in (.038, .055, .072)]); soc = lambda p: np.maximum(f(p) - .003, np.maximum(np.abs(p[:, 2] + .004 + (p[:, 1] - .05) * .7) - .008, .03 - p[:, 1])) - .001
    return [L('giay', f, *dx(.16, .01, .12, -.16, .09), 800, w_giay, .0036, .15, .6), L('trang', de, *dx(.16, -.006, .045, -.17, .09), 420, w_giay, .0036, .1, .3, f), L('trang', mui, *dx(.16, .015, .07, -.17, -.09), 220, w_giay, .003, .15, .3, f), L('trang', day_, *dx(.12, .05, .12, -.1, -.02), 300, w_giay, .0024, .1, .3, f), L('giay2', soc, *dx(.16, .02, .11, -.04, .05), 220, w_giay, .003, .2, .3, f)]
@mon('bot')
def _():
    f = lambda p: giao(tru(hop(giay_dang(p, .002)[1] - .002, non(doi(p), (.078, .06, .008), (.077, .2, .006), .05, .053), .02), non(doi(p), (.077, .195, .006), (.077, .3, .006), .046, .05), .004), .014 - p[:, 1], .003); g = lambda p: np.maximum(np.abs(non(doi(p), (.078, .06, .008), (.077, .2, .006), .05, .053) - .002) - .005, np.abs(p[:, 1] - .2) - .012) - .003; de = lambda p: giao(giao(giay_dang(p, .005)[1] - .005, p[:, 1] - .018, .003), .001 - p[:, 1], .002)
    return [L('giay', f, *dx(.15, 0, .26, -.15, .09), 1000, w_bot, .0038, .7, .6), L('giay2', g, *dx(.15, .17, .23, -.07, .08), 340, w_bot, .0034, .3, .4, f), L('den', de, *dx(.15, -.006, .035, -.16, .09), 260, w_giay, .0036, .2, .4, f)]
def w_bot(p): W = np.zeros((len(p), len(XUONG)), F); k = muot(.07, .13, p[:, 1]); P_ = p[:, 0] > 0; W = w_giay(p) * (1 - k)[:, None]; W[P_, SO['goiP']] += k[P_]; W[~P_, SO['goiT']] += k[~P_]; return W

# ---------------------------------------------------------------- đồ kèm (gắn vào đầu)
DAU = w_mot('dau')
@mon('kinh')
def _():
    zs = mat_z(so, .074, 1.19) - .012
    def f(p): q = quay(doi(p), (.076, 1.19, zs), y=14); d = np.sqrt((np.sqrt((q[:, 0] / 1.06) ** 2 + (q[:, 1]) ** 2) - .047) ** 2 + q[:, 2] ** 2) - .0052; e = doi(p); d = np.minimum(d, day(e, [(0, 1.2, zs - .022, .0045), (.014, 1.203, zs - .02, .0045), (.03, 1.196, zs - .013, .0045)], 4)); return np.minimum(d, day(e, [(.124, 1.2, zs + .018, .0048), (.178, 1.202, zs + .075, .0048), (.2, 1.2, -.01, .0048), (.202, 1.19, .03, .0045)], 5))
    return [L('nhan', f, *dx(.22, 1.12, 1.26, -.25, .05), 1100, DAU, .0026, .8, .3)]
@mon('no-toc')
def _():
    def f(p): q = quay(p, (.13, 1.405, -.10), z=-32, y=-28); e = doi(q); d = cau(quay(e, (.05, .006, 0), z=16), (0, 0, 0), (.052, .036, .022)); d = tru(d, cau(e, (.058, .006, -.022), (.03, .012, .012)), .008); d = hop(d, day(e, [(.006, -.008, .006, .012), (.026, -.045, .012, .015), (.04, -.07, .012, .010)], 4), .006); return hop(d, cau(q, (0, 0, -.006), (.017, .021, .021)), .003)
    return [L('nhan', f, (-.0, 1.28, -.24), (.27, 1.52, .04), 800, DAU, .0034, .35)]
@mon('mu-noi')                                       # mũ nồi
def _():
    f = lambda p: hop(hop(cau(quay(p, (.03, 1.442, .02), z=-11, x=-6), (0, 0, 0), (.226, .074, .218)), cau(quay(p, (.005, 1.375, .0), z=-8, x=-6), (0, 0, 0), (.222, .055, .214)), .02), day(p, [(.045, 1.50, .02, .009), (.05, 1.54, .02, .008)]), .008); return [L('phu', f, (-.25, 1.33, -.24), (.29, 1.57, .27), 1000, DAU, .0046, .05)]
@mon('mu-gac')                                       # mũ gác cổng
def _():
    q = lambda p: quay(p, (0, 1.415, .012), x=-6); tru_ = lambda p, r, y0, y1: np.maximum(np.sqrt((q(p)[:, 0]) ** 2 + (q(p)[:, 2] / .98) ** 2) - r + (q(p)[:, 1]) * .06, np.abs(q(p)[:, 1] - (y0 + y1) / 2) - (y1 - y0) / 2) - .006
    f = lambda p: tru_(p, .188, -.05, .105); d = lambda p: tru_(p, .1935, -.05, -.015); d2 = lambda p: tru_(p, .184, .094, .1045); h = lambda p: cau(p, (0, 1.452, -.186), (.024, .028, .012)); return [L('chinh', f, *dx(.22, 1.37, 1.57, -.21, .24), 700, DAU, .0048, .1), L('vang', d, *dx(.23, 1.36, 1.45, -.23, .25), 420, DAU, .004, .8, .4, f), L('vang', d2, *dx(.22, 1.51, 1.57, -.21, .24), 420, DAU, .004, .8, .4, f), L('vang', h, *dx(.04, 1.42, 1.51, -.23, -.17), 120, DAU, .0026, .9, .2, f)]
@mon('tai-meo')
def _():
    b = lambda p: giao(day(doi(p), [(.222, 1.24, -.01, .0085), (.205, 1.36, -.012, .009), (.13, 1.452, -.014, .0095), (0, 1.49, -.014, .0095)], 6), 1.2 - p[:, 1]); tai_ = lambda k: (lambda p: (lambda e: giao(giao(giao(e[:, 0] * .86 + e[:, 1] * .5, -e[:, 0] * .86 + e[:, 1] * .5, .03) - .056 * k, -e[:, 1] - .04, .01), np.abs(e[:, 2] + (.016 if k < 1 else 0)) - (.022 if k == 1 else .010), .022))(quay(doi(p), (.128, 1.488, -.014), z=-24)))
    f = lambda p: hop(b(p), tai_(1)(p), .008); return [L('den', f, *dx(.25, 1.18, 1.62, -.06, .04), 1100, DAU, .0038, .3), L('nhan', tai_(.62), *dx(.25, 1.42, 1.6, -.06, .0), 240, DAU, .0032, .1, .3, f)]

if __name__ == '__main__':
    for t in sys.argv[sys.argv.index('--') + 1:]:
        if t == 'xuong': ghi_xuong(os.path.join(O_DAY, '..', 'game', 'xuong.js')); print('XONG xuong'); continue
        f, meta = MON[t]; NHE[:] = 1., 1.; ghi(t, f(), RA, dict(meta, id=t, dau=int(t == 'dau' or t.startswith('toc-') or t in ('kinh', 'no-toc', 'mu-noi', 'mu-gac', 'tai-meo')))); NHE[:] = .36, 1.3; ghi(t + '.nhe', f(), RA, dict(meta, id=t, dau=int(t == 'dau' or t.startswith('toc-') or t in ('kinh', 'no-toc', 'mu-noi', 'mu-gac', 'tai-meo'))))
