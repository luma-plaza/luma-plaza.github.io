"""Chọn, cắt, chỉnh màu và ghép tiếng chất liệu thành một tệp bonbon/audio/tieng.m4a + bảng vị trí bonbon/audio/tieng.js.
Nguồn: bonbon/tools/goc/*.flac, sinh bằng poker/tools/am-thanh/sinh.py từ bonbon/tools/tieng.json (Stable Audio 3 Small SFX, chạy trên máy).
Chạy từ gốc repo: python bonbon/tools/lam_tieng.py (cần ffmpeg, numpy)."""
import json, subprocess, sys
import numpy as np
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
G, A, SR = Path('bonbon/tools/goc'), Path('bonbon/audio'), 44100
DAY = 'asoftclip=type=tanh,equalizer=f=420:t=q:w=0.8:g=5,equalizer=f=1500:t=q:w=1:g=3,highpass=f=45'      # nổ: thêm bội âm để loa điện thoại nghe ra
# tên: (bản chọn, độ dài giây, hạ cao độ, bộ lọc)
CHON = {
    'vo':   ([1, 2, 5, 7, 3], .20, .74, 'lowpass=f=8500,equalizer=f=900:t=q:w=1:g=5'),
    'vun':  ([0, 1, 2], .50, .82, 'lowpass=f=9000'),
    'giay': ([1, 5, 2], .28, .90, 'lowpass=f=9000'),
    'cham': ([0, 1, 2, 5], .10, .55, 'lowpass=f=4500,equalizer=f=500:t=q:w=1:g=6'),
    'nhan': ([0, 1, 5], .26, .62, 'lowpass=f=5000,equalizer=f=600:t=q:w=1:g=6'),
    'no':   ([3, 0, 4], .95, 1, DAY),
    'lon':  ([4, 1], 1.7, 1, DAY),
    'xe':   ([0, 1, 5], .30, .80, 'lowpass=f=9500'),
    'tu':   ([1, 4, 5], None, 1, 'highpass=f=60'),
}
def doc(f, af):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-af', af, '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()
KE = int(.12 * SR); out = [np.zeros(KE, np.float32)]; pos = KE; bang = {}
for ten, (ban, dai, cao, loc) in CHON.items():
    bang[ten] = []
    for i in ban:
        a = doc(G / f'{ten}_{i}.flac', f'asetrate={int(SR * cao)},aresample={SR},{loc}')
        e = np.sqrt(np.convolve(a * a, np.ones(132) / 132, 'same'))
        v = max(0, int(np.argmax(e > e.max() * .12)) - 88)
        n = int(dai * SR) if dai else int(e.argmax()) - v + 900          # 'tu' dừng ngay đỉnh để tiếng nổ nối vào
        s = a[v:v + n]; s = s / (abs(s).max() + 1e-9) * .84
        r = 700 if not dai else int(len(s) * .45); s[-r:] *= np.linspace(1, 0, r) ** 1.5; s[:44] *= np.linspace(0, 1, 44)
        bang[ten].append([round(pos / SR, 4), round(len(s) / SR, 4)]); out += [s, np.zeros(KE, np.float32)]; pos += len(s) + KE
x = np.concatenate(out); dau = int(np.argmax(abs(x) > .05)) / SR          # điểm vào đầu tiên: trình duyệt giải nén lệch bao nhiêu thì bù bấy nhiêu
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(A / 'tieng.m4a')], input=x.astype(np.float32).tobytes(), check=True)
(A / 'tieng.js').write_text('/* TỆP SINH TỰ ĐỘNG bởi bonbon/tools/lam_tieng.py: [giây bắt đầu, độ dài] từng tiếng trong tieng.m4a. */\nwindow.BONBON_TIENG = ' + json.dumps({'dau': round(dau, 4), 'v': bang}) + ';\n', encoding='utf-8', newline='\n')
print(round(pos / SR, 1), 's', (A / 'tieng.m4a').stat().st_size // 1024, 'KB', {k: len(v) for k, v in bang.items()})
