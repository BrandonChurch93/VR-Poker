# VR Poker: head shapes from the working input pictures by an open image-to-3D model (TripoSG, MIT code and weights).
# One T4. Submitted by the lead with: pplx gpu run -- modal run --detach /tmp/gen_heads/job_heads_triposg.py
# Outputs: Volume "vr-poker-heads-triposg", folder /out (summary.json or error.txt last).
import modal

app = modal.App("job-heads-triposg")
vol = modal.Volume.from_name("vr-poker-heads-triposg", create_if_missing=True)

TRIPOSG_SHA = "fc5c40990181e2a756c4e0b1c2f4d6b5202faf8c"

image = (
    modal.Image.from_registry("nvidia/cuda:12.1.1-cudnn8-devel-ubuntu22.04", add_python="3.10")
    .apt_install("git", "build-essential", "libgl1", "libglib2.0-0")
    .pip_install("torch==2.5.1", "torchvision==0.20.1", index_url="https://download.pytorch.org/whl/cu121")
    .pip_install(
        "numpy==1.22.3",
        "diffusers==0.32.2",
        "transformers==4.49.0",
        "huggingface_hub==0.29.3",
        "accelerate==1.4.0",
        "peft==0.14.0",
        "einops",
        "trimesh<5",
        "omegaconf==2.3.0",
        "scikit-image==0.21.0",
        "scipy==1.10.1",
        "opencv-python-headless==4.11.0.86",
        "jaxtyping==0.2.38",
        "typeguard==4.4.2",
        "Pillow",
        "safetensors",
        "setuptools<81",
        "wheel",
    )
    .env({"FORCE_CUDA": "1", "TORCH_CUDA_ARCH_LIST": "7.5;8.0;8.6"})  # no GPU is seen while the image is built
    .apt_install("clang")  # the added Python names clang as its compiler
    .run_commands("CC=gcc CXX=g++ pip install --no-build-isolation diso==0.1.4")
    .run_commands(
        'pip install "fast-simplification<0.1.9" "numpy==1.22.3"'
        ' || echo "fast-simplification not installed: the job thins on a grid instead"'
    )
    .run_commands(
        "git clone https://github.com/VAST-AI-Research/TripoSG /opt/TripoSG"
        f" && cd /opt/TripoSG && git checkout {TRIPOSG_SHA}"
    )
    .add_local_dir("/tmp/heads_in", remote_path="/inputs")
)


def _grid_thin(np, verts, faces, target_faces):
    """Thin a mesh with numpy alone: merge the points of each grid cell, drop the faces that close up."""
    lo = verts.min(0)
    span = float((verts.max(0) - lo).max()) or 1.0
    best = None
    for cells in (512, 384, 320, 256, 224, 192, 160, 128, 96, 64):
        q = np.minimum(np.floor((verts - lo) / span * cells).astype(np.int64), cells - 1)
        key = (q[:, 0] * cells + q[:, 1]) * cells + q[:, 2]
        uniq, inv = np.unique(key, return_inverse=True)
        inv = inv.reshape(-1)
        sums = np.zeros((len(uniq), 3), dtype=np.float64)
        np.add.at(sums, inv, verts.astype(np.float64))
        cnt = np.bincount(inv, minlength=len(uniq)).astype(np.float64)
        v2 = (sums / cnt[:, None]).astype(np.float32)
        f2 = inv[faces]
        keep = (f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2])
        f2 = f2[keep]
        f2 = f2[np.sort(np.unique(np.sort(f2, axis=1), axis=0, return_index=True)[1])]
        best = (v2, f2.astype(np.int32), cells)
        if len(f2) <= target_faces:
            break
    return best


def _splat_views(verts, normals, size=384):
    """Six plain shaded looks along the axes, for the lead's eye only. Points, not triangles."""
    import numpy as np
    from PIL import Image

    v = verts - (verts.max(0) + verts.min(0)) / 2
    v = v / (np.abs(v).max() * 1.05)
    views = [(2, 1, 0, 1, 1, 1), (2, -1, 0, -1, 1, 1), (0, 1, 2, -1, 1, 1), (0, -1, 2, 1, 1, 1), (1, 1, 0, 1, 2, -1), (1, -1, 0, 1, 2, 1)]
    tiles = []
    for da, ds, ra, rs, ua, us in views:
        x = ((v[:, ra] * rs + 1) / 2 * (size - 1)).round().astype(np.int64)
        y = ((1 - (v[:, ua] * us + 1) / 2) * (size - 1)).round().astype(np.int64)
        depth = v[:, da] * ds
        light = np.zeros(3)
        light[da] += ds
        light[ua] += 0.5 * us
        light[ra] += 0.4 * rs
        light /= np.linalg.norm(light)
        lam = np.clip(normals @ light, 0, 1) * 0.85 + 0.15
        facing = normals[:, da] * ds > -0.05
        idx = (y * size + x)[facing]
        d = depth[facing]
        s = lam[facing]
        order = np.argsort(d)
        shade = np.full(size * size, -1.0, dtype=np.float32)
        shade[idx[order]] = s[order]
        img = np.full((size * size, 3), 255, dtype=np.uint8)
        m = shade >= 0
        g = (shade[m] * 255).astype(np.uint8)
        img[m] = np.stack([g, g, g], 1)
        tiles.append(img.reshape(size, size, 3))
    return Image.fromarray(np.concatenate(tiles, axis=1))


