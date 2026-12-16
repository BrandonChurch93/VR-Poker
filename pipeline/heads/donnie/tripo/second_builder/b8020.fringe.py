# B8020 4 (iii), mend 15: HIS FRINGE LOCKS HAVE BLACK FLANKS. In the approved front picture (F3) the locks over his forehead are the hair's own
# brown, each lit as one flat tongue with a thin dark crease between two; of the hair's pixels in the fringe's box 0.13 are darker than L 12.
# In the game after mend 14, 0.39 (film) and 0.41 (rough) are: the paint is the same as the crown's (read: the colour picture's median is the
# same there), so the black is light: a lock's flank and underside are points whose NORMAL is turned away from the lamp.
# This is b8020.hairsmooth.py's turn (the normal toward the mean of the normals round it, IT times over the edges; the TANGENT set square
# again) with a share by the point's PLACE, so that it reaches the fringe alone and the hair behind it stays as mend 13 left it:
#   share = 0 behind z = Z[0], 1 ahead of z = Z[1] (head space; the forehead is at z about 0), times 0 over y = Y[1], 1 under y = Y[0];
#   n' = unit((1 - D share) n + D share s); no normal turns more than MAXT degrees.
#   SKIN over 0: s is first turned toward the skin's own normal under the lock (the mean normal of the KS nearest points of the face, _PART 0
#   of the draw `head`): s = unit((1 - SKIN) s + SKIN f). A lock then takes the lamp as the forehead under it does.
# The accessors' bytes are written in place: every other byte of the file is the same. No picture, no place, no triangle changes.
# Types nothing in a tree. Writes OUT (a glb) and <out.json>.
# usage: python3 -B b8020.fringe.py <out.json> TREE=<tree with pipeline/mouth> IN=<glb> OUT=<glb> D=0.9 [IT=10] [MAXT=75] [Z=-0.035,-0.015] [Y=0.115,0.135] [SKIN=0] [KS=12]
#        [DRAW=hair] [PART=]     (rough: DRAW=head PART=6)
import os, sys, json, struct, hashlib
import numpy as np
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
sha = lambda b: hashlib.sha256(b).hexdigest()[:12]; D = float(arg["D"]); IT = int(arg.get("IT", "10")); MAXT = float(arg.get("MAXT", "75")); ZZ = [float(t) for t in arg.get("Z", "-0.035,-0.015").split(",")]; YY = [float(t) for t in arg.get("Y", "0.115,0.135").split(",")]; SKIN = float(arg.get("SKIN", "0")); KS = int(arg.get("KS", "12"))
ss = lambda a, c, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (c - a), 0, 1))
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)
raw = bytearray(open(arg["IN"], "rb").read()); g, b = glbio.load(arg["IN"]); jl = struct.unpack("<I", raw[12:16])[0]; bin0 = 20 + jl + 8; assert raw[20 + jl + 4:20 + jl + 8] == b"BIN\x00"
DRAW = arg.get("DRAW", "hair"); PART = arg.get("PART")                  # film: DRAW=hair; rough: DRAW=head PART=6 (the hair's points of the draw `head`)
hair = [p for m in g["meshes"] if m.get("name") == DRAW for p in m["primitives"]]; assert len(hair) == 1; pr = hair[0]; at = pr["attributes"]; assert PART is not None or not pr.get("targets")
assert all(set(t) == {"POSITION"} for t in pr.get("targets", []))        # a draw that moves: its targets move places only, the normal is the rest pose's
P = np.asarray(glbio.acc(g, b, at["POSITION"])).astype(np.float64); N0 = np.asarray(glbio.acc(g, b, at["NORMAL"])).astype(np.float64); T = np.asarray(glbio.acc(g, b, at["TANGENT"])).astype(np.float64) if "TANGENT" in at else None
idx = np.asarray(glbio.acc(g, b, pr["indices"])).reshape(-1, 3).astype(np.int64)
if PART is not None:
    part = np.round(np.asarray(glbio.acc(g, b, at["_PART"])).reshape(len(P), -1)[:, 0]).astype(int); idx = idx[(part[idx] == int(PART)).all(1)]; sel = part == int(PART); assert set(np.unique(idx)) <= set(np.flatnonzero(sel))
else: sel = np.ones(len(P), bool)
_, w = np.unique(np.round(P, 6), axis=0, return_inverse=True); w = w.reshape(-1); nw = int(w.max()) + 1          # points at one place are one point
e = np.concatenate([w[idx[:, [0, 1]]], w[idx[:, [1, 2]]], w[idx[:, [2, 0]]]]); e = np.unique(np.concatenate([e, e[:, ::-1]]), axis=0); e = e[e[:, 0] != e[:, 1]]
N = np.where(sel[:, None], N0, 0.0); S = np.zeros((nw, 3)); np.add.at(S, w, N); S = unit(S); N = N0
for _ in range(IT):
    A = S.copy(); np.add.at(A, e[:, 0], S[e[:, 1]]); S = unit(A)
