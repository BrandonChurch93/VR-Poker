"""Which of the skin behind the lips carries which COLOR_0 byte, and which of it is 'the line's own points' as lip_shade.py
names them (skin behind that shares a triangle with the skin before it, places taken as one across a seam). Reads; changes no file.
  python3 shade_read.py <vince-head.TIER.glb>"""
import sys, numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo"); import mouth_read as M
g = M.load(sys.argv[1]); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
C = g["acc"](at["COLOR_0"])[:, :3]; P = h["P"]; T = h["T"]; ex = h["node"]["extras"]; skin = h["part"] == ex["partNumbers"]["skin"]; beh = np.zeros(len(P), bool); beh[ex["skinBehindTheLips"]] = True
key = {}
for i in np.where(skin)[0]: key.setdefault(P[i].tobytes(), []).append(i)
pid = np.full(len(P), -1)
for k, v in enumerate(key.values()): pid[v] = k
behp = np.zeros(len(key), bool)
for tri in T[skin[T].all(1)]:
    b = beh[tri]
    if b.any() and (~b).any(): behp[pid[tri[b]]] = True
line = beh & behp[pid]; said = lambda m: "; ".join(f"byte ({u[0]}, {u[1]}, {u[2]}) {int(c)}" for u, c in zip(*np.unique(C[m], axis=0, return_counts=True)))
print(f"{sys.argv[1]}: skin behind the lips {int(beh.sum())} points")
print(f"  the line's own points {int(line.sum())}: {said(line)}")
print(f"  behind, not the line's own {int((beh & ~line).sum())}: {said(beh & ~line)}")
