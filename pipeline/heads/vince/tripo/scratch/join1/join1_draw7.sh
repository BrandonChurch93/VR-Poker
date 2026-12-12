#!/bin/bash
# join1_draw7.sh -- ONE draw of the second trial film file of "join 1" (the seven left) at the laugh, join1_draw7_words.txt (pushed before
# this tool existed; the lead's B6805). ONE process: the fourth draw's own command word for word (join1_draw2.sh's film line: the export
# /tmp/vh/tip, proofb29f.mjs, the laugh C6.21 at ticks 18, 60, 70, close and seat, six stills) with the made file by --head; stills to
# /dev/shm/join1/M_laugh. The standing side is NOT drawn: it is /dev/shm/join1/S_film (the fourth draw, join1_draw.film_standing.print.txt).
# ONE still is compared by this tool: vince_film_seat_laugh_t60.png (bytes and sha256). The other five are named with their bytes alone.
# The tool stops before drawing if that print does not name the clone's standing head, the export's light and drawer as they read now, or
# the standing still's bytes and sha256, or if this file's drawer command is not join1_draw2.sh's letter for letter.
# The drawer is stopped at 900 s; the browser's scratch is in /dev/shm (TMPDIR). No file of any tree is written but the drawer's own out
# folder. No python is run. Refuses beside another run and under 1,640 MB on root; needs the copies' link (texel11_appr.sh begin before,
# end after). While the drawer lives this shell reads MemAvailable from /proc/meminfo once a second (builtins only) and keeps the low.
# Every line of the drawer's log that is not WARN is printed, each cut at 220 letters, and the print says so here: the whole log is kept.
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/M_laugh; STAND=$O/S_film; SP=$O/join1_draw.film_standing.print.txt; F=$T/src/world/lights.ts; ONE=vince_film_seat_laugh_t60.png
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
n=$(ls $O/pair/*.vince-head.film.seven.glb 2>/dev/null | wc -l); [ "$n" = 1 ] || { echo "STOP: files in $O/pair whose name ends .vince-head.film.seven.glb: $n (one is wanted)"; exit 5; }
HEADF=$(ls $O/pair/*.vince-head.film.seven.glb); NAME=$(basename "$HEADF"); SUM=$(sha256sum "$HEADF" | cut -d' ' -f1)
[ "$SUM" = "${NAME%%.*}" ] || { echo "STOP: the made file's sha256 $SUM is not its name"; exit 5; }
[ -d "$T/src" ] && [ -f "$STAND/$ONE" ] && [ -f "$SP" ] && [ -f "$O/join1_draw2.sh" ] || { echo "STOP: the export, the standing still, its print or join1_draw2.sh are not there"; exit 2; }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); mem
echo "join1_draw7.sh the laugh, the made file | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no draw under 1,640); shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $MEM MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }
L0=$(git hash-object --no-filters $F); D0=$(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs); S0=$(git hash-object --no-filters $C/public/assets/men/vince-head.film.glb)
echo "head given: $HEADF | $(stat -c %s "$HEADF") B | blob $(git hash-object --no-filters "$HEADF") | the standing head in the clone: blob $S0 | the export: lights.ts $L0, the drawer $D0"
ok=YES
grep -qF "the standing head in the clone: blob $S0 " $SP || ok=NO; grep -qF "lights.ts $L0, the drawer pipeline/mouth/proofb29f.mjs $D0" $SP || ok=NO
echo "   the fourth draw's print ($SP, blob $(git hash-object --no-filters $SP)) names the clone's standing head, the export's light and the drawer as they read now: $ok"
s=$STAND/$ONE; h=$(sha256sum "$s" | cut -d' ' -f1); if grep -qF "$ONE $(stat -c %s "$s") B sha256 $h |" $SP; then y=YES; else y=NO; ok=NO; fi
echo "   the standing still $s $(stat -c %s "$s") B sha256 $h: as the fourth draw's print names it: $y"
a=$(grep -o 'node pipeline/mouth/proofb29f.mjs.*--out' $O/join1_draw2.sh | tail -1); b=$(grep -o 'node pipeline/mouth/proofb29f.mjs.*--out' "$0" | tail -1)
[ -n "$a" ] && [ "$a" = "$b" ] && y=YES || { y=NO; ok=NO; }
echo "   the drawer's command of the fourth draw (join1_draw2.sh, blob $(git hash-object --no-filters $O/join1_draw2.sh)), $(echo "$a" | wc -c) letters, and this draw's are the same letter for letter: $y"
echo "   the command: $b"
[ "$ok" = YES ] || { echo "STOP: the standing side or the command is not as the words say. Nothing is drawn."; exit 7; }
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"; t0=$(date +%s)
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999
( cd $T && TMPDIR=$W exec timeout 900 node pipeline/mouth/proofb29f.mjs --man Vince --tiers film --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces laugh --line C6.21 --ticks 18,60,70 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1 ) &
pid=$!; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; read -t 1 -u 9 m; done; wait $pid; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at 900 s); memory's low while it ran: $low MB; the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all of them follow, each cut at 220 letters)"
grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
if [ $ec = 124 ]; then pkill -f chrome; echo "   the drawer was stopped at 900 s; what was left of the browser was ended"; fi
echo "   stills in $OUT: $(ls "$OUT"/*.png 2>/dev/null | wc -l)"
for f in "$OUT"/*.png; do [ -f "$f" ] || continue; b=$(basename "$f"); s=$STAND/$b
  if [ "$b" = "$ONE" ]; then echo "   $b $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | the fourth draw's still $(stat -c %s "$s") B sha256 $(sha256sum "$s" | cut -d' ' -f1) | THE SAME BYTES: $(cmp -s "$f" "$s" && echo YES || echo NO)"
  else echo "   $b $(stat -c %s "$f") B | LEFT UNREAD (the order reads one still): not compared"; fi
done
P='"tick":[0-9]*\|"askedTick":[0-9]*\|"readBackTick":[0-9]*\|"action":"[^"]*"\|"lineId":"[^"]*"\|"shapes":{[^}]*}'
for n in weights.jsonl ticks.jsonl; do
  if [ -f "$OUT/$n" ] && [ -f "$STAND/$n" ]; then grep -o "$P" "$OUT/$n" > $W/a.$n; grep -o "$P" "$STAND/$n" > $W/b.$n
    echo "   $n: the ticks, the action, the line and the weights laid are the fourth draw's own, every line ($(wc -l < $W/a.$n) words read): $(cmp -s $W/a.$n $W/b.$n && echo YES || echo NO)"
  else echo "   $n: in the out folder $([ -f "$OUT/$n" ] && echo YES || echo NO), in the standing folder $([ -f "$STAND/$n" ] && echo YES || echo NO): not compared"; fi
done
[ -f "$OUT/weights.jsonl" ] && echo "   the made draw's line of $ONE: $(grep -F "$ONE" "$OUT/weights.jsonl" | grep -o "$P" | tr '\n' ' ' | cut -c1-600)"
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); mem
echo "after: the export's lights.ts $L1: $([ "$L1" = "$L0" ] && echo "the same blob as before" || echo "NOT the blob before") | clone HEAD $(git -C $C rev-parse HEAD), status lines $(git -C $C status --short | wc -l) | the standing head in the clone $(git hash-object --no-filters $C/public/assets/men/vince-head.film.glb) | the made file $(git hash-object --no-filters "$HEADF") | browsers left: $(pgrep -f chrome | wc -l)"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $MEM MB"
exit $ec
