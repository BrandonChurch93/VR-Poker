#!/bin/bash
# drawG.sh <file.glb> <out folder>: ONE page run, FILM tier, for R7 of rest_lips_skin_film.bars.txt: EIGHT stills one after another, 1280 x 720:
# the close cut (13.3 degrees) and seat 1, each at rest, at the smile (the drawer's own, tick 60), at the laugh's peak (C6.21, tick 60) and
# at the widest speech shape: C6.07 at the first tick at which its own file's curve jawOpen (public/faces/C6.07.json) is the greatest.
# The drawer is proofb29f.mjs (the toothpick sheet's drawer with the print of where named points stand in px, as used for the rough
# fold's F7) with nothing changed but the points named: 5798, 5810, 5888, 5887, 5886, and the two triangles read back from the page's
# mesh: 36927 and 16763 of the film's head draw. Refuses to run beside another run. Empties its scratch first; prints memory and disk.
file=$1; out=$2
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; mkdir -p /tmp/vh/w "$out"; rm -f "$out"/*
T=$(python3 -B -c "
import json, base64
c = base64.b64decode(json.load(open('/tmp/vh/game/public/faces/C6.07.json'))['curves']['jawOpen'])
m = max(c); t = c.index(m)
import sys; sys.stderr.write('C6.07 jawOpen by its file: %d frames; the greatest %d of 255 (%.4f), first at frame %d; at frame 14: %d of 255 (%.4f)\n' % (len(c), m, m / 255, t, c[14], c[14] / 255))
print(t)")
echo "the widest speech shape: C6.07 at tick $T"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}'); head $(git -C /home/user/workspace/VR-Poker hash-object "$file" | cut -c1-8)"
t0=$(date +%s); cd /tmp/vh/game
python3 -B - <<'PY' || exit 2
s = open('/tmp/vh/foldswap/proofb29f.mjs').read()
for old, new in (('for (const i of [1689, 1767, 1776, 1870])', 'for (const i of [5798, 5810, 5888, 5887, 5886])'), ('ixF.slice(12066, 12069)', 'ixF.slice(110781, 110784)'), ('ixF.slice(12069, 12072)', 'ixF.slice(50289, 50292)')):
    assert s.count(old) == 1, old
    s = s.replace(old, new)
open('pipeline/mouth/proofb29g.mjs', 'w').write(s)
PY
node pipeline/mouth/proofb29g.mjs --man Vince --tiers film --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest,smile,laugh,speak --line C6.21 --speak C6.07 --speakTick $T --head "$file" --preset hand.before-draw --w 1280 --h 720 --out "$out" > /tmp/vh/w/draw.log 2>&1; ec=$?
rm -f pipeline/mouth/proofb29g.mjs
echo "exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN /tmp/vh/w/draw.log | grep . | tail -10 | cut -c1-200
ls -l "$out" | awk 'NR>1{print $5,$9}'; git -C /tmp/vh/game status --short | head -5
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}')"
