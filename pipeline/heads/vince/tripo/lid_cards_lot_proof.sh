#!/usr/bin/env bash
# The lids at his cards, by lot (lead's B2030 (2): "a by-lot sheet for the readers: his file named, before and after, at
# 13.3 and 26.3 degrees and from the seat, both tiers"). The faces' owner's view of Vince at his cards as lid_cards_px.json
# holds it (the seat's lens, the head's turn of that tick, the balls turned to his cards), at the look down of 0.18 and of
# 0.45, on film and on rough, at 26.3 and at 13.3 degrees upright. In each row the first cell is his file as it came, at
# rest, named (a letter); the two cells after it are the pair before and the pair of this tree, in an order drawn by lot
# for each row (numbers). Each cell is the same box of its still: lidCardsLot.boxInBallGaps times the px between the two
# balls' middles, about the point midway between them; the 26.3 cells are drawn twice as large so the two angles fill
# the same cell. One run of holes.mjs a file draws both angles. No cell says which pair it is. The key goes to the file named fourth, outside the tree, and into no
# record. Run from a tree with nothing uncommitted:
#   bash pipeline/heads/vince/tripo/lid_cards_lot_proof.sh <scratch worktree of the game> <Brandon's file> <the commit of the pair before> <key file, outside the tree> <the sheet's name, without .jpg>
# A sheet already in the tree is not drawn again (lead's B1812 (7)). Two render processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; SRC="${2:?his file}"; BEFORE="${3:?the commit of the pair before}"; KEY="${4:?key file}"; SHEET="${5:?the name of the sheet}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="$ROOT/out/work/vince_tripo/${NOW:0:8}/lidlot"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo; J=$HERE/lid_cards_px.json
[ -e "$OUT/$SHEET.jpg" ] && { echo "$OUT/$SHEET.jpg stands in the tree; name another" >&2; exit 4; }
case "$(readlink -f "$KEY")" in "$ROOT"/*) echo "the key file must stand outside the tree" >&2; exit 4;; esac
rm -rf "$WORK"; mkdir -p "$WORK/before" "$WORK/after" "$WORK/his" "$OUT"
for f in vince-head.film.glb vince-head.rough.glb; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f"; cp "$BUILT/$f" "$WORK/after/$f"; done
g() { python3 -c "import json,sys; v=json.load(open(sys.argv[1]))[sys.argv[2]]; print(','.join(str(x) for x in v) if isinstance(v, list) else v)" $J "$1"; }
python3 - "$J" "$WORK/faces.json" "$WORK/rest.json" <<'P'
import json, sys
F = json.load(open(sys.argv[1]))["faces"]
lit = lambda f: dict(f)   # probeDepth stays: holes.mjs says where the balls' middles stand in the still only where it is asked for the skin's distance (his file's row too: the built head stands hidden under it)
json.dump({k: lit(F[k]) for k in ("d018", "d045")}, open(sys.argv[2], "w")); json.dump({"rest": lit(F["rest"])}, open(sys.argv[3], "w"))
P
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
# one run a file draws both angles: the first place looks at the room's point where aimHead stands at this turn of the head
# (lidCardsLot.aimHeadInTheRoomM, as holes.mjs printed it), the second follows aimHead itself
SHOT="--litonly 1 --px $(g px) --place $(g place) --aim $(python3 -c "import json; print(','.join(str(x) for x in json.load(open('$J'))['lidCardsLot']['aimHeadInTheRoomM']))") --fov 26.3 --name at26p3 --place2 $(g place) --aim2head $(g aimHead) --aim2follows 1 --fov2 13.3 --name2 at13p3 --ride file"
cd "$GAME"
for b in before after; do
  cp "$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb; cp "$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb
  for t in film rough; do
    node src/world/bench/holes.mjs --tier $t $SHOT --out "$WORK/$b/$t" --faces "$(cat "$WORK/faces.json")" > "$WORK/$b/$t.log" 2>&1 &
  done
  wait
done
node src/world/bench/holes.mjs --tier rough $SHOT --out "$WORK/his" --faces "$(cat "$WORK/rest.json")" --raw "$SRC" --rawframe "$FRAME" > "$WORK/his.log" 2>&1
cd "$ROOT"
python3 - "$WORK" "$OUT" "$NOW" "$CH" "$BEFORE" "$GAMEC" "$GAME" "$KEY" "$SHEET" "$SRC" <<'P'
import glob, hashlib, json, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
work, out, now, ch, before, gamec, game, keyfile, sheetname, src = sys.argv[1:11]
C = json.load(open("pipeline/heads/vince/tripo/lid_cards_px.json")); L = C["lidCardsLot"]; W, H = L["cellPx"]; G = 12
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
def blob(p): return subprocess.check_output(["git", "hash-object", p]).decode().strip()
def still(folder, tier, face, name):
    rows = json.load(open(glob.glob(f"{folder}/*.rows.json")[0])); r = [x for x in rows if x["face"] == face and x["place"] == name][0]
    (a, b) = r["ballsMiddlesAtPxLeftThenRight"]; gap = ((a["x"] - b["x"]) ** 2 + (a["y"] - b["y"]) ** 2) ** 0.5; cx, cy = (a["x"] + b["x"]) / 2, (a["y"] + b["y"]) / 2
    hw, hh = L["boxInBallGaps"][0] * gap / 2, L["boxInBallGaps"][0] * gap / 2 * H / W
    im = Image.open(f"{folder}/{tier}.{face}.{name}.lit.png").convert("RGB")
    return im.crop((round(cx - hw), round(cy - hh), round(cx + hw), round(cy + hh))).resize((W, H), Image.LANCZOS), round(gap, 1)
rng = random.SystemRandom(); what = {"before": f"the pair of {before}", "after": f"the pair of {now}"}
rowsOf = [(t, f, n) for t in ("film", "rough") for f in ("d018", "d045") for n in ("at26p3", "at13p3")]
sheet = Image.new("RGB", (3 * W + 2 * G, len(rowsOf) * H + (len(rowsOf) - 1) * G), (255, 255, 255)); d = ImageDraw.Draw(sheet); key = {}; told = []
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
except Exception: font = ImageFont.load_default()
i = 0
for r, (tier, face, name) in enumerate(rowsOf):
    order = list(what); rng.shuffle(order); y = r * (H + G); ang = 26.3 if name == "at26p3" else 13.3
    for c, b in enumerate(["his"] + order):
        if b == "his": im, gap = still(f"{work}/his", "rough", "rest", name); mark = chr(ord("A") + r)
        else: i += 1; im, gap = still(f"{work}/{b}/{tier}", tier, face, name); mark = str(i); key[mark] = {"tier": tier, "lookDown": 0.18 if face == "d018" else 0.45, "uprightDeg": ang, "file": what[b]}
        x = c * (W + G); sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 86, y + 60), fill=(255, 255, 255)); d.text((x + 16, y + 10), mark, fill=(0, 0, 0), font=font)
    told.append({"row": r + 1, "hisFilesCell": chr(ord("A") + r), "theTwoByLot": [str(i - 1), str(i)], "tier": tier, "lookDownOfBothLids": 0.18 if face == "d018" else 0.45, "uprightDeg": ang})
name = f"{out}/{sheetname}.jpg"; sheet.save(name, quality=90)
json.dump({"picture": name, "commit": now, "cells": key}, open(keyfile, "w"), indent=1)
def git(*a): return subprocess.run(["git", *a], cwd=game, capture_output=True, text=True).stdout.strip()
B = "pipeline/heads/vince/tripo/built/"
rec = {"picture": name, "commit": now, "changes": "zero +changes" if int(ch) == 0 else f"+{int(ch)} changes", "headMirrored": False,
       "cells": "each row: the lettered cell is his file as it came, at rest (his file has no shapes), standing where the built head stands in the same room, light, place and box (holes.mjs --raw); the two numbered cells are the two pairs below in an order drawn by lot for that row, in the face the row names; the key is with the lead alone and in no file of the tree",
       "rows": told, "hisFile": {"sha256": sha(src), "inTheTree": False},
       "theTwoPairsByLot": [{"commit": before, B + "vince-head.film.glb": blob(f"{work}/before/vince-head.film.glb"), B + "vince-head.rough.glb": blob(f"{work}/before/vince-head.rough.glb")},
                            {"commit": now, B + "vince-head.film.glb": blob(f"{work}/after/vince-head.film.glb"), B + "vince-head.rough.glb": blob(f"{work}/after/vince-head.rough.glb")}],
       "faces": {k: {q: v for q, v in C["faces"][k].items() if q != "probeDepth"} for k in ("d018", "d045", "rest")}, "noTickRuns": True, "blinkStandsInIt": False,
       "camera": {"placeM": C["place"], "aimInHeadM": C["aimHead"], "follows": "the 13.3 stills follow aimInHeadM; the 26.3 stills look at the room's point where it stands at this turn of the head, lidCardsLot.aimHeadInTheRoomM", "aimHeadInTheRoomM": L["aimHeadInTheRoomM"], "uprightDegOfTheStills": [26.3, 13.3], "pxOfAStill": C["px"],
                  "box": "boxInBallGaps %s times the px between the two balls' middles wide, about the point midway between them, %d by %d px a cell; the 26.3 cells are enlarged about twice (Lanczos) to fill the same cell" % (L["boxInBallGaps"][0], W, H)},
       "theHeadsCommitDrawnOn": gamec, "game": {"scratchWorktreeCommit": gamec, "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines()}}
json.dump(rec, open(name.replace(".jpg", ".record.json"), "w"), indent=1); open(name.replace(".jpg", ".record.json"), "a").write("\n")
print(name, sheet.size, rec["changes"])
P
