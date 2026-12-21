"""Bảng màu chuẩn LUMA POKER.

Cách tính:
- Mỗi nhóm màu có MỘT sắc độ (hue) cố định trong OKLCH, đo từ màu game đang dùng nhiều nhất.
- 11 bậc sáng đều nhau theo cảm nhận mắt (L của OKLCH): 0 = gần trắng ... 10 = gần đen.
- Độ đậm (chroma) ở mỗi bậc = tỉ lệ cố định của mức đậm tối đa còn hiển thị được trên màn sRGB,
  nên mọi nhóm "đậm như nhau" ở cùng bậc.
- Vai trò 60-30-10: 60% tím mận (nền, bảng), 30% vàng kim (viền, tiêu đề, số tiền),
  10% màu hành động (xanh lá = làm ngay, đỏ = bỏ/nguy hiểm). Xanh dương / hồng / cam chỉ để phân khu (băng tiêu đề, độ hiếm).
- Kiểm tương phản chữ/nền theo WCAG 2.1 (chữ thường >= 4.5, chữ to/đậm >= 3).

Chạy:  python tools/mau/bang_mau.py            (chỉ báo cáo)
       python tools/mau/bang_mau.py --ap-dung  (ghi biến vào kit/kit.css, thay màu rải rác trong CSS, viết docs/BANG-MAU.md + tools/mau/bang-mau.html)
"""
import re, sys, os, collections
sys.path.insert(0, os.path.dirname(__file__))
from oklch import *

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
# tên: (hue, tỉ lệ chroma so với tối đa)
FAM = {
    'plum':   (305, .80),   # chính: tím mận
    'gold':   (85,  .92),   # nhấn: vàng kim
    'green':  (135, .90),   # hành động "làm ngay"
    'red':    (24,  .90),   # bỏ bài / nguy hiểm / thua
    'blue':   (250, .85),   # phân khu
    'pink':   (345, .85),   # phân khu (Sit & Go)
    'orange': (55,  .92),   # phân khu, ấm
    'gray':   (305, None),  # trung tính, ngả tím rất nhẹ
}
LS = [.97, .92, .85, .76, .67, .58, .49, .40, .31, .22, .15]
GRAY_C = .018

def build():
    pal = {}
    for f, (h, k) in FAM.items():
        row = []
        for L in LS:
            c = GRAY_C if k is None else max_chroma(L, h) * k
            row.append(rgb2hex(oklch2rgb(L, c, h)))
        pal[f] = row
    return pal

def hue_dist(a, b): d = abs(a - b) % 360; return min(d, 360 - d)
def snap(hexc, pal):
    """màu bất kỳ -> (nhóm, bậc) gần nhất."""
    L, C, H = rgb2oklch(hex2rgb(hexc))
    if C < .045: fam = 'gray'
    else:
        cand = [f for f in FAM if f != 'gray']
        fam = min(cand, key=lambda f: hue_dist(H, FAM[f][0]))
        if fam == 'plum' and hue_dist(H, 305) > 40: fam = min(cand, key=lambda f: hue_dist(H, FAM[f][0]) if f != 'plum' else 999)
    i = min(range(len(LS)), key=lambda k: abs(LS[k] - L))
    return fam, i

KEEP = {'#000', '#000000', '#fff', '#ffffff'}
def is_keep(h): return h.lower() in KEEP

def rewrite_css(text, pal):
    used = collections.Counter()
    def rep_hex(m):
        h = m.group(0)
        if is_keep(h) or len(h) in (5, 9): return h  # bỏ qua màu có alpha dạng #rgba
        f, i = snap(h, pal); used[(f, i)] += 1; return f'var(--{f}-{i})'
    def rep_rgba(m):
        r, g, b, rest = int(m.group(1)), int(m.group(2)), int(m.group(3)), m.group(4) or ''
        if (r, g, b) in ((0, 0, 0), (255, 255, 255)): return m.group(0)
        f, i = snap('#%02x%02x%02x' % (r, g, b), pal); used[(f, i)] += 1
        return f'rgba(var(--{f}-{i}-rgb){rest})'
    out = re.sub(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(,[^)]*)?\)', rep_rgba, text)
    out = re.sub(r'#[0-9a-fA-F]{3,8}\b', rep_hex, out)
    return out, used

