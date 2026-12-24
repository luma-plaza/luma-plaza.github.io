"""Chọn, cắt và ghép tiếng của Reef: fish/audio/tieng.m4a + tieng.js, ba nền nước, nhạc ngày và nhạc đêm.
Nguồn: fish/tools/goc/*.flac, sinh bằng poker/tools/am-thanh/sinh.py từ fish/tools/tieng.json (Stable Audio, chạy trên máy).
Chạy từ gốc repo: python fish/tools/lam_tieng.py (cần ffmpeg, numpy). Mỗi tiếng tự lấy các bản có một cú gọn nhất."""
import json, subprocess, sys
import numpy as np
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
G, A, SR = Path('fish/tools/goc'), Path('fish/audio'), 44100
# tên: (số bản giữ, độ dài giây, hạ cao độ, bộ lọc)
CHON = {
    'giot': (3, .45, 1, 'highpass=f=90'), 'rac': (3, .70, 1, 'highpass=f=120,lowpass=f=9500'), 'dop': (4, .30, .82, 'highpass=f=80,equalizer=f=700:t=q:w=1:g=4'),
    'quay': (3, .60, .85, 'lowpass=f=5000'), 'tom': (3, 1.4, .92, 'highpass=f=45,equalizer=f=350:t=q:w=1:g=4'), 'nut': (3, .22, .80, 'lowpass=f=9000,equalizer=f=900:t=q:w=1:g=4'),
    'lon': (2, 2.4, 1, 'highpass=f=120'), 'roi': (3, 1.1, 1, 'highpass=f=70'), 'kinh': (3, .22, .85, 'lowpass=f=5000,equalizer=f=400:t=q:w=1:g=5'),
}
def doc(f, af='anull'):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-af', af, '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()
def cat(a, dai):
    e = np.sqrt(np.convolve(a * a, np.ones(441) / 441, 'same')); v = max(0, int(np.argmax(e > e.max() * .16)) - 120); n = int(dai * SR)
    s = a[v:v + n]; trong = float((s ** 2).sum() / ((a ** 2).sum() + 1e-9)); dinh = float(abs(s).max() / (np.sqrt((s ** 2).mean()) + 1e-9))
    if len(s) < n * .8: trong *= .3
    s = s / (abs(s).max() + 1e-9) * .84; r = int(len(s) * .4); s[-r:] *= np.linspace(1, 0, r) ** 1.5; s[:44] *= np.linspace(0, 1, 44)
    return s, trong, dinh
KE = int(.12 * SR); out = [np.zeros(KE, np.float32)]; pos = KE; bang = {}
for ten, (so, dai, cao, loc) in CHON.items():
    ung = []
    for f in sorted(G.glob(f'{ten}_*.flac')):
        s, trong, dinh = cat(doc(f, f'asetrate={int(SR * cao)},aresample={SR},{loc}'), dai); ung.append((trong + min(dinh, 9) * .03, f.stem, s))
    ung.sort(key=lambda x: -x[0]); bang[ten] = []
    print(ten, [(n, round(d, 2)) for d, n, _ in ung][:so], '/', len(ung))
    for _, _, s in ung[:so]: bang[ten].append([round(pos / SR, 4), round(len(s) / SR, 4)]); out += [s, np.zeros(KE, np.float32)]; pos += len(s) + KE
x = np.concatenate(out); dau = int(np.argmax(abs(x) > .05)) / SR
ma = lambda i, o, *k: subprocess.run(['ffmpeg', '-y', '-v', 'error', *i, *k, '-c:a', 'aac', '-movflags', '+faststart', str(A / o)], input=x.astype(np.float32).tobytes() if i[-1] == '-' else None, check=True)
ma(['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-'], 'tieng.m4a', '-b:a', '96k')
(A / 'tieng.js').write_text('/* TỆP SINH TỰ ĐỘNG bởi fish/tools/lam_tieng.py: [giây bắt đầu, độ dài] từng tiếng trong tieng.m4a. */\nwindow.REEF_TIENG = ' + json.dumps({'dau': round(dau, 4), 'v': bang}) + ';\n', encoding='utf-8', newline='\n')
# nền và nhạc: cân độ lớn, bỏ đoạn lặng cuối; vòng lặp nối bằng hai bản chồng nhau trong game/sound.js
for ra, nguon, lufs, kbs, ac in (('nen-ngot', 'nenngot', -27, '56k', '1'), ('nen-thuysinh', 'nenthuysinh', -27, '56k', '1'), ('nen-hoanggia', 'nenhoanggia', -27, '56k', '1'), ('nhac-dem', 'nhacdem', -19, '96k', '2'), ('nhac-ngay', 'nhacngay', -19, '96k', '2')):
    tot = None
    for f in sorted(G.glob(nguon + '_*.flac')):
        a = doc(f); w = SR // 2; e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)]); d = 20 * np.log10(e + 1e-6); deu = float(np.std(d[2:-6])) + (9 if e[2:-6].min() < 1e-4 else 0)
        if tot is None or deu < tot[0]: tot = (deu, f, len(a) / SR)
    het = tot[2] - (6 if 'nhac' in ra else 1)
    ma(['-i', str(tot[1])], ra + '.m4a', '-t', str(het), '-af', f'loudnorm=I={lufs}:TP=-2:LRA=9', '-ac', ac, '-ar', str(SR), '-b:a', kbs); print(ra, tot[1].stem, round(het), 's', (A / (ra + '.m4a')).stat().st_size // 1024, 'KB')
print('tieng', round(pos / SR, 1), 's', (A / 'tieng.m4a').stat().st_size // 1024, 'KB')
