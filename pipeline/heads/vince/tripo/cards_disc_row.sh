#!/usr/bin/env bash
# The dark disc at his cards, as the page draws it (lead's B2243 (3): "draw one row of three cells at 13.3 degrees on both
# tiers, at his cards: his file; the pair as the page draws it today; the pair on the faces' 5264c163d, which aims each eye
# by its own forward. If the disc still does not show there, the row says which holds it: the ball's aim or the lid's
# cover."). Every cell is the page's own draw (cards_cells.mjs: the page in capture at hand.deal, seed 2, stepped by its
# own clock to the tick named third, the capture's free camera at lid_cards_px.json's place, 13.3 degrees upright, aimed at
# the room's point where its aimHead stands at that tick). This script sets no shape and turns no ball.
#   row 1 film, row 2 rough. Cell 1 of a row: his file as it came, standing where the built head stands at that tick (on
#   the heads' commit named second). Cell 2: the pair of this tree on the heads' commit named second. Cell 3: the pair on
#   the faces' commit named fourth as it is, when its src/faces/heads.own.json holds an entry for Vince (the record says
#   so and gives it); when it holds none (a man with no entry is aimed as before), a TRIAL entry is laid in the SCRATCH
#   copy's file only: each ball's painted disc's angle at rest as eye_lines.py read it on this pair (the rows file named
#   fifth). A trial entry goes into no repo.
# Each cell is the same box of its still as the by-lot sheets': lidCardsLot.boxInBallGaps times the px between the two
# balls' middles, about the point midway between them. A cell carries a letter and nothing else; the record says which is
# which and holds every number read. The run stops if in any cell his look is not "cards" or a blink stands (eyeBlink
# over 0.02). The scratch worktree is put back to the commit it stood on. Run from a tree with nothing uncommitted:
#   bash pipeline/heads/vince/tripo/cards_disc_row.sh <scratch worktree of the game> <the heads' commit> <tick> <the faces' commit> <eye_lines rows json of this pair> <Brandon's file> <the sheet's name, without .jpg>
# A sheet already in the tree is not drawn again (lead's B1812 (7)). Two render processes at a time.
# CARDS_ROW_OUT names another folder for the sheet and CARDS_ROW_PX another size of a still (a trial run before the
# commit; the proof is drawn with neither, at lid_cards_px.json's px; the record holds the px of the stills it was cut from).
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; HEADS="${2:?the commit of the heads}"; TICK="${3:?the tick}"; FACES="${4:?the commit of the faces}"; ROWS="${5:?eye_lines rows json}"; SRC="${6:?his file}"; SHEET="${7:?the name of the sheet}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="$ROOT/out/work/vince_tripo/${NOW:0:8}/cardsrow"
BUILT=pipeline/heads/vince/tripo/built; OUT="${CARDS_ROW_OUT:-pipeline/look/bench/vince_head_tripo}"; HERE=pipeline/heads/vince/tripo; J=$HERE/lid_cards_px.json
[ -e "$OUT/$SHEET.jpg" ] && { echo "$OUT/$SHEET.jpg stands; name another" >&2; exit 4; }
rm -rf "$WORK"; mkdir -p "$WORK" "$OUT"
g() { python3 -c "import json,sys; v=json.load(open(sys.argv[1]))[sys.argv[2]]; print(','.join(str(x) for x in v) if isinstance(v, list) else v)" $J "$1"; }
# the discs (each ball's painted disc's middle in the ball's own axes) and the trial entry, from the rows file; the rows
# file must have been read on the pair of this tree
python3 - "$ROWS" "$WORK/discs.json" "$WORK/entry.json" "$BUILT" <<'P' || exit 5
import hashlib, json, subprocess, sys
r = json.load(open(sys.argv[1])); built = sys.argv[4]; entry = {}
for t in ("film", "rough"):
    p = f"{built}/vince-head.{t}.glb"; b = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    if r["pair"][p] != b: sys.exit(f"{sys.argv[1]} was read on {r['pair'][p]}, not on this tree's {p} ({b})")
    e = {s: r["atRest"][t][s]["discAtRestInTheHeadFilesAxes"] for s in ("left", "right")}
    # the signs of applyFace: yaw to his left is positive, pitch down is positive
    entry[t] = {"readOnSha256": [hashlib.sha256(open(p, "rb").read()).hexdigest()], "eyeOwnDegrees": {s: {"yaw": e[s]["toHisLeftDeg"], "pitch": -e[s]["upDeg"]} for s in e}}
