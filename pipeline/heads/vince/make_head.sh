#!/usr/bin/env bash
# Vince's head, one command: geometry, both files, stills, proof pictures.
#   bash pipeline/heads/vince/make_head.sh <proof folder name under pipeline/look/bench> [samples]
# The sheets are copied to /tmp first; nothing reads references/approved after that.
# fit_points.json (the landmark finder's points) is committed; fit_points.py makes it again and is not run here.
set -euo pipefail
cd "$(dirname "$0")/../../.."
NAME="${1:?proof folder name}"; SAMPLES="${2:-48}"
WORK=out/work/vince_head; SHEETS=/tmp/vince_head_sheets; BL=.tools/blender/blender
mkdir -p "$WORK" "$SHEETS" public/assets/men
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
cp "references/approved/VR Poker - R4 P2 - 2400x1792.png" "$SHEETS/P2.png"
[ -f out/work/vince/vince-body.film.glb ] || bash pipeline/blender/vince/make_body.sh quick
python3 pipeline/heads/vince/build_geometry.py "$WORK" > "$WORK/build.log"
python3 pipeline/heads/vince/finish_head.py "$WORK" > "$WORK/finish.log"
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" export public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > "$WORK/export.log" 2>&1
rm -rf "$WORK/shots_a" "$WORK/shots_b"
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/shots_a" out/work/vince/vince-body.film.glb "$SAMPLES" front side threequarter blink preset_rest preset_laugh > "$WORK/render_a.log" 2>&1 &
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/shots_b" out/work/vince/vince-body.film.glb "$SAMPLES" jawOpen jawOpen_tq blink_side preset_scowl preset_sideEye > "$WORK/render_b.log" 2>&1 &
wait
mkdir -p "$WORK/shots"; cp "$WORK"/shots_a/*.png "$WORK"/shots_b/*.png "$WORK/shots/"
python3 - "$WORK" <<'P'
import json, sys
w = sys.argv[1]
a = json.load(open(w + "/shots_a/shots.json")); b = json.load(open(w + "/shots_b/shots.json"))
a["views"].update(b["views"]); json.dump(a, open(w + "/shots/shots.json", "w"), indent=1)
P
python3 pipeline/heads/vince/proofs.py "$WORK" "$WORK/shots" "$SHEETS/F2.png" "$SHEETS/P2.png" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "pipeline/look/bench/$NAME"
