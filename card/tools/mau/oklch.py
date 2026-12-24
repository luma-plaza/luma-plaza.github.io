"""Chuyển đổi sRGB <-> OKLab/OKLCH và độ tương phản WCAG. Dùng chung cho bang_mau.py."""
import math
def _lin(c): return c/12.92 if c <= 0.04045 else ((c+0.055)/1.055)**2.4
def _gam(c): return 12.92*c if c <= 0.0031308 else 1.055*c**(1/2.4)-0.055
def hex2rgb(h):
    h = h.lstrip('#')
    if len(h) in (3, 4): h = ''.join(x*2 for x in h[:3])
    return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))
def rgb2hex(r): return '#' + ''.join('%02x' % round(max(0, min(1, x))*255) for x in r)
def rgb2oklab(rgb):
    r, g, b = (_lin(x) for x in rgb)
    l = (0.4122214708*r+0.5363325363*g+0.0514459929*b)**(1/3)
    m = (0.2119034982*r+0.6806995451*g+0.1073969566*b)**(1/3)
    s = (0.0883024619*r+0.2817188376*g+0.6299787005*b)**(1/3)
    return (0.2104542553*l+0.7936177850*m-0.0040720468*s, 1.9779984951*l-2.4285922050*m+0.4505937099*s, 0.0259040371*l+0.7827717662*m-0.8086757660*s)
def oklab2rgb(lab):
    L, a, b = lab
    l = (L+0.3963377774*a+0.2158037573*b)**3; m = (L-0.1055613458*a-0.0638541728*b)**3; s = (L-0.0894841775*a-1.2914855480*b)**3
    return (_gam(4.0767416621*l-3.3077115913*m+0.2309699292*s), _gam(-1.2684380046*l+2.6097574011*m-0.3413193965*s), _gam(-0.0041960863*l-0.7034186147*m+1.7076147010*s))
def rgb2oklch(rgb):
    L, a, b = rgb2oklab(rgb); return (L, math.hypot(a, b), math.degrees(math.atan2(b, a)) % 360)
def oklch2rgb(L, C, H):
    h = math.radians(H); return oklab2rgb((L, C*math.cos(h), C*math.sin(h)))
def in_gamut(rgb): return all(-1e-4 <= x <= 1+1e-4 for x in rgb)
def max_chroma(L, H):
    lo, hi = 0.0, 0.4
    for _ in range(30):
        mid = (lo+hi)/2
        (lo, hi) = (mid, hi) if in_gamut(oklch2rgb(L, mid, H)) else (lo, mid)
    return lo
def lum(rgb): r, g, b = (_lin(x) for x in rgb); return 0.2126*r+0.7152*g+0.0722*b
def contrast(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True); return (x+0.05)/(y+0.05)