import math
def way(e): y, u = math.radians(e["toHisLeftDeg"]), math.radians(e["upDeg"]); return [math.sin(y) * math.cos(u), math.sin(u), math.cos(y) * math.cos(u)]   # +x his left, +y up, +z the head file's forward
D = {t: {s: r["atRest"][t][s]["inTheBallsOwnAxes"] for s in ("left", "right")} for t in ("film", "rough")}
D["atRestInTheHeadFilesAxes"] = {t: {s: way(r["atRest"][t][s]["discAtRestInTheHeadFilesAxes"]) for s in ("left", "right")} for t in ("film", "rough")}
json.dump(D, open(sys.argv[2], "w"))
json.dump(entry, open(sys.argv[3], "w"), indent=1)
P
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
SHOT="--tick $TICK --px ${CARDS_ROW_PX:-$(g px)} --place $(g place) --aimhead $(g aimHead) --fov 13.3 --discs $WORK/discs.json"
WAS="$(git -C "$GAME" rev-parse HEAD)"
back() { git -C "$GAME" checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb src/faces 2>/dev/null; git -C "$GAME" checkout -q --detach "$WAS"; }
trap back EXIT
lay() { # the scratch worktree at a commit, the pair of this tree laid over the old head, the tool beside the game's bench
  git -C "$GAME" checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb src/faces 2>/dev/null
  git -C "$GAME" checkout -q --detach "$1" || exit 6
  [ "$(git -C "$GAME" rev-parse HEAD)" = "$(git -C "$GAME" rev-parse "$1^{commit}")" ] || exit 6
  cp "$ROOT/$BUILT/vince-head.film.glb" "$ROOT/$BUILT/vince-head.rough.glb" "$GAME/public/assets/men/"; cp "$ROOT/$HERE/cards_cells.mjs" "$GAME/src/world/bench/cards_cells.mjs"
}
two() { # $1 the folder's name; the rest goes to the tool on both tiers
  local n="$1"; shift
  for t in film rough; do ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier $t --out "$WORK/$n" --name "$n" $SHOT "$@" > "$WORK/$n.$t.log" 2>&1 ) & done; wait
  for t in film rough; do [ -s "$WORK/$n/$t.$n.json" ] || { echo "$n $t: no reading; see $WORK/$n.$t.log" >&2; tail -5 "$WORK/$n.$t.log" >&2; exit 7; }; done
}
lay "$HEADS"; HEADSC="$(git -C "$GAME" rev-parse HEAD)"; git -C "$GAME" status --porcelain --untracked-files=no > "$WORK/today.changed"
two today
two his --raw "$SRC" --rawframe "$FRAME"
lay "$FACES"; FACESC="$(git -C "$GAME" rev-parse HEAD)"; git -C "$GAME" show "$FACESC:src/faces/heads.own.json" > "$WORK/heads.own.was.json"
python3 - "$GAME/src/faces/heads.own.json" "$WORK/entry.json" <<'P' || exit 8
import json, sys
j = json.load(open(sys.argv[1]))
if "Vince" not in j: j["Vince"] = json.load(open(sys.argv[2])); json.dump(j, open(sys.argv[1], "w"), indent=1)   # a commit that holds an entry for Vince is drawn as it is: nothing is laid
P
git -C "$GAME" status --porcelain --untracked-files=no > "$WORK/faces.changed"
two faces
back; trap - EXIT
python3 - "$WORK" "$OUT" "$NOW" "$CH" "$HEADSC" "$FACESC" "$SHEET" "$SRC" "$TICK" "$ROWS" <<'P'
import hashlib, json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
work, out, now, ch, headsc, facesc, sheetname, src, tick, rowsfile = sys.argv[1:11]
C = json.load(open("pipeline/heads/vince/tripo/lid_cards_px.json")); L = C["lidCardsLot"]; W, H = L["cellPx"]; G = 12
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
def blob(*a): return subprocess.check_output(["git", "hash-object", *a]).decode().strip()
def show(spec): return subprocess.run(["git", "rev-parse", spec], capture_output=True, text=True).stdout.strip()
was = json.load(open(f"{work}/heads.own.was.json"))
kinds = [("his", "his file as it came, standing where the built head stands at that tick, on the heads' commit"), ("today", "the pair of this tree on the heads' commit"), ("faces", "the pair of this tree on the faces' commit (see vincesEntryOnTheFacesCommit)")]
sheet = Image.new("RGB", (3 * W + 2 * G, 2 * H + G), (255, 255, 255)); d = ImageDraw.Draw(sheet); cells = {}; bad = []
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
except Exception: font = ImageFont.load_default()
for r, tier in enumerate(("film", "rough")):
    for c, (k, what) in enumerate(kinds):
        j = json.load(open(f"{work}/{k}/{tier}.{k}.json")); a, b = j["balls"]["left"]["middlePx"], j["balls"]["right"]["middlePx"]
        gap = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5; cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; hw = L["boxInBallGaps"][0] * gap / 2; hh = hw * H / W
        box = (round(cx - hw), round(cy - hh), round(cx + hw), round(cy + hh)); im = Image.open(f"{work}/{k}/{tier}.{k}.png").convert("RGB").crop(box).resize((W, H), Image.LANCZOS)
        mark = chr(ord("A") + 3 * r + c); x, y = c * (W + G), r * (H + G); sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 86, y + 60), fill=(255, 255, 255)); d.text((x + 16, y + 10), mark, fill=(0, 0, 0), font=font)
        blink = max(j["shapes"].get("eyeBlinkLeft", 0), j["shapes"].get("eyeBlinkRight", 0))
        if j["vince"]["lookAt"] != "cards": bad.append(f"{mark}: his look is {j['vince']['lookAt']}, not cards")
        if blink > 0.02: bad.append(f"{mark}: a blink stands ({blink})")
        cells[mark] = {"tier": tier, "what": what, "theHeadsCommitDrawnOn": facesc if k == "faces" else headsc, "tick": j["tick"], "presetStartsAtTick": j["at"]["presetStartsAtTick"], "hisLook": j["vince"], "shapesOnTheHeadsSkin": j["shapes"], "blinkStandsInIt": blink > 0.02,
                       "stillPx": j["px"], "boxOfTheStillPx": list(box), "pxBetweenTheBallsMiddles": round(gap, 1), "cellPxAStillPx": round(W / (2 * hw), 4), "balls": j["balls"], "pxRead": j.get("pxRead"), "hisFileStandsIn": j.get("raw")}