def tokens_css(pal):
    lines = ['/* === BẢNG MÀU CHUẨN (tạo bằng tools/mau/bang_mau.py, đừng sửa tay: sửa FAM/LS trong script rồi chạy lại) === */', ':root{']
    for f, row in pal.items():
        lines.append('  ' + ' '.join(f'--{f}-{i}:{c};' for i, c in enumerate(row)))
        lines.append('  ' + ' '.join(f'--{f}-{i}-rgb:{",".join(str(round(x*255)) for x in hex2rgb(c))};' for i, c in enumerate(row)))
    lines += [
        '  /* vai trò (60-30-10) */',
        '  --surface-0:var(--plum-10); --surface-1:var(--plum-9); --surface-2:var(--plum-8); --surface-3:var(--plum-7);',
        '  --frame-hi:var(--gold-1); --frame:var(--gold-4); --frame-lo:var(--gold-6); --title:var(--gold-2); --money:var(--gold-3);',
        '  --act-hi:var(--green-2); --act:var(--green-4); --act-lo:var(--green-6); --act-ink:var(--green-10);',
        '  --danger:var(--red-5); --danger-lo:var(--red-7); --ink:var(--plum-10); --text-hi:var(--gray-0); --text-mid:var(--gray-2); --text-lo:var(--gray-4);',
        '}', '/* === hết bảng màu === */']
    return '\n'.join(lines)

def report(pal):
    rows = []
    # các cặp chữ/nền đang dùng thật trong game
    pairs = [('Chữ thường trên nền bảng', 'gray-0', 'plum-9', 4.5), ('Chữ phụ trên nền bảng', 'gray-2', 'plum-9', 4.5), ('Chữ mờ trên nền bảng', 'gray-4', 'plum-9', 4.5),
             ('Tiêu đề vàng trên nền bảng', 'gold-2', 'plum-9', 3), ('Số tiền vàng trên nền bảng', 'gold-3', 'plum-8', 3),
             ('Chữ trên nút xanh (làm ngay)', 'green-10', 'green-3', 4.5), ('Chữ trên nút vàng', 'gold-10', 'gold-3', 4.5),
             ('Chữ trắng trên nút tím', 'gray-0', 'plum-6', 4.5), ('Chữ trắng trên nút đỏ', 'gray-0', 'red-6', 4.5),
             ('Chữ trắng (viền tối) trên băng xanh dương', 'gray-0', 'blue-5', 3), ('Chữ trắng (viền tối) trên băng hồng', 'gray-0', 'pink-6', 3),
             ('Chữ xanh "lên hạng" trên nền bảng', 'green-2', 'plum-9', 4.5), ('Chữ đỏ "xuống hạng" trên nền bảng', 'red-3', 'plum-9', 4.5)]
    g = lambda t: pal[t.rsplit('-', 1)[0]][int(t.rsplit('-', 1)[1])]
    for name, fg, bg, need in pairs:
        c = contrast(hex2rgb(g(fg)), hex2rgb(g(bg))); rows.append((name, fg, bg, c, need))
    return rows

def main():
    pal = build(); ap = '--ap-dung' in sys.argv
    rep = report(pal)
    for name, fg, bg, c, need in rep: print(f'{"ĐẠT " if c >= need else "THIẾU"} {c:5.2f} (cần {need}) {name}: {fg} / {bg}')
    files = [os.path.join(ROOT, 'game', 'game.css'), os.path.join(ROOT, 'kit', 'kit.css')]
    total = collections.Counter(); before = set()
    for p in files:
        t = open(p, encoding='utf-8').read()
        t = re.sub(r'/\* === BẢNG MÀU CHUẨN.*?/\* === hết bảng màu === \*/\n?', '', t, flags=re.S)
        before |= {h.lower() for h in re.findall(r'#[0-9a-fA-F]{3,8}\b', t)}
        if p.endswith('kit.css'):  # khối :root gốc của kit giữ nguyên (sẽ trỏ sang bảng màu bên dưới)
            head, sep, body = t.partition('@font-face'); new_body, used = rewrite_css(sep + body, pal); new = head + new_body
            new = re.sub(r':root\{.*?\}', lambda m: re.sub(r'#[0-9a-fA-F]{3,8}\b', lambda x: x.group(0) if is_keep(x.group(0)) else 'var(--%s-%d)' % snap(x.group(0), pal), m.group(0)), new, count=1, flags=re.S)
            new = new.replace('*/\n:root{', '*/\n' + tokens_css(pal) + '\n:root{', 1)
        else:
            new, used = rewrite_css(t, pal)
        total += used
        if ap: open(p, 'w', encoding='utf-8', newline='\n').write(new)
    # JS: canvas/inline không đọc được biến CSS -> ghi thẳng mã hex của bậc gần nhất. Bỏ qua màu vật liệu mặt bàn (FELT).
    import glob
    njs = 0
    for p in sorted(glob.glob(os.path.join(ROOT, 'game', '*.js'))):
        t = open(p, encoding='utf-8').read(); lines = t.split('\n')
        for k, ln in enumerate(lines):
            if 'FELT' in ln or "'felt-" in ln: continue
            def rj(m):
                nonlocal njs
                h = m.group(2)
                if is_keep(h): return m.group(0)
                f, i = snap(h, pal); njs += 1; used[(f, i)] += 0; return m.group(1) + pal[f][i] + m.group(3)
            lines[k] = re.sub(r"(['\"`])(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})(['\"`])", rj, ln)
        if ap: open(p, 'w', encoding='utf-8', newline='').write('\n'.join(lines))
    print(f'JS: {njs} màu trong chuỗi đã bắt về bảng')
    print(f'\nMàu khác nhau trước: {len(before)}  ->  sau: {len(total)} bậc trong bảng ({sum(total.values())} chỗ thay)')
    if ap:
        write_docs(pal, rep, len(before), total)
        print('Đã ghi kit/kit.css, game/game.css, docs/BANG-MAU.md, tools/mau/bang-mau.html')

