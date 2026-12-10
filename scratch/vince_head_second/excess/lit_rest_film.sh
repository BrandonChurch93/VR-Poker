#!/bin/bash
# lit_rest_film.sh -- THE ONE LIT DRAW of the lead's B5912 (2): the placed film 4bcaaff2 at rest from seat1, for lines 11 and 12 alone.
# The still is lips_line_rest.py's own: node pipeline/mouth/proofb29.mjs --man Vince --tiers film --faces rest --views cam
#   --preset hand.before-draw --cam 0,1.25,0.898,-0.859,1.23,0,70 --w 1280 --h 720 --head <the placed film> --out <folder>
# Written to shared memory (/dev/shm/vh_lit), the browser's own scratch too (TMPDIR=/dev/shm/vh_w); nothing on root. Refuses beside
# another run. Empties its scratch first; prints memory and disk. Then, with no draw: the still's sha256 beside the seat rest cell
# I hold of the same film (drawB), and the two tools as pushed (agent/head-vince-lipline-bars 246ee094: lips_line_rest.py,
# upper_lip_red_row.py with lips_rest_outline.py beside it), each on <this film still> and <the rough lit still I hold, the placed
# rough b8de1b3f, unchanged since>. No bar is made, moved or reworded; the tools' exit says red.
file=/home/user/workspace/VR-Poker/public/assets/men/vince-head.film.glb; out=/dev/shm/vh_lit; W=/dev/shm/vh_w
rough=/tmp/vh/lit/rough/vince_rough_cam_rest.png
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$out" "$W" 2>/dev/null; mkdir -p "$out" "$W"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}'); head $(git -C /home/user/workspace/VR-Poker hash-object "$file"); game $(git -C /tmp/vh/game rev-parse HEAD); drawer $(git -C /tmp/vh/game hash-object pipeline/mouth/proofb29.mjs)"
t0=$(date +%s); cd /tmp/vh/game
TMPDIR=$W node pipeline/mouth/proofb29.mjs --man Vince --tiers film --views cam --faces rest --head "$file" --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.859,1.23,0,70 --out "$out" > $W/draw.log 2>&1; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN $W/draw.log | grep . | tail -6 | cut -c1-200
ls -l "$out" | awk 'NR>1{print $5,$9}'
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}'); game tree status: $(git -C /tmp/vh/game status --porcelain | tr '\n' ' ')"
[ $ec = 0 ] || exit 3
still=$out/vince_film_cam_rest.png; [ -f "$still" ] || { echo "the still is not where it is looked for"; exit 4; }
echo "== the still: $(sha256sum $still | cut -d' ' -f1) $(stat -c %s $still) B | the seat rest cell I hold of the same film (drawB): $(sha256sum /tmp/vh/lower4/drawB/vince_film_seat_rest.png | cut -d' ' -f1) | the rough lit still: $(sha256sum $rough | cut -d' ' -f1)"
export PYTHONDONTWRITEBYTECODE=1
echo "== LINE 12: lips_line_rest.py"; python3 -B /tmp/vh/lipline/lips_line_rest.py $still $rough $W/lips_line_rest.85a2bb58.json 85a2bb58 0; echo "exit $?"
echo "== LINE 11: upper_lip_red_row.py"; python3 -B /tmp/vh/ulrow/upper_lip_red_row.py $still $rough $W/upper_lip_red_row.85a2bb58.json 85a2bb58 0; echo "exit $?"
echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p')"
