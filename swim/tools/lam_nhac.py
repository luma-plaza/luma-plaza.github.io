"""Tách bản nhạc nền thành ba lớp khớp nhau từng mẫu, để game thêm bớt lớp theo lúc chơi: nen (hòa âm, trầm), nhip (trống), cao (hòa âm cao, lấp lánh).
Nguồn: bản đều nhất trong swim/tools/goc/bgm-run_*.flac (ACE-Step 1.5, danh sách swim/tools/nhac.json). Tách trống bằng lọc trung vị trên phổ (HPSS).
Chạy từ gốc repo: python swim/tools/lam_nhac.py  (cần ffmpeg, numpy, scipy)."""
import subprocess, numpy as np
from pathlib import Path
from scipy.ndimage import median_filter
from scipy.signal import stft, istft
G, A, SR = Path('swim/tools/goc'), Path('swim/audio'), 44100
def doc(p): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).reshape(-1, 2).T.copy()
def deu(x): n = SR * 2; m = x.mean(0); k = len(m) // n; return float(np.std(np.log(np.sqrt((m[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-4)))
ds = {p.name: doc(p) for p in sorted(G.glob('bgm-run_*.flac'))}; ten = min(ds, key=lambda k: deu(ds[k])); x = ds[ten]
m = x.mean(0); e = np.abs(np.diff(np.convolve(np.abs(m), np.ones(441) / 441, 'same')[::441], prepend=0)); e = np.maximum(e, 0)       # độ bật từng 10 ms → dò nhịp quanh 128
bpm = max(np.arange(120, 136, .02), key=lambda b: abs(np.exp(-2j * np.pi * np.arange(len(e)) * .01 * b / 60) @ e)); o = 240 / bpm      # một ô nhịp
D, X, d0 = o * 32, o, o * 2 if len(m) / SR > o * 36 else 0                                                                            # vòng lặp 32 ô nhịp, chồng mép 1 ô
a, b, c = int(d0 * SR), int((d0 + D) * SR), int(X * SR); y = x[:, a:b].copy(); w = np.sin(np.linspace(0, np.pi / 2, c)); y[:, :c] = y[:, :c] * w + x[:, b:b + c] * np.cos(np.linspace(0, np.pi / 2, c))
N = y.shape[1]; z = np.concatenate([y[:, -SR:], y, y[:, :SR]], 1); f, t, Z = stft(z, SR, nperseg=4096, noverlap=3072); M = np.abs(Z).mean(0)
H, P = median_filter(M, (1, 25)), median_filter(M, (25, 1)); mp = P ** 2 / (H ** 2 + P ** 2 + 1e-12); hi = 1 / (1 + (520 / np.maximum(f, 1)) ** 6)[:, None]
g = 10 ** (-20 / 20) * .9 / (np.sqrt((y ** 2).mean()) + 1e-9)
for n, k, kenh, br in (('nen', (1 - mp) * (1 - hi), 2, '72k'), ('nhip', mp, 1, '56k'), ('cao', (1 - mp) * hi, 1, '40k')):
    q = istft(Z * k, SR, nperseg=4096, noverlap=3072)[1][:, SR:SR + N] * g
    if n == 'cao': q *= .034 / (np.sqrt((q ** 2).mean()) + 1e-9)      # lớp cao trào nâng lên cho nghe rõ trên loa điện thoại
    q = np.tanh(q * 1.02)
    if kenh == 1: q = q.mean(0, keepdims=True)
    q = np.concatenate([q[:, -4410:], q, q[:, :4410]], 1)                                                                             # đệm 0,1 giây hai đầu: bộ giải nén lệch vài mili giây vẫn lặp kín
    out = A / f'nhac-{n}.m4a'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(kenh), '-i', '-', '-c:a', 'aac', '-b:a', br, '-movflags', '+faststart', str(out)], input=q.T.astype(np.float32).tobytes(), check=True)
    print(out.name, round(N / SR, 3), 's', out.stat().st_size // 1024, 'KB, rms', round(float(np.sqrt((q ** 2).mean())), 3))
print('chọn', ten, 'bpm', round(float(bpm), 2), 'vòng lặp', round(N / SR, 4), 's')
