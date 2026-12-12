#!/bin/bash
# most24.sh -- the wrapper of the ONE start of 24 stills of the lead's B6990 (3); most24_words.txt (pushed before this tool existed).
# Four runs of the export's own pushed drawer pipeline/mouth/proofb29f.mjs, as it is, one after another, never two together: film placed,
# film scratch, rough placed, rough scratch; each rest, smile and the laugh C6.21 at tick 60, close and seat; six stills a run, to
# /dev/shm/join1/most24/<tier>_<side>. Each run is stopped from outside at 900 s; the browser's scratch is in /dev/shm (TMPDIR). No file of
# any tree is written but the export's own working folder out/work, which the drawer empties itself. No python is run. Refuses beside
# another run and under 1,640 MB on root, before the first run and before each next; needs the copies' link (texel11_appr.sh begin before,
# end after). While a run lives this shell reads MemAvailable once a second (builtins only) and keeps the low. A run that does not exit 0
# ends the start. Every line of each run's log that is not WARN is printed, each cut at 220 letters (said here: a longer line of a log is
# cut in this print; each whole log is kept as draw.log in its out folder).
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/most24; F=$T/src/world/lights.ts; D=$T/pipeline/mouth/proofb29f.mjs; STAND=$O/S_film; LEFT=$T/out/work/site/p5279.FEKamm
TIERS=(film film rough rough); SIDES=(placed scratch placed scratch)
HEADS=("$C/public/assets/men/vince-head.film.glb" "$O/most/vince-head.film.most.glb" "$C/public/assets/men/vince-head.rough.glb" "$O/most/vince-head.rough.most.glb")
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
for f in "${HEADS[@]}" "$D" "$F" "$STAND/vince_film_close_laugh_t60.png" "$STAND/vince_film_seat_laugh_t60.png"; do [ -f "$f" ] || { echo "STOP: $f is not there"; exit 2; }; done
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); SHM0=$(df -m /dev/shm | awk 'NR==2{print $4}'); mem
echo "most24.sh rest, smile and the laugh C6.21 at tick 60, close and seat, the placed pair and the scratch pair, film and rough | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no run under 1,640); shm free $SHM0 MB; mem avail $MEM MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }
L0=$(git hash-object --no-filters $F); D0=$(git hash-object --no-filters $D); CH0=$(git -C $C rev-parse HEAD); S0=""
echo "the export: lights.ts blob $L0 | the drawer $D blob $D0 | this wrapper blob $(git hash-object --no-filters "$0") | clone HEAD $CH0"
for i in 0 1 2 3; do s=$(sha256sum "${HEADS[$i]}" | cut -d' ' -f1); S0="$S0$s"; echo "   ${TIERS[$i]} ${SIDES[$i]}: ${HEADS[$i]} | $(stat -c %s "${HEADS[$i]}") B | sha256 $s"; done
echo "   the leaving of the stopped start, named in the words: $LEFT: $([ -d "$LEFT" ] && du -sm "$LEFT" | cut -f1 || echo 0) MB, deleted now with the scratch"
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" "$LEFT" 2>/dev/null; mkdir -p "$W" "$OUT"; t00=$(date +%s)
echo "   the scratch is emptied; root free $(df -m / | awk 'NR==2{print $4}') MB; the start: $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999; ec=0; runs=0
P='"tick":[0-9]*\|"askedTick":[0-9]*\|"readBackTick":[0-9]*\|"action":"[^"]*"\|"lineId":"[^"]*"\|"shapes":{[^}]*}'
for i in 0 1 2 3; do tier=${TIERS[$i]}; side=${SIDES[$i]}; HEADF=${HEADS[$i]}; o=$OUT/${tier}_$side; mkdir -p "$o"
  r=$(df -m / | awk 'NR==2{print $4}'); [ "$r" -ge 1640 ] || { echo "RUN $((i + 1)) $tier $side: NOT STARTED: root free $r MB is under 1,640"; ec=96; break; }
  t0=$(date +%s); lowr=999999
  ( cd $T && TMPDIR=$W exec timeout 900 node pipeline/mouth/proofb29f.mjs --man Vince --tiers $tier --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest,smile,laugh --line C6.21 --ticks 60 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$o" > $W/draw.log 2>&1 ) &
  pid=$!; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$lowr" ] && lowr=$MEM; read -t 1 -u 9 m; done; wait $pid; ec=$?; [ "$lowr" -lt "$low" ] && low=$lowr; runs=$((runs + 1))
  echo "RUN $((i + 1)) $tier $side: exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at 900 s) | root free before it $r MB | memory's low while it ran: $lowr MB | stills: $(ls "$o"/*.png 2>/dev/null | wc -l) | the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all follow, each cut at 220 letters)"
  grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$o/draw.log" 2>/dev/null
  for f in "$o"/*.png; do [ -f "$f" ] || continue; echo "   $(basename "$f") $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | written $(TZ=America/Boise date -r "$f" '+%-I:%M:%S %p')"; done
  if [ $ec = 124 ]; then pkill -f chrome; echo "   the drawer was stopped at 900 s; what was left of the browser was ended"; fi
  [ $ec = 0 ] || { echo "   the run did not exit 0: the start ends here, no next run"; break; }
done
echo "THE START: $runs run(s) in $(( $(date +%s) - t00 )) s | stills in all: $(ls "$OUT"/*/*.png 2>/dev/null | wc -l) | their bytes together: $(cat "$OUT"/*/*.png 2>/dev/null | wc -c) | memory's low: $low MB"
echo "E1 (four runs exit 0, 6 stills each, 24 in all): $([ $runs = 4 ] && [ $ec = 0 ] && [ "$(ls "$OUT"/*/*.png 2>/dev/null | wc -l)" = 24 ] && echo HELD || echo "NOT HELD")"
e2=YES
for b in vince_film_close_laugh_t60.png vince_film_seat_laugh_t60.png; do f=$OUT/film_placed/$b; s=$STAND/$b
  if [ -f "$f" ]; then y=$(cmp -s "$f" "$s" && echo YES || echo NO); echo "   E2 $b: this draw $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | the fourth draw's $(stat -c %s "$s") B sha256 $(sha256sum "$s" | cut -d' ' -f1) | THE SAME BYTES: $y"; else y=NO; echo "   E2 $b: not drawn"; fi
  [ $y = YES ] || e2=NO
