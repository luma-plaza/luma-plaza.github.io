"""Tiếng phố đêm: pho/audio/nen.m4a (nền lặp) + pho/audio/tieng.m4a + bảng vị trí pho/audio/tieng.js.
Nguồn: pho/tools/goc/*.flac, sinh bằng poker/tools/am-thanh/sinh.py từ pho/tools/goc/pho.json
(Stable Audio 3 Small SFX / Medium và ACE-Step 1.5, chạy trên máy qua ComfyUI). Tiếng chào, tiếng chạm tổng hợp bằng numpy.
Chạy từ gốc repo: python pho/tools/lam_tieng_pho.py  (cần ffmpeg, numpy)."""
import json, subprocess, sys
import numpy as np
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
G, A, SR = Path('pho/tools/goc'), Path('pho/audio'), 44100
rng = np.random.default_rng(7)


def doc(ten):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(G / f'{ten}.flac'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)


def loc(a, thap=0, cao=0, bac=2):
    """Lọc trong miền tần số; phép lọc là vòng tròn nên đoạn lặp vẫn liền mạch."""
    f = np.fft.rfftfreq(len(a), 1 / SR); H = np.ones_like(f)
    if thap: H *= (f / thap) ** bac / (1 + (f / thap) ** bac)
    if cao: H *= 1 / (1 + (f / cao) ** bac)
    return np.fft.irfft(np.fft.rfft(a) * H, len(a))


def rms(a): return float(np.sqrt(np.mean(a * a)) + 1e-12)
def dat(a, db): return a * (10 ** (db / 20) / rms(a))


def ghi(x, out, br):
    x = np.atleast_2d(x.T).T
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-c:a', 'aac', '-b:a', br,
                    '-movflags', '+faststart', str(out)], input=x.astype(np.float32).tobytes(), check=True)


# ---------- nền ----------
L = int(SR * 160 / 3)          # 53,333 s = 16 ô nhịp ở 72 bpm
X = int(SR * 10 / 3)           # một ô nhịp để hòa đuôi vào đầu


def vong(a, bo=1.0):
    """Đoạn lặp dài đúng L: thiếu thì nối thêm bằng hòa công suất đều, rồi gập đuôi lên đầu."""
    a = a[int(bo * SR):-int(.6 * SR)]
    t = np.linspace(0, np.pi / 2, X); s = a.copy()
    while len(s) < L + X:
        s = np.concatenate([s[:-X], s[-X:] * np.cos(t) + a[:X] * np.sin(t), a[X:]])
    y = s[:L].copy(); y[:X] = y[:X] * np.sin(t) + s[L:L + X] * np.cos(t)
    return y


def deu(a, tran=2.2):
    """Ép các tiếng vọt (tiếng động đơn lẻ) xuống để nền êm, lặp không lộ."""
    n = int(SR * .1); e = np.sqrt(np.convolve(np.concatenate([a[-n:], a, a[:n]]) ** 2, np.ones(n) / n, 'same')[n:-n] + 1e-12)
    g = np.minimum(1, tran * np.median(e) / e); k = np.ones(n) / n
    g = np.convolve(np.concatenate([g[-n:], g, g[:n]]), k, 'same')[n:-n]
    return a * g


def vang(a, giay, seed):
    r = np.random.default_rng(seed); n = int(giay * SR)
    ir = r.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n)
    y = np.fft.irfft(np.fft.rfft(a) * np.fft.rfft(ir, len(a)), len(a))
    return y * rms(a) / rms(y)


