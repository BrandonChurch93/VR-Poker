"""The fill's points at the mouth of a built head, counted (reads; changes no file).
  python3 fill_points.py <vince-head.TIER.glb>
The fill: skin points with the COLOR_0 byte (157, 52, 44). At the mouth: rest y between -125 and -95 mm. A seam place: two or
more skin points at one rest place; the box is seam_read2.py's (y -125..-95, x -50..50, z over 20 mm)."""
import sys, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo"); import mouth_read as M
g = M.load(sys.argv[1]); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
C = g["acc"](at["COLOR_0"])[:, :3]; P = h["P"]; y = P[:, 1] * 1000; ex = h["node"]["extras"]; skin = h["part"] == ex["partNumbers"]["skin"]; beh = np.zeros(len(P), bool); beh[ex["skinBehindTheLips"]] = True
fill = skin & (C == np.array([157, 52, 44])).all(1); band = (y > -125) & (y < -95); used = np.zeros(len(P), bool); used[h["T"].ravel()] = True
out = fill & band & ~beh
print(f"{sys.argv[1]}: fill points {int(fill.sum())}; in the list skinBehindTheLips {int((fill & beh).sum())}, of them at the mouth {int((fill & beh & band).sum())}; at the mouth {int((fill & band).sum())}; at the mouth and not in the list {int(out.sum())}, used by a triangle {int((out & used).sum())}, at (mm) {(P[out] * 1000).round(1).tolist()}")
place = {}
for i in np.where(skin)[0]: place.setdefault(P[i].tobytes(), []).append(int(i))
box = lambda p: (p[1] * 1000 > -125) & (p[1] * 1000 < -95) & (abs(p[0] * 1000) < 50) & (p[2] * 1000 > 20)
a = b = c = par = nop = 0
for v in place.values():
    fl = [i for i in v if fill[i] and band[i]]; nf = [i for i in v if not fill[i]]
    if fl and nf: par += len(fl)
    elif fl: nop += len(fl)
    if len(v) < 2 or not box(P[v[0]]): continue
    f = [bool(fill[i]) for i in v]
    if any(f) and not all(f): a += 1; b += any(fill[i] and not beh[i] for i in v)
    if all(f): c += 1
print(f"  seam places in the box with the fill on one side and not the other: {a}; of them with a fill point outside the list: {b}; with the fill on every side: {c}")
print(f"  fill points at the mouth that share their rest place with a skin point that is not fill: {par}; that do not: {nop}")
