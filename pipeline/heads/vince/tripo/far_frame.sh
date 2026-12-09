#!/usr/bin/env bash
# The far frame of the engine's night, drawn and counted (lead's B2956 (3)).
#   bash pipeline/heads/vince/tripo/far_frame.sh <scratch worktree of the game> <folder with the pair> <seed> <tick> <out json> <out cut jpg> [<px the mouth's point is laid on, 625,520>]
# Commit the code first. Two render processes at a time. The stills stay under out/work.
# FAR_FRAME_SHADOWS=off draws the frame with the lamps' shadows off (lead's B3447 (4) d); each tier's back.json says so.
# FAR_FRAME_CUT=flat|oneSided|twoSided draws the lit still with that cut of far_frame.mjs (lead's B3575 (4)). The paint
# is drawn with no cut under every one of them: its colours are read by part, and two-sided its own turned-round copy
# (the skin seen from behind) covers the head, so that the rows read 0 px by the paint's fault (eccdae26's draw did).
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; PAIR="$(readlink -f "${2:?the pair}")"; SEED="${3:?seed}"; TICK="${4:?tick}"; OUT="${5:?the out json}"; CUT="${6:?the cut}"; AT="${7:-625,520}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="${FAR_FRAME_WORK:-$ROOT/out/work/vince_tripo/${NOW:0:8}/far_frame}"; rm -rf "$WORK"; mkdir -p "$WORK/lit" "$WORK/paint" "$WORK/c13/lit" "$WORK/c13/paint"
T=pipeline/heads/vince/tripo
cp "$T/far_frame.mjs" "$GAME/pipeline/mouth/far_frame.mjs"; SHA="$(sha256sum "$T/far_frame.mjs" | cut -d' ' -f1)"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
for t in film rough; do
  python3 -B $T/lip_crest_paint.py "$PAIR/vince-head.$t.glb" "$WORK/$t.paint.glb" > "$WORK/$t.paint.log" 2>&1 || { echo "the paint of $t did not write"; exit 2; }
  for k in lit paint; do
    if [ $k = lit ]; then G="$PAIR/vince-head.$t.glb"; else G="$WORK/$t.paint.glb"; fi
    (cd "$GAME" && node pipeline/mouth/far_frame.mjs --tier $t --head "$G" --seed "$SEED" --tick "$TICK" --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at "$AT" --fovs 13.3,70 --shadows "${FAR_FRAME_SHADOWS:-on}" --cut "$( [ $k = paint ] && echo none || echo "${FAR_FRAME_CUT:-none}" )" --out "$WORK/$k" > "$WORK/$t.$k.log" 2>&1) &
  done
  wait
  for k in lit paint; do cp "$WORK/$k/vince_${t}_cam13.3.png" "$WORK/c13/$k/vince_${t}_cam_laugh.png" || exit 2; done
done
python3 -B $T/lip_crest_lit.py "$WORK/c13" "$WORK/count13.json" "$NOW" "$CH" "$GAMEC" "$SHA" > "$WORK/count13.log" 2>&1
python3 -B $T/far_frame_count.py "$WORK" "$OUT" "$CUT" "$NOW" "$CH" "$GAMEC" "$SHA" "$PAIR"
