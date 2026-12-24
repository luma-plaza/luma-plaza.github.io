"""Đo các bản sinh ra để chọn: python chon.py <thư-mục-gốc>"""
import sys, json
from pathlib import Path
import numpy as np, soundfile as sf
d = Path(sys.argv[1]); out = {}
for f in sorted(d.glob('*.flac')):
    x, sr = sf.read(f, always_2d=True); m = x.mean(1); a = np.abs(m)
    n = len(m); win = max(1, sr // 50); env = np.sqrt(np.convolve(m * m, np.ones(win) / win, 'same'))
    pk = a.max(); rms = np.sqrt((m * m).mean()); ipk = int(a.argmax()) / sr
    quiet = float((env < pk * 0.02).mean())  # tỉ lệ thời gian gần như im
    # nhạc: độ đều độ to theo đoạn 5 s
    seg = [np.sqrt((m[i:i + sr * 5] ** 2).mean()) for i in range(0, n - sr * 5, sr * 5)] if n > sr * 10 else []
    cv = float(np.std(seg) / (np.mean(seg) + 1e-9)) if seg else 0
    out[f.name] = dict(dai=round(n / sr, 2), dinh=round(float(pk), 3), rms=round(float(rms), 4), dinh_luc=round(ipk, 2),
                       lang=round(quiet, 2), crest=round(float(pk / (rms + 1e-9)), 1), dao_dong=round(cv, 2))
for k, v in out.items(): print(k, v)
