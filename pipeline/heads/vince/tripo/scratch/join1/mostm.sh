#!/bin/bash
# mostm.sh -- the wrapper of the ONE start of the lead's B7050 (3); mostm_words.txt (pushed before this tool existed). It is mostpx.sh with
# the names changed (the drawer mostm_draw.mjs, the stills' folder mostm_stills), the one word "matrix" (the cell rough_placed alone, the
# poses own00 and own10 with the game's rest and its bench control: 4 stills at the seat), KILL at 240 s, and the cmp turned to the stills
# written here. mostpx.sh's own head, as it stood:
# mostpx.sh -- the wrapper of the ONE start of the lead's B7028 (2); mostpx_words.txt (pushed before this tool existed). It is most12.sh with
# the names changed (the drawer mostpx_draw.mjs, the stills' folder mostpx_stills) and, before its last line, the cmp of each still against
# the second start's still of the same name in /dev/shm/join1/most12_stills and the lines of px.jsonl. most12.sh's own head, as it stood:
# most12.sh -- the wrapper of the ONE start of the lead's B7006 (2); most12_words.txt (pushed before this tool existed). most_draw.sh with
# the names changed, the rough tier alone, and the stop by KILL.
# use: bash /dev/shm/join1/most12.sh twelve            (the 12 poses of B7006 (2))
#      bash /dev/shm/join1/most12.sh fifteen "<whose word>"   (the 12, then own10, rest, smile; only on the lead's word read before the start)
# ONE process: node /dev/shm/join1/most12_draw.mjs with the export /tmp/vh/tip as its working folder; stills to /dev/shm/join1/most12_stills.
# The drawer is stopped from outside at 720 s (KILL); the browser's scratch is in /dev/shm (TMPDIR). No file of any tree is written. No
# python is run. Refuses beside another run and under 1,640 MB on root; needs the copies' link (texel11_appr.sh begin before, end after).
# While the drawer lives this shell reads MemAvailable from /proc/meminfo once a second (builtins only) and keeps the low, and stops the
# drawer if root's free MB falls under 1,600. Every line of the drawer's log that is not WARN is printed, each cut at 400 letters (said
# here: a line of the log longer than that is cut in this print; the whole log is kept at /dev/shm/join1/most12_stills/draw.log).
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/mostm_stills; F=$T/src/world/lights.ts; D=$O/mostm_draw.mjs
H3=$C/public/assets/men/vince-head.rough.glb; H4=$O/most/vince-head.rough.most.glb
P12=own00,own01,own02,own03,own04,own05,own06,own07,own08,own09,scowl,sideEye
case "$1" in
matrix) POSES=own00,own10; WORD="B7050 (3): own00 and own10, with the game's rest and its bench control" ;;
*) echo "the one word: matrix"; exit 2 ;;
esac
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
for f in "$H3" "$H4" "$D" "$F" "$O/rows_cut12.py" "$C/pipeline/heads/vince/presets.json"; do [ -f "$f" ] || { echo "STOP: $f is not there"; exit 2; }; done
[ -d "$T/src" ] || { echo "STOP: the export is not there"; exit 2; }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); SHM0=$(df -m /dev/shm | awk 'NR==2{print $4}'); mem
echo "mostm.sh the rough tier alone, the seat alone, the placed file alone | $WORD | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no draw under 1,640); shm free $SHM0 MB; mem avail $MEM MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }
L0=$(git hash-object --no-filters $F); D0=$(git hash-object --no-filters $D); CH0=$(git -C $C rev-parse HEAD)
S3=$(sha256sum "$H3" | cut -d' ' -f1); S4=$(sha256sum "$H4" | cut -d' ' -f1)
echo "the export: lights.ts blob $L0 | the drawer $D blob $D0 | this wrapper blob $(git hash-object --no-filters "$0") | rows_cut12.py blob $(git hash-object --no-filters $O/rows_cut12.py) | presets.json blob $(git hash-object --no-filters $C/pipeline/heads/vince/presets.json) | clone HEAD $CH0"
echo "   rough placed:  $H3 | $(stat -c %s "$H3") B | sha256 $S3"
echo "   rough scratch: $H4 | $(stat -c %s "$H4") B | sha256 $S4"
SITE0=$(ls -A $T/out/work/site 2>/dev/null | wc -l)
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"; t0=$(date +%s)
echo "   the scratch is emptied (/tmp/vh/w, /tmp/playwright*, /tmp/.org.chromium*, $W, $OUT); entries under $T/out/work/site before: $SITE0; the start: $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999; rootlow=$FREE; n=0; stopped=NO
( cd $T && MOST12_CELLS=rough_placed MOST12_POSES=$POSES TMPDIR=$W exec timeout -s KILL 240 node $D > $OUT/draw.log 2>&1 ) &
pid=$!
while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; n=$((n + 1))
  if [ $((n % 20)) = 0 ]; then r=$(df -m / | awk 'NR==2{print $4}'); [ "$r" -lt "$rootlow" ] && rootlow=$r
    if [ "$r" -lt 1600 ] && [ $stopped = NO ]; then stopped=YES; echo "   ROOT UNDER 1,600 MB ($r MB) at $(( $(date +%s) - t0 )) s: the drawer is stopped"; pkill -KILL -f mostm_draw.mjs; fi; fi
  read -t 1 -u 9 m; done; wait $pid; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s (124 or 137 would be the stop at 240 s; 3 is the drawer's own word for an error logged) | memory's low while it ran: $low MB | root's low (read each 20 s): $rootlow MB | stopped for the disk: $stopped"
echo "the log's lines without WARN: $(grep -v WARN $OUT/draw.log | grep -c .) (all of them follow, each cut at 400 letters); lines with WARN: $(grep -c WARN $OUT/draw.log)"
grep -v WARN $OUT/draw.log | grep . | cut -c1-400
if [ $ec = 124 ] || [ $ec = 137 ] || [ $stopped = YES ]; then pkill -KILL -f chrome; echo "   the drawer was stopped; what was left of the browser was ended"; fi
echo "stills in $OUT: $(ls "$OUT"/*.png 2>/dev/null | wc -l) | their bytes together: $(cat "$OUT"/*.png 2>/dev/null | wc -c) | lines of weights.jsonl: $([ -f "$OUT/weights.jsonl" ] && wc -l < "$OUT/weights.jsonl" || echo 0)"
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); mem
T3=$(sha256sum "$H3" | cut -d' ' -f1); T4=$(sha256sum "$H4" | cut -d' ' -f1)
FREE1=$(df -m / | awk 'NR==2{print $4}'); SHM1=$(df -m /dev/shm | awk 'NR==2{print $4}')
echo "R6 (after): the export's lights.ts $L1: $([ "$L1" = "$L0" ] && echo "the same blob as before" || echo "NOT the blob before") | clone HEAD $(git -C $C rev-parse HEAD) ($([ "$(git -C $C rev-parse HEAD)" = "$CH0" ] && echo "as before" || echo "NOT as before")), status lines $(git -C $C status --short | wc -l) | the two given files' sha256 as before: $([ "$S3$S4" = "$T3$T4" ] && echo YES || echo NO) | the drawer's blob as before: $([ "$(git hash-object --no-filters $D)" = "$D0" ] && echo YES || echo NO) | browsers left: $(pgrep -f chrome | wc -l) | entries under $T/out/work/site: $(ls -A $T/out/work/site 2>/dev/null | wc -l) (before: $SITE0) | the copies and their link go by texel11_appr.sh end, after this wrapper"
echo "R5 (memory's low 3,000 MB or more; root after not more than 20 MB under before; /dev/shm takes under 150 MB): low $low MB; root $FREE to $FREE1 MB; /dev/shm $SHM0 to $SHM1 MB (the copies of the approved pictures still lie there until texel11_appr.sh end) : $([ "$low" -ge 3000 ] && [ $((FREE - FREE1)) -le 20 ] && [ $((SHM0 - SHM1)) -lt 150 ] && echo HELD || echo "NOT HELD")"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $FREE1 MB; shm free $SHM1 MB; mem avail $MEM MB"
same=0; other=0; lack=0; for q in $OUT/*.png; do p=$O/most12_stills/$(basename "$q"); if [ ! -f "$p" ]; then lack=$((lack + 1)); echo "   THE SECOND START HAS NO: $(basename "$q")"; elif cmp -s "$p" "$q"; then same=$((same + 1)); echo "   the same bytes: $(basename "$q") $(stat -c %s "$q") B"; else other=$((other + 1)); echo "   OTHER BYTES: $(basename "$q")"; fi; done
echo "M1 (cmp of each still written here against the second start's still of the same name in $O/most12_stills): stills here $(ls $OUT/*.png 2>/dev/null | wc -l) | the same bytes $same | other bytes $other | not in the second start $lack"
echo "lines of px.jsonl: $([ -f "$OUT/px.jsonl" ] && wc -l < "$OUT/px.jsonl" || echo 0) | its bytes: $([ -f "$OUT/px.jsonl" ] && stat -c %s "$OUT/px.jsonl" || echo 0)"
exit $ec
