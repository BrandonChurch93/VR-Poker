import sys, json
from PIL import Image
import numpy as np
def lin(c):
    c = c/255.0
    return np.where(c <= 0.04045, c/12.92, ((c+0.055)/1.055)**2.4)
def L(rgb):
    l = lin(np.asarray(rgb, dtype=float))
    return float(0.2126*l[...,0]+0.7152*l[...,1]+0.0722*l[...,2]) if l.ndim==1 else 0.2126*l[...,0]+0.7152*l[...,1]+0.0722*l[...,2]
def measure(path, crops):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    out = {}
    for name,(x0,y0,x1,y1) in crops.items():
        c = im[y0:y1, x0:x1].reshape(-1,3)
        lum = L(c)
        paper = np.median(c[lum >= np.median(lum)], axis=0)   # the ground: the brighter half's median colour
        Lp = L(paper)
        ink = c[lum < Lp/2]
        if len(ink)==0:
            out[name] = {"paper": [int(v) for v in paper], "paperL": round(Lp,4), "ink": None}; continue
        il = L(ink)
        core = ink[il <= np.percentile(il, 25)]
        Lc = float(np.mean(L(core))); La = float(np.mean(il))
        out[name] = {"paper": [int(round(v)) for v in paper], "paperL": round(Lp,4), "inkPixels": int(len(ink)),
                     "inkCore": [int(round(v)) for v in np.median(core,axis=0)], "inkCoreL": round(Lc,4), "ratioCore": round((Lp+0.05)/(Lc+0.05),2),
                     "inkAllL": round(La,4), "ratioAll": round((Lp+0.05)/(La+0.05),2)}
    return out
if __name__ == "__main__":
    crops = json.loads(sys.argv[2])
    print(json.dumps(measure(sys.argv[1], crops), indent=1))
