#!/usr/bin/env python3
"""python3 pipeline/look/bench/hands_pass30/inside3/inside3_measure.py <folder of stills before> <folder of stills after>
The tube's third way (B1012): each still before the trial beside the still at the trial's commit, both drawn on a scratch
merge with the heads' branch. Reads the PNG stills' own pixels, writes inside3_measure.json, a JPEG (quality 90) of every
still with its record (the PNG's sha256 added) and a 3x pair of each box (JPEG, looked at, not measured)."""
import hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
BEFORE, AFTER = sys.argv[1], sys.argv[2]
names = sorted(f[:-4] for f in os.listdir(AFTER) if f.endswith(".png") and os.path.exists(os.path.join(BEFORE, f)))
def cloth(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (b > r + 4) & (r + g + b < 200)
def smooth(lum):
    ker = np.ones(9) / 9
    sm = np.array([np.convolve(r, ker, mode="same") for r in lum])
    return np.array([np.convolve(c, ker, mode="same") for c in sm.T]).T
def keep(folder, name, tag):
    """the still as a JPEG beside its record, the PNG's sha256 written into the record"""
    src = os.path.join(folder, name + ".png")
    sha = hashlib.sha256(open(src, "rb").read()).hexdigest()
    dst = f"{name}_{tag}.jpg"
    Image.open(src).convert("RGB").save(os.path.join(HERE, dst), quality=90)
    rec = json.load(open(src + ".record.json"))
    rec["pngSha256"] = sha
    # the still's tool on the heads' tree writes the commit short: the full name and its two parents, read from the tree it was drawn in
    try:
        full = subprocess.run(["git", "-C", folder, "rev-list", "--parents", "-n", "1", str(rec.get("commit", "")).split("+")[0]], capture_output=True, text=True).stdout.split()
        if full:
            rec["commitFull"] = full[0]
            if len(full) == 3: rec["scratchMerge"] = {"never pushed": True, "the hands' commit": full[1], "the heads' branch (origin agent/tripo-heads-in-game)": full[2]}
    except Exception: pass
    rec["jpeg"] = "this file is the PNG still saved as JPEG at quality 90; the numbers in inside3_measure.json are read from the PNG"
    json.dump(rec, open(os.path.join(HERE, dst + ".record.json"), "w"), indent=1)
    return dst, sha, rec
out = {"what": "each still before the trial against the still at the trial's commit, read from the PNG stills' own pixels",
       "cloth": "the sleeve's dark blue: blue more than 4 over red, and r+g+b under 200",
       "rows": {}}
for name in names:
    fb, sb, rb = keep(BEFORE, name, "before"); fa, sa, ra = keep(AFTER, name, "after")
    A = np.asarray(Image.open(os.path.join(BEFORE, name + ".png")).convert("RGB")).astype(int)
    B = np.asarray(Image.open(os.path.join(AFTER, name + ".png")).convert("RGB")).astype(int)
    d = np.abs(A - B).max(axis=2)
    ys, xs = np.nonzero(d > 24)
    dbox = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None
    h, w = d.shape
    x0, y0, x1, y1 = dbox if dbox else (w // 2 - 150, h // 2 - 150, w // 2 + 150, h // 2 + 150)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    s = min(max(300, x1 - x0, y1 - y0), h)
    x0 = max(0, min(w - s, cx - s // 2)); y0 = max(0, min(h - s, cy - s // 2))
    box = (x0, y0, x0 + s, y0 + s)
    bx = (slice(box[1], box[3]), slice(box[0], box[2]))
    ca, cb = cloth(A), cloth(B)
    dark = lambda a: int((cloth(a) & (a.sum(axis=2) < 30)).sum())
    row = {
        "before": fb, "before_png_sha256": sb, "before_commit": rb.get("commitFull", rb.get("commit")), "after": fa, "after_png_sha256": sa, "after_commit": ra.get("commitFull", ra.get("commit")),
        "seed": ra.get("seed"), "frame": ra.get("frame"), "tier": ra.get("tier"), "size": [int(w), int(h)],
        "draws_a_sample": {"before": rb.get("stats", {}).get("perSample", {}).get("calls"), "after": ra.get("stats", {}).get("perSample", {}).get("calls")},
        "triangles_a_sample": {"before": rb.get("stats", {}).get("perSample", {}).get("triangles"), "after": ra.get("stats", {}).get("perSample", {}).get("triangles")},
        "draw_seconds": {"before": rb.get("drawSeconds"), "after": ra.get("drawSeconds")},
        "px_differing_over_24": int((d > 24).sum()), "px_differing_at_all": int((d > 0).sum()),
        "px_differing_over_24_outside_the_pair_box": int((d > 24).sum() - (d[bx] > 24).sum()),
        "box_of_the_differing": dbox, "pair_box": list(box),
        "cloth_px": {"before": int(ca.sum()), "after": int(cb.sum())},
        "cloth_px_in_the_pair_box": {"before": int(ca[bx].sum()), "after": int(cb[bx].sum()), "of": int(s * s)},
        "cloth_px_darker_than_30_in_r_plus_g_plus_b": {"before": dark(A), "after": dark(B)},
    }
    # the room seen where cloth was: pixels brighter or darker after by over 60 in r+g+b, and in the pair box the
    # strongest upright and level step over 10 px after a 9x9 smoothing (a single dot of the thinning is no step),
    # with the same place before
    ch = B.sum(axis=2) - A.sum(axis=2)
    row["px_brighter_after_by_over_60"] = int((ch > 60).sum()); row["px_darker_after_by_over_60"] = int((ch < -60).sum())
    row["cloth_before_and_not_cloth_after"] = int((ca & ~cb).sum()); row["cloth_after_and_not_cloth_before"] = int((cb & ~ca).sum())
    # the cloth in the pair box in pieces (4-joined): the largest is the arm, the rest lie apart from it in the room
    def pieces(mask):
        from scipy import ndimage
        lab, n = ndimage.label(mask)
        if n == 0: return {"pieces": 0, "px_apart_from_the_largest": 0, "pieces_apart_of_20_px_or_more": 0}
        sizes = np.sort(np.bincount(lab.ravel())[1:])[::-1]
        return {"pieces": int(n), "px_apart_from_the_largest": int(sizes[1:].sum()), "pieces_apart_of_20_px_or_more": int((sizes[1:] >= 20).sum())}
    row["cloth_in_the_pair_box_in_pieces"] = {"before": pieces(ca[bx]), "after": pieces(cb[bx])}
    smA, smB = smooth(A[bx].sum(axis=2).astype(float)), smooth(B[bx].sum(axis=2).astype(float))
    for way, f in (("upright", lambda m: np.abs(m[:, 10:] - m[:, :-10])), ("level", lambda m: np.abs(m[10:, :] - m[:-10, :]))):
        sa_, sb_ = f(smA), f(smB)
        # only where the two stills differ: a step that is in both is the room's own
        near = smooth((d[bx] > 24).astype(float)) > 0.05
        near = near[:, 5:-5] if way == "upright" else near[5:-5, :]
        sb_m = np.where(near, sb_, 0)
        j = np.unravel_index(np.argmax(sb_m), sb_m.shape)
        at = [int(box[0] + j[1] + (5 if way == "upright" else 0)), int(box[1] + j[0] + (0 if way == "upright" else 5))]
        row[f"strongest_{way}_step_over_10_px_where_the_stills_differ"] = {"at": at, "after": round(float(sb_[j]), 1), "the_same_place_before": round(float(sa_[j]), 1),
                                                                  "the_strongest_before_there": round(float(np.where(near, sa_, 0).max()), 1)}
    k = 3 if s <= 400 else 2
    pa = Image.fromarray(A[bx].astype("uint8")).resize((s * k, s * k), Image.NEAREST)
    pb = Image.fromarray(B[bx].astype("uint8")).resize(pa.size, Image.NEAREST)
    sheet = Image.new("RGB", (pa.size[0] * 2 + 12, pa.size[1]), (128, 128, 128))
    sheet.paste(pa, (0, 0)); sheet.paste(pb, (pa.size[0] + 12, 0))
    sheet.save(os.path.join(HERE, f"pair_{name}_x{k}.jpg"), quality=90)
    row["pair"] = f"pair_{name}_x{k}.jpg"
    out["rows"][name] = row
    print(name, "differing", row["px_differing_over_24"], "box", dbox, "cloth", row["cloth_px"], "draws", row["draws_a_sample"],
          "pieces", row["cloth_in_the_pair_box_in_pieces"], "up", row["strongest_upright_step_over_10_px_where_the_stills_differ"], "level", row["strongest_level_step_over_10_px_where_the_stills_differ"])
json.dump(out, open(os.path.join(HERE, "inside3_measure.json"), "w"), indent=1)
