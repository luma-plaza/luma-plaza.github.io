"""Sinh ảnh bằng Z-Image Turbo qua ComfyUI cục bộ (127.0.0.1:8188). Cách gọi lấy từ apps/LumaVisual/tools/comfy.py.
Chạy: python sinh_anh.py <danh-sach.json> <thư-mục-ra>
Mục: {"ten","loi","rong","cao","so_ban"}. Tệp đã có thì bỏ qua. Ghi seed + lời vào nhat-ky.jsonl.
"""
import json, sys, time, urllib.request, uuid
from pathlib import Path

API = "http://127.0.0.1:8188"


def node(cls, **inputs):
    return {"class_type": cls, "inputs": inputs}


def call(route, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + route, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        raw = r.read()
    return raw if route.startswith("/view") else json.loads(raw)


def graph(j, seed):
    return {
        "unet": node("UNETLoader", unet_name="z_image_turbo_bf16.safetensors", weight_dtype="default"),
        "clip": node("CLIPLoader", clip_name="qwen_3_4b.safetensors", type="lumina2"),
        "vae": node("VAELoader", vae_name="ae.safetensors"),
        "shift": node("ModelSamplingAuraFlow", model=["unet", 0], shift=3.0),
        "pos": node("CLIPTextEncode", clip=["clip", 0], text=j["loi"]),
        "neg": node("ConditioningZeroOut", conditioning=["pos", 0]),
        "lat": node("EmptySD3LatentImage", width=j.get("rong", 1024), height=j.get("cao", 1024), batch_size=1),
        "ks": node("KSampler", model=["shift", 0], positive=["pos", 0], negative=["neg", 0], latent_image=["lat", 0],
                   seed=seed, steps=9, cfg=1.0, sampler_name="res_multistep", scheduler="simple", denoise=1.0),
        "dec": node("VAEDecode", samples=["ks", 0], vae=["vae", 0]),
        "save": node("SaveImage", images=["dec", 0], filename_prefix="lumapoker_" + j["ten"]),
    }


def run(g):
    pid = call("/prompt", {"prompt": g, "client_id": str(uuid.uuid4())})["prompt_id"]
    while True:
        h = call("/history/" + pid)
        if pid in h:
            e = h[pid]
            if e.get("status", {}).get("status_str") == "error":
                raise RuntimeError(json.dumps(e["status"], ensure_ascii=False)[-800:])
            return e["outputs"]["save"]["images"][0]
        time.sleep(1)


def main():
    items = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[3].split(",")) if len(sys.argv) > 3 else None
    for it in items:
        if only and it["ten"] not in only:
            continue
        for i in range(int(it.get("so_ban", 3))):
            seed = 1000 + i * 7919
            dst = out / f"{it['ten']}_{i}.png"
            if dst.exists():
                continue
            t0 = time.time()
            try:
                img = run(graph(it, seed))
            except Exception as e:
                print("LOI", it["ten"], e, flush=True); continue
            dst.write_bytes(call(f"/view?filename={img['filename']}&subfolder={img['subfolder']}&type={img['type']}"))
            with open(out / "nhat-ky.jsonl", "a", encoding="utf-8") as f:
                f.write(json.dumps({"tep": dst.name, "seed": seed, **it}, ensure_ascii=False) + "\n")
            print("xong", dst.name, round(time.time() - t0, 1), "s", flush=True)


if __name__ == "__main__":
    main()