@app.function(image=image, gpu="T4", timeout=3600, volumes={"/vol": vol})
def run_heads(seeds: list = [42, 7], target_faces: int = 120000, steps: int = 50, guidance: float = 7.0):
    import io
    import json
    import os
    import sys
    import time
    import traceback

    t0 = time.time()
    out_dir = "/vol/out"
    os.makedirs(out_dir, exist_ok=True)
    summary = {"ok": False, "items": [], "notes": [], "triposg": TRIPOSG_SHA, "steps": steps, "guidance": guidance}
    files = {}

    def save(name, data):
        with open(os.path.join(out_dir, name), "wb") as f:
            f.write(data)

    try:
        sys.path.insert(0, "/opt/TripoSG")
        sys.path.insert(0, "/opt/TripoSG/scripts")
        import numpy as np
        import torch
        import trimesh
        from huggingface_hub import snapshot_download
        from image_process import prepare_image
        from triposg.pipelines.pipeline_triposg import TripoSGPipeline

        summary["gpu"] = torch.cuda.get_device_name(0)
        summary["torch"] = torch.__version__
        wdir = "/vol/weights/TripoSG"
        snapshot_download(repo_id="VAST-AI/TripoSG", local_dir=wdir)
        vol.commit()
        summary["weights_s"] = round(time.time() - t0, 1)
        pipe = TripoSGPipeline.from_pretrained(wdir).to("cuda", torch.float16)
        names = sorted(f[:-4] for f in os.listdir("/inputs") if f.endswith(".png"))
        summary["inputs"] = names
        for name in names:
            img = prepare_image(f"/inputs/{name}.png", bg_color=np.array([1.0, 1.0, 1.0]), rmbg_net=None)
            buf = io.BytesIO()
            img.save(buf, "PNG")
            files[f"{name}.model_input.png"] = buf.getvalue()
            save(f"{name}.model_input.png", buf.getvalue())
            for seed in seeds:
                item = {"name": name, "seed": int(seed)}
                t1 = time.time()
                try:
                    out = None
                    for depth in (9, 8):
                        try:
                            with torch.no_grad():
                                out = pipe(
                                    image=img,
                                    generator=torch.Generator(device=pipe.device).manual_seed(int(seed)),
                                    num_inference_steps=steps,
                                    guidance_scale=guidance,
                                    flash_octree_depth=depth,
                                ).samples[0]
                            item["octree_depth"] = depth
                            break
                        except torch.cuda.OutOfMemoryError:
                            torch.cuda.empty_cache()
                            item.setdefault("oom_at_depth", []).append(depth)
                    if out is None:
                        raise RuntimeError("out of memory at octree depths 9 and 8")
                    mesh = trimesh.Trimesh(out[0].astype(np.float32), np.ascontiguousarray(out[1]))
                    item["gen_s"] = round(time.time() - t1, 1)
                    item["full_vertices"] = int(len(mesh.vertices))
                    item["full_faces"] = int(len(mesh.faces))
                    item["bounds"] = [[round(float(x), 4) for x in b] for b in mesh.bounds]
                    item["watertight"] = bool(mesh.is_watertight)
                    stem = f"{name}.seed{int(seed)}"
                    full = mesh.export(file_type="glb")
                    save(stem + ".full.glb", full)
                    item["full_glb_bytes"] = len(full)
                    try:
                        prev = _splat_views(np.asarray(mesh.vertices, dtype=np.float32), np.asarray(mesh.vertex_normals, dtype=np.float32))
                        b2 = io.BytesIO()
                        prev.save(b2, "PNG")
                        files[stem + ".views.png"] = b2.getvalue()
                        save(stem + ".views.png", b2.getvalue())
                    except Exception as e:  # the look is a help only
                        item["views_error"] = repr(e)[:300]
                    small = mesh
                    if len(mesh.faces) > target_faces:
                        vv = np.asarray(mesh.vertices, dtype=np.float32)
                        ff = np.asarray(mesh.faces, dtype=np.int32)
                        try:
                            import fast_simplification

                            red = 1.0 - float(target_faces) / float(len(ff))
                            v2, f2 = fast_simplification.simplify(vv, ff, target_reduction=red)
                            item["thinned_by"] = "fast_simplification " + str(getattr(fast_simplification, "__version__", "?"))
                        except Exception as e:  # no library, or it failed: merge points on a grid
                            item["thin_note"] = repr(e)[:300]
                            v2, f2, cells = _grid_thin(np, vv, ff, target_faces)
                            item["thinned_by"] = f"points merged on a grid of {cells} cells"
                        small = trimesh.Trimesh(v2, f2, process=False)
                    data = small.export(file_type="glb")
                    files[stem + ".glb"] = data
                    save(stem + ".glb", data)
                    item["small_vertices"] = int(len(small.vertices))
                    item["small_faces"] = int(len(small.faces))
                    item["small_glb_bytes"] = len(data)
                    item["ok"] = True
                except Exception as e:
                    item["ok"] = False
                    item["error"] = repr(e)[:600]
                    item["trace"] = traceback.format_exc()[-1500:]
                item["total_s"] = round(time.time() - t1, 1)
                summary["items"].append(item)
                save("summary.partial.json", json.dumps(summary, indent=1).encode())
                vol.commit()
                torch.cuda.empty_cache()
        summary["ok"] = all(i.get("ok") for i in summary["items"]) and len(summary["items"]) > 0
    except Exception as e:
        summary["error"] = repr(e)[:800]
        summary["trace"] = traceback.format_exc()[-3000:]
        save("error.txt", (summary["error"] + "\n" + summary["trace"]).encode())
    summary["total_s"] = round(time.time() - t0, 1)
    save("summary.json", json.dumps(summary, indent=1).encode())
    vol.commit()
    return {"summary": summary, "files": files}


@app.local_entrypoint()
def main():
    call = run_heads.spawn()
    print(f"Function call ID: {call.object_id}", flush=True)
