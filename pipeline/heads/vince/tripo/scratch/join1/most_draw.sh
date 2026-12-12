#!/bin/bash
# most_draw.sh -- the wrapper of the ONE start of stills of the lead's B6980 (2); most_draw_words.txt (pushed before this tool existed).
# ONE process: node /dev/shm/join1/most_draw.mjs with the export /tmp/vh/tip as its working folder; 128 stills to /dev/shm/join1/most_stills.
# The drawer is stopped from outside at 6,600 s; the browser's scratch is in /dev/shm (TMPDIR). No file of any tree is written. No python is
# run. Refuses beside another run and under 1,640 MB on root; needs the copies' link (texel11_appr.sh begin before, end after). While the
# drawer lives this shell reads MemAvailable from /proc/meminfo once a second (builtins only) and keeps the low, and stops the drawer if
# root's free MB falls under 1,600. Every line of the drawer's log that is not WARN is printed, each cut at 330 letters (said here: a line of
# the log longer than that is cut in this print; the whole log is kept at /dev/shm/join1/most_stills/draw.log).
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/most_stills; F=$T/src/world/lights.ts; D=$O/most_draw.mjs
H1=$C/public/assets/men/vince-head.film.glb; H2=$O/most/vince-head.film.most.glb; H3=$C/public/assets/men/vince-head.rough.glb; H4=$O/most/vince-head.rough.most.glb
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
for f in "$H1" "$H2" "$H3" "$H4" "$D" "$F" "$O/rows_cut12.py" "$C/pipeline/heads/vince/presets.json"; do [ -f "$f" ] || { echo "STOP: $f is not there"; exit 2; }; done
[ -d "$T/src" ] || { echo "STOP: the export is not there"; exit 2; }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); SHM0=$(df -m /dev/shm | awk 'NR==2{print $4}'); mem
echo "most_draw.sh the 15 poses, close and seat, the placed pair and the scratch pair, film and rough | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no draw under 1,640); shm free $SHM0 MB; mem avail $MEM MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }
L0=$(git hash-object --no-filters $F); D0=$(git hash-object --no-filters $D); CH0=$(git -C $C rev-parse HEAD)
S1=$(sha256sum "$H1" | cut -d' ' -f1); S2=$(sha256sum "$H2" | cut -d' ' -f1); S3=$(sha256sum "$H3" | cut -d' ' -f1); S4=$(sha256sum "$H4" | cut -d' ' -f1)
echo "the export: lights.ts blob $L0 | the drawer $D blob $D0 | this wrapper blob $(git hash-object --no-filters "$0") | rows_cut12.py blob $(git hash-object --no-filters $O/rows_cut12.py) | presets.json blob $(git hash-object --no-filters $C/pipeline/heads/vince/presets.json) | clone HEAD $CH0"
echo "   film placed:   $H1 | $(stat -c %s "$H1") B | sha256 $S1"
echo "   film scratch:  $H2 | $(stat -c %s "$H2") B | sha256 $S2"
echo "   rough placed:  $H3 | $(stat -c %s "$H3") B | sha256 $S3"
echo "   rough scratch: $H4 | $(stat -c %s "$H4") B | sha256 $S4"
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"; t0=$(date +%s)
echo "   the scratch is emptied (/tmp/vh/w, /tmp/playwright*, /tmp/.org.chromium*, $W, $OUT); the start: $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999; rootlow=$FREE; n=0; stopped=NO
( cd $T && TMPDIR=$W exec timeout 6600 node $D > $OUT/draw.log 2>&1 ) &
pid=$!
while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; n=$((n + 1))
  if [ $((n % 20)) = 0 ]; then r=$(df -m / | awk 'NR==2{print $4}'); [ "$r" -lt "$rootlow" ] && rootlow=$r
    if [ "$r" -lt 1600 ] && [ $stopped = NO ]; then stopped=YES; echo "   ROOT UNDER 1,600 MB ($r MB) at $(( $(date +%s) - t0 )) s: the drawer is stopped"; pkill -f most_draw.mjs; fi; fi
  read -t 1 -u 9 m; done; wait $pid; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at 6,600 s; 3 is the drawer's own word for an error logged) | memory's low while it ran: $low MB | root's low (read each 20 s): $rootlow MB | stopped for the disk: $stopped"
echo "the log's lines without WARN: $(grep -v WARN $OUT/draw.log | grep -c .) (all of them follow, each cut at 330 letters); lines with WARN: $(grep -c WARN $OUT/draw.log)"
grep -v WARN $OUT/draw.log | grep . | cut -c1-330
if [ $ec = 124 ] || [ $stopped = YES ]; then pkill -f chrome; echo "   the drawer was stopped; what was left of the browser was ended"; fi
echo "stills in $OUT: $(ls "$OUT"/*.png 2>/dev/null | wc -l) | their bytes together: $(cat "$OUT"/*.png 2>/dev/null | wc -c) | lines of weights.jsonl: $([ -f "$OUT/weights.jsonl" ] && wc -l < "$OUT/weights.jsonl" || echo 0)"
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); mem
T1=$(sha256sum "$H1" | cut -d' ' -f1); T2=$(sha256sum "$H2" | cut -d' ' -f1); T3=$(sha256sum "$H3" | cut -d' ' -f1); T4=$(sha256sum "$H4" | cut -d' ' -f1)
FREE1=$(df -m / | awk 'NR==2{print $4}'); SHM1=$(df -m /dev/shm | awk 'NR==2{print $4}')
echo "after: the export's lights.ts $L1: $([ "$L1" = "$L0" ] && echo "the same blob as before" || echo "NOT the blob before") | clone HEAD $(git -C $C rev-parse HEAD) ($([ "$(git -C $C rev-parse HEAD)" = "$CH0" ] && echo "as before" || echo "NOT as before")), status lines $(git -C $C status --short | wc -l) | the four given files' sha256 as before: $([ "$S1$S2$S3$S4" = "$T1$T2$T3$T4" ] && echo YES || echo NO) | the drawer's blob as before: $([ "$(git hash-object --no-filters $D)" = "$D0" ] && echo YES || echo NO) | browsers left: $(pgrep -f chrome | wc -l)"
echo "D5 (memory's low 3,000 MB or more; root after not more than 20 MB under before; /dev/shm takes under 250 MB): low $low MB; root $FREE to $FREE1 MB; /dev/shm $SHM0 to $SHM1 MB (the copies of the approved pictures still lie there until texel11_appr.sh end) : $([ "$low" -ge 3000 ] && [ $((FREE - FREE1)) -le 20 ] && [ $((SHM0 - SHM1)) -lt 250 ] && echo HELD || echo "NOT HELD")"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $FREE1 MB; shm free $SHM1 MB; mem avail $MEM MB"
exit $ec
