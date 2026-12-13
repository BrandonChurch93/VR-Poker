#!/bin/bash
# gt7_draw.sh -- the wrapper of the ONE film start of the lead's B7321 (2); gt7_words.txt (89984e74), pushed before any tool of it existed. It is gt5_draw.sh
# (8648c350) with these changes and no other: the drawer is /dev/shm/join1/strength_draw.mjs as pushed (46eed248); THREE runs, each with the PLACED film file and ONLY
# Vince's own top light named: run 1 --vinceShade 0.55 (the control: the number it holds already), run 2 --vinceShade 0.35, run 3 --vinceShade 0.15; the two views are
# "head" (eye 0,1.25,0.898, aim -0.87,1.315,0, angle 26; in the place of the close view) and then the seat; the stills go to /dev/shm/join1/gt7_stills/film_<s055|s035|s015>;
# RIGHT AFTER RUN 1 its seat still is compared with the held still of film as it stands (gt4_stills/film_placed) and, if it is not the same bytes, both sha256 are printed,
# the start ends there and run 2 is not begun (B7321 (3)); after each run every line of its strength.jsonl is printed whole beside cast.jsonl and shade.jsonl.
# What follows is gt5_draw.sh's own head, kept for its rules:
# gt5_draw.sh -- the wrapper of the ONE film start of the lead's B7287 (2); gt5_words.txt (e05b0f71), pushed before any tool of it existed. It is gt4_draw.sh
# (8bf03499) with these changes and no other: the drawer is /dev/shm/join1/one_draw.mjs as pushed (4f73246a); THREE runs, each with the PLACED film file and ONE man's top
# light's shadow off: run 1 --salShadeOff, run 2 --vinceShadeOff, run 3 --donnieShadeOff; NO run of film as it stands, so the compare right after run 1 and D2 are gone
# (D2 says so); the stills go to /dev/shm/join1/gt5_stills/film_<saloff|vinceoff|donnieoff>; D3 compares each run's ticks, action, line and weights with those of gt4's
# run 1 (gt4_stills/film_placed, the held film as it stands); each run is stopped from outside at 190 s (the start's bound 600 s, B7287 (2)).
# What follows is gt4_draw.sh's own head, kept for its rules (read 190 s for its 300 s, 600 s for its 930 s, and the three sides above for its three):
# gt4_draw.sh -- the wrapper of the ONE film start of the lead's B7270; gt4_words.txt (9325eaf1), pushed before any tool of it existed. It is gt3_draw.sh
# (16414c76) with these changes and no other: the drawer is /dev/shm/join1/shade_draw.mjs as pushed (014fa63b); THREE runs, each with the PLACED film file: run 1 as it
# stands, run 2 with --topShadeOff (the three men's top lights' shadow strength 0 in the page's scene alone), run 3 with --lampShadeOff (the lamp's); no file is changed,
# no copy is made; the stills go to /dev/shm/join1/gt4_stills/film_<placed|topoff|lampoff>; the held stills are gt2_stills/film_placed; RIGHT AFTER RUN 1 its two stills
# are compared with the held ones and, if they are not the same bytes, the start ends there and run 2 is not begun (B7270); after each run every line of its cast.jsonl
# and of its shade.jsonl is printed whole; D1 and D3 read three runs; the line "run 1's lines" now says where it is cut.
# As before: one run after another, never two together; each run is stopped from outside at 300 s (the start's bound 930 s); the browser's scratch is in /dev/shm; no
# python is run; refuses beside another run; refuses with root or memory's available column under 1,640 MB, before the first run and before the next; needs the copies'
# link (texel11_appr.sh begin before, end after); a run is ended under 1,600 MB of either; a run that does not exit 0 ends the start. Every line of each run's log that
# is not WARN is printed, each cut at 220 letters (said here: a longer line of a log is cut in this print; each whole log is kept as draw.log in its out folder).
# The film file is 9,989,532 B (spare 10,468 B); it is read only. Nothing is placed.
tier=film
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/gt7_stills; F=$T/src/world/lights.ts; D=$O/strength_draw.mjs; D29=$T/pipeline/mouth/proofb29f.mjs; HELD=$O/gt4_stills/film_placed; LP=$O/gt2_draw.print.txt
SIDES=(s055 s035 s015); EXTRA=("--vinceShade 0.55" "--vinceShade 0.35" "--vinceShade 0.15")
HEADS=("$C/public/assets/men/vince-head.film.glb" "$C/public/assets/men/vince-head.film.glb" "$C/public/assets/men/vince-head.film.glb")
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
for f in "${HEADS[@]}" "$D" "$D29" "$F" "$LP" "$HELD/vince_film_close_laugh_t60.png" "$HELD/vince_film_seat_laugh_t60.png" "$HELD/weights.jsonl"; do [ -f "$f" ] || { echo "STOP: $f is not there"; exit 2; }; done
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); SHM0=$(df -m /dev/shm | awk 'NR==2{print $4}'); mem
echo "gt7_draw.sh: the game's own face code, the action laugh on the line C6.21 at tick 60, the view head and the seat, preset hand.before-draw, 1280 by 720; the placed film file three times: with --vinceShade 0.55, then 0.35, then 0.15 | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB, mem avail $MEM MB (no run with either under 1,640; a run is ended under 1,600); shm free $SHM0 MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ "$MEM" -ge 1640 ] || { echo "THE MEMORY STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }
L0=$(git hash-object --no-filters $F); D0=$(git hash-object --no-filters $D); B0=$(git hash-object --no-filters $D29); CH0=$(git -C $C rev-parse HEAD); S0=""
echo "the export: lights.ts blob $L0 | the export's drawer $D29 blob $B0 | this start's drawer $D blob $D0 | this wrapper blob $(git hash-object --no-filters "$0") | clone HEAD $CH0"
echo "   my gt2 start's print ($LP) names the export's lights.ts and the export's drawer by these blobs: $(grep -qF "the export: lights.ts blob $L0 | the export's drawer $D29 blob $B0 | " $LP && echo YES || echo NO)"
for i in 0 1 2; do s=$(sha256sum "${HEADS[$i]}" | cut -d' ' -f1); S0="$S0$s"; echo "   film ${SIDES[$i]}: ${HEADS[$i]} | $(stat -c %s "${HEADS[$i]}") B | sha256 $s"; done
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT/film_s055" "$OUT/film_s035" "$OUT/film_s015" 2>/dev/null; mkdir -p "$W" "$OUT"; t00=$(date +%s)
echo "   the scratch is emptied; root free $(df -m / | awk 'NR==2{print $4}') MB; the start: $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999; lowd=999999; ec=0; runs=0
P='"tick":[0-9]*\|"askedTick":[0-9]*\|"readBackTick":[0-9]*\|"action":"[^"]*"\|"lineId":"[^"]*"\|"shapes":{[^}]*}'
for i in 0 1 2; do side=${SIDES[$i]}; HEADF=${HEADS[$i]}; o=$OUT/film_$side; mkdir -p "$o"
  r=$(df -m / | awk 'NR==2{print $4}'); mem
  if [ "$r" -lt 1640 ] || [ "$MEM" -lt 1640 ]; then echo "RUN $((i + 1)) film $side: NOT STARTED: root free $r MB, mem avail $MEM MB: one is under 1,640"; ec=96; break; fi
  t0=$(date +%s); lowr=999999; ended=""
  ( cd $T && TMPDIR=$W exec timeout 190 node $D --man Vince --tiers film --cams 'head=0,1.25,0.898,-0.87,1.315,0,26;seat=0,1.25,0.898,-0.859,1.23,0,70' --views head,seat --faces laugh --line C6.21 --ticks 60 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$o" ${EXTRA[$i]} > $W/draw.log 2>&1 ) &
  pid=$!
  while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$lowr" ] && lowr=$MEM; rd=$(df -m / | awk 'NR==2{print $4}'); [ "$rd" -lt "$lowd" ] && lowd=$rd
    if [ "$MEM" -lt 1600 ] || [ "$rd" -lt 1600 ]; then ended="mem avail $MEM MB, root free $rd MB"; pkill -KILL -f "node $D"; kill -KILL $pid 2>/dev/null; pkill -KILL -f chrome; break; fi
    read -t 1 -u 9 m; done
  wait $pid; ec=$?; [ "$lowr" -lt "$low" ] && low=$lowr; runs=$((runs + 1))
  [ -n "$ended" ] && { echo "RUN $((i + 1)) film $side: ENDED BY THE GATE at $ended (under 1,600): the start ends here"; ec=97; }
  echo "RUN $((i + 1)) film $side: exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at 190 s) | root free before it $r MB | memory's low while it ran: $lowr MB | stills: $(ls "$o"/*.png 2>/dev/null | wc -l) | the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all follow, each cut at 220 letters)"
  grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$o/draw.log" 2>/dev/null
  for f in "$o"/*.png; do [ -f "$f" ] || continue; g="$f.geo.json"
    echo "   $(basename "$f") $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | written $(TZ=America/Boise date -r "$f" '+%-I:%M:%S %p') | its geo.json: $([ -f "$g" ] && stat -c %s "$g" || echo 0) B: $(grep -o '"name":"[^"]*","points":[0-9]*,"indexCount":[0-9]*,"indexSum":[0-9]*' "$g" 2>/dev/null | tr '\n' ' ' | cut -c1-400)$(grep -o '"error":"[^"]*"' "$g" 2>/dev/null)"; done
  if [ $ec = 124 ]; then pkill -KILL -f chrome; echo "   the drawer was stopped at 190 s; what was left of the browser was ended"; fi
  [ -f "$o/cast.jsonl" ] && { echo "   cast.jsonl, every line whole:"; sed "s/^/      /" "$o/cast.jsonl"; }
  [ -f "$o/shade.jsonl" ] && { echo "   shade.jsonl, every line whole:"; sed "s/^/      /" "$o/shade.jsonl"; }
  [ -f "$o/strength.jsonl" ] && { echo "   strength.jsonl, every line whole:"; sed "s/^/      /" "$o/strength.jsonl"; }
  [ $ec = 0 ] || { echo "   the run did not exit 0: the start ends here, no next run"; break; }
  if [ $i = 0 ]; then ha=$(sha256sum "$HELD/vince_film_seat_laugh_t60.png" | cut -d" " -f1); hb=$(sha256sum "$o/vince_film_seat_laugh_t60.png" | cut -d" " -f1); if cmp -s "$HELD/vince_film_seat_laugh_t60.png" "$o/vince_film_seat_laugh_t60.png"; then echo "   THE CONTROL: run 1's seat still is byte for byte the held still: YES | run 1's sha256 $hb | the held still's $ha"; else echo "   THE CONTROL: run 1's seat still is byte for byte the held still: NO | run 1's sha256 $hb | the held still's $ha | THE START ENDS HERE, no further run is drawn"; ec=98; break; fi; fi
done
n=$(ls "$OUT"/film_*/*.png 2>/dev/null | wc -l)
echo "THE START: $runs run(s) in $(( $(date +%s) - t00 )) s (its bound 600 s) | stills in all: $n | their bytes together: $(cat "$OUT"/film_*/*.png 2>/dev/null | wc -c) | memory's low: $low MB | root's low: $lowd MB"
echo "D1 (three runs exit 0, two stills each, six in all): $([ $runs = 3 ] && [ $ec = 0 ] && [ "$n" = 6 ] && echo HELD || echo "NOT HELD")"
echo "D2: the control is the line THE CONTROL after run 1 above; the film as it stands is the held still $HELD/vince_film_seat_laugh_t60.png, $(stat -c %s "$HELD/vince_film_seat_laugh_t60.png") B sha256 $(sha256sum "$HELD/vince_film_seat_laugh_t60.png" | cut -d" " -f1)"
d3=YES
for sd in s055 s035 s015; do for nm in weights.jsonl ticks.jsonl; do a=$HELD/$nm; b=$OUT/film_$sd/$nm
  if [ -f "$a" ] && [ -f "$b" ]; then grep -o "$P" "$a" > $W/a.$nm; grep -o "$P" "$b" > $W/b.$nm; y=$(cmp -s $W/a.$nm $W/b.$nm && echo YES || echo NO)
    echo "   D3 film $sd $nm: the ticks, the action, the line and the weights laid are those of gt4's run 1 (held), every line ($(wc -l < $W/a.$nm) and $(wc -l < $W/b.$nm) words read; lines of the files $(wc -l < "$a") and $(wc -l < "$b")): $y"
  else y=NO; echo "   D3 film $sd $nm: placed $([ -f "$a" ] && echo there || echo "not there"), $sd $([ -f "$b" ] && echo there || echo "not there"): not compared"; fi
  [ $y = YES ] || d3=NO; done; done
