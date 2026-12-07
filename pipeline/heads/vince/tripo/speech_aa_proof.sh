#!/usr/bin/env bash
# Speech's widest shape (viseme_aa at 1) from the seat, the pair before beside the pair now (lead's B1859 (2), B1938 (3)):
# both tiers, lit, at 26.3 degrees upright on the whole head and at 13.3 aimed at the mouth. Eight numbered cells: 1 to 4
# film, 5 to 8 rough; in each row the pair before at 26.3, the pair now at 26.3, the pair before at 13.3, the pair now at
# 13.3. The record beside the sheet says which is which; the picture carries numbers only. Run from a tree with nothing
# uncommitted, after the pair is built from this commit into <folder with the pair now>:
#   bash pipeline/heads/vince/tripo/speech_aa_proof.sh <scratch worktree of the game> <the commit of the pair before> <folder with the pair now> [the sheet's name, without .jpg]
# A sheet already in the tree is not drawn again (lead's B1812 (7)). One render process at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; BEFORE="${2:?the commit of the pair before}"; PAIR="$(readlink -f "${3:?the pair now}")"; SHEET="${4:-vince_tripo_speech_aa_at26p3_at13p3}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="$ROOT/out/work/vince_tripo/${NOW:0:8}/speech_aa"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
[ -e "$OUT/$SHEET.jpg" ] && { echo "$OUT/$SHEET.jpg stands in the tree; name another" >&2; exit 4; }
rm -rf "$WORK"; mkdir -p "$WORK/before" "$WORK/after" "$OUT"
for f in vince-head.film.glb vince-head.rough.glb; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f"; cp "$PAIR/$f" "$WORK/after/$f"; done
FACES="$(python3 -c "
import json; F = json.load(open('$HERE/behind_px.json'))['faces']['speechAa']; F = {k: v for k, v in F.items() if k != 'probeBehind'}; print(json.dumps({'speechAa': F}))")"
AIM="$(python3 -c "import json; print(','.join(str(x) for x in json.load(open('$HERE/behind_px.json'))['aimHead']))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
( cd "$GAME"
  for b in before after; do
    cp "$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in film rough; do
      mkdir -p "$WORK/$b/$t"
      node src/world/bench/holes.mjs --tier $t --litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 26.3 --name at26p3 --place2 0,1.2,0.9 --aim2head "$AIM" --aim2follows 1 --fov2 13.3 --name2 at13p3 --ride file --out "$WORK/$b/$t" --faces "$FACES" > "$WORK/$b/$t.log" 2>&1
    done
  done )
python3 - "$WORK" "$OUT" "$NOW" "$CH" "$BEFORE" "$GAMEC" "$GAME" "$SHEET" "$PAIR" <<'P'
import hashlib, json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
work, out, now, ch, before, gamec, game, sheetname, pair = sys.argv[1:10]
S = 720; G = 12; sheet = Image.new("RGB", (4 * S + 3 * G, 2 * S + G), (255, 255, 255)); d = ImageDraw.Draw(sheet); cells = {}
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 44)
except Exception: font = ImageFont.load_default()
i = 0
for r, t in enumerate(("film", "rough")):
    for c, (a, b) in enumerate((("at26p3", "before"), ("at26p3", "after"), ("at13p3", "before"), ("at13p3", "after"))):
        i += 1; im = Image.open(f"{work}/{b}/{t}/{t}.speechAa.{a}.lit.png").convert("RGB").resize((S, S), Image.LANCZOS); x = c * (S + G); y = r * (S + G)
        sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 62, y + 62), fill=(255, 255, 255)); d.text((x + 20, y + 10), str(i), fill=(0, 0, 0), font=font)
        cells[str(i)] = {"tier": t, "uprightDeg": 26.3 if a == "at26p3" else 13.3, "pair": f"the pair of {before}" if b == "before" else f"the pair built from {now}"}
name = f"{out}/{sheetname}.jpg"; sheet.save(name, quality=90)
def git(*a): return subprocess.run(["git", *a], cwd=game, capture_output=True, text=True).stdout.strip()
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
F = json.load(open("pipeline/heads/vince/tripo/behind_px.json")); f = F["faces"]["speechAa"]
rec = {"picture": name, "commit": now, "changes": "zero +changes" if int(ch) == 0 else f"+{int(ch)} changes", "headMirrored": False, "cells": cells,
       "thePairNow": {t: {"sha256": sha(f"{pair}/vince-head.{t}.glb")} for t in ("film", "rough")}, "thePairBefore": {t: {"sha256": sha(f"{work}/before/vince-head.{t}.glb")} for t in ("film", "rough")},
       "face": {"name": "speech's widest shape", "shapes": f["shapes"], "gameTurn": f["gameTurn"], "noTickRuns": True, "blinkStandsInIt": False},
       "camera": {"placeM": [0, 1.2, 0.9], "at26p3": {"aimM": [-0.83, 1.285, 0.0], "uprightDeg": 26.3}, "at13p3": {"aimInHeadM": F["aimHead"], "follows": True, "uprightDeg": 13.3}, "pxOfACell": S},
       "theHeadsCommitDrawnOn": gamec, "game": {"scratchWorktreeCommit": gamec, "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines()}}
json.dump(rec, open(name.replace(".jpg", ".record.json"), "w"), indent=1); open(name.replace(".jpg", ".record.json"), "a").write("\n")
print(name, sheet.size, rec["changes"])
P
