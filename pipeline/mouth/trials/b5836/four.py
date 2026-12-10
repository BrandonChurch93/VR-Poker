#!/usr/bin/env python3
"""four.py: a read by files alone, for the word on the head's placing mail of 5:57 AM MT, Dec 10 (STATED by /root/vince_head_second: the make 4bcaaff2
differs from the placed film file ce2108cb in the rest places of four points of the skin behind the lower lip, 5888, 5887, 5886 and 27816, each
0.1499 mm up). The make is NOT fetched and NOT read here. Read: my copy of the placed film file (file B) and VT102f, the carried film file: where
those four points stand in VT102f and whether the mouth's piece touches them. Nothing built, nothing refitted, no file changed."""
import sys, json, struct, hashlib, numpy as np
from scipy.spatial import cKDTree
B = "/dev/shm/mi/v79/in/vince-head.film.glb"; GLB = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; FOUR = [5888, 5887, 5886, 27816]
def rest(p):
    fb = open(p, "rb").read(); nj = struct.unpack("<I", fb[12:16])[0]; J = json.loads(fb[20:20 + nj]); bin0 = 20 + nj + 8; hm = [m for m in J["meshes"] if m.get("name") == "head"][0]; ac = J["accessors"][hm["primitives"][0]["attributes"]["POSITION"]]; bv = J["bufferViews"][ac["bufferView"]]
    assert ac["componentType"] == 5126 and ac["type"] == "VEC3" and not bv.get("byteStride"); o = bin0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    return np.frombuffer(fb, "<f4", ac["count"] * 3, o).reshape(-1, 3).astype(float) * 1000.0, hashlib.sha256(fb).hexdigest(), hashlib.sha1(b"blob %d\0" % len(fb) + fb).hexdigest(), hm
PB, shaB, blobB, _ = rest(B); PV, shaV, blobV, hmV = rest(GLB); print(f"four.py: file B sha256 {shaB[:8]}, git blob {blobB[:8]} (the mail's placed blob ce2108cb: {'the same' if blobB.startswith('ce2108cb') else 'NOT the same'}), {len(PB)} rows; VT102f sha256 {shaV[:8]}, git blob {blobV[:8]}, {len(PV)} rows")
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]
n = {}; sys.argv = ["bar4s.py", "x", GLB, "/dev/shm/mi/vh2/page_weights.laugh.film.placed.json", "/dev/shm/mi/lit/shares_cull/laugh.film.fitted.npz", "asthestill"]; exec(HEAD, n)
T = n["T"]; kind = n["kind"]; KN = n["KN"]; part = n["h"]["part"]; pn = {v: k for k, v in n["h"]["node"]["extras"]["partNumbers"].items()}; assert len(part) == len(PV)
first = len(PV) - int(hmV["extras"]["mouthInside"]["points"]); piece = np.arange(first, len(PV)); headrows = np.arange(0, first); tp = cKDTree(PV[piece]); th = cKDTree(PV[headrows]); rows42 = set(np.load("/dev/shm/mi/gap/lin2.laugh.rows.npy").astype(int).tolist())
same = bool(len(PB) >= first and np.abs(PB[:first] - PV[:first]).max() < 1e-3) if len(PB) >= first else False
print(f"four.py: the head's own rows of VT102f are 0..{first - 1}; do they stand at file B's rows of the same number (under 0.001 mm)? {'yes, all' if same else 'no'}")
for q in FOUR:
    d, j = th.query(PB[q]); r = int(headrows[j]); dp, jp = tp.query(PV[r]); pr = int(piece[jp]); tris = np.where((T == r).any(1))[0]; withpiece = [int(t) for t in tris if (T[t] >= first).any()]
    print(f"   file B's point {q} (rest x {PB[q][0]:.3f}, y {PB[q][1]:.3f}, z {PB[q][2]:.3f} mm): in VT102f row {r} stands {d:.4f} mm from it, part {pn[int(part[r])]}; the nearest row of the mouth's piece at rest is {pr} ({pn[int(part[pr])]}{', one of the band 42' if pr in rows42 else ''}) at {dp:.3f} mm; triangles of VT102f that hold row {r}: {len(tris)} ({', '.join(f'{int((kind[tris] == k).sum())} {KN[k]}' for k in sorted(set(kind[tris])))}), of them with a row of the piece: {len(withpiece)} {withpiece[:6]}")
print("four.py: a read alone: the make is not read here, nothing is refitted, no file changed")
