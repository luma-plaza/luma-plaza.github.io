"""Dựng tranh + lưới cho cá 3D của Reef từ tranh gốc nét cao (nguon/reef-ca-goc, không nằm trong git).
Tách vây ngực và vây bụng khỏi thân, vẽ bù phần thân bị che, loang màu ra ngoài viền.
Chạy từ gốc repo: python tools/lam_ca3d.py
Ra: fish/sprites/hd/<loài>-<màu>.webp (1024x512) và fish/game/ca-hinh.js (đường viền thân, ô lưới vây)."""
import json, os
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd

W, H, SRC, OUT = 1024, 512, 'nguon/reef-ca-goc', 'fish/sprites/hd'
# day: bề dày so với bề cao; mat: bán kính mắt; mieng: y của miệng; xoa: vùng xóa thêm (vây bên kia lấp ló)
CA = {
 'koi': {'day': .66, 'mat': 23, 'mieng': 256,
    'top': [(168,187),(200,182),(230,182),(260,173),(300,153),(350,131),(400,116),(450,109),(500,109),(550,118),(600,132),(650,154),(700,184),(740,214),(760,233),(774,247)],
    'bot': [(168,267),(200,274),(230,266),(260,268),(300,279),(350,296),(400,309),(450,315),(500,319),(550,320),(600,315),(650,303),(700,289),(725,281),(750,271),(765,261),(774,250)],
    'eye': (690,232), 'tail': 205, 'xoa': [(338,300),(602,318),(602,430),(338,430)],
    'fins': {'nguc': {'poly': [(598,293),(586,285),(560,288),(540,289),(500,291),(470,304),(455,324),(446,350),(443,371),(465,379),(490,377),(520,366),(550,346),(577,318),(596,302)], 'root': (586,297)},
             'bung': {'poly': [(466,317),(440,311),(400,313),(375,321),(359,350),(350,385),(346,404),(362,411),(400,399),(430,376),(446,353),(455,330)], 'root': (458,318)}}},
 'guppy': {'day': .66, 'mat': 19, 'mieng': 208,
    'top': [(296,196),(330,184),(370,180),(420,173),(470,166),(500,163),(550,165),(600,170),(640,179),(670,190),(690,200),(699,206)],
    'bot': [(296,240),(330,254),(360,260),(390,258),(420,260),(450,266),(480,275),(520,286),(550,289),(590,284),(630,262),(660,245),(685,222),(699,210)],
    'eye': (656,208), 'tail': 345,
    'fins': {'bung': {'poly': [(540,288),(500,284),(478,312),(461,335),(448,370),(456,373),(492,352),(522,322)], 'root': (528,289)}}},
 'goldfish': {'day': .80, 'mat': 20, 'mieng': 255,
    'top': [(238,186),(260,180),(280,170),(310,148),(350,130),(390,127),(425,130),(460,148),(490,166),(520,183),(550,208),(568,235),(578,251)],
    'bot': [(238,216),(258,235),(275,270),(290,315),(305,345),(330,358),(370,366),(400,365),(450,351),(490,331),(530,305),(560,278),(578,257)],
    'eye': (521,248), 'tail': 252,
    'fins': {'nguc': {'poly': [(456,310),(446,309),(425,320),(400,337),(393,378),(402,382),(428,372),(447,350),(456,322)], 'root': (452,316)},
             'bung': {'poly': [(397,366),(350,366),(319,383),(303,420),(274,460),(285,466),(322,457),(357,432),(382,402),(396,374)], 'root': (390,370)}}},
 'neon': {'day': .56, 'mat': 27, 'mieng': 206,
    'top': [(150,183),(175,177),(210,178),(250,174),(300,165),(350,152),(400,135),(455,117),(500,119),(550,121),(600,129),(650,145),(690,164),(720,180),(740,194),(750,203)],
    'bot': [(150,231),(175,229),(210,224),(230,226),(270,243),(320,262),(370,275),(420,281),(480,289),(530,292),(580,289),(630,276),(680,260),(715,242),(735,225),(750,209)],
    'eye': (695,202), 'tail': 178,
    'fins': {'bung': {'poly': [(468,288),(430,282),(397,288),(378,320),(364,354),(376,357),(412,342),(442,317),(466,296)], 'root': (460,289)}}},
 'betta': {'day': .56, 'mat': 16, 'mieng': 224,
    'top': [(255,190),(275,179),(300,177),(330,168),(370,157),(400,153),(440,156),(480,161),(520,172),(560,191),(590,208),(606,221)],
    'bot': [(255,222),(280,242),(310,252),(350,257),(390,264),(430,273),(470,278),(500,275),(530,269),(560,257),(590,238),(606,227)],
    'eye': (566,222), 'tail': 290,
    'fins': {'bung': {'poly': [(501,277),(475,280),(456,308),(445,345),(425,385),(406,430),(411,447),(440,398),(474,353),(499,316)], 'root': (490,280)}}},
 'angel': {'day': .28, 'mat': 16, 'mieng': 200,
    'top': [(165,199),(185,195),(200,190),(215,172),(235,140),(260,120),(290,112),(320,114),(350,128),(380,148),(410,170),(430,186),(443,197)],
    'bot': [(165,238),(185,241),(200,250),(220,285),(240,305),(265,313),(300,312),(330,303),(355,290),(385,265),(410,240),(430,218),(443,203)],
    'eye': (404,197), 'tail': 190,
    'fins': {'bung': {'poly': [(362,290),(335,294),(318,335),(280,385),(205,448),(206,456),(255,440),(232,478),(240,484),(300,450),(337,402),(357,340)], 'root': (350,295)}}},
 'discus': {'day': .24, 'mat': 20, 'mieng': 268,
    'top': [(110,204),(125,192),(140,165),(170,125),(210,95),(250,80),(290,85),(330,115),(365,155),(395,190),(415,220),(430,245),(438,261)],
    'bot': [(110,258),(125,268),(140,295),(170,330),(210,355),(250,368),(290,372),(330,362),(370,335),(395,313),(415,291),(430,276),(438,268)],
    'eye': (391,239), 'tail': 120,
    'fins': {'bung': {'poly': [(357,346),(340,344),(316,372),(298,406),(243,440),(245,450),(262,452),(238,474),(244,478),(290,453),(330,412),(354,370)], 'root': (347,350)}}},
 'arowana': {'day': .46, 'mat': 19, 'mieng': 118,
    'top': [(110,122),(130,118),(150,110),(180,88),(220,60),(270,46),(340,44),(420,42),(500,48),(560,60),(620,80),(670,98),(700,106),(712,113)],
    'bot': [(110,160),(130,172),(150,178),(185,190),(230,212),(270,226),(310,222),(360,222),(420,227),(480,225),(540,218),(590,208),(640,193),(675,165),(700,138),(712,120)],
    'eye': (647,123), 'tail': 125, 'xoa': [(388,229),(566,217),(572,230),(520,300),(340,300)],
    'fins': {'nguc': {'poly': [(558,194),(530,197),(480,212),(430,245),(400,266),(353,283),(357,292),(420,283),(470,267),(511,247),(541,222),(560,203)], 'root': (552,198)},
             'bung': {'poly': [(388,221),(350,220),(324,236),(310,257),(292,269),(298,275),(341,262),(372,242)], 'root': (380,222)}}}}