gio = deu(loc(vong(doc('gio_1')), 90, 2200))
phun = deu(loc(vong(doc('phun_0')), 250, 3800))
rirao = deu(loc(vong(doc('rirao_0'), 2), 180, 2000, 3), 1.8)     # cắt cao để lời không rõ
jazz = loc(vong(doc('jazz_1'), 4), 180, 1700, 3)                  # nghe như vọng qua cửa kính
kenh = []
for c in range(2):
    lech = c * int(SR * 11.7)
    nhip = 1 + .18 * np.sin(2 * np.pi * (3 * np.arange(L) / L + c * .2))   # gió thở, chu kỳ chia hết vòng
    kenh.append(dat(np.roll(gio, lech) * nhip, -36) + dat(np.roll(vang(phun, .5, 3 + c), lech // 2), -37)
                + dat(vang(np.roll(rirao, lech), .9, 5 + c), -34) + dat(.45 * jazz + .75 * vang(jazz, 1.8, 11 + c), -36))
nen = np.stack(kenh, 1)
nen *= min(10 ** (-27 / 20) / rms(nen), 10 ** (-6 / 20) / np.abs(nen).max())
A.mkdir(parents=True, exist_ok=True)
ghi(nen, A / 'nen.m4a', '88k')


# ---------- tiếng ----------
def bao(a):
    n = 220; return np.sqrt(np.convolve(a * a, np.ones(n) / n, 'same') + 1e-12)


def vien(s, dau=.003, duoi=.4):
    s = s.copy(); n = int(dau * SR); r = int(len(s) * duoi)
    s[:n] *= np.linspace(0, 1, n); s[-r:] *= np.linspace(1, 0, r) ** 1.6
    return s


def buoc_chan(tep, so, dai, thap, cao, dinh, moi_tep):
    """Tách từng bước, giữ những bước gọn nhất (trước và sau bước phải lặng), tối đa moi_tep bước mỗi tệp."""
    ung = []
    for ten in tep:
        a = loc(doc(ten), thap, cao); e = bao(a); nguong = max(e.max() * .25, np.median(e) * 3); cuoi = -SR
        for i in np.flatnonzero((e[1:] > nguong) & (e[:-1] <= nguong)):
            if i - cuoi < .3 * SR: continue
            cuoi = i; v = i + int(np.argmax(e[i:i + int(.08 * SR)]))
            b = v
            while b > 0 and v - b < .05 * SR and e[b] > e[v] * .1: b -= 1
            s = a[b:b + int(dai * SR)]
            if len(s) < int(dai * SR): continue
            truoc = rms(a[max(0, b - int(.08 * SR)):max(1, b)]); sau = rms(s[int(len(s) * .7):])
            ung.append(((truoc + sau) / e[v] - .3 * e[v] / e.max(), ten, b / SR, s))
    ung.sort(key=lambda u: u[0]); ra, dem = [], {}
    for _, ten, t, s in ung:
        if dem.get(ten, 0) >= moi_tep or len(ra) >= so: continue
        dem[ten] = dem.get(ten, 0) + 1; print('  ', ten, round(t, 2))
        s = vien(s); ra.append(s * min(dinh / np.abs(s).max(), dinh * .2 / rms(s)))
    assert len(ra) == so, f'chỉ tách được {len(ra)}/{so} bước từ {tep}'
    return ra


def cua():
    ds = []
    for i in range(5):
        a = loc(doc(f'cua_{i}'), 50, 9000); e = bao(a); v = max(0, int(np.argmax(e > e.max() * .08)) - 200)
        s = a[v:v + int(1.35 * SR)]
        if len(s) < 1.3 * SR: continue
        p = s * s; ds.append((p[int(.35 * SR):].sum() / p.sum(), f'cua_{i}', s))   # cửa: tiếng kéo dài, không chỉ một cú
    ds.sort(key=lambda d: -d[0]); print('   cửa', ds[0][1], round(float(ds[0][0]), 2))
    s = vien(ds[0][2], .004, .35)
    return [s * min(.7 / np.abs(s).max(), .13 / rms(s))]


def chuong(notes, cach, dai):
    """Tiếng ngân kiểu chuông pha lê: họa âm lệch nhẹ, tắt dần."""
    t = np.arange(int(dai * SR)) / SR; y = np.zeros_like(t)
    for i, f in enumerate(notes):
        u = t - i * cach; m = u >= 0; u = np.where(m, u, 0)
        for boi, amp, tat in ((1, 1, .26), (2.0, .25, .16), (2.76, .12, .09), (1.003, .5, .24)):
            y += m * amp * np.sin(2 * np.pi * f * boi * u) * np.exp(-u / tat) * np.minimum(1, u / .006)
    y = vien(y, .002, .3)
    return y * .42 / np.abs(y).max()


def cham():
    t = np.arange(int(.16 * SR)) / SR
    f = 880 + 440 * np.exp(-t / .02)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .035)
    y += .25 * loc(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t / .006)
    y = vien(y, .002, .3)
    return [y * .38 / np.abs(y).max()]


print('bước đá:'); da = buoc_chan([f'buoc_{i}' for i in range(4)], 6, .26, 180, 8500, .5, 2)
print('bước thảm:'); tham = buoc_chan([f'buocTham_{i}' for i in range(3)], 4, .28, 60, 2600, .32, 2)
bang_tieng = {'buoc': da, 'buocTham': tham, 'cua': cua(),
              'chao': [chuong([659.26, 880.0], .13, .95), chuong([587.33, 739.99, 880.0], .1, 1.05)], 'cham': cham()}
KE = int(.12 * SR); out = [np.zeros(KE)]; pos = KE; bang = {}
for ten, ds in bang_tieng.items():
    bang[ten] = []
    for s in ds:
        bang[ten].append([round(pos / SR, 4), round(len(s) / SR, 4)]); out += [s, np.zeros(KE)]; pos += len(s) + KE
ghi(np.concatenate(out), A / 'tieng.m4a', '80k')
(A / 'tieng.js').write_text('/* TỆP SINH TỰ ĐỘNG bởi pho/tools/lam_tieng_pho.py: [giây bắt đầu, độ dài] từng tiếng trong tieng.m4a.\n'
                            '   nen: độ dài một vòng của nen.m4a (dùng cho loopEnd). */\nwindow.PHO_TIENG = '
                            + json.dumps({'dau': 0, 'v': bang, 'nen': round(L / SR, 4)}) + ';\n', encoding='utf-8', newline='\n')
print('nền', round(L / SR, 2), 's', (A / 'nen.m4a').stat().st_size // 1024, 'KB; tiếng', round(pos / SR, 2), 's', (A / 'tieng.m4a').stat().st_size // 1024, 'KB')
