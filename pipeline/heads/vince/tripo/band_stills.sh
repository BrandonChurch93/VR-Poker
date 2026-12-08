#!/usr/bin/env bash
# The dark band between the upper lip and the upper teeth on stills other than the far frame (lead's B3451): the widest
# speech shape and the smile with the lips parted (band_stills.json says each face), drawn lit and with
# lip_crest_paint.py's flat colours by part, then read by far_band_row.py's fifth word.
#   bash pipeline/heads/vince/tripo/band_stills.sh <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <folder with the pair> <out json>
# Commit the code first: the rows name the commit and its count of changes. Two render processes at a time. The stills
# stay under out/work (or BAND_STILLS_WORK).
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; PAIR="$(readlink -f "${2:?the pair}")"; OUT="${3:?the out json}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="${BAND_STILLS_WORK:-$ROOT/out/work/vince_tripo/${NOW:0:8}/band_stills}"; rm -rf "$WORK"; mkdir -p "$WORK/lit" "$WORK/paint"
T=pipeline/heads/vince/tripo; J=$T/band_stills.json
q() { python3 -c "
import json, sys
J = json.load(open(sys.argv[1])); k = sys.argv[2]
if k == 'faces': print(json.dumps({n: {'shapes': f['shapes'], 'eyes': {'left': {'yawToHisLeftDeg': 0.0, 'pitchDownDeg': 0.0}, 'right': {'yawToHisLeftDeg': 0.0, 'pitchDownDeg': 0.0}}, 'gameTurn': J['gameTurn'], 'aimHead': J['aimHead']} for n, f in J['faces'].items()}))
elif k == 'stills': print(json.dumps([{'name': n, 'lit': 'lit/%s.' + n + '.at13p3.lit.png', 'paint': 'paint/%s.' + n + '.at13p3.lit.png', 'says': f['says'], 'paintSkin': J['paintSkin']} for n, f in J['faces'].items()]))
elif isinstance(J[k], list): print(','.join(str(x) for x in J[k]))
else: print(J[k])" $J "$1"; }
FACES="$(q faces)"; STILLS="$(q stills)"; PLACE="$(q place)"; AIM="$(q aimHead)"; PX="$(q px)"; FOV="$(q uprightDeg)"
cp $T/holes.mjs "$GAME/src/world/bench/holes.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
for t in film rough; do python3 -B $T/lip_crest_paint.py "$PAIR/vince-head.$t.glb" "$WORK/$t.paint.glb" > "$WORK/$t.paint.log" 2>&1 || { echo "the paint of $t did not write"; exit 2; }; done
for k in lit paint; do
  for t in film rough; do if [ $k = lit ]; then cp "$PAIR/vince-head.$t.glb" "$GAME/public/assets/men/vince-head.$t.glb"; else cp "$WORK/$t.paint.glb" "$GAME/public/assets/men/vince-head.$t.glb"; fi; done
  for t in film rough; do
    (cd "$GAME" && node src/world/bench/holes.mjs --tier $t --litonly 1 --px "$PX" --place "$PLACE" --aim -0.83,1.285,0.0 --fov "$FOV" --name x --only nothing --place2 "$PLACE" --aim2head "$AIM" --aim2follows 1 --fov2 "$FOV" --name2 at13p3 --ride file --out "$WORK/$k" --faces "$FACES" > "$WORK/$t.$k.log" 2>&1) &
  done
  wait
done
git -C "$GAME" checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
python3 -B $T/far_band_row.py "$WORK" "$PAIR" "$GAMEC" "$OUT" "$STILLS"
