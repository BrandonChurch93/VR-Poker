#!/usr/bin/env python3
# rest0.py: B5508 (4), ONE read by files: does the page ever draw Vince's head with every weight at 0. No build, no fit, no draw; nothing changed.
# (a) the page's own weights at its rest still (page_weights.rest.<tier>.placed.json: read from the page's own scene by pipeline/heads/vince/tripo/page_weights.mjs);
# (b) the test's "his resting face" (pipeline/heads/vince/presets.json, faces.rest) beside it; (c) whether the shapes the page does lay at rest (the lids and the
# eyes' looks) move any row at the mouth, on the carried film and rough files; (d) where the seat's eye stands in the head's own axes beside the proofs' eye.
import sys, json, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
pre = json.load(open("/dev/shm/c79/pipeline/heads/vince/presets.json")); rest = {**pre["faces"], **pre.get("more", {})}["rest"]
print("(b) the test's 'his resting face' (presets.json faces.rest, tree d3a519d4):", rest)
for tier, glb in (("film", "/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"), ("rough", "/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb")):
    d = json.load(open(f"/dev/shm/mi/vh2/page_weights.rest.{tier}.placed.json")); s = d["shapes"]
    print(f"== {tier}\n(a) {d['what']}\n    state {d['state']}\n    weights not 0: {s}")
    g = M.load(glb); h = g["head"]; pr = g["json"]["meshes"][h["node"]["mesh"]]["primitives"][0]; names = g["json"]["meshes"][h["node"]["mesh"]]["extras"]["targetNames"]; num = h["node"]["extras"]["partNumbers"]; part = h["part"]; P = h["P"] * 1000
    print(f"    shapes the head carries: {len(names)}; of the page's {len(s)} not 0, mouth or jaw shapes: {[n for n in s if n.startswith(('mouth', 'jaw', 'viseme', 'tongue', 'cheek', 'vince'))]}; of the test's resting face, laid by the page at this tick: {[n for n in rest if n in s]} (the others stand at 0 on the page: {[n for n in rest if n not in s]})")
    mouth = np.isin(part, [num[n] for n in ("teeth_upper", "teeth_lower", "gums", "tongue", "mouth_interior")]); lo, hi = P[mouth].min(0), P[mouth].max(0)
    near = (part == num["skin"]) & (P[:, 0] >= lo[0] - 10) & (P[:, 0] <= hi[0] + 10) & (P[:, 1] >= lo[1] - 10) & (P[:, 1] <= hi[1] + 10) & (P[:, 2] >= lo[2])
    beh = np.zeros(len(part), bool); beh[h["node"]["extras"]["skinBehindTheLips"]] = True
    print(f"(c) rows: the mouth's five parts {int(mouth.sum())}; skin within 10 mm of their box across and in height, not behind it {int(near.sum())} (of them the skin behind the lips {int((near & beh).sum())} of {int(beh.sum())})")
    tot = np.zeros((len(part), 3))
    for n in sorted(s):
        st = g["acc"](pr["targets"][names.index(n)]["POSITION"]).astype(float) * 1000; mv = np.linalg.norm(st, axis=1); tot += st * s[n]
        print(f"    {n} (laid at {s[n]}): rows it moves by over 0.001 mm at weight 1: {int((mv > 0.001).sum())}; of the mouth's parts {int((mouth & (mv > 0.001)).sum())}, greatest {mv[mouth].max():.4f} mm; of the skin near the mouth {int((near & (mv > 0.001)).sum())}, greatest {mv[near].max():.4f} mm; lowest row it moves stands at y {P[mv > 0.001, 1].min():+.1f} mm (the mouth's parts reach up to y {hi[1]:+.1f})")
    mt = np.linalg.norm(tot, axis=1); print(f"    all the page's resting weights together, as laid: the mouth's parts move by at most {mt[mouth].max():.6f} mm, the skin near the mouth by at most {mt[near].max():.6f} mm, the skin behind the lips by at most {mt[beh].max():.6f} mm")
    Mw = np.array(d["world"], float).reshape(4, 4).T; c = Mw[:3, :3] @ (np.array([(lo[0] + hi[0]) / 2, P[beh, 1].mean(), P[beh, 2].max()]) / 1000) + Mw[:3, 3]; v = np.array([0, 1.25, 0.898]) - c; v /= np.linalg.norm(v); l = Mw[:3, :3].T @ v
    print(f"(d) the seat's eye from the lips' middle, in the head's own axes (x his left, y up, z his front): across {np.degrees(np.arctan2(l[0], l[2])):+.1f} degrees, up {np.degrees(np.arcsin(l[1])):+.1f}; off the front {np.degrees(np.arccos(l[2])):.1f} degrees")
A = np.array([0.947, 0, 0.322]); U = np.array([-0.011, 0.999, 0.034]); D = np.cross(A, U); D /= np.linalg.norm(D)
print(f"    the proofs' eye of the test (ACROSS, UP): across {np.degrees(np.arctan2(D[0], D[2])):+.1f} degrees, up {np.degrees(np.arcsin(D[1])):+.1f}; off the front {np.degrees(np.arccos(D[2])):.1f} degrees; the test's other eye is the front (0, 0)")
