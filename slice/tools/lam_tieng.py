"""Chọn, cắt, cân âm lượng và ghép tiếng chất liệu thành slice/audio/tieng.m4a + bảng vị trí slice/audio/tieng.js (cách làm như swim/tools/lam_tieng.py).
Nguồn: slice/tools/goc/*.flac, sinh bằng poker/tools/am-thanh/sinh.py từ slice/tools/tieng.json (Stable Audio 3 Small SFX, chạy trên máy).
Chọn bản bằng số đo: tiếng vào nhanh, gọn trong khung, không rè. Chạy từ gốc repo: python slice/tools/lam_tieng.py (cần ffmpeg, numpy)."""
import json, subprocess, sys
import numpy as np
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
G, A, SR = Path('slice/tools/goc'), Path('slice/audio'), 44100
# tên: (số bản giữ, dài giây, hạ cao độ, đỉnh phải tới trong bao lâu, bộ lọc)
CHON = {'xoet': (4, .34, 1.06, .04, 'highpass=f=120'), 'gion': (3, .3, 1, .04, 'highpass=f=90'), 'dua': (3, .5, .92, .05, 'equalizer=f=140:t=q:w=1:g=3'), 'xiem': (3, .4, .95, .04, 'highpass=f=80'),
    'mem': (3, .3, 1.05, .05, 'highpass=f=100'), 'vut': (4, .3, 1.15, .12, 'highpass=f=350'), 'gai': (2, .8, .95, .05, 'highpass=f=90'), 'phale': (2, .8, 1.1, .05, 'highpass=f=400'), 'trum': (2, 1.4, .95, .12, 'highpass=f=35'),
    'lua': (2, .8, 1, .12, 'highpass=f=50'), 'set': (2, .5, 1.1, .08, 'highpass=f=250'), 'bang': (2, 1.1, 1.05, .2, 'highpass=f=250'), 'rot': (2, .4, .85, .05, 'lowpass=f=4000')}
def doc(f, af):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-af', af, '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, np.float32).copy()
def cat(a, dai):
    e = np.sqrt(np.convolve(a * a, np.ones(220) / 220, 'same')); v = max(0, int(np.argmax(e > e.max() * .1)) - 88); s = a[v:v + int(dai * SR)]; es = e[v:v + int(dai * SR)]
    dinh = int(es.argmax()) / SR; ngoai = float((e[v + len(s):] ** 2).sum() / ((e ** 2).sum() + 1e-12)); return s, dinh, ngoai
KE = int(.12 * SR); out = [np.zeros(KE, np.float32)]; pos = KE; bang = {}
for ten, (giu, dai, cao, mau, loc) in CHON.items():
    ds = []
    for f in sorted(G.glob(ten + '_*.flac')):
        s, dinh, ngoai = cat(doc(f, f'asetrate={int(SR * cao)},aresample={SR},{loc}'), dai)
        if len(s) < .1 * SR: continue
        ds.append((max(0, dinh - mau) * 4 + ngoai * 2 + (np.abs(s) > .985).mean() * 50, f.name, s))
    ds.sort(key=lambda d: d[0]); bang[ten] = []; print(ten, [(d[1], round(float(d[0]), 2)) for d in ds[:giu]])
    for _, _, s in ds[:giu]:
        rms = np.sqrt((s[:int(.25 * SR)] ** 2).mean()); s = s * min(.86 / (np.abs(s).max() + 1e-9), .24 / (rms + 1e-9)); r = int(len(s) * .4); s[-r:] *= np.linspace(1, 0, r) ** 1.5; s[:44] *= np.linspace(0, 1, 44)
        bang[ten].append([round(pos / SR, 4), round(len(s) / SR, 4)]); out += [s, np.zeros(KE, np.float32)]; pos += len(s) + KE
x = np.concatenate(out)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', str(A / 'tieng.m4a')], input=x.astype(np.float32).tobytes(), check=True)
(A / 'tieng.js').write_text('/* TỆP SINH TỰ ĐỘNG bởi slice/tools/lam_tieng.py: [giây bắt đầu, độ dài] từng tiếng trong tieng.m4a. */\nwindow.SLICE_TIENG = ' + json.dumps({'dau': 0, 'v': bang}) + ';\n', encoding='utf-8', newline='\n')
print(round(pos / SR, 1), 's', (A / 'tieng.m4a').stat().st_size // 1024, 'KB')
