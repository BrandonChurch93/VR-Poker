#!/bin/bash
# lp_smile4.sh <tier> <file.glb> <out folder>: under_lip_normals_draw.sh with ONE change: on rough the faces are the drawer's smile alone (trial line paint 4, draw 3; B5972 (5)). Use for rough only.
# (13.3 degrees) and seat 1. FILM: rest_lips_skin_drawG.sh's own line (eight stills: rest, the drawer's smile at tick 60, the laugh's peak
# C6.21 at tick 60, C6.07 at the first tick of its greatest jawOpen). ROUGH: drawF.sh's own line (six stills: rest, laugh, C6.07 at tick 14).
# The drawer is proofb29f.mjs with nothing changed but the points whose px are printed (film 5982, 6440, 5945, 6664, 27279 and the
# triangles 16842 and 17213 read back from the page's mesh; rough 1698, 1776, 1689, 1767 and its own two triangles 4022, 4023).
# Refuses to run beside another run. Empties its scratch first; prints memory and disk.
tier=$1; file=$2; out=$3
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; mkdir -p /tmp/vh/w "$out"; rm -f "$out"/*
if [ "$tier" = film ]; then
T=$(python3 -B -c "
import json, base64
c = base64.b64decode(json.load(open('/tmp/vh/game/public/faces/C6.07.json'))['curves']['jawOpen'])
print(c.index(max(c)))"); faces=rest,smile,laugh,speak
else T=14; faces=smile; fi
echo "tier $tier; faces $faces; C6.07 at tick $T"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}'); head $(git -C /home/user/workspace/VR-Poker hash-object "$file")"
t0=$(date +%s); cd /tmp/vh/game
TIER=$tier python3 -B - <<'PY' || exit 2
import os
s = open('/tmp/vh/foldswap/proofb29f.mjs').read()
subs = (('for (const i of [1689, 1767, 1776, 1870])', 'for (const i of [5982, 6440, 5945, 6664, 27279])'), ('ixF.slice(12066, 12069)', 'ixF.slice(50526, 50529)'), ('ixF.slice(12069, 12072)', 'ixF.slice(51639, 51642)')) if os.environ['TIER'] == 'film' else (('for (const i of [1689, 1767, 1776, 1870])', 'for (const i of [1698, 1776, 1689, 1767])'),)
for old, new in subs:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
open('pipeline/mouth/proofb29n.mjs', 'w').write(s)
PY
node pipeline/mouth/proofb29n.mjs --man Vince --tiers $tier --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces $faces --line C6.21 --speak C6.07 --speakTick $T --head "$file" --preset hand.before-draw --w 1280 --h 720 --out "$out" > /tmp/vh/w/draw.log 2>&1; ec=$?
rm -f pipeline/mouth/proofb29n.mjs
echo "exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN /tmp/vh/w/draw.log | grep . | tail -10 | cut -c1-200
ls -l "$out" | awk 'NR>1{print $5,$9}'; git -C /tmp/vh/game status --short | head -5
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}')"
