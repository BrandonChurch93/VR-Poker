#!/usr/bin/env python3
"""lid_steps.py <folder with a pair> <his file> <out json> <commit> <changes> [<overlay folder>]

The files-only row of the upper lid's skin over the opening (lead's B2578 (3), third: the lid's ragged edge): where his
surface runs unbroken from the lid's rim up into the fold under the brow, a head's may not stand in a step. lid_steps.json
says what is read and holds the proposed bar; the lenses are disc_shown.json's. Reads the two head files and his file
itself where it lies, at rest with no look and no shape; nothing is drawn, his file is not written and not copied into
the tree. Ends 1 where a bound reading stands over its bar.
"""
import hashlib, json, os, struct, subprocess, sys
import numpy as np
from scipy.ndimage import uniform_filter1d, minimum_filter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "lid_steps.json"))); DS = json.load(open(os.path.join(here, "disc_shown.json"))); K = json.load(open(os.path.join(here, "tripo.json")))
folder, src, out, commit, changes = sys.argv[1:6]; over = sys.argv[6] if len(sys.argv) > 6 else None; PX = DS["px"]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def px_of(P, lens):
    HC = np.array(lens["headToClip"], float).reshape(4, 4); q = np.hstack([P, np.ones((len(P), 1))]) @ HC.T
    return (q[:, 0] / q[:, 3] + 1) / 2 * PX, (1 - q[:, 1] / q[:, 3]) / 2 * PX, np.linalg.norm(P - np.array(lens["lensInTheHeadsAxes"], float), axis=1)


def laid(P, T, lens, box, far):
    """places every placeEveryM over the triangles that reach the box of px and have a corner nearer the lens than far: (x, y, distance)"""
    x, y, dd = px_of(P, lens); m = 60
    inb = (x > box[0] - m) & (x < box[2] + m) & (y > box[1] - m) & (y < box[3] + m); ti = np.nonzero(inb[T].any(1) & (dd[T].min(1) < far))[0]
    if not len(ti):
        return np.zeros(0), np.zeros(0), np.zeros(0)
    A, B, D = P[T[ti, 0]], P[T[ti, 1]], P[T[ti, 2]]
    kk = np.clip(np.ceil(np.maximum.reduce([np.linalg.norm(B - A, axis=1), np.linalg.norm(D - B, axis=1), np.linalg.norm(A - D, axis=1)]) / C["placeEveryM"]), 1, 400).astype(int)
    S = []
    for k in np.unique(kk):
        mk = kk == k; t = T[ti[mk]]; a_, b_ = np.meshgrid(np.arange(k + 1), np.arange(k + 1), indexing="ij"); ok = a_ + b_ <= k; a_ = a_[ok] / k; b_ = b_[ok] / k
        S.append(np.einsum("pc,tcd->tpd", np.stack([1 - a_ - b_, a_, b_], 1), P[t]).reshape(-1, 3))
    return px_of(np.vstack(S), lens)


def nearest(layers, box):
    """per px of the box: the label and the distance of the place nearest the lens; layers: (x, y, distance, label)"""
    w = box[2] - box[0]; h = box[3] - box[1]; X = np.concatenate([l[0] for l in layers]); Y = np.concatenate([l[1] for l in layers]); Dd = np.concatenate([l[2] for l in layers]); L = np.concatenate([np.full(len(l[0]), l[3]) for l in layers])
    xi = np.floor(X).astype(np.int64) - box[0]; yi = np.floor(Y).astype(np.int64) - box[1]; ok = (xi >= 0) & (xi < w) & (yi >= 0) & (yi < h); idx = np.nonzero(ok)[0]
    flat = yi[idx] * w + xi[idx]; o = np.lexsort((Dd[idx], flat)); flat = flat[o]; idx = idx[o]; first = np.ones(len(flat), bool); first[1:] = flat[1:] != flat[:-1]
    lab = np.zeros(w * h, np.int64); dist = np.full(w * h, np.inf); lab[flat[first]] = L[idx[first]]; dist[flat[first]] = Dd[idx[first]]
    lab = lab.reshape(h, w); dist = dist.reshape(h, w); hole = ~np.isfinite(dist); dist[hole] = minimum_filter(dist, 3)[hole]          # a px no place fell in takes the nearest of the px round it
    return lab, dist


def band_of(lab):
    """the px of skin from bandFromPx to bandToPx over the top of the opening, column by column; and the opening's top row per column"""
    h, w = lab.shape; band = np.zeros((h, w), bool); top = np.full(w, -1)
    for x in range(w):
        o = np.nonzero(lab[:, x] == EYE)[0]
        if len(o):
            t = int(o.min()); top[x] = t; band[max(1, t - C["bandToPx"]):max(1, t - C["bandFromPx"]), x] = True
    return band & (lab == SKIN), top


