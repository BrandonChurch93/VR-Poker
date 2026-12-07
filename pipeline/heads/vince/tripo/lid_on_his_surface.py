#!/usr/bin/env python3
"""lid_on_his_surface.py <folder with a pair> <his file> <out json> <commit> <changes>

The row of the skin over the upper lids against his surface, at rest (lead's B2172 (3), B2255 (2), (5));
lid_on_his_surface.json says what is read and holds the bar. Reads the two head files and his file itself where it lies
(its places round the eyes, in the game head's frame as tripo.json's frame gives it, each place's facing from his own
triangles, each place's kind from the kinds' file); nothing is drawn, his file is not written and not copied into the
tree. Ends 1 where a bound reading stands over its bar.
"""
import hashlib, json, os, struct, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "lid_on_his_surface.json"))); K = json.load(open(os.path.join(here, "tripo.json")))
folder, src, out, commit, changes = sys.argv[1:6]
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


# ---- his surface round the eyes
assert sha(src) == K["sha256"], "not the file Brandon sent"
f = open(src, "rb"); f.read(12); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8); off = f.tell(); f.close()
mm = np.memmap(src, dtype=np.uint8, mode="r", offset=off)


def acc0(i, dt, n):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(mm[o:o + a["count"] * n * np.dtype(dt).itemsize].tobytes(), dtype=dt).reshape(-1, n)


pr0 = J["meshes"][0]["primitives"][0]; F = K["frame"]; s_ = F["metresAUnit"]; origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s_])
P0 = (acc0(pr0["attributes"]["POSITION"], "<f4", 3).astype(np.float64) - origin) * s_; I0 = acc0(pr0["indices"], "<u4", 1).reshape(-1, 3).astype(np.int64)
kind_t = np.load(os.path.join(here, K["fit"]["kinds"]["file"]))["kind"]; assert len(kind_t) == len(I0), "the kinds are not this file's triangles"
g0 = mr.load(os.path.join(folder, "vince-head.film.glb")); balls0 = [np.array(g0[nm]["node"]["translation"], float) for nm in ("eyeball_L", "eyeball_R")]
nearp = np.zeros(len(P0), bool)
for c in balls0:
    nearp |= np.linalg.norm(P0 - c, axis=1) < C["withinM"] + C["hisSurfaceBeyondM"]
tsel = nearp[I0].all(1); It = I0[tsel]; kt = kind_t[tsel]; used = np.unique(It)
Pu, inv = np.unique(P0[used], axis=0, return_inverse=True); re = -np.ones(len(P0), dtype=np.int64); re[used] = inv.reshape(-1); Tt = re[It]   # a place his file writes twice (a seam of his pictures) is one place
whole = (Tt[:, 0] != Tt[:, 1]) & (Tt[:, 1] != Tt[:, 2]) & (Tt[:, 0] != Tt[:, 2]); Tt = Tt[whole]; kt = kt[whole]
fn = np.cross(Pu[Tt[:, 1]] - Pu[Tt[:, 0]], Pu[Tt[:, 2]] - Pu[Tt[:, 0]]); N = np.zeros_like(Pu)
for k_ in range(3):
    np.add.at(N, Tt[:, k_], fn)
H = Pu; N = unit(N); kind = np.ones(len(H), dtype=np.int8)
for k_ in (3, 6, 7, 2, 5):                                           # as fit_head.py has it: the later named win where two kinds meet at a place
    kind[np.unique(Tt[kt == k_])] = k_
tree = cKDTree(H)
rows = {}; not_met = []; blobs = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; part = h["part"]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    skin = np.where(part == 0)[0]; rows[tier] = {"eyes": {}}
    over_all = 0
    for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
        c = np.array(g[nm]["node"]["translation"], float)
        reg = skin[(np.linalg.norm(P[skin] - c, axis=1) < C["withinM"]) & (P[skin, 1] - c[1] > C["aboveM"])]
        d, nb = tree.query(P[reg]); sd = ((P[reg] - H[nb]) * N[nb]).sum(1); on = (kind[nb] == 1) & (d < C["reachM"]); sel = on & (sd > C["overM"])
        w = np.unique(np.round(P[reg[sel]], 7), axis=0)                    # a place written twice (a seam of the pictures) is one place
        rows[tier]["eyes"][side] = {"skinPointsRead": int(len(reg)), "ofThemWithHisSkinWithinReach": int(on.sum()), "theirMiddleDistanceFromHisNearestPlaceMm": round(float(np.median(d[on])) * 1e3, 3),
                                    "pointsStandingOver": int(sel.sum()), "placesStandingOver": int(len(w)), "theyLieOverTheBallsMiddleMm": [round(float(x) * 1e3, 1) for x in ((P[reg[sel], 1] - c[1]).min(), np.median(P[reg[sel], 1] - c[1]), (P[reg[sel], 1] - c[1]).max())] if sel.any() else None,
                                    "mostBeforeHisSurfaceMm": round(float(sd[sel].max()) * 1e3, 2) if sel.any() else round(float(sd[on].max()) * 1e3, 2),
                                    "standingOverBySizeMm": {"0.5to1": int((sel & (sd <= 0.001)).sum()), "1to1.5": int((sel & (sd > 0.001) & (sd <= 0.0015)).sum()), "over1.5": int((sel & (sd > 0.0015)).sum())}}
        over_all += int(sel.sum())
    bar = C["bar"][tier]; rows[tier]["pointsStandingOver"] = over_all; rows[tier]["bar"] = bar; rows[tier]["bound"] = bar is not None
    rows[tier]["met"] = None if bar is None else over_all <= bar["pointsStandingOver"]
    if bar is not None and over_all > bar["pointsStandingOver"]:
        not_met.append("%s: %d points of the skin over the upper lids stand over %.1f mm before his surface (left %d, right %d; most %.2f mm), bar %d" % (
            tier, over_all, C["overM"] * 1e3, rows[tier]["eyes"]["left"]["pointsStandingOver"], rows[tier]["eyes"]["right"]["pointsStandingOver"],
            max(rows[tier]["eyes"][s]["mostBeforeHisSurfaceMm"] for s in ("left", "right")), bar["pointsStandingOver"]))
json.dump({"what": C["what"], "commit": commit, "changes": "zero +changes" if int(changes) == 0 else "+%d changes" % int(changes), "headMirrored": False, "pair": blobs,
           "hisSurface": {"file": "his file where it lies; not in the tree", "sha256": sha(src), "placesRoundTheEyes": int(len(H)), "ofThemSkin": int((kind == 1).sum()), "trianglesRoundTheEyes": int(len(Tt))},
           "numbers": {k: C[k] for k in ("withinM", "aboveM", "reachM", "overM", "hisSurfaceBeyondM")}, "barNote": C["barNote"], "rows": rows, "notMet": not_met, "met": not not_met}, open(out, "w"), indent=1)
open(out, "a").write("\n")
for tier in rows:
    print("%-5s %s" % (tier, "; ".join("%s: %d of %d read stand over (%d places), most %.2f mm" % (s, v["pointsStandingOver"], v["skinPointsRead"], v["placesStandingOver"], v["mostBeforeHisSurfaceMm"]) for s, v in rows[tier]["eyes"].items())) + ("" if rows[tier]["bound"] else "  (not bound)"))
print("NOT MET: " + " | ".join(not_met) if not_met else "all bound readings met"); sys.exit(1 if not_met else 0)