echo "D3 (the three runs have the ticks, action, line and weights of gt4's run 1, still for still): $([ $d3 = YES ] && echo HELD || echo "NOT HELD")"
[ -f "$HELD/weights.jsonl" ] && echo "   gt4's run 1's lines (this line is cut at 900 letters): $(grep -o "$P" "$HELD/weights.jsonl" | tr '\n' ' ' | cut -c1-900)"
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); D1=$(git hash-object --no-filters $D); B1=$(git hash-object --no-filters $D29); mem; S1=""
for i in 0 1 2; do S1="$S1$(sha256sum "${HEADS[$i]}" | cut -d' ' -f1)"; done
FREE1=$(df -m / | awk 'NR==2{print $4}'); SHM1=$(df -m /dev/shm | awk 'NR==2{print $4}'); CH1=$(git -C $C rev-parse HEAD); ST=$(git -C $C status --short | wc -l); BR=$(pgrep -f chrome | wc -l)
echo "D4 (memory's low 3,000 MB or more; root after not more than 20 MB under before; /dev/shm takes under 100 MB): low $low MB; root $FREE to $FREE1 MB; /dev/shm $SHM0 to $SHM1 MB : $([ "$low" -ge 3000 ] && [ $((FREE - FREE1)) -le 20 ] && [ $((SHM0 - SHM1)) -lt 100 ] && echo HELD || echo "NOT HELD")"
echo "D5 (after): clone HEAD $CH1 ($([ "$CH1" = "$CH0" ] && echo "as before" || echo "NOT as before")), status lines $ST | lights.ts $L1 ($([ "$L1" = "$L0" ] && echo "the same blob" || echo "NOT the blob before")) | the export's drawer $B1 ($([ "$B1" = "$B0" ] && echo "the same blob" || echo "NOT the blob before")) | this start's drawer $D1 ($([ "$D1" = "$D0" ] && echo "the same blob" || echo "NOT the blob before")) | the three given files' sha256 as before: $([ "$S1" = "$S0" ] && echo YES || echo NO) | browsers left: $BR | what is left under $T/out/work/site: $(ls $T/out/work/site 2>/dev/null | wc -l) : $([ "$CH1" = "$CH0" ] && [ "$ST" = 0 ] && [ "$L1" = "$L0" ] && [ "$B1" = "$B0" ] && [ "$D1" = "$D0" ] && [ "$S1" = "$S0" ] && [ "$BR" = 0 ] && echo HELD || echo "NOT HELD")"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $FREE1 MB; shm free $SHM1 MB; mem avail $MEM MB"
exit $ec
