"""Nhạc Suno → vòng lặp cho game: tự tìm điểm nối giống nhau nhất (hòa âm + nhịp), hòa ngắn, cân độ to, nén AAC (.m4a).
Nguồn: nguon/suno-nhac-20261222/luma-<n>-<tên>.mp3 (không nằm trong git). Chạy từ gốc repo: python tools/nhac-plaza/lam_suno.py <thư-mục-nguồn> [tên…]"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import stft, correlate
sys.stdout.reconfigure(encoding='utf-8')
SR, HOP, X = 44100, 1024, .35                       # X: giây hòa ở chỗ nối
BAI = {'plaza': ('luma-1-plaza.mp3', 'world/audio/bgm-plaza.m4a', -21), 'card': ('luma-2-card.mp3', 'card/audio/bgm-card.m4a', -18),
       'blocks': ('luma-3-blocks.mp3', 'world/blocks/audio/bgm-choi.m4a', -20), 'bonbon': ('luma-4-bonbon.mp3', 'world/bonbon/audio/bgm-choi.m4a', -20),
       'trang': ('luma-5-vuon-trang.mp3', 'chung/audio/bgm-trang.m4a', -21, .6, 118.2), 'davu': ('luma-6-da-vu.mp3', 'chung/audio/bgm-davu.m4a', -21, 14.0, 109.4)}      # hai đĩa bán ở Shop Plaza, gốc ở nguon/suno-nhac-20261223; hai số cuối: chỗ nối (giây) đã dò tay, bài đàn dây nhịp mềm nên tự tìm chưa tốt
def doc(p): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(p), '-map', '0:a', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-']), np.float32).reshape(-1, 2).astype(np.float64)
def lufs(p):
    t = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(p), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr.split('Summary:')[1]
    return float(t.split('I:')[1].split('LUFS')[0]), float(t.split('Peak:')[1].split('dBFS')[0])
def dac_trung(m):
    f, _, Z = stft(m, SR, nperseg=4096, noverlap=4096 - HOP); A = np.abs(Z); C = np.zeros((12, A.shape[1]))
    for i, h in enumerate(f):
        if 60 < h < 4000: C[int(round(12 * np.log2(h / 440))) % 12] += A[i]
    B = np.stack([A[(f >= a) & (f < b)].sum(0) for a, b in ((30, 150), (150, 600), (600, 2500), (2500, 10000))])
    C /= np.linalg.norm(C, axis=0) + 1e-9; L = np.log1p(B); L = (L - L.mean(1, keepdims=True)) / (L.std(1, keepdims=True) + 1e-9)
    return np.vstack([C * 2, L * .5])
def tim(a, co=None):
    """(đầu, cuối) tính bằng mẫu: đoạn sau 'cuối' giống đoạn sau 'đầu' nhất, vòng dài ít nhất 60% bài."""
    m = a.mean(1); F = dac_trung(m); n = F.shape[1]; fps = SR / HOP; w = int(6 * fps); D = len(m) / SR; tot = (9e9, 0, 0)
    if co: s, e = (int(round(c * fps)) for c in co); tot = (np.mean((F[:, s:s + w:4] - F[:, e:e + w:4]) ** 2), s, e)
    for e in [] if co else range(int(max(D * .7, D - 45) * fps), n - w - int(2 * fps)):        # chừa đoạn kết nhỏ dần
        for s in range(int(.5 * fps), int(min(30, D * .25) * fps), 2):
            if (e - s) / fps < D * .6: continue
            d = np.mean((F[:, s:s + w:4] - F[:, e:e + w:4]) ** 2)
            if d < tot[0]: tot = (d, s, e)
    d, s, e = tot; s *= HOP; e *= HOP
    g, W, K = go(m), int(12 * SR / 64), int(.1 * SR / 64); S, E = s // 64, e // 64; W = min(W, len(g) - E - K - 1)   # khớp phách: dời 'cuối' tới ±0,1 s theo cú gõ nhịp
    r = [np.corrcoef(g[S:S + W], g[E + j:E + j + W])[0, 1] for j in range(-K, K + 1)]; j = int(np.argmax(r))
    return s, e + (j - K) * 64, d, r[j]
def go(m):
    """độ mạnh cú gõ nhịp, bước 64 mẫu (1,5 ms)"""
    _, _, Z = stft(m, SR, nperseg=1024, noverlap=1024 - 64); A = np.log1p(100 * np.abs(Z)); o = np.maximum(0, A[:, 6:] - A[:, :-6]).sum(0); return np.convolve(o, np.hanning(9) / 4, 'same')
def lam(ten, goc):
    vao, ra, muc, *co = BAI[ten]; a = doc(goc / vao); s, e, d, r = tim(a, co); x = int(X * SR); t = np.linspace(0, 1, x)[:, None]
    o = a[s:e].copy(); o[:x] = a[s:s + x] * np.sin(t * np.pi / 2) + a[e:e + x] * np.cos(t * np.pi / 2)   # đầu vòng = đoạn sau 'cuối' tan vào đoạn sau 'đầu'
    ra = Path(ra); tam = ra.with_suffix('.tam.wav')
    def ghi(y): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', str(tam)], input=y.astype(np.float32).tobytes(), check=True)
    ghi(o); i, p = lufs(tam); g = min(muc - i, -1.5 - p); ghi(o * 10 ** (g / 20))   # chỉ nhân đều, không nén động
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tam), '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(ra)], check=True); tam.unlink()
    y = doc(ra); rms = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9); i, p = lufs(ra)
    print(f'{ten}: vòng {s/SR:.2f}→{e/SR:.2f}s = {(e-s)/SR:.1f}s · lệch {d:.3f} · khớp phách {r:.2f} · {i} LUFS, đỉnh {p} dB · đầu/cuối {rms(y[:SR]):.1f}/{rms(y[-SR:]):.1f} dB · {ra.stat().st_size//1024} KB')
if __name__ == '__main__':
    goc = Path(sys.argv[1])
    for t in sys.argv[2:] or BAI: lam(t, goc)
