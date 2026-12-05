#!/usr/bin/env python3
"""The lamp's shadow bias, counted (the lead's B522 1). Reads the pictures of bias.mjs.

  python3 pipeline/look/bench/whole_game_join1/biascount.py --dir out/work/whole_game_join1 --tier film|rough

For each of sal, vince, donnie (the 3x stills) and hands: the luma of every point (0.2126 R + 0.7152 G +
0.0722 B of the 8-bit picture) after the bias over before it, as (after + 1) / (before + 1) on the 0 to 255
scale. Counted inside the region: the points darker than 0.95, the points brighter than 1.05, and the
darker points none of whose 8 neighbours is darker too (speckle); the same for the brighter ones. The
region of a man is an ellipse laid by eye over his head on the 3x still (fractions of the frame, below);
it holds the face and a rim of what is behind it. The region of the hands is the lower box named below.
Writes bias_pair_<name>_<tier>.png (before left, after right, the region's box, nothing written on it) and
bias_counts_<tier>.json.
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image

# centre x, centre y, half width, half height, as fractions of the frame
# Set for the three built heads as the join draws them since merge 28d62745 (each holds the whole head, hair and ears).
# Until then Vince and Donnie were stand-in balls: (0.47, 0.45, 0.136, 0.221), (0.505, 0.35, 0.115, 0.255), (0.495, 0.32, 0.102, 0.204).
ELLIPSE = {"sal": (0.47, 0.45, 0.15, 0.27), "vince": (0.475, 0.34, 0.165, 0.345), "donnie": (0.52, 0.40, 0.20, 0.35)}
# the hands: x0, y0, x1, y1 as fractions of the frame
HANDS_BOX = (0.10, 0.30, 0.90, 1.00)

def luma(path):
    a = np.asarray(Image.open(path).convert("RGB"), dtype=np.float64)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]

def lonely(mask):
    """Points of the mask none of whose 8 neighbours is in the mask."""
    p = np.pad(mask, 1)
    n = np.zeros(mask.shape, dtype=np.int32)
    for dy in (0, 1, 2):
        for dx in (0, 1, 2):
            if dy == 1 and dx == 1:
                continue
            n += p[dy:dy + mask.shape[0], dx:dx + mask.shape[1]]
    return mask & (n == 0)

def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()

ap = argparse.ArgumentParser()
ap.add_argument("--dir", required=True)
ap.add_argument("--tier", required=True)
args = ap.parse_args()
out = {"about": "Made by pipeline/look/bench/whole_game_join1/biascount.py. Ratio = (luma after + 1) / (luma before + 1), 8-bit.", "tier": args.tier, "regions": {}}
for name in ("sal", "vince", "donnie", "hands"):
    stem = f"{name}_3x" if name != "hands" else "hands"
    fb = os.path.join(args.dir, f"bias_before_{stem}_{args.tier}.png")
    fa = os.path.join(args.dir, f"bias_after_{stem}_{args.tier}.png")
    if not (os.path.isfile(fb) and os.path.isfile(fa)):
        print(name, "not drawn: left out")
        continue
    b, a = luma(fb), luma(fa)
    h, w = b.shape
    yy, xx = np.mgrid[0:h, 0:w]
    if name == "hands":
        x0, y0, x1, y1 = HANDS_BOX
        region = (xx >= x0 * w) & (xx < x1 * w) & (yy >= y0 * h) & (yy < y1 * h)
        box = (int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))
        where = {"box": HANDS_BOX}
    else:
        cx, cy, rx, ry = ELLIPSE[name]
        region = ((xx - cx * w) / (rx * w)) ** 2 + ((yy - cy * h) / (ry * h)) ** 2 <= 1
        box = (int((cx - rx) * w), max(0, int((cy - ry) * h)), int((cx + rx) * w), int((cy + ry) * h))
        where = {"ellipse": ELLIPSE[name]}
    ratio = (a + 1.0) / (b + 1.0)
    darker = (ratio < 0.95) & region
    brighter = (ratio > 1.05) & region
    # a neighbour outside the region still counts as a neighbour: the speckle is of the picture, not of the mask
    darker_all = ratio < 0.95
    brighter_all = ratio > 1.05
    rec = {
        **where,
        "points": int(region.sum()),
        "darkerThan0.95": int(darker.sum()),
        "brighterThan1.05": int(brighter.sum()),
        "darkerWithNoDarkerNeighbour": int((lonely(darker_all) & region).sum()),
        "brighterWithNoBrighterNeighbour": int((lonely(brighter_all) & region).sum()),
        "meanLumaBefore": round(float(b[region].mean()), 3),
        "meanLumaAfter": round(float(a[region].mean()), 3),
        "leastRatio": round(float(ratio[region].min()), 4),
        "largestRatio": round(float(ratio[region].max()), 4),
        "samePoints": int(((a == b) & region).sum()),
        "wholeFrame": {"points": int(ratio.size), "darkerThan0.95": int(darker_all.sum()), "brighterThan1.05": int(brighter_all.sum()), "darkerWithNoDarkerNeighbour": int(lonely(darker_all).sum()), "samePoints": int((a == b).sum())},
        "before": {"file": os.path.basename(fb), "sha256": sha(fb)},
        "after": {"file": os.path.basename(fa), "sha256": sha(fa)},
    }
    for f, key in ((fb, "before"), (fa, "after")):
        try:
            r = json.load(open(f + ".record.json"))
            rec[key]["commit"] = r.get("commit")
            rec[key]["lampShadowBias"] = r.get("lampShadowBias")
            if name != "hands":
                rec[key]["onTheHeadMount"] = (r.get("headMount") or {}).get("meshes")
        except OSError:
            pass
    out["regions"][name] = rec
    pb = Image.open(fb).convert("RGB").crop(box)
    pa = Image.open(fa).convert("RGB").crop(box)
    pair = Image.new("RGB", (pb.width * 2 + 8, pb.height), (0, 0, 0))
    pair.paste(pb, (0, 0))
    pair.paste(pa, (pb.width + 8, 0))
    pair.save(os.path.join(args.dir, f"bias_pair_{name}_{args.tier}.png"))
    # for the joiner's own reading, not a proof: where the darker (red) and brighter (green) points lie
    m = np.zeros((h, w, 3), dtype=np.uint8)
    m[..., 0] = np.where(darker_all, 255, 0)
    m[..., 1] = np.where(brighter_all, 255, 0)
    m[..., 2] = np.where(region, 40, 0)
    Image.fromarray(m).crop(box).save(os.path.join("/tmp", f"bias_map_{name}_{args.tier}.png"))
    print(name, json.dumps({k: rec[k] for k in ("points", "darkerThan0.95", "brighterThan1.05", "darkerWithNoDarkerNeighbour", "brighterWithNoBrighterNeighbour", "meanLumaBefore", "meanLumaAfter", "samePoints")}))
json.dump(out, open(os.path.join(args.dir, f"bias_counts_{args.tier}.json"), "w"), indent=1)
