"""Product photo -> 3D model (.glb) with TripoSR. Started by engine/heavy.mjs inside its own Python environment.

TripoSR code and weights: MIT (github.com/VAST-AI-Research/TripoSR, huggingface.co/stabilityai/TripoSR).
Background removal: U-2-Net, Apache 2.0 (github.com/xuebinqin/U-2-Net), in the ONNX file that rembg publishes. rembg itself is not
used, and nor is BRIA RMBG, whose licence does not allow free commercial use.
Exit codes: 0 done, 3 out of memory, 4 a download failed, 5 no object found in the photo.
"""
import argparse, hashlib, json, os, struct, sys, types, zipfile

import numpy as np

COMMIT = "107cefdc244c39106fa830359024f6a2f1c78871"
SOURCE = f"https://codeload.github.com/VAST-AI-Research/TripoSR/zip/{COMMIT}"
MODEL, REVISION = "stabilityai/TripoSR", "5b521936b01fbe1890f6f9baed0254ab6351c04a"
U2NET, U2NET_MD5 = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net.onnx", "60024c5c889badc19c04ad937298a77b"


def say(s):
    print("  " + s, flush=True)


def stop(code, s):
    print(s, file=sys.stderr, flush=True)
    sys.exit(code)


def fetch(url, dest, md5=None):
    """download to a temporary name first, so that a broken download is never taken for a good one"""
    import requests
    if os.path.exists(dest):
        return dest
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    part, h = dest + ".part", hashlib.md5()
    with requests.get(url, stream=True, timeout=60) as r:
        r.raise_for_status()
        with open(part, "wb") as f:
            for b in r.iter_content(1 << 20):
                f.write(b)
                h.update(b)
    if md5 and h.hexdigest() != md5:
        os.remove(part)
        raise OSError(f"{os.path.basename(dest)} did not arrive intact")
    os.replace(part, dest)
    return dest


def source(home):
    """TripoSR's own code, one fixed version, only the parts that are needed"""
    root = os.path.join(home, "src", f"TripoSR-{COMMIT}")
    if not os.path.exists(os.path.join(root, "ok")):
        z = fetch(SOURCE, os.path.join(home, "src", "triposr.zip"))
        with zipfile.ZipFile(z) as a:
            a.extractall(os.path.join(home, "src"), [n for n in a.namelist() if "/tsr/" in n or n.endswith("/LICENSE")])
        open(os.path.join(root, "ok"), "w").close()
        os.remove(z)
    return root


def cutout(im, home):
    """photo -> RGBA with the background see-through. A picture that already has a see-through background is kept as it is."""
    from PIL import Image
    if "A" in im.getbands() or "transparency" in im.info:
        im = im.convert("RGBA")
        if im.getextrema()[3][0] < 255:
            return im
    im = im.convert("RGB")
    import onnxruntime as ort
    s = ort.InferenceSession(fetch(U2NET, os.path.join(home, "models", "u2net.onnx"), U2NET_MD5), providers=["CPUExecutionProvider"])
    x = np.asarray(im.resize((320, 320), Image.LANCZOS), np.float32)
    x = (x / max(float(x.max()), 1e-6) - (.485, .456, .406)) / (.229, .224, .225)
    p = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
    p = (p - p.min()) / max(float(p.max() - p.min()), 1e-6)
    a = np.asarray(Image.fromarray((p * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS)).copy()
    a[a < 13] = 0  # faint haze would make the object look bigger than it is
    out = im.convert("RGBA")
    out.putalpha(Image.fromarray(a))
    return out


def frame(rgba, ratio=.85):
    """the object in the middle of a grey square, filling most of it: what TripoSR was trained on"""
    from PIL import Image
    a = np.asarray(rgba)
    ys, xs = np.where(a[..., 3] > 0)
    if len(xs) < a.shape[0] * a.shape[1] * .002:
        stop(5, "Could not find an object in this photo. Use a photo of one thing, fully in view, on a plain background.")
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.float32) / 255
    h, w = a.shape[:2]
    n = int(max(h, w) / ratio)
    sq = np.full((n, n, 3), .5, np.float32)
    y, x = (n - h) // 2, (n - w) // 2
    sq[y:y + h, x:x + w] = a[..., :3] * a[..., 3:] + .5 * (1 - a[..., 3:])
    return Image.fromarray((sq * 255).round().astype(np.uint8))


