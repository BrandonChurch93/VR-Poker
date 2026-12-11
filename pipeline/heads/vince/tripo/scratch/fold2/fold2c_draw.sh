#!/bin/bash
# fold2c_draw.sh <laugh|rest> <formC|base> -- ONE draw of step 6 of fold2c_build_words.txt (the lead's B6296 (5), B6305 (3)). It is
# fold2_sheet_draw2.sh (which stays as pushed) with these changes and no other: the head is the form C build's made file or the placed
# film; at rest the drawer's line is w5_draw.sh's own (--faces rest, no --line, no --ticks); the out folder is
# /dev/shm/fold2c/draw_<face>_<who>; the python part that printed the laid weights is taken out (B6296 (2)) and grep prints them.
# The drawer's line at the laugh, letter for letter: --faces laugh --line C6.21 --ticks 18,60,70, close and seat, 1280 x 720.
# formC: /dev/shm/fold2c/vince-head.film.glb, which must be the blob the pushed make print names. base: the clone's placed film, which
# must be the blob commit 85a2bb58 names. No file of any tree is written but the drawer's own out folder; TMPDIR and scratch in /dev/shm.
# Refuses beside another run; no draw with root under 1,640 MB; needs the copies' link (fold2c_link.sh begin). While the drawer lives this
# shell reads MemAvailable from /proc/meminfo once a second (builtins only) and keeps the low.
# THE CUT, fixed before draw 1 from fold2c_file_read.print.txt's part (3): the seat's still x 588..683, y 352..405 (96 x 54 px), which
# holds the six rim points (x 625.08..647.34, y 374.57..378.87), all 83 moved points and the lower teeth's box.
FACE="$1"; WHO="$2"; T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/fold2c; F=$T/src/world/lights.ts; export PYTHONDONTWRITEBYTECODE=1
case "$WHO" in
  base) HEADF=$C/public/assets/men/vince-head.film.glb; WANT=$(git -C $C rev-parse 85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7:public/assets/men/vince-head.film.glb) ;;
  formC) HEADF=$O/vince-head.film.glb; WANT=$(git -C $C show refs/heads/scratch/vince_head_second-fold2:pipeline/heads/vince/tripo/scratch/fold2/fold2c_make.print.txt | grep '^== MADE: ' | grep -o 'blob [0-9a-f]\{40\}' | cut -d' ' -f2) ;;
  *) echo "usage: laugh|rest formC|base"; exit 2 ;;
esac
case "$FACE" in
  laugh) set -- --faces laugh --line C6.21 --ticks 18,60,70 ;;
  rest) set -- --faces rest ;;
  *) echo "usage: laugh|rest formC|base"; exit 2 ;;
esac
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null || pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: another run stands"; exit 9; fi
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
FREE=$(df -m / | awk 'NR==2{print $4}'); mem
echo "fold2c_draw.sh $FACE $WHO | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no draw under 1,640); shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $MEM MB | the drawer's words for the face: $*"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 4; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (fold2c_link.sh begin)"; exit 6; }
HAVE=$(git hash-object --no-filters "$HEADF"); [ -n "$WANT" ] && [ "$HAVE" = "$WANT" ] || { echo "STOP: the head given is blob $HAVE, the pushed word names $WANT"; exit 5; }
L0=$(git hash-object --no-filters $F)
echo "head given: $HEADF blob $HAVE $(stat -c %s "$HEADF") B (as the pushed word names it) | the export's lights.ts before: $L0 | the drawer: blob $(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs)"
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" 2>/dev/null; mkdir -p "$W" "$O"; OUT=$O/draw_${FACE}_$WHO; rm -rf "$OUT"; mkdir -p "$OUT"; t0=$(date +%s)
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999
( cd $T && TMPDIR=$W exec node pipeline/mouth/proofb29f.mjs --man Vince --tiers film --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat "$@" --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1 ) &
pid=$!; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; read -t 1 -u 9 m; done; wait $pid; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s; memory's low while it ran: $low MB; the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all of them follow, each cut at 220 chars)"
grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | cut -d' ' -f1)"; done
echo "   the laid weights by grep of weights.jsonl (cell | tick | line | mouthStretchLeft | mouthStretchRight | jawOpen; a name that is not there has no weight):"
[ -f "$OUT/weights.jsonl" ] && while IFS= read -r l; do echo "   $(echo "$l" | grep -o '"cell":"[^"]*"' | sed 's|.*/||; s|"$||') | $(echo "$l" | grep -o '"tick":[0-9]*') | $(echo "$l" | grep -o '"lineId":"[^"]*"') | $(echo "$l" | grep -o '"mouthStretchLeft":[-0-9.e]*') | $(echo "$l" | grep -o '"mouthStretchRight":[-0-9.e]*') | $(echo "$l" | grep -o '"jawOpen":[-0-9.e]*')"; done < "$OUT/weights.jsonl" || echo "   weights.jsonl: NOT THERE"
[ -f "$OUT/ticks.jsonl" ] && sed 's|"cell":"[^"]*/|"cell":"|; s/^/   tick: /' "$OUT/ticks.jsonl" | cut -c1-200
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); mem
echo "after: the export's lights.ts $L1: $([ "$L1" = "$L0" ] && echo "the same blob as before" || echo "NOT the blob before") | clone status lines $(git -C $C status --short | wc -l) | exit $ec | root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $MEM MB | $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
exit $ec
