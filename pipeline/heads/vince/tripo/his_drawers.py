#!/usr/bin/env python3
"""his_drawers.py <work folder with loader/ and page/> <work folder holding the pair's nolook/ stills> <folder with the pair> <his file> <commit> <changes> <the heads' commit drawn on> <sheets' folder> <sheet's name>

The sheet and the reading of his file at the two ticks through two drawers (lead's B2685 (a), (4)); his_drawers.json
says what is drawn and read. His file is not written and not copied into the tree. Nothing is written on a cell but
its mark. lid_fold_drawn.py is run once a drawer, its rows written beside the stills in the work folder, and what it
read off his file's still is taken into this record.
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "his_drawers.json"))); L = json.load(open(os.path.join(here, "lid_top_sheet.json")))
work, pw, pair, src, commit, changes, gamec, sout, sheetname = sys.argv[1:10]
name = f"{sout}/{sheetname}.jpg"; assert not os.path.exists(name), name + " stands; name another"


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


git = lambda *a: subprocess.check_output(["git", *a]).decode().strip()
W, H = L["cellPx"]; BW, BH = L["boxPx"]; G = 12; drawers = {"A": "loader", "B": "page"}; P_ = "public/assets/men/"
# the reading: lid_fold_drawn.py with his/ set to each drawer's stills in turn
read = {}; runs = []
for d in drawers.values():
    w = os.path.join(work, "read." + d); os.makedirs(w, exist_ok=True)
    for a, b in (("nolook", os.path.join(pw, "nolook")), ("his", os.path.join(work, d))):
        if not os.path.exists(os.path.join(w, a)):
            os.symlink(os.path.abspath(b), os.path.join(w, a))
    runs.append((d, subprocess.Popen([sys.executable, "-B", os.path.join(here, "lid_fold_drawn.py"), w, pair, src, os.path.join(work, "read.%s.json" % d), commit, changes, gamec], stdout=subprocess.DEVNULL)))
for d, p in runs:
    e = p.wait(); assert e in (0, 1), "lid_fold_drawn.py ended %d on the %s's stills" % (e, d)
    read[d] = json.load(open(os.path.join(work, "read.%s.json" % d)))
keys = {"theLineOverTheWhite": "theDarkLineAlongTheUpperLidsEdge", "theFoldOverTheLid": "theDarkFoldOverTheUpperLid", "theHollowUnderTheBrow_readNotBound": "theHollowUnderTheBrow"}


def cell(d, n, eye):
    j = json.load(open(f"{work}/{d}/rough.{n}.json")); cx, cy = j["balls"][eye]["middlePx"]; cy -= L["raisedPx"]
    box = (round(cx - BW / 2), round(cy - BH / 2), round(cx - BW / 2) + BW, round(cy - BH / 2) + BH)
    return Image.open(f"{work}/{d}/rough.{n}.png").convert("RGB").crop(box).resize((W, H), Image.LANCZOS), box, j


rowsOf = [(n, e) for n in ("player", "cards") for e in ("left", "right")]
sheet = Image.new("RGB", (2 * W + G, len(rowsOf) * H + (len(rowsOf) - 1) * G), (255, 255, 255)); dr = ImageDraw.Draw(sheet); told = []; stills = {}; drawerOf = {}
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
except Exception:
    font = ImageFont.load_default()
for r, (n, eye) in enumerate(rowsOf):
    y = r * (H + G); row = {"row": r + 1, "held": "on the player" if n == "player" else "at his cards", "eye": "his " + eye, "uprightDeg": 13.3, "cells": {}}
    for c, (mark, d) in enumerate(drawers.items()):
        im, box, j = cell(d, n, eye); x = c * (W + G); sheet.paste(im, (x, y)); dr.rectangle((x + 8, y + 8, x + 62, y + 60), fill=(255, 255, 255)); dr.text((x + 16, y + 10), mark, fill=(0, 0, 0), font=font)
        assert bool((j.get("raw") or {}).get("drawer", {}).get("thePagesChangeTakenFrom")) == (d == "page"), "the still's drawer is not its folder's"
        stills[f"his file, the {d}'s, {n}"] = sha(f"{work}/{d}/rough.{n}.png"); drawerOf[d] = j["raw"]["drawer"]
        e = read[d]["rows"]["rough"][n]["noLookNoShape"]["eyes"][eye]
        row["cells"][mark] = {"drawer": C["cells"][mark], "boxOfTheStillPx": list(box), **{keys[k]: {"px": e[k]["px"], "pxBesideIt": e[k]["pxBesideIt"], **(e[k].get("hisFile") or {"notRead": True})} for k in keys}}
    row.update({"tick": j["tick"], "presetStartsAtTick": j["at"]["presetStartsAtTick"], "stillPx": j["px"], "cellPxAStillPx": round(W / BW, 4),
                "thePairsOwnStillsWithNoLookAndNoShape_readBeside": {t: {keys[k]: read["loader"]["rows"][t][n]["noLookNoShape"]["eyes"][eye][k].get("thePair") for k in keys} for t in ("film", "rough")}})
    told.append(row)
os.makedirs(sout, exist_ok=True); sheet.save(name, quality=90); jh = json.load(open(f"{work}/loader/rough.player.json"))
rec = {"picture": name, "commit": commit, "changes": "zero +changes" if str(changes) == "0" else f"+{changes} changes", "headMirrored": False, "what": C["what"],
       "theDrawerOfEachCell": {mark: {"drawer": C["cells"][mark], **drawerOf[d]} for mark, d in drawers.items()}, "rows": told,
       "hisFile": {"sha256": sha(src), "inTheTree": False, "standsIn": {k: v for k, v in (jh.get("raw") or {}).items() if k != "drawer"}},
       "thePairReadBeside": {"heldAt": pair, **{f"vince-head.{t}.glb": {"blob": git("hash-object", os.path.join(pair, f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(pair, f"vince-head.{t}.glb"))} for t in ("film", "rough")},
                             "itsStillsDrawnAt": os.environ.get("STILLS_DRAWN_AT", "the commit named here")},
       "theOldHead": {"heldAt": P_, **{P_ + f"vince-head.{t}.glb": git("rev-parse", "HEAD:" + P_ + f"vince-head.{t}.glb") for t in ("film", "rough")}},
       "theStills": {"drawnAt": "the commit named here", "sha256": dict(sorted(stills.items()))},
       "theTicksRun": "the page's own clock, hand.deal, seed 2, from the preset's start to each row's tick", "blinkStandsInIt": False, "blinkNote": "his file carries no shape, so no blink can stand in a cell; the built head is hidden in all four stills",
       "camera": {"placeM": jh["place"], "aimInHeadM": jh["aimHead"], "uprightDeg": 13.3, "pxOfAStill": jh["px"], "box": "%d by %d px of a still about the eye's ball's middle, %d px raised, %d by %d px a cell (Lanczos)" % (BW, BH, L["raisedPx"], W, H)},
       "theHeadsCommitDrawnOn": gamec}
open(name.replace(".jpg", ".record.json"), "w").write(json.dumps(rec, indent=1) + "\n"); print(name, sheet.size, rec["changes"])
for row in told:
    for mark, cl in row["cells"].items():
        print("row %d %-14s %-9s %s %-13s" % (row["row"], row["held"], row["eye"], mark, cl["drawer"]), " ".join("%s dark %s (luma %s beside %s)" % (k[3:16], cl[k].get("dark"), cl[k].get("luma"), cl[k].get("lumaBesideIt")) for k in keys.values()))
