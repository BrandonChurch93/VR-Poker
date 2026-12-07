#!/usr/bin/env python3
"""fold_plain_sheet.py <work folder> <folder with the pair> <his file> <lid_fold_drawn's rows json> <commit> <changes> <the heads' commit drawn on> <sheets' folder> <sheet's name> <key file>

The by-lot sheet beside the row lid_fold_drawn (fold_plain.sh runs it). A row a tier and tick; the lettered cell is his
file's still, the two numbered cells are the pair with no look and no shape as the page draws it and the same with the
mesh named head in a plain standard material (cards_cells.mjs --plain 1), in an order drawn by lot for that row. The
cells are cut as disc_lot.json's. The key is written to the key file, outside the tree, and into no record.
"""
import hashlib, json, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

here = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(os.path.join(here, "disc_lot.json")))
work, folder, src, rowsfile, commit, changes, gamec, sout, sheetname, keyfile = sys.argv[1:11]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


git = lambda *a: subprocess.check_output(["git", *a]).decode().strip()
W, H = L["cellPx"]; G = 12; rng = random.SystemRandom(); what = {"nolook": "the pair as the page draws it", "plain": "the pair with the mesh named head in a plain standard material"}


def cell(fd, tier, n):
    j = json.load(open(f"{fd}/{tier}.{n}.json")); a, b = j["balls"]["left"]["middlePx"], j["balls"]["right"]["middlePx"]
    gap = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5; cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; hw = L["boxInBallGaps"][n] * gap / 2; hh = hw * H / W
    box = (round(cx - hw), round(cy - hh), round(cx + hw), round(cy + hh))
    return Image.open(f"{fd}/{tier}.{n}.png").convert("RGB").crop(box).resize((W, H), Image.LANCZOS), box, gap, j


rowsOf = [(t, n) for t in ("film", "rough") for n in ("player", "cards")]
sheet = Image.new("RGB", (3 * W + 2 * G, len(rowsOf) * H + (len(rowsOf) - 1) * G), (255, 255, 255)); d = ImageDraw.Draw(sheet); key = {}; told = []; i = 0
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
except Exception:
    font = ImageFont.load_default()
jh = json.load(open(f"{work}/his/rough.player.json"))
for r, (tier, n) in enumerate(rowsOf):
    order = list(what); rng.shuffle(order); y = r * (H + G)
    for c, b in enumerate(["his"] + order):
        if b == "his":
            im, box, gap, j = cell(f"{work}/his", "rough", n); mark = chr(ord("A") + r)
        else:
            i += 1; im, box, gap, j = cell(f"{work}/{b}", tier, n); mark = str(i); key[mark] = {"tier": tier, "row": r + 1, "cell": what[b]}
            assert bool(j.get("plain")) == (b == "plain") and j["noLook"]["asDrawn"]["largestShapeValueLeftOnTheHeadsMeshes"] == 0
        x = c * (W + G); sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 86, y + 60), fill=(255, 255, 255)); d.text((x + 16, y + 10), mark, fill=(0, 0, 0), font=font)
    v = j["vince"]
    told.append({"row": r + 1, "hisFilesCell": chr(ord("A") + r), "theTwoByLot": [str(i - 1), str(i)], "tier": tier, "held": "on the player" if n == "player" else "at his cards", "uprightDeg": 13.3, "tick": j["tick"], "presetStartsAtTick": j["at"]["presetStartsAtTick"],
                 "hisLook": {"lookAt": v["lookAt"], "lookPoint": v["lookPoint"], "lookSince": v["lookSince"], "action": v["action"], "cards": v["cards"], "tells": v["tells"]}, "noLookAndNoShapeInBothNumberedCells": True,
                 "stillPx": j["px"], "boxOfTheStillPx": list(box), "pxBetweenTheBallsMiddles": round(gap, 1), "cellPxAStillPx": round(W / (box[2] - box[0]), 4)})
name = f"{sout}/{sheetname}.jpg"; os.makedirs(sout, exist_ok=True); sheet.save(name, quality=90); json.dump({"picture": name, "commit": commit, "cells": key}, open(keyfile, "w"), indent=1)
B_ = "pipeline/heads/vince/tripo/built/"; P_ = "public/assets/men/"
rec = {"picture": name, "commit": commit, "changes": "zero +changes" if changes == "0" else f"+{changes} changes", "headMirrored": False,
       "cells": "each row: the lettered cell is his file as it came, standing where the built head stands; the two numbered cells are the pair with no look and no shape, once as the page draws it and once with the mesh named head in a plain standard material holding the head file's own pictures and numbers (cards_cells.mjs --plain 1), in an order drawn by lot for that row; the cells are cut as disc_lot.json's (boxInBallGaps, cellPx). The key is with the lead alone and in no record.",
       "rows": told, "hisFile": {"sha256": sha(src), "inTheTree": False, "standsIn": jh.get("raw")},
       "thePair": {"heldAt": folder, **{os.path.join(folder, f"vince-head.{t}.glb"): {"blob": git("hash-object", os.path.join(folder, f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(folder, f"vince-head.{t}.glb"))} for t in ("film", "rough")}},
       "theOldHead": {"heldAt": P_, **{P_ + f"vince-head.{t}.glb": git("rev-parse", "HEAD:" + P_ + f"vince-head.{t}.glb") for t in ("film", "rough")}},
       "theStillsOfTheLetteredCellsAndOfThePairAsThePageDrawsIt": os.environ.get("STILLS_DRAWN_AT", "drawn at the commit named here"),
       "theTicksRun": "the page's own clock, hand.deal, seed 2, from the preset's start to each row's tick", "blinkStandsInIt": False, "blinkNote": "no look and no shape stand in the numbered cells, so no blink can; his file carries none",
       "theReading": os.path.basename(rowsfile),
       "camera": {"placeM": jh["place"], "aimInHeadM": jh["aimHead"], "uprightDeg": 13.3, "pxOfAStill": jh["px"], "box": "disc_lot.json's boxInBallGaps for the row times the px between the two balls' middles wide, about the point midway between them, %d by %d px a cell (Lanczos)" % (W, H)},
       "theHeadsCommitDrawnOn": gamec}
open(name.replace(".jpg", ".record.json"), "w").write(json.dumps(rec, indent=1) + "\n"); print(name, sheet.size, rec["changes"])
