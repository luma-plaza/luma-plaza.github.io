import json, sys, re, numpy as np, soundfile as sf, collections
rows = json.load(open(sys.argv[1], encoding='utf-8'))
for r in rows:
    x, sr = sf.read(r['file'], always_2d=True); m = x.mean(1); pk = np.abs(m).max() or 1e-9
    on = np.argmax(np.abs(m) > pk * 0.1); r['lead_ms'] = float(on / sr * 1000)
    tail = m[-int(sr * 0.005):]; r['end_db'] = float(20 * np.log10(np.abs(tail).max() + 1e-9))
    r['start_db'] = float(20 * np.log10(abs(m[0]) + 1e-9))
    r['silent'] = bool(pk < 0.01)
def group(f):
    p = f.split('/'); return '/'.join(p[1:-1]) if p[1] != 'music' else 'music'
g = collections.defaultdict(list)
for r in rows: g[group(r['file'])].append(r)
print('%-24s %4s %7s %7s %7s %6s' % ('nhóm', 'số', 'LUFS', 'min', 'max', 'đỉnh'))
for k, v in sorted(g.items()):
    l = [r['lufs'] for r in v if r.get('lufs') is not None] or [-99]
    print('%-24s %4d %7.1f %7.1f %7.1f %6.1f' % (k, len(v), np.median(l), min(l), max(l), max(r['true_peak_dbtp'] for r in v)))
def show(ten, cond, key, n=12):
    v = [r for r in rows if cond(r)]
    fam = collections.defaultdict(list)
    for r in v: fam[re.sub(r'_[0-9]+(\.\w+)$', r'\1', r['file'])].append(r)
    print('\n## %s: %d tệp, %d tiếng' % (ten, len(v), len(fam)))
    for k, a in sorted(fam.items(), key=lambda t: -abs(key(t[1][0])))[:n]:
        print('  %s ×%d  %.1f' % (k.replace('assets/', ''), len(a), key(a[0])))
sfx = lambda r: '/music/' not in r['file']
show('Vỡ tiếng (≥3 mẫu kịch trần)', lambda r: r['clipped_samples'] >= 3, lambda r: r['clipped_samples'])
show('Đỉnh thật > -0,1 dBTP', lambda r: r['true_peak_dbtp'] > -0.1, lambda r: r['true_peak_dbtp'])
show('Cụt đuôi (5 ms cuối > -30 dBFS)', lambda r: sfx(r) and r['end_db'] > -30, lambda r: r['end_db'])
show('Lụp bụp đầu (mẫu đầu > -30 dBFS)', lambda r: sfx(r) and r['start_db'] > -30, lambda r: r['start_db'])
show('Trễ đầu > 40 ms', lambda r: sfx(r) and r['lead_ms'] > 40, lambda r: r['lead_ms'])
show('Đục: dải trên 95% dưới 500 Hz', lambda r: sfx(r) and r['rolloff95_hz'] < 500, lambda r: r['rolloff95_hz'])
show('Rất nhỏ (< -35 LUFS)', lambda r: sfx(r) and r.get('lufs') is not None and r['lufs'] < -35, lambda r: r['lufs'])
show('Câm', lambda r: r['silent'], lambda r: r['lufs'] or 0)
json.dump(rows, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False)
