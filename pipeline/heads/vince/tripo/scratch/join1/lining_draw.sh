#!/bin/bash
# lining_draw.sh rough | film -- the wrapper of ONE start of the lead's B7163 (3); lining_draw_words.txt and its note 1 (pushed before this
# tool existed). Three runs of the drawer /dev/shm/join1/lining_draw.mjs, one after another, never two together: the placed head file of
# the tier, then the copy lining29, then the copy lining57; each the laugh C6.21 at tick 60, close and seat; two stills a run and beside
# each still its geo.json, to /dev/shm/join1/lining_stills/<tier>_<placed|lining29|lining57>. Each run is stopped from outside at 900 s;
# the browser's scratch is in /dev/shm (TMPDIR). No file of any tree is written but the export's own working folder out/work, which the
# drawer empties itself. No python is run. Refuses beside another run and under 1,640 MB on root, before the first run and before each
# next; needs the copies' link (texel11_appr.sh begin before, end after). While a run lives this shell reads MemAvailable once a second
# (builtins only) and keeps the low. A run that does not exit 0 ends the start. Every line of each run's log that is not WARN is printed,
# each cut at 220 letters (said here: a longer line of a log is cut in this print; each whole log is kept as draw.log in its out folder).
tier=$1; case "$tier" in rough|film) ;; *) echo "rough or film"; exit 2 ;; esac
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/lining_stills; F=$T/src/world/lights.ts; D=$O/lining_draw.mjs; D29=$T/pipeline/mouth/proofb29f.mjs; M24=$O/most24/${tier}_placed; MP=$O/most24.run.print.txt
SIDES=(placed lining29 lining57)
HEADS=("$C/public/assets/men/vince-head.$tier.glb" "$O/lining/vince-head.$tier.lining29.glb" "$O/lining/vince-head.$tier.lining57.glb")
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
for f in "${HEADS[@]}" "$D" "$D29" "$F" "$MP" "$M24/vince_${tier}_close_laugh_t60.png" "$M24/vince_${tier}_seat_laugh_t60.png"; do [ -f "$f" ] || { echo "STOP: $f is not there"; exit 2; }; done
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); SHM0=$(df -m /dev/shm | awk 'NR==2{print $4}'); mem
echo "lining_draw.sh $tier: the game's own face code, the action laugh on the line C6.21 at tick 60, close and seat, preset hand.before-draw, 1280 by 720; the placed $tier file, lining29, lining57 | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no run under 1,640); shm free $SHM0 MB; mem avail $MEM MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }
L0=$(git hash-object --no-filters $F); D0=$(git hash-object --no-filters $D); B0=$(git hash-object --no-filters $D29); CH0=$(git -C $C rev-parse HEAD); S0=""
echo "the export: lights.ts blob $L0 | the export's drawer $D29 blob $B0 | this start's drawer $D blob $D0 | this wrapper blob $(git hash-object --no-filters "$0") | clone HEAD $CH0"
echo "   my most24 start's print ($MP) names the export's lights.ts and drawer by these blobs: $(grep -qF "the export: lights.ts blob $L0 | the drawer $D29 blob $B0 " $MP && echo YES || echo NO)"
for i in 0 1 2; do s=$(sha256sum "${HEADS[$i]}" | cut -d' ' -f1); S0="$S0$s"; echo "   $tier ${SIDES[$i]}: ${HEADS[$i]} | $(stat -c %s "${HEADS[$i]}") B | sha256 $s"; done
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT/${tier}_placed" "$OUT/${tier}_lining29" "$OUT/${tier}_lining57" 2>/dev/null; mkdir -p "$W" "$OUT"; t00=$(date +%s)
echo "   the scratch is emptied; root free $(df -m / | awk 'NR==2{print $4}') MB; the start: $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999; ec=0; runs=0
P='"tick":[0-9]*\|"askedTick":[0-9]*\|"readBackTick":[0-9]*\|"action":"[^"]*"\|"lineId":"[^"]*"\|"shapes":{[^}]*}'
for i in 0 1 2; do side=${SIDES[$i]}; HEADF=${HEADS[$i]}; o=$OUT/${tier}_$side; mkdir -p "$o"
  r=$(df -m / | awk 'NR==2{print $4}'); [ "$r" -ge 1640 ] || { echo "RUN $((i + 1)) $tier $side: NOT STARTED: root free $r MB is under 1,640"; ec=96; break; }
  t0=$(date +%s); lowr=999999
  ( cd $T && TMPDIR=$W exec timeout 900 node $D --man Vince --tiers $tier --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces laugh --line C6.21 --ticks 60 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$o" > $W/draw.log 2>&1 ) &
  pid=$!; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$lowr" ] && lowr=$MEM; read -t 1 -u 9 m; done; wait $pid; ec=$?; [ "$lowr" -lt "$low" ] && low=$lowr; runs=$((runs + 1))
  echo "RUN $((i + 1)) $tier $side: exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at 900 s) | root free before it $r MB | memory's low while it ran: $lowr MB | stills: $(ls "$o"/*.png 2>/dev/null | wc -l) | the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all follow, each cut at 220 letters)"
  grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$o/draw.log" 2>/dev/null
  for f in "$o"/*.png; do [ -f "$f" ] || continue; g="$f.geo.json"
    echo "   $(basename "$f") $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | written $(TZ=America/Boise date -r "$f" '+%-I:%M:%S %p') | its geo.json: $([ -f "$g" ] && stat -c %s "$g" || echo 0) B: $(grep -o '"name":"[^"]*","points":[0-9]*,"indexCount":[0-9]*,"indexSum":[0-9]*' "$g" 2>/dev/null | tr '\n' ' ' | cut -c1-400)$(grep -o '"error":"[^"]*"' "$g" 2>/dev/null)"; done
  if [ $ec = 124 ]; then pkill -f chrome; echo "   the drawer was stopped at 900 s; what was left of the browser was ended"; fi
  [ $ec = 0 ] || { echo "   the run did not exit 0: the start ends here, no next run"; break; }
done
n=$(ls "$OUT"/${tier}_*/*.png 2>/dev/null | wc -l)
echo "THE START: $runs run(s) in $(( $(date +%s) - t00 )) s | stills in all: $n | their bytes together: $(cat "$OUT"/${tier}_*/*.png 2>/dev/null | wc -c) | memory's low: $low MB"
echo "D1 (three runs exit 0, two stills each, six in all): $([ $runs = 3 ] && [ $ec = 0 ] && [ "$n" = 6 ] && echo HELD || echo "NOT HELD")"
d2=YES
for b in vince_${tier}_close_laugh_t60.png vince_${tier}_seat_laugh_t60.png; do f=$OUT/${tier}_placed/$b; s=$M24/$b
  if [ -f "$f" ]; then y=$(cmp -s "$f" "$s" && echo YES || echo NO); echo "   D2 $b: this start $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | my most24 start's $(stat -c %s "$s") B sha256 $(sha256sum "$s" | cut -d' ' -f1) (named so in its print: $(grep -cF "$b $(stat -c %s "$s") B sha256 $(sha256sum "$s" | cut -d' ' -f1)" $MP) line) | THE SAME BYTES: $y"; else y=NO; echo "   D2 $b: not drawn"; fi
  [ $y = YES ] || d2=NO
