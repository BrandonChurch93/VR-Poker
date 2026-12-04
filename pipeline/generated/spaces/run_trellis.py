import sys, json, time, shutil, hashlib, os
from gradio_client import Client, handle_file
space, out, tex = sys.argv[1], sys.argv[2], int(sys.argv[3])
imgs = sys.argv[4:]
t = time.time()
c = Client(space, verbose=False)
try: c.predict(api_name="/start_session")
except Exception as e: print("start_session:", e)
settings = dict(seed=0, ss_guidance_strength=7.5, ss_sampling_steps=12, slat_guidance_strength=3.0, slat_sampling_steps=12,
                multiimage_algo="stochastic", mesh_simplify=0.95, texture_size=tex)
if len(imgs) == 1:
    pre = c.predict(handle_file(imgs[0]), api_name="/preprocess_image")
    pp = pre["path"] if isinstance(pre, dict) else pre
    shutil.copy(pp, out + ".pre0.png")
    res = c.predict(image=handle_file(pp), multiimages=[], api_name="/generate_and_extract_glb", **settings)
else:
    pre = c.predict([dict(image=handle_file(i), caption=None) for i in imgs], api_name="/preprocess_images")
    pps = [(p["image"]["path"] if isinstance(p["image"], dict) else p["image"]) for p in pre]
    for i, p in enumerate(pps): shutil.copy(p, out + f".pre{i}.png")
    res = c.predict(image=handle_file(pps[0]), multiimages=[dict(image=handle_file(p), caption=None) for p in pps], api_name="/generate_and_extract_glb", **settings)
print("result", res, flush=True)
glb = res[2] if isinstance(res[2], str) else res[1]
shutil.copy(glb, out)
rec = dict(space=space, endpoint="/generate_and_extract_glb", inputs=[dict(path=v, sha256=hashlib.sha256(open(v,'rb').read()).hexdigest()) for v in imgs],
           settings=settings, seconds=round(time.time()-t,1), bytes=os.path.getsize(out),
           sha256=hashlib.sha256(open(out,'rb').read()).hexdigest(), when_utc=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()))
json.dump(rec, open(out + ".json", "w"), indent=1); print(json.dumps(rec))
