#!/usr/bin/env python3
"""Tăng số phiên bản một lệnh (thay cho sửa tay nhiều chỗ).
  python tools/bump.py kit/aaa.css fish/game/fish.js   -> tăng ?v= của các tệp đó ở MỌI trang HTML (lấy số lớn nhất + 1, đồng nhất)
  python tools/bump.py --build                         -> tăng lpz-vNNN: BAN trong sw.js và số phiên bản v0.N.NN ở index.html, sanh3d/index.html, poker/index.html
  python tools/bump.py --poker                         -> tăng BAN lp-vNN trong poker/sw.js
Có thể gộp: python tools/bump.py --build --poker poker/game/app.js
Sau đó chạy: node tools/kiem-tham-chieu.js"""
import re, sys, os
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def tep(u):
    """đường dẫn trên trang gộp → tệp trong kho (cùng quy tắc với tools/duong.js)"""
    if re.match(r'(tools|docs|server)(/|$)', u): return u
    ds = ['card/' + u[6:], 'chung/' + u[6:]] if u.startswith('poker/') else ['world/' + u, 'chung/' + u]
    return next((x for x in ds if os.path.exists(os.path.join(ROOT, x))), ds[0])
def trang(f):
    """tệp trong kho → đường dẫn trên trang gộp"""
    m = re.match(r'(world|card|chung)/(.*)$', f)
    return f if not m else 'poker/' + m.group(2) if m.group(1) == 'card' else m.group(2)
def dich(h, ref): return tep(os.path.normpath(os.path.join('/', os.path.dirname(trang(h)), ref)).replace('\\', '/').lstrip('/'))
def rd(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(ROOT, p), 'w', encoding='utf-8', newline='').write(s)
def htmls():
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if x not in ('node_modules', '.git', '.claude', 'vendor', 'tools')]
        for f in fs:
            if f.endswith('.html'): yield os.path.relpath(os.path.join(d, f), ROOT).replace('\\', '/')
thieu = []
def bump_files(names):
    for name in names:
        if not re.match(r'(world|card|chung)/', name.replace('\\', '/')): name = tep(name.replace('\\', '/'))      # nhận cả đường dẫn trên trang (kit/x.js) lẫn trong kho (chung/kit/x.js)
        base = os.path.basename(name)
        pat = re.compile(r'((?:(?:src|href)=|"(?:swim|slice)/[a-z-]+":)"[^"#?]*' + re.escape(base) + r')\?v=(\d+)"')
        pages = {h: rd(h) for h in htmls()}
        # chỉ khớp đúng đường dẫn (cùng thư mục cuối) để không nhầm tệp trùng tên
        hits = []
        for h, s in pages.items():
            for m in pat.finditer(s):
                tgt = dich(h, m.group(1).split('"')[-1])
                if tgt == name.replace('\\', '/'): hits.append((h, int(m.group(2))))
        if not hits: print('! không thấy trang nào nạp', name, '(?v= chưa có?)'); thieu.append(name); continue
        nv = max(v for _, v in hits) + 1
        for h in {h for h, _ in hits}:
            s = pages[h]
            def sub(m):
                tgt = dich(h, m.group(1).split('"')[-1])
                return m.group(1) + '?v=' + str(nv) + '"' if tgt == name.replace('\\', '/') else m.group(0)
            wr(h, pat.sub(sub, s))
        print(name, '→ ?v=' + str(nv), 'ở', len({h for h, _ in hits}), 'trang')
def ban_so(n): return '0.%d.%d' % (n // 100, n % 100)          # build 335 → 0.3.35, build 400 → 0.4.0: số phiên bản luôn đi theo build
def bump_build():
    s = rd('world/sw.js'); m = re.search(r"BAN\s*=\s*'lpz-v(\d+)'", s); n = int(m.group(1)) + 1
    wr('world/sw.js', s.replace(m.group(0), m.group(0).replace(m.group(1), str(n))))
    for h in ('world/index.html', 'world/sanh3d/index.html'):
        t = rd(h); wr(h, re.sub(r'v[\d.]+ · build lpz-v\d+', 'v' + ban_so(n) + ' · build lpz-v' + str(n), t))
    t = rd('card/index.html'); wr('card/index.html', re.sub(r"version: '[^']*', build: '[^']*'", "version: '%s', build: 'lpz-v%d'" % (ban_so(n), n), t))
    print('build → lpz-v' + str(n) + ' · v' + ban_so(n))
def bump_poker():
    s = rd('card/sw.js'); m = re.search(r"BAN\s*=\s*'lp-v(\d+)'", s); n = int(m.group(1)) + 1
    wr('card/sw.js', s.replace(m.group(0), m.group(0).replace(m.group(1), str(n)))); print('poker BAN → lp-v' + str(n))
if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(1)
    if '--build' in a: bump_build()
    if '--poker' in a: bump_poker()
    bump_files([x for x in a if not x.startswith('--')])
    if thieu: sys.exit(1)
