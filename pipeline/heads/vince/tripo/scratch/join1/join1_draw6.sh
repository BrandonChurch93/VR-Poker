#!/bin/bash
# join1_draw6.sh -- ONE draw at REST of the second trial film file of "join 1" (the seven left), join1_draw6_words.txt (pushed before this
# tool existed; the lead's B6771 (3)). ONE process, two stills (close and seat). It is fold2c_draw.sh's own rest line word for word (the
# export /tmp/vh/tip, proofb29f.mjs, --faces rest) with the made file by --head; stills to /dev/shm/join1/M_rest. The standing side is NOT
# drawn: it is /dev/shm/fold2c/draw_rest_base (my draw of 9:27 AM, fold2c_draw.rest_base.print.txt). The tool stops before drawing if
# that print does not name the clone's standing head, the export's light and drawer as they read now, or the standing stills' sha256.
# The drawer is stopped at 900 s; the browser's scratch is in /dev/shm (TMPDIR). No file of any tree is written but the drawer's own out
# folder. No python is run. Refuses beside another run and under 1,640 MB on root; needs the copies' link (texel11_appr.sh begin before,
# end after). While the drawer lives this shell reads MemAvailable from /proc/meminfo once a second (builtins only) and keeps the low.
# Every line of the drawer's log that is not WARN is printed, each cut at 220 letters, and the print says so here: the whole log is kept.
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/M_rest; STAND=/dev/shm/fold2c/draw_rest_base; SP=/dev/shm/fold2c/fold2c_draw.rest_base.print.txt; F=$T/src/world/lights.ts
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
n=$(ls $O/pair/*.vince-head.film.seven.glb 2>/dev/null | wc -l); [ "$n" = 1 ] || { echo "STOP: files in $O/pair whose name ends .vince-head.film.seven.glb: $n (one is wanted)"; exit 5; }
HEADF=$(ls $O/pair/*.vince-head.film.seven.glb); NAME=$(basename "$HEADF"); SUM=$(sha256sum "$HEADF" | cut -d' ' -f1)
[ "$SUM" = "${NAME%%.*}" ] || { echo "STOP: the made file's sha256 $SUM is not its name"; exit 5; }
[ -d "$T/src" ] && [ -d "$STAND" ] && [ -f "$SP" ] || { echo "STOP: the export, the standing stills or their print are not there"; exit 2; }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); mem
echo "join1_draw6.sh rest, the made file | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no draw under 1,640); shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $MEM MB | the drawer's words for the face: --faces rest"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }
L0=$(git hash-object --no-filters $F); D0=$(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs); S0=$(git hash-object --no-filters $C/public/assets/men/vince-head.film.glb)
echo "head given: $HEADF | $(stat -c %s "$HEADF") B | blob $(git hash-object --no-filters "$HEADF") | the standing head in the clone: blob $S0 | the export: lights.ts $L0, the drawer $D0"
ok=YES
grep -qF "vince-head.film.glb blob $S0 " $SP || ok=NO; grep -qF "the export's lights.ts before: $L0 | the drawer: blob $D0" $SP || ok=NO
echo "   the standing stills' print ($SP, blob $(git hash-object --no-filters $SP)) names the clone's standing head, the export's light and the drawer as they read now: $ok"
for v in close seat; do s=$STAND/vince_film_${v}_rest.png; h=$(sha256sum "$s" | cut -d' ' -f1); if grep -qF "vince_film_${v}_rest.png $(stat -c %s "$s") B sha256 $h" $SP; then y=YES; else y=NO; ok=NO; fi; echo "   the standing still $s $(stat -c %s "$s") B sha256 $h: as its print names it: $y"; done
[ "$ok" = YES ] || { echo "STOP: the standing side is not as the words say. Nothing is drawn."; exit 7; }
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"; t0=$(date +%s)
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999
( cd $T && TMPDIR=$W exec timeout 900 node pipeline/mouth/proofb29f.mjs --man Vince --tiers film --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1 ) &
pid=$!; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; read -t 1 -u 9 m; done; wait $pid; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at 900 s); memory's low while it ran: $low MB; the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all of them follow, each cut at 220 letters)"
grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
if [ $ec = 124 ]; then pkill -f chrome; echo "   the drawer was stopped at 900 s; what was left of the browser was ended"; fi
echo "   stills in $OUT: $(ls "$OUT"/*.png 2>/dev/null | wc -l)"
for f in "$OUT"/*.png; do [ -f "$f" ] || continue; b=$(basename "$f"); s=$STAND/$b
  if [ -f "$s" ]; then echo "   $b $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | the standing still $(stat -c %s "$s") B sha256 $(sha256sum "$s" | cut -d' ' -f1) | THE SAME BYTES: $(cmp -s "$f" "$s" && echo YES || echo NO)"
  else echo "   $b $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | no standing still of this name in $STAND"; fi
done
P='"tick":[0-9]*\|"action":"[^"]*"\|"lineId":[^,]*\|"shapes":{[^}]*}\|"toothpickMm":\[[^]]*\]'
if [ -f "$OUT/weights.jsonl" ] && [ -f "$STAND/weights.jsonl" ]; then grep -o "$P" "$OUT/weights.jsonl" > $W/a.w; grep -o "$P" "$STAND/weights.jsonl" > $W/b.w
  echo "   weights.jsonl: the tick, the action, the line, the weights laid and the toothpick's place are the standing draw's own, both stills ($(wc -l < $W/a.w) words read): $(cmp -s $W/a.w $W/b.w && echo YES || echo NO)"
  echo "   the made draw's first still: $(head -1 "$OUT/weights.jsonl" | grep -o "$P" | tr '\n' ' ' | cut -c1-600)"
else echo "   weights.jsonl: in the out folder $([ -f "$OUT/weights.jsonl" ] && echo YES || echo NO), in the standing folder $([ -f "$STAND/weights.jsonl" ] && echo YES || echo NO): not compared"; fi
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); mem
echo "after: the export's lights.ts $L1: $([ "$L1" = "$L0" ] && echo "the same blob as before" || echo "NOT the blob before") | clone HEAD $(git -C $C rev-parse HEAD), status lines $(git -C $C status --short | wc -l) | the standing head in the clone $(git hash-object --no-filters $C/public/assets/men/vince-head.film.glb) | the made file $(git hash-object --no-filters "$HEADF") | browsers left: $(pgrep -f chrome | wc -l)"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $MEM MB"
exit $ec
