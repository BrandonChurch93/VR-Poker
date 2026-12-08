#!/usr/bin/env python3
"""shape_moves_spread_under_the_lid.py: a TRIAL on a COPY (B3037: the roll under the eye and its hard lower edge at the laugh).
Read first, on the landed film sha256 e4ee031d at his laugh's peak (rows_turned_under_the_lid_at_a_mix.py): under the two balls 58 and
37 skin rows stand turned more than 60 degrees from their rest standing and 27 and 15 are turned over; cheekSquint alone at 0.75 turns
40 and 24. The cheek's points 20 to 25 mm under the ball's middle rise 7 to 10 mm while the fold's points 14 to 17 mm under it rise
3 to 4 mm, so the rows between them are squeezed and folded over, and the picture shows the rest's shading squeezed into 2 to 3 px.
In each named shape, the points of the skin in a band under each ball (across within --half-width mm of the ball's middle, from --from
to --to mm under it, in front, facing forward at rest) take the smooth fill of that shape's moves from the points round the band: each
band place's move is the mean of the moves of the places it shares a skin row with, weighted by one over their distance at rest, the
places outside the band kept as they are (solved by --sweeps sweeps); --k blends (1 = the fill, 0 = as it was). Points that share a
place at rest take the same move.

    python3 -B shape_moves_spread_under_the_lid.py --glb IN.glb --json TIER.json --shapes cheekSquintLeft,cheekSquintRight [--from 12 --to 36 --half-width 22] [--k 1] --out /tmp/OUT.glb [--report r.json]

It moves no point at rest, no row, no normal, no colour, no shape it is not given and no draw but the head's. What it cannot say: what a px shows.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbio

ap = argparse.ArgumentParser()
ap.add_argument("--glb", required=True); ap.add_argument("--json", required=True); ap.add_argument("--shapes", required=True)
ap.add_argument("--from", dest="frm", type=float, default=12.0); ap.add_argument("--to", type=float, default=36.0)
ap.add_argument("--half-width", type=float, default=22.0); ap.add_argument("--k", type=float, default=1.0)
ap.add_argument("--sweeps", type=int, default=600); ap.add_argument("--out", required=True); ap.add_argument("--report")
a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
if "/references/" in os.path.abspath(a.out) or "/references/" in os.path.abspath(a.glb):
    sys.exit("never under references/")
own = json.load(open(a.json))["fit"]["linings"]["trianglesThatOwnTexels"]
J, B = glbio.load(a.glb); B = bytes(B); m = glbio.read_mesh(J, B, "head"); names = list(m["names"])
S0 = np.asarray(m["S"]).astype(np.float64); S = S0.copy(); P = np.asarray(m["P"]).astype(np.float64); N = np.asarray(m["N"]); T = np.asarray(m["T"]).reshape(-1, 3)
place = {}; rep = np.zeros(len(P), int)
for i, p in enumerate(P):
    rep[i] = place.setdefault(tuple(np.round(p, 6)), i)
nb = {}
for t in T[:own]:
    for x in range(3):
        for y in range(3):
            if rep[t[x]] != rep[t[y]]:
                nb.setdefault(int(rep[t[x]]), set()).add(int(rep[t[y]]))
balls = {nd["name"]: np.asarray(nd["translation"], float) for nd in J["nodes"] if nd.get("name") in ("eyeball_L", "eyeball_R")}
onskin = np.zeros(len(P), bool); onskin[np.unique(T[:own].reshape(-1))] = True
band = {}
for name, c in sorted(balls.items()):
    under = (c[1] - P[:, 1]) * 1000
    inside = onskin & (np.abs(P[:, 0] - c[0]) * 1000 <= a.half_width) & (under >= a.frm) & (under <= a.to) & (P[:, 2] > c[2] + 0.010) & (N[:, 2] > 0)
    band[name] = sorted({int(rep[i]) for i in np.nonzero(inside)[0]} & set(nb))
free = sorted(set().union(*band.values())); isfree = set(free)
nbl = {v: np.array(sorted(nb[v])) for v in free}
wgt = {v: 1.0 / np.maximum(np.linalg.norm(P[nbl[v]] - P[v], axis=1), 1e-5) for v in free}
said = {}
for sname in a.shapes.split(","):
    k = names.index(sname); M = S[k].copy()
    for _ in range(a.sweeps):
        for v in free:
            M[v] = (M[nbl[v]] * wgt[v][:, None]).sum(0) / wgt[v].sum()
    add = np.zeros_like(M)
    for v in free:
        new = S[k][v] + a.k * (M[v] - S[k][v]); add[v] = new - S[k][v]
        for q in np.nonzero(rep == v)[0]:
            S[k][q] = new
    mv = np.linalg.norm(add[free], axis=1) * 1000
    said[sname] = {"placesGivenANewMove": int((mv > 1e-6).sum()), "mostAddedMoveMm": round(float(mv.max()), 2), "meanAddedMoveMm": round(float(mv.mean()), 3)}
new = S.astype(np.float32).astype(np.float64); mi, pr = glbio.mesh(J, B, "head")
def view(x):
    v = J["bufferViews"][x]; o = v.get("byteOffset", 0); return B[o:o + v["byteLength"]]
blobs = [view(x) for x in range(len(J["bufferViews"]))]; used = {}
for x, ac in enumerate(J["accessors"]):
    for b in ([ac["bufferView"]] if "bufferView" in ac else []) + ([ac["sparse"]["indices"]["bufferView"], ac["sparse"]["values"]["bufferView"]] if "sparse" in ac else []):
        used.setdefault(b, []).append(x)
changed = []; n = len(P)
for k, t in enumerate(pr["targets"]):
    if np.abs(new[k] - S0[k]).max() == 0:
        continue
    ac = J["accessors"][t["POSITION"]]
    if "sparse" not in ac or "bufferView" in ac:
        sys.exit("a shape is not a sparse list")
    for which in ("indices", "values"):
        s_ = ac["sparse"][which]
        if s_.get("byteOffset", 0) or used[s_["bufferView"]] != [t["POSITION"]]:
            sys.exit("a shape shares its bytes")
    d = new[k].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]
    if not len(idx):
        idx = np.zeros(1, np.int64)
    ct = 5123 if n < 65536 else 5125
    blobs[ac["sparse"]["indices"]["bufferView"]] = idx.astype("<u2" if ct == 5123 else "<u4").tobytes(); ac["sparse"]["indices"]["componentType"] = ct
    blobs[ac["sparse"]["values"]["bufferView"]] = d[idx].astype("<f4").tobytes(); ac["sparse"]["count"] = int(len(idx))
    ac["min"] = d.min(0).tolist(); ac["max"] = d.max(0).tolist(); changed.append(names[k])
out = bytearray()
for x, v in enumerate(J["bufferViews"]):
    while len(out) % 4:
        out.append(0)
    v["byteOffset"] = len(out); v["byteLength"] = len(blobs[x]); out += blobs[x]
while len(out) % 4:
    out.append(0)
J["buffers"][0]["byteLength"] = len(out); glbio.save(a.out, J, bytes(out))
J2, B2 = glbio.load(a.out); r2 = glbio.read_mesh(J2, bytes(B2), "head")
if not np.array_equal(r2["P"], m["P"]) or not np.array_equal(r2["T"], m["T"]) or np.abs(np.asarray(r2["S"]) - new).max() > 1e-9:
    sys.exit("read back: the file is not the one asked for")
for k in ("N", "UV", "C", "part"):
    if k in m and not np.array_equal(r2[k], m[k]):
        sys.exit("read back: " + k + " changed")
rep_ = dict(tool="pipeline/heads/donnie/tripo/shape_moves_spread_under_the_lid.py", read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)),
            bandUnderEachBallsMiddleMm={"from": a.frm, "to": a.to, "halfWidth": a.half_width}, k=a.k, sweeps=a.sweeps,
            placesInTheBand={kk: len(v) for kk, v in band.items()}, shapes=said, shapesWhoseBytesChanged=changed, pointsAtRestMoved=0,
            wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), everyOtherDrawsBytesSame="not read here: glb_rows_diff.py reads it")
if a.report:
    json.dump(rep_, open(a.report, "w"), indent=1)
print(json.dumps(dict(wrote=rep_["wrote"], changed=changed, band=rep_["placesInTheBand"], shapes=said)))