def write_docs(pal, rep, nbefore, used):
    md = ['# Bảng màu LUMA POKER', '', 'Tạo bằng `python tools/mau/bang_mau.py --ap-dung`. Đổi màu: sửa `FAM`/`LS` trong script rồi chạy lại, đừng sửa mã màu tay trong CSS.', '',
          '## Quy tắc', '',
          '- **Không gian OKLCH**: mỗi nhóm một sắc độ cố định; 11 bậc sáng đều nhau theo mắt người (bậc 0 sáng nhất, 10 tối nhất); độ đậm theo cùng tỉ lệ ở mọi nhóm, nên cùng bậc thì "nặng" như nhau.',
          '- **60-30-10**: 60% tím mận (nền, bảng, thẻ phụ) · 30% vàng kim (viền, tiêu đề, số tiền) · 10% màu hành động (xanh lá = làm ngay, đỏ = bỏ/nguy hiểm).',
          '- Xanh dương, hồng, cam **chỉ để phân khu** (băng tiêu đề khu, độ hiếm đồ, hạng). Không dùng làm nút hành động.',
          '- Nút: chữ tối trên nút sáng (xanh, vàng), chữ trắng trên nút đậm (tím, đỏ). Chữ trên ảnh/nền sáng luôn có viền tối (`-webkit-text-stroke`).',
          '- Trắng `#fff`, đen `#000` và bóng đổ đen/trắng trong suốt giữ nguyên.', '',
          'Lần áp dụng đầu (21/12/2026): CSS 386 mã màu khác nhau → 76 bậc của bảng; JS 54 màu bắt về bảng (màu vật liệu mặt bàn giữ nguyên).', '',
          '## Nhóm màu', '', '| Nhóm | Hue | Vai trò | 0 … 10 |', '|---|---|---|---|']
    role = {'plum': 'chính, nền (60%)', 'gold': 'nhấn, viền, tiêu đề (30%)', 'green': 'làm ngay (10%)', 'red': 'bỏ / nguy hiểm (10%)', 'blue': 'phân khu', 'pink': 'phân khu', 'orange': 'phân khu', 'gray': 'chữ, trung tính'}
    for f, row in pal.items(): md.append(f'| `{f}` | {FAM[f][0]}° | {role[f]} | ' + ' '.join(f'`{c}`' for c in row) + ' |')
    md += ['', '## Biến vai trò', '', '`--surface-0..3` nền bảng · `--frame-hi/--frame/--frame-lo` viền vàng · `--title` · `--money` · `--act-hi/--act/--act-lo/--act-ink` nút làm ngay · `--danger` · `--text-hi/--text-mid/--text-lo`.', '',
           '## Tương phản chữ/nền (WCAG 2.1)', '', '| Cặp | Chữ / nền | Tỉ lệ | Cần | Kết quả |', '|---|---|---|---|---|']
    for name, fg, bg, c, need in rep: md.append(f'| {name} | `{fg}` / `{bg}` | {c:.2f} | {need} | {"đạt" if c >= need else "**thiếu**"} |')
    md += ['', 'Xem bảng màu trực quan: `tools/mau/bang-mau.html` (mở qua máy chủ xem thử).']
    open(os.path.join(ROOT, 'docs', 'BANG-MAU.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')
    sw = ''.join(f'<div class="r"><b>{f}<small>{FAM[f][0]}°</small></b>' + ''.join(f'<i style="background:{c};color:{"#000" if i < 5 else "#fff"}">{i}<br>{c}</i>' for i, c in enumerate(row)) + '</div>' for f, row in pal.items())
    html = f'<!DOCTYPE html><meta charset="utf-8"><title>Bảng màu LUMA POKER</title><style>body{{background:#111;color:#eee;font:13px system-ui;padding:20px}}.r{{display:flex;gap:4px;margin:6px 0;align-items:center}}b{{width:80px}}small{{display:block;opacity:.6}}i{{width:74px;height:54px;border-radius:8px;font:11px/1.3 monospace;display:grid;place-items:center;text-align:center;font-style:normal}}</style><h2>Bảng màu LUMA POKER (OKLCH, 11 bậc)</h2>{sw}'
    open(os.path.join(ROOT, 'tools', 'mau', 'bang-mau.html'), 'w', encoding='utf-8').write(html)

if __name__ == '__main__': main()