name = f"{out}/{sheetname}.jpg"; sheet.save(name, quality=90)
B = "pipeline/heads/vince/tripo/built/"; P = "public/assets/men/"
rec = {"picture": name, "commit": now, "changes": "zero +changes" if int(ch) == 0 else f"+{int(ch)} changes", "headMirrored": False,
       "what": "one row of three cells a tier (row 1 film, row 2 rough), every cell the page's own draw of the same tick of hand.deal seed 2, at which his look is at his cards and no blink stands; the cells carry letters only, `cells` says which is which",
       "theHeadsCommit": headsc, "theFacesCommit": facesc, "tick": int(tick), "blinkStandsInIt": any(v["blinkStandsInIt"] for v in cells.values()), "notAsAsked": bad,
       "thePair": {"heldAt": B, B + "vince-head.film.glb": {"blob": blob(B + "vince-head.film.glb"), "sha256": sha(B + "vince-head.film.glb")}, B + "vince-head.rough.glb": {"blob": blob(B + "vince-head.rough.glb"), "sha256": sha(B + "vince-head.rough.glb")}},
       "theOldHead": {"heldAt": P, P + "vince-head.film.glb": show("HEAD:" + P + "vince-head.film.glb"), P + "vince-head.rough.glb": show("HEAD:" + P + "vince-head.rough.glb")},
       "hisFile": {"sha256": sha(src), "inTheTree": False},
       "vincesEntryOnTheFacesCommit": ({"itsOwn": True, "laidByThisRun": False, "src/faces/heads.own.json": {"Vince": was["Vince"]}} if "Vince" in was else
                                       {"itsOwn": False, "laidByThisRun": True, "laidIn": "the scratch worktree's src/faces/heads.own.json at the faces' commit, for cells C and F only; in no repo and no commit", "readFrom": rowsfile, "rowsFileBlob": blob(rowsfile), "Vince": json.load(open(f"{work}/entry.json"))}),
       "theFacesCommitsFileHeldEntriesFor": [k for k in was if k not in ("what", "readBy")],
       "scratchWorktreeChanged": {"onTheHeadsCommit": open(f"{work}/today.changed").read().splitlines(), "onTheFacesCommit": open(f"{work}/faces.changed").read().splitlines()},
       "camera": {"placeM": C["place"], "aimInHeadM": C["aimHead"], "uprightDeg": 13.3, "pxOfAStill": cells["A"]["stillPx"], "box": "boxInBallGaps %s times the px between the two balls' middles wide, about the point midway between them, %d by %d px a cell" % (L["boxInBallGaps"][0], W, H)},
       "howThePxAreRead": "cards_cells.mjs: the page's scene at that tick drawn again through the still's lens without light, one ball with its own painted picture and all else plain blue; once with all parts of the head drawn, once with every part of the head but that ball left undrawn; px of a still, not of a cell (a cell's px is cellPxAStillPx squared times as many); not read on his file, which has no ball: in his file's cells `balls` holds only where the hidden built head's balls stand, and discWithNoLookLaid... is the angle his painted eye stands at",
       "cells": cells}
open(name.replace(".jpg", ".record.json"), "w").write(json.dumps(rec, indent=1) + "\n")
print(name, sheet.size, rec["changes"]); [print("NOT AS ASKED:", b) for b in bad]
sys.exit(9 if bad else 0)
P
