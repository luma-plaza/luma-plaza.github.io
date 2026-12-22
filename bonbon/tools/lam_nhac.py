"""Chọn bản nhạc, cân độ to và ghép đầu-cuối thành vòng lặp liền mạch, nén AAC (.m4a, chạy trên cả Android và iPhone).
Nguồn: bonbon/tools/goc/*.flac (sinh bằng poker/tools/am-thanh/sinh.py từ bonbon/tools/nhac.json, ACE-Step 1.5, giấy phép MIT).
Chạy từ gốc repo: python bonbon/tools/lam_nhac.py  (cần ffmpeg trong PATH).
LƯU Ý 22/12/2026: bgm-choi nay là nhạc Suno (tools/nhac-plaza/lam_suno.py); chạy tệp này sẽ GHI ĐÈ bài đó."""
import subprocess
from pathlib import Path
G, A = Path('bonbon/tools/goc'), Path('bonbon/audio')
# bản được chọn (ít vỡ tiếng nhất, đo bằng astats) và giây kết thúc (bỏ đuôi nhỏ dần + im lặng của bộ sinh)
CHON = {'bgm-choi': (1, 89.5), 'bgm-ban-do': (2, 65.5)}
X = 3.0                                    # giây hòa đầu vào cuối
def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]))
A.mkdir(parents=True, exist_ok=True)
for ten, (i, D) in CHON.items():
    src = G / f'{ten}_{i}.flac'
    f = (f'[0]atrim=0:{D},asetpts=PTS-STARTPTS[a];'
         f'[a]atrim=0:{X},asetpts=PTS-STARTPTS,afade=t=in:d={X}[h];'
         f'[a]atrim={D-X}:{D},asetpts=PTS-STARTPTS,afade=t=out:d={X}[t];'
         f'[h][t]amix=inputs=2:duration=first:normalize=0[m];'
         f'[a]atrim={X}:{D-X},asetpts=PTS-STARTPTS[b];'
         f'[m][b]concat=n=2:v=0:a=1,loudnorm=I=-20:TP=-2:LRA=9[o]')
    out = A / f'{ten}.m4a'
    tam = A / f'{ten}.tam.wav'              # qua WAV để tiêu đề M4A ghi đúng độ dài (loudnorm làm lệch mốc thời gian)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(src), '-filter_complex', f, '-map', '[o]', '-ar', '44100', '-ac', '2', str(tam)], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tam), '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(out)], check=True)
    tam.unlink()
    print(ten, round(dur(out), 1), 's', out.stat().st_size // 1024, 'KB')
