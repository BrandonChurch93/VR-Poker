#!/usr/bin/env python3
"""lower_lip_full.py <pair folder> <out folder> [<record.json> [<json of a trial's own numbers>]]

The lower lip at the laugh stands lower in the picture than the copy's: from the opening's lower end to the darkest row
under the lip the readers of the laugh's sheet read 0.067 to 0.098 of the mouth's width in every cell against the copy's
0.143 (lower_lip_row.py reads the same). The page shades a moved point by its facing at rest, so the dark under the lip
is carried by the points that stand under the lip at rest, wherever a shape lays them.

(1) THE SLIDE, into the lists of "into" (the smile's two shapes, which the laugh lays in full): the skin before the
line under the lower lip slides down the face, the lip's own rim staying. A point of the skin before the line (not the
line's own, not behind the lips) that lies t under the lower line's lowest point at its x (points within "lineWindowM")
moves by slideDownM[tier] x b(t) x a(x) along -y at the two shapes' full weight: b rises smoothly from 0 at the line to
1 at "riseM", holds to "holdM" and falls smoothly to 0 at "endM" (above the fold of the chin); a is 1 to "xFullM" from
the middle and falls smoothly to 0 at "xEndM". Each of the two lists takes half.

(2) THE RIM, into jawOpen, on the tiers where rimUpAtJawOpenM is not 0: every skin point that goes down with the jaw
(jawOpen y under "withTheJawUnderM") and lies t under the lower line's highest point at its x moves by
rimUpAtJawOpenM[tier] x c(t) x a(x) along +y at jawOpen 1, c being 1 to "rimFullToM" and falling smoothly to 0 at
"rimEndM": the lower lip goes less far down with the jaw there. (The faces' row tests/faces.vince-laugh-v1 reads the
lip gap at the laugh's peak over the eyes' distance, 0.25 at most, and tests/faces.b3670-vince-opening 0.235 at least;
scratch/faces_gap.py prints the same reading, written here before and after.)

THE LINE'S ENVELOPE, by tier ("lineEnvelope"): "window" is the reading above (the lowest, or highest, line point within
"lineWindowM" of the point's x, the nearest line point where the window holds none: on a tier with few line points the
reading jumps from point to point and the slide with it); "knots" lays the line's x into bins of "lineKnotM", takes each
bin's lowest (for the slide) or highest (for the rim) line point and reads between those straight from knot to knot.

THE RISE IN STAGES ("riseKnots", a list of [t in m, share] from [0, 0] to [holdM, 1], or one such list a tier, a tier
left out or None being the one smooth rise to "riseM" above): b goes smoothly from knot to knot and stands still where two knots carry one share, so a stretch of
skin can ride down whole, as long as it was, while the skin over it and under it takes the stretch.
THE RISE HELD ("riseHoldM", [t0, t1] in m, or one such pair a tier; read only where the tier has no "riseKnots"): b is
the one smooth rise to "riseM" as above up to t0, so the lip's rim next to the line goes no further down than without
it; from t0 to t1 it stands at its share at t0; from t1 it goes smoothly to 1 at "holdM".

No list grows: a point that is not already in a list it would be written into is left, counted under "left", and the
tool ends with 1. No rest place, no colour, no facing, no other shape changes; the file's bytes stay as they are.
Writes "zero +changes" only when git status is empty.
"""
import hashlib, json, os, struct, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "scratch"))
import at_still as A, lip_teeth_row as LT, faces_gap as FG
C = {"into": ["mouthSmileLeft", "mouthSmileRight"], "slideDownM": {"film": 0.004, "rough": 0.004}, "riseM": 0.0075, "holdM": 0.0085, "endM": 0.024, "xFullM": 0.014, "xEndM": 0.028, "lineWindowM": 0.003,
     "rimUpAtJawOpenM": {"film": 0.0, "rough": 0.0}, "rimFullToM": 0.004, "rimEndM": 0.010, "withTheJawUnderM": -0.008, "frontOverZM": 0.03,
     "lineEnvelope": {"film": "window", "rough": "window"}, "lineKnotM": 0.006, "riseKnots": None, "riseHoldM": None}
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}
LAUGH = json.load(open(os.path.join(HERE, "scratch", "dark_line.onf4a01da7.json")))["shapes"]
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}
ss = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))


def rise(t, tier):
    k = C["riseKnots"]; k = k.get(tier) if isinstance(k, dict) else k; h = C.get("riseHoldM"); h = h.get(tier) if isinstance(h, dict) else h
    if h and not k:
        b0 = float(ss(h[0] / C["riseM"]))
        return float(ss(t / C["riseM"])) if t <= h[0] else b0 if t <= h[1] else float(b0 + (1 - b0) * ss((t - h[1]) / (C["holdM"] - h[1])))
    if not k: return float(ss(t / C["riseM"])) if t <= C["riseM"] else 1.0
    for (t0, b0), (t1, b1) in zip(k[:-1], k[1:]):
        if t <= t1: return float(b0 + (b1 - b0) * ss((t - t0) / (t1 - t0))) if t1 > t0 else float(b1)
    return float(k[-1][1])


