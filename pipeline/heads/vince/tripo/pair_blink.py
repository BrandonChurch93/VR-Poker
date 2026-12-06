#!/usr/bin/env python3
"""pair_blink.py: one sheet of the three men's eyes from the seat under a blink, before and after a change of the page
(pipeline/heads/vince/tripo; for the lead's ruling B1583 (3)). Nothing is written on the picture.

   python3 pair_blink.py --before DIR --after DIR --tier film|rough --out FOLDER [--box 560,240] [--look NAME] [--rows3x BEFORE3X,AFTER3X --floor-rows floor_rows.py]

DIR: the stills of seat_blink.mjs at one field of view (MAN.TIER.blinkLaid0.png, blinkLaid0_5.png, blinkLaid1.png, each with
its .record.json). The sheet: one row a man (Donnie, Sal, Vince, top to bottom); six columns: the checkout of --before at
eyeBlink 0, 0.5 and 1, then the checkout of --after at eyeBlink 0, 0.5 and 1. Each cell is the still's own px, cut to --box
about the picture's middle (the camera aims at the middle between the man's two eyeballs); nothing is scaled.
--look NAME: the stills of seat_blink.mjs --look NAME:... (MAN.TIER.lookNAMEBlinkLaidB.png) in place of the page's own look.
It stops if a tracked file of a still's checkout differed from its commit, or if the stills of one side were not all drawn in
one commit. Files of the checkout that git does not track (the link to node_modules) are named in the record.
--rows3x: two folders of stills at the reader's own field of view; Donnie's head's builder's floor_rows.py (given by
--floor-rows) reads them and the rows go into the record.
The record beside the sheet names this tool's commit and how many tracked files differed from it, each still's checkout, head
file, camera and the look and blink weights that stood on the skin when it was drawn.
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
from PIL import Image
ap = argparse.ArgumentParser()
for k in ("before", "after", "tier", "out"): ap.add_argument("--" + k, required=True)
ap.add_argument("--box", default="560,240"); ap.add_argument("--look"); ap.add_argument("--rows3x"); ap.add_argument("--floor-rows"); ap.add_argument("--gap", type=int, default=6)
a = ap.parse_args()
HERE = os.path.dirname(os.path.abspath(__file__))
git = lambda *c: subprocess.run(["git", *c], capture_output=True, text=True, cwd=HERE).stdout.strip()
COMMIT = git("rev-parse", "HEAD"); CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
bw, bh = [int(v) for v in a.box.split(",")]
MEN = ("donnie", "sal", "vince"); PRE = f"look{a.look}BlinkLaid" if a.look else "blinkLaid"; BLINKS = (("0", PRE + "0"), ("0.5", PRE + "0_5"), ("1", PRE + "1"))
sheet = Image.new("RGB", (6 * bw + 5 * a.gap + 2 * a.gap, 3 * bh + 2 * a.gap), (255, 255, 255)); cells = []; commits = {}
for si, (side, d) in enumerate((("before", a.before), ("after", a.after))):
    for ri, man in enumerate(MEN):
        for ci, (b, cell) in enumerate(BLINKS):
            f = os.path.join(d, f"{man}.{a.tier}.{cell}.png"); rec = json.load(open(f + ".record.json"))
            tracked = [l for l in rec["checkout"]["theyAre"] if not l.startswith("??")]
            if tracked: sys.exit(f"{f}: tracked files of its checkout differed from its commit: {tracked}")
            commits.setdefault(side, set()).add(rec["checkout"]["commit"])
            full = Image.open(f).convert("RGB"); x0 = (full.size[0] - bw) // 2; y0 = (full.size[1] - bh) // 2; im = full.crop((x0, y0, x0 + bw, y0 + bh))
            sheet.paste(im, (si * (3 * bw + 2 * a.gap + 3 * a.gap) + ci * (bw + a.gap), ri * (bh + a.gap)))
            cells.append({"row": man, "side": side, "eyeBlink": float(b), "still": os.path.basename(f), "stillSha256": sha(f), "cutPx": [x0, y0, x0 + bw, y0 + bh], "checkout": rec["checkout"], "head": rec["head"],
                          "camera": rec["camera"], "page": rec["page"], "cell": rec["cell"], "filesOfTheCheckoutGitDoesNotTrack": [l for l in rec["checkout"]["theyAre"] if l.startswith("??")], "theFaceThePageLaidAtThatFrame": rec["eyeShapesThePageSet"], "onTheSkinAsDrawn": rec["eyeShapesOnTheSkinAsDrawn"],
                          "eyeballsTurnAsDrawn": rec["eyeballsTurnAsDrawn"], "headMountPitchDownDeg": rec["headMountPitchDownDeg"], "pageErrors": rec["pageErrors"], "tool": rec["tool"]})
for side, c in commits.items():
    if len(c) != 1: sys.exit(f"the stills of {side} were drawn in more than one commit: {sorted(c)}")
B = sorted(commits["before"])[0]; A = sorted(commits["after"])[0]
LOOKWORD = f"the_look_{a.look}_given" if a.look else "the_pages_own_look"
name = f"{A[:8]}_{a.tier}_the_three_mens_eyes_from_the_seat_x6_frame_0_of_hand_before_draw_{LOOKWORD}_rows_donnie_sal_vince_columns_eyeBlink_0_0_5_1_at_{B[:8]}_then_0_0_5_1_at_{A[:8]}.jpg"
os.makedirs(a.out, exist_ok=True); sheet.save(os.path.join(a.out, name), quality=90)
rows = None
if a.rows3x and a.floor_rows:
    rows = {}
    for side, d in zip(("before", "after"), a.rows3x.split(",")):
        with tempfile.NamedTemporaryFile(suffix=".json") as t:
            subprocess.run([sys.executable, a.floor_rows, "--dir", d, "--report", t.name], capture_output=True, text=True)
            got = json.load(open(t.name))["rows"]
        rows[side] = [{k: r[k] for k in ("still", "man", "tier", "frame", "cell", "eyeBlinkDrawn", "nearEye", "farEye") if k in r} for r in got if r["tier"] == a.tier]
json.dump({"commit": COMMIT, "changes": CHANGES, "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False, "picture": name, "sha256": sha(os.path.join(a.out, name)), "tier": a.tier,
           "what": "the three men's eyes on the game's own page from the seat (0, 1.25, 0.898), each camera aimed at the middle between the man's two eyeballs, at frame 0 of hand.before-draw (the page's own look and head turn of that frame); the face the page laid, with eyeBlinkLeft and eyeBlinkRight set to the column's value, laid again by the page's own applyFace. Rows top to bottom: Donnie, Sal, Vince. Columns left to right: eyeBlink 0, 0.5, 1 on the checkout of 'before', then 0, 0.5, 1 on the checkout of 'after'. Each cell the still's own px, nothing scaled, nothing written on the picture.",
           "noLaughStandsInIt": True, "theLook": ("given in place of the page's own: " + a.look + "; each cell's record names its shapes") if a.look else "the page's own of frame 0 at each checkout", "theEyesDart": "as the page gives it at frame 0; not set by this tool",
           "before": {"checkoutCommit": B}, "after": {"checkoutCommit": A}, "boxPx": [bw, bh], "light": "the game's own light at each checkout's commit; skin, eye white and hair colour from the seat are the light's",
           "theReadersRowsAtItsOwnFieldOfView": {"tool": "Donnie's head's builder's floor_rows.py and eye_seen.py, as they stand on agent/head-donnie at 5a67929f, unchanged; read on the stills of the folders given by --rows3x (the reader's own 17 degrees)", "rows": rows},
           "cells": cells}, open(os.path.join(a.out, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
