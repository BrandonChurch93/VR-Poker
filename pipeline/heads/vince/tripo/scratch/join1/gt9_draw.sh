#!/bin/bash
# gt9_draw.sh -- the wrapper of the ONE film start of the lead's B7351 (3); gt9_words.txt (3c4ba226), pushed before any tool of it existed. It follows gt7_draw.sh
# (935e2c87) with these changes: the drawer is /dev/shm/join1/men_draw.mjs as pushed (6d307f9b); FOUR runs, the page's own head files (no --head), each run ONE man
# at rest (--man <him> --faces rest): run 1 Sal with --topShade sal=0.55 (the number it holds: his control), run 2 Sal with --topShade sal=0.35, run 3 Donnie with
# --topShade donnie=0.55, run 4 Donnie with --topShade donnie=0.35; --headNode head/cigar for Sal, donnie_head for Donnie; two views a run, "head" then "seat", from the
# seat's eye; the stills go to /dev/shm/join1/gt9_stills/film_<sal055|sal035|don055|don035>; no held still exists to compare with, so no byte compare is made; after
# each run every line of men.jsonl and shade.jsonl is printed whole. BOUND (B7351 (3)): each run is stopped from outside at 145 s or at what is left of 580 s since
# the start, whichever is less; a run that does not exit 0 ends the start.
# As before: one run after another, never two together; the browser's scratch is in /dev/shm; no python is run; refuses beside another run; refuses with root or
# memory's available column under 1,640 MB, before the first run and before the next; needs the copies' link (texel11_appr.sh begin before, end after); a run is ended
# under 1,600 MB of either. Every line of each run's log that is not WARN is printed, each cut at 220 letters (said here: a longer line of a log is cut in this print;
# each whole log is kept as draw.log in its out folder). The film file, 9,989,532 B (spare 10,468 B), is not served and not touched. Nothing is placed.
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/gt9_stills; F=$T/src/world/lights.ts; LK=$T/config/look.json; D=$O/men_draw.mjs; D29=$T/pipeline/mouth/proofb29f.mjs; PLACED=$C/public/assets/men/vince-head.film.glb
SIDES=(sal055 sal035 don055 don035); MANS=(Sal Sal Donnie Donnie); EXTRA=("sal=0.55" "sal=0.35" "donnie=0.55" "donnie=0.35"); NODES=("head/cigar" "head/cigar" "donnie_head" "donnie_head")
CAMS=("head=0,1.25,0.898,0,1.285,-0.87,20;seat=0,1.25,0.898,0,1.20,-0.859,70" "head=0,1.25,0.898,0,1.285,-0.87,20;seat=0,1.25,0.898,0,1.20,-0.859,70" "head=0,1.25,0.898,0.87,1.315,0,26;seat=0,1.25,0.898,0.859,1.23,0,70" "head=0,1.25,0.898,0.87,1.315,0,26;seat=0,1.25,0.898,0.859,1.23,0,70")
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
for f in "$PLACED" "$D" "$D29" "$F" "$LK" $T/public/assets/men/sal-head.film.glb $T/public/assets/men/donnie-head.film.glb $T/public/assets/men/vince-head.film.glb; do [ -f "$f" ] || { echo "STOP: $f is not there"; exit 2; }; done
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); SHM0=$(df -m /dev/shm | awk 'NR==2{print $4}'); mem
echo "gt9_draw.sh: one man at rest a run (the drawer's --faces rest), the view head and the seat from the seat's eye, preset hand.before-draw, 1280 by 720, film, the page's own head files; Sal with --topShade sal=0.55, then sal=0.35; Donnie with donnie=0.55, then donnie=0.35 | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB, mem avail $MEM MB (no run with either under 1,640; a run is ended under 1,600); shm free $SHM0 MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ "$MEM" -ge 1640 ] || { echo "THE MEMORY STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }
L0=$(git hash-object --no-filters $F); K0=$(git hash-object --no-filters $LK); D0=$(git hash-object --no-filters $D); B0=$(git hash-object --no-filters $D29); CH0=$(git -C $C rev-parse HEAD); P0=$(sha256sum "$PLACED" | cut -d' ' -f1)
echo "the export: lights.ts blob $L0 | look.json blob $K0 | the export's drawer $D29 blob $B0 | this start's drawer $D blob $D0 | this wrapper blob $(git hash-object --no-filters "$0") | clone HEAD $CH0 | the placed film file (not served) sha256 $P0"
for m in sal donnie vince; do f=$T/public/assets/men/$m-head.film.glb; echo "   the page's own head file of $m: $f | $(stat -c %s "$f") B | sha256 $(sha256sum "$f" | cut -d' ' -f1)"; done
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT/film_sal055" "$OUT/film_sal035" "$OUT/film_don055" "$OUT/film_don035" 2>/dev/null; mkdir -p "$W" "$OUT"; t00=$(date +%s)
echo "   the scratch is emptied; root free $(df -m / | awk 'NR==2{print $4}') MB; the start: $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999; lowd=999999; ec=0; runs=0
for i in 0 1 2 3; do side=${SIDES[$i]}; o=$OUT/film_$side; mkdir -p "$o"
  r=$(df -m / | awk 'NR==2{print $4}'); mem
  if [ "$r" -lt 1640 ] || [ "$MEM" -lt 1640 ]; then echo "RUN $((i + 1)) film $side: NOT STARTED: root free $r MB, mem avail $MEM MB: one is under 1,640"; ec=96; break; fi
  left=$((580 - ($(date +%s) - t00))); tb=145; [ "$left" -lt "$tb" ] && tb=$left
  if [ "$tb" -lt 1 ]; then echo "RUN $((i + 1)) film $side: NOT STARTED: nothing is left of the start's 580 s"; ec=95; break; fi
  t0=$(date +%s); lowr=999999; ended=""
  ( cd $T && TMPDIR=$W exec timeout $tb node $D --man ${MANS[$i]} --tiers film --cams "${CAMS[$i]}" --views head,seat --faces rest --preset hand.before-draw --w 1280 --h 720 --out "$o" --topShade ${EXTRA[$i]} --headNode ${NODES[$i]} > $W/draw.log 2>&1 ) &
  pid=$!
  while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$lowr" ] && lowr=$MEM; rd=$(df -m / | awk 'NR==2{print $4}'); [ "$rd" -lt "$lowd" ] && lowd=$rd
    if [ "$MEM" -lt 1600 ] || [ "$rd" -lt 1600 ]; then ended="mem avail $MEM MB, root free $rd MB"; pkill -KILL -f "node $D"; kill -KILL $pid 2>/dev/null; pkill -KILL -f chrome; break; fi
    read -t 1 -u 9 m; done
  wait $pid; ec=$?; [ "$lowr" -lt "$low" ] && low=$lowr; runs=$((runs + 1))
  [ -n "$ended" ] && { echo "RUN $((i + 1)) film $side: ENDED BY THE GATE at $ended (under 1,600): the start ends here"; ec=97; }
  echo "RUN $((i + 1)) film $side (--man ${MANS[$i]} --topShade ${EXTRA[$i]} --headNode ${NODES[$i]}): exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at its $tb s) | root free before it $r MB | memory's low while it ran: $lowr MB | stills: $(ls "$o"/*.png 2>/dev/null | wc -l) | the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all follow, each cut at 220 letters)"
  grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$o/draw.log" 2>/dev/null
  for f in "$o"/*.png; do [ -f "$f" ] || continue; g="$f.geo.json"
    echo "   $(basename "$f") $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | written $(TZ=America/Boise date -r "$f" '+%-I:%M:%S %p') | its geo.json: $([ -f "$g" ] && stat -c %s "$g" || echo 0) B: $(grep -o '"node":"[^"]*","nodeName":"[^"]*","nodeChildren":\[[^]]*\]' "$g" 2>/dev/null | cut -c1-300) $(grep -o '"name":"[^"]*","points":[0-9]*,"indexCount":[0-9]*,"indexSum":[0-9]*' "$g" 2>/dev/null | tr '\n' ' ' | cut -c1-700)$(grep -o '"error":"[^"]*"' "$g" 2>/dev/null)"; done
  if [ $ec = 124 ]; then pkill -KILL -f chrome; echo "   the drawer was stopped at its $tb s; what was left of the browser was ended"; fi
  [ -f "$o/men.jsonl" ] && { echo "   men.jsonl, every line whole:"; sed "s/^/      /" "$o/men.jsonl"; }
  [ -f "$o/shade.jsonl" ] && { echo "   shade.jsonl, every line whole:"; sed "s/^/      /" "$o/shade.jsonl"; }
  [ $ec = 0 ] || { echo "   the run did not exit 0: the start ends here, no next run"; break; }
done
n=$(ls "$OUT"/film_*/*.png 2>/dev/null | wc -l)
echo "THE START: $runs run(s) in $(( $(date +%s) - t00 )) s (never over 580 s) | stills in all: $n | their bytes together: $(cat "$OUT"/film_*/*.png 2>/dev/null | wc -c) | memory's low: $low MB | root's low: $lowd MB"
echo "D1 (four runs exit 0, two stills each, eight in all): $([ $runs = 4 ] && [ $ec = 0 ] && [ "$n" = 8 ] && echo HELD || echo "NOT HELD")"
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); K1=$(git hash-object --no-filters $LK); D1=$(git hash-object --no-filters $D); B1=$(git hash-object --no-filters $D29); mem; P1=$(sha256sum "$PLACED" | cut -d' ' -f1)
FREE1=$(df -m / | awk 'NR==2{print $4}'); SHM1=$(df -m /dev/shm | awk 'NR==2{print $4}'); CH1=$(git -C $C rev-parse HEAD); ST=$(git -C $C status --short | wc -l); BR=$(pgrep -f chrome | wc -l)
echo "D4 (memory's low 3,000 MB or more; root after not more than 20 MB under before; /dev/shm takes under 100 MB): low $low MB; root $FREE to $FREE1 MB; /dev/shm $SHM0 to $SHM1 MB : $([ "$low" -ge 3000 ] && [ $((FREE - FREE1)) -le 20 ] && [ $((SHM0 - SHM1)) -lt 100 ] && echo HELD || echo "NOT HELD")"
echo "D5 (after): clone HEAD $CH1 ($([ "$CH1" = "$CH0" ] && echo "as before" || echo "NOT as before")), status lines $ST | lights.ts $L1 ($([ "$L1" = "$L0" ] && echo "the same blob" || echo "NOT the blob before")) | look.json $K1 ($([ "$K1" = "$K0" ] && echo "the same blob" || echo "NOT the blob before")) | the export's drawer $B1 ($([ "$B1" = "$B0" ] && echo "the same blob" || echo "NOT the blob before")) | this start's drawer $D1 ($([ "$D1" = "$D0" ] && echo "the same blob" || echo "NOT the blob before")) | the placed film file's sha256 as before: $([ "$P1" = "$P0" ] && echo YES || echo NO) | browsers left: $BR | what is left under $T/out/work/site: $(ls $T/out/work/site 2>/dev/null | wc -l) : $([ "$CH1" = "$CH0" ] && [ "$ST" = 0 ] && [ "$L1" = "$L0" ] && [ "$K1" = "$K0" ] && [ "$B1" = "$B0" ] && [ "$D1" = "$D0" ] && [ "$P1" = "$P0" ] && [ "$BR" = 0 ] && echo HELD || echo "NOT HELD")"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $FREE1 MB; shm free $SHM1 MB; mem avail $MEM MB"
exit $ec
