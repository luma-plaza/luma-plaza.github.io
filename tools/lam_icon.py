"""BẢN CŨ (biểu tượng LUMA Plaza trước 24/12/2026). Biểu tượng LUMA World làm từ hình vẽ, đừng chạy tệp này kẻo đè lên.

Vẽ icon LUMA Plaza (màn hình chính iOS/Android, favicon) từ SVG, xuất PNG bằng Chrome headless.

Chạy:  python tools/lam_icon.py
Ra:    icons/icon.svg, icon-512.png, icon-192.png, maskable-512.png, maskable-192.png,
       apple-touch-icon.png (180), favicon-32.png
Hình tự vẽ bằng đường vector (vòm cổng Plaza, vương miện, chữ L), không dùng ảnh ngoài.
"""
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
RA = Path(os.environ.get('ICON_RA', GOC / 'icons'))
CHROME = [r'C:\Program Files\Google\Chrome\Application\chrome.exe',
          r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe']


def tia():
    """Tia sáng mảnh tỏa từ giữa vòm."""
    out = []
    for i in range(48):
        a = i / 48 * math.tau
        r1, r2 = 250, 760
        x1, y1 = 512 + r1 * math.cos(a), 520 + r1 * math.sin(a)
        x2, y2 = 512 + r2 * math.cos(a), 520 + r2 * math.sin(a)
        w = 3 if i % 2 == 0 else 1.5
        out.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke-width="{w}"/>')
    return ''.join(out)


def nan():
    """Nan quạt art-deco bên trong huy chương."""
    out = []
    for i in range(24):
        a = i / 24 * math.tau
        out.append(f'<line x1="{512 + 120 * math.cos(a):.1f}" y1="{566 + 120 * math.sin(a):.1f}" '
                   f'x2="{512 + 250 * math.cos(a):.1f}" y2="{566 + 250 * math.sin(a):.1f}"/>')
    return ''.join(out)


def hat():
    """Hạt ngọc nhỏ chạy quanh vành."""
    out = []
    for i in range(36):
        a = i / 36 * math.tau
        if abs(math.sin(a) + 1) < .25:  # chừa chỗ vương miện ở đỉnh
            continue
        out.append(f'<circle cx="{512 + 279 * math.cos(a):.1f}" cy="{566 + 279 * math.sin(a):.1f}" r="4.5" fill="#fff3c4"/>')
    return ''.join(out)


def sao(x, y, r, op=1):
    """Ngôi sao 4 cánh lấp lánh."""
    k = r * .18
    return (f'<path opacity="{op}" fill="url(#sparkle)" d="M{x} {y - r} Q{x + k} {y - k} {x + r} {y} '
            f'Q{x + k} {y + k} {x} {y + r} Q{x - k} {y + k} {x - r} {y} Q{x - k} {y - k} {x} {y - r}Z"/>')


def svg(bo_goc=0, thu=1.0, nen_day=True):
    """bo_goc: bán kính bo góc (0 = vuông kín). thu: thu nhỏ phần hình (maskable)."""
    clip = f'<clipPath id="khung"><rect width="1024" height="1024" rx="{bo_goc}"/></clipPath>'
    t = f'translate(512 512) scale({thu}) translate(-512 -512)'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs>
{clip}
<radialGradient id="nen" cx="50%" cy="44%" r="70%">
  <stop offset="0" stop-color="#6a1832"/><stop offset=".42" stop-color="#3a0c1d"/>
  <stop offset=".78" stop-color="#1a050e"/><stop offset="1" stop-color="#0c0307"/>
</radialGradient>
<radialGradient id="trong" cx="50%" cy="62%" r="62%">
  <stop offset="0" stop-color="#5e1a30"/><stop offset=".55" stop-color="#2a0814"/><stop offset="1" stop-color="#12030a"/>
</radialGradient>
<linearGradient id="vang" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#fff6d2"/><stop offset=".18" stop-color="#ffd970"/>
  <stop offset=".42" stop-color="#d69a26"/><stop offset=".55" stop-color="#9a6514"/>
  <stop offset=".66" stop-color="#f3c650"/><stop offset=".84" stop-color="#fff0b0"/>
  <stop offset="1" stop-color="#b37a1c"/>
</linearGradient>
<linearGradient id="vangN" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#fff3c4"/><stop offset=".3" stop-color="#e8b33e"/>
  <stop offset=".55" stop-color="#8e5c12"/><stop offset=".8" stop-color="#f5cf62"/><stop offset="1" stop-color="#fff0b8"/>
</linearGradient>
<linearGradient id="tiaG" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#ffd970" stop-opacity=".0"/><stop offset=".5" stop-color="#ffd970" stop-opacity=".16"/>
  <stop offset="1" stop-color="#ffd970" stop-opacity=".0"/>
</linearGradient>
<radialGradient id="tiaM" cx="50%" cy="51%" r="50%">
  <stop offset=".25" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
</radialGradient>
<mask id="tiaMask"><rect width="1024" height="1024" fill="url(#tiaM)"/></mask>
<radialGradient id="ruby" cx="40%" cy="35%" r="70%">
  <stop offset="0" stop-color="#ff9aa8"/><stop offset=".35" stop-color="#e0173d"/><stop offset="1" stop-color="#5a0414"/>
</radialGradient>
<radialGradient id="sparkle" cx="50%" cy="50%" r="50%">
  <stop offset="0" stop-color="#fffdf2"/><stop offset=".5" stop-color="#ffe7a0"/><stop offset="1" stop-color="#ffcf55"/>
</radialGradient>
<radialGradient id="hao" cx="50%" cy="50%" r="50%">
  <stop offset="0" stop-color="#ffcf6a" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/>
</radialGradient>
<filter id="noi" x="-20%" y="-20%" width="140%" height="140%">
  <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/>
  <feSpecularLighting in="b" surfaceScale="7" specularConstant="1.15" specularExponent="26" lighting-color="#fff7dc" result="s">
    <feDistantLight azimuth="235" elevation="48"/>
  </feSpecularLighting>
  <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
  <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".75" k4="0" result="lit"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="sh"/>
  <feOffset in="sh" dy="10" result="sho"/>
  <feFlood flood-color="#060104" flood-opacity=".85"/><feComposite in2="sho" operator="in" result="shc"/>
  <feMerge><feMergeNode in="shc"/><feMergeNode in="lit"/></feMerge>
</filter>
</defs>
<g clip-path="url(#khung)">
  <rect width="1024" height="1024" fill="url(#nen)"/>
  <g stroke="#ffd970" opacity=".55" mask="url(#tiaMask)">{tia()}</g>
  <ellipse cx="512" cy="470" rx="420" ry="400" fill="url(#hao)" opacity=".55"/>
  <g transform="{t}">
    <!-- huy chương tròn -->
    <circle cx="512" cy="566" r="300" fill="url(#trong)"/>
    <g stroke="#ffd970" opacity=".22" stroke-width="2">{nan()}</g>
    <g filter="url(#noi)">
      <circle cx="512" cy="566" r="300" fill="none" stroke="url(#vang)" stroke-width="30"/>
      <circle cx="512" cy="566" r="258" fill="none" stroke="url(#vangN)" stroke-width="7"/>
      {hat()}
      <path d="M512 846 L540 878 L512 910 L484 878 Z" fill="url(#vang)" stroke="#3a0d12" stroke-width="4"/>
      <path d="M212 566 L244 594 L212 622 L180 594 Z" transform="translate(0 -28)" fill="url(#vang)" stroke="#3a0d12" stroke-width="4"/>
      <path d="M812 566 L844 594 L812 622 L780 594 Z" transform="translate(0 -28)" fill="url(#vang)" stroke="#3a0d12" stroke-width="4"/>
      <!-- chữ L -->
      <text x="512" y="712" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700"
            font-size="400" fill="url(#vang)" stroke="#3a0d12" stroke-width="6" paint-order="stroke">L</text>
      <!-- vương miện trên đỉnh huy chương -->
      <path d="M392 282 L366 168 L446 222 L512 128 L578 222 L658 168 L632 282 Z" fill="url(#vang)" stroke="#3a0d12" stroke-width="5" stroke-linejoin="round"/>
      <rect x="376" y="276" width="272" height="42" rx="10" fill="url(#vangN)" stroke="#3a0d12" stroke-width="5"/>
      <circle cx="366" cy="162" r="16" fill="url(#vang)" stroke="#3a0d12" stroke-width="4"/>
      <circle cx="658" cy="162" r="16" fill="url(#vang)" stroke="#3a0d12" stroke-width="4"/>
      <circle cx="512" cy="118" r="19" fill="url(#vang)" stroke="#3a0d12" stroke-width="4"/>
    </g>
    <!-- ngọc -->
    <path d="M512 196 L536 232 L512 268 L488 232 Z" fill="url(#ruby)" stroke="#fff0c0" stroke-width="3"/>
    <ellipse cx="446" cy="297" rx="13" ry="10" fill="url(#ruby)"/>
    <ellipse cx="512" cy="297" rx="15" ry="11" fill="url(#ruby)"/>
    <ellipse cx="578" cy="297" rx="13" ry="10" fill="url(#ruby)"/>
    {sao(512, 112, 34)}
    {sao(800, 300, 30, .9)}
    {sao(232, 330, 20, .75)}
    {sao(790, 840, 18, .6)}
  </g>
</g>
</svg>'''


def chup(svg_txt, cao, ra, trong_suot=False):
    exe = next((c for c in CHROME if os.path.exists(c)), None)
    if not exe:
        sys.exit('Không thấy Chrome/Edge')
    with tempfile.TemporaryDirectory() as d:
        html = Path(d) / 'i.html'
        html.write_text('<!doctype html><html><head><style>html,body{margin:0;background:transparent}'
                        f'svg{{display:block;width:{cao}px;height:{cao}px}}</style></head><body>{svg_txt}</body></html>',
                        encoding='utf-8')
        png = Path(d) / 'o.png'
        subprocess.run([exe, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                        f'--window-size={cao},{cao}', '--default-background-color=00000000',
                        f'--screenshot={png}', html.as_uri()], check=True, capture_output=True, timeout=60)
        from PIL import Image
        im = Image.open(png).convert('RGBA').crop((0, 0, cao, cao))
        if not trong_suot:
            nen = Image.new('RGBA', im.size, (12, 3, 7, 255))
            nen.alpha_composite(im)
            im = nen.convert('RGB')
        im.save(ra, optimize=True)
        print('->', ra, im.size)


def main():
    RA.mkdir(exist_ok=True)
    vuong = svg()
    (RA / 'icon.svg').write_text(svg(bo_goc=230), encoding='utf-8')
    tron = svg(bo_goc=230)
    lon = 1024
    # vẽ to 1024 rồi thu nhỏ bằng PIL cho mịn
    tmp = RA / '_tmp.png'
    for ten, s, ts in [('icon', tron, True), ('maskable', svg(thu=.8), False), ('apple', vuong, False)]:
        chup(s, lon, tmp, ts)
        from PIL import Image
        im = Image.open(tmp)
        if ten == 'icon':
            for c in (512, 192):
                im.resize((c, c), Image.LANCZOS).save(RA / f'icon-{c}.png', optimize=True)
            im.resize((32, 32), Image.LANCZOS).save(RA / 'favicon-32.png', optimize=True)
        elif ten == 'maskable':
            for c in (512, 192):
                im.resize((c, c), Image.LANCZOS).save(RA / f'maskable-{c}.png', optimize=True)
        else:
            im.resize((180, 180), Image.LANCZOS).save(RA / 'apple-touch-icon.png', optimize=True)
            im.resize((1024, 1024), Image.LANCZOS).save(RA / 'icon-1024.png', optimize=True)
    tmp.unlink()
    print('Xong.')


if __name__ == '__main__':
    main()