def fields(g, tier):
    P, part = g["P"], g["part"]; pt = A.parts(g); num = g["extras"]["partNumbers"]; skin = part == num["skin"]; lo = np.nonzero(pt["loLine"])[0]; n = len(P)
    knots = {}
    if C["lineEnvelope"][tier] == "knots":
        b = np.floor(P[lo, 0] / C["lineKnotM"]).astype(int)
        for fn, pick in ((np.min, np.argmin), (np.max, np.argmax)):
            k = np.array(sorted((P[j, 0], P[j, 1]) for j in (lo[b == v][pick(P[lo[b == v], 1])] for v in np.unique(b)))); knots[fn] = k
    def env(i, fn):
        if knots: return float(np.interp(P[i, 0], knots[fn][:, 0], knots[fn][:, 1]))
        m = np.abs(P[lo, 0] - P[i, 0]) < C["lineWindowM"]
        return fn(P[lo[m], 1]) if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]
    a = 1 - ss((np.abs(P[:, 0]) - C["xFullM"]) / (C["xEndM"] - C["xFullM"])); slide = np.zeros(n); rim = np.zeros(n)
    near = np.nonzero(skin & (P[:, 2] > C["frontOverZM"]) & (a > 0) & (P[:, 1] < P[lo, 1].max() + 0.002) & (P[:, 1] > P[lo, 1].min() - C["endM"] - 0.002))[0]
    for i in near:
        if not pt["sb"][i] and not pt["line"][i] and C["slideDownM"][tier]:
            t = env(i, np.min) - P[i, 1]
            if t > 0: slide[i] = C["slideDownM"][tier] * a[i] * (rise(t, tier) if t <= C["holdM"] else 1 - ss((t - C["holdM"]) / (C["endM"] - C["holdM"])))
        if C["rimUpAtJawOpenM"][tier] and g["T"]["jawOpen"][i, 1] < C["withTheJawUnderM"]:
            t = env(i, np.max) - P[i, 1]; rim[i] = C["rimUpAtJawOpenM"][tier] * a[i] * (1.0 if t <= C["rimFullToM"] else 1 - ss((t - C["rimFullToM"]) / (C["rimEndM"] - C["rimFullToM"])))
    return slide, rim


def one(src, dst, tier):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in G["nodes"] if n.get("name") == "head"][0]; mesh = G["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"])
    def lst(nm):
        ac = G["accessors"][pr["targets"][names.index(nm)]["POSITION"]]; assert "sparse" in ac and "bufferView" not in ac, "%s's moves are not a sparse list: not this tool's to change" % nm
        sp = ac["sparse"]; bi = G["bufferViews"][sp["indices"]["bufferView"]]; bv = G["bufferViews"][sp["values"]["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int); return ix, o
    g = LT.load(src); e = FG.eyes(src); n = len(g["P"]); slide, rim = fields(g, tier); before = FG.read(g, e, LAUGH); left = []
    def add(nm, pts, dy):
        ixs, o = lst(nm); slot = np.full(n, -1); slot[ixs] = np.arange(len(ixs)); val = np.frombuffer(bytes(raw), "<f4", len(ixs) * 3, o).reshape(-1, 3).copy(); ok = slot[pts] >= 0
        for p in pts[~ok]: left.append({"point": int(p), "list": nm})
        val[slot[pts[ok]], 1] += dy[ok].astype("<f4"); raw[o:o + val.nbytes] = val.astype("<f4").tobytes()
    sp = np.nonzero(slide > 0)[0]; rp = np.nonzero(rim > 0)[0]
    for nm in C["into"]: add(nm, sp, -slide[sp] / len(C["into"]))
    if len(rp): add("jawOpen", rp, rim[rp])
    open(dst, "wb").write(bytes(raw)); g2 = LT.load(dst); P = g["P"]
    box = lambda p: None if len(p) == 0 else {"xMm": [round(float(P[p, 0].min()) * 1000, 1), round(float(P[p, 0].max()) * 1000, 1)], "yMm": [round(float(P[p, 1].min()) * 1000, 1), round(float(P[p, 1].max()) * 1000, 1)]}
    changed = sorted(nm for nm in g["T"] if not np.array_equal(np.asarray(g["T"][nm], "<f4"), np.asarray(g2["T"][nm], "<f4")))
    return {"theSlide": {"points": len(sp), "greatestMm": round(float(slide.max()) * 1000, 3), "restBox": box(sp)}, "theRim": {"points": len(rp), "greatestAtJawOpen1Mm": round(float(rim.max()) * 1000, 3), "restBox": box(rp)}, "left": left,
            "shapesWhoseMovesChanged": changed, "restPlacesMoved": int((np.asarray(g["P"], "<f4") != np.asarray(g2["P"], "<f4")).any(1).sum()), "theFacesReaderAtTheLaughBefore": before, "theFacesReaderAtTheLaughAfter": FG.read(g2, e, LAUGH),
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    out = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "step": dict(C)}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t), t)
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "what"}))
    sys.exit(1 if out["film"]["left"] or out["rough"]["left"] else 0)
