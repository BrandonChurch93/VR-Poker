#!/usr/bin/env bash
# The hairline step's kinds side by side for readers who are not told which is which (lead's B1916 (5), (6)): the rough
# file before the step, the rough file of a pair named as <the pair with the step before>, and the same file after
# hairline_step.sh as hairline_step.json now names it; at rest from the seat at 26.3 and at 13.3 degrees upright (the 13.3
# one aimed at the front hairline). Six numbered cells, three in a row, each row's order drawn by lot; the key goes to
# the file named last, outside the tree, and into no record. Run from a tree with nothing uncommitted:
#   bash pipeline/heads/vince/tripo/hairline_lot_proof.sh <a tree of his branch at hisCommit> <Brandon's file> <scratch worktree of the game> <the commit whose built rough file is fit_head.py's> <the pair with the step before> <key file, outside the tree> [the sheet's name, without .jpg]
# A sheet already in the tree is not drawn again: a later kind's sheet takes a name of its own (lead's B1812 (7)).
# Two render processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
HIS="${1:?his tree}"; SRC="${2:?his file}"; GAME="${3:?the scratch worktree}"; BEFORE="${4:?the commit before}"; MID="${5:?the pair with the step before}"; KEY="${6:?key file}"; SHEET="${7:-vince_tripo_hairline_kinds_by_lot_at26p3_at13p3}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="out/work/vince_tripo/${NOW:0:8}/hairlot"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/before" "$WORK/mid" "$WORK/after" "$OUT"
for f in vince-head.film.glb vince-head.rough.glb; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f"; done
cp "$WORK/before/vince-head.film.glb" "$WORK/after/vince-head.film.glb"; cp "$WORK/before/vince-head.film.glb" "$WORK/mid/vince-head.film.glb"
git show "$MID:$BUILT/vince-head.rough.glb" > "$WORK/mid/vince-head.rough.glb"
bash $HERE/hairline_step.sh "$HIS" "$SRC" "$WORK/before/vince-head.rough.glb" "$WORK/after/vince-head.rough.glb" "$WORK/after/hairline_step.json" || exit $?
python3 - "$WORK/faces.json" <<'P'
import json, sys
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
T = json.load(open('pipeline/heads/vince/tripo/tripo.json')); M = T['openingProof']; F = json.load(open('pipeline/heads/vince/presets.json'))['faces']
json.dump({'rest': {'shapes': F['rest'], 'eyes': eye_turn.turns(F['rest']), 'gameTurn': {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}}}, open(sys.argv[1], 'w'))
P
AIM="$(python3 -c "import json; print(','.join(repr(v) for v in json.load(open('$HERE/hairline_step.json'))['proof']['aimHeadM']))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
( cd "$GAME"
  for b in before mid after; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    rm -rf "$ROOT/$WORK/$b/stills"; mkdir -p "$ROOT/$WORK/$b/stills"
    node src/world/bench/holes.mjs --tier rough --litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 26.3 --name at26p3 --place2 0,1.2,0.9 --aim2head "$AIM" --aim2follows 1 --fov2 13.3 --name2 at13p3 --ride file --out "$ROOT/$WORK/$b/stills" --faces "$(cat "$ROOT/$WORK/faces.json")" > "$ROOT/$WORK/$b/stills.log" 2>&1
  done )
[ -e "$OUT/$SHEET.jpg" ] && { echo "$OUT/$SHEET.jpg stands in the tree; name another" >&2; exit 4; }
python3 - "$WORK" "$OUT" "$NOW" "$CH" "$BEFORE" "$GAMEC" "$GAME" "$MID" "$KEY" "$SHEET" <<'P'
import json, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
work, out, now, ch, before, gamec, game, mid, keyfile, sheetname = sys.argv[1:11]
C = json.load(open("pipeline/heads/vince/tripo/hairline_step.json")); S = C["proof"]["pxOfACell"]; G = 12
rng = random.SystemRandom(); what = {"before": f"the rough file of {before}, before the step", "mid": f"the rough file of the pair {mid}", "after": "the same file as the first after the hairline step as hairline_step.json names it"}
sheet = Image.new("RGB", (3 * S + 2 * G, 2 * S + G), (255, 255, 255)); d = ImageDraw.Draw(sheet); key = {}
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 44)
except Exception: font = ImageFont.load_default()
i = 0
for r, a in enumerate(("at26p3", "at13p3")):
    order = ["before", "mid", "after"]; rng.shuffle(order)
    for c, b in enumerate(order):
        i += 1; im = Image.open(f"{work}/{b}/stills/rough.rest.{a}.lit.png").convert("RGB").resize((S, S), Image.LANCZOS); x = c * (S + G); y = r * (S + G)
        sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 62, y + 62), fill=(255, 255, 255)); d.text((x + 20, y + 10), str(i), fill=(0, 0, 0), font=font)
        key[str(i)] = {"uprightDeg": 26.3 if a == "at26p3" else 13.3, "file": what[b]}
name = f"{out}/{sheetname}.jpg"; sheet.save(name, quality=90)
json.dump({"picture": name, "commit": now, "cells": key}, open(keyfile, "w"), indent=1)
def git(*a): return subprocess.run(["git", *a], cwd=game, capture_output=True, text=True).stdout.strip()
T = json.load(open("pipeline/heads/vince/tripo/tripo.json")); M = T["openingProof"]
rec = {"picture": name, "commit": now, "changes": "zero +changes" if int(ch) == 0 else f"+{int(ch)} changes", "headMirrored": False,
       "cells": "six numbered cells: 1 to 3 at 26.3 degrees upright, 4 to 6 at 13.3; in each row the three files below in an order drawn by lot; the key is with the lead alone and in no file of the tree",
       "theThreeFiles": sorted(what.values()), "tier": "rough",
       "face": {"name": "rest", "gameTurn": {"yawDeg": M["turnDeg"], "pitchDeg": 0, "neckShare": M["neckShare"]}, "noTickRuns": True, "blinkStandsInIt": False},
       "camera": {"placeM": [0, 1.2, 0.9], "at26p3": {"aimM": [-0.83, 1.285, 0.0], "uprightDeg": 26.3}, "at13p3": {"aimInHeadM": C["proof"]["aimHeadM"], "follows": True, "uprightDeg": 13.3}, "pxOfACell": S},
       "theStep": json.load(open(f"{work}/after/hairline_step.json")),
       "theHeadsCommitDrawnOn": gamec, "game": {"scratchWorktreeCommit": gamec, "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines()}}
json.dump(rec, open(name.replace(".jpg", ".record.json"), "w"), indent=1); open(name.replace(".jpg", ".record.json"), "a").write("\n")
print(name, sheet.size, rec["changes"])
P
