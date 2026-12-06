#!/usr/bin/env python3
"""python3 pipeline/look/bench/hands_pass30/names/small_parts.py <tree> <rough.png> <film.png> '<shoulders json>'
The watch brought up in live play (hands_tools/watch_up.mjs), rough against film, read from the PNG stills' own pixels:
the strap under the case, the skin beside the watch and the sleeve (the case's ring is too thin and seen too aslant to
read by a box: it is not read here); and from the
stills' records how far each wrist stands from its shoulder (the shoulders as shoulders.mts prints them).
Writes small_parts.json, each still as JPEG (quality 90) with its record, and the watch at 3x, rough left of film (JPEG,
looked at, not measured)."""
import hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
tree, rough, film, sh = sys.argv[1:5]; sh = json.loads(sh)
if len(sys.argv) > 5: HERE = os.path.abspath(sys.argv[5]); os.makedirs(HERE, exist_ok=True)  # a later read goes to its own folder
git = lambda *a: subprocess.run(["git", "-C", tree, *a], capture_output=True, text=True).stdout
rnd = lambda v: [round(float(x), 1) for x in v]
out = {"shoulders_m": sh, "tiers": {}}; cells = []
for tier, path in (("rough", rough), ("film", film)):
    sha = hashlib.sha256(open(path, "rb").read()).hexdigest(); im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(float)
    rec = json.load(open(path + ".record.json")); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    dial = (np.hypot(x - 790, y - 585) < 45) & (np.abs(a - np.array([177.0, 141.0, 108.0])).max(axis=2) < 14)
    cx, cy = float(np.median(x[dial])), float(np.median(y[dial]))
    box = lambda b: a[int(b[1]):int(b[3]), int(b[0]):int(b[2])].reshape(-1, 3).mean(axis=0)
    full = git("rev-list", "--parents", "-n", "1", str(rec.get("commit", "")).split("+")[0]).split()
    row = {"png_sha256": sha, "commit": full[0] if full else rec.get("commit"), "parents": full[1:], "changes": "+" in str(rec.get("commit", "")),
           "dial_middle_px": [round(cx, 1), round(cy, 1)], "strap under the case": rnd(box((cx + 6, cy + 42, cx + 28, cy + 76))), "skin beside the watch": rnd(box((cx + 60, cy - 15, cx + 100, cy + 20))),
           "sleeve": rnd(box((cx - 170, cy - 20, cx - 110, cy + 40))), "wrist_from_shoulder_m": {}}
    for side in ("left", "right"):
        w = rec.get("raised", {}).get(side + "Wrist")
        if w: row["wrist_from_shoulder_m"][side] = {"wrist": [round(v, 3) for v in w], "m": round(float(np.linalg.norm(np.array(w) - np.array(sh[side]))), 3)}
    name = f"watch_up_{tier}.jpg"; rec.update({"pngSha256": sha, "commitFull": row["commit"], "jpeg": "this file is the PNG still saved as JPEG at quality 90; the numbers in small_parts.json are read from the PNG"})
    if len(full) == 3: rec["scratchMerge"] = {"never pushed": True, "the heads' branch (origin agent/tripo-heads-in-game)": full[1], "the hands' commit": full[2]}
    im.save(os.path.join(HERE, name), quality=90); json.dump(rec, open(os.path.join(HERE, name + ".record.json"), "w"), indent=1); row["still"] = name
    out["tiers"][tier] = row; b = (int(cx) - 200, int(cy) - 110, int(cx) + 110, int(cy) + 110); cells.append(im.crop(b).resize(((b[2] - b[0]) * 3, (b[3] - b[1]) * 3), Image.NEAREST))
R, F = out["tiers"]["rough"], out["tiers"]["film"]
out["rough_over_film_r_plus_g_plus_b"] = {k: round(sum(R[k]) / sum(F[k]), 2) for k in ("strap under the case", "skin beside the watch", "sleeve")}
w, h = cells[0].size; sheet = Image.new("RGB", (w * 2 + 12, h), (128, 128, 128)); sheet.paste(cells[0], (0, 0)); sheet.paste(cells[1], (w + 12, 0)); sheet.save(os.path.join(HERE, "watch_x3.jpg"), quality=90)
json.dump(out, open(os.path.join(HERE, "small_parts.json"), "w"), indent=1)
for t in ("rough", "film"): print(t, {k: out["tiers"][t][k] for k in ("strap under the case", "skin beside the watch", "sleeve", "wrist_from_shoulder_m")})
print(out["rough_over_film_r_plus_g_plus_b"])
