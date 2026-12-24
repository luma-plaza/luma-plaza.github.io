"""M1: chấm điểm các bản SA3, nén hết ra nguon/am-thanh-m1/nghe/ để Sếp nghe, chọn tự động 3 bản tốt nhất mỗi tiếng vào audio/.
Chạy từ thư mục dự án:  python tools/am-thanh/xu_ly_m1.py   (sửa CHON bên dưới để ép chọn bản khác, rồi chạy lại)
Đợt khác: python tools/am-thanh/xu_ly_m1.py <dot.json> <thư-mục-nguồn> <chon.json>   (ví dụ đợt ném đồ: dot-nem.json nguon/am-thanh-nem chon-nem.json)
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf

DOT, NG, CH = (sys.argv[1:4] if len(sys.argv) > 3 else ['tools/am-thanh/dot-m1.json', 'nguon/am-thanh-m1', 'tools/am-thanh/chon-m1.json'])
G = Path(NG) / 'goc'; N = Path(NG) / 'nghe'; A = Path('audio')
N.mkdir(parents=True, exist_ok=True); A.mkdir(exist_ok=True)
DS = {x['ten']: x for x in json.load(open(DOT, encoding='utf-8'))}
# tiếng gõ ngắn: ưu tiên bắt đầu ngay, đỉnh nhọn
GO = {'deal', 'flip', 'chip', 'check', 'tap', 'tick', 'fold', 'nem-tomato', 'nem-egg', 'nem-cake', 'nem-bomb', 'nem-champagne', 'nem-beer', 'nem-kiss'}
# ép chọn bản (theo số bản), ví dụ 'deal': [3, 5]. Để trống = tự chọn.
CHON = {}
NHAC = {'bgm-sanh', 'bgm-ban', 'bgm-cang', 'khong-khi'}


def ff(*a): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *a], check=True)


def do(f):
    x, sr = sf.read(f, always_2d=True); m = x.mean(1); a = np.abs(m); n = len(m)
    win = max(1, sr // 50); env = np.sqrt(np.convolve(m * m, np.ones(win) / win, 'same'))
    pk = a.max() + 1e-9; rms = np.sqrt((m * m).mean()) + 1e-9
    spec = np.abs(np.fft.rfft(m[: sr * 4])); fr = np.fft.rfftfreq(min(n, sr * 4), 1 / sr)
    cen = float((spec * fr).sum() / (spec.sum() + 1e-9))
    seg = [np.sqrt((m[i:i + sr * 5] ** 2).mean()) for i in range(0, n - sr * 5, sr * 5)] if n > sr * 10 else []
    return dict(dai=n / sr, onset=float(np.argmax(env > pk * .25)) / sr, lang=float((env < pk * .02).mean()),
                crest=float(pk / rms), cen=cen, dd=float(np.std(seg) / (np.mean(seg) + 1e-9)) if seg else 0)


def diem(t, d):
    if t in NHAC: return -d['dd'] * 3 - d['lang'] * 5
    s = -d['lang'] * 2 - d['onset'] * (4 if t in GO else 1)
    if t in GO: s += min(d['crest'], 20) / 10
    return s


bang = {}
for t, it in DS.items():
    fs = sorted(G.glob(f'{t}_*.flac'), key=lambda p: int(p.stem.rsplit('_', 1)[1]))
    sc = []
    for f in fs:
        d = do(f); i = int(f.stem.rsplit('_', 1)[1]); sc.append((diem(t, d), i, d))
        L = min(d['dai'], it['cat'] if 'cat' in it else it['giay'] + (0 if t in NHAC else .3))
        if t in NHAC:
            ff('-i', str(f), '-af', f'loudnorm=I=-18:TP=-1.5:LRA=11,afade=t=in:d=1.5,afade=t=out:st={L - 3:.2f}:d=3', '-ar', '44100', '-b:a', '112k', str(N / f'{t}_{i}.mp3'))
        else:
            fo = max(.05, L * .3)
            af = f'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=50,atrim=0:{L:.2f},afade=t=out:st={L - fo:.3f}:d={fo:.3f}'
            r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', af + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
            mv = re.search(r'max_volume: ([-0-9.]+) dB', r.stderr)
            if not mv or float(mv.group(1)) < -60: sc[-1] = (-99, i, d); continue  # bản im lặng
            g = -1.0 - float(mv.group(1))
            ff('-i', str(f), '-af', af + f',volume={g:.2f}dB', '-ac', '1', '-ar', '44100', '-b:a', '96k', str(N / f'{t}_{i}.mp3'))
    sc.sort(key=lambda z: -z[0])
    pick = CHON.get(t) or [z[1] for z in sc[: (1 if t in NHAC else 3)] if z[0] > -99]
    for old in A.glob(f'sfx-{t}-*.mp3'): old.unlink()
    for k, i in enumerate(pick):
        src = N / f'{t}_{i}.mp3'
        dst = A / (f'{t}.mp3' if t in NHAC else f'sfx-{t}-{k}.mp3')
        dst.write_bytes(src.read_bytes())
    bang[t] = dict(chon=pick, loi=it['loi'], ban=[dict(i=z[1], diem=round(z[0], 2), **{k: round(v, 3) for k, v in z[2].items()}) for z in sc])
    print(t, 'chọn', pick)
json.dump(bang, open(N / 'bang.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({t: o['chon'] for t, o in bang.items()}, open(CH, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
