"""Words -> a short upright background clip (.mp4) with Wan 2.1 T2V 1.3B. Started by engine/heavy.mjs inside its own Python environment.

Weights: Apache 2.0 (huggingface.co/Wan-AI/Wan2.1-T2V-1.3B-Diffusers). Library: diffusers, Apache 2.0.
The text reader (about 11 GB even at half precision) is far bigger than the picture maker, so it runs first, on the processor, and is
thrown away before anything else is loaded.
Exit codes: 0 done, 3 out of memory, 4 a download failed, 6 the graphics card cannot be used.
"""
import argparse, gc, os, sys

REPO, REVISION = "Wan-AI/Wan2.1-T2V-1.3B-Diffusers", "0fad780a534b6463e45facd96134c9f345acfa5b"
AVOID = "text, letters, subtitles, watermark, logo, blurry, low quality, jpeg artifacts, overexposed, flicker, still picture, deformed hands, deformed faces, extra fingers"
W, H, FPS = 480, 832, 16


def say(s):
    print("  " + s, flush=True)


def stop(code, s):
    print(s, file=sys.stderr, flush=True)
    sys.exit(code)


def frames(seconds):
    """Wan makes 4k + 1 frames: 3 to 5 seconds at 16 a second"""
    return round(min(max(seconds, 3), 5) * FPS / 4) * 4 + 1


def read_words(path, prompt, ram, tmp):
    import torch
    from diffusers import WanPipeline
    from transformers import AutoTokenizer, UMT5EncoderModel
    more = {}
    if ram < 24:  # keep part of it on the disk and read that when needed
        more = dict(device_map="auto", max_memory={"cpu": f"{max(3, int(ram * .4))}GiB"}, offload_folder=os.path.join(tmp, "offload"))
    te = UMT5EncoderModel.from_pretrained(path, subfolder="text_encoder", torch_dtype=torch.bfloat16, low_cpu_mem_usage=True, **more).eval()
    p = WanPipeline.from_pretrained(path, tokenizer=AutoTokenizer.from_pretrained(path, subfolder="tokenizer"), text_encoder=te, transformer=None, vae=None)
    with torch.no_grad():
        yes, no = p.encode_prompt(prompt, AVOID, do_classifier_free_guidance=True, max_sequence_length=512, device=torch.device("cpu"))
    return yes, no


def decode(vae, z, device):
    import torch
    from diffusers.video_processor import VideoProcessor
    c = vae.config
    mean, std = (torch.tensor(q).view(1, c.z_dim, 1, 1, 1) for q in (c.latents_mean, c.latents_std))
    z = z.detach().cpu().float() * std + mean
    with torch.no_grad():
        v = vae.to(device).decode(z.to(device), return_dict=False)[0].cpu()
    return VideoProcessor(vae_scale_factor=8).postprocess_video(v, output_type="np")[0]


def save(path, video):
    import imageio, numpy as np
    with imageio.get_writer(path, format="FFMPEG", mode="I", fps=FPS, codec="libx264", quality=8, pixelformat="yuv420p") as w:
        for f in video:
            w.append_data((np.clip(f, 0, 1) * 255).round().astype(np.uint8))


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--prompt", required=True)
    a.add_argument("--out", required=True)
    a.add_argument("--home", required=True)
    a.add_argument("--device", choices=["cuda", "cpu"], default="cpu")
    a.add_argument("--low", action="store_true", help="small graphics card: hold only the part that is working")
    a.add_argument("--ram", type=float, default=16)
    a.add_argument("--seconds", type=float, default=4)
    a.add_argument("--steps", type=int, default=30)
    a.add_argument("--seed", type=int, default=1)
    a = a.parse_args()
    import torch
    if a.device == "cuda" and not torch.cuda.is_available():
        stop(6, "The graphics card cannot be used from Python. Update its driver from nvidia.com, restart and try again.")
    try:
        say("Getting the video model (about 29 GB the first time, and it carries on where it stopped if interrupted)...")
        from huggingface_hub import snapshot_download
        path = snapshot_download(REPO, revision=REVISION, allow_patterns=["model_index.json"] + [f"{d}/*" for d in ("scheduler", "text_encoder", "tokenizer", "transformer", "vae")])
    except OSError as e:
        stop(4, f"A download did not work: {e}")
    from diffusers import AutoencoderKLWan, UniPCMultistepScheduler, WanPipeline, WanTransformer3DModel
    dev = torch.device(a.device)
    oom = torch.cuda.OutOfMemoryError
    try:
        say("Reading your description...")
        yes, no = read_words(path, a.prompt, a.ram, os.path.join(a.home, "tmp"))
        gc.collect()
        tr = WanTransformer3DModel.from_pretrained(path, subfolder="transformer", torch_dtype=torch.bfloat16)
        vae = AutoencoderKLWan.from_pretrained(path, subfolder="vae", torch_dtype=torch.float32)
        vae.enable_tiling()
        # 3.0 is the advice for 480p in the diffusers documentation
        sch = UniPCMultistepScheduler.from_config(UniPCMultistepScheduler.load_config(path, subfolder="scheduler"), flow_shift=3.0)
        pipe = WanPipeline(tokenizer=None, text_encoder=None, vae=vae, scheduler=sch, transformer=tr)
        if a.device == "cuda" and a.low:
            tr.enable_group_offload(onload_device=dev, offload_device=torch.device("cpu"), offload_type="leaf_level")
        elif a.device == "cuda":
            pipe.enable_model_cpu_offload()
        say(f"Making the clip on the {'graphics card' if a.device == 'cuda' else 'processor'}...")
        z = pipe(prompt_embeds=yes.to(dev), negative_prompt_embeds=no.to(dev), height=H, width=W, num_frames=frames(a.seconds), num_inference_steps=a.steps,
                 guidance_scale=5.0, generator=torch.Generator("cpu").manual_seed(a.seed), output_type="latent").frames
        z = z.detach().cpu()
        pipe.remove_all_hooks()
        del pipe, tr
        gc.collect()
        if a.device == "cuda":
            torch.cuda.empty_cache()
        say("Developing the pictures...")
        try:
            v = decode(vae, z, dev)
        except oom:
            v = None
        if v is None:
            gc.collect()
            torch.cuda.empty_cache()
            say("The graphics card is full, so the processor does this last part.")
            v = decode(vae, z, torch.device("cpu"))
    except oom:
        stop(3, "The graphics card ran out of memory. Close games and browsers, or ask for a shorter clip (3 seconds).")
    except MemoryError:
        stop(3, "The computer ran out of memory. Close other programs and try again.")
    save(a.out, v)


if __name__ == "__main__":
    main()
