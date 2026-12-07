#!/usr/bin/env python3
"""python3 hover_pair.py <tree the stills were drawn in> <folder of rough_a.png rough_b.png film_a.png film_b.png> '<shoulders json>' '<drawn_from json>'
The idle hover's pair from the eyes (B1237, 2): for each tier, still a (the page as it is) beside still b (the page asked
for the trial, ?handsHover=1), at the size drawn, no label in the picture. Writes the four stills and the two pairs as
JPEG at quality 90 (no number here is read from pixels) with their records, and hover.json: each wrist's place and its
distance from its shoulder, from the page's own state in the still's record."""
import hashlib, json, math, os, subprocess, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
tree, folder, sh, drawn = sys.argv[1:5]; sh = json.loads(sh); drawn = json.loads(drawn)
git = lambda *a: subprocess.run(["git", "-C", tree, *a], capture_output=True, text=True).stdout.strip()
out = {"shoulders_m": sh, "drawn_from": drawn, "stills": {}}
for tier in ("rough", "film"):
    cells = []
    for which in ("a", "b"):
        path = os.path.join(folder, f"{tier}_{which}.png"); rec = json.load(open(path + ".record.json"))
        assert "+changes" not in rec["commit"] and rec["commit"] == git("rev-parse", "HEAD"), rec["commit"]
        rec["parents"] = git("log", "-1", "--format=%P").split(); rec["drawn_from"] = drawn
        rec["png_sha256"] = hashlib.sha256(open(path, "rb").read()).hexdigest()
        im = Image.open(path).convert("RGB"); cells.append(im); name = f"{tier}_{which}.jpg"
        im.save(os.path.join(HERE, name), quality=90); json.dump(rec, open(os.path.join(HERE, name + ".record.json"), "w"), indent=1)
        row = {"handsHover": rec["handsHover"], "commit": rec["commit"], "ticks": rec["idle"]["ticks"]}
        for side in ("left", "right"):
            w = rec["idle"][side + "Wrist"]; row[side] = {"wrist": [round(v, 4) for v in w], "from_shoulder_m": round(math.dist(w, sh[side]), 4)}
        out["stills"][name] = row
    w, h = cells[0].size; pair = Image.new("RGB", (w * 2 + 12, h), (128, 128, 128)); pair.paste(cells[0], (0, 0)); pair.paste(cells[1], (w + 12, 0))
    pair.save(os.path.join(HERE, f"{tier}_pair.jpg"), quality=90)
    json.dump({"what": f"{tier}_a.jpg beside {tier}_b.jpg at the size drawn", "left": f"{tier}_a.jpg", "right": f"{tier}_b.jpg", "commit": git("rev-parse", "HEAD"), "drawn_from": drawn}, open(os.path.join(HERE, f"{tier}_pair.jpg.record.json"), "w"), indent=1)
json.dump(out, open(os.path.join(HERE, "hover.json"), "w"), indent=1)
for k, v in out["stills"].items(): print(k, v["handsHover"], "right", v["right"]["from_shoulder_m"], "left", v["left"]["from_shoulder_m"])
