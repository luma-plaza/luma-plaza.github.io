"""Tiếng và nhạc của Giữ Rạn: fish/audio/tieng-ran.m4a + tieng-ran.js, ran-choi.m4a (thong thả), ran-nguy.m4a (có thú dữ).
Nguồn: fish/tools/goc/ran/*.flac (không nằm trong git), sinh bằng poker/tools/am-thanh/sinh.py từ fish/tools/tieng-ran.json (Stable Audio 3, ACE-Step 1.5, chạy trên máy).
Chạy từ gốc repo: python fish/tools/lam_tieng_ran.py [thư-mục-nguồn] [ranchoi=số] [ranngay=số] [chi-tieng]   (cần ffmpeg, numpy, scipy)"""
import json, subprocess, sys
import numpy as np
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8'); sys.path.insert(0, 'tools/nhac-plaza')
from lam_suno import tim
from scipy.signal import butter, sosfilt
THAM = [a for a in sys.argv[1:] if '=' not in a and a != 'chi-tieng']; CHO = dict(a.split('=') for a in sys.argv[1:] if '=' in a)
G, A, SR = Path(THAM[0] if THAM else 'fish/tools/goc/ran'), Path('fish/audio'), 44100
# tên: (số bản giữ, độ dài giây, cao độ, bộ lọc). Tiếng thú dữ hạ giọng và bồi trầm cho to xác; loa điện thoại hụt dưới 200 Hz nên bồi thêm 300 đến 900 Hz.
CHON = {
    'coi': (1, 2.2, .9, 'highpass=f=70,equalizer=f=500:t=q:w=1:g=3'), 'ban': (4, .40, 1, 'highpass=f=90,equalizer=f=900:t=q:w=1:g=3'), 'trung': (4, .34, 1, 'highpass=f=70,equalizer=f=500:t=q:w=1:g=4'), 'chi': (3, .8, 1, 'highpass=f=80'),
    'gam': (3, 2.0, .85, 'highpass=f=45,equalizer=f=420:t=q:w=1:g=5'), 'ha': (3, .75, .85, 'highpass=f=80,equalizer=f=700:t=q:w=1:g=3'), 'can': (3, .5, .88, 'highpass=f=60,equalizer=f=600:t=q:w=1:g=4'), 'nham': (2, .95, 1, 'highpass=f=150'),
    'lao': (3, .7, 1, 'highpass=f=90'), 'muc': (3, .8, .9, 'highpass=f=90'), 'dien': (3, .8, 1, 'highpass=f=150,lowpass=f=9000'), 'vuc': (2, 3.2, .8, 'highpass=f=40,equalizer=f=380:t=q:w=1:g=6'),
    'guc': (3, 1.5, .92, 'highpass=f=60,equalizer=f=450:t=q:w=1:g=3'), 'song': (2, 2.6, .92, 'highpass=f=50'), 'ngoc': (3, .5, 1, 'highpass=f=500'), 'mua': (3, .8, 1, 'highpass=f=150'), 'vo': (2, .9, 1, 'highpass=f=200'),
}
def doc(f, af='anull', ac=1):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', str(ac), '-ar', str(SR), '-af', af, '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32).copy(); return x if ac == 1 else x.reshape(-1, ac).astype(np.float64)
def ro(a):                                                     # phần năng lượng loa điện thoại phát được (300 đến 5000 Hz)
    f = np.fft.rfftfreq(len(a), 1 / SR); P = np.abs(np.fft.rfft(a)) ** 2; return float(P[(f > 300) & (f < 5000)].sum() / (P.sum() + 1e-12))
def boi(a, muc):
    """tiếng toàn âm trầm: sinh họa âm trên từ chính nó (bão hòa rồi lọc 280 đến 3800 Hz) để loa điện thoại vẫn nghe ra"""
    x = a / (abs(a).max() + 1e-9); y = np.tanh(x * 9) + .6 * np.abs(np.tanh(x * 6)); y = sosfilt(butter(2, [280, 3800], 'bandpass', fs=SR, output='sos'), y); e = np.sqrt((x ** 2).mean()); return (x + y * (muc * e / (np.sqrt((y ** 2).mean()) + 1e-9))).astype(np.float32)
def ping(n):
    """hai nhịp còi dò tàu ngầm chồng lên còi trầm"""
    t = np.arange(n) / SR; o = np.zeros(n)
    for t0 in (0, .62):
        u = t - t0; m = u >= 0; f = 620 - 90 * np.minimum(1, np.maximum(u, 0) / .4); p = 2 * np.pi * np.cumsum(f) / SR; o += m * (np.sin(p) + .45 * np.sin(2 * p) + .25 * np.sin(3 * p)) * np.minimum(1, np.maximum(u, 0) / .012) * np.exp(-np.maximum(u, 0) * 5)
    return o
