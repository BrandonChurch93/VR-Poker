import sys, json, time, shutil, hashlib, os
from gradio_client import Client, handle_file
space, out = sys.argv[1], sys.argv[2]
views = dict(a.split("=") for a in sys.argv[3:])
t = time.time()
c = Client(space, verbose=False)
settings = dict(steps=30, guidance_scale=5.0, seed=1234, octree_resolution=384, check_box_rembg=True, num_chunks=8000, randomize_seed=False)
kw = dict(settings)
if "2mv" in space or "Hunyuan3D-2" == space.split("/")[-1]: kw["caption"] = None
kw["image"] = handle_file(views["image"]) if "image" in views else None
for k in ("front", "back", "left", "right"):
    kw["mv_image_" + k] = handle_file(views[k]) if k in views else None
res = c.predict(api_name="/shape_generation", **kw)
print("result", res, flush=True)
def path(x): return x["value"] if isinstance(x, dict) and "value" in x else (x["path"] if isinstance(x, dict) else x)
shutil.copy(path(res[0]), out)
rec = dict(space=space, endpoint="/shape_generation", inputs={k: dict(path=v, sha256=hashlib.sha256(open(v,'rb').read()).hexdigest()) for k, v in views.items()},
           settings=settings, mesh_stats=res[2], seed_returned=res[3], seconds=round(time.time()-t,1), bytes=os.path.getsize(out),
           sha256=hashlib.sha256(open(out,'rb').read()).hexdigest(), when_utc=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()))
json.dump(rec, open(out + ".json", "w"), indent=1); print(json.dumps(rec))
