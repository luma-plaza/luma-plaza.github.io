"""Chọn bản nhạc đều nhất, ghép đầu-cuối thành vòng lặp liền mạch, nén AAC (.m4a, chạy trên Android và iPhone).
Nguồn: swim/tools/goc/*.flac (sinh bằng poker/tools/am-thanh/sinh.py từ swim/tools/nhac.json, ACE-Step 1.5).
Chạy từ gốc repo: python swim/tools/lam_nhac.py  (cần ffmpeg, numpy trong PATH)."""
import subprocess, numpy as np
from pathlib import Path
G, A = Path('swim/tools/goc'), Path('swim/audio')
X = 3.0
def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]))
def deu(p):    # độ lệch âm lượng giữa các đoạn 2 giây: càng nhỏ càng đều
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'])
    a = np.frombuffer(raw, np.int16).astype(float); n = 16000; k = len(a) // n
    r = np.sqrt((a[:k * n].reshape(k, n) ** 2).mean(1)) + 1
    return float(np.std(np.log(r)))
A.mkdir(parents=True, exist_ok=True)
fl = sorted(G.glob('bgm-swim_*.flac'))
best = min(fl, key=deu); print('chọn', best.name, {p.name: round(deu(p), 3) for p in fl})
D = dur(best) - 0.4
f = (f'[0]atrim=0:{D},asetpts=PTS-STARTPTS[a];'
     f'[a]atrim=0:{X},asetpts=PTS-STARTPTS,afade=t=in:d={X}[h];'
     f'[a]atrim={D-X}:{D},asetpts=PTS-STARTPTS,afade=t=out:d={X}[t];'
     f'[h][t]amix=inputs=2:duration=first:normalize=0[m];'
     f'[a]atrim={X}:{D-X},asetpts=PTS-STARTPTS[b];'
     f'[m][b]concat=n=2:v=0:a=1,loudnorm=I=-20:TP=-2:LRA=9[o]')
out, tam = A / 'bgm-swim.m4a', A / 'bgm-swim.tam.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(best), '-filter_complex', f, '-map', '[o]', '-ar', '44100', '-ac', '2', str(tam)], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tam), '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(out)], check=True)
tam.unlink(); print('bgm-swim', round(dur(out), 1), 's', out.stat().st_size // 1024, 'KB')
