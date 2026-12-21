"""Sinh tiếng (Stable Audio 3 Small SFX), nhạc/không khí (Stable Audio 3 Medium) và nhạc có giai điệu (ACE-Step 1.5) qua ComfyUI cục bộ 127.0.0.1:8188.
Lấy từ Bí Trận Kỳ (tools/am-thanh/sinh.py), thêm loại "nen" = SA3 Medium (cách gọi theo Wishbrawl cong-cu/nhac-v2/sinh_ai.py).
Bật ComfyUI: C:\\LUMALab\\AI\\ComfyUI_windows_portable\\python_embeded\\python.exe -s chay_comfy.py
Chạy: python sinh.py <danh-sach.json> <thư-mục-ra>
Mục: {"ten","loai":"sfx"|"nen"|"nhac","loi","giay","so_ban", nhạc thêm "bpm","giong"}. Tệp đã có thì bỏ qua.
"""
import json, shutil, sys, time, urllib.request, uuid
from pathlib import Path

URL = "http://127.0.0.1:8188"
COMFY = Path("C:/LUMALab/AI/ComfyUI_windows_portable/ComfyUI")
NEG_SFX = "music, melody, singing, voice, speech, low quality, noise hiss, distortion artifacts"


def g_sfx(j, seed, prefix, ckpt="stable_audio_3_small_sfx.safetensors"):
    return {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": ckpt}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "t5gemma_b_b_ul2.safetensors", "type": "stable_audio", "device": "default"}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": j["loi"], "clip": ["2", 0]}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"text": j.get("neg", NEG_SFX), "clip": ["2", 0]}},
        "5": {"class_type": "EmptyLatentAudio", "inputs": {"seconds": float(j["giay"]), "batch_size": 1}},
        "6": {"class_type": "KSampler", "inputs": {"model": ["1", 0], "positive": ["3", 0], "negative": ["4", 0], "latent_image": ["5", 0],
              "seed": seed, "steps": 8, "cfg": 1.0, "sampler_name": "lcm", "scheduler": "simple", "denoise": 1.0}},
        "7": {"class_type": "VAEDecodeAudio", "inputs": {"samples": ["6", 0], "vae": ["1", 2]}},
        "8": {"class_type": "SaveAudio", "inputs": {"audio": ["7", 0], "filename_prefix": prefix}},
    }


NEG_NEN = "low quality, distortion artifacts, clipping, harsh noise, singing, vocals, speech"


def g_nen(j, seed, prefix):
    """SA3 Medium: nhạc nền không lời, tiếng không khí sảnh casino."""
    return g_sfx(dict(j, neg=j.get("neg", NEG_NEN)), seed, prefix, "stable_audio_3_medium.safetensors")


def g_nhac(j, seed, prefix):
    g = {"ck": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "ace_step_1.5_turbo_aio.safetensors"}}}
    g["ms"] = {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["ck", 0], "shift": 3.0}}
    g["pos"] = {"class_type": "TextEncodeAceStepAudio1.5", "inputs": {
        "clip": ["ck", 1], "tags": j["loi"], "lyrics": "[instrumental]", "seed": seed, "bpm": j["bpm"],
        "duration": float(j["giay"]), "timesignature": "4", "language": "en", "keyscale": j.get("giong", "D minor"),
        "generate_audio_codes": True, "cfg_scale": 2.0, "temperature": .85, "top_p": .9, "top_k": 0, "min_p": 0.0}}
    g["neg"] = {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["pos", 0]}}
    g["lat"] = {"class_type": "EmptyAceStep1.5LatentAudio", "inputs": {"seconds": float(j["giay"]), "batch_size": 1}}
    g["ks"] = {"class_type": "KSampler", "inputs": {"model": ["ms", 0], "positive": ["pos", 0], "negative": ["neg", 0], "latent_image": ["lat", 0],
               "seed": seed, "steps": 8, "cfg": 1.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0}}
    g["dec"] = {"class_type": "VAEDecodeAudio", "inputs": {"samples": ["ks", 0], "vae": ["ck", 2]}}
    g["save"] = {"class_type": "SaveAudio", "inputs": {"audio": ["dec", 0], "filename_prefix": prefix}}
    return g


def call(route, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(URL + route, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read())


def run(graph):
    pid = call("/prompt", {"prompt": graph, "client_id": str(uuid.uuid4())})["prompt_id"]
    for _ in range(3600):
        h = call("/history/" + pid)
        if pid in h:
            e = h[pid]
            if e.get("status", {}).get("status_str") == "error":
                raise RuntimeError(json.dumps(e["status"])[:800])
            for node in e["outputs"].values():
                for a in node.get("audio", []):
                    return COMFY / "output" / a.get("subfolder", "") / a["filename"]
            raise RuntimeError("không có đầu ra")
        time.sleep(0.7)
    raise TimeoutError


def main():
    items = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    items.sort(key=lambda j: j["loai"])
    for it in items:
        for i in range(int(it.get("so_ban", 2))):
            seed = 4242 + i * 7919
            dst = out / f"{it['ten']}_{i}.flac"
            if dst.exists():
                continue
            t0 = time.time()
            g = {"nhac": g_nhac, "nen": g_nen}.get(it["loai"], g_sfx)(it, seed, "luma-poker/" + it["ten"])
            try:
                src = run(g)
            except Exception as e:
                print("LOI", it["ten"], e, flush=True); continue
            shutil.copy2(src, dst)
            with open(out / "nhat-ky.jsonl", "a", encoding="utf-8") as f:
                f.write(json.dumps({"tep": dst.name, "seed": seed, **it}, ensure_ascii=False) + "\n")
            print("xong", dst.name, round(time.time() - t0, 1), "s", flush=True)


if __name__ == "__main__":
    main()
