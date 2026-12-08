#!/usr/bin/env python3
"""scowl.py <head.film.glb> [iodMm]: the test's 8 points per side (tests/faces.smile-scowl.test.ts measurePose) and their mean drop in Donnie's scowl mix
(src/faces/live.ts SCOWL_MIX_BY_MAN.Donnie), mm; and the same drop on the lips' own skin at the corner as seen from outside (skin within 4 mm of the test's corner
place, on or in front of it)."""
import sys, json, numpy as np
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); import glbio
mix = json.load(open('/tmp/hd/scowlmix.json'))
g, b = glbio.load(sys.argv[1]); D = glbio.read_draw(g, b, 'head'); A = D['attrs']; P = np.asarray(A['POSITION'], float)
part = np.round(np.asarray(A['_PART'], float).reshape(len(P), -1)[:, 0]).astype(int) if '_PART' in A else np.zeros(len(P), int)
dy = np.zeros(len(P)); miss = []
for k, w in mix.items():
    if k in D['names']: dy += w * D['targets'][D['names'].index(k)][:, 1]
    else: miss.append(k)
out = []
for nm, side in (('mouthSmileLeft', 1), ('mouthSmileRight', -1)):
    t = D['targets'][D['names'].index(nm)]; ok = (P[:, 0] * side > 0.015); val = np.where(ok & (t[:, 1] > 1e-4), t[:, 1], -9); top = np.argsort(-val)[:8]
    out.append(dy[top].mean() * 1000)
    c = P[top].mean(0); near = (part == 0) & (np.linalg.norm(P - c, axis=1) < 0.004)
    print(f"  {nm}: 8 points parts {sorted(part[top].tolist())} at y {c[1]*1000:.1f} z {c[2]*1000:.1f} mm, smile rise {t[top,1].mean()*1000:.1f} mm, scowl drop {dy[top].mean()*1000:.2f} mm | skin within 4 mm: {int(near.sum())} points, scowl drop mean {(dy[near].mean()*1000 if near.any() else float("nan")):.2f}")
m = float(np.mean(out)); iod = float(sys.argv[2]) if len(sys.argv) > 2 else None
print(f"{sys.argv[1]}: dCornerY {m:.3f} mm" + (f" = {m/iod:.4f} IOD at iod {iod} mm" if iod else "") + (f" | shapes not in the file: {miss}" if miss else ""))
