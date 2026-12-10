#!/usr/bin/env python3
"""nrm.py (the lead's B5785 (3)): one small read by files, no draw, no build, no file changed. The two rough files, the carried rough ad91a0d7 and
VT95r 27ea6640: which rows differ in the stored NORMAL, how many and where; beside it every other stored thing of the head's shape (rest POSITION,
TANGENT, COLOR_0, both texture layouts, _PART, the triangles' rows) and each of its shape targets, and whether the other shapes are the same."""
import sys, hashlib, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
CT = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; VT = "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"; sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest(); assert sha(CT).startswith("ad91a0d7e99d875f") and sha(VT).startswith("27ea664055b077dc")
a, b = M.load(CT), M.load(VT); ja, jb = a["json"], b["json"]; print(f"nrm.py: the carried rough {sha(CT)[:8]} against VT95r {sha(VT)[:8]}")
for ma, mb in zip(ja["meshes"], jb["meshes"]):
    pa, pb = ma["primitives"][0], mb["primitives"][0]; assert ma["name"] == mb["name"] and sorted(pa["attributes"]) == sorted(pb["attributes"]); out = []
    for k in sorted(pa["attributes"]) + ["the triangles' rows"]:
        xa = a["acc"](pa["indices"] if k.startswith("the tri") else pa["attributes"][k]); xb = b["acc"](pb["indices"] if k.startswith("the tri") else pb["attributes"][k])
        if xa.shape != xb.shape: out.append(f"{k}: the shapes differ {xa.shape} {xb.shape}"); continue
        dr = np.where((xa != xb).any(1))[0]; out.append(f"{k} differs on {len(dr)} of {len(xa)} rows" + (f" (rows {dr[:12].tolist()}{' ...' if len(dr) > 12 else ''}; the greatest step {float(np.abs(xa.astype(float) - xb.astype(float)).max()):.6g})" if len(dr) else ""))
    print(f"   shape {ma['name']}: " + "; ".join(out))
    ta, tb = pa.get("targets", []), pb.get("targets", [])
    if ta or tb:
        assert len(ta) == len(tb); nm = ma.get("extras", {}).get("targetNames", [str(i) for i in range(len(ta))]); assert nm == mb.get("extras", {}).get("targetNames", nm); hit = []; P0 = a["acc"](pa["attributes"]["POSITION"]).astype(float); N0 = a["acc"](pa["attributes"]["NORMAL"]).astype(float)
        for i, (qa, qb) in enumerate(zip(ta, tb)):
            for k in sorted(qa):
                xa, xb = a["acc"](qa[k]).astype(float), b["acc"](qb[k]).astype(float); dr = np.where((xa != xb).any(1))[0]
                for r in dr: hit.append(f"target {nm[i]} ({k}) row {int(r)}: the carried rough {xa[r].round(6).tolist()}, VT95r {xb[r].round(6).tolist()}, a step of {np.linalg.norm(xb[r] - xa[r]) * 1000:.4f} mm; the row's rest place {P0[r].round(5).tolist()}, its stored normal {N0[r].round(4).tolist()}")
        print(f"   shape {ma['name']}: {len(ta)} shape targets; rows that differ in a target: {len(hit)}"); [print("      " + h) for h in hit[:40]]
print(f"nrm.py: the end; the two files' sizes {len(open(CT, 'rb').read())} and {len(open(VT, 'rb').read())} bytes")