def read(lab, dist):
    """the steps: px of the band whose neighbour above or beside stands stepM or more nearer or farther; the crease: per column the px of the band that
    stands deepest behind both the lid under it and the brow over it"""
    band, top = band_of(lab); dist = np.where(np.isfinite(dist), dist, np.nan); dv = np.abs(dist - np.roll(dist, 1, axis=0)); dh = np.abs(dist - np.roll(dist, 1, axis=1)); ok = band & np.isfinite(dv) & np.isfinite(dh) & np.roll(band, 1, axis=0) & np.roll(band, 1, axis=1)
    st = ok & ((dv >= C["stepM"]) | (dh >= C["stepM"])); big = np.where(ok, np.fmax(dv, dh), 0)
    xs = []; up = []; deep = []
    for x in np.nonzero(band.any(0))[0]:
        r = np.nonzero(band[:, x])[0]
        if len(r) < C["leastBandPx"] or r[-1] - r[0] + 1 != len(r):
            continue
        col = dist[r, x]; d = np.minimum(col - np.minimum.accumulate(col[::-1])[::-1], col - np.minimum.accumulate(col)); k = int(np.argmax(d)); xs.append(x); up.append(top[x] - r[k]); deep.append(d[k])
    e = {"bandPx": int(ok.sum()), "stepPx": int(st.sum()), "columnsWithAStep": int(st.any(0).sum()), "largestStepMm": round(float(big.max()) * 1000, 2), "crease": None}
    if len(xs) >= C["leastColumns"]:
        n = len(xs); y = np.array(up, float)[n // 10:n - n // 10]; dp = np.array(deep)[n // 10:n - n // 10] * 1000
        e["crease"] = {"columns": int(len(y)), "overTheOpeningsTopPx": float(np.median(y)), "deepMm": round(float(np.median(dp)), 2), "rmsAboutItsOwnMeanPx": round(float(np.sqrt(((y - uniform_filter1d(y, C["smoothPx"], mode="nearest")) ** 2).mean())), 2),
                       "stepsOf2PxOrMore": int((np.abs(np.diff(y)) >= 2).sum())}
    return e, st


def glb(p):
    f = open(p, "rb"); f.read(12); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8); off = f.tell(); f.close()
    return J, np.memmap(p, dtype=np.uint8, mode="r", offset=off)


assert sha(src) == K["sha256"], "not the file Brandon sent"
J, mm = glb(src)


def acc0(i, dt, n):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(mm[o:o + a["count"] * n * np.dtype(dt).itemsize].tobytes(), dtype=dt).reshape(-1, n)


