# B8020 4 (iii), mend 13: ON FILM HIS HAIR IS CUT INTO A FEW DEEP CHUNKY GROOVES WITH BLACK FLANKS. In the approved pictures (F3, P3, V2) his
# hair is one smooth combed mass with fine strands on it. The film's hair is a draw of its own (`hair`, 10,542 points, edges about 6.7 mm):
# its grooves are one edge wide, so each groove's flank is one point's NORMAL turned away from the lamp. The fine strands are in the hair's
# normal picture and stay. This turns each point's normal toward the mean of the normals round it:
#   s = the normal averaged IT times over the points joined to it by an edge (points at one place are one point); n' = unit((1 - D) n + D s);
#   no normal turns more than MAXT degrees (a thin lock's two sides meet at its edge: there the mean points nowhere).
# The TANGENT (which the page's normal picture is laid on) is set square to the new normal again, its side (w) kept.
# The two accessors' bytes are written in place: every other byte of the file is the same. No picture, no place, no triangle changes.
# The mouth's build passes the `hair` draw through byte for byte, so the same run on the pair BEFORE the mouth builds the same head.
# Types nothing in a tree. Writes OUT (a glb) and <out.json>.
# Rough has no draw `hair`: its hair is _PART 6 of the draw `head` (1,586 points, edges about 18 mm, no TANGENT); DRAW=head PART=6 turns those alone.
# usage: python3 -B b8020.hairsmooth.py <out.json> TREE=<tree with pipeline/mouth> IN=<glb> OUT=<glb> D=0.7 [IT=3] [MAXT=35] [DRAW=hair] [PART=]
import os, sys, json, struct, hashlib
import numpy as np
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); sys.path.insert(0, os.path.join(arg["TREE"], "pipeline/mouth")); import glbio
sha = lambda b: hashlib.sha256(b).hexdigest()[:12]; D = float(arg["D"]); IT = int(arg.get("IT", "3")); MAXT = float(arg.get("MAXT", "35"))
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
N2 = unit((1 - D) * N + D * S[w]); ang = lambda a, c: np.degrees(np.arccos(np.clip((a * c).sum(1), -1, 1))); far = ang(N, N2) > MAXT; lo = np.zeros(int(far.sum())); hi = np.full(int(far.sum()), D)
for _ in range(24):                                                      # a normal turns no more than MAXT degrees: its own share of s is cut until it does not
    mid = (lo + hi) / 2; over = ang(N[far], unit((1 - mid[:, None]) * N[far] + mid[:, None] * S[w][far])) > MAXT; hi = np.where(over, mid, hi); lo = np.where(over, lo, mid)
N2[far] = unit((1 - lo[:, None]) * N[far] + lo[:, None] * S[w][far]); N2 = np.where(sel[:, None], N2, N0); far = far & sel
if T is not None: t = T[:, :3] - N2 * (T[:, :3] * N2).sum(1, keepdims=True); T2 = np.concatenate([unit(t), T[:, 3:4]], 1)
def put(ai, arr):
    a = g["accessors"][ai]; v = g["bufferViews"][a["bufferView"]]; assert a["componentType"] == 5126 and not v.get("byteStride") and a["count"] == len(arr)
    o = bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0); by = arr.astype("<f4").tobytes(); old = bytes(raw[o:o + len(by)]); assert np.allclose(np.frombuffer(old, "<f4").reshape(arr.shape), np.asarray(glbio.acc(g, b, ai)))
    raw[o:o + len(by)] = by; return sum(1 for i in range(0, len(by), 4) if by[i:i + 4] != old[i:i + 4])
src = bytes(raw); ch = [put(at["NORMAL"], N2)] + ([put(at["TANGENT"], T2)] if T is not None else []); os.makedirs(os.path.dirname(os.path.abspath(arg["OUT"])), exist_ok=True); open(arg["OUT"], "wb").write(bytes(raw))
g2, b2 = glbio.load(arg["OUT"]); same = [i for i in range(len(g["accessors"])) if np.array_equal(np.asarray(glbio.acc(g, b, i)), np.asarray(glbio.acc(g2, b2, i)))]
turn = np.degrees(np.arccos(np.clip((N * N2).sum(1), -1, 1)))[sel]
out = {"what": "B8020 4 (iii) mend 13: the hair's point normals turned toward the mean round them", "draw": DRAW, "part": PART, "D": D, "IT": IT, "MAXT": MAXT, "points held at MAXT": int(far.sum()), "in": [sha(src), len(src)], "out": [sha(bytes(raw)), len(raw)],
       "points of the hair, edges": [int(sel.sum()), len(e) // 2], "a normal's turn in degrees: median, 90th, most": [round(float(np.median(turn)), 2), round(float(np.percentile(turn, 90)), 2), round(float(turn.max()), 2)],
       "floats changed: NORMAL[, TANGENT]": ch, "accessors the same": [len(same), len(g["accessors"])], "the accessors that changed": sorted(set(range(len(g["accessors"]))) - set(same)),
       "pictures the same": [bytes(glbio.image_bytes(g, b, i)) == bytes(glbio.image_bytes(g2, b2, i)) for i in range(len(g["images"]))], "bytes that differ": int(sum(1 for x, y in zip(src, raw) if x != y))}
print(json.dumps(out)); json.dump(out, open(fout, "w"), indent=1)
