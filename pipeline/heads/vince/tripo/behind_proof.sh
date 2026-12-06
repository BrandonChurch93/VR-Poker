#!/usr/bin/env bash
# The skin behind the lips as the seat sees it, the pair before beside this commit's build (lead's B1855 (4)(b), (5)):
# the laugh at jawOpen 0.50 and speech's widest shape from the seat at 26.3 degrees upright, counted (behind_px.py, the bar
# of behind_px.json), and the laugh at 26.3 and at 13.3 degrees upright as the game lights it, one sheet with numbered
# cells. Run from a tree with nothing uncommitted:
#   bash pipeline/heads/vince/tripo/behind_proof.sh <his file, outside the tree> <scratch worktree of the game> <the commit whose built pair stands before> [ear pieces' folder] [a folder holding his.npz and his_net.npz]
# It builds into out/work/vince_tripo/<commit>/shell as pick_proof.sh does (and uses that build if it stands there).
# Two render processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; BEFORE="${3:?the commit before}"; EARS="${4:-}"; SEED="${5:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/before" "$WORK/behind" "$OUT"
if [ -n "$SEED" ]; then for f in his.npz his_net.npz; do [ -e "$WORK/cache/$f" ] || ln -s "$(readlink -f "$SEED/$f")" "$WORK/cache/$f"; done; fi
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py ${EARS:+--ears "$EARS"} "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log" || exit 2
fi
for f in vince-head.film.glb vince-head.rough.glb fit_head.json; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f"; done
J=$HERE/behind_px.json
FACES="$(python3 -c "import json,sys; print(json.dumps(json.load(open(sys.argv[1]))['faces']))" $J)"
PLACE="$(python3 -c "import json,sys; print(','.join(str(x) for x in json.load(open(sys.argv[1]))['place']))" $J)"; AIM="$(python3 -c "import json,sys; print(','.join(str(x) for x in json.load(open(sys.argv[1]))['aimHead']))" $J)"
PX="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['px'])" $J)"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
( cd "$GAME"
  for b in before shell; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in film rough; do
      rm -rf "$ROOT/$WORK/behind/$b/$t"; mkdir -p "$ROOT/$WORK/behind/$b/$t"
      node src/world/bench/holes.mjs --tier $t --litonly 1 --px "$PX" --place "$PLACE" --aim -0.83,1.285,0.0 --fov 26.3 --name at26p3 --place2 "$PLACE" --aim2head "$AIM" --aim2follows 1 --fov2 13.3 --name2 at13p3 --ride file --out "$ROOT/$WORK/behind/$b/$t" --faces "$FACES" > "$ROOT/$WORK/behind/$b/$t.log" 2>&1 &
    done
    wait
  done )
python3 $HERE/behind_px.py "$WORK/behind/before" "$WORK/behind/before.rows.json" "$NOW" "$CH" "$GAMEC" > "$WORK/behind/before.txt"; cat "$WORK/behind/before.txt"
python3 $HERE/behind_px.py "$WORK/behind/shell" "$WORK/behind/shell.rows.json" "$NOW" "$CH" "$GAMEC"; MORE=$?
python3 - "$WORK" "$OUT" "$NOW" "$CH" "$BEFORE" "$GAMEC" "$GAME" <<'P'
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
work, out, now, ch, before, gamec, game = sys.argv[1:8]
S = 960; G = 12; cells = [(t, a, b) for t in ("film", "rough") for a in ("at26p3", "at13p3") for b in ("before", "shell")]
sheet = Image.new("RGB", (2 * S + G, 4 * S + 3 * G), (255, 255, 255)); d = ImageDraw.Draw(sheet); key = {}
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 44)
except Exception: font = ImageFont.load_default()
for i, (t, a, b) in enumerate(cells):
    im = Image.open(f"{work}/behind/{b}/{t}/{t}.laughPeak.{a}.lit.png").convert("RGB").resize((S, S), Image.LANCZOS); x = (i % 2) * (S + G); y = (i // 2) * (S + G)
    sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 62, y + 62), fill=(255, 255, 255)); d.text((x + 20, y + 10), str(i + 1), fill=(0, 0, 0), font=font)
    key[str(i + 1)] = {"tier": t, "uprightDeg": 26.3 if a == "at26p3" else 13.3, "build": f"the pair of {before}" if b == "before" else "this commit's build"}
name = f"{out}/vince_tripo_behind_lips_at26p3_at13p3.jpg"; sheet.save(name, quality=90)
def git(*a): return subprocess.run(["git", *a], cwd=game, capture_output=True, text=True).stdout.strip()
C = json.load(open("pipeline/heads/vince/tripo/behind_px.json"))
rec = {"picture": name, "commit": now, "changes": "zero +changes" if int(ch) == 0 else f"+{int(ch)} changes", "headMirrored": False, "cells": key,
       "face": {"name": "the laugh at jawOpen 0.50", "shapes": C["faces"]["laughPeak"]["shapes"], "gameTurn": C["faces"]["laughPeak"]["gameTurn"]},
       "laugh": {"startTick": None, "noTickRuns": True, "weights": "fixed, set on the head as given", "blinkStandsInIt": False, "dart": 0},
       "camera": {"placeM": C["place"], "aimInHeadM": C["aimHead"], "follows": True, "uprightDeg": [26.3, 13.3], "pxDrawn": C["px"], "pxOfACell": S},
       "theToothpicksRide": "holes.mjs --ride file: laid at its rest plus the sum of weight x extras.rideM of the head's own file in both builds",
       "theSkinBehindTheLipsPx": {"how": C["what"], "thePairBefore": json.load(open(f"{work}/behind/before.rows.json"))["stills"], "thisCommitsBuild": json.load(open(f"{work}/behind/shell.rows.json"))["stills"]},
       "theHeadsCommitDrawnOn": gamec, "game": {"scratchWorktreeCommit": gamec, "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines()}}
json.dump(rec, open(name.replace(".jpg", ".record.json"), "w"), indent=1); open(name.replace(".jpg", ".record.json"), "a").write("\n")
print(name, sheet.size, rec["changes"])
P
exit $MORE
