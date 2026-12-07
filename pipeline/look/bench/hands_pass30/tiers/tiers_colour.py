#!/usr/bin/env python3
"""python3 pipeline/look/bench/hands_pass30/tiers/tiers_colour.py <rough still.png> <film still.png>
The rough tier against the film tier at one moment from the eyes (seed 1987, frame 2014, 1360x765): the mean colour of
the same patches on both stills (the two sleeves, the back of the right hand, the two curled fingers' nails).
Reads the PNG stills' own pixels; writes tiers_colour.json, a JPEG (quality 90) of each still with its record (the PNG's
sha256 and the full commit added) and the right hand at 3x, rough above film (JPEG, looked at, not measured)."""
import hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
PATCH = {"right sleeve": (1090, 450, 1190, 490), "left sleeve": (420, 560, 500, 620), "back of the right hand": (880, 440, 960, 490),
         "nail of the upper curled finger": (808, 454, 815, 466), "nail of the lower curled finger": (822, 495, 829, 506),
         "skin beside the upper nail": (822, 452, 832, 466)}
BOX = (770, 340, 1230, 540)
out = {"what": "mean r / g / b of the same patches on the rough still and the film still, read from the PNGs", "patches_x0_y0_x1_y1": PATCH, "tiers": {}, "rough_over_film": {}}
strips = []
for tier, path in (("rough", sys.argv[1]), ("film", sys.argv[2])):
    sha = hashlib.sha256(open(path, "rb").read()).hexdigest()
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(float)
    rec = json.load(open(path + ".record.json")); rec["pngSha256"] = sha
    rec["jpeg"] = "this file is the PNG still saved as JPEG at quality 90; the numbers in tiers_colour.json are read from the PNG"
    full = subprocess.run(["git", "-C", os.path.dirname(os.path.abspath(path)), "rev-list", "--parents", "-n", "1", str(rec.get("commit", "")).split("+")[0]], capture_output=True, text=True).stdout.split()
    if full:
        rec["commitFull"] = full[0]
        if len(full) == 3: rec["scratchMerge"] = {"never pushed": True, "the hands' commit": full[1], "the heads' branch (origin agent/tripo-heads-in-game)": full[2]}
    name = f"draw_{tier}.jpg"; im.save(os.path.join(HERE, name), quality=90); json.dump(rec, open(os.path.join(HERE, name + ".record.json"), "w"), indent=1)
    out["tiers"][tier] = {"still": name, "png_sha256": sha, "commit": rec.get("commitFull", rec.get("commit")), "seed": rec.get("seed"), "frame": rec.get("frame"),
                          "mean_rgb": {k: [round(float(v), 1) for v in a[b[1]:b[3], b[0]:b[2]].reshape(-1, 3).mean(axis=0)] for k, b in PATCH.items()}}
    strips.append(im.crop(BOX).resize(((BOX[2] - BOX[0]) * 3, (BOX[3] - BOX[1]) * 3), Image.NEAREST))
for k in PATCH:
    r, f = out["tiers"]["rough"]["mean_rgb"][k], out["tiers"]["film"]["mean_rgb"][k]
    out["rough_over_film"][k] = {"r_plus_g_plus_b": round(sum(r) / sum(f), 2), "greatest_channel_step": round(max(abs(x - y) for x, y in zip(r, f)), 1)}
sheet = Image.new("RGB", (strips[0].width, strips[0].height * 2 + 12), (128, 128, 128)); sheet.paste(strips[0], (0, 0)); sheet.paste(strips[1], (0, strips[0].height + 12))
sheet.save(os.path.join(HERE, "right_hand_rough_above_film_x3.jpg"), quality=90)
json.dump(out, open(os.path.join(HERE, "tiers_colour.json"), "w"), indent=1)
for t in ("rough", "film"): print(t, out["tiers"][t]["mean_rgb"])
print(out["rough_over_film"])