done
echo "E2 (the placed film file's two stills of the laugh the same bytes as the fourth draw's): $([ $e2 = YES ] && echo HELD || echo "NOT HELD")"
e3=YES
for tier in film rough; do for n in weights.jsonl ticks.jsonl; do a=$OUT/${tier}_placed/$n; b=$OUT/${tier}_scratch/$n
  if [ -f "$a" ] && [ -f "$b" ]; then grep -o "$P" "$a" > $W/a.$n; grep -o "$P" "$b" > $W/b.$n; y=$(cmp -s $W/a.$n $W/b.$n && echo YES || echo NO)
    echo "   E3 $tier $n: the ticks, the action, the line and the weights laid are the same on the placed and the scratch file, every line ($(wc -l < $W/a.$n) and $(wc -l < $W/b.$n) words read; lines of the files $(wc -l < "$a") and $(wc -l < "$b")): $y"
  else y=NO; echo "   E3 $tier $n: placed $([ -f "$a" ] && echo there || echo "not there"), scratch $([ -f "$b" ] && echo there || echo "not there"): not compared"; fi
  [ $y = YES ] || e3=NO; done; done
echo "E3 (on each tier the scratch run has the placed run's ticks, action, line and weights, still for still): $([ $e3 = YES ] && echo HELD || echo "NOT HELD")"
for d in "$OUT"/*/; do [ -f "$d/weights.jsonl" ] && grep -o '"cell":"[^"]*"\|"toothpickMm":\[[^]]*\]\|"jawOpen":[0-9.]*' "$d/weights.jsonl" | tr '\n' ' ' | sed 's/"cell"/\n   stick: "cell"/g' | grep . | sed "s|$OUT/||" | cut -c1-200; done
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); D1=$(git hash-object --no-filters $D); mem; S1=""
for i in 0 1 2 3; do S1="$S1$(sha256sum "${HEADS[$i]}" | cut -d' ' -f1)"; done
FREE1=$(df -m / | awk 'NR==2{print $4}'); SHM1=$(df -m /dev/shm | awk 'NR==2{print $4}'); CH1=$(git -C $C rev-parse HEAD); ST=$(git -C $C status --short | wc -l); BR=$(pgrep -f chrome | wc -l)
echo "E4 (memory's low 3,000 MB or more; root after not more than 20 MB under before; /dev/shm takes under 100 MB): low $low MB; root $FREE to $FREE1 MB; /dev/shm $SHM0 to $SHM1 MB : $([ "$low" -ge 3000 ] && [ $((FREE - FREE1)) -le 20 ] && [ $((SHM0 - SHM1)) -lt 100 ] && echo HELD || echo "NOT HELD")"
echo "E5 (after): clone HEAD $CH1 ($([ "$CH1" = "$CH0" ] && echo "as before" || echo "NOT as before")), status lines $ST | lights.ts $L1 ($([ "$L1" = "$L0" ] && echo "the same blob" || echo "NOT the blob before")) | the drawer $D1 ($([ "$D1" = "$D0" ] && echo "the same blob" || echo "NOT the blob before")) | the four given files' sha256 as before: $([ "$S1" = "$S0" ] && echo YES || echo NO) | browsers left: $BR | what is left under $T/out/work/site: $(ls $T/out/work/site 2>/dev/null | wc -l) : $([ "$CH1" = "$CH0" ] && [ "$ST" = 0 ] && [ "$L1" = "$L0" ] && [ "$D1" = "$D0" ] && [ "$S1" = "$S0" ] && [ "$BR" = 0 ] && echo HELD || echo "NOT HELD")"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $FREE1 MB; shm free $SHM1 MB; mem avail $MEM MB"
exit $ec
