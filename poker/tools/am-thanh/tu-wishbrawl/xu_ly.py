"""Xử lý bản gốc (goc/) thành assets/sfx/v2/<nhóm>/ và assets/sfx/pack/, đo cả tiếng cũ.
<comfy python> -s -I xu_ly.py <thư-mục-game>"""
import glob, importlib.util, json, os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = sys.argv[1].replace("\\", "/").rstrip("/")


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


am = load("am", GAME + "/tools/sfx/am_v2_xu_ly.py")
ds = load("ds", os.path.join(HERE, "danh-sach.py"))
np = am.np
MID_MIN = -16.0
# Tiếng cố ý nhiều cú (mưa kiếm, rải đá, dựng tường đá...): không phạt nhiều cú.
MANY = ("tairen_mua_kiem", "lyra_volley", "seren_rai_da", "seren_luoi", "seren_cham_dai", "seren_guard", "seren_snap")


SHELF = {"boren_great": -6, "tairen_summon": -5}


def read(path, lowpass, shelf=0):
    cmd = [am.FFMPEG, "-v", "error", "-i", path, "-af", f"highpass=f=35,highpass=f=35,lowpass=f={lowpass}",
           "-ac", "1", "-ar", str(am.SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)


def centroid(x):
    mag = np.abs(np.fft.rfft(x)) ** 2
    freq = np.fft.rfftfreq(len(x), 1 / am.SR)
    return float((mag * freq).sum() / (mag.sum() + 1e-12))


def mid(x):
    mag = np.abs(np.fft.rfft(x)) ** 2
    freq = np.fft.rfftfreq(len(x), 1 / am.SR)
    return float(10 * np.log10(mag[freq >= 200].sum() / (mag.sum() + 1e-12) + 1e-9))


def measure(x):
    env = am.envelope(x)
    return {"mid": mid(x), "dur": len(x) / am.SR, "peak": am.db(np.abs(x).max()), "burst": am.burst(x), "centroid": centroid(x),
            "lead_ms": float(np.argmax(env >= env.max() * 10 ** (-30 / 20)) / am.SR * 1000), "ring_ms": am.ring_ms(x),
            "peak_at_ms": float(np.argmax(am.envelope(x, 8)) / am.SR * 1000)}


# Ghép lớp: máy sinh hoặc ra tiếng rít mỏng, hoặc tiếng ù; tiếng vung chuẩn có cả thân lẫn cạnh.
# mã: (mẫu đường dẫn lớp thêm, lowpass lớp thêm, mức lớp thêm so với lớp chính theo RMS dB)
LAYER = {
    "tairen_vung_nhe": ("goc/tairen_vung_nang_{i}.flac", 3000, 2),
    "tairen_vung_dam": ("goc/tairen_vung_nang_{j}.flac", 3000, 1),
    "tairen_vung_nang": ("goc/tairen_vung_nhe_{i}.flac", 7000, -7),
    "tairen_summon": ("cu/tairen_summon@{k}.wav", 3000, 2),
    "toc_hook": ("goc/veya_vung_nhe_{i}.flac", 3000, 1),
}


def rms(x):
    env = am.envelope(x, 20)
    act = x[env >= env.max() * 0.1] if len(x) else x
    return float(np.sqrt((act ** 2).mean() + 1e-12))


def add_layer(code, path, seg):
    fmt, lp, rel = LAYER[code]
    i = int(os.path.splitext(path)[0].rsplit("_", 1)[1])
    other = read(os.path.join(HERE, fmt.format(i=i, j=(i + 3) % 8, k=i % 2)), lp)
    other, _ = am.cut(other, len(seg) / am.SR, "move")
    other = other[:len(seg)]
    # Canh hai đỉnh trùng nhau.
    shift = int(np.argmax(am.envelope(seg, 8))) - int(np.argmax(am.envelope(other, 8)))
    out = np.zeros_like(seg)
    if shift >= 0:
        n = min(len(other), len(seg) - shift); out[shift:shift + n] = other[:n]
    else:
        n = min(len(other) + shift, len(seg)); out[:n] = other[-shift:-shift + n]
    return seg + out / (rms(out) + 1e-12) * rms(seg) * 10 ** (rel / 20)


def process(code, path):
    _where, _sec, _n, _keep, limit, kind, low, lowpass, cmax, ringmax = ds.S[code][:10]
    shelf = SHELF.get(code, 0)
    raw = am.read_raw(path)
    x = read(path, lowpass, shelf)
    seg, tail = am.cut(x, limit, kind)
    if code in LAYER:
        seg = add_layer(code, path, seg)
    if low:
        y = am.thump(min(len(seg), int(0.22 * am.SR)))
        seg[:len(y)] += y * np.abs(seg).max() * low
    seg = seg / (np.abs(seg).max() + 1e-12) * am.PEAK
    m = measure(seg)
    m.update(raw_peak=am.db(np.abs(raw).max()), clip_pct=float((np.abs(raw) >= 0.999).mean() * 100), tail_db=tail, hits=am.hits(seg))
    reasons = []
    if m["raw_peak"] < -30:
        reasons.append("quá nhỏ")
    if m["clip_pct"] > 0.2:
        reasons.append("méo")
    if m["dur"] < min(0.08, limit * 0.4):
        reasons.append("quá cụt")
    if kind == "hit" and m["lead_ms"] >= 10:
        reasons.append("lặng đầu trên 10 ms")
    if m["centroid"] > cmax:
        reasons.append("tâm phổ cao")
    if m["mid"] < MID_MIN:
        reasons.append("chỉ toàn trầm")
    if m["ring_ms"] > ringmax:
        reasons.append("ngân")
    penalty = 0.0
    if kind == "hit":
        penalty += max(0.0, m["peak_at_ms"] - 40) / 80
        if code not in MANY:
            penalty += max(0, m["hits"] - 1) * 0.6
    if kind != "swell" and tail > -14:
        penalty += (tail + 14) / 6
    penalty += max(0.0, m["ring_ms"] - 45) / 60 + abs(m["centroid"] - ds.TARGET[code]) / ds.TARGET[code] * 3 + max(0.0, -8 - m["mid"]) / 8
    return seg, m, reasons, penalty


def keep_old(code):
    """Chép tiếng game đang phát trước khi đổi vào cu/ (chỉ lần đầu)."""
    name = ds.S[code][10]
    folder = os.path.join(HERE, "cu")
    os.makedirs(folder, exist_ok=True)
    have = sorted(glob.glob(os.path.join(folder, code + "@*")))
    if have:
        return have
    sfx = GAME + "/assets/sfx/"
    where = ds.S[code][0]
    if where != "pack":
        found = sorted(glob.glob(sfx + f"v2/{where}/{code}_[0-9].wav"))
        for i, path in enumerate(found):
            shutil.copy2(path, os.path.join(folder, f"{code}@{i}.wav"))
        if found:
            return sorted(glob.glob(os.path.join(folder, code + "@*")))
    for pattern in ([f"pack/{code}_[0-9].wav"] if where == "pack" else []) + ([] if (where == "pack" and name == code) else [f"pack/{name}_[0-9].wav"]) + [ f"weapon/{name}_[0-9].wav", f"status/{name}.wav", f"core/{name}_[0-9].wav",
                    f"{name}.wav", f"{name}_[0-9].wav", f"{name}.ogg"]:
        found = sorted(glob.glob(sfx + pattern))
        if found:
            for i, path in enumerate(found):
                shutil.copy2(path, os.path.join(folder, f"{code}@{i}{os.path.splitext(path)[1]}"))
            break
    return sorted(glob.glob(os.path.join(folder, code + "@*")))


def main():
    old = {c: keep_old(c) for c in ds.S}
    report = {}
    for code in ds.S:
        where, keep = ds.S[code][0], ds.S[code][3]
        items = []
        for path in sorted(glob.glob(os.path.join(HERE, "goc", code + "_[0-9].flac"))):
            seg, m, reasons, penalty = process(code, path)
            items.append({"take": os.path.basename(path), "seg": seg, "m": m, "reasons": reasons, "penalty": penalty, "shape": am.shape(seg)})
        good = [i for i in items if not i["reasons"]]
        am.KEEP = keep
        picked = am.choose(good or items)
        rel = "assets/sfx/pack" if where == "pack" else "assets/sfx/v2/" + where
        out = GAME + "/" + rel
        os.makedirs(out, exist_ok=True)
        for stale in glob.glob(f"{out}/{code}_[0-9].wav"):
            if int(stale.rsplit("_", 1)[1][:-4]) >= len(picked):
                os.remove(stale)
        entry = {"where": rel, "made": len(items), "good": len(good), "takes": [], "old": []}
        for n, item in enumerate(picked):
            am.write(f"{out}/{code}_{n}.wav", item["seg"])
            entry["takes"].append(dict(measure(item["seg"]), take=item["take"], reasons=item["reasons"], file=f"{code}_{n}.wav", tail_db=item["m"]["tail_db"]))
        for path in old[code]:
            entry["old"].append(dict(measure(am.read(path, highpass=False)), file=os.path.basename(path)))
        report[code] = entry
    json.dump(report, open(os.path.join(HERE, "so-do.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    avg = lambda rows, k: sum(r[k] for r in rows) / len(rows) if rows else float("nan")
    sys.stdout.reconfigure(encoding="utf-8")
    print("mã | giữ/đạt/sinh | tâm phổ cũ->mới | ngân ms cũ->mới | dài s | mid | đuôi dB | lỗi còn")
    for name, e in report.items():
        t, o = e["takes"], e["old"]
        print(f"{name} | {len(t)}/{e['good']}/{e['made']} | {avg(o,'centroid'):.0f}->{avg(t,'centroid'):.0f} | {avg(o,'ring_ms'):.0f}->{avg(t,'ring_ms'):.0f} | "
              f"{avg(t,'dur'):.2f} | {avg(t,'mid'):.0f} | {max(r['tail_db'] for r in t):.0f} | {sorted({w for r in t for w in r['reasons']}) or ''}")


main()