def write_glb(path, v, f, rgb):
    """TripoSR space (x to the camera, y right, z up) -> glTF (y up, front to +z). Colours: screen values 0..1, stored linear as glTF asks."""
    v, f = np.asarray(v, np.float32)[:, [1, 2, 0]], np.asarray(f, np.uint32)
    t = v[f]
    fn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    n = np.stack([sum(np.bincount(f[:, c], fn[:, k], len(v)) for c in range(3)) for k in range(3)], 1)
    ln = np.linalg.norm(n, axis=1, keepdims=True)
    n = np.where(ln > 1e-20, n / np.maximum(ln, 1e-20), (0, 1, 0)).astype(np.float32)
    c = np.clip(np.asarray(rgb, np.float64)[:, :3], 0, 1)
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    c = np.concatenate([c, np.ones((len(c), 1))], 1)
    parts = [v.tobytes(), n.tobytes(), (c * 65535).round().astype(np.uint16).tobytes(), f.tobytes()]
    views, at = [], 0
    for i, p in enumerate(parts):
        views.append({"buffer": 0, "byteOffset": at, "byteLength": len(p), "target": 34963 if i == 3 else 34962})
        at += len(p)
    acc = lambda i, ct, cnt, ty, **k: {"bufferView": i, "componentType": ct, "count": int(cnt), "type": ty, **k}
    doc = {"asset": {"version": "2.0", "generator": "Kineforge photo3d (TripoSR)"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": "product"}],
           "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2}, "indices": 3, "material": 0}]}],
           "materials": [{"pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": .7}, "doubleSided": True}], "buffers": [{"byteLength": at}], "bufferViews": views,
           "accessors": [acc(0, 5126, len(v), "VEC3", min=v.min(0).tolist(), max=v.max(0).tolist()), acc(1, 5126, len(v), "VEC3"), acc(2, 5123, len(v), "VEC4", normalized=True), acc(3, 5125, f.size, "SCALAR")]}
    j = json.dumps(doc, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    with open(path, "wb") as o:
        o.write(struct.pack("<4sII", b"glTF", 2, 28 + len(j) + at) + struct.pack("<I4s", len(j), b"JSON") + j + struct.pack("<I4s", at, b"BIN\0"))
        o.write(b"".join(parts))


def weights():
    from huggingface_hub import hf_hub_download
    for name in ("config.yaml", "model.ckpt"):
        p = hf_hub_download(MODEL, name, revision=REVISION)
    return os.path.dirname(p)


def reconstruct(picture, folder, device, chunk, resolution):
    import torch
    from tsr.system import TSR
    model = TSR.from_pretrained(folder, config_name="config.yaml", weight_name="model.ckpt")  # torch 2.6+ reads weights only, never code
    model.renderer.set_chunk_size(chunk)
    model.to(device).eval()
    say(f"Building the 3D shape on the {'graphics card' if device == 'cuda' else 'processor'}...")
    with torch.no_grad():
        codes = model([picture], device=device)
    say("Turning it into a 3D model file...")
    m = model.extract_mesh(codes, True, resolution=resolution)[0]
    return m.vertices, m.faces, m.visual.vertex_colors[:, :3] / 255.


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--input", required=True)
    a.add_argument("--out", required=True)
    a.add_argument("--home", required=True)
    a.add_argument("--device", choices=["cuda", "cpu"], default="cpu")
    a.add_argument("--chunk", type=int, default=8192)
    a.add_argument("--resolution", type=int, default=256)
    a.add_argument("--keep-background", action="store_true")
    a = a.parse_args()
    from PIL import Image, ImageOps
    im = ImageOps.exif_transpose(Image.open(a.input))
    try:
        say("Getting the 3D tool...")
        sys.path.insert(1, source(a.home))
        say("Finding the product in the photo...")
        pic = im.convert("RGB") if a.keep_background else frame(cutout(im, a.home))
        say("Getting the 3D model weights (about 1.7 GB the first time)...")
        folder = weights()
    except OSError as e:  # every requests and Hugging Face network error is one
        stop(4, f"A download did not work: {e}")
    sys.modules.setdefault("rembg", types.ModuleType("rembg"))  # TripoSR imports it, but the cut-out is already done
    import torch
    dev = a.device
    if dev == "cuda" and not torch.cuda.is_available():
        say("The graphics card cannot be used (an old driver?), so this runs on the processor instead.")
        dev = "cpu"
    res = min(max(a.resolution, 64), 512)
    try:
        try:
            r = reconstruct(pic, folder, dev, a.chunk, res)
        except torch.cuda.OutOfMemoryError:
            r = None
        if r is None:  # outside the except, so that the failed try's memory is really freed
            import gc
            gc.collect()
            torch.cuda.empty_cache()
            say("The graphics card ran out of memory. Trying again on the processor, which is slower.")
            r = reconstruct(pic, folder, "cpu", a.chunk, res)
    except MemoryError:
        stop(3, "The computer ran out of memory.")
    v, f, c = r
    if len(f) < 50:
        stop(5, "No solid shape came out of this photo. Try a clearer photo of one object, taken slightly from the side.")
    write_glb(a.out, v, f, c)
    say(f"{len(f):,} triangles.")


if __name__ == "__main__":
    main()
