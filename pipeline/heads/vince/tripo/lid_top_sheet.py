#!/usr/bin/env python3
"""lid_top_sheet.py <work folder of the pair before> <commit that holds the pair before> <work folder of the trial pair> <commit that holds the trial pair> <his file> <commit> <changes> <the heads' commit drawn on> <sheets' folder> <sheet's name> <key file>

The by-lot sheet of the top of the upper lid (lead's B2661). A row a tier, a tick and an eye; the lettered cell is his
file's still, the two numbered cells are two pairs, each with no look and no shape as the page draws it, in an order
drawn by lot for that row. A work folder is one no_look.sh leaves: <work>/nolook/<tier>.<player|cards>.{png,json} and
<work>/his/rough.<player|cards>.{png,json} (his file's stills are taken from the first work folder). The cells are cut
as lid_top_sheet.json says. The key is written to the key file, outside the tree, and into no record. Nothing is
written on a cell but its mark.
"""
import hashlib, json, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

here = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(os.path.join(here, "lid_top_sheet.json")))
workA, commitA, workB, commitB, src, commit, changes, gamec, sout, sheetname, keyfile = sys.argv[1:12]
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"]).decode().strip()
assert not os.path.realpath(keyfile).startswith(root + os.sep), "the key file must stand outside the tree"
name = f"{sout}/{sheetname}.jpg"; assert not os.path.exists(name), name + " stands; name another"


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


git = lambda *a: subprocess.check_output(["git", *a]).decode().strip()
W, H = L["cellPx"]; BW, BH = L["boxPx"]; G = 12; rng = random.SystemRandom(); B_ = "pipeline/heads/vince/tripo/built/"; P_ = "public/assets/men/"
pairs = {"before": (workA, commitA), "trial": (workB, commitB)}
what = {k: "the pair held in %s at commit %s" % (B_, c) for k, (w, c) in pairs.items()}


def cell(fd, tier, n, eye):
    j = json.load(open(f"{fd}/{tier}.{n}.json")); cx, cy = j["balls"][eye]["middlePx"]; cy -= L["raisedPx"]
    box = (round(cx - BW / 2), round(cy - BH / 2), round(cx - BW / 2) + BW, round(cy - BH / 2) + BH)
    return Image.open(f"{fd}/{tier}.{n}.png").convert("RGB").crop(box).resize((W, H), Image.LANCZOS), box, j


rowsOf = [(t, n, e) for t in ("film", "rough") for n in ("player", "cards") for e in ("left", "right")]
sheet = Image.new("RGB", (3 * W + 2 * G, len(rowsOf) * H + (len(rowsOf) - 1) * G), (255, 255, 255)); d = ImageDraw.Draw(sheet); key = {}; told = []; i = 0
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
except Exception:
    font = ImageFont.load_default()
jh = json.load(open(f"{workA}/his/rough.player.json")); stills = {}
for r, (tier, n, eye) in enumerate(rowsOf):
    order = list(pairs); rng.shuffle(order); y = r * (H + G)
    for c, b in enumerate(["his"] + order):
        if b == "his":
            im, box, j = cell(f"{workA}/his", "rough", n, eye); mark = chr(ord("A") + r); stills[f"his file, {n}"] = sha(f"{workA}/his/rough.{n}.png")
        else:
            i += 1; im, box, j = cell(f"{pairs[b][0]}/nolook", tier, n, eye); mark = str(i); key[mark] = {"tier": tier, "row": r + 1, "cell": what[b]}
            assert not j.get("plain") and j["noLook"]["asDrawn"]["largestShapeValueLeftOnTheHeadsMeshes"] == 0
            stills[f"the pair at {pairs[b][1][:8]}, {tier}, {n}"] = sha(f"{pairs[b][0]}/nolook/{tier}.{n}.png")
        x = c * (W + G); sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 86, y + 60), fill=(255, 255, 255)); d.text((x + 16, y + 10), mark, fill=(0, 0, 0), font=font)
    v = j["vince"]
    told.append({"row": r + 1, "hisFilesCell": chr(ord("A") + r), "theTwoByLot": [str(i - 1), str(i)], "tier": tier, "held": "on the player" if n == "player" else "at his cards", "eye": "his " + eye, "uprightDeg": 13.3, "tick": j["tick"],
                 "presetStartsAtTick": j["at"]["presetStartsAtTick"], "hisLook": {"lookAt": v["lookAt"], "lookPoint": v["lookPoint"], "lookSince": v["lookSince"], "action": v["action"], "cards": v["cards"], "tells": v["tells"]},
                 "noLookAndNoShapeInBothNumberedCells": True, "stillPx": j["px"], "boxOfTheStillPx": list(box), "cellPxAStillPx": round(W / BW, 4)})
os.makedirs(sout, exist_ok=True); sheet.save(name, quality=90); json.dump({"picture": name, "commit": commit, "cells": key}, open(keyfile, "w"), indent=1)
blobs = lambda c: {B_ + f"vince-head.{t}.glb": {"blob": git("rev-parse", f"{c}:{B_}vince-head.{t}.glb"), "bytes": int(git("cat-file", "-s", f"{c}:{B_}vince-head.{t}.glb"))} for t in ("film", "rough")}
rec = {"picture": name, "commit": commit, "changes": "zero +changes" if changes == "0" else f"+{changes} changes", "headMirrored": False,
       "cells": "each row: the lettered cell is his file as it came, standing where the built head stands; the two numbered cells are the two pairs named in thePairs, each with no look and no shape as the page draws it, in an order drawn by lot for that row; the cells are cut as lid_top_sheet.json's (boxPx about that eye's ball's middle, raisedPx up, cellPx). The key is with the lead alone and in no record.",
       "rows": told, "hisFile": {"sha256": sha(src), "inTheTree": False, "standsIn": jh.get("raw")},
       "thePairs": [{"heldAt": B_, "atCommit": c, **blobs(c)} for k, (w, c) in sorted(pairs.items())], "thePairsOrderHere": "by commit name's place in this list, not by the lot",
       "theOldHead": {"heldAt": P_, **{P_ + f"vince-head.{t}.glb": git("rev-parse", "HEAD:" + P_ + f"vince-head.{t}.glb") for t in ("film", "rough")}},
       "theStills": {"drawnAt": os.environ.get("STILLS_DRAWN_AT", "drawn at the commit named here"), "sha256": dict(sorted(stills.items()))},
       "theTicksRun": "the page's own clock, hand.deal, seed 2, from the preset's start to each row's tick", "blinkStandsInIt": False, "blinkNote": "no look and no shape stand in the numbered cells, so no blink can; his file carries none",
       "camera": {"placeM": jh["place"], "aimInHeadM": jh["aimHead"], "uprightDeg": 13.3, "pxOfAStill": jh["px"], "box": "%d by %d px of a still about the eye's ball's middle, %d px raised, %d by %d px a cell (Lanczos)" % (BW, BH, L["raisedPx"], W, H)},
       "theHeadsCommitDrawnOn": gamec}
open(name.replace(".jpg", ".record.json"), "w").write(json.dumps(rec, indent=1) + "\n"); print(name, sheet.size, rec["changes"])
