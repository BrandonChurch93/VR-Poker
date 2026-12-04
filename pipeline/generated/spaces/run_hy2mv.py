import sys, json, time, shutil, hashlib, os
from gradio_client import Client, handle_file
space, out = sys.argv[1], sys.argv[2]
views = dict(a.split("=") for a in sys.argv[3:])
t = time.time()
c = Client(space, verbose=False)
settings = dict(caption=None, image=None, steps=30, guidance_scale=5.0, seed=1234, octree_resolution=384, check_box_rembg=True, num_chunks=8000, randomize_seed=False)
kw = dict(settings)
for k in ("front", "back", "left", "right"):
    kw["mv_image_" + k] = handle_file(views[k]) if k in views else None
res = c.predict(api_name=os.environ.get("EP","/generation_all"), **kw)
print("result", res, flush=True)
f_white, f_tex = res[0], res[1]
def path(x): return x["value"] if isinstance(x, dict) and "value" in x else (x["path"] if isinstance(x, dict) else x)
shutil.copy(path(f_tex), out); shutil.copy(path(f_white), out.replace(".glb", ".shape.glb"))
rec = dict(space=space, endpoint="/generation_all", inputs={k: dict(path=v, sha256=hashlib.sha256(open(v,'rb').read()).hexdigest()) for k, v in views.items()},
           settings=settings, mesh_stats=res[3], seed_returned=res[4], seconds=round(time.time()-t,1), bytes=os.path.getsize(out),
           sha256=hashlib.sha256(open(out,'rb').read()).hexdigest(), when_utc=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()))
json.dump(rec, open(out + ".json", "w"), indent=1); print(json.dumps(rec))
