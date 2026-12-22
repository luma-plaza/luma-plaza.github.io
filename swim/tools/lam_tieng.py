"""Chọn, cắt, cân âm lượng và ghép tiếng chất liệu thành swim/audio/tieng.m4a + bảng vị trí swim/audio/tieng.js (cách làm như bonbon/tools/lam_tieng.py).
Nguồn: swim/tools/goc/*.flac, sinh bằng poker/tools/am-thanh/sinh.py từ swim/tools/tieng.json (Stable Audio 3 Small SFX, chạy trên máy).
Chọn bản bằng số đo: tiếng vào nhanh, gọn trong khung, không rè. Chạy từ gốc repo: python swim/tools/lam_tieng.py (cần ffmpeg, numpy)."""
import json, subprocess, sys
import numpy as np
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
G, A, SR = Path('swim/tools/goc'), Path('swim/audio'), 44100
# tên: (số bản giữ, dài giây, hạ cao độ, đỉnh phải tới trong bao lâu, bộ lọc)
CHON = {'vay': (3, .28, .9, .2, 'lowpass=f=6500'), 'nhay': (3, .5, 1, .3, 'lowpass=f=9000'), 'lan': (3, .5, .9, .3, 'lowpass=f=6000'), 'ngoc': (3, .5, 1.12, .05, 'highpass=f=500'),
    'da': (3, .6, .8, .06, 'lowpass=f=5200,equalizer=f=180:t=q:w=1:g=5,equalizer=f=900:t=q:w=1:g=3'), 'sanho': (3, .5, .9, .1, 'lowpass=f=8000'), 'luoi': (3, .5, .9, .1, 'lowpass=f=7000'), 'sua': (3, .5, 1, .12, 'lowpass=f=8000'),
    'map': (2, 1.2, .8, .7, 'lowpass=f=5000,equalizer=f=220:t=q:w=1:g=4'), 'bong': (2, .22, 1, .05, 'lowpass=f=9000'), 'bot': (2, 1.8, .85, 1.2, 'lowpass=f=5000'), 'lanDa': (2, 1.4, .8, 1, 'lowpass=f=2500,equalizer=f=160:t=q:w=1:g=5'),
    'vong': (2, 1.1, 1, .6, 'highpass=f=80'), 'trai': (2, 1.1, 1, .5, 'highpass=f=80')}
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
(A / 'tieng.js').write_text('/* TỆP SINH TỰ ĐỘNG bởi swim/tools/lam_tieng.py: [giây bắt đầu, độ dài] từng tiếng trong tieng.m4a. */\nwindow.SWIM_TIENG = ' + json.dumps({'dau': 0, 'v': bang}) + ';\n', encoding='utf-8', newline='\n')
print(round(pos / SR, 1), 's', (A / 'tieng.m4a').stat().st_size // 1024, 'KB')
