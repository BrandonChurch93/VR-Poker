import sys, json, time, shutil, hashlib, os
from gradio_client import Client, handle_file
img, out, seed, res = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
t = time.time()
c = Client("microsoft/TRELLIS.2", verbose=False)
try: c.predict(api_name="/start_session")
except Exception as e: print("start_session:", e)
pre = c.predict(handle_file(img), api_name="/preprocess_image")
print("preprocessed", pre, flush=True)
pp = pre["path"] if isinstance(pre, dict) else pre
shutil.copy(pp, out + ".preprocessed.png")
settings = dict(seed=seed, resolution=res, ss_guidance_strength=7.5, ss_guidance_rescale=0.7, ss_sampling_steps=12, ss_rescale_t=5.0,
    shape_slat_guidance_strength=7.5, shape_slat_guidance_rescale=0.5, shape_slat_sampling_steps=12, shape_slat_rescale_t=3.0,
    tex_slat_guidance_strength=1.0, tex_slat_guidance_rescale=0.0, tex_slat_sampling_steps=12, tex_slat_rescale_t=3.0,
    decimation_target=300000, texture_size=2048)
glb = c.predict(handle_file(pp), api_name="/generate_glb", **settings)
print("glb", glb, flush=True)
shutil.copy(glb, out)
rec = dict(space="microsoft/TRELLIS.2", endpoint="/generate_glb", input=img, input_sha256=hashlib.sha256(open(img,'rb').read()).hexdigest(),
           settings=settings, seconds=round(time.time()-t,1), bytes=os.path.getsize(out), sha256=hashlib.sha256(open(out,'rb').read()).hexdigest(),
           when_utc=time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()))
json.dump(rec, open(out + ".json", "w"), indent=1); print(json.dumps(rec))
