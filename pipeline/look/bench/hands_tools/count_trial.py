#!/usr/bin/env python3
"""
THE ROUGH HANDS' TRIANGLE COUNT, tried at a row of counts and read at the player's own eye.

  python3 pipeline/look/bench/hands_tools/count_trial.py --raw out/work/hands_passNN --out pipeline/look/bench/hands_passNN/counts

--raw holds one folder a count (count_<name>), each made by run_views.ts --only near --mask 1 --handsDir <that count's
files>, and count_film: the film tier's files drawn the same way (the outline the counts are read against).

For each near-the-eye view and each count it reads, from the flat-colour frames, how far the hands' outline stands
from the film files' outline (pixels of the frame and millimetres at the hand), and it writes:
  pair_<view>_<triangles>.png   the count (left) beside the film files (right), the frame's own pixels, no words
                                (<triangles>: the clay of both hands)
  zoom_<view>_<triangles>.png   the same pair, a part of the outline, each pixel drawn 3 x 3, no words
  blind_<view>.png              every count's zoom, shuffled, lettered; key.json says which letter is which
  counts.json                   the numbers
  beside_<view>.png, beside_zoom_<view>.png   with --beside count_a,count_b: the first count (left) beside the
                                second (right), the frame's own pixels and a part of the outline 3 x 3, no words

A count's files may be the parts apart (the clay is the mesh <side>_hand_clay_mesh) or the one-mesh hand (the clay is
the triangles of <side>_hand_mesh whose vertices say part 0 in _PART; that file's other mesh, <side>_hand_shadow_mesh,
is what the lamp's shadow pass draws, so a file's whole count is both passes').
"""
import argparse, json, os, random, struct, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ap = argparse.ArgumentParser()
ap.add_argument("--raw", required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--tier", default="rough")
ap.add_argument("--views", default="near_glass,near_open,near_raised")
ap.add_argument("--nearM", type=float, default=0.3)
ap.add_argument("--seed", type=int, default=1987)
ap.add_argument("--beside", default="")
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
VIEWS = A.views.split(",")

def glb_tris(path):
    """Triangles of each mesh of a .glb, by the mesh's name."""
    with open(path, "rb") as f:
        f.read(12)
        n, _ = struct.unpack("<II", f.read(8))
        j = json.loads(f.read(n))
    out = {}
    for m in j["meshes"]:
        t = 0
        for p in m["primitives"]:
            t += j["accessors"][p["indices"]]["count"] // 3 if "indices" in p else j["accessors"][p["attributes"]["POSITION"]]["count"] // 3
        out[m["name"]] = t
    return out

def mask_of(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.int32)
    return (a[..., 0] > 180) & (a[..., 2] > 180) & (a[..., 1] < 120)

def clay_side(rec, shape, beyond_m=0.015):
    """
    The part of the frame where a hand's clay is and its sleeve is not: for each hand, the pixels on the fingers' side
    of a line across the wrist (`beyond_m` past the wrist's joint, toward the knuckles), nearer that wrist than any
    other hand's. The sleeve is the same mesh at every count, so the count is read on the clay's outline alone.
    """
    cam = rec["camera"]
    eye = np.array(cam["place"], float); f = np.array(cam["aim"], float) - eye; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    H, W = shape
    fl = (H / 2) / np.tan(np.radians(cam["fov"]) / 2)
    def px(p):
        v = np.array(p, float) - eye
        return np.array([W / 2 + fl * (v @ r) / (v @ f), H / 2 - fl * (v @ u) / (v @ f)]), fl / (v @ f)
    yy, xx = np.mgrid[0:H, 0:W]
    keep = np.zeros(shape, bool); best = np.full(shape, np.inf); owner = np.full(shape, -1)
    sides = []
    for i, h in enumerate(rec["hands"]):
        w, scale = px(h["joints"]["wrist"]); k, _ = px(h["joints"]["middle-finger-phalanx-proximal"])
        d = (k - w) / (np.linalg.norm(k - w) + 1e-9)
        along = (xx - w[0]) * d[0] + (yy - w[1]) * d[1]
        dist = np.hypot(xx - w[0], yy - w[1])
        sides.append(along > beyond_m * scale)
        closer = dist < best
        best[closer] = dist[closer]; owner[closer] = i
    own = np.zeros(shape, bool)
    for i, sd in enumerate(sides):
        mine = sd & (owner == i)
        keep |= mine
        # 10 px in from the cut across the wrist and from the line where two hands meet: neither is the clay's outline
        own |= ndimage.binary_erosion(mine, iterations=10)
    return keep, own

def edge(m):
    return m & ~ndimage.binary_erosion(m, border_value=1)

def inside_frame(m, pad=3):
    """Outline pixels that are not the frame's own border (where the sleeve leaves the picture)."""
    e = edge(m)
    e[:pad, :] = False; e[-pad:, :] = False; e[:, :pad] = False; e[:, -pad:] = False
    return e

def clay_edges(path, side):
    """The clay's triangles: how many, and how long their edges are (mm): the mean and the 95th percentile."""
    with open(path, "rb") as f:
        f.read(12)
        n, _ = struct.unpack("<II", f.read(8)); j = json.loads(f.read(n))
        n2, _ = struct.unpack("<II", f.read(8)); b = f.read(n2)
    apart = [m for m in j["meshes"] if m["name"] == f"{side}_hand_clay_mesh"]
    m = (apart or [m for m in j["meshes"] if m["name"] == f"{side}_hand_mesh"])[0]["primitives"][0]
    def acc(i, dt, ncomp):
        a = j["accessors"][i]; bv = j["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        stride = bv.get("byteStride", 0)
        if stride and stride != np.dtype(dt).itemsize * ncomp:
            raw = np.frombuffer(b, np.uint8, count=stride * (a["count"] - 1) + np.dtype(dt).itemsize * ncomp, offset=off)
            idx = (np.arange(a["count"])[:, None] * stride + np.arange(np.dtype(dt).itemsize * ncomp)[None, :]).ravel()
            return np.frombuffer(raw[idx].tobytes(), dt).reshape(-1, ncomp)
        return np.frombuffer(b, dt, count=a["count"] * ncomp, offset=off).reshape(-1, ncomp)
    P = acc(m["attributes"]["POSITION"], "<f4", 3).astype(np.float64)
    ia = j["accessors"][m["indices"]]
    I = acc(m["indices"], {5123: "<u2", 5125: "<u4", 5121: "u1"}[ia["componentType"]], 1).reshape(-1, 3).astype(np.int64)
    if not apart:
        part = np.rint(acc(m["attributes"]["_PART"], "<f4", 1).ravel()).astype(np.int64)
        I = I[(part[I] == 0).all(axis=1)]
    L = np.concatenate([np.linalg.norm(P[I[:, a]] - P[I[:, c]], axis=1) for a, c in ((0, 1), (1, 2), (2, 0))]) * 1000.0
    return {"triangles": int(len(I)), "meanMm": round(float(L.mean()), 2), "p95Mm": round(float(np.percentile(L, 95)), 2)}

dirs = sorted(d for d in os.listdir(A.raw) if d.startswith("count_") and os.path.exists(os.path.join(A.raw, d, f"summary_{A.tier}.json")))
if "count_film" not in dirs: sys.exit("no count_film folder: the outline to read against")
rows = []
for d in dirs:
    summ = json.load(open(os.path.join(A.raw, d, f"summary_{A.tier}.json")))
    hd = summ["handsDir"]
    tris = {}
    for side in ("left", "right"):
        tris[side] = glb_tris(os.path.join(hd, f"{side}-hand.{A.tier}.glb"))
    rows.append({"dir": d, "handsDir": hd, "commit": summ["commit"], "left": sum(tris["left"].values()), "right": sum(tris["right"].values()),
                 "leftClay": clay_edges(os.path.join(hd, f"left-hand.{A.tier}.glb"), "left")["triangles"], "perMesh": tris, "views": {},
                 "rightClayEdges": clay_edges(os.path.join(hd, f"right-hand.{A.tier}.glb"), "right"),
                 "frameDraws": {v: summ["shots"][v]["calls"] for v in VIEWS if v in summ["shots"]}, "frameTriangles": {v: summ["shots"][v]["triangles"] for v in VIEWS if v in summ["shots"]}})
for r in rows: r["rightClay"] = r["rightClayEdges"]["triangles"]
rows.sort(key=lambda r: -(r["leftClay"] + r["rightClay"]))
ref = [r for r in rows if r["dir"] == "count_film"][0]

rec0 = json.load(open(os.path.join(A.raw, "count_film", f"{VIEWS[0]}_{A.tier}.png.record.json")))
fov = rec0["camera"]["fov"]
any_frame = Image.open(os.path.join(A.raw, "count_film", f"{VIEWS[0]}_{A.tier}.png"))
Wf, Hf = any_frame.size
mm_per_px = 2 * A.nearM * np.tan(np.radians(fov) / 2) / Hf * 1000.0
px_per_deg = Hf / fov

# where to zoom in each view: a 300 x 220 window of the frame, set on the part of the film outline with the most curve
def zoom_box(m, w=300, h=220):
    e = inside_frame(m)
    ys, xs = np.nonzero(e)
    if len(xs) == 0: return (0, 0, w, h)
    best, box = -1, None
    # the window holding the most outline pixels: the fingers, where the outline is longest for its area
    acc = ndimage.uniform_filter(e.astype(np.float32), size=(h, w), mode="constant")
    cy, cx = np.unravel_index(np.argmax(acc), acc.shape)
    x0 = int(np.clip(cx - w // 2, 0, m.shape[1] - w)); y0 = int(np.clip(cy - h // 2, 0, m.shape[0] - h))
    return (x0, y0, x0 + w, y0 + h)

def pair_box(m, pad=40):
    ys, xs = np.nonzero(m)
    x0, x1, y0, y1 = max(0, xs.min() - pad), min(m.shape[1], xs.max() + pad), max(0, ys.min() - pad), min(m.shape[0], ys.max() + pad)
    # no wider than 1340 so that two lie side by side at the frame's own pixels
    if x1 - x0 > 1340:
        e = inside_frame(m); exs = np.nonzero(e)[1]
        cx = int(np.median(exs)); x0 = int(np.clip(cx - 670, 0, m.shape[1] - 1340)); x1 = x0 + 1340
    return (int(x0), int(y0), int(x1), int(y1))

rng = random.Random(A.seed)
key = {}
for v in VIEWS:
    mref_all = mask_of(os.path.join(A.raw, "count_film", f"{v}_{A.tier}.mask.png"))
    clay, own = clay_side(json.load(open(os.path.join(A.raw, "count_film", f"{v}_{A.tier}.png.record.json"))), mref_all.shape)
    mref = mref_all & clay
    dist_ref = ndimage.distance_transform_edt(~(inside_frame(mref) & own))
    zb, pb = zoom_box(mref & own), pair_box(mref_all)
    fref = Image.open(os.path.join(A.raw, "count_film", f"{v}_{A.tier}.png")).convert("RGB")
    zooms = []
    for r in rows:
        mp = os.path.join(A.raw, r["dir"], f"{v}_{A.tier}.mask.png")
        if not os.path.exists(mp): continue
        m = mask_of(mp) & clay
        e = inside_frame(m) & own
        dev = dist_ref[e]
        dist_m = ndimage.distance_transform_edt(~e)
        dev_back = dist_m[inside_frame(mref) & own]
        both = np.concatenate([dev, dev_back])
        r["views"][v] = {
            "handPixels": int(m.sum()),
            "pixelsNotShared": int((m ^ mref).sum()),
            "outlineOffPx": {"mean": round(float(both.mean()), 3), "p95": round(float(np.percentile(both, 95)), 2), "p99": round(float(np.percentile(both, 99)), 2), "max": round(float(both.max()), 2)},
            "outlineOffMm": {"p95": round(float(np.percentile(both, 95)) * mm_per_px, 2), "p99": round(float(np.percentile(both, 99)) * mm_per_px, 2), "max": round(float(both.max()) * mm_per_px, 2)},
        }
        f = Image.open(os.path.join(A.raw, r["dir"], f"{v}_{A.tier}.png")).convert("RGB")
        name = f"{r['leftClay'] + r['rightClay']}"
        if r["dir"] != "count_film":
            a, b = f.crop(pb), fref.crop(pb)
            sheet = Image.new("RGB", (a.width * 2 + 12, a.height), (24, 24, 24)); sheet.paste(a, (0, 0)); sheet.paste(b, (a.width + 12, 0))
            sheet.save(os.path.join(A.out, f"pair_{v}_{name}.png"))
            za, zr = f.crop(zb).resize(((zb[2] - zb[0]) * 3, (zb[3] - zb[1]) * 3), Image.NEAREST), fref.crop(zb).resize(((zb[2] - zb[0]) * 3, (zb[3] - zb[1]) * 3), Image.NEAREST)
            zs = Image.new("RGB", (za.width * 2 + 12, za.height), (24, 24, 24)); zs.paste(za, (0, 0)); zs.paste(zr, (za.width + 12, 0))
            zs.save(os.path.join(A.out, f"zoom_{v}_{name}.png"))
        zooms.append((r["dir"], f.crop(zb).resize(((zb[2] - zb[0]) * 2, (zb[3] - zb[1]) * 2), Image.NEAREST)))
    if A.beside:
        da, db = A.beside.split(",")
        fa, fb = (Image.open(os.path.join(A.raw, d, f"{v}_{A.tier}.png")).convert("RGB") for d in (da, db))
        a, b = fa.crop(pb), fb.crop(pb)
        sheet = Image.new("RGB", (a.width * 2 + 12, a.height), (24, 24, 24)); sheet.paste(a, (0, 0)); sheet.paste(b, (a.width + 12, 0))
        sheet.save(os.path.join(A.out, f"beside_{v}.png"))
        za, zr = (f.crop(zb).resize(((zb[2] - zb[0]) * 3, (zb[3] - zb[1]) * 3), Image.NEAREST) for f in (fa, fb))
        zs = Image.new("RGB", (za.width * 2 + 12, za.height), (24, 24, 24)); zs.paste(za, (0, 0)); zs.paste(zr, (za.width + 12, 0))
        zs.save(os.path.join(A.out, f"beside_zoom_{v}.png"))
    # the blind row: every count's zoom, shuffled, lettered
    order = list(range(len(zooms))); rng.shuffle(order)
    cols = 4; rws = (len(zooms) + cols - 1) // cols
    zw, zh = zooms[0][1].size
    blind = Image.new("RGB", (cols * (zw + 10) + 10, rws * (zh + 44) + 10), (24, 24, 24))
    dr = ImageDraw.Draw(blind)
    key[v] = {}
    for slot, i in enumerate(order):
        letter = "ABCDEFGHIJKL"[slot]
        x, y = 10 + (slot % cols) * (zw + 10), 10 + (slot // cols) * (zh + 44)
        blind.paste(zooms[i][1], (x, y + 34)); dr.text((x + 4, y + 8), letter, fill=(235, 235, 235))
        rr = [r for r in rows if r["dir"] == zooms[i][0]][0]
        key[v][letter] = {"dir": zooms[i][0], "trianglesBothHands": rr["left"] + rr["right"]}
    blind.save(os.path.join(A.out, f"blind_{v}.png"))

out = {"what": "the rough hands at a row of triangle counts, read at the player's eye against the film files' outline",
       "frame": [Wf, Hf], "seatFovDegrees": fov, "pixelsPerDegree": round(px_per_deg, 2), "nearM": A.nearM, "mmPerPixelAtTheHand": round(float(mm_per_px), 4),
       "against": ref["dir"], "counts": rows}
json.dump(out, open(os.path.join(A.out, "counts.json"), "w"), indent=2); open(os.path.join(A.out, "counts.json"), "a").write("\n")
json.dump(key, open(os.path.join(A.out, "key.json"), "w"), indent=2); open(os.path.join(A.out, "key.json"), "a").write("\n")
# A fingertip's outline is an arc of about 8 mm radius. A clay edge of e mm turns the outline e / 8 radians at each
# of its ends, and is e / mmPerPixel pixels long: the corner a facet shows, and how far apart the corners are.
TIP_R_MM = 8.0
for r in rows:
    e = r["rightClayEdges"]["meanMm"]
    r["fingertipFacet"] = {"edgePx": round(e / mm_per_px, 1), "turnDegrees": round(float(np.degrees(e / TIP_R_MM)), 1), "sagittaPx": round((e * e / (8 * TIP_R_MM)) / mm_per_px, 2)}
json.dump(out, open(os.path.join(A.out, "counts.json"), "w"), indent=2); open(os.path.join(A.out, "counts.json"), "a").write("\n")
print(f"{'files':>12} {'both':>7} {'clay/hand':>9} {'edge mm':>7} {'edge px':>7} {'turn deg':>8} | " + " | ".join(f"{v}: off mean / p99 / max px, max mm" for v in VIEWS))
for r in rows:
    print(f"{r['dir']:>12} {r['left'] + r['right']:>7} {r['rightClay']:>9} {r['rightClayEdges']['meanMm']:>7} {r['fingertipFacet']['edgePx']:>7} {r['fingertipFacet']['turnDegrees']:>8} | " + " | ".join(
        (f"{r['views'][v]['outlineOffPx']['mean']:>6} {r['views'][v]['outlineOffPx']['p99']:>5} {r['views'][v]['outlineOffPx']['max']:>5} {r['views'][v]['outlineOffMm']['max']:>5}" if v in r["views"] else "-") for v in VIEWS))
