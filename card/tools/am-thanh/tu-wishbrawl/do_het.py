"""Đo mọi tiếng trong assets bằng earshot (không cần model). Chạy từ thư mục game: venv python do_het.py <out.json>"""
import glob, json, sys
from concurrent.futures import ProcessPoolExecutor
from earshot import cli  # noqa: F401
import subprocess, os

def mot(f):
    r = subprocess.run([sys.executable, '-I', '-X', 'utf8', '-m', 'earshot.cli', 'measure', '--light', '--json', f],
                       capture_output=True, text=True, encoding='utf-8')
    try:
        return json.loads(r.stdout)
    except Exception:
        return {'file': f, 'error': r.stderr[-300:]}

if __name__ == '__main__':
    files = sorted(f.replace('\\', '/') for e in ('wav', 'ogg', 'mp3')
                   for d in ('assets/sfx', 'assets/music', 'assets/characters')
                   for f in glob.glob(d + '/**/*.' + e, recursive=True))
    print(len(files), 'tệp')
    with ProcessPoolExecutor(6) as ex:
        out = list(ex.map(mot, files))
    json.dump(out, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False)
    print('lỗi', sum('error' in o for o in out), next((o['error'] for o in out if 'error' in o), ''))
