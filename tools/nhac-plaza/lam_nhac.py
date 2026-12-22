"""Chọn bản nhạc sảnh Plaza + nhạc Hồ Cá, ghép đầu-cuối thành vòng lặp liền mạch, nén AAC (.m4a).
Nguồn: tools/nhac-plaza/goc/*.flac (sinh bằng poker/tools/am-thanh/sinh.py từ tools/nhac-plaza/nhac.json, ACE-Step 1.5, giấy phép MIT).
Chạy từ gốc repo: python tools/nhac-plaza/lam_nhac.py  (cần ffmpeg trong PATH).
LƯU Ý 22/12/2026: bgm-plaza nay là nhạc Suno (tools/nhac-plaza/lam_suno.py); chạy tệp này sẽ GHI ĐÈ bài đó."""
import subprocess
from pathlib import Path
G = Path('tools/nhac-plaza/goc')
CHON = {'bgm-plaza': (1, Path('audio'), -21), 'bgm-reef': (0, Path('fish/audio'), -23)}   # bản chọn theo độ đều của độ to; mức to cuối (LUFS)
X = 3.0
def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]))
for ten, (i, A, lufs) in CHON.items():
    A.mkdir(parents=True, exist_ok=True)
    src = G / f'{ten}_{i}.flac'
    D = dur(src) - 0.4
    f = (f'[0]atrim=0:{D},asetpts=PTS-STARTPTS[a];'
         f'[a]atrim=0:{X},asetpts=PTS-STARTPTS,afade=t=in:d={X}[h];'
         f'[a]atrim={D-X}:{D},asetpts=PTS-STARTPTS,afade=t=out:d={X}[t];'
         f'[h][t]amix=inputs=2:duration=first:normalize=0[m];'
         f'[a]atrim={X}:{D-X},asetpts=PTS-STARTPTS[b];'
         f'[m][b]concat=n=2:v=0:a=1,loudnorm=I={lufs}:TP=-2:LRA=9[o]')
    out = A / f'{ten}.m4a'; tam = A / f'{ten}.tam.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(src), '-filter_complex', f, '-map', '[o]', '-ar', '44100', '-ac', '2', str(tam)], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tam), '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(out)], check=True)
    tam.unlink()
    print(ten, round(dur(out), 1), 's', out.stat().st_size // 1024, 'KB')