BOI, CHAM = {'coi': 1.2, 'gam': 1.3, 'vuc': 1.3, 'lao': .8, 'guc': .4, 'ban': .4, 'trung': .5}, {'can', 'chi', 'trung', 'ban'}
def cat(a, dai, cham=False):
    """cắt từ lúc tiếng bắt đầu, cân theo độ to nghe được (RMS đoạn to nhất) chứ không theo đỉnh"""
    e = np.sqrt(np.convolve(a * a, np.ones(882) / 882, 'same')); v = max(0, int(np.argmax(e > e.max() * .14)) - 90); v = max(v, int(np.argmax(e)) - 1100) if cham else v; n = int(dai * SR)
    s = a[v:v + n].copy(); trong = float((s ** 2).sum() / ((a ** 2).sum() + 1e-9)); som = 1 - int(np.argmax(e[v:v + n])) / max(1, len(s))
    if len(s) < n * .8: trong *= .3
    r = max(np.sqrt((s[i:i + 4410] ** 2).mean()) for i in range(0, max(1, len(s) - 4410), 2205)); s *= .2 / (r + 1e-9); d = abs(s).max()
    if d > .9: s = np.tanh(s / .9) * .9                                             # đỉnh nhọn thì bo mềm
    q = int(len(s) * .35); s[-q:] *= np.linspace(1, 0, q) ** 1.5; s[:44] *= np.linspace(0, 1, 44); return s.astype(np.float32), trong * .7 + som * .3
def aac(x, ac, o, kbs): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ac), '-i', '-', '-c:a', 'aac', '-b:a', kbs, '-movflags', '+faststart', str(A / o)], input=x.astype(np.float32).tobytes(), check=True); print(o, (A / o).stat().st_size // 1024, 'KB')
def tieng():
    KE = int(.12 * SR); moc = np.zeros(KE, np.float32); moc2 = (np.sin(np.arange(220) * .3) * .3).astype(np.float32)      # tiếng "tích" đầu tệp để máy dò độ lệch của bộ giải mã
    out = [moc, moc2, moc]; pos = KE * 2 + 220; bang = {}
    for ten, (so, dai, cao, loc) in CHON.items():
        ung = sorted(((d, f.stem, s) for f in G.glob(ten + '_*.flac') for s, d in [cat(boi(doc(f, f'asetrate={int(SR * cao)},aresample={SR},{loc}'), BOI.get(ten, 0)) if ten in BOI else doc(f, f'asetrate={int(SR * cao)},aresample={SR},{loc}'), dai, ten in CHAM)]), key=lambda x: -x[0]); bang[ten] = []
        print(ten, [(n, round(d, 2)) for d, n, _ in ung][:so], '/', len(ung))
        if ten == 'coi': s = ung[0][2]; ung[0] = (0, '', np.tanh(s * .7 + ping(len(s)) * .3).astype(np.float32))
        print('   loa điện thoại nghe được', [round(ro(s), 2) for _, _, s in ung[:so]], '· to nhất ở giây', [round(int(np.argmax(np.convolve(s * s, np.ones(882), 'same'))) / SR, 2) for _, _, s in ung[:so]])
        for _, _, s in ung[:so]: bang[ten].append([round(pos / SR, 4), round(len(s) / SR, 4)]); out += [s, moc]; pos += len(s) + KE
    x = np.concatenate(out); dau = int(np.argmax(abs(x) > .05)) / SR; aac(x, 1, 'tieng-ran.m4a', '96k')
    (A / 'tieng-ran.js').write_text('/* TỆP SINH TỰ ĐỘNG bởi fish/tools/lam_tieng_ran.py: [giây bắt đầu, độ dài] từng tiếng trong tieng-ran.m4a. */\nwindow.RAN_TIENG = ' + json.dumps({'dau': round(dau, 4), 'v': bang}) + ';\n', encoding='utf-8', newline='\n')
def nhac(ten, ra, muc):
    tot = None
    for f in sorted(G.glob(ten + '_*.flac')):
        a = doc(f, ac=2); m = a.mean(1); w = SR; e = np.array([np.sqrt((m[i:i + w] ** 2).mean()) for i in range(0, len(m) - w, w)]); s, t, d, r = tim(a); deu = float(np.std(20 * np.log10(e[s // SR:t // SR] + 1e-6)))
        print(' ', f.stem, 'vòng', round((t - s) / SR, 1), 's · lệch hòa âm', round(d, 3), '· khớp phách', round(r, 2), '· độ đều', round(deu, 1)); diem = d * 3 + deu * .12 - r
        if CHO.get(ten, f.stem.split('_')[1]) == f.stem.split('_')[1] and (tot is None or diem < tot[0]): tot = (diem, f.stem, a, s, t)
    _, n, a, s, t = tot; x = int(.35 * SR); k = np.linspace(0, 1, x)[:, None]; o = a[s:t].copy(); o[:x] = a[s:s + x] * np.sin(k * np.pi / 2) + a[t:t + x] * np.cos(k * np.pi / 2)
    p = int(.1 * SR); o = np.vstack([o[-p:], o, o[:p]]); tam = A / (ra + '.tam.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(tam)], input=o.astype(np.float32).tobytes(), check=True)
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(tam), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr.split('Summary:')[1]; tam.unlink()
    o *= 10 ** ((muc - float(log.split('I:')[1].split('LUFS')[0])) / 20); d = abs(o).max(); o = np.tanh(o / .92) * .92 if d > .92 else o; print(ra, '←', n, round((t - s) / SR, 1), 's'); aac(o, 2, ra + '.m4a', '112k')
if __name__ == '__main__':
    tieng()
    if 'chi-tieng' not in sys.argv: nhac('ranchoi', 'ran-choi', -18); nhac('ranngay', 'ran-nguy', -17)