pr0 = J["meshes"][0]["primitives"][0]; F = K["frame"]; s_ = F["metresAUnit"]; origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s_])
P0 = (acc0(pr0["attributes"]["POSITION"], "<f4", 3).astype(np.float64) - origin) * s_; I0 = acc0(pr0["indices"], "<u4", 1).reshape(-1, 3).astype(np.int64)
kind_t = np.load(os.path.join(here, K["fit"]["kinds"]["file"]))["kind"]; assert len(kind_t) == len(I0), "the kinds are not this file's triangles"
HIS_SKIN = I0[kind_t != 5]; HIS_EYE = I0[kind_t == 5]
EYE, SKIN = 1, 2
rows = {}; not_met = []; blobs = {}; his_cache = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); h = g["head"]; P = h["P"]; T = h["T"]
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip(); rows[tier] = {}
    for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
        b = g[nm]; c = np.array(b["node"]["translation"], float); BP = b["P"] @ quat(b["node"].get("rotation", [0, 0, 0, 1])).T + c; BT = b["T"]; rows[tier][side] = {}
        for tick, lens in DS["lenses"].items():
            bx, by, bd = px_of(c[None], lens); box = [int(bx[0]) - C["boxPx"][0], int(by[0]) - C["boxPx"][1], int(bx[0]) + C["boxPx"][2], int(by[0]) + C["boxPx"][3]]; far = float(bd[0]) + C["farBeyondTheBallM"]
            if (side, tick) not in his_cache:
                his_cache[(side, tick)] = nearest([laid(P0, HIS_SKIN, lens, box, far) + (SKIN,), laid(P0, HIS_EYE, lens, box, far) + (EYE,)], box)
            hl, hd = his_cache[(side, tick)]; ml, md = nearest([laid(P, T, lens, box, far) + (SKIN,), laid(BP, BT, lens, box, far) + (EYE,)], box)
            (eh, sh), (em, sm) = read(hl, hd), read(ml, md); bound = eh["columnsWithAStep"] <= C["hisOwnColumnsAtMostToBind"]; bar = eh["columnsWithAStep"] + C["bar"]["columnsOverHis"]
            barStep = round(eh["largestStepMm"] + C["bar"]["largestStepOverHisMm"], 2); barRms = None if not eh["crease"] else round(eh["crease"]["rmsAboutItsOwnMeanPx"] + C["bar"]["creaseRmsOverHisPx"], 2)
            fails = [] if not bound else ([] if em["columnsWithAStep"] <= bar else ["%d columns with a step against %d" % (em["columnsWithAStep"], bar)]) + ([] if em["largestStepMm"] <= barStep else ["largest step %.2f mm against %.2f" % (em["largestStepMm"], barStep)]) + (
                [] if barRms is None else ["no crease read"] if not em["crease"] else [] if em["crease"]["rmsAboutItsOwnMeanPx"] <= barRms else ["the crease's rms about its own mean %.2f px against %.2f" % (em["crease"]["rmsAboutItsOwnMeanPx"], barRms)])
            e = {"tick": int(tick), "look": lens["look"], "his": eh, "thisHeads": em, "bound": bool(bound), "barColumnsWithAStepAtMost": bar if bound else None, "barLargestStepMmAtMost": barStep if bound else None, "barCreaseRmsPxAtMost": barRms if bound else None, "met": (not fails) if bound else None, "notMetIn": fails,
                 "creaseOverHis": None if not (eh["crease"] and em["crease"]) else {"deep": round(em["crease"]["deepMm"] / eh["crease"]["deepMm"], 3), "lowerByPx": eh["crease"]["overTheOpeningsTopPx"] - em["crease"]["overTheOpeningsTopPx"]}}
            rows[tier][side][tick] = e
            not_met += ["%s %s %s: %s" % (tier, side, lens["look"], f_) for f_ in fails]
            if over:
                from PIL import Image
                os.makedirs(over, exist_ok=True)
                for tag, lab, dist, stp in (("his", hl, hd, sh), ("pair." + tier, ml, md, sm)):
                    f = np.where(np.isfinite(dist), dist, np.nan); lo, hi = np.nanmin(f), np.nanmax(f); gimg = np.nan_to_num(255 * (1 - (f - lo) / (hi - lo)), nan=0).astype(np.uint8); a = np.stack([gimg] * 3, -1); a[lab == EYE] = (a[lab == EYE] * 0.5 + np.array([0, 0, 120])).astype(np.uint8)
                    a[stp] = (255, 0, 0)
                    Image.fromarray(a).resize((a.shape[1] * 2, a.shape[0] * 2), Image.NEAREST).save(os.path.join(over, "%s.%s.%s.png" % (tag, tick, side)))
res = {"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False,
       "ran": "python3 -B pipeline/heads/vince/tripo/lid_steps.py <folder with the pair> <Brandon's file> <out json> <commit> <changes>", "brandonsFile": {"sha256": K["sha256"], "inGit": False}, "pair": blobs, "lensesFrom": DS["lensesFrom"],
       "bar": C["bar"], "numbers": {k: C[k] for k in ("placeEveryM", "boxPx", "farBeyondTheBallM", "bandFromPx", "bandToPx", "stepM", "leastBandPx", "leastColumns", "smoothPx", "hisOwnColumnsAtMostToBind")}, "rows": rows,
       "met": not not_met, "notMet": not_met}
json.dump(res, open(out, "w"), indent=1); open(out, "a").write("\n")
for tier in rows:
    for side in rows[tier]:
        for tick, e in rows[tier][side].items():
            print(tier, e["look"], side, "| columns with a step: his", e["his"]["columnsWithAStep"], "this head's", e["thisHeads"]["columnsWithAStep"], "bar", e["barColumnsWithAStepAtMost"], "MET" if e["met"] else ("NOT MET (%s)" % "; ".join(e["notMetIn"]) if e["bound"] else "not bound"),
                  "| largest step mm: his", e["his"]["largestStepMm"], "this head's", e["thisHeads"]["largestStepMm"], "bar", e["barLargestStepMmAtMost"], "| crease rms bar", e["barCreaseRmsPxAtMost"], "| crease: his", e["his"]["crease"], "this head's", e["thisHeads"]["crease"], "over his", e["creaseOverHis"])
print("lid_steps:", "MET" if not not_met else "NOT MET in %d" % len(not_met))
sys.exit(1 if not_met else 0)
