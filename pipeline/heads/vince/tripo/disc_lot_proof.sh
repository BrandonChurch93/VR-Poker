#!/usr/bin/env bash
# The painted eye by lot, as the page draws it (lead's B2300 (3): "a sheet by lot for the readers (as built against the
# trial; held on the player and at his cards; 13.3 degrees; both tiers)"). Every cell is the page's own draw
# (cards_cells.mjs: the page in capture at hand.deal, seed 2, stepped by its own clock to a tick, drawn by its own draw
# through the capture's free camera at lid_cards_px.json's place, 13.3 degrees upright, aimed at the room's point where its
# aimHead stands at that tick; lead's B2318: his file too goes through the page's material and grade). This script sets
# no shape and turns no ball. Four rows: film held on the player, film at his cards, rough held on the player, rough at
# his cards. In each row the first cell is his file as it came, standing where the built head stands at that tick, named
# (a letter); the two cells after it are the pair before and the pair of this tree in an order drawn by lot for each row
# (numbers). Each cell is a box of its still about the point midway between the two balls' middles: disc_lot.json's
# boxInBallGaps for the row times the px between the two balls' middles wide. No cell says which pair it is. The key, with what
# was read in each numbered cell, goes to the file named fourth, outside the tree, and into no record. The run stops if
# in a cell his look is not the row's or a blink stands (eyeBlink over disc_lot.json's blinkOver; the page itself holds eyeBlink at 0.053 while he
# looks at the player, tick after tick, which is the look's own lid and no blink: the record gives the value read). Run
# from a tree with nothing uncommitted:
#   bash pipeline/heads/vince/tripo/disc_lot_proof.sh <scratch worktree of the game, at the heads' commit> <Brandon's file> <the commit of the pair before> <key file, outside the tree> <the sheet's name, without .jpg> <tick held on the player> <tick at his cards>
# A sheet already in the tree is not drawn again (lead's B1812 (7)). Two render processes at a time.
# DISC_LOT_OUT names another folder for the sheet and DISC_LOT_PX another size of a still (a trial run before the commit;
# the proof is drawn with neither; the record holds the px of the stills it was cut from). With DISC_LOT_OUT,
# DISC_LOT_KEPT names a work folder of an earlier trial whose stills are cut again and nothing is drawn.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; SRC="${2:?his file}"; BEFORE="${3:?the commit of the pair before}"; KEY="${4:?key file}"; SHEET="${5:?the name of the sheet}"; TP="${6:?the tick held on the player}"; TC="${7:?the tick at his cards}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="$ROOT/out/work/vince_tripo/${NOW:0:8}/disclot"
BUILT=pipeline/heads/vince/tripo/built; OUT="${DISC_LOT_OUT:-pipeline/look/bench/vince_head_tripo}"; HERE=pipeline/heads/vince/tripo; J=$HERE/lid_cards_px.json
[ -e "$OUT/$SHEET.jpg" ] && { echo "$OUT/$SHEET.jpg stands; name another" >&2; exit 4; }
case "$(readlink -f "$KEY")" in "$ROOT"/*) echo "the key file must stand outside the tree" >&2; exit 4;; esac
KEPT=""; [ -n "${DISC_LOT_OUT:-}" ] && KEPT="${DISC_LOT_KEPT:-}"
if [ -n "$KEPT" ]; then WORK="$KEPT"; else
rm -rf "$WORK"; mkdir -p "$WORK/before" "$WORK/after" "$WORK/his" "$OUT"
for f in vince-head.film.glb vince-head.rough.glb; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f" || exit 5; cp "$BUILT/$f" "$WORK/after/$f"; done
g() { python3 -c "import json,sys; v=json.load(open(sys.argv[1]))[sys.argv[2]]; print(','.join(str(x) for x in v) if isinstance(v, list) else v)" $J "$1"; }
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
SHOT="--px ${DISC_LOT_PX:-$(g px)} --place $(g place) --aimhead $(g aimHead) --fov 13.3"
cp $HERE/cards_cells.mjs "$GAME/src/world/bench/cards_cells.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
for b in before after; do
  cp "$WORK/$b/vince-head.film.glb" "$WORK/$b/vince-head.rough.glb" "$GAME/public/assets/men/"
  for look in player:$TP cards:$TC; do
    n="${look%%:*}"; k="${look##*:}"
    for t in film rough; do ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier $t --out "$WORK/$b" --name "$n" --tick "$k" $SHOT > "$WORK/$b.$t.$n.log" 2>&1 ) & done; wait
    for t in film rough; do [ -s "$WORK/$b/$t.$n.json" ] || { echo "$b $t $n: no reading; see $WORK/$b.$t.$n.log" >&2; tail -5 "$WORK/$b.$t.$n.log" >&2; exit 7; }; done
  done
done
for look in player:$TP cards:$TC; do
  n="${look%%:*}"; k="${look##*:}"
  ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier rough --out "$WORK/his" --name "$n" --tick "$k" $SHOT --raw "$SRC" --rawframe "$FRAME" > "$WORK/his.$n.log" 2>&1 ) &
done; wait
for n in player cards; do [ -s "$WORK/his/rough.$n.json" ] || { echo "his file $n: no reading; see $WORK/his.$n.log" >&2; tail -5 "$WORK/his.$n.log" >&2; exit 7; }; done
fi
mkdir -p "$OUT"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
python3 - "$WORK" "$OUT" "$NOW" "$CH" "$BEFORE" "$GAMEC" "$GAME" "$KEY" "$SHEET" "$SRC" <<'P'
import hashlib, json, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
work, out, now, ch, before, gamec, game, keyfile, sheetname, src = sys.argv[1:11]
C = json.load(open("pipeline/heads/vince/tripo/lid_cards_px.json")); L = json.load(open("pipeline/heads/vince/tripo/disc_lot.json")); W, H = L["cellPx"]; G = 12
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
def blob(p): return subprocess.check_output(["git", "hash-object", p]).decode().strip()
def show(spec): return subprocess.run(["git", "rev-parse", spec], capture_output=True, text=True).stdout.strip()
def cell(folder, tier, n):
    j = json.load(open(f"{folder}/{tier}.{n}.json")); a, b = j["balls"]["left"]["middlePx"], j["balls"]["right"]["middlePx"]
    gap = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5; cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; hw = L["boxInBallGaps"][n] * gap / 2; hh = hw * H / W
    box = (round(cx - hw), round(cy - hh), round(cx + hw), round(cy + hh))
    return Image.open(f"{folder}/{tier}.{n}.png").convert("RGB").crop(box).resize((W, H), Image.LANCZOS), j, box, gap
rng = random.SystemRandom(); what = {"before": f"the pair of {before}", "after": f"the pair of {now}"}; wants = L["looks"]; over = L["blinkOver"]
rowsOf = [(t, n) for t in ("film", "rough") for n in ("player", "cards")]
sheet = Image.new("RGB", (3 * W + 2 * G, len(rowsOf) * H + (len(rowsOf) - 1) * G), (255, 255, 255)); d = ImageDraw.Draw(sheet); key = {}; told = []; bad = []
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
except Exception: font = ImageFont.load_default()
i = 0
for r, (tier, n) in enumerate(rowsOf):
    order = list(what); rng.shuffle(order); y = r * (H + G); seen = []
    for c, b in enumerate(["his"] + order):
        if b == "his": im, j, box, gap = cell(f"{work}/his", "rough", n); mark = chr(ord("A") + r)
        else:
            i += 1; im, j, box, gap = cell(f"{work}/{b}", tier, n); mark = str(i)
            key[mark] = {"tier": tier, "row": r + 1, "file": what[b], "balls": j["balls"], "pxRead": j.get("pxRead")}
        blink = max(j["shapes"].get("eyeBlinkLeft", 0), j["shapes"].get("eyeBlinkRight", 0))
        if j["vince"]["lookAt"] != wants[n]: bad.append(f"{mark}: his look is {j['vince']['lookAt']}, not {wants[n]}")
        if blink > over: bad.append(f"{mark}: a blink stands ({blink})")
        seen.append((j, box, gap, blink))
        x = c * (W + G); sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 86, y + 60), fill=(255, 255, 255)); d.text((x + 16, y + 10), mark, fill=(0, 0, 0), font=font)
    j, box, gap, blink = seen[1]
    if seen[1][0]["shapes"] != seen[2][0]["shapes"] or seen[1][0]["tick"] != seen[2][0]["tick"]: bad.append(f"row {r + 1}: the two pairs were not drawn in the same face of the page")
    told.append({"row": r + 1, "hisFilesCell": chr(ord("A") + r), "theTwoByLot": [str(i - 1), str(i)], "tier": tier, "held": "on the player" if n == "player" else "at his cards", "uprightDeg": 13.3,
                 "tick": j["tick"], "presetStartsAtTick": j["at"]["presetStartsAtTick"], "hisLook": j["vince"], "shapesOnTheHeadsSkinInBothNumberedCells": j["shapes"], "blinkStandsInIt": any(s[3] > over for s in seen), "eyeBlinkOnTheSkinInTheThreeCells": [s[3] for s in seen],
                 "stillPx": j["px"], "boxOfTheStillPx": list(box), "pxBetweenTheBallsMiddles": round(gap, 1), "cellPxAStillPx": round(W / (box[2] - box[0]), 4), "hisFileStandsIn": seen[0][0].get("raw")})
name = f"{out}/{sheetname}.jpg"; sheet.save(name, quality=90)
json.dump({"picture": name, "commit": now, "cells": key}, open(keyfile, "w"), indent=1)
def git(*a): return subprocess.run(["git", *a], cwd=game, capture_output=True, text=True).stdout.strip()
B = "pipeline/heads/vince/tripo/built/"; P = "public/assets/men/"
rec = {"picture": name, "commit": now, "changes": "zero +changes" if int(ch) == 0 else f"+{int(ch)} changes", "headMirrored": False,
       "cells": "each row: the lettered cell is his file as it came, standing where the built head stands at that tick, drawn by the page's own draw (cards_cells.mjs --raw); the two numbered cells are the two pairs below in an order drawn by lot for that row; the key is with the lead alone and in no record",
       "rows": told, "hisFile": {"sha256": sha(src), "inTheTree": False},
       "theTwoPairsByLot": [{"commit": before, B + "vince-head.film.glb": blob(f"{work}/before/vince-head.film.glb"), B + "vince-head.rough.glb": blob(f"{work}/before/vince-head.rough.glb")},
                            {"commit": now, B + "vince-head.film.glb": blob(f"{work}/after/vince-head.film.glb"), B + "vince-head.rough.glb": blob(f"{work}/after/vince-head.rough.glb")}],
       "thePairIsHeldAt": B, "theOldHead": {"heldAt": P, P + "vince-head.film.glb": show("HEAD:" + P + "vince-head.film.glb"), P + "vince-head.rough.glb": show("HEAD:" + P + "vince-head.rough.glb")},
       "theTicksRun": "the page's own clock, hand.deal, seed 2, from the preset's start to each row's tick; no shape set and no ball turned by this tool", "blinkStandsInIt": any(t["blinkStandsInIt"] for t in told), "notAsAsked": bad,
       "camera": {"placeM": C["place"], "aimInHeadM": C["aimHead"], "uprightDeg": 13.3, "pxOfAStill": told[0]["stillPx"], "box": "disc_lot.json's boxInBallGaps for the row (%s held on the player, %s at his cards) times the px between the two balls' middles wide, about the point midway between them, %d by %d px a cell (Lanczos; each row's cellPxAStillPx says how many px of a cell stand for one of its still)" % (L["boxInBallGaps"]["player"], L["boxInBallGaps"]["cards"], W, H)},
       "theHeadsCommitDrawnOn": gamec, "game": {"scratchWorktreeCommit": gamec, "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines()}}
open(name.replace(".jpg", ".record.json"), "w").write(json.dumps(rec, indent=1) + "\n")
print(name, sheet.size, rec["changes"]); [print("NOT AS ASKED:", b) for b in bad]
sys.exit(9 if bad else 0)
P