def poly(shape, pts):
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255, cv2.LINE_AA); return m

def khop(im, goc):
    """Căn tranh màu khác khớp với tranh thường (lệch vài điểm do hai lần vẽ), theo bóng của con cá."""
    a, b = (cv2.GaussianBlur(x[..., 3], (0, 0), 4).astype(np.float32) / 255 for x in (goc, im)); M = np.eye(2, 3, dtype=np.float32)
    _, M = cv2.findTransformECC(a, b, M, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), None, 5)
    rgb = loang(im[..., :3], im[..., 3]); f = lambda x, v: cv2.warpAffine(x, M, (a.shape[1], a.shape[0]), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=v)
    return np.dstack([f(rgb, cv2.BORDER_REPLICATE), f(im[..., 3], cv2.BORDER_CONSTANT)])

def loang(rgb, a, nguong=200):
    i = nd.distance_transform_edt(a < nguong, return_distances=False, return_indices=True); return rgb[i[0], i[1]]

def main():
    os.makedirs(OUT, exist_ok=True); hinh = {}
    for ten, c in CA.items():
        for mau in ('normal', 'gold', 'rainbow'):
            im = np.array(Image.open(f'{SRC}/{ten}-{mau}-hd.png').convert('RGBA')); h, w = im.shape[:2]
            if mau == 'normal': tranh, gop = im, np.zeros((h, w), np.uint8)
            else: im = khop(im, tranh)
            rgb, a = im[..., :3].copy(), im[..., 3].copy(); at = np.zeros((H, W, 4), np.uint8)
            than = poly((h, w), c['top'] + c['bot'][::-1]); che = np.zeros((h, w), np.uint8); vay = {}; cao = 8
            for f in c['fins'].values(): p = np.array(f['poly']); f['at'] = (w + 14, cao); cao += int(p[:, 1].max() - p[:, 1].min()) + 14
            for n, f in c['fins'].items():
                m = cv2.GaussianBlur(cv2.erode(poly((h, w), f['poly']), np.ones((3, 3))), (3, 3), 0); vay[n] = (loang(rgb, np.minimum(a, m), 230), (a.astype(np.uint16) * m // 255).astype(np.uint8)); che = np.maximum(che, cv2.dilate(poly((h, w), f['poly']), np.ones((7, 7))))
            # thân dưới vây: soi gương vảy ngay phía trên vây xuống, mép trộn mềm
            goc = loang(rgb, a); ya = np.full(w, h); cot = np.where((che > 0).any(0))[0]; ya[cot] = (che > 0).argmax(0)[cot]; ya[cot] = nd.uniform_filter1d(ya[cot].astype(float), 25).astype(int) - 3
            yy, xx = np.mgrid[:h, :w]; guong = goc[np.clip(np.where(yy > ya, 2 * ya - yy, yy), 0, h - 1), xx]
            k = cv2.GaussianBlur(((che > 0) | ((yy > ya) & (che.max(0) > 0))).astype(np.float32), (9, 9), 0)[..., None]; nen = (goc * (1 - k) + guong * k).astype(np.uint8)
            vung = che > 0
            if 'xoa' in c: vung |= poly((h, w), c['xoa']) > 0
            a2 = np.where(vung & (than < 128), 0, a); a2 = np.maximum(a2, than)
            at[:h, :w, :3] = loang(nen, a2); at[:h, :w, 3] = a2
            for n, (r, m) in vay.items():
                p = np.array(c['fins'][n]['poly']); x0, y0_ = p.min(0) - 3; x1, y1 = p.max(0) + 3; X, Y = c['fins'][n]['at']
                at[Y:Y + y1 - y0_, X:X + x1 - x0, :3] = r[y0_:y1, x0:x1]; at[Y:Y + y1 - y0_, X:X + x1 - x0, 3] = m[y0_:y1, x0:x1]
                c['fins'][n]['src'] = [int(v) for v in (x0, y0_, x1 - x0, y1 - y0_)]
            Image.fromarray(at, 'RGBA').save(f'{OUT}/{ten}-{mau}.webp', quality=88, method=6, alpha_quality=92, exact=True)
            gop = np.maximum(gop, a2)
            if mau == 'rainbow':
                a2 = gop; o = 14; trong = cv2.erode(than, np.ones((19, 19)), borderValue=0); cells = [[x, y] for y in range(0, h, o) for x in range(0, w, o) if a2[y:y + o, x:x + o].max() > 8 and trong[y:y + o, x:x + o].min() < 128]
                hinh[ten] = {'w': W, 'h': H, 'cell': o, 'cells': cells, 'top': c['top'], 'bot': c['bot'], 'eye': c['eye'], 'tail': c['tail'], 'day': c['day'], 'mat': c['mat'], 'mieng': c['mieng'], 'x0': int(np.where(tranh[..., 3].max(0) > 24)[0].min()), 'x1': int(np.where(tranh[..., 3].max(0) > 24)[0].max())}
        hinh[ten]['fins'] = {n: {k: f[k] for k in ('root', 'at', 'src')} for n, f in c['fins'].items()}
    open('fish/game/ca-hinh.js', 'w', encoding='utf8', newline='\n').write('/* Sinh tự động bằng tools/lam_ca3d.py, đừng sửa tay. Đường viền thân và ô lưới vây, đơn vị điểm ảnh của tranh 1024x512. */\nwindow.REEF_HINH = ' + json.dumps(hinh, separators=(',', ':')) + ';\n')

if __name__ == '__main__': main()
