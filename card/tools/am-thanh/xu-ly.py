"""Cắt, cân độ to, nén MP3 các bản đã chọn từ nguon/am-thanh-1.0.1/goc vào audio/."""
import subprocess
from pathlib import Path
G = Path('nguon/am-thanh-1.0.1/goc'); A = Path('audio')
NHAC = {'bgm-bay-binh': 0, 'bgm-tran-1': 1, 'bgm-tran-2': 1, 'bgm-quyet-chien': 0}
SFX = {'ui-tap': (0, .25), 'select': (1, .3), 'deny': (1, .35), 'ui-open': (1, .7), 'cap2': (0, .6), 'coin': (0, 1.1),
       'star': (0, 1.2), 'trap': (2, .7), 'gate': (2, 1.2), 'marsh': (1, .8), 'fort': (1, .8), 'skill': (1, 2.4),
       'drum': (1, 1.6), 'fog': (1, 2.1)}
def ff(*a): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *a], check=True)
for t, i in (NHAC.items() if __import__('sys').argv[1:2]==['nhac'] else []):
    src = G / f'{t}_{i}.flac'
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(src)]))
    ff('-i', str(src), '-af', f'loudnorm=I=-18:TP=-1.5:LRA=11,afade=t=in:d=1.5,afade=t=out:st={dur-3:.2f}:d=3', '-ar', '44100', '-b:a', '112k', str(A / f'{t}.mp3'))
    print('nhac', t)
import re
def peak(args):
    r = subprocess.run(['ffmpeg', '-hide_banner', *args, '-af', args_af[0] + ',volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
    return float(re.search(r'max_volume: ([-0-9.]+) dB', r.stderr).group(1))
for t, (i, L) in SFX.items():
    src = G / f'{t}_{i}.flac'
    fo = max(.05, L * .35)
    af = f'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=50,atrim=0:{L},afade=t=out:st={L-fo:.3f}:d={fo:.3f}'
    args_af = [af]
    g = -1.0 - peak(['-i', str(src)])
    ff('-i', str(src), '-af', af + f',volume={g:.2f}dB', '-ac', '1', '-ar', '44100', '-b:a', '96k', str(A / f'sfx-{t}.mp3'))
    print('sfx', t, round(g, 1), 'dB')