Sw = S[w]
if SKIN > 0:                                                             # the target is turned toward the skin's own normal under the lock by SKIN
    from scipy.spatial import cKDTree
    hd = [p for m in g["meshes"] if m.get("name") == "head" for p in m["primitives"]][0]; hp = np.asarray(glbio.acc(g, b, hd["attributes"]["POSITION"])).astype(np.float64); hn = np.asarray(glbio.acc(g, b, hd["attributes"]["NORMAL"])).astype(np.float64)
    hk = (np.round(np.asarray(glbio.acc(g, b, hd["attributes"]["_PART"])).reshape(len(hp), -1)[:, 0]).astype(int) == 0) if "_PART" in hd["attributes"] else np.ones(len(hp), bool)   # a head before the mouth build has no _PART: all of it is face
    hk = hk & (hp[:, 2] > ZZ[0] - 0.02) & (hp[:, 1] > 0.04); dd, ii = cKDTree(hp[hk]).query(P, k=KS); F = unit(hn[hk][ii].mean(1)); Sw = unit((1 - SKIN) * Sw + SKIN * F)
rg = (ss(ZZ[0], ZZ[1], P[:, 2]) * (1 - ss(YY[0], YY[1], P[:, 1])))[:, None]; N2 = unit((1 - D * rg) * N + D * rg * Sw); ang = lambda a, c: np.degrees(np.arccos(np.clip((a * c).sum(1), -1, 1))); far = ang(N, N2) > MAXT; lo = np.zeros(int(far.sum())); hi = (D * rg[far, 0]).copy()
for _ in range(24):                                                      # a normal turns no more than MAXT degrees: its own share of s is cut until it does not
    mid = (lo + hi) / 2; over = ang(N[far], unit((1 - mid[:, None]) * N[far] + mid[:, None] * Sw[far])) > MAXT; hi = np.where(over, mid, hi); lo = np.where(over, lo, mid)
N2[far] = unit((1 - lo[:, None]) * N[far] + lo[:, None] * Sw[far]); N2 = np.where(sel[:, None] & (rg > 0), N2, N0); far = far & sel       # a point with no share keeps its bytes
if T is not None: t = T[:, :3] - N2 * (T[:, :3] * N2).sum(1, keepdims=True); T2 = np.where(sel[:, None] & (rg > 0), np.concatenate([unit(t), T[:, 3:4]], 1), T)
def put(ai, arr):
    a = g["accessors"][ai]; v = g["bufferViews"][a["bufferView"]]; assert a["componentType"] == 5126 and not v.get("byteStride") and a["count"] == len(arr)
    o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); by = arr.astype("<f4").tobytes(); old = bytes(raw[o:o + len(by)]); assert np.allclose(np.frombuffer(old, "<f4").reshape(arr.shape), np.asarray(glbio.acc(g, b, ai)))
    raw[o:o + len(by)] = by; return sum(1 for i in range(0, len(by), 4) if by[i:i + 4] != old[i:i + 4])
src = bytes(raw); ch = [put(at["NORMAL"], N2)] + ([put(at["TANGENT"], T2)] if T is not None else []); os.makedirs(os.path.dirname(os.path.abspath(arg["OUT"])), exist_ok=True); open(arg["OUT"], "wb").write(bytes(raw))
g2, b2 = glbio.load(arg["OUT"]); same = [i for i in range(len(g["accessors"])) if np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i)))]
turn = np.degrees(np.arccos(np.clip((N * N2).sum(1), -1, 1)))[sel]
out = {"what": "B8020 4 (iii) mend 15: the fringe's point normals turned toward the mean round them", "Z": ZZ, "Y": YY, "SKIN": SKIN, "KS": KS, "points with a share over 0.01, over 0.99": [int((rg[sel, 0] > 0.01).sum()), int((rg[sel, 0] > 0.99).sum())], "draw": DRAW, "part": PART, "D": D, "IT": IT, "MAXT": MAXT, "points held at MAXT": int(far.sum()), "in": [sha(src), len(src)], "out": [sha(bytes(raw)), len(raw)],
       "points of the hair, edges": [int(sel.sum()), len(e) // 2], "a normal's turn in degrees: median, 90th, most": [round(float(np.median(turn)), 2), round(float(np.percentile(turn, 90)), 2), round(float(turn.max()), 2)],
       "floats changed: NORMAL[, TANGENT]": ch, "accessors the same": [len(same), len(g["accessors"])], "the accessors that changed": sorted(set(range(len(g["accessors"]))) - set(same)),
       "pictures the same": [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))], "bytes that differ": int(sum(1 for x, y in zip(src, raw) if x != y))}
print(json.dumps(out)); json.dump(out, open(fout, "w"), indent=1)
