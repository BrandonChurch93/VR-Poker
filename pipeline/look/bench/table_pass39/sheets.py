#!/usr/bin/env python3
"""The card's edge on the card behind (B1306 (4)): the fan stills of two trees side by side, and the reader's counts.

  python3 pipeline/look/bench/table_pass39/sheets.py --left DIR --right DIR --left-is TEXT --right-is TEXT
      --heads TEXT --out pipeline/look/bench/table_pass39

DIR holds what fanview.mjs wrote for one tree (fan_bench_<tier>.png, fan_near_<tier>.png, their records and
fan_<tier>.fan.json) and what read_fan.py wrote there (read_<tier>_0_1.json: the whole picture-left long edge of
each card, of which the hands' reader takes the middle 70%; read_<tier>_0.04_0.62.json: the upper part only).
In every sheet the left half is --left's still and the right half --right's; no sheet carries a word.
  fan_<tier>.jpg    the fan from the bench's camera, the box BOX of the still at 3x, left beside right
  near_<tier>.jpg   the fan from the player's eye, the whole still at half size, left beside right
  counts.json       for each tier and tree: the edges the reader found of 5 by each of the two readings, the
                    string given, the draws and triangles of the frame, and the sha256 of the PNG that was read
The sheets are JPEG at quality 90 (B909 (6)); every number is read from the PNG stills, which are not in the repo.
"""
import argparse, hashlib, json, os
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument("--left", required=True); p.add_argument("--right", required=True)
p.add_argument("--left-is", required=True); p.add_argument("--right-is", required=True)
p.add_argument("--heads", required=True, help="the heads' branch commit both trees carry (B1181)")
p.add_argument("--out", required=True)
a = p.parse_args()
BOX = (1650, 650, 2150, 1000)
GAP = 12
GROUND = (24, 24, 24)
sha = lambda path: hashlib.sha256(open(path, "rb").read()).hexdigest()
rec = lambda d, name: json.load(open(os.path.join(d, name + ".png.record.json")))

def side_by_side(l, r):
    sheet = Image.new("RGB", (l.width + GAP + r.width, max(l.height, r.height)), GROUND)
    sheet.paste(l, (0, 0)); sheet.paste(r, (l.width + GAP, 0))
    return sheet

counts = {"heads": a.heads, "left": a.left_is, "right": a.right_is, "box": list(BOX), "tiers": {}}
for tier in ("film", "rough"):
    row = {}
    for side, d in (("left", a.left), ("right", a.right)):
        r = rec(d, f"fan_bench_{tier}")
        whole = json.load(open(os.path.join(d, f"read_{tier}_0_1.json")))
        upper = json.load(open(os.path.join(d, f"read_{tier}_0.04_0.62.json")))
        row[side] = {
            "commit": r["commit"], "parents": r["parents"], "changes": 0, "draws": r["draws"], "triangles": r["triangles"],
            "pngSha256": sha(os.path.join(d, f"fan_bench_{tier}.png")),
            "wholeEdge": {"found": whole["found"], "of": whole["of"], "edgesGiven": whole["edgesGiven"],
                          "cards": [{k: c.get(k) for k in ("card", "found", "kept", "of", "spreadPx", "why")} for c in whole["cards"]]},
            "upperPartOnly": {"found": upper["found"], "of": upper["of"], "edgesGiven": upper["edgesGiven"], "fromTo": upper["fromTo"],
                              "cards": [{k: c.get(k) for k in ("card", "found", "kept", "of", "spreadPx", "why")} for c in upper["cards"]]},
        }
    counts["tiers"][tier] = row
    for name, make in (("fan", lambda d: Image.open(os.path.join(d, f"fan_bench_{tier}.png")).convert("RGB").crop(BOX).resize(((BOX[2] - BOX[0]) * 3, (BOX[3] - BOX[1]) * 3), Image.LANCZOS)),
                       ("near", lambda d: (lambda im: im.resize((im.width // 2, im.height // 2), Image.LANCZOS))(Image.open(os.path.join(d, f"fan_near_{tier}.png")).convert("RGB")))):
        out = os.path.join(a.out, f"{name}_{tier}.jpg")
        side_by_side(make(a.left), make(a.right)).save(out, quality=90)
        still = f"fan_bench_{tier}" if name == "fan" else f"fan_near_{tier}"
        l, r = rec(a.left, still), rec(a.right, still)
        json.dump({
            "what": ("The fan from the bench's camera, the box of the still at 3x" if name == "fan" else "The fan from the player's eye, the whole still at half size") + ": the left half is one tree, the right half the other",
            "tier": tier, "heads": a.heads, "box": list(BOX) if name == "fan" else None,
            "left": {"is": a.left_is, "commit": l["commit"], "parents": l["parents"], "changes": 0, "draws": l["draws"], "triangles": l["triangles"], "pngSha256": sha(os.path.join(a.left, still + ".png"))},
            "right": {"is": a.right_is, "commit": r["commit"], "parents": r["parents"], "changes": 0, "draws": r["draws"], "triangles": r["triangles"], "pngSha256": sha(os.path.join(a.right, still + ".png"))},
            "seed": r["seed"], "preset": r["preset"], "tick": r["tick"], "hand": r["hand"], "camera": r.get("camera"), "head": r.get("head"),
            "browser": r["browser"], "renderer": r["renderer"], "machine": r["machine"], "made": r["made"],
            "jpeg": "quality 90; no number in a record is read from this file's pixels",
        }, open(out + ".record.json", "w"), indent=1)
        print(out, os.path.getsize(out))
json.dump(counts, open(os.path.join(a.out, "counts.json"), "w"), indent=1)
for tier, row in counts["tiers"].items():
    for side in ("left", "right"):
        print(tier, side, "whole edge", row[side]["wholeEdge"]["found"], "of 5; upper part only", row[side]["upperPartOnly"]["found"], "of 5; draws", row[side]["draws"])