done
echo "D2 (the placed run's two stills byte for byte my most24 start's): $([ $d2 = YES ] && echo HELD || echo "NOT HELD")"
d3=YES
for side in lining29 lining57; do for nm in weights.jsonl ticks.jsonl; do a=$OUT/${tier}_placed/$nm; b=$OUT/${tier}_$side/$nm
  if [ -f "$a" ] && [ -f "$b" ]; then grep -o "$P" "$a" > $W/a.$nm; grep -o "$P" "$b" > $W/b.$nm; y=$(cmp -s $W/a.$nm $W/b.$nm && echo YES || echo NO)
    echo "   D3 $tier $side $nm: the ticks, the action, the line and the weights laid are the placed run's, every line ($(wc -l < $W/a.$nm) and $(wc -l < $W/b.$nm) words read; lines of the files $(wc -l < "$a") and $(wc -l < "$b")): $y"
  else y=NO; echo "   D3 $tier $side $nm: placed $([ -f "$a" ] && echo there || echo "not there"), $side $([ -f "$b" ] && echo there || echo "not there"): not compared"; fi
  [ $y = YES ] || d3=NO; done; done
echo "D3 (every run has the placed run's ticks, action, line and weights, still for still): $([ $d3 = YES ] && echo HELD || echo "NOT HELD")"
[ -f "$OUT/${tier}_placed/weights.jsonl" ] && echo "   the placed run's lines: $(grep -o "$P" "$OUT/${tier}_placed/weights.jsonl" | tr '\n' ' ' | cut -c1-900)"
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); D1=$(git hash-object --no-filters $D); B1=$(git hash-object --no-filters $D29); mem; S1=""
for i in 0 1 2; do S1="$S1$(sha256sum "${HEADS[$i]}" | cut -d' ' -f1)"; done
FREE1=$(df -m / | awk 'NR==2{print $4}'); SHM1=$(df -m /dev/shm | awk 'NR==2{print $4}'); CH1=$(git -C $C rev-parse HEAD); ST=$(git -C $C status --short | wc -l); BR=$(pgrep -f chrome | wc -l)
echo "D4 (memory's low 3,000 MB or more; root after not more than 20 MB under before; /dev/shm takes under 100 MB): low $low MB; root $FREE to $FREE1 MB; /dev/shm $SHM0 to $SHM1 MB : $([ "$low" -ge 3000 ] && [ $((FREE - FREE1)) -le 20 ] && [ $((SHM0 - SHM1)) -lt 100 ] && echo HELD || echo "NOT HELD")"
echo "D5 (after): clone HEAD $CH1 ($([ "$CH1" = "$CH0" ] && echo "as before" || echo "NOT as before")), status lines $ST | lights.ts $L1 ($([ "$L1" = "$L0" ] && echo "the same blob" || echo "NOT the blob before")) | the export's drawer $B1 ($([ "$B1" = "$B0" ] && echo "the same blob" || echo "NOT the blob before")) | this start's drawer $D1 ($([ "$D1" = "$D0" ] && echo "the same blob" || echo "NOT the blob before")) | the three given files' sha256 as before: $([ "$S1" = "$S0" ] && echo YES || echo NO) | browsers left: $BR | what is left under $T/out/work/site: $(ls $T/out/work/site 2>/dev/null | wc -l) : $([ "$CH1" = "$CH0" ] && [ "$ST" = 0 ] && [ "$L1" = "$L0" ] && [ "$B1" = "$B0" ] && [ "$D1" = "$D0" ] && [ "$S1" = "$S0" ] && [ "$BR" = 0 ] && echo HELD || echo "NOT HELD")"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $FREE1 MB; shm free $SHM1 MB; mem avail $MEM MB"
exit $ec
